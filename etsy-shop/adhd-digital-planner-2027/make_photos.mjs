// Etsy listing photos for the QuietWins Planner, made from the real planner pages.
//   node make_photos.mjs            all photos
//   node make_photos.mjs 01 03      only some
// Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3).
// Each page shown is a real spread of the planner, rendered from the same HTML as the PDF. Some pages are
// filled in with sample handwriting so buyers can see them in use. Callout lines point at real page parts.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES } from './build.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'listing-photos/';
mkdirSync(OUT, { recursive: true });
const b64 = (p) => readFileSync(p).toString('base64');
const F = HERE + '../adhd-budget-app/src/fonts/';
const FONTS = `
@font-face{font-family:Nunito;font-weight:600;src:url(data:font/woff2;base64,${b64(F + 'nunito-latin-600-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(F + 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(data:font/woff2;base64,${b64(F + 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${b64(HERE + 'fonts/fraunces-latin-600-italic.woff2')})}
@font-face{font-family:Caveat;font-weight:600;src:url(data:font/woff2;base64,${b64(HERE + 'fonts/caveat-600.woff2')})}`;

const W = 1500, H = 1125; // CSS px, rendered at 2x
const P = { plum: '#4E1A3B', deep: '#2E0F24', rose: '#B24B79', pink: '#E3A3BB', blush: '#F6E1E9', cream: '#FFF8FA', ink: '#3E1F2F', muted: '#8C6A7C' };

// ---------- real planner shots ----------
// In the browser: helpers that write sample handwriting into the real page and measure page parts.
const HW_JS = `
window.HW = (() => {
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--hw') || '#33264F';
  const span = (t, st = '') => { const s = document.createElement('span'); s.className = 'hw'; s.textContent = t; s.style.cssText = st; return s; };
  const boxOf = (scope, label) => [...document.querySelector(scope).querySelectorAll('.box')].find((b) => (b.querySelector('.bl')?.textContent || '').trim().toLowerCase() === label.toLowerCase());
  const tick = (i) => { i.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-5px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="' + ink() + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  return {
    ck(scope, label, texts, ticks = []) { const rows = boxOf(scope, label).querySelectorAll('.ck'); texts.forEach((t, k) => { if (!t) return; rows[k].appendChild(span(t)); if (ticks[k]) tick(rows[k].querySelector('i')); }); },
    ln(scope, label, texts, gap = 30) { const l = boxOf(scope, label).querySelector('.ln, .dots'); l.style.position = 'relative'; texts.forEach((t, k) => { if (t) l.appendChild(span(t, 'position:absolute;left:4px;top:' + (k * gap + gap - 30) + 'px')); }); },
    tb(scope, rows) { const r = document.querySelector(scope).querySelectorAll('.tb2, .tb'); Object.entries(rows).forEach(([k, t]) => r[k].appendChild(span(t, 'margin-left:18px'))); },
    one(scope, k, t) { document.querySelector(scope).querySelectorAll('.one')[k].appendChild(span(t, 'margin-left:6px')); },
    in(sel, t, st = '') { document.querySelector(sel).appendChild(span(t, st)); },
    drops(scope, n) { [...document.querySelector(scope).querySelectorAll('.drops i')].slice(0, n).forEach((d) => d.style.background = 'var(--ac)'); },
    sectionOf(sel) { return document.querySelector(sel).closest('section').id; },
    rect(sel, label) { const el = label ? boxOf(sel, label) : document.querySelector(sel); const r = el.getBoundingClientRect(); const s = el.closest('section').getBoundingClientRect(); return { x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height }; },
  };
})();`;

