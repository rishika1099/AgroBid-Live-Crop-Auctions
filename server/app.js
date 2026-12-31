import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { User, Auction, Image, Order } from './models.js';
import { ApiError, text, validate } from './http.js';
import { CITIES, deliveryPrices } from './delivery.js';
import { addShop } from './shop.js';
import { bidHash, FIRST } from './record.js';
import { DEMO_BUYER, DEMO_FARMER, DEMO_PASSWORD } from './seed.js';
import { CROPS, FEE_RATE, minStartPrice, feeFor } from './crops.js';

const DAY = 24 * 60 * 60 * 1000;
const MAX_RUPEES = 1_000_000_000;

const schemas = {
  signup: z.object({
    name: text(60),
    email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
    // bcrypt ignores everything after 72 bytes, so refuse longer passwords.
    password: z.string().min(8).refine((p) => Buffer.byteLength(p) <= 72),
    role: z.enum(['farmer', 'buyer']),
  }),
  login: z.object({ email: z.string().trim().toLowerCase(), password: z.string() }),
  profile: z.object({
    name: text(60),
    phone: z.string().trim().regex(/^(\+?[0-9 -]{7,16})?$/),
    city: z.string().trim().max(80),
  }),
  auction: z.object({
    crop: z.enum(Object.keys(CROPS)),
    title: text(100),
    harvestDate: z.coerce.date(),
    quantityKg: z.number().int().min(1).max(1_000_000),
    startPrice: z.number().int().min(1).max(MAX_RUPEES),
    startAt: z.coerce.date(),
    durationMinutes: z.number().int().min(1).max(30 * 24 * 60),
    image: z.string().refine(mongoose.isValidObjectId).nullish(),
  }),
  bid: z.object({ amount: z.number().int().min(1).max(MAX_RUPEES) }),
  review: z.object({ rating: z.number().int().min(1).max(5), comment: text(500) }),
  reply: z.object({ reply: text(500) }),
};

const body = (name) => validate(schemas[name]);

