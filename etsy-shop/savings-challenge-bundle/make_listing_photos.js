/*
 * make_listing_photos.js: listing photos for the Savings Challenge Bundle 2027.
 *   node build_bundle.js && node build_bundle.js used Letter   (then pdftoppm, see README)
 *   node make_listing_photos.js [01 02 ...]
 * Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3). Real pages of the PDF; binder, paper,
 * stickers and backgrounds drawn in CSS. No AI images. Key content stays inside the centre square
 * so Etsy thumbnails show it all.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const B = require('./build_bundle.js');
const { P, PAL, SHAPES, RAINBOW, FONTS, CH } = B;

const W = 1500, H = 1125;
const OUT = path.join(__dirname, 'listing-photos');
const SH = path.join(__dirname, 'shots');
const pad = (n) => String(n).padStart(2, '0');
const src = (kind, n) => 'file://' + path.join(SH, `${kind}-${pad(n)}.png`);
const PG = Object.fromEntries(CH.map((c, i) => [c.title + (CH.slice(0, i).some((d) => d.title === c.title) ? ' 2' : ''), i + 5]));
const num = (t) => { if (!PG[t]) throw new Error('no page ' + t); return PG[t]; };

// ---------- pieces ----------
// A printed page (Letter ratio 8.5 x 11) with a soft shadow.
const page = (n, x, y, w, { rot = 0, used = false, z = 5, kind } = {}) =>
  `<img src="${src(kind || (used ? 'U' : 'L'), n)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);z-index:${z};border-radius:3px;box-shadow:0 2px 3px rgba(90,31,67,.12),0 18px 40px rgba(90,31,67,.22)">`;
// A6 ring binder (open), drawn in CSS, with an A6 page inside.
function binder(x, y, w, n, { rot = 0, z = 6, col = '#F4B6CB', col2 = '#E795B3' } = {}) {
  const h = w * 0.78, pw = w * 0.43, ph = pw * 1.41;
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);z-index:${z}">
    <div style="position:absolute;inset:0;border-radius:${w * 0.04}px;background:linear-gradient(135deg,${col},${col2});box-shadow:0 30px 60px rgba(90,31,67,.28),inset 0 0 0 ${w * 0.008}px rgba(255,255,255,.5)"></div>
    <div style="position:absolute;left:50%;top:0;bottom:0;width:${w * 0.05}px;margin-left:-${w * 0.025}px;background:linear-gradient(90deg,rgba(0,0,0,.12),rgba(255,255,255,.35),rgba(0,0,0,.12))"></div>
    <div style="position:absolute;left:${w * 0.05}px;top:${(h - ph) / 2}px;width:${pw}px;height:${ph}px;border-radius:4px;background:#FFF8F4;box-shadow:0 6px 14px rgba(90,31,67,.18)">
      <div style="position:absolute;inset:8% 10%;border:2px dashed #F2B8CD;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
        <div style="font:400 ${pw * 0.2}px Script;color:${P.berry}">Savings</div><div style="font:600 ${pw * 0.075}px Fraunces;color:${P.plum}">Envelope</div>
        <div style="font:700 ${pw * 0.045}px Inter;letter-spacing:.2em;color:${P.goldDeep};margin-top:6%">CASH · A6</div></div></div>
    <img src="${src('A6', n)}" style="position:absolute;right:${w * 0.05}px;top:${(h - ph) / 2}px;width:${pw}px;height:${ph}px;border-radius:4px;box-shadow:0 6px 14px rgba(90,31,67,.2)">
    ${[0.22, 0.5, 0.78].map((t) => `<div style="position:absolute;left:50%;top:${h * t - w * 0.03}px;width:${w * 0.09}px;height:${w * 0.06}px;margin-left:-${w * 0.045}px;border:${w * 0.011}px solid #D9D2D6;border-radius:50%;box-shadow:0 2px 3px rgba(0,0,0,.2)"></div>`).join('')}
  </div>`;
}
const sticker = (x, y, txt, { bg = P.berry, fg = '#fff', rot = -4, size = 22, z = 20, emoji = '' } = {}) =>
  `<div style="position:absolute;left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg);background:${bg};color:${fg};font:800 ${size}px Inter;padding:${size * 0.5}px ${size * 0.95}px;border-radius:${size * 2}px;border:${size * 0.22}px solid #fff;box-shadow:0 10px 24px rgba(90,31,67,.25);white-space:nowrap;display:flex;gap:${size * 0.4}px;align-items:center">${emoji ? `<span style="font-family:'Noto Color Emoji'">${emoji}</span>` : ''}${txt}</div>`;
const seal = (x, y, s, a, b) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:22;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F8DDA6,#E2B979 60%,#B8862E);box-shadow:0 14px 30px rgba(90,31,67,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:rotate(-8deg)">
  <div style="position:absolute;inset:${s * 0.06}px;border:2px dashed rgba(90,31,67,.35);border-radius:50%"></div>
  <div style="font:800 ${s * 0.085}px Inter;letter-spacing:.2em;color:${P.plum}">${a}</div><div style="font:400 ${s * 0.27}px Script;color:${P.plum};line-height:.9">${b}</div><div style="font:800 ${s * 0.07}px Inter;letter-spacing:.3em;color:${P.plum}">✦ ✦ ✦</div></div>`;
function confetti(seed, n = 22, area = [0, 0, W, H], avoid = null) {
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const keys = Object.keys(SHAPES); let out = '';
  for (let i = 0; i < n; i++) {
    let x, y, t = 0; do { x = area[0] + r() * area[2]; y = area[1] + r() * area[3]; } while (avoid && x > avoid[0] && x < avoid[0] + avoid[2] && y > avoid[1] && y < avoid[1] + avoid[3] && t++ < 50);
    const p = PAL[RAINBOW[i % 6]], sz = 34 + r() * 40;
    out += `<svg viewBox="0 0 100 100" style="position:absolute;left:${x}px;top:${y}px;width:${sz}px;transform:rotate(${Math.round(r() * 60 - 30)}deg);z-index:1;opacity:.95" fill="${i % 2 ? p[2] : p[1]}" stroke="${p[0]}" stroke-opacity=".5" stroke-width="4">${SHAPES[keys[(i * 5) % keys.length]]}</svg>`;
  }
  return out;
}
const bg = (k = 0) => {
  const g = [['#FDE3EC', '#FBEFF3'], ['#FFF1E6', '#FDE7EF'], ['#EEE8FB', '#FDEDF3'], ['#E8F6EF', '#FDF1F5']][k % 4];
  return `<div style="position:absolute;inset:0;background:linear-gradient(160deg,${g[0]},${g[1]})"></div>
  <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(178,75,121,.16) 1.6px,transparent 1.8px);background-size:28px 28px"></div>
  <div style="position:absolute;inset:18px;border:3px dashed rgba(178,75,121,.35);border-radius:28px;pointer-events:none;z-index:30"></div>`;
};
const banner = (txt) => `<div style="position:absolute;left:0;top:0;width:${W}px;height:44px;z-index:31;background:${P.plum};color:${P.cream};display:flex;align-items:center;justify-content:center;font:800 15px Inter;letter-spacing:.3em">${txt}</div>`;
const title = (y, a, b, sub = '', { size = 92, col = P.plum } = {}) => `<div style="position:absolute;left:0;top:${y}px;width:${W}px;text-align:center;z-index:25">
  ${a ? `<div style="font:400 ${size * 1.05}px/0.95 Script;color:${P.berry}">${a}</div>` : ''}<div style="font:600 ${size * 0.62}px/1.05 Fraunces;color:${col};letter-spacing:-1px">${b}</div>
  ${sub ? `<div style="font:600 22px/1.4 Inter;color:${P.muted};margin-top:10px">${sub}</div>` : ''}</div>`;
const brand = () => `<div style="position:absolute;left:0;bottom:34px;width:${W}px;text-align:center;z-index:25;font:600 22px Fraunces;color:${P.plum}">QuietWins<em style="color:${P.berry}">Money</em> <span style="font:800 13px Inter;letter-spacing:.3em;color:${P.goldDeep};margin-left:12px">SAVINGS CHALLENGE BUNDLE 2027</span></div>`;
const chips = (x, y, list, z = 25) => `<div style="position:absolute;left:${x}px;top:${y}px;z-index:${z};display:flex;gap:10px">${list.map(([t, k]) => `<span style="background:${PAL[k][0]};color:#fff;font:800 15px Inter;letter-spacing:.12em;padding:9px 16px;border-radius:20px;box-shadow:0 6px 14px rgba(90,31,67,.18)">${t}</span>`).join('')}</div>`;

// ---------- photos ----------
const PHOTOS = [
  ['01-cover', () => bg(0) + confetti(3, 26, [30, 60, 1440, 1020], [150, 40, 1200, 1020]) + banner('✦ INSTANT DOWNLOAD · PRINTABLE PDF · US LETTER · A4 · A6 ✦') +
    title(70, 'Savings Challenge', 'Bundle 2027', '', { size: 104 }) +
    page(num('Vacation Fund'), 255, 370, 330, { rot: -9, used: true, z: 4 }) +
    page(num('100 Envelope Challenge'), 585, 330, 340, { rot: 0, used: true, z: 7 }) +
    page(num('$5,000 Challenge'), 920, 370, 330, { rot: 8, used: true, z: 5 }) +
    binder(500, 660, 500, num('Coffee Fund'), { rot: -2, z: 9 }) +
    seal(1100, 175, 170, 'INSTANT', 'Download') +
    sticker(215, 260, '70 challenges', { emoji: '🎯', bg: P.berry, rot: -6, size: 26 }) +
    sticker(205, 900, 'Cash stuffing A6', { emoji: '💌', bg: P.mint, rot: 5, size: 22 }) +
    sticker(1040, 930, 'Real 2027 dates', { emoji: '📆', bg: P.goldDeep, rot: -4, size: 22 })],

  ['02-whats-included', () => {
    const ns = Array.from({ length: 70 }, (_, i) => i + 5);
    const cols = 14, tw = 92, th = tw * 1.294, gx = 8, x0 = (W - cols * (tw + gx) + gx) / 2;
    return bg(1) + banner('✦ EVERYTHING YOU GET ✦') + title(64, 'What\'s included', '74 printable pages', '', { size: 92 }) +
      ns.map((n, i) => `<img src="${src('L', n)}" style="position:absolute;left:${x0 + (i % cols) * (tw + gx)}px;top:${300 + Math.floor(i / cols) * (th + 10)}px;width:${tw}px;border-radius:2px;z-index:5;box-shadow:0 4px 10px rgba(90,31,67,.18)">`).join('') +
      chips(255, 975, [['28 THEMED FUNDS', 'berry'], ['ENVELOPE', 'mint'], ['52 WEEK', 'gold'], ['30-DAY', 'lav'], ['TRACKERS', 'sky']]) + brand();
  }],

  ['03-how-to-play', () => bg(2) + banner('✦ EASY, FUN, ADHD-FRIENDLY ✦') + title(64, 'How to play', 'Save, colour in, celebrate', '', { size: 92 }) +
    [['Pick a challenge', 'Any amount, any order.', 'berry'], ['Save, then colour', 'One cell each time you save.', 'mint'], ['Watch it fill up', 'Fill the bar. Celebrate!', 'gold']].map(([t, d, k], i) =>
      `<div style="position:absolute;left:215px;top:${330 + i * 190}px;width:560px;height:160px;z-index:8;border-radius:30px;background:${PAL[k][2]};border:3px solid ${PAL[k][1]};display:flex;gap:24px;align-items:center;padding:0 30px;box-shadow:0 12px 28px rgba(90,31,67,.12)">
        <div style="flex:none;width:82px;height:82px;border-radius:50%;background:${PAL[k][0]};color:#fff;font:600 44px Fraunces;display:flex;align-items:center;justify-content:center">${i + 1}</div>
        <div><div style="font:400 50px/1 Script;color:${PAL[k][0]}">${t}</div><div style="font:600 21px Inter;color:${P.muted};margin-top:6px">${d}</div></div></div>`).join('') +
    page(num('Bubble Tea Fund'), 830, 320, 450, { rot: 4, used: true }) +
    sticker(1040, 840, 'Colour 1 cell', { emoji: '🖍️', bg: P.mint, rot: -5 }) + brand()],

  ['04-themed-funds', () => bg(0) + confetti(11, 16, [40, 80, 1420, 1000], [150, 40, 1200, 1020]) + banner('✦ 28 THEMED SAVINGS FUNDS ✦') + title(64, 'Save for what', 'you actually want', '', { size: 92 }) +
    [['House Deposit', -10], ['Wedding Fund', -5], ['Christmas Fund', 0], ['Pet Fund', 5], ['Car Fund', 10]].map(([t, r], i) => page(num(t), 215 + i * 200, 360 + Math.abs(i - 2) * 30, 280, { rot: r, used: i % 2 === 0, z: 5 + (i === 2 ? 3 : 0) })).join('') +
    chips(270, 860, [['🏡 HOUSE', 'gold'], ['💍 WEDDING', 'berry'], ['🎄 CHRISTMAS', 'mint'], ['🐾 PET', 'peach'], ['✈️ TRAVEL', 'sky']]) +
    `<div style="position:absolute;left:0;top:935px;width:${W}px;text-align:center;z-index:25;font:600 21px Inter;color:${P.muted}">Emergency · Vacation · Baby · Coffee · Bubble Tea · Self-care · Books · Tech · Back to School · Dentist · and more</div>` + brand()],

  ['05-envelope', () => bg(1) + banner('✦ CLASSIC ENVELOPE CHALLENGES ✦') + title(64, '100 Envelope', 'Challenge, 5 ways', '$325 · $1,275 · $5,050 · $10,100 · $25,250', { size: 92 }) +
    page(num('100 Envelope Challenge x2'), 220, 400, 330, { rot: -6 }) + page(num('100 Envelope Challenge x5'), 950, 400, 330, { rot: 6 }) +
    page(num('100 Envelope Challenge'), 560, 370, 380, { rot: 0, used: true, z: 8 }) +
    sticker(215, 880, 'Save $5,050', { emoji: '✉️', bg: P.berry, rot: -5, size: 26 }) + sticker(1015, 880, 'up to $25,250', { emoji: '💰', bg: P.mint, rot: 4, size: 24 }) + brand()],

  ['06-big-goals', () => bg(3) + banner('✦ $500 TO $50,000 ✦') + title(64, 'Dream big', 'Big-goal challenges', '10 colourful pages: $500, $1k, $2k, $3k, $5k, $10k, $15k, $20k, $25k, $50k', { size: 92 }) +
    page(num('$10,000 Challenge'), 230, 420, 340, { rot: -5 }) + page(num('$50,000 Challenge'), 930, 420, 340, { rot: 5 }) + page(num('$5,000 Challenge'), 575, 395, 360, { used: true, z: 8 }) +
    sticker(220, 905, '100 cells', { emoji: '🌈', bg: P.berry, rot: -4 }) + sticker(1050, 905, 'Shuffled amounts', { emoji: '🎲', bg: P.goldDeep, rot: 4 }) + brand()],

  ['07-2027-dates', () => bg(2) + banner('✦ READY-MADE 2027 CALENDAR CHALLENGES ✦') + title(64, '2027 dates', 'already filled in', '52 week · reverse · x5 · every Friday · biweekly paycheck · 12 month', { size: 92 }) +
    page(num('Every Friday in 2027'), 225, 410, 330, { rot: -5 }) + page(num('Biweekly Paycheck $2,000'), 945, 410, 330, { rot: 5 }) + page(num('52 Week Challenge 2027'), 570, 380, 370, { z: 8 }) +
    sticker(225, 890, '53 Fridays in 2027', { emoji: '🗓️', bg: P.mint, rot: -4 }) + sticker(1000, 890, 'Running totals', { emoji: '✓', bg: P.berry, rot: 4 }) + brand()],

  ['08-a6-binder', () => bg(0) + confetti(21, 14, [40, 80, 1420, 1000], [150, 40, 1200, 1020]) + banner('✦ FITS YOUR CASH STUFFING BINDER ✦') + title(64, 'A6 cash binder', 'size included', 'Print 1 per page at A6, or 4 per sheet on Letter / A4', { size: 92 }) +
    binder(260, 400, 760, num('Pet Fund'), { rot: -3 }) + page(num('Valentine Fund'), 1010, 430, 250, { rot: 7, kind: 'A6' }) +
    sticker(1000, 830, 'A6 · 105 × 148 mm', { emoji: '💌', bg: P.berry, rot: -4 }) + brand()],

  ['09-low-income', () => bg(3) + banner('✦ SMALL AMOUNTS COUNT ✦') + title(64, 'Low income &', '30-day mini challenges', 'Start with $50. Cells from $1.', { size: 92 }) +
    page(num('Mini $50 Challenge'), 230, 410, 320, { rot: -6, used: true }) + page(num('$100 in 30 Days'), 950, 410, 320, { rot: 6 }) + page(num('Mini $100 Challenge'), 590, 385, 330, { z: 8, used: true }) +
    sticker(225, 880, 'From $1 a cell', { emoji: '🌷', bg: P.berry, rot: -4 }) + sticker(1010, 880, '30 days', { emoji: '📅', bg: P.mint, rot: 4 }) + brand()],

  ['10-trackers', () => bg(1) + banner('✦ TRACKERS + MAKE YOUR OWN ✦') + title(64, 'Plus trackers', 'and blank challenges', 'No-spend month · thermometer · sinking funds · deposit log · goals · certificate', { size: 92 }) +
    [['No-Spend Month', -8], ['Savings Goal Thermometer', -3], ['Sinking Funds Tracker', 3], ['My Own Challenge', 8]].map(([t, r], i) => page(num(t), 225 + i * 270, 410 + (i % 2) * 20, 300, { rot: r, z: 5 + i })).join('') +
    sticker(560, 900, 'Write your own amounts', { emoji: '✏️', bg: P.plum, rot: -3 }) + brand()],

  ['11-sizes', () => bg(2) + banner('✦ 3 PDF SIZES IN YOUR DOWNLOAD ✦') + title(64, 'Print at home', 'Letter · A4 · A6', '', { size: 92 }) +
    page(num('Christmas Fund'), 250, 400, 380, { rot: -3 }) + page(num('Wedding Fund'), 690, 430, 350, { rot: 2 }) + `<img src="${src('A6', num('Coffee Fund'))}" style="position:absolute;left:1080px;top:520px;width:190px;z-index:6;transform:rotate(5deg);box-shadow:0 18px 40px rgba(90,31,67,.22)">` +
    sticker(300, 900, 'US Letter', { bg: P.berry, rot: -3 }) + sticker(735, 900, 'A4', { bg: P.mint, rot: 2 }) + sticker(1080, 900, 'A6', { bg: P.goldDeep, rot: 4 }) + brand()],

  ['12-download', () => bg(3) + banner('✦ INSTANT DOWNLOAD ✦') + title(64, 'Ready in', '1 minute', '', { size: 92 }) +
    `<div style="position:absolute;left:270px;top:340px;width:960px;z-index:8;background:#fff;border-radius:34px;border:3px solid ${P.line};box-shadow:0 20px 50px rgba(90,31,67,.14);padding:44px 56px">
      ${[['Buy and download', 'Etsy: You → Purchases → Download files', 'berry'], ['Open the PDF', 'Pick Letter, A4 or A6. Tap a name on the contents page to jump there.', 'mint'], ['Print and play', 'Print any page as many times as you like (personal use).', 'gold']].map(([t, d, k], i) =>
        `<div style="display:flex;gap:26px;align-items:center;margin:${i ? 30 : 0}px 0 0"><div style="flex:none;width:70px;height:70px;border-radius:50%;background:${PAL[k][0]};color:#fff;font:600 36px Fraunces;display:flex;align-items:center;justify-content:center">${i + 1}</div>
        <div><div style="font:600 32px Fraunces;color:${P.plum}">${t}</div><div style="font:600 21px Inter;color:${P.muted};margin-top:4px">${d}</div></div></div>`).join('')}
      <div style="margin-top:34px;padding-top:24px;border-top:2px dashed ${P.line};font:600 18px Inter;color:${P.muted};text-align:center">Digital file · nothing is shipped · designed, planned and tested by us, built with the help of AI tools</div></div>` +
    seal(1120, 200, 160, 'INSTANT', 'Download') + brand()]
];

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  const tmp = path.join(__dirname, '.photo.html');
  for (const [name, fn] of PHOTOS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Inter}</style></head><body>${fn()}</body></html>`);
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(300);
    const png = path.join(OUT, name + '.png');
    await pg.screenshot({ path: png });
    require('child_process').execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').save('${png.replace('.png', '.jpg')}', quality=90, optimize=True)`]);
    fs.unlinkSync(png);
    console.log('  ', name + '.jpg');
  }
  fs.unlinkSync(tmp);
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { page, binder, sticker, seal, confetti, bg, banner, title, brand, chips, num, src, W, H, PHOTOS };
