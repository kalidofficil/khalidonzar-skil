/*
 * Math tests. Run from the debt-payoff-app folder with:
 *   node --test tests/
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/payoff-math.js');
const EXAMPLE = require('../src/example-data.js');

// ---------------------------------------------------------------------------
// 1. THE TARGETS: what Debt-Payoff-Planner.xlsx shows for its example copy
//    ($150 extra per month), with every formula calculated by LibreOffice.
//    These numbers are fixed. Never edit them to make the code pass.
// ---------------------------------------------------------------------------
const TARGETS = {
  snowball: { months: 41, interest: 3445.29 },
  avalanche: { months: 41, interest: 3385.70 },
  minimums: { months: 118, interest: 10971.74 }
};

const waitingForSpreadsheet = EXAMPLE.source !== 'spreadsheet'
  ? 'WAITING: example-data.js is not marked as the spreadsheet example'
  : false;

test('TARGET: example data matches the spreadsheet to the cent', { todo: waitingForSpreadsheet }, () => {
  const r = M.compareAll(EXAMPLE.debts, 150);
  for (const key of Object.keys(TARGETS)) {
    console.log(`  ${key.padEnd(9)} got ${r[key].months} months, $${r[key].totalInterest.toFixed(2)}` +
      `   target ${TARGETS[key].months} months, $${TARGETS[key].interest.toFixed(2)}`);
  }
  for (const key of Object.keys(TARGETS)) {
    assert.equal(r[key].months, TARGETS[key].months, `${key} months`);
    assert.equal(r[key].totalInterest, TARGETS[key].interest, `${key} interest`);
  }
});

// ---------------------------------------------------------------------------
// 2. Hand-checked cases (worked out on paper, see comments).
// ---------------------------------------------------------------------------
test('one debt: interest first, rounded to cents, smaller last payment', () => {
  // $100 at 12% APR, $50 minimum:
  // m1: +1.00 -> 101.00, pay 50 -> 51.00
  // m2: +0.51 -> 51.51,  pay 50 -> 1.51
  // m3: +0.02 -> 1.53,   pay 1.53 (last payment is only what is owed) -> 0
  const r = M.simulate([{ name: 'A', balance: 100, apr: 12, minPayment: 50 }], { method: 'minimums' });
  assert.equal(r.months, 3);
  assert.equal(r.totalInterest, 1.53);
  assert.equal(r.totalPaid, 101.53);
});

test('zero interest debt: balance / payment months, no interest', () => {
  const r = M.simulate([{ name: 'A', balance: 1000, apr: 0, minPayment: 100 }], { method: 'snowball', extra: 0 });
  assert.equal(r.months, 10);
  assert.equal(r.totalInterest, 0);
});

test('roll-over: a paid-off minimum moves to the next debt', () => {
  // Two 0% debts. A: $100 min $50. B: $300 min $50. Extra $0. Budget = $100/month.
  // m1: A 50, B 50 -> A 50, B 250
  // m2: A 50 (paid off), B 50 -> B 200
  // m3: B gets the full $100 (its $50 + A's rolled-over $50) -> 100
  // m4: B 100 -> 0.  Total 4 months.
  const debts = [
    { name: 'A', balance: 100, apr: 0, minPayment: 50 },
    { name: 'B', balance: 300, apr: 0, minPayment: 50 }
  ];
  const snow = M.simulate(debts, { method: 'snowball', extra: 0 });
  assert.equal(snow.months, 4);
  const mins = M.simulate(debts, { method: 'minimums' });
  assert.equal(mins.months, 6); // B alone at $50/month takes 6 months
});

test('same-month cascade: left-over money goes to the next debt', () => {
  // A: $30 min $10, B: $500 min $10, extra $100, 0% interest. Budget = $120.
  // m1: mins A10 B10, pool 100 -> A gets 20 (paid off), B gets 80 -> B 410
  const r = M.simulate([
    { name: 'A', balance: 30, apr: 0, minPayment: 10 },
    { name: 'B', balance: 500, apr: 0, minPayment: 10 }
  ], { method: 'snowball', extra: 100 });
  assert.deepEqual(r.firstMonth.map(p => [p.name, p.payment]), [['A', 30], ['B', 90]]);
  assert.equal(r.order[0].name, 'A');
  assert.equal(r.order[0].month, 1);
});

test('snowball orders by smallest balance, avalanche by highest APR', () => {
  const debts = [
    { id: 'big-high', name: 'Big high APR', balance: 5000, apr: 29, minPayment: 100 },
    { id: 'small-low', name: 'Small low APR', balance: 500, apr: 5, minPayment: 25 }
  ];
  // The debt that gets the extra money in month 1 is the method's target.
  const target = r => r.firstMonth.find(p => p.extraPart > 0).id;
  assert.equal(target(M.simulate(debts, { method: 'snowball', extra: 100 })), 'small-low');
  assert.equal(target(M.simulate(debts, { method: 'avalanche', extra: 100 })), 'big-high');
});

test('avalanche never costs more interest than snowball on the example debts', () => {
  const r = M.compareAll(EXAMPLE.debts, 150);
  assert.ok(r.avalanche.totalInterest <= r.snowball.totalInterest);
  assert.ok(r.minimums.totalInterest > r.snowball.totalInterest);
});

test('minimum smaller than interest is reported as not payable (no endless loop)', () => {
  const r = M.simulate([{ name: 'A', balance: 10000, apr: 30, minPayment: 100 }], { method: 'minimums' });
  assert.equal(r.payable, false);
});

test('no debts: zero months, zero interest', () => {
  const r = M.simulate([], { method: 'snowball', extra: 150 });
  assert.equal(r.months, 0);
  assert.equal(r.totalInterest, 0);
});

test('money is converted to cents without float noise', () => {
  assert.equal(M.toCents('0.30'), 30);
  assert.equal(M.toCents(0.1 * 3), 30);
  assert.equal(M.toCents(1234.565), 123457);
  assert.equal(M.monthlyInterestCents(150000, 19.99), 2499); // 1500 * 19.99% / 12 = 24.9875 -> 24.99
});
