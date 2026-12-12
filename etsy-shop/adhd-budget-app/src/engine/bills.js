// Bills: due dates, what is due in a pay period, which paycheck covers which bill, subscription totals.
import { addDays, addMonths, clampDay, dayNum, parts } from './dates.js';
import { sum } from './money.js';

export const REPEATS = ['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly', 'once'];
const PER_YEAR = { weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, yearly: 1, once: 0 };

/**
 * Due dates of a bill from `from` to `to` (both included).
 * bill: { repeat, dueDay (monthly), anchorDate (a real due date; used by every repeat) }
 */
export function occurrences(bill, from, to) {
  if (!bill || bill.active === false || from > to) return [];
  const anchor = bill.anchorDate;
  const out = [];
  switch (bill.repeat) {
    case 'once':
      if (anchor >= from && anchor <= to) out.push(anchor);
      break;
    case 'weekly':
    case 'biweekly': {
      const step = bill.repeat === 'weekly' ? 7 : 14;
      const k = Math.ceil((dayNum(from) - dayNum(anchor)) / step);
      for (let d = addDays(anchor, k * step); d <= to; d = addDays(d, step)) out.push(d);
      break;
    }
    case 'monthly':
    case 'quarterly':
    case 'yearly': {
      const every = bill.repeat === 'monthly' ? 1 : bill.repeat === 'quarterly' ? 3 : 12;
      const day = bill.dueDay || parts(anchor).d;
      const a = parts(anchor), f = parts(from);
      // First month index at or before `from` that is on the bill's rhythm.
      let k = Math.floor(((f.y - a.y) * 12 + (f.m - a.m)) / every) - 1;
      for (let guard = 0; guard < 2000; guard++, k++) {
        const d = addMonths(clampDay(a.y, a.m, 1), k * every, 1);
        const due = clampDay(parts(d).y, parts(d).m, day);
        if (due > to) break;
        if (due >= from) out.push(due);
      }
      break;
    }
    default:
      break;
  }
  return out;
}

/** The amount for one due date: the real amount once it is known or paid, else the planned amount. */
export function amountFor(bill, date, pays = []) {
  const p = pays.find((x) => x.billId === bill.id && x.dueDate === date);
  return p && Number.isInteger(p.amount) ? p.amount : bill.amount;
}

export const isPaid = (bill, date, pays = []) => pays.some((x) => x.billId === bill.id && x.dueDate === date && x.paidAt);

/** Every bill due from `from` to `to`, sorted by date: [{ bill, date, amount, paid }]. */
export function dueBetween(bills, pays, from, to) {
  const out = [];
  for (const bill of bills) {
    for (const date of occurrences(bill, from, to)) {
      out.push({ bill, date, amount: amountFor(bill, date, pays), paid: isPaid(bill, date, pays) });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.bill.name < b.bill.name ? -1 : 1));
}

/** Bills due in a pay period (start included, next payday not included). */
export function dueInPeriod(bills, pays, period) {
  return dueBetween(bills, pays, period.start, addDays(period.nextPayday, -1));
}

/**
 * Which paycheck pays which bill. paydays: sorted list of payday dates.
 * A bill goes to the last paycheck on or before its due date, unless the person moved it
 * (a pay record with paycheckOverride = that payday).
 * Returns [{ payday, items: [{ bill, date, amount, paid }], total }].
 */
export function assignToPaychecks(bills, pays, paydays) {
  if (!paydays.length) return [];
  const last = paydays[paydays.length - 1];
  const gap = paydays.length > 1 ? dayNum(last) - dayNum(paydays[paydays.length - 2]) : 14;
  // The last paycheck in view covers bills until the paycheck after it.
  const end = addDays(last, gap - 1);
  const groups = paydays.map((payday) => ({ payday, items: [], total: 0 }));
  for (const item of dueBetween(bills, pays, paydays[0], end)) {
    const p = pays.find((x) => x.billId === item.bill.id && x.dueDate === item.date && x.paycheckOverride);
    let idx = p ? paydays.indexOf(p.paycheckOverride) : -1;
    if (idx < 0) for (let i = paydays.length - 1; i >= 0; i--) if (paydays[i] <= item.date) { idx = i; break; }
    if (idx >= 0) groups[idx].items.push(item);
  }
  for (const g of groups) g.total = sum(g.items, (i) => i.amount);
  return groups;
}

/** Yearly and monthly cost of the subscriptions: { yearly, monthly, list: [{ bill, yearly }] }. */
export function subscriptionTotals(bills) {
  const list = bills
    .filter((b) => b.isSubscription && b.active !== false && b.subVerdict !== 'cancel')
    .map((bill) => ({ bill, yearly: bill.amount * (PER_YEAR[bill.repeat] || 0) }))
    .sort((a, b) => b.yearly - a.yearly);
  const yearly = sum(list, (x) => x.yearly);
  return { yearly, monthly: Math.round(yearly / 12), list };
}

/** What a bill costs per year (for "Cancel this and save $X a year"). */
export const yearlyCost = (bill) => bill.amount * (PER_YEAR[bill.repeat] || 0);
