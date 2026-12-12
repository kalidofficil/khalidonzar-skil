import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCents, fmt, splitEven, roundHalfEven, divFloor, divCeil } from '../src/engine/money.js';
import { addDays, addMonths, daysBetween, weekday, today, shiftWeekend, startOfWeek, daysInMonth } from '../src/engine/dates.js';
import { paydaysBetween, currentPeriod, nextPaydays, bonusPaychecks, paydaysUntil, previousPeriod } from '../src/engine/payPeriods.js';
import { occurrences, dueInPeriod, assignToPaychecks, subscriptionTotals } from '../src/engine/bills.js';
import { safeToSpend, coverOptions, previousLeftover } from '../src/engine/safeToSpend.js';
import { categoryStatus, coverSources } from '../src/engine/categories.js';
import { payoffPlan, compareToMinimums } from '../src/engine/debt.js';
import { perPaycheck, useAgain, progress } from '../src/engine/pots.js';
import { noSpendStreak, needsCatchUp, daysAway, readyToDecide, savedByWaiting, taxForMonth, addCoin, PAUSE_MS } from '../src/engine/adhd.js';
import { byCategory, monthReview, periodCompare } from '../src/engine/insights.js';

// ---- money ----------------------------------------------------------------------------------------
test('toCents parses what people type', () => {
  const cases = { '12': 1200, '12.5': 1250, '12.50': 1250, '$1,234.56': 123456, '1.234,56': 123456, '12,5': 1250,
    '1,234': 123400, '0.1': 10, '0.125': 13, '.99': 99, '-3': -300, '$-4.20': -420, '(5.00)': -500, '1 000,00': 100000, '': null, 'abc': null };
  for (const [s, want] of Object.entries(cases)) assert.equal(toCents(s), want, s);
  assert.equal(toCents(0.1 + 0.2), 30);
  assert.equal(toCents(19.99), 1999);
  assert.equal(toCents(NaN), null);
});

test('fmt formats cents with Intl', () => {
  assert.equal(fmt(123456), '$1,234.56');
  assert.equal(fmt(-4000), '-$40.00');
  assert.equal(fmt(5000, 'USD', 'en-US', { whole: true }), '$50');
  assert.equal(fmt(1999, 'GBP', 'en-GB'), '£19.99');
  assert.equal(fmt(1000, 'USD', 'en-US', { sign: true }), '+$10.00');
});

test('splitEven and rounding helpers are exact', () => {
  assert.deepEqual(splitEven(1000, 3), [334, 333, 333]);
  assert.equal(splitEven(1001, 7).reduce((a, b) => a + b), 1001);
  assert.equal(roundHalfEven(2.5), 2);
  assert.equal(roundHalfEven(3.5), 4);
  assert.equal(roundHalfEven(3.4), 3);
  assert.equal(divFloor(1000, 3), 333);
  assert.equal(divCeil(1000, 3), 334);
});

