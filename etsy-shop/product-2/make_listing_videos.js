/*
 * make_listing_videos.js: the listing videos for Cozy Paycheck Budget 2027 (no sound, H.264 MP4).
 *
 *   node make_listing_videos.js            (both)
 *   node make_listing_videos.js etsy       (only one: etsy | social)
 *
 * Output:
 *   listing-videos/etsy-listing-video.mp4     15 s, 1440 x 1080 (4:3)  -> the Etsy listing video
 *   listing-videos/social-vertical-video.mp4  20 s, 1080 x 1920 (9:16) -> Pinterest, Reels, TikTok
 *
 * Every frame is drawn in the browser from the same real tab renders as the listing photos
 * (make_listing_photos.js / make_shots.py), captured, and piped into ffmpeg.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const P = require('./make_listing_photos.js');
const { S, R, K, D, C, TINT, INK, ROSE, LIGHT_PINK, icon, row, area, card, glow, dark, logoD, title, stat, laptopSheet, phoneSheet, phoneShots, badge, logo, sparkle, page } = P;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30;
const MINT = '#8FE0C8';

// ---- A small keyframe runtime ----------------------------------------------------------
// A layer is a full-canvas div with an id. Keyframes: [t, {o, x, y, s, r, cl, cr, e}]
// o opacity, x/y move, s scale, r rotate, cl/cr = clip from the left/right in %, e = ease into this key.
class Film {
  constructor(W, H) { this.W = W; this.H = H; this.k = {}; this.counts = []; this.n = 0; }
  id(p = 'l') { return p + (this.n++); }
  key(id, list) { (this.k[id] = this.k[id] || []).push(...list); return id; }
  layer(html, list, origin = '50% 50%', z = 1) {
    const id = this.id();
    this.key(id, list);
    return `<div id="${id}" style="position:absolute;left:0;top:0;width:${this.W}px;height:${this.H}px;transform-origin:${origin};z-index:${z};opacity:0;will-change:transform,opacity">${html}</div>`;
  }
  // Scene: visible from t0 to t1, fades in/out, slow camera drift.
  scene(html, t0, t1, o = {}) {
    const f = o.fade == null ? 0.35 : o.fade, d = o.drift == null ? 0.035 : o.drift;
    return this.layer(html, [[t0, { o: o.cut ? 1 : 0, s: 1 }], [t0 + f, { o: 1, e: 'inout' }], [t1 - f, { o: 1, s: 1 + d * (t1 - t0 - f) / (t1 - t0), e: 'lin' }], [t1, { o: o.hold ? 1 : 0, s: 1 + d, e: 'inout' }]], o.origin || '50% 45%', o.z || 1);
  }
  // Element animations
  up(html, t, o = {}) { const dy = o.dy == null ? 50 : o.dy, du = o.dur || 0.7; return this.layer(html, [[t, { o: 0, y: dy, x: o.dx || 0 }], [t + du, { o: 1, y: 0, x: 0, e: 'out' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  pop(html, t, origin, o = {}) { return this.layer(html, [[t, { o: 0, s: o.from || 0.5, r: o.r0 || 0 }], [t + (o.dur || 0.55), { o: 1, s: 1, r: 0, e: 'back' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + 0.3, { o: 0, e: 'inout' }]] : [])], origin, o.z); }
  fade(html, t, o = {}) { return this.layer(html, [[t, { o: 0 }], [t + (o.dur || 0.5), { o: 1, e: 'inout' }], ...(o.out ? [[o.out, { o: 1 }], [o.out + (o.outDur || 0.3), { o: 0, e: 'inout' }]] : [])], o.origin, o.z); }
  // Headline, word by word. style = css for the block (position, size...)
  words(text, t, style, o = {}) {
    const parts = text.split(/(\s+)/);
    let i = 0;
    const html = parts.map((w) => {
      if (/^\s+$/.test(w)) return w;
      const id = this.id('w');
      this.key(id, [[t + i * (o.step || 0.07), { o: 0, y: 34 }], [t + i * (o.step || 0.07) + 0.55, { o: 1, y: 0, e: 'out' }]]);
      i++;
      return `<span id="${id}" style="display:inline-block;opacity:0">${w}</span>`;
    }).join('');
    return `<div class="abs wd${o.dk ? ' dk' : ''}" style="${style}">${html}</div>`;
  }
  count(t0, t1, from, to, fmt = 'money') { const id = this.id('c'); this.counts.push([id, t0, t1, from, to, fmt]); return id; }
  json() {
    for (const l of Object.values(this.k)) l.sort((a, b) => a[0] - b[0]);
    return JSON.stringify({ k: this.k, c: this.counts });
  }
}

const RUNTIME = `
const E = { lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
const D0 = { o: 1, x: 0, y: 0, s: 1, r: 0, cl: 0, cr: 0 };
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
const EL = {};
const fmt = { money: (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), int: (v) => Math.round(v).toString() };
window.render = (t) => {
  for (const id in DATA.k) {
    const el = EL[id] || (EL[id] = document.getElementById(id)); const k = DATA.k[id];
    el.style.opacity = val(k, 'o', t);
    el.style.transform = 'translate(' + val(k, 'x', t) + 'px,' + val(k, 'y', t) + 'px) scale(' + val(k, 's', t) + ') rotate(' + val(k, 'r', t) + 'deg)';
    const cl = val(k, 'cl', t), cr = val(k, 'cr', t);
    if (cl || cr) el.style.clipPath = 'inset(0 ' + cr + '% 0 ' + cl + '%)'; else el.style.clipPath = '';
  }
  for (const [id, t0, t1, a, b, f] of DATA.c) {
    const el = EL[id] || (EL[id] = document.getElementById(id));
    const p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    el.textContent = fmt[f](a + (b - a) * E.out(p));
  }
};`;

// Shared bits
const chipD = (ic, t, col = MINT) => `<span class="chip" style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.18);color:#fff;font-size:21px;padding:12px 18px">${icon(ic, 21, col, 2.2)}${t}</span>`;
const chipL = (ic, t, k = 0) => `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25);font-size:20px;padding:11px 18px"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${TINT[k][0]}">${icon(ic, 19, TINT[k][1], 2.2)}</span>${t}</span>`;
const hand = (x, y, w, txt, col = C.roseInk, size = 40, align = 'left', rot = -2) => `<div class="hand" style="left:${x}px;top:${y}px;width:${w}px;font-size:${size}px;color:${col};text-align:${align};transform:rotate(${rot}deg)">${txt}</div>`;
const lightBg = (k = 0) => {
  const B = [[['#F6CFD6', -180, -220, 760], ['#CFEDE2', 1040, 640, 760], ['#E6DDF6', 980, -260, 520]], [['#E6DDF6', 980, -240, 760], ['#F6CFD6', -240, 700, 700], ['#FBEBCB', 600, 900, 500]]][k % 2];
  return `<div class="abs" style="inset:0;background:${C.bg}"></div>` + B.map(([c, x, y, s]) => `<i class="abs" style="background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;filter:blur(60px);opacity:.85"></i>`).join('');
};

// ---- Etsy video: 15 s, 4:3 -----------------------------------------------------------
function etsyFilm() {
  const W = 1500, H = 1125, F = new Film(W, H);
  let h = '';

  // 1 · Hook (0 - 2.8)
  {
    const c = F.count(1.05, 2.15, 0, 1158.27);
    h += F.scene(dark() + logoD(80, 56) +
      F.words('Payday is in 7 days.', 0.15, `left:0;right:0;top:230px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:96px;color:#fff;letter-spacing:-2px;z-index:5`) +
      F.fade(`<div class="abs" style="left:0;right:0;top:430px;text-align:center;font-size:20px;font-weight:700;letter-spacing:5px;color:#D8C4CD;z-index:5">SAFE TO SPEND UNTIL THEN</div>`, 0.9) +
      F.pop(`<div class="abs" style="left:0;right:0;top:470px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:210px;letter-spacing:-6px;color:${MINT};z-index:5;text-shadow:0 30px 80px rgba(143,224,200,.25)"><span id="${c}">$0.00</span></div>`, 0.95, '50% 52%', { from: 0.85 }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:790px;display:flex;justify-content:center;gap:14px;z-index:5">${chipD('clock', '$165 a day')}${chipD('bills', 'bills already counted')}${chipD('sparkle', 'you are doing fine', LIGHT_PINK)}</div>`, 1.9) +
      sparkle(300, 180, 30, LIGHT_PINK) + sparkle(1180, 860, 24, MINT), 0, 2.85, { cut: true, drift: 0.05 });
  }

  // 2 · The whole plan on a desk (2.6 - 5.6)
  {
    const t = 2.6, L = laptopSheet(S['b-paycheck-plan'], 300, 400, 840, { tab: 'Paycheck Plan', view: { x: 0, y: 0, w: 2040 } });
    const Ph = phoneSheet('b-today', 1090, 450, 250, { rot: 4 });
    h += F.scene(D.room(W, H, 760) +
      F.words('Your whole <em>paycheck</em> plan.', t + 0.15, `left:0;right:0;top:80px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:84px;color:${INK};letter-spacing:-2px;z-index:6`) +
      F.fade(`<div class="abs" style="left:0;right:0;top:196px;text-align:center;font-size:28px;font-weight:600;color:${C.muted};z-index:6">Google Sheets + Excel · weekly, biweekly or monthly pay</div>`, t + 0.6) +
      D.contact(230, 880, 1050, 60, 0.38) +
      F.up(L.html, t + 0.25, { dy: 90, dur: 0.8, z: 3 }) +
      F.layer(Ph.html, [[t + 0.7, { o: 0, x: 90, r: 6 }], [t + 1.4, { o: 1, x: 0, r: 0, e: 'out' }]], '80% 60%', 6) +
      F.pop(stat(60, 480, 'Left until payday', '$1,158.27', '$165 a day', { size: 54, rot: -4, col: C.mintInk }), t + 1.2, '15% 48%', { z: 8 }) +
      F.pop(stat(1120, 300, 'Debt-free', 'Oct 2029', '33 months to go', { size: 44, rot: 4 }), t + 1.5, '85% 30%', { z: 8 }) +
      D.plant(1330, 870, 0.9) + D.mug(130, 965, 0.95) + D.notebooks(10, 1040, 240), t, 5.6, { drift: 0.04 });
  }

  // 3 · Paychecks (5.35 - 8.3)
  {
    const t = 5.35, k = 'b-paychecks', Cd = card(k, R.payTable(), 70, 380, 1360, { label: 'Paychecks tab' });
    const r1 = Cd.map(row(k, 'On', 0, 30, 2841, 8)), r11 = Cd.map(row(k, 'Tight', 0, 30, 2841, 8));
    h += F.scene(lightBg(0) + logo() +
      F.words('Budget by <em>paycheck</em>, not by month.', t + 0.15, `left:80px;top:150px;width:1340px;font-family:Fraunces,serif;font-weight:600;font-size:76px;color:${INK};letter-spacing:-1.5px;z-index:6`) +
      F.up(Cd.html, t + 0.3, { dy: 70, z: 3 }) +
      F.pop(glow(r1, C.mintInk, 4, 8), t + 1.0, `${(r1.x + r1.w / 2) / W * 100}% ${r1.y / H * 100}%`, { from: 1.08, z: 5 }) +
      F.fade(hand(980, 300, 450, 'paycheck 1: on track ✓', C.mintInk, 40, 'right'), t + 1.1, { z: 7 }) +
      F.pop(glow(r11, ROSE, 4, 8), t + 1.6, `${(r11.x + r11.w / 2) / W * 100}% ${r11.y / H * 100}%`, { from: 1.08, z: 5 }) +
      F.fade(hand(560, 380 + Cd.h + 40, 880, 'paycheck 11 is a tight one: you see it in January, not in June', C.roseInk, 40, 'right'), t + 1.75, { z: 7 }), t, 8.3, { drift: 0.06, origin: '70% 70%' });
  }

  // 4 · Debt (8.05 - 10.95)
  {
    const t = 8.05, k = 'b-debt', Cc = card(k, R.debtChart(), 330, 500, 840, { rot: 0 });
    h += F.scene(lightBg(1) + logo() +
      F.fade(`<div class="abs" style="left:0;right:0;top:120px;text-align:center;font-size:22px;font-weight:700;letter-spacing:5px;color:${C.muted};z-index:6">DEBT-FREE BY</div>`, t + 0.2) +
      F.pop(`<div class="abs" style="left:0;right:0;top:150px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:200px;letter-spacing:-6px;color:${C.roseInk};z-index:6">Oct 2029</div>`, t + 0.3, '50% 22%', { from: 1.25, dur: 0.6 }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:405px;text-align:center;font-size:28px;font-weight:600;color:${C.muted};z-index:6">33 months to go · $2,611 less interest · snowball or avalanche</div>`, t + 0.8) +
      F.up(Cc.html, t + 0.7, { dy: 90, z: 3 }), t, 10.95, { drift: 0.04 });
  }

  // 5 · Two themes (10.7 - 13.2)
  {
    const t = 10.7, w = 1080, x = 210, y = 300;
    const L1 = laptopSheet(S['b-paychecks'], x, y, w, { tab: 'Paychecks', view: { x: 0, y: 0, w: 2400 } });
    const L2 = laptopSheet(S['n-paychecks'], x, y, w, { tab: 'Paychecks', night: true, view: { x: 0, y: 0, w: 2400 } });
    h += F.scene(lightBg(0) + logo() +
      F.words('2 cozy <em>themes</em>.', t + 0.15, `left:0;right:0;top:110px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:86px;color:${INK};letter-spacing:-2px;z-index:6`) +
      F.up(L1.html, t + 0.2, { dy: 60, z: 2 }) +
      F.layer(L2.html, [[t + 0.9, { o: 1, cl: 100 }], [t + 1.6, { cl: 0, e: 'inout' }]], '50% 50%', 3) +
      F.fade(`<div class="abs" style="left:0;right:0;top:1015px;display:flex;justify-content:center;gap:16px;z-index:8">
        <span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:22px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#F8DCDC 50%,#A3506B 50%)"></i>Blush</span>
        <span class="chip" style="background:${INK};color:#fff;font-size:22px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#4A2C3B 50%,#E58FA9 50%)"></i>Cozy Night</span></div>`, t + 0.5), t, 13.2, { drift: 0.03 });
  }

  // 6 · End card (12.95 - 15)
  {
    const t = 12.95;
    h += F.scene(dark() +
      F.pop(`<div class="abs" style="left:0;right:0;top:170px;display:flex;justify-content:center;z-index:6"><img src="${K.LOGO}" style="width:86px"></div>`, t + 0.1, '50% 18%') +
      F.words('Cozy Paycheck Budget <em>2027</em>', t + 0.25, `left:0;right:0;top:300px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:100px;color:#fff;letter-spacing:-2.5px;z-index:6`, { dk: true }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:450px;text-align:center;font-size:30px;font-weight:600;color:#D8C4CD;z-index:6">Know what’s safe to spend until payday</div>`, t + 0.6) +
      F.up(`<div class="abs" style="left:0;right:0;top:560px;display:flex;justify-content:center;gap:14px;z-index:6">${chipD('sheet', 'Google Sheets + Excel')}${chipD('calendar', '16 tabs, all set up')}${chipD('palette', '2 themes', LIGHT_PINK)}${chipD('print', '4 bonus printables', '#F2C77A')}</div>`, t + 0.75, { dy: 30 }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:700px;text-align:center;font-size:24px;font-weight:700;letter-spacing:5px;color:${LIGHT_PINK};z-index:6">QUIETWINSMONEY · INSTANT DOWNLOAD</div>`, t + 1.0) +
      sparkle(330, 240, 30, LIGHT_PINK) + sparkle(1150, 640, 24, MINT), t, 15, { hold: true, drift: 0.02 });
  }
  return { F, W, H, html: h, T: 15, out: 'etsy-listing-video.mp4', scale: 0.96 };
}

// ---- Social video: 20 s, 9:16 --------------------------------------------------------
function socialFilm() {
  const W = 1080, H = 1920, F = new Film(W, H);
  let h = '';
  const big = (txt, top, size, col = '#fff') => `left:60px;right:60px;top:${top}px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:${size}px;color:${col};letter-spacing:-2px;line-height:1.05;z-index:6`;

  // 1 · Hook (0 - 3.2)
  {
    const c = F.count(1.2, 2.4, 0, 1158.27);
    h += F.scene(dark() + logoD(60, 70) +
      F.words('Payday is in 7&nbsp;days.', 0.15, big('', 470, 108)) +
      F.fade(`<div class="abs" style="left:0;right:0;top:820px;text-align:center;font-size:24px;font-weight:700;letter-spacing:5px;color:#D8C4CD;z-index:5">SAFE TO SPEND UNTIL THEN</div>`, 1.0) +
      F.pop(`<div class="abs" style="left:0;right:0;top:870px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:176px;letter-spacing:-5px;color:${MINT};z-index:5"><span id="${c}">$0.00</span></div>`, 1.1, '50% 50%', { from: 0.85 }) +
      F.fade(`<div class="abs" style="left:80px;right:80px;top:1140px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;z-index:5">${chipD('clock', '$165 a day')}${chipD('bills', 'bills already counted')}</div>`, 2.1) +
      sparkle(160, 380, 34, LIGHT_PINK) + sparkle(880, 1320, 26, MINT), 0, 3.25, { cut: true, drift: 0.05 });
  }

  // 2 · Today on a phone (3.0 - 7.4)
  {
    const t = 3.0, k = 'b-today', Ph = phoneSheet(k, 240, 330, 600);
    const g1 = Ph.rect(area(k, ['$1,158.27'], 14)), g2 = Ph.rect(row(k, 'Safe', 0, 30, 1500, 12)), g3 = Ph.rect(row(k, 'Lowest', 0, 30, 1500, 12));
    const cap = (txt, t0, t1) => F.fade(`<div class="abs" style="left:60px;right:60px;top:1640px;text-align:center;z-index:8">${hand(0, 0, 960, txt, C.roseInk, 54, 'center', -2).replace('class="hand" style="left:0px;top:0px;', 'class="hand" style="position:relative;')}</div>`, t0, { out: t1 });
    h += F.scene(lightBg(1) +
      F.words('Open it. <em>Know</em> what’s left.', t + 0.15, big('', 130, 84, INK)) +
      F.up(Ph.html, t + 0.2, { dy: 120, dur: 0.9, z: 3 }) +
      F.pop(glow(g1, C.mintInk, 8, 16), t + 1.1, `${(g1.x + g1.w / 2) / W * 100}% ${(g1.y + g1.h / 2) / H * 100}%`, { from: 1.1, z: 5, out: t + 2.2 }) + cap('updates every time you log a spend', t + 1.1, t + 2.2) +
      F.pop(glow(g2, ROSE, 5, 10), t + 2.4, `50% ${(g2.y / H) * 100}%`, { from: 1.1, z: 5, out: t + 3.3 }) + cap('your daily amount: $165.47', t + 2.4, t + 3.3) +
      F.pop(glow(g3, ROSE, 5, 10), t + 3.5, `50% ${(g3.y / H) * 100}%`, { from: 1.1, z: 5 }) + cap('the dip before payday, seen early', t + 3.5, t + 4.4), t, 7.4, { drift: 0.04 });
  }

  // 3 · Paychecks, the camera pans across the table (7.15 - 11.2)
  {
    const t = 7.15, k = 'b-paychecks', cw = 1900, Cd = card(k, R.payTable(), 60, 640, cw, { label: 'Paychecks tab' });
    const r1 = Cd.map(row(k, 'On', 0, 30, 2841, 8)), r11 = Cd.map(row(k, 'Tight', 0, 30, 2841, 8));
    const pan = Cd.html + glow(r1, C.mintInk, 4, 8, 5) + glow(r11, ROSE, 4, 8, 5);
    h += F.scene(lightBg(0) + logo(60, 70) +
      F.words('Budget by <em>paycheck</em>, not by month.', t + 0.15, big('', 200, 88, INK)) +
      F.layer(pan, [[t + 0.2, { o: 0, x: 0, y: 60 }], [t + 0.9, { o: 1, y: 0, e: 'out' }], [t + 3.6, { x: -(cw + 120 - W), e: 'inout' }]], '0 0', 3) +
      F.fade(`<div class="abs" style="left:60px;right:60px;top:${640 + Cd.h + 90}px;z-index:7">${hand(0, 0, 960, 'all 26 paydays of 2027, and the tight one shows up months early', C.roseInk, 52, 'center').replace('class="hand" style="left:0px;top:0px;', 'class="hand" style="position:relative;')}</div>`, t + 1.6) +
      F.up(`<div class="abs" style="left:0;right:0;top:1640px;display:flex;justify-content:center;gap:14px;z-index:7">${chipL('calendar', 'Weekly · biweekly · monthly', 0)}</div>`, t + 1.2, { dy: 30 }), t, 11.2, { drift: 0.02 });
  }

  // 4 · Debt (10.95 - 14.2)
  {
    const t = 10.95, Cc = card('b-debt', R.debtChart(), 60, 920, 960);
    h += F.scene(lightBg(1) + logo(60, 70) +
      F.fade(`<div class="abs" style="left:0;right:0;top:330px;text-align:center;font-size:26px;font-weight:700;letter-spacing:5px;color:${C.muted};z-index:6">DEBT-FREE BY</div>`, t + 0.2) +
      F.pop(`<div class="abs" style="left:0;right:0;top:380px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-size:190px;letter-spacing:-6px;color:${C.roseInk};z-index:6">Oct 2029</div>`, t + 0.3, '50% 24%', { from: 1.25, dur: 0.6 }) +
      F.fade(`<div class="abs" style="left:80px;right:80px;top:640px;text-align:center;font-size:32px;font-weight:600;color:${C.muted};line-height:1.4;z-index:6">33 months to go · $2,611 less interest<br>snowball or avalanche</div>`, t + 0.8) +
      F.up(Cc.html, t + 0.8, { dy: 100, z: 3 }), t, 14.2, { drift: 0.04 });
  }

  // 5 · Themes (13.95 - 16.9)
  {
    const t = 13.95, w = 980, x = 50, y = 620;
    const L1 = laptopSheet(S['b-paychecks'], x, y, w, { tab: 'Paychecks', view: { x: 0, y: 0, w: 2200 } });
    const L2 = laptopSheet(S['n-paychecks'], x, y, w, { tab: 'Paychecks', night: true, view: { x: 0, y: 0, w: 2200 } });
    h += F.scene(lightBg(0) + logo(60, 70) +
      F.words('2 cozy <em>themes</em>.', t + 0.15, big('', 300, 104, INK)) +
      F.up(L1.html, t + 0.2, { dy: 60, z: 2 }) +
      F.layer(L2.html, [[t + 1.0, { o: 1, cl: 100 }], [t + 1.8, { cl: 0, e: 'inout' }]], '50% 50%', 3) +
      F.fade(`<div class="abs" style="left:0;right:0;top:1400px;display:flex;justify-content:center;gap:16px;z-index:8">
        <span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:28px;padding:14px 24px"><i style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#F8DCDC 50%,#A3506B 50%)"></i>Blush</span>
        <span class="chip" style="background:${INK};color:#fff;font-size:28px;padding:14px 24px"><i style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#4A2C3B 50%,#E58FA9 50%)"></i>Cozy Night</span></div>`, t + 0.5), t, 16.9, { drift: 0.03 });
  }

  // 6 · End card (16.65 - 20)
  {
    const t = 16.65;
    h += F.scene(dark() +
      F.pop(`<div class="abs" style="left:0;right:0;top:470px;display:flex;justify-content:center;z-index:6"><img src="${K.LOGO}" style="width:110px"></div>`, t + 0.1, '50% 27%') +
      F.words('Cozy Paycheck Budget <em>2027</em>', t + 0.25, big('', 640, 112), { dk: true }) +
      F.fade(`<div class="abs" style="left:80px;right:80px;top:930px;text-align:center;font-size:36px;font-weight:600;color:#D8C4CD;line-height:1.35;z-index:6">Know what’s safe to spend<br>until payday</div>`, t + 0.6) +
      F.up(`<div class="abs" style="left:90px;right:90px;top:1110px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;z-index:6">${chipD('sheet', 'Google Sheets + Excel')}${chipD('calendar', '16 tabs')}${chipD('palette', '2 themes', LIGHT_PINK)}${chipD('print', '4 bonus printables', '#F2C77A')}</div>`, t + 0.8, { dy: 30 }) +
      F.fade(`<div class="abs" style="left:0;right:0;top:1420px;text-align:center;font-size:30px;font-weight:700;letter-spacing:4px;color:${LIGHT_PINK};z-index:6">FIND IT ON ETSY<br><span style="color:#fff;letter-spacing:6px">QUIETWINSMONEY</span></div>`, t + 1.1), t, 20, { hold: true, drift: 0.02 });
  }
  return { F, W, H, html: h, T: 20, out: 'social-vertical-video.mp4', scale: 1 };
}

// ---- Render -----------------------------------------------------------------------------
async function renderFilm(browser, film) {
  const { F, W, H, html, T, out, scale } = film;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const pg = await ctx.newPage();
  await pg.setContent(page(W, H, html, 0, `.wd em{color:${ROSE}}.wd.dk em{color:${LIGHT_PINK}}`).replace('</body>', () => `<script>const DATA = ${F.json()};${RUNTIME}</script></body>`));
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  const ow = Math.round(W * scale), oh = Math.round(H * scale);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', `scale=${ow}:${oh}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, out)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(T * FPS);
  for (let i = 0; i < N; i++) {
    await pg.evaluate((t) => window.render(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\r  ${out}: ${Math.round((i / N) * 100)}%`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`\r  ${out}: done (${ow} x ${oh}, ${T} s)`);
  await ctx.close();
}

// Still frames for checking: node make_listing_videos.js etsy --stills 1,4,7
async function stills(browser, film, times, dir) {
  const { F, W, H, html, scale } = film;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 0.5 });
  const pg = await ctx.newPage();
  await pg.setContent(page(W, H, html, 0, `.wd em{color:${ROSE}}.wd.dk em{color:${LIGHT_PINK}}`).replace('</body>', () => `<script>const DATA = ${F.json()};${RUNTIME}</script></body>`));
  await pg.evaluate(() => document.fonts.ready);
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
  await phoneShots(browser);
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
