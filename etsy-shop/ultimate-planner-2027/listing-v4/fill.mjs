// Real planner pages, filled in the way a buyer would: sample handwriting plus the planner's own stickers.
//   node fill.mjs <out-dir> [scale] [theme:orientation:page[:blank] ...]     (no pages given = the full list below)
// The page itself always comes from ../build.mjs, untouched. Everything written by hand sits in a layer on top.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildHtml, THEMES, SIZES, FONTS, fillVec, vecColors } from '../build.mjs';
import { DATA } from './sample.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url)), ROOT = HERE + '../';
export const STK = {};   // number -> file, per colourway
for (const t of Object.keys(THEMES)) {
  const base = `${ROOT}dist/stickers/${THEMES[t].name}/`; STK[t] = {};
  for (const d of readdirSync(base)) for (const f of readdirSync(base + d)) STK[t][parseInt(f)] = pathToFileURL(base + d + '/' + f).href;
  for (const d of ['Photo-stickers-Pastel', 'Photo-stickers']) for (const f of readdirSync(`${ROOT}dist/stickers/Bonus-Luxe/${d}`)) STK[t][f.replace(/^pastel-|\.png$/g, '')] = pathToFileURL(`${ROOT}dist/stickers/Bonus-Luxe/${d}/${f}`).href;   // the bonus photo stickers
}
export const PHOTOS = Object.fromEntries(readdirSync(ROOT + '../vision-planner-2027/src/photos').map((f) => [f.replace('.jpg', ''), pathToFileURL(ROOT + '../vision-planner-2027/src/photos/' + f).href]));
const cache = {};
const site = (t, o, s) => (cache[t + o + s] ||= buildHtml(t, o, s).html);
export function pageHtml(t, o, id, s = 'mon') {
  const h = site(t, o, s), i = h.indexOf(`id="${id}"`); if (i < 0) throw new Error('no page ' + id);
  const a = h.lastIndexOf('<section', i), b = h.indexOf('</section>', i) + 10;
  return h.slice(0, h.indexOf('<body>') + 6) + h.slice(a, b) + '</body></html>';
}

