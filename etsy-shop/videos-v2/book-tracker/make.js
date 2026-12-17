// Book Tracker Spreadsheet (My Cozy Library): "in use" laptop video (15 s). node videos-v2/book-tracker/make.js [still]
// Pages: real renders of the workbook (book-tracker/mockup-shots), prepared by videos-v2/sheet.py into src/.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const { sheet, chrome, tabAt } = require('../sheet.js');
const SH = sheet(path.join(__dirname, 'src'), path.join(__dirname, '../../book-tracker/mockup-shots/shots.json'));
const TABS = ['Start Here', 'Dashboard', 'Library', 'Shelves', 'Gallery', 'Book Page', 'Series', 'TBR & Wishlist', 'Reading Habit', 'Challenge', 'Calendar', 'Year in Books', 'Setup'];
const ACT = { dash: 'Dashboard', lib: 'Library', shelves: 'Shelves', gallery: 'Gallery', challenge: 'Challenge', wrapped: 'Year in Books', night: 'Shelves' };
const pages = Object.fromEntries(Object.keys(ACT).map((k) => [k, SH.file(k)]));
const overlays = Object.fromEntries(Object.entries(ACT).map(([k, a]) => [k, chrome({ title: 'My Cozy Library 2027', tabs: TABS, active: a, accent: '#8E5BB5' })]));
const BACK = (t) => ({ t, cam: [1, 720, 450], d: .45 });
const go = (t, k, cap) => [BACK(t), { t: t + .1, cap }, { t: t + .4, tap: tabAt(TABS, ACT[k]) }, { t: t + .55, page: k, fade: .25 }];
const H = (k) => SH.meta[k].H - 900;
const cfg = {
  device: 'laptop', screen: { w: 1440, h: 900 }, devW: 1220, devY: 150, bez: 20, penRest: [1250, 780], cursor: 30, textFont: '700 22px Fraunces',
  theme: { wall: 'linear-gradient(180deg,#E8DDF3 0%,#D9C9EC 100%)', mat1: '#B59AD3', mat2: '#A68AC6', endBg: 'rgba(244,238,250,.86)', ink: '#2E2240' },
  pages, overlays, dur: 15,
  events: [
    { t: 0, page: 'dash', fade: .01 }, { t: .1, cap: 'your cozy book tracker' }, { t: .3, cam: [1.45, 560, 260], d: 1 },
    { t: 1.5, cam: [1, 720, 450], d: .5 }, SH.scroll(1.6, 'dash', Math.round(H('dash') * .55), 1.1),
    ...go(2.9, 'lib', 'covers fill in by themselves'), { t: 3.6, cam: [1.25, 560, 450], d: .6 }, SH.scroll(3.7, 'lib', H('lib'), 1.3),
    ...go(5.2, 'shelves', 'your books on real shelves'), { t: 5.9, cam: [1.2, 720, 450], d: .6 }, SH.scroll(6.2, 'shelves', Math.round(H('shelves') * .6), 1.4),
    ...go(7.8, 'gallery', 'a cover gallery'), SH.scroll(8.5, 'gallery', Math.round(H('gallery') * .45), 1),
    ...go(9.6, 'challenge', 'a 2027 reading challenge'), { t: 10.3, cam: [1.3, 560, 400], d: .6 }, SH.scroll(10.3, 'challenge', 542, .7),
    { t: 10.75, tap: [700, 600] }, { t: 10.85, d: .45, text: 'Peter Pan', at: [667, Math.round(1673 * SH.meta.challenge.s + 92 - 542 + 9)], size: 22 },
    ...go(11.2, 'wrapped', 'your year in books'), { t: 11.9, cam: [1.25, 720, 380], d: .5 },
    BACK(12.6), { t: 12.7, cap: 'light + dark theme' }, { t: 12.8, page: 'night', fade: .4 },
    { t: 13.8, cap: null },
    { t: 13.8, end: endCard({ small: 'Google Sheets + Excel · auto covers', title: 'Book Tracker Spreadsheet', sub: '13 tabs · shelves · challenge · 2 themes', ink: '#3A2452', accent: '#8E5BB5' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'book-tracker-in-use.mp4'), still ? { still: [1.2, 2.7, 4.6, 7.2, 9.2, 10.9, 11.3, 13.4, 14.7] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
