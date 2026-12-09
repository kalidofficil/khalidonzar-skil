/*
 * core.js — QuietWinsMoney Money Planner: the money and date rules.
 * No page code. Runs in the browser (window.Core) and in Node (tests).
 *
 * Dates are 'YYYY-MM-DD' strings in local time. Money is stored in dollars
 * (or the chosen currency) and added up in whole cents to avoid float drift.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---- Money ---------------------------------------------------------------
  function cents(x) { var n = Number(x); return isFinite(n) ? Math.round(Number((n * 100).toFixed(6))) : 0; }
  function sum(list, fn) {
    var c = 0;
    for (var i = 0; i < list.length; i++) c += cents(fn ? fn(list[i]) : list[i]);
    return c / 100;
  }
  function round2(x) { return cents(x) / 100; }

  // ---- Dates ---------------------------------------------------------------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function isDate(s) { var d = parse(s); return !!d && toISO(d) === s; }
  function today(now) { return toISO(now || new Date()); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return toISO(d); }
  function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); } // m: 0-11
  /** Same day n months later; a 31st becomes the last day of a shorter month. */
  function addMonths(s, n, day) {
    var d = parse(s);
    var want = day || d.getDate();
    var y = d.getFullYear(), m = d.getMonth() + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return toISO(new Date(y, m, Math.min(want, daysInMonth(y, m))));
  }
  function diffDays(a, b) { // b - a, in whole days
    return Math.round((parse(b) - parse(a)) / 86400000);
  }
  function monthKey(s) { return s.slice(0, 7); }
  function monthStart(s) { return s.slice(0, 8) + '01'; }
  function monthEnd(s) { var d = parse(s); return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
  function inRange(s, start, endExcl) { return s >= start && s < endExcl; }

  // ---- Paydays -------------------------------------------------------------
  // settings: { payFreq: 'weekly'|'biweekly'|'semimonthly'|'monthly', payAnchor: 'YYYY-MM-DD',
  //             semiDays: [1, 15] }  (31 = last day of the month)
  var STEP = { weekly: 7, biweekly: 14 };
  var PER_YEAR = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

  /** All paydays from start (inclusive) to end (exclusive). */
  function paydaysBetween(settings, start, end) {
    var out = [], anchor = settings.payAnchor, f = settings.payFreq;
    if (!isDate(anchor) || start >= end) return out;
    if (STEP[f]) {
      var k = Math.floor(diffDays(anchor, start) / STEP[f]);
      var d = addDays(anchor, k * STEP[f]);
      while (d < start) d = addDays(d, STEP[f]);
      for (; d < end; d = addDays(d, STEP[f])) out.push(d);
      return out;
    }
    var days = f === 'semimonthly' ? (settings.semiDays || [1, 15]) : [parse(anchor).getDate()];
    var m = monthStart(start);
    for (var guard = 0; m < end && guard < 1200; guard++, m = addMonths(m, 1)) {
      var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1;
      days.map(function (dd) { return toISO(new Date(y, mo, Math.min(dd, daysInMonth(y, mo)))); })
        .sort()
        .forEach(function (p) { if (p >= start && p < end && out.indexOf(p) < 0) out.push(p); });
    }
    return out;
  }

  /** The pay period that contains `day`: { start, end } (end = next payday, not included). */
  function payPeriod(settings, day) {
    var back = paydaysBetween(settings, addDays(day, -40), addDays(day, 1));
    var start = back.length ? back[back.length - 1] : addDays(day, -13);
    var fwd = paydaysBetween(settings, addDays(day, 1), addDays(day, 40));
    var end = fwd.length ? fwd[0] : addDays(start, 14);
    return { start: start, end: end };
  }

  function nextPaydays(settings, fromDay, count) {
    var out = [], d = fromDay;
    for (var guard = 0; out.length < count && guard < 50; guard++) {
      var batch = paydaysBetween(settings, d, addDays(d, 62));
      for (var i = 0; i < batch.length && out.length < count; i++) out.push(batch[i]);
      d = addDays(d, 62);
    }
    return out;
  }

  /** Average monthly pay from the paycheck amount and how often it comes. */
  function monthlyPay(settings) {
    return round2((Number(settings.payAmount) || 0) * (PER_YEAR[settings.payFreq] || 12) / 12);
  }

  // ---- Bills ---------------------------------------------------------------
  // bill: { id, name, amount, freq: 'weekly'|'biweekly'|'monthly'|'quarterly'|'yearly'|'once',
  //         due: 'YYYY-MM-DD' (first / any due date), catId, paid: ['YYYY-MM-DD', ...] }
  function billDates(bill, start, end) {
    var out = [], due = bill.due;
    if (!isDate(due) || start >= end) return out;
    if (bill.freq === 'once') return inRange(due, start, end) ? [due] : out;
    var step = { weekly: 7, biweekly: 14 }[bill.freq];
    if (step) {
      var k = Math.floor(diffDays(due, start) / step);
      var d = addDays(due, Math.max(0, k) * step);
      while (d < start) d = addDays(d, step);
      for (; d < end; d = addDays(d, step)) out.push(d);
      return out;
    }
    var months = { monthly: 1, quarterly: 3, yearly: 12 }[bill.freq] || 1;
    var day = parse(due).getDate();
    // Jump close to the range, then walk.
    var gap = (+start.slice(0, 4) - +due.slice(0, 4)) * 12 + (+start.slice(5, 7) - +due.slice(5, 7));
    var n = Math.max(0, Math.floor(gap / months) - 1);
    for (var guard = 0; guard < 2000; guard++, n++) {
      var dd = addMonths(due, n * months, day);
      if (dd >= end) break;
      if (dd >= start) out.push(dd);
    }
    return out;
  }

  /** Every bill due between start and end: [{ bill, date, paid }], sorted by date. */
  function billsDue(bills, start, end) {
    var out = [];
    bills.forEach(function (b) {
      billDates(b, start, end).forEach(function (d) {
        out.push({ bill: b, date: d, paid: (b.paid || []).indexOf(d) >= 0 });
      });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.bill.name.localeCompare(b.bill.name); });
  }

  function yearlyCost(bill) {
    var per = { weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, yearly: 1, once: 0 }[bill.freq];
    return round2((Number(bill.amount) || 0) * (per == null ? 12 : per));
  }

  // ---- Savings goals -------------------------------------------------------
  // goal: { id, name, target, saved, date (optional), icon }
  /** What to set aside each payday to reach the goal on time (0 when done or no date). */
  function perPayday(goal, settings, day) {
    var left = round2((Number(goal.target) || 0) - (Number(goal.saved) || 0));
    if (left <= 0) return 0;
    if (!isDate(goal.date)) return 0;
    if (goal.date <= day) return left;
    var n = paydaysBetween(settings, day, addDays(goal.date, 1)).length;
    return round2(Math.ceil(cents(left) / Math.max(1, n)) / 100);
  }

  // ---- The pay period at a glance ------------------------------------------
  /**
   * Money left until the next payday.
   * left = paycheck + other income − bills due − planned savings − spending,
   * all inside the current pay period.
   */
  function periodSummary(state, day) {
    var s = state.settings;
    var p = payPeriod(s, day);
    var paychecks = paydaysBetween(s, p.start, p.end).length || 1;
    var pay = round2((Number(s.payAmount) || 0) * paychecks);
    var extraIncome = sum(state.income.filter(function (x) { return inRange(x.date, p.start, p.end); }), function (x) { return x.amount; });
    var due = billsDue(state.bills, p.start, p.end);
    var billsTotal = sum(due, function (x) { return x.bill.amount; });
    var billsPaid = sum(due.filter(function (x) { return x.paid; }), function (x) { return x.bill.amount; });
    // A goal already topped up this pay period counts what was set aside, not what is still needed.
    var saving = sum(state.goals, function (g) {
      return g.setAsideFor === p.start ? (Number(g.setAsideAmount) || 0) : perPayday(g, s, p.start);
    });
    var spentList = state.expenses.filter(function (x) { return inRange(x.date, p.start, p.end); });
    var spent = sum(spentList, function (x) { return x.amount; });
    var income = round2(pay + extraIncome);
    var left = round2(income - billsTotal - saving - spent);
    var daysLeft = Math.max(1, diffDays(day, p.end));
    var length = Math.max(1, diffDays(p.start, p.end));
    return {
      start: p.start, end: p.end, daysLeft: daysLeft, dayOf: Math.min(length, diffDays(p.start, day) + 1), length: length,
      income: income, pay: pay, extraIncome: extraIncome,
      bills: billsTotal, billsPaid: billsPaid, billsList: due,
      saving: saving, spent: spent, spentList: spentList,
      left: left, perDay: round2(Math.floor(cents(left) / daysLeft) / 100)
    };
  }

  // ---- Month figures (budget, reports) --------------------------------------
  /** Spending per category in a month: expenses + bills due that month. */
  function monthByCategory(state, month) { // month 'YYYY-MM'
    var start = month + '-01', end = addMonths(start, 1);
    var map = {};
    function add(catId, amount) { map[catId] = round2((map[catId] || 0) + Number(amount || 0)); }
    state.expenses.forEach(function (x) { if (inRange(x.date, start, end)) add(x.catId, x.amount); });
    billsDue(state.bills, start, end).forEach(function (x) { add(x.bill.catId, x.bill.amount); });
    return map;
  }

  function monthTotals(state, month) {
    var start = month + '-01', end = addMonths(start, 1);
    var byCat = monthByCategory(state, month);
    var spent = sum(Object.keys(byCat), function (k) { return byCat[k]; });
    var pay = round2(paydaysBetween(state.settings, start, end).length * (Number(state.settings.payAmount) || 0));
    var extra = sum(state.income.filter(function (x) { return inRange(x.date, start, end); }), function (x) { return x.amount; });
    var groups = { needs: 0, wants: 0, savings: 0 };
    state.categories.forEach(function (c) {
      if (byCat[c.id]) groups[c.group || 'wants'] = round2(groups[c.group || 'wants'] + byCat[c.id]);
    });
    return { start: start, end: end, income: round2(pay + extra), spent: spent, byCat: byCat, groups: groups };
  }

  /** Days this month (up to `day`) with no expenses logged. */
  function noSpendDays(state, day) {
    var start = monthStart(day), spentDays = {};
    state.expenses.forEach(function (x) { if (x.date >= start && x.date <= day) spentDays[x.date] = true; });
    var total = diffDays(start, day) + 1;
    return { days: total - Object.keys(spentDays).length, of: total };
  }

  // ---- Plain-word insights ---------------------------------------------------
  function insights(state, day, fmt, catName) {
    var out = [];
    var month = monthKey(day), prev = monthKey(addMonths(monthStart(day), -1));
    var now = monthTotals(state, month), before = monthTotals(state, prev);
    var cats = Object.keys(now.byCat).sort(function (a, b) { return now.byCat[b] - now.byCat[a]; });
    if (cats.length) out.push({ tone: 'info', text: 'Your biggest spend this month is ' + catName(cats[0]) + ': ' + fmt(now.byCat[cats[0]]) + '.' });
    // Compare only the same number of days of last month, so the numbers are fair.
    var dayN = +day.slice(8, 10);
    var cut = addDays(prev + '-01', dayN);
    if (cut > month + '-01') cut = month + '-01';
    var prevSoFar = sum(state.expenses.filter(function (x) { return x.date >= prev + '-01' && x.date < cut; }), function (x) { return x.amount; });
    var nowSoFar = sum(state.expenses.filter(function (x) { return x.date >= month + '-01' && x.date <= day; }), function (x) { return x.amount; });
    if (prevSoFar > 0) {
      var change = round2(nowSoFar - prevSoFar);
      out.push(change <= 0
        ? { tone: 'win', text: 'You have spent ' + fmt(-change) + ' less than by this day last month.' }
        : { tone: 'watch', text: 'You have spent ' + fmt(change) + ' more than by this day last month.' });
    }
    var ns = noSpendDays(state, day);
    if (ns.days > 0) out.push({ tone: 'win', text: ns.days + ' no-spend ' + (ns.days === 1 ? 'day' : 'days') + ' so far this month.' });
    var subs = state.bills.filter(function (b) { return b.subscription; });
    if (subs.length) out.push({ tone: 'info', text: 'Your ' + subs.length + ' subscriptions cost ' + fmt(sum(subs, yearlyCost)) + ' a year.' });
    return out;
  }

  // ---- Ids ---------------------------------------------------------------
  var counter = 0;
  function id(prefix) {
    counter = (counter + 1) % 1e6;
    return (prefix || 'x') + Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  return {
    cents: cents, sum: sum, round2: round2,
    toISO: toISO, parse: parse, isDate: isDate, today: today, addDays: addDays, addMonths: addMonths,
    diffDays: diffDays, monthKey: monthKey, monthStart: monthStart, monthEnd: monthEnd, inRange: inRange, daysInMonth: daysInMonth,
    paydaysBetween: paydaysBetween, payPeriod: payPeriod, nextPaydays: nextPaydays, monthlyPay: monthlyPay, PER_YEAR: PER_YEAR,
    billDates: billDates, billsDue: billsDue, yearlyCost: yearlyCost,
    perPayday: perPayday, periodSummary: periodSummary,
    monthByCategory: monthByCategory, monthTotals: monthTotals, noSpendDays: noSpendDays, insights: insights,
    id: id
  };
});
