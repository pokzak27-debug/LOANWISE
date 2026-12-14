const assert = require('node:assert/strict');
const { test } = require('node:test');
require('../loan-math');

const { number, monthlyPayment, extraPayments } = globalThis.LoanMath;

test('rejects invalid rates and terms while accepting explicit zero', () => {
  assert.equal(number('', 0, 100), null);
  assert.equal(number('-5', 0, 100), null);
  assert.equal(number('0', 0, 100), 0);
  assert.equal(number('601', 1, 600, true), null);
  assert.equal(number('12.5', 1, 600, true), null);
});

test('amortization stays finite at zero and near-zero rates', () => {
  assert.equal(monthlyPayment(12000, 0, 12), 1000);
  assert.equal(monthlyPayment(12000, 6, 12).toFixed(2), '1032.80');
  assert.ok(Math.abs(monthlyPayment(12000, 1e-20, 12) - 1000) < 1e-8);
});

test('extra payments save interest only when the borrower pays extra', () => {
  const regular = extraPayments(12000, 6, 60, 0);
  const extra = extraPayments(12000, 6, 60, 100);
  assert.equal(regular.months, 60);
  assert.equal(regular.interestSaved, 0);
  assert.ok(extra.months < regular.months);
  assert.ok(extra.interestSaved > 0);
});
