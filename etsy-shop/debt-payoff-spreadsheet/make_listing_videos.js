/*
 * make_listing_videos.js: 2 videos for Debt-Free Payoff Planner 2.0.
 *
 *   node make_listing_videos.js            both
 *   node make_listing_videos.js etsy       only the Etsy one
 *   node make_listing_videos.js stills     a few still frames to check
 *
 * Output (listing-videos/):
 *   etsy-listing-video.mp4     1440 x 1080 (4:3), 15 s, no sound (Etsy plays listing videos muted)
 *   social-vertical-video.mp4  1080 x 1920 (9:16), 18 s, for Pinterest / Reels / TikTok
 *
 * Feels like a real person using the sheet: the screens are real renders (mockup-shots/), shown in a
 * spreadsheet window. A mouse clicks the pink cells and types a debt (the row is empty in the "b" shot),
 * the order columns fill in (real "s" shot), then it types 400 as extra money and the dashboard numbers
 * move to the real new values (the "x" shot: Apr 2030 -> Nov 2029, interest $6,045 -> $5,146).
 * Stickers pop in every scene. No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const F = require('./make_listing_photos.js');
const L = require('../product-3/listing-kit.js');
const { X, P, dark, light, head, sticker, seal, confetti, laptop, tablet, phone, grain, stars, win, gsSticker, appChips, ribbon, topBanner } = F;
const { S, R, K } = L;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30;

// ---------------- building blocks ----------------
// Animated layer, shown from t0 to t1. fx: fade | up | pop | zoom | left | right.
const A = (t0, t1, html, fx = 'fade', z = 5) => `<div class="a" data-t0="${t0}" data-t1="${t1}" data-fx="${fx}" style="position:absolute;inset:0;z-index:${z};opacity:0;pointer-events:none">${html}</div>`;
const W0 = (k) => S[k];

// One view of the sheet inside a window: shot layers (cross-fades), typed cells, counters, a mouse.
// view: { r: region (x, y0, w), pans: [[t0, t1, yFrom, yTo]], layers: [[shotKey, tIn]], type: [...], count: [...], mouse: [[t, x, y, click]] }
// All positions are in shot px; they are mapped to the screen here.
function sheetView(v) {
  return (sw, top, ch) => {
    const sc = sw / v.r.w, X0 = -v.r.x * sc;
    const P_ = (q) => ({ x: (q.x - v.r.x) * sc, y: q.y * sc });   // inside the pan box (y measured from shot top)
    const layers = v.layers.map(([k, t], i) => `<img src="${S[k].src}" style="position:absolute;left:${X0}px;top:0;width:${S[k].w * sc}px;max-width:none;${i ? `opacity:0" class="xf" data-t="${t}"` : '"'}>`).join('');
    const typed = (v.type || []).map(({ box, text, t, dur, align = 'right', bg = '#FBE0EA', size = 28, color = '#3A1230', bold = false }) => {
      const b = P_(box);
      return `<div class="ty" data-text="${text}" data-t="${t}" data-dur="${dur}" style="position:absolute;left:${b.x}px;top:${b.y}px;width:${box.w * sc}px;height:${box.h * sc}px;background:${bg};
        display:flex;align-items:center;justify-content:${align === 'left' ? 'flex-start' : align === 'center' ? 'center' : 'flex-end'};padding:0 ${6 * sc}px;font:${bold ? 700 : 400} ${size * sc}px Arimo,Arial,sans-serif;color:${color};
        box-shadow:inset 0 0 0 ${Math.max(1.5, 4 * sc)}px #1E8E5A;opacity:0;white-space:nowrap;overflow:hidden"></div>`;
    }).join('');
    const counts = (v.count || []).map(({ box, from, to, t0, t1, fmt, size = 60, color = '#3A1230', serif = true, bg = '#fff', italic = false }) => {
      const b = P_(box);
      return `<div class="ct" data-from="${from}" data-to="${to}" data-t0="${t0}" data-t1="${t1}" data-fmt="${fmt}" style="position:absolute;left:${b.x}px;top:${b.y}px;width:${box.w * sc}px;height:${box.h * sc}px;background:${bg};
        display:flex;align-items:center;justify-content:center;font:${italic ? 'italic 400' : 700} ${size * sc}px ${serif ? "'Liberation Serif',Georgia,serif" : 'Arimo,Arial,sans-serif'};color:${color};opacity:0;white-space:nowrap"></div>`;
    }).join('');
    const pans = (v.pans || []).map(([a, b, y0, y1]) => `${a},${b},${-y0 * sc},${-y1 * sc}`).join(';');
    const y0 = -(v.pans && v.pans.length ? v.pans[0][2] : v.r.y) * sc;
    const mouse = v.mouse ? `<svg class="mouse" data-path='${JSON.stringify(v.mouse.map(([t, x, y, c]) => [t, (x - v.r.x) * sc, y * sc, c ? 1 : 0]))}' width="30" height="40" viewBox="0 0 24 32"
        style="position:absolute;left:0;top:0;z-index:9;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));opacity:0"><path d="M2 2 L2 26 L8 20 L12 30 L16 28 L12 18 L20 18 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <div class="ripple" style="position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #1E8E5A;opacity:0;z-index:8"></div>` : '';
    return `<div style="position:absolute;left:0;top:${top}px;width:${sw}px;height:${ch}px;overflow:hidden;background:#fff">
      <div class="pan2" data-pans="${pans}" style="position:absolute;left:0;top:${y0}px;width:${sw}px;height:${S[v.layers[0][0]].h * sc}px">${layers}${typed}${counts}${mouse}</div></div>`;
  };
}
// A window on a device. tab = the active sheet tab.
const sheetWin = (v, tab) => win(v.layers[0][0], null, tab, sheetView(v));

const SCRIPT = `
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
const inout = (x) => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = (x) => { x = Math.max(0, Math.min(1, x)); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt = (f, v) => f === 'money' ? '$' + Math.round(v).toLocaleString('en-US') : f === 'date' ? MON[((Math.round(v) % 12) + 12) % 12] + ' ' + Math.floor(Math.round(v) / 12)
  : f === 'months' ? 'in ' + Math.round(v) + ' months (' + (Math.round(v) / 12).toFixed(1) + ' years)' : f === 'saves' ? 'saves $' + Math.round(v).toLocaleString('en-US') + ' vs minimums' : String(Math.round(v));
window.frame = (t) => {
  for (const el of document.querySelectorAll('.a')) {
    const t0 = +el.dataset.t0, t1 = +el.dataset.t1, fx = el.dataset.fx;
    const i = (t - t0) / 0.45, o = (t1 - t) / 0.35;
    el.style.opacity = t < t0 || t > t1 ? 0 : Math.min(ease(i), t1 >= 99 ? 1 : ease(o));
    let tr = '';
    if (fx === 'up') tr = 'translateY(' + (1 - ease(i)) * 60 + 'px)';
    if (fx === 'pop') tr = 'scale(' + (0.4 + 0.6 * back(i * 0.9)) + ')';
    if (fx === 'zoom') tr = 'scale(' + (1.06 - 0.06 * ease(i)) + ')';
    if (fx === 'left') tr = 'translateX(' + (1 - ease(i)) * -120 + 'px)';
    el.style.transform = tr;
  }
  for (const el of document.querySelectorAll('.pan2')) {
    for (const p of el.dataset.pans.split(';').filter(Boolean)) {
      const [a, b, y0, y1] = p.split(',').map(Number);
      if (t >= a) el.style.top = (y0 + (y1 - y0) * inout((t - a) / (b - a))) + 'px';
    }
  }
  for (const im of document.querySelectorAll('img.xf')) im.style.opacity = ease((t - im.dataset.t) / 0.4);
  for (const el of document.querySelectorAll('.ty')) {
    const s = +el.dataset.t, d = +el.dataset.dur, txt = el.dataset.text;
    if (t < s) { el.style.opacity = 0; continue; }
    const n = Math.min(txt.length, Math.floor((t - s) / d * txt.length + 0.999));
    const caret = t < s + d + 0.25 && Math.floor(t * 3) % 2 === 0 ? '<b style="font-weight:400;color:#1E8E5A">|</b>' : '';
    el.innerHTML = txt.slice(0, n) + caret;
    el.style.opacity = 1;
    el.style.boxShadow = t < s + d + 0.25 ? el.style.boxShadow : 'none';
  }
  for (const el of document.querySelectorAll('.ct')) {
    const a = +el.dataset.t0, b = +el.dataset.t1;
    if (t < a - 0.15 || t > b + 0.45) { el.style.opacity = 0; continue; }
    el.style.opacity = t > b + 0.15 ? 1 - (t - b - 0.15) / 0.3 : 1;
    const v = +el.dataset.from + (el.dataset.to - el.dataset.from) * inout((t - a) / (b - a));
    el.textContent = fmt(el.dataset.fmt, v);
    el.style.transform = t > a && t < b ? 'scale(1.06)' : '';
  }
  for (const m of document.querySelectorAll('svg.mouse')) {
    const pth = JSON.parse(m.dataset.path), rp = m.parentNode.querySelector('.ripple');
    if (t < pth[0][0]) { m.style.opacity = 0; rp.style.opacity = 0; continue; }
    let i = 0; while (i < pth.length - 1 && t >= pth[i + 1][0]) i++;
    const [ta, xa, ya] = pth[i], nx = pth[Math.min(i + 1, pth.length - 1)];
    const k = nx[0] > ta ? inout((t - ta) / Math.min(0.45, nx[0] - ta)) : 1;
    const x = xa + (nx[1] - xa) * k, y = ya + (nx[2] - ya) * k;
    m.style.opacity = 1; m.style.left = x + 'px'; m.style.top = y + 'px';
    const click = pth.find((p) => p[3] && t >= p[0] && t < p[0] + 0.35);
    if (click) { const q = (t - click[0]) / 0.35; rp.style.opacity = 1 - q; rp.style.left = click[1] + 'px'; rp.style.top = click[2] + 'px'; rp.style.transform = 'scale(' + (0.4 + q) + ')'; } else rp.style.opacity = 0;
  }
};`;

// ---------------- the shared "real user" scenes (shot px) ----------------
// My Debts, row 8 (Phone plan): cell boxes from the s-debts render. Columns C..H.
const ROW = 540, RH = 44;
const CELLS = [['Phone plan', 88, 300, 'left'], ['Other', 395, 205, 'left'], ['1,000.00', 600, 207, 'right'], ['450.00', 812, 190, 'right'], ['0.00%', 1005, 180, 'right'], ['40.00', 1188, 175, 'right']];
// Typing the debt row from time t (about 3 s). Then the order columns fill in (s-debts).
function typingView(t) {
  let tt = t + 0.4;
  const type = [], mouse = [[t, 1200, 380, 0]];
  for (const [txt, x, w, al] of CELLS) {
    const d = Math.max(0.2, txt.length * 0.04);
    mouse.push([tt - 0.35, x + w * 0.6, ROW + 26, 0], [tt - 0.05, x + w * 0.6, ROW + 26, 1]);
    type.push({ box: R(x, ROW - 6, w, RH), text: txt, t: tt, dur: d, align: al });
    tt += d + 0.3;
  }
  // then: extra money cell (E22, the "250.00" at y 926): pan down, click, type 400
  const tp = tt + 0.2, te = tp + 0.75;
  mouse.push([tt, 1300, 600, 0], [te - 0.35, 700, 946, 0], [te - 0.05, 700, 946, 1], [te + 1.2, 760, 990, 0]);
  type.push({ box: R(600, 918, 160, RH), text: '400.00', t: te, dur: 0.45, align: 'center', bold: true });
  return {
    view: { r: R(0, 140, 1480, 0), pans: [[tp, tp + 0.7, 140, 560]], layers: [['b-debts', 0], ['s-debts', tt - 0.1], ['x-debts', te + 0.75]], type, mouse },
    rowDone: tt, extraAt: te, end: te + 1.3
  };
}
// Dashboard: the numbers move from the old plan (s) to the new one (x) between t and t + 1.4.
function dashView(t, from = 's-dashboard', to = 'x-dashboard') {
  const t1 = t + 1.5;
  return {
    r: R(0, 150, 2224, 0), layers: [[from, 0], [to, t1 + 0.1]],
    count: [
      { box: R(40, 250, 410, 76), from: 2030 * 12 + 3, to: 2029 * 12 + 10, t0: t, t1, fmt: 'date' },
      { box: R(40, 338, 410, 34), from: 40, to: 35, t0: t, t1, fmt: 'months', size: 23, color: '#8A5A75', serif: false, italic: true },
      { box: R(1340, 250, 410, 76), from: 6045, to: 5146, t0: t, t1, fmt: 'money' },
      { box: R(1340, 338, 410, 34), from: 5995, to: 6894, t0: t, t1, fmt: 'saves', size: 23, color: '#8A5A75', serif: false, italic: true }
    ]
  };
}

// ---------------- Etsy video: 1500 x 1125 design -> 1440 x 1080, 15 s ----------------
function etsy() {
  const W = 1500, H = 1125, T = 15;
  const LX = 140, LY = 205, LW = 1220;
  const LT = (inner) => laptop(LX, LY, LW, inner);
  const ty = typingView(2.2), d0 = ty.end + 0.1, dv = dashView(d0 + 0.5);
  const cmp0 = d0 + 2.8, end0 = cmp0 + 2.1;
  const body = dark(0) + stars([[1260, 150, 22], [200, 230, 14, 0.8], [1150, 300, 12, 0.7]]) +
    // 1 · title + laptop with the dashboard
    A(0, 2.3, head(50, 'Debt-Free', 'Payoff Planner', '', { dk: true, ss: 112, size: 84 }), 'up', 10) +
    A(0.2, 2.4, laptop(200, 290, 1100, win('s-dashboard', R(0, 0, 2224, 1300))), 'up', 5) +
    A(0.7, 2.3, gsSticker(40, 300, { rot: -6, size: 1.1, sub: 'Spreadsheet template' }), 'pop', 20) +
    A(1.0, 2.3, seal(1240, 220, 160, 'Instant', 'Download', '✦ ✦ ✦'), 'pop', 20) +
    A(1.3, 2.3, sticker(1150, 1010, 'Donut charts', { emoji: '🍩', bg: P.mint, rot: 6, size: 22 }), 'pop', 20) +
    // 2 · typing a debt + extra money (real user)
    A(2.3, d0, head(40, '', 'Type your debts <em style="color:' + P.pink + '">once.</em>', '', { dk: true, size: 60 }), 'fade', 10) +
    A(2.3, d0, LT(sheetWin(ty.view, 'My Debts')), 'zoom', 5) +
    A(2.7, d0, gsSticker(1200, 120, { rot: 6, size: 0.85 }), 'pop', 20) +
    A(2.9, ty.rowDone + 0.4, sticker(40, 930, 'Pink cells = type here', { emoji: '✍️', bg: P.berry, rot: -6, size: 22 }), 'pop', 20) +
    A(ty.rowDone, d0, sticker(1100, 930, 'Totals add up', { emoji: '✨', bg: P.gold, fg: P.ink, rot: 5, size: 22 }), 'pop', 20) +
    A(ty.extraAt - 0.3, d0, sticker(500, 960, 'Extra money: 400', { emoji: '💰', bg: P.mint, rot: -4, size: 24 }), 'pop', 20) +
    // 3 · the dashboard numbers move
    A(d0, cmp0, head(40, '', 'Watch your date <em style="color:' + P.pink + '">move closer.</em>', '', { dk: true, size: 60 }), 'fade', 10) +
    A(d0, cmp0, LT(sheetWin(dv, 'Dashboard')), 'zoom', 5) +
    A(d0 + 2.0, cmp0, sticker(40, 930, '5 months sooner!', { emoji: '🎉', bg: P.berry, rot: -6, size: 28 }), 'pop', 20) +
    A(d0 + 2.3, cmp0, sticker(560, 960, '$899 less interest', { emoji: '💸', bg: P.gold, fg: P.ink, rot: 5, size: 24 }), 'pop', 20) +
    A(d0 + 0.3, cmp0, sticker(1100, 920, 'Updates by itself', { emoji: '⚡', bg: P.mint, rot: 4, size: 22 }), 'pop', 20) +
    // 4 · compare the methods
    A(cmp0, end0, head(40, '', '4 methods. <em style="color:' + P.pink + '">Compared for you.</em>', '', { dk: true, size: 60 }), 'fade', 10) +
    A(cmp0, end0, LT(sheetWin({ r: R(0, 0, 2425, 0), layers: [['s-compare', 0], ['v-compare', cmp0 + 1.1]] }, 'Compare')), 'zoom', 5) +
    A(cmp0 + 0.3, end0, sticker(60, 940, 'Snowball ❄', { bg: P.plum, rot: -5, size: 24 }), 'pop', 20) +
    A(cmp0 + 1.1, end0, sticker(380, 960, 'Avalanche ⛰', { bg: P.berry, rot: 4, size: 24 }), 'pop', 20) +
    A(cmp0 + 1.4, end0, sticker(1080, 930, 'saves $6,126', { emoji: '💰', bg: P.mint, rot: 5, size: 26 }), 'pop', 20) +
    // 5 · end card
    A(end0, 99, light(2), 'fade', 30) +
    A(end0 + 0.1, 99, head(110, 'Celebrate', 'every win.', '', { ss: 110, size: 76 }), 'up', 32) +
    [['🌱', '25% done', P.mint], ['💪', 'Halfway!', P.berry], ['🔥', '75% done', P.goldDeep], ['🎉', 'Debt-free!', P.plum]]
      .map(([e, t, c], i) => A(end0 + 0.3 + i * 0.22, 99, sticker(150 + i * 320, 440 + (i % 2) * 40, t, { emoji: e, bg: c, rot: [-6, 4, -3, 6][i], size: 32 }), 'pop', 34)).join('') +
    A(end0 + 0.9, 99, confetti(60, 380, 1380, 300, 50, 9).replace(/z-index:13/g, 'z-index:33'), 'fade', 33) +
    A(end0 + 1.0, 99, gsSticker(560, 640, { rot: -3, size: 1.2, sub: 'Excel · Numbers too' }), 'pop', 35) +
    A(end0 + 1.3, 99, `<div class="abs" style="left:0;top:830px;width:${W}px;text-align:center;z-index:35"><div style="font:600 46px Fraunces;color:${P.ink}">QuietWins<em style="color:${P.berry}">Money</em></div>
      <div style="font:800 17px Inter;letter-spacing:.3em;color:${P.goldDeep};margin-top:10px">INSTANT DOWNLOAD · 15 DEBTS · 4 METHODS · 2 THEMES</div></div>`, 'up', 35) +
    A(end0 + 0.2, 99, ribbon('Instant download', 'right', P.berry, '#fff'), 'fade', 36) +
    grain();
  return { W, H, OW: 1440, OH: 1080, T, body, file: 'etsy-listing-video.mp4', stills: [1.6, 4.0, 5.9, 7.4, 9.3, 10.4, 12.4, 14.6] };
}

// ---------------- Vertical social video: 1080 x 1920, 18 s ----------------
function vertical() {
  const W = 1080, H = 1920, T = 18;
  const TB = (inner) => tablet(40, 640, 1000, inner, {});
  const ty = typingView(2.6), d0 = ty.end + 0.1, dv = dashView(d0 + 0.6);
  const tk0 = d0 + 3.2, end0 = tk0 + 2.6;
  const bg = `<div class="abs" style="inset:0;z-index:0;background:radial-gradient(700px 600px at 50% 60%,rgba(194,102,141,.42),transparent 70%),radial-gradient(800px 700px at 100% 100%,rgba(126,40,86,.85),transparent 70%),radial-gradient(700px 600px at 0% 0%,rgba(110,36,78,.8),transparent 70%),linear-gradient(165deg,#43163A,#2E0E27 55%,#220A1C)"></div>`;
  const cap = (txt, sub) => `<div class="abs" style="left:0;top:230px;width:${W}px;text-align:center;z-index:20"><h1 style="font-size:84px;letter-spacing:-2px;color:${P.cream};text-shadow:0 10px 40px rgba(0,0,0,.35)">${txt}</h1>
    ${sub ? `<div style="font:600 34px/1.3 Inter;color:#F6D9E4;margin-top:18px">${sub}</div>` : ''}</div>`;
  const body = bg + stars([[880, 300, 26], [150, 420, 16, 0.8], [900, 1560, 14, 0.7]]) +
    A(0, 99, topBanner('✦ Google Sheets · Excel · Numbers ✦').replace('width:1500px', `width:${W}px`).replace('height:40px', 'height:64px').replace('font:800 14px', 'font:800 20px'), 'fade', 40) +
    A(0, 2.6, `<div class="abs" style="left:0;top:180px;width:${W}px;text-align:center;z-index:20"><div class="script" style="font-size:170px;line-height:1;color:${P.pink}">Debt-Free</div><h1 style="font-size:104px;color:${P.cream};margin-top:-16px">Payoff Planner</h1></div>`, 'up', 20) +
    A(0.3, 2.6, TB(win('s-dashboard', R(0, 0, 2224, 1600))), 'up', 6) +
    A(0.8, 2.6, gsSticker(60, 1440, { rot: -5, size: 1.4, sub: 'Spreadsheet template' }), 'pop', 22) +
    A(1.2, 2.6, seal(800, 560, 200, 'Instant', 'Download', '✦ ✦ ✦'), 'pop', 22) +
    A(2.6, d0, cap('Type your debts<br><em style="color:' + P.pink + '">once.</em>', ''), 'fade', 20) +
    A(2.6, d0, TB(sheetWin(ty.view, 'My Debts')), 'zoom', 6) +
    A(3.0, ty.rowDone + 0.4, sticker(80, 1440, 'Pink cells = type here', { emoji: '✍️', bg: P.berry, rot: -5, size: 34 }), 'pop', 22) +
    A(ty.rowDone, d0, sticker(560, 1440, 'Totals add up', { emoji: '✨', bg: P.gold, fg: P.ink, rot: 5, size: 32 }), 'pop', 22) +
    A(ty.extraAt - 0.3, d0, sticker(120, 1580, 'Extra money: 400', { emoji: '💰', bg: P.mint, rot: -4, size: 36 }), 'pop', 22) +
    A(d0, tk0, cap('Watch your date<br><em style="color:' + P.pink + '">move closer.</em>', ''), 'fade', 20) +
    A(d0, tk0, TB(sheetWin(dv, 'Dashboard')), 'zoom', 6) +
    A(d0 + 2.0, tk0, sticker(90, 1440, '5 months sooner!', { emoji: '🎉', bg: P.berry, rot: -5, size: 40 }), 'pop', 22) +
    A(d0 + 2.3, tk0, sticker(460, 1590, '$899 less interest', { emoji: '💸', bg: P.gold, fg: P.ink, rot: 5, size: 34 }), 'pop', 22) +
    A(tk0, end0, cap('Tick it off ✓', 'Month by month, for 30 years'), 'fade', 20) +
    A(tk0, end0, TB(sheetWin({ r: R(0, 0, 2418, 0), layers: [['s-tracker', 0], ['a-tracker', tk0 + 0.8]] }, 'Payment Tracker')), 'zoom', 6) +
    A(tk0 + 1.0, end0, sticker(80, 1440, 'Phone plan paid off', { emoji: '🎉', bg: P.berry, rot: -5, size: 36 }), 'pop', 22) +
    A(tk0 + 0.8, end0, sticker(640, 1580, 'Paid ✓', { bg: P.mint, rot: 5, size: 44 }), 'pop', 22) +
    A(end0, 99, `<div class="abs" style="inset:0;z-index:30;background:${P.cream}"></div>` + light(1).replace(/z-index:0/g, 'z-index:30').replace(/z-index:1"/g, 'z-index:30"'), 'fade', 30) +
    A(end0 + 0.1, 99, `<div class="abs" style="left:0;top:300px;width:${W}px;text-align:center;z-index:32"><div class="script" style="font-size:150px;color:${P.berry}">Celebrate</div><h1 style="font-size:92px;color:${P.ink};margin-top:-10px">every win.</h1></div>`, 'up', 32) +
    [['🌱', '25% done', P.mint], ['💪', 'Halfway!', P.berry], ['🔥', '75% done', P.goldDeep], ['🎉', 'Debt-free!', P.plum]]
      .map(([e, t, c], i) => A(end0 + 0.3 + i * 0.22, 99, sticker(i % 2 ? 560 : 120, 720 + i * 140, t, { emoji: e, bg: c, rot: [-6, 4, -3, 6][i], size: 44, z: 34 }), 'pop', 34)).join('') +
    A(end0 + 0.9, 99, confetti(40, 650, 1000, 700, 60, 5).replace(/z-index:13/g, 'z-index:33'), 'fade', 33) +
    A(end0 + 1.1, 99, gsSticker(250, 1330, { rot: -3, size: 1.5, sub: 'Excel · Numbers too' }), 'pop', 35) +
    A(end0 + 1.4, 99, `<div class="abs" style="left:0;top:1580px;width:${W}px;text-align:center;z-index:35"><div style="font:600 58px Fraunces;color:${P.ink}">QuietWins<em style="color:${P.berry}">Money</em></div>
      <div style="font:800 22px Inter;letter-spacing:.28em;color:${P.goldDeep};margin-top:14px">INSTANT DOWNLOAD ON ETSY</div></div>`, 'up', 35) + grain();
  return { W, H, OW: 1080, OH: 1920, T, body, file: 'social-vertical-video.mp4', stills: [1.8, 4.6, 7.6, 9.8, 11.0, 13.2, 17.5] };
}

const CSS = `.hand{font-family:Hand,cursive}.shot{position:absolute;overflow:hidden}.shot img{position:absolute;max-width:none;display:block}`;
async function render(v, browser, stillsOnly) {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = path.join(__dirname, '.video.html');
  fs.writeFileSync(tmp, K.page(v.W, v.H, v.body, 0, CSS).replace('</body>', () => `<script>${SCRIPT}</script></body>`));
  const pg = await (await browser.newContext({ viewport: { width: v.W, height: v.H }, deviceScaleFactor: 1 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(600);
  if (stillsOnly) {
    for (const t of v.stills) {
      await pg.evaluate((t) => window.frame(t), t);
      await pg.screenshot({ path: path.join(OUT, `still-${v.file.split('-')[0]}-${t}.jpg`), type: 'jpeg', quality: 80 });
    }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${v.OW}:${v.OH}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, v.file)]);
    for (let f = 0; f < FPS * v.T; f++) {
      await pg.evaluate((t) => window.frame(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    console.log('  ', v.file);
  }
  await pg.close();
  fs.unlinkSync(tmp);
}

async function main() {
  const args = process.argv.slice(2), stillsOnly = args.includes('stills');
  const which = args.filter((a) => a !== 'stills');
  const browser = await chromium.launch();
  for (const [name, fn] of [['etsy', etsy], ['vertical', vertical]]) {
    if (which.length && !which.includes(name)) continue;
    await render(fn(), browser, stillsOnly);
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
