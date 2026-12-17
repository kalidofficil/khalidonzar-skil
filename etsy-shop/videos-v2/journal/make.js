// Digital Reading Journal: "in use" listing video (15 s). node videos-v2/journal/make.js [still]
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const S = (f) => path.join(__dirname, 'src', f);
const sh = (box, t, d) => ({ t, d, write: { src: 'shelfFilled', box } });
const rv = (box, t, d) => ({ t, d, write: { src: 'reviewFilled', box } });
const cfg = {
  screen: { w: 1366, h: 1024 }, devW: 1180, devY: 170, bez: 26, penRest: [1180, 880],
  pages: { cover: S('blush-1-001.jpg'), start: S('blush-2-002.jpg'), shelf: S('blush-4-004.jpg'), shelfFilled: S('blush-4-filled.jpg'), review: S('rose-6-006.jpg'), reviewFilled: S('rose-6-filled.jpg') },
  dur: 15,
  events: [
    { t: 0, page: 'cover', fade: .01 }, { t: .15, cap: 'your reading journal' },
    { t: 1.15, tap: [401, 780] }, { t: 1.4, page: 'start', fade: .3 },
    { t: 1.7, cap: '200 books, one tap each' }, { t: 2.45, tap: [342, 36] },
    { t: 2.7, page: 'shelf', fade: .3 }, { t: 2.8, cam: [1.5, 330, 380], d: .7 },
    { t: 3.0, cap: 'fill your shelf' },
    sh([64, 205, 548, 325], 3.35, 1.25), { t: 4.55, cam: [1.5, 290, 720], d: .6 }, sh([66, 585, 470, 330], 4.85, 1.05),
    { t: 6.0, cam: [1, 683, 512], d: .55 },
    { t: 6.2, cap: 'tap a spine' }, { t: 6.6, tap: [87, 380] },
    { t: 6.85, page: 'review', fade: .3 }, { t: 7.0, cam: [1.6, 300, 330], d: .6 },
    { t: 7.25, cap: 'review every book' },
    rv([64, 170, 196, 281], 7.55, .5), rv([326, 172, 175, 36], 8.1, .4), rv([345, 225, 115, 34], 8.55, .33),
    rv([80, 500, 185, 32], 8.95, .45), rv([138, 704, 76, 46], 9.45, .22), rv([484, 704, 98, 46], 9.75, .25),
    { t: 10.1, cam: [1.6, 930, 330], d: .55 },
    rv([716, 128, 436, 36], 10.7, .55), rv([716, 284, 430, 34], 11.35, .42), rv([716, 316, 430, 34], 11.82, .42), rv([716, 348, 430, 34], 12.29, .38),
    { t: 12.75, cam: [1, 683, 512], d: .5 },
    { t: 13.3, cap: null },
    { t: 13.3, end: endCard({ small: 'GoodNotes · Notability · iPad + Android', title: 'Digital Reading Journal', sub: '256 pages · 200 books · 5 colours', ink: '#45112E', accent: '#B03F78' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'journal-in-use.mp4'), still ? { still: [1.0, 2.2, 4.0, 5.6, 6.6, 8.4, 9.9, 12.4, 14.5] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
