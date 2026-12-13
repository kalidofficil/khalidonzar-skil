// Premium listing videos: warm paper + espresso + terracotta, real app screens that scroll and
// type like a screen recording, a camera push onto the number, a tools carousel and a dark end card.
//   node delivery/make-premium-videos.js                 (both)
//   node delivery/make-premium-videos.js etsy --stills 1,3.5,6
// Output: listing-videos/etsy-video-premium.mp4      (15 s, 1440 x 1080, 4:3, no sound)
//         listing-videos/social-vertical-premium.mp4 (22 s, 1080 x 1920, 9:16, no sound)
// Everything is drawn from real screenshots of the app (delivery/shots.js). No stock, no AI images.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';
import { layer, tap, renderVideo, renderStills } from './motion.js';

const { C, phone, laptop, at, icon, logoMark } = K;
const PH = K.PHONE_SHOT_H;
const OUT = fileURLToPath(new URL('../listing-videos/', import.meta.url));
mkdirSync(OUT, { recursive: true });

// Warm palette (paper, espresso, terracotta) that sits well next to the app's sage.
const W = { paper: '#F4ECE1', paper2: '#EDE2D3', espresso: '#2B221D', espresso2: '#3A2F28', terra: '#BF5F37', terraSoft: '#F5D9C6', sand: '#E6D6BF', cream: '#FBF6EE', muted: '#6E6157', sage: C.sage, sageInk: C.sageInk };
const HIDE = '.tabbar,.fab{visibility:hidden!important} body::after{display:none!important}';
const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, ...more });

// ---------- helpers ----------
const kf = (frames, html, style = '') => `<span class="kf" data-k='${JSON.stringify(frames)}' style="display:inline-block;will-change:transform,opacity;${style}">${html}</span>`;
/** Headline whose words rise into place one by one. Wrap accent words in *stars*. */
function words(text, t0, { size = 80, step = 0.09, color = W.espresso, accent = W.terra, align = 'left', lh = 1.02 } = {}) {
  let i = 0, on = false;
  const lines = text.split('\n').map((line) => line.split(' ').map((w) => {
    if (w.startsWith('*')) on = true;
    const acc = on;
    if (/\*[.,?!:]?$/.test(w)) on = false;
    const clean = w.replace(/\*/g, '');
    const t = t0 + step * i++;
    const inner = kf([{ t, o: 0, y: size * 0.9 }, { t: t + 0.55, o: 1, y: 0, e: 'out' }], clean, acc ? `color:${accent};font-style:italic` : '');
    return `<span style="display:inline-block;overflow:hidden;vertical-align:top;padding:0 .04em .12em;margin:0 -.04em -.12em">${inner}</span>`;
  }).join(' ')).join('<br>');
  return `<h1 style="font-family:Fraunces;font-weight:600;font-size:${size}px;line-height:${lh};letter-spacing:-.035em;color:${color};text-align:${align}">${lines}</h1>`;
}
const kicker = (text, color = W.terra, bg = 'rgba(255,255,255,.7)') => `<span style="display:inline-flex;align-items:center;gap:10px;padding:9px 18px 9px 14px;border-radius:999px;background:${bg};border:1.5px solid rgba(43,34,29,.08);font-weight:800;font-size:15px;letter-spacing:.16em;text-transform:uppercase;color:${color}"><i style="width:9px;height:9px;border-radius:50%;background:currentColor"></i>${text}</span>`;
const abs = (x, y, html, w = 'auto', extra = '') => `<div class="abs" style="left:${x}px;top:${y}px;width:${typeof w === 'number' ? w + 'px' : w};${extra}">${html}</div>`;
const fadeIO = (t0, t1, d = 0.35) => [{ t: t0, o: 0 }, { t: t0 + d, o: 1 }, { t: t1 - d, o: 1 }, { t: t1, o: 0 }];
const pill = (text, ic, { bg = '#fff', fg = W.espresso, icBg = W.terraSoft, icFg = W.terra, size = 20 } = {}) =>
  `<span style="display:inline-flex;align-items:center;gap:10px;padding:9px 18px 9px 9px;border-radius:999px;background:${bg};color:${fg};font-weight:800;font-size:${size}px;white-space:nowrap;box-shadow:0 14px 28px -16px rgba(43,34,29,.45);border:1.5px solid rgba(43,34,29,.06)"><span style="width:${size * 1.75}px;height:${size * 1.75}px;border-radius:50%;background:${icBg};display:grid;place-items:center">${icon(ic, size, icFg, 2.2)}</span>${text}</span>`;
