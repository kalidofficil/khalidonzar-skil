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
const chip = (t) => `<span style="display:inline-block;padding:12px 22px;border-radius:999px;background:#fff;color:#7A2D55;font:800 25px Nunito;box-shadow:0 6px 18px -8px rgba(78,26,59,.35);margin:0 8px 12px 0">${t}</span>`;
// Etsy shows the thumbnail as a centre square (x 187-1312 of 1500) in the editor and shop grid, and as 4:3 elsewhere.
// Everything that matters (whole tablet + title) sits inside that square with margin, in large type.
const html = `<html><head><style>${FONTS} body{margin:0}</style></head><body>
<div style="position:relative;width:1500px;height:1125px;overflow:hidden;background:#F3EEEB">
  <img src="${bg}" style="position:absolute;left:-205px;top:0;width:1500px;height:1125px">
  <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(250,245,243,0) 53.6%,rgba(250,245,243,.9) 57.5%,#FAF5F3 70%)"></div>
  <div style="position:absolute;left:828px;top:180px;width:460px">
    <div style="font:800 19px Nunito;letter-spacing:.16em;text-transform:uppercase;color:#B24B79">GoodNotes · iPad</div>
    <div style="font:600 182px/0.92 Fraunces;color:#4E1A3B;margin-top:10px;letter-spacing:-.01em">2027</div>
    <div style="font:600 74px/1.0 Fraunces;color:#4E1A3B;margin-top:14px">Portrait<br><i style="color:#B24B79">Digital</i> Planner</div>
    <div style="margin-top:34px">${chip('Light + Dark')}${chip('681 pages')}${chip('Hyperlinked')}${chip('+ Undated')}</div>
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
