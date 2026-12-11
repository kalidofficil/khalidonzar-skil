/*
 * make_listing_photos.js: the Etsy listing photos for Cozy Paycheck Budget 2027.
 *
 *   python3 make_shots.py            (first: sharp shots of every tab -> mockup-shots/)
 *   node make_listing_photos.js       (all photos)
 *   node make_listing_photos.js 03 08 (only some)
 *
 * Output: listing-photos/01-cover.jpg ... (3000 x 2250, 4:3).
 * Every screen is a real render of the spreadsheet with its example data (LibreOffice,
 * today = 15 Jan 2027). The spreadsheet window, devices and decorations are drawn in CSS
 * with the shop's brand kit (shared with the Money Planner listing photos).
 * SHOTS=/some/dir to read the shots from another folder.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const KIT = path.join(__dirname, '..', 'money-planner-app', 'delivery');
const K = require(path.join(KIT, 'brand-kit.js'));
const D = require(path.join(KIT, 'desk-scene.js'));
const { C, TINT, phone, lines, strip, badge, ring, logo, leaf, coin, sparkle, floor, page } = K;

const W = 1500, H = 1125;
const OUT = path.join(__dirname, 'listing-photos');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'mockup-shots');

// ---- Icons: the brand kit's, plus a few for spreadsheets --------------------------------
const MY = {
  sheet: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11"/>',
  print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v6.5H7z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1A4 4 0 0 0 20.5 10C20.5 6.4 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.4" r="1.1"/><circle cx="15" cy="7.6" r="1.1"/>',
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 6.3 3.2 3.2 0 0 0 4.5 11a3.3 3.3 0 0 0 1.3 5.4A3.2 3.2 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.4V6.4C12 5 10.9 4 9.5 4zM14.5 4a3 3 0 0 1 2.9 2.3A3.2 3.2 0 0 1 19.5 11a3.3 3.3 0 0 1-1.3 5.4A3.2 3.2 0 0 1 14.5 20c-1.4 0-2.5-1-2.5-2.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'
};
const icon = (name, size = 26, color = 'currentColor', sw = 1.8) => MY[name]
  ? `<svg width="${size}" height="${size}" style="color:${color}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MY[name]}</svg>`
  : K.icon(name, size, color, sw);

// ---- Shots ------------------------------------------------------------------------------
if (!fs.existsSync(path.join(SHOTS, 'shots.json'))) {
  console.log('Making the tab shots first (python3 make_shots.py)...');
  execFileSync('python3', [path.join(__dirname, 'make_shots.py'), SHOTS], { stdio: 'inherit' });
}
const META = JSON.parse(fs.readFileSync(path.join(SHOTS, 'shots.json'), 'utf8'));
const S = {};
for (const [k, m] of Object.entries(META)) S[k] = { key: k, src: 'data:image/png;base64,' + fs.readFileSync(path.join(SHOTS, m.file)).toString('base64'), w: m.w, h: m.h, words: m.words };

// Box of the nth word that starts with `t` (shot pixels).
function word(k, t, nth = 0) {
  const hits = S[k].words.filter((w) => w[0].startsWith(t));
  if (!hits[nth]) throw new Error(`word "${t}" (#${nth}) not found in ${k}`);
  const [, x, y, w, h] = hits[nth];
  return { x, y, w, h };
}
// Union of word boxes, grown by pad. parts: [text, nth] or text.
function area(k, parts, pad = 10) {
  const bs = parts.map((p) => (Array.isArray(p) ? word(k, p[0], p[1]) : word(k, p)));
  const x1 = Math.min(...bs.map((b) => b.x)) - pad, y1 = Math.min(...bs.map((b) => b.y)) - pad;
  const x2 = Math.max(...bs.map((b) => b.x + b.w)) + pad, y2 = Math.max(...bs.map((b) => b.y + b.h)) + pad;
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
const row = (k, t, nth = 0, x1 = 0, x2 = null, pad = 8) => { const b = word(k, t, nth); return { x: x1, y: b.y - pad, w: (x2 == null ? S[k].w : x2) - x1, h: b.h + 2 * pad }; };

// ---- A spreadsheet window (our own generic drawing, no app branding) ---------------------
const TABS = [['Start Here', '#A3506B'], ['Setup', '#A3506B'], ['Today', '#076A5A'], ['Money Log', '#A3506B'], ['Paycheck Plan', '#076A5A'], ['Paychecks', '#6B55A6'],
  ['Bills', '#9A5B00'], ['Calendar', '#2C6A8A'], ['Daily', '#2C6A8A'], ['Month', '#2C6A8A'], ['50-30-20', '#6B55A6'], ['Savings Jars', '#076A5A'],
  ['Debt Payoff', '#A3506B'], ['Net Worth', '#076A5A'], ['Subscriptions', '#6B55A6'], ['Year', '#A3506B']];

/*
 * sheetWin(shot, x, y, w, h, o): a spreadsheet window showing a tab.
 *   o.tab = active tab name, o.view = {x, y, w} part of the shot to show (shot px; w sets the zoom),
 *   o.rot, o.z, o.shadow, o.chromeless (no outer frame: used inside the laptop).
 * Returns { html, rect(r) } where rect maps a shot-pixel box to canvas px (unrotated windows).
 */
