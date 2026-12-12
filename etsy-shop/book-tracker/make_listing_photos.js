/*
 * make_listing_photos.js: the Etsy listing photos for the Cozy Library Book Tracker.
 *
 *   DPI=400 python3 make_shots.py     (first: sharp shots of every tab -> mockup-shots/)
 *   node make_listing_photos.js        (all photos)
 *   node make_listing_photos.js 02 05  (only some)
 *
 * Output: listing-photos/NN-name.jpg (3000 x 2250, 4:3).
 * Every screen is a real render of the spreadsheet with its example books (LibreOffice,
 * today = 20 Oct 2027). Example covers are the shop's own drawings (make_covers.js), the
 * shelf decor is ours too (make_decor.js). Devices and rooms are drawn in CSS. No AI images.
 * Reuses the drawing kit of product 3 (../product-3/listing-kit.js).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

process.env.SHOTS = path.join(__dirname, 'mockup-shots');
const L = require('../product-3/listing-kit.js');
const { C, S, R, page, crop, card, laptop, tablet, phone, logo, kick, stat, glow, arrow, badge, sparkle } = L;
const { D } = require('./make_decor.js');

const W = 1500, H = 1125;
const OUT = path.join(__dirname, 'listing-photos');
const PL = '#6F4FA0', PLsoft = '#ECE4F8', PLink = '#4E2F86', ROSE = '#9A4FB5', ROSEink = '#6E3590', ROSEsoft = '#F1E3F8';
const INK = '#2A1745', ORCHID = '#A35BC2', LILAC = '#C9B6E8', GOLDL = '#E9C77E';
const NIGHT = '#1E1928';
C.night2 = '#2A2337';   // card mat for night shots (the kit's default is green)

// Purple luxe type: Cormorant Garamond (SIL OFL, fonts/) for headings and notes, the kit's Allura script for accents.
const b64f = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64')}) format('woff2')`;
const LUXE = `<style>
@font-face { font-family: Corm; font-weight: 500; src: ${b64f('cormorant-garamond-latin-500-normal.woff2')}; }
@font-face { font-family: Corm; font-weight: 600; src: ${b64f('cormorant-garamond-latin-600-normal.woff2')}; }
@font-face { font-family: Corm; font-weight: 700; src: ${b64f('cormorant-garamond-latin-700-normal.woff2')}; }
@font-face { font-family: Corm; font-weight: 500; font-style: italic; src: ${b64f('cormorant-garamond-latin-500-italic.woff2')}; }
@font-face { font-family: Corm; font-weight: 600; font-style: italic; src: ${b64f('cormorant-garamond-latin-600-italic.woff2')}; }
h1, h2, h3 { font-family: Corm, Georgia, serif; font-weight: 600; letter-spacing: -.4px; line-height: .98; color: ${INK}; }
h1 em, h2 em, h3 em { font-family: Script, cursive; font-style: normal; font-weight: 400; letter-spacing: 0; font-size: 1.28em; line-height: .7; padding: 0 .05em 0 .02em; }
.hand { font-family: Corm, serif; font-style: italic; font-weight: 600; line-height: 1.08; }
.lead { color: #5A4870; font-size: 25px; }
.logo { font-family: Corm, serif; font-weight: 700; font-size: 31px; color: ${INK}; }
.logo em { color: ${PL}; font-style: italic; }
.badge { background: radial-gradient(circle at 30% 25%, #A68AE0, ${PL} 55%, #43286F); box-shadow: 0 22px 40px -12px rgba(67,40,111,.6); }
.badge strong { font-family: Corm, serif; font-weight: 700; font-size: 50px; }
.kicker { color: ${PLink}; border-color: #E6DAF5; }
.kicker i { background: ${PL}; box-shadow: 0 0 0 5px ${PLsoft}; }
body { color: ${INK}; }
</style>`;
const pageL = (body) => page(W, H, body).replace('</head>', LUXE + '</head>');
const note = (x, y, w, txt, o = {}) => L.note(x, y, w, txt, { ...o, size: (o.size || 38) * 1.14 });

// Fraction of a shot -> shot px (shots can be rendered at any DPI).
const F = (k, fx, fy, fw, fh) => R(S[k].w * fx, S[k].h * fy, S[k].w * fw, S[k].h * fh);

const MYI = {
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  shelf: '<path d="M3 20.5h18M3 4v16.5M21 4v16.5"/><rect x="5.5" y="8" width="2.6" height="12.5" rx=".5"/><rect x="9" y="6" width="2.6" height="14.5" rx=".5"/><path d="M13.5 20.5l2.8-12 2.4.6-2.7 11.4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="9" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="9" rx="1.2"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.2"/><rect x="13.5" y="14.5" width="7" height="6" rx="1.2"/>',
  pepper: '<path d="M14.5 6c-3 0-4 3-5 6.5S6 19 4 20c5 1 9.5-1.5 11.5-5.5S17.5 6 14.5 6z"/><path d="M14.5 6c0-1.5 1-3 3-3"/>',
  jar: '<path d="M7 3.5h10M8 3.5v3l-1.5 2v10a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-10l-1.5-2v-3"/><path d="M9.5 13h5M9.5 16.5h5"/>',
  flame: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-4.3 4.3-6.1 4.6-11.3 3 2 5.4 5 5.4 8.2.9-.6 1.5-1.7 1.6-3 1.4 1.5 1.4 3.3 1.4 4.6C18.5 18.4 16 21 12 21z"/>',
  series: '<rect x="3.5" y="5" width="4.5" height="14" rx="1"/><rect x="9.8" y="5" width="4.5" height="14" rx="1"/><rect x="16" y="5" width="4.5" height="14" rx="1" stroke-dasharray="2 2"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  barcode: '<path d="M4 5v14M7 5v14M10.5 5v14M13 5v14M16.5 5v14M20 5v14"/>',
  wand: '<path d="M4 20 15 9M14 4v3M19 9h-3M17.5 5.5l-2 2M18.5 12.5l-1.5-1.5M10.5 4.5l1.5 1.5"/>'
};
const ic = (name, size = 22, color = 'currentColor', sw = 2) => (MYI[name]
  ? `<svg width="${size}" height="${size}" style="color:${color};flex:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MYI[name]}</svg>`
  : L.icon(name, size, color, sw));

// Our drawn decor (SVG, crisp at any size). (x, y) = bottom-centre where it stands.
const deco = (name, x, y, h, z = 4) => `<svg class="abs" style="left:${x - h * 0.4}px;top:${y - h}px;z-index:${z};filter:drop-shadow(0 10px 12px rgba(60,30,40,.18))" width="${h * 0.8}" height="${h}" viewBox="0 0 240 300">${D[name]}</svg>`;

const chipP = (icn, t, col = PL, bg = PLsoft) => `<span class="chip" style="font-size:19px;padding:11px 18px;background:#fff;border:1.5px solid #EADFEA;box-shadow:0 10px 24px -12px rgba(46,31,42,.25)">
  <span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${bg}">${ic(icn, 19, col, 2.2)}</span>${t}</span>`;
const pills = (y, items, w = W) => `<div class="abs" style="left:0;width:${w}px;top:${y}px;display:flex;justify-content:center;flex-wrap:wrap;gap:14px;z-index:9">` +
  items.map(([i, t, k]) => chipP(i, t, k ? PL : ROSEink, k ? PLsoft : ROSEsoft)).join('') + '</div>';
const head = (x, y, w, kicker, t, lead, size = 68, align = 'left', dk = false) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:5;text-align:${align}">
  ${kicker ? `<div style="margin-bottom:20px">${kick(kicker)}</div>` : ''}
  <h2 style="font-size:${size * 1.12}px;${dk ? 'color:#fff' : ''}">${t.replace(/<em>/g, `<em style="color:${dk ? '#D9C4FF' : PL}">`).replace(/<i>/g, `<em style="font-family:Corm,serif;font-style:italic;font-size:1em;line-height:inherit;padding:0;color:${dk ? '#F2A7BC' : ORCHID}">`).replace(/<\/i>/g, '</em>')}</h2>
  ${lead ? `<p class="lead" style="margin-top:16px;${dk ? 'color:#C9BCD6' : ''}">${lead}</p>` : ''}</div>`;

// Soft pink + lavender background.
const soft = (k = 0) => {
  const B = [[['#DCCBF5', -200, -240, 780], ['#E7DAF8', 1060, 620, 760], ['#F6E6F3', 1000, -300, 520]],
    [['#E2D3F7', -240, -260, 760], ['#D9C6F3', 1040, 680, 760], ['#F4E4F2', 600, 940, 520]],
    [['#E9DCF9', 1000, -260, 760], ['#D6C2F2', -260, 700, 760], ['#F7EAF2', 420, 980, 460]]][k % 3];
  return `<div class="abs" style="inset:0;z-index:0;background:linear-gradient(160deg,#F8F3FD,#F3ECFB 60%,#F7F0F8)"></div>` +
    B.map(([c, x, y, s]) => `<i class="abs" style="z-index:0;background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;filter:blur(70px);opacity:.95"></i>`).join('') +
    `<div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(111,79,160,.13) 1.4px, transparent 1.6px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.8),rgba(0,0,0,0) 65%)"></div>`;
};
const nightBg = () => `<div class="abs" style="inset:0;z-index:0;background:
    radial-gradient(900px 700px at 6% 0%, rgba(111,79,160,.55), transparent 60%),
    radial-gradient(800px 700px at 100% 100%, rgba(242,167,188,.22), transparent 60%), ${NIGHT}"></div>
  <div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(255,255,255,.06) 1.3px, transparent 1.5px);background-size:26px 26px"></div>`;

// A wall shelf with books and decor, drawn in CSS (for the cover room).
const SP = ['#E8A0B4', '#C9B6E8', '#A9CBE0', '#A8D8C6', '#F3D08E', '#F4B9A0', '#B79BDC', '#F6C6D0'];
const SPD = ['#C76B8A', '#9C7FD6', '#7FA8C4', '#7DB8A2', '#D9AE5E', '#D98F72', '#8E6CC0', '#D99AAE'];
function wallShelf(x, y, w, n, seed = 1, decor = []) {
  let h = '', bx = 14;
  for (let i = 0; i < n; i++) {
    const c = (i * 5 + seed * 3) % 8, bh = 70 + ((i * 37 + seed * 11) % 4) * 10, bw = 18 + ((i * 13 + seed) % 3) * 4;
    const tilt = i === n - 1 ? 'transform:rotate(9deg);transform-origin:bottom left;' : '';
    h += `<i class="abs" style="left:${bx}px;bottom:14px;width:${bw}px;height:${bh}px;background:${SP[c]};border-top:9px solid ${SPD[c]};border-radius:2px;box-shadow:inset -3px 0 0 rgba(0,0,0,.06);${tilt}"></i>`;
    bx += bw + 2;
  }
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:130px;z-index:1">${h}
    <i class="abs" style="left:0;right:0;bottom:0;height:14px;background:linear-gradient(#DDBCA6,#C9A08A 55%,#A57D69);border-radius:3px;box-shadow:0 14px 18px -10px rgba(80,40,30,.35)"></i>
    ${decor.map(([nm, dx, dh]) => deco(nm, dx, 116, dh, 2)).join('')}</div>`;
}

// Spreadsheet window (our own generic drawing, no app logo).
const TABS = ['Start Here', 'Dashboard', 'Library', 'Shelves', 'Gallery', 'Book Page', 'Series', 'TBR & Wishlist', 'Reading Habit', 'Challenge', 'Calendar', 'Year in Books', 'Setup'];
function win(k, view, sw, sh, tab) {
  const s = sw / 1000, tb = 36 * s, bb = 32 * s, ch = sh - tb - bb, sc = sw / view.w, night = k[0] === 'n';
  const tabs = TABS.map((n, i) => n === tab
    ? `<span style="padding:0 ${11 * s}px;height:100%;display:inline-flex;align-items:center;background:#fff;color:${i % 2 ? ROSE : PL};font-weight:700;border-bottom:${3 * s}px solid ${i % 2 ? ROSE : PL}">${n}</span>`
    : `<span style="padding:0 ${8 * s}px;height:100%;display:inline-flex;align-items:center;color:#6E6670;border-bottom:${3 * s}px solid ${i % 2 ? ROSE : PL}40">${n}</span>`).join('');
  return `<div class="abs" style="inset:0;background:#fff;font-family:Inter,sans-serif;overflow:hidden">
    <div style="height:${tb}px;display:flex;align-items:center;gap:${10 * s}px;padding:0 ${16 * s}px;border-bottom:1px solid #EEE6EA">
      <span style="width:${22 * s}px;height:${22 * s}px;border-radius:${6 * s}px;background:${PL};display:grid;place-items:center">${ic('book', 14 * s, '#fff', 2.2)}</span>
      <b style="font-size:${15 * s}px;font-weight:600;color:${C.ink};white-space:nowrap">Cozy Library Book Tracker</b>
      <span style="font-size:${12 * s}px;color:#9A929C">· Saved</span>
      <span style="margin-left:auto;display:flex;gap:${8 * s}px"><i style="width:${64 * s}px;height:${20 * s}px;border-radius:${10 * s}px;background:${PLsoft}"></i><i style="width:${20 * s}px;height:${20 * s}px;border-radius:50%;background:#EEE6EA"></i></span></div>
    <div class="shot" style="left:0;top:${tb}px;width:${sw}px;height:${ch}px;background:${night ? NIGHT : '#FBF4F2'}">
      <img src="${S[k].src}" style="left:${-view.x * sc}px;top:${-view.y * sc}px;width:${S[k].w * sc}px"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:${bb}px;display:flex;align-items:stretch;gap:${2 * s}px;padding:0 ${8 * s}px;background:#F6F1F4;border-top:1px solid #EEE6EA;font-size:${11.5 * s}px;white-space:nowrap;overflow:hidden">${tabs}</div></div>`;
}
const winMap = (k, view, scr) => {
  const s = scr.w / 1000, tb = 36 * s, sc = scr.w / view.w;
  return (q) => ({ x: scr.x + (q.x - view.x) * sc, y: scr.y + tb + (q.y - view.y) * sc, w: q.w * sc, h: q.h * sc });
};

// Room: blush-lavender wall, wooden desk.
function room(deskY) {
  return `<div class="abs" style="inset:0;background:linear-gradient(180deg,#F8ECEF 0%,#F2E3EC 55%,#EEDCE6 ${(deskY / H) * 100}%);z-index:0"></div>
  <div class="abs" style="left:-200px;top:-260px;width:1100px;height:${deskY + 300}px;background:linear-gradient(120deg,rgba(255,253,248,.9),rgba(255,253,248,0) 65%);filter:blur(30px);z-index:0"></div>
  ${[0, 1, 2].map((i) => `<div class="abs" style="left:${200 + i * 210}px;top:-120px;width:120px;height:${deskY + 160}px;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0));transform:skewX(-24deg);filter:blur(22px);z-index:0"></div>`).join('')}
  <div class="abs" style="left:0;right:0;top:${deskY - 70}px;height:70px;background:linear-gradient(180deg,rgba(90,40,70,0),rgba(90,40,70,.08));z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY}px;bottom:0;z-index:0;background:linear-gradient(180deg,#EBD8C2 0%,#E3C9AE 30%,#D8B898 100%)"></div>
  <div class="abs" style="left:0;right:0;top:${deskY}px;height:3px;background:rgba(255,250,240,.9);z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY + 3}px;height:40px;background:linear-gradient(180deg,rgba(90,55,40,.14),rgba(90,55,40,0));z-index:0"></div>
  <div class="abs" style="left:0;right:0;bottom:0;height:140px;background:linear-gradient(180deg,rgba(80,48,35,0),rgba(80,48,35,.14));z-index:0"></div>`;
}
const contact = (x, y, w, h, o = 0.3) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,40,30,${o}),rgba(70,40,30,0));z-index:1"></div>`;
const foot = (t, dk = false) => `<div class="abs" style="left:0;right:0;bottom:22px;text-align:center;z-index:9;font-size:16px;font-weight:600;color:${dk ? '#A99BB8' : '#8A7A84'};letter-spacing:.2px">${t}</div>`;
const COVERS_NOTE = 'Example books are public-domain classics with illustrated covers. Your books show their real covers from the ISBN.';

// Phone with a stack of crops.
const phoneStack = (k, rs, tab) => (sw, sh) => {
  const hd = sw * 0.13, night = k[0] === 'n';
  let y = hd + sw * 0.03, body = '';
  for (const r of rs) { const c = crop(k, r, sw * 0.03, y, sw * 0.94, { z: 1, radius: 8 }); body += c.html; y += c.h + sw * 0.03; }
  return `<div class="abs" style="left:0;top:0;width:${sw}px;height:${hd}px;display:flex;align-items:center;gap:${sw * 0.03}px;padding:0 ${sw * 0.04}px;background:#fff;border-bottom:1px solid #EEE6EA;z-index:2">
      <span style="width:${sw * 0.07}px;height:${sw * 0.07}px;border-radius:${sw * 0.018}px;background:${PL};display:grid;place-items:center">${ic('book', sw * 0.045, '#fff', 2.2)}</span>
      <b style="font-size:${sw * 0.045}px;color:${C.ink};font-weight:600;white-space:nowrap">${tab}</b></div>
    <div class="abs" style="left:0;top:${hd}px;right:0;bottom:0;background:${night ? NIGHT : '#FBF4F2'}"></div>${body}`;
};

// ---- The photos ----------------------------------------------------------------------
const PHOTOS = [
  ['01-cover', () => {
    // Deep purple "luxe" cover: the thumbnail people see in search.
    const shv = R(0, 225, S['b-shelves'].w, 1700);
    const lt = laptop(345, 445, 810, (sw, sh) => win('b-shelves', R(shv.x, shv.y, shv.w, 0), sw, sh, 'Shelves'), { z: 4 });
    const tb = tablet(28, 600, 380, (sw, sh) => crop('b-gallery', F('b-gallery', 0, 0.05, 1, 0.6), 0, 0, sw).html, { z: 3, rot: -5 });
    const ph = phone(1135, 520, 235, phoneStack('b-dashboard', [F('b-dashboard', 0, 0.03, 1, 0.1), F('b-dashboard', 0, 0.665, 1, 0.115), F('b-dashboard', 0, 0.255, 0.54, 0.16)], 'Dashboard'), { z: 5, rot: 5 });
    const star = (x, y, r, o) => `<i class="abs" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;border-radius:50%;background:#fff;opacity:${o};box-shadow:0 0 ${r * 3}px rgba(255,255,255,.8);z-index:1"></i>`;
    let stars = '';
    for (let n = 0; n < 46; n++) { const a = (n * 97) % 1500, b = (n * 53 + (n % 7) * 61) % 430; stars += star(a, b, 1.5 + (n % 3), 0.25 + (n % 4) * 0.15); }
    const feat = ['Google Sheets + Excel', 'Covers from ISBN', 'Blush + Night themes', 'Instant download'];
    return `<div class="abs" style="inset:0;z-index:0;background:
        radial-gradient(900px 520px at 50% 78%, rgba(160,120,230,.55), transparent 70%),
        radial-gradient(700px 500px at 8% 0%, rgba(242,167,188,.28), transparent 70%),
        radial-gradient(800px 600px at 100% 10%, rgba(120,80,200,.45), transparent 70%),
        linear-gradient(180deg,#1C1030 0%,#2C1A4E 45%,#3B2468 100%)"></div>` + stars +
      `<div class="abs" style="left:260px;top:880px;width:980px;height:200px;border-radius:50%;background:radial-gradient(closest-side,rgba(201,182,232,.55),rgba(201,182,232,0));filter:blur(10px);z-index:1"></div>
      <div class="abs" style="left:0;right:0;top:40px;text-align:center;z-index:6"><span style="display:inline-flex;align-items:center;gap:16px;font-size:15px;font-weight:700;letter-spacing:6px;text-transform:uppercase;color:${LILAC}">
        <i style="width:70px;height:1px;background:linear-gradient(90deg,transparent,${GOLDL})"></i>Book Tracker · Reading Journal · Digital Bookshelf<i style="width:70px;height:1px;background:linear-gradient(90deg,${GOLDL},transparent)"></i></span></div>
      <div class="abs" style="left:0;right:0;top:56px;text-align:center;z-index:6;font-family:Script,cursive;font-size:168px;line-height:1.05;
        background:linear-gradient(100deg,#F6D9FF 10%,#D9C4FF 45%,#F6B8CB 90%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 30px rgba(190,150,255,.45))">Cozy Library</div>
      <div class="abs" style="left:0;right:0;top:236px;text-align:center;z-index:6;font-family:Corm,serif;font-weight:600;font-size:66px;letter-spacing:22px;color:#fff;padding-left:22px;text-shadow:0 4px 30px rgba(20,8,40,.6)">BOOK TRACKER</div>
      <div class="abs" style="left:0;right:0;top:326px;text-align:center;z-index:6;font-family:Corm,serif;font-style:italic;font-weight:500;font-size:33px;color:#E6DAF7">Type each book once. Your shelves, covers and stats fill in by themselves.</div>
      <div class="badge" style="left:1185px;top:330px;width:150px;height:150px;z-index:8;transform:rotate(8deg);background:radial-gradient(circle at 30% 25%,#F6E3B0,${GOLDL} 55%,#B98B3A);color:#3B2468">
        <div><small style="color:#3B2468">Includes</small><strong style="color:#3B2468">13</strong><small style="color:#3B2468">tabs</small></div></div>` +
      tb.html + lt.html + ph.html +
      deco('candle', 1430, 1030, 110, 6) + deco('stack', 90, 1060, 130, 6) +
      sparkle(270, 300, 30, GOLDL) + sparkle(1250, 140, 24, '#F6B8CB') + sparkle(1080, 470, 18, '#D9C4FF') + sparkle(410, 520, 20, GOLDL) +
      `<div class="abs" style="left:0;right:0;top:1052px;display:flex;justify-content:center;z-index:9">
        <div style="display:flex;align-items:center;gap:22px;padding:14px 34px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);font-size:19px;font-weight:600;color:#fff;letter-spacing:.3px">
          ${feat.map((t) => `<span>${t}</span>`).join(`<i style="color:${GOLDL};font-style:normal">✦</i>`)}</div></div>`;
  }],

  ['02-shelves', () => {
    const cd = card('b-shelves', R(0, 225, S['b-shelves'].w, 1790), 330, 250, 1110, { z: 4, pad: 8 });
    const disp = cd.map(R(70, 400, 2700, 330)), spines = cd.map(R(170, 830, 1650, 470));
    const sel = cd.map(R(880, 755, 1300, 72));
    return soft(0) + logo() +
      head(80, 150, 900, '', 'Your books on <em>real shelves</em>.', '', 66) +
      cd.html + glow(disp, PL, 5, 10) + glow(sel, '#E9B85A', 4, 10) +
      note(40, 330, 270, 'covers face out on the display shelf', { rot: -4, size: 34, col: PLink }) + arrow(170, 450, disp.x - 8, disp.y + 70, -0.3, PLink) +
      note(40, 640, 270, 'spine colors follow the genre', { rot: -3, size: 34, col: ROSEink }) + arrow(150, 735, spines.x - 8, spines.y + 120, 0.25, ROSEink) +
      note(980, 150, 470, 'each shelf: pick what it shows ✓', { rot: -2, size: 34, col: '#8A5300', align: 'right' }) + arrow(1260, 210, sel.x + sel.w - 60, sel.y - 6, -0.3, '#8A5300') +
      pills(1010, [['heart', 'Favorites', 0], ['book', 'Read this year', 1], ['jar', 'TBR', 0], ['flame', 'Any genre', 1]]) +
      foot('The shelves fill and sort themselves from your Library. Decor drawings included.');
  }],

  ['03-dashboard', () => {
    const view = F('b-dashboard', 0, 0, 1, 0);
    const lt = laptop(600, 190, 840, (sw, sh) => win('b-dashboard', view, sw, sh, 'Dashboard'), { z: 3 });
    const m = winMap('b-dashboard', view, lt.screen);
    const kpi = m(F('b-dashboard', 0.005, 0.035, 0.99, 0.085)), charts = m(F('b-dashboard', 0.005, 0.18, 0.99, 0.2));
    return soft(1) + logo() +
      head(80, 190, 480, 'Dashboard tab', 'Your reading,<br><i>at a glance</i>.', 'Books, pages, audiobook hours, your goal and what you are reading now.', 64) +
      lt.html + glow(kpi, ROSE, 4, 10) + glow({ x: charts.x, y: charts.y, w: charts.w, h: Math.min(charts.h, lt.screen.y + lt.screen.h - charts.y - 8) }, PL, 4, 10) +
      stat(90, 660, 'Read this year', '21 books', '40% of your goal of 52', { size: 50, col: ROSEink, icon: 'target', rot: -3 }) +
      note(980, 900, 470, 'charts draw themselves as you type', { col: PLink, rot: -2, size: 34, align: 'right' }) +
      pills(1035, [['chart', 'Books per month', 0], ['donut', 'Top genres', 1], ['book', 'Pages per month', 0], ['star', 'Your ratings', 1]]);
  }],

  ['04-gallery', () => {
    const cd = card('b-gallery', F('b-gallery', 0, 0.0, 1, 0.47), 560, 150, 880, { z: 4, pad: 8, label: 'Gallery tab', labelBg: PL, labelIcon: 'sheet' });
    const filt = cd.map(R(30, 250, 2395, 120));
    return soft(2) + logo() +
      head(80, 170, 460, '', 'Every book,<br><em>cover first</em>.', 'Filter by status, genre, format, year, stars or hearts, and sort it your way.', 64) +
      cd.html + glow(filt, '#E9B85A', 4, 10) +
      `<div class="abs" style="left:80px;top:610px;width:430px;z-index:6;padding:22px 24px;border-radius:22px;background:#fff;border:1.5px solid #EADFEA;box-shadow:0 30px 60px -24px rgba(46,31,42,.35)">
        <div style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.muted}">${ic('barcode', 18, PL, 2.2)}Covers, the easy way</div>
        <div style="margin-top:10px;font-size:23px;line-height:1.4;color:${C.ink}">Type the <b>ISBN</b> and the cover appears. Or paste any cover image link.</div></div>` +
      note(80, 830, 440, 'no copy-pasting images ✓', { rot: -3, size: 38, col: ROSEink }) +
      foot(COVERS_NOTE);
  }],

  ['05-book-series', () => {
    const a = card('b-bookpage', F('b-bookpage', 0, 0, 1, 0.6), 60, 330, 900, { z: 4, pad: 8, label: 'Book Page', labelBg: ROSEink });
    const b = card('b-series', F('b-series', 0, 0, 1, 0.5), 740, 600, 720, { z: 5, pad: 8, rot: 1.2, label: 'Series Tracker', labelBg: PL });
    return soft(0) + logo() +
      head(80, 140, 1340, '', 'Every book gets its <em>own page</em>. Every series, <i>tracked</i>.', '', 60) +
      a.html + b.html +
      note(990, 330, 470, 'pick a book: cover, dates, rating, spice, quote and review', { rot: -2, size: 33, col: ROSEink, align: 'right' }) +
      note(60, 330 + a.h + 40, 680, 'see what is next in each series ✓', { rot: -2, size: 34, col: PLink });
  }],

  ['06-tbr', () => {
    const a = card('b-tbr', R(0, 0, S['b-tbr'].w, 1300), 470, 170, 970, { z: 4, pad: 8, label: 'TBR & Wishlist tab', labelBg: PL });
    const b = card('b-tbr', R(0, 1560, S['b-tbr'].w, 790), 500, 170 + a.h + 50, 940, { z: 5, pad: 8, rot: -0.8 });
    const jar = a.map(R(25, 215, 1260, 300));
    return soft(1) + logo() +
      head(80, 200, 380, '', 'Can\'t choose? Let the <em>jar</em> pick.', '', 60) +
      a.html + b.html + glow(jar, ROSE, 4, 10) +
      note(80, 470, 360, 'pick a mood and a page limit, it picks your next read', { rot: -3, size: 33, col: ROSEink }) + arrow(300, 610, jar.x - 8, jar.y + jar.h / 2, -0.25, ROSEink) +
      note(80, 760, 400, 'wishlist with prices and release countdowns', { rot: -3, size: 33, col: PLink }) + arrow(300, 900, 492, 170 + a.h + 50 + b.h / 2, 0.2, PLink);
  }],

  ['07-habit-challenge', () => {
    const a = card('b-habit', R(0, 0, S['b-habit'].w, 2350), 50, 330, 960, { z: 4, pad: 8, label: 'Reading Habit', labelBg: ROSEink });
    const b = card('b-challenge', F('b-challenge', 0, 0.0, 1, 0.5), 1050, 230, 410, { z: 5, pad: 8, rot: 1.5, label: 'Reading Challenge', labelBg: PL });
    return soft(2) + logo() +
      head(80, 140, 880, '', 'Build the <em>habit</em>. Win the <i>challenge</i>.', '', 60) +
      a.html + b.html +
      note(80, 300 + a.h + 40, 860, 'type the pages you read each day: streaks and a color map fill in', { rot: -2, size: 33, col: ROSEink }) +
      note(980, 200 + b.h + 50, 480, '24 prompts that tick themselves ✓', { rot: -2, size: 33, col: PLink, align: 'right' });
  }],

  ['08-year', () => {
    const cd = card('b-wrapped', F('b-wrapped', 0, 0, 1, 0.43), 420, 150, 1020, { z: 4, pad: 8, label: 'Year in Books', labelBg: PL });
    const cov = card('b-wrapped', F('b-wrapped', 0, 0.69, 1, 0.21), 420, 150 + cd.h + 60, 1020, { z: 5, pad: 8, rot: -0.6 });
    return soft(0) + logo() +
      head(80, 210, 320, '', 'Your year, <em>wrapped</em>.', '', 62) +
      cd.html + cov.html +
      note(70, 520, 330, 'favorite, longest, fastest and spiciest read', { rot: -3, size: 33, col: ROSEink }) +
      note(70, 790, 330, 'and every cover you finished ✓', { rot: -3, size: 33, col: PLink }) +
      sparkle(370, 140, 26, PL) + sparkle(1440, 1060, 22, ROSE);
  }],

  ['09-night', () => {
    const a = card('n-shelves', R(0, 225, S['n-shelves'].w, 2000), 50, 300, 900, { z: 4, pad: 6, radius: 14 });
    const b = card('n-dashboard', F('n-dashboard', 0, 0, 1, 0.5), 990, 250, 470, { z: 5, pad: 6, radius: 14, rot: 1.5 });
    return nightBg() + logo(80, 62, true) +
      head(80, 140, 900, '', 'Love reading at night? <em>Night</em> <i>theme</i> included.', '', 58, 'left', true) +
      a.html + b.html +
      note(990, 250 + b.h + 50, 470, 'same tracker, dark and easy on the eyes', { rot: -2, size: 36, col: '#F2A7BC', align: 'right' }) +
      pills(1035, [['moon', 'Night theme', 1], ['heart', 'Blush theme', 0]]);
  }],

  ['10-inside', () => {
    const list = [['b-dashboard', 'Dashboard', F('b-dashboard', 0, 0, 1, 0.38)], ['b-library', 'Library', F('b-library', 0, 0, 0.5, 0.5)],
      ['b-shelves', 'Bookshelves', F('b-shelves', 0, 0.03, 1, 0.56)], ['b-gallery', 'Cover Gallery', F('b-gallery', 0, 0, 1, 0.5)],
      ['b-bookpage', 'Book Page', F('b-bookpage', 0, 0, 1, 0.55)], ['b-series', 'Series Tracker', F('b-series', 0, 0, 1, 0.5)],
      ['b-tbr', 'TBR Jar + Wishlist', F('b-tbr', 0, 0, 1, 0.45)], ['b-habit', 'Reading Habit', F('b-habit', 0, 0, 1, 0.5)],
      ['b-challenge', 'Reading Challenge', F('b-challenge', 0, 0, 1, 0.3)], ['b-calendar', 'Reading Calendar', F('b-calendar', 0, 0, 1, 0.6)],
      ['b-wrapped', 'Year in Books', F('b-wrapped', 0, 0, 1, 0.45)], ['b-setup', 'Setup', F('b-setup', 0, 0, 1, 0.7)]];
    const cw = 300, chh = 190, gx = 40, gy = 66, x0 = (W - 4 * cw - 3 * gx) / 2, y0 = 300;
    let h = '';
    list.forEach(([k, name, r], i) => {
      const x = x0 + (i % 4) * (cw + gx), y = y0 + Math.floor(i / 4) * (chh + gy);
      const rr = R(r.x, r.y, r.w, Math.min(r.h, r.w * chh / cw));
      const c = crop(k, rr, 6, 6, cw - 12, { z: 1, radius: 8 });
      h += `<div class="abs" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;border-radius:14px;background:#fff;border:1px solid #EADFEA;overflow:hidden;box-shadow:0 24px 44px -20px rgba(46,31,42,.4);z-index:4">${c.html}</div>
        <div class="abs" style="left:${x}px;top:${y + chh + 10}px;width:${cw}px;z-index:5;display:flex;align-items:center;gap:10px;font-weight:700;font-size:19px;color:${C.ink}">
          <span style="width:30px;height:30px;border-radius:50%;background:${i % 2 ? PL : ROSE};color:#fff;display:grid;place-items:center;font-family:Fraunces,serif;font-size:15px">${i + 1}</span>${name}</div>`;
    });
    return soft(1) + logo() +
      head(0, 120, W, '', 'What\'s <em>inside</em>: 12 tabs that <i>talk to each other</i>.', 'You type in one place, the Library. Everything else fills in.', 58, 'center') + h +
      badge(1330, 975, 140, 'Plus a', 'Start', 'Here tab', 10);
  }],

  ['11-how', () => {
    const step = (n, t, d, col) => `<div style="display:flex;gap:18px;align-items:flex-start;background:#fff;border:1.5px solid #EADFEA;border-radius:22px;padding:20px 22px;box-shadow:0 24px 44px -24px rgba(46,31,42,.35)">
      <span style="flex:none;width:52px;height:52px;border-radius:16px;background:${col};color:#fff;display:grid;place-items:center;font-family:Fraunces,serif;font-size:28px">${n}</span>
      <div><b style="font-family:Fraunces,serif;font-size:27px;font-weight:600;color:${C.ink}">${t}</b><div style="font-size:20px;color:${C.muted};margin-top:4px;line-height:1.4">${d}</div></div></div>`;
    const file = (t, d, col) => `<div style="display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:16px;background:#fff;border:1.5px solid #EADFEA">
      <span style="width:42px;height:42px;border-radius:12px;background:${col};display:grid;place-items:center">${ic('file', 22, '#fff', 2.2)}</span>
      <div><b style="font-size:20px;color:${C.ink}">${t}</b><div style="font-size:16px;color:${C.muted}">${d}</div></div></div>`;
    return soft(2) + logo() +
      head(80, 150, 1340, '', 'Ready in <em>5 minutes</em>.', 'No formulas to learn. Type in the white cells, the rest is done for you.', 66) +
      `<div class="abs" style="left:80px;top:360px;width:760px;display:grid;gap:22px;z-index:5">
        ${step(1, 'Make your copy', 'Open the START HERE guide and click a button: your own copy opens in Google Sheets. Or open the file in Excel.', ROSE)}
        ${step(2, 'Add your books', 'Title and author, then anything you like: dates, rating, spice, format, quote, review. Add the ISBN for the cover.', PL)}
        ${step(3, 'Enjoy your library', 'Shelves, gallery, stats, challenge and your year in books fill in by themselves.', ROSEink)}</div>
      <div class="abs" style="left:900px;top:360px;width:520px;z-index:5;padding:26px;border-radius:26px;background:${PLsoft};display:grid;gap:12px">
        <div style="font-size:15px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:${PLink}">Your download</div>
        ${file('START HERE guide (PDF)', 'your Google Sheets links + tips', ROSE)}
        ${file('Blush theme', 'with example books + blank', '#C76B8A')}
        ${file('Night theme', 'with example books + blank', PL)}
        <div style="font-size:17px;color:${PLink};line-height:1.45;margin-top:4px">Google Sheets (free Google account) or Excel. Covers show in Google Sheets and Excel for Microsoft 365.</div></div>` +
      pills(1000, [['download', 'Instant download', 0], ['lock', 'Your data stays yours', 1], ['heart', 'Made for book lovers', 0], ['star', 'No subscription', 1]]) +
      wallShelf(900, 800, 520, 14, 5, [['teddy', 430, 100]]);
  }],
  ['12-library', () => {
    const r = R(0, 150, 2620, 1750);
    const cd = card('b-library', r, 420, 230, 1040, { z: 4, pad: 8, label: 'Library tab', labelBg: PL });
    const rate = cd.map(R(1950, 190, 330, 1690)), auto = cd.map(R(2330, 190, 280, 1690));
    return soft(1) + logo() +
      head(80, 210, 320, '', 'One row per book. <em>That\'s it.</em>', '', 60) +
      cd.html + glow(rate, PL, 4, 10) + glow(auto, GOLDL, 4, 10) +
      note(70, 560, 330, 'half stars and spice peppers, drawn for you', { rot: -3, size: 33, col: PLink }) +
      note(70, 800, 330, 'grey columns fill themselves: progress, days to read, status', { rot: -3, size: 33, col: ROSEink }) +
      pills(1035, [['barcode', 'Add the ISBN for the cover', 1], ['book', 'Physical, ebook, Kindle, audio', 0], ['heart', 'Favorites + quotes', 1]]);
  }],

  ['13-features', () => {
    const F8 = [['shelf', 'Real bookshelves', 'Covers face out, spines colored by genre'], ['barcode', 'Covers from the ISBN', 'Type it once, the cover appears'],
      ['grid', 'Cover gallery', 'Filter and sort your books 6 ways'], ['jar', 'TBR jar', 'Can\'t choose? It picks your next read'],
      ['series', 'Series tracker', 'What is next in every series'], ['flame', 'Reading habit', 'Pages per day, streaks, color map'],
      ['trophy', '24-prompt challenge', 'Ticks itself when you finish'], ['star', 'Year in Books', 'Your reading year, wrapped']];
    const tiles = F8.map(([i, t, d]) => `<div style="min-height:292px;padding:30px 26px;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 60px -30px rgba(0,0,0,.6)">
        <span style="display:grid;place-items:center;width:58px;height:58px;border-radius:18px;background:linear-gradient(140deg,#A68AE0,#6F4FA0);box-shadow:0 10px 24px -8px rgba(166,138,224,.7)">${ic(i, 28, '#fff', 2)}</span>
        <div style="margin-top:22px;font-family:Corm,serif;font-weight:700;font-size:34px;color:#fff;line-height:1.05">${t}</div>
        <div style="margin-top:10px;font-size:20px;line-height:1.42;color:#D8CCEB">${d}</div></div>`).join('');
    return `<div class="abs" style="inset:0;z-index:0;background:radial-gradient(900px 600px at 50% 0%, rgba(160,120,230,.45), transparent 70%),radial-gradient(700px 500px at 100% 100%, rgba(242,167,188,.18), transparent 70%),linear-gradient(180deg,#1C1030,#2C1A4E 60%,#352058)"></div>` +
      logo(80, 62, true) +
      `<h2 class="abs" style="left:0;right:0;top:120px;text-align:center;font-size:84px;color:#fff;z-index:5">Why readers <em style="color:#F6B8CB">love</em> it</h2>
      <div class="abs" style="left:0;right:0;top:250px;text-align:center;z-index:5;font-family:Corm,serif;font-style:italic;font-size:31px;color:#E6DAF7">Everything a book lover tracks, in one calm file.</div>
      <div class="abs" style="left:90px;right:90px;top:352px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px;z-index:5">${tiles}</div>
      <div class="abs" style="left:0;right:0;top:1000px;text-align:center;z-index:5;font-size:19px;font-weight:700;letter-spacing:4px;color:${GOLDL}">GOOGLE SHEETS + EXCEL ✦ BLUSH + NIGHT THEMES ✦ INSTANT DOWNLOAD</div>` +
      sparkle(200, 160, 26, GOLDL) + sparkle(1290, 200, 22, '#F6B8CB');
  }],

  ['14-devices', () => {
    const deskY = 760;
    const lt = laptop(420, 360, 700, (sw, sh) => win('b-gallery', F('b-gallery', 0, 0.04, 1, 0), sw, sh, 'Gallery'), { z: 3 });
    const tb = tablet(70, 560, 400, (sw, sh) => win('b-shelves', R(0, 225, S['b-shelves'].w, 0), sw, sh, 'Shelves'), { z: 4, rot: -3 });
    const ph = phone(1130, 440, 245, phoneStack('b-gallery', [F('b-gallery', 0, 0.075, 0.5, 0.21), F('b-gallery', 0.5, 0.075, 0.5, 0.21), F('b-gallery', 0, 0.29, 0.5, 0.21)], 'Gallery'), { z: 5, rot: 4 });
    const cap = (x, y, t) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:7;font-family:Corm,serif;font-style:italic;font-weight:600;font-size:30px;color:${PLink}">${t}</div>`;
    return room(deskY) + logo() +
      `<h2 class="abs" style="left:0;right:0;top:120px;text-align:center;font-size:80px;z-index:5">Read it <em style="color:${PL}">anywhere</em>.</h2>
      <div class="abs" style="left:0;right:0;top:232px;text-align:center;z-index:5;font-size:23px;color:#5A4870">Computer, tablet or phone: one file, always in sync in Google Sheets.</div>` +
      contact(400, deskY + 120, 760, 50, 0.34) + lt.html + contact(60, deskY + 150, 420, 40, 0.3) + tb.html + contact(1110, deskY + 200, 300, 40, 0.34) + ph.html +
      cap(220, 905, 'tablet') + cap(715, 925, 'computer') + cap(1215, 990, 'phone') +
      deco('plant', 1445, 770, 120, 2) + deco('mug', 640, 1080, 110, 6) +
      pills(1030, [['sheet', 'Free Google Sheets app', 1], ['download', 'Or open it in Excel', 0], ['lock', 'No account to make with us', 1]]);
  }]
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const tmp = path.join(__dirname, 'mockup-shots', '_photo.html');
  for (const [name, fn] of PHOTOS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    fs.writeFileSync(tmp, pageL(fn()));
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('  ', name);
  }
  fs.unlinkSync(tmp);
  await browser.close();
})();
