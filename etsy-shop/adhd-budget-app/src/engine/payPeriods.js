// Paydays and pay periods for weekly, biweekly, twice-a-month, monthly and irregular pay.
import { addDays, addMonths, clampDay, daysBetween, parts, shiftWeekend, dayNum, iso, maxDate } from './dates.js';

export const RHYTHMS = ['weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular'];
export const PAYCHECKS_PER_YEAR = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12, irregular: 12 };

/**
 * All paydays from `from` to `to` (both included), in order.
 * schedule: { rhythm, anchorDate, semiDays: [1, 15], monthlyDay, weekendRule }
 * For irregular pay there is no fixed pattern, so this returns [] (see currentPeriod).
 */
export function paydaysBetween(schedule, from, to) {
  if (!schedule || from > to) return [];
  const { rhythm, anchorDate } = schedule;
  const out = [];
  if (rhythm === 'weekly' || rhythm === 'biweekly') {
    const step = rhythm === 'weekly' ? 7 : 14;
    const k = Math.ceil((dayNum(from) - dayNum(anchorDate)) / step);
    for (let d = addDays(anchorDate, k * step); d <= to; d = addDays(d, step)) out.push(d);
    return out;
  }
  if (rhythm === 'semimonthly' || rhythm === 'monthly') {
    const days = rhythm === 'monthly'
      ? [schedule.monthlyDay || parts(anchorDate).d]
      : [...(schedule.semiDays || [1, 15])].sort((a, b) => a - b);
    // Start one month early: a payday moved back from a weekend can land in the range.
    let { y, m } = parts(addMonths(from, -1, 1));
    const end = parts(addMonths(to, 1, 1));
    while (y < end.y || (y === end.y && m <= end.m)) {
      for (const day of days) {
        const d = shiftWeekend(clampDay(y, m, day), schedule.weekendRule);
        if (d >= from && d <= to && out[out.length - 1] !== d) out.push(d);
      }
      m += 1; if (m > 12) { m = 1; y += 1; }
    }
    return out.sort();
  }
  return [];
}

/** The last payday on or before `day`. */
export function lastPayday(schedule, day) {
  for (let span = 40; span <= 400; span *= 2) {
    const list = paydaysBetween(schedule, addDays(day, -span), day);
    if (list.length) return list[list.length - 1];
  }
  return null;
}

/** The first payday after `day`. */
export function nextPayday(schedule, day) {
  for (let span = 40; span <= 400; span *= 2) {
    const list = paydaysBetween(schedule, addDays(day, 1), addDays(day, span));
    if (list.length) return list[0];
  }
  return null;
}

/** The next n paydays starting with the one on or after `day`. */
export function nextPaydays(schedule, day, n) {
  const out = [];
  let from = day;
  while (out.length < n) {
    const list = paydaysBetween(schedule, from, addDays(from, 120));
    if (!list.length) break;
    out.push(...list);
    from = addDays(list[list.length - 1], 1);
  }
  return out.slice(0, n);
}

/**
 * The pay period that holds `day`: { start, nextPayday, daysLeft, length }.
 * The period runs from the last payday (included) to the next payday (not included).
 * daysLeft counts today, so on the day before payday it is 1.
 *
 * Irregular pay: the period starts at the last money-in date (or `fallbackStart`) and ends at the
 * date the person expects money next (schedule.nextExpected). If that date has passed, it plans 7 days ahead.
 */
export function currentPeriod(schedule, day, opts = {}) {
  let start, next;
  if (!schedule || schedule.rhythm === 'irregular') {
    start = opts.lastIncomeDate && opts.lastIncomeDate <= day ? opts.lastIncomeDate : (opts.fallbackStart || day);
    const expected = schedule && schedule.nextExpected;
    next = expected && expected > day ? expected : addDays(day, 7);
    start = start > day ? day : start;
  } else {
    start = lastPayday(schedule, day) || day;
    next = nextPayday(schedule, day) || addDays(day, 14);
  }
  return { start, nextPayday: next, daysLeft: Math.max(1, daysBetween(day, next)), length: Math.max(1, daysBetween(start, next)) };
}

/** The pay period before the one that starts on `start`. */
export function previousPeriod(schedule, start) {
  const prevStart = lastPayday(schedule, addDays(start, -1));
  return prevStart ? { start: prevStart, nextPayday: start, length: daysBetween(prevStart, start) } : null;
}

/**
 * Bonus paychecks in a year: with weekly pay, months with 5 paydays; with biweekly pay, months with 3.
 * Returns the extra paydays (the 5th or the 3rd in that month).
 */
export function bonusPaychecks(schedule, year) {
  if (!schedule || (schedule.rhythm !== 'weekly' && schedule.rhythm !== 'biweekly')) return [];
  const normal = schedule.rhythm === 'weekly' ? 4 : 2;
  const all = paydaysBetween(schedule, iso(year, 1, 1), iso(year, 12, 31));
  const byMonth = {};
  for (const d of all) (byMonth[d.slice(0, 7)] = byMonth[d.slice(0, 7)] || []).push(d);
  return Object.values(byMonth).filter((l) => l.length > normal).flatMap((l) => l.slice(normal));
}

/** How many paydays fall after `from` and on or before `to` (for "per paycheck" savings). */
export function paydaysUntil(schedule, from, to) {
  if (!schedule || schedule.rhythm === 'irregular') {
    // About one payday every two weeks when pay has no pattern.
    return Math.max(0, Math.floor(daysBetween(from, to) / 14));
  }
  return paydaysBetween(schedule, addDays(from, 1), maxDate(from, to)).length;
}
