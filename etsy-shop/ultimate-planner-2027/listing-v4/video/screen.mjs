// What happens on the tablet: the real planner pages (same HTML as the PDF), tapped and filled in, frame by frame.
//   node screen.mjs <plan|inside> <out-dir> [still times...]
// Writes one JPG per changed frame plus track.json (which picture belongs to which frame, the path of the pen, where stickers land).
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pageHtml, runtime, STK, PHOTOS } from '../fill.mjs';
import { THEMES, fillVec, vecColors } from '../../build.mjs';
import { DATA } from '../sample.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [FILM, OUT, ...STILLS] = process.argv.slice(2), HERE = fileURLToPath(new URL('./', import.meta.url)), FPS = 30, T = 15; mkdirSync(OUT, { recursive: true });
const PAGES = {
  plan: { m: ['lilac', 'm202703'], d: ['lilac', 'd20270316'], w: ['lilac', 'w21'], n: ['night', 'w21'] },
  inside: { h: ['lilac', 'home'], g: ['lilac', 'goals'], v: ['lilac', 'vision'], m: ['lilac', 'm202703'], hb: ['lilac', 'm202703-habits'], b: ['lilac', 'm202703-budget'], l: ['lilac', 'life'], t: ['lilac', 'tra1'], n: ['night', 'home'], r: ['rose', 'home'] }
}[FILM];

// everything over http, so the player may look inside the pages
const HAND = `<style>@font-face{font-family:Hand;src:url(/f${HERE}../fonts/patrick-hand-latin-400-normal.woff2)}html,body{margin:0;overflow:hidden}
#tapdot{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;opacity:0;z-index:99;pointer-events:none;border:3.5px solid rgba(196,86,123,.95);background:rgba(196,86,123,.22)}</style></head>`;
const docs = Object.fromEntries(Object.entries(PAGES).map(([k, [t, id]]) => [k, pageHtml(t, 'L', id).replace('</head>', HAND).replaceAll('file:///', '/f/')]));
const MIME = { png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(shell); } const p = /^\/p\/(\w+)$/.exec(u); if (p) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(docs[p[1]]); }
  const f = u.startsWith('/f/') ? u.slice(2) : ''; if (!f || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(f)); });
const shell = `<!doctype html><meta charset="utf-8"><style>*{margin:0;padding:0}body{width:1080px;height:810px;overflow:hidden;position:relative;background:#000}iframe{position:absolute;left:0;top:0;width:1080px;height:810px;border:0}</style>${Object.keys(PAGES).map((k) => `<iframe id="${k}" name="${k}" src="/p/${k}"></iframe>`).join('')}`;