// Trust the file's own first bytes, not the type the browser claims.
function imageType(b) {
  if (!Buffer.isBuffer(b) || b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

const me = (u) => ({
  id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, city: u.city, saved: u.saved,
});

const summary = (a) => ({
  id: a.id,
  crop: a.crop,
  title: a.title,
  harvestDate: a.harvestDate,
  quantityKg: a.quantityKg,
  startPrice: a.startPrice,
  startAt: a.startAt,
  endAt: a.endAt,
  image: a.image ?? null,
  highestBid: a.highestBid,
  bidCount: a.bidCount,
  seller: { id: a.seller.id, name: a.seller.name, city: a.seller.city },
  review: a.review ?? null,
});

export function createApp({ jwtSecret, production = false, demo = false, clock = () => new Date(), authLimit = 20 }) {
  if (!jwtSecret) throw new Error('jwtSecret is required');
  const app = express();
  app.disable('x-powered-by');
  if (production) app.set('trust proxy', 1);
  app.use(helmet({
    // Vite's dev server needs inline scripts, so the policy is only on for the built site.
    contentSecurityPolicy: production && {
      directives: { 'img-src': ["'self'", 'data:', 'blob:'] },
    },
  }));

  const api = express.Router();
  app.use('/api', api);
  api.use(cookieParser());
  api.use(express.json({ limit: '20kb' }));

  const cookie = { httpOnly: true, sameSite: 'lax', secure: production, path: '/' };
  const signIn = (res, user) => {
    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: '7d', algorithm: 'HS256' });
    res.cookie('session', token, { ...cookie, maxAge: 7 * DAY });
  };

  const auth = (role) => async (req, res, next) => {
    let id;
    try {
      id = jwt.verify(req.cookies.session, jwtSecret, { algorithms: ['HS256'] }).sub;
    } catch {
      throw new ApiError(401, 'login_required');
    }
    req.user = await User.findById(id);
    if (!req.user) throw new ApiError(401, 'login_required');
    if (role && req.user.role !== role) throw new ApiError(403, `${role}_only`);
    next();
  };

  api.param('id', (req, res, next, id) => {
    if (!/^[0-9a-f]{24}$/i.test(id)) throw new ApiError(404, 'not_found');
    next();
  });

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: authLimit,
    skipSuccessfulRequests: true,
    handler: () => { throw new ApiError(429, 'too_many'); },
  });

  // Accounts

  const demoLogins = {
    farmer: { email: DEMO_FARMER, password: DEMO_PASSWORD },
    buyer: { email: DEMO_BUYER, password: DEMO_PASSWORD },
  };
  api.get('/config', (req, res) => res.json({ crops: CROPS, feeRate: FEE_RATE, cities: CITIES, demo: demo && demoLogins }));

  api.post('/signup', limiter, body('signup'), async (req, res) => {
    const { password, ...rest } = req.data;
    const passwordHash = await bcrypt.hash(password, 10);
    let user;
    try {
      user = await User.create({ ...rest, passwordHash });
    } catch (e) {
      if (e.code === 11000) throw new ApiError(409, 'email_taken');
      throw e;
    }
    signIn(res, user);
    res.status(201).json(me(user));
  });

  const dummyHash = bcrypt.hashSync('no such user', 10);
  api.post('/login', limiter, body('login'), async (req, res) => {
    const user = await User.findOne({ email: req.data.email }).select('+passwordHash');
    // Always compare, so response time does not reveal which emails exist.
    const ok = await bcrypt.compare(req.data.password, user?.passwordHash ?? dummyHash);
    if (!user || !ok) throw new ApiError(401, 'bad_login');
    signIn(res, user);
    res.json(me(user));
  });

  api.post('/logout', (req, res) => {
    res.clearCookie('session', cookie);
    res.status(204).end();
  });

  api.get('/me', auth(), (req, res) => res.json(me(req.user)));

  api.put('/me', auth(), body('profile'), async (req, res) => {
    req.user.set(req.data);
    await req.user.save();
    res.json(me(req.user));
  });

  // Photos are kept in MongoDB because hosts like Heroku wipe the disk on every restart.

  api.post('/images', auth('farmer'), express.raw({ type: 'image/*', limit: '2mb' }), async (req, res) => {
    const type = imageType(req.body);
    if (!type) throw new ApiError(400, 'bad_image');
    const image = await Image.create({ owner: req.user.id, type, data: req.body });
    res.status(201).json({ id: image.id });
  });

  api.get('/images/:id', async (req, res) => {
    const image = await Image.findById(req.params.id);
    if (!image) throw new ApiError(404, 'not_found');
    res.set('Cache-Control', 'public, max-age=31536000, immutable').type(image.type).send(image.data);
  });

  // Auctions. Whether one is upcoming, live or ended always follows from its two times,
  // so nothing has to run at the closing moment for the highest bidder to win.

  const find = (filter) => Auction.find(filter).populate('seller');

  api.get('/auctions', auth(), async (req, res) => {
    const now = clock();
    const crop = Object.hasOwn(CROPS, req.query.crop ?? '') ? { crop: req.query.crop } : {};
    const [live, upcoming, past] = await Promise.all([
      find({ ...crop, startAt: { $lte: now }, endAt: { $gt: now } }).select('-bids').sort('endAt').limit(100),
      find({ ...crop, startAt: { $gt: now } }).select('-bids').sort('startAt').limit(50),
      find({ ...crop, endAt: { $lte: now } }).select('-bids').sort('-endAt').limit(30),
    ]);
    res.json({ live: live.map(summary), upcoming: upcoming.map(summary), past: past.map(summary) });
  });

  api.post('/auctions', auth('farmer'), body('auction'), async (req, res) => {
    const { durationMinutes, image, ...data } = req.data;
    const now = clock();
    // The form fills in the current minute, which is slightly past by the time it is sent.
    if (data.startAt < now) {
      if (now - data.startAt > 10 * 60 * 1000) throw new ApiError(400, 'start_in_past');
      data.startAt = now;
    }
    if (data.startAt - now > 90 * DAY) throw new ApiError(400, 'start_too_far');
    // One day of slack: the harvest date has no time zone.
    if (data.harvestDate - now > DAY) throw new ApiError(400, 'harvest_in_future');
    const minimum = minStartPrice(data.crop, data.quantityKg);
    if (data.startPrice < minimum) throw new ApiError(400, 'below_baseline', { minimum });
    if (image && !(await Image.exists({ _id: image, owner: req.user.id }))) {
      throw new ApiError(400, 'bad_image');
    }
    const auction = await Auction.create({
      ...data,
      image: image ?? undefined,
      endAt: new Date(data.startAt.getTime() + durationMinutes * 60 * 1000),
      seller: req.user.id,
    });
    res.status(201).json({ id: auction.id });
  });

  async function detail(id, user) {
    const a = await Auction.findById(id).populate('seller highestBidder');
    if (!a) throw new ApiError(404, 'not_found');
    const [rating] = await Auction.aggregate([
      { $match: { seller: a.seller._id, 'review.rating': { $exists: true } } },
      { $group: { _id: null, average: { $avg: '$review.rating' }, count: { $sum: 1 } } },
    ]);
    const mine = a.seller.id === user.id;
    const leading = a.highestBidder?.id === user.id;
    const view = {
      ...summary(a),
      rating: rating ? { average: rating.average, count: rating.count } : null,
      mine,
      leading,
      bids: a.bids.slice(0, 10).map((b) => ({ name: b.name, amount: b.amount, at: b.at, hash: b.hash })),
    };
    // Contact details are shared only between the farmer and the winner, only after the sale.
    if (a.endAt <= clock() && a.highestBidder && (mine || leading)) {
      const other = mine ? a.highestBidder : a.seller;
      view.contact = { name: other.name, email: other.email, phone: other.phone, city: other.city };
      if (mine) {
        const fee = feeFor(a.highestBid);
        view.sale = { price: a.highestBid, fee, earned: a.highestBid - fee };
      }
      const order = await Order.exists({ auction: a._id });
      if (order) view.order = order._id;
      else if (leading) view.deliveryPrices = deliveryPrices(a.seller.city);
    }
    return view;
  }

  api.get('/auctions/:id', auth(), async (req, res) => {
    res.json(await detail(req.params.id, req.user));
  });

  api.post('/auctions/:id/bids', auth('buyer'), body('bid'), async (req, res) => {
    const { id } = req.params;
    const { amount } = req.data;
    // Check, then save only if no other bid arrived in between. If one did, check again.
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const now = clock();
      const a = await Auction.findById(id).select({ bids: { $slice: 1 } });
      if (!a) throw new ApiError(404, 'not_found');
      if (now < a.startAt) throw new ApiError(409, 'not_started');
      if (now >= a.endAt) throw new ApiError(409, 'ended');
      if (a.highestBidder?.equals(req.user._id)) throw new ApiError(409, 'already_leading');
      const minimum = Math.max(a.startPrice, a.highestBid + 1);
      if (amount < minimum) throw new ApiError(409, 'bid_too_low', { minimum });

      const bid = { bidder: req.user._id, name: req.user.name.split(/\s+/)[0], amount, at: now };
      bid.hash = bidHash(a.bids[0]?.hash ?? FIRST, a.id, bid);
      const saved = await Auction.updateOne({ _id: id, bidCount: a.bidCount }, {
        $set: { highestBid: amount, highestBidder: req.user._id },
        $inc: { bidCount: 1 },
        $push: { bids: { $each: [bid], $position: 0 } },
      });
      if (saved.modifiedCount) return res.status(201).json(await detail(id, req.user));
    }
    throw new ApiError(503, 'server');
  });

  // The whole bid record, oldest first, so anyone signed in can check it.
  api.get('/auctions/:id/record', auth(), async (req, res) => {
    const a = await Auction.findById(req.params.id);
    if (!a) throw new ApiError(404, 'not_found');
    const bids = a.bids.map(({ name, amount, at, hash }) => ({ name, amount, at, hash })).reverse();
    res.json({ id: a.id, bids });
  });

  api.post('/auctions/:id/review', auth('buyer'), body('review'), async (req, res) => {
    const now = clock();
    const updated = await Auction.findOneAndUpdate(
      { _id: req.params.id, endAt: { $lte: now }, highestBidder: req.user._id, review: { $exists: false } },
      { $set: { review: { ...req.data, at: now } } },
    );
    if (!updated) throw new ApiError(403, 'cannot_review');
    res.status(201).json(await detail(req.params.id, req.user));
  });

  api.post('/auctions/:id/reply', auth('farmer'), body('reply'), async (req, res) => {
    const updated = await Auction.findOneAndUpdate(
      { _id: req.params.id, seller: req.user._id, review: { $exists: true }, 'review.reply': { $exists: false } },
      { $set: { 'review.reply': req.data.reply } },
    );
    if (!updated) throw new ApiError(403, 'cannot_reply');
    res.status(201).json(await detail(req.params.id, req.user));
  });

  // Saved auctions

  api.get('/saved', auth(), async (req, res) => {
    const items = await find({ _id: { $in: req.user.saved } }).select('-bids').sort('endAt');
    res.json({ items: items.map(summary) });
  });

  const setSaved = (operator) => async (req, res) => {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { [operator]: { saved: req.params.id } },
      { returnDocument: 'after' },
    );
    res.json(me(user));
  };
  api.put('/saved/:id', auth(), async (req, res, next) => {
    if (!(await Auction.exists({ _id: req.params.id }))) throw new ApiError(404, 'not_found');
    next();
  }, setSaved('$addToSet'));
  api.delete('/saved/:id', auth(), setSaved('$pull'));

  // "My sales" for farmers, "My bids" for buyers.

  api.get('/mine', auth(), async (req, res) => {
    const now = clock();
    if (req.user.role === 'farmer') {
      const auctions = await find({ seller: req.user._id }).select('-bids').sort('-endAt');
      const totals = { sold: 0, sales: 0, fees: 0, earned: 0, aboveStart: 0 };
      const items = auctions.map((a) => {
        if (a.endAt > now || !a.highestBid) return summary(a);
        const fee = feeFor(a.highestBid);
        totals.sold += 1;
        totals.sales += a.highestBid;
        totals.fees += fee;
        totals.earned += a.highestBid - fee;
        totals.aboveStart += a.highestBid - a.startPrice;
        return { ...summary(a), fee, earned: a.highestBid - fee };
      });
      const orders = await Order.find({ seller: req.user._id, product: { $exists: true }, status: { $ne: 'cancelled' } });
      for (const o of orders) {
        totals.sold += 1;
        totals.sales += o.price;
        totals.fees += o.fee;
        totals.earned += o.price - o.fee;
      }
      return res.json({ items, totals });
    }
    const auctions = await find({ 'bids.bidder': req.user._id }).sort('-endAt');
    res.json({
      items: auctions.map((a) => ({
        ...summary(a),
        leading: a.highestBidder.equals(req.user._id),
        // Newest first, and every bid beats the last, so the first match is their highest.
        myBid: a.bids.find((b) => b.bidder.equals(req.user._id)).amount,
      })),
    });
  });

  addShop(api, { auth, clock });

  api.use(() => { throw new ApiError(404, 'not_found'); });

  api.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ApiError) return res.status(err.status).json({ code: err.code, ...err.extra });
    if (err.type === 'entity.too.large') return res.status(413).json({ code: 'too_large' });
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ code: 'invalid' });
    console.error(err);
    res.status(500).json({ code: 'server' });
  });

  return app;
}
