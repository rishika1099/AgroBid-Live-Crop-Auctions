// Dummy payment. Only these test details work, so a real card or UPI ID is always refused.
// Nothing typed on the payment page is sent to the server or saved.
export const TEST_CARD = '4242 4242 4242 4242';
export const DECLINED_CARD = '4000 0000 0000 0002';
export const TEST_UPI = 'buyer@test';

const digits = (s) => s.replace(/\D/g, '');

export const formatCard = (s) => digits(s).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
export const formatExpiry = (s) => digits(s).slice(0, 4).replace(/^(..)(?=.)/, '$1/');
export const formatCvv = (s) => digits(s).slice(0, 3);

// Each check returns the fields that are wrong, as { field: translation key }.
export function checkCard({ number, expiry, cvv, name }, now = new Date()) {
  const wrong = {};
  if (![TEST_CARD, DECLINED_CARD].includes(formatCard(number))) wrong.number = 'use_test_card';
  const [month, year] = expiry.split('/').map(Number);
  const valid = /^\d\d\/\d\d$/.test(expiry) && month >= 1 && month <= 12;
  // A card works until the end of its expiry month.
  if (!valid || new Date(2000 + year, month, 1) <= now) wrong.expiry = 'bad_expiry';
  if (!/^\d{3}$/.test(cvv)) wrong.cvv = 'bad_cvv';
  if (!name.trim()) wrong.name = 'bad_name';
  return wrong;
}

export const checkUpi = ({ upi }) => (/^[\w.-]+@test$/i.test(upi.trim()) ? {} : { upi: 'use_test_upi' });

export const isDeclined = ({ number }) => formatCard(number) === DECLINED_CARD;
