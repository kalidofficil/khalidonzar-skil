// The thumbnail: a wall of the real pictures of the kit around one dark title, portrait 4:5 so Etsy's search grid cuts nothing. All words stay in the middle.
//   node thumb.mjs <out.jpg>
import { createRequire } from 'module'; import { FONTS, HERE } from './design.mjs'; import fs from 'fs'; import { PICTURES } from './counts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const OUT = process.argv[2], W = 2400, HH = 3000;
// picture, x, y, w, h, px %, py %, light
const T = [
  ['L05-3', 0, 0, 640, 560, 40, 62, .95], ['L01-1', 0, 572, 640, 560, 50, 86, 1.35], ['H01', 652, 0, 890, 1132, 50, 12, 1.25], ['H11', 1554, 0, 846, 560, 60, 50, 1.35], ['L07-3', 1554, 572, 417, 560, 50, 45, 1.05], ['L10-3', 1983, 572, 417, 560, 30, 78, 1.05],
  ['03-5', 0, 1892, 846, 548, 70, 40, 1.05], ['L16-1', 0, 2452, 417, 548, 62, 60, 1.35], ['L20-4', 429, 2452, 417, 548, 60, 36, 1.2], ['H06', 858, 1892, 890, 1108, 50, 62, 1.15], ['L13-1', 1760, 1892, 640, 548, 50, 62, 1.25], ['16-1', 1760, 2452, 640, 548, 50, 20, 1.02]];
const html = `<!doctype html><meta charset="utf-8"><style>${FONTS}
body{margin:0;background:#0b0805}#w{position:relative;width:${W}px;height:${HH}px;overflow:hidden;background:#0b0805}.t{position:absolute;background-size:cover}
.k{position:absolute;left:0;width:100%;text-align:center;color:#F9F1E2;white-space:nowrap}</style><div id="w">
${T.map(([n, x, y, w, h, px, py, l]) => `<div class="t" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(file://${HERE}/photos/${n}.jpg);background-position:${px}% ${py}%;filter:brightness(${l}) contrast(1.02)"></div>`).join('')}
<div class="k" style="top:1146px;font:400 312px/1 Alfa">BLACK MEN</div>
<div class="k" style="top:1452px;font:800 262px/1 Big;letter-spacing:.075em;text-indent:.075em;color:#DDB263">VISION BOARD KIT</div>
<div class="k" style="top:1722px;display:flex;justify-content:center;align-items:center;gap:56px"><span style="background:#9C4E27;font:400 118px/1 Alfa;padding:8px 40px 20px">2027</span><span style="font:700 84px/1 Work;letter-spacing:.06em">${PICTURES} PICTURES + WORDS</span></div>
</div>`;
fs.mkdirSync(`${HERE}/dist`, { recursive: true }); const f = `${HERE}/dist/.thumb.html`; fs.writeFileSync(f, html);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: HH } }); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: OUT, type: 'jpeg', quality: 93 }); await b.close(); fs.unlinkSync(f);
