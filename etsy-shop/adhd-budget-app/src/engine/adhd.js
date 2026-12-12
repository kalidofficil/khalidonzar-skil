// The ADHD layer: forgiving no-spend streaks, gentle catch-up, the 48-hour impulse pause,
// the ADHD tax log and the reward jar.
import { addDays, daysBetween, startOfWeek, monthKey } from './dates.js';
import { sum } from './money.js';

/**
 * No-spend streak with one free rest day per week.
 * checkins: { 'YYYY-MM-DD': 'nope' | 'spent' }. A "nope" day adds 1. A spend day or a missed day
 * uses that week's rest day; a second one in the same week ends the streak.
 * Today does not break the streak until it is over.
 */
export function noSpendStreak(checkins, day, weekStart = 0) {
  const dates = Object.keys(checkins || {}).sort();
  if (!dates.length) return { days: 0, restUsedThisWeek: false };
  const first = dates[0];
  const rest = {};
  let d = checkins[day] ? day : addDays(day, -1);
  let days = 0;
  while (d >= first) {
    if (checkins[d] === 'nope') days += 1;
    else {
      const wk = startOfWeek(d, weekStart);
      if (rest[wk]) break;
      rest[wk] = true;
    }
    d = addDays(d, -1);
  }
  return { days, restUsedThisWeek: !!rest[startOfWeek(day, weekStart)] };
}

/** Whole days away since the app was last opened (0 if opened yesterday or today). */
export const daysAway = (lastOpen, day) => (lastOpen ? Math.max(0, daysBetween(lastOpen, day) - 1) : 0);
/** Show "Welcome back. Want a 1-minute catch-up?" after 3 or more days away. */
export const needsCatchUp = (lastOpen, day) => daysAway(lastOpen, day) >= 3;

// ---- Park it: the 48-hour impulse pause ---------------------------------------------------
export const PAUSE_MS = 48 * 3600 * 1000;
export const readyToDecide = (item, nowMs) => !item.decision && nowMs - item.parkedAt >= PAUSE_MS;
export const hoursLeft = (item, nowMs) => Math.max(0, Math.ceil((item.parkedAt + PAUSE_MS - nowMs) / 3600000));
/** Money saved by waiting: everything let go after the pause. */
export const savedByWaiting = (list) => sum((list || []).filter((i) => i.decision === 'let-go'), (i) => i.amount);

// ---- ADHD tax -----------------------------------------------------------------------------------
export const TAX_KINDS = {
  'late-fee': 'Late fee',
  'forgotten-sub': 'Forgotten subscription',
  'impulse': 'Impulse regret',
  'lost': 'Lost or replaced',
  'other': 'Other'
};

/** ADHD tax for a month: { total, byKind: [{ kind, amount }], top } */
export function taxForMonth(entries, day) {
  const mk = monthKey(day);
  const list = (entries || []).filter((e) => monthKey(e.date) === mk);
  const by = {};
  for (const e of list) by[e.kind] = (by[e.kind] || 0) + e.amount;
  const byKind = Object.entries(by).map(([kind, amount]) => ({ kind, amount })).sort((a, b) => b.amount - a.amount);
  return { total: sum(list, (e) => e.amount), byKind, top: byKind[0] ? byKind[0].kind : null };
}

// ---- Reward jar ----------------------------------------------------------------------------------
/** Add a coin. Returns the new jar and whether it just became full. */
export function addCoin(jar, reason, day, goal = 20) {
  const coins = (jar.coins || 0) + 1;
  const full = coins >= goal;
  return {
    jar: { ...jar, coins: full ? 0 : coins, filledCount: (jar.filledCount || 0) + (full ? 1 : 0), log: [...(jar.log || []).slice(-199), { date: day, reason }] },
    justFilled: full
  };
}

/** Did the person already get a coin for this reason today? (one coin per check-in per day) */
export const coinToday = (jar, reason, day) => (jar.log || []).some((l) => l.date === day && l.reason === reason);
