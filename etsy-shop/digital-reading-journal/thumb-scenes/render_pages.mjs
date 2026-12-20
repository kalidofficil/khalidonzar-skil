// Renders the real journal spreads (with sample handwriting) used on the AI scene screens.
//   node thumb-scenes/render_pages.mjs   -> thumb-scenes/pages/*.jpg (2732 x 2048)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initShots, spread, FILL_SHELF, FILL_REVIEW, FILL_MOOD } from '../make_photos.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./pages/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); await initShots(b);
const jobs = [['midnight-shelf', 'midnight', 'shelf1', FILL_SHELF('midnight')], ['espresso-review', 'espresso', 'b-1', FILL_REVIEW],
  ['plumnight-mood', 'plumnight', 'mb-1', FILL_MOOD], ['midnight-review', 'midnight', 'b-1', FILL_REVIEW], ['forest-shelf', 'forest', 'shelf1', FILL_SHELF('forest')]];
for (const [name, t, id, fill] of jobs) {
  const { src } = await spread(t, id, { fill });
  writeFileSync(OUT + name + '.jpg', Buffer.from(src.split(',')[1], 'base64')); console.log(name);
}
await b.close();
