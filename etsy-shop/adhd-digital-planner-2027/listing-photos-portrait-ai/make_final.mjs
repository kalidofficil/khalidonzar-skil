// Builds the final photo set for the Portrait listing: a text thumbnail on AI scene 03b, then AI scenes and infographics in upload order.
//   cd etsy-shop/adhd-digital-planner-2027 && node listing-photos-portrait-ai/make_final.mjs
import { createRequire } from 'node:module';
import { readFileSync, copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const PD = fileURLToPath(new URL('../', import.meta.url));
const AI = PD + 'listing-photos-portrait-ai/all/', INFO = PD + 'listing-photos-portrait/', OUT = PD + 'listing-photos-portrait-final/';
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.jpg')) rmSync(OUT + f);
const { FONTS } = await import(PD + 'make_photos.mjs');
const { chromium } = createRequire(PD + 'x.js')('playwright');
const bg = 'data:image/jpeg;base64,' + readFileSync(AI + '03b-marble-cover.jpg').toString('base64');
const chip = (t) => `<span style="display:inline-block;padding:10px 20px;border-radius:999px;background:#fff;color:#7A2D55;font:800 21px Nunito;box-shadow:0 6px 18px -8px rgba(78,26,59,.35);margin:0 8px 12px 0">${t}</span>`;
// Etsy shows the thumbnail as a centre square (x 187-1312 of 1500) in the shop grid and the editor,
// so the tablet and the title both sit inside that square; the 4:3 search view still looks full.
const html = `<html><head><style>${FONTS} body{margin:0}</style></head><body>
<div style="position:relative;width:1500px;height:1125px;overflow:hidden;background:#F4EFEC">
  <img src="${bg}" style="position:absolute;left:-280px;top:-60px;width:1780px;height:1335px">
  <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,250,248,0) 61%,rgba(255,250,248,.85) 67%,rgba(255,250,248,.92))"></div>
  <div style="position:absolute;left:930px;top:205px;width:370px">
    <div style="font:800 15px Nunito;letter-spacing:.18em;text-transform:uppercase;color:#B24B79">GoodNotes · iPad</div>
    <div style="font:600 150px/0.95 Fraunces;color:#4E1A3B;margin-top:12px">2027</div>
    <div style="font:600 56px/1.02 Fraunces;color:#4E1A3B;margin-top:10px">Portrait<br><i style="color:#B24B79">Digital</i><br>Planner</div>
    <div style="margin-top:30px">${chip('Light + Dark')}${chip('681 pages')}${chip('Hyperlinked')}${chip('+ Undated')}</div>
  </div>
</div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1125 }, deviceScaleFactor: 2 });
await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: OUT + '01-thumbnail-2027-portrait.jpg', type: 'jpeg', quality: 92 });
await b.close();
const ORDER = [
  [AI, '04a-hand-writing-day.jpg', '02-in-use-daily-page.jpg'],
  [INFO, '02-whats-inside.jpg', '03-whats-inside.jpg'],
  [INFO, '03-daily-page.jpg', '04-daily-page-explained.jpg'],
  [AI, '06d-night-window-month-dark.jpg', '05-dark-mode-month.jpg'],
  [INFO, '06-light-dark.jpg', '06-light-and-dark.jpg'],
  [INFO, '04-weekly.jpg', '07-weekly.jpg'],
  [INFO, '05-month-year.jpg', '08-month-and-year.jpg'],
  [INFO, '07-toolkit.jpg', '09-toolkit.jpg'],
  [INFO, '10-versions.jpg', '10-versions-and-apps.jpg'],
  // extras (photos 11-20) if your listing takes more than 10
  [INFO, '08-money.jpg', '11-money.jpg'],
  [INFO, '09-covers-stickers.jpg', '12-covers-stickers.jpg'],
  [AI, '07b-velvet-cover-dark.jpg', '13-dark-cover.jpg'],
  [AI, '05b-knit-blanket-month.jpg', '14-cozy-month.jpg'],
  [AI, '09a-tulips-year.jpg', '15-year-at-a-glance.jpg'],
  [AI, '10a-reading-nook-toolkit.jpg', '16-toolkit-reading-nook.jpg'],
  [AI, '08a-oak-desk-money.jpg', '17-money-desk.jpg'],
  [AI, '01-morning-day-light.jpg', '18-morning-daily.jpg'],
  [AI, '02-evening-day-dark.jpg', '19-evening-daily-dark.jpg'],
  [INFO, '01-cover.jpg', '20-cover-infographic.jpg'],
];
for (const [dir, src, dst] of ORDER) copyFileSync(dir + src, OUT + dst);
console.log(readdirSync(OUT).join('\n'));
