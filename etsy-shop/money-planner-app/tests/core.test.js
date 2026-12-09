/* Core rules. Run from the money-planner-app folder: node --test tests/*.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const M = require('../src/payoff-math.js');

test('dates: months clamp to the last day', () => {
  assert.equal(C.addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(C.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(C.addMonths('2027-11-15', 3), '2028-02-15');
  assert.equal(C.addMonths('2027-03-15', -3), '2026-12-15');
  assert.equal(C.diffDays('2026-12-30', '2027-01-02'), 3);
});

test('paydays: biweekly steps both ways from the anchor', () => {
  const s = { payFreq: 'biweekly', payAnchor: '2026-12-11' };
  assert.deepEqual(C.paydaysBetween(s, '2026-11-20', '2027-01-09'), ['2026-11-27', '2026-12-11', '2026-12-25', '2027-01-08']);
  assert.deepEqual(C.payPeriod(s, '2026-12-11'), { start: '2026-12-11', end: '2026-12-25' });
  assert.deepEqual(C.payPeriod(s, '2026-12-24'), { start: '2026-12-11', end: '2026-12-25' });
  assert.deepEqual(C.payPeriod(s, '2026-12-01'), { start: '2026-11-27', end: '2026-12-11' });
});

test('paydays: semimonthly 15th and last day, monthly on the 31st', () => {
  const semi = { payFreq: 'semimonthly', payAnchor: '2026-12-15', semiDays: [15, 31] };
  assert.deepEqual(C.paydaysBetween(semi, '2027-02-01', '2027-04-01'), ['2027-02-15', '2027-02-28', '2027-03-15', '2027-03-31']);
  assert.deepEqual(C.payPeriod(semi, '2027-02-20'), { start: '2027-02-15', end: '2027-02-28' });
  const monthly = { payFreq: 'monthly', payAnchor: '2026-10-31' };
  assert.deepEqual(C.paydaysBetween(monthly, '2027-01-01', '2027-04-01'), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.deepEqual(C.nextPaydays({ payFreq: 'weekly', payAnchor: '2026-12-04' }, '2026-12-09', 3), ['2026-12-11', '2026-12-18', '2026-12-25']);
  assert.equal(C.monthlyPay({ payFreq: 'biweekly', payAmount: 1200 }), 2600);
});

test('bills: monthly on the 31st, yearly, weekly, once', () => {
  const rent = { name: 'Rent', amount: 900, freq: 'monthly', due: '2026-01-31' };
  assert.deepEqual(C.billDates(rent, '2027-02-01', '2027-04-01'), ['2027-02-28', '2027-03-31']);
  const yearly = { name: 'Domain', amount: 12, freq: 'yearly', due: '2025-06-10' };
  assert.deepEqual(C.billDates(yearly, '2026-01-01', '2028-01-01'), ['2026-06-10', '2027-06-10']);
  const weekly = { name: 'Gym', amount: 10, freq: 'weekly', due: '2026-12-02' };
  assert.deepEqual(C.billDates(weekly, '2026-12-01', '2026-12-20'), ['2026-12-02', '2026-12-09', '2026-12-16']);
  assert.deepEqual(C.billDates(weekly, '2026-11-01', '2026-12-01'), []); // never before the first due date
  const once = { name: 'Fee', amount: 5, freq: 'once', due: '2026-12-05' };
  assert.deepEqual(C.billDates(once, '2026-12-01', '2026-12-31'), ['2026-12-05']);
  assert.equal(C.yearlyCost({ amount: 15.99, freq: 'monthly' }), 191.88);
});

test('period summary: money left until payday', () => {
  const state = {
    settings: { payFreq: 'biweekly', payAnchor: '2026-12-11', payAmount: 1500 },
    income: [{ date: '2026-12-12', amount: 100 }],
    bills: [
      { id: 'r', name: 'Rent', amount: 800, freq: 'monthly', due: '2026-01-15', catId: 'home', paid: ['2026-12-15'] },
      { id: 'p', name: 'Phone', amount: 40, freq: 'monthly', due: '2026-01-28', catId: 'bills' }
    ],
    goals: [{ id: 'g', name: 'Trip', target: 600, saved: 0, date: '2027-02-01' }],
    expenses: [{ date: '2026-12-12', amount: 25.5 }, { date: '2026-12-10', amount: 99 }, { date: '2026-12-20', amount: 10 }]
  };
  const r = C.periodSummary(state, '2026-12-14');
  assert.equal(r.start, '2026-12-11');
  assert.equal(r.end, '2026-12-25');
  assert.equal(r.income, 1600);
  assert.equal(r.bills, 800);           // only Rent (15th) falls in 11th–24th
  assert.equal(r.billsPaid, 800);
  // Trip: paydays 11 Dec, 25 Dec, 8 Jan, 22 Jan -> 600 / 4 = 150 each
  assert.equal(r.saving, 150);
  assert.equal(r.spent, 35.5);
  assert.equal(r.left, 614.5);
  assert.equal(r.daysLeft, 11);
  assert.equal(r.perDay, 55.86);
});

test('goal per payday rounds up to the cent and stops when reached', () => {
  const s = { payFreq: 'weekly', payAnchor: '2026-12-04' };
  assert.equal(C.perPayday({ target: 100, saved: 0, date: '2026-12-25' }, s, '2026-12-09'), 33.34); // 3 paydays
  assert.equal(C.perPayday({ target: 100, saved: 100, date: '2026-12-25' }, s, '2026-12-09'), 0);
  assert.equal(C.perPayday({ target: 100, saved: 0 }, s, '2026-12-09'), 0);
});

test('month totals and groups (50/30/20)', () => {
  const state = {
    settings: { payFreq: 'monthly', payAnchor: '2026-12-01', payAmount: 3000 },
    categories: [{ id: 'home', group: 'needs' }, { id: 'fun', group: 'wants' }, { id: 'save', group: 'savings' }],
    income: [], goals: [],
    bills: [{ id: 'r', name: 'Rent', amount: 1000, freq: 'monthly', due: '2026-01-01', catId: 'home' }],
    expenses: [{ date: '2026-12-03', amount: 50, catId: 'fun' }, { date: '2026-12-04', amount: 200, catId: 'save' }, { date: '2026-11-30', amount: 999, catId: 'fun' }]
  };
  const t = C.monthTotals(state, '2026-12');
  assert.equal(t.income, 3000);
  assert.equal(t.spent, 1250);
  assert.deepEqual(t.groups, { needs: 1000, wants: 50, savings: 200 });
  assert.deepEqual(C.noSpendDays(state, '2026-12-05'), { days: 3, of: 5 });
});

test('debt math timeline ends at zero', () => {
  const r = M.simulate([{ name: 'A', balance: 100, apr: 12, minPayment: 50 }], { method: 'minimums' });
  assert.deepEqual(r.balances, [51, 1.51, 0]);
});

test('a goal topped up this period is not counted twice', () => {
  const base = {
    settings: { payFreq: 'biweekly', payAnchor: '2026-12-11', payAmount: 1000 },
    income: [], bills: [], expenses: [],
    goals: [{ id: 'g', target: 600, saved: 150, date: '2027-02-01', setAsideFor: '2026-12-11', setAsideAmount: 150 }]
  };
  assert.equal(C.periodSummary(base, '2026-12-14').saving, 150);
  assert.equal(C.periodSummary(base, '2026-12-14').left, 850);
});

// A small household for the envelope, rollover and year tests.
function household(extra) {
  return Object.assign({
    settings: { payFreq: 'monthly', payAnchor: '2026-10-01', payAmount: 3000, rollover: true, startMonth: '2026-10', startBalance: 500 },
    categories: [{ id: 'home', limit: 1000, group: 'needs' }, { id: 'food', limit: 400, group: 'needs' }],
    bills: [{ id: 'rent', name: 'Rent', amount: 1000, freq: 'monthly', due: '2026-10-05', catId: 'home', paid: ['2026-10-05', '2026-11-05'] }],
    expenses: [
      { date: '2026-10-10', amount: 300, catId: 'food' },
      { date: '2026-11-10', amount: 500, catId: 'food' },
      { date: '2026-12-03', amount: 100, catId: 'food' }
    ],
    income: [], goals: [], debtLog: [], milestones: [{ status: 'done' }, { status: 'doing' }],
    months: { '2026-12': { income: 3200, budgets: { food: 450 }, note: 'Gifts this month' } }
  }, extra || {});
}

test('envelopes: a month can set its own budget, otherwise the category default', () => {
  const s = household();
  assert.equal(C.envelopeBudget(s, '2026-12', 'food'), 450);
  assert.equal(C.envelopeBudget(s, '2026-12', 'home'), 1000);
  assert.equal(C.envelopeBudget(s, '2026-11', 'food'), 400);
  assert.equal(C.envelopeBudget(s, '2026-11', 'nope'), 0);
});

test('rollover: leftovers of finished months carry forward, with the starting balance once', () => {
  const s = household();
  // Oct: 3000 + 500 start - 1300 = 2200. Nov: 3000 + 2200 - 1500 = 3700.
  assert.equal(C.carryIn(s, '2026-11', '2026-12-09'), 2200);
  assert.equal(C.carryIn(s, '2026-12', '2026-12-09'), 3700);
  assert.equal(C.carryIn(s, '2027-01', '2026-12-09'), 0, 'December is not over yet');
  assert.equal(C.carryIn(household({ settings: Object.assign({}, s.settings, { rollover: false }) }), '2026-12', '2026-12-09'), 0);
  // An overspent month passes on nothing, never a minus.
  const broke = household({ expenses: [{ date: '2026-10-10', amount: 9000, catId: 'food' }] });
  assert.equal(C.carryIn(broke, '2026-11', '2026-12-09'), 0);
});

test('month plan: expected income, budgeted, left to budget, left', () => {
  const p = C.monthPlan(household(), '2026-12', '2026-12-09');
  assert.equal(p.carry, 3700);
  assert.equal(p.incomeSet, true);
  assert.equal(p.expectedIn, 6900); // 3200 typed in + 3700 carried
  assert.equal(p.actualIn, 6700);   // 3000 paycheck + 3700 carried
  assert.equal(p.budgeted, 1450);
  assert.equal(p.leftToBudget, 5450);
  assert.equal(p.spent, 1100);      // rent + food
  assert.equal(p.left, 5600);
  assert.equal(p.note, 'Gifts this month');
  const oct = C.monthPlan(household(), '2026-10', '2026-12-09');
  assert.equal(oct.start, 500);
  assert.equal(oct.expectedIn, 3500);
});

test('year summary: totals, debt paid, no-spend days', () => {
  const s = household({ debtLog: [{ date: '2026-03-01', amount: 100 }, { date: '2025-12-01', amount: 50 }] });
  const y = C.yearSummary(s, 2026, '2026-12-09');
  assert.equal(y.months.length, 12);
  assert.ok(y.months.slice(0, 9).every((m) => m.before), 'months before the start are not counted');
  assert.equal(y.income, 9000); // Oct, Nov, Dec paychecks
  assert.equal(y.spent, 3900);
  assert.equal(y.left, 5100);
  assert.equal(y.debtPaid, 100);
  assert.equal(y.billsPaid, 2);
  assert.equal(y.noSpendDays, 58); // Oct 10 to Dec 9 is 61 days, 3 of them with spending
  assert.equal(y.goalsDone, 1);
  assert.equal(y.byCat.food, 900);
  const next = C.yearSummary(s, 2027, '2026-12-09');
  assert.ok(next.months.every((m) => m.future));
  assert.equal(next.income, 0);
});
