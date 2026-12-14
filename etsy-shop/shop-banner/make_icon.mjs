// Etsy shop icon for QuietWinsMoney: 500 x 500, matches the plum banner.
// Key content stays inside the centre circle, so it also works where Etsy crops it round.
//   node shop-banner/make_icon.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const b64 = (f) => readFileSync(f).toString('base64');
const RJ = HERE + '../digital-reading-journal/fonts/';
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64(RJ + 'allura-latin-400-normal.woff2')}) format('woff2')}`;
const GOLD = '#E2B979', CREAM = '#FFF4EE', PINK = '#F2B8CD';
const star = (x, y, s, c, o = 1) => `<svg style="position:absolute;left:${x}px;top:${y}px;opacity:${o}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10z" fill="${c}"/></svg>`;

const BG = {
  plum: `radial-gradient(160px 160px at 50% 44%,rgba(178,75,121,.45),transparent 70%),radial-gradient(260px 200px at 80% 100%,rgba(126,40,86,.7),transparent 70%),linear-gradient(160deg,#5A1F43,#3A1230 60%,#2A0C22)`,
  blush: `radial-gradient(200px 200px at 50% 44%,#FFFFFF,transparent 70%),linear-gradient(160deg,#FBE9EF,#F4D3DF)`,
};
const icon = (v) => {
  const dark = v === 'plum', ink = dark ? CREAM : '#5A1F43', acc = dark ? PINK : '#B24B79', gold = dark ? GOLD : '#C49A5A';
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FX}*{margin:0;padding:0;box-sizing:border-box}
body{width:250px;height:250px;position:relative;overflow:hidden;background:${BG[v]};font-family:Nunito}</style></head><body>
  <div style="position:absolute;left:21px;top:21px;width:208px;height:208px;border-radius:50%;border:1.5px solid ${gold};opacity:.9"></div>
  <div style="position:absolute;left:28px;top:28px;width:194px;height:194px;border-radius:50%;border:.8px solid ${gold};opacity:.45"></div>
  <div style="position:absolute;left:0;top:70px;width:250px;text-align:center;font:600 80px/1 Fraunces;letter-spacing:-.06em;color:${ink}">Q<em style="font-style:italic;color:${acc};margin-left:-4px">W</em></div>
  <div style="position:absolute;left:0;top:158px;width:250px;text-align:center;font:800 9.5px Nunito;letter-spacing:.32em;text-transform:uppercase;color:${gold}">QuietWins Money</div>
  ${star(118, 44, 14, gold)}${star(190, 96, 8, acc, .9)}${star(52, 140, 7, acc, .8)}
</body></html>`;
};
const browser = await chromium.launch();
for (const v of ['plum', 'blush']) {
  const pg = await browser.newPage({ viewport: { width: 250, height: 250 }, deviceScaleFactor: 2 });
  await pg.setContent(icon(v), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${HERE}etsy-shop-icon-500-${v}.png` });
  console.log(v);
}
await browser.close();
