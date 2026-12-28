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
  // One reading year whose numbers agree with each other: January is the four books of the monthly log (432 + 288 + 418 + 256 = 1,394 pages), and each month has as many "finished" squares as books in the chart.
  const JAN = [0, 0, 38, 52, 45, 30, 0, 60, 55, 42, 50, 60, 40, 65, 70, 58, 55, 0, 0, 48, 75, 90, 80, 68, 57, 0, 55, 62, 0, 71, 68], DONE = [[12, 17, 25, 31], [9, 18, 27], [5, 13, 19, 26, 30], [11, 25], [4, 14, 22, 29], [6, 12, 19, 24, 30]], LEN = [31, 28, 31, 30, 31, 30];
  if (JAN.reduce((a, b) => a + b) !== 1394) throw Error('January pages');
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), days = LEN.map((n, m) => Array.from({ length: n }, (_, d) => { const p = m ? (rnd() < .2 ? 0 : 8 + rnd() * 62) : JAN[d]; return DONE[m].includes(d + 1) ? 3 : p > 50 ? 2 : p > 20 ? 1 : p > 0 ? 0 : -1; }));
  const MONTH = M.FILL_MONTH.replace(/\[12, 30, 0, 45[^\]]*\]/, JSON.stringify(JAN)).replace('quiet, kind, perfect', 'quiet and kind').replace('ending made me cry', 'I cried twice'), YEAR = M.FILL_YEAR.split("  const shades")[0] + `const px = [...document.querySelectorAll('#year .pix i')], sw = [0, 1, 2, 3].map((k) => getComputedStyle(document.querySelector('#year .key i.k' + k)).backgroundColor); ${JSON.stringify(days)}.forEach((M, m) => M.forEach((v, d) => { if (v >= 0) px[d * 12 + m].style.background = sw[v]; }));`;
  if (!MONTH.includes('1,394') || !MONTH.includes('38,52')) throw Error('month fill');
  const P = { cover: ['cover'], shelf: ['shelf1', shelfFill()], review: ['b-1', M.FILL_REVIEW], mood: ['mb-1', M.FILL_MOOD], month: ['m-1', MONTH], year: ['year', YEAR], quick: ['q-1', M.FILL_QUICK], challenge: ['challenge', M.FILL_CHALLENGE], goals: ['goals', M.FILL_BINGO], classics: ['classics', M.FILL_CLASSICS], tbr: ['tbr', M.FILL_TBR], stickers: ['stickers'] };
  const WANT = { blush: Object.keys(P), midnight: ['cover', 'shelf', 'review', 'mood', 'month', 'year'], rose: ['cover', 'shelf', 'review', 'quick'], forest: ['cover', 'shelf', 'review', 'mood'] };
  for (const th of LIST) for (const n of WANT[th] || ['cover', 'shelf', 'review']) { const [id, fill] = P[n]; try { const s = await M.spread(th, id, { fill: fill || '' }); writeFileSync(`${A}/pages/J-${th}-${n}.png`, Buffer.from(s.src.split(',')[1], 'base64')); } catch (e) { console.log(th, n, e.message.split('\n')[0]); } }
  await b.close(); console.log(LIST.join(' '), 'ok');
}
