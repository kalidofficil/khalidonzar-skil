// 12-month savings cards (Bloom, Kawaii Critters): "in use" video (15 s). node videos-v2/cards/make.js <bloom|critters> [still]
// A printed A6 card on the desk, a marker colours one cell per saving. Cards are the real card HTML
// (render.js); cells-<set>-<i>.json comes from cells.py (blank vs coloured copy).
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const set = process.argv[2] || 'bloom';
const S = (i, c) => path.join(__dirname, 'src', `${set}-${i}${c ? '-c' : ''}.png`);
const SET = {
  bloom: { name: 'Bloom Savings Challenge', flip: '12 birth flowers, one a month', ink: '#4A2050', accent: '#B0508A',
    wall: 'linear-gradient(180deg,#F6E1EA 0%,#EDCFDC 100%)', mat1: '#DDA5BE', mat2: '#D195B0', end: 'rgba(251,238,244,.86)',
    pen: 'linear-gradient(90deg,#D9578A,#F49BBE 40%,#E5739E 70%,#B8436F)', sub: '12 birth flowers · 4 levels · 51 cards' },
  critters: { name: 'Kawaii Critters Challenge', flip: '12 kawaii critters, one a month', ink: '#3E2A14', accent: '#C27A1E',
    wall: 'linear-gradient(180deg,#FBEBCB 0%,#F3DDB0 100%)', mat1: '#E2BE7E', mat2: '#D6AF6C', end: 'rgba(253,245,228,.86)',
    pen: 'linear-gradient(90deg,#E59A2F,#F8C46E 40%,#EEAD4C 70%,#C47E1D)', sub: '12 cute critters · 4 levels · 51 cards' },
}[set];
const C = (i) => require(`./cells-${set}-${i}.json`);
const colour = (t0, i, idx, step = .36, d = .26) => idx.map((k, j) => ({ t: t0 + j * step, d, write: { src: `c${i}`, box: C(i)[k] } }));
const FLIP = [5, 6, 7, 8, 9, 10];
const pages = { cover: S(0), year: S(2), p3: S(3), c3: S(3, 1), p28: S(28), c28: S(28, 1), ...Object.fromEntries(FLIP.map((i) => [`f${i}`, S(i)])) };
const cfg = {
  device: 'paper', screen: { w: 1191, h: 1677 }, devW: 600, devY: 195, bez: 0, penScale: 2.1, tilt: -1.5, penRest: [1120, 1560], textFont: '600 40px Hand',
  theme: { wall: SET.wall, mat1: SET.mat1, mat2: SET.mat2, endBg: SET.end, ink: SET.ink },
  penBody: SET.pen, pages, dur: 15,
  events: [
    { t: 0, page: 'cover', fade: .01 }, { t: .1, cap: '12 month savings challenge' }, { t: .3, cam: [1.12, 596, 838], d: 1 },
    { t: 1.5, cam: [1, 596, 838], d: .4 }, { t: 1.6, cap: 'colour one each time you save' }, { t: 1.7, page: 'p3', fade: .3 }, { t: 1.9, cam: [1.45, 596, 620], d: .7 },
    ...colour(2.6, 3, [0, 1, 2, 3, 6, 7, 8, 12]),
    { t: 5.5, cam: [1, 596, 838], d: .45 }, { t: 5.6, cap: 'pick your level: $100 to $500' }, { t: 5.75, page: 'p28', fade: .3 }, { t: 6.0, cam: [1.45, 596, 640], d: .6 },
    ...colour(6.6, 28, [0, 1, 2, 5, 6]),
    { t: 8.6, cam: [1, 596, 838], d: .45 }, { t: 8.7, cap: SET.flip },
    ...FLIP.map((i, j) => ({ t: 8.85 + j * .33, page: `f${i}`, fade: .18 })),
    { t: 10.9, cap: 'track your whole year' }, { t: 11.0, page: 'year', fade: .3 }, { t: 11.2, cam: [1.4, 700, 420], d: .6 },
    { t: 11.9, d: .45, text: '500', at: [850, 300], size: 46 }, { t: 12.5, d: .45, text: '100', at: [850, 395], size: 46 },
    { t: 13.3, cap: null },
    { t: 13.3, end: endCard({ small: 'Printable · A6 binder · A4 · Letter', title: SET.name, sub: SET.sub, ink: SET.ink, accent: SET.accent }) },
  ],
};
const still = process.argv[3] === 'still';
renderVideo(cfg, path.join(__dirname, `${set}-in-use.mp4`), still ? { still: [0.9, 3.9, 5.4, 7.9, 9.5, 12.0, 13.1, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
