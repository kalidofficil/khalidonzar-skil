// Realistic thumbnail for the Dark Edition: AI emerald-velvet scene with the real Midnight Ink shelf page
// composited on the tablet (comp/1-emerald-midnight-shelf.jpg), plus title text in the empty top part.
// Everything that matters sits inside Etsy's centre square (x 187-1312 of 1500).
//   cd etsy-shop/digital-reading-journal && node thumb-scenes/make_thumb.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const RJ = fileURLToPath(new URL('../', import.meta.url));
const PL = RJ + '../adhd-digital-planner-2027/';
const { FONTS } = await import(PL + 'make_photos.mjs');
const { THEMES } = await import(RJ + 'build.mjs');
const { chromium } = createRequire(PL + 'x.js')('playwright');
const b64 = (f, t) => `data:${t};base64,` + readFileSync(f).toString('base64');
const ff = `@font-face{font-family:Allura;src:url(${b64(RJ + 'fonts/allura-latin-400-normal.woff2', 'font/woff2')})}
@font-face{font-family:Corm;font-weight:600;src:url(${b64(RJ + 'fonts/cormorant-garamond-latin-600-normal.woff2', 'font/woff2')})}`;
const bg = b64(RJ + 'thumb-scenes/comp/1-emerald-midnight-shelf.jpg', 'image/jpeg');
const GOLD = '#E8C47E';
const sw = ['plumnight', 'midnight', 'forest', 'espresso'].map((k) => `<i style="display:inline-block;width:15px;height:15px;border-radius:50%;background:${THEMES[k].paper};box-shadow:0 0 0 2px ${THEMES[k].accent}"></i>`).join('');
const html = `<html><head><meta charset="utf-8"><style>${FONTS}${ff} body{margin:0}</style></head><body>
<div style="position:relative;width:1500px;height:1125px;overflow:hidden">
  <img src="${bg}" style="position:absolute;inset:0;width:1500px;height:1125px">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 62% 48% at 50% 14%,rgba(3,14,11,.78),rgba(3,14,11,.45) 55%,rgba(3,14,11,0) 100%)"></div>
  <div style="position:absolute;left:0;top:44px;width:1500px;text-align:center">
    <div style="font:800 20px Nunito;letter-spacing:.3em;text-transform:uppercase;color:${GOLD}">Book Tracker · GoodNotes · iPad</div>
    <div style="font:400 160px/1 Allura;color:#F3D9A6;margin-top:6px;text-shadow:0 4px 30px rgba(0,0,0,.55),0 0 40px rgba(232,196,126,.3)">Dark Mode</div>
    <div style="font:600 82px/1 Corm;letter-spacing:.15em;text-transform:uppercase;color:#FFFFFF;margin-top:-4px;padding-left:.15em;text-shadow:0 4px 24px rgba(0,0,0,.6)">Reading Journal</div>
  </div>
  <div style="position:absolute;left:1118px;top:390px;width:168px;height:168px;border-radius:50%;background:${GOLD};color:#13261F;display:grid;place-items:center;text-align:center;transform:rotate(9deg);box-shadow:0 20px 36px -14px rgba(0,0,0,.8)">
    <div><div style="font:900 50px/1 Nunito">4</div><div style="font:800 15px/1.2 Nunito;letter-spacing:.08em;margin-top:4px">DARK<br>COLOURS</div><div style="display:flex;gap:5px;justify-content:center;margin-top:9px">${sw}</div></div></div>
</div></body></html>`;
const br = await chromium.launch();
const p = await br.newPage({ viewport: { width: 1500, height: 1125 }, deviceScaleFactor: 2 });
await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
const out = RJ + 'listing-photos-dark/19-cover-real.jpg';
await p.screenshot({ path: out, type: 'jpeg', quality: 92 }); await br.close(); console.log(out);