let browser, shotPage;
const loaded = {};
async function load(theme, ed = 'dated-mon') {
  const key = theme + ed;
  if (loaded.cur === key) return;
  const { html } = buildHtml(theme, ed);
  const ink = THEMES[theme].dark ? '#FFE3EE' : '#33264F';
  await shotPage.setContent(html.replace('</style>', `${FONTS}:root{--hw:${ink}}.hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${ink};margin-left:10px;white-space:nowrap}</style>`), { waitUntil: 'load' });
  await shotPage.addScriptTag({ content: HW_JS });
  await shotPage.evaluate(() => document.fonts.ready);
  loaded.cur = key;
}
/** Screenshot one spread. fill: JS run in the page first (uses HW). rects: {name: [selector, boxLabel?]} measured after filling. */
async function spread(theme, idOrSel, { ed, fill = '', rects = {} } = {}) {
  await load(theme, ed);
  if (fill) await shotPage.evaluate(fill);
  const id = !/^[\w-]+$/.test(idOrSel) ? await shotPage.evaluate((s) => HW.sectionOf(s), idOrSel) : idOrSel;
  const r = {};
  for (const [k, [sel, label]] of Object.entries(rects)) r[k] = await shotPage.evaluate(([s, l]) => HW.rect(s, l), [sel, label]);
  const buf = await shotPage.locator(`section#${id}`).screenshot({ type: 'jpeg', quality: 90 });
  if (fill) loaded.cur = null; // page was written on: reload next time
  return { src: `data:image/jpeg;base64,${buf.toString('base64')}`, rects: r };
}

