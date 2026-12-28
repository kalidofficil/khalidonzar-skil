// The journal pages before the pen touches them, for the film: the rose shelf without its first title, and an empty review.   node bundle-journal.mjs <assets>
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const J = fileURLToPath(new URL('../../digital-reading-journal/', import.meta.url)), A = process.argv[2], M = await import(J + 'make_photos.mjs'), { shelfFill } = await import(J + 'thumb-3d/shelf50.mjs'), { chromium } = createRequire(J + 'x.js')('playwright'), b = await chromium.launch(); await M.initShots(b);
const save = async (n, id, fill, rects) => { const s = await M.spread('rose', id, { fill, rects }); writeFileSync(`${A}/pages/J-rose-${n}.png`, Buffer.from(s.src.split(',')[1], 'base64')); return s.rects; };
// the first spine loses its colour and its title again
await save('shelf-e', 'shelf1', shelfFill() + `(() => { const s = [...document.querySelectorAll('#shelf1 a.sp')].find((e) => e.getAttribute('href').slice(3) === '1'); s.querySelector('.hw').remove(); s.style.background = '#fff'; })()`);
await save('shelf-f', 'shelf1', shelfFill()); await save('review-e', 'b-1', 'void 0'); await b.close(); console.log('ok');
