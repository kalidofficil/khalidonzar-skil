/*
 * make_photos.js: 6 listing photos per card set (3000 x 2250 JPG, 4:3), cards rendered live from build.js.
 *   node make_photos.js [critters|bloom|treats]
 * Key content sits in the centre square so Etsy thumbnails show it. No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { SETS, cards, MONTHS } = require('./build.js');
const A = require('./art.js');
const { FONTS } = require('../savings-challenge-bundle/build_bundle.js');

const W = 1500, H = 1125, PX = 96 / 25.4; // card = 105 x 148 mm = 397 x 559 px
const b64 = (f) => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const CSS = `${FONTS}@font-face{font-family:Fredoka;font-weight:300 700;src:url(data:font/woff2;base64,${b64('fredoka-latin.woff2')}) format('woff2')}
@font-face{font-family:Pacifico;src:url(data:font/woff2;base64,${b64('pacifico-latin.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0;padding:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Fredoka}
.card{position:relative;width:105mm;height:148mm;overflow:hidden}`;
const OL = A.OL;

// a card placed at x,y with width w (px), rotation, shadow; used = colour some cells in
const place = (html, x, y, w, { rot = 0, z = 5, used = 0 } = {}) => `<div class="pl" data-used="${used}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * 148 / 105}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * 0.02}px;box-shadow:0 3px 4px rgba(60,20,40,.12),0 22px 44px rgba(60,20,40,.22);overflow:hidden">
  <div style="width:105mm;height:148mm;transform:scale(${w / (105 * PX)});transform-origin:0 0">${html}</div></div>`;
const chip = (x, y, t, bg, { rot = -4, size = 24, fg = '#fff', z = 30 } = {}) => `<div style="position:absolute;left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg);background:${bg};color:${fg};font:600 ${size}px Fredoka;padding:${size * 0.45}px ${size * 0.95}px;border-radius:${size * 2}px;border:${size * 0.2}px solid #fff;box-shadow:0 10px 22px rgba(60,20,40,.22);white-space:nowrap">${t}</div>`;
const titleFont = (k) => (k === 'bloom' ? '400 112px Script' : k === 'treats' ? '400 84px Pacifico' : '700 84px Fredoka');
function bgFor(k) {
  const S = SETS[k], [, bg, mid] = S.months[1], art = (i) => { const [kind, , , , col] = S.months[i]; return k === 'critters' ? A.critter(kind, col) : k === 'bloom' ? A.flower(kind, col) : A.treat(kind, col); };
  let s = 3; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const deco = Array.from({ length: 10 }, (_, i) => { const left = i % 2 === 0, x = left ? 20 + r() * 110 : 1370 + r() * 100, y = 60 + r() * 1000; return `<div style="position:absolute;left:${x - 40}px;top:${y - 40}px;width:${70 + r() * 30}px;opacity:.9;transform:rotate(${Math.round(r() * 40 - 20)}deg)">${art((i * 5) % 12)}</div>`; }).join('');
  return `<div style="position:absolute;inset:0;background:linear-gradient(160deg,${bg},#FFF9F6)"></div><div style="position:absolute;inset:0;background-image:radial-gradient(${mid}88 2px,transparent 2.4px);background-size:30px 30px"></div>${deco}`;
}
const head = (k, a, b, y = 50) => { const d = SETS[k].months[1][3]; return `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center;z-index:20"><div style="font:${titleFont(k)};color:${d};line-height:1.05">${a}</div><div style="font:600 34px Fredoka;color:${OL};margin-top:4px">${b}</div></div>`; };

function photos(k) {
  const C = cards(k), S = SETS[k], d = S.months[1][3], m2 = S.months[6][3], m3 = S.months[9][3];
  const p500 = (m) => C[3 + m], p250 = (m) => C[15 + m], p100 = (m) => C[27 + m], blank = (m) => C[39 + m];
  const nm = k === 'bloom' ? 'Bloom' : S.name;
  return {
    '01-cover': bgFor(k) + head(k, nm, '12 Month Savings Challenge · Printable', 40) +
      place(p500(0), 250, 330, 300, { rot: -10 }) + place(p500(1), 470, 300, 300, { rot: -3, z: 6, used: 0.45 }) + place(C[0], 600, 285, 320, { z: 8 }) + place(p500(2), 760, 300, 300, { rot: 4, z: 7, used: 0.3 }) + place(p500(3), 950, 330, 300, { rot: 10, z: 6 }) +
      chip(215, 860, '51 cards', d, { rot: -5 }) + chip(560, 905, '$100 · $250 · $500 · blank', m3, { rot: 2 }) + chip(1050, 860, 'A6 · A4 · Letter', m2, { rot: 5 }),
    '02-whats-included': bgFor(k) + head(k, '12 months', 'a new design for every month', 30) +
      Array.from({ length: 12 }, (_, m) => place(p500(m), 200 + (m % 6) * 186, 255 + Math.floor(m / 6) * 410, 170, { rot: (m % 3 - 1) * 2, z: 5 + m })).join('') +
      chip(560, 1060, 'Jan to Dec · undated, use any year', d, { rot: -2, size: 22 }),
    '03-four-levels': bgFor(k) + head(k, 'Pick your level', 'every month in 4 versions', 30) +
      [[p100(4), '$100 / month', 'low income'], [p250(4), '$250 / month', ''], [p500(4), '$500 / month', ''], [blank(4), 'Blank', 'any amount, any currency']].map(([c, a, b], i) => place(c, 190 + i * 285, 290, 260, { rot: [-3, 1, -1, 3][i], z: 6 }) +
        `<div style="position:absolute;left:${190 + i * 285}px;width:260px;top:690px;text-align:center;z-index:20"><div style="font:600 30px Fredoka;color:${d}">${a}</div><div style="font:500 20px Fredoka;color:${OL}aa">${b}</div></div>`).join('') +
      `<div style="position:absolute;left:0;right:0;top:810px;text-align:center;font:500 26px Fredoka;color:${OL}">Every grid adds up exactly to its goal</div>`,
    '04-colour-in': bgFor(k) + head(k, 'Save, then colour', 'one cell each time you save', 30) +
      `<div style="position:absolute;left:330px;top:260px;width:840px;height:620px;border-radius:40px;background:linear-gradient(135deg,#F4B6CB,#E795B3);box-shadow:0 30px 60px rgba(60,20,40,.28)"></div><div style="position:absolute;left:744px;top:260px;width:12px;height:620px;background:rgba(0,0,0,.12)"></div>
       ${[0.22, 0.5, 0.78].map((t) => `<div style="position:absolute;left:728px;top:${260 + 620 * t - 18}px;width:44px;height:32px;border:7px solid #DDD6DA;border-radius:50%;z-index:9"></div>`).join('')}` +
      place(p500(5), 380, 285, 340, { z: 6, used: 0.55 }) + place(p250(6), 780, 285, 340, { z: 6, used: 0.3 }) +
      chip(260, 880, 'Fits A6 binders & cash envelopes', d, { rot: -3 }) + chip(900, 900, 'Print at 100%', m3, { rot: 4 }),
    '05-year-tracker': bgFor(k) + head(k, 'Track the whole year', 'how it works + year tracker included', 30) +
      place(C[1], 300, 270, 400, { rot: -4 }) + place(C[2], 800, 270, 400, { rot: 4, used: 0 }) + chip(560, 960, 'Watch your savings grow', d, { rot: -2 }),
    '06-download': bgFor(k) + head(k, 'Instant download', 'print at home or at a print shop', 30) +
      place(C[5], 230, 300, 300, { rot: -4 }) +
      `<div style="position:absolute;left:600px;top:290px;width:330px;height:467px;background:#fff;box-shadow:0 22px 44px rgba(60,20,40,.22);padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:10px;z-index:6">${[3, 4, 5, 6].map((i) => `<div style="overflow:hidden;position:relative"><div style="width:105mm;height:148mm;transform:scale(${143 / (105 * PX)});transform-origin:0 0">${C[i]}</div></div>`).join('')}</div>` +
      `<div style="position:absolute;left:1000px;top:300px;width:300px;z-index:20">${[['A6 cards', '1 card per page, true A6 size'], ['A4 sheets', '4 cards per page + cut lines'], ['US Letter sheets', '4 cards per page + cut lines'], ['51 cards each', 'cover, guide, year tracker, 48 months']].map(([a, b]) => `<div style="margin-bottom:26px"><div style="font:600 32px Fredoka;color:${d}">${a}</div><div style="font:500 21px Fredoka;color:${OL}bb">${b}</div></div>`).join('')}</div>` +
      chip(330, 850, 'PDF · instant download · no physical item', OL, { rot: 0, size: 22 })
  };
}

const COLOR_IN = `for(const p of document.querySelectorAll('.pl')){const u=+p.dataset.used;if(!u)continue;let s=7;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  for(const sv of p.querySelectorAll('div[style*="display:grid"] > div > svg')){if(r()<u){sv.setAttribute('fill',sv.getAttribute('stroke'));sv.setAttribute('fill-opacity','.75');}}}`;

async function main() {
  const only = process.argv.slice(2).filter((a) => SETS[a]);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const k of Object.keys(SETS)) {
    if (only.length && !only.includes(k)) continue;
    const dir = path.join(__dirname, 'listing-photos', k); fs.mkdirSync(dir, { recursive: true });
    for (const [name, body] of Object.entries(photos(k))) {
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}<script>${COLOR_IN}</script></body></html>`);
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 90 });
    }
    console.log('  ', k, 'photos done');
  }
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { CSS, W, H, PX, place, chip, bgFor, head, titleFont, COLOR_IN };
void MONTHS;
