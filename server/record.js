import { createHash } from 'node:crypto';

// Every bid stores a code made from its own details plus the code of the bid before it.
// Changing or removing an old bid breaks every code after it, so tampering shows.
// client/src/record.js repeats this calculation in the browser to check the record.
export const FIRST = '0'.repeat(64);

export const bidHash = (previous, auctionId, { name, amount, at }) => createHash('sha256')
  .update([previous, auctionId, name, amount, at.toISOString()].join('\n'))
  .digest('hex');
