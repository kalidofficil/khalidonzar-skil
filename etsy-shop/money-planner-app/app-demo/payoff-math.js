/*
 * payoff-math.js — QuietWinsMoney (shared with the Debt Payoff Planner; adds result.balances)
 *
 * The payoff math, and nothing else. No page code, no storage, no DOM.
 * It runs in the browser (as window.PayoffMath) and in Node (require),
 * so the same file the app uses is the file the tests check.
 *
 * All money is handled in whole cents (integers) so there are no
 * floating-point drift errors. Inputs and outputs are in dollars.
 *
 * RULES (each one is a setting in DEFAULT_RULES so it can be matched to
 * the spreadsheet's formulas without rewriting the loop):
 *   1. Each month, interest is added first:  interest = ROUND(balance * APR / 12, 2)
 *   2. Then every unpaid debt gets its minimum payment.
 *   3. A payment is never more than what is owed (the last payment is smaller).
 *   4. Snowball / avalanche: the monthly budget is
 *        (sum of ALL minimums at the start) + extra.
 *      Money left after minimums goes to the first unpaid debt in the payoff
 *      order. When a debt is paid off, its minimum stays in the budget and
 *      "rolls over" to the next debt.
 *   5. Minimums only: each debt gets only its own minimum, no extra and no
 *      roll-over.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PayoffMath = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_RULES = {
    // true  = money left over when a debt is paid off moves to the next
    //         debt in the SAME month (cascade).
    // false = left-over money is only used from the NEXT month.
    cascadeSameMonth: true,
    // true  = payoff order is fixed once, from the starting balances / APRs.
    // false = order is re-sorted every month from the current balances.
    reorderEachMonth: false,
    // Safety stop: a plan longer than this is reported as "not payable"
    // (for example when a minimum is smaller than the monthly interest).
    maxMonths: 1200
  };

  /** Dollars (number or numeric string) -> whole cents. */
  function toCents(dollars) {
    var n = Number(dollars);
    if (!isFinite(n)) return 0;
    // toFixed(6) removes binary noise such as 0.1 * 3 = 0.30000000000000004
    return Math.round(Number((n * 100).toFixed(6)));
  }

  /** Whole cents -> dollars. */
  function toDollars(cents) {
    return Math.round(cents) / 100;
  }

  /** Monthly interest in cents, rounded to the nearest cent (half up, like Excel ROUND). */
  function monthlyInterestCents(balanceCents, aprPercent) {
    var raw = balanceCents * (Number(aprPercent) || 0) / 100 / 12;
    return Math.round(Number(raw.toFixed(6)));
  }

  /**
   * Payoff order for a method. Returns a new array of indexes.
   * snowball  = smallest balance first (ties: higher APR first, then list order)
   * avalanche = highest APR first      (ties: smaller balance first, then list order)
   */
  function payoffOrder(items, method) {
    var idx = items.map(function (_, i) { return i; });
    idx.sort(function (a, b) {
      var A = items[a], B = items[b];
      if (method === 'avalanche') {
        if (B.apr !== A.apr) return B.apr - A.apr;
        if (A.bal !== B.bal) return A.bal - B.bal;
      } else {
        if (A.bal !== B.bal) return A.bal - B.bal;
        if (B.apr !== A.apr) return B.apr - A.apr;
      }
      return a - b;
    });
    return idx;
  }

  /**
   * Run a payoff plan.
   * @param {Array} debts  [{ id, name, balance, apr, minPayment }] in dollars / percent
   * @param {Object} opts  { method: 'snowball' | 'avalanche' | 'minimums', extra: dollars, rules: {...} }
   * @returns {Object} {
   *   method, payable, months, totalInterest, totalPaid,
   *   order: [{ id, name, month }]   // payoff order with the month each debt is paid off
   *   firstMonth: [{ id, name, payment, minimum, extraPart }]  // this month's payments
   * }
   */
  function simulate(debts, opts) {
    opts = opts || {};
    var method = opts.method || 'snowball';
    var rules = Object.assign({}, DEFAULT_RULES, opts.rules || {});
    var minimumsOnly = method === 'minimums';
    var extra = minimumsOnly ? 0 : Math.max(0, toCents(opts.extra || 0));

    var items = (debts || []).map(function (d, i) {
      return {
        i: i,
        id: d.id != null ? d.id : String(i),
        name: d.name || 'Debt ' + (i + 1),
        bal: Math.max(0, toCents(d.balance)),
        apr: Math.max(0, Number(d.apr) || 0),
        min: Math.max(0, toCents(d.minPayment)),
        paidMonth: null
      };
    });

    var result = {
      method: method,
      payable: true,
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      order: [],
      firstMonth: []
    };

    var active = items.filter(function (d) { return d.bal > 0; });
    if (active.length === 0) return result;

    // Budget for snowball/avalanche: all minimums + extra, kept constant.
    var budget = items.reduce(function (s, d) { return s + (d.bal > 0 ? d.min : 0); }, 0) + extra;
    var order = payoffOrder(items, method === 'avalanche' ? 'avalanche' : 'snowball');

    var interestTotal = 0, paidTotal = 0, month = 0;
    var carry = 0; // used only when cascadeSameMonth is false
    var balances = []; // total owed at the end of each month (for the chart)

    while (items.some(function (d) { return d.bal > 0; })) {
      month += 1;
      if (month > rules.maxMonths) {
        result.payable = false;
        month = rules.maxMonths;
        break;
      }
      if (rules.reorderEachMonth && !minimumsOnly) {
        order = payoffOrder(items, method === 'avalanche' ? 'avalanche' : 'snowball');
      }

      // 1. Interest first.
      items.forEach(function (d) {
        if (d.bal > 0) {
          var int = monthlyInterestCents(d.bal, d.apr);
          d.bal += int;
          interestTotal += int;
        }
      });

      var paidThisMonth = {};
      var pool = minimumsOnly ? 0 : budget;

      // 2. Minimum payments (never more than owed).
      order.forEach(function (k) {
        var d = items[k];
        if (d.bal <= 0) return;
        var pay = Math.min(d.min, d.bal);
        if (!minimumsOnly) pay = Math.min(pay, pool);
        d.bal -= pay;
        paidTotal += pay;
        paidThisMonth[k] = (paidThisMonth[k] || 0) + pay;
        if (!minimumsOnly) pool -= pay;
        if (d.bal === 0 && d.paidMonth === null) d.paidMonth = month;
      });

      // 3. Extra + rolled-over money to the payoff order.
      if (!minimumsOnly) {
        var spendable;
        if (rules.cascadeSameMonth) {
          spendable = pool;
        } else {
          // Only the extra and money freed in EARLIER months can be used now.
          spendable = Math.min(pool, extra + carry);
        }
        for (var o = 0; o < order.length && spendable > 0; o++) {
          var t = items[order[o]];
          if (t.bal <= 0) continue;
          var p = Math.min(spendable, t.bal);
          t.bal -= p;
          paidTotal += p;
          spendable -= p;
          paidThisMonth[order[o]] = (paidThisMonth[order[o]] || 0) + p;
          if (t.bal === 0 && t.paidMonth === null) t.paidMonth = month;
        }
        if (!rules.cascadeSameMonth) {
          // Money freed for next month = minimums of debts now paid off.
          carry = items.reduce(function (s, d) { return s + (d.bal === 0 && d.paidMonth !== null ? d.min : 0); }, 0);
        }
      }

      balances.push(toDollars(items.reduce(function (s, d) { return s + d.bal; }, 0)));

      if (month === 1) {
        result.firstMonth = order
          .filter(function (k) { return paidThisMonth[k] > 0; })
          .map(function (k) {
            var d = items[k];
            var minPart = Math.min(d.min, paidThisMonth[k]);
            return {
              id: d.id,
              name: d.name,
              payment: toDollars(paidThisMonth[k]),
              minimum: toDollars(minPart),
              extraPart: toDollars(paidThisMonth[k] - minPart)
            };
          });
      }
    }

    result.months = month;
    result.balances = balances;
    result.totalInterest = toDollars(interestTotal);
    result.totalPaid = toDollars(paidTotal);
    result.order = items
      .filter(function (d) { return d.paidMonth !== null; })
      .sort(function (a, b) { return a.paidMonth - b.paidMonth || order.indexOf(a.i) - order.indexOf(b.i); })
      .map(function (d) { return { id: d.id, name: d.name, month: d.paidMonth }; });
    // Debts never paid off (only possible when payable === false) go last.
    items.forEach(function (d) {
      if (d.paidMonth === null && toCents(debts[d.i].balance) > 0) {
        result.order.push({ id: d.id, name: d.name, month: null });
      }
    });
    return result;
  }

  /** The three results the Plan page shows: chosen method, other method, minimums only. */
  function compareAll(debts, extra, rules) {
    return {
      snowball: simulate(debts, { method: 'snowball', extra: extra, rules: rules }),
      avalanche: simulate(debts, { method: 'avalanche', extra: extra, rules: rules }),
      minimums: simulate(debts, { method: 'minimums', extra: 0, rules: rules })
    };
  }

  return {
    DEFAULT_RULES: DEFAULT_RULES,
    toCents: toCents,
    toDollars: toDollars,
    monthlyInterestCents: monthlyInterestCents,
    payoffOrder: payoffOrder,
    simulate: simulate,
    compareAll: compareAll
  };
});
