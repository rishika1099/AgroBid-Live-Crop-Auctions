import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { checkRecord } from '../client/src/record.js';
import { createApp } from '../server/app.js';
import { User, Auction, Image } from '../server/models.js';

const MINUTE = 60_000;
let mongo;
let now;
let app;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  await User.init();
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await Promise.all([User, Auction, Image].map((m) => m.deleteMany({})));
  now = new Date('2026-01-10T10:00:00Z');
  app = createApp({ jwtSecret: 'test', clock: () => now, authLimit: 1000 });
});

async function join(role, name) {
  const agent = request.agent(app);
  const res = await agent.post('/api/signup')
    .send({ name, email: `${name.replace(/\W/g, '')}@example.com`, password: 'password1', role });
  assert.equal(res.status, 201);
  return agent;
}

const lot = (extra = {}) => ({
  crop: 'banana', title: 'Fresh Bananas', harvestDate: '2026-01-08', quantityKg: 100,
  startPrice: 2000, startAt: now.toISOString(), durationMinutes: 60, ...extra,
});

async function market(extra) {
  const farmer = await join('farmer', 'Farmer One');
  const buyer = await join('buyer', 'Buyer One');
  const rival = await join('buyer', 'Rival Two');
  const res = await farmer.post('/api/auctions').send(lot(extra));
  assert.equal(res.status, 201);
  const url = `/api/auctions/${res.body.id}`;
  return { farmer, buyer, rival, url, bid: (who, amount) => who.post(`${url}/bids`).send({ amount }) };
}

test('accounts: sign up, duplicate email, wrong password, log out', async () => {
  const a = await join('buyer', 'Asha Test');
  const meRes = await a.get('/api/me');
  assert.equal(meRes.body.role, 'buyer');
  assert.equal(meRes.body.passwordHash, undefined);
  const dup = await request(app).post('/api/signup')
    .send({ name: 'X', email: 'ASHATEST@example.com', password: 'password1', role: 'buyer' });
  assert.equal(dup.body.code, 'email_taken');
  const bad = await request(app).post('/api/login').send({ email: 'ashatest@example.com', password: 'nope' });
  assert.equal(bad.status, 401);
  const injected = await request(app).post('/api/login').send({ email: { $ne: '' }, password: { $ne: '' } });
  assert.equal(injected.status, 400);
  await a.post('/api/logout');
  assert.equal((await a.get('/api/me')).status, 401);
});

test('repeated failed logins are blocked', async () => {
  app = createApp({ jwtSecret: 'test', authLimit: 3 });
  const attempt = () => request(app).post('/api/login').send({ email: 'a@example.com', password: 'x' });
  for (let i = 0; i < 3; i += 1) assert.equal((await attempt()).status, 401);
  assert.equal((await attempt()).status, 429);
});

test('roles: buyers cannot sell and farmers cannot bid', async () => {
  const { farmer, buyer, bid } = await market();
  assert.equal((await buyer.post('/api/auctions').send(lot())).body.code, 'farmer_only');
  assert.equal((await bid(farmer, 5000)).body.code, 'buyer_only');
  assert.equal((await request(app).get('/api/auctions')).status, 401);
});

test('an auction cannot start below the baseline price', async () => {
  const { farmer } = await market();
  const res = await farmer.post('/api/auctions').send(lot({ startPrice: 1799 }));
  assert.equal(res.body.code, 'below_baseline');
  assert.equal(res.body.minimum, 1800);
  assert.equal((await farmer.post('/api/auctions').send(lot({ startPrice: 1800 }))).status, 201);
});

test('bids must meet the start price and beat the highest bid', async () => {
  const { buyer, rival, bid } = await market();
  assert.equal((await bid(buyer, 1999)).body.minimum, 2000);
  const first = await bid(buyer, 2000);
  assert.equal(first.status, 201);
  assert.equal(first.body.leading, true);
  assert.equal((await bid(rival, 2000)).body.minimum, 2001);
  assert.equal((await bid(buyer, 3000)).body.code, 'already_leading');
  assert.equal((await bid(rival, 2500.5)).status, 400);
  const second = await bid(rival, 2500);
  assert.deepEqual(second.body.bids.map((b) => [b.name, b.amount]), [['Rival', 2500], ['Buyer', 2000]]);
});

