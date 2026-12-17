// Budget Spreadsheet 2027 (Set-It-Once Budget): "in use" laptop video (15 s). node videos-v2/budget-2027/make.js [still]
// Pages: real renders of the workbook (product-3/mockup-shots), prepared by videos-v2/sheet.py into src/.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const { sheet, chrome, tabAt } = require('../sheet.js');
const SH = sheet(path.join(__dirname, 'src'), path.join(__dirname, '../../product-3/mockup-shots/shots.json'));
const TABS = ['Start Here', 'Dashboard', 'Setup', 'Recurring', 'Money Log', 'Calendar', 'Jan', 'Feb', 'Mar', 'Year', 'Savings Goals', 'Debt Payoff', 'Net Worth'];
const ACT = { dash: 'Dashboard', log: 'Money Log', jan: 'Jan', debt: 'Debt Payoff', goals: 'Savings Goals', year: 'Year', night: 'Dashboard' };
const T = 'Set-It-Once Budget 2027';
const pages = Object.fromEntries(Object.keys(ACT).map((k) => [k, SH.file(k)]));
const overlays = Object.fromEntries(Object.entries(ACT).map(([k, a]) => [k, chrome({ title: T, tabs: TABS, active: a })]));
const BACK = (t) => ({ t, cam: [1, 720, 450], d: .45 });
const go = (t, k, cap) => [BACK(t), { t: t + .1, cap }, { t: t + .4, tap: tabAt(TABS, ACT[k]) }, { t: t + .55, page: k, fade: .25 }];
const ROW = 1596 * .64 + 92 - 461 + 10; // first empty Money Log row, after scrolling to the end
const type = (t, x, s, d = .45) => ({ t, d, text: s, at: [x, ROW + 4], size: 24 });
const cfg = {
  device: 'laptop', screen: { w: 1440, h: 900 }, devW: 1220, devY: 150, bez: 20, penRest: [1250, 780], textFont: '400 24px Inter', cursor: 30,
  theme: { wall: 'linear-gradient(180deg,#DCEBDF 0%,#C5DDCB 100%)', mat1: '#94BFA0', mat2: '#82B090', endBg: 'rgba(232,242,234,.86)', ink: '#2B2F2C' },
  pages, overlays, dur: 15,
  events: [
    { t: 0, page: 'dash', fade: .01 }, { t: .1, cap: 'your whole 2027 budget' }, { t: .3, cam: [1.5, 330, 260], d: 1 },
    { t: 1.7, cam: [1.2, 720, 450], d: .6 }, SH.scroll(1.9, 'dash', 536, 1.1),
    ...go(3.2, 'log', 'log a spend in 10 seconds'), SH.scroll(3.9, 'log', 461, .7), { t: 4.5, cam: [1.45, 560, ROW - 40], d: .6 },
    { t: 5.1, tap: [140, ROW - 12] }, type(5.25, 45, 'Jan 16, 2027'), type(5.95, 211, 'Lunch out', .4), type(6.5, 612, 'Expense', .35), type(7.0, 757, '🍔 Eating out', .45), type(7.55, 1110, '12.40', .3),
    ...go(8.1, 'jan', 'planned vs actual, every month'), { t: 8.8, cam: [1.25, 720, 330], d: .6 }, SH.scroll(9.0, 'jan', 400, .9),
    ...go(9.9, 'debt', 'your debt-free date'), { t: 10.6, cam: [1.35, 600, 300], d: .6 },
    ...go(11.3, 'goals', 'savings goals that fill up'), { t: 12.0, cam: [1.3, 600, 320], d: .5 },
    BACK(12.7), { t: 12.8, cap: 'light + dark theme' }, { t: 12.9, page: 'night', fade: .45 },
    { t: 13.8, cap: null },
    { t: 13.8, end: endCard({ small: 'Google Sheets + Excel · set it once', title: 'Budget Spreadsheet 2027', sub: '29 tabs · 12 currencies · 2 themes', ink: '#173A2C', accent: '#2C8259' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'budget-2027-in-use.mp4'), still ? { still: [1.4, 2.8, 3.7, 5.0, 7.9, 9.6, 10.9, 12.3, 13.4, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
