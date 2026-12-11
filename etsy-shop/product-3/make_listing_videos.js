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
 * The story: a tablet on a university library table. Someone types one spend into the Money Log
 * and the Dashboard, the numbers and the charts update. Both screens are real: "s-" shots are the
 * example file, "a-" shots are the same file rebuilt with that one extra line (make_shots.py,
 * build_spreadsheet.py --extra-log) and recalculated, so every number that changes is the
 * spreadsheet's own result. The charts draw themselves: a cover in the chart's own colour slides
 * off the plot or sweeps round the doughnut. The room and the devices are drawn in CSS.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const L = require('./listing-kit.js');
const { X } = require('./make_listing_photos.js');
const { C, R, K, D, icon, page, card, sheetWin, tablet, chip, glow, sparkle } = L;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30;
const GLOW = C.glow, GOLD = '#F2C77A', WARM = '#FFD9A0';

// The line that gets typed, and where it lands on the Money Log (shot px).
const NEW = { what: 'Weekly shop', cat: '🛒 Groceries', amount: '86.40' };
const ROW15 = R(30, 1500, 2250, 60);
// Plot areas inside the chart crops (shot px, relative to the crop), and how each one draws in.
const PLOT = {
  janDonut: { r: R(30, 122, 500, 500), mode: 'rad' }, janBar: { r: R(210, 100, 620, 420), mode: 'lr' },
  janLine: { r: R(100, 110, 700, 395), mode: 'lr' }
};

