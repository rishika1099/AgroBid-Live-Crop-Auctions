import test from 'node:test';
import assert from 'node:assert/strict';
import { DECLINED_CARD, TEST_CARD, TEST_UPI, checkCard, checkUpi, formatCard, formatExpiry, isDeclined } from '../client/src/payment.js';

const now = new Date(2026, 11, 31);
const card = { number: TEST_CARD, expiry: '12/30', cvv: '123', name: 'Lakshmi' };

test('only the test cards are accepted', () => {
  assert.deepEqual(checkCard(card, now), {});
  assert.deepEqual(checkCard({ ...card, number: DECLINED_CARD }, now), {});
  assert.deepEqual(checkCard({ ...card, number: '4111 1111 1111 1111' }, now), { number: 'use_test_card' });
  assert.equal(isDeclined({ number: DECLINED_CARD }), true);
  assert.equal(isDeclined(card), false);
});

test('a card works until the end of its expiry month', () => {
  assert.deepEqual(checkCard({ ...card, expiry: '12/26' }, now), {});
  for (const expiry of ['11/26', '13/30', '00/30', '1', '']) {
    assert.deepEqual(checkCard({ ...card, expiry }, now), { expiry: 'bad_expiry' }, expiry);
  }
});

test('missing card fields are all reported', () => {
  assert.deepEqual(Object.keys(checkCard({ number: '', expiry: '', cvv: '12', name: ' ' }, now)), ['number', 'expiry', 'cvv', 'name']);
});

test('only test UPI IDs are accepted', () => {
  assert.deepEqual(checkUpi({ upi: TEST_UPI }), {});
  for (const upi of ['someone@okbank', 'buyer', '@test', '']) assert.deepEqual(checkUpi({ upi }), { upi: 'use_test_upi' }, upi);
});

test('numbers are spaced out while typing', () => {
  assert.equal(formatCard('42424'), '4242 4');
  assert.equal(formatCard('4242424242424242999'), TEST_CARD);
  assert.equal(formatExpiry('123'), '12/3');
  assert.equal(formatExpiry('12'), '12');
});
