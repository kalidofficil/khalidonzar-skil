// Branded first photo (thumbnail) for every QuietWinsMoney listing: one template, one look.
// 3000 x 2250 (Etsy 4:3). Fonts: Allura (script) + Fraunces (serif) + Nunito. Colours: plum, pink, gold, cream.
// Every screen is a real screenshot of the product. No AI images.
//   node shop-banner/make_thumbs.mjs          all
//   node shop-banner/make_thumbs.mjs journal  only some
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOP = HERE + '../', OUT = HERE + 'thumbnails/';
const b64 = (f) => readFileSync(f).toString('base64');
const img = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${b64(f)}`;
const RJ = SHOP + 'digital-reading-journal/fonts/';
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64(RJ + 'allura-latin-400-normal.woff2')}) format('woff2')}`;
const W = 1500, H = 1125;
const GOLD = '#E2B979', CREAM = '#FFF4EE', PINK = '#F2B8CD';
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
const svgUrl = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const GRAIN = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`);
const STAR = (x, y, s, c = GOLD, o = 1) => `<svg style="${abs(x, y, `opacity:${o};z-index:3`)}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10z" fill="${c}"/></svg>`;

// ---------- devices ----------
const SHINE = '<div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.18),transparent 36%)"></div>';
const shadowUnder = (x, y, w, z) => `<div style="${abs(x + w * .06, y, `width:${w * .88}px;height:${w * .08}px;border-radius:50%;background:radial-gradient(closest-side,rgba(10,2,8,.75),transparent);filter:blur(12px);z-index:${z - 1}`)}"></div>`;
function laptop(src, x, y, w, { z = 4, pos = '50% 0' } = {}) {
  const sh = w * .625, bz = w * .022;
  return shadowUnder(x - w * .02, y + sh + w * .005, w * 1.04, z) + `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * .03}px ${w * .03}px 6px 6px;background:linear-gradient(160deg,#2A2228,#0E0A0D);box-shadow:0 0 0 2.5px #E7C3BC inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:6px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">${SHINE}</div></div>
    <div style="position:relative;margin-left:${-w * .07}px;width:${w * 1.14}px;height:${w * .032}px;border-radius:0 0 ${w * .04}px ${w * .04}px;background:linear-gradient(180deg,#F8E3DE,#E0B9B2 55%,#B88E88)">
      <div style="${abs(w * .57 - w * .08, 0, `width:${w * .16}px;height:${w * .011}px;border-radius:0 0 8px 8px;background:#C99C95`)}"></div></div></div>`;
}
function phone(src, x, y, w, { z = 7, rot = 0, ratio = 2.05, pos = '50% 0' } = {}) {
  const bz = w * .05, sh = (w - bz * 2) * ratio, h = sh + bz * 2;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .16}px;background:linear-gradient(150deg,#5A4B54,#1A1418 30%,#110C0F 70%,#4A3B44);box-shadow:0 0 0 2px #E7C3BC inset,0 40px 60px -24px rgba(0,0,0,.85)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .12}px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div>
    <div style="${abs(w / 2 - w * .14, bz + 7, `width:${w * .28}px;height:${w * .075}px;border-radius:99px;background:#0B080A`)}"></div></div>`;
}
function tablet(src, x, y, w, { z = 4, rot = 0, pos = '50% 0' } = {}) {
  const bz = w * .032, sh = (w - bz * 2) * .75, h = sh + bz * 2;
  return shadowUnder(x, y + h - w * .02, w, z) + `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .045}px;background:linear-gradient(150deg,#55474F,#1C1519 28%,#120D10 64%,#43363E);box-shadow:0 0 0 2.5px #E7C3BC inset,0 50px 70px -36px rgba(0,0,0,.9)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .018}px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div></div>`;
}

// ---------- template ----------
const stat = (n, l) => `<div style="width:150px;padding:14px 0 12px;border-radius:18px;text-align:center;background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1.3px rgba(226,185,121,.55),0 18px 30px -18px rgba(0,0,0,.7);backdrop-filter:blur(4px)">
  <div style="font:600 44px/1 Fraunces;color:${GOLD};letter-spacing:-.02em">${n}</div>
  <div style="font:800 12px/1.25 Nunito;letter-spacing:.14em;text-transform:uppercase;color:${CREAM};margin-top:8px">${l}</div></div>`;
const seal = (l1, l2) => `<div style="${abs(1124, 372, 'width:170px;height:170px;border-radius:50%;z-index:12;display:grid;place-items:center;text-align:center;transform:rotate(8deg);background:radial-gradient(circle at 35% 30%,#F4D9A6,#E2B979 55%,#BF9150);box-shadow:0 18px 34px -12px rgba(0,0,0,.6),inset 0 0 0 7px rgba(255,255,255,.25)')}">
  <div style="position:absolute;inset:12px;border-radius:50%;border:1.5px dashed rgba(58,18,48,.45)"></div>
  <div style="font:800 15px/1.3 Nunito;letter-spacing:.2em;text-transform:uppercase;color:#3A1230">${l1}<div style="font:600 italic 34px/1.05 Fraunces;letter-spacing:-.01em;text-transform:none;margin:4px 0">${l2}</div>✦ ✦ ✦</div></div>`;
