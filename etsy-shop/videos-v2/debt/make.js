// Debt Payoff Spreadsheet: "in use" laptop video (15 s). node videos-v2/debt/make.js [still]
// Pages: real renders of the workbook (debt-payoff-spreadsheet/mockup-shots), prepared by videos-v2/sheet.py into src/.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const { sheet, chrome, tabAt } = require('../sheet.js');
const SH = sheet(path.join(__dirname, 'src'), path.join(__dirname, '../../debt-payoff-spreadsheet/mockup-shots/shots.json'));
const TABS = ['Start Here', 'My Debts', 'Dashboard', 'Compare', 'Payment Tracker', 'Snowball', 'Avalanche', 'Credit Score', 'Custom', 'Minimums Only'];
const ACT = { dash: 'Dashboard', aval: 'Dashboard', debts: 'My Debts', compare: 'Compare', tracker: 'Payment Tracker', night: 'Dashboard' };
const pages = Object.fromEntries(Object.keys(ACT).map((k) => [k, SH.file(k)]));
const overlays = Object.fromEntries(Object.entries(ACT).map(([k, a]) => [k, chrome({ title: 'Debt-Free Payoff Planner', tabs: TABS, active: a, accent: '#9C2F62' })]));
const BACK = (t) => ({ t, cam: [1, 720, 450], d: .45 });
const go = (t, k, cap) => [BACK(t), { t: t + .1, cap }, { t: t + .4, tap: tabAt(TABS, ACT[k]) }, { t: t + .55, page: k, fade: .25 }];
const S = .9, ROW = (550 + 14) * S + 92 + 7; // empty row 8 on My Debts
const type = (t, x, s, d = .4) => ({ t, d, text: s, at: [Math.round(x * S), ROW], size: 20 });
const ts = SH.meta.tracker.s, PAID = (r) => [Math.round(1690 * ts), Math.round((370 + 17 + (r - 1) * 51.5) * ts + 92)];
const cfg = {
  device: 'laptop', screen: { w: 1440, h: 900 }, devW: 1220, devY: 150, bez: 20, penRest: [1250, 780], textFont: '400 20px Inter', cursor: 30,
  theme: { wall: 'linear-gradient(180deg,#F5D9E4 0%,#EDC3D3 100%)', mat1: '#D891AE', mat2: '#CB7F9F', endBg: 'rgba(250,234,240,.86)', ink: '#2E1A24' },
  pages, overlays, dur: 15,
  events: [
    { t: 0, page: 'dash', fade: .01 }, { t: .1, cap: 'your debt-free date' }, { t: .3, cam: [1.6, 330, 230], d: 1 },
    { t: 1.6, cam: [1.15, 720, 450], d: .6 }, SH.scroll(1.8, 'dash', 700, 1.1),
    ...go(3.1, 'debts', 'type in your debts'), { t: 3.8, cam: [1.5, 560, ROW - 60], d: .6 },
    { t: 4.4, tap: [120, ROW - 8] }, type(4.55, 99, 'Dentist bill'), type(5.15, 405, 'Medical', .35), type(5.7, 726, '650.00', .3), type(6.15, 920, '650.00', .3), type(6.6, 1106, '0.00%', .3), type(7.05, 1294, '40.00', .3),
    ...go(7.6, 'compare', '4 ways to pay it off'), { t: 8.3, cam: [1.25, 720, 330], d: .6 },
    SH.scroll(9.5, 'dash', 0, .01), ...go(9.4, 'dash', 'switch method, see the new date'), { t: 10.1, cam: [1.6, 330, 230], d: .5 }, { t: 10.75, page: 'aval', fade: .35 },
    ...go(11.4, 'tracker', 'tick each month you pay'), { t: 12.05, cam: [1.4, 900, 260], d: .5 },
    { t: 12.3, check: PAID(1), size: 26, color: '#2F7D5B' }, { t: 12.6, check: PAID(2), size: 26, color: '#2F7D5B' }, { t: 12.9, check: PAID(3), size: 26, color: '#2F7D5B' },
    BACK(13.2), { t: 13.25, cap: 'light + dark theme' }, { t: 13.3, page: 'night', fade: .35 },
    { t: 14.0, cap: null },
    { t: 14.0, end: endCard({ small: 'Google Sheets + Excel · snowball or avalanche', title: 'Debt Payoff Spreadsheet', sub: 'Up to 15 debts · 4 methods · 2 themes', ink: '#4A1631', accent: '#B03F78' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'debt-in-use.mp4'), still ? { still: [1.4, 2.9, 4.3, 7.4, 8.9, 10.3, 11.2, 13.1, 13.8, 14.7] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
