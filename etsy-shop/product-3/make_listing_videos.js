/*
 * make_listing_videos.js: the listing videos for Set-It-Once Budget 2027 (no sound, H.264 MP4).
 *
 *   node make_listing_videos.js                       (both)
 *   node make_listing_videos.js etsy                  (only one: etsy | social)
 *   node make_listing_videos.js etsy --stills 1,5,8   (still frames for checking)
 *
 * Output:
 *   listing-videos/etsy-listing-video.mp4     15 s, 1440 x 1080 (4:3)  -> the Etsy listing video
 *   listing-videos/social-vertical-video.mp4  20 s, 1080 x 1920 (9:16) -> Pinterest, Reels, TikTok
 *
 * Every frame is drawn in the browser from the real tab renders (make_shots.py), the same as the
 * listing photos. The charts are the spreadsheet's own charts: a cover in the chart's own colour
 * slides off the plot (or sweeps round a doughnut), so each chart looks like it draws itself.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const L = require('./listing-kit.js');
const { X } = require('./make_listing_photos.js');
const { C, R, K, icon, page, light, dark, room, crop, card, sheetWin, laptop, phone, phoneSheet,
  logo, stat, chip, glow, note, sparkle, leaf, plant, mug, notebooks, contact } = L;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30;
const GLOW = C.glow, GOLD = '#F2C77A';

// Plot areas inside the chart crops (shot px, relative to the crop), and how each one draws in.
const PLOT = {
  janDonut: { r: R(30, 122, 500, 500), mode: 'rad' }, janBar: { r: R(210, 100, 620, 420), mode: 'lr' },
  janLine: { r: R(100, 110, 700, 395), mode: 'lr' }, dbChart60: { r: R(90, 100, 744, 245), mode: 'lr' },
  dbChartIO: { r: R(88, 90, 745, 302), mode: 'bt' }, yrStack: { r: R(95, 85, 862, 390), mode: 'bt' },
  dbNW: { r: R(122, 95, 592, 400), mode: 'lr' }, debtChart: { r: R(158, 140, 1360, 515), mode: 'lr' }
};

// ---- A small keyframe runtime ----------------------------------------------------------
// A layer is a full-canvas div. Keyframes: [t, {o, x, y, s, r, cl, e}]: opacity, move, scale,
// rotate, clip from the left in %, e = ease into this key. count() = number that counts up.
// draw() = a cover over a chart's plot that slides away (lr, bt) or sweeps round (rad).
class Film {
  constructor(W, H) { this.W = W; this.H = H; this.k = {}; this.counts = []; this.covers = []; this.n = 0; }
  id(p = 'l') { return p + (this.n++); }
  key(id, list) { (this.k[id] = this.k[id] || []).push(...list); return id; }
  layer(html, list, origin = '50% 50%', z = 1) {
    const id = this.id();
    this.key(id, list);
    return `<div id="${id}" style="position:absolute;left:0;top:0;width:${this.W}px;height:${this.H}px;transform-origin:${origin};z-index:${z};opacity:0;will-change:transform,opacity">${html}</div>`;
  }
  scene(html, t0, t1, o = {}) {
    const f = o.fade == null ? 0.3 : o.fade, d = o.drift == null ? 0.035 : o.drift;
    return this.layer(html, [[t0, { o: o.cut ? 1 : 0, s: o.zoomIn ? 1.06 : 1 }], [t0 + f, { o: 1, s: 1, e: 'out' }],
      [t1 - f, { o: 1, s: 1 + d, e: 'lin' }], [t1, { o: o.hold ? 1 : 0, s: 1 + d * 1.15, e: 'inout' }]], o.origin || '50% 45%', o.z || 1);
  }
  up(html, t, o = {}) { const dy = o.dy == null ? 50 : o.dy, du = o.dur || 0.7; return this.layer(html, [[t, { o: 0, y: dy, x: o.dx || 0 }], [t + du, { o: 1, y: 0, x: 0, e: 'out' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  pop(html, t, origin, o = {}) { return this.layer(html, [[t, { o: 0, s: o.from || 0.5, r: o.r0 || 0 }], [t + (o.dur || 0.55), { o: 1, s: 1, r: 0, e: 'back' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], origin, o.z); }
  fade(html, t, o = {}) { return this.layer(html, [[t, { o: 0 }], [t + (o.dur || 0.5), { o: 1, e: 'inout' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  words(text, t, style, o = {}) {
    const parts = text.split(/(\s+)/);
    let i = 0;
    const html = parts.map((w) => {
      if (/^\s+$/.test(w)) return w;
      const id = this.id('w'), t0 = t + i * (o.step || 0.075);
      this.key(id, [[t0, { o: 0, y: 40, s: 0.96 }], [t0 + 0.55, { o: 1, y: 0, s: 1, e: 'out' }]]);
      i++;
      return `<span id="${id}" style="display:inline-block;opacity:0">${w}</span>`;
    }).join('');
    return `<div class="abs wd${o.dk ? ' dk' : ''}" style="${style}">${html}</div>`;
  }
  count(t0, t1, from, to, fmt = 'usd') { const id = this.id('c'); this.counts.push([id, t0, t1, from, to, fmt]); return id; }
  // Cover over canvas rect q in colour bg, gone between t0 and t1. Returns html (put it above the chart).
  draw(q, t0, t1, mode, bg, scan = C.sage) {
    const id = this.id('v'), sid = mode === 'rad' ? null : this.id('s');
    this.covers.push([id, t0, t1, mode, bg, sid, mode === 'lr' ? q.w : q.h]);
    const cover = `<div id="${id}" class="abs" style="left:${q.x}px;top:${q.y - 2}px;width:${q.w + 3}px;height:${q.h + 4}px;background:${bg};z-index:2"></div>`;
    if (!sid) return cover;
    const bar = mode === 'lr'
      ? `left:${q.x}px;top:${q.y}px;width:3px;height:${q.h}px;background:linear-gradient(180deg,${scan}00,${scan},${scan}00)`
      : `left:${q.x}px;top:${q.y + q.h}px;width:${q.w}px;height:3px;background:linear-gradient(90deg,${scan}00,${scan},${scan}00)`;
    return cover + `<div id="${sid}" class="abs" style="${bar};box-shadow:0 0 18px 4px ${scan}66;z-index:3;opacity:0"></div>`;
  }
  json() {
    for (const l of Object.values(this.k)) l.sort((a, b) => a[0] - b[0]);
    return JSON.stringify({ k: this.k, c: this.counts, v: this.covers });
  }
}

const RUNTIME = `
const E = { lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
const D0 = { o: 1, x: 0, y: 0, s: 1, r: 0, cl: 0 };
function val(keys, p, t) {
  let prev = null;
  for (let i = 0; i < keys.length; i++) {
    const [kt, kp] = keys[i];
    if (!(p in kp)) continue;
    if (t < kt) { if (!prev) return kp[p]; const [pt, pv] = prev; const e = E[kp.e || 'inout']; return pv + (kp[p] - pv) * e((t - pt) / (kt - pt)); }
    prev = [kt, kp[p]];
  }
  return prev ? prev[1] : D0[p];
}
const EL = {}, $ = (id) => EL[id] || (EL[id] = document.getElementById(id));
const fmt = { usd: (v) => '$' + Math.round(v).toLocaleString('en-US'), int: (v) => Math.round(v).toLocaleString('en-US') };
window.render = (t) => {
  for (const id in DATA.k) {
    const el = $(id), k = DATA.k[id];
    el.style.opacity = val(k, 'o', t);
    el.style.transform = 'translate(' + val(k, 'x', t) + 'px,' + val(k, 'y', t) + 'px) scale(' + val(k, 's', t) + ') rotate(' + val(k, 'r', t) + 'deg)';
    const cl = val(k, 'cl', t);
    el.style.clipPath = cl ? 'inset(0 0 0 ' + cl + '%)' : '';
  }
  for (const [id, t0, t1, a, b, f] of DATA.c) {
    const p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    $(id).textContent = fmt[f](a + (b - a) * E.out(p));
  }
  for (const [id, t0, t1, mode, bg, sid, len] of DATA.v) {
    const raw = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), p = mode === 'rad' ? E.inout(raw) : E.inout(raw), el = $(id);
    if (mode === 'rad') el.style.background = 'conic-gradient(transparent 0deg, transparent ' + (p * 360) + 'deg, ' + bg + ' ' + (p * 360) + 'deg)';
    else el.style.clipPath = mode === 'lr' ? 'inset(0 0 0 ' + (p * 100) + '%)' : 'inset(0 0 ' + (p * 100) + '% 0)';
    if (sid) {
      const s = $(sid);
      s.style.opacity = raw > 0 && raw < 1 ? 1 : 0;
      s.style.transform = mode === 'lr' ? 'translateX(' + (p * len) + 'px)' : 'translateY(' + (-p * len) + 'px)';
    }
  }
};`;

// ---- Shared bits ----------------------------------------------------------------------------
const H2 = (size, col = C.ink) => `font-family:Fraunces,serif;font-weight:600;font-size:${size}px;color:${col};letter-spacing:-2px;line-height:1.04;z-index:6`;
const label = (txt, top, col = C.muted, size = 20, extra = '') => `<div class="abs" style="left:0;right:0;top:${top}px;text-align:center;font-size:${size}px;font-weight:700;letter-spacing:5px;color:${col};z-index:6;${extra}">${txt}</div>`;
const row = (top, html, gap = 14, side = 0) => `<div class="abs" style="left:${side}px;right:${side}px;top:${top}px;display:flex;flex-wrap:wrap;justify-content:center;gap:${gap}px;z-index:7">${html}</div>`;
const hand = (x, y, w, txt, col = C.sageInk, size = 40, align = 'left', rot = -2) => note(x, y, w, txt, { col, size, align, rot });
const night = (k) => k[0] === 'n';

// A chart card that draws itself: the card rises at t, the plot draws from t + d0 for dur s.
function chartCard(F, k, name, x, y, w, t, o = {}) {
  const r = X[name], c = card(k, r, x, y, w, { pad: o.pad == null ? 8 : o.pad, radius: 16, label: o.label, labelBg: o.labelBg, z: 1, shadow: o.shadow });
  const pl = PLOT[name], q = c.map(R(r.x + pl.r.x, r.y + pl.r.y, pl.r.w, pl.r.h));
  const bg = night(k) ? '#1F2A24' : '#FFFFFF';
  const html = c.html + F.draw(q, t + (o.d0 == null ? 0.45 : o.d0), t + (o.d0 == null ? 0.45 : o.d0) + (o.dur || 1.3), pl.mode, bg, o.scan || (night(k) ? GLOW : C.sage));
  return { html: F.up(html, t, { dy: o.dy == null ? 60 : o.dy, z: o.z || 3, dur: 0.6 }), c, q };
}

// ---- Etsy video: 15 s, 4:3 --------------------------------------------------------------
function etsyFilm() {
  const W = 1500, H = 1125, F = new Film(W, H);
  let h = '';

  // 1 · Hook (0 - 2.7): the one number.
  {
    const c = F.count(0.95, 2.0, 0, 710);
    h += F.scene(dark() + logo(80, 62, true) +
      F.words('Type your bills <em>once</em>.', 0.1, `left:0;right:0;top:210px;text-align:center;${H2(92, '#fff')}`, { dk: true }) +
      F.fade(label('LEFT TO SPEND IN JANUARY', 420, '#B9C9BF'), 0.8) +
      F.pop(`<div class="abs" style="left:0;right:0;top:455px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:230px;letter-spacing:-7px;color:${GLOW};z-index:5;text-shadow:0 30px 90px rgba(159,216,185,.28)"><span id="${c}">$0</span></div>`, 0.85, '50% 52%', { from: 0.8 }) +
      F.up(row(800, chip('clock', '17 days to go', 0, true) + chip('cart', 'about $42 a day', 0, true) + chip('check', 'bills already counted', 0, true)), 1.7, { dy: 24 }) +
      sparkle(300, 190, 30, GOLD) + sparkle(1190, 860, 24, GLOW), 0, 2.7, { cut: true, drift: 0.05 });
  }

  // 2 · The desk (2.5 - 5.4): the whole file.
  {
    const t = 2.5, deskY = 790;
    const lt = laptop(330, 380, 840, (sw, sh) => sheetWin('s-dashboard', R(0, 0, 2230, 0), 0, 0, sw, sh, { chromeless: true, tab: 'Dashboard' }).html, { z: 3 });
    const ph = phone(1120, 430, 250, phoneSheet('s-jan', [X.janHeroTile, X.janDonut, X.janLine]), { z: 5 });
    h += F.scene(room(W, H, deskY) +
      F.words('The whole year fills in <em>by itself</em>.', t + 0.1, `left:60px;right:60px;top:80px;text-align:center;${H2(76)}`) +
      F.fade(`<div class="abs" style="left:0;right:0;top:186px;text-align:center;font-size:26px;font-weight:600;color:${C.muted};z-index:6">Google Sheets + Excel · 29 tabs · 13 charts that build themselves</div>`, t + 0.55) +
      contact(220, 905, 1030, 60, 0.36) + F.up(lt.html, t + 0.2, { dy: 90, dur: 0.8, z: 3 }) +
      F.layer(ph.html, [[t + 0.6, { o: 0, x: 100, r: 7 }], [t + 1.3, { o: 1, x: 0, r: 4, e: 'out' }]], '80% 60%', 6) +
      F.pop(stat(40, 420, 'Debt-free', 'Nov 2029', 'snowball or avalanche', { size: 44, rot: -4, icon: 'target', col: C.blushInk }), t + 1.2, '10% 40%', { z: 8 }) +
      F.pop(stat(1110, 250, 'Saved so far', '$1,975', 'toward 4 goals', { size: 44, rot: 4, icon: 'piggy', col: C.mintInk }), t + 1.5, '85% 25%', { z: 8 }) +
      plant(1335, 880, 0.95) + mug(150, 1000, 0.9) + notebooks(20, 1075, 230), t, 5.4, { drift: 0.04 });
  }

  // 3 · Charts that draw themselves (5.2 - 9.2).
  {
    const t = 5.2, cw = 440, gx = 30, x0 = (W - 3 * cw - 2 * gx) / 2, y = 420;
    const a = chartCard(F, 's-jan', 'janDonut', x0, y, cw, t + 0.3, { d0: 0.4, dur: 1.2 });
    const b = chartCard(F, 's-jan', 'janBar', x0 + cw + gx, y, cw, t + 0.5, { d0: 0.7, dur: 1.1 });
    const c = chartCard(F, 's-jan', 'janLine', x0 + 2 * (cw + gx), y, cw, t + 0.7, { d0: 1.0, dur: 1.5 });
    h += F.scene(dark() + logo(80, 62, true) +
      F.words('Charts that <em>draw themselves</em>.', t + 0.1, `left:0;right:0;top:150px;text-align:center;${H2(84, '#fff')}`, { dk: true }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:262px;text-align:center;font-size:27px;font-weight:600;color:#B9C9BF;z-index:6">Type a spend. Every chart in the file moves with it.</div>`, t + 0.5) +
      a.html + b.html + c.html +
      F.fade(row(y + a.c.h + 70, chip('donut', 'Where it goes', 0, true) + chip('chart', 'Budget vs spent', 0, true) + chip('line', 'Money, day by day', 0, true), 70), t + 2.4) +
      sparkle(130, 330, 26, GOLD) + sparkle(1380, 980, 22, GLOW), t, 9.2, { drift: 0.03 });
  }

  // 4 · See the dip (9.0 - 11.7).
  {
    const t = 9.0, cc = chartCard(F, 's-dashboard', 'dbChart60', 90, 340, 900, t + 0.2, { d0: 0.35, dur: 1.4, label: 'Dashboard · the next 60 days', labelBg: C.skyInk, scan: C.skyInk });
    const dip = cc.c.map(R(X.dbChart60.x + 126, X.dbChart60.y + 212, 70, 118));
    h += F.scene(light(3) + logo() +
      F.words('See the <em>dip</em> before it happens.', t + 0.1, `left:80px;width:1340px;top:140px;${H2(76)}`) +
      cc.html +
      F.pop(glow(dip, C.blush, 6, 40), t + 1.55, `${(dip.x + dip.w / 2) / W * 100}% ${(dip.y + dip.h / 2) / H * 100}%`, { from: 1.4, z: 6 }) +
      F.pop(stat(1030, 420, 'Lowest in 30 days', '$986', 'on Jan 21, so you move a bill early', { size: 62, icon: 'bell', col: C.blushInk, w: 400 }), t + 1.75, '70% 45%', { z: 8 }) +
      F.fade(hand(1030, 700, 420, 'every account, every day of 2027', C.skyInk, 38, 'left', -3), t + 2.0, { z: 8 }), t, 11.7, { drift: 0.04, origin: '30% 55%' });
  }

  // 5 · The year + the theme switch (11.5 - 13.6).
  {
    const t = 11.5, cc = chartCard(F, 's-year', 'yrStack', 80, 320, 820, t + 0.15, { d0: 0.3, dur: 1.1, label: 'Year tab', z: 3 });
    const n = F.count(t + 0.6, t + 1.6, 0, 11030);
    h += F.scene(light(2) + logo() +
      F.words('Your whole <em>year</em>, one page.', t + 0.1, `left:80px;width:1340px;top:140px;${H2(76)}`) + cc.html +
      F.pop(stat(960, 380, 'Left over in 2027', `<span id="${n}">$0</span>`, 'if the year goes to plan', { size: 74, icon: 'piggy', col: C.mintInk, w: 450 }), t + 0.5, '75% 40%', { z: 8 }) +
      F.up(`<div class="abs" style="left:960px;top:640px;width:460px;display:flex;flex-direction:column;gap:12px;z-index:8">${chip('repeat', 'Leftover rolls into next month', 5)}${chip('palette', 'Sage or Night theme', 2)}${chip('globe', '$, €, £, MAD, ₹ and more', 3)}</div>`, t + 0.9, { dy: 30 }), t, 13.6, { drift: 0.035 });
  }

  // 6 · End card (13.4 - 15).
  {
    const t = 13.4;
    h += F.scene(dark() +
      F.pop(`<div class="abs" style="left:0;right:0;top:190px;display:flex;justify-content:center;z-index:6"><img src="${K.LOGO}" style="width:84px"></div>`, t + 0.05, '50% 20%') +
      F.words('Set-It-Once Budget <em>2027</em>', t + 0.15, `left:0;right:0;top:310px;text-align:center;${H2(104, '#fff')}`, { dk: true, step: 0.06 }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:455px;text-align:center;font-size:31px;font-weight:600;color:#B9C9BF;z-index:6">Set it once. Watch your whole year fill in.</div>`, t + 0.4) +
      F.up(row(560, chip('sheet', 'Google Sheets + Excel', 0, true) + chip('chart', '13 auto charts', 0, true) + chip('brain', 'ADHD-friendly', 0, true) + chip('download', 'Instant download', 0, true)), t + 0.5, { dy: 30 }) +
      F.fade(label('QUIETWINSMONEY', 700, GLOW, 24), t + 0.75) +
      sparkle(330, 250, 30, GOLD) + sparkle(1150, 650, 24, GLOW), t, 15, { hold: true, drift: 0.02 });
  }
  return { F, W, H, html: h, T: 15, out: 'etsy-listing-video.mp4', scale: 0.96 };
}

// ---- Social video: 20 s, 9:16 -------------------------------------------------------------
function socialFilm() {
  const W = 1080, H = 1920, F = new Film(W, H);
  let h = '';
  const big = (top, size, col = C.ink) => `left:60px;right:60px;top:${top}px;text-align:center;${H2(size, col)}`;

  // 1 · Hook (0 - 3.1)
  {
    const c = F.count(1.1, 2.2, 0, 710);
    h += F.scene(dark() + logo(60, 70, true) +
      F.words('Type your bills <em>once</em>.', 0.1, big(470, 104, '#fff'), { dk: true }) +
      F.fade(label('LEFT TO SPEND IN JANUARY', 840, '#B9C9BF', 24), 0.95) +
      F.pop(`<div class="abs" style="left:0;right:0;top:880px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:230px;letter-spacing:-7px;color:${GLOW};z-index:5;text-shadow:0 30px 90px rgba(159,216,185,.28)"><span id="${c}">$0</span></div>`, 1.0, '50% 55%', { from: 0.8 }) +
      F.up(row(1210, chip('clock', '17 days to go', 0, true) + chip('cart', 'about $42 a day', 0, true), 14, 60), 1.9, { dy: 24 }) +
      sparkle(160, 380, 34, GOLD) + sparkle(880, 1400, 26, GLOW), 0, 3.1, { cut: true, drift: 0.05 });
  }

  // 2 · January on the phone (2.9 - 6.6)
  {
    const t = 2.9, ph = phone(250, 420, 580, phoneSheet('s-jan', [X.janHeroTile, X.janDonut, X.janBar]), { z: 3 });
    h += F.scene(light(0) + logo(60, 70) +
      F.words('Your month, <em>at a glance</em>.', t + 0.1, big(170, 90)) +
      F.up(ph.html, t + 0.2, { dy: 140, dur: 0.9, z: 3 }) +
      F.pop(stat(40, 700, 'Money in', '$1,985', 'of $4,150 planned', { size: 50, rot: -5, icon: 'download', col: C.skyInk }), t + 1.1, '10% 40%', { z: 8 }) +
      F.pop(stat(700, 1180, 'Still to pay', '$361', '83% of bills paid', { size: 50, rot: 5, icon: 'bell', col: C.goldInk }), t + 1.5, '90% 60%', { z: 8 }) +
      F.fade(`<div class="abs" style="left:60px;right:60px;top:1700px;z-index:8;text-align:center">${hand(0, 0, 960, '12 months, each with its own dashboard', C.sageInk, 52, 'center').replace('class="hand" style="left:0px;top:0px;', 'class="hand" style="position:relative;')}</div>`, t + 1.9), t, 6.6, { drift: 0.04 });
  }

  // 3 · Charts that draw themselves (6.4 - 11.0)
  {
    const t = 6.4, cw = 470, gx = 30, x0 = (W - 2 * cw - gx) / 2;
    const a = chartCard(F, 's-jan', 'janDonut', x0, 520, cw, t + 0.3, { d0: 0.4, dur: 1.2 });
    const b = chartCard(F, 's-jan', 'janBar', x0 + cw + gx, 520, cw, t + 0.5, { d0: 0.7, dur: 1.1 });
    const c = chartCard(F, 's-jan', 'janLine', x0, 520 + a.c.h + 40, 2 * cw + gx, t + 0.8, { d0: 0.9, dur: 1.7 });
    h += F.scene(dark() + logo(60, 70, true) +
      F.words('Charts that <em>draw themselves</em>.', t + 0.1, big(220, 92, '#fff'), { dk: true }) +
      a.html + b.html + c.html +
      F.fade(`<div class="abs" style="left:60px;right:60px;top:${520 + a.c.h + 40 + c.c.h + 70}px;text-align:center;font-size:32px;font-weight:600;color:#B9C9BF;line-height:1.4;z-index:6">Type a spend. Every chart moves with it.</div>`, t + 2.5), t, 11.0, { drift: 0.03 });
  }

  // 4 · See the dip (10.8 - 13.8)
  {
    const t = 10.8, cc = chartCard(F, 's-dashboard', 'dbChart60', 50, 720, 980, t + 0.2, { d0: 0.35, dur: 1.4, label: 'Dashboard · the next 60 days', labelBg: C.skyInk, scan: C.skyInk });
    const dip = cc.c.map(R(X.dbChart60.x + 126, X.dbChart60.y + 212, 70, 118));
    h += F.scene(light(3) + logo(60, 70) +
      F.words('See the <em>dip</em> before it happens.', t + 0.1, big(330, 92)) + cc.html +
      F.pop(glow(dip, C.blush, 6, 40), t + 1.55, `${(dip.x + dip.w / 2) / W * 100}% ${(dip.y + dip.h / 2) / H * 100}%`, { from: 1.4, z: 6 }) +
      F.pop(stat(250, 1360, 'Lowest in 30 days', '$986', 'on Jan 21, so you move a bill early', { size: 72, icon: 'bell', col: C.blushInk, w: 580 }), t + 1.8, '50% 72%', { z: 8 }) +
      F.fade(`<div class="abs" style="left:60px;right:60px;top:1640px;z-index:8;text-align:center">${hand(0, 0, 960, 'every account, every day of 2027', C.skyInk, 50, 'center').replace('class="hand" style="left:0px;top:0px;', 'class="hand" style="position:relative;')}</div>`, t + 2.1), t, 13.8, { drift: 0.04 });
  }

  // 5 · Debt-free date (13.6 - 16.3)
  {
    const t = 13.6, cc = chartCard(F, 's-debt', 'debtChart', 50, 1000, 980, t + 0.6, { d0: 0.35, dur: 1.3, scan: C.blush });
    h += F.scene(light(2) + logo(60, 70) +
      F.fade(label('DEBT-FREE BY', 420, C.muted, 26), t + 0.15) +
      F.pop(`<div class="abs" style="left:0;right:0;top:470px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:196px;letter-spacing:-6px;color:${C.blushInk};z-index:6">Nov 2029</div>`, t + 0.25, '50% 30%', { from: 1.25, dur: 0.6 }) +
      F.fade(`<div class="abs" style="left:80px;right:80px;top:740px;text-align:center;font-size:32px;font-weight:600;color:${C.muted};line-height:1.4;z-index:6">34 months to go · $1,438 less interest<br>snowball or avalanche</div>`, t + 0.7) +
      cc.html + F.up(row(1560, chip('target', 'Smallest debt first', 4) + chip('roll', 'Paid-off minimums roll down', 5), 14, 60), t + 1.6, { dy: 30 }), t, 16.3, { drift: 0.04 });
  }

  // 6 · Two themes (16.1 - 18.3)
  {
    const t = 16.1, w = 980, x = 50, y = 760;
    const inner = (k) => (sw, sh) => sheetWin(k, R(0, 0, 2632, 0), 0, 0, sw, sh, { chromeless: true, tab: 'Jan' }).html;
    const l1 = laptop(x, y, w, inner('s-jan'), { z: 2 }), l2 = laptop(x, y, w, inner('n-jan'), { z: 3 });
    h += F.scene(light(1) + logo(60, 70) +
      F.words('2 calm <em>themes</em>.', t + 0.1, big(380, 104)) +
      F.up(l1.html, t + 0.15, { dy: 60, z: 2 }) +
      F.layer(l2.html, [[t + 0.8, { o: 1, cl: 100 }], [t + 1.5, { cl: 0, e: 'inout' }]], '50% 50%', 3) +
      F.fade(row(1520, `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:30px;padding:14px 24px"><i style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,${C.sageSoft} 50%,${C.sage} 50%)"></i>Sage</span>
        <span class="chip" style="background:${C.night};color:#fff;font-size:30px;padding:14px 24px"><i style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,${C.night2} 50%,${GLOW} 50%)"></i>Night</span>`, 16), t + 0.4), t, 18.3, { drift: 0.03 });
  }

  // 7 · End card (18.1 - 20)
  {
    const t = 18.1;
    h += F.scene(dark() +
      F.pop(`<div class="abs" style="left:0;right:0;top:470px;display:flex;justify-content:center;z-index:6"><img src="${K.LOGO}" style="width:110px"></div>`, t + 0.05, '50% 27%') +
      F.words('Set-It-Once Budget <em>2027</em>', t + 0.15, big(630, 112, '#fff'), { dk: true, step: 0.06 }) +
      F.fade(`<div class="abs" style="left:80px;right:80px;top:930px;text-align:center;font-size:36px;font-weight:600;color:#B9C9BF;line-height:1.35;z-index:6">Set it once.<br>Watch your whole year fill in.</div>`, t + 0.4) +
      F.up(row(1100, chip('sheet', 'Google Sheets + Excel', 0, true) + chip('chart', '13 auto charts', 0, true) + chip('brain', 'ADHD-friendly', 0, true) + chip('download', 'Instant download', 0, true), 14, 80), t + 0.5, { dy: 30 }) +
      F.fade(label('FIND IT ON ETSY<br><span style="color:#fff;letter-spacing:6px">QUIETWINSMONEY</span>', 1420, GLOW, 30, 'line-height:1.5'), t + 0.75), t, 20, { hold: true, drift: 0.02 });
  }
  return { F, W, H, html: h, T: 20, out: 'social-vertical-video.mp4', scale: 1 };
}

// ---- Render ---------------------------------------------------------------------------------
const CSS_V = `.wd em{color:${C.sage};font-style:italic}.wd.dk em{color:${GLOW}}`;
async function open(browser, film, scale) {
  const { F, W, H, html } = film;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const pg = await ctx.newPage();
  const tmp = path.join(__dirname, `.video-${film.out}.html`);
  fs.writeFileSync(tmp, page(W, H, html).replace('</head>', `<style>${CSS_V}</style></head>`)
    .replace('</body>', () => `<script>const DATA = ${F.json()};${RUNTIME}</script></body>`));
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  await pg.waitForTimeout(300);
  fs.unlinkSync(tmp);
  return { ctx, pg };
}

async function renderFilm(browser, film) {
  const { W, H, T, out, scale } = film;
  const { ctx, pg } = await open(browser, film, scale);
  const ow = Math.round(W * scale), oh = Math.round(H * scale);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', `scale=${ow}:${oh}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, out)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(T * FPS);
  for (let i = 0; i < N; i++) {
    await pg.evaluate((t) => window.render(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\r  ${out}: ${Math.round((i / N) * 100)}%`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`\r  ${out}: done (${ow} x ${oh}, ${T} s)`);
  await ctx.close();
}

async function stills(browser, film, times, dir) {
  const { ctx, pg } = await open(browser, film, 0.5);
  for (const t of times) {
    await pg.evaluate((x) => window.render(x), t);
    await pg.screenshot({ path: path.join(dir, `${film.out.replace('.mp4', '')}-${t}.jpg`), type: 'jpeg', quality: 80 });
  }
  await ctx.close();
}

(async () => {
  const args = process.argv.slice(2);
  const which = args.filter((a) => !a.startsWith('--') && !/^[\d.,]+$/.test(a));
  const si = args.indexOf('--stills');
  const browser = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true });
  const films = [];
  if (!which.length || which.includes('etsy')) films.push(etsyFilm());
  if (!which.length || which.includes('social')) films.push(socialFilm());
  for (const f of films) {
    if (si >= 0) await stills(browser, f, args[si + 1].split(',').map(Number), process.env.STILLS || OUT);
    else await renderFilm(browser, f);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
