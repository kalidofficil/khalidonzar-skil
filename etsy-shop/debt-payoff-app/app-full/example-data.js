/*
 * example-data.js — the "Load example data" debts.
 *
 * The SAME debts and extra as the example copy in the spreadsheet
 * (../debt-payoff-spreadsheet/Debt-Payoff-Planner.xlsx, "My Debts" tab).
 * Change both together, then run the cross-check (see that folder's README).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ExampleData = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    source: 'spreadsheet', // matches the spreadsheet's example copy
    extra: 150,
    method: 'snowball',
    debts: [
      { name: 'Card A', balance: 1200, apr: 24.99, minPayment: 35 },
      { name: 'Card B', balance: 3400, apr: 27.99, minPayment: 85 },
      { name: 'Car loan', balance: 7800, apr: 6.9, minPayment: 240 },
      { name: 'Student loan', balance: 9500, apr: 5.5, minPayment: 110 }
    ]
  };
});
