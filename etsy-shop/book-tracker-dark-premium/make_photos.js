/*
 * make_photos.js: Etsy listing photos for the Moonlit Library Book Tracker (dark mode Google Sheets).
 *
 *   (first) DPI=400 THEMES=moonlit:m python3 ../book-tracker/make_shots.py shots
 *   node make_photos.js            all photos
 *   node make_photos.js 01 05      only some
 *
 * Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3).
 * Every screen is a real render of the spreadsheet with its example books (LibreOffice, today = 20 Oct 2027).
 * Example covers are the shop's own drawings. Rooms, devices, moons and stars are drawn in CSS: no AI images here.
 * Etsy thumbnail safe zone (square crop of the 4:3 photo): x 187..1312 of 1500.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const SH = path.join(HERE, 'shots');
const META = JSON.parse(fs.readFileSync(path.join(SH, 'shots.json'), 'utf8'));
const OUT = path.join(HERE, 'listing-photos');
const W = +process.env.PHOTO_W || 1500, H = +process.env.PHOTO_H || 1125;   // make_pins.js sets 1000 x 1500
const FONTS = path.join(HERE, '..', 'book-tracker', 'fonts');
const b64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, f)).toString('base64')}) format('woff2')`;

// ---- Moonlit design tokens ------------------------------------------------------------------
const INK = '#11162A', NAVY = '#1C2545', CARD = '#1D2440', CREAM = '#F7F1E8', MUTED = '#B3B7CE';
const GOLD = '#F2B8C6', GOLDL = '#F8D3DC', MOONB = '#A9C8EC', ROSE = '#F2B8C6', SAGE = '#C9B8F0', LAV = '#C9B8F0';

const CSS = `
@font-face{font-family:Corm;font-weight:500;src:${b64('cormorant-garamond-latin-500-normal.woff2')}}
@font-face{font-family:Corm;font-weight:600;src:${b64('cormorant-garamond-latin-600-normal.woff2')}}
@font-face{font-family:Corm;font-weight:700;src:${b64('cormorant-garamond-latin-700-normal.woff2')}}
@font-face{font-family:Corm;font-weight:500;font-style:italic;src:${b64('cormorant-garamond-latin-500-italic.woff2')}}
@font-face{font-family:Corm;font-weight:600;font-style:italic;src:${b64('cormorant-garamond-latin-600-italic.woff2')}}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${INK};font-family:Inter,'Liberation Sans',Arial,sans-serif;color:${CREAM}}
.abs{position:absolute}
h1,h2{font-family:Corm,Georgia,serif;font-weight:600;line-height:.95;letter-spacing:-.5px;color:${CREAM}}
h1 em,h2 em{font-style:italic;font-weight:500;color:${GOLD}}
.kick{display:inline-flex;align-items:center;gap:12px;font-size:15px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${GOLD}}
.kick:before{content:'';width:34px;height:1.5px;background:${GOLD};opacity:.7}
.lead{font-size:23px;line-height:1.4;color:${MUTED}}
.chip{display:inline-flex;align-items:center;gap:11px;padding:12px 20px;border-radius:999px;font-size:19px;font-weight:500;color:${CREAM};
  background:rgba(255,255,255,.05);border:1.5px solid rgba(242,184,198,.28);backdrop-filter:blur(6px)}
.chip b{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(242,184,198,.16);color:${GOLD};font-size:16px}
.shot{background-repeat:no-repeat;overflow:hidden}
.note{font-family:Corm,serif;font-style:italic;font-weight:600;font-size:36px;line-height:1.05;color:${GOLDL}}
`;

// Night room: ink gradient, candle glow, moon glow, faint stars.
function night(seed = 1, glowX = 0.82) {
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = (i * 263 + seed * 97) % W, y = (i * 137 + seed * 53) % H, s = 1 + ((i * 7) % 3) * 0.6, o = 0.15 + ((i * 13) % 10) / 30;
    stars += `<i class="abs" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;background:#fff;opacity:${o}"></i>`;
  }
  // the A5 library room, softly blurred and dimmed, so every photo shares the thumbnail's room
  const offY = [700, 820, 560, 900, 760][seed % 5];
  return `<div class="abs" style="inset:-40px;background:url(${imgB64(path.join(HERE, 'scenes', 'src', 'a5-library-desk.jpg'))}) 0 -${offY}px/${W + 80}px auto no-repeat;filter:blur(9px) saturate(1.15)"></div>
    <div class="abs" style="inset:0;background:
    radial-gradient(700px 520px at ${glowX * 100}% 8%, rgba(169,200,236,.16), transparent 65%), radial-gradient(600px 500px at 95% 90%, rgba(201,184,240,.12), transparent 60%),
    radial-gradient(900px 700px at 8% 105%, rgba(242,184,198,.14), transparent 60%),
    linear-gradient(165deg, rgba(28,36,72,.72), rgba(19,26,51,.83) 70%)"></div>${stars}`;
}
// A soft glowing moon (CSS only).
const moon = (x, y, d, o = 1) => `<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;opacity:${o};
  background:radial-gradient(circle at 38% 35%, #FFF6DE, #F2D9A0 45%, #CDAA66 100%);box-shadow:0 0 ${d * 0.6}px ${d * 0.18}px rgba(242,217,160,.35)">
  <i class="abs" style="left:${d * 0.55}px;top:${d * 0.25}px;width:${d * 0.16}px;height:${d * 0.16}px;border-radius:50%;background:rgba(190,154,78,.35)"></i>
  <i class="abs" style="left:${d * 0.3}px;top:${d * 0.6}px;width:${d * 0.1}px;height:${d * 0.1}px;border-radius:50%;background:rgba(190,154,78,.3)"></i></div>`;
const crescent = (x, y, d, col = GOLD) => `<svg class="abs" style="left:${x}px;top:${y}px" width="${d}" height="${d}" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="${col}"/></svg>`;

// Crop of a real screenshot: k = shot key, (fx, fy, fw, fh) fractions of it, shown w px wide.
function shot(k, fx, fy, fw, fh, w, extra = '') {
  const m = META[k];
  const sc = w / (m.w * fw), h = m.h * fh * sc;
  const url = 'file://' + path.join(SH, m.file);
  return `<div class="shot" style="width:${w}px;height:${h}px;background:url('${url}') ${-m.w * fx * sc}px ${-m.h * fy * sc}px / ${m.w * sc}px ${m.h * sc}px no-repeat;${extra}"></div>`;
}
const shotH = (k, fx, fy, fw, fh, w) => { const m = META[k]; return m.h * fh * (w / (m.w * fw)); };
// Crop that fills a w x h box (screen of a device), starting at (fx, fy), full width fw.
function fillShot(k, fx, fy, fw, w, h) {
  const m = META[k];
  const sc = w / (m.w * fw);
  const url = 'file://' + path.join(SH, m.file);
  return `<div class="shot" style="width:${w}px;height:${h}px;background:#12141D url('${url}') ${-m.w * fx * sc}px ${-m.h * fy * sc}px / ${m.w * sc}px ${m.h * sc}px no-repeat"></div>`;
}

// Devices (our own drawing, no brand marks).
function laptop(x, y, w, k, fx = 0, fy = 0, fw = 1, z = 5) {
  const sw = w * 0.92, sh = sw * 0.625, pad = w * 0.04;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z}">
    <div style="margin:0 auto;width:${sw + pad * 2}px;padding:${pad}px ${pad}px ${pad * 1.3}px;border-radius:${w * 0.022}px ${w * 0.022}px 6px 6px;
      background:linear-gradient(#262A38,#1A1D28);box-shadow:0 0 0 1.5px #3A3F52 inset,0 40px 80px -20px rgba(0,0,0,.75)">
      <div style="border-radius:4px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.05)">${fillShot(k, fx, fy, fw, sw, sh)}</div></div>
    <div style="height:${w * 0.028}px;margin:0 auto;width:${w}px;border-radius:0 0 ${w * 0.03}px ${w * 0.03}px;
      background:linear-gradient(#5B6072,#3A3E4E 40%,#272A36);box-shadow:0 30px 50px -18px rgba(0,0,0,.8)"></div>
    <div style="height:7px;margin:-${w * 0.028}px auto 0;width:${w * 0.16}px;border-radius:0 0 10px 10px;background:#2C303E"></div></div>`;
}
function tablet(x, y, w, k, fx = 0, fy = 0, fw = 1, ratio = 1.33, z = 6, rot = 0) {
  const pad = w * 0.045, sw = w - pad * 2, sh = sw * ratio;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z};transform:rotate(${rot}deg);padding:${pad}px;border-radius:${w * 0.07}px;
    background:linear-gradient(145deg,#2C3040,#181B26);box-shadow:0 0 0 1.5px #3A3F52 inset,0 40px 70px -20px rgba(0,0,0,.8)">
    <div style="border-radius:${w * 0.03}px;overflow:hidden">${fillShot(k, fx, fy, fw, sw, sh)}</div></div>`;
}
function phone(x, y, w, k, fx = 0, fy = 0, fw = 1, z = 7, rot = 0) {
  const pad = w * 0.05, sw = w - pad * 2, sh = sw * 2.05;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z};transform:rotate(${rot}deg);padding:${pad}px;border-radius:${w * 0.16}px;
    background:linear-gradient(145deg,#30344A,#151824);box-shadow:0 0 0 1.5px #444A60 inset,0 36px 60px -18px rgba(0,0,0,.85)">
    <div style="border-radius:${w * 0.11}px;overflow:hidden;position:relative">${fillShot(k, fx, fy, fw, sw, sh)}
      <i class="abs" style="left:50%;top:8px;width:${w * 0.28}px;height:${w * 0.07}px;margin-left:-${w * 0.14}px;border-radius:99px;background:#0B0C12"></i></div></div>`;
}
// Framed card around a crop.
const frame = (x, y, inner, z = 5, rot = 0) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg);padding:10px;border-radius:18px;
  background:${CARD};border:1.5px solid rgba(242,184,198,.25);box-shadow:0 34px 70px -22px rgba(0,0,0,.85)"><div style="border-radius:10px;overflow:hidden">${inner}</div></div>`;
const head = (x, y, w, kick, t, lead = '', size = 74, align = 'left') => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;text-align:${align}">
  ${kick ? `<div class="kick" style="margin-bottom:18px">${kick}</div>` : ''}<h2 style="font-size:${size}px">${t}</h2>
  ${lead ? `<p class="lead" style="margin-top:18px">${lead}</p>` : ''}</div>`;
const chips = (y, items, x = 0, w = W, z = 9) => `<div class="abs" style="left:${x}px;width:${w}px;top:${y}px;display:flex;justify-content:center;flex-wrap:wrap;gap:12px;z-index:${z}">` +
  items.map(([i, t]) => `<span class="chip"><b>${i}</b>${t}</span>`).join('') + '</div>';
// Round stamp badge.
const stamp = (x, y, d, top, big, bottom, rot = -10) => `<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;z-index:12;transform:rotate(${rot}deg);
  border-radius:50%;background:radial-gradient(circle at 35% 30%,#FDE7EC,${GOLD} 55%,#C98BA0);color:${INK};display:grid;place-items:center;text-align:center;
  box-shadow:0 20px 40px -12px rgba(0,0,0,.7),inset 0 0 0 6px rgba(14,16,24,.12),inset 0 0 0 9px rgba(255,255,255,.25)">
  <div><div style="font-size:${d * 0.085}px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${top}</div>
  <div style="font-family:Corm,serif;font-weight:700;font-size:${d * 0.3}px;line-height:.9">${big}</div>
  <div style="font-size:${d * 0.075}px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">${bottom}</div></div></div>`;
const brand = (x = 70, y = 56) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:9;display:flex;align-items:center;gap:10px;font-family:Corm,serif;font-size:27px;font-weight:700;color:${CREAM}">
  ${crescent(0, 0, 26).replace('class="abs" style="left:0px;top:0px"', '')}<span>The Moonlit <em style="color:${GOLD};font-style:italic">Library</em></span></div>`;
const foot = (t = 'Google Sheets · Excel · Instant download') => `<div class="abs" style="left:0;right:0;bottom:30px;text-align:center;z-index:9;font-size:15px;letter-spacing:3px;text-transform:uppercase;color:${MUTED}">${t}</div>`;
const arrowTo = (x1, y1, x2, y2, bend = 0.3) => {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const a = Math.atan2(y2 - my, x2 - mx), L = 16;
  return `<svg class="abs" style="left:0;top:0;z-index:11" width="${W}" height="${H}"><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>
    <path d="M${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2} ${y2} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/></svg>`;
};
// Feature row with gold dot.
const feat = (x, y, w, items, size = 21) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;display:grid;gap:16px">` +
  items.map(([t, s]) => `<div style="display:flex;gap:14px;align-items:flex-start"><i style="flex:none;margin-top:9px;width:10px;height:10px;border-radius:50%;background:${GOLD};box-shadow:0 0 0 5px rgba(242,184,198,.15)"></i>
    <div><div style="font-size:${size}px;font-weight:600;color:${CREAM}">${t}</div>${s ? `<div style="font-size:${size - 3}px;color:${MUTED};margin-top:3px;line-height:1.35">${s}</div>` : ''}</div></div>`).join('') + '</div>';
const AI = `<div class="abs" style="right:22px;bottom:12px;z-index:20;font-size:11px;color:rgba(169,166,181,.55)">Screens are the real spreadsheet · background room made with AI · example covers are illustrations, yours load from the ISBN</div>`;
// lifestyle scenes: AI background (Nano Banana) with the REAL screenshot composited on the screen (scenes/composite.py)
const scene = (f) => `<div class="abs" style="inset:0;background:url(data:image/jpeg;base64,${fs.readFileSync(path.join(HERE, 'scenes', 'out', f)).toString('base64')}) center/cover"></div>`;
const AIS = `<div class="abs" style="right:18px;bottom:10px;z-index:20;font-size:12px;color:rgba(247,241,232,.8);text-shadow:0 1px 3px rgba(0,0,0,.6)">Background scene made with AI · real spreadsheet on screen · example covers are illustrations</div>`;
const glass = (x, y, w, inner, al = 'center') => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;text-align:${al};padding:26px 34px;border-radius:22px;
  background:rgba(17,22,42,.78);backdrop-filter:blur(6px);border:1px solid rgba(242,184,198,.35);box-shadow:0 18px 50px rgba(0,0,0,.35)">${inner}</div>`;


// ---- Thumbnail kit (v4): blurred cozy room, monitors, round badges, our stickers -------------------
const imgB64 = (f, t = 'jpeg') => `data:image/${t};base64,${fs.readFileSync(f).toString('base64')}`;
const blurRoom = (f) => `<div class="abs" style="inset:-30px;background:url(${imgB64(path.join(HERE, 'scenes', 'out', f))}) center/cover;filter:blur(5px) brightness(.8) saturate(1.3)"></div>
  <div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(19,26,51,0) 35%,rgba(10,12,28,.55) 100%)"></div>
  <div class="abs" style="left:0;right:0;bottom:0;height:300px;background:linear-gradient(rgba(60,36,30,0),rgba(70,42,34,.55));"></div>`;
// Sharp AI room background (portrait source, cover-fit by width, shifted up so the desk sits low).
const room = (f, offY, w = W) => `<div class="abs" style="inset:0;background:url(${imgB64(path.join(HERE, 'scenes', 'src', f))}) 0 -${offY}px/${w}px auto no-repeat;filter:brightness(.92) saturate(1.1)"></div>
  <div class="abs" style="left:0;right:0;top:0;height:330px;background:linear-gradient(rgba(12,16,34,.82),rgba(12,16,34,.45) 65%,rgba(12,16,34,0))"></div>
  <div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(19,26,51,0) 50%,rgba(10,12,28,.45) 100%)"></div>`;
const stk = (name, x, y, h, rot = 0, z = 14) => `<img class="abs" src="${imgB64(path.join(HERE, 'stickers', 'png', name + '.png'), 'png')}" style="left:${x}px;top:${y}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))">`;
function monitor(x, y, w, k, fx = 0, fy = 0, fw = 1, z = 4) {
  const sw = w - 20, sh = sw * 0.6;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z}">
    <div style="padding:10px 10px 14px;border-radius:14px;background:linear-gradient(#20243A,#151828);box-shadow:0 0 0 1.5px #3A3F5A inset,0 40px 70px -24px rgba(0,0,0,.85)">
      <div style="border-radius:5px;overflow:hidden">${fillShot(k, fx, fy, fw, sw, sh)}</div></div>
    <div style="margin:0 auto;width:${w * 0.1}px;height:${w * 0.09}px;background:linear-gradient(90deg,#2A2E44,#3C4160,#2A2E44)"></div>
    <div style="margin:0 auto;width:${w * 0.34}px;height:10px;border-radius:8px;background:#2E3350;box-shadow:0 16px 26px -8px rgba(0,0,0,.8)"></div></div>`;
}
const badge = (x, y, d, bg, ink, icon, top, bottom, rot = 0) => `<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;z-index:13;transform:rotate(${rot}deg);
  border-radius:50%;background:${bg};color:${ink};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  box-shadow:0 0 0 5px rgba(255,255,255,.85),0 18px 34px -10px rgba(0,0,0,.6);font-weight:800;letter-spacing:1.5px;text-transform:uppercase;line-height:1.05">
  <div style="font-size:${d * 0.075}px">${top}</div><div style="font-size:${d * 0.3}px;margin:4px 0;letter-spacing:0">${icon}</div><div style="font-size:${d * 0.075}px">${bottom}</div></div>`;
const pill = (t, bg, ink) => `<span style="padding:11px 24px;border-radius:99px;background:${bg};color:${ink};font-weight:800;font-size:19px;letter-spacing:2px;text-transform:uppercase;box-shadow:0 10px 22px -8px rgba(0,0,0,.6)">${t}</span>`;

// ---- The photos -------------------------------------------------------------------------------
const P = [
  ['01-cover', () => room('a5-library-desk.jpg', 800) +
    `<div class="abs" style="left:0;right:0;top:34px;text-align:center;z-index:9">
      <div style="display:inline-block;padding:8px 22px;border-radius:99px;background:${GOLD};color:${INK};font-weight:800;font-size:16px;letter-spacing:4px">DARK MODE · GOOGLE SHEETS + EXCEL</div>
      <h1 style="font-size:124px;margin-top:10px;line-height:.9;text-shadow:0 6px 30px rgba(0,0,0,.6)">Book Tracker <em style="font-size:96px">Spreadsheet</em></h1>
      <div style="margin-top:14px;font-size:22px;font-weight:600;color:${CREAM};letter-spacing:.5px;text-shadow:0 2px 10px rgba(0,0,0,.7)">
        <b style="color:${GOLD}">Bookshelves</b> | <b style="color:${MOONB}">Cover Gallery</b> | Dashboard | Mood Board | Goals | TBR | Series</div></div>` +
    monitor(22, 300, 735, 'm-shelves', 0, 0, 1, 4) +
    monitor(743, 300, 735, 'm-gallery', 0, 0, 1, 4) +
    phone(668, 640, 164, 'm-dashboard', 0, 0, 0.5, 8, 0) +
    badge(40, 800, 140, '#FFE09A', INK, '🎯', 'monthly', 'goals', -8) +
    badge(205, 875, 132, '#FFB8D4', INK, '🌶️', 'spice +', '½ stars', 6) +
    badge(1170, 860, 140, '#A8D4FF', INK, '🖼️', 'covers', 'from isbn', -6) +
    badge(1330, 800, 130, '#C3A8FF', INK, '🌙', 'mood', 'board', 6) +
    stk('cat-books', 400, 880, 150, -4) + stk('tea', 960, 905, 110, 0) + stk('sparkles', 1400, 240, 66, 0) + stk('moon', 1350, 16, 110, 8) +
    `<div class="abs" style="left:0;right:0;bottom:34px;display:flex;justify-content:center;gap:14px;z-index:12">` +
      pill('Physical', '#FFB8D4', INK) + pill('Ebook', '#FFE09A', INK) + pill('Kindle', '#8FF0D4', INK) + pill('Audiobook', '#A8D4FF', INK) + `</div>` + AI],

  ['01c-cozy-flatlay', () => scene('flatlay-dashboard.jpg') +
    `<div class="abs" style="left:0;right:0;top:0;height:250px;z-index:8;background:linear-gradient(rgba(17,22,42,.88),rgba(17,22,42,.55) 60%,rgba(17,22,42,0))"></div>` +
    `<div class="abs" style="left:0;right:0;top:34px;text-align:center;z-index:9"><div class="kick" style="justify-content:center">Dark mode · Google Sheets + Excel</div>
      <h1 style="font-size:78px;margin-top:8px">Book Tracker <em>Spreadsheet</em></h1></div>` +
    stamp(1150, 300, 160, 'fills in', 'auto', 'by itself', 10) + AIS],

  ['01b-devices', () => night(1, 0.5) + moon(1335, 48, 96, 0.95) +
    `<div class="abs" style="left:0;right:0;top:58px;text-align:center;z-index:9"><div class="kick" style="justify-content:center">Dark mode · Google Sheets + Excel</div>
      <h1 style="font-size:96px;margin-top:14px">Book Tracker <em>Spreadsheet</em></h1></div>` +
    laptop(262, 300, 976, 'm-dashboard', 0, 0, 1) +
    tablet(1030, 470, 300, 'm-shelves', 0.02, 0.06, 0.6, 1.3, 8, 4) +
    phone(196, 520, 190, 'm-gallery', 0.0, 0.08, 0.5, 8, -5) +
    stamp(1090, 250, 170, 'fills in', 'auto', 'by itself', 10) +
    chips(1010, [['★', 'Dashboard + charts'], ['▤', 'Bookshelves'], ['◐', 'Monthly goals'], ['⌗', 'Covers from ISBN']])],

  ['02-dashboard', () => night(2) + brand() +
    head(70, 150, 520, 'Your dashboard', 'Your whole reading life, <em>at a glance</em>', 'Type a book once. The dashboard counts books, pages, audiobook hours, your goal, ratings, genres and formats for you.', 70) +
    feat(70, 560, 500, [['8 live stat cards', 'books, pages, hours, rating, goal, reading, TBR, wishlist'], ['5 charts', 'by month, genres, formats, ratings'],
      ['Currently reading', 'with page progress'], ['Last finished + up next', 'with covers']]) +
    frame(640, 70, shot('m-dashboard', 0, 0, 1, 0.56, 790), 5) + AI],

  ['03-shelves', () => night(3) +
    frame(60, 60, shot('m-shelves', 0, 0, 1, 0.56, 840), 5) +
    head(960, 150, 480, 'Bookshelves', 'Colorful <em>bookshelves</em> that fill themselves', 'Pick what each shelf shows (read this year, favorites, TBR, a genre...). Spines take the genre color and sort by themselves.', 64) +
    chips(720, [['♥', 'Favorites shelf'], ['▤', '5 smart shelves']], 940, 520) + AI],

  ['04-gallery', () => night(4, 0.2) + brand() +
    head(70, 150, 470, 'Cover gallery', 'Every cover, <em>beautifully</em> displayed', 'Filter by status, genre, format, year, stars or favorites, and sort 6 ways. Covers come from the ISBN automatically.', 64) +
    feat(70, 610, 460, [['Type the ISBN', 'the cover appears (Open Library)'], ['Or paste any cover link', 'your edition, your choice']]) +
    frame(600, 60, shot('m-gallery', 0, 0, 1, 0.62, 830), 5) + AI],

  ['05-monthly-goals', () => night(5, 0.9) + moon(1270, 60, 110) +
    head(70, 70, 1000, 'New · Monthly goals', 'Watch the <em>moon</em> fill up as you read', '', 70) +
    frame(70, 250, shot('m-goals', 0, 0.13, 1, 0.75, 1080), 5) +
    `<div class="abs" style="left:1190px;top:330px;width:250px;z-index:9;display:grid;gap:22px;text-align:center">` +
    [['🌑', '0%'], ['🌓', '50%'], ['🌕', 'goal reached']].map(([e, t]) => `<div><div style="font-size:64px;line-height:1">${e}</div><div class="note" style="font-size:30px">${t}</div></div>`).join('') + '</div>' +
    foot('A book goal and a page goal for every month') + AI],

  ['05b-mood-board', () => night(15, 0.7) + brand() +
    head(70, 150, 440, 'New · Mood board', 'Your reading month, <em>on one page</em>', 'Pick a month: the books you finished, your book of the month, your top trope and your reading mood.', 62) +
    frame(560, 70, shot('m-mood', 0, 0, 1, 1, 880), 5) +
    chips(900, [['♡', 'Book of the month'], ['❀', 'Mood picker'], ['✎', 'Month in words']], 40, 480) + AI],

  ['06-book-series', () => night(6) + brand() +
    head(70, 140, 1360, '', 'A page for every book, a tracker for every <em>series</em>', '', 58, 'center') +
    frame(70, 290, shot('m-bookpage', 0, 0.02, 1, 0.75, 760), 5, -1.2) +
    frame(860, 330, shot('m-series', 0, 0.02, 1, 0.75, 570), 6, 1.5) +
    `<div class="note abs" style="left:150px;top:1010px;z-index:9">pick a title, the page fills in</div><div class="note abs" style="left:930px;top:1010px;z-index:9">see what's next in each series</div>` + AI],

  ['07-tbr-wishlist', () => night(7, 0.1) +
    frame(60, 60, shot('m-tbr', 0, 0, 1, 0.72, 820), 5) +
    head(940, 140, 500, 'TBR & Wishlist', '<em>Can\'t choose?</em> Let the jar pick your next read', 'Filter by mood (genre) and max pages. Your TBR pile shows with covers. The wishlist adds up prices and release dates.', 58) +
    AI],

  ['08-habit-challenge', () => night(8) + brand() +
    head(70, 130, 1360, '', 'Build the habit. <em>Finish the challenge.</em>', '', 64, 'center') +
    frame(70, 270, shot('m-habit', 0, 0.0, 1, 1, 860), 5) +
    frame(980, 240, shot('m-challenge', 0, 0.0, 1, 0.7, 450), 6, 2) +
    `<div class="note abs" style="left:110px;top:900px;width:780px;z-index:9">pages per day, streaks and a color map of your year</div><div class="note abs" style="left:1000px;top:1000px;width:440px;z-index:9;text-align:center">24 reading prompts</div>` + AI],

  ['09-year-calendar', () => night(9, 0.6) + moon(70, 60, 80, 0.9) +
    head(180, 70, 1200, 'Year in Books', 'Your reading year, <em>wrapped</em>', '', 66) +
    frame(70, 230, shot('m-wrapped', 0, 0.0, 1, 0.78, 700), 5, -1) +
    frame(820, 250, shot('m-calendar', 0, 0.0, 1, 0.8, 610), 6, 1.2) +
    `<div class="note abs" style="left:840px;top:1010px;z-index:9">a calendar with the cover of each finished book</div>` + AI],

  ['10-one-table', () => night(10) + brand() +
    head(70, 150, 1360, 'How it works', 'Fill in <em>one</em> table. Everything else updates.', '', 66, 'center') +
    frame(70, 320, shot('m-library', 0, 0.0, 0.5, 0.42, 760), 6) +
    `<div class="abs" style="left:900px;top:300px;width:540px;z-index:9;display:grid;grid-template-columns:1fr 1fr;gap:14px">` +
    ['Dashboard', 'Bookshelves', 'Cover Gallery', 'Book Page', 'Series', 'TBR & Wishlist', 'Reading Habit', 'Monthly Goals', 'Challenge', 'Calendar', 'Year in Books', 'Mood Board']
      .map((t) => `<div style="padding:15px 18px;border-radius:14px;background:${CARD};border:1.5px solid rgba(242,184,198,.22);font-size:19px;font-weight:600;display:flex;gap:10px;align-items:center"><span style="color:${GOLD}">✓</span>${t}</div>`).join('') + '</div>' +
    arrowTo(840, 520, 900, 520, 0) + foot('Status, stars, spice, progress and days to read are automatic') + AI],

  ['11-features', () => night(11, 0.5) +
    `<div class="abs" style="left:0;right:0;top:70px;text-align:center;z-index:9"><div class="kick" style="justify-content:center">Everything inside</div><h2 style="font-size:70px;margin-top:14px">15 tabs, <em>all connected</em></h2></div>` +
    `<div class="abs" style="left:110px;top:270px;width:1280px;z-index:9;display:grid;grid-template-columns:repeat(4,1fr);gap:18px">` +
    [['★', 'Dashboard', '8 stats + 5 charts'], ['▤', 'Bookshelves', '5 smart shelves'], ['▦', 'Cover Gallery', 'filters + 6 sorts'], ['✎', 'Book Page', 'review + quote'],
      ['⋯', 'Series Tracker', 'next up, progress'], ['◍', 'TBR Jar', 'random next read'], ['❀', 'Mood Board', 'your month on a page'], ['◐', 'Monthly Goals', 'books + pages'],
      ['▥', 'Reading Habit', 'streaks + heatmap'], ['✓', 'Challenge', '24 prompts'], ['▣', 'Calendar', 'covers by day'], ['✦', 'Year in Books', 'your wrap-up']]
      .map(([i, t, s]) => `<div style="padding:24px 22px;border-radius:18px;background:${CARD};border:1.5px solid rgba(242,184,198,.18)">
        <div style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(242,184,198,.14);color:${GOLD};font-size:22px;margin-bottom:14px">${i}</div>
        <div style="font-family:Corm,serif;font-size:31px;font-weight:700">${t}</div><div style="font-size:17px;color:${MUTED};margin-top:4px">${s}</div></div>`).join('') + '</div>' +
    chips(930, [['½', 'Half-star ratings'], ['🌶', 'Spice 0–5'], ['♥', 'Tropes & moods'], ['🎧', 'Audiobook hours'], ['∞', 'Any year 2024–2032']])],

  ['12-included', () => night(12) + brand() +
    head(70, 150, 640, 'What you get', 'Instant <em>download</em>', 'A PDF with your Google Sheets copy links and a quick start guide. Works in Excel for Microsoft 365 too.', 72) +
    `<div class="abs" style="left:760px;top:150px;width:680px;z-index:9;display:grid;gap:18px">` +
    [['Google Sheets: with example books', 'see how it all looks, then clear it'], ['Google Sheets: blank', 'start fresh with your own books'],
      ['Excel files (.xlsx)', 'example + blank, for Microsoft 365'], ['START-HERE PDF', 'copy links + 4-step guide']]
      .map(([t, s], i) => `<div style="display:flex;gap:20px;align-items:center;padding:22px 26px;border-radius:18px;background:${CARD};border:1.5px solid rgba(242,184,198,.22)">
        <div style="flex:none;width:58px;height:58px;border-radius:14px;display:grid;place-items:center;background:${i < 2 ? 'rgba(169,196,160,.16)' : i === 2 ? 'rgba(143,169,216,.16)' : 'rgba(231,163,178,.16)'};
          color:${i < 2 ? SAGE : i === 2 ? MOONB : ROSE};font-weight:800;font-size:16px">${i < 2 ? 'SHEET' : i === 2 ? 'XLSX' : 'PDF'}</div>
        <div><div style="font-size:23px;font-weight:600">${t}</div><div style="font-size:18px;color:${MUTED};margin-top:4px">${s}</div></div></div>`).join('') + '</div>' +
    stamp(250, 640, 230, 'instant', '↓', 'download', -8) + foot('Digital download · no physical item is shipped')],

  ['13-how-to', () => night(13, 0.3) +
    `<div class="abs" style="left:0;right:0;top:70px;text-align:center;z-index:9"><div class="kick" style="justify-content:center">How to start</div><h2 style="font-size:68px;margin-top:14px">Ready in <em>3 minutes</em></h2></div>` +
    `<div class="abs" style="left:90px;top:280px;width:1320px;z-index:9;display:grid;grid-template-columns:repeat(4,1fr);gap:22px">` +
    [['1', 'Download', 'Open the START-HERE PDF from your Etsy purchases.'], ['2', 'Make a copy', 'Click a link. Google Sheets makes your own copy (free Google account).'],
      ['3', 'Allow covers', 'Click "Allow access" once so covers can load from the ISBN.'], ['4', 'Add books', 'Type in the Library tab. Every other tab fills in.']]
      .map(([n, t, s]) => `<div style="padding:30px 26px;border-radius:20px;background:${CARD};border:1.5px solid rgba(242,184,198,.2);min-height:330px">
        <div style="font-family:Corm,serif;font-size:78px;font-weight:700;color:${GOLD};line-height:.8">${n}</div>
        <div style="font-family:Corm,serif;font-size:34px;font-weight:700;margin-top:18px">${t}</div><div style="font-size:19px;color:${MUTED};margin-top:10px;line-height:1.45">${s}</div></div>`).join('') + '</div>' +
    `<div class="abs" style="left:90px;top:720px;width:1320px;z-index:9;padding:28px 34px;border-radius:20px;background:rgba(242,184,198,.08);border:1.5px solid rgba(242,184,198,.3);display:grid;grid-template-columns:repeat(3,1fr);gap:28px">` +
    [['Works on', 'Computer, tablet and phone (Google Sheets app)'], ['Also opens in', 'Excel for Microsoft 365 (covers need the IMAGE function)'], ['You need', 'A free Google account. No app or subscription.']]
      .map(([t, s]) => `<div><div style="font-size:15px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:700">${t}</div><div style="font-size:20px;margin-top:8px;line-height:1.4">${s}</div></div>`).join('') + '</div>'],

  ['14-devices', () => night(14, 0.5) + moon(80, 70, 90) +
    head(200, 80, 1100, '', 'Read on the sofa, <em>log it anywhere</em>', '', 64) +
    laptop(300, 260, 900, 'm-wrapped', 0, 0, 1) +
    tablet(70, 470, 330, 'm-goals', 0, 0.12, 0.5, 1.3, 7, -4) +
    phone(1170, 440, 230, 'm-dashboard', 0, 0.0, 0.5, 8, 5) +
    chips(1010, [['▭', 'Computer'], ['▯', 'Tablet'], ['▮', 'Phone']])],

  ['15-cozy-desk', () => scene('desk-shelves.jpg') +
    glass(60, 60, 560, `<div class="kick">Your evening reading ritual</div><h2 style="font-size:54px;margin-top:10px">Log a book, watch your <em>shelves fill</em></h2>`, 'left') + AIS],

  ['16-cozy-bed', () => scene('bed-gallery.jpg') +
    glass(860, 70, 580, `<div class="kick">Cover gallery on your tablet</div><h2 style="font-size:54px;margin-top:10px">Every book you read, <em>beautifully displayed</em></h2>`, 'left') + AIS],
];

async function render(list, out, only = []) {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (const [name, fn] of list) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${fn()}</body></html>`;
    const tmp = path.join(out, '_tmp.html');
    fs.writeFileSync(tmp, html);
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(250);
    await pg.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 92 });
    console.log('  ', name);
  }
  fs.rmSync(path.join(out, '_tmp.html'), { force: true });
  await browser.close();
}
module.exports = { W, H, HERE, META, INK, NAVY, CARD, CREAM, MUTED, GOLD, GOLDL, MOONB, LAV, night, moon, crescent, shot, shotH, fillShot, laptop, tablet, phone,
  frame, head, chips, stamp, brand, foot, feat, imgB64, room, stk, monitor, badge, pill, glass, render };
if (require.main === module) render(P, OUT, process.argv.slice(2));
