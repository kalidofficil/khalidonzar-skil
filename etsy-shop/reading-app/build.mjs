// Moonlit Library: offline reading tracker in one HTML file.   node build.mjs  ->  dist/app.html (full) and dist/demo.html (saves nothing)
import { readFileSync as R, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const H = fileURLToPath(new URL('./', import.meta.url)), b64 = p => R(p).toString('base64'), txt = p => R(H + 'src/' + p, 'utf8');
const face = (f, w, p) => `@font-face{font-family:${f};font-weight:${w};src:url(data:font/woff2;base64,${b64(H + 'src/fonts/' + p)}) format('woff2')}`;
const fonts = [face('Yeseva', 400, 'yeseva-one-latin-400-normal.woff2'), face('Outfit', 400, 'outfit-latin-400-normal.woff2'), face('Outfit', 600, 'outfit-latin-600-normal.woff2'), face('Sacramento', 400, 'sacramento-latin-400-normal.woff2')].join('\n');
const covers = readdirSync(H + 'src/covers').sort().map(f => 'data:image/jpeg;base64,' + b64(H + 'src/covers/' + f));
mkdirSync(H + 'dist', { recursive: true });
for (const demo of [false, true]) {
  const js = `(()=>{const DEMO=${demo},COVERS=${JSON.stringify(covers)},SAMPLE=${txt('sample.json')};\n${txt('app.js')}})();`;
  const html = txt('app.html').replace('/*CSS*/', () => fonts + txt('app.css')).replace('/*JS*/', () => js);
  writeFileSync(H + `dist/${demo ? 'demo' : 'app'}.html`, html); console.log(demo ? 'demo' : 'app', (html.length / 1024 | 0) + ' KB');
}
