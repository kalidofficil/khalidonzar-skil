/*
 * make_listing_videos.js: 2 videos for Debt-Free Payoff Planner 2.0.
 *
 *   node make_listing_videos.js            both
 *   node make_listing_videos.js etsy       only the Etsy one
 *   node make_listing_videos.js stills     a few still frames to check
 *
 * Output (listing-videos/):
 *   etsy-listing-video.mp4     1440 x 1080 (4:3), 15 s, no sound (Etsy plays listing videos muted)
 *   social-vertical-video.mp4  1080 x 1920 (9:16), 15 s, for Pinterest / Reels / TikTok
 * Every screen is a real render of the spreadsheet (mockup-shots/), animated in CSS:
 * the dashboard scrolls, the method switches, months get ticked, stickers pop. No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const F = require('./make_listing_photos.js');
const L = require('../product-3/listing-kit.js');
const { X, P, dark, light, head, sticker, seal, confetti, laptop, tablet, phone, brand, grain, stars, pills, featureBox } = F;
const { S, R, K } = L;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30, T = 15;

// An animated layer. fx: fade | up | pop | zoom | left | right. Shown from t0 to t1 (seconds).
const A = (t0, t1, html, fx = 'fade', z = 5) => `<div class="a" data-t0="${t0}" data-t1="${t1}" data-fx="${fx}" style="position:absolute;inset:0;z-index:${z};opacity:0">${html}</div>`;
// A window onto a shot that scrolls from region r0 to r1 between p0 and p1 (seconds). Width w.
function pan(k, r0, r1, p0, p1, w, h) {
  const sh = S[k], s = w / r0.w;
  return `<div class="shot" style="left:0;top:0;width:${w}px;height:${h}px;background:#fff">
    <img class="pan" data-p0="${p0}" data-p1="${p1}" data-y0="${-r0.y * s}" data-y1="${-r1.y * s}" src="${sh.src}" style="left:${-r0.x * s}px;top:${-r0.y * s}px;width:${sh.w * s}px"></div>`;
}
const still = (k, r) => (sw, sh) => L.crop(k, r, 0, 0, sw, { z: 1 }).html;
// Cross-fade between two shots of the same crop (before -> after) at time tc.
const xfade = (k0, k1, r, tc) => (sw, sh) => L.crop(k0, r, 0, 0, sw, { z: 1 }).html +
  `<div class="a" data-t0="${tc}" data-t1="99" data-fx="fade" style="position:absolute;inset:0;z-index:2;opacity:0">${L.crop(k1, r, 0, 0, sw, { z: 1 }).html}</div>`;
// Big caption for the vertical video.
const cap = (y, w, txt, sub, dk = true) => `<div class="abs" style="left:0;top:${y}px;width:${w}px;text-align:center;z-index:20">
  <h1 style="font-size:84px;letter-spacing:-2px;color:${dk ? P.cream : P.ink};text-shadow:0 10px 40px rgba(0,0,0,.35)">${txt}</h1>
  ${sub ? `<div style="font:600 34px/1.3 Inter;color:${dk ? '#F6D9E4' : P.muted};margin-top:18px">${sub}</div>` : ''}</div>`;

const SCRIPT = `
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
const back = (x) => { x = Math.max(0, Math.min(1, x)); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
window.frame = (t) => {
  for (const el of document.querySelectorAll('.a')) {
    const t0 = +el.dataset.t0, t1 = +el.dataset.t1, fx = el.dataset.fx, d = 0.45;
    const i = (t - t0) / d, o = (t1 - t) / 0.35;
    const vis = Math.min(ease(i), t1 >= 99 ? 1 : ease(o));
    el.style.opacity = t < t0 || t > t1 ? 0 : vis;
    let tr = '';
    if (fx === 'up') tr = 'translateY(' + (1 - ease(i)) * 60 + 'px)';
    if (fx === 'pop') tr = 'scale(' + (0.4 + 0.6 * back(i * 0.9)) + ')';
    if (fx === 'zoom') tr = 'scale(' + (1.08 - 0.08 * ease(i)) + ')';
    if (fx === 'left') tr = 'translateX(' + (1 - ease(i)) * -120 + 'px)';
    if (fx === 'right') tr = 'translateX(' + (1 - ease(i)) * 120 + 'px)';
    el.style.transform = tr;
    el.style.transformOrigin = 'center';
  }
  for (const im of document.querySelectorAll('img.pan')) {
    const p = ease((t - im.dataset.p0) / (im.dataset.p1 - im.dataset.p0));
    im.style.top = (+im.dataset.y0 + (im.dataset.y1 - im.dataset.y0) * p) + 'px';
  }
};`;

// ---------------- Etsy video: 1500 x 1125 design, scaled to 1440 x 1080 ----------------
function etsy() {
  const W = 1500, H = 1125;
  const LT = (inner) => laptop(330, 330, 840, inner);
  const body = dark(0) + stars([[1260, 150, 22], [200, 230, 14, 0.8], [1150, 300, 12, 0.7]]) +
    // 1 · title + laptop
    A(0, 2.6, head(60, 'Debt-Free', 'Payoff Planner', 'Google Sheets · Excel · Numbers', { dk: true, ss: 132, size: 100 }), 'up', 10) +
    A(0.3, 6.0, LT((sw, sh) => pan('s-dashboard', R(0, 0, 2224, 1390), R(0, 1330, 2224, 1390), 2.9, 5.2, sw, sh)), 'up', 5) +
    A(1.0, 2.6, seal(1180, 320, 170, 'Instant', 'Download', '✦ ✦ ✦'), 'pop', 15) +
    // 2 · dashboard scroll
    A(2.6, 6.0, head(50, '', 'Your debt-free date, <em style="color:' + P.pink + '">in one look.</em>', '', { dk: true, size: 62 }), 'fade', 10) +
    A(3.0, 6.0, sticker(150, 420, 'Apr 2030', { emoji: '🎉', bg: P.berry, rot: -6, size: 30 }), 'pop', 16) +
    A(3.5, 6.0, sticker(1150, 470, '26% paid off', { emoji: '💪', bg: P.mint, rot: 5, size: 24 }), 'pop', 16) +
    A(4.6, 6.0, sticker(1130, 800, 'PAID OFF', { emoji: '🎉', bg: P.gold, fg: P.ink, rot: -4, size: 26 }), 'pop', 16) +
    A(5.0, 6.0, sticker(130, 820, 'FOCUS DEBT', { emoji: '⭐', bg: P.plum, rot: 4, size: 24 }), 'pop', 16) +
    // 3 · switch method
    A(6.0, 9.0, head(50, '', '4 methods. <em style="color:' + P.pink + '">One click.</em>', 'Snowball → Avalanche', { dk: true, size: 62 }), 'fade', 10) +
    A(6.0, 9.0, LT(xfade('s-compare', 'v-compare', R(0, 0, 2425, 1515), 7.3)), 'zoom', 5) +
    A(7.6, 9.0, sticker(1110, 460, 'saves $6,126', { emoji: '💰', bg: P.mint, rot: 5, size: 28 }), 'pop', 16) +
    A(6.4, 9.0, sticker(120, 470, 'Snowball ❄', { bg: P.plum, rot: -5, size: 24 }), 'pop', 16) +
    A(7.3, 9.0, sticker(140, 560, 'Avalanche ⛰', { bg: P.berry, rot: 4, size: 24 }), 'pop', 16) +
    // 4 · tick months
    A(9.0, 11.8, head(50, '', 'Tick it off. <em style="color:' + P.pink + '">Watch it shrink.</em>', '', { dk: true, size: 62 }), 'fade', 10) +
    A(9.0, 11.8, LT(xfade('s-tracker', 'a-tracker', R(0, 0, 2418, 1510), 9.9)), 'zoom', 5) +
    A(10.4, 11.8, sticker(1100, 760, 'Phone plan paid off', { emoji: '🎉', bg: P.berry, rot: -5, size: 24 }), 'pop', 16) +
    A(10.0, 11.8, sticker(150, 470, 'Paid ✓', { bg: P.mint, rot: -6, size: 30 }), 'pop', 16) +
    // 5 · milestones
    A(11.8, 15.1, light(2), 'fade', 20) +
    A(11.9, 15.1, head(70, 'Celebrate', 'every win.', '', { ss: 110, size: 76 }), 'up', 22) +
    [['🌱', '25% done', P.mint], ['💪', 'Halfway!', P.berry], ['🔥', '75% done', P.goldDeep], ['🎉', 'Debt-free!', P.plum]]
      .map(([e, t, c], i) => A(12.2 + i * 0.3, 15.1, sticker(150 + i * 320, 420 + (i % 2) * 40, t, { emoji: e, bg: c, rot: [-6, 4, -3, 6][i], size: 32 }), 'pop', 24)).join('') +
    A(13.2, 15.1, confetti(60, 360, 1380, 300, 50, 9), 'fade', 23) +
    A(13.4, 15.1, `<div class="abs" style="left:0;top:640px;width:${W}px;display:flex;justify-content:center;gap:40px;z-index:25">` +
      ['Dashboard + charts', '4 methods', 'Blush &amp; Night'].map((t) => `<span style="padding:16px 26px;border-radius:99px;background:${P.plum};color:#fff;font:700 24px Inter">✦ ${t}</span>`).join('') + '</div>', 'up', 25) +
    A(13.7, 15.1, `<div class="abs" style="left:0;top:780px;width:${W}px;text-align:center;z-index:25"><div style="font:600 46px Fraunces;color:${P.ink}">QuietWins<em style="color:${P.berry}">Money</em></div>
      <div style="font:800 17px Inter;letter-spacing:.3em;color:${P.goldDeep};margin-top:10px">INSTANT DOWNLOAD · GOOGLE SHEETS · EXCEL</div></div>`, 'up', 25) +
    grain();
  return { W, H, OW: 1440, OH: 1080, body, file: 'etsy-listing-video.mp4', stills: [1.5, 4.0, 8.2, 10.8, 14.5] };
}

// ---------------- Vertical social video: 1080 x 1920 ----------------
function vertical() {
  const W = 1080, H = 1920;
  const PH = (inner, bg) => phone(290, 560, 500, inner, { bg });
  const pieces = (k, list, bg) => (sw, sh) => {
    let y = sw * 0.16, out = `<div class="abs" style="inset:0;background:${bg}"></div>`;
    for (const r of list) { const c = L.crop(k, r, sw * 0.03, y, sw * 0.94, { z: 1, radius: 8 }); out += c.html; y += c.h + sw * 0.03; }
    return out;
  };
  const bigDark = `<div class="abs" style="inset:0;z-index:0;background:radial-gradient(700px 600px at 50% 60%,rgba(194,102,141,.42),transparent 70%),radial-gradient(800px 700px at 100% 100%,rgba(126,40,86,.85),transparent 70%),radial-gradient(700px 600px at 0% 0%,rgba(110,36,78,.8),transparent 70%),linear-gradient(165deg,#43163A,#2E0E27 55%,#220A1C)"></div>`;
  const body = bigDark + stars([[880, 260, 26], [150, 380, 16, 0.8], [900, 1500, 14, 0.7]]) +
    A(0, 3.2, `<div class="abs" style="left:0;top:150px;width:${W}px;text-align:center;z-index:20"><div style="font:700 24px Inter;letter-spacing:.3em;color:${P.gold}">GOOGLE SHEETS · EXCEL</div>
      <div class="script" style="font-size:170px;line-height:1;color:${P.pink};margin-top:10px">Debt-Free</div><h1 style="font-size:104px;color:${P.cream};margin-top:-16px">Payoff Planner</h1></div>`, 'up', 20) +
    A(0.3, 3.2, PH(pieces('s-dashboard', [X.dKpi, X.dDonut1, X.dCard1], P.cream), P.cream), 'up', 6) +
    A(1.0, 3.2, sticker(110, 1180, 'Apr 2030', { emoji: '🎉', bg: P.berry, rot: -6, size: 40 }), 'pop', 22) +
    A(3.2, 6.6, cap(170, W, 'Your whole plan<br><em style="color:' + P.pink + '">on one dashboard</em>', ''), 'fade', 20) +
    A(3.2, 6.6, tablet(90, 600, 900, (sw, sh) => pan('s-dashboard', R(30, 0, 1400, 1900), R(30, 1270, 1400, 1900), 3.8, 6.2, sw, sh), { portrait: true }), 'zoom', 6) +
    A(4.2, 6.6, sticker(700, 560, 'donut charts', { emoji: '🍩', bg: P.gold, fg: P.ink, rot: 6, size: 34 }), 'pop', 22) +
    A(5.4, 6.6, sticker(80, 1700, 'a card per debt', { emoji: '⭐', bg: P.mint, rot: -4, size: 34 }), 'pop', 22) +
    A(6.6, 9.8, cap(170, W, '4 payoff methods', 'Snowball · Avalanche · Credit Score · Custom'), 'fade', 20) +
    A(6.6, 9.8, tablet(60, 640, 960, xfade('s-compare', 'v-compare', R(0, 0, 2425, 1820), 8.0), {}), 'zoom', 6) +
    A(8.3, 9.8, sticker(560, 1420, 'saves $6,126', { emoji: '💰', bg: P.mint, rot: 5, size: 40 }), 'pop', 22) +
    A(9.8, 12.6, cap(170, W, 'Tick it off ✓', 'Month by month, for 30 years'), 'fade', 20) +
    A(9.8, 12.6, PH(xfade('s-tracker', 'a-tracker', R(0, 0, 1300, 1918), 10.6), '#fff'), 'zoom', 6) +
    A(11.0, 12.6, sticker(90, 1500, 'Phone plan paid off', { emoji: '🎉', bg: P.berry, rot: -5, size: 34 }), 'pop', 22) +
    A(12.6, 15.1, `<div class="abs" style="inset:0;z-index:30;background:${P.cream}"></div>` + light(1).replace(/z-index:0/g, 'z-index:30'), 'fade', 30) +
    A(12.7, 15.1, `<div class="abs" style="left:0;top:330px;width:${W}px;text-align:center;z-index:32"><div class="script" style="font-size:150px;color:${P.berry}">Celebrate</div><h1 style="font-size:92px;color:${P.ink};margin-top:-10px">every win.</h1></div>`, 'up', 32) +
    [['🌱', '25% done', P.mint], ['💪', 'Halfway!', P.berry], ['🔥', '75% done', P.goldDeep], ['🎉', 'Debt-free!', P.plum]]
      .map(([e, t, c], i) => A(13.0 + i * 0.25, 15.1, sticker(i % 2 ? 560 : 120, 800 + i * 150, t, { emoji: e, bg: c, rot: [-6, 4, -3, 6][i], size: 44, z: 34 }), 'pop', 34)).join('') +
    A(13.6, 15.1, confetti(40, 700, 1000, 700, 60, 5).replace(/z-index:13/g, 'z-index:33'), 'fade', 33) +
    A(14.0, 15.1, `<div class="abs" style="left:0;top:1520px;width:${W}px;text-align:center;z-index:35"><div style="font:600 58px Fraunces;color:${P.ink}">QuietWins<em style="color:${P.berry}">Money</em></div>
      <div style="font:800 22px Inter;letter-spacing:.28em;color:${P.goldDeep};margin-top:14px">INSTANT DOWNLOAD ON ETSY</div></div>`, 'up', 35) + grain();
  return { W, H, OW: 1080, OH: 1920, body, file: 'social-vertical-video.mp4', stills: [1.6, 5.0, 8.8, 11.6, 14.6] };
}

const CSS = `.hand{font-family:Hand,cursive}.shot{position:absolute;overflow:hidden}.shot img{position:absolute;max-width:none;display:block}`;
async function render(v, browser, stillsOnly) {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = path.join(__dirname, '.video.html');
  fs.writeFileSync(tmp, K.page(v.W, v.H, v.body, 0, CSS).replace('</body>', `<script>${SCRIPT}</script></body>`));
  const pg = await (await browser.newContext({ viewport: { width: v.W, height: v.H }, deviceScaleFactor: 1 })).newPage();
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  if (stillsOnly) {
    for (const t of v.stills) {
      await pg.evaluate((t) => window.frame(t), t);
      await pg.screenshot({ path: path.join(OUT, `still-${v.file.split('-')[0]}-${t}.jpg`), type: 'jpeg', quality: 80 });
    }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${v.OW}:${v.OH}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, v.file)]);
    for (let f = 0; f < FPS * T; f++) {
      await pg.evaluate((t) => window.frame(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    console.log('  ', v.file);
  }
  await pg.close();
  fs.unlinkSync(tmp);
}

async function main() {
  const args = process.argv.slice(2), stillsOnly = args.includes('stills');
  const which = args.filter((a) => a !== 'stills');
  const browser = await chromium.launch();
  for (const [name, fn] of [['etsy', etsy], ['vertical', vertical]]) {
    if (which.length && !which.includes(name)) continue;
    await render(fn(), browser, stillsOnly);
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
