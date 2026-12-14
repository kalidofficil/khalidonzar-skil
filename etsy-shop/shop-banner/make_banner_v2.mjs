// Etsy shop banner v2 for QuietWinsMoney: a premium, dark plum "studio" look for the whole shop
// (money tools, reading journals, planners). Big banner 3360 x 840 + mini banner 1200 x 300.
//   node shop-banner/make_banner_v2.mjs
// Every screen is a real screenshot of a shop product. No AI images.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tablet, FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOP = HERE + '../';
const b64 = (f) => readFileSync(f).toString('base64');
const img = (f, mime = 'image/png') => ({ src: `data:${mime};base64,${b64(f)}` });
const RJ = SHOP + 'digital-reading-journal/fonts/';
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64(RJ + 'allura-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:Corm;font-weight:600;src:url(data:font/woff2;base64,${b64(RJ + 'cormorant-garamond-latin-600-normal.woff2')}) format('woff2')}`;
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
const GOLD = '#E2B979', CREAM = '#FFF4EE', PINK = '#F2B8CD', ROSE = '#C2668D';

const SVG = (p, s, c, sw = 1.7) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  infinity: '<path d="M7.5 15.5c-2 0-3.5-1.6-3.5-3.5s1.5-3.5 3.5-3.5c3.5 0 5.5 7 9 7 2 0 3.5-1.6 3.5-3.5S18.5 8.5 16.5 8.5c-3.5 0-5.5 7-9 7z"/>',
  tablet: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M11 18h2"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  printer: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/><circle cx="17" cy="12" r=".6" fill="currentColor"/>',
  sparkle: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>',
};
const spark = (x, y, s, c = GOLD, o = 1) => `<svg style="${abs(x, y, `opacity:${o};z-index:3`)}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10z" fill="${c}"/></svg>`;

