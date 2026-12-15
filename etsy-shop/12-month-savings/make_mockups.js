/*
 * make_mockups.js: 5 premium scene mockups per set (3000 x 2250 JPG), drawn in code, no AI images.
 *   node make_mockups.js [critters|bloom|treats]   → listing-photos/<set>/07…11.jpg
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { SETS, cards } = require('./build.js');
const { CSS, W, H, place, COLOR_IN, titleFont } = require('./make_photos.js');
const A = require('./art.js');
const OL = A.OL;

// ---------- props ----------
const desk = (tone = '#EFE4D8') => `<div style="position:absolute;inset:0;background:${tone}"></div>
  <svg style="position:absolute;inset:0" width="${W}" height="${H}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .09 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/>
  <defs><radialGradient id="vg" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#3a2218" stop-opacity=".18"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#vg)"/></svg>`;
const shadow = 'drop-shadow(0 6px 6px rgba(50,25,15,.18)) drop-shadow(0 22px 30px rgba(50,25,15,.18))';
function pencil(x, y, len, rot, col, z = 40) {
  return `<svg style="position:absolute;left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg);transform-origin:0 50%;filter:${shadow}" width="${len}" height="34" viewBox="0 0 ${len} 34">
    <defs><linearGradient id="pg${x}${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
    <rect x="0" y="5" width="${len - 80}" height="24" rx="3" fill="${col}"/><rect x="0" y="5" width="${len - 80}" height="24" rx="3" fill="url(#pg${x}${y})"/>
    <rect x="0" y="5" width="26" height="24" rx="3" fill="#E9C9B0"/><rect x="26" y="5" width="16" height="24" fill="#C9CDD3"/><rect x="26" y="5" width="16" height="24" fill="url(#pg${x}${y})"/>
    <path d="M${len - 80} 5 L${len - 8} 15 L${len - 8} 19 L${len - 80} 29Z" fill="#F2D3A8"/><path d="M${len - 30} 12 L${len} 17 L${len - 30} 22Z" fill="${col}"/></svg>`;
}
const coin = (x, y, r, z = 30) => `<svg style="position:absolute;left:${x - r}px;top:${y - r}px;z-index:${z};filter:${shadow}" width="${2 * r}" height="${2 * r}" viewBox="0 0 100 100">
  <defs><radialGradient id="cg${x}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".55" stop-color="#E9B949"/><stop offset="1" stop-color="#B9832A"/></radialGradient></defs>
  <circle cx="50" cy="50" r="49" fill="url(#cg${x})"/><circle cx="50" cy="50" r="38" fill="none" stroke="#B9832A" stroke-width="3" opacity=".6"/><text x="50" y="63" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="38" fill="#A0711E" opacity=".75">$</text></svg>`;
function bill(x, y, rot, z = 12, amt = '20') {
  return `<svg style="position:absolute;left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg);filter:drop-shadow(0 6px 10px rgba(40,60,30,.2))" width="420" height="180" viewBox="0 0 420 180">
    <rect width="420" height="180" rx="8" fill="#DCE9CF"/><rect x="10" y="10" width="400" height="160" rx="6" fill="none" stroke="#7FA36B" stroke-width="3"/>
    <rect x="22" y="22" width="376" height="136" rx="4" fill="none" stroke="#9DBB89" stroke-width="1.5" stroke-dasharray="2 4"/>
    <ellipse cx="210" cy="90" rx="54" ry="62" fill="#C7DDB6" stroke="#7FA36B" stroke-width="3"/><text x="210" y="106" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="46" fill="#5E8750">$</text>
    <text x="48" y="64" font-family="Fredoka" font-weight="700" font-size="40" fill="#5E8750">${amt}</text><text x="372" y="150" text-anchor="end" font-family="Fredoka" font-weight="700" font-size="40" fill="#5E8750">${amt}</text></svg>`;
}
function binder(x, y, w, h, col) {
  const rings = [0.2, 0.36, 0.52, 0.68, 0.84].map((t) => `<div style="position:absolute;left:${w / 2 - 34}px;top:${h * t - 15}px;width:68px;height:30px;border-radius:15px;border:7px solid #D9DCE1;box-shadow:inset 0 2px 2px #fff,0 3px 4px rgba(0,0,0,.25);z-index:20"></div>`).join('');
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:34px;background:${col};box-shadow:0 8px 10px rgba(50,25,15,.2),0 40px 70px rgba(50,25,15,.28)">
    <div style="position:absolute;inset:0;border-radius:34px;background:linear-gradient(160deg,rgba(255,255,255,.28),rgba(255,255,255,0) 45%,rgba(0,0,0,.12))"></div>
    <div style="position:absolute;inset:16px;border-radius:24px;border:3px dashed rgba(255,255,255,.55)"></div>
    <div style="position:absolute;left:${w / 2 - 8}px;top:0;width:16px;height:100%;background:rgba(0,0,0,.14)"></div>${rings}</div>`;
}
const leaf = (x, y, s, rot, col = '#8FB08A') => `<svg style="position:absolute;left:${x}px;top:${y}px;z-index:8;transform:rotate(${rot}deg);filter:drop-shadow(0 8px 10px rgba(50,25,15,.18))" width="${s}" height="${s * 2}" viewBox="0 0 100 200">
  <path d="M50 200 C50 140 50 80 50 10" stroke="#6F8F6A" stroke-width="4" fill="none"/>${[30, 60, 90, 120, 150].map((yy, i) => `<ellipse cx="${i % 2 ? 72 : 28}" cy="${yy}" rx="24" ry="15" fill="${col}" transform="rotate(${i % 2 ? -30 : 30} ${i % 2 ? 72 : 28} ${yy})"/>`).join('')}</svg>`;
const mug = (x, y, r) => `<svg style="position:absolute;left:${x - r}px;top:${y - r}px;z-index:9;filter:${shadow}" width="${2.6 * r}" height="${2 * r}" viewBox="0 0 130 100">
  <circle cx="108" cy="50" r="16" fill="none" stroke="#F6F1EC" stroke-width="9"/><circle cx="50" cy="50" r="49" fill="#F6F1EC"/><circle cx="50" cy="50" r="40" fill="#8A5A3C"/><circle cx="50" cy="50" r="40" fill="none" stroke="#6E432A" stroke-width="3"/>
  <path d="M38 44 q12 -12 24 0 q-12 14 -24 0z" fill="#E8CFB4" opacity=".9"/></svg>`;
const label = (k, t, sub, x = 0, y = 46, w = W, align = 'center') => { const d = SETS[k].months[1][3]; return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;text-align:${align};z-index:60"><div style="font:${titleFont(k).replace(/\d+px/, (m) => Math.round(parseInt(m) * 0.82) + 'px')};color:${d};text-shadow:0 2px 0 #fff8">${t}</div>${sub ? `<div style="font:600 30px Fredoka;color:${OL};margin-top:2px">${sub}</div>` : ''}</div>`; };
const badge = (x, y, t, bg) => `<div style="position:absolute;left:${x}px;top:${y}px;z-index:70;background:${bg};color:#fff;font:600 24px Fredoka;padding:12px 26px;border-radius:40px;border:4px solid #fff;box-shadow:0 10px 22px rgba(50,25,15,.25)">${t}</div>`;

function scenes(k) {
  const C = cards(k), S = SETS[k], M = S.months, d = M[1][3];
  const tone = { critters: '#F2E6DC', bloom: '#EEE7E1', treats: '#F5E4E1' }[k];
  const bcol = { critters: '#E79AB0', bloom: '#B9A6D9', treats: '#F0A3A8' }[k];
  const pc = [M[0][3], M[4][3], M[9][3], M[6][3]];
  return {
    '07-desk-binder': desk(tone) + leaf(40, 640, 150, -28) + mug(1370, 170, 95) +
      binder(260, 210, 980, 760, bcol) + place(C[3 + 2], 330, 250, 400, { z: 15, used: 0.6 }) +
      `<div style="position:absolute;left:770px;top:250px;width:400px;height:565px;z-index:15;border-radius:10px;background:linear-gradient(180deg,#fff,#F7F2EE);box-shadow:0 6px 16px rgba(50,25,15,.2);overflow:hidden">
        <div style="position:absolute;left:0;right:0;top:0;height:210px;background:repeating-linear-gradient(90deg,transparent 0 30px,rgba(0,0,0,.03) 30px 31px),${M[2][1]};border-bottom:5px solid ${M[2][2]}"></div>
        <div style="position:absolute;left:24px;right:24px;top:228px;height:20px;border-radius:10px;background:#cfd3d8;box-shadow:inset 0 2px 3px rgba(0,0,0,.25)"></div>
        <div style="position:absolute;left:0;right:0;top:280px;text-align:center;font:700 34px Fredoka;color:${d}">My savings</div>
        <div style="position:absolute;left:60px;right:60px;top:340px;height:3px;background:${M[2][2]}"></div><div style="position:absolute;left:60px;right:60px;top:400px;height:3px;background:${M[2][2]}"></div></div>` +
      bill(860, 150, -8, 14) + bill(900, 175, 6, 13, '10') +
      pencil(250, 1010, 520, -12, pc[0]) + pencil(340, 1050, 480, -9, pc[1]) + pencil(1080, 980, 420, -168, pc[2]) +
      coin(1300, 900, 48) + coin(1370, 960, 40) + coin(1260, 980, 36) + badge(1150, 1020, 'Fits A6 binders', d),
    '08-cash-envelope': desk(tone) + label(k, 'Made for cash stuffing', 'tuck a card in each envelope') +
      `<div style="position:absolute;left:330px;top:330px;width:640px;height:440px;z-index:10;background:#D9B88F;border-radius:16px;box-shadow:0 8px 10px rgba(50,25,15,.2),0 40px 60px rgba(50,25,15,.25);transform:rotate(-5deg)">
         <div style="position:absolute;inset:0;border-radius:16px;background:linear-gradient(170deg,rgba(255,255,255,.18),rgba(0,0,0,.08))"></div>
         <svg style="position:absolute;left:0;top:0" width="640" height="440"><path d="M0 0 L320 210 L640 0" fill="#CFAB80" stroke="#B88F63" stroke-width="3"/><path d="M0 440 L250 230 M640 440 L390 230" stroke="#C49A6C" stroke-width="3"/></svg></div>` +
      bill(420, 250, -12, 9) + bill(470, 270, -2, 8, '10') + place(C[3 + 4], 860, 200, 360, { rot: 8, z: 20, used: 0.4 }) +
      coin(330, 860, 50) + coin(420, 900, 42) + coin(260, 930, 36) + pencil(780, 900, 500, -6, pc[1]) + leaf(1320, 720, 140, 20),
    '09-print-sheet': desk(tone) + label(k, 'Print at home', '4 cards per A4 or US Letter page, with cut lines') +
      `<div style="position:absolute;left:180px;top:230px;width:780px;height:820px;z-index:5;border-radius:18px;background:#5E8C78;box-shadow:0 30px 50px rgba(50,25,15,.25);background-image:linear-gradient(#ffffff22 1.5px,transparent 1.5px),linear-gradient(90deg,#ffffff22 1.5px,transparent 1.5px);background-size:40px 40px"></div>` +
      `<div style="position:absolute;left:270px;top:250px;width:560px;height:792px;z-index:10;background:#fff;box-shadow:0 10px 30px rgba(50,25,15,.25);transform:rotate(-3deg)">
         ${[3, 4, 5, 6].map((i, j) => `<div style="position:absolute;left:${28 + (j % 2) * 262}px;top:${30 + Math.floor(j / 2) * 370}px;width:240px;height:338px;overflow:hidden"><div style="width:105mm;height:148mm;transform:scale(${240 / 397});transform-origin:0 0">${C[i]}</div></div>`).join('')}
         <div style="position:absolute;left:279px;top:0;bottom:0;border-left:2px dashed #bbb"></div><div style="position:absolute;top:396px;left:0;right:0;border-top:2px dashed #bbb"></div></div>` +
      place(C[7], 1010, 330, 300, { rot: 7, z: 20 }) + place(C[8], 1060, 640, 300, { rot: -6, z: 21 }) +
      `<svg style="position:absolute;left:820px;top:860px;z-index:30;transform:rotate(-30deg);filter:${shadow}" width="360" height="160" viewBox="0 0 360 160"><path d="M120 70 L350 40 L352 48 L130 86Z" fill="#D5D9DE" stroke="#9aa1a9" stroke-width="2"/><path d="M120 90 L350 130 L346 138 L126 106Z" fill="#C6CBD1" stroke="#9aa1a9" stroke-width="2"/><circle cx="125" cy="80" r="8" fill="#888"/><ellipse cx="62" cy="48" rx="50" ry="34" fill="none" stroke="${d}" stroke-width="18"/><ellipse cx="62" cy="118" rx="50" ry="34" fill="none" stroke="${d}" stroke-width="18"/></svg>`,
    '10-colour-closeup': desk(tone) + label(k, 'Colour a cell every time you save', '', 0, 40) +
      place(C[3 + 6], 470, 170, 640, { rot: -3, z: 10, used: 0.5 }) + pencil(1270, 1030, 520, -137, pc[2], 40) + pencil(1180, 1080, 300, -178, pc[0], 39) +
      coin(260, 860, 56) + coin(340, 930, 44) + leaf(80, 300, 150, -15) + badge(150, 560, 'Any pens, pencils or stickers', d),
    '11-twelve-fan': desk(tone) + label(k, '12 months, 12 designs', 'a fresh card every month', 0, 34) +
      Array.from({ length: 12 }, (_, m) => { const a = -55 + m * 10; const r = 760; const cx = 750 + Math.sin(a * Math.PI / 180) * r * 0.82 - 120, cy = 1220 - Math.cos(a * Math.PI / 180) * r * 0.95 - 170; return place(C[3 + m], cx, cy, 240, { rot: a * 0.9, z: 10 + m }); }).join('') +
      coin(720, 1010, 60) + badge(600, 1060, 'Jan to Dec · any year', d)
  };
}

async function main() {
  const only = process.argv.slice(2).filter((a) => SETS[a]);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const k of Object.keys(SETS)) {
    if (only.length && !only.includes(k)) continue;
    const dir = path.join(__dirname, 'listing-photos', k); fs.mkdirSync(dir, { recursive: true });
    for (const [name, body] of Object.entries(scenes(k))) {
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}<script>${COLOR_IN}</script></body></html>`);
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 90 });
    }
    console.log('  ', k, 'mockups done');
  }
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { desk, shadow, pencil, coin, bill, binder, leaf, mug, label, badge };
