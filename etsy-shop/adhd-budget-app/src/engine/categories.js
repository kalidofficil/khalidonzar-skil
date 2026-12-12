// Spending categories: an optional limit inside the safe-to-spend number, per pay period or per month,
// with rollover of what is left and "Cover it" moves between categories.
import { addDays, startOfMonth, endOfMonth, addMonths } from './dates.js';
import { sum } from './money.js';
import { previousPeriod } from './payPeriods.js';

export const DEFAULT_CATEGORIES = [
  { id: 'groceries', name: 'Groceries', emoji: '🛒' },
  { id: 'eating-out', name: 'Eating out', emoji: '🍜' },
  { id: 'transport', name: 'Transport', emoji: '🚗' },
  { id: 'fun', name: 'Fun', emoji: '🎈' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️' },
  { id: 'other', name: 'Other', emoji: '✨' }
];

/** How much of a transaction belongs to a category (split spends count only their part). */
export function amountInCategory(t, catId) {
  if (t.splits && t.splits.length) return sum(t.splits.filter((s) => s.catId === catId), (s) => s.amount);
  return t.catId === catId ? t.amount : 0;
}

/** The date window of a category: the pay period, or the calendar month. */
export function windowFor(cat, period, day) {
  if (cat.per === 'month') return { start: startOfMonth(day), end: endOfMonth(day) };
  return { start: period.start, end: addDays(period.nextPayday, -1) };
}

function previousWindow(cat, win, schedule) {
  if (cat.per === 'month') {
    const s = addMonths(win.start, -1, 1);
    return { start: s, end: endOfMonth(s) };
  }
  const p = schedule && schedule.rhythm !== 'irregular' ? previousPeriod(schedule, win.start) : null;
  return p ? { start: p.start, end: addDays(p.nextPayday, -1) } : null;
}

function spentIn(cat, tx, win) {
  return sum((tx || []).filter((t) => t.date >= win.start && t.date <= win.end), (t) => amountInCategory(t, cat.id));
}

function movedIn(cat, moves, win) {
  const m = (moves || []).filter((x) => x.windowStart === win.start);
  return sum(m.filter((x) => x.toCat === cat.id), (x) => x.amount) - sum(m.filter((x) => x.fromCat === cat.id), (x) => x.amount);
}

/**
 * The state of one category now: { budget, rolledIn, moved, spent, left, pct, window }.
 * Rollover only carries money that was left (an overspend never snowballs into the next period),
 * and looks back at most 12 windows, never before the category was made.
 */
export function categoryStatus(cat, state, period, day) {
  const win = windowFor(cat, period, day);
  let rolledIn = 0;
  if (cat.rollover && cat.budget > 0) {
    const chain = [];
    let w = previousWindow(cat, win, state.pay);
    while (w && chain.length < 12 && (!cat.createdAt || w.end >= cat.createdAt)) { chain.unshift(w); w = previousWindow(cat, w, state.pay); }
    for (const pw of chain) rolledIn = Math.max(0, cat.budget + rolledIn + movedIn(cat, state.catMoves, pw) - spentIn(cat, state.tx, pw));
  }
  const moved = movedIn(cat, state.catMoves, win);
  const spent = spentIn(cat, state.tx, win);
  const budget = cat.budget || 0;
  const left = budget + rolledIn + moved - spent;
  const total = budget + rolledIn + moved;
  return { budget, rolledIn, moved, spent, left, pct: total > 0 ? Math.min(1, Math.max(0, spent / total)) : 0, window: win };
}

/** Categories with money left, best first, for "Cover it". */
export function coverSources(cats, state, period, day, exceptId) {
  return cats.filter((c) => c.id !== exceptId && !c.archived)
    .map((c) => ({ cat: c, status: categoryStatus(c, state, period, day) }))
    .filter((x) => x.status.left > 0)
    .sort((a, b) => b.status.left - a.status.left);
}
