// Moonlit Library: offline reading tracker in one HTML file.   node build.mjs  ->  dist/app.html (full) and dist/demo.html (saves nothing)
import { readFileSync as R, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const H = fileURLToPath(new URL('./', import.meta.url)), b64 = p => R(p).toString('base64'), txt = p => R(H + 'src/' + p, 'utf8');
const EXT = 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0', face = (f, w, p, u) => `@font-face{font-family:${f};font-weight:${w};${u ? `unicode-range:${u};` : ''}src:url(data:font/woff2;base64,${b64(H + 'src/fonts/' + p)}) format('woff2')}`;
const fonts = [face('Yeseva', 400, 'yeseva-one-latin-400-normal.woff2'), face('Outfit', 400, 'outfit-latin-400-normal.woff2'), face('Outfit', 600, 'outfit-latin-600-normal.woff2'), face('Sacramento', 400, 'sacramento-latin-400-normal.woff2'), face('Yeseva', 400, 'yeseva-one-latin-ext-400-normal.woff2', EXT), face('Outfit', 400, 'outfit-latin-ext-400-normal.woff2', EXT), face('Outfit', 600, 'outfit-latin-ext-600-normal.woff2', EXT), face('Sacramento', 400, 'sacramento-latin-ext-400-normal.woff2', EXT)].join('\n');
const covers = readdirSync(H + 'src/covers').sort().map(f => 'data:image/jpeg;base64,' + b64(H + 'src/covers/' + f));
mkdirSync(H + 'dist', { recursive: true });
for (const demo of [false, true]) {
  const js = `(()=>{const DEMO=${demo},COVERS=${JSON.stringify(covers)},SAMPLE=${txt('sample.json')},TINTS=${txt('tints.json')},DECOR=${txt('decor.json')};\n${readdirSync(H + 'src/js').sort().map(f => txt('js/' + f)).join('\n')}})();`;
  const html = txt('app.html').replace('/*CSS*/', () => fonts + txt('app.css')).replace('/*JS*/', () => js);
  writeFileSync(H + `dist/${demo ? 'demo' : 'app'}.html`, html); console.log(demo ? 'demo' : 'app', (html.length / 1024 | 0) + ' KB');
}