const pill = (t) => `<span style="padding:13px 24px;border-radius:99px;background:rgba(42,12,34,.72);box-shadow:inset 0 0 0 1.4px ${GOLD};font:800 16.5px Nunito;letter-spacing:.14em;text-transform:uppercase;color:${CREAM};white-space:nowrap"><span style="color:${GOLD}">✦</span>&nbsp; ${t}</span>`;

const page = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>${FX}*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;background:
 radial-gradient(640px 420px at 50% 66%,rgba(194,102,141,.42),transparent 70%),
 radial-gradient(700px 460px at 100% 100%,rgba(126,40,86,.8),transparent 70%),
 radial-gradient(640px 420px at 0% 0%,rgba(110,36,78,.75),transparent 70%),
 linear-gradient(165deg,#43163A 0%,#2E0E27 55%,#220A1C 100%)}
.grain{position:absolute;inset:0;background:${GRAIN};opacity:.07;mix-blend-mode:overlay;z-index:30;pointer-events:none}</style></head><body>

<!-- stage glow + floor line -->
<div style="${abs(150, 930, `width:1200px;height:150px;background:radial-gradient(closest-side,rgba(242,184,205,.28),transparent);z-index:1`)}"></div>

<!-- header -->
<div style="${abs(0, 68, `width:${W}px;text-align:center;z-index:10`)}">
  <div style="display:flex;align-items:center;justify-content:center;gap:18px;font:800 19px Nunito;letter-spacing:.34em;text-transform:uppercase;color:${GOLD}">
    <i style="width:70px;height:1.5px;background:linear-gradient(90deg,transparent,${GOLD})"></i>${p.kicker}<i style="width:70px;height:1.5px;background:linear-gradient(90deg,${GOLD},transparent)"></i></div>
  <div style="font:400 ${p.scriptSize || 150}px/1 Allura;color:${PINK};margin-top:6px;text-shadow:0 8px 30px rgba(0,0,0,.35)">${p.script}</div>
  <div style="font:600 ${p.serifSize || 112}px/1 Fraunces;letter-spacing:-.03em;color:${CREAM};margin-top:-18px;text-shadow:0 10px 40px rgba(0,0,0,.4)">${p.serif}</div>
  <div style="font:600 27px/1.3 Nunito;color:#F6D9E4;margin-top:16px">${p.sub}</div>
</div>

<!-- stats -->
<div style="${abs(205, 470, 'display:flex;flex-direction:column;gap:16px;z-index:12')}">${p.stats.map(([n, l]) => stat(n, l)).join('')}</div>
${seal(...(p.seal || ['Instant', 'Download']))}

<!-- devices -->
${p.devices}

<!-- footer -->
<div style="${abs(0, 990, `width:${W}px;display:flex;justify-content:center;gap:16px;z-index:12`)}">${p.pills.map(pill).join('')}</div>
<div style="${abs(0, 1058, `width:${W}px;text-align:center;font:600 22px Fraunces;letter-spacing:-.01em;color:${CREAM};z-index:12`)}">QuietWins<em style="color:${PINK}">Money</em> <span style="font:800 12px Nunito;letter-spacing:.3em;color:${GOLD};margin-left:10px">· INSTANT DOWNLOAD ·</span></div>
${STAR(1150, 130, 24)}${STAR(320, 220, 16, PINK, .9)}${STAR(1210, 300, 13, PINK, .8)}${STAR(260, 110, 12, GOLD, .7)}
<div class="grain"></div></body></html>`;

// ---------- the products ----------
const S = (f) => img(SHOP + f);
const PRODUCTS = {
  journal: {
    kicker: 'Digital · Hyperlinked · GoodNotes', script: 'Reading', serif: 'Journal',
    sub: 'Book tracker, reviews, TBR &amp; reading challenges',
    stats: [['256', 'pages'], ['200', 'books'], ['5', 'colours']],
    pills: ['GoodNotes · Notability', 'iPad &amp; Android', 'Hyperlinked tabs'],
    devices: tablet(S('shop-banner/shots/reading-journal-moodboard.jpg'), 800, 480, 430, { z: 3, rot: 5 })
      + tablet(S('shop-banner/shots/journal-review-rose.jpg'), 345, 505, 600, { z: 5, rot: -2 }),
  },
  planner: {
    kicker: 'Digital · Hyperlinked · 2027', script: 'Calm', serif: 'Planner 2027',
    sub: 'Daily, weekly &amp; monthly pages for busy brains',
    stats: [['343', 'pages'], ['365', 'day pages'], ['32', 'tools']],
    pills: ['GoodNotes · Notability', 'Dated &amp; undated', '5 colours'],
    devices: tablet(S('shop-banner/shots/planner-2027-cover.jpg'), 800, 480, 430, { z: 3, rot: 5 })
      + tablet(S('shop-banner/shots/planner-day-rose.jpg'), 345, 505, 600, { z: 5, rot: -2 }),
  },
  booktracker: {
    kicker: 'Google Sheets · Excel', script: 'Cozy Library', serif: 'Book Tracker', scriptSize: 132,
    sub: 'Type each book once. Your shelves fill in by themselves.',
    stats: [['13', 'tabs'], ['2', 'themes'], ['ISBN', 'auto covers']],
    pills: ['Auto shelves &amp; charts', 'TBR jar', 'Reading challenge'],
    devices: laptop(S('book-tracker/mockup-shots/b-shelves.png'), 380, 478, 700, { pos: '50% 0' })
      + phone(S('book-tracker/mockup-shots/b-dashboard.png'), 1010, 556, 176, { rot: 4 }),
  },
  paycheck: {
    kicker: 'Google Sheets · Excel · 2027', script: 'Cozy', serif: 'Paycheck Budget',
    sub: 'Know what’s safe to spend until payday',
    stats: [['16', 'tabs'], ['2', 'themes'], ['4', 'printables']],
    pills: ['Weekly · biweekly · monthly', 'Debt &amp; savings', 'ADHD-friendly'],
    devices: laptop(S('product-2/mockup-shots/b-paycheck-plan.png'), 380, 478, 700, { pos: '50% 0' })
      + phone(S('product-2/mockup-shots/b-today.png'), 1010, 556, 176, { rot: 4 }),
  },
  setitonce: {
    kicker: 'Google Sheets · Excel · 2027', script: 'Set-It-Once', serif: 'Budget 2027', scriptSize: 138,
    sub: 'Type your bills once. The whole year fills in by itself.',
    stats: [['29', 'tabs'], ['13', 'auto charts'], ['2', 'themes']],
    pills: ['Monthly &amp; yearly', 'Debt payoff', 'Any currency'],
    devices: laptop(S('product-3/mockup-shots/a-dashboard.png'), 380, 478, 700, { pos: '50% 0' })
      + phone(S('product-3/mockup-shots/a-log.png'), 1010, 556, 176, { rot: 4, pos: '0 0' }),
  },
  app: {
    kicker: 'Phone &amp; computer · works offline', script: 'ADHD-friendly', serif: 'Budget App', scriptSize: 132,
    sub: 'One number: what’s safe to spend until payday',
    stats: [['4', 'themes'], ['20', 'currencies'], ['0', 'bank logins']],
    pills: ['Bill calendar', 'Debt payoff', 'Pay once'],
    devices: laptop(S('adhd-budget-app/screenshots/app/spend-lavender-light-laptop.png'), 380, 478, 700, { pos: '50% 0' })
      + phone(S('adhd-budget-app/screenshots/app/home-lavender-light-phone.png'), 1010, 556, 176, { rot: 4, ratio: 2.1 }),
  },
  moneyplanner: {
    kicker: 'Phone &amp; laptop · works offline', script: 'Money', serif: 'Planner App',
    sub: 'Your monthly budget, like a paper planner',
    stats: [['12', 'tools'], ['12', 'month tabs'], ['40', 'currencies']],
    seal: ['Try the', 'Free demo'],
    pills: ['Monthly envelopes', 'Bill calendar', 'PIN lock'],
    devices: laptop(S('shop-banner/shots/mp-laptop-home.png'), 380, 478, 700, { pos: '50% 0' })
      + phone(S('shop-banner/shots/mp-phone-home.png'), 1010, 556, 190, { rot: 4, ratio: 626 / 390 }),
  },
  debt: {
    kicker: 'Google Sheets · Excel · Numbers', script: 'Debt-Free', serif: 'Payoff Planner', scriptSize: 140,
    sub: 'Type your debts once. See your debt-free date.',
    stats: [['10', 'debts'], ['3', 'ways compared'], ['50 yr', 'schedule']],
    pills: ['Snowball &amp; avalanche', 'Auto chart', 'ADHD-friendly'],
    devices: laptop(S('shop-banner/shots/debt-plan-top.png'), 380, 478, 700, { pos: '0 0' })
      + phone(S('shop-banner/shots/debt-plan-order.png'), 1010, 556, 176, { rot: 4, pos: '0 0' }),
  },
};

const only = process.argv.slice(2);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const [k, p] of Object.entries(PRODUCTS)) {
  if (only.length && !only.includes(k)) continue;
  await pg.setContent(page(p), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}thumb-${k}.jpg`, type: 'jpeg', quality: 92 });
  console.log(k);
}
await browser.close();
