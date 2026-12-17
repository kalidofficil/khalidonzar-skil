// Money Planner App: "in use" listing video (15 s). node videos-v2/money-app/make.js [still]
// Real app screenshots (laptop, 1440 wide). The demo banner is cropped off: the video shows the full app.
'use strict';
const path = require('path');
const { renderVideo, endCard } = require('../engine.js');
const S = (f) => path.join(__dirname, 'src', f + '.png');
const NAV = { home: [80, 135], spending: [92, 176], bills: [74, 217], paycheck: [109, 294], budget: [113, 335], calendar: [90, 376], savings: [107, 454], debt: [100, 495], reports: [86, 572] };
const BACK = (t) => ({ t, cam: [1, 720, 431], d: .45 });
const go = (t, id, cap, cam) => [BACK(t), { t: t + .15, cap }, { t: t + .4, tap: NAV[id] }, { t: t + .6, page: id, fade: .25 }, { t: t + .75, cam, d: .7 }];
const cfg = {
  device: 'laptop', screen: { w: 1440, h: 862 }, devW: 1240, devY: 150, bez: 20, penRest: [1250, 760], textFont: '600 22px Inter',
  theme: { wall: 'linear-gradient(180deg,#CFE6D8 0%,#B4D6C2 100%)', mat1: '#8CBFA2', mat2: '#7AAF92', endBg: 'rgba(227,240,232,.86)' },
  pages: Object.fromEntries(['home', 'bills', 'calendar', 'savings', 'debt', 'reports', 'budget', 'budget-dark'].map((k) => [k, S(k)])),
  dur: 15,
  events: [
    { t: 0, page: 'home', fade: .01 }, { t: .1, cap: 'know what is safe to spend' }, { t: .3, cam: [1.45, 470, 260], d: .9 },
    ...go(2.0, 'bills', 'every bill, on time', [1.3, 720, 250]),
    ...go(4.1, 'calendar', 'paydays + due dates', [1.3, 600, 330]),
    ...go(6.2, 'savings', 'savings goals', [1.35, 640, 260]),
    ...go(8.3, 'debt', 'your debt-free date', [1.4, 760, 230]),
    ...go(10.4, 'reports', 'see where it went', [1.35, 640, 520]),
    BACK(12.2), { t: 12.3, cap: '5 themes + dark mode' }, { t: 12.45, tap: NAV.budget }, { t: 12.6, page: 'budget', fade: .2 }, { t: 13.0, page: 'budget-dark', fade: .45 },
    { t: 13.75, cap: null },
    { t: 13.75, end: endCard({ small: 'Phone + laptop · works offline · pay once', title: 'Money Planner App', sub: 'Bills · calendar · savings · debt payoff', ink: '#173A2C', accent: '#2C8259' }) },
  ],
};
const still = process.argv[2] === 'still';
renderVideo(cfg, path.join(__dirname, 'money-app-in-use.mp4'), still ? { still: [1.3, 3.2, 5.3, 7.4, 9.5, 11.6, 13.4, 14.6] } : {})
  .then(() => console.log('done')).catch((e) => { console.error(e); process.exit(1); });