/** Laptop (no logo), front view. */
function laptop(shot, x, y, w, { z = 4, pos = '50% 0' } = {}) {
  const sh = w * .625, bz = w * .024;
  return `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * .03}px ${w * .03}px 5px 5px;background:linear-gradient(160deg,#2A2228,#0E0A0D);box-shadow:0 0 0 2px #E7C3BC inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:5px;overflow:hidden;background:#fff`)}"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">
        <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 38%)"></div></div></div>
    <div style="position:relative;margin-left:${-w * .07}px;width:${w * 1.14}px;height:${w * .03}px;border-radius:0 0 ${w * .04}px ${w * .04}px;background:linear-gradient(180deg,#F8E3DE,#E0B9B2 55%,#B88E88);box-shadow:0 22px 34px -14px rgba(0,0,0,.8)">
      <div style="${abs(w * .57 - w * .08, 0, `width:${w * .16}px;height:${w * .01}px;border-radius:0 0 8px 8px;background:#C99C95`)}"></div></div></div>`;
}
/** Phone (no logo); screen keeps the screenshot's own shape. */
function phone(shot, x, y, w, ratio, { z = 7, rot = 0 } = {}) {
  const bz = w * .05, sh = (w - bz * 2) * ratio, h = sh + bz * 2;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .16}px;background:linear-gradient(150deg,#5A4B54,#1A1418 30%,#110C0F 70%,#4A3B44);box-shadow:0 0 0 1.4px rgba(255,255,255,.2) inset,0 30px 50px -20px rgba(0,0,0,.8)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .12}px;overflow:hidden;background:#fff`)}"><img src="${shot.src}" style="width:100%;height:100%;display:block">
      <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 40%)"></div></div>
    <div style="${abs(w / 2 - w * .14, bz + 6, `width:${w * .28}px;height:${w * .075}px;border-radius:99px;background:#0B080A`)}"></div></div>`;
}
/** Hardcover books lying flat (front view of the spines). */
const books = (x, y, list, z = 3) => `<div style="${abs(x, y, `z-index:${z};display:flex;flex-direction:column;align-items:flex-start`)}">${list.map(([w, c, t, dx], i) => `
  <div style="position:relative;width:${w}px;height:30px;margin-left:${dx}px">
    <div style="position:absolute;left:0;right:5px;top:0;bottom:0;border-radius:3px 2px 2px 3px;background:linear-gradient(180deg,rgba(255,255,255,.18),transparent 40%,rgba(0,0,0,.25)),${c};box-shadow:inset -6px 0 0 rgba(0,0,0,.14),0 8px 12px -8px rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;gap:9px">
      <i style="width:14px;height:1.5px;background:rgba(255,226,180,.8)"></i><span style="font:600 12px Corm;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,240,222,.92);white-space:nowrap">${t}</span><i style="width:14px;height:1.5px;background:rgba(255,226,180,.8)"></i></div>
    <div style="position:absolute;right:0;top:2px;bottom:2px;width:6px;border-radius:0 2px 2px 0;background:repeating-linear-gradient(180deg,#FBF5EC 0 1px,#DCCDBE 1px 2px)"></div></div>`).join('')}</div>`;
/** Dried flower sprig, front view. */
const sprig = (x, y, s, rot, c1 = '#E8A9BD', c2 = '#C9849E') => `<svg style="${abs(x, y, `transform:rotate(${rot}deg) scale(${s});transform-origin:50% 100%;z-index:2;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))`)}" width="120" height="260" viewBox="0 0 120 260">
  <path d="M60 260 Q58 150 62 20" stroke="#9A8A66" stroke-width="2.2" fill="none"/><path d="M60 170 Q30 130 22 90" stroke="#9A8A66" stroke-width="1.6" fill="none"/><path d="M61 140 Q90 110 98 70" stroke="#9A8A66" stroke-width="1.6" fill="none"/>
  ${[[62, 20], [56, 34], [66, 46], [22, 90], [28, 102], [18, 104], [98, 70], [92, 84], [102, 86], [60, 60], [64, 74]].map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${7 - (i % 3)}" fill="${i % 2 ? c1 : c2}"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="#FBE3EC"/>`).join('')}
  ${[[40, 200, -40], [80, 185, 40], [45, 150, -35], [78, 120, 35]].map(([cx, cy, a]) => `<ellipse cx="${cx}" cy="${cy}" rx="15" ry="5" transform="rotate(${a} ${cx} ${cy})" fill="#9FB09A"/>`).join('')}</svg>`;
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;

const page = (W, H, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${FX}*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;background:
 radial-gradient(520px 300px at 50% 46%,rgba(178,75,121,.38),transparent 70%),
 radial-gradient(600px 380px at 92% 100%,rgba(126,40,86,.7),transparent 70%),
 radial-gradient(560px 360px at 6% 0%,rgba(110,36,78,.65),transparent 70%),
 linear-gradient(100deg,#240A1C 0%,#3A1230 45%,#2C0C23 100%)}
.grain{position:absolute;inset:0;background:${GRAIN};opacity:.07;mix-blend-mode:overlay;z-index:20;pointer-events:none}</style></head><body>${body}<div class="grain"></div></body></html>`;

function big(S) {
  const W = 1680, H = 420;
  const trust = ['Pay once · free updates', 'GoodNotes · Notability · Sheets', 'Made with care'];
  const badge = (icon, l1, l2) => `<div style="display:flex;align-items:center;gap:12px">
    <span style="width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.14),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1.5px ${GOLD},0 0 0 5px rgba(226,185,121,.12)">${SVG(I[icon], 24, GOLD, 1.7)}</span>
    <span style="text-align:left;font:800 13.5px/1.25 Nunito;letter-spacing:.2em;text-transform:uppercase;color:${CREAM}">${l1}<br><span style="color:${PINK}">${l2}</span></span></div>`;
  const tM = tablet(S.mood, 1420, 58, 240, { rot: 6, z: 4, shadow: false });
  const tR = tablet(S.journal, 1200, 104, 360, { rot: -3, z: 6, shadow: false });
  return page(W, H, `
  <div style="${abs(14, 14, `width:${W - 28}px;height:${H - 28}px;border:1px solid rgba(226,185,121,.38);border-radius:6px;z-index:2`)}"></div>
  <div style="${abs(-40, 340, `width:${W + 80}px;height:130px;background:radial-gradient(closest-side,rgba(242,184,205,.22),transparent);z-index:1`)}"></div>

  <!-- LEFT: rose-gold laptop with the Cozy Library book tracker, phone with the money app -->
  ${books(30, 322, [[340, '#7A2E55', 'Pride and Prejudice', 16], [360, '#B24B79', 'Little Women', 0], [350, '#E3A3BB', 'Persuasion', 8]], 3)}
  ${laptop(S.tracker, 70, 96, 360, { z: 4, pos: '50% 2%' })}
  ${phone(S.app, 396, 140, 112, 626 / 390, { rot: 5, z: 6 })}
  ${sprig(-8, 70, 1.05, -12)}

  <!-- RIGHT: two iPads with the Reading Journal (bookshelf + moodboard) -->
  ${tM.html}${tR.html}
  ${books(1280, 344, [[290, '#5A1F43', 'Jane Eyre', 26], [320, '#C2668D', 'Emma', 0]], 7)}
  ${sprig(1592, 120, 1.0, 14, '#F2C9D6', '#E3A3BB')}

  <!-- CENTRE -->
  <div style="${abs(530, 40, 'width:630px;text-align:center;z-index:10')}">
    <div style="display:flex;align-items:center;justify-content:center;gap:14px;font:800 11.5px Nunito;letter-spacing:.3em;text-transform:uppercase;color:${GOLD};white-space:nowrap">
      <i style="width:46px;height:1px;background:linear-gradient(90deg,transparent,${GOLD})"></i>Planners · Reading journals · Trackers<i style="width:46px;height:1px;background:linear-gradient(90deg,${GOLD},transparent)"></i></div>
    <div style="font:600 70px/1 Fraunces;letter-spacing:-.03em;color:${CREAM};margin-top:20px;text-shadow:0 10px 40px rgba(0,0,0,.35)">QuietWins<em style="font-style:italic;color:${PINK}">Money</em></div>
    <div style="font:400 44px/1 Allura;color:${PINK};margin-top:10px;white-space:nowrap">calm tools, one small win at a time</div>
    <div style="display:flex;justify-content:center;align-items:center;gap:26px;margin-top:24px">
      ${badge('download', 'Instant', 'Download')}<i style="width:1px;height:44px;background:rgba(226,185,121,.4)"></i>${badge('printer', 'Digital &amp;', 'Printable')}</div>
    <div style="display:flex;justify-content:center;margin-top:20px">${trust.map((t, k) => `<div style="display:flex;align-items:center;gap:7px;padding:0 13px;${k ? 'border-left:1px solid rgba(226,185,121,.35);' : ''}font:700 11.5px Nunito;letter-spacing:.05em;color:#EBCBD8;white-space:nowrap">${SVG(I.sparkle, 11, GOLD, 1.8)}${t}</div>`).join('')}</div>
  </div>
  ${spark(560, 140, 16, GOLD, .9)}${spark(1130, 110, 12, PINK, .9)}${spark(1120, 300, 10, GOLD, .7)}${spark(565, 320, 9, PINK, .7)}${spark(760, 26, 8, GOLD, .6)}${spark(1640, 34, 12, GOLD, .8)}${spark(30, 30, 10, GOLD, .7)}`);
}

function mini(S) {
  const W = 600, H = 150;
  return page(W, H, `<div style="${abs(8, 8, `width:${W - 16}px;height:${H - 16}px;border:1px solid rgba(226,185,121,.38);border-radius:4px`)}"></div>
  <div style="${abs(32, 30, 'z-index:5')}"><div style="font:800 8px Nunito;letter-spacing:.34em;text-transform:uppercase;color:${GOLD}">Planners · Reading · Budget</div>
    <div style="font:600 40px/1 Fraunces;letter-spacing:-.03em;color:${CREAM};margin-top:10px">QuietWins<em style="font-style:italic;color:${PINK}">Money</em></div>
    <div style="font:400 26px/1 Allura;color:${PINK};margin-top:6px">calm tools, one small win at a time</div></div>
  ${laptop(S.tracker, 400, 22, 150, { z: 4, pos: '50% 2%' })}${phone(S.app, 520, 44, 52, 626 / 390, { rot: 5, z: 6 })}
  ${spark(372, 26, 9)}${spark(580, 18, 7, PINK)}`);
}

const S = {
  budget: img(SHOP + 'product-3/mockup-shots/a-dashboard.png'),
  tracker: img(HERE + 'shots/book-tracker-shelves.png'),
  mood: img(HERE + 'shots/reading-journal-moodboard.jpg', 'image/jpeg'),
  app: { src: '' },
  journal: img(HERE + 'shots/reading-journal-shelf.jpg', 'image/jpeg'),
  planner: img(HERE + 'shots/planner-2027-cover.jpg', 'image/jpeg'),
};
// Phone: the app's home screen without the demo bar on top.
{
  const { execFileSync } = require('node:child_process');
  const out = HERE + 'shots/app-home.png';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SHOP + 'money-planner-app/screenshots/phone-home.png', '-vf', 'crop=390:626:0:38', out]);
  S.app = img(out);
}
const browser = await chromium.launch();
for (const [name, fn, W, H] of [['etsy-banner-3360x840', big, 1680, 420], ['etsy-mini-banner-1200x300', mini, 600, 150]]) {
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await pg.setContent(fn(S), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${HERE}${name}.jpg`, type: 'jpeg', quality: 93 });
  console.log(name);
}
await browser.close();