// ---- A small keyframe runtime ----------------------------------------------------------
// Keyframes: [t, {o, x, y, s, r, rx, cl, e}]: opacity, move, scale, rotate, tilt back (3D),
// clip from the left in %, e = ease into this key. Any element with an id can have keys.
// count() counts a number, type() types text, draw() uncovers a chart, tap() is a finger tap.
class Film {
  constructor(W, H) { this.W = W; this.H = H; this.k = {}; this.counts = []; this.covers = []; this.typing = []; this.n = 0; }
  id(p = 'l') { return p + (this.n++); }
  key(id, list) { (this.k[id] = this.k[id] || []).push(...list); return id; }
  layer(html, list, origin = '50% 50%', z = 1) {
    const id = this.id();
    this.key(id, list);
    return `<div id="${id}" style="position:absolute;left:0;top:0;width:${this.W}px;height:${this.H}px;transform-origin:${origin};z-index:${z};opacity:0">${html}</div>`;
  }
  scene(html, t0, t1, o = {}) {
    const f = o.fade == null ? 0.28 : o.fade, d = o.drift == null ? 0.03 : o.drift, z0 = o.zoomIn || 1;
    return this.layer(html, [[t0, { o: o.cut ? 1 : 0, s: z0 }], [t0 + (o.inDur || 0.5), { o: 1, s: 1, e: 'out' }],
      [t1 - f, { o: 1, s: 1 + d, e: 'lin' }], [t1, { o: o.hold ? 1 : 0, s: 1 + d * 1.2, e: 'inout' }]], o.origin || '50% 45%', o.z || 1);
  }
  up(html, t, o = {}) { const dy = o.dy == null ? 50 : o.dy, du = o.dur || 0.6; return this.layer(html, [[t, { o: 0, y: dy }], [t + du, { o: 1, y: 0, e: 'out' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  pop(html, t, origin, o = {}) { return this.layer(html, [[t, { o: 0, s: o.from || 0.5, r: o.r0 || 0 }], [t + (o.dur || 0.5), { o: 1, s: 1, r: 0, e: 'back' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], origin, o.z); }
  fade(html, t, o = {}) { return this.layer(html, [[t, { o: 0 }], [t + (o.dur || 0.45), { o: 1, e: 'inout' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  // Headline, word by word. <em>…</em> words get the highlight.
  words(text, t, style, o = {}) {
    let i = 0, em = false;
    const html = text.split(/(\s+|<br>)/).map((w) => {
      if (!w || /^\s+$/.test(w) || w === '<br>') return w;
      const open = w.includes('<em>'), close = w.includes('</em>');
      if (open) em = true;
      const bare = w.replace(/<\/?em>/g, ''), inEm = em;
      if (close) em = false;
      const id = this.id('w'), t0 = t + i * (o.step || 0.07);
      this.key(id, [[t0, { o: 0, y: 46, r: 3 }], [t0 + 0.5, { o: 1, y: 0, r: 0, e: 'out' }]]);
      i++;
      const m = bare.match(/^(.*?)([.,!?]*)$/);
      return `<span id="${id}" style="display:inline-block;opacity:0;transform-origin:0 100%">${inEm ? `<em>${m[1]}</em>${m[2]}` : bare}</span>`;
    }).join('');
    return `<div class="abs wd${o.dk ? ' dk' : ''}" style="${style}">${html}</div>`;
  }
  count(t0, t1, from, to, fmt = 'usd') { const id = this.id('c'); this.counts.push([id, t0, t1, from, to, fmt]); return id; }
  type(text, t0, t1) { const id = this.id('t'); this.typing.push([id, t0, t1, text]); return `<span id="${id}"></span>`; }
  // Cover over canvas rect q in colour bg, gone between t0 and t1.
  draw(q, t0, t1, mode, bg, scan = C.sage) {
    const id = this.id('v'), sid = mode === 'rad' ? null : this.id('s');
    this.covers.push([id, t0, t1, mode, bg, sid, q.w]);
    const cover = `<div id="${id}" class="abs" style="left:${q.x}px;top:${q.y - 2}px;width:${q.w + 3}px;height:${q.h + 4}px;background:${bg};z-index:2"></div>`;
    if (!sid) return cover;
    return cover + `<div id="${sid}" class="abs" style="left:${q.x}px;top:${q.y}px;width:3px;height:${q.h}px;background:linear-gradient(180deg,${scan}00,${scan},${scan}00);box-shadow:0 0 18px 4px ${scan}66;z-index:3;opacity:0"></div>`;
  }
  // A finger tap at (x, y): a dot and a ring.
  tap(x, y, t, z = 12) {
    const a = this.id('p'), b = this.id('p');
    this.key(a, [[t, { o: 0, s: 1.6 }], [t + 0.15, { o: 1, s: 1, e: 'out' }], [t + 0.45, { o: 1, s: 0.9 }], [t + 0.7, { o: 0, s: 1, e: 'inout' }]]);
    this.key(b, [[t + 0.12, { o: 0.9, s: 0.3 }], [t + 0.75, { o: 0, s: 2.2, e: 'out' }]]);
    return `<div class="abs" style="left:${x - 30}px;top:${y - 30}px;width:60px;height:60px;z-index:${z};pointer-events:none">
      <i id="${b}" style="position:absolute;inset:0;border-radius:50%;border:3px solid #fff;opacity:0;box-shadow:0 0 12px rgba(0,0,0,.25)"></i>
      <i id="${a}" style="position:absolute;inset:12px;border-radius:50%;background:rgba(255,255,255,.85);opacity:0;box-shadow:0 4px 14px rgba(0,0,0,.35)"></i></div>`;
  }
  json() {
    for (const l of Object.values(this.k)) l.sort((a, b) => a[0] - b[0]);
    return JSON.stringify({ k: this.k, c: this.counts, v: this.covers, t: this.typing });
  }
}

const RUNTIME = `
const E = { lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
const D0 = { o: 1, x: 0, y: 0, s: 1, r: 0, rx: 0, cl: 0 };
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
    const rx = val(k, 'rx', t);
    el.style.transform = (rx ? 'perspective(1700px) ' : '') + 'translate(' + val(k, 'x', t) + 'px,' + val(k, 'y', t) + 'px)' + (rx ? ' rotateX(' + rx + 'deg)' : '') + ' scale(' + val(k, 's', t) + ') rotate(' + val(k, 'r', t) + 'deg)';
    const cl = val(k, 'cl', t);
    el.style.clipPath = cl ? 'inset(0 0 0 ' + cl + '%)' : '';
  }
  for (const [id, t0, t1, a, b, f] of DATA.c) {
    const p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    $(id).textContent = fmt[f](a + (b - a) * E.out(p));
  }
  for (const [id, t0, t1, txt] of DATA.t) {
    const chars = [...txt], p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    $(id).textContent = chars.slice(0, Math.round(p * chars.length)).join('');
  }
  for (const c of document.querySelectorAll('.caret')) c.style.opacity = Math.floor(t * 2.2) % 2 ? 0 : 1;
  for (const [id, t0, t1, mode, bg, sid, len] of DATA.v) {
    const raw = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), p = E.inout(raw), el = $(id);
    if (mode === 'rad') el.style.background = 'conic-gradient(transparent 0deg, transparent ' + (p * 360) + 'deg, ' + bg + ' ' + (p * 360) + 'deg)';
    else el.style.clipPath = 'inset(0 0 0 ' + (p * 100) + '%)';
    if (sid) { const s = $(sid); s.style.opacity = raw > 0 && raw < 1 ? 1 : 0; s.style.transform = 'translateX(' + (p * len) + 'px)'; }
  }
};`;

// ---- The university library (CSS) ---------------------------------------------------------
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const SPINES = ['#6E2E34', '#7D3A2C', '#2E4A3C', '#284057', '#8A6A2E', '#D9C9A6', '#4A3A2E', '#5B6B4E', '#9B4F3A', '#384A5E', '#C8B48A', '#3B2F2A', '#7A6248'];
function shelves(W, top, bottom, seed = 7) {
  const r = rng(seed), rowH = 150;
  let h = '';
  for (let y = top; y < bottom; y += rowH) {
    h += `<i class="abs" style="left:0;width:${W}px;top:${y + rowH - 16}px;height:16px;background:linear-gradient(#5A3A25,#3A2416);box-shadow:0 6px 10px rgba(0,0,0,.45)"></i>`;
    let x = -10;
    while (x < W) {
      if (r() < 0.06) { x += 30 + r() * 60; continue; }
      const w = 15 + r() * 22, bh = (0.62 + r() * 0.3) * (rowH - 24), col = SPINES[Math.floor(r() * SPINES.length)];
      const lean = r() < 0.05 ? (r() < 0.5 ? -8 : 8) : 0;
      h += `<i class="abs" style="left:${x}px;top:${y + rowH - 16 - bh}px;width:${w}px;height:${bh}px;background:linear-gradient(90deg,rgba(0,0,0,.25),rgba(255,255,255,.08) 35%,rgba(0,0,0,.18)),${col};border-radius:2px 2px 0 0;transform-origin:50% 100%;transform:rotate(${lean}deg)">
        <b style="position:absolute;left:18%;right:18%;top:14%;height:3px;background:rgba(232,200,130,.55)"></b><b style="position:absolute;left:18%;right:18%;top:22%;height:2px;background:rgba(232,200,130,.4)"></b></i>`;
      x += w + (r() < 0.15 ? 3 : 0.8);
    }
  }
  for (let x = 0; x < W; x += 520) h += `<i class="abs" style="left:${x}px;top:${top}px;width:26px;height:${bottom - top}px;background:linear-gradient(90deg,#3A2416,#5A3A25,#3A2416)"></i>`;
  return h;
}
function lamp(x, base, s = 1) {
  return `<div class="abs" style="left:${x}px;top:${base - 250 * s}px;width:${260 * s}px;height:${250 * s}px;z-index:2">
    <i style="position:absolute;left:${-200 * s}px;top:${60 * s}px;width:${660 * s}px;height:${360 * s}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,150,.55),rgba(255,214,150,0));filter:blur(10px)"></i>
    <i style="position:absolute;left:${118 * s}px;top:${70 * s}px;width:${14 * s}px;height:${150 * s}px;background:linear-gradient(90deg,#8C6A2E,#E8C67A,#8C6A2E);border-radius:4px"></i>
    <i style="position:absolute;left:${40 * s}px;top:${212 * s}px;width:${170 * s}px;height:${36 * s}px;border-radius:50%;background:radial-gradient(ellipse at 40% 30%,#F0D38E,#9C7430 70%);box-shadow:0 10px 18px rgba(0,0,0,.4)"></i>
    <i style="position:absolute;left:0;top:${20 * s}px;width:${250 * s}px;height:${80 * s}px;border-radius:${125 * s}px ${125 * s}px ${18 * s}px ${18 * s}px / ${70 * s}px ${70 * s}px ${18 * s}px ${18 * s}px;background:linear-gradient(170deg,#3D8A5E 0%,#1C5A38 45%,#0C3621 100%);box-shadow:inset 0 6px 10px rgba(255,255,255,.25),0 16px 30px rgba(0,0,0,.45)"></i>
    <i style="position:absolute;left:${14 * s}px;top:${92 * s}px;width:${222 * s}px;height:${14 * s}px;border-radius:50%;background:radial-gradient(closest-side,#FFF3D2,#FFC870 60%,rgba(255,200,112,0))"></i></div>`;
}
const pen = (x, y, w, rot) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.045}px;border-radius:99px;background:linear-gradient(180deg,#2B3A33,#0E1512);transform:rotate(${rot}deg);box-shadow:0 8px 10px rgba(0,0,0,.35);z-index:2"><i style="position:absolute;right:-${w * 0.06}px;top:30%;width:${w * 0.08}px;height:40%;background:#C9A85A;clip-path:polygon(0 0,100% 50%,0 100%)"></i></div>`;
function notebook(x, y, w, rot) {
  const h = w * 0.66;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg) skewX(-6deg);z-index:2;display:flex;gap:2px;filter:drop-shadow(0 16px 20px rgba(0,0,0,.4))">
    ${[0, 1].map((i) => `<div style="flex:1;background:repeating-linear-gradient(180deg,#FBF7EC 0 ${h * 0.085}px,#D8E3EC ${h * 0.085}px ${h * 0.085 + 1.5}px);border-radius:${i ? '2px 8px 8px 2px' : '8px 2px 2px 8px'};position:relative">
      ${i ? '' : `<span style="position:absolute;left:12%;top:16%;font-family:Hand,cursive;font-size:${w * 0.055}px;color:#2F5A45;line-height:1.55">rent ✓<br>gym ✓<br>save $100</span>`}</div>`).join('')}</div>`;
}
// The room. deskY = where the table starts.
function library(W, H, deskY, o = {}) {
  const top = -60, b = deskY + 10;
  return `<div class="abs" style="inset:0;z-index:0;background:#2A1C13"></div>
  <div class="abs" style="left:0;top:0;width:${W}px;height:${deskY}px;z-index:0;filter:blur(${o.blur == null ? 5 : o.blur}px) saturate(.9) brightness(${o.dim ? 0.45 : 0.78});overflow:hidden">${shelves(W, top, b, o.seed || 7)}</div>
  <div class="abs" style="left:0;top:0;width:${W}px;height:${deskY}px;z-index:0;background:radial-gradient(${W * 0.7}px ${deskY * 1.1}px at 78% 0%,rgba(255,226,170,${o.dim ? 0.12 : 0.32}),transparent 70%),linear-gradient(180deg,rgba(20,12,8,.35),rgba(20,12,8,0) 40%,rgba(20,12,8,.45))"></div>
  ${[0, 1, 2, 3, 4].map((i) => `<i class="abs" style="z-index:0;left:${(i * 0.23 + 0.04) * W}px;top:${(0.1 + (i % 2) * 0.22) * deskY}px;width:${40 + i * 9}px;height:${40 + i * 9}px;border-radius:50%;background:rgba(255,214,150,${o.dim ? 0.12 : 0.22});filter:blur(6px)"></i>`).join('')}
  <div class="abs" style="left:0;right:0;top:${deskY}px;bottom:0;z-index:0;background:linear-gradient(180deg,#8A5E3C 0%,#6E472C 35%,#4E3220 100%)"></div>
  <svg class="abs" style="left:0;top:${deskY}px;z-index:0;opacity:.55;mix-blend-mode:multiply" width="${W}" height="${H - deskY}">
    <filter id="wg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.12" numOctaves="3" seed="4"/>
    <feColorMatrix values="0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .1  0 0 0 1.5 -.45"/></filter><rect width="100%" height="100%" filter="url(#wg)"/></svg>
  <div class="abs" style="left:0;right:0;top:${deskY}px;height:4px;z-index:0;background:rgba(255,220,170,.55)"></div>
  <div class="abs" style="left:0;right:0;top:${deskY}px;bottom:0;z-index:0;background:radial-gradient(${W * 0.5}px ${(H - deskY) * 0.9}px at 50% 0%,rgba(255,220,160,.22),transparent 70%)"></div>
  <div class="abs" style="inset:0;z-index:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(10,6,4,.55))"></div>`;
}

// ---- Shared bits ----------------------------------------------------------------------------
const H2 = (size, col = '#fff') => `font-family:Fraunces,serif;font-weight:600;font-size:${size}px;color:${col};letter-spacing:-1.8px;line-height:1.05;z-index:9;text-shadow:0 4px 30px rgba(0,0,0,.45)`;
const small = (txt, top, col = WARM, size = 20) => `<div class="abs" style="left:0;right:0;top:${top}px;text-align:center;font-size:${size}px;font-weight:700;letter-spacing:5px;color:${col};z-index:9;text-shadow:0 2px 14px rgba(0,0,0,.5)">${txt}</div>`;
const row = (top, html, gap = 14, side = 0) => `<div class="abs" style="left:${side}px;right:${side}px;top:${top}px;display:flex;flex-wrap:wrap;justify-content:center;gap:${gap}px;z-index:9">${html}</div>`;
const night = (k) => k[0] === 'n';

// A tablet with a spreadsheet view. Returns { html, map(q in shot px) -> canvas rect, screen, h }.
function pad(k, view, x, y, w, tab, z = 4) {
  const tb = tablet(x, y, w, (sw, sh) => sheetWin(k, view, 0, 0, sw, sh, { chromeless: true, tab }).html, { z });
  const sw = sheetWin(k, view, tb.screen.x, tb.screen.y, tb.screen.w, tb.screen.h, { chromeless: true });
  return { html: tb.html, map: sw.map, screen: tb.screen, h: tb.h };
}
// Light sweeping across the tablet glass.
function sweep(F, sc, t) {
  const id = F.id('g');
  F.key(id, [[t, { x: 0 }], [t + 0.9, { x: sc.w * 1.7, e: 'inout' }]]);
  return `<div class="abs" style="left:${sc.x}px;top:${sc.y}px;width:${sc.w}px;height:${sc.h}px;overflow:hidden;z-index:6;pointer-events:none">
    <i id="${id}" style="position:absolute;left:${-sc.w * 0.5}px;top:-20%;width:${sc.w * 0.28}px;height:140%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.38),rgba(255,255,255,0));transform:skewX(-18deg)"></i></div>`;
}
// A floating stat card.
const tile = (x, y, label, big, sub, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;${o.w ? `width:${o.w}px;` : ''}z-index:${o.z || 10};padding:${o.p || '16px 22px'};border-radius:22px;background:rgba(255,255,255,.96);box-shadow:0 30px 60px -20px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.6)">
  <span style="display:flex;align-items:center;gap:8px;font-size:${o.ls || 13}px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.muted}">${o.icon ? icon(o.icon, 16, o.col || C.sage, 2.2) : ''}${label}</span>
  <b style="display:block;font-family:Fraunces,serif;font-weight:600;font-size:${o.size || 52}px;line-height:1.05;letter-spacing:-1.5px;color:${o.col || C.ink};white-space:nowrap;margin-top:4px">${big}</b>
  ${sub ? `<span style="display:block;font-size:${o.ss || 15}px;color:${C.muted};margin-top:3px;white-space:nowrap">${sub}</span>` : ''}</div>`;

// The Money Log entry card, typed live. Returns { html, h, btn } (one layer: it flies into the row).
function entryCard(F, x, y, w, t, sz = 1) {
  const f = (n) => n * sz, catId = F.id('k'), btnId = F.id('k');
  F.key(catId, [[t + 1.05, { o: 0, s: 0.6 }], [t + 1.4, { o: 1, s: 1, e: 'back' }]]);
  F.key(btnId, [[t + 2.25, { s: 1 }], [t + 2.35, { s: 0.92, e: 'out' }], [t + 2.5, { s: 1, e: 'back' }]]);
  const lab = (txt) => `<span style="display:block;font-size:${f(13)}px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted};margin-bottom:${f(6)}px">${txt}</span>`;
  const field = (inner, hl) => `<div style="height:${f(54)}px;border-radius:${f(14)}px;border:2px solid ${hl ? C.sage : '#E2E5DA'};background:${hl ? '#F6FAF3' : '#FBFAF5'};display:flex;align-items:center;padding:0 ${f(16)}px;font-size:${f(24)}px;font-weight:600;color:${C.ink};${hl ? `box-shadow:0 0 0 ${f(4)}px ${C.sageSoft}` : ''}">${inner}</div>`;
  const caret = `<i class="caret" style="display:inline-block;width:${f(2.5)}px;height:${f(28)}px;background:${C.sage};margin-left:2px;vertical-align:middle"></i>`;
  const px = f(28), py = f(24), cw = w - 2 * px, colA = (cw - f(16)) * 1.35 / 2.35;
  const btn = { x: x + px + colA + f(16) + (cw - colA - f(16)) / 2, y: y + py + f(36) + f(18) + f(19) + f(54) + f(14) + f(19) + f(35) };
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:11;padding:${py}px ${px}px;border-radius:${f(28)}px;background:#fff;box-shadow:0 50px 90px -24px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.7);font-family:Inter,sans-serif">
    <div style="display:flex;align-items:center;gap:${f(10)}px;height:${f(36)}px;margin-bottom:${f(18)}px">
      <span style="width:${f(36)}px;height:${f(36)}px;border-radius:${f(11)}px;background:${C.rose};display:grid;place-items:center">${icon('edit', f(19), C.blushInk, 2.2)}</span>
      <b style="font-size:${f(20)}px;color:${C.ink}">Money Log · new line</b>
      <span style="margin-left:auto;font-size:${f(16)}px;font-weight:600;color:${C.muted};background:${C.sageSoft};padding:${f(6)}px ${f(12)}px;border-radius:99px">📅 Fri, Jan 15</span></div>
    <div style="display:grid;grid-template-columns:1.35fr 1fr;gap:${f(14)}px ${f(16)}px">
      <div>${lab('What')}${field(F.type(NEW.what, t + 0.3, t + 0.95) + caret, true)}</div>
      <div>${lab('Category')}${field(`<span id="${catId}" style="display:inline-flex;align-items:center;gap:${f(6)}px;opacity:0;background:${C.sand};color:${C.goldInk};padding:${f(5)}px ${f(12)}px;border-radius:99px;font-size:${f(21)}px">${NEW.cat}</span>`)}</div>
      <div>${lab('Amount')}<div style="height:${f(70)}px;border-radius:${f(14)}px;border:2px solid ${C.sage};background:#F6FAF3;display:flex;align-items:center;padding:0 ${f(16)}px;font-family:Fraunces,serif;font-size:${f(44)}px;font-weight:600;color:${C.ink};letter-spacing:-1px">$${F.type(NEW.amount, t + 1.5, t + 2.05)}${caret}</div></div>
      <div style="display:flex;align-items:flex-end"><span id="${btnId}" style="display:flex;width:100%;height:${f(70)}px;border-radius:${f(16)}px;background:${C.sage};color:#fff;align-items:center;justify-content:center;gap:${f(10)}px;font-size:${f(24)}px;font-weight:700;box-shadow:0 14px 26px -10px rgba(47,90,69,.7)">Add line ${icon('check', f(24), '#fff', 2.8)}</span></div>
    </div></div>`;
  return { html, h: py * 2 + f(36) + f(18) + f(19) + f(54) + f(14) + f(19) + f(70), btn };
}

// A chart card that draws itself.
function chartCard(F, k, name, x, y, w, t, o = {}) {
  const r = X[name], c = card(k, r, x, y, w, { pad: 8, radius: 16, z: 1, shadow: '0 40px 80px -24px rgba(0,0,0,.6)' });
  const pl = PLOT[name], q = c.map(R(r.x + pl.r.x, r.y + pl.r.y, pl.r.w, pl.r.h));
  const t0 = t + (o.d0 == null ? 0.4 : o.d0);
  const html = c.html + F.draw(q, t0, t0 + (o.dur || 1.2), pl.mode, night(k) ? '#1F2A24' : '#FFFFFF', o.scan || C.sage);
  return { html: F.up(html, t, { dy: o.dy == null ? 70 : o.dy, z: o.z || 4, dur: 0.55 }), c };
}
const ctr = (q, W, H) => `${(q.x + q.w / 2) / W * 100}% ${(q.y + q.h / 2) / H * 100}%`;

// ---- The scenes (shared by both formats) ------------------------------------------------------

// 1 · The tablet swoops up off the table, the Dashboard on its screen.
function sceneHero(F, W, H, L0, t0, t1) {
  const P = pad('s-dashboard', R(0, 0, 2230, 0), L0.x, L0.y, L0.w, 'Dashboard', 4);
  const hero = P.map(R(20, 165, 1310, 275));
  const tabletLayer = F.layer(D.contact(L0.x + 40, L0.y + P.h - 10, L0.w - 80, 60, 0.6) + P.html,
    [[t0, { o: 1, rx: 46, s: L0.s0 || 1.22, y: L0.dy0 }], [t0 + 1.35, { rx: 0, s: 1, y: 0, e: 'out' }]], `50% ${(L0.y + P.h) / H * 100}%`, 4);
  return F.scene(library(W, H, L0.deskY) + lamp(...L0.lamp) + notebook(...L0.nb) + pen(...L0.pen) + D.mug(...L0.mug) +
    tabletLayer + sweep(F, P.screen, t0 + 1.35) +
    F.words(L0.head, t0 + 0.35, L0.headStyle, { dk: true }) +
    F.pop(glow(hero, GOLD, 6, 14, 7), t0 + 1.6, ctr(hero, W, H), { from: 1.15, z: 7 }) +
    F.pop(tile(...L0.t1, 'Left to spend', '$710', '17 days to go · $42 a day', { icon: 'cart', col: C.mintInk, size: L0.ts || 50, w: L0.tw }), t0 + 1.8, '50% 50%', { z: 10 }) +
    F.pop(tile(...L0.t2, 'Debt-free', 'Nov 2029', 'snowball or avalanche', { icon: 'target', col: C.blushInk, size: (L0.ts || 50) * 0.85, w: L0.tw }), t0 + 2.05, '50% 50%', { z: 10 }) +
    sparkle(...L0.sp, GOLD), t0, t1, { cut: t0 === 0, drift: 0.035, origin: '50% 60%' });
}

// 2 · Type one line into the Money Log, live. The row lands in the real sheet.
function sceneType(F, W, H, L0, t0, t1) {
  const view = R(0, 300, 2300, 0);
  const A = pad('s-log', view, L0.x, L0.y, L0.w, 'Money Log', 4), B = pad('a-log', view, L0.x, L0.y, L0.w, 'Money Log', 5);
  const rowQ = A.map(ROW15), t = t0 + 0.7, ec = entryCard(F, L0.cx, L0.cy, L0.cw, t, L0.cs);
  const cardMidY = L0.cy + ec.h / 2, fly = rowQ.y + rowQ.h / 2 - cardMidY, tIn = t + 2.6;
  return F.scene(library(W, H, L0.deskY, { blur: 8 }) + lamp(...L0.lamp) +
    A.html + F.fade(B.html, tIn + 0.25, { dur: 0.3, z: 5 }) +
    F.pop(glow(rowQ, C.sage, 4, 8, 7), tIn + 0.45, ctr(rowQ, W, H), { from: 1.06, z: 7 }) +
    F.tap(rowQ.x + rowQ.w * 0.12, rowQ.y + rowQ.h / 2, t0 + 0.35) +
    F.layer(ec.html, [[t, { o: 0, y: 40, s: 0.9 }], [t + 0.45, { o: 1, y: 0, s: 1, e: 'back' }], [tIn, { o: 1, y: 0, s: 1 }], [tIn + 0.45, { o: 0, y: fly, s: 0.3, e: 'inout' }]],
      `${(L0.cx + L0.cw / 2) / W * 100}% ${cardMidY / H * 100}%`, 11) +
    F.tap(ec.btn.x, ec.btn.y, t + 2.25, 13) +
    F.words(L0.head, t0 + 0.2, L0.headStyle, { dk: true }) +
    (L0.sub ? F.fade(`<div class="abs" style="${L0.subStyle}">${L0.sub}</div>`, tIn + 0.5) : ''), t0, t1, { zoomIn: 1.06, drift: 0.03, origin: '50% 70%' });
}

// 3 · The real Dashboard after that one line: before -> after.
function sceneResult(F, W, H, L0, t0, t1) {
  const view = R(0, 0, 2230, 0), A = pad('s-dashboard', view, L0.x, L0.y, L0.w, 'Dashboard', 4), B = pad('a-dashboard', view, L0.x, L0.y, L0.w, 'Dashboard', 5);
  const t = t0 + 0.75, hero = A.map(R(20, 165, 1310, 275)), every = A.map(R(470, 528, 150, 70)), nw = A.map(R(1150, 528, 140, 70));
  const c = F.count(t + 0.05, t + 0.9, 710, 623);
  const g = (q, col, d) => F.pop(glow(q, col, 5, 10, 7), t + d, ctr(q, W, H), { from: 1.2, z: 7 });
  return F.scene(library(W, H, L0.deskY, { blur: 8 }) + lamp(...L0.lamp) +
    A.html + F.fade(B.html, t, { dur: 0.25, z: 5 }) +
    g(hero, GOLD, 0.15) + g(every, C.skyInk, 0.5) + g(nw, C.mintInk, 0.7) +
    F.pop(tile(...L0.big, 'Left to spend in January', `<span id="${c}">$710</span>`, '<b style="color:#8E3B55">− $86.40</b> · Weekly shop, just now', { icon: 'cart', col: C.mintInk, size: L0.bs, w: L0.bw, ls: 14, ss: 17 }), t - 0.1, '50% 50%', { z: 10 }) +
    F.up(row(L0.chipsY, chip('line', 'Everyday money $1,435', 3) + chip('bell', 'Lowest ahead $900', 4) + chip('chart', 'Charts redrawn', 0), 12, 30), t + 1.0, { dy: 30, z: 10 }) +
    F.words(L0.head, t0 + 0.15, L0.headStyle, { dk: true }), t0, t1, { zoomIn: 1.05, drift: 0.03 });
}

// 4 · The month's charts draw themselves (with the new line in them).
function sceneCharts(F, W, H, L0, t0, t1) {
  let h = '';
  L0.cards.forEach(([name, x, y, w, d], i) => { h += chartCard(F, 'a-jan', name, x, y, w, t0 + 0.2 + i * 0.18, { d0: d }).html; });
  return F.scene(library(W, H, L0.deskY, { blur: 10, dim: true }) +
    F.words(L0.head, t0 + 0.1, L0.headStyle, { dk: true }) +
    F.fade(`<div class="abs" style="${L0.subStyle}">${L0.sub}</div>`, t0 + 0.5) + h +
    (L0.chipsY ? F.up(row(L0.chipsY, chip('donut', 'Where it goes', 0, true) + chip('chart', 'Budget vs spent', 0, true) + chip('line', 'Money, day by day', 0, true), 14), t0 + 1.6, { dy: 24 }) : ''), t0, t1, { drift: 0.025 });
}

// 5 · Two themes on the tablet.
function sceneThemes(F, W, H, L0, t0, t1) {
  const A = pad('s-jan', R(0, 0, 2632, 0), L0.x, L0.y, L0.w, 'Jan', 4), B = pad('n-jan', R(0, 0, 2632, 0), L0.x, L0.y, L0.w, 'Jan', 5);
  return F.scene(library(W, H, L0.deskY, { blur: 8 }) + lamp(...L0.lamp) +
    D.contact(L0.x + 40, L0.y + A.h - 10, L0.w - 80, 60, 0.6) + A.html +
    F.layer(B.html, [[t0 + 0.7, { o: 1, cl: 100 }], [t0 + 1.4, { cl: 0, e: 'inout' }]], '50% 50%', 5) +
    F.words(L0.head, t0 + 0.1, L0.headStyle, { dk: true }) +
    F.up(row(L0.chipsY, `<span class="chip" style="background:#fff;font-size:${L0.cf}px;padding:12px 22px"><i style="width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,${C.sageSoft} 50%,${C.sage} 50%)"></i>Sage</span>
      <span class="chip" style="background:${C.night};color:#fff;font-size:${L0.cf}px;padding:12px 22px;box-shadow:0 0 0 1.5px rgba(255,255,255,.25)"><i style="width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,${C.night2} 50%,${GLOW} 50%)"></i>Night</span>`, 16), t0 + 0.4, { dy: 24 }), t0, t1, { drift: 0.03 });
}

// 6 · End card.
function sceneEnd(F, W, H, L0, t0, t1) {
  return F.scene(library(W, H, L0.deskY, { blur: 12, dim: true }) +
    `<div class="abs" style="inset:0;z-index:1;background:radial-gradient(ellipse at 50% 45%,rgba(19,28,23,.55),rgba(19,28,23,.85))"></div>` +
    F.pop(`<div class="abs" style="left:0;right:0;top:${L0.logoY}px;display:flex;justify-content:center;z-index:9"><img src="${K.LOGO}" style="width:${L0.logoW}px;filter:drop-shadow(0 8px 20px rgba(0,0,0,.5))"></div>`, t0 + 0.05, `50% ${L0.logoY / H * 100}%`) +
    F.words('Set-It-Once Budget <em>2027</em>', t0 + 0.15, L0.titleStyle, { dk: true, step: 0.06 }) +
    F.fade(`<div class="abs" style="${L0.subStyle}">${L0.sub}</div>`, t0 + 0.4) +
    F.up(row(L0.chipsY, chip('sheet', 'Google Sheets + Excel', 0, true) + chip('chart', '13 auto charts', 0, true) + chip('brain', 'ADHD-friendly', 0, true) + chip('download', 'Instant download', 0, true), 12, L0.side), t0 + 0.5, { dy: 30 }) +
    F.fade(small(L0.foot, L0.footY, GLOW, L0.footSize), t0 + 0.75) +
    sparkle(...L0.sp1, GOLD) + sparkle(...L0.sp2, GLOW), t0, t1, { hold: true, drift: 0.02 });
}

// ---- Etsy video: 15 s, 4:3 --------------------------------------------------------------
function etsyFilm() {
  const W = 1500, H = 1125, F = new Film(W, H);
  const head = (top, size = 66) => `left:60px;right:60px;top:${top}px;text-align:center;${H2(size)}`;
  const lampL = [40, 720, 0.95];
  let h = '';
  h += sceneHero(F, W, H, {
    x: 290, y: 235, w: 920, deskY: 640, dy0: 160, lamp: lampL, nb: [1130, 800, 330, -8], pen: [1150, 1050, 260, 14], mug: [70, 1060, 1.1],
    head: 'Your whole 2027, <em>on one screen</em>.', headStyle: head(70, 70),
    t1: [1130, 330], t2: [60, 470], tw: 330, ts: 46, sp: [1440, 230, 24]
  }, 0, 3.4);
  h += sceneType(F, W, H, {
    x: 120, y: 190, w: 1260, deskY: 640, lamp: lampL, cx: 330, cy: 430, cw: 840, cs: 1,
    head: 'Type one line. <em>10 seconds.</em>', headStyle: head(60, 70),
    sub: '', subStyle: `left:0;right:0;top:150px;text-align:center;font-family:Hand,cursive;font-size:40px;color:${WARM};z-index:9;text-shadow:0 2px 14px rgba(0,0,0,.6)`
  }, 3.25, 7.9);
  h += sceneResult(F, W, H, {
    x: 90, y: 190, w: 1060, deskY: 640, lamp: [1290, 700, 0.9],
    big: [1010, 300], bw: 440, bs: 76, chipsY: 1040,
    head: 'Everything <em>updates by itself</em>.', headStyle: head(60, 70)
  }, 7.75, 11.2);
  h += sceneCharts(F, W, H, {
    deskY: 900, head: 'Your charts <em>draw themselves</em>.', headStyle: head(130, 74),
    sub: 'The real January tab, with the line you just typed', subStyle: `left:0;right:0;top:240px;text-align:center;font-size:24px;font-weight:600;color:#E9DCC6;z-index:9`,
    cards: [['janDonut', 45, 400, 455, 0.35], ['janBar', 522, 400, 455, 0.6], ['janLine', 1000, 400, 455, 0.85]], chipsY: 860
  }, 11.05, 13.6);
  h += sceneEnd(F, W, H, {
    deskY: 900, logoY: 200, logoW: 84, titleStyle: head(300, 100), side: 0,
    sub: 'Set it once. Watch your whole year fill in.', subStyle: `left:0;right:0;top:440px;text-align:center;font-size:30px;font-weight:600;color:#E9DCC6;z-index:9`,
    chipsY: 540, foot: 'QUIETWINSMONEY · INSTANT DOWNLOAD', footY: 680, footSize: 22, sp1: [330, 250, 30], sp2: [1160, 640, 24]
  }, 13.45, 15);
  return { F, W, H, html: h, T: 15, out: 'etsy-listing-video.mp4', scale: 0.96 };
}

// ---- Social video: 20 s, 9:16 -------------------------------------------------------------
function socialFilm() {
  const W = 1080, H = 1920, F = new Film(W, H);
  const head = (top, size = 92) => `left:50px;right:50px;top:${top}px;text-align:center;${H2(size)}`;
  const lampL = [-40, 1260, 1.1];
  let h = '';
  h += sceneHero(F, W, H, {
    x: 40, y: 640, w: 1000, deskY: 1080, dy0: 200, s0: 1.04, lamp: lampL, nb: [600, 1480, 420, -6], pen: [120, 1820, 300, 12], mug: [800, 1900, 1.3],
    head: 'Your whole 2027,<br><em>on one screen</em>.', headStyle: head(240, 96),
    t1: [60, 1420], t2: [560, 1420], tw: 430, ts: 52, sp: [960, 560, 30]
  }, 0, 3.6);
  h += sceneType(F, W, H, {
    x: 20, y: 470, w: 1040, deskY: 1080, lamp: lampL, cx: 60, cy: 1330, cw: 960, cs: 1.1,
    head: 'Type one line.<br><em>10 seconds.</em>', headStyle: head(170, 92),
    sub: 'it lands in your Money Log ↑', subStyle: `left:0;right:0;top:1760px;text-align:center;font-family:Hand,cursive;font-size:54px;color:${WARM};z-index:9;text-shadow:0 2px 14px rgba(0,0,0,.6)`
  }, 3.45, 8.9);
  h += sceneResult(F, W, H, {
    x: 20, y: 470, w: 1040, deskY: 1080, lamp: lampL,
    big: [190, 1330], bw: 700, bs: 110, chipsY: 1640,
    head: 'Everything<br><em>updates by itself</em>.', headStyle: head(170, 92)
  }, 8.75, 12.6);
  h += sceneCharts(F, W, H, {
    deskY: 1500, head: 'Your charts<br><em>draw themselves</em>.', headStyle: head(200, 96),
    sub: 'The real January tab, with the line you just typed', subStyle: `left:60px;right:60px;top:430px;text-align:center;font-size:32px;font-weight:600;color:#E9DCC6;line-height:1.35;z-index:9`,
    cards: [['janDonut', 45, 560, 485, 0.35], ['janBar', 550, 560, 485, 0.6], ['janLine', 45, 1000, 990, 0.85]]
  }, 12.45, 15.8);
  h += sceneThemes(F, W, H, {
    x: 40, y: 640, w: 1000, deskY: 1080, lamp: lampL, head: '2 calm <em>themes</em>.', headStyle: head(300, 110), chipsY: 1480, cf: 30
  }, 15.65, 17.9);
  h += sceneEnd(F, W, H, {
    deskY: 1500, logoY: 480, logoW: 110, titleStyle: head(640, 116), side: 80,
    sub: 'Set it once.<br>Watch your whole year fill in.', subStyle: `left:80px;right:80px;top:940px;text-align:center;font-size:38px;font-weight:600;color:#E9DCC6;line-height:1.35;z-index:9`,
    chipsY: 1110, foot: 'FIND IT ON ETSY<br><span style="color:#fff;letter-spacing:6px">QUIETWINSMONEY</span>', footY: 1420, footSize: 30, sp1: [160, 420, 34], sp2: [890, 1340, 26]
  }, 17.75, 20);
  return { F, W, H, html: h, T: 20, out: 'social-vertical-video.mp4', scale: 1 };
}

// ---- Render ---------------------------------------------------------------------------------
const CSS_V = `.wd em{font-style:italic;background:linear-gradient(180deg,transparent 60%,rgba(217,154,43,.55) 60%,rgba(217,154,43,.55) 90%,transparent 90%);padding:0 .06em}
.wd.dk em{color:${WARM}}`;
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
