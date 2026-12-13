// Makes the Etsy listing photos from real screenshots of the app.
//   node delivery/make-photos.js           (all)
//   node delivery/make-photos.js 01 07     (only some)
// Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3). Every screen is the real app in
// screenshot mode (sample data); frames, callouts and decorations are drawn by brand.js.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';
import * as D from './desk.js';
const PH = K.PHONE_SHOT_H;

const { chromium } = createRequire(import.meta.url)('playwright');
const { C, W, H, phone, laptop, tablet, at, edge, callout, connect, arrow, hand, chip, heading, sticker, sparkle, coin, brand, page, BG, zoom, ringAround, icon } = K;
const OUT = fileURLToPath(new URL('../listing-photos/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, ...more });
const HOME_RECTS = { num: '.hero__num', sub: '.hero__sub', battery: '.battery', ring: '.hero__top .ring', bills: '.hero__foot .chip', gentle: '.hero + *', fab: '.fab' };


const TINT_LINE = { sage: C.sage, peach: C.peach, lav: C.lav, teal: C.teal, amber: C.amber };
/** Callout with a connector to a point on a device. side: which side of the card the line leaves from. */
function co(x, y, w, ic, title, text, tint, target, side = 'r') {
  return callout(x, y, w, ic, title, text, tint) + connect({ x: side === 'r' ? x + w : x, y: y + 48 }, target, TINT_LINE[tint], side === 'r' ? 0.12 : -0.12);
}
const stepNum = (n, x, y, color) => `<div class="abs" style="left:${x}px;top:${y}px;width:60px;height:60px;border-radius:50%;background:${color};color:#fff;display:grid;place-items:center;font:600 30px Fraunces;z-index:12;box-shadow:0 0 0 6px rgba(255,255,255,.9),0 14px 24px -10px rgba(20,28,24,.5)">${n}</div>`;

const PHOTOS = {
  // 01 — Cover
  async '01-cover'() {
    // A cozy desk scene drawn in code around real app screens: laptop, phone on a stand,
    // latte, plant, notebook and a sticky note. Big ADHD title for the thumbnail.
    const lap = await shot({ screen: 'home', theme: 'peach', mode: 'light', size: 'laptop', dsf: 2 });
    const ph = await P('goals', 'sage', 'light');
    const TOP = 770, LW = 730, LX = (W - LW) / 2, LY = 318;
    const L = laptop(lap, LX, LY, LW, { z: 4 });
    const A = phone(ph, 1150, 470, 222, { z: 6, floor: false });
    const terra = '#BF5F37', esp = '#2B221D';
    const band = ['No subscription', 'Works offline', 'Phone + laptop', 'No bank login'];
    return page(`${D.room(W, H, TOP)}
      <div class="abs" style="left:0;right:0;top:38px;text-align:center;z-index:8">
        <span style="display:inline-flex;align-items:center;gap:10px;padding:9px 20px 9px 15px;border-radius:999px;background:rgba(255,255,255,.75);border:1.5px solid rgba(43,34,29,.08);font-weight:800;font-size:16px;letter-spacing:.16em;text-transform:uppercase;color:${terra}"><i style="width:9px;height:9px;border-radius:50%;background:currentColor"></i>Budget app for phone + laptop</span>
        <h1 style="margin-top:18px;font-size:98px;line-height:1;color:${esp};letter-spacing:-.04em"><em style="font-style:italic;background:linear-gradient(100deg,#C4562E,#E08A5C);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.06em">ADHD</em> Budget Planner</h1>
        <div style="margin-top:16px;font-size:19px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#7A6658">Paycheck budget <span style="color:${terra}">·</span> Bills <span style="color:${terra}">·</span> Debt payoff <span style="color:${terra}">·</span> Savings</div>
      </div>
      ${D.plant(20, 352, 240, { z: 3 })}
      ${L.html}
      ${D.stand(1135, 925, 252, { z: 5 })}${A.html}
      ${D.mug(215, 780, 170, { z: 8 })}
      ${D.notebook(470, 862, 300, { z: 9, rot: -6 })}
      ${D.sticky(1262, 250, 168, ['to do:', '✓ pay rent', '✓ log coffee', '♡ $310 safe'], { z: 3, rot: 6, size: 27 })}
      ${hand(840, 870, 'one number,<br>zero guilt ♡', { size: 40, color: terra, rot: -5, w: 260, align: 'left', z: 10 })}
      ${sticker(1352, 26, 124, 'New', '2027', 'version', { bg: terra, rot: 10 })}
      <div class="abs" style="left:0;right:0;bottom:0;height:72px;background:${esp};display:flex;align-items:center;justify-content:center;gap:26px;z-index:20">
        ${band.map((t) => `<span style="font-size:20px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#F4ECE1">${t}</span>`).join(`<span style="color:#E08A5C;font-size:20px">✦</span>`)}
      </div>`);
  },

  // 02 — The one number, explained
  async '02-safe-to-spend'() {
    const ph = await P('home', 'sage', 'light', { rects: HOME_RECTS });
    const A = phone(ph, 545, 120, 410, { z: 5 });
    const num = edge(A, ph.rects.num, 'r', 2), ring = edge(A, ph.rects.ring, 'r', 2), sub = edge(A, ph.rects.sub, 'l', 2);
    const bat = edge(A, ph.rects.battery, 'l', 2), bills = edge(A, ph.rects.bills, 'l', 2);
    return page(`${BG.sage()}
      ${heading(60, 70, 440, { kick: 'Home', size: 64, title: 'One number you can <span class="hl">trust</span>.',
        lead: 'Paycheck minus bills due before payday, minus savings, minus what you’ve spent. Done for you.', leadSize: 22 })}
      ${A.html}
      ${callout(60, 560, 400, 'calendar', 'About $62 a day', 'Spread out until payday, so it lasts.', 'amber')}
      ${connect({ x: 460, y: 608 }, sub, C.amber, 0.12)}
      ${callout(60, 700, 400, 'battery', 'Money battery', 'How much of this paycheck is left.', 'teal')}
      ${connect({ x: 460, y: 748 }, bat, C.teal, -0.1)}
      ${callout(60, 840, 400, 'bill', 'Bills already counted', 'Unpaid bills are set aside first.', 'peach')}
      ${connect({ x: 460, y: 888 }, bills, C.peach, -0.15)}
      ${callout(1035, 170, 410, 'wallet', 'Safe to spend', 'Tap it to see every line of the maths.', 'sage')}
      ${connect({ x: 1035, y: 218 }, num, C.sage, 0.1)}
      ${callout(1035, 330, 410, 'clock', 'Days to payday', 'A ring that fills as payday gets close.', 'lav')}
      ${connect({ x: 1035, y: 378 }, ring, C.lav, -0.1)}
      <div class="abs card" style="left:1035px;top:560px;width:410px;padding:26px 28px;z-index:6">
        <div style="font-weight:800;font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:${C.sageInk}">How it’s worked out</div>
        ${[['Paycheck', '$2,140.00'], ['+ Carried over', '$42.00'], ['+ Side money', '$85.00'], ['− Bills before payday', '$1,523.48'], ['− To savings + debt', '$150.21'], ['− Spent so far', '$282.67']]
          .map(([a, b]) => `<div style="display:flex;justify-content:space-between;font-size:19px;font-weight:700;padding:7px 0;border-bottom:1.5px dashed ${C.line}"><span style="color:${C.muted}">${a}</span><span>${b}</span></div>`).join('')}
        <div style="display:flex;justify-content:space-between;font-size:24px;font-weight:800;padding-top:12px;color:${C.sageInk}"><span>Safe to spend</span><span>$310.64</span></div>
      </div>
      ${brand()}`);
  },
  // 03 — Quick log in 3 taps
  async '03-quick-log'() {
    const a = await P('home', 'peach', 'light', { rects: { fab: '.fab' } });
    const b = await P('home', 'peach', 'light', { step: 'ql' });
    const c = await P('home', 'peach', 'light', { step: 'qlsaved', rects: { num: '.hero__num' } });
    const xs = [120, 600, 1080], y = 300, w = 300;
    const A = phone(a, xs[0], y, w, { theme: 'peach' }), B = phone(b, xs[1], y, w, { theme: 'peach' }), Cc = phone(c, xs[2], y, w, { theme: 'peach' });
    const caps = ['Tap <b>Spent</b>', 'Type it. Pick a category.', 'Saved. Your number updates.'];
    return page(`${BG.peach()}
      ${heading(250, 52, 1000, { kick: 'Quick log', kickColor: '#8A3820', size: 72, align: 'center', title: 'Log a spend in <span class="hl" style="--hl:#FFD3BF">3 taps</span>.' })}
      ${A.html}${B.html}${Cc.html}
      ${ringAround(A, a.rects.fab, { color: C.peach, pad: 7, r: 40 })}
      ${ringAround(Cc, c.rects.num, { color: C.peach, pad: 8, r: 18 })}
      ${[A, B, Cc].map((D, i) => stepNum(i + 1, D.sx - 34, y - 26, C.peach)).join('')}
      ${caps.map((t, i) => `<div class="abs" style="left:${xs[i] - 40}px;top:${y + A.h + 22}px;width:${w + 80}px;text-align:center;font-size:23px;font-weight:700;z-index:6">${t}</div>`).join('')}
      ${arrow({ x: 450, y: 470 }, { x: 580, y: 520 }, C.peach, -0.3)}${arrow({ x: 930, y: 470 }, { x: 1060, y: 520 }, C.peach, -0.3)}
      ${hand(1110, 210, 'about 10 seconds', { size: 40, color: '#8A3820', rot: -5 })}
      ${hand(70, 230, 'with undo, always', { size: 36, color: '#8A3820', rot: -4 })}
      ${brand()}`);
  },

  // 04 — Everything inside
  async '04-whats-inside'() {
    const F = [['wallet', 'Safe to spend', 'Until payday, per day', 'sage'], ['plan', 'Paycheck plan', 'Bills matched to paychecks', 'peach'], ['calendar', 'Bill calendar', 'Due dates and paydays', 'lav'], ['repeat', 'Subscriptions', 'Keep or cancel, yearly cost', 'teal'],
      ['zap', 'Quick log', '3 taps, with undo', 'amber'], ['chart', 'Categories', 'Rollover and Cover it', 'sage'], ['leaf', 'Savings pots', 'Per paycheck, full-by date', 'teal'], ['card', 'Debt payoff', 'Snowball or avalanche', 'peach'],
      ['pause', 'Park it', 'A 48-hour impulse pause', 'lav'], ['eye', 'Insights', 'This paycheck vs last', 'amber'], ['bill', 'ADHD tax', 'Late fees, no shame', 'peach'], ['coin', 'Reward jar', 'Coins for small wins', 'amber'],
      ['clock', 'Money date', '10 calm minutes a week', 'sage'], ['csv', 'CSV import', 'From your bank file', 'teal'], ['bell', 'Bill reminders', 'Into your phone calendar', 'lav'], ['focus', 'Focus mode', 'Just the number, nothing else', 'sage']];
    const cw = 330, chh = 150, gx = 20, gy = 18, x0 = 70, y0 = 330;
    return page(`${BG.cream()}
      ${heading(70, 60, 900, { kick: 'What’s inside', size: 76, title: '16 tools. <span class="hl">One calm app.</span>' })}
      <p class="abs lead" style="left:900px;top:150px;width:520px;z-index:5">Everything a paper planner can’t do: it does the maths, remembers the dates and never judges.</p>
      ${F.map(([ic, t, s, tint], i) => { const [bg, ink] = K.TINTS[tint]; const x = x0 + (i % 4) * (cw + gx), y = y0 + Math.floor(i / 4) * (chh + gy);
        return `<div class="abs card" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;padding:22px 24px;z-index:4;display:flex;flex-direction:column;justify-content:space-between">
          <span style="width:52px;height:52px;border-radius:16px;background:${bg};display:grid;place-items:center">${icon(ic, 27, ink, 2.1)}</span>
          <span><b style="display:block;font-size:23px;font-weight:800">${t}</b><span style="font-size:17px;color:${C.muted};font-weight:600">${s}</span></span></div>`; }).join('')}
      ${brand()}`);
  },

  // 05 — Paycheck plan
  async '05-paycheck-plan'() {
    const s = await P('plan', 'peach', 'light', { rects: { alloc: '.paycheck .alloc', chips: '.paycheck .bill-chips', left: '.paycheck .left-big', head: '.paycheck__head', note: '.note' } });
    const A = phone(s, 555, 110, 400, { theme: 'peach' });
    return page(`${BG.peach()}
      ${heading(60, 70, 450, { kick: 'Paycheck plan', kickColor: '#8A3820', size: 56, title: 'Every bill knows <span class="hl" style="--hl:#FFD3BF">which paycheck</span> pays it.',
        lead: 'No more “wait, is rent this paycheck or next?”', leadSize: 23 })}
      ${A.html}
      ${co(60, 560, 420, 'plan', 'Bills come out first', 'Then savings and debt. What’s left is yours.', 'peach', edge(A, s.rects.alloc, 'l', 2), 'r')}
      ${co(60, 720, 420, 'tap', 'Tap a bill to move it', 'Paid one early? Move it to this paycheck.', 'lav', edge(A, s.rects.chips, 'l', 2), 'r')}
      ${co(1030, 230, 420, 'calendar', 'Paycheck by paycheck', 'Weekly, every 2 weeks, twice a month, monthly or irregular.', 'amber', edge(A, s.rects.head, 'r', 2), 'l')}
      ${co(1030, 560, 420, 'wallet', 'Left for spending', 'Known before the money even lands.', 'sage', edge(A, s.rects.left, 'r', 2), 'l')}
      ${chip(1060, 760, 'Bonus 3rd paychecks marked ✨', 'sparkle', 'amber')}
      ${brand()}`);
  },

  // 06 — Bill calendar
  async '06-bill-calendar'() {
    const s = await P('plan/bills', 'lavender', 'light', { rects: { cal: '.cal__grid', stats: '.stats', head: '.cal__head' } });
    const A = phone(s, 130, 130, 390, { theme: 'lavender' });
    const z = await P('plan/bills', 'lavender', 'light', { scroll: '.cal__head', rects: { cal: '.cal__grid', head: '.cal__head' } });
    const r = { x: z.rects.head.x, y: z.rects.head.y, w: z.rects.head.w, h: z.rects.cal.y + z.rects.cal.h - z.rects.head.y };
    return page(`${BG.lavender()}
      ${heading(640, 70, 800, { kick: 'Bills', kickColor: '#4A3794', size: 66, title: 'See every due date <span class="hl" style="--hl:#DCD2FB">and payday</span> at a glance.' })}
      ${A.html}
      ${zoom(z, { x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 }, 680, 330, 1.38, { rot: 1.5 })}
      ${connect(edge(A, s.rects.cal, 'r', 2), { x: 660, y: 560 }, C.lav, 0.1)}
      ${chip(660, 905, 'Tap ✓ when it’s paid', 'check', 'sage')}
      ${chip(960, 905, 'Variable bills, like power', 'zap', 'amber')}
      ${chip(660, 975, 'Reminders in your phone calendar', 'bell', 'lav')}
      ${hand(1210, 965, 'never miss one', { size: 38, color: '#4A3794', rot: -6 })}
      ${brand(56, 1050)}`);
  },

  // 07 — Debt payoff
  async '07-debt-payoff'() {
    const lap = await shot({ screen: 'goals/debt', theme: 'midnight', mode: 'dark', size: 'laptop', dsf: 2 });
    const s = await P('goals/debt', 'lavender', 'dark', { rects: { hero: '.debt-hero', seg: '.seg', range: '.range' } });
    const L = laptop(lap, 600, 300, 860);
    const A = phone(s, 470, 400, 300, { theme: 'lavender', mode: 'dark', z: 5 });
    return page(`${BG.night()}
      ${heading(60, 70, 540, { kick: 'Debt payoff', size: 62, title: 'Watch your <span style="color:${C.nightTeal}">debt‑free date</span> get closer.',
        lead: 'Snowball or avalanche. Slide in a little extra each paycheck and see the months fall away.', leadSize: 23 })}
      ${L.html}${A.html}
      <div class="abs" style="left:60px;top:560px;width:380px;z-index:6;display:flex;flex-direction:column;gap:16px">
        ${[['card', 'Debt-free date', 'Jan 2029, not 2031'], ['sparkle', 'Interest saved', '$1,238 vs minimum payments'], ['arrows', 'Snowball or avalanche', 'Quick wins or less interest'], ['chart', 'Chart that drops', 'Every payment, every month']]
          .map(([ic, t, d]) => `<div class="card" style="padding:16px 20px;display:grid;grid-template-columns:50px 1fr;gap:14px;align-items:center"><span style="width:50px;height:50px;border-radius:15px;background:#133338;display:grid;place-items:center">${icon(ic, 26, C.nightTeal, 2.1)}</span><span><b style="font-size:21px;display:block">${t}</b><span style="font-size:16px;color:#A9BACB;font-weight:600">${d}</span></span></div>`).join('')}
      </div>
      ${sparkle(1400, 230, 30, C.nightAmber)}${sparkle(560, 330, 20, C.nightTeal)}
      ${brand(56, 1050, { dark: true })}`, { dark: true });
  },

  // 08 — Savings pots
  async '08-savings-pots'() {
    const s = await P('goals', 'sage', 'light', { rects: { pot: '.pot' } });
    const pot = await P('goals', 'sage', 'light', { rects: { pot: '.pot' } });
    const A = phone(s, 160, 120, 400);
    const r = pot.rects.pot;
    return page(`${BG.sage()}
      ${heading(660, 70, 780, { kick: 'Savings pots', size: 70, title: 'Save for the fun stuff <span class="hl">without the math</span>.',
        lead: 'Pick a goal and a date. The app works out what to set aside each paycheck, and takes it out of your number for you.', leadSize: 23 })}
      ${A.html}
      ${zoom(pot, { x: r.x - 4, y: r.y - 4, w: r.w + 8, h: r.h + 8 }, 700, 470, 1.4, { rot: -2 })}
      ${connect(edge(A, r, 'r', 2), { x: 690, y: 600 }, C.sage, -0.1)}
      ${callout(1060, 470, 380, 'leaf', '$40 each paycheck', 'Or let it work out the amount from your date.', 'sage')}
      ${callout(1060, 610, 380, 'calendar', 'Full by May 2027', 'A real date, so it feels close.', 'amber')}
      ${callout(1060, 750, 380, 'sparkle', 'Full? Celebrate', 'Then use it, or start it again.', 'lav')}
      ${coin(1300, 930, 64, -10)}${coin(1365, 960, 52, 14)}${coin(1250, 975, 44, 4)}
      ${hand(700, 930, 'Calm fund, Holidays, Beach trip…', { size: 34, color: C.sageInk, rot: -3 })}
      ${brand()}`);
  },

  // 09 — Spending + categories
  async '09-spending'() {
    const a = await P('spend', 'lavender', 'light', { rects: { search: '.search', chips: '.tabs + *' } });
    const b = await P('spend/categories', 'lavender', 'light', { rects: { row: '.cat-row', cover: '[data-act="cat-cover"]' } });
    const A = phone(a, 470, 250, 330, { theme: 'lavender', z: 4, rot: -4 }), B = phone(b, 790, 280, 330, { theme: 'lavender', z: 5, rot: 4 });
    return page(`${BG.lavender()}
      ${heading(60, 60, 1300, { kick: 'Spending', kickColor: '#4A3794', size: 66, title: 'Know where it went. <span class="hl" style="--hl:#DCD2FB">No spreadsheet.</span>' })}
      ${A.html}${B.html}
      ${callout(60, 330, 370, 'search', 'Search everything', 'Notes, categories and amounts.', 'lav')}
      ${callout(60, 470, 370, 'arrows', 'Split a spend', 'One shop, two categories.', 'teal')}
      ${callout(60, 610, 370, 'csv', 'Import your bank CSV', 'It remembers your columns. Export too.', 'amber')}
      ${callout(1160, 330, 300, 'repeat', 'Rollover', 'Leftovers carry on.', 'sage', { size: 0.9 })}
      ${callout(1160, 465, 300, 'heart', 'Cover it', 'Over? Move money in one tap.', 'peach', { size: 0.9 })}
      ${callout(1160, 600, 300, 'chart', 'Per paycheck', 'Or per month.', 'lav', { size: 0.9 })}
      ${hand(70, 790, 'no judging, just numbers', { size: 40, color: '#4A3794', rot: -4 })}
      ${brand()}`);
  },

  // 10 — Park it
  async '10-park-it'() {
    const s = await P('spend/park', 'midnight', 'light', { rects: { saved: '.feature-card', ready: '.park--ready' } });
    const A = phone(s, 620, 110, 400, { theme: 'midnight' });
    return page(`${BG.teal()}
      ${heading(60, 80, 520, { kick: 'Park it', kickColor: '#0C5A52', size: 62, title: 'Pause the impulse buy. <span class="hl" style="--hl:#F9E3C4">48 hours.</span>',
        lead: 'Park it instead of buying it. Come back in two days and decide: buy it, or let it go.', leadSize: 24 })}
      ${A.html}
      ${co(1080, 240, 380, 'coin', 'Saved by waiting', 'Every “let it go” adds up.', 'amber', edge(A, s.rects.saved, 'r', 2), 'l')}
      ${co(1080, 420, 380, 'clock', 'Ready to decide', 'After 48 hours it comes back.', 'teal', edge(A, s.rects.ready, 'r', 2), 'l')}
      ${hand(70, 640, 'most of the time,<br>you won’t even want it', { size: 42, color: '#0C5A52', rot: -5, w: 480 })}
      ${arrow({ x: 470, y: 760 }, { x: 610, y: 700 }, '#0C5A52', -0.3)}
      ${chip(70, 860, 'Built for ADHD impulse spending', 'brain', 'teal')}
      ${brand()}`);
  },

  // 11 — Insights
  async '11-insights'() {
    const s = await P('more/insights', 'lavender', 'light', { rects: { compare: '.compare', donut: '.donut-wrap', review: '.review' } });
    const full = await P('more/insights', 'lavender', 'light', { scroll: '.review', rects: { review: '.review' } });
    const A = phone(s, 130, 130, 390, { theme: 'lavender' });
    const r = full.rects.review;
    return page(`${BG.lavender()}
      ${heading(640, 70, 800, { kick: 'Insights', kickColor: '#4A3794', size: 66, title: 'This paycheck vs last. <span class="hl" style="--hl:#DCD2FB">Gently.</span>',
        lead: 'See where it went, compare to the same days last paycheck, and save your month in review as an image.', leadSize: 23 })}
      ${A.html}
      ${zoom(full, { x: r.x - 4, y: r.y - 4, w: r.w + 8, h: Math.min(r.h + 8, 330) }, 660, 450, 1.45, { rot: 2 })}
      ${chip(670, 965, '“$118 less than last time. Quietly winning.”', 'heart', 'lav')}
      ${brand()}`);
  },

  // 12 — ADHD-friendly by design
  async '12-adhd-friendly'() {
    const s = await P('home', 'sage', 'light', { step: 'focus' });
    const A = phone(s, 565, 225, 370);
    const L = [['focus', 'Focus mode', 'Just the number. Hide the rest.', 'sage'], ['eye', 'Simple mode', 'Fewer cards while you start.', 'teal'], ['heart', 'Forgiving streaks', 'A missed day never breaks it.', 'peach'], ['undo', 'Undo everything', 'Mistakes are one tap away from gone.', 'lav']];
    const R = [['coin', 'Reward jar', 'Coins for check-ins and paid bills.', 'amber'], ['sparkle', 'Catch-up', 'Back after a week? One calm screen.', 'lav'], ['bell', 'Gentle reminders', 'Bills in your own calendar.', 'teal'], ['text', 'Easy-read font', 'Plus bigger text and low-stim.', 'sage']];
    return page(`${BG.cream()}
      ${heading(60, 50, 1380, { kick: 'ADHD-friendly by design', size: 62, align: 'center', title: 'Made for brains that <span class="hl">hate budgeting</span>.' })}
      ${A.html}
      ${L.map(([i, t, d, c], k) => callout(60, 300 + k * 160, 440, i, t, d, c)).join('')}
      ${R.map(([i, t, d, c], k) => callout(1000, 300 + k * 160, 440, i, t, d, c)).join('')}
      ${hand(1120, 950, 'no shame. no red alerts.', { size: 38, color: C.sageInk, rot: -4 })}
      ${brand()}`);
  },

  // 13 — Little wins
  async '13-little-wins'() {
    const a = await P('home', 'peach', 'light', { scroll: '.checkin' });
    const b = await P('more/jar', 'peach', 'light');
    const c = await P('more/date', 'peach', 'light');
    const xs = [110, 600, 1090], w = 300, y = 300;
    const D = [phone(a, xs[0], y, w, { theme: 'peach', rot: -3 }), phone(b, xs[1], y - 20, w, { theme: 'peach' }), phone(c, xs[2], y, w, { theme: 'peach', rot: 3 })];
    const caps = [['Daily check-in', '“Spent anything?” Nope counts too.'], ['Reward jar', 'Fill it, then treat yourself.'], ['Money date', '10 minutes, 4 small steps, a timer.']];
    return page(`${BG.peach()}
      ${heading(250, 50, 1000, { kick: 'Little wins', kickColor: '#8A3820', size: 66, align: 'center', title: 'Small habits that <span class="hl" style="--hl:#FFD3BF">actually stick</span>.' })}
      ${D.map((d) => d.html).join('')}
      ${caps.map(([t, d], i) => `<div class="abs" style="left:${xs[i] - 50}px;top:${y + D[0].h + 14}px;width:${w + 100}px;text-align:center;z-index:6"><b style="font-size:25px;font-weight:800">${t}</b><div style="font-size:18px;color:${C.muted};font-weight:600;margin-top:2px">${d}</div></div>`).join('')}
      ${coin(520, 240, 48, -12)}${coin(950, 210, 40, 10)}${sparkle(1040, 260, 28, C.amber)}
      ${brand(56, 1060)}`);
  },

  // 14 — ADHD tax
  async '14-adhd-tax'() {
    const s = await P('more/tax', 'midnight', 'light', { rects: { top: '.feature-card', tip: '.note' } });
    const A = phone(s, 160, 120, 400, { theme: 'midnight' });
    return page(`${BG.teal()}
      ${heading(660, 80, 780, { kick: 'ADHD tax tracker', kickColor: '#0C5A52', size: 70, title: 'Late fees and oops costs, <span class="hl" style="--hl:#F9E3C4">counted</span>.',
        lead: 'Forgotten subscriptions, late fees, rush shipping, impulse snacks. Seeing the total is the first step to shrinking it.', leadSize: 23 })}
      ${A.html}
      ${callout(680, 520, 380, 'bill', 'What it cost this month', 'By kind, with a calm bar chart.', 'amber')}
      ${callout(680, 660, 380, 'sparkle', 'One tip, not a lecture', 'Based on your biggest kind.', 'teal')}
      ${callout(680, 800, 380, 'heart', 'Zero shame', 'Everyone pays some. Now you see yours.', 'peach')}
      ${connect({ x: 680, y: 568 }, edge(A, s.rects.top, 'r', 2), C.amber, 0.1)}
      ${hand(1090, 560, 'the “oops”<br>column', { size: 44, color: '#0C5A52', rot: -6 })}
      ${brand()}`);
  },

  // 15 — Themes
  async '15-themes'() {
    const list = [['sage', 'light'], ['sage', 'dark'], ['peach', 'light'], ['peach', 'dark'], ['lavender', 'light'], ['lavender', 'dark'], ['midnight', 'light'], ['midnight', 'dark']];
    const shots = [];
    for (const [t, m] of list) shots.push(await P('home', t, m));
    const w = 250, step = 152, x0 = (W - (step * 7 + w)) / 2;
    const ph = shots.map((s, i) => { const k = i - 3.5; return phone(s, x0 + i * step, 330 + Math.abs(k) * Math.abs(k) * 9, w, { theme: list[i][0], mode: list[i][1], rot: k * 3.2, z: 10 - Math.round(Math.abs(k)) }); });
    const names = ['Sage', 'Peach', 'Lavender', 'Midnight'];
    const dots = [['#3F6E57', '#8FC2A3'], ['#B14F33', '#F2A88E'], ['#6650B5', '#B7A6F2'], ['#137A70', '#52C4B3']];
    return page(`${BG.cream()}
      ${heading(200, 46, 1100, { kick: 'Make it yours', size: 70, align: 'center', title: '4 colour themes. <span class="hl">Light and dark.</span>' })}
      ${ph.map((p) => p.html).join('')}
      <div class="abs" style="left:0;right:0;top:250px;display:flex;justify-content:center;gap:14px;z-index:12">
        ${names.map((n, i) => `<span class="chip" style="padding:9px 18px 9px 12px"><span style="display:flex"><i style="width:22px;height:22px;border-radius:50%;background:${dots[i][0]};display:block"></i><i style="width:22px;height:22px;border-radius:50%;background:${dots[i][1]};display:block;margin-left:-7px;box-shadow:0 0 0 2px #fff"></i></span>${n}</span>`).join('')}
      </div>
      ${brand(56, 1060)}`);
  },

  // 16 — Comfort: dark, low-stim, easy read
  async '16-comfort'() {
    const a = await P('home', 'midnight', 'dark');
    const b = await P('home', 'sage', 'dark', { settings: { lowStim: true, easyRead: true, size: 'l' } });
    const A = phone(a, 640, 170, 360, { theme: 'midnight', mode: 'dark', rot: -3 }), B = phone(b, 1030, 220, 360, { theme: 'sage', mode: 'dark', rot: 3 });
    const items = [['moon', 'Dark mode', 'Every theme, done properly.'], ['eye', 'Low-stim mode', 'No glow, no motion, no gradients.'], ['text', 'Easy-read font', 'Atkinson Hyperlegible, 3 text sizes.'], ['pause', 'Reduce motion', 'Calm, still screens.']];
    return page(`${BG.night()}
      ${heading(60, 70, 560, { kick: 'Comfort settings', size: 66, title: 'Easy on tired eyes <span style="color:${C.nightAmber}">and busy brains</span>.' })}
      ${A.html}${B.html}
      <div class="abs" style="left:60px;top:470px;width:520px;display:flex;flex-direction:column;gap:16px;z-index:6">
        ${items.map(([ic, t, d]) => `<div class="card" style="padding:16px 20px;display:grid;grid-template-columns:50px 1fr;gap:14px;align-items:center"><span style="width:50px;height:50px;border-radius:15px;background:#133338;display:grid;place-items:center">${icon(ic, 26, C.nightTeal, 2.1)}</span><span><b style="font-size:21px;display:block">${t}</b><span style="font-size:16px;color:#A9BACB;font-weight:600">${d}</span></span></div>`).join('')}
      </div>
      ${hand(1050, 1010, 'low-stim + easy-read + large text', { size: 32, color: C.nightAmber, rot: -3 })}
      ${brand(56, 1050, { dark: true })}`, { dark: true });
  },

  // 17 — Every device
  async '17-every-device'() {
    const lap = await shot({ screen: 'plan', theme: 'sage', mode: 'light', size: 'laptop', dsf: 2 });
    const tab = await shot({ screen: 'goals', theme: 'peach', mode: 'light', size: 'tablet', dsf: 2 });
    const ph = await P('home', 'lavender', 'light');
    const L = laptop(lap, 330, 300, 900, { z: 2 }), T = tablet(tab, 1060, 380, 330, { z: 4 }), A = phone(ph, 160, 480, 240, { theme: 'lavender', z: 5 });
    return page(`${BG.cream()}
      ${heading(60, 50, 1380, { kick: 'Every device', size: 62, align: 'center', title: 'Phone, tablet and laptop. <span class="hl">Same app.</span>',
        lead: 'Add it to your home screen like a real app. No app store, no download, no account.', leadSize: 23 })}
      ${L.html}${T.html}${A.html}
      ${chip(560, 960, 'iPhone + Android', 'phone', 'sage')}${chip(800, 960, 'Mac, Windows, Chromebook', 'laptop', 'lav')}${chip(1140, 960, 'iPad + tablets', 'devices', 'peach')}
      ${brand()}`);
  },

  // 18 — Private and offline
  async '18-private-offline'() {
    const s = await P('more/settings', 'sage', 'light', { scroll: '[data-act="backup"]', rects: { backup: '[data-act="backup"]' } });
    const A = phone(s, 960, 130, 390);
    const pts = [['lock', 'Stays on your device', 'Not on our servers. We can’t see it.'], ['bank', 'No bank login', 'You never connect your bank.'], ['user', 'No account', 'No email, no password to forget.'],
      ['offline', 'Works offline', 'On a plane, in a dead zone.'], ['download', 'Your own backup file', 'Move it to a new phone any time.'], ['shield', 'No ads, no tracking', 'Nothing leaves your device.']];
    return page(`${BG.sage()}
      ${heading(60, 70, 820, { kick: 'Private by design', size: 72, title: 'Your money stays <span class="hl">on your device</span>.' })}
      <div class="abs" style="left:60px;top:370px;width:840px;display:grid;grid-template-columns:1fr 1fr;gap:18px;z-index:5">
        ${pts.map(([ic, t, d], i) => { const [bg, ink] = K.TINTS[['sage', 'peach', 'lav', 'teal', 'amber', 'sage'][i]]; return `<div class="card" style="padding:20px 22px;display:grid;grid-template-columns:54px 1fr;gap:16px;align-items:center"><span style="width:54px;height:54px;border-radius:17px;background:${bg};display:grid;place-items:center">${icon(ic, 28, ink, 2.1)}</span><span><b style="font-size:22px;display:block;font-weight:800">${t}</b><span style="font-size:17px;color:${C.muted};font-weight:600">${d}</span></span></div>`; }).join('')}
      </div>
      ${A.html}
      ${ringAround(A, s.rects.backup, { color: C.sage, pad: 8, r: 26 })}
      ${hand(620, 820, 'one tap backup', { size: 42, color: C.sageInk, rot: -5 })}
      ${arrow({ x: 830, y: 850 }, { x: edge(A, s.rects.backup, 'l', 14).x, y: edge(A, s.rects.backup, 'l').y }, C.sageInk, 0.3)}
      ${brand()}`);
  },

  // 19 — Set up in 2 minutes
  async '19-setup'() {
    const steps = [[0, 'Welcome'], [3, 'Your payday'], [4, 'Your bills'], [5, 'Pick a look']];
    const shots = [];
    for (const [st] of steps) shots.push(await P('onboarding', 'sage', 'light', { step: st }));
    const res = await P('home', 'sage', 'light');
    const w = 250, xs = [70, 345, 620, 895], y = 360;
    const D = shots.map((s, i) => phone(s, xs[i], y, w));
    const R = phone(res, 1175, y - 40, 280, { z: 5 });
    return page(`${BG.cream()}
      ${heading(200, 46, 1100, { kick: 'Getting started', size: 70, align: 'center', title: 'Set up in about <span class="hl">2 minutes</span>.',
        lead: '5 quick questions. Your number is ready before your coffee is.', leadSize: 23 })}
      ${D.map((d) => d.html).join('')}${R.html}
      ${D.map((d, i) => stepNum(i + 1, d.sx - 30, y - 22, C.sage)).join('')}
      ${steps.map(([, t], i) => `<div class="abs" style="left:${xs[i]}px;top:${y + D[0].h + 16}px;width:${w}px;text-align:center;font-size:22px;font-weight:800;z-index:6">${t}</div>`).join('')}
      <div class="abs" style="left:1175px;top:${y - 40 + R.h + 16}px;width:280px;text-align:center;font-size:22px;font-weight:800;color:${C.sageInk};z-index:6">Your number ✨</div>
      ${brand(56, 1060)}`);
  },

  // 20 — What you get + free demo
  async '20-what-you-get'() {
    const lap = await shot({ screen: 'home', theme: 'peach', mode: 'light', size: 'laptop', dsf: 2 });
    const ph = await P('goals', 'lavender', 'light');
    const L = laptop(lap, 690, 330, 740, { z: 2 }), A = phone(ph, 1180, 520, 230, { theme: 'lavender', z: 4 });
    const items = [['phone', 'The app, ready to open', 'A link that works on phone, tablet and laptop'], ['file', 'Offline copy', 'One file for your computer, no internet needed'], ['book', 'Getting started guide', 'Short, with pictures'], ['repeat', 'Free updates', 'New features land in the same link'], ['upload', 'Coming from Money Planner?', 'Bring your data in with one tap']];
    return page(`${BG.cream()}
      ${heading(60, 60, 680, { kick: 'What you get', size: 70, title: 'Instant download. <span class="hl">Open it today.</span>' })}
      <div class="abs" style="left:60px;top:330px;width:580px;z-index:5">
        ${items.map(([ic, t, d], i) => `<div style="display:grid;grid-template-columns:56px 1fr;gap:16px;align-items:center;margin-bottom:22px"><span style="width:56px;height:56px;border-radius:50%;background:${C.sageSoft};display:grid;place-items:center">${icon(i === 2 ? 'file' : ic, 26, C.sageInk, 2.1)}</span><span><b style="font-size:24px;display:block;font-weight:800">${t}</b><span style="font-size:18px;color:${C.muted};font-weight:600">${d}</span></span></div>`).join('')}
      </div>
      ${L.html}${A.html}
      <div class="abs card" style="left:720px;top:110px;width:700px;padding:26px 30px;z-index:6;display:grid;grid-template-columns:64px 1fr;gap:20px;align-items:center;background:${C.sage};color:#fff;border-color:${C.sage}">
        <span style="width:64px;height:64px;border-radius:20px;background:rgba(255,255,255,.16);display:grid;place-items:center">${icon('tap', 34, '#fff', 2.1)}</span>
        <span><b style="font-size:28px;display:block;font-weight:800">Try the free demo first</b><span style="font-size:19px;font-weight:700;opacity:.9">quietwins-adhd-budget-demo.netlify.app</span></span></div>
      ${hand(740, 250, 'click around, nothing to sign up for', { size: 34, color: C.sageInk, rot: -2 })}
      ${brand()}`);
  },
};

// ---------- render ----------
const want = process.argv.slice(2);
const names = Object.keys(PHOTOS).filter((n) => !want.length || want.some((w) => n.startsWith(w)));
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const name of names) {
  const html = await PHOTOS[name]();
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 90 });
  console.log('photo', name);
}
await browser.close();
await stop();
