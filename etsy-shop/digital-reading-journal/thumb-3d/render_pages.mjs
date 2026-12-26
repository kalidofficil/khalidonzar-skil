// Real "My shelf" page (same HTML as the PDF) with all 50 spines filled in, for the 3D thumbnail.
//   node thumb-3d/render_pages.mjs <out-dir>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { initShots, spread } from '../make_photos.mjs';
import { shelfFill } from './shelf50.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2];
const fill = shelfFill();
const b = await chromium.launch(); await initShots(b);
for (const th of ['blush', 'rose', 'berry', 'plum']) {
  const s = await spread(th, 'shelf1', { fill });
  writeFileSync(`${OUT}/shelf-${th}.jpg`, Buffer.from(s.src.split(',')[1], 'base64'));
}
await b.close();
