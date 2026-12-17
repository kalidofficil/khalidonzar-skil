// ADHD Budget App: "in use" listing video (15 s). node videos-v2/adhd-app/make.js [still]
// Real app screenshots, laptop 1440 x 900, shot with adhd-budget-app/scripts/shoot-app.js (sample data).
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const R = (f) => path.join(__dirname, 'raw', f + '.png');
const P = (k) => R(`${k}-peach-light-laptop`);
const NAV = { log: [115, 120], home: [90, 186], plan: [90, 237], spend: [90, 291], goals: [90, 342], more: [90, 393] };
const BACK = (t) => ({ t, cam: [1, 720, 450], d: .45 });
const pages = {
  home: P('home'), ql0: R('ql0'), ql1: R('ql1'), ql2: R('ql2'), plan: P('plan'), goals: P('goals'), debt: P('goals-debt'),
  insights: P('more-insights'), pd: R('home-peach-dark-laptop'), sl: R('home-sage-light-laptop'), ld: R('home-lavender-dark-laptop'), md: R('home-midnight-dark-laptop'),
};
const KEY = { 1: [570, 461], 2: [719, 461], '.': [570, 659], 4: [570, 527], 0: [719, 659] };
const cfg = {
  device: 'laptop', screen: { w: 1440, h: 900 }, devW: 1220, devY: 150, bez: 20, penRest: [1250, 780], textFont: '600 22px Inter',
  theme: { wall: 'linear-gradient(180deg,#F6D7C8 0%,#EFC3AE 100%)', mat1: '#E0A084', mat2: '#D38F72', endBg: 'rgba(252,236,228,.86)' },
  pages, dur: 15,
  events: [
    { t: 0, page: 'home', fade: .01 }, { t: .1, cap: 'know what is safe to spend' }, { t: .3, cam: [1.45, 470, 250], d: .9 },
    BACK(1.9), { t: 2.0, cap: 'log a spend in 3 taps' }, { t: 2.3, tap: NAV.log }, { t: 2.45, page: 'ql0', fade: .25 }, { t: 2.6, cam: [1.3, 720, 470], d: .6 },
    { t: 3.3, tap: KEY[1] }, { t: 3.55, tap: KEY[2] }, { t: 3.8, tap: KEY['.'] }, { t: 4.05, tap: KEY[4] }, { t: 4.3, tap: KEY[0] }, { t: 4.4, page: 'ql1', fade: .12 },
    { t: 4.8, tap: [552, 310] }, { t: 4.9, page: 'ql2', fade: .12 }, { t: 5.35, tap: [720, 784] }, { t: 5.5, page: 'home', fade: .25 },
    BACK(5.5), { t: 5.9, cap: 'every paycheck, planned' }, { t: 6.1, tap: NAV.plan }, { t: 6.25, page: 'plan', fade: .25 }, { t: 6.4, cam: [1.35, 760, 330], d: .7 },
    BACK(7.9), { t: 8.0, cap: 'savings pots' }, { t: 8.2, tap: NAV.goals }, { t: 8.35, page: 'goals', fade: .25 }, { t: 8.5, cam: [1.3, 760, 300], d: .6 },
    { t: 9.4, cap: 'your debt-free date' }, { t: 9.6, tap: [624, 123] }, { t: 9.75, page: 'debt', fade: .25 }, { t: 9.9, cam: [1.35, 700, 330], d: .6 },
    BACK(10.9), { t: 11.0, cap: 'gentle insights, no shame' }, { t: 11.2, tap: NAV.more }, { t: 11.35, page: 'insights', fade: .25 }, { t: 11.5, cam: [1.3, 760, 400], d: .6 },
    BACK(12.3), { t: 12.4, cap: '4 themes, light + dark' }, { t: 12.5, page: 'pd', fade: .25 }, { t: 12.85, page: 'sl', fade: .25 }, { t: 13.2, page: 'ld', fade: .25 }, { t: 13.55, page: 'md', fade: .25 },
    { t: 13.9, cap: null },
    { t: 13.9, end: endCard({ small: 'Phone + laptop · works offline · no bank login', title: 'ADHD Budget App', sub: 'Safe-to-spend · quick log · goals · debt', ink: '#4A2418', accent: '#C0583A' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'adhd-app-in-use.mp4'), still ? { still: [1.4, 3.0, 4.6, 5.2, 7.2, 9.0, 10.6, 12.0, 13.0, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
