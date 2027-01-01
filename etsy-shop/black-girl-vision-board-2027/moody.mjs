// Thumbnail C: a dark, moody wall of the real kit pictures, portrait 4:5 so Etsy's search grid cuts nothing.
//   node moody.mjs <out.jpg>
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'); const H = path.dirname(fileURLToPath(import.meta.url)), OUT = process.argv[2], W = 2400, HH = 3000;
const f = (n) => 'data:font/woff2;base64,' + fs.readFileSync(`${H}/fonts/${n}.woff2`).toString('base64'), im = (n) => 'data:image/jpeg;base64,' + fs.readFileSync(`${H}/photos/${n}.jpg`).toString('base64');
// picture, x, y, w, h, turn, px %, py %, light, words (always words of the kit), words left %, top %
const T = [
  ['07-15', -40, -40, 690, 640, -1.5, 60, 50, .8], ['07-10', 590, -50, 560, 610, 2, 40, 50, .74], ['01-7', 1110, -40, 680, 560, -1, 70, 50, 1], ['12-2', 1740, -50, 720, 640, 2, 50, 30, .8],
  ['02-12', -40, 560, 620, 640, 2, 40, 50, .8], ['01-12', 1830, 540, 620, 560, -2, 50, 50, .76], ['06-6', 540, 480, 600, 700, -1.5, 50, 30, .86], ['06-2', 1100, 470, 760, 690, 1.5, 50, 24, .96],
  ['10-7', -40, 1150, 640, 600, -1.5, 75, 50, 1], ['03-2', 1820, 1060, 620, 690, 1.5, 50, 20, .84], ['09-2', 560, 1160, 660, 760, 1, 50, 40, .9], ['11-8', 1180, 1160, 680, 760, -1, 30, 50, .9],
  ['07-16', -40, 1700, 660, 560, 1.5, 50, 50, .72], ['06-13', 1800, 1700, 650, 530, -2, 50, 50, .68], ['02-2', 1210, 1890, 620, 540, 1.5, 50, 25, .92], ['02-15', 590, 1890, 650, 480, -1.5, 60, 50, .8],
  ['12-14', -40, 2210, 650, 480, -2, 60, 55, .88], ['01-9', 1790, 2190, 660, 500, 1.5, 60, 50, .84], ['08-3', 580, 2310, 900, 420, 1, 50, 50, 1], ['04-10', 1440, 2370, 400, 400, -2, 50, 50, .8],
  ['01-8', -40, 2640, 560, 420, 1, 50, 22, .84], ['10-8', 480, 2660, 600, 400, -1, 62, 30, .98], ['01-18', 1020, 2680, 640, 400, 1.5, 50, 45, .86], ['09-12', 1620, 2640, 820, 420, -1, 50, 40, .74]];
const NOTE = [['Soft life,<br>strong back', 1985, 395, 62, 's'], ['homeowner', 1490, 2570, 62, 's'], ['loved well', 1390, 2280, 92, 'h'], ['my girls, my table', 790, 2575, 62, 's'], ['it is already mine', 70, 2085, 92, 'h'], ['♡', 90, 90, 1, 'x']];
const heart = (x, y, s, r) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg);filter:drop-shadow(0 3px 8px #000a)" viewBox="0 0 100 92"><path d="M50 86C20 62 6 46 8 27 10 8 36 2 49 26 60 4 88 6 92 26c4 22-16 40-41 61" fill="none" stroke="#FFF6EA" stroke-width="5.5" stroke-linecap="round"/></svg>`;
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${f('bodoni-moda-latin-500-normal')});font-weight:500}@font-face{font-family:B;src:url(${f('bodoni-moda-latin-700-normal')});font-weight:700}@font-face{font-family:M;src:url(${f('mrs-saint-delafield-latin-400-normal')})}@font-face{font-family:J;src:url(${f('jost-latin-500-normal')})}
body{margin:0;background:#150d0b}#w{position:relative;width:${W}px;height:${HH}px;overflow:hidden}.t{position:absolute;box-shadow:0 10px 46px #000c,0 2px 8px #0009;background-size:cover}.t:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#0000 45%,#0d060455 100%),#2a120c12}
.n{position:absolute;color:#FFF6EA;text-align:center;line-height:1.12;text-shadow:0 2px 14px #000d,0 0 40px #0009}.s{font-family:B;font-weight:500}.h{font-family:M;-webkit-text-stroke:1.6px #FFF6EA;line-height:1}
#c{position:absolute;left:250px;top:1030px;width:1900px;height:970px;background:radial-gradient(ellipse closest-side,#0e0705f2 0,#0e0705e6 52%,#0e070500 100%)}
#k{position:absolute;left:0;width:100%;text-align:center;color:#FFF6EA;text-shadow:0 4px 26px #000c}</style><div id="w">
${T.map(([n, x, y, w, h, r, px, py, l]) => `<div class="t" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg);background-image:url(${im(n)});background-position:${px}% ${py}%;filter:brightness(${Math.min(1.06, l * 1.17)}) saturate(.96) contrast(1.04)"></div>`).join('')}
${NOTE.filter((n) => n[4] !== 'x').map(([t, x, y, s, c]) => `<div class="n ${c}" style="left:${x}px;top:${y}px;font-size:${s}px">${t}</div>`).join('')}
${heart(470, 420, 84, 14)}${heart(1700, 560, 92, 12)}${heart(2240, 1130, 80, -10)}
<div id="c"></div>
<div id="k" style="top:1170px;font:700 180px/1 B;letter-spacing:.055em;text-indent:.055em">BLACK GIRL</div>
<div id="k" style="top:1345px;font:500 285px/1 B;letter-spacing:.04em;text-indent:.04em">2027</div>
<div id="k" style="top:1578px;font:400 285px/1 M;-webkit-text-stroke:4.5px #FFF6EA">vision board kit</div>
<div id="k" style="top:1822px;font:500 54px/1 J;letter-spacing:.2em;text-indent:.2em;color:#E9C98A">2,383 PRINTABLE PIECES</div>
</div>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: HH } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: OUT, type: 'jpeg', quality: 93 }); await b.close();
