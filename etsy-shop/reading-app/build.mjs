// Moonlit Library: the reading tracker as one offline HTML file.   node build.mjs [a|b|c]  ->  dist/index.html or dist/<design>.html
import { readFileSync as R, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const H = fileURLToPath(new URL('./', import.meta.url)), b64 = p => R(p).toString('base64');
const C = H + '../book-tracker/fonts/cormorant-garamond-latin-', N = H + '../adhd-budget-app/src/fonts/nunito-latin-', K = H + '../adhd-digital-planner-2027/fonts/caveat-600.woff2';
const face = (f, w, p, s = 'normal') => `@font-face{font-family:${f};font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(p)}) format('woff2')}`;
const fonts = [face('Corm', 600, C + '600-normal.woff2'), face('Corm', 600, C + '600-italic.woff2', 'italic'), face('Nun', 600, N + '600-normal.woff2'), face('Nun', 800, N + '800-normal.woff2'), face('Cav', 600, K)];
const X = process.argv[2] || '', S = H + 'src/fonts/';
if (X) fonts.push(face('Yeseva', 400, S + 'yeseva-one-latin-400-normal.woff2'), face('Sacramento', 400, S + 'sacramento-latin-400-normal.woff2'), face('Outfit', 400, S + 'outfit-latin-400-normal.woff2'), face('Outfit', 600, S + 'outfit-latin-600-normal.woff2'), face('Fredoka', 500, S + 'fredoka-latin-500-normal.woff2'), face('Fredoka', 600, S + 'fredoka-latin-600-normal.woff2'), face('Fra', 600, H + '../adhd-budget-app/src/fonts/fraunces-latin-600-normal.woff2'));
const CV = X == 'b' || X == 'c' ? 'src/covers-flat' : 'src/covers';
const covers = readdirSync(H + CV).sort().map(f => 'data:image/jpeg;base64,' + b64(H + CV + '/' + f));
const html = R(H + 'src/app.html', 'utf8').replace('/*CSS*/', () => fonts.join('\n') + R(H + 'src/app.css', 'utf8') + (X ? R(H + 'src/designs.css', 'utf8') : '')).replace('<html', `<html class="d${X}"`).replace('/*JS*/', () => `(()=>{const COVERS=${JSON.stringify(covers)},SAMPLE=${R(H + 'src/sample.json', 'utf8')};\n` + (X ? R(H + 'src/app.js', 'utf8').replace(/draw\(\);\s*$/, () => `const DESIGN='${X}';\n` + R(H + 'src/designs.js', 'utf8') + 'draw();') : R(H + 'src/app.js', 'utf8')) + '})();');
mkdirSync(H + 'dist', { recursive: true }); writeFileSync(H + `dist/${X || 'index'}.html`, html); console.log('built', (html.length / 1024 | 0) + ' KB');
