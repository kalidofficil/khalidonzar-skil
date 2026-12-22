// Export every sticker as a transparent PNG (3x), one folder per pack, for each colourway.
//   node export_stickers.mjs            -> dist/stickers/<Theme>/<NN Pack>/<NNN>.png
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STICKERS, stickerSvg } from './stickers.mjs';
import { THEMES, FONTS } from './build.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./dist/stickers/', import.meta.url));
const packs = [...new Set(STICKERS.map((s) => s.pack))];
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 3 });
let n = 0;
for (const [tk, T] of Object.entries(THEMES)) {
  const html = `<!doctype html><html><head><style>${FONTS}html,body{margin:0;background:transparent}.s{display:inline-block;padding:6px}</style></head><body>${STICKERS.map((s, i) => `<div class="s" id="s${i}">${stickerSvg(s, T, (s.w || 74) * 2)}</div>`).join('')}</body></html>`;
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < STICKERS.length; i++) {
    const s = STICKERS[i];
    const pi = packs.indexOf(s.pack) + 1;
    const dir = `${OUT}${T.name}/${String(pi).padStart(2, '0')} ${s.pack.replace(/&/g, 'and')}/`;
    mkdirSync(dir, { recursive: true });
    await page.locator('#s' + i).screenshot({ path: `${dir}${String(i + 1).padStart(3, '0')}.png`, omitBackground: true });
    n++;
  }
}
await browser.close();
console.log(n, 'sticker PNGs');
// shrink the PNGs (palette + alpha) so the sticker zip stays under Etsy's 20 MB limit
const { execFileSync } = await import('node:child_process');
execFileSync('python3', [fileURLToPath(new URL('./quantize_png.py', import.meta.url)), ...Object.values(THEMES).map((T) => OUT + T.name)]);
