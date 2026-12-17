// Savings Challenge Bundle: "in use" video (15 s). node videos-v2/bundle/make.js [still]
// A printed Letter page on the desk, a marker colours the cells in. Blank pages (L-NN) and the same pages
// coloured (U-NN) come from savings-challenge-bundle/shots; cells-NN.json lists the cells that differ.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const SHOTS = path.join(__dirname, '../../savings-challenge-bundle/shots');
const L = (n) => path.join(SHOTS, `L-${n}.png`), U = (n) => path.join(SHOTS, `U-${n}.png`);
const C = (n) => require(`./cells-${n}.json`);
const colour = (t0, n, idx, step = .42, d = .3) => idx.map((i, j) => ({ t: t0 + j * step, d, write: { src: 'u' + n, box: C(n)[i] } }));
const cfg = {
  device: 'paper', screen: { w: 1275, h: 1650 }, devW: 640, devY: 200, bez: 0, penScale: 2, tilt: -1.2, penRest: [1180, 1500],
  theme: { wall: 'linear-gradient(180deg,#F4E6D6 0%,#EAD6C0 100%)', mat1: '#D9B99A', mat2: '#CDAA88', endBg: 'rgba(250,242,233,.86)' },
  penBody: 'linear-gradient(90deg,#4D86B8,#8FBCE3 40%,#6A9ECB 70%,#3C6E9C)', penTip: '#2D4F70',
  pages: { l05: L('05'), u05: U('05'), l12: L('12'), u12: U('12'), l44: L('44'), l52: L('52'), l59: L('59'), l45: L('45') },
  dur: 15,
  events: [
    { t: 0, page: 'l05', fade: .01 }, { t: .1, cap: 'print it, colour it in' }, { t: .3, cam: [1.55, 640, 760], d: .9 },
    ...colour(1.0, '05', [0, 1, 2, 3, 4, 5, 6, 7], .36, .26),
    { t: 4.0, cam: [1, 637, 825], d: .5 }, { t: 4.2, cap: 'every cell is money saved' }, { t: 4.4, page: 'l12', fade: .3 }, { t: 4.6, cam: [1.5, 640, 800], d: .7 },
    ...colour(5.2, '12', [0, 1, 2, 3, 4, 5, 6], .36, .26),
    { t: 7.9, cam: [1, 637, 825], d: .5 }, { t: 8.0, cap: '70 savings challenges' },
    { t: 8.3, page: 'l44', fade: .25 }, { t: 8.85, page: 'l45', fade: .25 }, { t: 9.4, page: 'l52', fade: .25 }, { t: 9.95, page: 'l59', fade: .25 },
    { t: 10.6, cap: 'watch your savings grow' }, { t: 10.7, page: 'u05', fade: .35 }, { t: 10.9, cam: [1.25, 640, 800], d: .8 },
    { t: 12.3, cam: [1, 637, 825], d: .5 }, { t: 12.4, cap: 'Letter, A4 + A6 sizes' },
    { t: 13.4, cap: null },
    { t: 13.4, end: endCard({ small: 'Printable PDF · instant download', title: 'Savings Challenge Bundle', sub: '70 challenges · Letter, A4 + A6', ink: '#3A2A1E', accent: '#B9774A' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'bundle-in-use.mp4'), still ? { still: [0.2, 2.5, 4.3, 6.4, 8.6, 9.6, 11.6, 12.8, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