function sheetWin(shot, x, y, w, h, o = {}) {
  const s = o.scale || w / 1000;
  const tb = 40 * s, mb = 30 * s, fb = 30 * s, bb = 38 * s, chrome = tb + mb + fb;
  const view = Object.assign({ x: 0, y: 0, w: shot.w }, o.view || {});
  const k = w / view.w, ch = h - chrome - bb;
  const bg = o.night ? '#241821' : '#FBF4F2';
  const pill = (pw) => `<i style="display:inline-block;width:${pw * s}px;height:${14 * s}px;border-radius:${7 * s}px;background:#E9E1DE;margin-right:${10 * s}px"></i>`;
  const tabs = TABS.map(([n, col]) => n === o.tab
    ? `<span style="padding:0 ${12 * s}px;height:100%;display:inline-flex;align-items:center;background:#fff;color:${col};font-weight:700;border-bottom:${3 * s}px solid ${col};box-shadow:0 0 0 1px #E6DEDB">${n}</span>`
    : `<span style="padding:0 ${10 * s}px;height:100%;display:inline-flex;align-items:center;color:#6B5763;border-bottom:${3 * s}px solid ${col}33">${n}</span>`).join('');
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 2};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}
      background:#fff;overflow:hidden;font-family:Inter,sans-serif;${o.chromeless ? '' : `border-radius:${14 * s}px;box-shadow:${o.shadow || '0 40px 80px -24px rgba(46,31,42,.42),0 4px 12px rgba(46,31,42,.08)'};border:1px solid #E6DEDB;`}">
    <div style="height:${tb}px;display:flex;align-items:center;gap:${10 * s}px;padding:0 ${16 * s}px;background:#fff">
      <span style="width:${24 * s}px;height:${24 * s}px;border-radius:${6 * s}px;background:${C.rose};display:grid;place-items:center">${icon('sheet', 16 * s, '#fff', 2.2)}</span>
      <b style="font-size:${17 * s}px;font-weight:600;color:${C.ink};white-space:nowrap">Cozy Paycheck Budget 2027</b>
      <span style="font-size:${13 * s}px;color:#9B8A92;white-space:nowrap">· Saved</span>
      <span style="margin-left:auto;display:flex;gap:${8 * s}px"><i style="width:${70 * s}px;height:${22 * s}px;border-radius:${11 * s}px;background:${C.roseSoft}"></i><i style="width:${22 * s}px;height:${22 * s}px;border-radius:50%;background:#E9E1DE"></i></span></div>
    <div style="height:${mb}px;display:flex;align-items:center;padding:0 ${16 * s}px;gap:${16 * s}px;font-size:${13 * s}px;color:#6B5763;white-space:nowrap">
      <span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Data</span><span style="margin-left:${10 * s}px">${pill(30)}${pill(50)}${pill(24)}${pill(60)}${pill(36)}</span></div>
    <div style="height:${fb}px;display:flex;align-items:center;padding:0 ${16 * s}px;gap:${10 * s}px;border-top:1px solid #EEE7E4;border-bottom:1px solid #EEE7E4;font-size:${13 * s}px;color:#9B8A92">
      <i style="font-style:italic;font-family:Georgia,serif">fx</i><i style="width:1px;height:60%;background:#E6DEDB"></i></div>
    <div style="position:relative;height:${ch}px;overflow:hidden;background:${bg}">
      <img src="${shot.src}" style="position:absolute;left:${-view.x * k}px;top:${-view.y * k}px;width:${shot.w * k}px;max-width:none"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:${bb}px;display:flex;align-items:stretch;gap:${2 * s}px;padding:0 ${10 * s}px;background:#F7F2F0;border-top:1px solid #E6DEDB;font-size:${13 * s}px;white-space:nowrap;overflow:hidden">
      <span style="display:inline-flex;align-items:center;padding:0 ${10 * s}px;color:#9B8A92;font-size:${18 * s}px">+</span>${tabs}</div>
  </div>`;
  const rect = (r) => ({ x: x + (r.x - view.x) * k, y: y + chrome + (r.y - view.y) * k, w: r.w * k, h: r.h * k });
  return { html, rect, k, content: { x, y: y + chrome, w, h: ch } };
}

// A laptop with a spreadsheet window on its screen.
function laptopSheet(shot, x, y, w, o = {}) {
  const p = Math.round(w * 0.024), sw = w - 2 * p, sh = Math.round(sw * 0.625);
  const win = sheetWin(shot, 0, 0, sw, sh, Object.assign({ chromeless: true }, o));
  const ox = x + p, oy = y + p * 1.25;
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${o.z || 2}">
    <div class="lt-lid" style="padding:${p * 1.25}px ${p}px ${p * 1.5}px;border-radius:${w * 0.03}px ${w * 0.03}px ${w * 0.008}px ${w * 0.008}px">
      <i class="lt-cam" style="top:${p * 0.45}px;width:${p * 0.32}px;height:${p * 0.32}px"></i>
      <div style="position:relative;width:${sw}px;height:${sh}px;border-radius:4px;overflow:hidden">${win.html}</div></div>
    <div class="lt-base" style="height:${w * 0.032}px;margin:0 -${w * 0.075}px;border-radius:0 0 ${w * 0.05}px ${w * 0.05}px"></div></div>`;
  const rect = (r) => { const q = win.rect(r); return { x: q.x + ox, y: q.y + oy, w: q.w, h: q.h }; };
  return { html, rect, h: sh + p * 2.75 + w * 0.032 };
}

// A phone showing a tab in a spreadsheet app (screen pre-rendered to a PNG, see phoneShots).
const PHONE_W = 390;
function phoneSheet(key, x, y, w, o = {}) {
  const ps = PS[key];
  const P = phone({ src: ps.src, w: PHONE_W, h: ps.h, marks: {} }, x, y, w, o);
  const rect = (r) => ({ x: P.screen.x + (r.x - ps.view.x) * ps.k * P.sc, y: P.screen.y + (ps.head + (r.y - ps.view.y) * ps.k) * P.sc, w: r.w * ps.k * P.sc, h: r.h * ps.k * P.sc });
  return Object.assign({}, P, { rect });
}
const PS = {};
async function phoneShots(browser) {
  const ctx = await browser.newContext({ viewport: { width: PHONE_W, height: 800 }, deviceScaleFactor: 3 });
  const pg = await ctx.newPage();
  for (const [key, cut, hgt] of [['b-today', 1540, 790], ['n-today', 1540, 790]]) {
    const sh = S[key], night = key[0] === 'n', head = 50, foot = 40;
    const view = { x: 0, y: 0, w: cut }, k = PHONE_W / cut, ch = hgt - head - foot;
    const html = `<!doctype html><html><head><style>${fontCss()}*{margin:0;box-sizing:border-box}body{width:${PHONE_W}px;height:${hgt}px;overflow:hidden;font-family:Inter,sans-serif;background:${night ? '#241821' : '#FBF4F2'}}</style></head><body>
      <div style="height:${head}px;display:flex;align-items:center;gap:10px;padding:0 14px;background:#fff;border-bottom:1px solid #EEE7E4">
        <span style="font-size:22px;color:#6B5763">‹</span><span style="width:24px;height:24px;border-radius:6px;background:${C.rose};display:grid;place-items:center">${icon('sheet', 15, '#fff', 2.2)}</span>
        <b style="font-size:15px;color:${C.ink};font-weight:600">Cozy Paycheck Budget 2027</b></div>
      <div style="height:${ch}px;overflow:hidden;position:relative"><img src="${sh.src}" style="position:absolute;left:0;top:0;width:${sh.w * k}px"></div>
      <div style="height:${foot}px;display:flex;align-items:stretch;gap:2px;padding:0 8px;background:#F7F2F0;border-top:1px solid #E6DEDB;font-size:12.5px;white-space:nowrap;overflow:hidden">
        <span style="display:inline-flex;align-items:center;padding:0 8px;color:#9B8A92;font-size:17px">+</span>
        <span style="display:inline-flex;align-items:center;padding:0 9px;color:#6B5763;border-bottom:3px solid #A3506B33">Setup</span>
        <span style="display:inline-flex;align-items:center;padding:0 10px;background:#fff;color:#076A5A;font-weight:700;border-bottom:3px solid #076A5A">Today</span>
        <span style="display:inline-flex;align-items:center;padding:0 9px;color:#6B5763;border-bottom:3px solid #A3506B33">Money Log</span>
        <span style="display:inline-flex;align-items:center;padding:0 9px;color:#6B5763;border-bottom:3px solid #076A5A33">Paycheck Plan</span></div></body></html>`;
    await pg.setViewportSize({ width: PHONE_W, height: hgt });
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    PS[key] = { src: 'data:image/png;base64,' + (await pg.screenshot()).toString('base64'), h: hgt, head, view, k };
  }
  await ctx.close();
}
// The brand fonts, for the phone screens (the photo pages get them from the brand kit).
function fontCss() {
  const f = (n) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '..', 'money-planner-app', 'src', 'fonts', n)).toString('base64');
  return `@font-face{font-family:Inter;font-weight:400;src:url(${f('inter-latin-400-normal.woff2')})}@font-face{font-family:Inter;font-weight:600;src:url(${f('inter-latin-600-normal.woff2')})}@font-face{font-family:Inter;font-weight:700;src:url(${f('inter-latin-700-normal.woff2')})}`;
}

