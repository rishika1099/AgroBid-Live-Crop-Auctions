import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['farmer', 'buyer'], required: true },
  phone: { type: String, default: '' },
  city: { type: String, default: '' },
  saved: [ref('Auction')],
}, { timestamps: true }));

export const Image = model('Image', new Schema({
  owner: { ...ref('User'), required: true },
  type: { type: String, required: true },
  data: { type: Buffer, required: true },
}));

// Bids live inside the auction so that checking the price and recording the bid
// is one atomic update. Two buyers can never both win the same price.
const auctionSchema = new Schema({
  seller: { ...ref('User'), required: true },
  crop: { type: String, required: true },
  title: { type: String, required: true },
  harvestDate: { type: Date, required: true },
  quantityKg: { type: Number, required: true },
  startPrice: { type: Number, required: true },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },
  image: ref('Image'),
  highestBid: { type: Number, default: 0 },
  highestBidder: ref('User'),
  bidCount: { type: Number, default: 0 },
  bids: [{
    _id: false,
    bidder: ref('User'),
    name: String,
    amount: Number,
    at: Date,
    hash: String,
  }],
  review: {
    type: new Schema({
      rating: Number, comment: String, at: Date, reply: String,
    }, { _id: false }),
    default: undefined,
  },
}, { timestamps: true });
auctionSchema.index({ endAt: 1 });
auctionSchema.index({ seller: 1, endAt: -1 });
auctionSchema.index({ 'bids.bidder': 1 });

export const Auction = model('Auction', auctionSchema);
