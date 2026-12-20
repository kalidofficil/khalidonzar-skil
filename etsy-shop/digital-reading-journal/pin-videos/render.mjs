// Renders the real pages for the pin video screens and the top text overlay (transparent PNG).
//   node pin-videos/render.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initShots, spread, FILL_SHELF } from '../make_photos.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url)), RJ = HERE + '../';
mkdirSync(HERE + 'pages', { recursive: true });
const b = await chromium.launch(); await initShots(b);
for (const [name, t, id, fill] of [['midnight-cover', 'midnight', 'cover'], ['midnight-shelf', 'midnight', 'shelf1', FILL_SHELF('midnight')]]) {
  const { src } = await spread(t, id, fill ? { fill } : {});
  writeFileSync(HERE + 'pages/' + name + '.jpg', Buffer.from(src.split(',')[1], 'base64')); console.log(name);
}
const f = (p) => 'data:font/woff2;base64,' + readFileSync(RJ + 'fonts/' + p).toString('base64');
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(`<html><head><style>@font-face{font-family:Allura;src:url(${f('allura-latin-400-normal.woff2')})}
@font-face{font-family:Corm;font-weight:600;src:url(${f('cormorant-garamond-latin-600-normal.woff2')})}
body{margin:0;background:transparent}</style></head><body>
<div style="position:absolute;top:250px;width:1080px;text-align:center;color:#fff;text-shadow:0 3px 18px rgba(0,0,0,.65)">
  <div style="font:400 104px/1 Allura;color:#F3D9A6">reading journal</div>
  <div style="font:600 46px/1 Corm;letter-spacing:.32em;text-transform:uppercase;margin-top:8px;padding-left:.32em">with me · dark mode</div></div>
<div style="position:absolute;top:1560px;width:1080px;text-align:center;font:600 34px/1.3 Corm;letter-spacing:.14em;color:rgba(255,246,232,.9);text-shadow:0 2px 12px rgba(0,0,0,.6)">GoodNotes · iPad · Android</div>
</body></html>`, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: HERE + 'pages/overlay.png', omitBackground: true }); console.log('overlay');
await b.close();