// ---- Small layout helpers ---------------------------------------------------------------
const head = (x, y, w, kick, title, lead, size = 70, align = 'left') =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};z-index:4">
    ${kick ? `<div class="kicker" style="margin-bottom:22px"><i></i>${kick}</div>` : ''}
    <h2 style="font-size:${size}px">${title}</h2>
    ${lead ? `<p class="lead" style="margin-top:18px">${lead}</p>` : ''}</div>`;
const callout = (x, y, w, ic, title, text, t = 0) =>
  `<div class="co" style="left:${x}px;top:${y}px;width:${w}px;z-index:7"><div class="ci" style="background:${TINT[t][0]}">${icon(ic, 28, TINT[t][1], 2)}</div><div><b>${title}</b>${text ? `<span>${text}</span>` : ''}</div></div>`;
// A zoomed crop of a shot in a card with a title. r = shot px.
function zoom(shot, r, x, y, w, ic, title, text, t = 0, night = false) {
  const iw = w - 24, s = iw / r.w, ih = r.h * s;
  const html = `<div class="abs card" style="left:${x}px;top:${y}px;width:${w}px;padding:12px;z-index:7;box-shadow:0 30px 60px -18px rgba(46,31,42,.35)">
    <div style="display:grid;grid-template-columns:48px 1fr;gap:12px;align-items:center;padding:6px 8px 14px">
      <span style="width:48px;height:48px;border-radius:15px;background:${TINT[t][0]};display:grid;place-items:center">${icon(ic, 26, TINT[t][1], 2)}</span>
      <div><b style="display:block;font-size:22px;line-height:1.2">${title}</b>${text ? `<span style="display:block;font-size:16.5px;color:${C.muted};margin-top:2px;line-height:1.3">${text}</span>` : ''}</div></div>
    <div style="width:${iw}px;height:${ih}px;border-radius:14px;border:1.5px solid ${C.line};background:url(${shot.src}) no-repeat ${night ? '#241821' : '#FBF4F2'};background-size:${shot.w * s}px auto;background-position:-${r.x * s}px -${r.y * s}px"></div></div>`;
  return { html, h: ih + 92, left: { x: x + 4, y: y + 92 + ih / 2 }, right: { x: x + w - 4, y: y + 92 + ih / 2 }, top: { x: x + w / 2, y: y + 4 }, bottom: { x: x + w / 2, y: y + 92 + ih } };
}
// A magnified strip of a shot (no title), e.g. one table row.
function strip2(shot, r, x, y, w, rot = 0, night = false) {
  const s = w / r.w, h = r.h * s;
  return { html: `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:7;border-radius:12px;transform:rotate(${rot}deg);background:url(${shot.src}) no-repeat ${night ? '#241821' : '#fff'};background-size:${shot.w * s}px auto;background-position:-${r.x * s}px -${r.y * s}px;border:3px solid #fff;box-shadow:0 0 0 3px ${C.rose},0 26px 50px -16px rgba(46,31,42,.45)"></div>`, h };
}
const chip = (txt, ic, t = 0, extra = '') => `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25);font-size:19px;padding:11px 18px;${extra}"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${TINT[t][0]}">${icon(ic, 19, TINT[t][1], 2.2)}</span>${txt}</span>`;
const mid = (r, side) => side === 'l' ? { x: r.x - 6, y: r.y + r.h / 2 } : side === 'r' ? { x: r.x + r.w + 6, y: r.y + r.h / 2 } : side === 't' ? { x: r.x + r.w / 2, y: r.y - 6 } : { x: r.x + r.w / 2, y: r.y + r.h + 6 };
const checkList = (items, size = 23) => items.map(([t, s]) => `<div style="display:grid;grid-template-columns:38px 1fr;gap:14px;align-items:start;margin-bottom:18px">
  <span style="width:38px;height:38px;border-radius:50%;background:${C.mint};display:grid;place-items:center">${icon('check', 22, C.mintInk, 2.6)}</span>
  <div><b style="font-size:${size}px;display:block;line-height:1.25">${t}</b>${s ? `<span style="font-size:18px;color:${C.muted};line-height:1.35;display:block;margin-top:2px">${s}</span>` : ''}</div></div>`).join('');

// ---- Design helpers -----------------------------------------------------------------------
const INK = C.ink, ROSE = C.rose, NIGHT = '#241821';
const LIGHT_PINK = '#F4B8C9';

// A crop of a tab, from y1 to y2 (shot px). x2 = right edge, or the last word on those rows + pad.
function box(k, y1, y2, x1 = 0, x2 = null, padR = 46) {
  if (x2 == null) x2 = Math.max(...S[k].words.filter((w) => w[2] >= y1 && w[2] + w[4] <= y2).map((w) => w[1] + w[3])) + padR;
  return { x: x1, y: y1, w: Math.min(x2, S[k].w) - x1, h: y2 - y1 };
}