const paperBG = (w, h) => K.aurora(W.paper, [[w * 0.12, h * 0.12, w * 0.4, W.sand, 0.85], [w * 0.9, h * 0.9, w * 0.42, W.terraSoft, 0.75], [w * 0.92, h * 0.08, w * 0.3, '#DCE7DA', 0.8], [w * 0.05, h * 0.95, w * 0.28, '#EADFF2', 0.5]]);
const nightBG = (w, h) => K.aurora(W.espresso, [[w * 0.15, h * 0.15, w * 0.45, 'rgba(191,95,55,.28)'], [w * 0.9, h * 0.85, w * 0.5, 'rgba(82,160,130,.22)'], [w * 0.85, h * 0.1, w * 0.3, 'rgba(230,214,191,.12)']], { grain: false });

/** Phone screen layers: a full-page shot that scrolls under the real tab bar and Spent button. */
function scroller(full, base, frames) {
  return ({ sbH, sw, sc }) => {
    const crop = (r, pad = 0) => `<div style="position:absolute;left:${(r.x - pad) * sc}px;top:${sbH + (r.y - pad) * sc}px;width:${(r.w + pad * 2) * sc}px;height:${(r.h + pad * 2) * sc}px;background:url(${base.src}) ${-(r.x - pad) * sc}px ${-(r.y - pad) * sc}px / ${sw}px ${base.h * sc}px no-repeat"></div>`;
    return `<div style="position:absolute;left:0;top:${sbH}px;width:${sw}px;height:${base.h * sc}px;overflow:hidden">
      ${layer(frames, `<img src="${full.src}" style="position:absolute;left:0;top:0;width:${sw}px;height:${full.h * sc}px">`)}
      <div style="position:absolute;left:0;right:0;bottom:0;height:${110 * sc}px;background:linear-gradient(to bottom,rgba(247,244,238,0),#F7F4EE 70%)"></div></div>
      ${crop(base.rects.tab, 2)}${crop(base.rects.fab, 2)}`;
  };
}
/** A full screen swapped in on top (quick-log states etc.). */
const screenAt = (s, frames) => ({ sbH, sw, sc }) => layer(frames, `<img src="${s.src}" style="position:absolute;left:0;top:${sbH}px;width:${sw}px;height:${s.h * sc}px">`);
const show = (t0, t1 = 99, d = 0.08) => (t1 >= 99 ? [{ t: t0 - d, o: 0 }, { t: t0, o: 1 }] : [{ t: t0 - d, o: 0 }, { t: t0, o: 1 }, { t: t1, o: 1 }, { t: t1 + d, o: 0 }]);

