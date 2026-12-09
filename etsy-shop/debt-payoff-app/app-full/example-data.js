/*
 * example-data.js — the "Load example data" debts.
 *
 * !!! PLACEHOLDER !!!
 * These debts are NOT from the spreadsheet yet. The spreadsheet zip
 * (Debt-Payoff-Planner.zip) has not been received. Replace the list below
 * with the debts from the spreadsheet's EXAMPLE copy, then set
 * source to 'spreadsheet'. The target test in tests/ only runs for real
 * once source === 'spreadsheet'.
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
    source: 'placeholder', // change to 'spreadsheet' when the real example debts are copied in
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