/*
 * card(k, r, x, y, w, o): a floating crop of a tab (shot region r) at canvas x, y, width w.
 *   o.rot, o.z, o.label (small tab name pill above), o.night, o.radius, o.shadow
 * Returns { html, h, map(rect) } where map turns a shot-px rect into canvas px (ignores rotation).
 */
function card(k, r, x, y, w, o = {}) {
  const sh = S[k], s = w / r.w, h = r.h * s;
  const bg = o.night || k[0] === 'n' ? NIGHT : '#FBF4F2';
  const rad = o.radius == null ? 18 : o.radius;
  const label = o.label ? `<div style="position:absolute;left:14px;top:-46px;z-index:2"><span class="chip" style="background:${o.labelBg || INK};color:#fff;font-size:15px;padding:7px 13px;letter-spacing:.4px;box-shadow:0 8px 18px -8px rgba(46,31,42,.5)">${icon('sheet', 15, '#fff', 2.2)}${o.label}</span></div>` : '';
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 3};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}">
    ${label}<div style="position:absolute;inset:0;border-radius:${rad}px;overflow:hidden;background:url(${sh.src}) no-repeat ${bg};background-size:${sh.w * s}px auto;background-position:-${r.x * s}px -${r.y * s}px;
      box-shadow:${o.shadow || '0 50px 90px -30px rgba(46,31,42,.45),0 12px 24px -12px rgba(46,31,42,.18)'};outline:${o.border || `5px solid rgba(255,255,255,.95)`};"></div></div>`;
  const map = (q) => ({ x: x + (q.x - r.x) * s, y: y + (q.y - r.y) * s, w: q.w * s, h: q.h * s });
  return { html, h, w, s, map };
}

// A soft highlight over part of a card (canvas rect).
const glow = (q, col = ROSE, pad = 6, rad = 10, z = 6) => `<div class="abs" style="left:${q.x - pad}px;top:${q.y - pad}px;width:${q.w + 2 * pad}px;height:${q.h + 2 * pad}px;border-radius:${rad}px;border:3.5px solid ${col};box-shadow:0 0 0 7px ${col}2E,0 14px 30px -10px ${col}88;z-index:${z}"></div>`;

// Hand-drawn arrow from (x1, y1) to (x2, y2). bend > 0 curves to the left of the direction.
function arrow(x1, y1, x2, y2, bend = 0.25, col = C.roseInk, z = 8) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  const tx = x2 - cx, ty = y2 - cy, L = Math.hypot(tx, ty) || 1, ux = tx / L, uy = ty / L, hl = 20, hw = 0.5;
  const a1 = [x2 - hl * (ux * Math.cos(hw) - uy * Math.sin(hw)), y2 - hl * (uy * Math.cos(hw) + ux * Math.sin(hw))];
  const a2 = [x2 - hl * (ux * Math.cos(-hw) - uy * Math.sin(-hw)), y2 - hl * (uy * Math.cos(-hw) + ux * Math.sin(-hw))];
  return `<svg class="abs" style="left:0;top:0;z-index:${z};overflow:visible" width="${W}" height="${H}"><g fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}"/><path d="M${a1[0]} ${a1[1]} L${x2} ${y2} L${a2[0]} ${a2[1]}"/></g></svg>`;
}
// Handwritten note.
const note = (x, y, w, txt, o = {}) => `<div class="hand" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;font-size:${o.size || 38}px;color:${o.col || C.roseInk};text-align:${o.align || 'left'};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}">${txt}</div>`;

// Dark slide background (plum), above the light blobs.
const dark = () => `<div class="abs" style="inset:0;z-index:0;background:
    radial-gradient(900px 700px at 8% 0%, rgba(163,80,107,.55), transparent 60%),
    radial-gradient(800px 700px at 100% 100%, rgba(7,106,90,.35), transparent 60%),
    radial-gradient(600px 500px at 95% 5%, rgba(107,85,166,.35), transparent 60%), ${NIGHT}"></div>
  <div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(255,255,255,.07) 1.3px, transparent 1.5px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 75%)"></div>`;
const logoD = (x = 80, y = 62) => `<div class="logo" style="left:${x}px;top:${y}px;z-index:9;color:#fff"><img src="${K.LOGO}" alt=""><span>QuietWins<em style="color:${LIGHT_PINK}">Money</em></span></div>`;
const kick = (txt, darkBg = false) => `<div class="kicker" style="${darkBg ? 'background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#F7DCE4;box-shadow:none' : ''}"><i></i>${txt}</div>`;
// Title block. dk = on a dark slide.
const title = (x, y, w, k, t, lead, size = 72, dk = false, align = 'left') => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:5;text-align:${align}">
  ${k ? `<div style="margin-bottom:24px">${kick(k, dk)}</div>` : ''}
  <h2 style="font-size:${size}px;${dk ? 'color:#fff' : ''}">${dk ? t.replace(/<em>/g, `<em style="color:${LIGHT_PINK}">`) : t}</h2>
  ${lead ? `<p class="lead" style="margin-top:20px;${dk ? 'color:#D8C4CD' : ''}">${lead}</p>` : ''}</div>`;
// Big stat: label + big number.
const stat = (x, y, label, big, sub, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:${o.z || 7};${o.w ? `width:${o.w}px;` : ''}${o.rot ? `transform:rotate(${o.rot}deg);` : ''}${o.card === false ? '' : `padding:20px 26px;border-radius:24px;${o.dk ? 'background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16)' : 'background:#fff;border:1.5px solid ' + C.line + ';box-shadow:0 30px 60px -24px rgba(46,31,42,.35)'};`}">
  <span style="display:block;font-size:${o.ls || 15}px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${o.dk ? '#D8C4CD' : C.muted}">${label}</span>
  <b style="display:block;font-family:Fraunces,serif;font-weight:600;font-size:${o.size || 64}px;line-height:1.05;letter-spacing:-1.5px;color:${o.col || (o.dk ? '#fff' : INK)};white-space:nowrap">${big}</b>
  ${sub ? `<span style="display:block;font-size:${o.ss || 18}px;color:${o.dk ? '#D8C4CD' : C.muted};margin-top:2px">${sub}</span>` : ''}</div>`;
const pillRow = (y, items, dk = false) => `<div class="abs" style="left:0;right:0;top:${y}px;display:flex;justify-content:center;gap:14px;z-index:9">` +
  items.map(([ic, t, k]) => `<span class="chip" style="font-size:19px;padding:11px 18px;${dk ? 'background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16);color:#fff' : `background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25)`}"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${TINT[k][0]}">${icon(ic, 19, TINT[k][1], 2.2)}</span>${t}</span>`).join('') + '</div>';

