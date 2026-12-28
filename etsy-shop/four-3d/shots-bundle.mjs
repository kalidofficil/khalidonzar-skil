// The real pages of the two journals in the Reading Bundle, for the 3D photos and films.
//   node shots-bundle.mjs <assets> [theme ...]     -> <assets>/pages/J-<theme>-<page>.png (GoodNotes journal, 1366 x 1024 at 2x)
//   node shots-bundle.mjs <assets> print           -> <assets>/pages/K-<edition>-<page number>.png (printable journal, US Letter, 200 dpi)
// Sample handwriting comes from the journals' own scripts (public-domain classics only).
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const J = fileURLToPath(new URL('../digital-reading-journal/', import.meta.url)), R = fileURLToPath(new URL('../book-review-journal/samples/', import.meta.url)), [A, ...only] = process.argv.slice(2); mkdirSync(A + '/pages', { recursive: true });
if (only[0] === 'print') {
  const run = promisify(execFile), F = { cream: 'Printable', emerald: 'Luxury-Emerald-Gold', navy: 'Luxury-Navy-Gold', night: 'Night' }, jobs = Object.entries(F).flatMap(([k, n]) => (k === 'cream' ? [1, 3, 4, 5, 7, 9, 10, 12, 24, 54, 64, 68, 70, 74, 80, 81, 84, 86, 91, 92] : [1, 4, 5, 9, 12, 24]).map((p) => [`${R}QuietWins-Book-Review-Journal-${n}-US-Letter.pdf`, p, `${A}/pages/K-${k}-${p}`]));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.pop());) await run('pdftoppm', ['-r', '200', '-f', j[1], '-l', j[1], '-singlefile', '-png', j[0], j[2]].map(String)); })); console.log('print ok');
} else {
  const M = await import(J + 'make_photos.mjs'), { shelfFill } = await import(J + 'thumb-3d/shelf50.mjs'), { chromium } = createRequire(J + 'x.js')('playwright');
  const ALL = ['blush', 'rose', 'berry', 'plum', 'plumnight', 'midnight', 'forest', 'espresso'], LIST = only.length ? only : ALL, b = await chromium.launch(); await M.initShots(b);
  const P = { cover: ['cover'], shelf: ['shelf1', shelfFill()], review: ['b-1', M.FILL_REVIEW], mood: ['mb-1', M.FILL_MOOD], month: ['m-1', M.FILL_MONTH], year: ['year', M.FILL_YEAR], quick: ['q-1', M.FILL_QUICK], challenge: ['challenge', M.FILL_CHALLENGE], goals: ['goals', M.FILL_BINGO], classics: ['classics', M.FILL_CLASSICS], tbr: ['tbr', M.FILL_TBR], stickers: ['stickers'] };
  const WANT = { blush: Object.keys(P), midnight: ['cover', 'shelf', 'review', 'mood', 'month', 'year'], rose: ['cover', 'shelf', 'review', 'quick'], forest: ['cover', 'shelf', 'review', 'mood'] };
  for (const th of LIST) for (const n of WANT[th] || ['cover', 'shelf', 'review']) { const [id, fill] = P[n]; try { const s = await M.spread(th, id, { fill: fill || '' }); writeFileSync(`${A}/pages/J-${th}-${n}.png`, Buffer.from(s.src.split(',')[1], 'base64')); } catch (e) { console.log(th, n, e.message.split('\n')[0]); } }
  await b.close(); console.log(LIST.join(' '), 'ok');
}
