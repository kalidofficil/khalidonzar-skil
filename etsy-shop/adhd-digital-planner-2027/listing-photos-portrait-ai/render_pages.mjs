// Renders real portrait pages (same HTML as the PDFs) to pages/*.jpg for compositing onto AI scenes.
//   cd etsy-shop/adhd-digital-planner-2027 && PORTRAIT=1 node listing-photos-portrait-ai/render_pages.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const PD = fileURLToPath(new URL('../', import.meta.url));
const OUT = fileURLToPath(new URL('./pages/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { spread, DAY, DAY2, FILL_DAY, FILL_MONTH, initShots } = await import(PD + 'make_photos.mjs');
const { chromium } = createRequire(PD + 'x.js')('playwright');
const INK = (s) => s.replaceAll('#33264F', '#FFE3EE');
const FILL_MONTH_P = FILL_MONTH.replace(/HW\.(ck|ln)\('#m-2027-3'/g, "HW.$1('#m-2027-3-r'");
const MONEY = `HW.ck('#money', 'Money in', ['Salary  2,400', 'Side job  180'], []);
  HW.ck('#money', 'Savings & goals', ['Trip fund  150', 'Rainy day  100'], []);`;
const PAGES = {
  'day-light': ['blush', DAY, FILL_DAY], 'day-dark': ['plumnight', DAY2, INK(FILL_DAY)],
  'month-light': ['blush', 'm-2027-3', FILL_MONTH_P], 'month-dark': ['plumnight', 'm-2027-3', INK(FILL_MONTH_P)],
  'cover-light': ['blush', 'cover'], 'cover-dark': ['plumnight', 'cover2'], 'year-light': ['blush', 'year'],
  'index-light': ['blush', 'index'], 'money-light': ['blush', 'money', MONEY], 'toolkit-light': ['blush', 'toolkit'],
};
const b = await chromium.launch();
const s = await initShots(b); await s.setViewportSize({ width: 1024, height: 1366 });
for (const [name, [theme, id, fill]] of Object.entries(PAGES)) {
  const r = await spread(theme, id, fill ? { fill } : {});
  writeFileSync(OUT + name + '.jpg', Buffer.from(r.src.split(',')[1], 'base64')); console.log(name);
}
await b.close();