// ---- dates ----------------------------------------------------------------------------------------
test('dates are local calendar maths', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-03-08', 1), '2026-03-09');   // US DST change day
  assert.equal(daysBetween('2026-12-25', '2027-01-08'), 14);
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2027-02-28', 1, 31), '2027-03-31');
  assert.equal(addMonths('2027-11-15', 3), '2028-02-15');
  assert.equal(weekday('2026-12-13'), 0);                  // a Sunday
  assert.equal(weekday('1969-12-31'), 3);
  assert.equal(shiftWeekend('2026-12-12', 'before'), '2026-12-11');
  assert.equal(shiftWeekend('2026-12-13', 'after'), '2026-12-14');
  assert.equal(startOfWeek('2026-12-16', 1), '2026-12-14');
  assert.equal(daysInMonth(2027, 2), 28);
  assert.equal(today(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.equal(today(new Date(2027, 0, 5, 0, 1)), '2027-01-05');
});

// ---- pay periods ----------------------------------------------------------------------------------
const biweekly = { rhythm: 'biweekly', anchorDate: '2026-12-04', usualAmount: 210000 };

test('weekly and biweekly paydays cross month and year ends', () => {
  assert.deepEqual(paydaysBetween(biweekly, '2026-12-01', '2027-01-31'), ['2026-12-04', '2026-12-18', '2027-01-01', '2027-01-15', '2027-01-29']);
  assert.deepEqual(paydaysBetween({ rhythm: 'weekly', anchorDate: '2027-01-08' }, '2026-12-20', '2027-01-10'), ['2026-12-25', '2027-01-01', '2027-01-08']);
  // An anchor in the future still gives past paydays.
  assert.deepEqual(paydaysBetween({ rhythm: 'biweekly', anchorDate: '2027-06-04' }, '2027-01-01', '2027-01-20'), ['2027-01-01', '2027-01-15']);
});

test('twice-a-month and monthly paydays clamp and dodge weekends', () => {
  const semi = { rhythm: 'semimonthly', semiDays: [15, 31], anchorDate: '2027-01-15' };
  assert.deepEqual(paydaysBetween(semi, '2027-02-01', '2027-03-31'), ['2027-02-15', '2027-02-28', '2027-03-15', '2027-03-31']);
  const semiW = { ...semi, semiDays: [1, 15], weekendRule: 'before' };
  // 2027-05-01 is a Saturday -> Friday April 30; 2027-05-15 is a Saturday -> Friday May 14.
  assert.deepEqual(paydaysBetween(semiW, '2027-04-25', '2027-05-20'), ['2027-04-30', '2027-05-14']);
  const monthly = { rhythm: 'monthly', monthlyDay: 31, anchorDate: '2027-01-31' };
  assert.deepEqual(paydaysBetween(monthly, '2027-01-01', '2027-04-30'), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  assert.deepEqual(paydaysBetween({ ...monthly, monthlyDay: 29 }, '2028-02-01', '2028-02-29'), ['2028-02-29']);
});

test('currentPeriod: start, next payday and days left', () => {
  const p = currentPeriod(biweekly, '2026-12-13');
  assert.deepEqual(p, { start: '2026-12-04', nextPayday: '2026-12-18', daysLeft: 5, length: 14 });
  const onPayday = currentPeriod(biweekly, '2026-12-18');
  assert.equal(onPayday.start, '2026-12-18');
  assert.equal(onPayday.daysLeft, 14);
  assert.equal(currentPeriod(biweekly, '2026-12-17').daysLeft, 1);
  const yearEnd = currentPeriod({ rhythm: 'monthly', monthlyDay: 1, anchorDate: '2027-01-01' }, '2026-12-31');
  assert.deepEqual([yearEnd.start, yearEnd.nextPayday, yearEnd.daysLeft], ['2026-12-01', '2027-01-01', 1]);
  assert.deepEqual(previousPeriod(biweekly, '2026-12-18'), { start: '2026-12-04', nextPayday: '2026-12-18', length: 14 });
});

test('irregular pay plans from the last money in to the next expected date', () => {
  const s = { rhythm: 'irregular', nextExpected: '2026-12-20' };
  const p = currentPeriod(s, '2026-12-13', { lastIncomeDate: '2026-12-09' });
  assert.deepEqual([p.start, p.nextPayday, p.daysLeft], ['2026-12-09', '2026-12-20', 7]);
  const late = currentPeriod({ rhythm: 'irregular', nextExpected: '2026-12-01' }, '2026-12-13', {});
  assert.deepEqual([late.start, late.nextPayday], ['2026-12-13', '2026-12-20']);
});

test('nextPaydays, bonus paychecks and paydays until a date', () => {
  assert.deepEqual(nextPaydays(biweekly, '2026-12-13', 3), ['2026-12-18', '2027-01-01', '2027-01-15']);
  // Biweekly from 2027-01-01 gives 27 paydays: January, July and December have 3.
  assert.deepEqual(bonusPaychecks({ rhythm: 'biweekly', anchorDate: '2027-01-01' }, 2027), ['2027-01-29', '2027-07-30', '2027-12-31']);
  assert.equal(bonusPaychecks({ rhythm: 'monthly', monthlyDay: 1, anchorDate: '2027-01-01' }, 2027).length, 0);
  assert.equal(paydaysUntil(biweekly, '2026-12-13', '2027-01-15'), 3);
  assert.equal(paydaysUntil({ rhythm: 'irregular' }, '2026-12-13', '2027-01-24'), 3);
});

// ---- bills ------------------------------------------------------------------------------------------
const rent = { id: 'rent', name: 'Rent', amount: 140000, repeat: 'monthly', dueDay: 1, anchorDate: '2026-12-01' };
const phone = { id: 'phone', name: 'Phone', amount: 4500, repeat: 'monthly', dueDay: 31, anchorDate: '2026-12-31' };
const gym = { id: 'gym', name: 'Gym', amount: 2500, repeat: 'biweekly', anchorDate: '2026-12-10' };
const car = { id: 'car', name: 'Car insurance', amount: 60000, repeat: 'quarterly', dueDay: 20, anchorDate: '2026-11-20' };
const prime = { id: 'prime', name: 'Prime', amount: 13900, repeat: 'yearly', anchorDate: '2027-03-02', isSubscription: true };
const netflix = { id: 'nf', name: 'Netflix', amount: 1549, repeat: 'monthly', dueDay: 12, anchorDate: '2026-12-12', isSubscription: true };

test('bill occurrences for every repeat', () => {
  assert.deepEqual(occurrences(phone, '2027-01-01', '2027-03-31'), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.deepEqual(occurrences(gym, '2026-12-01', '2027-01-10'), ['2026-12-10', '2026-12-24', '2027-01-07']);
  assert.deepEqual(occurrences(car, '2026-12-01', '2027-12-31'), ['2027-02-20', '2027-05-20', '2027-08-20', '2027-11-20']);
  assert.deepEqual(occurrences(prime, '2026-01-01', '2028-12-31'), ['2026-03-02', '2027-03-02', '2028-03-02']);
  assert.deepEqual(occurrences({ ...rent, repeat: 'once', anchorDate: '2027-01-05' }, '2027-01-01', '2027-01-31'), ['2027-01-05']);
  assert.deepEqual(occurrences({ ...rent, active: false }, '2027-01-01', '2027-01-31'), []);
});

test('bills due in a period and real amounts for variable bills', () => {
  const pays = [{ billId: 'gym', dueDate: '2026-12-10', paidAt: 1, amount: 2600 }];
  const due = dueInPeriod([rent, gym, netflix], pays, { start: '2026-12-04', nextPayday: '2026-12-18' });
  assert.deepEqual(due.map((d) => [d.bill.id, d.date, d.amount, d.paid]), [['gym', '2026-12-10', 2600, true], ['nf', '2026-12-12', 1549, false]]);
});

test('bills go to the paycheck before their due date, and can be moved', () => {
  const paydays = ['2026-12-18', '2027-01-01', '2027-01-15'];
  const g = assignToPaychecks([rent, netflix], [], paydays);
  assert.deepEqual(g.map((x) => x.items.map((i) => i.bill.id + '@' + i.date)), [[], ['rent@2027-01-01', 'nf@2027-01-12'], []]);
  const moved = assignToPaychecks([rent], [{ billId: 'rent', dueDate: '2027-01-01', paycheckOverride: '2026-12-18' }], paydays);
  assert.deepEqual(moved.map((x) => x.total), [140000, 0, 0]);
});

test('subscription totals per year and month', () => {
  const t = subscriptionTotals([netflix, prime, { ...netflix, id: 'x', subVerdict: 'cancel' }]);
  assert.equal(t.yearly, 1549 * 12 + 13900);
  assert.equal(t.monthly, Math.round((1549 * 12 + 13900) / 12));
  assert.equal(t.list[0].bill.id, 'nf');
});

// ---- safe to spend ----------------------------------------------------------------------------------
function baseState(extra = {}) {
  return {
    installedAt: '2026-12-01',
    pay: biweekly,
    income: [],
    bills: [rent, gym, netflix],
    billPays: [],
    pots: [],
    debts: [],
    tx: [],
    periods: [],
    ...extra
  };
}

test('safe to spend uses the expected paycheck until it is logged', () => {
  const s = baseState({ tx: [{ date: '2026-12-05', amount: 4000 }, { date: '2026-12-11', amount: -500 }, { date: '2026-12-03', amount: 9999 }] });
  const r = safeToSpend(s, '2026-12-13');
  // 2100.00 - gym 25.00 - netflix 15.49 - spent (40.00 - 5.00) = 2024.51
  assert.equal(r.income, 210000);
  assert.equal(r.incomeExpected, true);
  assert.equal(r.bills, 2500 + 1549);
  assert.equal(r.spent, 3500);
  assert.equal(r.safe, 202451);
  assert.equal(r.daysLeft, 5);
  assert.equal(r.perDay, 40490);
  assert.ok(r.battery > 0.98 && r.battery <= 1);
});

test('logged paychecks, side income, rollover, savings and extra debt all count', () => {
  const s = baseState({
    income: [{ date: '2026-12-04', amount: 205000, kind: 'paycheck' }, { date: '2026-12-08', amount: 6000, kind: 'side' },
      { date: '2026-12-09', amount: 10000, kind: 'side', job: { toSafe: false, potId: 'p' } }],
    periods: [{ start: '2026-12-04', rolloverIn: 3000 }],
    pots: [{ id: 'p', name: 'Christmas', target: 30000, saved: 0, fixedPerPaycheck: 5000 }],
    debts: [{ id: 'cc', balance: 100000, apr: 2499, minPayment: 3000 }],
    debtPlan: { extraPerPaycheck: 2500 }
  });
  const r = safeToSpend(s, '2026-12-13');
  assert.equal(r.income, 211000);
  assert.equal(r.incomeExpected, false);
  assert.equal(r.safe, 211000 + 3000 - 4049 - 5000 - 2500);
});

test('over budget: shown calmly with two easy ways to cover it', () => {
  const s = baseState({
    tx: [{ date: '2026-12-06', amount: 210000 }],
    pots: [{ id: 'small', name: 'Trip', saved: 1000, target: 50000 }, { id: 'big', name: 'Emergency', saved: 90000, target: 100000, fixedPerPaycheck: 2000 }]
  });
  const r = safeToSpend(s, '2026-12-13');
  assert.equal(r.overBy, 4049 + 2000);
  assert.equal(r.perDay, 0);
  assert.equal(r.battery, 0);
  const opts = coverOptions(s, '2026-12-13', r);
  assert.deepEqual(opts.map((o) => [o.type, o.amount]), [['pot', 6049], ['saveLess', 2000]]);
  assert.equal(opts[0].potId, 'big');
  // After moving the money, the number is back to zero.
  const fixed = { ...s, periods: [{ start: '2026-12-04', covers: [{ potId: 'big', amount: 6049 }] }] };
  assert.equal(safeToSpend(fixed, '2026-12-13').safe, 0);
  const lessSaving = { ...s, periods: [{ start: '2026-12-04', saveLess: 2000 }] };
  assert.equal(safeToSpend(lessSaving, '2026-12-13').overBy, 4049);
});

test('leftover from the last period for the wrap-up card', () => {
  const s = baseState({ tx: [{ date: '2026-11-25', amount: 200000 }] });
  const l = previousLeftover(s, '2026-12-13');
  assert.equal(l.start, '2026-11-20');
  // Nov 20 - Dec 3: 2100 - rent 1400 - gym (Nov 26) 25 - spent 2000 → over
  assert.equal(l.leftover, 0);
  assert.ok(l.over > 0);
});

// ---- categories --------------------------------------------------------------------------------------
test('categories: budget, rollover of leftovers only, and Cover it moves', () => {
  const cat = { id: 'groceries', budget: 20000, rollover: true, createdAt: '2026-11-06' };
  const tx = [
    { date: '2026-11-10', amount: 15000, catId: 'groceries' },       // period Nov 6 - 19: 50 left
    { date: '2026-11-25', amount: 26000, catId: 'groceries' },       // period Nov 20 - Dec 3: over by 10 (not carried)
    { date: '2026-12-06', amount: 3000, catId: 'groceries' },
    { date: '2026-12-07', amount: 9000, splits: [{ catId: 'groceries', amount: 4000 }, { catId: 'fun', amount: 5000 }] }
  ];
  const state = { pay: biweekly, tx, catMoves: [{ windowStart: '2026-12-04', fromCat: 'fun', toCat: 'groceries', amount: 1500 }] };
  const period = currentPeriod(biweekly, '2026-12-13');
  const st = categoryStatus(cat, state, period, '2026-12-13');
  assert.equal(st.rolledIn, 0);          // the Nov 20 overspend used the 50 that rolled in, nothing left
  assert.equal(st.spent, 7000);
  assert.equal(st.moved, 1500);
  assert.equal(st.left, 20000 + 1500 - 7000);
  const fun = categoryStatus({ id: 'fun', budget: 10000, per: 'month' }, state, period, '2026-12-13');
  assert.equal(fun.spent, 5000);
  assert.equal(fun.window.start, '2026-12-01');
  const src = coverSources([cat, { id: 'fun', budget: 10000 }], state, period, '2026-12-13', 'fun');
  assert.equal(src[0].cat.id, 'groceries');
});

// ---- debt ----------------------------------------------------------------------------------------------
test('debt payoff: a hand-checked one-debt case', () => {
  // $1,000 at 12% APR = 1% a month, paying $100 a month.
  const r = payoffPlan([{ id: 'a', balance: 100000, apr: 1200, minPayment: 10000 }], 'snowball', 0, '2027-01-01');
  assert.equal(r.months[0].items[0].interest, 1000);
  assert.equal(r.months[0].items[0].balance, 91000);
  assert.equal(r.monthsToFree, 11);
  assert.equal(r.totalPaid, 100000 + r.totalInterest);
  assert.equal(r.debtFreeDate, '2027-11-01');
  assert.ok(r.totalInterest > 5500 && r.totalInterest < 6000);
});

test('snowball vs avalanche order and interest', () => {
  const debts = [
    { id: 'card', name: 'Card', balance: 500000, apr: 2499, minPayment: 15000 },
    { id: 'store', name: 'Store', balance: 80000, apr: 1500, minPayment: 3500 },
    { id: 'car', name: 'Car', balance: 900000, apr: 699, minPayment: 25000 }
  ];
  const snow = payoffPlan(debts, 'snowball', 20000, '2027-01-01');
  const ava = payoffPlan(debts, 'avalanche', 20000, '2027-01-01');
  assert.deepEqual(snow.order, ['store', 'card', 'car']);
  assert.deepEqual(ava.order, ['card', 'store', 'car']);
  assert.ok(ava.totalInterest <= snow.totalInterest);
  assert.ok(snow.payoffMonth.store < ava.payoffMonth.store);
  const cmp = compareToMinimums(debts, 'avalanche', 20000, '2027-01-01');
  assert.ok(cmp.interestSaved > 0);
  assert.ok(cmp.monthsSaved > 0);
  const more = payoffPlan(debts, 'avalanche', 40000, '2027-01-01');
  assert.ok(more.monthsToFree < ava.monthsToFree);
});

test('debt that never gets ahead of interest is flagged, not looped forever', () => {
  const r = payoffPlan([{ id: 'x', balance: 1000000, apr: 3000, minPayment: 2000 }], 'snowball', 0, '2027-01-01');
  assert.equal(r.stuck, true);
  assert.equal(r.monthsToFree, null);
});

// ---- pots -----------------------------------------------------------------------------------------------
test('savings pots: per paycheck, progress, use again', () => {
  const pot = { id: 'xmas', name: 'Christmas 2027', target: 60000, saved: 10000, targetDate: '2027-12-01' };
  const n = paydaysUntil(biweekly, '2026-12-13', '2027-12-01');
  assert.equal(n, 25);
  assert.equal(perPaycheck(pot, biweekly, '2026-12-13'), 2000);
  assert.equal(perPaycheck({ ...pot, fixedPerPaycheck: 70000 }, biweekly, '2026-12-13'), 50000);
  assert.equal(perPaycheck({ ...pot, saved: 60000 }, biweekly, '2026-12-13'), 0);
  assert.equal(progress(pot), 1 / 6);
  const again = useAgain({ ...pot, saved: 60000, archivedAt: 1 });
  assert.deepEqual([again.name, again.saved, again.targetDate, again.archivedAt], ['Christmas 2028', 0, '2028-12-01', null]);
});

// ---- ADHD layer ------------------------------------------------------------------------------------------
test('no-spend streak forgives one day a week', () => {
  const c = { '2026-12-07': 'nope', '2026-12-08': 'nope', '2026-12-09': 'spent', '2026-12-10': 'nope', '2026-12-11': 'nope', '2026-12-12': 'nope' };
  // Week starts Sunday Dec 6: one spend day is forgiven.
  assert.equal(noSpendStreak(c, '2026-12-13').days, 5);
  assert.equal(noSpendStreak(c, '2026-12-13').restUsedThisWeek, false);
  const two = { ...c, '2026-12-11': 'spent' };
  assert.equal(noSpendStreak(two, '2026-12-12').days, 2);   // 12, rest on 11, 10, then 9 ends it
  assert.equal(noSpendStreak({}, '2026-12-13').days, 0);
});

test('gentle catch-up after 3 days away', () => {
  assert.equal(daysAway('2026-12-12', '2026-12-13'), 0);
  assert.equal(needsCatchUp('2026-12-10', '2026-12-13'), false);
  assert.equal(needsCatchUp('2026-12-09', '2026-12-13'), true);
});

test('park it, ADHD tax and reward jar', () => {
  const t0 = 1_800_000_000_000;
  assert.equal(readyToDecide({ parkedAt: t0 }, t0 + PAUSE_MS - 1), false);
  assert.equal(readyToDecide({ parkedAt: t0 }, t0 + PAUSE_MS), true);
  assert.equal(savedByWaiting([{ amount: 4999, decision: 'let-go' }, { amount: 1000, decision: 'bought' }, { amount: 500 }]), 4999);
  const tax = taxForMonth([{ date: '2026-12-02', amount: 3500, kind: 'late-fee' }, { date: '2026-12-09', amount: 200, kind: 'impulse' }, { date: '2026-11-30', amount: 999, kind: 'lost' }], '2026-12-13');
  assert.deepEqual([tax.total, tax.top], [3700, 'late-fee']);
  let jar = { coins: 18 };
  let r = addCoin(jar, 'checkin', '2026-12-13', 20); assert.equal(r.justFilled, false);
  r = addCoin(r.jar, 'bill', '2026-12-13', 20); assert.equal(r.justFilled, true);
  assert.deepEqual([r.jar.coins, r.jar.filledCount], [0, 1]);
});

// ---- insights ----------------------------------------------------------------------------------------
test('insights: by category, this period vs last, month in review', () => {
  const s = baseState({
    categories: [{ id: 'groceries' }, { id: 'fun' }],
    tx: [{ date: '2026-12-05', amount: 4000, catId: 'groceries' }, { date: '2026-12-06', amount: 1000, catId: 'fun' }, { date: '2026-11-21', amount: 9000, catId: 'fun' }],
    checkins: { '2026-12-07': 'nope', '2026-12-08': 'nope' },
    adhdTax: [{ date: '2026-12-02', amount: 3500, kind: 'late-fee' }]
  });
  assert.deepEqual(byCategory(s.tx, s.categories, '2026-12-01', '2026-12-31').map((x) => x.amount), [4000, 1000]);
  const c = periodCompare(s, '2026-12-13');
  assert.deepEqual([c.current, c.previous], [5000, 9000]);
  const m = monthReview(s, '2026-12-13');
  assert.deepEqual([m.spent, m.noSpendDays, m.adhdTax], [5000, 2, 3500]);
});
