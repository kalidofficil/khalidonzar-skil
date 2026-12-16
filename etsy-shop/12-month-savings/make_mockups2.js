/*
 * make_mockups2.js: 7 more scene mockups per set (12…18), so each listing can show 18 photos.
 *   node make_mockups2.js [critters|bloom|treats]   → listing-photos/<set>/12…18.jpg
 * Same desk props as make_mockups.js; cards rendered live; no AI images.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { SETS, cards, MONTHS } = require('./build.js');
const { CSS, W, H, place, COLOR_IN } = require('./make_photos.js');
const { desk, shadow, pencil, coin, leaf, mug, label, badge } = require('./make_mockups.js');
const A = require('./art.js');
const OL = A.OL;

const art = (k, m) => { const [kind, , , , c] = SETS[k].months[m]; return k === 'critters' ? A.critter(kind, c) : k === 'bloom' ? A.flower(kind, c) : A.treat(kind, c); };
const tape = (x, y, w, rot, col) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:44px;z-index:30;transform:rotate(${rot}deg);background:${col};opacity:.82;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 10px,transparent 10px 20px);box-shadow:0 2px 4px rgba(0,0,0,.08)"></div>`;
const NOUN = { critters: 'critters', bloom: 'birth flowers', treats: 'sweet treats' };

function scenes(k) {
  const C = cards(k), M = SETS[k].months, d = M[1][3];
  const tone = { critters: '#F2E6DC', bloom: '#EEE7E1', treats: '#F5E4E1' }[k];
  const pc = [M[0][3], M[4][3], M[9][3], M[6][3]];
  const magnet = (x, y, m) => `<div style="position:absolute;left:${x}px;top:${y}px;width:96px;height:96px;z-index:30;border-radius:50%;background:#fff;box-shadow:0 8px 14px rgba(0,0,0,.22);padding:8px">${art(k, m)}</div>`;
  return {
    '12-before-after': desk(tone) + label(k, 'Watch it fill up', 'colour one cell every time you save') +
      place(C[3 + 7], 250, 250, 430, { rot: -3, z: 10 }) + place(C[3 + 7], 820, 250, 430, { rot: 3, z: 10, used: 0.85 }) +
      `<svg style="position:absolute;left:690px;top:520px;z-index:30" width="120" height="80" viewBox="0 0 120 80"><path d="M8 40 Q60 0 104 40" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round"/><path d="M88 22 L108 42 L84 54" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
      badge(380, 880, 'Day 1', OL) + badge(930, 880, 'End of the month', d) + pencil(1150, 1000, 380, -160, pc[1]) + coin(160, 960, 50),
    '13-on-the-fridge': `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#F6F3F0,#E9E4DF)"></div>
      <div style="position:absolute;left:300px;top:-40px;width:900px;height:1220px;border-radius:40px;background:linear-gradient(90deg,#FDFCFB,#EEF0F1);box-shadow:0 40px 80px rgba(0,0,0,.18)"></div>
      <div style="position:absolute;left:1120px;top:300px;width:30px;height:420px;border-radius:15px;background:linear-gradient(90deg,#d7dbe0,#f5f6f7);box-shadow:0 6px 12px rgba(0,0,0,.2);z-index:5"></div>` +
      place(C[3], 420, 220, 420, { rot: -2, z: 10, used: 0.35 }) + magnet(580, 190, 0) +
      `<div style="position:absolute;left:880px;top:330px;width:200px;height:200px;z-index:10;background:#FFF6B8;transform:rotate(5deg);box-shadow:0 8px 16px rgba(0,0,0,.15);padding:22px;font:600 30px Fredoka;color:${OL};line-height:1.25">Jan goal:<br>$500 ♡</div>` + magnet(1030, 290, 4) +
      label(k, 'Keep it where you see it', 'on the fridge, in your binder or in a cash envelope', 0, 920),
    '14-tablet': desk(tone) + label(k, 'Print it, or colour it on a tablet', 'works in any PDF app with a pen tool') +
      `<div style="position:absolute;left:390px;top:200px;width:720px;height:900px;border-radius:52px;background:#2F2B33;box-shadow:0 10px 14px rgba(0,0,0,.25),0 40px 80px rgba(0,0,0,.3);z-index:8"><div style="position:absolute;left:34px;top:34px;right:34px;bottom:34px;border-radius:20px;background:#fff;overflow:hidden">
        <div style="position:absolute;left:0;top:0;right:0;height:52px;background:#F4F1F3;border-bottom:1px solid #e5e0e3;display:flex;align-items:center;gap:18px;padding:0 22px">${['#E86A8E', '#F2B33D', '#5DB37E', '#5A8FD8', '#9B79D2'].map((c) => `<span style="width:24px;height:24px;border-radius:50%;background:${c};border:3px solid #fff;box-shadow:0 0 0 1px #ccc"></span>`).join('')}</div></div></div>` +
      place(C[3 + 1], 490, 300, 520, { z: 12, used: 0.45 }) +
      `<svg style="position:absolute;left:905px;top:700px;z-index:40;transform:rotate(40deg);transform-origin:0 50%;filter:${shadow}" width="460" height="28" viewBox="0 0 460 28"><rect x="30" y="2" width="420" height="24" rx="12" fill="#F7F7F8"/><path d="M30 2 L0 14 L30 26Z" fill="#DADDE1"/><rect x="380" y="2" width="70" height="24" rx="12" fill="#E7E9EC"/></svg>` +
      leaf(1240, 700, 140, 20) + coin(230, 900, 50),
    '15-meet-the-critters': desk(tone) + label(k, `Meet the 12 ${NOUN[k]}`, { critters: 'a new friend for every month', bloom: "each month's birth flower", treats: 'a new treat for every month' }[k]) +
      `<div style="position:absolute;left:0;right:0;top:250px;display:grid;grid-template-columns:repeat(6,190px);justify-content:center;gap:34px;z-index:10">${MONTHS.map((mn, m) => `<div style="background:#fff;border-radius:30px;padding:26px 8px 18px;text-align:center;box-shadow:0 14px 28px rgba(50,25,15,.14);border:5px solid ${M[m][1]};transform:rotate(${(m % 3 - 1) * 2}deg)"><div style="width:170px;height:170px;margin:0 auto 8px">${art(k, m)}</div><div style="font:600 30px Fredoka;color:${M[m][3]}">${mn}</div></div>`).join('')}</div>` +
      pencil(250, 1000, 480, -6, pc[0]) + coin(1220, 1010, 50) + coin(1300, 1050, 40),
    '16-true-a6-size': desk(tone) + label(k, 'True A6 size', '105 × 148 mm (4.1 × 5.8 in), fits A6 binders and cash envelopes', 0, 22) +
      place(C[3 + 5], 520, 260, 420, { z: 10 }) +
      `<svg style="position:absolute;left:500px;top:200px;z-index:20" width="460" height="50"><path d="M20 25 H440 M20 12 V38 M440 12 V38" stroke="${OL}" stroke-width="4"/></svg><div style="position:absolute;left:500px;width:460px;top:178px;text-align:center;font:600 26px Fredoka;color:${OL};z-index:21;background:none">105 mm</div>
       <svg style="position:absolute;left:980px;top:255px;z-index:20" width="50" height="610"><path d="M25 8 V598 M12 8 H38 M12 598 H38" stroke="${OL}" stroke-width="4"/></svg><div style="position:absolute;left:1040px;top:540px;font:600 26px Fredoka;color:${OL};z-index:21">148 mm</div>` +
      `<div style="position:absolute;left:200px;top:300px;width:250px;height:520px;border-radius:40px;background:#3A3640;z-index:9;box-shadow:0 30px 50px rgba(0,0,0,.25);transform:rotate(-6deg)"><div style="position:absolute;inset:12px;border-radius:30px;background:linear-gradient(160deg,${M[5][1]},#fff)"></div></div>` +
      badge(170, 860, 'phone for scale', OL) + pencil(1100, 980, 360, -170, pc[2]),
    '17-starter-pages': desk(tone) + label(k, 'Starter pages included', 'cover · how it works · my savings year tracker') +
      place(C[0], 170, 260, 380, { rot: -5, z: 10 }) + place(C[1], 560, 240, 380, { rot: 1, z: 11 }) + place(C[2], 950, 260, 380, { rot: 5, z: 12 }) +
      tape(260, 235, 180, -12, M[0][2]) + tape(660, 215, 180, 4, M[4][2]) + tape(1050, 240, 180, 10, M[9][2]) +
      pencil(300, 1020, 520, -8, pc[1]) + mug(1300, 1010, 80) + leaf(40, 700, 130, -25),
    '18-mix-your-levels': desk(tone) + label(k, 'Change your level any month', 'tight month? pick $100. bonus month? go for $500') +
      [[C[27], '$100', 'January'], [C[15 + 1], '$250', 'February'], [C[3 + 2], '$500', 'March'], [C[39 + 3], 'Blank', 'April']].map(([c, t, mn], j) => place(c, 120 + j * 325, 300, 290, { rot: [-4, 2, -2, 4][j], z: 10 + j, used: [0.7, 0.5, 0.3, 0][j] }) +
        `<div style="position:absolute;left:${120 + j * 325}px;width:290px;top:740px;text-align:center;z-index:30"><div style="font:700 38px Fredoka;color:${M[j][3]}">${t}</div><div style="font:500 24px Fredoka;color:${OL}aa">${mn}</div></div>`).join('') +
      badge(560, 900, 'all 4 levels for all 12 months', d) + coin(1360, 1000, 48) + pencil(130, 1010, 420, -5, pc[3]),
  };
}

async function main() {
  const only = process.argv.slice(2).filter((a) => SETS[a]);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const k of Object.keys(SETS)) {
    if (only.length && !only.includes(k)) continue;
    const dir = path.join(__dirname, 'listing-photos', k); fs.mkdirSync(dir, { recursive: true });
    for (const [name, body] of Object.entries(scenes(k))) {
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}<script>${COLOR_IN}</script></body></html>`);
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 90 });
    }
    console.log('  ', k, 'mockups 12-18 done');
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
