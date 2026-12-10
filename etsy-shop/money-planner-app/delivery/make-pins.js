/*
 * delivery/make-pins.js — Pinterest pins (2:3) from the real app, same look as the listing photos.
 *
 *   node build.js                     (first)
 *   node delivery/make-pins.js        (all pins)
 *   node delivery/make-pins.js 02     (only some)
 *
 * Output: pinterest/pin-01-safe-to-spend.jpg ... (2000 x 3000).
 * Titles, descriptions and links for each pin are in pinterest/pins.md.
 * SHOTS_CACHE=/some/file.json reuses screenshots between runs (see make-listing-photos.js).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ROOT } = require('./app-shots.js');
const { getShots } = require('./make-listing-photos.js');
const K = require('./brand-kit.js');
const D = require('./desk-scene.js');
const { C, icon, phone, laptop, badge, leaf, coin, sparkle, page } = K;

const OUT = path.join(ROOT, 'pinterest');
const W = 1000, H = 1500;
const DEMO_URL = 'quietwinsmoney-demo.netlify.app';

const brand = (y = 54, col = C.roseInk) => `<div class="abs" style="left:0;right:0;top:${y}px;text-align:center;z-index:9">
  <span style="display:inline-flex;align-items:center;gap:14px;font-size:19px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${col}">
  <i style="width:60px;height:1.5px;background:${col};opacity:.5"></i><img src="${K.LOGO}" style="width:30px" alt="">QuietWinsMoney<i style="width:60px;height:1.5px;background:${col};opacity:.5"></i></span></div>`;
const title = (y, html, size = 86) => `<h1 class="abs" style="left:50px;right:50px;top:${y}px;text-align:center;font-size:${size}px;letter-spacing:-2px;line-height:1.02;z-index:9">${html}</h1>`;
const script = (y, txt, size = 118, rot = -2) => `<div class="abs script" style="left:0;right:0;top:${y}px;text-align:center;font-size:${size}px;line-height:1;color:${C.rose};z-index:9;transform:rotate(${rot}deg)">${txt}</div>`;
const sub = (y, txt) => `<p class="abs" style="left:90px;right:90px;top:${y}px;text-align:center;font-size:29px;line-height:1.38;color:${C.muted};z-index:9">${txt}</p>`;
const glassStat = (x, y, w, ic, k, label, big, small, rot = 0) => `<div class="abs glass" style="left:${x}px;top:${y}px;width:${w}px;padding:18px 20px;border-radius:24px;transform:rotate(${rot}deg);z-index:10;display:grid;grid-template-columns:58px 1fr;gap:14px;align-items:center">
  <span style="width:58px;height:58px;border-radius:17px;background:${K.TINT[k][0]};display:grid;place-items:center">${icon(ic, 30, K.TINT[k][1], 2.1)}</span>
  <div><span style="display:block;font-size:15px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:${C.muted}">${label}</span>
  <b style="display:block;font-family:Fraunces,serif;font-size:38px;line-height:1.1;letter-spacing:-.5px;white-space:nowrap">${big}</b>${small ? `<span style="display:block;font-size:17px;color:${C.muted}">${small}</span>` : ''}</div></div>`;
// Bottom band: 3 promises + the call to action.
const footer = (cta = 'Budget planner app · link in pin') => `<div class="abs" style="left:0;right:0;top:1300px;display:flex;justify-content:center;gap:12px;z-index:11">
  ${[['devices', 'Phone + computer', 0], ['offline', 'Works offline', 1], ['tag', 'Pay once', 2]].map(([ic, t, k]) => `<span class="chip glass" style="font-size:21px;padding:11px 18px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:${K.TINT[k][0]}">${icon(ic, 20, K.TINT[k][1], 2.2)}</span>${t}</span>`).join('')}</div>
  <div class="abs" style="left:0;right:0;top:1392px;text-align:center;z-index:11"><span style="display:inline-block;background:${C.rose};color:#fff;font-size:25px;font-weight:700;padding:16px 34px;border-radius:99px;box-shadow:0 16px 30px -14px rgba(120,40,70,.6)">${cta}</span></div>`;
const checks = (x, y, w, items) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:9">${items.map(([t, s], i) => `<div class="glass" style="display:grid;grid-template-columns:52px 1fr;gap:14px;align-items:center;padding:16px 18px;border-radius:22px;margin-bottom:16px">
  <span style="width:52px;height:52px;border-radius:16px;background:${K.TINT[i % 4][0]};display:grid;place-items:center">${icon('check', 28, K.TINT[i % 4][1], 2.6)}</span>
  <div><b style="font-size:25px;display:block;line-height:1.2">${t}</b><span style="font-size:18px;color:${C.muted};line-height:1.3;display:block;margin-top:3px">${s}</span></div></div>`).join('')}</div>`;

const PINS = [
  // 1 · The main promise, on the desk.
  ['pin-01-safe-to-spend', (S) => {
    const L = laptop(S['laptop-home'], 60, 640, 760, { z: 3 });
    const P = phone(S['phone-home'], 700, 790, 230, { z: 6, rot: 5 });
    return D.room(W, H, 1110) + brand() +
      title(108, 'Know what’s safe<br>to spend', 92) + script(312, 'until payday', 124) +
      sub(468, 'A calm, ADHD-friendly budget planner app for your paycheck, bills, debt and savings.') +
      D.plant(830, 1180, 0.8) +
      D.contact(40, 1170, 880, 50, 0.36) + L.html + D.contact(690, 1230, 260, 36, 0.4) + P.html +
      D.mug(70, 1250, 0.8) +
      glassStat(30, 560, 330, 'wallet', 0, 'Left until payday', '$1,114.47', 'about $139 a day', -4) +
      footer('ADHD budget planner app');
  }],
  // 2 · Made for busy brains.
  ['pin-02-adhd-friendly', (S) => {
    const P = phone(S['phone-home-next'], 590, 560, 340, { z: 5, rot: 3 });
    return brand() + title(110, 'A budget app made<br>for <em>busy brains</em>', 84) +
      sub(320, 'No spreadsheets. No overwhelm.<br>Just one clear number and one next step.') +
      checks(45, 540, 520, [
        ['One next step', 'Not a wall of numbers'],
        ['Big, clear numbers', 'Left until payday, at a glance'],
        ['Add a spend in 3 taps', 'Takes a few seconds'],
        ['Undo any tap', 'Mistakes are easy to fix'],
        ['Small wins you can see', 'Bills paid, savings grow']]) +
      P.html + leaf(860, 440, 110, 18) + sparkle(70, 450, 30) + coin(880, 1180, 70, 12) +
      footer('ADHD-friendly budget planner');
  }],
  // 3 · Debt payoff.
  ['pin-03-debt-free-date', (S) => {
    const P = phone(S['phone-debt'], 330, 560, 340, { z: 5 });
    return brand() + title(110, 'See your<br><em>debt-free date</em>', 92) +
      sub(330, 'Snowball or avalanche, side by side.<br>Know which debt to pay first.') +
      P.html +
      glassStat(40, 700, 300, 'target', 3, 'Debt-free date', 'Apr 2030', '41 months to go', -5) +
      glassStat(650, 960, 300, 'chart', 1, 'Compare plans', 'Snowball', 'vs avalanche', 4) +
      sparkle(880, 600, 34) + coin(60, 1120, 80, -14) + coin(110, 1190, 54, 8) +
      footer('Debt payoff tracker app');
  }],
  // 4 · Bills.
  ['pin-04-never-miss-a-bill', (S) => {
    const A = phone(S['phone-bills'], 95, 575, 340, { z: 4, rot: -4 });
    const B = phone(S['phone-calendar'], 545, 585, 340, { z: 5, rot: 4 });
    return brand() + title(110, 'Never miss a<br><em>bill</em> again', 92) +
      sub(330, 'Tick bills as paid. Paydays and due dates on one calendar. Repeating bills come back by themselves.') +
      A.html + B.html + `<div class="hand" style="left:360px;top:500px;width:300px;transform:rotate(-4deg);z-index:9;font-size:40px;text-align:center">tick, done ♡</div>` +
      leaf(880, 470, 100, 20) + sparkle(40, 480, 28) +
      footer('Bill tracker + calendar');
  }],
  // 5 · Free demo.
  ['pin-05-free-demo', (S) => {
    const P = phone(S['phone-demo'], 330, 540, 340, { z: 5 });
    return brand() + title(110, 'Try the budget app', 84) + script(208, 'free', 150, -3) +
      sub(370, 'Play with the real app and example numbers before you buy. Nothing to install.') +
      P.html +
      badge(720, 560, 220, 'Try the', 'Free<br>demo', 'no sign-up', 10) +
      `<div class="abs glass" style="left:60px;top:1160px;width:880px;padding:22px 26px;border-radius:26px;z-index:10;text-align:center">
        <span style="display:block;font-size:17px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.muted}">Type this in your browser</span>
        <b style="display:block;font-size:40px;color:${C.roseInk};margin-top:6px;letter-spacing:-.3px">${DEMO_URL}</b></div>` +
      leaf(60, 640, 110, -16) + sparkle(900, 900, 30) +
      footer('Free demo · link in pin');
  }]
];

(async () => {
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const S = await getShots(browser);
  fs.mkdirSync(OUT, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  for (const [name, make] of PINS) {
    if (only.length && !only.some((o) => name.includes(o))) continue;
    await pg.setContent(page(W, H, make(S), PINS.findIndex((p) => p[0] === name)));
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88 });
    console.log('  ' + name + '.jpg');
  }
  await browser.close();
  console.log('Pins written to pinterest/ (2000 x 3000).');
})().catch((e) => { console.error(e); process.exit(1); });