async function screens() {
  const base = await P('home', 'sage', 'light', { rects: { tab: '.tabbar', fab: '.fab', num: '.hero__num' } });
  const full = await P('home', 'sage', 'light', { full: true, css: HIDE });
  const keys = { k1: '.key[data-k="1"]', k2: '.key[data-k="2"]', kd: '.key[data-k="."]', k4: '.key[data-k="4"]', k0: '.key[data-k="0"]', cat: '.cat', save: '[data-act="ql-save"]' };
  const qe = await P('home', 'sage', 'light', { step: 'qlempty', rects: keys });
  const typed = [];
  const seq = ['1', '2', '.', '4', '0'];
  for (let i = 1; i <= seq.length; i++) typed.push(await P('home', 'sage', 'light', { step: ['qlempty', ...seq.slice(0, i).map((k) => `.key[data-k="${k}"]`)].join(',') }));
  const ql = await P('home', 'sage', 'light', { step: 'ql' });
  const qs = await P('home', 'sage', 'light', { step: 'qlsaved', rects: { num: '.hero__num' } });
  const lapPlan = await shot({ screen: 'plan', theme: 'sage', mode: 'light', size: 'laptop', dsf: 1.5 });
  const bills = await P('plan/bills', 'sage', 'light');
  const strip = [];
  for (const [s, t, m, label, ic] of [['plan/bills', 'peach', 'light', 'Bill calendar', 'calendar'], ['goals', 'lavender', 'light', 'Savings pots', 'coins'], ['goals/debt', 'midnight', 'dark', 'Debt-free date', 'target'], ['spend/park', 'sage', 'light', 'Park it: 48-hour pause', 'clock'], ['more/tax', 'peach', 'light', 'ADHD tax tracker', 'bill'], ['more/jar', 'sage', 'light', 'Reward jar', 'star']]) strip.push({ s: await P(s, t, m), t, m, label, ic });
  const fan = [];
  for (const [t, m] of [['sage', 'light'], ['peach', 'light'], ['lavender', 'light'], ['midnight', 'dark']]) fan.push([t, m, await P('home', t, m)]);
  return { base, full, qe, typed, ql, qs, lapPlan, bills, strip, fan, seq };
}

/** The main phone with the whole home → quick-log story inside it. */
function heroPhone(S, x, y, w, T) {
  const maxScroll = (S.full.h - S.base.h);
  const sc = (w - w * 0.064) / 390;
  const layers = (g) => [
    scroller(S.full, S.base, [{ t: T.scroll0, y: 0 }, { t: T.scroll1, y: -maxScroll * 0.62 * sc, e: 'io' }, { t: T.scroll2, y: -maxScroll * 0.62 * sc }, { t: T.scroll3, y: 0, e: 'io' }])(g),
    screenAt(S.qe, [{ t: T.ql0, o: 0, y: 90 * sc }, { t: T.ql0 + 0.32, o: 1, y: 0 }, { t: T.keys[0], o: 1 }, { t: T.keys[0] + 0.01, o: 0 }])(g),
    ...S.typed.map((s, i) => screenAt(s, i < S.typed.length - 1 ? [{ t: T.keys[i], o: 0 }, { t: T.keys[i] + 0.01, o: 1 }, { t: T.keys[i + 1], o: 1 }, { t: T.keys[i + 1] + 0.01, o: 0 }] : [{ t: T.keys[i], o: 0 }, { t: T.keys[i] + 0.01, o: 1 }, { t: T.cat + 0.06, o: 1 }, { t: T.cat + 0.07, o: 0 }])(g)),
    screenAt(S.ql, [{ t: T.cat + 0.06, o: 0 }, { t: T.cat + 0.07, o: 1 }, { t: T.save + 0.12, o: 1 }, { t: T.save + 0.3, o: 0 }])(g),
    screenAt(S.qs, [{ t: T.save + 0.12, o: 0 }, { t: T.save + 0.3, o: 1 }])(g)
  ].join('');
  const D = phone(S.base, x, y, w, { z: 1, layers });
  const pt = (r) => at(D, r, 'c');
  const taps = [tap(pt(S.base.rects.fab), T.ql0 - 0.12, '#fff'), ...S.seq.map((k, i) => tap(pt(S.qe.rects[['k1', 'k2', 'kd', 'k4', 'k0'][i]]), T.keys[i] - 0.05)), tap(pt(S.qe.rects.cat), T.cat - 0.02), tap(pt(S.qe.rects.save), T.save - 0.02)].join('');
  return { D, taps, num: pt(S.base.rects.num), numAfter: S.qs.rects.num };
}
const ring = (D, r, t0, t1, color = W.terra) => {
  const c = at(D, r, 'c');
  return layer([{ t: t0, o: 0, s: 0.8 }, { t: t0 + 0.4, o: 1, s: 1, e: 'back' }, { t: t1 - 0.25, o: 1 }, { t: t1, o: 0 }], K.ringAround(D, r, { color, pad: 10, r: 18 }), { z: 30, origin: `${c.x}px ${c.y}px` });
};
const stepRow = (n, text, t, x, y, size = 24) => layer([{ t, o: 0, x: -30 }, { t: t + 0.45, o: 1, x: 0 }], abs(x, y, `<div style="display:inline-flex;align-items:center;gap:14px;font-weight:800;font-size:${size}px;color:${W.espresso}"><span style="width:${size * 1.7}px;height:${size * 1.7}px;border-radius:50%;background:${W.espresso};color:${W.cream};display:grid;place-items:center;font:600 ${size * 0.95}px Fraunces">${n}</span>${text}</div>`), { z: 6 });

