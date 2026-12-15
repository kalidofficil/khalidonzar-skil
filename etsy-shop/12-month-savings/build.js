/*
 * build.js: three "12 Month Savings Challenge" card sets (printable PDF), each with its own design.
 *   node build.js            -> out/<set>/*.pdf + <set>.zip
 *   node build.js critters   (or bloom, treats) to build one set
 *
 * Every set: cover, how to use, year tracker, then 12 month cards at $500, $250, $100 and blank (any amount).
 * Files: A6 cards (actual A6 size, 1 card per page) + A4 and US Letter print sheets (4 cards per page, cut lines).
 * Every amount grid adds up exactly to its goal (checked at build time). All art is drawn in SVG in art.js.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { FONTS, amounts, SHAPES } = require('../savings-challenge-bundle/build_bundle.js');
const A = require('./art.js');

const b64 = (f) => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const FONTS2 = FONTS + `
@font-face{font-family:Fredoka;font-weight:300 700;src:url(data:font/woff2;base64,${b64('fredoka-latin.woff2')}) format('woff2')}
@font-face{font-family:Pacifico;src:url(data:font/woff2;base64,${b64('pacifico-latin.woff2')}) format('woff2')}`;

const OL = A.OL;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const QUOTES = ['New year, new savings!', 'Love your future self', 'Lucky you, saving smart', 'Little by little it grows', 'Bloom where you save',
  'Sunny days, full jars', 'Cool, calm and saving', 'Every dollar counts', 'Smart savers win', 'No tricks, just savings', 'Grateful for every penny', 'You did it this year!'];
const LEVELS = [
  { k: '500', total: 500, n: 30, step: 5, cols: 6 },
  { k: '250', total: 250, n: 25, step: 5, cols: 5 },
  { k: '100', total: 100, n: 20, step: 1, cols: 5 },
  { k: 'blank', total: 0, n: 30, cols: 6 }
];
const money = (v) => '$' + v.toLocaleString('en-US');
const FLOWER5 = '<path d="M50 50m0-6c-6-16-2-38 0-40 2 2 6 24 0 40z"/>'; // unused helper kept tiny
const PETAL5 = (() => { let d = ''; for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180, x = 50 + Math.cos(a) * 24, y = 52 + Math.sin(a) * 24; d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21"/>`; } return d + '<circle cx="50" cy="52" r="22"/>'; })();

// ---------- the three designs ----------
const SETS = {
  critters: {
    name: 'Kawaii Critters', file: 'Kawaii-Critters-12-Month-Savings-Challenge', titleFont: 'Fredoka',
    months: [
      ['penguin', '#DDEFFC', '#B7DBF6', '#3F86C6', { fur: OL, inner: '#fff' }, 'snow', 'cloud'],
      ['cat', '#FFE1EA', '#FFB8CB', '#D9486E', { fur: '#FFF4EC', inner: '#FFB8CB' }, 'heart', 'heart'],
      ['frog', '#E1F6E7', '#AEE3BE', '#2F8F5B', { fur: '#9BDB9F', inner: '#C9F0CC' }, 'clover', 'flower'],
      ['bunny', '#EEE6FF', '#D4C2FF', '#7A5BC7', { fur: '#FFFFFF', inner: '#FFC4D6' }, 'egg', 'cloud'],
      ['chick', '#FFF6CC', '#FFE68A', '#C08A00', { fur: '#FFE16A', inner: '#FFF3B0' }, 'tulip', 'flower'],
      ['puppy', '#FFEADB', '#FFCBA8', '#D9733A', { fur: '#FFF1E4', inner: '#E8B48A' }, 'sun', 'circle'],
      ['panda', '#DDF6F4', '#A9E5E0', '#2A9D93', { fur: '#fff', inner: '#fff' }, 'melon', 'star'],
      ['hamster', '#FFF0D6', '#FFD79A', '#C77A1C', { fur: '#F5B971', inner: '#FFF4E6' }, 'sunflower', 'circle'],
      ['owl', '#EAF3DE', '#CBE2AE', '#5E8A3A', { fur: '#C9A27E', inner: '#F2E2CF' }, 'apple', 'square'],
      ['fox', '#FFE7D6', '#FFC199', '#D2602A', { fur: '#F59A55', inner: '#FFD9C4' }, 'pumpkin', 'hex'],
      ['bear', '#F6E8DC', '#E7C9AE', '#9A5F35', { fur: '#D9A27A', inner: '#F6DCC6' }, 'acorn', 'circle'],
      ['reindeer', '#FDE4E4', '#F7B9B9', '#C0393F', { fur: '#C99366', inner: '#F2D7BE' }, 'gift', 'heart']
    ]
  },
  bloom: {
    name: 'Bloom', file: 'Bloom-Birth-Flower-12-Month-Savings-Challenge', titleFont: 'Script',
    months: [
      ['carnation', '#FFF3F5', '#FFB3C8', '#C2416A', { main: '#F7779B', mid: '#FFB3C8', light: '#FFE2EC', deep: '#D9486E' }],
      ['violet', '#F6F1FF', '#CDB8FF', '#6E4BC2', { main: '#9B7BEA', mid: '#C8B3FF', light: '#EEE6FF', deep: '#6E4BC2' }],
      ['daffodil', '#FFFAEA', '#FFE58A', '#B98A00', { main: '#FFE16A', mid: '#FFB74A', light: '#FFF3B0', deep: '#E58E1A' }],
      ['daisy', '#F5FBF4', '#BFE5C2', '#3D8F55', { main: '#fff', mid: '#FFE16A', light: '#fff', deep: '#E0A92E' }],
      ['lily', '#F1FAF5', '#B9E4CC', '#2F8A5F', { main: '#fff', mid: '#fff', light: '#fff', deep: '#2F8A5F' }],
      ['rose', '#FFF2F3', '#FFB1BC', '#C23A4E', { main: '#F05F78', mid: '#FFA3B3', light: '#FFDDE3', deep: '#C23A4E' }],
      ['larkspur', '#F0F6FF', '#B9D4FF', '#3C6FC2', { main: '#7FA8F5', mid: '#B9D4FF', light: '#E6F0FF', deep: '#3C6FC2' }],
      ['poppy', '#FFF3EE', '#FFB49C', '#C9442A', { main: '#F2603F', mid: '#FF9474', light: '#FFD9CC', deep: '#C9442A' }],
      ['aster', '#F7F1FC', '#D7B9F2', '#7D45B5', { main: '#B585E6', mid: '#D7B9F2', light: '#F1E6FB', deep: '#7D45B5' }],
      ['marigold', '#FFF6E8', '#FFCD80', '#C26A00', { main: '#FFA733', mid: '#FFCD66', light: '#FFF0C9', deep: '#E57E10' }],
      ['mum', '#FFF8EC', '#F5CF94', '#A8662A', { main: '#F2B45A', mid: '#FFD58A', light: '#FFF0CC', deep: '#C97A2C' }],
      ['poinsettia', '#FFF4F3', '#F7B4B0', '#B5302F', { main: '#E5484D', mid: '#F27B7B', light: '#FFD9D9', deep: '#B5302F' }]
    ]
  },
  treats: {
    name: 'Sweet Treats', file: 'Sweet-Treats-12-Month-Savings-Challenge', titleFont: 'Pacifico',
    months: [
      ['cocoa', '#FFD9E6', '#FFB0CB', '#C93D73', { main: '#FF9EC0', mid: '#FFD6E5' }],
      ['cookie', '#FFE3EC', '#FF9EBB', '#D23B6A', { main: '#FF8FB1', mid: '#FFD6E5' }],
      ['donut', '#DFF6E8', '#9FE2BA', '#2C8F5A', { main: '#8EE3B0', mid: '#D6F7E3' }],
      ['cupcake', '#EDE4FF', '#C9B2FF', '#7451CC', { main: '#C3A6FF', mid: '#FFE07A' }],
      ['strawberry', '#FFE6E6', '#FFB3B3', '#D23B3B', { main: '#F0565E', mid: '#FFD6D6' }],
      ['icecream', '#FFF1D6', '#FFD27A', '#C27B00', { main: '#FFF2B3', mid: '#FFB3CF' }],
      ['popsicle', '#DDF3FF', '#9FD8F8', '#2C7FB8', { main: '#7FC8F8', mid: '#FF9EC0' }],
      ['watermelon', '#E6F8EC', '#A8E6BE', '#2C8F4F', { main: '#FF6F86', mid: '#5CC08A' }],
      ['apple', '#FFEDE0', '#FFC9A3', '#C45A1E', { main: '#F0565E', mid: '#FFD6D6' }],
      ['latte', '#F7EBDD', '#E8C9A6', '#99602E', { main: '#C98A52', mid: '#F2A65A' }],
      ['pie', '#FFF0DD', '#FFCF94', '#B8681C', { main: '#F2A65A', mid: '#FFE0B8' }],
      ['ginger', '#E3F4EA', '#B5E0C4', '#C0393F', { main: '#E5484D', mid: '#8EE3B0' }]
    ]
  }
};

// ---------- card parts ----------
function grid(lv, vals, cell, top, h) {
  const cols = lv.cols, rows = Math.ceil(lv.n / cols), W = 85, s = Math.min(W / cols, h / rows);
  return `<div style="position:absolute;left:${(105 - s * cols) / 2}mm;top:${top}mm;display:grid;grid-template-columns:repeat(${cols},${s}mm);grid-auto-rows:${s}mm">
    ${vals.map((v, i) => `<div style="position:relative;display:flex;align-items:center;justify-content:center">${cell(i, s)}<b style="position:relative;font:600 ${(s * (v === null ? 0 : String(v).length > 2 ? 0.27 : 0.32)).toFixed(2)}mm Fredoka;letter-spacing:-.02em">${v === null ? '' : '$' + v}</b></div>`).join('')}</div>`;
}
const cellSvg = (shape, fill, stroke, sw = 4, extra = '') => `<svg viewBox="0 0 100 100" style="position:absolute;inset:6%;width:88%;height:88%" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">${shape}${extra}</svg>`;

function card(setKey, m, lv, vals) {
  const S = SETS[setKey], [kind, bg, mid, deep, col, ic, cshape] = S.months[m];
  const goal = lv.total ? money(lv.total) : '$______';
  const kick = (c) => `<div style="font:600 2.5mm Fredoka;letter-spacing:.22em;color:${c}">MONTH CHALLENGE</div>`;
  const pill = (b, c) => `<div style="display:inline-block;margin-top:1.4mm;background:${b};color:${c};font:600 3mm Fredoka;padding:.7mm 3mm;border-radius:3mm">Save ${goal}</div>`;
  const foot = (c, f = 'Hand', fs = 5.2) => `<div style="position:absolute;left:0;right:0;bottom:12.5mm;text-align:center;font:600 ${fs}mm ${f};color:${c}">${QUOTES[m]}</div>
    <div style="position:absolute;left:10mm;right:10mm;bottom:7.4mm;display:flex;justify-content:space-between;font:500 2.7mm Fredoka;color:${OL}aa"><span>Saved $<i style="display:inline-block;width:16mm;border-bottom:.3mm solid ${OL}66"></i></span><span>Done! <i style="display:inline-block;width:3mm;height:3mm;border:.3mm solid ${OL}88;border-radius:.8mm;vertical-align:-.5mm"></i></span></div>
    <div style="position:absolute;left:0;right:0;bottom:4.6mm;text-align:center;font:500 1.7mm Fredoka;letter-spacing:.2em;color:${OL}66">QUIETWINS MONEY</div>`;
  if (setKey === 'critters') {
    const cell = (i, s) => cellSvg(SHAPES[cshape], i % 3 === 0 ? bg : '#fff', mid, 4.5);
    return `<div class="card" style="background:${bg};background-image:radial-gradient(#ffffffcc 1.1mm,transparent 1.2mm);background-size:7mm 7mm">
      <div style="position:absolute;inset:4mm;background:#fff;border-radius:6mm;border:.6mm dashed ${mid}"></div>
      <div style="position:absolute;right:3mm;top:2.5mm;width:36mm;height:36mm">${A.critter(kind, col)}</div>
      <div style="position:absolute;left:24mm;top:30mm;width:9mm;height:9mm;transform:rotate(-12deg)">${A.icon(ic)}</div>
      <div style="position:absolute;left:9mm;top:10mm">${kick(deep)}<div style="font:700 11.5mm Fredoka;line-height:1.02;color:${deep};margin-top:.6mm;letter-spacing:-.01em">${MONTHS[m]}</div>${pill(bg, deep)}</div>
      <div style="color:${deep}">${grid(lv, vals, cell, 45, 78)}</div>${foot(deep)}</div>`;
  }
  if (setKey === 'bloom') {
    const cell = (i, s) => cellSvg(PETAL5, i % 4 === 0 ? col.light : '#fff', mid, 3);
    return `<div class="card" style="background:${bg};background-image:radial-gradient(circle at 12% 88%,${mid}55 0,transparent 30%),radial-gradient(circle at 92% 8%,${mid}66 0,transparent 32%)">
      <div style="position:absolute;inset:4mm;border:.35mm solid ${deep};border-radius:2mm"></div><div style="position:absolute;inset:5.3mm;border:.2mm solid ${deep}88;border-radius:1.4mm;background:#ffffffd9"></div>
      <div style="position:absolute;right:1mm;top:1mm;width:40mm;height:40mm">${A.flower(kind, col)}</div>
      <div style="position:absolute;left:10mm;top:11mm"><div style="font:600 2.4mm Fraunces;letter-spacing:.26em;color:${deep}">BIRTH FLOWER · ${kind === 'mum' ? 'CHRYSANTHEMUM' : kind === 'lily' ? 'LILY OF THE VALLEY' : kind.toUpperCase()}</div>
        <div style="font:400 17mm Script;line-height:1;color:${deep};margin-top:1mm">${MONTHS[m]}</div>
        <div style="display:inline-block;margin-top:.6mm;border:.3mm solid ${deep};color:${deep};font:600 2.9mm Fraunces;padding:.5mm 2.6mm;border-radius:3mm">Save ${goal}</div></div>
      <div style="color:${deep}">${grid(lv, vals, cell, 46, 76)}</div>${foot(deep, 'Script', 6.4)}</div>`;
  }
  // treats
  const tints = ['#fff', bg, col.mid + '99'];
  const cell = (i, s) => cellSvg('<circle cx="50" cy="50" r="44"/>', tints[i % 3], deep + '66', 3.5, '<ellipse cx="34" cy="30" rx="10" ry="6" fill="#fff" stroke="none" opacity=".9" transform="rotate(-30 34 30)"/>');
  let sd = 5 + m; const rr = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const sprinkles = `<svg style="position:absolute;inset:0;width:105mm;height:148mm" viewBox="0 0 105 148">${Array.from({ length: 70 }, (_, i) => { const x = rr() * 105, y = rr() * 148; return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="3" height="1.1" rx=".55" fill="${['#fff', '#FFD54F', '#fff', '#7FC8F8', '#FF8FB1'][i % 5]}" opacity=".85" transform="rotate(${Math.round(rr() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')}</svg>`;
  return `<div class="card" style="background:${mid}">${sprinkles}
    <div style="position:absolute;inset:4mm;background:#fff;border-radius:7mm;border:1.2mm solid #ffffff99"></div>
    <svg style="position:absolute;left:4mm;top:4mm;width:97mm;height:12mm" viewBox="0 0 97 12"><defs><clipPath id="aw${m}${lv.k}"><path d="M7 0 H90 A7 7 0 0 1 97 7 V12 H0 V7 A7 7 0 0 1 7 0Z"/></clipPath></defs><g clip-path="url(#aw${m}${lv.k})">${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 12}" y="0" width="6" height="9" fill="${bg}"/>`).join('')}</g>${Array.from({ length: 17 }, (_, i) => `<circle cx="${3 + i * 6}" cy="9" r="3" fill="${i % 2 ? '#fff' : bg}"/>`).join('')}</svg>
    <div style="position:absolute;right:3mm;top:7mm;width:34mm;height:34mm">${A.treat(kind, col)}</div>
    <div style="position:absolute;left:9mm;top:17mm">${kick(deep)}<div style="font:400 10.5mm Pacifico;line-height:1.25;color:${deep}">${MONTHS[m]}</div>${pill(deep, '#fff')}</div>
    <div style="color:${deep}">${grid(lv, vals, cell, 47, 74)}</div>${foot(deep)}</div>`;
}

function minis(setKey, size) {
  const S = SETS[setKey];
  return S.months.map(([kind, bg, mid, deep, col]) => `<div style="width:${size}mm;height:${size}mm;border-radius:50%;background:${setKey === 'bloom' ? '#fff' : bg};border:.4mm solid ${mid};padding:${size * 0.08}mm">${setKey === 'critters' ? A.critter(kind, col) : setKey === 'bloom' ? A.flower(kind, col) : A.treat(kind, col)}</div>`).join('');
}
function cover(setKey) {
  const S = SETS[setKey], [, bg, mid, deep] = S.months[1];
  const t = setKey === 'bloom' ? `<div style="font:400 17mm Script;color:${deep};line-height:1">Bloom</div><div style="font:600 3mm Fraunces;letter-spacing:.24em;color:${deep}">BIRTH FLOWER EDITION</div>`
    : setKey === 'treats' ? `<div style="font:400 12mm Pacifico;color:${deep};line-height:1.25">Sweet Treats</div>` : `<div style="font:700 12mm Fredoka;color:${deep};line-height:1">Kawaii Critters</div>`;
  return `<div class="card" style="background:${bg}"><div style="position:absolute;inset:4mm;background:#fff;border-radius:6mm;border:.6mm dashed ${mid}"></div>
    <div style="position:absolute;left:0;right:0;top:12mm;text-align:center">${t}<div style="font:700 6.4mm Fredoka;color:${OL};margin-top:2mm;line-height:1.1">12 Month<br>Savings Challenge</div>
    <div style="display:inline-block;margin-top:2mm;background:${bg};color:${deep};font:600 2.9mm Fredoka;padding:.8mm 3mm;border-radius:3mm">$100 · $250 · $500 · any amount</div></div>
    <div style="position:absolute;left:10mm;right:10mm;top:62mm;display:grid;grid-template-columns:repeat(4,1fr);gap:2.4mm;justify-items:center">${minis(setKey, 18)}</div>
    <div style="position:absolute;left:0;right:0;bottom:7mm;text-align:center;font:500 2mm Fredoka;letter-spacing:.24em;color:${OL}88">QUIETWINS MONEY · PERSONAL USE</div></div>`;
}
function howTo(setKey) {
  const [, bg, mid, deep] = SETS[setKey].months[3];
  const steps = [['Pick your amount', '$100, $250 or $500 a month, or the blank card for any amount, in any currency.'], ['Save, then colour', 'Each time you put money aside, colour in or cross off one cell.'], ['Fill the year', 'Write what you saved at the bottom, then log it on the year tracker.']];
  const tips = ['A6 file: print at "Actual size" (100%) to fit A6 binders and cash envelopes.', 'Print sheets: 4 cards per page. Cut on the grey lines.', 'Print only the pages you need: choose the page numbers in the print box.', 'Use stickers, washi tape or pens: it is your challenge.'];
  return `<div class="card" style="background:${bg}"><div style="position:absolute;inset:4mm;background:#fff;border-radius:6mm"></div>
    <div style="position:absolute;left:10mm;right:10mm;top:11mm"><div style="font:700 8mm Fredoka;color:${deep}">How it works</div>
    ${steps.map(([a, b], i) => `<div style="display:flex;gap:3mm;margin-top:4mm"><b style="flex:none;width:7mm;height:7mm;border-radius:50%;background:${mid};color:${deep};font:700 3.6mm Fredoka;display:flex;align-items:center;justify-content:center">${i + 1}</b><div><div style="font:600 3.6mm Fredoka;color:${OL}">${a}</div><div style="font:400 2.8mm Inter;color:${OL}bb;line-height:1.4;margin-top:.6mm">${b}</div></div></div>`).join('')}
    <div style="font:600 3.4mm Fredoka;color:${deep};margin-top:7mm">Printing tips</div>
    ${tips.map((t) => `<div style="font:400 2.7mm Inter;color:${OL}bb;line-height:1.45;margin-top:1.6mm;padding-left:3.5mm;position:relative"><i style="position:absolute;left:0;top:1mm;width:1.6mm;height:1.6mm;border-radius:50%;background:${mid}"></i>${t}</div>`).join('')}
    <div style="font:600 2.7mm Inter;color:${OL}99;margin-top:5mm;line-height:1.4">For personal use. Please don't share or resell the files. Thank you for supporting our small shop!</div></div></div>`;
}
function yearCard(setKey) {
  const S = SETS[setKey], [, bg, mid, deep] = S.months[0];
  const art = (k, col) => setKey === 'critters' ? A.critter(k, col) : setKey === 'bloom' ? A.flower(k, col) : A.treat(k, col);
  return `<div class="card" style="background:${bg}"><div style="position:absolute;inset:4mm;background:#fff;border-radius:6mm"></div>
    <div style="position:absolute;left:0;right:0;top:9mm;text-align:center;font:700 7.4mm Fredoka;color:${deep}">My savings year</div>
    <div style="position:absolute;left:9mm;right:9mm;top:21mm">${S.months.map(([k, b, md, dp, col], i) => `<div style="display:flex;align-items:center;gap:2.4mm;height:8.4mm;border-bottom:.25mm dashed ${mid}">
      <div style="width:7mm;height:7mm">${art(k, col)}</div><div style="flex:1;font:600 3.1mm Fredoka;color:${dp}">${MONTHS[i]}</div><div style="font:500 2.9mm Fredoka;color:${OL}99">$<i style="display:inline-block;width:16mm;border-bottom:.3mm solid ${OL}55"></i></div>
      <i style="width:3mm;height:3mm;border:.3mm solid ${OL}77;border-radius:.8mm"></i></div>`).join('')}</div>
    <div style="position:absolute;left:9mm;right:9mm;bottom:9mm;background:${bg};border-radius:3mm;padding:2.4mm 3mm;display:flex;justify-content:space-between;font:700 3.6mm Fredoka;color:${deep}"><span>Year total</span><span>$<i style="display:inline-block;width:22mm;border-bottom:.35mm solid ${deep}"></i></span></div></div>`;
}

// ---------- pages ----------
function cards(setKey) {
  const out = [cover(setKey), howTo(setKey), yearCard(setKey)];
  LEVELS.forEach((lv, li) => {
    for (let m = 0; m < 12; m++) {
      const vals = lv.total ? amounts(lv.total, lv.n, lv.step, 1000 + li * 97 + m * 13 + setKey.length) : Array(lv.n).fill(null);
      if (lv.total && vals.reduce((a, b) => a + b, 0) !== lv.total) throw new Error('sum');
      out.push(card(setKey, m, lv, vals));
    }
  });
  return out;
}
const CSS = `${FONTS2}*{box-sizing:border-box;margin:0;padding:0}body{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Fredoka}
  .card{position:relative;width:105mm;height:148mm;overflow:hidden}.pg{position:relative;overflow:hidden;page-break-after:always}`;
function doc(pages, w, h) { return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}@page{size:${w}mm ${h}mm;margin:0}.pg{width:${w}mm;height:${h}mm}</style></head><body>${pages.join('')}</body></html>`; }
function a6(cs) { return doc(cs.map((c) => `<section class="pg">${c}</section>`), 105, 148); }
function sheet(cs, W, H) {
  const m = 6, sc = Math.min((W - 2 * m) / 210, (H - 2 * m) / 296), cw = 105 * sc, ch = 148 * sc, x0 = (W - 2 * cw) / 2, y0 = (H - 2 * ch) / 2;
  const pages = [];
  for (let i = 0; i < cs.length; i += 4) {
    const cut = `<div style="position:absolute;left:${x0 + cw}mm;top:2mm;bottom:2mm;border-left:.2mm dashed #bbb"></div><div style="position:absolute;top:${y0 + ch}mm;left:2mm;right:2mm;border-top:.2mm dashed #bbb"></div>`;
    pages.push(`<section class="pg">${cs.slice(i, i + 4).map((c, j) => `<div style="position:absolute;left:${x0 + (j % 2) * cw}mm;top:${y0 + Math.floor(j / 2) * ch}mm;width:105mm;height:148mm;transform:scale(${sc});transform-origin:0 0">${c}</div>`).join('')}${cut}</section>`);
  }
  return doc(pages, W, H);
}

async function main() {
  const only = process.argv.slice(2).filter((a) => SETS[a]);
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const key of Object.keys(SETS)) {
    if (only.length && !only.includes(key)) continue;
    const S = SETS[key], dir = path.join(__dirname, 'out', key); fs.mkdirSync(dir, { recursive: true });
    const cs = cards(key), files = [];
    for (const [suffix, html, w, h] of [['A6-cards', a6(cs), 105, 148], ['A4-print-4-per-page', sheet(cs, 210, 297), 210, 297], ['US-Letter-print-4-per-page', sheet(cs, 215.9, 279.4), 215.9, 279.4]]) {
      const tmp = path.join(dir, '.tmp.html'); fs.writeFileSync(tmp, html);
      await pg.goto('file://' + tmp); await pg.evaluate(() => document.fonts.ready);
      const f = path.join(dir, `${S.file}-${suffix}.pdf`); files.push(path.basename(f));
      await pg.pdf({ path: f, width: `${w}mm`, height: `${h}mm`, printBackground: true, preferCSSPageSize: true });
      fs.unlinkSync(tmp);
      console.log('  ', path.basename(f), (fs.statSync(f).size / 1e6).toFixed(2), 'MB');
    }
    const zip = path.join(dir, `${S.file}.zip`); if (fs.existsSync(zip)) fs.unlinkSync(zip);
    execFileSync('zip', ['-q', '-j', zip, ...files.map((f) => path.join(dir, f))]);
    console.log('  ', path.basename(zip), (fs.statSync(zip).size / 1e6).toFixed(2), 'MB', `(${cs.length} cards)`);
  }
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { SETS, cards, MONTHS };
