// ADHD Digital Planner 2027: "in use" listing video (15 s). node videos-v2/planner/make.js [still]
// Pages are the real Rose PDF pages (pdftoppm). The filled day page is the same page with our sample handwriting.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const S = (f) => path.join(__dirname, 'src', f);

const W = (box, t, d) => ({ t, d, write: { src: 'dayFilled', box } });
const cfg = {
  screen: { w: 1366, h: 1024 }, devW: 1180, devY: 170, bez: 26, penRest: [1180, 880],
  pages: {
    cover: S('rose-1-001.jpg'), day: S('rose-85-085.jpg'), dayFilled: S('rose-85-filled.jpg'), month: S('rose-73-073.jpg'), dopa: S('rose-307-307.jpg'),
    berry: S('Berry-85-085.jpg'), blush: S('Blush-85-085.jpg'), plum: S('Plum-85-085.jpg'), night: S('Plum-Night-85-085.jpg'),
  },
  dur: 15,
  events: [
    { t: 0, page: 'cover', fade: .01 }, { t: .15, cap: 'a calm 2027 planner' },
    { t: 1.25, tap: [404, 664] },
    { t: 1.55, page: 'day', fade: .35 }, { t: 1.6, cam: [1.75, 300, 330], d: .9 },
    { t: 2.25, cap: 'write by hand' },
    W([92, 205, 215, 38], 2.45, .7), W([362, 305, 165, 30], 3.3, .42), W([362, 334, 165, 30], 3.82, .42), W([362, 363, 165, 30], 4.34, .38),
    { t: 4.75, cam: [1.75, 290, 560], d: .7 }, { t: 4.85, cap: 'one page for today' },
    W([118, 337, 130, 30], 5.15, .38), W([118, 395, 170, 32], 5.62, .42), W([118, 486, 140, 30], 6.13, .38), W([378, 608, 200, 30], 6.6, .45),
    { t: 7.15, cam: [1, 683, 512], d: .7 },
    { t: 7.55, cap: 'tap any tab' }, { t: 7.9, tap: [1318, 322] },
    { t: 8.15, page: 'month', fade: .3 }, { t: 8.3, cam: [1.6, 860, 250], d: .6 },
    { t: 8.75, text: 'Pay off the card', at: [742, 163], size: 25 }, { t: 9.45, text: 'Book the dentist', at: [742, 197], size: 25, d: .55 },
    { t: 10.05, cam: [1, 683, 512], d: .55 },
    { t: 10.2, cap: '32 ADHD-friendly tools' }, { t: 10.45, tap: [570, 37] },
    { t: 10.7, page: 'dopa', fade: .3 }, { t: 10.8, cam: [1.6, 330, 330], d: .55 },
    { t: 11.25, text: 'tea + one song', at: [110, 302], size: 23, d: .55 }, { t: 11.9, check: [714, 246], size: 20 },
    { t: 12.3, cam: [1, 683, 512], d: .45 },
    { t: 12.4, cap: '5 colours, one is dark' },
    { t: 12.55, page: 'berry', fade: .18 }, { t: 12.85, page: 'blush', fade: .18 }, { t: 13.15, page: 'plum', fade: .18 }, { t: 13.45, page: 'night', fade: .18 },
    { t: 13.85, cap: null },
    { t: 13.85, end: endCard({ small: 'GoodNotes · Notability · Android', title: 'ADHD Digital Planner 2027', sub: '343 pages · 10,000+ links · undated version too', ink: '#26184F', accent: '#6E4CCF' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'planner-in-use.mp4'), still ? { still: [0.5, 1.3, 3.0, 4.6, 6.9, 8.0, 9.9, 11.6, 12.0, 13.3, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
