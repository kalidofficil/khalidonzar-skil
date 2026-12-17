// Builds the single-file app: dist/index.html (hosted) and release/QuietWins-Vision-Planner-Offline.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url));
const F1 = HERE + '../adhd-budget-app/src/fonts/', F2 = HERE + '../adhd-digital-planner-2027/fonts/';
const b64 = (p) => readFileSync(p).toString('base64');
const face = (fam, w, file, style = 'normal') => `@font-face{font-family:${fam};font-weight:${w};font-style:${style};font-display:swap;src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const FONTS = [face('Nunito', 600, F1 + 'nunito-latin-600-normal.woff2'), face('Nunito', 800, F1 + 'nunito-latin-800-normal.woff2'), face('Fraunces', 600, F1 + 'fraunces-latin-600-normal.woff2'), face('Caveat', 600, F2 + 'caveat-600.woff2')].join('\n');
import { readdirSync, existsSync } from 'node:fs';
const PDIR = HERE + 'src/photos/';
const photos = {};
if (existsSync(PDIR)) for (const f of readdirSync(PDIR)) if (f.endsWith('.jpg')) photos['p-' + f.slice(0, -4)] = 'data:image/jpeg;base64,' + b64(PDIR + f);
const html = readFileSync(HERE + 'src/app.html', 'utf8').replace('/*FONTS*/', FONTS).replace('/*PHOTOS*/{}', JSON.stringify(photos));
mkdirSync(HERE + 'dist', { recursive: true }); mkdirSync(HERE + 'release', { recursive: true });
writeFileSync(HERE + 'dist/index.html', html);
writeFileSync(HERE + 'release/QuietWins-Vision-Planner-Offline.html', html);
console.log('built', (html.length / 1024).toFixed(0) + ' KB');
