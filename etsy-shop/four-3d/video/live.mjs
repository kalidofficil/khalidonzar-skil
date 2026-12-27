// What happens on the screen in the films of the ADHD Budget app (the real app, tapped live) and the ADHD Digital Planner (its real pages, written on by hand).
//   node live.mjs <safe|calm|links|write> <assets> <out> [still times...]      -> one JPG per changed frame plus track.json
// The player (taps, timing, scrolling) is the one of ../../money-3d/video/screen.mjs.
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), [FILM, A, OUT, ...STILLS] = process.argv.slice(2), FPS = 30, T = 15, APPF = FILM === 'safe' || FILM === 'calm'; mkdirSync(OUT, { recursive: true });
const src = readFileSync(fileURLToPath(new URL('../../money-3d/video/screen.mjs', import.meta.url)), 'utf8'), a0 = src.indexOf('function player('), PLAYER = src.slice(a0, src.indexOf('// ---------- the spreadsheet: its own pages')).replaceAll('#A34C66', APPF ? '#E2603A' : '#D93A78').replaceAll('rgba(163,76,102,.25)', APPF ? 'rgba(226,96,58,.25)' : 'rgba(217,58,120,.22)');

// ---------- the app ----------
function app({ film }) {
  const F = window.film, { $, $$, ev, go, tween, io, mid, res, press } = F, root = document.scrollingElement;
  const vis = (q) => $$(q).find((e) => e.getBoundingClientRect().width), route = (r) => () => { location.hash = '#/' + r; return F.wait(70).then(() => { root.scrollTop = 0; }); };
  const scroll = (a, b, y) => { let y0 = 0, y1 = 0; ev(a, () => { y0 = root.scrollTop; y1 = typeof y === 'function' ? y() : y; }); tween(a + .001, b, (u) => { root.scrollTop = y0 + (y1 - y0) * io(u); return root.scrollTop.toFixed(1); }); }, hush = () => $$('.toast').forEach((e) => e.remove()), key = (k) => `.key[data-k="${k}"]`;
  const tap = (a, b, q, f) => go(a, b, mid(typeof q === 'function' ? q : () => vis(q)), async () => { if (f) await f(); else (typeof q === 'function' ? q() : vis(q)).click(); await F.wait(40); }), tabq = (s) => () => $$('#tabbar a').find((e) => e.textContent.trim() === s), chip = (s) => () => $$('.tabs a').find((e) => e.textContent.trim() === s);
  if (film === 'safe') {
    tap(2.75, 3.1, '.fab'); [['1', 3.6], ['2', 3.85], ['.', 4.05], ['4', 4.25], ['0', 4.45]].forEach(([k, t]) => tap(t - .16, t - .04, key(k))); tap(4.7, 4.95, () => $$('.cat')[0]); tap(5.2, 5.45, '[data-act="ql-save"]'); ev(5.62, hush);
    const row = (i) => () => $$('.card .row').filter((e) => e.querySelector('button.check, .check[data-act], [data-act*=paid], [data-act*=pay]')).map((e) => e.querySelector('button.check, .check[data-act], [data-act*=paid], [data-act*=pay]'))[i];
    tap(6.75, 7.05, row(0)); ev(7.4, hush); tap(9.25, 9.55, tabq('More'), route('more/jar')); tap(11.55, 11.85, tabq('Home'), route('home')); let first; ev(-1, () => { first = $('#main, main').innerHTML; }); ev(13.75, () => { $('#main, main').innerHTML = first; });      // the film ends as it began
  } else {
    tap(1.35, 1.7, tabq('Spend'), route('spend/park')); tap(3.0, 3.35, () => $$('[data-act="park-decide"][data-v="let-go"]')[0]); ev(4.3, hush);
    tap(4.35, 4.65, tabq('Plan'), route('plan/bills')); scroll(5.1, 5.7, 190); tap(6.35, 6.65, chip('Subscriptions')); ev(6.75, () => { root.scrollTop = 0; }); const can = () => $$('.row').filter((e) => /Gym/.test(e.textContent)).map((e) => [...e.querySelectorAll('button')].find((b) => /Cancel/.test(b.textContent)))[0];
    scroll(7.0, 7.4, 60); tap(7.5, 7.85, can); ev(8.5, hush); scroll(8.1, 8.45, 0); tap(8.6, 8.9, tabq('Goals'), route('goals/debt')); scroll(9.5, 10.0, 60);
    const look = (t, m) => () => { document.documentElement.dataset.theme = t; document.documentElement.dataset.mode = m; }; ev(10.65, route('home')); ev(10.95, look('sage', 'dark')); ev(11.55, look('lavender', 'dark')); ev(12.05, look('midnight', 'dark')); ev(12.55, look('peach', 'dark')); ev(13.05, look('peach', 'light')); ev(13.55, look('sage', 'light')); }
}
const b = await chromium.launch(); let srv, open;
if (APPF) {
  const APP = fileURLToPath(new URL('../../adhd-budget-app/', import.meta.url)), { serve } = await import(APP + 'scripts/serve.js'), port = FILM === 'safe' ? 5511 : 5512, cwd = process.cwd(), out = OUT.startsWith('/') ? OUT : cwd + '/' + OUT; process.chdir(APP); srv = await serve('src', port); process.chdir(cwd);
  open = async () => { const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }); p.on('pageerror', (e) => console.error('PAGE', e.message)); await p.goto(`http://localhost:${port}/index.html?shots=1&theme=sage&mode=light&screen=home`); await p.waitForSelector('html[data-ready]', { state: 'attached' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.evaluate(`(${PLAYER.replace(/^function player/, 'function')})(${JSON.stringify({ film: 'x', phone: true })})`); await p.evaluate(app, { film: FILM }); const track = await p.evaluate(() => window.start()); await p.waitForTimeout(150); return { p, track }; };
} else {
  const { buildHtml } = await import(fileURLToPath(new URL('../../adhd-digital-planner-2027/build.mjs', import.meta.url))), M = await import(fileURLToPath(new URL('../../adhd-digital-planner-2027/make_photos.mjs', import.meta.url))), { TAB, FILL } = await import('../planner-fill.mjs'), { planner } = await import('./planner-film.mjs'), INK = '#33264F';
  const css = `${M.FONTS}:root{--hw:${INK}}.hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${INK};margin-left:10px;white-space:nowrap}body{margin:0;overflow:hidden}section{display:none!important}section.cur{display:block!important;position:fixed!important;left:0;top:0;margin:0!important}</style>`, file = `${OUT}/_page.html`;
  writeFileSync(file, buildHtml('rose', 'dated-mon').html.replace('</style>', () => css));
  open = async () => {
    const p = await b.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 1.8 }); p.on('pageerror', (e) => console.error('PAGE', e.message)); await p.goto('file://' + file); await p.addScriptTag({ content: M.HW_JS + TAB }); await p.evaluate(() => document.fonts.ready);
    for (const n of FILM === 'links' ? ['day', 'week', 'month', 'habits', 'energy', 'meals', 'projects'] : ['day', 'dopamine']) await p.evaluate(FILL[n][1]);
    const ids = await p.evaluate(([wk, d]) => { const s = (q) => { const e = document.querySelector(q).closest('section'); if (!e.id) e.id = 'sec-' + q.replace(/\W/g, ''); return e.id; }; return { day: d, dayS: s(d), weekS: s(wk), monthS: s('#m-2027-3') }; }, [M.WEEK, M.DAY]);
    await p.evaluate(`(${PLAYER.replace(/^function player/, 'function')})(${JSON.stringify({ film: 'x', phone: true })})`); await p.evaluate(planner, { film: FILM, ids, dir: `file://${A}/pages/` }); const track = await p.evaluate(() => window.start()); await p.waitForTimeout(200); return { p, track }; };
}
const step = (p, t) => p.evaluate((x) => window.render(x), t), { p, track } = await open();
if (STILLS.length) { let i = 0; for (const t of STILLS.map(Number)) { for (; i / FPS < t; i++) await step(p, (i + .5) / FPS); await p.screenshot({ path: `${OUT}/s-${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); } }
else { const idx = []; let last = null, n = 0; for (let i = 0; i < T * FPS; i++) { const s = await step(p, (i + .5) / FPS); if (s !== last) { last = s; await p.screenshot({ path: `${OUT}/${n++}.jpg`, type: 'jpeg', quality: 93 }); } idx.push(n - 1); } writeFileSync(`${OUT}/track.json`, JSON.stringify({ ...track, idx, n })); console.log(FILM, 'screens', n); }
await b.close(); srv?.close();
