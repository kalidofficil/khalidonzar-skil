// The thumbnail: a dark wall of the real pictures of the kit, portrait 4:5 so Etsy's search grid cuts nothing. Words stay in the middle.
//   node thumb.mjs <out.jpg>
import { createRequire } from 'module'; import { FONTS, HERE } from './design.mjs'; import fs from 'fs'; import { TOTAL } from './counts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const OUT = process.argv[2], W = 2400, HH = 3000;
// picture, x, y, w, h, turn, px %, py %, light
const T = [
  ['12-7', -40, -40, 640, 600, -1.5, 50, 60, .85], ['07-4', 540, -50, 700, 660, 1.5, 45, 20, .95], ['10-9', 1180, -50, 640, 560, -1, 50, 50, 1], ['09-7', 1760, -40, 690, 640, 2, 40, 60, .85],
  ['11-7', -40, 520, 600, 560, 1.5, 45, 50, .85], ['01-1', 500, 540, 640, 620, -1, 50, 16, 1], ['03-1', 1090, 470, 800, 690, 1.5, 45, 15, .98], ['06-7', 1840, 560, 610, 560, -2, 50, 60, .8],
  ['14-9', -40, 1050, 560, 600, -1.5, 30, 50, .7], ['16-1', 480, 1120, 760, 700, 1, 50, 20, .7], ['08-7', 1220, 1120, 700, 700, -1, 50, 50, .7], ['05-3', 1880, 1080, 570, 620, 1.5, 50, 20, .7],
  ['07-6', -40, 1620, 620, 620, 1.5, 48, 40, .8], ['04-7', 1820, 1660, 640, 560, -1.5, 40, 60, .8], ['10-1', 520, 2010, 740, 560, -1.5, 40, 20, 1], ['11-1', 1200, 2000, 680, 560, 1, 50, 12, .98],
  ['01-7', -40, 2200, 620, 460, -2, 40, 50, .9], ['12-8', 1830, 2180, 620, 480, 1.5, 50, 50, .85], ['06-1', -40, 2580, 680, 480, 1, 45, 30, .95], ['08-1', 600, 2490, 640, 560, 1.5, 50, 16, .95], ['14-1', 1200, 2490, 660, 560, -1.5, 55, 40, .98], ['09-9', 1810, 2600, 650, 460, 1, 50, 50, .8]];
const html = `<!doctype html><meta charset="utf-8"><style>${FONTS}
body{margin:0;background:#0d0a07}#w{position:relative;width:${W}px;height:${HH}px;overflow:hidden}.t{position:absolute;box-shadow:0 10px 46px #000c,0 2px 8px #0009;background-size:cover}.t:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#0000 45%,#0a070455 100%),#1a140812}
#c{position:absolute;left:-100px;top:900px;width:2600px;height:1270px;background:radial-gradient(ellipse closest-side,#0b0805f7 0,#0b0805ee 58%,#0b080500 100%)}
.k{position:absolute;left:0;width:100%;text-align:center;color:#F9F1E2;text-shadow:0 4px 26px #000c;white-space:nowrap}</style><div id="w">
${T.map(([n, x, y, w, h, r, px, py, l]) => `<div class="t" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg);background-image:url(file://${HERE}/photos/${n}.jpg);background-position:${px}% ${py}%;filter:brightness(${Math.min(1.08, l * 1.12)}) contrast(1.03)"></div>`).join('')}
<div id="c"></div>
<div class="k" style="top:1108px;font:400 300px/1 Alfa;letter-spacing:.01em">BLACK MEN</div>
<div class="k" style="top:1432px;font:800 268px/1 Big;letter-spacing:.07em;text-indent:.07em;color:#D9AE62">VISION BOARD KIT</div>
<div class="k" style="top:1704px;left:50%;width:560px;margin-left:-280px;background:#9C4E27;font:400 150px/1 Alfa;padding:18px 0 30px;text-shadow:none;transform:rotate(-1.5deg);box-shadow:0 10px 30px #000a">2027</div>
<div class="k" style="top:1930px;font:700 62px/1 'Work Sans',Work;letter-spacing:.12em;text-indent:.12em">${TOTAL} PRINTABLE PIECES</div>
</div>`;
fs.mkdirSync(`${HERE}/dist`, { recursive: true }); const f = `${HERE}/dist/.thumb.html`; fs.writeFileSync(f, html);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: HH } }); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: OUT, type: 'jpeg', quality: 93 }); await b.close(); fs.unlinkSync(f);
