// Moonlit Library: the reading tracker as one offline HTML file.   node build.mjs  ->  dist/index.html
import { readFileSync as R, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const H = fileURLToPath(new URL('./', import.meta.url)), b64 = p => R(p).toString('base64');
const C = H + '../book-tracker/fonts/cormorant-garamond-latin-', N = H + '../adhd-budget-app/src/fonts/nunito-latin-', K = H + '../adhd-digital-planner-2027/fonts/caveat-600.woff2';
const face = (f, w, p, s = 'normal') => `@font-face{font-family:${f};font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(p)}) format('woff2')}`;
const fonts = [face('Corm', 600, C + '600-normal.woff2'), face('Corm', 600, C + '600-italic.woff2', 'italic'), face('Nun', 600, N + '600-normal.woff2'), face('Nun', 800, N + '800-normal.woff2'), face('Cav', 600, K)].join('\n');
const covers = readdirSync(H + 'src/covers').sort().map(f => 'data:image/jpeg;base64,' + b64(H + 'src/covers/' + f));
const html = R(H + 'src/app.html', 'utf8').replace('/*CSS*/', () => fonts + R(H + 'src/app.css', 'utf8')).replace('/*JS*/', () => `(()=>{const COVERS=${JSON.stringify(covers)},SAMPLE=${R(H + 'src/sample.json', 'utf8')};\n` + R(H + 'src/app.js', 'utf8') + '})();');
mkdirSync(H + 'dist', { recursive: true }); writeFileSync(H + 'dist/index.html', html); console.log('built', (html.length / 1024 | 0) + ' KB');
