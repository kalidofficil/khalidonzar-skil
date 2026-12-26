// Real screens of the app (../dist/index.html) for the photos: laptop 1306 x 871, tablet 1180 x 820, phone 390 x 844.
//   node shots.mjs <assets-dir> [names...]
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { DATE, plan } from './state.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const HERE = fileURLToPath(new URL('./', import.meta.url)), A = process.argv[2], ONLY = process.argv.slice(3); mkdirSync(A + '/pages', { recursive: true });
export const pic = (k) => { const own = `${A}/dream/${k}.jpg`, p = existsSync(own) ? own : `${HERE}../src/photos/${k}.jpg`; return 'data:image/jpeg;base64,' + readFileSync(p).toString('base64'); };
const pics = Object.fromEntries(['travel', 'morning', 'books', 'camera', 'home', 'flowers', 'desk'].map((k) => [k, pic(k)]));
const L = [1306, 871, 2.2], T = [1180, 862, 2.4], P = [390, 844, 4];
const J = { // name: [size, theme, view, goal, options, after]
  'L-vision': [L, 'rose', 'vision'], 'L-today': [L, 'rose', 'today', null, { ticked: 1 }], 'L-goal': [L, 'rose', 'goal', 3], 'L-goal1': [L, 'rose', 'goal', 0], 'L-goals': [L, 'rose', 'goals', null, { eight: 1 }], 'L-year': [L, 'rose', 'year'], 'L-review': [L, 'rose', 'review'],
  'L-year-full': [L, 'rose', 'year', null, { until: '2027-12-31' }],
  ...Object.fromEntries(['blush', 'sage', 'berry', 'night'].map((t) => ['L-vision-' + t, [L, t, 'vision']])), 'L-year-night': [L, 'night', 'year'], 'L-today-night': [L, 'night', 'today', null, { ticked: 2 }],
  'L-year-sage': [L, 'sage', 'year'],
  'L-flip': [L, 'rose', 'vision', null, {}, 'flip'],
  'T-vision': [T, 'rose', 'vision'], 'T-year': [T, 'rose', 'year'], 'T-goal': [T, 'rose', 'goal', 3],
  'P-vision': [P, 'rose', 'vision'], 'P-today': [P, 'rose', 'today', null, { ticked: 1 }], 'P-today0': [P, 'rose', 'today'], 'P-goal': [P, 'rose', 'goal', 2], 'P-goals': [P, 'rose', 'goals'], 'P-year': [P, 'rose', 'year'], 'P-review': [P, 'rose', 'review'],
  ...Object.fromEntries(['blush', 'sage', 'berry', 'night'].map((t) => ['P-vision-' + t, [P, t, 'vision']])), 'P-today-night': [P, 'night', 'today', null, { ticked: 2 }],
};
const b = await chromium.launch(); const todo = (ONLY.length ? ONLY : Object.keys(J)).slice();
await Promise.all([1, 2].map(async () => { while (todo.length) {
  const n = todo.shift(), [[w, h, s], theme, view, goal = null, opts = {}, after] = J[n]; const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s });
  await p.goto(`file://${HERE}../dist/index.html?date=${DATE}`); await p.evaluate(plan, { pics, theme, opts }); await p.evaluate(() => { document.documentElement.style.scrollbarWidth = 'none'; return document.fonts.ready; });
  if (view !== 'vision') { await p.evaluate(([v, g]) => window.__qw.go(v, g === null ? {} : { goal: g }), [view, goal]); await p.waitForTimeout(1300); }
  if (after === 'flip') { await p.evaluate(() => { window.__qwManual = true; window.__qw.go('today'); window.__qwFlip.set(.36); }); }
  await p.waitForTimeout(250); const sc = await p.evaluate(() => [document.documentElement.scrollHeight, innerHeight, document.documentElement.scrollWidth, innerWidth]); if (sc[2] > sc[3] || (w > 860 && sc[0] > sc[1] + 1)) console.log('OVERFLOW', n, sc);
  await p.screenshot({ path: `${A}/pages/${n}.png` }); await p.close(); } }));
await b.close(); console.log('done');
