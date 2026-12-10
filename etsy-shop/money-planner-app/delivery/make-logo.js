/*
 * delivery/make-logo.js — profile pictures for Pinterest, Etsy and social media.
 *
 *   node delivery/make-logo.js
 *
 * Output (brand/):
 *   logo-profile.png   1000 x 1000, the sprout mark only. Safe in a circle crop (Pinterest, Instagram, TikTok).
 *   logo-shop-icon.png 1000 x 1000, the same on a square card (Etsy shop icon).
 *   logo-name.png      1000 x 1000, mark + "QuietWinsMoney" (posts, Pinterest board covers).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ROOT } = require('./app-shots.js');
const K = require('./brand-kit.js');
const { C, page } = K;

const OUT = path.join(ROOT, 'brand');
const S = 1000;
const mark = (size, x, y) => `<img class="abs" src="${K.LOGO}" style="left:${x}px;top:${y}px;width:${size}px;z-index:3" alt="">`;
const blush = `<div class="abs" style="inset:0;z-index:1;background:radial-gradient(circle at 50% 42%,#FDF7F5 0%,#F8E1E3 48%,#EFC3CB 100%)"></div>`;
const disc = (d) => `<div class="abs" style="left:${(S - d) / 2}px;top:${(S - d) / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:#FBF4F2;box-shadow:0 30px 70px -24px rgba(120,40,70,.45),inset 0 0 0 6px rgba(255,255,255,.7);z-index:2"></div>`;

const LOGOS = [
  ['logo-profile', () => blush + disc(720) + mark(640, 180, 150)],
  ['logo-shop-icon', () => blush + `<div class="abs" style="left:110px;top:110px;width:780px;height:780px;border-radius:120px;background:#FBF4F2;box-shadow:0 30px 70px -24px rgba(120,40,70,.45);z-index:2"></div>` +
    mark(620, 190, 160)],
  ['logo-name', () => blush + mark(470, 265, 90) +
    `<div class="abs" style="left:0;right:0;top:590px;text-align:center;z-index:3;font-family:Fraunces,serif;font-weight:600;font-size:118px;letter-spacing:-3px;color:${C.ink}">QuietWins<em style="color:${C.rose};font-style:italic">Money</em></div>
     <div class="abs" style="left:0;right:0;top:760px;text-align:center;z-index:3;font-size:30px;font-weight:700;letter-spacing:8px;text-transform:uppercase;color:${C.roseInk}">Calm money tools</div>`]
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: S, height: S }, deviceScaleFactor: 1 })).newPage();
  for (const [name, make] of LOGOS) {
    await pg.setContent(page(S, S, make()));
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(OUT, name + '.png') });
    console.log('  brand/' + name + '.png');
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