test('two identical bids at the same moment: exactly one is accepted', async () => {
  const { buyer, rival, bid, url } = await market();
  const results = await Promise.all([bid(buyer, 2200), bid(rival, 2200)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal((await buyer.get(url)).body.bidCount, 1);
});

test('bids are refused before the start and from the closing moment', async () => {
  const start = new Date(now.getTime() + 30 * MINUTE).toISOString();
  const { buyer, bid } = await market({ startAt: start });
  assert.equal((await bid(buyer, 2000)).body.code, 'not_started');
  now = new Date(now.getTime() + 90 * MINUTE);
  assert.equal((await bid(buyer, 2000)).body.code, 'ended');
});

test('after the close: winner, fee, contact details, review and reply', async () => {
  const { farmer, buyer, rival, bid, url } = await market();
  await bid(rival, 2100);
  await bid(buyer, 3000);
  assert.equal((await farmer.get(url)).body.contact, undefined);
  const review = { rating: 4, comment: 'Good' };
  assert.equal((await buyer.post(`${url}/review`).send(review)).status, 403);

  now = new Date(now.getTime() + 60 * MINUTE);
  const sold = (await farmer.get(url)).body;
  assert.deepEqual(sold.sale, { price: 3000, fee: 60, earned: 2940 });
  assert.equal(sold.contact.name, 'Buyer One');
  assert.equal((await buyer.get(url)).body.contact.name, 'Farmer One');
  const loser = (await rival.get(url)).body;
  assert.equal(loser.contact, undefined);
  assert.equal(loser.sale, undefined);

  assert.equal((await rival.post(`${url}/review`).send(review)).status, 403);
  assert.equal((await farmer.post(`${url}/reply`).send({ reply: 'Hi' })).status, 403);
  assert.equal((await buyer.post(`${url}/review`).send(review)).status, 201);
  assert.equal((await buyer.post(`${url}/review`).send(review)).status, 403);
  const replied = await farmer.post(`${url}/reply`).send({ reply: 'Thank you' });
  assert.equal(replied.body.review.reply, 'Thank you');
  assert.deepEqual(replied.body.rating, { average: 4, count: 1 });

  assert.deepEqual((await farmer.get('/api/mine')).body.totals,
    { sold: 1, sales: 3000, fees: 60, earned: 2940, aboveStart: 1000 });
  assert.equal((await rival.get('/api/mine')).body.items[0].leading, false);
  assert.equal((await rival.get('/api/mine')).body.items[0].myBid, 2100);
  const list = (await buyer.get('/api/auctions')).body;
  assert.deepEqual([list.live.length, list.upcoming.length, list.past.length], [0, 0, 1]);
});

test('photos: real images only, and only your own', async () => {
  const farmer = await join('farmer', 'Photo Farmer');
  const other = await join('farmer', 'Other Farmer');
  const send = (data) => farmer.post('/api/images').set('Content-Type', 'image/png').send(data);
  assert.equal((await send(Buffer.from('<svg onload="alert(1)"></svg>'))).body.code, 'bad_image');
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(20)]);
  const { id } = (await send(png)).body;
  const got = await request(app).get(`/api/images/${id}`);
  assert.equal(got.headers['content-type'], 'image/png');
  assert.equal((await other.post('/api/auctions').send(lot({ image: id }))).body.code, 'bad_image');
  assert.equal((await farmer.post('/api/auctions').send(lot({ image: id }))).status, 201);
});

test('bid record: every bid is linked, and any later edit is detected', async () => {
  const { buyer, rival, bid, url } = await market();
  await bid(buyer, 2000);
  await bid(rival, 2300);
  await bid(buyer, 2600);
  const record = (await rival.get(`${url}/record`)).body;
  assert.deepEqual(record.bids.map((b) => b.amount), [2000, 2300, 2600]);
  assert.equal(record.bids[0].bidder, undefined);
  assert.equal(await checkRecord(record), true);

  const edit = (change) => { const copy = structuredClone(record); change(copy.bids); return checkRecord(copy); };
  assert.equal(await edit((b) => { b[1].amount = 2400; }), false);
  assert.equal(await edit((b) => { b[0].name = 'Someone'; }), false);
  assert.equal(await edit((b) => { b[2].at = now.toISOString().replace('2026', '2025'); }), false);
  assert.equal(await edit((b) => { b.splice(1, 1); }), false);
  assert.equal((await request(app).get(`${url}/record`)).status, 401);
});

test('many bids at once leave one unbroken record', async () => {
  const { buyer, url } = await market();
  const others = await Promise.all([...'abcdef'].map((c) => join('buyer', `Crowd ${c}`)));
  const results = await Promise.all(others.map((o, i) => o.post(`${url}/bids`).send({ amount: 2100 + i * 10 })));
  assert.ok(results.every((r) => [201, 409].includes(r.status)));
  const record = (await buyer.get(`${url}/record`)).body;
  assert.equal(record.bids.length, results.filter((r) => r.status === 201).length);
  assert.equal(record.bids.at(-1).amount, 2150);
  assert.equal(await checkRecord(record), true);
});

test('saved auctions: add, list, remove', async () => {
  const { buyer, rival, url } = await market();
  const id = url.split('/').at(-1);
  assert.deepEqual((await buyer.put(`/api/saved/${id}`)).body.saved, [id]);
  assert.deepEqual((await buyer.put(`/api/saved/${id}`)).body.saved, [id]);
  assert.equal((await buyer.get('/api/saved')).body.items[0].id, id);
  assert.equal((await rival.get('/api/saved')).body.items.length, 0);
  assert.deepEqual((await buyer.delete(`/api/saved/${id}`)).body.saved, []);
  assert.equal((await buyer.put('/api/saved/aaaaaaaaaaaaaaaaaaaaaaaa')).status, 404);
});
