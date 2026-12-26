// The planner's own stickers, exported large, for the 3D scenes.   node stickers3d.mjs <out-dir>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { STICKERS, stickerSvg } from '../stickers.mjs';
import { THEMES, FONTS } from '../build.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const want = process.argv[3] ? process.argv[3].split(',').map(Number) : STICKERS.map((s, i) => i + 1).filter((n) => n >= 237 || [1, 2, 8, 10, 12, 31, 37, 40, 74, 84, 88, 92, 95, 96, 97, 133, 139, 145, 147, 150, 203].includes(n));
const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 9 });
await p.setContent(`<style>${FONTS}html,body{margin:0;background:transparent}.s{display:inline-block;padding:6px}</style>${want.map((n) => `<div class="s" id="s${n}">${stickerSvg(STICKERS[n - 1], THEMES.lilac, STICKERS[n - 1].w || 100)}</div>`).join('')}`);
await p.evaluate(() => document.fonts.ready);
for (const n of want) await p.locator('#s' + n).screenshot({ path: `${out}/${n}.png`, omitBackground: true });
await b.close(); console.log(want.length);
