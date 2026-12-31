# AgroBid

An online marketplace where farmers auction their harvest directly to buyers, without middlemen.

**[Try the live demo](https://agrobid-live.onrender.com)**. No sign-up needed. The first visit can take about a minute while the free server wakes up.

**This is a course project.** AgroBid was a group startup idea for Lean Startup Management (MGT1022) at VIT Vellore (Vellore Institute of Technology), Winter Semester 2021-22. This repository has the business plan and a new version of the app, rebuilt from the report in December 2026.

**[Read the full startup plan](docs/STARTUP_PLAN.md)**: the problem, survey, business model, costs, risks and funding.

![Front page with a pixel-art farm](docs/images/home.jpg)

![Buyer page listing live auctions](docs/images/auctions.jpg)

## How it works

1. A farmer lists a crop with a start price and a closing time.
2. Buyers bid. Each bid must beat the last one.
3. When time runs out, the highest bidder wins, chooses pickup or delivery, and pays.
4. The farmer packs and sends the order, and the buyer follows it until it arrives.
5. The buyer can leave a review, and the farmer can reply.

**The shop** sells smaller amounts at a fixed price per kg, with no bidding.

![Tracking an order](docs/images/order.jpg)

**Fair to farmers:** an auction cannot start below the crop's baseline price, and AgroBid's 2% fee is shown before the farmer lists. Baseline prices and the fee are sample figures, set in `server/crops.js`.

**Fair to buyers:** the server decides the time and the price. If two people send the same bid at the same moment, only one is accepted.

**A bid record anyone can check:** each bid gets a code made from the bid and the code before it. If an old bid is edited, the codes stop matching, and the "Check the bid record" button says so. It is not a blockchain: whoever runs the site could still rebuild the whole record.

Buyers can also search, save auctions for later and compare prices per kg.

Listings without a photo from the farmer show a stock photo of the crop, labelled "Sample photo" ([credits](docs/PHOTO_CREDITS.md)).

The app works on phones, shrinks photos before upload, and is available in English, Hindi and Telugu. The Hindi and Telugu text has not been checked by a native speaker.

![Bidding on an auction](docs/images/bidding.jpg)

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first run downloads MongoDB, so it takes longer. It keeps its data in `.data/` and adds sample auctions. Demo logins are at the top of `server/seed.js`. Delete `.data/` to start over.

## Test it

```bash
npm test
```

## Put it online

Copy `.env.example` to `.env`, then set `MONGODB_URI` (for example a MongoDB Atlas database) and `JWT_SECRET`. The site must be served over HTTPS.

```bash
npm run build
npm start
```

**As a free demo**, no database is needed. On [Render](https://render.com), create a web service from this repository with the build command `npm ci --include=dev && npm run build`, the start command `npm start`, and the environment variables `DEMO=true` and `MONGOMS_PREFER_GLOBAL_PATH=false`. The demo has sample accounts, and everything in it resets on every restart.

## Files

| Path | What it does |
|---|---|
| `docs/STARTUP_PLAN.md` | The startup plan |
| `server/app.js` | Accounts, auctions, bids and reviews |
| `server/shop.js` | The shop, orders and payment |
| `server/delivery.js` | Cities and delivery prices |
| `server/models.js` | What is stored in MongoDB |
| `server/crops.js` | Baseline prices and the fee |
| `client/src/pages/` | One file per screen |
| `client/src/payment.js` | Test cards and payment form checks |
| `client/src/theme.js` | Colours, lettering and frames |
| `client/src/i18n.jsx` | Translations |
| `art/make_art.py` | Draws the pixel art |
| `tests/` | API tests |

Built with React, Material UI, Express and MongoDB.

The pixel art is original, drawn by `art/make_art.py`, in the spirit of cosy farming games like Stardew Valley (no game assets are used).

## Good to know

- **Payment is for practice.** The payment page has card and UPI forms, but accepts only the test details shown on it, and refuses real ones. What you type is not sent to the server or saved, and no money moves. To take real payments, use a payment company such as Razorpay.
- **Delivery** is priced per kilometre between the cities in `server/delivery.js`, at a sample rate. The farmer sends the goods and updates the order.
