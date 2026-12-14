// Saves real, filled-in pages of the PDF products as JPGs for the shop thumbnails.
//   node shop-banner/grab_shots.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as PL from '../adhd-digital-planner-2027/make_photos.mjs';
import * as RJ from '../digital-reading-journal/make_photos.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./shots/', import.meta.url));
const save = (n, s) => writeFileSync(OUT + n, Buffer.from(s.src.split(',')[1], 'base64'));
const b = await chromium.launch();
await PL.initShots(b);
save('planner-day-rose.jpg', await PL.spread('rose', PL.DAY, { fill: PL.FILL_DAY }));
save('planner-week-blush.jpg', await PL.spread('blush', PL.WEEK, { fill: PL.FILL_WEEK ? PL.FILL_WEEK(PL.WEEK) : '' }));
await RJ.initShots(b);
save('journal-review-rose.jpg', await RJ.spread('rose', 'b-1', { fill: RJ.FILL_REVIEW }));
save('journal-shelf-blush.jpg', await RJ.spread('blush', 'shelf1', { fill: RJ.FILL_SHELF('blush') }));
await b.close(); console.log('ok');
