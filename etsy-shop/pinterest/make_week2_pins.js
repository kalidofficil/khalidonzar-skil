/*
 * pinterest/make_week2_pins.js: week 2, 14 cute pins (2:3, 2000 x 3000) for the 12 Month Savings Challenge cards.
 *   node pinterest/make_week2_pins.js [01 05 …]
 * Cards are rendered live from 12-month-savings/build.js; no AI images. Titles etc. in week-02.md.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const M12 = path.join(__dirname, '..', '12-month-savings');
const { SETS, cards, MONTHS } = require(path.join(M12, 'build.js'));
const { CSS, place, COLOR_IN } = require(path.join(M12, 'make_photos.js'));
const A = require(path.join(M12, 'art.js'));
const OL = A.OL, W = 1000, H = 1500, OUT = path.join(__dirname, 'week-02');

const C = { critters: cards('critters'), bloom: cards('bloom'), treats: cards('treats') };
const col = (k, m, i) => SETS[k].months[m][i];                     // i: 1 bg, 2 mid, 3 deep
const art = (k, m) => { const [kind, , , , c] = SETS[k].months[m]; return k === 'critters' ? A.critter(kind, c) : k === 'bloom' ? A.flower(kind, c) : A.treat(kind, c); };
const photo = (k, f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(M12, 'listing-photos', k, f)).toString('base64');
const FONT = { critters: '700 $px Fredoka', bloom: '400 $px Script', treats: '400 $px Pacifico' };
const f = (k, px) => FONT[k].replace('$', k === 'bloom' ? Math.round(px * 1.3) : k === 'treats' ? Math.round(px * 0.9) : px);
const i500 = (m) => 3 + m, i250 = (m) => 15 + m, i100 = (m) => 27 + m, iBl = (m) => 39 + m;

function bg(k, tint, seed = 1) {
  let s = seed * 97 + 3; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pos = [[30, 300], [880, 260], [20, 820], [890, 900], [60, 1240], [860, 1300]];
  const deco = pos.map(([x, y], i) => `<div style="position:absolute;left:${x - 20}px;top:${y}px;width:${80 + r() * 25}px;opacity:.85;transform:rotate(${Math.round(r() * 30 - 15)}deg)">${art(k, (seed * 5 + i * 7) % 12)}</div>`).join('');
  return `<div style="position:absolute;inset:0;background:linear-gradient(170deg,${tint},#FFFBF8 70%)"></div><div style="position:absolute;inset:0;background-image:radial-gradient(${col(k, 1, 2)}66 2.2px,transparent 2.6px);background-size:34px 34px"></div>${deco}`;
}
const T = (y, html, k, px = 92, c) => `<div style="position:absolute;left:50px;right:50px;top:${y}px;text-align:center;z-index:40;font:${f(k, px)};line-height:1.06;color:${c || col(k, 1, 3)};text-shadow:0 3px 0 #fff">${html}</div>`;
const S = (y, t, px = 34, c = OL) => `<div style="position:absolute;left:60px;right:60px;top:${y}px;text-align:center;z-index:40;font:600 ${px}px Fredoka;line-height:1.3;color:${c}">${t}</div>`;
const pill = (y, t, bg, px = 30) => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center;z-index:45"><span style="display:inline-block;background:${bg};color:#fff;font:600 ${px}px Fredoka;padding:${px * 0.5}px ${px * 1.1}px;border-radius:${px * 2}px;border:${px * 0.2}px solid #fff;box-shadow:0 14px 28px rgba(60,20,40,.25)">${t}</span></div>`;
const brand = (y = 1440) => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center;z-index:45;font:600 20px Fredoka;letter-spacing:.35em;color:${OL}99">QUIETWINS MONEY</div>`;
const panel = (x, y, w, h, inner, bgc = '#fff') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:20;background:${bgc};border-radius:34px;box-shadow:0 30px 60px rgba(60,20,40,.18);padding:34px">${inner}</div>`;
const img = (src, x, y, w, h, rot = 0) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:15;border-radius:28px;overflow:hidden;border:10px solid #fff;box-shadow:0 30px 60px rgba(60,20,40,.25);transform:rotate(${rot}deg)"><img src="${src}" style="width:100%;height:100%;object-fit:cover"></div>`;
function fan(k, xs, y, w, idx, used = []) { return idx.map((ci, j) => place(C[k][ci], xs[j], y + Math.abs(j - (idx.length - 1) / 2) * 30, w, { rot: (j - (idx.length - 1) / 2) * 7, z: 10 + (j === Math.floor(idx.length / 2) ? 9 : j), used: used[j] || 0 })).join(''); }
const grid12 = (k, y, label = true) => `<div style="position:absolute;left:70px;right:70px;top:${y}px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;z-index:20">${MONTHS.map((mn, m) =>
  `<div style="background:#fff;border-radius:28px;padding:16px 10px 10px;text-align:center;box-shadow:0 14px 30px rgba(60,20,40,.12);border:4px solid ${col(k, m, 1)}"><div style="width:130px;height:130px;margin:0 auto">${art(k, m)}</div>${label ? `<div style="font:600 27px Fredoka;color:${col(k, m, 3)}">${mn}</div>` : ''}</div>`).join('')}</div>`;

const PINS = {
  '01-stocking-stuffer': () => { const k = 'treats'; return bg(k, '#FFE3E8', 1) + T(70, 'Stocking stuffer<br>for the saver<br>in your life', k, 86) +
    fan(k, [150, 330, 510], 520, 340, [i500(11), 0, i500(0)], [0.3, 0, 0.5]) + S(1130, 'a cute 12 month savings challenge<br>printable · instant download', 34) + pill(1270, 'Save for last-minute gifts ♡', col(k, 11, 3)) + brand(); },
  '02-save-6000-2027': () => { const k = 'critters'; return bg(k, '#E8F4FF', 2) + T(60, 'Save <span style="font-size:150px">$6,000</span><br>in 2027', k, 96) +
    fan(k, [60, 230, 385, 540, 700], 520, 300, [i500(0), i500(1), i500(2), i500(3), i500(4)], [0.9, 0.7, 0.5, 0.25, 0]) + S(1130, '$500 a month · one cute critter card a month', 32) + pill(1260, 'Save this for January 1st', col(k, 0, 3)) + brand(); },
  '03-which-month-are-you': () => { const k = 'bloom'; return bg(k, '#F3ECFF', 3) + T(36, 'Which month are you?', k, 88) + S(170, 'Birth flower savings challenge', 32) + grid12(k, 250) + pill(1300, 'Find your flower ♡', col(k, 1, 3)) + brand(); },
  '04-how-much-will-you-save': () => { const k = 'critters'; const rows = [[i100(3), '$100 a month', '$1,200'], [i250(3), '$250 a month', '$3,000'], [i500(3), '$500 a month', '$6,000'], [iBl(3), 'Blank card', 'your goal']];
    return bg(k, '#FFF4D6', 4) + T(50, 'How much will you<br>save in 2027?', k, 86) + panel(70, 330, 860, 960, rows.map(([ci, a, b], j) => `<div style="display:flex;align-items:center;gap:28px;height:220px;border-bottom:${j < 3 ? '3px dashed #eee' : 'none'}"><div style="position:relative;width:140px;height:197px;flex:none">${place(C[k][ci], 0, 0, 140, { rot: -3 })}</div><div style="flex:1;font:600 38px Fredoka;color:${OL}">${a}</div><div style="font:700 56px Fredoka;color:${col(k, j * 3, 3)}">${b}</div></div>`).join('')) + pill(1330, 'Pick your level ✦ save this', col(k, 3, 3), 28) + brand(1450); },
  '05-100-a-month': () => { const k = 'treats'; return bg(k, '#E3F6EE', 5) + T(50, '$100 a month<br>= $1,200 by December', k, 82) +
    place(C[k][i100(2)], 230, 330, 540, { rot: -2, z: 12, used: 0.55 }) + pill(1110, 'low income friendly', col(k, 2, 3)) + S(1230, 'colour a cell every time you save', 34) + brand(); },
  '06-cash-stuffing-cute': () => { const k = 'critters'; return bg(k, '#FFE8EF', 6) + T(60, 'Cash stuffing,<br>cute edition', k, 96) + img(photo(k, '07-desk-binder.jpg'), 70, 360, 860, 645, -2) +
    S(1080, 'a kawaii savings card for every month<br>fits A6 binders & cash envelopes', 34) + pill(1250, 'Save for your budget binder', col(k, 4, 3)) + brand(); },
  '07-savings-but-kawaii': () => { const k = 'critters'; return bg(k, '#EAF7EE', 7) + T(36, 'Savings challenge,<br>but make it kawaii', k, 78) + grid12(k, 270) + pill(1310, 'a new critter every month ♡', col(k, 2, 3)) + brand(); },
  '08-colour-a-flower': () => { const k = 'bloom'; return bg(k, '#FFEFF3', 8) + T(50, 'Colour a flower<br>every time you save', k, 84) + img(photo(k, '07-desk-binder.jpg'), 60, 370, 880, 660, 2) +
    S(1110, '2027 savings challenge · 12 birth flowers', 34) + pill(1240, 'Save this idea', col(k, 5, 3)) + brand(); },
  '09-twelve-sweet-treats': () => { const k = 'treats'; return bg(k, '#FFF1DC', 9) + T(50, '12 months,<br>12 sweet treats', k, 92) + grid12(k, 330) + pill(1330, 'cutest savings challenge ever?', col(k, 8, 3), 28) + brand(1450); },
  '10-start-in-3-steps': () => { const k = 'bloom'; const st = [['Pick your level', '$100, $250, $500 a month, or a blank card'], ['Print your month', 'A6 card, or 4 per A4 / Letter page'], ['Save, then colour', 'one cell every time money goes in']];
    return bg(k, '#EAF2FF', 10) + T(50, 'Start your 2027<br>savings challenge', k, 80) + S(290, 'in 3 easy steps', 36, col(k, 1, 3)) + panel(80, 380, 840, 560, st.map(([a, b], j) => `<div style="display:flex;gap:26px;align-items:center;margin:${j ? 44 : 10}px 0"><div style="flex:none;width:96px;height:96px;border-radius:50%;background:${col(k, j * 4, 1)};border:4px solid ${col(k, j * 4, 2)};display:grid;place-items:center;font:700 46px Fredoka;color:${col(k, j * 4, 3)}">${j + 1}</div><div><div style="font:700 40px Fredoka;color:${OL}">${a}</div><div style="font:500 27px Fredoka;color:${OL}aa;margin-top:4px">${b}</div></div></div>`).join('')) +
    fan(k, [210, 400, 590], 1000, 200, [i500(0), i500(1), i500(2)], [0.6, 0.3, 0]) + pill(1330, 'Save for January 1st', col(k, 0, 3)) + brand(1450); },
  '11-tiny-money-habits': () => { const k = 'critters'; const hb = [['Pay yourself first', 'save on payday, before spending'], ['Round up', 'move the spare change to savings'], ['24-hour rule', 'wait a day before buying extras'], ['Check subscriptions', 'once a month, cancel what you skip'], ['Colour your card', 'see your progress every week']];
    return bg(k, '#FFF6DE', 11) + T(46, '5 tiny money habits<br>for 2027', k, 80) + panel(70, 310, 860, 1010, hb.map(([a, b], j) => `<div style="display:flex;gap:24px;align-items:center;height:188px;border-bottom:${j < 4 ? '3px dashed #f0e6e6' : 'none'}"><div style="flex:none;width:128px;height:128px">${art(k, [5, 1, 9, 6, 3][j])}</div><div><div style="font:700 40px Fredoka;color:${col(k, [5, 1, 9, 6, 3][j], 3)}">${a}</div><div style="font:500 27px Fredoka;color:${OL}aa">${b}</div></div></div>`).join('')) + pill(1345, 'Save this list ✦', col(k, 1, 3), 28) + brand(1455); },
  '12-pick-your-level': () => { const k = 'bloom'; const lv = [[i100(4), '$100'], [i250(4), '$250'], [i500(4), '$500'], [iBl(4), 'Blank']];
    return bg(k, '#EFF8EC', 12) + T(50, 'Pick your level', k, 92) + S(200, 'every month comes in 4 versions', 34) + lv.map(([ci, t], j) => place(C[k][ci], 130 + (j % 2) * 410, 270 + Math.floor(j / 2) * 530, 330, { rot: [-3, 3, 2, -2][j], z: 12 }) + `<div style="position:absolute;left:${130 + (j % 2) * 410}px;width:330px;top:${270 + Math.floor(j / 2) * 530 + 478}px;text-align:center;z-index:30"><span style="background:#fff;border-radius:30px;padding:6px 26px;font:700 34px Fredoka;color:${col(k, 4, 3)};box-shadow:0 8px 18px rgba(0,0,0,.1)">${t}</span></div>`).join('') + pill(1360, 'low income friendly · any currency', col(k, 4, 3), 26) + brand(1460); },
  '13-halfway-there': () => { const k = 'treats'; return bg(k, '#E6F3FF', 13) + T(50, 'Halfway there!', k, 100) +
    place(C[k][i500(5)], 110, 260, 500, { rot: -3, z: 12, used: 0.5 }) + panel(600, 520, 330, 330, `<div style="text-align:center"><div style="font:600 28px Fredoka;color:${OL}">SAVED</div><div style="font:700 86px Fredoka;color:${col(k, 5, 3)};line-height:1.1">$250</div><div style="font:500 28px Fredoka;color:${OL}aa">of $500</div><div style="height:22px;border-radius:11px;background:#eee;margin-top:22px;overflow:hidden"><div style="width:50%;height:100%;background:${col(k, 5, 3)}"></div></div></div>`) +
    S(1030, 'progress you can actually see', 38) + pill(1150, 'Save this for motivation', col(k, 6, 3)) + brand(); },
  '14-kids-and-grownups': () => { const k = 'critters'; return bg(k, '#F2ECFF', 14) + T(50, 'A cute savings<br>challenge for kids<br>(and grown-ups)', k, 76) +
    place(C[k][iBl(6)], 110, 460, 370, { rot: -5, z: 12 }) + place(C[k][i100(9)], 520, 480, 370, { rot: 5, z: 12, used: 0.35 }) +
    S(1050, 'use the blank card for any amounts:<br>$1, $2, $5 … or any currency', 32) + pill(1220, 'Save for family money talks', col(k, 6, 3), 28) + brand(); },
};

async function main() {
  const only = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const [name, fn] of Object.entries(PINS)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:${H}px}</style></head><body>${fn()}<script>${COLOR_IN}</script></body></html>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('  ', name);
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
