// What happens on the screen in the four films, frame by frame: the real spreadsheet pages and the real app, clicked and typed in.
//   node screen.mjs <line|year|safe|pocket> <assets> <out> [still times...]
// Writes one JPG per changed frame plus track.json (which picture belongs to which frame).
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), { serve, APP_DIR } = require('../../money-planner-app/delivery/app-shots.js');
const [FILM, A, OUT, ...STILLS] = process.argv.slice(2), FPS = 30, T = 15, M = fileURLToPath(new URL('../../product-3/mockup-shots/', import.meta.url)); mkdirSync(OUT, { recursive: true });
const SHEET = FILM === 'line' || FILM === 'year', PHONE = FILM === 'pocket', META = JSON.parse(readFileSync(M + 'shots.json')), K = 'qwm-money-planner-v1';
const TABS = ['Start Here', 'Dashboard', 'Setup', 'Recurring', 'Schedule', 'Money Log', 'Accounts', 'Calendar', 'This Week', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Quarter', 'Year', 'Year by Category', '50-30-20', 'Savings Goals', 'Debt Payoff', 'Subscriptions', 'Net Worth'];

// ---------- the player: pointer, clicks, typing, scrolling (runs in the page) ----------
function player({ film, phone }) {
  const cl = (x) => Math.max(0, Math.min(1, x)), io = (u) => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, out = (u) => 1 - Math.pow(1 - cl(u), 3), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const css = document.createElement('style'); css.textContent = `*{transition:none!important;animation:none!important;caret-color:transparent!important;scrollbar-width:none!important;scroll-behavior:auto!important}::-webkit-scrollbar{display:none}#ptr{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;width:42px;height:42px}#rip{position:fixed;z-index:9998;pointer-events:none;border-radius:50%;border:4px solid ${phone || film === 'safe' ? '#A34C66' : '#1F6B4D'};background:${phone || film === 'safe' ? 'rgba(163,76,102,.25)' : 'rgba(31,107,77,.22)'};opacity:0}`; document.head.append(css);
  const ptr = document.createElement('div'), rip = document.createElement('div'); ptr.id = 'ptr'; rip.id = 'rip'; ptr.innerHTML = '<svg viewBox="0 0 24 24" width="42" height="42" style="filter:drop-shadow(0 3px 4px rgba(20,20,20,.35))"><path d="M4 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.3z" fill="#22201f" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'; document.body.append(ptr, rip);
  const EV = [], WAY = [], CLICKS = [], TWEEN = [], res = { marks: {} }, wait = (ms) => new Promise((r) => setTimeout(r, ms)); let done = 0;
  const mid = (q, fx = .5, fy = .5) => () => { const e = typeof q === 'function' ? q() : $(q); const r = e.getBoundingClientRect(); return { x: r.x + r.width * fx, y: r.y + r.height * fy }; };
  const ev = (t, f) => EV.push([t, f]), move = (a, b, target) => ev(a, () => { WAY.push({ a, b, p: target() }); }), click = (t, f) => { ev(t, () => { CLICKS.push([t, WAY[WAY.length - 1].p]); }); f && ev(t + .07, f); };
  const go = (a, b, target, f) => { move(a, b, target); click(b + .05, f); }, tween = (a, b, f) => TWEEN.push([a, b, f]), press = (q) => () => { const e = typeof q === 'function' ? q() : $(q); e.click(); };
  WAY.push({ a: -1, b: -.5, p: phone ? { x: 320, y: 700 } : { x: 980, y: 660 } });
  window.film = { cl, io, out, $, $$, mid, ev, move, click, go, tween, press, res, wait };
  window.render = async (t) => {
    let n = 0; while (done < EV.length && EV[done][0] <= t) { await EV[done][1](); await wait(12); done++; n = 1; }
    const sig = [done]; for (const [a, b, f] of TWEEN) { if (t < a) continue; const u = cl((t - a) / (b - a)); if (u < 1 || !f.end) { sig.push(f(u)); f.end = u >= 1; } }
    const w = WAY.filter((x) => t >= x.a), c = w[w.length - 1], p0 = w.length > 1 ? w[w.length - 2].p : c.p, u = io((t - c.a) / (c.b - c.a)), bow = Math.sin(Math.PI * u) * Math.min(60, Math.hypot(c.p.x - p0.x, c.p.y - p0.y) * .1), p = { x: p0.x + (c.p.x - p0.x) * u + bow, y: p0.y + (c.p.y - p0.y) * u - bow * .4 };
    const k = CLICKS.filter((x) => t >= x[0]).pop(), v = k ? (t - k[0]) / .42 : 9; ptr.style.display = phone ? 'none' : ''; ptr.style.transform = `translate(${p.x - 6}px,${p.y - 4}px) scale(${v < .4 ? .86 : 1})`; ptr.style.transformOrigin = '6px 4px'; if (!phone) sig.push(p.x.toFixed(1), p.y.toFixed(1), v < .4);
    if (v >= 0 && v <= 1) { const z = (phone ? 58 : 66) * (.45 + out(v) * .75); rip.style.cssText = `width:${z}px;height:${z}px;left:${k[1].x - z / 2}px;top:${k[1].y - z / 2}px;opacity:${(1 - v) * .95}`; sig.push(v.toFixed(2)); } else rip.style.opacity = 0;
    return sig.join('|');
  };
  window.start = async () => { EV.sort((a, b) => a[0] - b[0]); await window.render(0); return res; };
}

// ---------- the spreadsheet: its own pages in a plain window ----------
function sheets({ film, META, TABS, dir }) {
  const F = window.film, { $, ev, move, go, tween, io, mid, res } = F, W = 1306, TOP = 46, D = { dash: ['s-dashboard', 1, 2255], after: ['a-dashboard', 1, 2255], log: ['s-log', 5, 2000], rec: ['s-recurring', 3, 3169], cal: ['a-calendar', 7, 1960], debt: ['s-debt', 26, 2900], goals: ['s-goals', 25, 2620], year: ['s-year', 22, 2030], jan: ['s-jan', 9, 2632], split: ['s-503020', 24, 3100], net: ['s-networth', 28, 2740], 'n-dash': ['n-dashboard', 1, 2255], 'n-year': ['n-year', 22, 2030], 'n-jan': ['n-jan', 9, 2632], 'n-debt': ['n-debt', 26, 2760] };
  let cur = null; const v = $('.v'), k = (n) => W / D[n][2];
  const show = (n, y = 0) => { cur = n; document.body.className = n.startsWith('n-') ? 'night' : ''; v.innerHTML = `<img src="${dir}${META[D[n][0]].file}" style="width:${META[D[n][0]].w * k(n)}px;top:${-y * k(n)}px">`; F.$$('.f b').forEach((b, i) => b.classList.toggle('on', i === D[n][1])); const on = $('.f b.on'), f = $('.f'); f.scrollLeft = Math.max(0, on.offsetLeft - 260); return v.firstChild.decode(); };
  const scroll = (a, b, n, y0, y1) => tween(a, b, (u) => { if (cur !== n) return ''; const y = y0 + (y1 - y0) * io(u); v.firstChild.style.top = -y * k(n) + 'px'; F.$$('.cv').forEach((c) => { c.style.top = (c.dataset.y - y) * k(n) + 'px'; }); return y.toFixed(1); });
  const cover = (n, x, y, w, h, bg, y0 = 0) => { const c = document.createElement('div'); c.className = 'cv'; c.dataset.y = y; c.style.cssText = `position:absolute;left:${x * k(n)}px;top:${(y - y0) * k(n)}px;width:${w * k(n)}px;height:${h * k(n)}px;background:${bg}`; v.append(c); return c; };
  // a piece of another page (or another spot of the same page) laid over this one
  const patch = (n, src, x, y, w, h, sy = y, y0 = 0) => { const c = cover(n, x, y, w, h, '#fff', y0); c.style.overflow = 'hidden'; c.innerHTML = `<img src="${dir}${META[src].file}" style="position:absolute;width:${META[src].w * k(n)}px;left:${-x * k(n)}px;top:${-sy * k(n)}px">`; return c; };
  const tab = (i) => mid(() => F.$$('.f b')[i]), CH = [[1378 + 70, 250, 770, 400], [1378 + 70, 745, 770, 400]];
  const draw = (a, b, get) => { let c; ev(a, () => { c = get(); }); tween(a + .001, b, (u) => { if (c && c.isConnected) c.style.clipPath = `inset(-2px -2px -2px ${io(u) * 100}%)`; return u.toFixed(3); }); };
  if (film === 'line') {
    ev(-1, () => show('dash')); go(1.35, 1.95, tab(5), () => show('log', 0)); scroll(2.1, 2.75, 'log', 0, 900); const Y = 1504, H = 62, cells = [[45, 280, 2.95, 3.25], [325, 562, 3.4, 4.0], [890, 280, 4.1, 4.25], [1172, 456, 4.35, 4.6], [1630, 260, 4.7, 5.15]]; res.marks.row = [45, 1890, Y - 900];
    move(2.5, 2.9, () => ({ x: 105, y: TOP + (Y + 36 - 900) * k('log') })); F.click(2.92); cells.forEach(([x, w, a, b]) => { let c; ev(a, () => { c = patch('log', 'a-log', x, Y, w, H, Y, 900); }); tween(a + .001, b, (u) => { if (c) c.style.clipPath = `inset(0 ${100 - Math.round(u * 12) / 12 * 100}% 0 0)`; return u.toFixed(2); }); });
    move(3.2, 3.5, () => ({ x: 560, y: 600 })); go(5.35, 5.8, tab(1), () => show('dash')); ev(6.72, () => show('after')); move(6.1, 6.8, () => ({ x: 1160, y: 560 })); scroll(8.3, 9.1, 'after', 0, 640);
    [[1378 + 74, 745, 760, 395, 8.45], [1378 + 330, 1245, 330, 330, 8.8]].slice(0, 1).forEach(([x, y, w, h, t]) => draw(t, t + .9, () => cover('after', x, y, w, h, '#fff', 0)));
    go(9.75, 10.15, tab(7), () => show('cal')); move(10.4, 11.2, () => ({ x: 900, y: 470 })); go(11.35, 11.8, tab(26), () => show('debt', 0)); scroll(12.05, 12.85, 'debt', 0, 570); go(13.1, 13.5, tab(1), () => show('dash')); move(13.8, 14.5, () => ({ x: 980, y: 660 }));
  } else {
    const RY = 536, RH = 57.82; ev(-1, () => show('dash')); go(1.1, 1.6, tab(3), () => show('rec').then(() => { for (let i = 0; i < 23; i++) { const c = patch('rec', 's-recurring', 20, RY + i * RH, 3149, RH, RY + 23 * RH); c.classList.add('r' + i); } }));
    move(1.8, 2.2, () => ({ x: 120, y: 290 })); for (let i = 0; i < 23; i++) ev(2.0 + i * .085, () => { const c = $('.r' + i); if (c) c.remove(); }); tween(2.2, 4.0, (u) => { return ''; }); move(2.25, 3.9, () => ({ x: 120, y: 700 }));
    go(7.35, 7.75, tab(22), () => show('year')); scroll(8.1, 9.0, 'year', 0, 900); go(9.35, 9.75, tab(28), () => show('net')); scroll(9.95, 10.6, 'net', 0, 860); move(9.95, 10.5, () => ({ x: 860, y: 640 })); go(10.85, 11.2, tab(1), () => show('dash')); ev(11.75, () => show('n-dash')); scroll(12.0, 12.8, 'n-dash', 0, 500); scroll(12.85, 13.1, 'n-dash', 500, 0); ev(13.3, () => show('dash')); move(12.2, 13.4, () => ({ x: 980, y: 660 }));
  }
}

// ---------- the app ----------
function app({ film }) {
  const F = window.film, { $, $$, ev, move, click, go, tween, io, mid, res, press } = F, phone = film === 'pocket'; let base = 0; window.scrollTo = () => {}; const root = document.documentElement;
  const scroll = (a, b, y) => { let y0 = 0; ev(a, () => { y0 = root.scrollTop; }); tween(a + .001, b, (u) => { const t = typeof y === 'function' ? y() : y; root.scrollTop = y0 + (t - y0) * io(u); return root.scrollTop.toFixed(1); }); };
  const top0 = () => { root.scrollTop = 0; }, type = (a, b, q, s) => { ev(a, () => { const e = $(q); e.focus({ preventScroll: true }); }); tween(a + .001, b, (u) => { const e = $(q); if (e) { e.value = s.slice(0, Math.round(u * s.length)); e.dispatchEvent(new Event('input', { bubbles: true })); } return u.toFixed(2); }); };
  const chip = (s) => () => $$('#sheet label, #sheet button').find((e) => e.textContent.trim() === s), byText = (q, s) => () => $$(q).find((e) => e.textContent.trim().startsWith(s));
  const hush = () => { const t = $('#toast'); if (t) t.hidden = true; }, route = (r) => () => { location.hash = r; return F.wait(40).then(top0); };
  if (!phone) {
    const nav = (s) => mid(() => $$('nav a, nav button, aside a').find((e) => e.textContent.trim() === s && e.getBoundingClientRect().width));
    go(2.15, 2.6, mid('main [data-action=add-expense]'), press('main [data-action=add-expense]')); type(2.95, 3.35, '#sheet input[name=amount]', '6.40'); go(3.45, 3.75, mid(chip('Coffee')), () => chip('Coffee')().click()); type(3.95, 4.5, '#sheet input[name=note]', 'Coffee with Sam'); go(4.55, 4.85, mid('#sheet button[type=submit]'), () => { press('#sheet button[type=submit]')(); return F.wait(30); }); ev(6.8, hush); res.marks.save = 4.92;
    go(7.0, 7.4, mid(byText('main button', 'Mark as paid')), () => { byText('main button', 'Mark as paid')().click(); return F.wait(30); }); res.marks.paid = 7.47; ev(8.3, hush);
    go(8.35, 8.75, nav('Monthly budget'), route('budget')); scroll(9.0, 9.9, 330); go(10.1, 10.45, nav('Debt payoff'), route('debt')); move(10.6, 11.1, () => ({ x: 760, y: 560 })); go(11.5, 11.85, nav('Settings'), route('settings')); ev(12.05, () => { root.scrollTop += Math.max(0, $('[data-action=theme]').getBoundingClientRect().top - 520); });
    ['sage', 'lavender', 'ocean', 'clay', 'rose'].forEach((k, i) => { const t = 12.42 + i * .29; move(t - .24, t - .06, mid(`[data-action=theme][data-id=${k}]`)); click(t - .03, press(`[data-action=theme][data-id=${k}]`)); }); ev(13.75, route('home')); move(13.8, 14.4, () => ({ x: 980, y: 660 }));
  } else {
    go(1.75, 2.05, mid('main [data-action=add-expense]'), press('main [data-action=add-expense]')); type(2.4, 2.8, '#sheet input[name=amount]', '6.40'); go(2.9, 3.15, mid(chip('Coffee')), () => chip('Coffee')().click()); type(3.3, 3.8, '#sheet input[name=note]', 'Coffee with Sam'); go(3.85, 4.15, mid('#sheet button[type=submit]'), () => { press('#sheet button[type=submit]')(); return F.wait(30); }); ev(5.2, hush); res.marks.save = 4.2;
    const tabq = (s) => mid(() => $$('nav a, nav button').find((e) => e.textContent.trim() === s && e.getBoundingClientRect().width && e.getBoundingClientRect().top > 700)); go(5.1, 5.4, tabq('Bills'), route('bills')); scroll(5.65, 6.25, 470);
    go(6.4, 6.65, mid('main [data-action=bill-toggle][aria-label]:not([aria-pressed=true])'), () => { const b = $$('main [data-action=bill-toggle]').filter((e) => e.getAttribute('aria-pressed') !== 'true' && e.getAttribute('aria-checked') !== 'true')[0]; b.click(); return F.wait(30); }); res.marks.paid = 6.72; ev(7.6, hush);
    ev(7.65, route('savings')); scroll(7.95, 8.5, 430); go(8.55, 8.8, mid('main [data-action=goal-money]'), press('main [data-action=goal-money]')); type(9.05, 9.35, '#sheet input[name=amount]', '50'); go(9.45, 9.7, mid('#sheet button[type=submit]'), () => { press('#sheet button[type=submit]')(); return F.wait(30); }); res.marks.fund = 9.76; ev(10.8, hush);
    ev(10.85, route('reports')); scroll(11.2, 11.7, 150); const dk = '[data-action=dark]', flipDark = async (hashAfter) => { location.hash = 'settings'; await F.wait(60); $(dk).click(); await F.wait(40); if (hashAfter) { location.hash = hashAfter; await F.wait(60); top0(); } hush(); };
    ev(11.95, route('settings')); ev(12.0, () => { root.scrollTop += $(dk).getBoundingClientRect().top - 430; }); go(12.05, 12.32, mid(dk), () => { $(dk).click(); return F.wait(40); }); ev(12.42, hush); ev(12.8, route('home')); ev(13.75, () => flipDark('home'));
  }
}

const b = await chromium.launch(), vp = PHONE ? { width: 390, height: 844 } : SHEET ? { width: 1306, height: 871 } : { width: 1400, height: 933 }; let srv, base;
if (!SHEET) { srv = await serve(APP_DIR); base = `http://127.0.0.1:${srv.address().port}/`; }
const esc = (s) => s.replace(/&/g, '&amp;'), PAGE = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Nunito;src:url(file://${A}/n7.ttf)}*{box-sizing:border-box;margin:0}body{--bg:#F5F4EE;--ui:#fff;--ln:#DDE3DA;--tx:#33473A;--ac:#1F6B4D;--on:#E4F0E4;width:1306px;height:871px;background:var(--bg);overflow:hidden;font-family:Nunito;color:var(--tx);position:relative}body.night{--bg:#141B17;--ui:#1D2621;--ln:#33423A;--tx:#C9DBCF;--ac:#93CDAA;--on:#2B3A32}.top{position:absolute;inset:0 0 auto;height:46px;background:var(--ui);border-bottom:1.5px solid var(--ln);display:flex;align-items:center;gap:10px;padding:0 18px;font-size:16px;z-index:2}.v{position:absolute;inset:46px 0 44px;overflow:hidden}.v>img{position:absolute;left:0}.f{position:absolute;inset:auto 0 0;height:44px;background:var(--ui);border-top:1.5px solid var(--ln);display:flex;padding-left:20px;font-size:14.5px;white-space:nowrap;overflow:hidden;z-index:2}.f b{padding:0 15px;display:flex;align-items:center;flex:none;font-weight:700;opacity:.8}.f b.on{opacity:1;color:var(--ac);background:var(--on);border-bottom:3px solid var(--ac)}</style><div class="top"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1F6B4D" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9.5h18M3 15.5h18M10 9.5V21"/></svg><span style="font-weight:700">Budget 2027</span></div><div class="v"></div><div class="f">${TABS.map((n) => `<b>${esc(n)}</b>`).join('')}</div>`;
const open = async () => {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: PHONE ? 2.6 : 2, ...(PHONE ? { isMobile: true, hasTouch: true } : {}) }), p = await c.newPage(); p.on('pageerror', (e) => console.error('PAGE', e.message));
  if (SHEET) { const f = `${OUT}/_page.html`; writeFileSync(f, PAGE); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.evaluate(player, { film: FILM, phone: false }); await p.evaluate(sheets, { film: FILM, META, TABS, dir: 'file://' + M }); }
  else { await p.clock.setFixedTime(new Date('2027-01-18T09:30:00')); await p.goto(base); await p.waitForTimeout(300); await p.click('#welcome [data-action=load-example]'); await p.waitForTimeout(300); await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.isExample = false; localStorage.setItem(k, JSON.stringify(d)); }, K); await p.goto(base + '#home'); await p.reload(); await p.waitForTimeout(400);
    await p.evaluate(player, { film: FILM, phone: PHONE }); await p.evaluate(app, { film: FILM }); }
  const track = await p.evaluate(() => window.start()); await p.waitForTimeout(150); return { p, track };
};
const step = (p, t) => p.evaluate((x) => window.render(x), t);
if (STILLS.length) { const { p } = await open(); let i = 0; for (const t of STILLS.map(Number)) { for (; i / FPS < t; i++) await step(p, (i + .5) / FPS); await p.screenshot({ path: `${OUT}/s-${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); } }
else { const { p, track } = await open(), idx = []; let last = null, n = 0; for (let i = 0; i < T * FPS; i++) { const s = await step(p, (i + .5) / FPS); if (s !== last) { last = s; await p.screenshot({ path: `${OUT}/${n++}.jpg`, type: 'jpeg', quality: 93 }); } idx.push(n - 1); } if (PHONE) idx.forEach((v, i) => { if (v === n - 1) idx[i] = 0; });   // the last home screen is the first one again, so the film loops and fits the four cards
  writeFileSync(`${OUT}/track.json`, JSON.stringify({ ...track, idx, n })); console.log(FILM, 'screens', n); }
await b.close(); srv?.close();