// ---------- the player (runs in the browser) ----------
function player(FILM) {
  const cl = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - Math.pow(1 - cl(x), 3), back = (x) => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const FR = {}, P = {}; document.querySelectorAll('iframe').forEach((f) => { FR[f.id] = f; const D = f.contentDocument, tap = D.createElement('div'); tap.id = 'tapdot'; D.querySelector('section.pg').append(tap);
    const ov = [...D.querySelector('section.pg').children].find((e) => e.style.zIndex === '40'), it = ov ? [...ov.children] : [];
    P[f.id] = { D, tap, all: it, stk: it.filter((e) => e.querySelector('img')), txt: it.filter((e) => /Hand/.test(e.style.font) && e.textContent), ticks: it.filter((e) => e.querySelector('svg path[stroke-width="3"]')) }; const s = new Set([...P[f.id].stk, ...P[f.id].txt, ...P[f.id].ticks]); P[f.id].fill = it.filter((e) => !s.has(e)); });
  const SHOW = [], WRITES = [], FADES = [], POPS = [], GROW = [], TAPS = [], WAY = [], WIPES = [], SETS = [];
  const at = (e, fx = .5, fy = .5) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width * fx, y: r.y + r.height * fy }; };
  const T = (k, s) => { const e = P[k].txt.find((x) => x.textContent.startsWith(s)); if (!e) throw new Error('no text ' + s); return e; };
  const link = (k, id, n = 0) => { const e = [...P[k].D.querySelectorAll(`a[href="#${id}"]`)][n]; if (!e) throw new Error('no link ' + id); return at(e); };
  const way = (t, p, lift) => WAY.push({ t, x: p.x, y: p.y, lift, w: 0 }), AWAY = { x: 1190, y: 720 };
  const off = (t, k = 0) => { const p = WAY[WAY.length - 1]; way(t + .42, { x: Math.min(1190, p.x + 330), y: p.y + 330 }, 4.6); }, come = (a, b, p) => { way(a, { x: Math.min(1190, p.x + 330), y: p.y + 330 }, 4.6); way(b, p, 1); };   // the pen leaves the page, so nothing hides what fills in
  const move = (a, b, p) => { way(a, WAY.length ? WAY[WAY.length - 1] : p, 1); way(b, p, 1); };
  const tap = (t, p, k, to) => { way(t - .08, p, 1); way(t, p, 0); way(t + .1, p, 1); TAPS.push({ t, p, k }); if (to) SHOW.push([t + .1, to]); };
  const poke = (t, p, k) => { way(t - .06, p, .7); way(t, p, 0); way(t + .06, p, .7); TAPS.push({ t, p, k, s: 1 }); };
  const write = (e, a, b) => { WRITES.push({ e, a, b }); const q = e.firstElementChild, s = at(q, 0, .62), z = at(q, 1, .62); way(a - .04, s, .6); way(a, s, 0); WAY[WAY.length - 1].w = Math.max(3, Math.round(e.textContent.length * .8)); way(b, z, 0); way(b + .08, z, .8); };
  const fade = (l, t, d = .05) => l.forEach((e, i) => FADES.push({ e, t: t + i * d }));
  const pop = (l, t, d = .06) => l.forEach((e, i) => POPS.push({ e, t: t + i * d, r: /rotate\(([-\d.]+)deg/.exec(e.style.transform)?.[1] || 0 }));
  const byX = (l) => [...l].sort((a, b) => (at(a).x + at(a).y * .35) - (at(b).x + at(b).y * .35)), byY = (l) => [...l].sort((a, b) => (at(a).y + at(a).x * .2) - (at(b).y + at(b).x * .2));
  const wave = (k, t, d, skip = []) => { const l = byX(P[k].all.filter((e) => !skip.includes(e) && !P[k].stk.includes(e))), x0 = l.length ? at(l[0]).x + at(l[0]).y * .35 : 0, x1 = l.length ? at(l[l.length - 1]).x + at(l[l.length - 1]).y * .35 : 1; l.forEach((e) => FADES.push({ e, t: t + d * ((at(e).x + at(e).y * .35 - x0) / (x1 - x0)) })); };
  const wipe = (k, t, p, d = .95) => WIPES.push({ k, t, p, d }); const res = {};

  if (FILM === 'plan') {
    const m = P.m, d = P.d, w = P.w; SHOW.push([0, 'm']);
    // the stickers from the wall and the shelf land on the month, the rest follow
    const N = [237, 257, 285, 283, 272, 286, 240, 280], ord = [3, 5, 1, 2, 4, 0, 6, 7]; const pick = N.map((n) => m.stk.find((e) => new RegExp('/' + n + '[^/]*$').test(decodeURIComponent(e.querySelector('img').src)))); res.land = []; res.spot = [];
    pick.forEach((e, i) => { const t = 1.95 + ord.indexOf(i) * .17, r = e.getBoundingClientRect(); res.land.push(t); res.spot.push({ x: r.x + r.width / 2, y: r.y + r.height / 2, h: r.height }); POPS.push({ e, t: t - .02, r: 0, land: 1 }); });
    pop(byX(m.stk.filter((e) => !pick.includes(e))), 2.5, .075);
    const c16 = link('m', 'd20270316'); way(0, AWAY, 5); way(3.3, AWAY, 5); way(3.98, c16, 1); tap(4.2, c16, 'm', 'd');
    // the day page, written live
    const t1 = T('d', 'Finish the project'), s1 = T('d', 'Morning walk'), s2 = T('d', 'Breakfast'), sched = d.txt.filter((e) => at(e).x < 330), others = sched.filter((e) => e !== s1 && e !== s2);
    move(4.36, 4.62, at(t1, 0, .62)); write(t1, 4.68, 5.3); fade([T('d', "Buy Mum"), T('d', 'Move for')], 5.3, .16);
    move(5.38, 5.62, at(s1, 0, .62)); write(s1, 5.68, 6.05); move(6.13, 6.18, at(s2, 0, .62)); write(s2, 6.24, 6.72); fade(others, 6.35, .075);
    const todo = d.txt.filter((e) => /^(Reply|Book train|Water the|Pick up|Order the|Fold|Text Lina|Charge)/.test(e.textContent)); fade(todo, 5.75, .07);
    d.ticks.slice(0, 3).forEach((e, i) => { const p = at(e), t = 7.05 + i * .24; if (!i) move(6.8, 6.98, p); else way(t - .12, p, .8); poke(t, p, 'd'); GROW.push({ e, t }); });
    const dr = [...d.D.querySelectorAll('.drops svg')]; dr.slice(0, 6).forEach((e, i) => { const p = at(e), t = 7.86 + i * .11; if (!i) move(7.62, 7.8, p); poke(t, p, 'd'); SETS.push({ e, t, p: { fill: e.style.fill, color: e.style.color } }); });
    const done = new Set([t1, s1, s2, ...others, ...todo, T('d', 'Buy Mum'), T('d', 'Move for'), ...d.ticks, ...d.stk]); fade(byY(d.all.filter((e) => !done.has(e))), 6.9, .09); pop(byX(d.stk), 6.7, .2);
    // the week, then the evening
    const w12 = link('d', 'w21'); move(8.52, 8.78, w12); tap(8.92, w12, 'd', 'w'); wave('w', 9.05, 1.0); pop(byX(w.stk), 9.3, .1); way(9.7, AWAY, 5); wipe('n', 11.05, { x: 640, y: 420 });
  } else {
    const g = P.g; SHOW.push([0, 'h']); const a = link('h', 'goals'); way(0, { x: 900, y: 640 }, 2.6); way(.75, a, 1); tap(.95, a, 'h', 'g');
    const bars = g.fill; bars.forEach((e, i) => GROW.push({ e, t: 1.45 + i * .11, w: 1 })); fade(byX(g.txt.filter((e) => !/%/.test(e.textContent))), 1.12, .045); pop(g.txt.filter((e) => /%/.test(e.textContent)), 1.75, .11); pop(byX(g.stk), 1.6, .11);
    const v = link('g', 'vision'); off(1.05); come(2.4, 2.8, v); tap(2.98, v, 'g', 'v'); const vf = P.v.fill, vs = P.v.stk; P.v.all.forEach((e) => { const p = at(e), col = Math.floor(p.x / 240), row = p.y > 440 ? 1 : 0; POPS.push({ e, t: 3.12 + col * .13 + row * .2 + (vs.includes(e) ? .3 : vf.includes(e) ? 0 : .16), r: /rotate\(([-\d.]+)deg/.exec(e.style.transform)?.[1] || 0, big: vf.includes(e) }); });
    const mar = link('v', 'm202703'); off(3.08); come(4.3, 4.7, mar); tap(4.86, mar, 'v', 'm'); const hb = link('m', 'm202703-habits'); move(5.05, 5.3, hb); tap(5.46, hb, 'm', 'hb');
    const H = P.hb, dots = byX(H.fill); fade(H.txt.filter((e) => at(e).y < 560), 5.6, .03); dots.forEach((e) => POPS.push({ e, t: 5.7 + (at(e).x - 240) / 730 * 1.15 + at(e).y / 4000, r: 0 })); fade(H.txt.filter((e) => at(e).y >= 560), 6.7, .15); pop(H.stk, 6.85);
    const bu = link('hb', 'm202703-budget'); off(5.56); come(6.85, 7.25, bu); tap(7.42, bu, 'hb', 'b'); wave('b', 7.55, 1.15); pop(P.b.stk, 8.5, .15);
    const li = link('b', 'life'); off(7.52); come(8.45, 8.85, li); tap(9.02, li, 'b', 'l'); const tr = link('l', 'tra1'); move(9.2, 9.45, tr); tap(9.62, tr, 'l', 't'); wave('t', 9.72, .55); pop(byX(P.t.stk), 9.95, .1);
    const ho = link('t', 'home'); off(9.72); come(10.3, 10.65, ho); tap(10.82, ho, 't', 'h'); way(11.4, AWAY, 5); wipe('n', 11.35, { x: 150, y: 200 }, .85); wipe('r', 12.2, { x: 150, y: 200 }, .85);
  }
  WAY.sort((a, b) => a.t - b.t);
  window.render = (t) => {
    const sig = []; let cur = SHOW[0][1], since = -9; for (const [a, k] of SHOW) if (t >= a) { cur = k; since = a; }
    const top = WIPES.filter((w) => t >= w.t).map((w) => w.k); for (const k in FR) { const on = k === cur || top.includes(k); FR[k].style.visibility = on ? 'visible' : 'hidden'; FR[k].style.zIndex = k === cur ? 1 : 2 + top.indexOf(k); } sig.push(cur, top.join());
    const f = cl((t - since) / .2), s = out(f); FR[cur].style.filter = since > 0 && f < 1 ? `brightness(${1 + .06 * (1 - s)})` : ''; sig.push(since > 0 ? f.toFixed(2) : 1);
    const vis = (e) => [cur, ...top].some((k) => P[k].D === e.ownerDocument);
    for (const w of WRITES) if (vis(w.e)) { const u = cl((t - w.a) / (w.b - w.a)); w.e.style.clipPath = u >= 1 ? 'none' : `inset(-12px ${(1 - u) * 100}% -12px -8px)`; sig.push(u.toFixed(3)); }
    for (const x of FADES) if (vis(x.e)) { const u = cl((t - x.t) / .22); x.e.style.opacity = u; x.e.style.translate = `0 ${(1 - out(u)) * 7}px`; sig.push(u.toFixed(2)); }
    for (const x of POPS) if (vis(x.e)) { const u = cl((t - x.t) / (x.land ? .3 : .36)); x.e.style.opacity = x.land ? (t >= x.t ? 1 : 0) : cl(u * 4); x.e.style.scale = x.land ? 1 + .32 * Math.sin(Math.PI * u) * (1 - u) : x.big ? 1.18 - .18 * back(u) : Math.max(0, back(u)); sig.push(u.toFixed(2)); }
    for (const x of GROW) if (vis(x.e)) { const u = out((t - x.t) / (x.w ? .7 : .2)); x.e.style.clipPath = u >= 1 ? 'none' : `inset(-8px ${(1 - u) * 100}% -8px -4px)`; sig.push(u.toFixed(2)); }
    for (const x of SETS) if (vis(x.e)) { const on = t >= x.t; for (const k in x.p) x.e.style[k] = on ? x.p[k] : ''; sig.push(on); }
    for (const w of WIPES) if (t >= w.t) { const u = out((t - w.t) / w.d); FR[w.k].style.clipPath = u >= 1 ? 'none' : `circle(${u * 1250}px at ${w.p.x}px ${w.p.y}px)`; sig.push(u.toFixed(3)); }
    for (const k in P) P[k].tap.style.opacity = 0; for (const k of TAPS) { const u = (t - k.t) / (k.s ? .26 : .4); if (u >= 0 && u <= 1) { const e = P[P[k.k].D === P[cur].D ? k.k : cur].tap; e.style.left = k.p.x + 'px'; e.style.top = k.p.y + 'px'; e.style.opacity = (1 - u) * (k.s ? .7 : 1); e.style.transform = `scale(${(k.s ? .25 : .4) + out(u) * (k.s ? .5 : 1)})`; sig.push(k.t + ':' + u.toFixed(2)); } }
    return sig.join('|');
  };
  window.render(0); return { way: WAY, ...res };
}

await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, web = (o) => JSON.parse(JSON.stringify(o).replaceAll('file:///', '/f/'));
const b = await chromium.launch();
const open = async () => {
  const p = await b.newPage({ viewport: { width: 1080, height: 810 }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.error('PAGE', e.message)); await p.goto(url, { waitUntil: 'networkidle' });
  for (const [k, [t, id]] of Object.entries(PAGES)) { const f = p.frame({ name: k }); await f.evaluate(() => Promise.all([document.fonts.load('20px Hand'), document.fonts.ready])); await f.evaluate(fillVec, vecColors(THEMES[t])); if (DATA[id]) { const tight = await f.evaluate(runtime, { T: THEMES[t], stk: web(STK[t]), photos: web(PHOTOS), seed: 4711, data: { fn: `return (${DATA[id].toString()})(h,d)`, d: { o: 'L', t } } }); if (tight.length) console.log(k, 'tight', JSON.stringify(tight)); } }
  await p.waitForLoadState('networkidle'); const track = await p.evaluate(player, FILM); return { p, track };
};
if (STILLS.length) { const { p } = await open(); for (const t of STILLS) { await p.evaluate((x) => window.render(x), +t); await p.screenshot({ path: `${OUT}/s-${(+t).toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); } }
else {
  // first find out which frames change anything, then photograph them in three windows at once
  const W = await Promise.all([open(), open(), open()]), idx = [], jobs = []; let last = null;
  for (let i = 0; i < T * FPS; i++) { const s = await W[0].p.evaluate((x) => window.render(x), (i + .5) / FPS); if (s !== last) { last = s; jobs.push(i); } idx.push(jobs.length - 1); }
  let next = 0; await Promise.all(W.map(async ({ p }) => { for (let n; (n = next++) < jobs.length;) { await p.evaluate((x) => window.render(x), (jobs[n] + .5) / FPS); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 93 }); } }));
  writeFileSync(`${OUT}/track.json`, JSON.stringify({ ...W[0].track, idx, n: jobs.length })); console.log(FILM, 'screens', jobs.length);
}
await b.close(); srv.close();