// ---------- drawing kit ----------
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
/** Landscape tablet with a 1366x1024 spread on screen. Returns html and a map from page px to photo px. */
function tablet(shot, x, y, w, { rot = 0, z = 3, shadow = true } = {}) {
  const bz = w * 0.032, sw = w - bz * 2, sc = sw / 1366, sh = 1024 * sc, h = sh + bz * 2;
  const html = `${shadow ? `<div style="${abs(x + w * 0.05, y + h - w * 0.03, `width:${w * 0.9}px;height:${w * 0.09}px;border-radius:50%;background:radial-gradient(closest-side,rgba(46,15,36,.35),transparent);filter:blur(10px);transform:rotate(${rot}deg);z-index:${z - 1}`)}"></div>` : ''}
    <div style="${abs(x, y, `width:${w}px;height:${h}px;border-radius:${w * 0.045}px;transform:rotate(${rot}deg);z-index:${z};background:linear-gradient(150deg,#55474F,#1C1519 28%,#120D10 64%,#43363E);box-shadow:0 0 0 1.5px rgba(255,255,255,.14) inset,0 40px 70px -36px rgba(46,15,36,.55)`)}">
      <img src="${shot.src}" style="${abs(bz, bz, `width:${sw}px;height:${sh}px;border-radius:${w * 0.018}px`)}"></div>`;
  const pt = (px, py) => ({ x: x + bz + px * sc, y: y + bz + py * sc });
  const at = (r, side = 'c') => ({ c: pt(r.x + r.w / 2, r.y + r.h / 2), l: pt(r.x, r.y + r.h / 2), r: pt(r.x + r.w, r.y + r.h / 2), t: pt(r.x + r.w / 2, r.y), b: pt(r.x + r.w / 2, r.y + r.h) })[side];
  return { html, pt, at, h, w };
}
/** A page on its own as a rounded card (no device). */
const card = (shot, x, y, w, { rot = 0, z = 3, label = '' } = {}) => `<div style="${abs(x, y, `width:${w}px;transform:rotate(${rot}deg);z-index:${z}`)}">
  <img src="${shot.src}" style="width:${w}px;height:${w * 1024 / 1366}px;border-radius:${w * 0.028}px;display:block;box-shadow:0 0 0 1px rgba(78,26,59,.08),0 26px 44px -26px rgba(46,15,36,.55)">
  ${label ? `<div style="margin-top:12px;font:800 17px Nunito;color:${P.plum};text-align:center;letter-spacing:.02em">${label}</div>` : ''}</div>`;
const ICON = {
  star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>', brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.6A3 3 0 0 0 9 19.5a2.5 2.5 0 0 0 3-2.4V7A2.5 2.5 0 0 0 9 4.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.6A3 3 0 0 1 15 19.5a2.5 2.5 0 0 1-3-2.4"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>', tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4.6 14a1.5 1.5 0 0 1 2.4-1.8L9 14.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>', tabs: '<path d="M4 6h10M4 12h10M4 18h10M18 5v14"/>',
  arrows: '<path d="m10 7-5 5 5 5M14 7l5 5-5 5"/>', sparkle: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>', download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h20M8 3v4M16 3v4"/>'
};
const ic = (n, s = 22, c = 'currentColor', sw = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;
/** Callout card plus a dashed line to a target point. */
function callout(x, y, w, icon, title, text, target, { z = 8, from } = {}) {
  const card = `<div style="${abs(x, y, `width:${w}px;z-index:${z};background:#fff;border-radius:22px;padding:16px 18px;box-shadow:0 0 0 1px rgba(78,26,59,.07),0 18px 34px -18px rgba(46,15,36,.45);display:flex;gap:13px;align-items:flex-start`)}">
    <span style="flex:none;width:42px;height:42px;border-radius:14px;background:${P.blush};color:${P.rose};display:grid;place-items:center">${ic(icon, 22)}</span>
    <div><div style="font:800 18px/1.2 Nunito;color:${P.plum}">${title}</div>${text ? `<div style="font:600 14.5px/1.35 Nunito;color:${P.muted};margin-top:4px">${text}</div>` : ''}</div></div>`;
  if (!target) return card;
  const a = from || { x: target.x < x ? x : x + w, y: y + 37 };
  const mx = (a.x + target.x) / 2;
  return card + `<svg style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:${z + 1};overflow:visible;pointer-events:none`)}"><path d="M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${target.y}, ${target.x} ${target.y}" fill="none" stroke="${P.rose}" stroke-width="2.6" stroke-dasharray="7 6" stroke-linecap="round"/>
    <circle cx="${target.x}" cy="${target.y}" r="9" fill="${P.rose}" stroke="#fff" stroke-width="3.5"/></svg>`;
}
const kick = (t, c = P.rose) => `<div style="font:800 17px Nunito;letter-spacing:.22em;text-transform:uppercase;color:${c}">${t}</div>`;
const title = (t, size = 74, c = P.plum) => `<div style="font:600 ${size}px/1.02 Fraunces;letter-spacing:-.025em;color:${c};margin-top:12px">${t}</div>`;
const em = (t, c = P.rose) => `<em style="font-style:italic;color:${c}">${t}</em>`;
const lead = (t, c = P.muted, size = 23) => `<div style="font:600 ${size}px/1.4 Nunito;color:${c};margin-top:16px">${t}</div>`;
const pill = (t, icon, st = '') => `<span style="display:inline-flex;align-items:center;gap:9px;padding:11px 18px;border-radius:999px;background:#fff;color:${P.plum};font:800 17px Nunito;box-shadow:0 8px 20px -12px rgba(46,15,36,.4);${st}">${icon ? ic(icon, 19, P.rose) : ''}${t}</span>`;
const blobs = (dark) => dark ? `background:radial-gradient(900px 600px at 85% 10%,#6B2650 0,transparent 60%),radial-gradient(700px 600px at 0% 100%,#5A1F43 0,transparent 60%),${P.deep}`
  : `background:radial-gradient(800px 560px at 88% 4%,#F9D3E1 0,transparent 62%),radial-gradient(760px 620px at 0% 100%,#F4D9E4 0,transparent 60%),linear-gradient(160deg,#FFF6F9,#F8E6EE)`;
const confetti = (dark) => [[70, 80, 10], [1420, 140, 8], [1330, 1040, 12], [140, 1020, 7], [760, 40, 6], [1450, 620, 6]]
  .map(([x, y, s], i) => `<div style="${abs(x, y, `width:${s * 2}px;height:${s * 2}px;border-radius:50%;background:${i % 2 ? P.pink : (dark ? '#E7A6C1' : '#F2BCD0')};opacity:.7`)}"></div>`).join('');
const brandmark = (dark) => `<div style="${abs(56, 1062, `display:flex;align-items:center;gap:10px;font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${dark ? '#F4C9DA' : P.muted};z-index:20`)}">
  <span style="width:26px;height:26px;border-radius:8px;background:${dark ? P.pink : P.rose};display:grid;place-items:center;color:${dark ? P.deep : '#fff'}">${ic('sparkle', 15)}</span>QuietWins Planner</div>`;
const photo = (body, { dark = false, mark = true } = {}) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{box-sizing:border-box;margin:0;padding:0}
  body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;${blobs(dark)}}</style></head><body>${confetti(dark)}${body}${mark ? brandmark(dark) : ''}</body></html>`;

// ---------- sample handwriting ----------
const DAY = '#d-2027-03-15', DAY2 = '#d-2027-03-16';
const FILL_DAY = `
  HW.ln('${DAY}', 'The one thing', ['Finish the report draft']);
  HW.tb('${DAY}', { 1: 'walk + coffee', 3: 'Deep work: report', 6: 'lunch outside', 9: 'Call the dentist', 12: 'gym, just 20 min', 15: 'phone away, read' });
  HW.ck('${DAY}', 'Top 3', ['Report draft', 'Pay phone bill', 'Reply to Sam'], [1, 1, 0]);
  HW.drops('${DAY}', 5);
  HW.ln('${DAY}', 'Brain dump', ['birthday card for Mia', 'book car service', 'ideas for Saturday?', 'return the parcel'], 30);
  HW.ln('${DAY}', 'Spent today', ['$12 lunch']);
  HW.ln('${DAY}', 'One win', ['Started before 10am!']);
  [...document.querySelector('${DAY}').querySelectorAll('.basics.sm span')].slice(0, 2).forEach((s) => s.querySelector('i').innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" style="margin:-4px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="#33264F" stroke-width="3.2" stroke-linecap="round"/></svg>');
  HW.ln('${DAY2}', 'The one thing', ['Grocery run']);
  HW.tb('${DAY2}', { 2: 'school drop off', 4: 'Team meeting' });
  HW.ck('${DAY2}', 'Top 3', ['Groceries', 'Wash work clothes'], [0, 0]);
  HW.drops('${DAY2}', 3);
  HW.ln('${DAY2}', 'Brain dump', ['ask about the trip', 'new shoes for Leo'], 30);`;
const WEEK = `section:has(a.dh[href="${DAY}"])`;
const FILL_WEEK = (s) => `
  HW.ck('${s}', "This week's 3", ['Finish the report', 'Book car service', 'Call grandma'], [1, 0, 0]);
  HW.ln('${s}', 'Not this week', ['Clean the garage', 'New phone plan'], 32);
  ['Report draft', 'Team meeting', 'Car service call', 'Pay rent', 'Groceries + meal prep', 'Rest day', 'Plan next week'].forEach((t, k) => HW.one('${s}', k, t));
  const rows = document.querySelector('${s}').querySelectorAll('.day');
  [['gym 20 min', 'pay phone bill'], ['email Sam'], [], ['library books'], ['laundry'], ['park with kids'], []].forEach((list, k) => list.forEach((t, j) => { const c = rows[k].querySelectorAll('.ck')[j]; c.appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); }));
  HW.ln('${s}', 'Wins', ['Report sent early!', 'Walked 4 days'], 30);
  HW.ln('${s}', 'Brain dump', ['gift for Mia', 'dentist forms', 'cancel the gym trial?'], 30);`;
const FILL_MONTH = `
  HW.ck('#m-2027-3', "This month's 3", ['Finish the report', 'Save $150', 'Walk 3x a week'], [1, 0, 0]);
  HW.ck('#m-2027-3', 'Dates & bills', ['1st rent', '9th Mia bday', '15th phone bill', '22nd car service'], [1, 1, 0, 0]);
  HW.ln('#m-2027-3', 'Looking forward to', ['spring break trip', 'new book club'], 30);
  HW.in('#m-2027-3 a.cell[href="#d-2027-03-01"]', 'rent', 'display:block;margin:8px 0 0;font-size:21px');
  HW.in('#m-2027-3 a.cell[href="#d-2027-03-09"]', 'Mia bday', 'display:block;margin:8px 0 0;font-size:21px');
  HW.in('#m-2027-3 a.cell[href="#d-2027-03-18"]', 'dentist', 'display:block;margin:8px 0 0;font-size:21px');
  HW.in('#m-2027-3 a.cell[href="#d-2027-03-22"]', 'car', 'display:block;margin:8px 0 0;font-size:21px');`;
const FILL_DOPA = `
  HW.ck('#dopamine', 'Starters', ['Dance to 1 song', 'Cold water on face', 'Step outside'], []);
  HW.ck('#dopamine', 'Mains', ['Bake something', 'Long walk + podcast'], []);
  HW.ck('#dopamine', 'Sides', ['Music while cleaning', 'Fancy tea at desk'], []);
  HW.ck('#dopamine', 'Desserts', ['Scrolling (timer!)'], []);`;
const FILL_MONEY = `
  HW.ck('#money', 'Money in', ['Salary  2,400', 'Side job  180'], []);
  HW.ck('#money', 'Savings & goals', ['Trip fund  150', 'Rainy day  100'], []);`;

// ---------- the photos ----------
const PHOTOS = {
  async '01-cover'() {
    const day = await spread('blush', DAY, { fill: FILL_DAY });
    const cover = await spread('plum', 'cover');
    const T1 = tablet(day, 520, 300, 940, { z: 5 });
    const T2 = tablet(cover, 1010, 95, 420, { rot: 6, z: 3 });
    return photo(`<div style="${abs(78, 92, 'width:470px;z-index:10')}">${kick('Digital planner · 2027')}
        ${title(`2027 ADHD<br>${em('Digital')}<br>Planner`, 96)}
        <div style="width:400px">${lead('Hyperlinked for GoodNotes, Notability and Android tablets.', P.muted, 22)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px">${pill('343 pages', 'book')}${pill('Daily pages', 'sun')}${pill('5 colours', 'heart')}${pill('Undated too', 'calendar')}</div></div>
      ${T2.html}${T1.html}
      <div style="${abs(398, 846, `z-index:12;width:150px;height:150px;border-radius:50%;background:${P.rose};color:#fff;display:grid;place-items:center;text-align:center;transform:rotate(-10deg);box-shadow:0 18px 30px -14px rgba(46,15,36,.6)`)}"><div><div style="font:600 40px/1 Fraunces">10k+</div><div style="font:800 14px/1.2 Nunito;letter-spacing:.06em;margin-top:6px">TAPPABLE<br>LINKS</div></div></div>`);
  },

  async '02-whats-inside'() {
    const idx = await spread('blush', 'index');
    const T1 = tablet(idx, 760, 330, 680);
    const tiles = [['343', 'pages in the 2027 version'], ['10,000+', 'links, every date tappable'], ['Every day', 'of 2027 has its own page'], ['57', 'weekly spreads'], ['32', 'ADHD-friendly tools'], ['5', 'colours, incl. dark mode'], ['4', 'versions: 2027 or undated, Mon or Sun start'], ['5', 'covers + 2 sticker sheets']];
    return photo(`<div style="${abs(80, 80, 'width:1340px;z-index:10')}">${kick('Everything you get')}${title(`One planner, ${em('all of this')} inside.`, 64)}</div>
      <div style="${abs(80, 260, 'width:640px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:10')}">${tiles.map(([n, t]) => `<div style="background:#fff;border-radius:22px;padding:20px 22px;box-shadow:0 14px 30px -20px rgba(46,15,36,.45)"><div style="font:600 42px/1 Fraunces;color:${P.rose}">${n}</div><div style="font:700 16.5px/1.35 Nunito;color:${P.plum};margin-top:8px">${t}</div></div>`).join('')}</div>
      ${T1.html}`);
  },

  async '03-daily-page'() {
    const day = await spread('blush', DAY, { fill: FILL_DAY, rects: { one: [DAY, 'The one thing'], time: [DAY, 'Time blocks'], basics: [DAY2, 'Basics'], brain: [DAY2, 'Brain dump'], win: [DAY, 'One win'], nav: [`${DAY2} .mh .mnav`] } });
    const T = tablet(day, 330, 255, 840);
    const r = day.rects;
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('A page for every day')}${title(`Plan the day ${em('without')} the overwhelm.`, 60)}</div>
      ${T.html}
      ${callout(40, 300, 260, 'star', 'The one thing', 'If this gets done, the day counts.', T.at(r.one, 'l'))}
      ${callout(40, 560, 260, 'clock', 'Time blocks', '6am to 11pm, for the days you want them.', T.at(r.time, 'l'))}
      ${callout(40, 820, 260, 'heart', 'Spent today + one win', 'Notice money and progress.', T.at(r.win, 'b'))}
      ${callout(1200, 330, 260, 'arrows', 'Tap to move', 'Week, month, next and previous day.', T.at(r.nav, 'r'))}
      ${callout(1200, 590, 260, 'drop', 'The basics', 'Water, food, move, rest, meds.', T.at(r.basics, 'r'))}
      ${callout(1200, 830, 260, 'brain', 'Brain dump', 'Empty your head, sort it later.', T.at(r.brain, 'r'))}`);
  },

  async '04-weekly'() {
    const wk = await spread('rose', WEEK, { fill: FILL_WEEK(WEEK), rects: { three: [WEEK, "This week's 3"], day: [`${WEEK} .page.l .day:nth-of-type(3)`], dh: [`${WEEK} .page.l .day:last-child a.dh`], wins: [WEEK, 'Wins'], brain: [WEEK, 'Brain dump'], thu: [`${WEEK} .page.r .day`] } });
    const T = tablet(wk, 330, 255, 840);
    const r = wk.rects;
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('57 weekly spreads')}${title(`Three things a week. ${em('That’s the plan.')}`, 60)}</div>
      ${T.html}
      ${callout(40, 300, 260, 'star', "This week's 3", 'Plus a “not this week” box to park the rest.', T.at(r.three, 'l'))}
      ${callout(40, 580, 260, 'sparkle', 'One thing per day', 'Small, clear and doable.', T.at(r.day, 'l'))}
      ${callout(40, 850, 260, 'tap', 'Tap a day', 'Opens that day’s page.', T.at(r.dh, 'l'))}
      ${callout(1200, 330, 260, 'check', 'Room for more', 'A few tasks a day, not twenty.', T.at(r.thu, 'r'))}
      ${callout(1200, 640, 260, 'heart', 'Wins', 'See what you did, not what you missed.', T.at(r.wins, 'r'))}
      ${callout(1200, 880, 260, 'brain', 'Brain dump', 'For everything that pops up.', T.at(r.brain, 'b'))}`);
  },

  async '05-month-year'() {
    const mo = await spread('blush', 'm-2027-3', { fill: FILL_MONTH });
    const yr = await spread('blush', 'year');
    const T1 = tablet(mo, 470, 300, 960, { z: 4 });
    const T2 = tablet(yr, 70, 560, 520, { rot: -4, z: 6 });
    return photo(`<div style="${abs(80, 80, 'width:600px;z-index:10')}">${kick('Months & year')}${title(`See the big picture, ${em('gently.')}`, 60)}
        ${lead('13 months (with a bonus December 2026) and a year at a glance. Tap any date to open that day.')}</div>
      ${T1.html}${T2.html}
      <div style="${abs(1110, 230, 'z-index:9')}">${pill('Habits: most days counts', 'check')}</div>`);
  },

  async '06-navigation'() {
    const wk = await spread('blush', WEEK, { rects: { nav: [`${WEEK} .nav`], tabs: [`${WEEK} .tabs`], dh: [`${WEEK} a.dh`] } });
    const T = tablet(wk, 300, 300, 900);
    const r = wk.rects;
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Fully hyperlinked')}${title(`Everything is ${em('one tap')} away.`, 62)}
        ${lead('More than 10,000 links. No scrolling through hundreds of pages to find today.', P.muted, 21)}</div>
      ${T.html}
      ${callout(1220, 250, 250, 'book', 'Top bar on every page', 'Start, year, today, brain dump, toolkit, money, notes.', T.at(r.nav, 'r'))}
      ${callout(1220, 620, 250, 'tabs', 'Month tabs', 'Jump to any month in one tap.', T.at(r.tabs, 'r'))}
      ${callout(40, 560, 250, 'tap', 'Tap a date', 'On the year, month or week page. Arrows step to next and previous.', T.at(r.dh, 'l'))}
      <div style="${abs(80, 870, `z-index:12;width:170px;height:170px;border-radius:50%;background:${P.rose};color:#fff;display:grid;place-items:center;text-align:center;transform:rotate(-8deg);box-shadow:0 18px 30px -14px rgba(46,15,36,.6)`)}"><div><div style="font:600 44px/1 Fraunces">10k+</div><div style="font:800 14px/1.2 Nunito;letter-spacing:.06em;margin-top:6px">LINKS IN<br>EVERY 2027 FILE</div></div></div>`);
  },

  async '07-toolkit'() {
    const ids = [['dopamine', 'Dopamine menu'], ['brain', 'Brain dump + sort it'], ['smaller', 'Make it smaller'], ['rough', 'Rough day plan'], ['energy', 'Energy budget + year in pixels'], ['focus', 'Focus sessions + body doubling']];
    const shots = [];
    for (const [id] of ids) shots.push(await spread('blush', id, id === 'dopamine' ? { fill: FILL_DOPA } : {}));
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('ADHD-friendly toolkit')}${title(`32 tools for the ${em('busy-brain')} days.`, 60)}</div>
      ${ids.map(([, label], i) => card(shots[i], 95 + (i % 3) * 445, 270 + Math.floor(i / 3) * 400, 420, { label })).join('')}`);
  },

  async '08-money'() {
    const ids = [['money', 'Monthly budget + bills checklist'], ['subs', 'Subscriptions + 48-hour pause'], ['savings', 'Savings + sinking funds'], ['debt', 'Debt payoff + spending log']];
    const shots = [];
    for (const [id] of ids) shots.push(await spread('rose', id, id === 'money' ? { fill: FILL_MONEY } : {}));
    return photo(`<div style="${abs(80, 80, 'width:520px;z-index:10')}">${kick('Money pages')}${title(`Money, ${em('without')} the dread.`, 62)}
        ${lead('Safe-to-spend box, bills you tick off, a pause before impulse buys, and savings you colour in.')}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">${pill('Any currency', 'coin')}${pill('No bank login', 'check')}</div></div>
      ${ids.map(([, label], i) => card(shots[i], 640 + (i % 2) * 420, 120 + Math.floor(i / 2) * 470, 395, { label })).join('')}`);
  },

  async '09-colours'() {
    const keys = ['blush', 'rose', 'berry', 'plum', 'plumnight'];
    const shots = [];
    for (const k of keys) shots.push(await spread(k, WEEK));
    const pos = [[80, 300, 640], [780, 300, 640], [80, 760, 410], [545, 760, 410], [1010, 760, 410]];
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('All 5 colours included')}${title(`Pick a colour for ${em('your mood.')}`, 60)}</div>
      ${keys.map((k, i) => card(shots[i], pos[i][0], pos[i][1] - (i < 2 ? 70 : 0), pos[i][2], { label: THEMES[k].name + (THEMES[k].dark ? ' (dark mode)' : '') })).join('')}`, { mark: false });
  },

  async '10-covers-stickers'() {
    const covers = [];
    for (const id of ['cover', 'cover2', 'cover3', 'cover4', 'cover5']) covers.push(await spread('blush', id));
    const st = await spread('blush', 'stickers2');
    return photo(`<div style="${abs(80, 80, 'width:560px;z-index:10')}">${kick('Make it yours')}${title(`5 covers,<br>${em('lots')} of stickers.`, 62)}
        ${lead('Busy-brain words, mood faces, energy batteries and progress bars. Copy and paste with the lasso tool.')}</div>
      ${covers.map((c, i) => card(c, 80 + i * 112, 640 - (i % 2) * 26, 300, { rot: -8 + i * 4, z: 3 + i })).join('')}
      ${tablet(st, 690, 230, 760).html}`);
  },

  async '11-versions'() {
    const a1 = await spread('blush', WEEK);
    const a2 = await spread('blush', 'w-1', { ed: 'undated-sun' });
    const apps = ['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil', 'Any PDF app with links'];
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('4 versions in every colour')}${title(`Dated 2027 ${em('and')} undated.`, 60)}</div>
      ${card(a1, 110, 260, 600, { label: '2027 · Monday or Sunday start · bonus Dec 2026' })}
      ${card(a2, 790, 260, 600, { label: 'Undated · Monday or Sunday start · start any month' })}
      <div style="${abs(80, 800, 'width:1340px;text-align:center;z-index:10')}"><div style="font:800 17px Nunito;letter-spacing:.18em;text-transform:uppercase;color:${P.muted};margin-bottom:16px">Works on iPad, Android tablets and Chromebooks</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${apps.map((t) => pill(t, 'check')).join('')}</div></div>`);
  },

  async '12-how-it-works'() {
    const steps = [['download', 'Download', 'After you buy, open Purchases on Etsy and download the files.'], ['book', 'Open in your app', 'Unzip, then import the PDF into GoodNotes, Notability, Xodo or similar.'], ['tap', 'Tap & plan', 'Use the tabs and links. Duplicate any page you need more of.']];
    return photo(`<div style="${abs(80, 90, 'width:1340px;text-align:center;z-index:10')}">${kick('How it works', '#F4C9DA')}${title(`Ready in ${em('3 minutes.', P.pink)}`, 66, '#FFF1F6')}</div>
      <div style="${abs(110, 330, 'width:1280px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px;z-index:10')}">${steps.map(([i, t, d], k) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:28px;padding:34px 30px">
        <div style="display:flex;align-items:center;gap:14px"><span style="width:54px;height:54px;border-radius:50%;background:${P.pink};color:${P.deep};display:grid;place-items:center;font:600 26px Fraunces">${k + 1}</span>${ic(i, 30, P.pink)}</div>
        <div style="font:600 32px Fraunces;color:#FFF1F6;margin-top:22px">${t}</div><div style="font:600 19px/1.45 Nunito;color:#E9C3D3;margin-top:10px">${d}</div></div>`).join('')}</div>
      <div style="${abs(110, 760, 'width:1280px;display:grid;grid-template-columns:1fr 1fr;gap:28px;z-index:10;font:600 18px/1.5 Nunito;color:#E9C3D3')}">
        <div><b style="color:#FFF1F6;font-weight:800">In the download:</b> 5 zips, one per colour. Each has the 4 versions and a how-to-start guide.</div>
        <div><b style="color:#FFF1F6;font-weight:800">Good to know:</b> digital download, nothing is shipped. For personal use. An ADHD-friendly layout, not medical advice.</div></div>`, { dark: true });
  }
};

export { spread, tablet, card, callout, ic, kick, title, em, lead, pill, photo, abs, blobs, confetti, brandmark, FONTS, P, W, H, DAY, DAY2, FILL_DAY, WEEK, FILL_WEEK, FILL_MONTH, FILL_DOPA, HW_JS };
/** For other scripts (the listing video): open the shot page in their browser. */
export async function initShots(b) { browser = b; shotPage = await b.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2 }); return shotPage; }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
browser = await chromium.launch();
shotPage = await browser.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2 });
const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const only = process.argv.slice(2);
for (const [name, fn] of Object.entries(PHOTOS)) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const html = await fn();
  await out.setContent(html, { waitUntil: 'load' });
  await out.evaluate(() => document.fonts.ready);
  await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 90 });
  console.log(name);
}
await browser.close();
}