// ---- runs in the browser ----
export function runtime({ T, stk, photos, data, seed }) {
  const pg = document.querySelector('section.pg'), R0 = pg.getBoundingClientRect();
  if (getComputedStyle(pg).position === 'static') pg.style.position = 'relative';
  const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:40'; pg.append(ov);
  let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), jit = (a) => (rnd() - .5) * 2 * a;
  const pos = (e) => { const b = e.getBoundingClientRect(); return { x: b.left - R0.left, y: b.top - R0.top, w: b.width, h: b.height }; };
  const PEN = T.dark ? { ink: '#F3EEFB', a: '#CDBDF2', p: '#F7BFD0', b: '#A9CBF0', g: '#EBCB8D' } : { ink: '#2A3566', a: '#7A62BF', p: '#C4567B', b: '#3F76B4', g: '#A87726' };
  const HL = T.dark ? { a: '#6A5AA6', p: '#8B5573', b: '#476A9C', g: '#7E6A45' } : { a: '#E0D4F7', p: '#FBD3DF', b: '#CFE2F6', g: '#F8E6BC' };
  const el = (css, html = '', host = ov) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; d.innerHTML = html; host.append(d); return d; };
  // text can carry a colour ("p|text") and a highlighter ("==text")
  const text = (x, y, s, o = {}) => {
    let c = PEN.ink, hl = ''; const m = /^([apbg]?)(=?)\|(.*)$/.exec(s); if (m) { if (m[2]) hl = HL[m[1] || 'a']; else if (m[1]) c = PEN[m[1]]; s = m[3]; }
    const fs = o.fs || 20;
    const d = el(`left:${x + jit(1)}px;top:${y + jit(.7)}px;font:400 ${fs}px/28px Hand;color:${o.c ? PEN[o.c] : c};white-space:nowrap;transform:rotate(${jit(.45)}deg);transform-origin:0 50%;${o.css || ''}`, `<span style="${hl ? `background:linear-gradient(${hl},${hl}) 0 58%/100% 66% no-repeat;border-radius:5px;padding:0 5px;margin-left:-5px` : ''}">${s}</span>`);
    if (o.max) { const w = d.firstChild.getBoundingClientRect().width; if (w > o.max) { const k = o.max / w; if (k < .72) (window.__tight ||= []).push([s, +k.toFixed(2)]); d.style.fontSize = fs * k + 'px'; } }
    if (o.center) { const w = d.firstChild.getBoundingClientRect().width; d.style.left = o.center - w / 2 + 'px'; }
    return d;
  };
  const tick = (x, y, s, c = PEN.a) => el(`left:${x}px;top:${y}px;width:${s}px;height:${s}px`, `<svg viewBox="0 0 20 20" width="${s}" height="${s}" style="overflow:visible"><path d="M${2 + jit(1)} ${10 + jit(1)}q3 3 5 7Q11 6 ${20 + jit(1.5)} ${-1 + jit(1.5)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  const sticker = (n, x, y, w, rot = 0) => el(`left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);filter:drop-shadow(0 1.2px 1.6px ${T.dark ? '#0009' : '#26315a40'})`, `<img src="${stk[n]}" style="width:100%;display:block">`);
  const photo = (e, k, o = {}) => { const p = pos(e); return el(`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;border-radius:12px;background:${o.bg || ''} url(${photos[k]}) ${o.at || '50% 50%'}/${o.size || 'cover'};box-shadow:0 0 0 1px ${T.line}`); };
  const all = (s, h = pg) => [...h.querySelectorAll(s)];
  const box = (t, n = 0) => all('.box').filter((b) => b.querySelector('.bt span')?.textContent.trim().toLowerCase().startsWith(t.toLowerCase()))[n];
  const lines = (b, arr, o = {}) => { const e = b.matches('.ln,.ck') ? b : b.querySelector('.ln,.ck'), ck = e.classList.contains('ck'), p = pos(e), n = Math.floor(p.h / 28);
    arr.slice(0, n).forEach((s, i) => { if (!s) return; const done = /^x /.test(s); if (done) s = s.slice(2); text(p.x + (ck ? 21 : 3), p.y + i * 28 + 2.5, s, { max: p.w - (ck ? 24 : 6), ...o }); if (ck && done) tick(p.x + 1, p.y + i * 28 + 4, 15); }); };
  const rows = (sel, arr, h = pg, dx = 28, o = {}) => all(sel, h).forEach((e, i) => { const s = arr[i]; if (!s) return; const p = pos(e); text(p.x + dx, p.y + p.h / 2 - 13, s, { max: p.w - dx - 4, ...o }); });
  const fields = (h, arr, o = {}) => all('.fd', h).forEach((e, i) => { if (!arr[i]) return; const p = pos(e), l = pos(e.firstElementChild); text(l.x + l.w + 10, p.y + p.h - 27.5, arr[i], { max: p.w - l.w - 14, ...o }); });
  const table = (b, arr, o = {}) => all('.tr:not(.th)', b).forEach((tr, i) => { const a = arr[i]; if (!a) return; [...tr.children].forEach((c, j) => { const s = a[j]; if (s === undefined || s === '') return; const p = pos(c); if (s === 'x') { const q = c.querySelector('i'); if (q) { const z = pos(q); tick(z.x - 1, z.y - 3, 15); } return; }
      if (/^\*\d$/.test(s)) { stars(p.x + p.w / 2 - 38, p.y + p.h / 2 - 8, +s[1]); return; }
      const mx = p.w - 8; const d = text(p.x + 6, p.y + p.h / 2 - 13.5, s, { max: mx, fs: 18, ...o }); if (o.mid !== false && /^[$\d]/.test(s.replace(/^[apbg]?=?\|/, ''))) { const w = d.firstChild.getBoundingClientRect().width; d.style.left = p.x + p.w / 2 - w / 2 + 'px'; } }); });
  const stars = (x, y, n) => { for (let i = 0; i < 5; i++) el(`left:${x + i * 15.5}px;top:${y}px`, `<svg width="15" height="15" viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95z" fill="${i < n ? T.gold : 'none'}" stroke="${T.gold}" stroke-width="1.6" stroke-linejoin="round"/></svg>`); };
  const dot = (cx, cy, rad, c) => el(`left:${cx - rad}px;top:${cy - rad}px;width:${2 * rad}px;height:${2 * rad}px;border-radius:50%;background:${c}`);
  const day = (n) => all('.cday').find((c) => !c.classList.contains('off') && +c.querySelector('b').textContent === n);
  const photoUrl = (k) => photos[k];
  const api = { photoUrl, pg, ov, T, PEN, HL, el, text, tick, sticker, photo, all, box, lines, rows, fields, table, stars, dot, day, pos, rnd, jit };
  new Function('h', 'd', data.fn)(api, data.d || {});
  return window.__tight || [];
}

