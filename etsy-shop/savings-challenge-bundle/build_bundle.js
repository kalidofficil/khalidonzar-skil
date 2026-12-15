/*
 * build_bundle.js: QuietWins Savings Challenge Bundle 2027 (printable PDF).
 *
 *   node build_bundle.js          -> out/Savings-Challenge-Bundle-2027-{Letter,A4,A6}.pdf
 *   node build_bundle.js check    -> also prints every challenge total (they must match the goal)
 *
 * Our own design in the QuietWins colours: plum, berry, pink, blush, gold, mint (+ lavender, sky).
 * Cells are simple shapes drawn in SVG (hearts, hexagons, envelopes, houses...), no images, no AI art.
 * Every amount grid adds up exactly to its goal (checked at build time).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const USED = process.argv.includes('used');
const OUT = path.join(__dirname, USED ? 'preview-used' : 'out');
const KIT = path.join(__dirname, '..', 'money-planner-app');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const woff = (f) => `url(data:font/woff2;base64,${b64(f)}) format('woff2')`;
const FONTS = `
@font-face{font-family:Inter;font-weight:400;src:${woff(path.join(KIT, 'src/fonts/inter-latin-400-normal.woff2'))}}
@font-face{font-family:Inter;font-weight:600;src:${woff(path.join(KIT, 'src/fonts/inter-latin-600-normal.woff2'))}}
@font-face{font-family:Inter;font-weight:700;src:${woff(path.join(KIT, 'src/fonts/inter-latin-700-normal.woff2'))}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff(path.join(KIT, 'src/fonts/fraunces-latin-600-normal.woff2'))}}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:${woff(path.join(KIT, 'src/fonts/fraunces-latin-600-italic.woff2'))}}
@font-face{font-family:Script;src:${woff(path.join(KIT, 'delivery/fonts/allura-400.woff2'))}}
@font-face{font-family:Hand;font-weight:600;src:${woff(path.join(KIT, 'delivery/fonts/caveat-600.woff2'))}}`;

// ---------- colours ----------
const P = { plum: '#5A1F43', berry: '#B24B79', pink: '#F2B8CD', blush: '#FBE9EF', cream: '#FFF8F4', gold: '#E2B979', goldDeep: '#B8862E', ink: '#3A1230', muted: '#8A5A75', mint: '#2F8F6F', line: '#F2C9D8' };
// [strong, mid, soft] for each palette
const PAL = {
  berry: ['#B24B79', '#F2B8CD', '#FDEDF3'],
  mint: ['#2F8F6F', '#A9DCC8', '#EAF7F1'],
  gold: ['#B8862E', '#EED29E', '#FCF4E3'],
  lav: ['#6E54A8', '#CBBDEB', '#F2EDFB'],
  sky: ['#2F6F95', '#AFD3EA', '#EBF5FB'],
  peach: ['#C0623F', '#F5C3AE', '#FDF0EA'],
  plum: ['#5A1F43', '#D9A7C2', '#F7EAF1']
};
const RAINBOW = ['berry', 'peach', 'gold', 'mint', 'sky', 'lav'];

// ---------- cell shapes (viewBox 0 0 100 100) ----------
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="44"/>',
  heart: '<path d="M50 88C22 68 6 52 6 33 6 19 17 9 30 9c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 19-16 35-44 55z"/>',
  hex: '<path d="M50 4 90 27v46L50 96 10 73V27z"/>',
  star: '<path d="M50 5l12.6 28 30.4 3.2-22.8 20.6 6.5 30L50 71.4 23.3 86.8l6.5-30L7 36.2 37.4 33z"/>',
  env: '<path d="M6 22h88v58H6z"/><path d="M6 22l44 32 44-32" fill="none"/>',
  house: '<path d="M50 8 92 44h-10v46H18V44H8z"/>',
  flower: '<path d="M50 50m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M50 6a16 16 0 0 1 0 32 16 16 0 0 1 0-32M50 62a16 16 0 0 1 0 32 16 16 0 0 1 0-32M6 50a16 16 0 0 1 32 0 16 16 0 0 1-32 0M62 50a16 16 0 0 1 32 0 16 16 0 0 1-32 0M19 19a16 16 0 0 1 22 22 16 16 0 0 1-22-22M59 59a16 16 0 0 1 22 22 16 16 0 0 1-22-22M81 19a16 16 0 0 1-22 22 16 16 0 0 1 22-22M41 59a16 16 0 0 1-22 22 16 16 0 0 1 22-22"/>',
  coin: '<circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="34" fill="none"/>',
  cloud: '<path d="M26 80a20 20 0 0 1-2-40 26 26 0 0 1 50-6 22 22 0 0 1 4 46z"/>',
  square: '<rect x="7" y="7" width="86" height="86" rx="18"/>',
  tag: '<path d="M8 30 30 8h62v84H30L8 70z"/><circle cx="26" cy="50" r="6" fill="#fff"/>',
  drop: '<path d="M50 5C66 30 84 46 84 64a34 34 0 0 1-68 0c0-18 18-34 34-59z"/>',
  gift: '<rect x="8" y="34" width="84" height="58" rx="6"/><rect x="4" y="22" width="92" height="18" rx="5"/><path d="M50 22v70" fill="none"/>',
  shirt: '<path d="M32 8 8 24l10 18 10-6v56h44V36l10 6 10-18L68 8c-4 9-10 13-18 13S36 17 32 8z"/>',
  ticket: '<path d="M6 22h88v18a10 10 0 0 0 0 20v18H6V60a10 10 0 0 0 0-20z"/>',
  car: '<path d="M8 66V50l12-4 10-18h40l12 18 10 4v16z"/><circle cx="28" cy="70" r="10"/><circle cx="72" cy="70" r="10"/>',
  paw: '<ellipse cx="50" cy="66" rx="24" ry="20"/><ellipse cx="22" cy="42" rx="10" ry="13"/><ellipse cx="40" cy="24" rx="10" ry="13"/><ellipse cx="60" cy="24" rx="10" ry="13"/><ellipse cx="78" cy="42" rx="10" ry="13"/>',
  tree: '<path d="M50 4 86 74H58v20H42V74H14z"/>',
  cup: '<path d="M16 30h58v30a24 24 0 0 1-24 24h-10a24 24 0 0 1-24-24z"/><path d="M74 38h6a10 10 0 0 1 0 20h-6" fill="none"/>',
  plane: '<path d="M50 4c5 0 7 6 7 12v22l37 20v10L57 58v20l12 9v7l-19-5-19 5v-7l12-9V58L6 68V58l37-20V16c0-6 2-12 7-12z"/>',
  book: '<path d="M8 16c14-4 28-2 42 8 14-10 28-12 42-8v68c-14-4-28-2-42 8-14-10-28-12-42-8z"/>',
  moon: '<path d="M62 6a44 44 0 1 0 32 64A36 36 0 0 1 62 6z"/>',
  bolt: '<path d="M58 4 18 58h28l-6 38 42-56H54z"/>'
};

// ---------- deterministic random ----------
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// n amounts that add up to total exactly: multiples of step, around total/n, shuffled.
function amounts(total, n, step, seed) {
  const r = rng(seed), avg = total / n, out = [];
  const lo = Math.max(step, Math.round(avg * 0.35 / step) * step), hi = Math.max(lo, Math.round(avg * 1.7 / step) * step);
  const choices = []; for (let v = lo; v <= hi; v += step) choices.push(v);
  for (let i = 0; i < n; i++) out.push(choices[Math.floor(r() * choices.length)]);
  // fix the sum, one step at a time, on random cells
  let diff = total - out.reduce((a, b) => a + b, 0), guard = 0;
  while (diff !== 0 && guard++ < 200000) {
    const i = Math.floor(r() * n), d = diff > 0 ? step : -step;
    if (out[i] + d >= lo && out[i] + d <= hi) { out[i] += d; diff -= d; }
  }
  if (diff !== 0) throw new Error(`cannot split ${total} in ${n}`);
  return out;
}

// ---------- challenge list ----------
// kind: grid (amount cells), seq (1..n style), list (weeks / paychecks / months table), days (no-spend), blank
const CH = [];
const add = (o) => CH.push(o);
// Themed funds (grid)
[
  ['Emergency Fund', 1000, 40, 'drop', 'sky', '☂️', 5, 'Your calm-money cushion'],
  ['Vacation Fund', 2000, 50, 'plane', 'mint', '✈️', 5, 'Sun, sea, somewhere new'],
  ['Christmas Fund', 1000, 40, 'tree', 'mint', '🎄', 5, 'A stress-free December'],
  ['House Deposit', 10000, 80, 'house', 'gold', '🏡', 25, 'One brick at a time'],
  ['Car Fund', 3000, 60, 'car', 'sky', '🚗', 5, 'Keys in your hand'],
  ['Wedding Fund', 5000, 70, 'heart', 'berry', '💍', 10, 'Say yes to no debt'],
  ['Baby Fund', 2500, 60, 'cloud', 'lav', '🍼', 5, 'Little one, big love'],
  ['Pet Fund', 500, 40, 'paw', 'peach', '🐾', 1, 'For vet visits and treats'],
  ['Birthday Fund', 300, 30, 'gift', 'berry', '🎂', 1, 'Every birthday, covered'],
  ['Gift Fund', 600, 40, 'gift', 'peach', '🎁', 1, 'Presents without panic'],
  ['Coffee Fund', 100, 30, 'cup', 'gold', '☕', 1, 'Treat yourself, guilt-free'],
  ['Bubble Tea Fund', 150, 30, 'cup', 'lav', '🧋', 1, 'Pearls on payday'],
  ['Self-Care Fund', 400, 40, 'flower', 'berry', '💅', 1, 'Rest is productive too'],
  ['Book Fund', 200, 30, 'book', 'plum', '📚', 1, 'One more chapter'],
  ['Concert & Fun Fund', 500, 40, 'ticket', 'lav', '🎟️', 1, 'Say yes to the fun stuff'],
  ['Clothes Fund', 600, 40, 'shirt', 'peach', '👗', 1, 'New season, no guilt'],
  ['Tech Fund', 1200, 50, 'bolt', 'sky', '📱', 5, 'Upgrade, paid in cash'],
  ['Back to School', 500, 40, 'book', 'gold', '🎒', 1, 'Pencils, shoes and lunch money'],
  ['Medical & Dentist', 800, 40, 'square', 'mint', '🦷', 5, 'Smile, it is covered'],
  ['Car Repairs', 1000, 40, 'car', 'peach', '🔧', 5, 'Bumps on the road, sorted'],
  ['Moving Fund', 2000, 50, 'house', 'lav', '📦', 5, 'A fresh start, paid for'],
  ['Home Decor', 800, 40, 'house', 'berry', '🛋️', 5, 'Make it feel like you'],
  ['Debt Payoff Fund', 1500, 50, 'star', 'plum', '💳', 5, 'Every cell is one less dollar owed'],
  ['Investing Starter', 1000, 40, 'coin', 'mint', '🌱', 5, 'Plant the first seed'],
  ['Halloween Fund', 200, 30, 'moon', 'peach', '🎃', 1, 'Spooky, not spendy'],
  ['Valentine Fund', 200, 30, 'heart', 'berry', '💌', 1, 'Love without the overdraft'],
  ['Summer Fund', 1000, 40, 'flower', 'gold', '☀️', 5, 'Long days, light wallet stress'],
  ['Rainy Day Fund', 250, 30, 'cloud', 'sky', '🌧️', 1, 'For the days you did not plan']
].forEach(([t, total, n, shape, pal, emoji, step, sub], i) => add({ kind: 'grid', group: 'Themed funds', title: t, total, n, shape, pal, emoji, step, sub, seed: 101 + i * 17 }));

// Low income / mini challenges
[[50, 20, 'heart', 'berry'], [100, 25, 'star', 'gold'], [150, 30, 'flower', 'mint'], [200, 30, 'hex', 'lav'], [250, 35, 'coin', 'peach'], [300, 40, 'circle', 'sky']]
  .forEach(([total, n, shape, pal], i) => add({ kind: 'grid', group: 'Low income & mini', title: `Mini $${total} Challenge`, total, n, shape, pal, emoji: '🌷', step: 1, sub: 'Small steps still count', seed: 701 + i * 31 }));
// Save $1,000 ... $50,000 (rainbow hex grids)
[[500, 40, 5], [1000, 50, 5], [2000, 60, 5], [3000, 60, 5], [5000, 80, 10], [10000, 100, 10], [15000, 100, 25], [20000, 100, 25], [25000, 100, 25], [50000, 100, 50]]
  .forEach(([total, n, step], i) => add({ kind: 'grid', group: 'Big goals', title: `$${total.toLocaleString('en-US')} Challenge`, total, n, shape: i % 2 ? 'hex' : 'circle', pal: 'rainbow', emoji: '🎯', step, sub: `${n} cells · colour one in each time you save`, seed: 901 + i * 13 }));
// 30-day challenges
[[100, 'heart'], [300, 'star'], [500, 'hex'], [1000, 'flower']].forEach(([total, shape], i) =>
  add({ kind: 'grid', group: '30-day challenges', title: `$${total.toLocaleString('en-US')} in 30 Days`, total, n: 30, shape, pal: RAINBOW[i + 1], emoji: '📅', step: 1, sub: 'One cell a day for a month', seed: 1301 + i * 7, days: true }));
// Envelope challenges (sequence)
add({ kind: 'seq', group: 'Envelope challenges', title: '100 Envelope Challenge', n: 100, mult: 1, shape: 'env', pal: 'berry', emoji: '✉️', sub: 'Envelopes 1 to 100 · save $5,050' });
add({ kind: 'seq', group: 'Envelope challenges', title: '100 Envelope Challenge x2', n: 100, mult: 2, shape: 'env', pal: 'mint', emoji: '✉️', sub: 'Envelopes $2 to $200 · save $10,100' });
add({ kind: 'seq', group: 'Envelope challenges', title: '100 Envelope Challenge x5', n: 100, mult: 5, shape: 'env', pal: 'gold', emoji: '✉️', sub: 'Envelopes $5 to $500 · save $25,250' });
add({ kind: 'seq', group: 'Envelope challenges', title: '50 Envelope Challenge', n: 50, mult: 1, shape: 'env', pal: 'lav', emoji: '✉️', sub: 'Envelopes 1 to 50 · save $1,275' });
add({ kind: 'seq', group: 'Envelope challenges', title: '25 Envelope Mini', n: 25, mult: 1, shape: 'env', pal: 'peach', emoji: '✉️', sub: 'Envelopes 1 to 25 · save $325' });
add({ kind: 'seq', group: 'Envelope challenges', title: 'Penny Challenge (365 days)', n: 365, mult: 0.01, shape: 'circle', pal: 'gold', emoji: '🪙', sub: '1¢ to $3.65 · save $667.95 in 2027' });
// 2027 date challenges (list)
const FRI = []; for (let d = new Date(Date.UTC(2027, 0, 1)); d.getUTCFullYear() === 2027; d = new Date(d.getTime() + 7 * 864e5)) FRI.push(d);
const md = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
add({ kind: 'list', group: '2027 date challenges', title: '52 Week Challenge 2027', rows: FRI.slice(0, 52).map((d, i) => [`Week ${i + 1}`, md(d), i + 1]), pal: 'berry', emoji: '📆', sub: 'Week 1 = $1 ... week 52 = $52 · save $1,378' });
add({ kind: 'list', group: '2027 date challenges', title: '52 Week Reverse 2027', rows: FRI.slice(0, 52).map((d, i) => [`Week ${i + 1}`, md(d), 52 - i]), pal: 'mint', emoji: '📆', sub: 'Start big while January motivation is high · $1,378' });
add({ kind: 'list', group: '2027 date challenges', title: '52 Week x5 Challenge 2027', rows: FRI.slice(0, 52).map((d, i) => [`Week ${i + 1}`, md(d), (i + 1) * 5]), pal: 'gold', emoji: '📆', sub: '$5, $10, $15 ... $260 · save $6,890' });
add({ kind: 'list', group: '2027 date challenges', title: 'Every Friday in 2027', rows: FRI.map((d, i) => [`Fri ${i + 1}`, md(d), 20]), pal: 'lav', emoji: '🗓️', sub: '2027 has 53 Fridays · $20 each = $1,060' });
const BIW = FRI.filter((_, i) => i % 2 === 0);
add({ kind: 'list', group: '2027 date challenges', title: 'Biweekly Paycheck $2,000', rows: BIW.map((d, i) => [`Payday ${i + 1}`, md(d), null]), total: 2000, step: 5, pal: 'sky', emoji: '💵', sub: '27 paydays in 2027 (every other Friday)', seed: 1501 });
add({ kind: 'list', group: '2027 date challenges', title: 'Biweekly Paycheck $5,000', rows: BIW.map((d, i) => [`Payday ${i + 1}`, md(d), null]), total: 5000, step: 5, pal: 'peach', emoji: '💵', sub: '27 paydays in 2027 (every other Friday)', seed: 1511 });
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
add({ kind: 'list', group: '2027 date challenges', title: '12 Month Challenge $1,200', col: 'Month', rows: MON.map((m) => [m, '2027', 100]), pal: 'mint', emoji: '🗓️', sub: '$100 a month · save $1,200' });
add({ kind: 'list', group: '2027 date challenges', title: '12 Month Challenge $6,000', col: 'Month', rows: MON.map((m, i) => [m, '2027', 225 + i * 50]), pal: 'plum', emoji: '🗓️', sub: '$225 rising by $50 each month · save $6,000' });
// No-spend + blanks + trackers
add({ kind: 'days', group: 'Trackers', title: 'No-Spend Month', pal: 'mint', emoji: '🚫', sub: 'Colour a day when you spend nothing extra' });
add({ kind: 'days', group: 'Trackers', title: 'No-Spend Month', pal: 'berry', emoji: '🚫', sub: 'Second copy, for the next month' });
add({ kind: 'blank', group: 'Make your own', title: 'My Own Challenge', n: 30, shape: 'heart', pal: 'berry', emoji: '✏️', sub: 'Write your own amounts in the cells' });
add({ kind: 'blank', group: 'Make your own', title: 'My Own Challenge', n: 50, shape: 'hex', pal: 'mint', emoji: '✏️', sub: 'Write your own amounts in the cells' });
add({ kind: 'blank', group: 'Make your own', title: 'My Own Challenge', n: 100, shape: 'circle', pal: 'lav', emoji: '✏️', sub: 'Write your own amounts in the cells' });
add({ kind: 'thermo', group: 'Trackers', title: 'Savings Goal Thermometer', pal: 'berry', emoji: '🌡️', sub: 'Colour up to each line as you save' });
add({ kind: 'sinking', group: 'Trackers', title: 'Sinking Funds Tracker', pal: 'gold', emoji: '🫙', sub: 'Up to 8 funds on one page' });
add({ kind: 'log', group: 'Trackers', title: 'Savings Deposit Log', pal: 'sky', emoji: '🧾', sub: 'Every deposit, in one place' });

// fill amounts + totals
for (const c of CH) {
  if (c.kind === 'grid') { c.vals = amounts(c.total, c.n, c.step, c.seed); }
  if (c.kind === 'seq') { c.vals = Array.from({ length: c.n }, (_, i) => +((i + 1) * c.mult).toFixed(2)); c.total = +c.vals.reduce((a, b) => a + b, 0).toFixed(2); }
  if (c.kind === 'list') {
    if (c.total) { const v = amounts(c.total, c.rows.length, c.step, c.seed).sort((a, b) => a - b); c.rows.forEach((r, i) => { r[2] = v[i]; }); }
    c.total = c.rows.reduce((a, r) => a + r[2], 0);
  }
}

// ---------- HTML ----------
const SIZES = {
  Letter: { w: 215.9, h: 279.4 },
  A4: { w: 210, h: 297 },
  A6: { w: 105, h: 148 }
};
const money = (v) => (v < 1 ? `${Math.round(v * 100)}¢` : '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2)));
const palOf = (c, i) => PAL[c.pal === 'rainbow' ? RAINBOW[i % RAINBOW.length] : c.pal];

function css(sz) {
  const u = sz.w / 215.9; // scale factor vs Letter width
  return `${FONTS}
  @page{size:${sz.w}mm ${sz.h}mm;margin:0}
  *{box-sizing:border-box;margin:0;padding:0}
  html{font-size:${(3.6 * Math.max(u, 0.6)).toFixed(3)}mm}
  body{font-family:Inter,sans-serif;color:${P.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pg{width:${sz.w}mm;height:${sz.h}mm;position:relative;overflow:hidden;page-break-after:always;background:#fff}
  .in{position:absolute;inset:${(11 * u).toFixed(2)}mm ${(11 * u).toFixed(2)}mm ${(9 * u).toFixed(2)}mm;display:flex;flex-direction:column}
  .kick{font:700 .62rem Inter;letter-spacing:.28em;text-transform:uppercase}
  .script{font-family:Script,cursive;font-weight:400;line-height:.9}
  .ser{font-family:Fraunces,Georgia,serif;font-weight:600;letter-spacing:-.02em}
  .hand{font-family:Hand,cursive}
  .foot{position:absolute;left:0;right:0;bottom:${(3.6 * u).toFixed(2)}mm;text-align:center;font:600 .5rem Inter;letter-spacing:.22em;color:#C9A3B6;text-transform:uppercase}
  .grid{flex:1;display:grid;align-content:center;justify-content:center}
  .cell{position:relative;display:flex;align-items:center;justify-content:center}
  .cell svg{position:absolute;inset:0;width:100%;height:100%}
  .cell b{position:relative;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
  .line{border-bottom:1.2px solid ${P.line};min-width:8em;display:inline-block}
  table{border-collapse:collapse;width:100%}
  a{color:inherit;text-decoration:none}`;
}

const head = (c, sz, extra = '') => {
  const p = PAL[c.pal === 'rainbow' ? 'berry' : c.pal];
  return `<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1em">
    <div><div class="kick" style="color:${p[0]}">${c.group} · 2027</div>
      <div class="script" style="font-size:3.5rem;color:${P.plum};margin-top:.25em">${c.title.replace(/([$\d][\d,.$x]*)/g, '<span class="ser" style="font-size:.6em;font-style:italic;letter-spacing:-.03em">$1</span>')}</div>
      <div style="font:600 .82rem Inter;color:${P.muted};margin-top:.35em">${c.sub}</div></div>
    <div style="flex:none;width:4.4rem;height:4.4rem;border-radius:50%;background:${p[2]};border:2px dashed ${p[1]};display:flex;align-items:center;justify-content:center;font-size:2.1rem;font-family:'Noto Color Emoji'">${c.emoji}</div></div>${extra}`;
};
const goalRow = (c) => {
  const p = PAL[c.pal === 'rainbow' ? 'berry' : c.pal];
  return `<div style="display:flex;gap:1.2em;flex-wrap:wrap;font:600 .7rem Inter;color:${P.muted};margin:.9em 0 .4em">
    <span>Start <i class="line" style="min-width:6em"></i></span><span>Goal date <i class="line" style="min-width:6em"></i></span>
    ${c.total ? `<span style="margin-left:auto;background:${p[2]};color:${p[0]};padding:.25em .8em;border-radius:1em">Goal ${money(c.total)}</span>` : `<span style="margin-left:auto">Goal <i class="line" style="min-width:5em"></i></span>`}</div>`;
};
const progress = (c) => {
  const p = PAL[c.pal === 'rainbow' ? 'mint' : c.pal];
  return `<div style="margin-top:.6em;display:flex;align-items:center;gap:.8em;font:600 .62rem Inter;color:${P.muted}">
    <span>Progress</span><div style="flex:1;display:grid;grid-template-columns:repeat(10,1fr);gap:.25em">${Array.from({ length: 10 }, (_, i) => `<i style="height:.9em;border-radius:.45em;border:1.3px solid ${p[1]};background:${i % 5 === 4 ? p[2] : '#fff'}"></i>`).join('')}</div>
    <span>Saved <i class="line" style="min-width:5em"></i></span></div>`;
};
function layout(n, W, H) { // best cols for square cells
  let best = null;
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), s = Math.min(W / cols, H / rows); if (!best || s > best.s) best = { cols, rows, s }; }
  return best;
}
function cells(c, sz, vals, label = (v) => money(v)) {
  const u = sz.w / 215.9, W = (sz.w - 22 * u), H = sz.h * 0.64;
  const { cols, s } = layout(vals.length, W, H), size = s * 0.94;
  const shape = SHAPES[c.shape];
  const fs = (t) => Math.min(size * 0.3, size * 1.45 / Math.max(2.4, t.length)) ;
  const grid = vals.map((v, i) => {
    const p = palOf(c, i), t = v === null ? '' : label(v), lit = c.pal === 'rainbow' ? true : i % 3 === 0;
    const done = USED && v !== null && ((i * 7919 + c.title.length * 31) % 100) < 42; // preview only: coloured in by hand
    const sw = c.shape === 'env' ? 3.5 : 4;
    return `<div class="cell" style="width:${size}mm;height:${size}mm"><svg viewBox="0 0 100 100" fill="${done ? p[1] : lit ? p[2] : '#fff'}" stroke="${done ? p[0] : p[1]}" stroke-width="${sw}" stroke-linejoin="round">${shape}</svg>
      <b style="font-size:${fs(t).toFixed(2)}mm;color:${p[0]};${c.shape === 'env' ? 'margin-top:28%' : c.shape === 'house' ? 'margin-top:20%' : c.shape === 'tree' ? 'margin-top:30%' : c.shape === 'car' ? 'margin-top:-6%' : ''}">${t}</b></div>`;
  }).join('');
  return `<div class="grid" style="grid-template-columns:repeat(${cols},${s}mm);grid-auto-rows:${s}mm">${grid}</div>`;
}
function listPage(c, sz) {
  const rowsPer = c.rows.length > 14 ? Math.ceil(c.rows.length / 2) : c.rows.length, rh = Math.min(sz.h * 0.66 / (rowsPer + 1), sz.h * 0.05);
  const p = PAL[c.pal], half = Math.ceil(c.rows.length / 2), cols = c.rows.length > 14 ? [c.rows.slice(0, half), c.rows.slice(half)] : [c.rows];
  let run = 0; const tot = c.rows.map((r) => (run += r[2]));
  const tbl = (rows, off) => `<table style="font-size:${c.rows.length > 40 ? '.74rem' : '.9rem'}"><tr style="color:${p[0]};font:700 .55rem Inter;letter-spacing:.14em;text-transform:uppercase">
    <th style="text-align:left;padding:.3em .4em">${c.col || c.rows[0][0].replace(/ \d+$/, '')}</th><th style="text-align:left">Date</th><th style="text-align:right">Save</th><th style="text-align:right">Total</th><th style="width:2.2em">✓</th></tr>
    ${rows.map((r, i) => `<tr style="height:${rh.toFixed(2)}mm;background:${(i + off) % 2 ? '#fff' : p[2]}"><td style="padding:.28em .4em;font-weight:600">${r[0]}</td><td style="color:${P.muted}">${r[1]}</td>
      <td style="text-align:right;font-weight:700;color:${p[0]}">${money(r[2])}</td><td style="text-align:right;color:${P.muted}">${money(tot[i + off])}</td>
      <td><i style="display:block;margin:auto;width:1.1em;height:1.1em;border-radius:.3em;border:1.3px solid ${p[1]};background:#fff"></i></td></tr>`).join('')}</table>`;
  return `<div style="flex:1;display:flex;gap:1.2em;align-items:flex-start;margin-top:.4em">${cols.map((r, k) => `<div style="flex:1">${tbl(r, k * half)}</div>`).join('')}</div>`;
}
function daysPage(c) {
  const p = PAL[c.pal];
  return `<div style="font:600 .75rem Inter;color:${P.muted};margin:.8em 0">Month <i class="line" style="min-width:10em"></i></div>
  <div style="flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:.5em;align-content:start">
  ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div style="text-align:center;font:700 .6rem Inter;letter-spacing:.15em;color:${p[0]}">${d.toUpperCase()}</div>`).join('')}
  ${Array.from({ length: 35 }, (_, i) => `<div style="aspect-ratio:1;border-radius:.8em;border:1.4px solid ${p[1]};background:${i % 7 > 4 ? p[2] : '#fff'};position:relative"><span style="position:absolute;left:.5em;top:.35em;font:600 .62rem Inter;color:#C9A3B6">&nbsp;</span></div>`).join('')}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.2em;margin-top:1em;font:600 .72rem Inter;color:${P.muted}">
  <div style="background:${p[2]};border-radius:1em;padding:1em">Money I did not spend<div class="line" style="width:100%;margin-top:1.4em"></div></div>
  <div style="background:${p[2]};border-radius:1em;padding:1em">I'll reward myself with<div class="line" style="width:100%;margin-top:1.4em"></div></div></div>`;
}
function thermoPage(c) {
  const p = PAL[c.pal], steps = 20;
  return `<div style="flex:1;display:flex;gap:2em;align-items:stretch;margin-top:1em">
  <div style="flex:none;width:30%;display:flex;flex-direction:column;align-items:center">
    <div style="flex:1;width:42%;border:2.2px solid ${p[1]};border-bottom:none;border-radius:3em 3em 0 0;display:flex;flex-direction:column">${Array.from({ length: steps }, (_, i) => `<div style="flex:1;border-bottom:1.2px dashed ${p[1]}"></div>`).join('')}</div>
    <div style="width:80%;aspect-ratio:1;border-radius:50%;border:2.2px solid ${p[1]};background:${p[2]};margin-top:-2px;display:flex;align-items:center;justify-content:center;font:700 1rem Fraunces;color:${p[0]}">GOAL</div></div>
  <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:.2em 0 30%">${Array.from({ length: steps / 2 + 1 }, (_, i) => `<div style="display:flex;gap:.6em;align-items:center;font:600 .72rem Inter;color:${P.muted}"><b style="width:3em;color:${p[0]}">${100 - i * 10}%</b>$ <i class="line" style="flex:1"></i></div>`).join('')}</div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:1em;font:600 .72rem Inter;color:${P.muted};margin-top:.6em">
  <div>I'm saving for <i class="line" style="width:100%"></i></div><div>Goal amount $ <i class="line" style="width:100%"></i></div></div>`;
}
function sinkingPage(c) {
  const p = PAL[c.pal];
  return `<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:.9em;margin-top:1em">${Array.from({ length: 8 }, (_, k) => {
    const q = PAL[RAINBOW[k % 6]];
    return `<div style="border:1.4px solid ${q[1]};border-radius:1em;padding:.8em;display:flex;flex-direction:column;gap:.45em;font:600 .62rem Inter;color:${P.muted}">
    <div style="display:flex;justify-content:space-between"><span style="color:${q[0]};font:700 .62rem Inter;letter-spacing:.14em">FUND ${k + 1}</span><span>Goal $<i class="line" style="min-width:3.5em"></i></span></div>
    <i class="line" style="width:100%;margin-top:.4em"></i>
    <div style="display:grid;grid-template-columns:repeat(10,1fr);gap:.2em;margin-top:.3em">${Array.from({ length: 20 }, () => `<i style="aspect-ratio:1;border-radius:50%;border:1.2px solid ${q[1]};background:#fff"></i>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;margin-top:auto"><span>Each circle = $<i class="line" style="min-width:2.5em"></i></span><span>Due <i class="line" style="min-width:3em"></i></span></div></div>`;
  }).join('')}</div>`;
}
function logPage(c) {
  const p = PAL[c.pal];
  return `<table style="margin-top:1em;font-size:.72rem"><tr style="color:${p[0]};font:700 .55rem Inter;letter-spacing:.14em;text-transform:uppercase"><th style="text-align:left;padding:.4em">Date</th><th style="text-align:left">For</th><th style="text-align:right">Amount</th><th style="text-align:right;padding-right:.4em">Total</th></tr>
  ${Array.from({ length: 24 }, (_, i) => `<tr style="background:${i % 2 ? '#fff' : p[2]};height:2.05em"><td style="width:18%"></td><td></td><td style="width:18%"></td><td style="width:18%"></td></tr>`).join('')}</table>`;
}

function challengePage(c, sz, num) {
  let body;
  if (c.kind === 'grid') body = goalRow(c) + cells(c, sz, c.vals) + progress(c);
  else if (c.kind === 'seq') body = goalRow(c) + cells(c, sz, c.vals, (v) => (c.mult === 0.01 ? (v < 1 ? `${Math.round(v * 100)}` : v.toFixed(2)) : money(v))) + progress(c);
  else if (c.kind === 'blank') body = goalRow(c) + cells(c, sz, Array(c.n).fill(null)) + progress(c);
  else if (c.kind === 'list') body = goalRow(c) + listPage(c, sz);
  else if (c.kind === 'days') body = daysPage(c);
  else if (c.kind === 'thermo') body = thermoPage(c);
  else if (c.kind === 'sinking') body = sinkingPage(c);
  else body = logPage(c);
  return `<section class="pg" id="p${num}"><div class="in">${head(c, sz)}${body}</div>
    <div class="foot"><a href="#contents">QuietWins Money · Savings Challenge Bundle 2027 · ↩ contents</a> &nbsp;·&nbsp; ${num}</div></section>`;
}

// ---- front pages ----
function cover(sz) {
  const deco = ['heart', 'hex', 'star', 'env', 'flower', 'coin', 'house', 'cloud', 'gift', 'paw', 'plane', 'drop', 'cup', 'tree', 'moon', 'ticket', 'book', 'shirt'];
  const r = rng(7);
  const spots = [];
  for (let i = 0; i < 26; i++) { // around the edges, not under the card
    let x, y; do { x = r() * 92; y = r() * 94; } while (x > 8 && x < 84 && y > 20 && y < 76);
    spots.push([x, y]);
  }
  const conf = spots.map(([x, y], i) => { const p = PAL[RAINBOW[i % 6]], k = deco[i % deco.length], w = 7 + r() * 6;
    return `<svg viewBox="0 0 100 100" style="position:absolute;left:${x}%;top:${y}%;width:${w}%;transform:rotate(${Math.round(r() * 50 - 25)}deg)" fill="${i % 2 ? p[2] : p[1]}" stroke="${p[0]}" stroke-opacity=".55" stroke-width="3.5" stroke-linejoin="round">${SHAPES[k]}</svg>`; }).join('');
  const mini = ['$5', '$10', '$20', '$15', '$50', '$25', '$10', '$5', '$40', '$20', '$30', '$15'].map((t, i) => { const p = PAL[RAINBOW[i % 6]];
    return `<div class="cell" style="width:2.6rem;height:2.6rem"><svg viewBox="0 0 100 100" fill="${i % 3 === 0 ? p[1] : p[2]}" stroke="${p[0]}" stroke-width="4">${SHAPES[['heart', 'hex', 'star', 'flower'][i % 4]]}</svg><b style="font-size:.62rem;color:${p[0]}">${t}</b></div>`; }).join('');
  return `<section class="pg" style="background:${P.blush}">${conf}
  <div style="position:absolute;left:12%;right:12%;top:21%;bottom:22%;background:#fff;border-radius:2.2rem;box-shadow:0 1rem 3rem rgba(90,31,67,.14);border:2px dashed ${P.pink};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 6%">
    <div class="kick" style="color:${P.berry}">QuietWins Money · 2027</div>
    <div class="script" style="font-size:6rem;color:${P.berry};margin-top:.25em">Savings</div>
    <div class="ser" style="font-size:3rem;color:${P.plum};margin-top:-.2em;line-height:1">Challenge Bundle</div>
    <div style="display:grid;grid-template-columns:repeat(6,auto);gap:.35rem;margin-top:1.2rem">${mini}</div>
    <div style="display:inline-block;margin-top:1.2rem;background:${P.plum};color:#fff;font:700 .78rem Inter;letter-spacing:.18em;padding:.6em 1.4em;border-radius:2em">${CH.length} CHALLENGES &amp; TRACKERS</div>
    <div style="font:700 .62rem Inter;letter-spacing:.24em;color:${P.goldDeep};margin-top:.9rem">US LETTER · A4 · A6 CASH BINDER</div>
    <div class="hand" style="font-size:1.7rem;color:${P.berry};margin-top:.4rem">save · colour in · celebrate</div></div>
  <div class="foot" style="color:${P.muted}">Designed, planned and tested by us, built with the help of AI tools.</div></section>`;
}
function howTo(sz) {
  const steps = [['Pick a challenge', 'Choose one that fits your budget. Small ones count. Start with a mini or 30-day page if you are new.', 'berry'],
    ['Save, then colour', 'Each time you save, colour in, cross off or stick a sticker on one cell. Any order is fine.', 'mint'],
    ['Watch it fill up', 'Fill the progress bar, write the total, and celebrate when the last cell is done. Then print it again.', 'gold']];
  const tips = ['Print at "Actual size" (100%), not "Fit".', 'A6 pages fit a cash-stuffing binder. Print 4 per sheet: in the print box choose "Multiple pages per sheet: 4".', 'Use any currency: the $ is just the amount.', 'Low on ink? Choose "Grayscale" in the print box: the cells still show.', 'Keep the money in an envelope, a jar or a savings account, whatever is safest for you.'];
  return `<section class="pg"><div class="in">
  <div class="kick" style="color:${P.berry}">Start here</div><div class="script" style="font-size:3.8rem;color:${P.plum};margin-top:.2em">How to play</div>
  <div style="display:flex;flex-direction:column;gap:.9em;margin-top:1.2em">${steps.map(([t, d, k], i) => `<div style="display:flex;gap:1em;align-items:center;background:${PAL[k][2]};border-radius:1.2em;padding:1em 1.2em">
    <div style="flex:none;width:2.6rem;height:2.6rem;border-radius:50%;background:${PAL[k][0]};color:#fff;font:600 1.3rem Fraunces;display:flex;align-items:center;justify-content:center">${i + 1}</div>
    <div><div class="ser" style="font-size:1.15rem;color:${PAL[k][0]}">${t}</div><div style="font-size:.8rem;line-height:1.45;margin-top:.2em">${d}</div></div></div>`).join('')}</div>
  <div class="ser" style="font-size:1.1rem;color:${P.plum};margin-top:1.5em">Printing tips</div>
  <ul style="margin-top:.5em;padding-left:1.2em;font-size:.78rem;line-height:1.6;color:${P.ink}">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
  <div style="margin-top:auto;background:${P.blush};border-radius:1.2em;padding:1em 1.2em;font-size:.74rem;line-height:1.5;color:${P.muted}">
    <b style="color:${P.plum}">A gentle note.</b> Saving is not a race. Skipping a week is okay; just pick it up again. This bundle is a fun tracker, not financial advice.
    Questions? Message us on Etsy. We usually reply within a day. — The QuietWins Studio</div></div>
  <div class="foot">QuietWins Money · Savings Challenge Bundle 2027 · 2</div></section>`;
}
function contents(sz, start) {
  const groups = []; CH.forEach((c, i) => { let g = groups.find((x) => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push([c, start + i]); });
  return `<section class="pg" id="contents"><div class="in">
  <div class="kick" style="color:${P.berry}">Contents · tap a name to jump there</div><div class="script" style="font-size:3.4rem;color:${P.plum};margin-top:.2em">What's inside</div>
  <div style="columns:2;column-gap:1.4em;margin-top:.8em;font-size:.62rem;line-height:1.5">${groups.map((g) => `<div style="break-inside:avoid;margin-bottom:.7em">
    <div style="font:700 .55rem Inter;letter-spacing:.18em;color:${P.berry};text-transform:uppercase;margin-bottom:.15em">${g.name}</div>
    ${g.items.map(([c, n]) => `<a href="#p${n}" style="display:flex;gap:.4em;border-bottom:1px dotted ${P.line}"><span style="font-family:'Noto Color Emoji'">${c.emoji}</span><span style="flex:1">${c.title}</span><span style="color:${P.muted}">${n}</span></a>`).join('')}</div>`).join('')}</div></div>
  <div class="foot">QuietWins Money · Savings Challenge Bundle 2027 · 3</div></section>`;
}
function goalsPage(sz) {
  return `<section class="pg"><div class="in"><div class="kick" style="color:${P.berry}">My year</div><div class="script" style="font-size:3.6rem;color:${P.plum};margin-top:.2em">My 2027 savings goals</div>
  <table style="margin-top:1em;font-size:.74rem"><tr style="color:${P.berry};font:700 .55rem Inter;letter-spacing:.14em;text-transform:uppercase"><th style="text-align:left;padding:.4em">Goal</th><th>Challenge</th><th>Amount</th><th>By</th><th>Done</th></tr>
  ${Array.from({ length: 12 }, (_, i) => `<tr style="background:${i % 2 ? '#fff' : PAL[RAINBOW[i % 6]][2]};height:2.4em"><td style="width:32%"></td><td></td><td style="width:14%"></td><td style="width:14%"></td><td style="width:8%"><i style="display:block;margin:auto;width:1.1em;height:1.1em;border-radius:50%;border:1.3px solid ${P.pink};background:#fff"></i></td></tr>`).join('')}</table>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.8em;margin-top:auto">${[['Why I am saving', 'berry'], ['My reward', 'gold'], ['If I slip up, I will', 'mint']].map(([t, k]) => `<div style="background:${PAL[k][2]};border-radius:1em;padding:.9em;height:7.5em;font:600 .7rem Inter;color:${PAL[k][0]}">${t}</div>`).join('')}</div></div>
  <div class="foot">QuietWins Money · Savings Challenge Bundle 2027 · 4</div></section>`;
}
function certificate() {
  return `<section class="pg" style="background:${P.blush}"><div style="position:absolute;inset:6%;border:2px dashed ${P.pink};border-radius:2em;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8%">
  <div style="font-size:3.4rem;font-family:'Noto Color Emoji'">🏆</div><div class="kick" style="color:${P.berry};margin-top:1em">Certificate of saving</div>
  <div class="script" style="font-size:4.6rem;color:${P.plum};margin-top:.3em">I did it!</div>
  <div style="font-size:.85rem;color:${P.muted};margin-top:1em;line-height:2.2">I finished the <i class="line" style="min-width:12em"></i> challenge<br>and saved $ <i class="line" style="min-width:7em"></i> on <i class="line" style="min-width:7em"></i></div>
  <div class="hand" style="font-size:1.6rem;color:${P.goldDeep};margin-top:1em">Proud of you. Now pick the next one.</div></div></section>`;
}

function html(sz) {
  const start = 5;
  const pages = [cover(sz), howTo(sz), contents(sz, start), goalsPage(sz), ...CH.map((c, i) => challengePage(c, sz, start + i)), certificate()];
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css(sz)}</style></head><body>${pages.join('')}</body></html>`;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  // sum check
  for (const c of CH) if (c.vals && c.kind === 'grid') { const s = c.vals.reduce((a, b) => a + b, 0); if (s !== c.total) throw new Error(`${c.title}: ${s} != ${c.total}`); }
  if (process.argv.includes('check')) CH.forEach((c) => console.log(c.kind.padEnd(7), c.title.padEnd(32), c.total ?? '', c.vals ? c.vals.length : c.rows ? c.rows.length : ''));
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  const only = process.argv.slice(2).filter((a) => SIZES[a]);
  for (const [name, sz] of Object.entries(SIZES)) {
    if (only.length && !only.includes(name)) continue;
    const tmp = path.join(OUT, `.${name}.html`);
    fs.writeFileSync(tmp, html(sz));
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    const file = path.join(OUT, `Savings-Challenge-Bundle-2027-${name}.pdf`);
    await pg.pdf({ path: file, width: `${sz.w}mm`, height: `${sz.h}mm`, printBackground: true, preferCSSPageSize: true });
    fs.unlinkSync(tmp);
    console.log('  ', path.basename(file), (fs.statSync(file).size / 1e6).toFixed(1) + ' MB');
  }
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { CH, PAL, P, SHAPES, RAINBOW, html, SIZES, FONTS, css, challengePage, amounts };
