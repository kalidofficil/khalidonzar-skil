// Light insights: this period vs last, spending by category, month in review.
import { addDays, daysBetween, monthKey } from './dates.js';
import { sum } from './money.js';
import { amountInCategory } from './categories.js';
import { safeToSpend, periodFor, spentBetween } from './safeToSpend.js';
import { taxForMonth, noSpendStreak } from './adhd.js';

/** Spending by category from `from` to `to`, biggest first: [{ cat, amount }] (refunds reduce it). */
export function byCategory(tx, cats, from, to) {
  const list = (tx || []).filter((t) => t.date >= from && t.date <= to);
  return cats.map((cat) => ({ cat, amount: sum(list, (t) => amountInCategory(t, cat.id)) }))
    .filter((x) => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

/** Spending this period so far vs the same number of days of the last period. */
export function periodCompare(state, day) {
  const now = periodFor(state, day);
  const prev = periodFor(state, addDays(now.start, -1));
  const daysIn = Math.max(1, daysBetween(now.start, day) + 1);
  const current = spentBetween(state.tx, now.start, day);
  const previous = spentBetween(state.tx, prev.start, addDays(prev.start, daysIn - 1));
  return { current, previous, diff: current - previous, periodStart: now.start, previousStart: prev.start };
}

/** The month in review: income, spent, saved, debt paid, no-spend days, streak and ADHD tax. */
export function monthReview(state, day) {
  const mk = monthKey(day);
  const inMonth = (d) => d && monthKey(d) === mk;
  const income = sum((state.income || []).filter((i) => inMonth(i.date) && i.kind !== 'refund'), (i) => i.amount);
  const spent = sum((state.tx || []).filter((t) => inMonth(t.date)), (t) => t.amount);
  const saved = sum((state.pots || []).flatMap((p) => p.history || []).filter((h) => inMonth(h.date)), (h) => h.amount);
  const debtPaid = sum((state.debts || []).flatMap((d) => d.payments || []).filter((p) => inMonth(p.date)), (p) => p.amount);
  const billsPaid = (state.billPays || []).filter((p) => p.paidAt && inMonth(p.dueDate)).length;
  const noSpendDays = Object.entries(state.checkins || {}).filter(([d, a]) => inMonth(d) && a === 'nope').length;
  return {
    month: mk, income, spent, saved, debtPaid, billsPaid, noSpendDays,
    streak: noSpendStreak(state.checkins, day, state.settings && state.settings.weekStart).days,
    adhdTax: taxForMonth(state.adhdTax, day).total
  };
}

/** A one-line, kind summary for Home ("You've spent $40 less than this time last paycheck."). */
export function gentleLine(state, day) {
  const c = periodCompare(state, day);
  if (c.previous === 0) return null;
  if (c.diff < 0) return { tone: 'good', key: 'less', amount: -c.diff };
  return { tone: 'info', key: 'more', amount: c.diff };
}

export { safeToSpend };
