// Spine textures for the real 3D books: colour is set in Blender, this makes the foil mask (white = gold foil).
//   node thumb-3d/render_spines.mjs <out-dir>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2];
const HERE = new URL('./', import.meta.url).pathname;
const books = JSON.parse(readFileSync(HERE + 'books.json'));
const f = (p) => readFileSync(HERE + p).toString('base64');
const css = `@font-face{font-family:Corm;font-weight:600;src:url(data:font/woff2;base64,${f('../fonts/cormorant-garamond-latin-600-normal.woff2')})}
@font-face{font-family:Fr;font-weight:600;src:url(data:font/woff2;base64,${f('../../adhd-budget-app/src/fonts/fraunces-latin-600-normal.woff2')})}
@font-face{font-family:FrI;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${f('../../adhd-digital-planner-2027/fonts/fraunces-latin-600-italic.woff2')})}
*{box-sizing:border-box}body{margin:0;background:#000;color:#fff}`;
const PX = 900;
const orn = {
  star: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#fff"/>',
  heart: '<path d="M12 20.5s-8.2-4.9-8.2-10.6A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.2 2.7c0 5.7-8.2 10.6-8.2 10.6z" fill="#fff"/>',
  moon: '<path d="M20 14.6A8.4 8.4 0 0 1 9.4 4 8.4 8.4 0 1 0 20 14.6z" fill="#fff"/>',
  leaf: '<path d="M12 22V9M12 15c0-4 3-7 8-7 0 5-3 7-8 7zM12 12c0-4-3-7-8-7 0 5 3 7 8 7z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>',
  diamond: '<path d="M12 2l6 10-6 10L6 12z" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M12 8l2.3 4-2.3 4-2.3-4z" fill="#fff"/>'
};
const b = await chromium.launch(); const p = await b.newPage();
for (const [i, k] of books.entries()) {
  const w = Math.round(k.w * PX), h = Math.round(k.h * PX);
  await p.setViewportSize({ width: w, height: h });
  const m = Math.round(w * .13), O = (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}">${orn[k.o]}</svg>`;
  const rule = (t) => `<div style="position:absolute;left:0;right:0;top:${t}px;height:7px;background:#fff"></div><div style="position:absolute;left:0;right:0;top:${t + 15}px;height:3px;background:#fff"></div>`;
  const rules = [h * .055, h * .2, h * .8, h * .93].map((t, j) => (k.d === 1 && (j === 1 || j === 2)) ? '' : rule(Math.round(t))).join('');
  const frame = k.d === 2 ? `<div style="position:absolute;left:${m}px;right:${m}px;top:${h * .225}px;height:${h * .555}px;border:4px solid #fff;border-radius:${w * .3}px"></div>` : '';
  await p.setContent(`<style>${css}</style><div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${rules}${frame}
    <div style="position:absolute;left:0;right:0;top:${h * .128 - w * .24}px;text-align:center">${O(w * .52)}</div>
    <div style="position:absolute;left:0;right:0;top:${h * .87 - w * .2}px;text-align:center">${O(w * .42)}</div>
    <div style="position:absolute;left:0;top:${h * .2}px;width:${w}px;height:${h * .6}px;display:grid;place-items:center"><div id="t" style="writing-mode:vertical-rl;white-space:nowrap;font:${k.f};font-size:${w * k.s}px;letter-spacing:${k.ls || 0}em;${k.up ? 'text-transform:uppercase;' : ''}line-height:1">${k.t}</div></div></div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate((max) => { const t = document.querySelector('#t'); const r = t.getBoundingClientRect().height; if (r > max) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * max / r + 'px'; }, h * .5);
  await p.screenshot({ path: `${OUT}/spine-${i}.png` });
}
await b.close();