function strip(S, { x0, y, w, gap, t0, t1, dx, labelSize = 20 }) {
  const items = S.strip.map((it, i) => {
    const D = phone(it.s, x0 + i * (w + gap), y, w, { theme: it.t, mode: it.m, z: 1, floor: false });
    return `${D.html}${abs(x0 + i * (w + gap) - 30, y + D.h + 22, `<div style="text-align:center">${pill(it.label, it.ic, { size: labelSize })}</div>`, w + 60)}`;
  }).join('');
  return layer([{ t: t0, o: 0, x: 0 }, { t: t0 + 0.35, o: 1, x: dx * 0.12, e: 'lin' }, { t: t1 - 0.3, o: 1, x: dx * 0.9, e: 'lin' }, { t: t1, o: 0, x: dx, e: 'lin' }], items, { z: 8 });
}

function endCard(S, w, h, { top, fanY, fanW, fanGap, title = 64, sub = 26, cta = 24, ctaY }) {
  const n = S.fan.length, total = n * fanW + (n - 1) * fanGap, x0 = (w - total) / 2;
  const fan = S.fan.map(([t, m, s], i) => {
    const D = phone(s, x0 + i * (fanW + fanGap), fanY + [40, 0, 0, 40][i], fanW, { theme: t, mode: m, rot: [-6, -2, 2, 6][i], z: 1 });
    return { D, i };
  });
  return (t0) => `
    ${layer([{ t: t0, o: 0 }, { t: t0 + 0.35, o: 1 }], nightBG(w, h), { z: 70 })}
    ${layer([{ t: t0 + 0.15, o: 0, y: 24 }, { t: t0 + 0.7, o: 1, y: 0 }], `<div class="abs" style="left:0;right:0;top:${top}px;text-align:center">
      <div style="display:inline-flex;align-items:center;gap:16px">${logoMark(title * 1.05)}<span style="font:600 ${title}px Fraunces;letter-spacing:-.03em;color:${W.cream}">QuietWins Money</span></div>
      <div style="font-size:${sub}px;font-weight:700;color:#CDBFAE;margin-top:14px">The ADHD-friendly budget app · <span style="color:#F0B894;font-style:italic;font-family:Fraunces;font-weight:600">one calm number</span></div></div>`, { z: 71 })}
    ${fan.map(({ D, i }) => layer([{ t: t0 + 0.3 + i * 0.1, o: 0, y: 260 }, { t: t0 + 0.95 + i * 0.1, o: 1, y: 0, e: 'back' }], D.html, { z: 72 + (i === 1 || i === 2 ? 2 : 0) })).join('')}
    ${layer([{ t: t0 + 1.2, o: 0, s: 0.85 }, { t: t0 + 1.65, o: 1, s: 1, e: 'back' }], `<div class="abs" style="left:0;right:0;top:${ctaY}px;text-align:center">
      <span style="display:inline-flex;align-items:center;gap:14px;padding:14px 30px 14px 14px;border-radius:999px;background:${W.terra};color:#fff;font-weight:800;font-size:${cta}px;box-shadow:0 18px 36px -16px rgba(0,0,0,.6)"><span style="width:${cta * 1.9}px;height:${cta * 1.9}px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center">${icon('tap', cta, '#fff', 2.2)}</span>Try the free demo first</span>
      <div style="font-size:${cta * 0.82}px;font-weight:700;color:#CDBFAE;margin-top:16px">No subscription · Works offline · No bank login</div></div>`, { z: 80, origin: `${w / 2}px ${ctaY + 30}px` })}`;
}

