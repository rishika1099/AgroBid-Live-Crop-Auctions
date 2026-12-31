import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, Auction, Order, Product } from './models.js';
import { feeFor } from './crops.js';
import { deliveryPrices } from './delivery.js';
import { bidHash, FIRST } from './record.js';

// Made-up accounts, created only in an empty local or demo database, never in one set by MONGODB_URI.
export const DEMO_PASSWORD = 'harvest123';
export const DEMO_FARMER = 'farmer@example.com';
export const DEMO_BUYER = 'buyer@example.com';

const HOUR = 60 * 60 * 1000;

export async function seedIfEmpty() {
  if (await User.exists({})) return false;
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [farmer, farmer2, buyer, buyer2] = await User.create([
    { name: 'Murugan Selvam', email: DEMO_FARMER, role: 'farmer', city: 'Vellore', phone: '00000 00001' },
    { name: 'Ramesh Patil', email: 'farmer2@example.com', role: 'farmer', city: 'Nashik', phone: '00000 00002' },
    { name: 'Lakshmi Kumar', email: DEMO_BUYER, role: 'buyer', city: 'Chennai', phone: '00000 00003' },
    { name: 'Suresh Gowda', email: 'buyer2@example.com', role: 'buyer', city: 'Bengaluru', phone: '00000 00004' },
  ].map((u) => ({ ...u, passwordHash })), { ordered: true });

  const now = Date.now();
  const at = (hours) => new Date(now + hours * HOUR);
  const lot = (seller, crop, title, quantityKg, startPrice, start, end, bids = [], review) => {
    const _id = new mongoose.Types.ObjectId();
    let hash = FIRST;
    const list = bids.map(([bidder, amount, hour]) => {
      const bid = { bidder, name: bidder.name.split(' ')[0], amount, at: at(hour) };
      hash = bidHash(hash, _id.toString(), bid);
      return { ...bid, hash };
    }).reverse();
    return {
      _id,
      seller, crop, title, quantityKg, startPrice, review,
      startAt: at(start), endAt: at(end), harvestDate: at(start - 48),
      bids: list, bidCount: list.length,
      highestBid: list[0]?.amount ?? 0, highestBidder: list[0]?.bidder,
    };
  };
  const auctions = await Auction.create([
    lot(farmer, 'grapes', 'Fresh Grapes', 50, 2300, -1, 2, [[buyer2, 2300, -0.8], [buyer, 2600, -0.5]]),
    lot(farmer2, 'onion', 'Red Onions', 200, 3200, -3, 5, [[buyer, 3300, -2], [buyer2, 3650, -1]]),
    lot(farmer, 'banana', 'Fresh Bananas', 100, 1900, -0.5, 26),
    lot(farmer2, 'wheat', 'Sharbati Wheat', 500, 12500, 6, 30),
    lot(farmer, 'mango', 'Alphonso Mangoes', 40, 2400, -80, -72, [[buyer2, 2500, -79], [buyer, 3400, -75]],
      { rating: 5, comment: 'Ripe, well packed and on time.', at: at(-40) }),
    lot(farmer, 'tomato', 'Vine Tomatoes', 80, 1200, -60, -50, [[buyer2, 1500, -55]]),
    lot(farmer2, 'potato', 'Table Potatoes', 300, 3900, -40, -30, [[buyer, 4200, -35]]),
    lot(farmer2, 'maize', 'Sweet Maize', 60, 1300, -30, -20),
  ]);

  const shelf = (seller, crop, title, stockKg, pricePerKg) => ({ seller, crop, title, stockKg, pricePerKg, harvestDate: at(-40) });
  const products = await Product.create([
    shelf(farmer2, 'potato', 'Washed Potatoes', 250, 24),
    shelf(farmer, 'tomato', 'Country Tomatoes', 90, 32),
    shelf(farmer2, 'onion', 'Nashik Onions', 180, 34),
    shelf(farmer, 'banana', 'Yelakki Bananas', 60, 58),
    shelf(farmer, 'rice', 'Ponni Rice', 400, 52),
    shelf(farmer2, 'grapes', 'Thompson Grapes', 45, 95),
  ], { ordered: true });

  const order = (item, seller, quantityKg, price, method, city, stages, payment) => ({
    ...item, seller, buyer, quantityKg, price,
    fee: feeFor(price),
    delivery: { method, address: '12 Lake View Road', ...deliveryPrices(seller.city).find((q) => q.city === city) },
    payment: { method: payment, paid: true, reference: 'ABSAMPLE' },
    status: stages.at(-1)[0],
    history: stages.map(([status, hour]) => ({ status, at: at(hour) })),
  });
  const rice = products.find((p) => p.crop === 'rice');
  const mangoes = auctions.find((a) => a.crop === 'mango');
  await Order.create([
    order({ auction: mangoes, crop: 'mango', title: mangoes.title }, farmer, 40, 3400, 'delivery', 'Chennai',
      [['placed', -71], ['packed', -66], ['sent', -60], ['delivered', -46]], 'upi'),
    order({ product: rice, crop: 'rice', title: rice.title }, farmer, 25, 1300, 'delivery', 'Chennai',
      [['placed', -20], ['packed', -8]], 'card'),
  ]);
  return true;
}
