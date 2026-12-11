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
  for (const [key, cut, hgt] of [['b-today', 1040, 790], ['n-today', 1040, 790]]) {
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

// ---- The photos ----------------------------------------------------------------------
const PHOTOS = [
  ['01-cover', () => {
    const deskY = 790;
    const L = laptopSheet(S['b-paychecks'], 330, 360, 820, { tab: 'Paychecks', z: 3, view: { x: 0, y: 0, w: 1894 } });
    const P = phoneSheet('b-today', 1100, 520, 215, { z: 6, rot: 5 });
    const stat = (x, y, w, ic, k, label, big, sub, rot) => `<div class="abs glass" style="left:${x}px;top:${y}px;width:${w}px;padding:16px 18px;border-radius:22px;transform:rotate(${rot}deg);z-index:7;display:grid;grid-template-columns:50px 1fr;gap:12px;align-items:center">
      <span style="width:50px;height:50px;border-radius:15px;background:${TINT[k][0]};display:grid;place-items:center">${icon(ic, 26, TINT[k][1], 2.1)}</span>
      <div><span style="display:block;font-size:13px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted}">${label}</span>
      <b style="display:block;font-family:Fraunces,serif;font-size:31px;line-height:1.1;letter-spacing:-.5px;white-space:nowrap">${big}</b><span style="display:block;font-size:14.5px;color:${C.muted}">${sub}</span></div></div>`;
    return D.room(W, H, deskY) +
      `<div class="abs" style="left:0;right:0;top:44px;text-align:center;z-index:5"><span style="display:inline-flex;align-items:center;gap:16px;font-size:17px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.roseInk}">
        <i style="width:70px;height:1.5px;background:${C.roseInk};opacity:.5"></i><img src="${K.LOGO}" style="width:30px" alt="">QuietWinsMoney<i style="width:70px;height:1.5px;background:${C.roseInk};opacity:.5"></i></span></div>
      <h1 class="abs" style="left:0;right:0;top:92px;text-align:center;font-size:84px;z-index:5;letter-spacing:-2px">Cozy Paycheck Budget <em>2027</em></h1>
      <div class="abs script" style="left:0;right:0;top:178px;text-align:center;font-size:104px;line-height:1;color:${C.rose};z-index:5;transform:rotate(-2deg)">know what’s left until payday</div>
      <svg class="abs" style="left:480px;top:292px;z-index:5" width="560" height="30" viewBox="0 0 560 30"><path d="M6 20 C 160 4, 380 4, 554 14" stroke="${C.rose}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/></svg>` +
      D.plant(1330, 890, 0.9) +
      D.contact(250, 890, 1000, 60, 0.38) + L.html +
      D.contact(1085, 965, 260, 40, 0.4) + P.html +
      D.mug(150, 970, 0.95) + D.notebooks(20, 1040, 250) +
      stat(175, 470, 268, 'wallet', 1, 'Left until payday', '$1,158.27', 'about $165 a day', -4) +
      stat(1080, 350, 262, 'target', 3, 'Debt-free date', 'Oct 2029', '33 months to go', 4) +
      `<div class="hand" style="left:36px;top:345px;width:290px;transform:rotate(-7deg);z-index:8;font-size:40px">budget by paycheck,<br>not by month ♡</div>` +
      `<div class="hand" style="left:1290px;top:250px;width:200px;transform:rotate(7deg);z-index:8;font-size:34px;text-align:center">made for<br>busy brains</div>` +
      badge(1312, 40, 160, 'Bonus', '4 free', 'printables', 10) +
      `<div class="abs" style="left:0;right:0;top:1050px;display:flex;justify-content:center;gap:14px;z-index:9">` +
      [['sheet', 'Google Sheets + Excel', 1], ['calendar', '16 tabs, 2 themes', 0], ['tag', 'Pay once, no subscription', 2], ['lock', 'No bank login', 3]].map(([ic, t, k]) => `<span class="chip glass" style="font-size:19px;padding:11px 18px"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${TINT[k][0]}">${icon(ic, 19, TINT[k][1], 2.2)}</span>${t}</span>`).join('') + '</div>';
  }],

  ['02-one-number', () => {
    const k = 'b-today';
    const P = phoneSheet(k, 560, 130, 380, { z: 3 });
    const big = P.rect(area(k, ['$1,158.27'], 6)), per = P.rect(area(k, ['Safe'], 4)), due = P.rect(row(k, 'Bills', 0, 20, 1000, 4)), low = P.rect(area(k, ['Lowest'], 4)), nb = P.rect(area(k, ['Next'], 4));
    const win = P.rect(row(k, 'Gentle', 0, 20, 1000, 6));
    const c = [[70, 300, 'wallet', 'Left to spend until payday', 'Updates each time you log a spend.', 1, big, 'l'],
      [70, 520, 'clock', 'Safe to spend per day', 'A daily amount, so no guessing at the checkout.', 0, per, 'l'],
      [70, 740, 'alert', 'Lowest balance before payday', 'See a dip before it happens.', 3, low, 'l'],
      [1030, 360, 'bills', 'Bills still due this paycheck', 'And the next bill, with its date.', 2, due, 'r'],
      [1030, 640, 'sparkle', 'Gentle wins', 'No-spend days, bills ticked off, jars filling up.', 4, win, 'r']];
    return logo() + head(1030, 140, 420, '', 'One number <em>that matters</em>.', '', 54) +
      floor(530, 930, 440, 80) + P.html + ring(big, 6, 14) +
      c.map(([x, y, ic, t, s, tt]) => callout(x, y, 400, ic, t, s, tt)).join('') +
      lines(W, H, c.map(([x, y, , , , , r, side]) => side === 'l' ? [x + 394, y + 48, r.x - 8, r.y + r.h / 2, -0.12] : [x + 6, y + 48, r.x + r.w + 8, r.y + r.h / 2, 0.12])) +
      `<div class="hand" style="left:1035px;top:900px;width:420px;z-index:6">Open the Today tab.<br>That’s your answer.</div>` +
      sparkle(470, 110, 26) + coin(1390, 990, 60, 12) + leaf(40, 980, 110, -14);
  }],

  ['03-paychecks', () => {
    const k = 'b-paychecks';
    const view = { x: 0, y: 0, w: 1894 };
    const Wn = sheetWin(S[k], 80, 330, 1340, 760, { tab: 'Paychecks', view, z: 2 });
    const r1 = row(k, 'On', 0, 0), r11 = row(k, 'Tight', 0, 0);
    const R1 = Wn.rect(r1), R11 = Wn.rect(r11);
    const rd = word(k, 'Ready'), tg = word(k, 'Tight');
    const zr2 = { x: rd.x - 40, y: tg.y - 9, w: S[k].w - rd.x + 40, h: tg.h + 18 };
    const Z = strip2(S[k], zr2, 760, 780, 640, -1.5);
    return logo() + head(80, 130, 1000, 'Paychecks tab', 'Budget by <em>paycheck</em>, not by month.', 'All 26 paydays of 2027 in one view: what each one covers and what is left.', 58) +
      Wn.html + ring(R1, 3, 6) + ring(R11, 3, 6) +
      callout(1040, 150, 380, 'check', 'This paycheck: on track', 'Spent so far and left, live.', 1) +
      Z.html + `<div class="abs" style="left:766px;top:730px;z-index:8"><span class="chip" style="background:${C.rose};color:#fff;font-size:18px;padding:9px 15px;box-shadow:0 12px 26px -10px rgba(126,53,80,.6)">${icon('alert', 18, '#fff', 2.2)}Paycheck 11 · May 28: a tight one, spotted months ahead</span></div>` +
      lines(W, H, [[1230, 246, R1.x + R1.w * 0.9, R1.y - 6, 0.2], [1080, 790 + Z.h, R11.x + R11.w * 0.72, R11.y - 6, 0.1]]) +
      sparkle(1440, 300, 24);
  }],

  ['04-daily', () => {
    const k = 'b-daily';
    const Wn = sheetWin(S[k], 70, 360, 900, 700, { tab: 'Daily', view: { x: 0, y: 0, w: 1844 }, z: 2 });
    const ov = word(k, 'over'), l1 = word(k, 'Lowest', 0), l2 = word(k, 'Lowest', 1);
    const chart = { x: ov.x - 260, y: ov.y - 30, w: S[k].w - (ov.x - 260) - 6, h: 330 }; // stops above the month labels
    const lowAll = { x: 170, y: l1.y - 22, w: 650, h: l2.y + l2.h + 14 - (l1.y - 22) };
    const Z1 = zoom(S[k], chart, 1000, 300, 440, 'chart', 'Your balance, day by day', 'A whole year, paydays and bills included.', 4);
    const Z2 = zoom(S[k], lowAll, 1000, 330 + Z1.h, 440, 'alert', 'Lowest point before payday', 'Know your tightest day in advance.', 3);
    const Rc = Wn.rect(chart), Rl = Wn.rect(lowAll);
    return logo() + head(80, 130, 900, 'Daily tab', 'See your <em>lowest point</em> before it happens.', '', 50) +
      Wn.html + ring(Rc, 3, 8) + ring(Rl, 3, 8) + Z1.html + Z2.html +
      lines(W, H, [[Z1.left.x, Z1.left.y, Rc.x + Rc.w + 4, Rc.y + Rc.h * 0.4, 0.12], [Z2.left.x, Z2.left.y, Rl.x + Rl.w + 4, Rl.y + Rl.h / 2, -0.15]]) +
      `<div class="hand" style="left:1010px;top:${330 + Z1.h + Z2.h + 40}px;width:440px;z-index:6;font-size:38px;text-align:center">no more surprise overdrafts ♡</div>` +
      sparkle(980, 140, 26) + leaf(1390, 1000, 100, 10);
  }],

  ['05-debt', () => {
    const k = 'b-debt';
    const Wn = sheetWin(S[k], 70, 380, 900, 690, { tab: 'Debt Payoff', view: { x: 0, y: 0, w: 1857 }, z: 2 });
    const yp = word(k, 'Your', 0), yt = word(k, 'Your', 1), im = word(k, '4,750');
    const plan = { x: 18, y: yp.y - 18, w: 740, h: im.y + im.h + 150 - (yp.y - 18) };
    const chart = { x: yt.x - 250, y: yt.y - 26, w: S[k].w - (yt.x - 250), h: 480 };
    const order = area(k, ['Order', 'Gone', ['2029', 2]], 12);
    const db = word(k, 'Debt-free', 0); const banner = { x: 10, y: db.y - 14, w: 1590, h: db.h + 28 };
    const Z1 = zoom(S[k], plan, 1000, 300, 440, 'target', 'Your debt-free date', 'Months to go and the interest you’ll pay.', 3);
    const Z2 = zoom(S[k], chart, 1000, 330 + Z1.h, 440, 'chart', 'Watch the total fall', 'Month by month, until it hits zero.', 1);
    const Ro = Wn.rect(order), Rb = Wn.rect(banner);
    return logo() + head(80, 130, 880, 'Debt Payoff tab', 'See your <em>debt-free date</em>.', 'Snowball, avalanche or your own order. Each debt shows the month it’s gone.', 56) +
      Wn.html + ring(Rb, 3, 8) + ring(Ro, 3, 8) + Z1.html + Z2.html +
      lines(W, H, [[Z1.left.x, Z1.left.y, Rb.x + Rb.w + 4, Rb.y + Rb.h / 2, 0.15], [Z2.left.x, Z2.left.y, Ro.x + Ro.w + 4, Ro.y + Ro.h / 2, -0.12]]) +
      sparkle(980, 140, 26);
  }],

  ['06-bills-in-paychecks', () => {
    const a = 'b-paycheck-plan', b = 'b-calendar';
    const W1 = sheetWin(S[a], 70, 390, 860, 520, { tab: 'Paycheck Plan', view: { x: 0, y: 0, w: 1891 }, z: 3, rot: -1.5 });
    const W2 = sheetWin(S[b], 600, 560, 830, 520, { tab: 'Calendar', view: { x: 0, y: 0, w: 1893 }, z: 4, rot: 1.5 });
    return logo() + head(80, 130, 1340, 'Paycheck Plan + Calendar', 'Every bill in the <em>right paycheck</em>.', 'Monthly, quarterly and yearly bills land in the paycheck that pays them.', 60) +
      W1.html + W2.html +
      callout(70, 945, 470, 'check', 'Tick bills as paid', 'Each paycheck lists its own bills and debts.', 1) +
      callout(1050, 400, 390, 'calendar', 'Paydays + due dates', 'One calm month view.', 4) +
      sparkle(1450, 1040, 24) + leaf(20, 1040, 90, -10);
  }],

  ['07-where-it-went', () => {
    const a = 'b-month', b = 'b-50-30-20';
    const W1 = sheetWin(S[a], 70, 390, 820, 540, { tab: 'Month', view: { x: 0, y: 0, w: 1846 }, z: 3, rot: -1.2 });
    const W2 = sheetWin(S[b], 640, 530, 800, 540, { tab: '50-30-20', view: { x: 0, y: 0, w: 1891 }, z: 4, rot: 1.2 });
    return logo() + head(80, 130, 1340, 'Month + 50/30/20', 'See where it <em>went</em>.', 'Budget vs spent for every category, plus your needs, wants and savings split.', 60) +
      W1.html + W2.html +
      callout(70, 965, 470, 'budget', 'Budget vs spent', 'Little bars show what is left in each category.', 0) +
      callout(1060, 400, 380, 'chart', '50/30/20, or your own', 'Type your target split.', 3) +
      sparkle(1450, 1050, 24) + coin(560, 1040, 50, 10);
  }],

  ['08-two-themes', () => {
    const L1 = laptopSheet(S['b-paychecks'], 60, 330, 640, { tab: 'Paychecks', z: 2 });
    const L2 = laptopSheet(S['n-paychecks'], 800, 330, 640, { tab: 'Paychecks', z: 2, night: true });
    return logo() + head(150, 120, 1200, '', '2 cozy <em>themes</em>.', 'Same 16 tabs. Pick light and soft, or dark and easy on the eyes.', 72, 'center') +
      floor(40, 770, 1420, 120) + L1.html + L2.html +
      `<div class="abs" style="left:0;right:0;top:900px;display:flex;justify-content:center;gap:16px;z-index:8">
        <span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:21px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#F8DCDC 50%,#A3506B 50%)"></i>Blush</span>
        <span class="chip" style="background:#2E1F2A;color:#fff;font-size:21px;padding:12px 20px"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#4A2C3B 50%,#E58FA9 50%)"></i>Cozy Night</span>
        <span class="chip" style="background:#fff;border:1.5px dashed ${C.rose};color:${C.roseInk};font-size:21px;padding:12px 20px">${icon('sheet', 20, C.roseInk, 2)}Each with an example + a blank copy</span></div>` +
      sparkle(1300, 150, 30) + sparkle(170, 170, 22, C.mintInk);
  }],

  ['09-whats-inside', () => {
    const T = [['b-start', 'Start Here', 'How it works, in plain words'], ['b-setup', 'Setup', 'Your pay, categories, accounts'], ['b-today', 'Today', 'What’s left until payday'], ['b-log', 'Money Log', 'One line per spend'],
      ['b-paycheck-plan', 'Paycheck Plan', 'One paycheck at a time'], ['b-paychecks', 'Paychecks', 'All 26 paydays of 2027'], ['b-bills', 'Bills', 'Monthly, quarterly, yearly'], ['b-calendar', 'Calendar', 'Paydays and due dates'],
      ['b-daily', 'Daily', 'Your balance, day by day'], ['b-month', 'Month', 'Budget vs spent'], ['b-50-30-20', '50-30-20', 'Needs, wants, savings'], ['b-jars', 'Savings Jars', 'Sinking funds + goals'],
      ['b-debt', 'Debt Payoff', 'Snowball or avalanche'], ['b-networth', 'Net Worth', 'Month by month'], ['b-subs', 'Subscriptions', 'The true yearly cost'], ['b-year', 'Your Year', 'Every month at a glance']];
    const cw = 318, chh = 182, gx = 22, gy = 18, x0 = 80, y0 = 290, th = 108;
    return logo() + head(80, 140, 1340, '', '16 tabs. <em>Everything fills itself in.</em>', '', 62) +
      `<div class="abs" style="left:1050px;top:62px;z-index:6">${chip('Google Sheets + Excel', 'sheet', 1)}</div>` +
      T.map(([k, n, s], i) => {
        const x = x0 + (i % 4) * (cw + gx), y = y0 + Math.floor(i / 4) * (chh + gy), sh = S[k];
        const sc = (cw - 20) / Math.min(sh.w, 1400);
        return `<div class="abs card" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;padding:10px;z-index:3;border-radius:22px">
          <div style="height:${th}px;border-radius:12px;border:1px solid ${C.line};background:url(${sh.src}) no-repeat #FBF4F2;background-size:${sh.w * sc}px auto;background-position:0 0"></div>
          <div style="display:flex;align-items:baseline;gap:10px;padding:10px 6px 0"><span style="font-family:Fraunces,serif;font-size:17px;color:#C9B3AC">${String(i + 1).padStart(2, '0')}</span><b style="font-size:20px">${n}</b></div>
          <span style="display:block;font-size:15.5px;color:${C.muted};padding:2px 6px 0 37px">${s}</span></div>`;
      }).join('');
  }],

  ['10-what-you-get', () => {
    const pdf = (n) => {
      const base = path.join(require('os').tmpdir(), 'qwm-start-' + n);
      execFileSync('pdftoppm', ['-png', '-r', '90', '-f', String(n), '-l', String(n), '-singlefile', path.join(__dirname, 'START-HERE.pdf'), base]);
      const b = fs.readFileSync(base + '.png'); fs.unlinkSync(base + '.png');
      return 'data:image/png;base64,' + b.toString('base64');
    };
    const paper = (src, x, y, w, r, z) => `<img class="abs" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);border-radius:8px;box-shadow:0 30px 60px -20px rgba(46,31,42,.40),0 2px 6px rgba(46,31,42,.08);z-index:${z}">`;
    const files = [['file', 'START-HERE.pdf', 'Your 4 Google Sheets links + tips', 0], ['sheet', 'Blush · example numbers', 'Excel file (.xlsx)', 1], ['sheet', 'Blush · blank', 'Excel file (.xlsx)', 1], ['sheet', 'Cozy Night · example numbers', 'Excel file (.xlsx)', 3], ['sheet', 'Cozy Night · blank', 'Excel file (.xlsx)', 3]];
    const steps = [['Set up your pay', 'Payday and usual paycheck, on Setup.'], ['Type your bills', 'And your debts, if you have any.'], ['Open Today', 'See what’s safe to spend.']];
    return logo() + head(80, 130, 1340, 'Instant download', 'What you get, <em>ready in 10 minutes</em>.', '', 62) +
      floor(60, 820, 620, 90) +
      paper(pdf(6), 360, 350, 300, 9, 1) + paper(pdf(5), 300, 330, 300, 4, 2) + paper(pdf(4), 240, 320, 300, -1, 3) + paper(pdf(3), 180, 320, 300, -6, 4) + paper(pdf(1), 70, 300, 390, -3, 5) +
      `<div class="abs" style="left:70px;top:880px;width:600px;z-index:6"><span class="chip" style="background:${C.sand};color:${C.sandInk};font-size:20px;padding:11px 18px">${icon('print', 20, C.sandInk, 2.2)}+ 4 bonus printables</span><p style="font-size:18px;color:${C.muted};margin-top:12px;line-height:1.4">No-spend days, bill checklist, paycheck plan and savings jars, ready to print.</p></div>` +
      `<div class="abs card" style="left:700px;top:300px;width:420px;padding:22px 22px 8px;z-index:5"><b style="display:block;font-size:15px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};margin-bottom:14px">5 files on Etsy</b>` +
      files.map(([ic, t, s, k]) => `<div style="display:grid;grid-template-columns:46px 1fr;gap:12px;align-items:center;margin-bottom:14px"><span style="width:46px;height:46px;border-radius:14px;background:${TINT[k][0]};display:grid;place-items:center">${icon(ic, 24, TINT[k][1], 2)}</span><div><b style="display:block;font-size:19px">${t}</b><span style="font-size:15.5px;color:${C.muted}">${s}</span></div></div>`).join('') + `</div>` +
      steps.map(([t, s], i) => `<div class="abs" style="left:1160px;top:${300 + i * 190}px;width:290px;z-index:5"><div class="num-badge" style="position:relative;margin-bottom:10px">${i + 1}</div><b style="font-size:24px;display:block">${t}</b><span style="font-size:18px;color:${C.muted}">${s}</span></div>`).join('') +
      `<div class="abs" style="left:700px;top:720px;width:430px;z-index:5">${checkList([['Google Sheets or Excel', 'Use it on a computer, tablet or phone.'], ['No subscription, no bank login', 'You type only what you want.']], 21)}</div>` +
      sparkle(1440, 220, 24) + leaf(1390, 1010, 100, 12);
  }],

  ['11-real-screenshot', () => {
    const sh = S['b-today'], w = 640, k = w / 1040, h = 1000;
    return `<div class="abs" style="left:${(W - w) / 2}px;top:${(H - h) / 2}px;width:${w}px;height:${h}px;overflow:hidden;border-radius:10px;box-shadow:0 30px 60px -20px rgba(46,31,42,.30);background:#FBF4F2;z-index:3">
      <img src="${sh.src}" style="width:${sh.w * k}px;display:block"></div>`;
  }]
];

// ---- Build ---------------------------------------------------------------------------
(async () => {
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
})().catch((e) => { console.error(e); process.exit(1); });
