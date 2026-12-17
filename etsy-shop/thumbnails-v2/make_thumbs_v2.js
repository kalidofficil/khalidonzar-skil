/*
 * make_thumbs_v2.js: new main photo (thumbnail) for all 10 live QuietWinsMoney listings.
 *   node thumbnails-v2/make_thumbs_v2.js            all
 *   node thumbnails-v2/make_thumbs_v2.js debt book  only some
 * 3000 x 2250 JPG (Etsy 4:3). One shared layout, a different colour story per product.
 * Every screen and card is the real product (screenshots, or cards rendered live). No AI images.
 *
 * Layout rules, from the competitor study in RESEARCH.md:
 *  - the search keyword is the headline, big enough to read at 170 px wide
 *  - one large device (or card fan) is the hero, filling the middle of the frame
 *  - 3 proof numbers on the left, 1 seal, 1 row of short feature chips
 *  - light, single-colour background per product so the shop grid is not all one colour
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const SHOP = path.join(__dirname, '..');
const M12 = require(path.join(SHOP, '12-month-savings/make_photos.js'));
const { cards } = require(path.join(SHOP, '12-month-savings/build.js'));

const W = 1500, H = 1125;
const b64 = (f) => fs.readFileSync(path.join(SHOP, f)).toString('base64');
const img = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${b64(f)}`;
const NUN = 'adhd-budget-app/src/fonts/';
const CSS = M12.CSS + `
@font-face{font-family:Nunito;font-weight:600;src:url(data:font/woff2;base64,${b64(NUN + 'nunito-latin-600-normal.woff2')}) format('woff2')}
@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(NUN + 'nunito-latin-800-normal.woff2')}) format('woff2')}
body{font-family:Nunito}`;
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
const SHINE = '<div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.22),transparent 34%);pointer-events:none"></div>';

// ---------- devices (bezel colour follows the product's ink colour) ----------
const floorShadow = (x, y, w, z, c) => `<div style="${abs(x + w * .05, y, `width:${w * .9}px;height:${w * .075}px;border-radius:50%;background:radial-gradient(closest-side,${c},transparent);filter:blur(10px);z-index:${z - 1}`)}"></div>`;
function laptop(t, src, x, y, w, { z = 4, pos = '50% 0' } = {}) {
  const sh = w * .625, bz = w * .02;
  return floorShadow(x - w * .03, y + sh + w * .01, w * 1.06, z, t.shadow) + `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * .028}px ${w * .028}px 5px 5px;background:linear-gradient(160deg,#34303A,#121014);box-shadow:0 0 0 2px rgba(255,255,255,.35) inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:5px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">${SHINE}</div></div>
    <div style="position:relative;margin-left:${-w * .07}px;width:${w * 1.14}px;height:${w * .032}px;border-radius:0 0 ${w * .04}px ${w * .04}px;background:linear-gradient(180deg,#F4F1F2,#D3CDD1 55%,#A39CA2)">
      <div style="${abs(w * .57 - w * .08, 0, `width:${w * .16}px;height:${w * .011}px;border-radius:0 0 8px 8px;background:#B9B2B7`)}"></div></div></div>`;
}
function phone(src, x, y, w, { z = 7, rot = 0, ratio = 2.05, pos = '50% 0' } = {}) {
  const bz = w * .05, sh = (w - bz * 2) * ratio, h = sh + bz * 2;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .16}px;background:linear-gradient(150deg,#55505A,#161318 30%,#0F0D10 70%,#47424A);box-shadow:0 0 0 2px rgba(255,255,255,.4) inset,0 40px 60px -24px rgba(0,0,0,.55)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .12}px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div>
    <div style="${abs(w / 2 - w * .14, bz + 7, `width:${w * .28}px;height:${w * .075}px;border-radius:99px;background:#0B0A0C`)}"></div></div>`;
}
function tablet(t, src, x, y, w, { z = 4, rot = 0, pos = '50% 0' } = {}) {
  const bz = w * .03, sh = (w - bz * 2) * .75, h = sh + bz * 2;
  return floorShadow(x, y + h - w * .03, w, z, t.shadow) + `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .045}px;background:linear-gradient(150deg,#4C4750,#18151A 28%,#111012 64%,#3F3A42);box-shadow:0 0 0 2px rgba(255,255,255,.35) inset,0 50px 70px -36px rgba(0,0,0,.6)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .016}px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div></div>`;
}
const pencil = (x, y, rot, z = 9) => `<div style="${abs(x, y, `width:22px;height:470px;z-index:${z};transform:rotate(${rot}deg);transform-origin:50% 100%;border-radius:11px 11px 4px 4px;background:linear-gradient(90deg,#E9E5E8,#FFFFFF 45%,#CFC9CD);box-shadow:8px 18px 26px -10px rgba(0,0,0,.4)`)}"><div style="${abs(0, 470, 'width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:34px solid #D8D2D6')}"></div></div>`;
const paper = (src, x, y, w, { rot = 0, z = 5 } = {}) => `<div style="${abs(x, y, `width:${w}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .02}px;overflow:hidden;box-shadow:0 3px 4px rgba(40,20,30,.12),0 26px 46px rgba(40,20,30,.24)`)}"><img src="${src}" style="width:100%;display:block"></div>`;

// ---------- template pieces ----------
const stat = (t, n, l) => `<div style="width:206px;padding:17px 0 15px;border-radius:22px;text-align:center;background:#fff;box-shadow:0 0 0 1.5px ${t.line},0 20px 34px -20px ${t.shadow}">
  <div style="font:600 ${n.length > 4 ? 46 : 58}px/1 Fraunces;letter-spacing:-.03em;color:${t.accent}">${n}</div>
  <div style="font:800 14px/1.25 Nunito;letter-spacing:.13em;text-transform:uppercase;color:${t.ink};margin-top:8px">${l}</div></div>`;
const seal = (t, l1, l2, x = 1262, y = 362) => `<div style="${abs(x, y, `width:186px;height:186px;border-radius:50%;z-index:20;display:grid;place-items:center;text-align:center;transform:rotate(9deg);background:${t.seal};box-shadow:0 20px 34px -14px ${t.shadow},inset 0 0 0 7px rgba(255,255,255,.22)`)}">
  <div style="position:absolute;inset:12px;border-radius:50%;border:2px dashed rgba(255,255,255,.55)"></div>
  <div style="font:800 15px/1.2 Nunito;letter-spacing:.18em;text-transform:uppercase;color:#fff">${l1}<div style="font:600 italic 36px/1.02 Fraunces;letter-spacing:-.01em;text-transform:none;margin-top:5px">${l2}</div></div></div>`;
const chipRow = (t, items, y = 1046) => `<div style="${abs(0, y, `width:${W}px;display:flex;justify-content:center;gap:14px;z-index:25`)}">${items.map((s) => `<span style="padding:12px 22px;border-radius:99px;background:${t.ink};font:800 17px Nunito;letter-spacing:.06em;color:#fff;white-space:nowrap;box-shadow:0 12px 22px -14px ${t.shadow}"><span style="color:${t.chipDot}">●</span>&nbsp; ${s}</span>`).join('')}</div>`;
const dots = (c) => `background-image:radial-gradient(${c} 1.6px,transparent 1.7px);background-size:28px 28px`;

function page(t, p) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}
body{background:radial-gradient(900px 520px at 50% 68%,rgba(255,255,255,.75),transparent 70%),radial-gradient(700px 480px at 100% 0%,${t.glow},transparent 70%),radial-gradient(640px 480px at 0% 100%,${t.glow},transparent 70%),${t.bg}}
.dots{position:absolute;inset:0;${dots(t.dot)};-webkit-mask-image:radial-gradient(1100px 700px at 50% 45%,transparent 35%,#000 80%);z-index:0}</style></head><body>
<div class="dots"></div>
<div style="${abs(0, 46, `width:${W}px;text-align:center;z-index:30`)}">
  <span style="display:inline-block;padding:9px 22px;border-radius:99px;background:#fff;box-shadow:0 0 0 1.5px ${t.line};font:800 17px Nunito;letter-spacing:.24em;text-transform:uppercase;color:${t.accent}">${p.kicker}</span>
  <div style="font:600 ${p.hs || 128}px/.98 Fraunces;letter-spacing:-.035em;color:${t.ink};margin-top:16px">${p.h1}</div>
  ${p.h2 ? `<div style="font:600 italic ${p.h2s || 104}px/1 Fraunces;letter-spacing:-.03em;color:${t.accent};margin-top:2px">${p.h2}</div>` : ''}
  <div style="font:600 29px/1.3 Nunito;color:${t.sub};margin-top:${p.h2 ? 12 : 18}px">${p.sub}</div>
</div>
<div style="${abs(58, p.statY || 486, 'display:flex;flex-direction:column;gap:18px;z-index:22')}">${p.stats.map(([n, l]) => stat(t, n, l)).join('')}</div>
${p.seal ? seal(t, ...p.seal) : ''}
${p.hero}
${chipRow(t, p.chips)}
<div style="${abs(W - 250, H - 40, `width:220px;text-align:right;font:600 17px Fraunces;color:${t.sub};opacity:.8;z-index:25`)}">QuietWins<em>Money</em></div>
<script>${M12.COLOR_IN}</script></body></html>`;
}

// ---------- colour stories ----------
const T = {
  sage:     { bg: '#E3F0E8', glow: 'rgba(120,190,150,.45)', dot: 'rgba(30,90,60,.16)', ink: '#173A2C', accent: '#2C8259', sub: '#3F6152', line: '#C3DDCD', seal: 'linear-gradient(140deg,#3FA274,#21704C)', chipDot: '#8FE0B5', shadow: 'rgba(23,58,44,.45)' },
  peach:    { bg: '#FFEBDD', glow: 'rgba(255,170,130,.45)', dot: 'rgba(160,70,30,.14)', ink: '#4A2216', accent: '#D9572F', sub: '#7A4632', line: '#F6CDB6', seal: 'linear-gradient(140deg,#F07B4E,#C94A24)', chipDot: '#FFB48F', shadow: 'rgba(74,34,22,.42)' },
  butter:   { bg: '#FFF2CF', glow: 'rgba(255,205,110,.5)', dot: 'rgba(120,90,20,.15)', ink: '#1E2A55', accent: '#C9800F', sub: '#4A5480', line: '#F1D99A', seal: 'linear-gradient(140deg,#2F3F7D,#1B2652)', chipDot: '#FFC94D', shadow: 'rgba(30,42,85,.42)' },
  coral:    { bg: '#FDE4E4', glow: 'rgba(240,120,140,.4)', dot: 'rgba(150,30,60,.14)', ink: '#3B0F22', accent: '#CF2F5B', sub: '#6E3448', line: '#F4C2CC', seal: 'linear-gradient(140deg,#E2466F,#A91E47)', chipDot: '#FF9BB4', shadow: 'rgba(59,15,34,.42)' },
  forest:   { bg: '#ECE6D7', glow: 'rgba(150,175,120,.45)', dot: 'rgba(40,70,45,.15)', ink: '#1F3A2A', accent: '#8A4E2B', sub: '#4C5E4F', line: '#D8CCB0', seal: 'linear-gradient(140deg,#3D6B4E,#1F3A2A)', chipDot: '#E8B27A', shadow: 'rgba(31,58,42,.45)' },
  mauve:    { bg: '#F6E2EA', glow: 'rgba(210,130,170,.42)', dot: 'rgba(120,30,80,.14)', ink: '#45112E', accent: '#B03F78', sub: '#714560', line: '#EDC3D5', seal: 'linear-gradient(140deg,#C2558C,#8C2A5E)', chipDot: '#F6A9CB', shadow: 'rgba(69,17,46,.42)' },
  lavender: { bg: '#ECE6FA', glow: 'rgba(165,140,235,.45)', dot: 'rgba(70,40,150,.14)', ink: '#26184F', accent: '#6E4CCF', sub: '#55497E', line: '#D6CCF2', seal: 'linear-gradient(140deg,#E05C93,#B23A70)', chipDot: '#C3B2FF', shadow: 'rgba(38,24,79,.42)' },
  sky:      { bg: '#E1EFFB', glow: 'rgba(120,175,235,.45)', dot: 'rgba(30,80,150,.14)', ink: '#14325A', accent: '#2A72C2', sub: '#40618A', line: '#C3DAF1', seal: 'linear-gradient(140deg,#F08AA8,#D45A82)', chipDot: '#9FD0FF', shadow: 'rgba(20,50,90,.4)' },
  blossom:  { bg: '#FDE7EE', glow: 'rgba(245,150,180,.42)', dot: 'rgba(160,40,90,.13)', ink: '#561A39', accent: '#D24F7E', sub: '#7D4A62', line: '#F5C6D6', seal: 'linear-gradient(140deg,#7CB87A,#4E8C4C)', chipDot: '#FFB3CB', shadow: 'rgba(86,26,57,.38)' },
  sunny:    { bg: '#E3F4EF', glow: 'rgba(130,210,190,.45)', dot: 'rgba(20,110,90,.14)', ink: '#203A4A', accent: '#E0663D', sub: '#46636F', line: '#C2E3DA', seal: 'linear-gradient(140deg,#FFB547,#F08A2A)', chipDot: '#FFC774', shadow: 'rgba(32,58,74,.4)' },
};

// ---------- the 10 listings (facts from each product's listing pack) ----------
const C = (k) => cards(k);
const L = {
  'money-app': { t: 'sage', p: (t) => ({
    kicker: 'Budget app · phone + laptop', h1: 'Money Planner', h2: 'App', sub: 'See what is safe to spend, every single day',
    stats: [['5', 'colour themes'], ['1×', 'pay once'], ['0', 'bank logins']], seal: ['Try the', 'free demo'],
    hero: laptop(t, img('shop-banner/shots/mp-laptop-home.png'), 330, 418, 880) + phone(img('shop-banner/shots/mp-phone-home.png'), 1128, 520, 212, { rot: 4, ratio: 626 / 390 }),
    chips: ['Bills', 'Calendar', 'Debt payoff', 'Savings goals', 'Works offline'] }) },
  'adhd-app': { t: 'peach', p: (t) => ({
    kicker: 'For ADHD brains · phone + laptop', h1: 'ADHD Budget', h2: 'Planner App', sub: 'One number: what is safe to spend until payday',
    stats: [['4', 'calm themes'], ['1×', 'pay once'], ['0', 'bank logins']], seal: ['Works', 'offline'],
    hero: laptop(t, img('adhd-budget-app/screenshots/app/home-peach-light-laptop.png'), 330, 430, 880) + phone(img('adhd-budget-app/screenshots/app/home-sage-light-phone.png'), 1128, 530, 212, { rot: 4, ratio: 2.1 }),
    chips: ['Paycheck budget', 'Bills', 'Debt payoff', 'Subscriptions'] }) },
  'budget-2027': { t: 'butter', p: (t) => ({
    kicker: 'Google Sheets + Excel · 2027', h1: 'Budget Spreadsheet', h2: '2027', hs: 116, sub: 'Annual + monthly budget. Set it up once, use it all year',
    stats: [['29', 'tabs'], ['12', 'currencies'], ['2', 'themes']], seal: ['Instant', 'download'],
    hero: laptop(t, img('product-3/mockup-shots/a-dashboard.png'), 330, 430, 880, { pos: '0 0' }) + phone(img('product-3/mockup-shots/a-log.png'), 1128, 530, 212, { rot: 4, pos: '0 0' }),
    chips: ['Monthly budget', 'Bill tracker', 'Debt payoff', 'Expense tracker'] }) },
  'debt': { t: 'coral', p: (t) => ({
    kicker: 'Google Sheets + Excel', h1: 'Debt Payoff', h2: 'Tracker', sub: 'Type your debts once. See your debt-free date',
    stats: [['15', 'debts'], ['4', 'payoff methods'], ['2', 'themes']], seal: ['Snowball +', 'avalanche'],
    hero: laptop(t, img('shop-banner/shots/debt2-dash-top.png'), 330, 430, 880, { pos: '0 0' }) + phone(img('shop-banner/shots/debt2-cards-night.png'), 1128, 530, 212, { rot: 4, pos: '0 0' }),
    chips: ['Debt-free date', 'Charts', 'Milestones', 'Credit cards + loans'] }) },
  'book-tracker': { t: 'forest', p: (t) => ({
    kicker: 'Google Sheets + Excel', h1: 'Book Tracker', h2: 'Spreadsheet', sub: 'Type each book once. Shelves, covers and stats fill in',
    stats: [['13', 'tabs'], ['2', 'themes'], ['Auto', 'book covers']], seal: ['Cozy', 'library'],
    hero: laptop(t, img('book-tracker/mockup-shots/b-shelves.png'), 330, 430, 880, { pos: '0 0' }) + phone(img('book-tracker/mockup-shots/b-dashboard.png'), 1128, 530, 212, { rot: 4, pos: '0 0' }),
    chips: ['Reading log', 'TBR list', 'Reading challenge', 'Yearly stats'] }) },
  'reading-journal': { t: 'mauve', p: (t) => ({
    kicker: 'Digital · GoodNotes · iPad + Android', h1: 'Reading Journal', h2: 'Book Tracker', sub: 'Shelves to colour, book reviews, TBR and challenges',
    stats: [['256', 'pages'], ['200', 'books'], ['5', 'colours']], seal: ['Hyper-', 'linked'],
    hero: tablet(t, img('shop-banner/shots/journal-shelf-blush.jpg'), 350, 418, 800) + pencil(1180, 590, 14),
    chips: ['Book reviews', 'Moodboards', 'TBR', 'Reading challenges'] }) },
  'planner': { t: 'lavender', p: (t) => ({
    kicker: 'GoodNotes · Notability · Android', h1: 'ADHD Digital', h2: 'Planner 2027', sub: 'One calm page for today. Every tab one tap away',
    stats: [['343', 'pages'], ['10k+', 'links'], ['5', 'colours']], seal: ['Undated', 'too'],
    hero: tablet(t, img('shop-banner/shots/planner-day-rose.jpg'), 350, 418, 800) + pencil(1180, 590, 14),
    chips: ['Daily pages', 'Brain dump', 'Dopamine menu', 'Habit tracker'] }) },
  'bundle': { t: 'sky', p: (t) => ({
    kicker: 'Printable · Letter · A4 · A6', h1: 'Savings Challenge', h2: 'Bundle 2027', hs: 118, sub: '70 money challenges to print, colour in and celebrate',
    stats: [['70', 'challenges'], ['3', 'sizes'], ['$10k', 'goal page']], seal: ['Cash', 'stuffing'],
    hero: paper(img('savings-challenge-bundle/shots/A6-05.png'), 345, 462, 340, { rot: -9, z: 5 }) + paper(img('savings-challenge-bundle/shots/A6-01.png'), 575, 418, 360, { rot: 0, z: 7 })
      + paper(img('savings-challenge-bundle/shots/A6-12.png'), 830, 462, 340, { rot: 9, z: 6 }),
    chips: ['Low income friendly', '100 envelope', '52 week', 'Emergency fund'] }) },
  'bloom': { t: 'blossom', p: (t) => ({
    kicker: 'Printable · A6 binder · A4 · Letter', h1: 'Savings Challenge', h2: 'Binder · Birth Flowers', hs: 118, h2s: 84, sub: 'A new flower to colour every month of the year',
    stats: [['12', 'birth flowers'], ['4', 'goal levels'], ['51', 'cards']], seal: ['$100 to', '$500'], statY: 470,
    hero: M12.place(C('bloom')[3 + 3], 350, 470, 330, { rot: -9, z: 5, used: .7 }) + M12.place(C('bloom')[0], 585, 420, 345, { z: 8 }) + M12.place(C('bloom')[15 + 4], 835, 470, 330, { rot: 9, z: 6, used: .45 }),
    chips: ['Colour as you save', 'Cash stuffing', 'Low income friendly'] }) },
  'critters': { t: 'sunny', p: (t) => ({
    kicker: 'Printable · A6 binder · A4 · Letter', h1: '2027 Savings', h2: 'Challenge', sub: '12 kawaii critters cheer you on, one month at a time',
    stats: [['12', 'cute critters'], ['4', 'goal levels'], ['51', 'cards']], seal: ['$100 to', '$500'], statY: 470,
    hero: M12.place(C('critters')[3 + 2], 350, 470, 330, { rot: -9, z: 5, used: .7 }) + M12.place(C('critters')[0], 585, 420, 345, { z: 8 }) + M12.place(C('critters')[27 + 6], 835, 470, 330, { rot: 9, z: 6, used: .45 }),
    chips: ['Colour as you save', 'Cash stuffing', 'Low income friendly'] }) },
};

async function main() {
  const only = process.argv.slice(2);
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const [k, v] of Object.entries(L)) {
    if (only.length && !only.includes(k)) continue;
    const t = T[v.t];
    await pg.setContent(page(t, v.p(t)), { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, `thumb-${k}.jpg`), type: 'jpeg', quality: 92 });
    console.log('  ', k);
  }
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { L, T };
