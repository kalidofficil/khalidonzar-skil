// Renders real 2027 planner spreads (Blush, landscape) for the two pin scenes.
//   node etsy-shop/pinterest/planner-pins/render.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url));
const PD = HERE + '../../adhd-digital-planner-2027/';
mkdirSync(HERE + 'pages', { recursive: true });
const { spread, FILL_MONTH, WEEK, FILL_WEEK, initShots } = await import(PD + 'make_photos.mjs');
const { chromium } = createRequire(PD + 'x.js')('playwright');
const b = await chromium.launch(); await initShots(b);
for (const [name, id, fill] of [['month-blush', 'm-2027-3', FILL_MONTH], ['week-blush', WEEK, FILL_WEEK(WEEK)]]) {
  const r = await spread('blush', id, { fill });
  writeFileSync(HERE + 'pages/' + name + '.jpg', Buffer.from(r.src.split(',')[1], 'base64')); console.log(name);
}
await b.close();
