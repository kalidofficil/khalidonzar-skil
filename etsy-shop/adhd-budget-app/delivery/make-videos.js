// Listing videos from real app screenshots, animated with delivery/motion.js.
//   node delivery/make-videos.js            (both)
//   node delivery/make-videos.js etsy       (only the Etsy video)
//   node delivery/make-videos.js etsy --stills 1,4.2,8   (check frames, no video)
// Output: listing-videos/etsy-listing-video.mp4  (15 s, 1440 x 1080, 4:3, no sound)
//         listing-videos/social-vertical-video.mp4 (22 s, 1080 x 1920, 9:16, no sound)
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';
import { layer, span, pop, tap, renderVideo, renderStills } from './motion.js';

const { C, phone, at, heading, chip, hand, arrow, sparkle, coin, logoMark, BG, icon, zoom, ringAround } = K;
const PH = K.PHONE_SHOT_H;
const OUT = fileURLToPath(new URL('../listing-videos/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, ...more });

/** An image layer inside a phone screen. */
const screenLayer = (s, frames) => ({ sbH, sw, sc }) => layer(frames, `<img src="${s.src}" style="position:absolute;left:0;top:${sbH}px;width:${sw}px;height:${s.h * sc}px">`);
const chipRow = (items) => `<div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">${items}</div>`;
const pill = (t, ic, tint, o = {}) => chip(0, 0, t, ic, tint, { style: 'position:relative;left:auto;top:auto;' + (o.style || '') });
const stepPill = (n, t, color) => `<div class="chip" style="position:relative;font-size:22px;padding:10px 22px 10px 10px"><span class="ic" style="background:${color};color:#fff;font:600 20px Fraunces;width:38px;height:38px">${n}</span>${t}</div>`;
const at0 = (x, y, html, z = 5) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:${z}">${html}</div>`;

// ---------- Etsy listing video: 15 s, 4:3 ----------
async function etsy() {
  const home = await P('home', 'sage', 'light', { rects: { fab: '.fab', num: '.hero__num' } });
  const qa = await P('home', 'sage', 'light', { step: 'qlamount', rects: { cat: '.cat' } });
  const ql = await P('home', 'sage', 'light', { step: 'ql', rects: { save: '[data-act="ql-save"]' } });
  const qs = await P('home', 'sage', 'light', { step: 'qlsaved', rects: { num: '.hero__num' } });
  const plan = await P('plan', 'sage', 'light');
  const bills = await P('plan/bills', 'sage', 'light', { scroll: '.cal__head', rects: { cal: '.cal__grid', head: '.cal__head' } });
  const debt = await P('goals/debt', 'lavender', 'dark');
  const fan = [];
  for (const [t, m] of [['sage', 'light'], ['peach', 'light'], ['lavender', 'light'], ['midnight', 'dark']]) fan.push([t, m, await P('home', t, m)]);

  const PX = 880, PY = 150, PW = 400;
  const A = phone(home, PX, PY, PW, { z: 1, layers: (g) => [
    screenLayer(qa, [{ t: 3.85, o: 0, y: 50 }, { t: 4.15, o: 1, y: 0 }, { t: 4.8, o: 1 }, { t: 4.95, o: 0 }])(g),
    screenLayer(ql, [{ t: 4.75, o: 0 }, { t: 4.9, o: 1 }, { t: 5.55, o: 1 }, { t: 5.7, o: 0 }])(g),
    screenLayer(qs, [{ t: 5.5, o: 0 }, { t: 5.75, o: 1 }])(g),
    screenLayer(plan, [{ t: 6.75, o: 1, x: 420 }, { t: 7.2, o: 1, x: 0, e: 'io' }])(g)
  ].join('') });
  const B = phone(debt, PX, PY, PW, { z: 1, theme: 'lavender', mode: 'dark' });
  const num = at(A, home.rects.num, 'c'), fab = at(A, home.rects.fab, 'c'), cat = at(A, qa.rects.cat, 'c'), save = at(A, ql.rects.save, 'c');
  const r = { x: bills.rects.head.x - 8, y: bills.rects.head.y - 8, w: bills.rects.head.w + 16, h: bills.rects.cal.y + bills.rects.cal.h - bills.rects.head.y + 16 };

  const body = `${BG.cream()}
    ${layer([{ t: 9.6, o: 0 }, { t: 10.1, o: 1 }, { t: 12.3, o: 1 }, { t: 12.6, o: 0 }], BG.night(), { z: 1 })}

    ${layer(span(0.15, 3.3, { dy: 30 }), heading(80, 150, 720, { kick: 'ADHD-friendly budget app', size: 84, title: 'What’s <span class="hl">safe to spend</span> until payday?', lead: 'One calm number. Bills, savings and debt are sorted behind it.' }), { z: 5 })}
    ${layer(span(1.7, 3.3, { dy: 16 }), at0(80, 760, `<div style="display:flex;gap:12px">${pill('No subscription', 'infinity', 'peach')}${pill('Works offline', 'offline', 'lav')}${pill('No bank login', 'lock', 'teal')}</div>`), { z: 5 })}
    ${layer(pop(1.1, 3.2), ringAround(A, home.rects.num, { color: C.amber, pad: 10, r: 18 }), { z: 12, origin: `${num.x}px ${num.y}px` })}

    ${layer(span(3.35, 6.6, { dy: 30 }), heading(80, 150, 720, { kick: 'Quick log', size: 78, title: 'Log a spend in <span class="hl">3 taps</span>.', lead: 'Tap Spent. Type it. Pick a category. Done, with undo.' }), { z: 5 })}
    ${layer(span(3.6, 6.6, { dx: -30, dy: 0 }), at0(80, 600, stepPill(1, 'Tap <b>&nbsp;Spent</b>', C.sage)), { z: 5 })}
    ${layer(span(4.55, 6.6, { dx: -30, dy: 0 }), at0(80, 680, stepPill(2, 'Type it, pick a category', C.sage)), { z: 5 })}
    ${layer(span(5.35, 6.6, { dx: -30, dy: 0 }), at0(80, 760, stepPill(3, 'Saved. Your number updates.', C.sage)), { z: 5 })}
    ${tap(fab, 3.6)}${tap(cat, 4.55)}${tap(save, 5.3)}
    ${layer(pop(5.85, 6.6), ringAround(A, qs.rects.num, { color: C.amber, pad: 10, r: 18 }), { z: 12, origin: `${num.x}px ${num.y}px` })}

    ${layer(span(6.65, 9.6, { dy: 30 }), heading(80, 150, 720, { kick: 'Paycheck plan', size: 80, title: 'Every bill matched to <span class="hl">a paycheck</span>.' }), { z: 5 })}
    ${layer(pop(7.5, 9.6), zoom(bills, r, 90, 470, 1.15, { rot: -2 }), { z: 6, origin: '300px 700px' })}
    ${layer(pop(8.1, 9.6), at0(560, 820, pill('Left for spending: $593.31', 'wallet', 'sage')), { z: 7 })}

    ${layer(span(9.85, 12.45, { dy: 30 }), `<div class="dark">${heading(80, 150, 720, { kick: 'Debt payoff', size: 84, title: `See your <span style="color:${C.nightTeal}">debt‑free date</span>.`, lead: 'Snowball or avalanche. Add a little extra and watch it move.' })}</div>`, { z: 5 })}
    ${layer(span(10.5, 12.45, { dx: -30, dy: 0 }), at0(80, 620, `<div class="dark">${chipRow(`<div class="chip" style="background:#1F2B3A;color:#E9F0F6;border-color:#2A3849">${icon('calendar', 22, C.nightTeal, 2.2)} Debt-free: Jan 2029</div>
      <div class="chip" style="background:#1F2B3A;color:#E9F0F6;border-color:#2A3849">${icon('sparkle', 22, C.nightAmber, 2.2)} Saves $1,238 in interest</div>
      <div class="chip" style="background:#1F2B3A;color:#E9F0F6;border-color:#2A3849">${icon('arrows', 22, '#B7A6F2', 2.2)} 30 months sooner</div>`)}</div>`), { z: 5 })}

    ${layer([{ t: 0.05, o: 0, y: 140 }, { t: 0.75, o: 1, y: 0 }, { t: 9.7, o: 1 }, { t: 10.05, o: 0, s: 0.97 }], A.html, { z: 10, origin: `${PX + PW / 2}px ${PY + 400}px` })}
    ${layer([{ t: 9.7, o: 0, s: 1.04 }, { t: 10.1, o: 1, s: 1 }, { t: 12.3, o: 1 }, { t: 12.6, o: 0, y: 40 }], B.html, { z: 10, origin: `${PX + PW / 2}px ${PY + 400}px` })}

    ${layer([{ t: 12.25, o: 0 }, { t: 12.55, o: 1 }], BG.cream(), { z: 50 })}
    ${layer(span(12.45, 15, { dy: 24, keep: true }), `<div class="abs" style="left:0;right:0;top:95px;text-align:center;z-index:5">
      <div style="display:inline-flex;align-items:center;gap:16px">${logoMark(64)}<span style="font:600 56px Fraunces;letter-spacing:-.03em">QuietWins Money</span></div>
      <div style="font-size:27px;font-weight:700;color:${C.muted};margin-top:14px">ADHD-friendly budget app · 4 themes · phone, tablet and laptop</div></div>`, { z: 51 })}
    ${fan.map(([t, m, s], i) => { const c = 300 + i * 300, rot = [-7, -2.5, 2.5, 7][i]; const D = phone(s, c - 150, 395, 300, { theme: t, mode: m, rot, z: 1 });
      return layer([{ t: 12.45 + i * 0.12, o: 0, y: 260 }, { t: 13.05 + i * 0.12, o: 1, y: [24, 0, 0, 24][i], e: 'back' }], D.html, { z: 52 + (i === 1 || i === 2 ? 2 : 0) }); }).join('')}
    ${layer(pop(13.9, 15, { keep: true }), at0(560, 300, `<div class="chip" style="background:${C.sage};color:#fff;border-color:${C.sage};font-size:22px;padding:12px 24px 12px 12px"><span class="ic" style="background:rgba(255,255,255,.18)">${icon('tap', 22, '#fff', 2.2)}</span>Free demo in the description</div>`), { z: 60 })}
  `;
  return { html: K.page(body), w: K.W, h: K.H, dsf: 0.96, dur: 15 };
}

// ---------- Vertical social video: 22 s, 9:16 ----------
async function vertical() {
  const VW = 1080, VH = 1920;
  const home = await P('home', 'sage', 'light', { rects: { fab: '.fab', num: '.hero__num' } });
  const qa = await P('home', 'sage', 'light', { step: 'qlamount', rects: { cat: '.cat' } });
  const ql = await P('home', 'sage', 'light', { step: 'ql', rects: { save: '[data-act="ql-save"]' } });
  const qs = await P('home', 'sage', 'light', { step: 'qlsaved', rects: { num: '.hero__num' } });
  const plan = await P('plan', 'sage', 'light');
  const pots = await P('goals', 'sage', 'light');
  const park = await P('spend/park', 'sage', 'light');
  const debt = await P('goals/debt', 'midnight', 'dark');
  const fan = [];
  for (const [t, m] of [['sage', 'light'], ['peach', 'light'], ['lavender', 'dark'], ['midnight', 'dark']]) fan.push([t, m, await P('home', t, m)]);

  const PW = 620, PX = (VW - PW) / 2, PY = 520;
  const A = phone(home, PX, PY, PW, { z: 1, layers: (g) => [
    screenLayer(qa, [{ t: 4.0, o: 0, y: 60 }, { t: 4.3, o: 1, y: 0 }, { t: 4.95, o: 1 }, { t: 5.1, o: 0 }])(g),
    screenLayer(ql, [{ t: 4.9, o: 0 }, { t: 5.05, o: 1 }, { t: 5.7, o: 1 }, { t: 5.85, o: 0 }])(g),
    screenLayer(qs, [{ t: 5.65, o: 0 }, { t: 5.9, o: 1 }])(g),
    screenLayer(plan, [{ t: 6.9, o: 1, x: 640 }, { t: 7.35, o: 1, x: 0, e: 'io' }])(g),
    screenLayer(pots, [{ t: 9.9, o: 1, x: 640 }, { t: 10.35, o: 1, x: 0, e: 'io' }])(g),
    screenLayer(park, [{ t: 12.9, o: 1, x: 640 }, { t: 13.35, o: 1, x: 0, e: 'io' }])(g)
  ].join('') });
  const B = phone(debt, PX, PY, PW, { z: 1, theme: 'midnight', mode: 'dark' });
  const num = at(A, home.rects.num, 'c'), fab = at(A, home.rects.fab, 'c'), cat = at(A, qa.rects.cat, 'c'), save = at(A, ql.rects.save, 'c');
  const title = (t0, t1, kick, text, o = {}) => layer(span(t0, t1, { dy: 30 }), `<div class="${o.dark ? 'dark' : ''}">${heading(70, 150, VW - 140, { kick, size: o.size || 92, align: 'center', title: text, lead: o.lead, leadSize: 32 })}</div>`, { z: 5 });

  const body = `<style>.kicker{font-size:24px;padding:12px 24px 12px 18px}.kicker i{width:14px;height:14px}</style>${K.aurora(C.cream, [[150, 200, 600, '#DCEBDF'], [950, 300, 520, '#F3E6CB'], [900, 1750, 640, '#E6DFFB', 0.8], [120, 1650, 480, '#FFE1D3', 0.7]])}
    ${layer([{ t: 15.6, o: 0 }, { t: 16.0, o: 1 }, { t: 18.6, o: 1 }, { t: 18.9, o: 0 }], K.aurora(C.night, [[200, 300, 700, 'rgba(82,196,179,.22)'], [900, 1700, 700, 'rgba(240,181,106,.16)']], { grain: false }), { z: 1 })}

    ${title(0.15, 3.5, 'ADHD + money', 'Budgeting with ADHD <span class="hl">feels impossible</span>?', { lead: 'Try one number instead.' })}
    ${layer(pop(1.6, 3.5), ringAround(A, home.rects.num, { color: C.amber, pad: 12, r: 22 }), { z: 12, origin: `${num.x}px ${num.y}px` })}

    ${title(3.55, 6.8, 'Quick log', 'Log a spend in <span class="hl">3 taps</span>.')}
    ${tap(fab, 3.75)}${tap(cat, 4.7)}${tap(save, 5.45)}
    ${layer(pop(6.0, 6.8), ringAround(A, qs.rects.num, { color: C.amber, pad: 12, r: 22 }), { z: 12, origin: `${num.x}px ${num.y}px` })}

    ${title(6.85, 9.8, 'Paycheck plan', 'Every bill matched to <span class="hl">a paycheck</span>.')}
    ${title(9.85, 12.8, 'Savings pots', 'Saving <span class="hl">without the math</span>.')}
    ${layer(pop(10.6, 12.8), `${coin(120, 1560, 90, -10)}${coin(210, 1610, 70, 14)}${coin(880, 1500, 80, 8)}`, { z: 14, origin: '540px 1600px' })}
    ${title(12.85, 15.7, 'Park it', 'Pause impulse buys <span class="hl">for 48 hours</span>.')}
    ${title(15.75, 18.7, 'Debt payoff', `Watch your <span style="color:${C.nightTeal}">debt‑free date</span> get closer.`, { dark: true })}

    ${layer([{ t: 0.05, o: 0, y: 200 }, { t: 0.8, o: 1, y: 0 }, { t: 15.7, o: 1 }, { t: 16.05, o: 0, s: 0.97 }], A.html, { z: 10, origin: `540px ${PY + 640}px` })}
    ${layer([{ t: 15.7, o: 0, s: 1.04 }, { t: 16.1, o: 1, s: 1 }, { t: 18.6, o: 1 }, { t: 18.9, o: 0, y: 60 }], B.html, { z: 10, origin: `540px ${PY + 640}px` })}

    ${layer([{ t: 18.6, o: 0 }, { t: 19.0, o: 1 }], K.aurora(C.cream, [[150, 200, 600, '#DCEBDF'], [950, 300, 520, '#F3E6CB'], [900, 1750, 640, '#E6DFFB', 0.8]]), { z: 50 })}
    ${layer(span(18.95, 22, { dy: 24, keep: true }), `<div class="abs" style="left:0;right:0;top:150px;text-align:center;z-index:5">
      <div style="display:inline-flex;align-items:center;gap:18px">${logoMark(84)}<span style="font:600 72px Fraunces;letter-spacing:-.03em">QuietWins Money</span></div>
      <div style="font-size:34px;font-weight:700;color:${C.muted};margin-top:18px;line-height:1.35">ADHD-friendly budget app<br>4 themes · phone, tablet, laptop · no subscription</div></div>`, { z: 51 })}
    ${fan.map(([t, m, s], i) => { const x = [50, 285, 515, 750][i], rot = [-6, -2, 2, 6][i]; const D = phone(s, x, 620 + [70, 0, 0, 70][i], 280, { theme: t, mode: m, rot, z: 1 });
      return layer([{ t: 19.05 + i * 0.12, o: 0, y: 300 }, { t: 19.7 + i * 0.12, o: 1, y: 0, e: 'back' }], D.html, { z: 52 + (i === 1 || i === 2 ? 2 : 0) }); }).join('')}
    ${layer(pop(20.3, 22, { keep: true }), `<div class="abs" style="left:0;right:0;top:1440px;text-align:center"><div class="chip" style="background:${C.sage};color:#fff;border-color:${C.sage};font-size:34px;padding:18px 36px 18px 18px"><span class="ic" style="background:rgba(255,255,255,.18);width:52px;height:52px">${icon('tap', 30, '#fff', 2.2)}</span>Try the free demo</div>
      <div style="font-size:30px;font-weight:700;color:${C.muted};margin-top:24px">QuietWinsMoney on Etsy</div></div>`, { z: 60 })}
  `;
  return { html: K.page(body, { w: VW, h: VH }), w: VW, h: VH, dsf: 1, dur: 22 };
}

// ---------- run ----------
const args = process.argv.slice(2);
const stillsArg = args.indexOf('--stills');
const stills = stillsArg >= 0 ? args[stillsArg + 1].split(',').map(Number) : null;
const JOBS = { etsy: [etsy, 'etsy-listing-video.mp4'], vertical: [vertical, 'social-vertical-video.mp4'] };
for (const name of Object.keys(JOBS)) {
  const picked = args.filter((a) => a in JOBS);
  if (picked.length && !picked.includes(name)) continue;
  const [fn, file] = JOBS[name];
  const v = await fn();
  if (stills) {
    mkdirSync(OUT + 'stills', { recursive: true });
    await renderStills(v.html, stills, `${OUT}stills/${name}`, { w: v.w, h: v.h, dsf: 0.5 });
    console.log('stills', name, stills.join(', '));
  } else {
    console.time(name);
    await renderVideo(v.html, OUT + file, { w: v.w, h: v.h, dsf: v.dsf, dur: v.dur });
    console.timeEnd(name);
  }
}
await stop();
