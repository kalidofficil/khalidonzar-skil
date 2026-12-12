// The one number: safe to spend until payday.
//
// safe = periodIncome + rolloverIn + coveredFromPots
//      − billsDueThisPeriod (paid + unpaid) − savingsPlannedThisPeriod − extraDebtPlannedThisPeriod
//      − flexibleSpentThisPeriod
// perDay = max(0, safe) / daysUntilNextPayday (at least 1), rounded down to the cent.
import { addDays } from './dates.js';
import { sum, divFloor } from './money.js';
import { currentPeriod } from './payPeriods.js';
import { dueInPeriod } from './bills.js';
import { perPaycheck, isActivePot } from './pots.js';

const inRange = (d, from, to) => d >= from && d <= to;

/** The pay period for a state, using money-in dates for irregular pay. */
export function periodFor(state, day) {
  const income = state.income || [];
  const past = income.filter((i) => i.date <= day && i.kind !== 'refund').map((i) => i.date).sort();
  return currentPeriod(state.pay, day, { lastIncomeDate: past[past.length - 1], fallbackStart: state.installedAt });
}

/** The ledger entry for a period (rollover in, covers, savings changes). */
export const ledgerFor = (state, start) => (state.periods || []).find((p) => p.start === start) || {};

/** Planned savings this paycheck, before any "save less" change. */
export function plannedSavings(state, day) {
  return sum((state.pots || []).filter(isActivePot), (p) => perPaycheck(p, state.pay, day));
}

/** Extra debt payment planned per paycheck (only while some debt is left). */
export function plannedExtraDebt(state) {
  const anyDebt = (state.debts || []).some((d) => d.balance > 0 && !d.paidOffAt);
  return anyDebt ? Math.max(0, (state.debtPlan && state.debtPlan.extraPerPaycheck) || 0) : 0;
}

/** Spending in a date range, refunds included as negative amounts. */
export function spentBetween(tx, from, to) {
  return sum((tx || []).filter((t) => inRange(t.date, from, to)), (t) => t.amount);
}

export function safeToSpend(state, day) {
  const period = periodFor(state, day);
  const end = addDays(period.nextPayday, -1);
  const ledger = ledgerFor(state, period.start);
  const income = (state.income || []).filter((i) => inRange(i.date, period.start, end) && i.kind !== 'refund');

  // Paycheck money: what was logged, or the usual amount until it is logged.
  const paychecks = income.filter((i) => (i.kind || 'paycheck') === 'paycheck');
  const irregular = !state.pay || state.pay.rhythm === 'irregular';
  const expected = !paychecks.length && !irregular ? (state.pay.usualAmount || 0) : 0;
  const toSafe = (i) => !i.job || i.job.toSafe !== false;
  const periodIncome = sum(paychecks.filter(toSafe), (i) => i.amount) + expected
    + sum(income.filter((i) => i.kind && i.kind !== 'paycheck' && toSafe(i)), (i) => i.amount);

  const rolloverIn = ledger.rolloverIn || 0;
  const covered = sum(ledger.covers || [], (c) => c.amount);
  const billItems = dueInPeriod(state.bills || [], state.billPays || [], period);
  const bills = sum(billItems, (b) => b.amount);
  const savingsFull = plannedSavings(state, period.start);
  const savings = Math.max(0, savingsFull - (ledger.saveLess || 0));
  const extraFull = plannedExtraDebt(state);
  const extraDebt = ledger.pauseExtraDebt ? 0 : extraFull;
  const spent = spentBetween(state.tx, period.start, end);

  const available = periodIncome + rolloverIn + covered - bills - savings - extraDebt;
  const safe = available - spent;
  const perDay = divFloor(Math.max(0, safe), period.daysLeft);
  const battery = available > 0 ? Math.max(0, Math.min(1, safe / available)) : 0;

  return {
    period, end, safe, perDay, daysLeft: period.daysLeft, battery,
    income: periodIncome, incomeExpected: expected > 0, rolloverIn, covered,
    bills, billItems, savings, savingsFull, extraDebt, extraFull, spent, available,
    overBy: safe < 0 ? -safe : 0
  };
}

/**
 * Two easy ways to cover an overspend (never more than two, never a lecture):
 * 1. move money from a savings pot, 2. save a little less this paycheck, or pause extra debt.
 */
export function coverOptions(state, day, result = safeToSpend(state, day)) {
  const over = result.overBy;
  if (!over) return [];
  const out = [];
  const pots = (state.pots || []).filter((p) => !p.archivedAt && p.saved > 0).sort((a, b) => {
    const fa = a.saved >= over ? 0 : 1, fb = b.saved >= over ? 0 : 1;
    return fa - fb || b.saved - a.saved;
  });
  if (pots[0]) out.push({ type: 'pot', potId: pots[0].id, name: pots[0].name, amount: Math.min(over, pots[0].saved) });
  if (result.savings > 0) out.push({ type: 'saveLess', amount: Math.min(over, result.savings) });
  else if (result.extraDebt > 0) out.push({ type: 'pauseExtraDebt', amount: Math.min(over, result.extraDebt) });
  return out.slice(0, 2);
}

/** What was left in the pay period before the current one (for the wrap-up card: carry it over, move to a pot, or let it go). */
export function previousLeftover(state, day) {
  const now = periodFor(state, day);
  const last = safeToSpend(state, addDays(now.start, -1));
  return { start: last.period.start, leftover: Math.max(0, last.safe), over: last.overBy };
}