// Named crops (shot px at 300 dpi; see make_shots.py).
const R = {
  todayTop: () => box('b-today', 300, 1590, 20, 1530),
  todayHero: () => box('b-today', 300, 1000, 20, 1530),
  todayRows: () => box('b-today', 980, 1590, 20, 1530),
  todayWins: () => box('b-today', 1670, 2290, 20, 1530),
  payTable: () => box('b-paychecks', 385, 1200, 30, 2841),
  payBanner: () => box('b-paychecks', 215, 290, 30, 2841),
  ppSum: () => box('b-paycheck-plan', 590, 1120, 20, 920),
  ppBills: () => box('b-paycheck-plan', 365, 1110, 925, null, 30),
  cal: () => box('b-calendar', 210, 1700, 20, 2160),
  daily: () => box('b-daily', 330, 860, 1840, 2766),
  dailyLow: () => box('b-daily', 190, 312, 240, 1480),
  dailyRows: () => box('b-daily', 370, 1330, 30, 1830),
  debtTable: () => box('b-debt', 620, 1010, 20, null, 40),
  debtPlan: () => box('b-debt', 1500, 2090, 20, 1140),
  debtChart: () => box('b-debt', 1500, 2210, 1300, 2786),
  monthSum: () => box('b-month', 315, 770, 20, null, 40),
  monthBudget: () => box('b-month', 1150, 1910, 20, 1240),
  monthDonut: () => box('b-month', 1150, 1910, 1270, null, 30),
  split: () => box('b-50-30-20', 390, 900, 20, 1830),
  splitDonut: () => box('b-50-30-20', 985, 1690, 20, 1300),
  biggest: () => box('b-50-30-20', 250, 1010, 1870, null, 30),
  jars: () => box('b-jars', 270, 975, 30, 2817)
};