// ---------- Etsy: 15 s, 4:3 ----------
async function etsy(S) {
  const w = K.W, h = K.H;
  const PX = 900, PY = 132, PWd = 410;
  const T = { scroll0: 1.0, scroll1: 2.0, scroll2: 2.25, scroll3: 2.95, ql0: 5.05, keys: [5.6, 5.78, 5.96, 6.14, 6.32], cat: 6.7, save: 7.2 };
  const { D, taps, num } = heroPhone(S, PX, PY, PWd, T);
  const E = endCard(S, w, h, { top: 86, fanY: 330, fanW: 250, fanGap: 40, title: 58, sub: 25, cta: 23, ctaY: 930 });

  const lap = laptop(S.lapPlan, 520, 300, 900, { z: 2 });
  const lphone = phone(S.bills, 400, 430, 235, { z: 4 });

  const body = `${paperBG(w, h)}
    <!-- S1 hook -->
    ${layer(fadeIO(0, 2.95, 0.25), abs(80, 118, kicker('ADHD-friendly budget app')), { z: 6 })}
    ${layer([{ t: 0, o: 1 }, { t: 2.7, o: 1 }, { t: 2.95, o: 0, y: -20 }], abs(80, 190, words('Budgeting\nwith ADHD?', 0.15, { size: 108 }), 760), { z: 6 })}
    ${layer([{ t: 0, o: 1 }, { t: 2.7, o: 1 }, { t: 2.95, o: 0, y: -20 }], abs(84, 450, words('Try *one calm number*', 1.0, { size: 54, step: 0.1 }), 760), { z: 6 })}
    ${layer([{ t: 1.6, o: 0, y: 20 }, { t: 2.0, o: 1, y: 0 }, { t: 2.7, o: 1 }, { t: 2.95, o: 0 }], abs(80, 560, `<div style="display:flex;gap:12px;flex-wrap:wrap;width:760px">${pill('No subscription', 'infinity')}${pill('Works offline', 'offline', { icBg: '#DCE7DA', icFg: W.sageInk })}${pill('No bank login', 'lock', { icBg: '#EADFF2', icFg: '#5A4796' })}</div>`), { z: 6 })}

    <!-- S2 the number -->
    ${layer(fadeIO(3.05, 4.95, 0.3), abs(80, 140, kicker('Home')), { z: 6 })}
    ${layer([{ t: 3.05, o: 1 }, { t: 4.7, o: 1 }, { t: 4.95, o: 0 }], abs(80, 210, words('What’s *safe to spend*\nuntil payday.', 3.1, { size: 74 }), 700), { z: 6 })}
    ${layer([{ t: 3.4, o: 0, y: 16 }, { t: 3.8, o: 1, y: 0 }, { t: 4.7, o: 1 }, { t: 4.95, o: 0 }], abs(84, 420, `<p style="font-size:24px;font-weight:700;color:${W.muted};line-height:1.45;width:560px">Bills, savings and debt are already taken out. What’s left is yours, per day too.</p>`), { z: 6 })}
    ${layer([{ t: 3.75, o: 0 }, { t: 4.1, o: 1 }, { t: 4.65, o: 1 }, { t: 4.85, o: 0 }], `<div class="abs hand" style="left:${num.x - 600}px;top:${num.y + 170}px;font-size:44px;color:${W.terra};transform:rotate(-4deg);z-index:31">yours to spend ♡</div>`, { z: 31 })}

    <!-- S3 quick log -->
    ${layer(fadeIO(4.95, 8.15, 0.3), abs(80, 140, kicker('Quick log')), { z: 6 })}
    ${layer([{ t: 4.95, o: 1 }, { t: 7.9, o: 1 }, { t: 8.15, o: 0 }], abs(80, 210, words('Log a spend\nin *3 taps*.', 5.0, { size: 92 }), 720), { z: 6 })}
    ${layer([{ t: 0, o: 1 }, { t: 7.9, o: 1 }, { t: 8.15, o: 0 }], stepRow(1, 'Tap Spent', 5.0, 84, 470) + stepRow(2, 'Type it, pick a category', 5.65, 84, 545) + stepRow(3, 'Saved. Your number updates.', 7.25, 84, 620), { z: 6 })}
    ${taps}
    ${ring(D, S.base.rects.num, 7.45, 8.1)}

    <!-- the phone: rises, scrolls, camera push onto the number, back, quick log -->
    ${layer([{ t: 0.05, o: 0, y: 160 }, { t: 0.85, o: 1, y: 0 }, { t: 7.95, o: 1 }, { t: 8.25, o: 0, y: 40 }],
      layer([{ t: 3.0, s: 1 }, { t: 3.7, s: 1.7, e: 'io' }, { t: 4.55, s: 1.7 }, { t: 5.0, s: 1, e: 'io' }], D.html, { origin: `${num.x}px ${num.y}px` }), { z: 10 })}

    <!-- S4 laptop + phone -->
    ${layer(fadeIO(8.15, 10.45, 0.3), abs(80, 90, kicker('Paycheck plan')), { z: 6 })}
    ${layer([{ t: 8.15, o: 1 }, { t: 10.2, o: 1 }, { t: 10.45, o: 0 }], abs(80, 150, words('Every bill matched\nto *a paycheck*.', 8.2, { size: 62 }), 700), { z: 6 })}
    ${layer([{ t: 8.2, o: 0, y: 80, s: 0.96 }, { t: 8.85, o: 1, y: 0, s: 1, e: 'out' }, { t: 10.2, o: 1, s: 1.04, e: 'lin' }, { t: 10.45, o: 0, s: 1.05 }], lap.html, { z: 3, origin: '970px 700px' })}
    ${layer([{ t: 8.45, o: 0, y: 120 }, { t: 9.1, o: 1, y: 0 }, { t: 10.2, o: 1, y: -14, e: 'lin' }, { t: 10.45, o: 0 }], lphone.html, { z: 4 })}
    ${layer([{ t: 9.2, o: 0, s: 0.8 }, { t: 9.6, o: 1, s: 1, e: 'back' }, { t: 10.2, o: 1 }, { t: 10.45, o: 0 }], abs(1060, 205, pill('Phone, tablet & laptop', 'devices', { icBg: '#DCE7DA', icFg: W.sageInk })), { z: 9, origin: '1200px 230px' })}

    <!-- S5 tools carousel -->
    ${layer([{ t: 10.45, o: 1 }, { t: 12.4, o: 1 }, { t: 12.6, o: 0 }], abs(0, 80, words('16 calm tools. *One app.*', 10.5, { size: 70, align: 'center' }), '100%'), { z: 6 })}
    ${strip(S, { x0: 160, y: 250, w: 270, gap: 70, t0: 10.45, t1: 12.6, dx: -620, labelSize: 18 })}

    <!-- S6 end card -->
    ${E(12.5)}`;
  return { html: K.page(body), w, h, dsf: 0.96, dur: 15 };
}

