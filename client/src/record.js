// Recalculates every code in a bid record, oldest first. See server/record.js.
export async function checkRecord({ id, bids }) {
  let previous = '0'.repeat(64);
  let highest = 0;
  for (const { name, amount, at, hash } of bids) {
    const bytes = new TextEncoder().encode([previous, id, name, amount, at].join('\n'));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const expected = [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (hash !== expected || amount <= highest) return false;
    previous = hash;
    highest = amount;
  }
  return true;
}
