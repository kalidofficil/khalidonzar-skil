/*
 * Etsy shop banner for QuietWinsMoney (big banner, 3360 x 840).
 *
 *   node shop-banner/make_banner.js
 *
 * Output: shop-banner/etsy-banner-3360x840.jpg
 *
 * Brand look from money-planner-app/delivery/brand-kit.js (Fraunces, Inter, Allura script, blush + rose + mint).
 * The screens are real screenshots of the shop's products:
 *   laptop = Set-It-Once Budget 2027 dashboard, tablet = Cozy Paycheck Budget "Today", phone = the budget planner app.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const K = require('../money-planner-app/delivery/brand-kit.js');
const { C, LOGO, leaf, coin, sparkle, icon } = K;

const SHOP = path.join(__dirname, '..');
const OUT = __dirname;
const W = 1680, H = 420;   // CSS px, rendered at 2x = 3360 x 840

// Crop a screenshot with ffmpeg and return a shot object for the brand-kit device frames.
function shot(tmp, file, x, y, w, h) {
  const out = path.join(tmp, path.basename(file));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(SHOP, file), '-vf', `crop=${w}:${h}:${x}:${y}`, out]);
  return { src: 'data:image/png;base64,' + fs.readFileSync(out).toString('base64'), w, h, marks: {} };
}

// A small floating glass card with an icon, a label and a value.
const card = (x, y, ic, tint, label, value, rot = 0, z = 9) =>
  `<div class="abs glass" style="left:${x}px;top:${y}px;z-index:${z};border-radius:16px;padding:9px 14px 9px 10px;display:flex;align-items:center;gap:10px;transform:rotate(${rot}deg)">
    <span style="width:34px;height:34px;border-radius:11px;background:${tint[0]};display:grid;place-items:center">${icon(ic, 19, tint[1], 2.1)}</span>
    <span style="line-height:1.15"><small style="display:block;font-size:10.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.muted}">${label}</small>
    <b style="display:block;font-family:Fraunces,serif;font-weight:600;font-size:18px;color:${C.ink}">${value}</b></span></div>`;

function banner(S) {
  const lap = K.laptop(S.lap, 1030, 58, 470, { z: 4 });
  const tab = K.tablet(S.tab, 880, 92, 196, { z: 3, rot: -7 });
  const ph = K.phone(S.ph, 1452, 110, 146, { z: 6 });
  const chip = (ic, t, tint) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:8px 15px 8px 9px;border-radius:99px;background:rgba(255,255,255,.78);border:1.5px solid rgba(255,255,255,.95);box-shadow:0 10px 24px -14px rgba(126,53,80,.45);font-size:15.5px;font-weight:700;color:${C.ink}">
      <i style="width:26px;height:26px;border-radius:50%;background:${tint[0]};display:grid;place-items:center">${icon(ic, 15, tint[1], 2.2)}</i>${t}</span>`;
  const T = K.TINT;
  return `
  <div class="abs" style="inset:0;z-index:0;background:
      radial-gradient(620px 420px at 74% 62%, rgba(163,80,107,.30), transparent 70%),
      radial-gradient(520px 380px at 4% 100%, rgba(127,214,191,.45), transparent 70%),
      radial-gradient(460px 300px at 38% -10%, rgba(236,230,246,.9), transparent 70%),
      radial-gradient(420px 320px at 100% 0%, rgba(251,235,203,.85), transparent 70%),
      linear-gradient(100deg,#FDF7F5 0%,#FBEDEB 38%,#F6D9DC 70%,#EFC3CB 100%)"></div>
  <div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(126,53,80,.10) 1.3px,transparent 1.5px);background-size:24px 24px;
      -webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.9),rgba(0,0,0,0) 45%)"></div>

  <!-- the stage behind the devices -->
  <div class="abs" style="left:900px;top:-150px;width:640px;height:640px;border-radius:50%;z-index:1;
      background:radial-gradient(circle at 40% 35%,#FFFFFF 0%,#FCE9EC 38%,#F3C9D3 70%,rgba(239,195,203,0) 72%)"></div>
  <div class="abs" style="left:880px;top:-170px;width:680px;height:680px;border-radius:50%;z-index:1;border:1.5px solid rgba(217,164,65,.55)"></div>
  <div class="abs" style="left:925px;top:-125px;width:590px;height:590px;border-radius:50%;z-index:1;border:1px dashed rgba(163,80,107,.28)"></div>
  <div class="floor" style="left:880px;top:356px;width:740px;height:60px;z-index:2"></div>

  <!-- brand block -->
  <div class="abs" style="left:118px;top:84px;z-index:8;display:flex;align-items:center;gap:20px">
    <div style="width:92px;height:92px;border-radius:27px;background:linear-gradient(150deg,#FFFFFF,#FBE3E6);box-shadow:0 22px 40px -18px rgba(126,53,80,.55),inset 0 0 0 1.5px rgba(255,255,255,.9);display:grid;place-items:center">
      <img src="${LOGO}" style="width:70px;height:70px" alt=""></div>
    <div style="font-family:Fraunces,serif;font-weight:600;font-size:70px;letter-spacing:-2.2px;line-height:1;color:${C.ink}">QuietWins<em style="color:${C.rose};font-style:italic">Money</em></div>
  </div>
  <div class="abs" style="left:122px;top:202px;z-index:8;display:flex;align-items:baseline;gap:14px;white-space:nowrap">
    <span style="font-family:Fraunces,serif;font-weight:600;font-size:30px;letter-spacing:-.6px;color:${C.ink}">Calm money tools.</span>
    <span style="font-family:Script,cursive;font-size:48px;line-height:.8;color:${C.rose}">one small win at a time</span>
  </div>
  <div class="abs" style="left:122px;top:270px;z-index:8;display:flex;gap:10px">
    ${chip('tap', 'Phone apps', T[0])}${chip('laptop', 'Google Sheets + Excel', T[1])}${chip('brain', 'ADHD-friendly', T[3])}${chip('infinity', 'No subscription', T[2])}
  </div>

  ${tab.html}${lap.html}${ph.html}

  ${card(925, 322, 'shield', T[1], 'Debt-free date', 'Oct 2029', -4)}
  ${card(1262, 16, 'clock', T[0], 'This month, left to spend', '$623', 3)}
  ${card(1478, 330, 'heart', T[2], 'Saved in jars', '$510 ✓', -3)}

  ${leaf(1585, 20, 92, 18, C.mintInk, 0.85)}${leaf(800, 330, 70, -28, C.rose, 0.5)}${leaf(20, 270, 120, -12, C.mintInk, 0.35)}
  ${coin(1610, 175, 44, 12)}${coin(845, 36, 34, -10)}
  ${sparkle(852, 250, 20, '#D9A441')}${sparkle(1215, 360, 18, C.rose)}${sparkle(735, 92, 16, C.rose)}${sparkle(1640, 120, 16, '#D9A441')}${sparkle(1395, 12, 14, C.rose)}`;
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'banner-'));
  const S = {
    lap: shot(tmp, 'product-3/mockup-shots/a-dashboard.png', 0, 0, 2678, 1674),
    tab: shot(tmp, 'product-2/mockup-shots/b-today.png', 0, 0, 1881, 2508),
    ph: shot(tmp, 'money-planner-app/screenshots/phone-home.png', 0, 38, 390, 600)
  };
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await pg.setContent(K.page(W, H, banner(S)), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(200);
  const png = path.join(tmp, 'banner.png');
  await pg.screenshot({ path: png });
  await browser.close();
  const jpg = path.join(OUT, 'etsy-banner-3360x840.jpg');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', '2', jpg]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Wrote', jpg);
})().catch((e) => { console.error(e); process.exit(1); });