// ---------- Vertical: 22 s, 9:16 ----------
async function vertical(S) {
  const w = 1080, h = 1920;
  const PWd = 640, PX = (w - PWd) / 2, PY = 560;
  const T = { scroll0: 1.2, scroll1: 2.4, scroll2: 2.7, scroll3: 3.4, ql0: 5.7, keys: [6.25, 6.43, 6.61, 6.79, 6.97], cat: 7.35, save: 7.85 };
  const { D, taps, num } = heroPhone(S, PX, PY, PWd, T);
  const E = endCard(S, w, h, { top: 170, fanY: 560, fanW: 230, fanGap: 22, title: 70, sub: 30, cta: 32, ctaY: 1380 });
  const center = (y, html) => `<div class="abs" style="left:60px;right:60px;top:${y}px;text-align:center">${html}</div>`;
  const lap = laptop(S.lapPlan, 90, 760, 900, { z: 2 });
  const lphone = phone(S.bills, 640, 900, 330, { z: 4 });
  const row = (ok, text, t, y, dark) => layer([{ t, o: 0, x: -24 }, { t: t + 0.4, o: 1, x: 0 }], abs(120, y, `<div style="display:flex;align-items:center;gap:18px;font-size:34px;font-weight:800;color:${dark ? W.cream : W.espresso}"><span style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:${ok ? W.sage : 'rgba(255,255,255,.12)'}">${icon(ok ? 'check' : 'close', 28, ok ? '#fff' : '#F0B894', 3)}</span>${text}</div>`), { z: 9 });

  const body = `${paperBG(w, h)}
    ${layer(fadeIO(0, 3.5, 0.25), center(150, kicker('ADHD-friendly budget app')), { z: 6 })}
    ${layer([{ t: 0, o: 1 }, { t: 3.25, o: 1 }, { t: 3.5, o: 0 }], center(230, words('Budgeting with\n*ADHD* feels hard?', 0.15, { size: 100, align: 'center' })), { z: 6 })}

    ${layer(fadeIO(3.5, 5.6, 0.3), center(150, kicker('Home')), { z: 6 })}
    ${layer([{ t: 3.5, o: 1 }, { t: 5.35, o: 1 }, { t: 5.6, o: 0 }], center(230, words('Meet *one calm number*:\nsafe to spend until payday.', 3.55, { size: 70, align: 'center' })), { z: 6 })}
    ${layer([{ t: 4.3, o: 0 }, { t: 4.7, o: 1 }, { t: 5.3, o: 1 }, { t: 5.5, o: 0 }], `<div class="abs hand" style="left:${num.x + 230}px;top:${num.y + 318}px;font-size:52px;color:${W.terra};transform:rotate(-4deg)">yours to spend ♡</div>`, { z: 31 })}

    ${layer(fadeIO(5.6, 8.75, 0.3), center(150, kicker('Quick log')), { z: 6 })}
    ${layer([{ t: 5.6, o: 1 }, { t: 8.5, o: 1 }, { t: 8.75, o: 0 }], center(230, words('Log a spend in *3 taps*.', 5.65, { size: 92, align: 'center' })), { z: 6 })}
    ${taps}
    ${ring(D, S.base.rects.num, 8.05, 8.7)}

    ${layer([{ t: 0.05, o: 0, y: 220 }, { t: 0.9, o: 1, y: 0 }, { t: 8.55, o: 1 }, { t: 8.85, o: 0, y: 60 }],
      layer([{ t: 3.5, s: 1 }, { t: 4.2, s: 1.55, e: 'io' }, { t: 5.2, s: 1.55 }, { t: 5.65, s: 1, e: 'io' }], D.html, { origin: `${num.x}px ${num.y}px` }), { z: 10 })}

    <!-- compare -->
    ${layer(fadeIO(8.75, 11.85, 0.3), center(150, kicker('Not another spreadsheet')), { z: 6 })}
    ${layer([{ t: 8.75, o: 1 }, { t: 11.6, o: 1 }, { t: 11.85, o: 0 }], center(230, words('Less setup.\n*More calm.*', 8.8, { size: 104, align: 'center' })), { z: 6 })}
    ${layer([{ t: 9.2, o: 0, y: 60 }, { t: 9.65, o: 1, y: 0 }, { t: 11.6, o: 1 }, { t: 11.85, o: 0 }], abs(80, 560, `<div style="height:470px;border-radius:40px;background:${W.espresso};box-shadow:0 40px 70px -40px rgba(43,34,29,.7)"><div style="padding:44px 50px 0;font:600 44px Fraunces;color:#CDBFAE">Budget spreadsheets</div></div>`, 920), { z: 8 })}
    ${layer([{ t: 0, o: 1 }, { t: 11.6, o: 1 }, { t: 11.85, o: 0 }], row(false, 'Formulas you’re afraid to touch', 9.55, 680, true) + row(false, 'Tiny cells on a phone', 9.75, 770, true) + row(false, 'An evening of setup', 9.95, 860, true), { z: 9 })}
    ${layer([{ t: 10.15, o: 0, y: 60 }, { t: 10.6, o: 1, y: 0 }, { t: 11.6, o: 1 }, { t: 11.85, o: 0 }], abs(80, 1080, `<div style="height:470px;border-radius:40px;background:#fff;box-shadow:0 40px 70px -40px rgba(43,34,29,.5)"><div style="padding:44px 50px 0;display:flex;align-items:center;gap:16px">${logoMark(54)}<span style="font:600 44px Fraunces;color:${W.espresso}">QuietWins Money</span></div></div>`, 920), { z: 8 })}
    ${layer([{ t: 0, o: 1 }, { t: 11.6, o: 1 }, { t: 11.85, o: 0 }], row(true, 'One number, already worked out', 10.5, 1200) + row(true, 'Big, calm screens made for phones', 10.7, 1290) + row(true, 'Ready in about 2 minutes', 10.9, 1380), { z: 9 })}

    <!-- laptop + phone -->
    ${layer(fadeIO(11.85, 14.75, 0.3), center(150, kicker('Paycheck plan')), { z: 6 })}
    ${layer([{ t: 11.85, o: 1 }, { t: 14.5, o: 1 }, { t: 14.75, o: 0 }], center(230, words('Every bill matched\nto *a paycheck*.', 11.9, { size: 88, align: 'center' })), { z: 6 })}
    ${layer([{ t: 11.95, o: 0, y: 90, s: 0.96 }, { t: 12.6, o: 1, y: 0, s: 1 }, { t: 14.5, o: 1, s: 1.04, e: 'lin' }, { t: 14.75, o: 0 }], lap.html, { z: 3, origin: '540px 1100px' })}
    ${layer([{ t: 12.2, o: 0, y: 140 }, { t: 12.85, o: 1, y: 0 }, { t: 14.5, o: 1, y: -18, e: 'lin' }, { t: 14.75, o: 0 }], lphone.html, { z: 4 })}
    ${layer([{ t: 13.0, o: 0, s: 0.8 }, { t: 13.4, o: 1, s: 1, e: 'back' }, { t: 14.5, o: 1 }, { t: 14.75, o: 0 }], center(1620, pill('Phone, tablet & laptop', 'devices', { size: 30, icBg: '#DCE7DA', icFg: W.sageInk })), { z: 9, origin: '540px 1650px' })}

    <!-- carousel -->
    ${layer([{ t: 14.75, o: 1 }, { t: 17.6, o: 1 }, { t: 17.85, o: 0 }], center(200, words('16 calm tools.\n*One app.*', 14.8, { size: 100, align: 'center' })), { z: 6 })}
    ${strip(S, { x0: 120, y: 620, w: 400, gap: 80, t0: 14.75, t1: 17.85, dx: -1500, labelSize: 26 })}

    ${E(17.7)}`;
  return { html: K.page(body, { w, h }), w, h, dsf: 1, dur: 22 };
}

// ---------- run ----------
const args = process.argv.slice(2);
const si = args.indexOf('--stills');
const stills = si >= 0 ? args[si + 1].split(',').map(Number) : null;
const JOBS = { etsy: [etsy, 'etsy-video-premium.mp4'], vertical: [vertical, 'social-vertical-premium.mp4'] };
const S = await screens();
for (const name of Object.keys(JOBS)) {
  const picked = args.filter((a) => a in JOBS);
  if (picked.length && !picked.includes(name)) continue;
  const [fn, file] = JOBS[name];
  const v = await fn(S);
  if (stills) {
    mkdirSync(OUT + 'stills', { recursive: true });
    await renderStills(v.html, stills, `${OUT}stills/p-${name}`, { w: v.w, h: v.h, dsf: 0.5 });
    console.log('stills', name, stills.join(', '));
  } else {
    console.time(name);
    await renderVideo(v.html, OUT + file, { w: v.w, h: v.h, dsf: v.dsf, dur: v.dur });
    console.timeEnd(name);
  }
}
await stop();
