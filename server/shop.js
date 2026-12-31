import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Auction, Image, Order, Product } from './models.js';
import { CROPS, feeFor } from './crops.js';
import { deliveryPrices } from './delivery.js';
import { ApiError, text, validate } from './http.js';

const DAY = 24 * 60 * 60 * 1000;
const id = z.string().refine(mongoose.isValidObjectId);
const kg = z.number().int().min(1).max(1_000_000);

const productSchema = z.object({
  crop: z.enum(Object.keys(CROPS)),
  title: text(100),
  harvestDate: z.coerce.date(),
  stockKg: kg,
  pricePerKg: z.number().int().min(1).max(100_000),
  image: id.nullish(),
});

const common = {
  address: z.string().trim().max(200).default(''),
  city: z.string().max(60).default(''),
  delivery: z.enum(['pickup', 'delivery']),
  payment: z.enum(['upi', 'card', 'cash']),
};
const orderSchema = z.union([
  z.object({ product: id, quantityKg: kg, ...common }),
  z.object({ auction: id, ...common }),
]);

// The stages an order goes through. The farmer moves it along.
export const STAGES = {
  pickup: ['placed', 'packed', 'delivered'],
  delivery: ['placed', 'packed', 'sent', 'delivered'],
};

const productView = (p) => ({
  id: p.id,
  crop: p.crop,
  title: p.title,
  harvestDate: p.harvestDate,
  stockKg: p.stockKg,
  pricePerKg: p.pricePerKg,
  active: p.active,
  image: p.image ?? null,
  seller: { id: p.seller.id, name: p.seller.name, city: p.seller.city },
});

const orderSummary = (o) => ({
  id: o.id,
  fromAuction: Boolean(o.auction),
  crop: o.crop,
  title: o.title,
  image: o.image ?? null,
  quantityKg: o.quantityKg,
  price: o.price,
  delivery: o.delivery,
  total: o.price + o.delivery.cost,
  payment: o.payment,
  status: o.status,
  createdAt: o.history[0].at,
});

function orderView(o, user) {
  const mine = o.seller.id === user.id;
  const other = mine ? o.buyer : o.seller;
  return {
    ...orderSummary(o),
    mine,
    stages: STAGES[o.delivery.method],
    history: o.history,
    contact: { name: other.name, email: other.email, phone: other.phone, city: other.city },
    ...(mine && { fee: o.fee, earned: o.price - o.fee }),
  };
}

