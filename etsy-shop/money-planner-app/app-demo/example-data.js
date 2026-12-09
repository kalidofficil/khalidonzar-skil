/*
 * example-data.js — "Load example data" and the demo.
 * Dates are built from today, so the example always looks current.
 * The debts are the same as the Debt Payoff Planner's example.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.ExampleData = factory(root.Core);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  var CATEGORIES = [
    { id: 'c-home', name: 'Home', icon: 'home', color: 'rose', group: 'needs', limit: 1200 },
    { id: 'c-groceries', name: 'Groceries', icon: 'cart', color: 'mint', group: 'needs', limit: 450 },
    { id: 'c-utilities', name: 'Utilities', icon: 'bolt', color: 'butter', group: 'needs', limit: 200 },
    { id: 'c-transport', name: 'Transport', icon: 'car', color: 'sky', group: 'needs', limit: 300 },
    { id: 'c-phone', name: 'Phone & internet', icon: 'phone', color: 'lavender', group: 'needs', limit: 110 },
    { id: 'c-dining', name: 'Eating out', icon: 'food', color: 'coral', group: 'wants', limit: 180 },
    { id: 'c-coffee', name: 'Coffee', icon: 'coffee', color: 'sand', group: 'wants', limit: 50 },
    { id: 'c-shopping', name: 'Shopping', icon: 'bag', color: 'plum', group: 'wants', limit: 150 },
    { id: 'c-fun', name: 'Fun & streaming', icon: 'film', color: 'teal', group: 'wants', limit: 80 },
    { id: 'c-health', name: 'Health & care', icon: 'heart', color: 'sage', group: 'needs', limit: 90 },
    { id: 'c-gifts', name: 'Gifts', icon: 'gift', color: 'clay', group: 'wants', limit: 60 },
    { id: 'c-debt', name: 'Debt payments', icon: 'debt', color: 'gray', group: 'savings', limit: 0 },
    { id: 'c-other', name: 'Other', icon: 'tag', color: 'gray', group: 'wants', limit: 0 }
  ];

  function defaultCategories() {
    return CATEGORIES.map(function (c) { var o = Object.assign({}, c); o.limit = 0; return o; });
  }

  // Small seeded random numbers, so the example is the same every time.
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function build(todayISO) {
    var day = todayISO || C.today();
    var r = rng(20261209);
    // Paid every other Friday; the anchor is the most recent Friday.
    var d = C.parse(day), back = (d.getDay() + 2) % 7; // days since Friday
    var anchor = C.addDays(day, -back);
    var monthAgo = function (n, dom) { return C.addMonths(C.monthStart(day), -n, dom); };

    var settings = {
      onboarded: true, currency: 'USD', theme: 'rose', dark: false,
      payFreq: 'biweekly', payAnchor: anchor, semiDays: [1, 15], payAmount: 2140, name: 'Maya',
      rollover: false, startBalance: 0
    };

    var bills = [
      { id: 'b-rent', name: 'Rent', amount: 1150, freq: 'monthly', due: monthAgo(6, 1), catId: 'c-home' },
      { id: 'b-power', name: 'Electricity', amount: 86.4, freq: 'monthly', due: monthAgo(6, 12), catId: 'c-utilities' },
      { id: 'b-phone', name: 'Phone plan', amount: 45, freq: 'monthly', due: monthAgo(6, 18), catId: 'c-phone' },
      { id: 'b-net', name: 'Internet', amount: 60, freq: 'monthly', due: monthAgo(6, 22), catId: 'c-phone' },
      { id: 'b-ins', name: 'Car insurance', amount: 128, freq: 'monthly', due: monthAgo(6, 9), catId: 'c-transport' },
      { id: 'b-stream', name: 'Streaming', amount: 15.49, freq: 'monthly', due: monthAgo(6, 5), catId: 'c-fun', subscription: true },
      { id: 'b-music', name: 'Music', amount: 10.99, freq: 'monthly', due: monthAgo(6, 26), catId: 'c-fun', subscription: true },
      { id: 'b-gym', name: 'Gym', amount: 29, freq: 'monthly', due: monthAgo(6, 3), catId: 'c-health', subscription: true },
      { id: 'b-cloud', name: 'Cloud storage', amount: 29.99, freq: 'yearly', due: C.addMonths(day, 2), catId: 'c-fun', subscription: true },
      { id: 'b-car', name: 'Car loan', amount: 240, freq: 'monthly', due: monthAgo(6, 15), catId: 'c-debt' },
      { id: 'b-cards', name: 'Card payments', amount: 230, freq: 'monthly', due: monthAgo(6, 25), catId: 'c-debt' }
    ];
    // Bills already due earlier are marked paid.
    bills.forEach(function (b) {
      b.paid = C.billDates(b, C.addMonths(day, -7), day);
    });

    var expenses = [];
    var notes = {
      'c-groceries': ['Weekly shop', 'Market', 'Groceries top-up'],
      'c-dining': ['Pizza night', 'Lunch out', 'Takeaway'],
      'c-coffee': ['Latte', 'Coffee with Sam', 'Cold brew'],
      'c-transport': ['Gas', 'Bus pass top-up', 'Parking'],
      'c-shopping': ['New jeans', 'Home bits', 'Books'],
      'c-health': ['Pharmacy', 'Shampoo & soap'],
      'c-fun': ['Cinema', 'Game'],
      'c-gifts': ['Birthday gift']
    };
    var plan = [
      ['c-groceries', 0.30, 35, 95], ['c-coffee', 0.35, 4, 7], ['c-dining', 0.14, 14, 48],
      ['c-transport', 0.12, 20, 55], ['c-shopping', 0.06, 18, 70], ['c-health', 0.05, 8, 30],
      ['c-fun', 0.04, 9, 25], ['c-gifts', 0.015, 20, 45]
    ];
    for (var i = 185; i >= 0; i--) {
      var date = C.addDays(day, -i);
      if (i > 0 && r() < 0.16) continue; // no-spend days
      plan.forEach(function (p) {
        if (r() < p[1]) {
          var amount = Math.round((p[2] + r() * (p[3] - p[2])) * 100) / 100;
          var list = notes[p[0]];
          expenses.push({ id: C.id('e'), date: date, amount: amount, catId: p[0], note: list[Math.floor(r() * list.length)] });
        }
      });
    }

    var income = [
      { id: 'i-1', date: C.addDays(day, -20), amount: 180, note: 'Weekend side job' },
      { id: 'i-2', date: C.addDays(day, -48), amount: 120, note: 'Sold old phone' }
    ];

    var goals = [
      { id: 'g-safety', name: 'Safety net', icon: 'heart', color: 'mint', target: 2000, saved: 640, date: C.addMonths(day, 10) },
      { id: 'g-trip', name: 'Summer trip', icon: 'plane', color: 'sky', target: 1200, saved: 310, date: C.addMonths(day, 7) },
      { id: 'g-laptop', name: 'New laptop', icon: 'sparkle', color: 'lavender', target: 900, saved: 900, date: C.addMonths(day, 1) }
    ];

    var debts = [
      { id: 'd-a', name: 'Card A', balance: 1200, original: 1650, apr: 24.99, minPayment: 35 },
      { id: 'd-b', name: 'Card B', balance: 3400, original: 3900, apr: 27.99, minPayment: 85 },
      { id: 'd-car', name: 'Car loan', balance: 7800, original: 11000, apr: 6.9, minPayment: 240 },
      { id: 'd-student', name: 'Student loan', balance: 9500, original: 9500, apr: 5.5, minPayment: 110 }
    ];

    var thisMonth = C.monthKey(day), months = {};
    months[thisMonth] = {
      income: null,
      budgets: { 'c-gifts': 200, 'c-dining': 150 },
      note: 'Gift month: keep eating out small so the gifts fit.\nCall the phone company about a cheaper plan.'
    };

    var milestones = [
      { id: 'm-1', title: 'Build a $1,000 safety net', status: 'doing', date: C.addMonths(day, 3), note: '' },
      { id: 'm-2', title: 'Pay off Card A', status: 'doing', date: C.addMonths(day, 8), note: '' },
      { id: 'm-3', title: 'Cancel one unused subscription', status: 'done', date: C.addDays(day, -12), note: '' },
      { id: 'm-4', title: 'Start a 3-month spending streak', status: 'todo', date: C.addMonths(day, 2), note: '' }
    ];

    var dayNotes = [
      { id: 'n-1', date: C.addDays(day, 3), text: 'Ask about a pay rise' },
      { id: 'n-2', date: C.addDays(day, -6), text: 'Returned the jeans: refund in 5 days' }
    ];

    var debtLog = [];
    for (var k = 5; k >= 0; k--) {
      var ld = C.addDays(day, -30 * k - 4);
      if (ld.slice(0, 4) !== day.slice(0, 4)) continue;
      debtLog.push({ date: ld, debtId: 'd-a', name: 'Card A', amount: 150 });
    }

    return {
      settings: settings, months: months, milestones: milestones, dayNotes: dayNotes,
      categories: CATEGORIES.map(function (c) { return Object.assign({}, c); }),
      expenses: expenses, income: income, bills: bills, goals: goals,
      debts: debts, debtPlan: { method: 'snowball', extra: 150 }, debtLog: debtLog
    };
  }

  return { build: build, defaultCategories: defaultCategories };
});