// ---- The photos ----------------------------------------------------------------------
const PHOTOS = [
  ['01-cover', () => {
    const deskY = 760;
    const L = laptopSheet(S['b-paycheck-plan'], 320, 430, 800, { tab: 'Paycheck Plan', z: 3, view: { x: 0, y: 0, w: 2040 } });
    const P = phoneSheet('b-today', 1085, 470, 250, { z: 6, rot: 4 });
    return D.room(W, H, deskY) +
      `<div class="abs" style="left:0;right:0;top:40px;text-align:center;z-index:5"><span style="display:inline-flex;align-items:center;gap:14px;font-size:16px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.roseInk}">
        <i style="width:60px;height:1.5px;background:${C.roseInk};opacity:.5"></i><img src="${K.LOGO}" style="width:28px" alt="">QuietWinsMoney · 2027<i style="width:60px;height:1.5px;background:${C.roseInk};opacity:.5"></i></span></div>
      <h1 class="abs" style="left:0;right:0;top:80px;text-align:center;font-size:112px;z-index:5;letter-spacing:-3px;line-height:1">Paycheck <em>Budget</em></h1>
      <div class="abs" style="left:0;right:0;top:204px;text-align:center;z-index:5;font-size:30px;font-weight:600;color:${C.muted};letter-spacing:-.2px">Know what’s safe to spend until <b style="color:${INK}">every</b> payday</div>
      <div class="abs" style="left:0;right:0;top:262px;display:flex;justify-content:center;gap:12px;z-index:6">
        <span class="chip" style="background:${INK};color:#fff;font-size:18px;padding:10px 18px">${icon('sheet', 18, '#fff', 2.2)}Google Sheets + Excel</span>
        <span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:18px;padding:10px 18px">Weekly · biweekly · monthly</span></div>` +
      D.plant(1330, 870, 0.9) + D.contact(200, 880, 1050, 60, 0.38) + L.html +
      D.contact(1070, 980, 300, 40, 0.42) + P.html +
      D.mug(130, 965, 0.95) + D.notebooks(10, 1040, 240) +
      stat(36, 470, 'Left until payday', '$1,158.27', 'safe to spend: $165 a day', { size: 54, rot: -4, col: C.mintInk, z: 8 }) +
      stat(1110, 330, 'Debt-free', 'Oct 2029', '33 months to go', { size: 46, rot: 4, z: 8 }) +
      note(40, 680, 270, 'budget by paycheck, not by month ♡', { rot: -6, size: 34 }) +
      badge(1300, 40, 168, 'Bonus', '4 free', 'printables', 10) +
      pillRow(1050, [['calendar', '16 tabs, all set up', 0], ['palette', '2 cozy themes', 3], ['brain', 'ADHD-friendly', 1], ['lock', 'No bank login', 2]]);
  }],

  ['02-today', () => {
    const k = 'b-today', r = R.todayTop();
    const Cd = card(k, r, 700, 210, 720, { z: 4 });
    const big = Cd.map(area(k, ['$1,158.27'], 14)), per = Cd.map(row(k, 'Safe', 0, 30, 1500, 12)), low = Cd.map(row(k, 'Lowest', 0, 30, 1500, 12));
    const P = '#F7DCE4';
    return dark() + logoD() +
      title(80, 190, 560, 'Today tab', 'Open it.<br><em>Know</em> what’s left.', 'Everything flows into one calm screen.', 76, true) +
      Cd.html + glow(big, '#8FE0C8', 8, 16) + glow(per, LIGHT_PINK, 4, 8) + glow(low, LIGHT_PINK, 4, 8) +
      note(860, 56, 560, 'updates every time you log a spend', { col: P, rot: -2, size: 36 }) + arrow(1000, 108, big.x + 120, big.y - 12, 0.2, P) +
      note(90, 660, 330, 'your daily amount', { col: P, rot: -3, size: 38 }) + arrow(390, 690, per.x - 14, per.y + per.h / 2, -0.2, P) +
      note(90, 820, 400, 'the dip before payday, seen early', { col: P, rot: -3, size: 38 }) + arrow(470, 860, low.x - 14, low.y + low.h / 2, 0.15, P) +
      `<div class="abs" style="left:700px;top:${210 + Cd.h + 50}px;width:720px;display:flex;flex-wrap:wrap;gap:12px;z-index:8">` + [['clock', 'Days until payday'], ['bills', 'Bills still due'], ['calendar', 'Next bill'], ['sparkle', 'Gentle wins']].map(([ic, t]) => `<span class="chip" style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16);color:#fff;font-size:18px;padding:10px 16px">${icon(ic, 18, '#8FE0C8', 2.2)}${t}</span>`).join('') + '</div>' +
      sparkle(660, 160, 28, LIGHT_PINK) + sparkle(1440, 1040, 22, '#8FE0C8');
  }],

  ['03-paychecks', () => {
    const k = 'b-paychecks', r = R.payTable();
    const Cd = card(k, r, 70, 420, 1360, { label: 'Paychecks tab', z: 4 });
    const r1 = Cd.map(row(k, 'On', 0, 30, 2841, 8)), r11 = Cd.map(row(k, 'Tight', 0, 30, 2841, 8));
    return logo() + title(80, 130, 820, '', 'Budget by <em>paycheck</em>,<br>not by month.', '', 76) +
      `<p class="lead abs" style="left:900px;top:160px;width:540px;z-index:5">All 26 paydays of 2027 on one page: what each one covers and what is left.</p>` +
      Cd.html + glow(r1, C.mintInk, 4, 8) + glow(r11, ROSE, 4, 8) +
      note(1040, 300, 400, 'paycheck 1: on track ✓', { col: C.mintInk, size: 38, rot: -2, align: 'right' }) + arrow(1300, 352, r1.x + r1.w - 90, r1.y - 6, -0.3, C.mintInk) +
      note(780, 420 + Cd.h + 40, 660, 'paycheck 11 is a tight one: you see it in January, not in June', { size: 38, rot: -2, align: 'right' }) + arrow(1160, 420 + Cd.h + 40, r11.x + r11.w - 150, r11.y + r11.h + 8, 0.3) +
      stat(80, 420 + Cd.h + 40, 'This year', '$52,425', '26 paychecks coming in', { size: 52, w: 300 }) +
      pillRow(1045, [['calendar', 'Weekly, every 2 weeks, twice a month or monthly', 0], ['plus', 'Side income + carried-over money', 1]]);
  }],

  ['04-daily', () => {
    const k = 'b-daily';
    const C1 = card(k, R.daily(), 560, 170, 870, { label: 'Daily tab', z: 4 });
    const C2 = card(k, R.dailyLow(), 560, 170 + C1.h + 40, 870, { z: 5, radius: 14 });
    return dark() + logoD() +
      title(80, 190, 450, '', 'See the <em>dip</em> before it happens.', 'Your balance for every day of the year, with paydays and bills already in.', 66, true) +
      C1.html + C2.html +
      stat(80, 760, 'Lowest before payday', '$1,176', 'on Tue, Jan 19', { dk: true, size: 60, col: '#8FE0C8' }) +
      note(620, 170 + C1.h + C2.h + 70, 760, 'no more surprise overdrafts ♡', { col: '#F7DCE4', size: 42, align: 'center', rot: -2 }) +
      sparkle(1450, 120, 24, LIGHT_PINK);
  }],

  ['05-debt', () => {
    const k = 'b-debt';
    const C1 = card(k, R.debtTable(), 70, 430, 1360, { label: 'Debt Payoff tab', z: 4 });
    const y2 = 430 + C1.h + 60;
    const C2 = card(k, R.debtChart(), 640, y2, 800, { z: 5, rot: 1.5 });
    const gone = C1.map(area(k, ['Order', 'Gone', ['2029', 2]], 14));
    return logo() + title(80, 130, 820, 'Snowball or avalanche', 'See your <em>debt-free date</em>.', '', 72) +
      stat(1010, 120, 'Debt-free by', 'Oct 2029', '33 months to go · $2,611 less interest', { size: 88, col: C.roseInk, w: 430 }) +
      C1.html + glow(gone, ROSE, 4, 10) + C2.html +
      note(90, y2 + 10, 500, 'each debt shows the month it’s gone', { size: 40, rot: -3 }) + arrow(560, y2 + 60, gone.x + gone.w * 0.4, gone.y + gone.h + 10, 0.3) +
      note(90, y2 + 200, 500, 'pay the minimums + your extra, and it rolls down to the next debt ✓', { size: 34, rot: -2, col: C.mintInk }) +
      leaf(20, 1010, 90, -12);
  }],

  ['06-bills', () => {
    const C1 = card('b-calendar', R.cal(), 560, 330, 880, { label: 'Calendar tab', z: 3, rot: 1.5 });
    const C2 = card('b-paycheck-plan', R.ppBills(), 70, 420, 560, { label: 'Paycheck Plan', z: 5, rot: -2 });
    return logo() + title(80, 130, 1340, '', 'Every bill in the <em>right paycheck</em>.', 'Monthly, every 3 months, every 6 months or yearly. Each bill lands in the paycheck that pays it.', 66) +
      C1.html + C2.html +
      note(90, 420 + C2.h + 50, 480, 'tick it when it’s paid ✓', { size: 42, rot: -3, col: C.mintInk }) +
      note(1040, 1050, 380, 'paydays in mint', { size: 36, rot: -2, col: C.mintInk, align: 'right' }) +
      sparkle(1450, 300, 24);
  }],

  ['07-where-it-went', () => {
    const C1 = card('b-month', R.monthBudget(), 70, 330, 640, { label: 'Month tab', z: 4, rot: -1.5 });
    const C2 = card('b-50-30-20', R.split(), 650, 300, 780, { label: '50-30-20 tab', z: 5, rot: 1 });
    const C3 = card('b-50-30-20', R.splitDonut(), 820, 300 + C2.h + 60, 520, { z: 4, rot: 2 });
    return dark() + logoD() +
      title(80, 140, 1340, '', 'See where it <em>went</em>.', '', 72, true) +
      C1.html + C2.html + C3.html +
      note(90, 330 + C1.h + 50, 600, 'budget vs spent, with little bars', { col: '#F7DCE4', size: 40, rot: -2 }) +
      note(860, 1050, 460, '50/30/20, or your own split', { col: '#F7DCE4', size: 36, rot: -2, align: 'center' }) +
      sparkle(1440, 160, 26, LIGHT_PINK);
  }],

  ['08-savings', () => {
    const k = 'b-jars';
    const Cd = card(k, R.jars(), 70, 420, 1360, { label: 'Savings Jars tab', z: 4 });
    return logo() + title(80, 130, 900, 'Sinking funds', 'Big costs stop being <em>surprises</em>.', 'A little from every paycheck into each jar, with the date it will be ready.', 68) +
      stat(1060, 150, 'Saved so far', '$510', 'from 1 paycheck', { size: 80, col: C.mintInk, w: 370 }) +
      Cd.html + note(90, 420 + Cd.h + 50, 900, 'Christmas, car repairs, birthdays, a summer trip… all ready on time ♡', { size: 40, rot: -2 }) +
      coin(1350, 980, 76, 12) + coin(1290, 1020, 56, -8);
  }],

  ['09-two-themes', () => {
    const w = 1080, x = 210, y = 300;
    const L1 = laptopSheet(S['b-paychecks'], x, y, w, { tab: 'Paychecks', z: 2, view: { x: 0, y: 0, w: 2400 } });
    const L2 = laptopSheet(S['n-paychecks'], x, y, w, { tab: 'Paychecks', z: 3, night: true, view: { x: 0, y: 0, w: 2400 } });
    return logo() + title(80, 120, 1340, '', '2 cozy <em>themes</em>.', '', 72, false, 'center') +
      `<p class="lead abs" style="left:0;right:0;top:206px;text-align:center;z-index:5">Same 16 tabs. Light and soft, or dark and easy on the eyes.</p>` +
      floor(80, 900, 1340, 120) + L1.html +
      `<div class="abs" style="left:0;top:0;width:${W}px;height:${H}px;z-index:3;clip-path:polygon(62% 0, 100% 0, 100% 100%, 38% 100%)">${L2.html}</div>` +
      `<svg class="abs" style="left:0;top:0;z-index:4" width="${W}" height="${H}"><line x1="${0.62 * W - 0.24 * W * (y + 14) / H}" y1="${y + 14}" x2="${0.62 * W - 0.24 * W * (y + 0.6 * w) / H}" y2="${y + 0.6 * w}" stroke="#fff" stroke-width="5"/></svg>` +
      `<div class="abs" style="left:120px;top:1025px;z-index:8"><span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:22px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#F8DCDC 50%,#A3506B 50%)"></i>Blush</span></div>
      <div class="abs" style="right:120px;top:1025px;z-index:8"><span class="chip" style="background:${INK};color:#fff;font-size:22px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#4A2C3B 50%,#E58FA9 50%)"></i>Cozy Night</span></div>` +
      note(500, 1030, 500, 'each with an example + a blank copy', { size: 34, align: 'center' });
  }],

  ['10-whats-inside', () => {
    const T = [['b-start', 'Start Here', 'How it works, in plain words'], ['b-setup', 'Setup', 'Your pay, categories, accounts'], ['b-today', 'Today', 'What’s left until payday'], ['b-log', 'Money Log', 'One line per spend'],
      ['b-paycheck-plan', 'Paycheck Plan', 'One paycheck at a time'], ['b-paychecks', 'Paychecks', 'All 26 paydays of 2027'], ['b-bills', 'Bills', 'Monthly to yearly bills'], ['b-calendar', 'Calendar', 'Paydays and due dates'],
      ['b-daily', 'Daily', 'Your balance, day by day'], ['b-month', 'Month', 'Budget vs spent'], ['b-50-30-20', '50-30-20', 'Needs, wants, savings'], ['b-jars', 'Savings Jars', 'Sinking funds + goals'],
      ['b-debt', 'Debt Payoff', 'Snowball or avalanche'], ['b-networth', 'Net Worth', 'Month by month'], ['b-subs', 'Subscriptions', 'The true yearly cost'], ['b-year', 'Your Year', 'Every month at a glance']];
    const cw = 318, chh = 184, gx = 22, gy = 18, x0 = 80, y0 = 300, th = 108;
    return dark() + logoD() + title(80, 140, 1000, '', '16 tabs. <em>All set up.</em>', '', 66, true) +
      `<div class="abs" style="left:1040px;top:160px;z-index:6"><span class="chip" style="background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.2);color:#fff;font-size:19px;padding:11px 18px">${icon('sheet', 19, '#8FE0C8', 2.2)}18,188 formulas fill it in</span></div>` +
      T.map(([k, n, s], i) => {
        const x = x0 + (i % 4) * (cw + gx), y = y0 + Math.floor(i / 4) * (chh + gy), sh = S[k];
        const sc = (cw - 20) / Math.min(sh.w, 2100);
        return `<div class="abs" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;padding:10px;z-index:3;border-radius:22px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14)">
          <div style="height:${th}px;border-radius:12px;background:url(${sh.src}) no-repeat #FBF4F2;background-size:${sh.w * sc}px auto;background-position:0 0"></div>
          <div style="display:flex;align-items:baseline;gap:10px;padding:10px 6px 0;color:#fff"><span style="font-family:Fraunces,serif;font-size:17px;color:${LIGHT_PINK}">${String(i + 1).padStart(2, '0')}</span><b style="font-size:20px">${n}</b></div>
          <span style="display:block;font-size:15.5px;color:#D8C4CD;padding:2px 6px 0 37px">${s}</span></div>`;
      }).join('');
  }],

  ['11-busy-brains', () => {
    const tiles = [['brain', 'One number to check', 'Today shows what’s left. Details only when you want them.', 1],
      ['edit', 'Pink = you type here', 'Everything else fills itself in. No formulas to touch.', 0],
      ['sparkle', 'Gentle wins, no guilt', 'No-spend days, bills ticked off, jars filling up.', 3],
      ['calendar', 'Matches how you’re paid', 'Weekly, every 2 weeks, twice a month or monthly.', 4],
      ['lock', 'No bank login', 'You type only what you want. Your data stays in your file.', 2],
      ['check', 'Example + blank copy', 'Look around first. Start fresh when you’re ready.', 1]];
    const Cd = card('b-today', R.todayHero(), 1000, 330, 430, { z: 4, rot: 3 });
    return logo() + title(80, 130, 1340, 'ADHD-friendly', 'Simple enough for <em>busy brains</em>.', '', 70) +
      tiles.map(([ic, t, s, k], i) => {
        const x = 80 + (i % 2) * 450, y = 330 + Math.floor(i / 2) * 230;
        return `<div class="abs card" style="left:${x}px;top:${y}px;width:420px;height:206px;padding:24px 26px;z-index:4"><span style="width:56px;height:56px;border-radius:18px;background:${TINT[k][0]};display:grid;place-items:center;margin-bottom:14px">${icon(ic, 30, TINT[k][1], 2)}</span><b style="font-size:24px;display:block">${t}</b><span style="font-size:17.5px;color:${C.muted};display:block;margin-top:4px;line-height:1.38">${s}</span></div>`;
      }).join('') + Cd.html +
      note(1010, 330 + Cd.h + 60, 420, 'less thinking about money, more quiet wins ♡', { size: 36, rot: -3, align: 'center' });
  }],

  ['12-what-you-get', () => {
    const pdf = (n) => {
      const base = path.join(require('os').tmpdir(), 'qwm-start-' + n);
      execFileSync('pdftoppm', ['-png', '-r', '110', '-f', String(n), '-l', String(n), '-singlefile', path.join(__dirname, 'START-HERE.pdf'), base]);
      const b = fs.readFileSync(base + '.png'); fs.unlinkSync(base + '.png');
      return 'data:image/png;base64,' + b.toString('base64');
    };
    const paper = (src, x, y, w, r, z) => `<img class="abs" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);border-radius:8px;box-shadow:0 40px 70px -24px rgba(46,31,42,.45),0 2px 6px rgba(46,31,42,.08);z-index:${z}">`;
    const files = [['file', 'START-HERE.pdf', 'Your 4 Google Sheets links + tips', 0], ['sheet', 'Blush · example numbers', 'Excel file (.xlsx)', 1], ['sheet', 'Blush · blank', 'Excel file (.xlsx)', 1], ['sheet', 'Cozy Night · example numbers', 'Excel file (.xlsx)', 3], ['sheet', 'Cozy Night · blank', 'Excel file (.xlsx)', 3]];
    const steps = [['Set up your pay', 'Payday and usual paycheck.'], ['Type your bills', 'And your debts, if any.'], ['Open Today', 'See what’s safe to spend.']];
    return logo() + title(80, 130, 1340, 'Instant download', 'Ready in <em>10 minutes</em>.', '', 72) +
      floor(60, 900, 620, 90) + paper(pdf(1), 80, 320, 430, -3, 5) + paper(pdf(5), 330, 350, 330, 6, 2) +
      `<div class="abs card" style="left:700px;top:310px;width:420px;padding:22px 22px 8px;z-index:5"><b style="display:block;font-size:15px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};margin-bottom:14px">5 files on Etsy</b>` +
      files.map(([ic, t, s, k]) => `<div style="display:grid;grid-template-columns:46px 1fr;gap:12px;align-items:center;margin-bottom:14px"><span style="width:46px;height:46px;border-radius:14px;background:${TINT[k][0]};display:grid;place-items:center">${icon(ic, 24, TINT[k][1], 2)}</span><div><b style="display:block;font-size:19px">${t}</b><span style="font-size:15.5px;color:${C.muted}">${s}</span></div></div>`).join('') + `</div>` +
      steps.map(([t, s], i) => `<div class="abs" style="left:1160px;top:${310 + i * 200}px;width:290px;z-index:5"><div class="num-badge" style="position:relative;margin-bottom:10px">${i + 1}</div><b style="font-size:24px;display:block">${t}</b><span style="font-size:18px;color:${C.muted}">${s}</span></div>`).join('') +
      `<div class="abs" style="left:700px;top:740px;width:440px;z-index:5">${checkList([['Google Sheets or Excel', 'Computer, tablet or phone.'], ['Pay once', 'No subscription, no bank login.']], 21)}</div>` +
      note(90, 930, 560, 'click a button in the PDF, your own copy opens ✓', { size: 36, rot: -2 }) +
      sparkle(1440, 220, 24) + leaf(1390, 1010, 100, 12);
  }],

  ['13-bonus-printables', () => {
    const pdf = (n, r = 110) => {
      const base = path.join(require('os').tmpdir(), 'qwm-print-' + n);
      execFileSync('pdftoppm', ['-png', '-r', String(r), '-f', String(n), '-l', String(n), '-singlefile', path.join(__dirname, 'START-HERE.pdf'), base]);
      const b = fs.readFileSync(base + '.png'); fs.unlinkSync(base + '.png');
      return 'data:image/png;base64,' + b.toString('base64');
    };
    const paper = (src, x, y, w, r, z) => `<img class="abs" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);border-radius:6px;box-shadow:0 40px 70px -24px rgba(46,31,42,.45),0 2px 6px rgba(46,31,42,.08);z-index:${z}">`;
    const names = [['No-spend days', 3], ['Bill checklist', 4], ['Paycheck plan', 5], ['Savings jars', 6]];
    return logo() + title(80, 130, 900, 'Free bonus', '4 printables for <em>paper lovers</em>.', 'Inside your START-HERE PDF. Print them at home, as many times as you like.', 66) +
      floor(60, 960, 1380, 110) +
      names.map(([n, pg], i) => paper(pdf(pg), 90 + i * 330, 430 + (i % 2) * 30, 320, [-5, 2, -2, 5][i], 3 + i)).join('') +
      names.map(([n], i) => `<div class="abs" style="left:${90 + i * 330}px;top:${880 + (i % 2) * 30}px;width:320px;text-align:center;z-index:9"><span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:18px;padding:9px 16px;box-shadow:0 10px 24px -12px rgba(46,31,42,.3)">${n}</span></div>`).join('') +
      badge(1250, 120, 180, 'Included', 'Free', 'bonus', 10);
  }],

  ['14-real-screenshot', () => {
    const sh = S['b-today'], w = 640, k = w / 1540, h = 1000;
    return `<div class="abs" style="left:${(W - w) / 2}px;top:${(H - h) / 2}px;width:${w}px;height:${h}px;overflow:hidden;border-radius:10px;box-shadow:0 30px 60px -20px rgba(46,31,42,.30);background:#FBF4F2;z-index:3">
      <img src="${sh.src}" style="width:${sh.w * k}px;display:block"></div>`;
  }]
];

// ---- Build ---------------------------------------------------------------------------
async function main() {
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  await phoneShots(browser);
  fs.mkdirSync(OUT, { recursive: true });
  if (!only.length) for (const f of fs.readdirSync(OUT)) if (f.endsWith('.jpg')) fs.unlinkSync(path.join(OUT, f));
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.SCALE || 2) });
  const pg = await ctx.newPage();
  for (const [i, [name, make]] of PHOTOS.entries()) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await pg.setContent(page(W, H, make(), i));
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('  ' + name + '.jpg');
  }
  await browser.close();
  console.log('Listing photos written to listing-photos/');
}

module.exports = { S, R, W, H, K, D, C, TINT, INK, ROSE, LIGHT_PINK, NIGHT, icon, word, area, row, box, card, glow, arrow, note, dark, logoD, kick, title, stat, pillRow, sheetWin, laptopSheet, phoneSheet, phoneShots, badge, logo, leaf, coin, sparkle, floor, page };
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