const LIST = ['lilac:P:home', 'lilac:P:goals', 'lilac:P:vision', 'lilac:P:pixels', 'lilac:P:m202703', 'lilac:P:m202703-goals', 'lilac:P:m202703-habits', 'lilac:P:m202703-well', 'lilac:P:m202703-budget', 'lilac:P:m202703-mem', 'lilac:P:w21', 'lilac:P:w21r', 'lilac:L:m202703-budget', 'lilac:L:vision', 'rose:P:vision', 'night:P:m202703-habits', 'rose:P:m202703-habits', 'lilac:P:m202703-reset:blank', 'lilac:P:d20270317:blank', 'lilac:L:m202612', 'lilac:P:m202612', 'lilac:L:m202703:sun', 'rose:L:m202703:sun', 'rose:P:vision', 'rose:P:goals', 'lilac:L:goals', 'lilac:P:m202703-reset', ...['tl', 'td', 'tg', 'tc', 'tt', 'tm'].map((k) => `lilac:P:${k}:blank`), 'rose:P:m202703', ...[2, 3, 4, 5, 6, 7, 8].map((k) => `lilac:P:cov${k}:blank`), 'lilac:P:d20270316', 'lilac:P:fin2', 'lilac:P:tra1', 'lilac:P:rea1', 'lilac:P:mea1', 'lilac:P:hom1', 'lilac:P:wel2',
  'lilac:L:home', 'lilac:L:m202703', 'lilac:L:w21', 'lilac:L:d20270316', 'rose:P:home', 'rose:P:m202703', 'rose:P:d20270316', 'rose:L:m202703', 'rose:L:w21', 'rose:L:d20270316', 'night:P:home', 'night:P:m202703', 'night:P:w21', 'night:P:d20270316', 'night:L:m202703', 'night:L:w21', 'night:L:d20270316',
  'lilac:P:cover:blank', 'rose:P:cover:blank', 'night:P:cover:blank', 'lilac:P:life:blank', 'lilac:P:year:blank', 'lilac:P:stk:blank', 'lilac:P:notes:blank', 'lilac:P:covers:blank', 'lilac:P:stk17:blank', 'lilac:P:stk18:blank', 'lilac:P:stk22:blank', 'lilac:P:stk24:blank'];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2], K = +(process.argv[3] || 3), want = process.argv.slice(4).length ? process.argv.slice(4) : LIST;
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const work = async (list) => { for (const w of list) {
    const [t, o, id, ...fl] = w.split(':'), [W, H] = SIZES[o], blank = fl.includes('blank'), sun = fl.includes('sun');
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: K });
    const nm = `${t}-${o}-${id}${sun ? '-sun' : ''}`, f = `${out}/.${nm}.html`;
    writeFileSync(f, pageHtml(t, o, id, sun ? 'sun' : 'mon').replace('</head>', `<style>@font-face{font-family:Hand;src:url(${pathToFileURL(HERE + 'fonts/patrick-hand-latin-400-normal.woff2').href})}html,body{margin:0}</style></head>`));
    await p.goto(pathToFileURL(f).href); await p.evaluate(() => Promise.all([document.fonts.load('20px Hand'), document.fonts.ready])); await p.evaluate(fillVec, vecColors(THEMES[t]));
    const fill = DATA[id];
    if (!blank && fill) { const tight = await p.evaluate(runtime, { T: THEMES[t], stk: STK[t], photos: PHOTOS, seed: 4711, data: { fn: `return (${fill.toString()})(h,d)`, d: { o, t } } }); if (tight.length) console.log(w, 'text shrunk a lot:', JSON.stringify(tight)); await p.waitForLoadState('networkidle'); }
    else if (!blank) console.log('no sample for', id);
    await p.screenshot({ path: `${out}/${nm}.png` }); await p.close(); } };
  const n = 4; await Promise.all(Array.from({ length: n }, (_, i) => work(want.filter((_, j) => j % n === i))));
  await b.close(); console.log('done', want.length);
}
