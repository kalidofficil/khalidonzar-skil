// Savings pots (sinking funds).
import { addMonths, parts } from './dates.js';
import { divCeil } from './money.js';
import { paydaysUntil } from './payPeriods.js';

export const isActivePot = (p) => !p.archivedAt && (p.target ? p.saved < p.target : true);

/**
 * How much to put in this pot each paycheck.
 * A fixed amount wins (capped at what is left); with a target date it is the amount left
 * divided by the paydays until then, rounded up to the cent; with no date and no fixed amount, 0.
 */
export function perPaycheck(pot, schedule, day) {
  if (!pot || pot.archivedAt) return 0;
  const left = pot.target ? Math.max(0, pot.target - pot.saved) : Infinity;
  if (left === 0) return 0;
  if (Number.isInteger(pot.fixedPerPaycheck) && pot.fixedPerPaycheck > 0) return Math.min(pot.fixedPerPaycheck, left);
  if (!pot.target || !pot.targetDate) return 0;
  if (pot.targetDate <= day) return left;
  const n = paydaysUntil(schedule, day, pot.targetDate);
  return n <= 0 ? left : divCeil(left, n);
}

/** 0..1 */
export const progress = (pot) => (pot.target > 0 ? Math.min(1, Math.max(0, pot.saved / pot.target)) : 0);

/** "Use again": the same goal next year, empty, with any year in the name moved on (Christmas 2027 → Christmas 2028). */
export function useAgain(pot) {
  const nextDate = pot.targetDate ? addMonths(pot.targetDate, 12, parts(pot.targetDate).d) : null;
  const name = pot.name.replace(/\b(20\d\d)\b/g, (y) => String(Number(y) + 1));
  return { ...pot, name, saved: 0, targetDate: nextDate, archivedAt: null, history: [] };
}

/** When the pot will be full at its current per-paycheck pace: a payday count, or null if it never fills. */
export function paychecksToFull(pot, amountPerPaycheck) {
  if (!pot.target) return null;
  const left = pot.target - pot.saved;
  if (left <= 0) return 0;
  return amountPerPaycheck > 0 ? Math.ceil(left / amountPerPaycheck) : null;
}