export function addShop(api, { auth, clock }) {
  // Fixed-price listings

  api.get('/products', auth(), async (req, res) => {
    const crop = Object.hasOwn(CROPS, req.query.crop ?? '') ? { crop: req.query.crop } : {};
    const items = await Product.find({ ...crop, active: true, stockKg: { $gt: 0 } })
      .populate('seller').sort('-createdAt').limit(100);
    res.json({ items: items.map(productView) });
  });

  api.post('/products', auth('farmer'), validate(productSchema), async (req, res) => {
    const { image, ...data } = req.data;
    if (data.harvestDate - clock() > DAY) throw new ApiError(400, 'harvest_in_future');
    const minimum = CROPS[data.crop];
    if (data.pricePerKg < minimum) throw new ApiError(400, 'below_baseline', { minimum });
    if (image && !(await Image.exists({ _id: image, owner: req.user.id }))) throw new ApiError(400, 'bad_image');
    const product = await Product.create({ ...data, image: image ?? undefined, seller: req.user.id });
    res.status(201).json({ id: product.id });
  });

  api.get('/products/:id', auth(), async (req, res) => {
    const p = await Product.findById(req.params.id).populate('seller');
    if (!p) throw new ApiError(404, 'not_found');
    res.json({ ...productView(p), mine: p.seller.id === req.user.id, deliveryPrices: deliveryPrices(p.seller.city) });
  });

  // Listings are hidden, not deleted, because past orders point to them.
  api.delete('/products/:id', auth('farmer'), async (req, res) => {
    const done = await Product.updateOne({ _id: req.params.id, seller: req.user._id }, { active: false });
    if (!done.matchedCount) throw new ApiError(404, 'not_found');
    res.status(204).end();
  });

  // Orders: from the shop, or by the winner of an auction

  function shipping({ delivery, city, address }, seller) {
    if (delivery === 'pickup') return { method: 'pickup', cost: 0 };
    const quote = deliveryPrices(seller.city).find((q) => q.city === city);
    if (!quote) throw new ApiError(409, 'no_delivery');
    if (!address) throw new ApiError(400, 'invalid', { field: 'address' });
    return { method: 'delivery', address, ...quote };
  }

  // This is a practice payment: no money moves and no card or UPI details are ever asked for.
  // To take real payments, replace this with a payment company's checkout, such as Razorpay.
  const pay = (method) => ({
    method,
    paid: method !== 'cash',
    reference: `AB${randomBytes(5).toString('hex').toUpperCase()}`,
  });

  const save = (item, req) => {
    const now = clock();
    return Order.create({
      ...item,
      buyer: req.user._id,
      fee: feeFor(item.price),
      payment: pay(req.data.payment),
      status: 'placed',
      history: [{ status: 'placed', at: now }],
    });
  };
  const copy = ({ crop, title, image }) => ({ crop, title, image });

  async function orderAuction(req) {
    const a = await Auction.findById(req.data.auction).select('-bids').populate('seller');
    if (!a) throw new ApiError(404, 'not_found');
    if (a.endAt > clock() || !a.highestBidder?.equals(req.user._id)) throw new ApiError(403, 'cannot_order');
    try {
      return await save({
        ...copy(a), auction: a._id, seller: a.seller._id, quantityKg: a.quantityKg, price: a.highestBid,
        delivery: shipping(req.data, a.seller),
      }, req);
    } catch (e) {
      if (e.code === 11000) throw new ApiError(409, 'already_ordered');
      throw e;
    }
  }

  async function orderProduct(req) {
    const { product, quantityKg } = req.data;
    const p = await Product.findById(product).populate('seller');
    if (!p) throw new ApiError(404, 'not_found');
    const delivery = shipping(req.data, p.seller);
    // Take the stock first, in one step, so two buyers can never buy the same kilos.
    const taken = await Product.updateOne(
      { _id: p._id, active: true, stockKg: { $gte: quantityKg } },
      { $inc: { stockKg: -quantityKg } },
    );
    if (!taken.modifiedCount) throw new ApiError(409, 'not_enough_stock');
    try {
      return await save({
        ...copy(p), product: p._id, seller: p.seller._id, quantityKg, price: quantityKg * p.pricePerKg, delivery,
      }, req);
    } catch (e) {
      await Product.updateOne({ _id: p._id }, { $inc: { stockKg: quantityKg } });
      throw e;
    }
  }

  api.post('/orders', auth('buyer'), validate(orderSchema), async (req, res) => {
    const order = await (req.data.auction ? orderAuction(req) : orderProduct(req));
    res.status(201).json({ id: order.id });
  });

  const party = (user) => (user.role === 'farmer' ? { seller: user._id } : { buyer: user._id });

  async function find(req) {
    // Someone else's order looks the same as one that does not exist.
    const order = await Order.findOne({ _id: req.params.id, ...party(req.user) }).populate('buyer seller');
    if (!order) throw new ApiError(404, 'not_found');
    return order;
  }

  api.get('/orders', auth(), async (req, res) => {
    const orders = await Order.find(party(req.user)).sort('-createdAt').limit(200);
    res.json({ items: orders.map(orderSummary) });
  });

  api.get('/orders/:id', auth(), async (req, res) => {
    res.json(orderView(await find(req), req.user));
  });

  // Change the status only if it is still what we just read, so nothing happens twice.
  async function move(req, order, status, extra = {}) {
    const done = await Order.updateOne({ _id: order._id, status: order.status }, {
      $set: { status, ...extra },
      $push: { history: { status, at: clock() } },
    });
    if (!done.modifiedCount) throw new ApiError(409, 'order_changed');
  }

  api.post('/orders/:id/next', auth('farmer'), validate(z.object({ status: z.string() })), async (req, res) => {
    const order = await find(req);
    const stages = STAGES[order.delivery.method];
    const next = stages[stages.indexOf(order.status) + 1];
    if (order.status === 'cancelled' || !next || next !== req.data.status) throw new ApiError(409, 'order_changed');
    // Cash is paid when the goods arrive.
    await move(req, order, next, next === 'delivered' ? { 'payment.paid': true } : {});
    res.json(orderView(await find(req), req.user));
  });

  // Shop orders can be cancelled until they are packed. A winning bid is a promise to buy.
  api.post('/orders/:id/cancel', auth('buyer'), async (req, res) => {
    const order = await find(req);
    if (order.auction || order.status !== 'placed') throw new ApiError(409, 'cannot_cancel');
    await move(req, order, 'cancelled', { 'payment.paid': false, 'payment.refunded': order.payment.paid });
    await Product.updateOne({ _id: order.product }, { $inc: { stockKg: order.quantityKg } });
    res.json(orderView(await find(req), req.user));
  });
}
