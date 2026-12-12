// Debt payoff: snowball (smallest balance first) or avalanche (highest interest first).
// Balances and payments are cents; APR is in basis points (24.99% = 2499).
import { addMonths } from './dates.js';
import { roundHalfEven, sum } from './money.js';

export const METHODS = {
  snowball: 'Smallest balance first. Quick wins keep you going.',
  avalanche: 'Highest interest first. Pays the least interest overall.'
};

const MAX_MONTHS = 600;

function order(debts, method) {
  return [...debts].sort((a, b) => method === 'avalanche'
    ? (b.apr - a.apr) || (a.balance - b.balance)
    : (a.balance - b.balance) || (b.apr - a.apr));
}

/**
 * Month-by-month plan.
 * Every month: interest is added, every debt gets its minimum, then the extra money
 * (plus the minimums of debts already paid off, when rollover is on) goes to the first debt in order.
 * Returns { months, monthsToFree, debtFreeDate, totalInterest, totalPaid, payoffMonth: {id: n}, stuck }.
 * `stuck` is true when the payments never get ahead of the interest.
 */
export function payoffPlan(debtsIn, method = 'snowball', extraMonthly = 0, startDate = null, opts = {}) {
  const rollover = opts.rollover !== false;
  const debts = order(debtsIn.filter((d) => d.balance > 0 && !d.paidOffAt), method)
    .map((d) => ({ id: d.id, name: d.name, balance: d.balance, apr: d.apr || 0, min: Math.max(0, d.minPayment || 0) }));
  const budget = sum(debts, (d) => d.min) + Math.max(0, extraMonthly);
  const startTotal = sum(debts, (d) => d.balance);
  const months = [];
  const payoffMonth = {};
  let totalInterest = 0, totalPaid = 0, stuck = false;

  for (let m = 1; m <= MAX_MONTHS && debts.some((d) => d.balance > 0); m++) {
    const row = { n: m, date: startDate ? addMonths(startDate, m - 1) : null, items: [] };
    let interestThisMonth = 0;
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const interest = roundHalfEven(d.balance * d.apr / 10000 / 12);
      d.balance += interest; interestThisMonth += interest;
      row.items.push({ id: d.id, interest, paid: 0 });
    }
    totalInterest += interestThisMonth;
    let money = rollover ? budget : sum(debts.filter((d) => d.balance > 0), (d) => d.min) + Math.max(0, extraMonthly);
    const pay = (d, amt) => {
      const p = Math.min(d.balance, amt);
      d.balance -= p; money -= p; totalPaid += p;
      row.items.find((i) => i.id === d.id).paid += p;
      if (d.balance === 0 && !payoffMonth[d.id]) payoffMonth[d.id] = m;
    };
    for (const d of debts) if (d.balance > 0) pay(d, Math.min(d.min, money));
    for (const d of debts) if (d.balance > 0 && money > 0) pay(d, money);
    row.items.forEach((i) => { i.balance = debts.find((d) => d.id === i.id).balance; });
    row.totalBalance = sum(debts, (d) => d.balance);
    months.push(row);
    // Stuck: after a year the total balance is not going down.
    if (m === 12 && row.totalBalance >= startTotal) { stuck = true; break; }
  }
  if (debts.some((d) => d.balance > 0)) stuck = true;
  const monthsToFree = stuck ? null : months.length;
  return {
    months, monthsToFree, stuck, totalInterest, totalPaid, payoffMonth,
    debtFreeDate: !stuck && startDate ? addMonths(startDate, months.length - 1) : null,
    order: debts.map((d) => d.id)
  };
}

/** The plan next to minimum payments only: { plan, minimums, interestSaved, monthsSaved }. */
export function compareToMinimums(debts, method, extraMonthly, startDate) {
  const plan = payoffPlan(debts, method, extraMonthly, startDate);
  const minimums = payoffPlan(debts, method, 0, startDate, { rollover: false });
  const interestSaved = minimums.stuck || plan.stuck ? null : Math.max(0, minimums.totalInterest - plan.totalInterest);
  const monthsSaved = minimums.stuck || plan.stuck ? null : Math.max(0, minimums.monthsToFree - plan.monthsToFree);
  return { plan, minimums, interestSaved, monthsSaved };
}
