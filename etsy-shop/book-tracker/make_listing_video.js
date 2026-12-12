/*
 * make_listing_video.js: the Etsy listing video for the Cozy Library Book Tracker (no sound, H.264 MP4).
 *
 *   node make_listing_video.js                 (render)
 *   node make_listing_video.js --stills 1,4,8  (still frames for checking, into STILLS or listing-videos/)
 *
 * Output: listing-videos/etsy-listing-video.mp4  15 s, 1440 x 1080 (4:3).
 *
 * The story, filmed "POV": a girl curled up in bed in the evening, the tablet on her lap. Her left
 * hand holds it, her right finger scrolls the bookshelves, taps to the Cover Gallery, lets the TBR
 * jar pick her next read and checks her Dashboard. Every screen is a real render of the spreadsheet
 * (mockup-shots/). The room, the hands and the tablet are drawn in CSS and SVG. No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

process.env.SHOTS = path.join(__dirname, 'mockup-shots');
const L = require('../product-3/listing-kit.js');
const { C, S, R, K, page, glow, sparkle, tablet } = L;
const { D } = require('./make_decor.js');

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30;
const W = 1500, H = 1125;
const PL = '#6F4FA0', PLsoft = '#ECE4F8', ROSE = '#A3506B', PINK = '#F6B8CB', GOLD = '#F2C77A', WARM = '#FFE2B8';

// ---- A small keyframe runtime (same idea as product 3's video) ---------------------------
// Keyframes: [t, {o, x, y, s, r}], e = ease into this key. Any element with an id can have keys.
class Film {
  constructor() { this.k = {}; this.n = 0; }
  id(p = 'l') { return p + (this.n++); }
  key(id, list) { (this.k[id] = this.k[id] || []).push(...list); return id; }
  layer(html, list, origin = '50% 50%', z = 1) {
    const id = this.id();
    this.key(id, list);
    return `<div id="${id}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:${origin};z-index:${z};opacity:0">${html}</div>`;
  }
  fade(html, t, o = {}) {
    return this.layer(html, [[t, { o: 0 }], [t + (o.dur || 0.4), { o: 1, e: 'inout' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z);
  }
  pop(html, t, origin, o = {}) {
    return this.layer(html, [[t, { o: 0, s: o.from || 0.5 }], [t + (o.dur || 0.5), { o: 1, s: 1, e: 'back' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], origin, o.z);
  }
  up(html, t, o = {}) {
    return this.layer(html, [[t, { o: 0, y: o.dy == null ? 40 : o.dy }], [t + (o.dur || 0.6), { o: 1, y: 0, e: 'out' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z);
  }
  // Headline, word by word. <em>…</em> words get the pink italic.
  words(text, t, style, o = {}) {
    let i = 0, em = false;
    const html = text.split(/(\s+|<br>)/).map((w) => {
      if (!w || /^\s+$/.test(w) || w === '<br>') return w;
      if (w.includes('<em>')) em = true;
      const bare = w.replace(/<\/?em>/g, ''), inEm = em;
      if (w.includes('</em>')) em = false;
      const id = this.id('w'), t0 = t + i * (o.step || 0.07);
      this.key(id, [[t0, { o: 0, y: 40, r: 3 }], [t0 + 0.5, { o: 1, y: 0, r: 0, e: 'out' }]]);
      i++;
      return `<span id="${id}" style="display:inline-block;opacity:0;transform-origin:0 100%">${inEm ? `<em>${bare}</em>` : bare}</span>`;
    }).join('');
    return `<div class="abs wd" style="${style}">${html}</div>`;
  }
  // Ripple where the finger touches the glass.
  tap(x, y, t, z = 30) {
    const a = this.id('p'), b = this.id('p');
    this.key(a, [[t, { o: 0, s: 0.4 }], [t + 0.12, { o: 0.55, s: 1, e: 'out' }], [t + 0.5, { o: 0, s: 1.3, e: 'inout' }]]);
    this.key(b, [[t + 0.05, { o: 0.8, s: 0.3 }], [t + 0.6, { o: 0, s: 2, e: 'out' }]]);
    return `<div class="abs" style="left:${x - 34}px;top:${y - 34}px;width:68px;height:68px;z-index:${z};pointer-events:none">
      <i id="${b}" style="position:absolute;inset:0;border-radius:50%;border:3px solid rgba(111,79,160,.65);opacity:0"></i>
      <i id="${a}" style="position:absolute;inset:14px;border-radius:50%;background:rgba(111,79,160,.28);opacity:0"></i></div>`;
  }
  json() {
    for (const l of Object.values(this.k)) l.sort((a, b) => a[0] - b[0]);
    return JSON.stringify({ k: this.k });
  }
}

const RUNTIME = `
const E = { lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  back: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
const D0 = { o: 1, x: 0, y: 0, s: 1, r: 0 };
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
window.render = (t) => {
  for (const id in DATA.k) {
    const el = $(id), k = DATA.k[id];
    el.style.opacity = val(k, 'o', t);
    el.style.transform = 'translate(' + val(k, 'x', t) + 'px,' + val(k, 'y', t) + 'px) scale(' + val(k, 's', t) + ') rotate(' + val(k, 'r', t) + 'deg)';
  }
};`;

// ---- The bedroom, evening (CSS + our decor SVGs) -------------------------------------------
const deco = (name, x, y, h, css = '') => `<svg class="abs" style="left:${x - h * 0.4}px;top:${y - h}px;${css}" width="${h * 0.8}" height="${h}" viewBox="0 0 240 300">${D[name]}</svg>`;
function lights(F) {
  // A string of fairy lights hanging across the top, soft focus.
  const pts = [];
  for (let i = 0; i <= 16; i++) { const x = -40 + i * 98; pts.push([x, 70 + 46 * Math.sin((i / 16) * Math.PI) + (i % 2) * 6]); }
  const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
  let bulbs = '';
  pts.forEach(([x, y], i) => {
    const id = F.id('b'), ph = (i * 0.37) % 1.3;
    F.key(id, [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c * 2 + ph, { o: c % 2 ? 0.7 : 1, e: 'sine' }]));
    bulbs += `<i id="${id}" class="abs" style="left:${x - 34}px;top:${y - 22}px;width:68px;height:68px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,190,.95),rgba(255,196,120,.55) 35%,rgba(255,180,100,0));filter:blur(3px)"></i>`;
  });
  return `<svg class="abs" style="left:0;top:0;filter:blur(2px)" width="${W}" height="240"><path d="${d}" fill="none" stroke="rgba(40,26,24,.7)" stroke-width="3"/></svg>${bulbs}`;
}
function steam(F, x, y) {
  let h = '';
  [0, 1, 2].forEach((j) => {
    const id = F.id('st'), keys = [];
    for (let c = 0; c < 6; c++) {
      const t0 = c * 2.6 + j * 0.85;
      keys.push([t0, { o: 0, y: 0, s: 0.9 }], [t0 + 1, { o: 0.55, y: -40, s: 1, e: 'sine' }], [t0 + 2.5, { o: 0, y: -110, s: 1.15, e: 'sine' }]);
    }
    F.key(id, keys);
    h += `<svg id="${id}" class="abs" style="left:${x - 30 + j * 22}px;top:${y - 120}px;filter:blur(4px);opacity:0" width="60" height="140" viewBox="0 0 60 140">
      <path d="M30 136 C10 110 50 90 30 66 C12 44 46 26 30 4" fill="none" stroke="rgba(255,248,240,.75)" stroke-width="9" stroke-linecap="round"/></svg>`;
  });
  return h;
}
function bedroom(F) {
  return `<div class="abs" style="inset:0;z-index:0;background:
      radial-gradient(900px 620px at 12% -8%, rgba(255,196,140,.45), transparent 70%),
      radial-gradient(700px 600px at 100% 30%, rgba(196,150,220,.25), transparent 70%),
      linear-gradient(180deg,#3E2C33 0%,#4A343B 35%,#5A3F45 100%)"></div>
    <div class="abs" style="left:0;top:0;width:${W}px;height:${H}px;z-index:0;overflow:hidden">
      <!-- duvet: soft folds in blush -->
      <div class="abs" style="left:-120px;top:300px;width:${W + 240}px;height:${H}px;border-radius:46% 54% 0 0 / 120px 140px 0 0;
        background:radial-gradient(600px 300px at 18% 30%,#EBCACD,transparent 70%),radial-gradient(700px 380px at 80% 40%,#E4BEC4,transparent 70%),linear-gradient(180deg,#D9AEB4,#C9979F 60%,#B78690);filter:blur(1.5px)"></div>
      ${[[-60, 420, 620, -8], [860, 380, 760, 6], [300, 560, 900, -3]].map(([x, y, w, r]) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:120px;border-radius:50%;
        background:radial-gradient(closest-side,rgba(120,70,80,.28),rgba(120,70,80,0));transform:rotate(${r}deg);filter:blur(14px)"></div>`).join('')}
      ${[[40, 470, 520, -6], [930, 440, 600, 5]].map(([x, y, w, r]) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:70px;border-radius:50%;
        background:radial-gradient(closest-side,rgba(255,236,236,.5),rgba(255,236,236,0));transform:rotate(${r}deg);filter:blur(10px)"></div>`).join('')}
      <!-- an open book on the duvet, left -->
      <div class="abs" style="left:-70px;top:470px;width:300px;height:190px;transform:rotate(-14deg);filter:blur(2.5px) drop-shadow(0 18px 18px rgba(60,30,40,.35));display:flex;gap:3px">
        <i style="flex:1;border-radius:10px 2px 2px 10px;background:repeating-linear-gradient(180deg,#FBF4EA 0 13px,#E9DDD0 13px 15px)"></i>
        <i style="flex:1;border-radius:2px 10px 10px 2px;background:repeating-linear-gradient(180deg,#FBF4EA 0 13px,#E9DDD0 13px 15px)"></i></div>
      <!-- mug of tea, right, with steam -->
      ${deco('mug', 1380, 640, 230, 'filter:blur(1.5px) drop-shadow(0 20px 20px rgba(50,25,30,.45))')}
      ${steam(F, 1372, 470)}
      <!-- candle and a plant far back -->
      ${deco('candle', 1300, 300, 150, 'filter:blur(5px) brightness(1.1)')}
      <i class="abs" style="left:1210px;top:120px;width:200px;height:200px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,200,120,.5),rgba(255,200,120,0));filter:blur(8px)"></i>
      ${deco('plant', 130, 330, 200, 'filter:blur(6px) brightness(.85)')}
      ${lights(F)}
      <!-- knit blanket over her lap -->
      <div class="abs" style="left:-40px;top:930px;width:${W + 80}px;height:260px;border-radius:50% 50% 0 0 / 60px 60px 0 0;
        background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 34px,rgba(120,90,80,.10) 34px 38px),
        repeating-linear-gradient(60deg,#EFE3D6 0 14px,#E3D3C3 14px 18px),#EADCCD;box-shadow:0 -20px 40px rgba(40,20,25,.35)"></div>
    </div>
    <div class="abs" style="inset:0;z-index:0;background:radial-gradient(ellipse at 50% 55%,transparent 55%,rgba(25,14,18,.55))"></div>`;
}

// ---- Her hands (SVG) ------------------------------------------------------------------------
const SKIN = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7D7C2"/><stop offset=".55" stop-color="#EEC2A6"/><stop offset="1" stop-color="#DDA68A"/></linearGradient>`;
const NAIL = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7A3B8"/><stop offset="1" stop-color="#C66F8C"/></linearGradient>`;
const KNIT = (id) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#C7B3E6"/><rect x="0" width="5" height="14" fill="#B9A2DE"/></pattern>`;
const LINE = 'stroke="#C98F76" stroke-width="2" stroke-linejoin="round"';

// Right hand pointing up, the back of the hand seen from above. Fingertip at (118, 10). 260 x 600 units.
const FT = { x: 118, y: 10 };
function pointHand() {
  return `<svg width="260" height="600" viewBox="0 0 260 600" style="overflow:visible">
    <defs>${SKIN('skR')}${NAIL('nlR')}${KNIT('knR')}
      <filter id="shR" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter></defs>
    <!-- soft shadow on the glass -->
    <path d="M110 40 L150 260 L250 300 L250 600 L120 600 L96 280 Z" fill="rgba(40,20,30,.28)" filter="url(#shR)" transform="translate(26 30)"/>
    <!-- back of the hand + wrist -->
    <path d="M90 246 C120 238 200 246 238 266 C252 320 246 380 230 420 C218 452 206 470 200 600 L104 600 C102 500 92 460 84 410 C76 360 78 296 90 246 Z" fill="url(#skR)" ${LINE}/>
    <!-- tendons -->
    <path d="M120 300 C126 340 128 380 130 420 M150 296 C156 336 160 376 162 414 M178 300 C184 336 188 370 190 404" stroke="#DFA88D" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
    <!-- curled fingers: middle, ring, little -->
    <rect x="138" y="232" width="44" height="96" rx="21" fill="url(#skR)" ${LINE}/>
    <rect x="176" y="248" width="40" height="88" rx="19" fill="url(#skR)" ${LINE}/>
    <rect x="208" y="268" width="34" height="76" rx="16" fill="url(#skR)" ${LINE}/>
    <path d="M146 250 q14 -6 28 0 M184 264 q12 -5 24 0 M214 284 q10 -4 20 0" stroke="#D29A80" stroke-width="2.5" fill="none" opacity=".7"/>
    <!-- index finger -->
    <path d="M97 46 C97 12 106 6 118 6 C130 6 139 12 139 46 L143 262 C130 270 106 270 92 262 Z" fill="url(#skR)" ${LINE}/>
    <path d="M102 128 q16 6 32 0 M100 194 q18 7 36 0" stroke="#D29A80" stroke-width="2.5" fill="none" opacity=".75"/>
    <path d="M104 46 C104 20 110 14 118 14 C126 14 132 20 132 46 L131 66 C123 71 113 71 105 66 Z" fill="url(#nlR)"/>
    <path d="M110 24 C112 19 116 18 120 18" stroke="rgba(255,255,255,.7)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- thumb, tucked along the side -->
    <path d="M96 352 C70 344 56 312 56 282 C56 262 70 254 82 260 C94 266 96 290 104 306 C110 318 116 326 118 336 Z" fill="url(#skR)" ${LINE}/>
    <path d="M60 280 C60 266 68 262 76 266 C82 270 82 282 78 290 C72 294 62 292 60 280 Z" fill="url(#nlR)" opacity=".95"/>
    <!-- cardigan sleeve -->
    <path d="M78 470 C120 456 196 456 236 470 L250 600 L64 600 Z" fill="url(#knR)"/>
    <path d="M78 470 C120 456 196 456 236 470 L238 492 C196 478 120 478 76 492 Z" fill="#D6C6EF"/>
    <path d="M70 470 C120 452 196 452 240 468" stroke="rgba(80,60,120,.25)" stroke-width="4" fill="none"/></svg>`;
}

// Left hand holding the tablet's left edge: thumb on the bezel. The edge is at x = 200 units. 300 x 560.
function holdHand() {
  return `<svg width="300" height="560" viewBox="0 0 300 560" style="overflow:visible">
    <defs>${SKIN('skL')}${NAIL('nlL')}${KNIT('knL')}
      <filter id="shL" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs>
    <path d="M206 300 C230 292 256 290 270 300 C276 312 266 326 250 334 C236 342 222 350 210 356 Z" fill="rgba(30,15,20,.35)" filter="url(#shL)" transform="translate(8 14)"/>
    <!-- side of the hand, gripping the edge -->
    <path d="M206 212 C170 206 132 232 120 286 C110 336 114 392 98 446 L66 560 L196 560 C194 500 198 446 206 400 Z" fill="url(#skL)" ${LINE}/>
    <path d="M206 212 C214 214 218 226 210 236" fill="none" ${LINE}/>
    <path d="M150 300 C146 330 146 360 140 392" stroke="#DFA88D" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>
    <!-- thumb on the bezel -->
    <path d="M178 312 C196 296 226 286 250 288 C268 290 274 306 264 320 C252 334 226 340 206 354 C194 362 180 356 176 340 Z" fill="url(#skL)" ${LINE}/>
    <path d="M236 292 C248 288 262 290 266 300 C268 310 262 318 250 320 C240 318 234 304 236 292 Z" fill="url(#nlL)"/>
    <path d="M244 295 C250 293 256 293 260 296" stroke="rgba(255,255,255,.7)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M196 312 q-6 18 2 34" stroke="#D29A80" stroke-width="2.5" fill="none" opacity=".7"/>
    <!-- sleeve -->
    <path d="M20 452 C80 430 160 432 222 462 L236 560 L0 560 L0 470 Z" fill="url(#knL)"/>
    <path d="M20 452 C80 430 160 432 222 462 L224 486 C162 456 82 456 18 478 Z" fill="#D6C6EF"/></svg>`;
}

// ---- The tablet and its screens ----------------------------------------------------------
const TABS = ['Start Here', 'Dashboard', 'Library', 'Shelves', 'Gallery', 'Book Page', 'Series', 'TBR & Wishlist', 'Reading Habit', 'Challenge'];
const TB = 42, BB = 48;   // header and tab bar heights on the screen (canvas px)
function tabGeom(scr) {
  let x = scr.x + 10;
  return TABS.map((n) => { const w = 22 + n.length * 8.4, g = { n, x, w, cx: x + w / 2, cy: scr.y + scr.h - BB / 2 }; x += w + 2; return g; });
}
// A screen showing shot k from shot-y vy (full width). sid = id of the scrolling picture.
function screen(F, k, vy, scr, tab, z) {
  const sh = S[k], sc = scr.w / sh.w, ch = scr.h - TB - BB, sid = F.id('sc');
  const tabs = tabGeom(scr).map((g, i) => {
    const col = i % 2 ? ROSE : PL, on = g.n === tab;
    return `<span style="position:absolute;left:${g.x - scr.x}px;top:0;width:${g.w}px;height:100%;display:flex;align-items:center;justify-content:center;
      font-size:15px;white-space:nowrap;${on ? `background:#fff;color:${col};font-weight:700;border-bottom:4px solid ${col}` : `color:#6E6670;font-weight:500;border-bottom:4px solid ${col}38`}">${g.n}</span>`;
  }).join('');
  const html = `<div class="abs" style="left:${scr.x}px;top:${scr.y}px;width:${scr.w}px;height:${scr.h}px;overflow:hidden;border-radius:16px;background:#fff;font-family:Inter,sans-serif;z-index:${z}">
    <div style="height:${TB}px;display:flex;align-items:center;gap:10px;padding:0 16px;border-bottom:1px solid #EEE6EA">
      <span style="width:24px;height:24px;border-radius:7px;background:${PL};display:grid;place-items:center">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg></span>
      <b style="font-size:16px;font-weight:600;color:${C.ink};white-space:nowrap">Cozy Library Book Tracker</b>
      <span style="font-size:13px;color:#9A929C">· Saved</span>
      <span style="margin-left:auto;display:flex;gap:8px"><i style="width:64px;height:22px;border-radius:11px;background:${PLsoft}"></i><i style="width:22px;height:22px;border-radius:50%;background:#EEE6EA"></i></span></div>
    <div style="position:absolute;left:0;top:${TB}px;width:${scr.w}px;height:${ch}px;overflow:hidden;background:#FBF4F2">
      <img id="${sid}" src="${sh.src}" style="position:absolute;left:0;top:${-vy * sc}px;width:${scr.w}px"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:${BB}px;background:#F6F1F4;border-top:1px solid #EEE6EA">${tabs}</div></div>`;
  // Shot px -> canvas, given how far the picture has scrolled (dy, in shot px).
  const map = (q, dy = 0) => ({ x: scr.x + q.x * sc, y: scr.y + TB + (q.y - vy - dy) * sc, w: q.w * sc, h: q.h * sc });
  const scroll = (t0, t1, dy) => F.key(sid, [[t0, { y: 0 }], [t1, { y: -dy * sc, e: 'inout' }]]);
  return { html, map, scroll, sc, ch };
}

// ---- The film ------------------------------------------------------------------------------
function film() {
  const F = new Film();
  const tb = tablet(230, 250, 1040, () => '', { z: 3 });
  const scr = tb.screen, tabs = Object.fromEntries(tabGeom(scr).map((g) => [g.n, g]));

  // Screens, in order. Each new one fades in over the last as the finger taps its tab.
  const sShelf = screen(F, 'b-shelves', 225, scr, 'Shelves', 4);
  const sGal = screen(F, 'b-gallery', 160, scr, 'Gallery', 5);
  const sTbr = screen(F, 'b-tbr', 100, scr, 'TBR & Wishlist', 6);
  const sDash = screen(F, 'b-dashboard', 60, scr, 'Dashboard', 7);
  const T = { gal: 3.75, tbr: 6.85, dash: 10.15 };
  sShelf.scroll(1.55, 2.75, 760);
  sGal.scroll(4.75, 5.85, 820);
  sDash.scroll(11.2, 12.4, 640);

  // The TBR jar picks: the result fades out and back in, then glows.
  const jarCell = sTbr.map(R(430, 440, 230, 50)), result = sTbr.map(R(860, 290, 1700, 500));
  const pick = 8.15;
  const shuffle = F.layer(`<div class="abs" style="left:${result.x}px;top:${result.y}px;width:${result.w}px;height:${result.h}px;background:#FBF4F2;z-index:6"></div>`,
    [[pick, { o: 0 }], [pick + 0.12, { o: 1 }], [pick + 0.55, { o: 1 }], [pick + 0.85, { o: 0 }]], '50% 50%', 6);
  const kpi = sDash.map(R(20, 160, 245, 175));

  // Finger path: [t, x, y] waypoints (fingertip, canvas px). Press = a tap at that waypoint.
  const home = { x: 1290, y: 1300 };
  const pts = [
    [0, 1290, 1300], [1.0, 1290, 1300], [1.45, 860, 880, 'land'], [2.75, 840, 560], [3.1, 1000, 760],
    [3.62, tabs.Gallery.cx, tabs.Gallery.cy, 'tap'], [4.3, 900, 860], [4.7, 880, 900, 'land'], [5.85, 860, 600], [6.2, 1050, 780],
    [6.72, tabs['TBR & Wishlist'].cx, tabs['TBR & Wishlist'].cy, 'tap'], [7.5, 700, 640], [8.02, jarCell.x + jarCell.w / 2, jarCell.y + jarCell.h / 2, 'tap'], [8.8, 1150, 900],
    [9.9, tabs.Dashboard.cx, tabs.Dashboard.cy, 'tap'], [10.6, 1050, 960], [11.1, 900, 900, 'land'], [12.4, 880, 600], [13.0, 1290, 1300]
  ];
  const keys = [], taps = [];
  pts.forEach(([t, x, y, a], i) => {
    const r = -24 + (x - 900) / 60;
    keys.push([t, { x: x - home.x, y: y - home.y, r, s: 1, e: i ? 'inout' : 'lin' }]);
    if (a === 'tap') { keys.push([t + 0.08, { s: 0.95, e: 'out' }], [t + 0.22, { s: 1, e: 'out' }]); taps.push(F.tap(x, y, t + 0.06)); }
    if (a === 'land') { keys.push([t + 0.08, { s: 0.96, e: 'out' }]); taps.push(F.tap(x, y, t + 0.04)); }
    if (pts[i - 1] && pts[i - 1][3] === 'land') keys.push([t + 0.12, { s: 1, e: 'out' }]);
  });
  const hs = 1.25, hid = F.id('h');
  F.key(hid, keys);
  const finger = `<div id="${hid}" class="abs" style="left:${home.x - FT.x * hs}px;top:${home.y - FT.y * hs}px;width:${260 * hs}px;height:${600 * hs}px;
      transform-origin:${FT.x * hs}px ${FT.y * hs}px;z-index:40">
    <div style="transform:scale(${hs});transform-origin:0 0">${pointHand()}</div></div>`;
  const hold = `<div class="abs" style="left:${230 - 200 * 1.15 + 34}px;top:${560 - 300 * 1.15 + 150}px;z-index:35;transform:scale(1.15);transform-origin:0 0">${holdHand()}</div>`;

  // Headlines, one per beat.
  const hl = (text, t0, t1) => F.layer(F.words(text, t0, `left:40px;right:40px;top:58px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:64px;color:#fff;letter-spacing:-1.6px;line-height:1.05;text-shadow:0 4px 30px rgba(20,8,14,.6)`),
    [[t0, { o: 1 }], [t1, { o: 1 }], [t1 + 0.3, { o: 0, e: 'inout' }]], '50% 10%', 20);
  const sub = (text, t0, t1) => F.layer(`<div class="abs" style="left:0;right:0;top:146px;text-align:center;font-family:Hand,cursive;font-size:38px;color:${WARM};z-index:20;text-shadow:0 2px 14px rgba(20,8,14,.7)">${text}</div>`,
    [[t0, { o: 0, y: 14 }], [t0 + 0.5, { o: 1, y: 0, e: 'out' }], [t1, { o: 1 }], [t1 + 0.3, { o: 0, e: 'inout' }]], '50% 15%', 20);

  // Everything on her lap sways a little, like a real hand-held shot.
  const sway = [];
  for (let i = 0; i <= 8; i++) sway.push([i * 1.75, { x: [0, 3, -2, 4, -3, 2, -4, 1, 0][i], y: [0, -3, 2, -2, 3, -1, 2, -3, 0][i], r: [0, 0.25, -0.2, 0.15, -0.25, 0.2, -0.1, 0.2, 0][i], e: 'sine' }]);
  const lap = F.layer(
    L.D.contact(300, 990, 900, 70, 0.55) + tb.html +
    F.layer(sShelf.html, [[0, { o: 1 }]], '50% 50%', 4) +
    F.layer(sGal.html, [[T.gal, { o: 0 }], [T.gal + 0.15, { o: 1, e: 'lin' }]], '50% 50%', 5) +
    F.layer(sTbr.html, [[T.tbr, { o: 0 }], [T.tbr + 0.15, { o: 1, e: 'lin' }]], '50% 50%', 6) + shuffle +
    F.pop(glow(result, PL, 6, 14, 8), pick + 0.85, `${(result.x + result.w / 2) / W * 100}% ${(result.y + result.h / 2) / H * 100}%`, { from: 1.12, z: 8, out: 9.75 }) +
    F.pop(`<div class="abs" style="left:${result.x + result.w - 40}px;top:${result.y - 30}px;z-index:9">${sparkle(0, 0, 30, GOLD)}</div>`, pick + 1.0, '50% 50%', { z: 9, out: 9.75 }) +
    F.layer(sDash.html, [[T.dash, { o: 0 }], [T.dash + 0.15, { o: 1, e: 'lin' }]], '50% 50%', 7) +
    F.pop(glow(kpi, ROSE, 5, 14, 8), T.dash + 0.45, `${(kpi.x + kpi.w / 2) / W * 100}% ${(kpi.y + kpi.h / 2) / H * 100}%`, { from: 1.15, z: 8, out: 11.1 }) +
    // screen glare
    `<div class="abs" style="left:${scr.x}px;top:${scr.y}px;width:${scr.w}px;height:${scr.h}px;border-radius:16px;z-index:12;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.16),rgba(255,255,255,0) 28%,rgba(255,255,255,0) 70%,rgba(255,255,255,.05))"></div>` +
    taps.join('') + hold + finger,
    sway, '50% 70%', 3);

  // End card.
  const endT = 12.85;
  const end = F.fade(`<div class="abs" style="inset:0;z-index:50;background:radial-gradient(ellipse at 50% 45%,rgba(40,24,34,.72),rgba(30,18,26,.92));backdrop-filter:blur(16px)"></div>`, endT, { dur: 0.5, z: 50 }) +
    F.pop(`<div class="abs" style="left:0;right:0;top:250px;display:flex;justify-content:center;z-index:51"><img src="${K.LOGO}" style="width:86px;filter:drop-shadow(0 8px 20px rgba(0,0,0,.5))"></div>`, endT + 0.15, '50% 26%', { z: 51 }) +
    F.layer(F.words('Cozy Library <em>Book Tracker</em>', endT + 0.25, `left:40px;right:40px;top:370px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:96px;color:#fff;letter-spacing:-2.4px;line-height:1.05`, { step: 0.06 }), [[endT, { o: 1 }]], '50% 50%', 52) +
    F.fade(`<div class="abs" style="left:0;right:0;top:500px;text-align:center;font-size:30px;font-weight:600;color:#EBDDE6;z-index:52">Type each book once. Your shelves fill in by themselves.</div>`, endT + 0.5, { z: 52 }) +
    F.up(`<div class="abs" style="left:0;right:0;top:590px;display:flex;justify-content:center;flex-wrap:wrap;gap:14px;z-index:52">` +
      ['Google Sheets + Excel', '13 tabs', 'Blush + Night themes', 'Instant download'].map((t) => `<span class="chip" style="font-size:21px;padding:13px 22px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.2);color:#fff">${t}</span>`).join('') + '</div>', endT + 0.65, { dy: 30, z: 52 }) +
    F.fade(`<div class="abs" style="left:0;right:0;top:730px;text-align:center;font-size:22px;font-weight:700;letter-spacing:5px;color:${PINK};z-index:52">QUIETWINSMONEY · INSTANT DOWNLOAD</div>`, endT + 0.9, { z: 52 }) +
    F.layer(sparkle(330, 330, 30, GOLD) + sparkle(1150, 690, 24, PINK), [[endT + 0.6, { o: 0 }], [endT + 1, { o: 1 }]], '50% 50%', 52);

  // The room drifts slowly (depth), slower than the lap.
  const room = F.layer(bedroom(F), [[0, { s: 1.04 }], [15, { s: 1.0, e: 'lin' }]], '50% 40%', 0);

  const html = room + lap +
    hl('POV: your books on <em>real shelves</em>', 0.3, 3.35) + sub('scroll your bookcase ↓', 1.2, 3.35) +
    hl('Every cover, <em>in one gallery</em>', 3.7, 6.5) + sub('your real covers, from the ISBN', 4.4, 6.5) +
    hl('Can\'t choose? <em>The jar picks.</em>', 6.85, 9.8) + sub('your next read, picked for you', 8.6, 9.8) +
    hl('Your reading year, <em>at a glance</em>', 10.1, 12.6) + sub('books, pages, goal and charts', 10.8, 12.6) +
    end;
  return { F, html, T: 15, out: 'etsy-listing-video.mp4', scale: 0.96 };
}

// ---- Render ---------------------------------------------------------------------------------
const CSS_V = `.wd em{font-style:italic;color:${PINK}}`;
async function open(browser, fm, scale) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const pg = await ctx.newPage();
  const tmp = path.join(__dirname, `.video-${fm.out}.html`);
  fs.writeFileSync(tmp, page(W, H, fm.html).replace('</head>', `<style>${CSS_V}</style></head>`)
    .replace('</body>', () => `<script>const DATA = ${fm.F.json()};${RUNTIME}</script></body>`));
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  await pg.waitForTimeout(300);
  fs.unlinkSync(tmp);
  return { ctx, pg };
}
async function renderFilm(browser, fm) {
  const { T, out, scale } = fm;
  const { ctx, pg } = await open(browser, fm, scale);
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
async function stills(browser, fm, times, dir) {
  const { ctx, pg } = await open(browser, fm, 0.5);
  for (const t of times) {
    await pg.evaluate((x) => window.render(x), t);
    await pg.screenshot({ path: path.join(dir, `still-${t}.jpg`), type: 'jpeg', quality: 80 });
  }
  await ctx.close();
}

(async () => {
  const args = process.argv.slice(2), si = args.indexOf('--stills');
  const browser = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true });
  const fm = film();
  if (si >= 0) await stills(browser, fm, args[si + 1].split(',').map(Number), process.env.STILLS || OUT);
  else await renderFilm(browser, fm);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
