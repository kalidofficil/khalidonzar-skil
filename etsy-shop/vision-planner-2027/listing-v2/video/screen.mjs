// What happens on the screen: the real app (../../dist/index.html), clicked, typed in and flipped, frame by frame.
//   node screen.mjs <dream|phone> <assets-dir> <out-dir> [still times...]
// Writes one JPG per changed frame plus track.json (which picture belongs to which frame, where and when the prints land).
import { createRequire } from 'node:module'; import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { DATE, plan } from '../state.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const [FILM, A, OUT, ...STILLS] = process.argv.slice(2), HERE = fileURLToPath(new URL('./', import.meta.url)), FPS = 30, T = 15; mkdirSync(OUT, { recursive: true });
const pic = (k) => { const own = `${A}/dream/${k}.jpg`; return 'data:image/jpeg;base64,' + readFileSync(existsSync(own) ? own : `${HERE}../../src/photos/${k}.jpg`).toString('base64'); }, pics = Object.fromEntries(['travel', 'morning', 'books', 'camera', 'home', 'flowers', 'desk'].map((k) => [k, pic(k)]));

function player({ film, pics }) {   // runs in the page
  const Q = window.__qw, S = Q.state(), cl = (x) => Math.max(0, Math.min(1, x)), io = (u) => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, out = (u) => 1 - Math.pow(1 - cl(u), 3), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const css = document.createElement('style'); css.textContent = `*{transition:none!important;caret-color:transparent!important;scrollbar-width:none!important;scroll-behavior:auto!important}.toast{transform:none!important;translate:-50% var(--ty,-90px)}#ptr{position:fixed;left:0;top:0;z-index:200;pointer-events:none;width:40px;height:40px}#rip{position:fixed;z-index:199;pointer-events:none;border-radius:50%;border:4px solid var(--accent);background:color-mix(in srgb,var(--accent) 25%,transparent);opacity:0}`; document.head.append(css);
  const ptr = document.createElement('div'), rip = document.createElement('div'); ptr.id = 'ptr'; rip.id = 'rip'; ptr.innerHTML = '<svg viewBox="0 0 24 24" width="40" height="40" style="filter:drop-shadow(0 3px 4px rgba(60,10,40,.35))"><path d="M4 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.3z" fill="#2b0e20" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'; document.body.append(ptr, rip);
  window.scrollTo = () => {}; const EV = [], WAY = [], CLICKS = [], TOAST = [], FLIPS = [], POP = [], SCROLL = [[0, 0]], TYPE = []; let done = 0, flip = null, sig0 = 0, sizeK = film === 'phone' ? 58 : 66;
  const mid = (q, fx = .5, fy = .5) => () => { const e = typeof q === 'function' ? q() : $(q); const r = e.getBoundingClientRect(); return { x: r.x + r.width * fx, y: r.y + r.height * fy }; };
  const step = (s) => () => $$('.ck').find((e) => (e.closest('.step,.st').querySelector('.tt').value ?? e.closest('.step,.st').querySelector('.tt').textContent).startsWith(s));
  const ev = (t, f) => EV.push([t, f]), say = (t, s) => TOAST.push([t, s]);
  // the pointer: where it goes is measured on the real page when it sets off
  const move = (a, b, target) => ev(a, () => { const p = target(); WAY.push({ a, b, p }); });
  const click = (t, target, f) => { ev(t, () => { const p = target ? target() : WAY[WAY.length - 1].p; CLICKS.push([t, p]); }); ev(t + .07, f); };
  const press = (q) => () => { const e = typeof q === 'function' ? q() : $(q); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  const nav = (k) => `.nav [data-go=${k}]`, turn = (t, f, d = .8) => { ev(t, () => { window.__qwManual = true; f(); flip = { t, d, h: window.__qwFlip }; }); ev(t + d, () => { flip.h.end(); flip = null; }); };
  const go = (a, b, k) => { move(a, b, mid(nav(k))); ev(b + .05, () => CLICKS.push([b + .05, WAY[WAY.length - 1].p])); };
  const log = (from, to) => { for (let d = new Date(from + 'T12:00'); d <= new Date(to + 'T12:00'); d.setDate(d.getDate() + 1)) { const k = d.toISOString().slice(0, 10); r = (r * 16807) % 2147483647; if (r / 2147483647 < .88) S.log[k] = { show: true, note: '' }; } }; let r = 99;
  const year = (t0, t1) => { const n = 26, a = +new Date('2027-05-21T12:00'), z = +new Date('2027-12-31T12:00'); for (let i = 0; i < n; i++) ev(t0 + (t1 - t0) * i / n, () => { log(new Date(a + (z - a) * i / n).toISOString().slice(0, 10), new Date(a + (z - a) * (i + 1) / n).toISOString().slice(0, 10)); Q.paint(); }); };
  const theme = (t, k) => ev(t, () => { S.theme = k; Q.paint(); }); const res = {};
  if (film === 'dream') {
    // the board starts with the app's own drawings; the prints from the wall take their places
    const P = ['travel', 'morning', 'books', 'camera', 'home', 'flowers'], ord = [0, 3, 1, 4, 5, 2]; S.board = ['travel', 'calm', 'books', 'desk', 'home', 'bake']; Q.paint(); res.land = []; res.spot = [];
    P.forEach((k, i) => { const t = 2.0 + ord[i] * .2, q = $$('.tile')[i].getBoundingClientRect(); res.land.push(t); res.spot.push({ x: q.x + q.width / 2, y: q.y + q.height / 2, w: q.width, h: q.height }); ev(t, () => { S.board[i] = pics[k]; Q.paint(); }); POP.push([t, () => $$('.tile')[i]]); });
    WAY.push({ a: -1, b: -.5, p: { x: 1010, y: 700 } }); say(3.05, 'Picture saved');
    move(3.35, 3.9, mid('.gl[data-goal="3"]', .3)); click(3.98, null, () => {}); turn(4.05, () => Q.go('goal', { goal: 3 }));
    move(4.95, 5.4, mid(step('Compare'))); click(5.48, null, press(step('Compare'))); say(5.56, 'Nice. One small step done.');
    go(6.0, 6.45, 'today'); turn(6.55, () => Q.go('today'));
    move(7.4, 7.72, mid(step('Read 20'))); click(7.8, null, press(step('Read 20'))); say(7.88, 'Nice. One small step done.'); move(8.0, 8.24, mid(step('Take 5'))); click(8.32, null, press(step('Take 5')));
    go(8.62, 9.0, 'year'); turn(9.1, () => Q.go('year')); year(9.75, 10.95);
    go(10.85, 11.2, 'vision'); turn(11.3, () => Q.go('vision'), .7); move(11.75, 12.0, mid('.nav .sw')); [[12.08, 'sage'], [12.5, 'berry'], [12.92, 'night'], [13.62, 'blush'], [13.86, 'rose']].forEach(([t, k], i) => { if (i < 3) click(t - .07, null, () => {}); theme(t, k); }); move(13.2, 13.9, () => ({ x: 1010, y: 700 }));
  } else {
    const wk = () => $$('.kicker').find((e) => e.textContent === 'This week').closest('.page'); const to = (t0, t1, q, off = 14) => ev(t0, () => { const y = typeof q === 'number' ? q : q().getBoundingClientRect().top + document.documentElement.scrollTop - off; SCROLL.push([t0, SCROLL[SCROLL.length - 1][2] ?? 0, y, t1]); });
    WAY.push({ a: -1, b: -.5, p: { x: 330, y: 700 } }); [['Read 20', 1.95], ['Take 5', 2.75], ['Compare', 3.55]].forEach(([s, t], i) => { move(t - .5, t - .08, mid(step(s))); click(t, null, press(step(s))); if (i === 0) say(t + .08, 'Nice. One small step done.'); if (i === 2) say(t + .08, 'Nice. One small step done.'); }); res.tick = [1.95, 2.75, 3.55];
    to(4.25, 5.0, wk); move(4.9, 5.2, mid('textarea', .2, .3)); click(5.25, null, () => {}); TYPE.push([5.35, 6.35, 'textarea', 'call Mum about Sunday\nnew film for the camera\nbook club snacks']); ev(6.35, () => { S.log['2027-05-20'] = { ...(S.log['2027-05-20'] || {}), dump: 'call Mum about Sunday\nnew film for the camera\nbook club snacks' }; Q.paint(); }); move(6.4, 6.7, mid('[data-mood="3"]')); click(6.78, null, press('[data-mood="3"]'));
    const view = (a, b, k) => { go(a, b, k); ev(b + .13, () => { Q.go(k); SCROLL.push([b + .13, 0, 0, b + .14]); }); };
    view(6.98, 7.25, 'vision'); to(8.0, 9.0, () => $$('.page')[1], 330); view(8.95, 9.25, 'goals'); to(9.5, 10.1, 330); view(10.05, 10.35, 'year'); ev(10.5, () => SCROLL.push([10.5, 0, $$('.page')[1].getBoundingClientRect().top + document.documentElement.scrollTop - 14, 11.0])); year(10.95, 11.95);
    view(11.75, 12.05, 'vision'); move(12.1, 12.28, mid('.nav .sw')); [[12.35, 'sage'], [12.76, 'berry'], [13.17, 'night'], [13.76, 'blush'], [13.98, 'rose']].forEach(([t, k], i) => { if (i < 3) click(t - .07, null, () => {}); theme(t, k); }); move(13.4, 14, () => ({ x: 330, y: 700 }));
  }
  EV.sort((a, b) => a[0] - b[0]);
  window.render = (t) => {
    while (done < EV.length && EV[done][0] <= t) { EV[done][1](); done++; }
    const sig = [done]; if (flip) { const k = io((t - flip.t) / flip.d); flip.h.set(k); sig.push('f' + k.toFixed(3)); }
    for (const [a, b, q, s] of TYPE) if (t >= a && t < b) { const e = $(q), n = Math.round(s.length * (t - a) / (b - a)); if (e) e.value = s.slice(0, n); sig.push(n); }
    const sc = SCROLL.filter((s) => t >= s[0]).pop(); if (sc && sc.length > 2) { const y = sc[1] + (sc[2] - sc[1]) * io((t - sc[0]) / (sc[3] - sc[0])); document.documentElement.scrollTop = y; sig.push(y.toFixed(1)); } else document.documentElement.scrollTop = 0;
    for (const [a, q] of POP) { const u = cl((t - a) / .4), e = q(); if (t >= a && u < 1 && e) { e.style.scale = 1 + .14 * Math.sin(Math.PI * u) * (1 - u); e.style.zIndex = 5; sig.push(u.toFixed(2)); } else if (e) e.style.scale = 1; }
    const to = TOAST.filter((x) => t >= x[0] && t < x[0] + 1.15).pop(), T = $('#toast'); let ty = -90; if (to) { T.textContent = to[1]; ty = -90 + 90 * Math.min(out((t - to[0]) / .3), out((to[0] + 1.15 - t) / .25)); } T.style.setProperty('--ty', ty + 'px'); sig.push(ty.toFixed(0));
    const w = WAY.filter((x) => t >= x.a), c = w[w.length - 1], p0 = w.length > 1 ? w[w.length - 2].p : c.p, u = io((t - c.a) / (c.b - c.a)), bow = Math.sin(Math.PI * u) * Math.min(60, Math.hypot(c.p.x - p0.x, c.p.y - p0.y) * .1), p = { x: p0.x + (c.p.x - p0.x) * u + bow, y: p0.y + (c.p.y - p0.y) * u - bow * .4 };
    const k = CLICKS.filter((x) => t >= x[0]).pop(), v = k ? (t - k[0]) / .42 : 9; ptr.style.display = film === 'phone' ? 'none' : ''; ptr.style.transform = `translate(${p.x - 6}px,${p.y - 4}px) scale(${v < .4 ? .86 : 1})`; ptr.style.transformOrigin = '6px 4px'; sig.push(p.x.toFixed(1), p.y.toFixed(1), v < .4);
    if (v >= 0 && v <= 1) { const z = sizeK * (.45 + out(v) * .75); rip.style.cssText = `width:${z}px;height:${z}px;left:${k[1].x - z / 2}px;top:${k[1].y - z / 2}px;opacity:${(1 - v) * .95}`; sig.push(v.toFixed(2)); } else rip.style.opacity = 0;
    if (film === 'phone') sig.splice(sig.indexOf(p.x.toFixed(1)), 2);
    return sig.join('|');
  };
  window.render(0); return res;
}
const b = await chromium.launch(), PHONE = FILM === 'phone', vp = PHONE ? { width: 390, height: 844 } : { width: 1306, height: 871 };
const open = async () => { const p = await b.newPage({ viewport: vp, deviceScaleFactor: PHONE ? 2.6 : 2 }); p.on('pageerror', (e) => console.error('PAGE', e.message)); await p.goto(`file://${HERE}../../dist/index.html?date=${DATE}`); await p.evaluate(plan, { pics, theme: 'rose', opts: PHONE ? { dump: '', line: 'Golden light on the walk home.' } : {} }); if (PHONE) await p.evaluate(() => { window.__qw.state().log['2027-05-20'].mood = undefined; window.scrollTo = () => {}; window.__qw.go('today'); }); await p.evaluate(() => document.fonts.ready); const track = await p.evaluate(player, { film: FILM, pics }); await p.waitForTimeout(200); return { p, track }; };
if (STILLS.length) { const { p } = await open(); for (const t of STILLS) { await p.evaluate((x) => window.render(x), +t); await p.screenshot({ path: `${OUT}/s-${(+t).toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); } }
else {
  // first find out which frames change anything, then photograph them in three windows at once
  const probe = await open(), idx = [], jobs = []; let last = null; for (let i = 0; i < T * FPS; i++) { const s = await probe.p.evaluate((x) => window.render(x), (i + .5) / FPS); if (s !== last) { last = s; jobs.push(i); } idx.push(jobs.length - 1); } await probe.p.close();
  let next = 0; const W = await Promise.all([open(), open(), open()]); await Promise.all(W.map(async ({ p }) => { for (let n; (n = next++) < jobs.length;) { await p.evaluate((x) => window.render(x), (jobs[n] + .5) / FPS); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 93 }); } }));
  writeFileSync(`${OUT}/track.json`, JSON.stringify({ ...probe.track, idx, n: jobs.length })); console.log(FILM, 'screens', jobs.length);
}
await b.close();
