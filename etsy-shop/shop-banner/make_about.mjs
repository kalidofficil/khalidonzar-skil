// "About" section media for the QuietWinsMoney Etsy shop:
//   5 photos (the product covers, resized) + a 30s brand video stitched from the real listing videos,
//   with plum intro and outro cards. No AI images.
//   node shop-banner/make_about.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOP = HERE + '../', OUT = HERE + 'about/';
const b64 = (f) => readFileSync(f).toString('base64');
const RJ = SHOP + 'digital-reading-journal/fonts/';
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64(RJ + 'allura-latin-400-normal.woff2')}) format('woff2')}`;
const GOLD = '#E2B979', CREAM = '#FFF4EE', PINK = '#F2B8CD';
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);

const PRODUCTS = [
  ['digital-reading-journal', 'listing-video', 'Reading Journal'],
  ['book-tracker', 'listing-videos', 'Cozy Library Book Tracker'],
  ['adhd-digital-planner-2027', 'listing-video', 'Planner 2027'],
  ['product-2', 'listing-videos', 'Cozy Paycheck Budget'],
  ['product-3', 'listing-videos', 'Set-It-Once Budget'],
];

// 1) Photos: the 5 product covers, 1600 x 1200
PRODUCTS.forEach(([d], i) => ff('-i', `${SHOP}${d}/listing-photos/01-cover.jpg`, '-vf', 'scale=1600:-2', '-q:v', '3', `${OUT}0${i + 1}-${d}.jpg`));

// 2) Intro + outro cards, 1440 x 1080
const card = (main) => `<!doctype html><html><head><meta charset="utf-8"><style>${FX}*{margin:0;padding:0;box-sizing:border-box}
body{width:720px;height:540px;display:grid;place-items:center;text-align:center;font-family:Nunito;background:
radial-gradient(360px 240px at 50% 46%,rgba(178,75,121,.45),transparent 70%),radial-gradient(420px 300px at 92% 100%,rgba(126,40,86,.7),transparent 70%),linear-gradient(160deg,#3A1230,#240A1C)}
.f{position:absolute;inset:16px;border:1px solid rgba(226,185,121,.4);border-radius:6px}</style></head><body><div class="f"></div><div>${main}</div></body></html>`;
const word = `<div style="font:600 64px/1 Fraunces;letter-spacing:-.03em;color:${CREAM}">QuietWins<em style="color:${PINK}">Money</em></div>`;
const intro = card(`<div style="font:800 12px Nunito;letter-spacing:.32em;color:${GOLD};text-transform:uppercase;margin-bottom:22px">Planners · Reading journals · Trackers</div>${word}
<div style="font:400 40px Allura;color:${PINK};margin-top:14px">calm tools, one small win at a time</div>`);
const outro = card(`${word}<div style="display:flex;gap:26px;justify-content:center;margin-top:30px;font:800 13px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${CREAM}">
<span>✦ Instant download</span><span>✦ Digital &amp; printable</span><span>✦ Pay once</span></div>
<div style="font:400 38px Allura;color:${PINK};margin-top:26px">thank you for being here</div>`);
const browser = await chromium.launch();
for (const [n, h] of [['intro', intro], ['outro', outro]]) {
  const pg = await browser.newPage({ viewport: { width: 720, height: 540 }, deviceScaleFactor: 2 });
  await pg.setContent(h, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `/tmp/qw-${n}.png` });
}
await browser.close();

// 3) Video: intro 3s, 5 clips of 5s (seconds 1-6 of each listing video), outro 3s, 1s crossfades. ~29s, no audio.
const V = 'scale=1440:1080,fps=30,format=yuv420p,setsar=1';
const ins = [], fl = [];
ins.push('-loop', '1', '-t', '3', '-i', '/tmp/qw-intro.png');
PRODUCTS.forEach(([d, v]) => ins.push('-ss', '1', '-t', '5', '-i', `${SHOP}${d}/${v}/etsy-listing-video.mp4`));
ins.push('-loop', '1', '-t', '3', '-i', '/tmp/qw-outro.png');
const n = PRODUCTS.length + 2;
for (let i = 0; i < n; i++) fl.push(`[${i}:v]${V}[v${i}]`);
let prev = 'v0', t = 3;
for (let i = 1; i < n; i++) {
  const dur = i === n - 1 ? 3 : 5, o = t - 1;
  fl.push(`[${prev}][v${i}]xfade=transition=fade:duration=1:offset=${o}[x${i}]`);
  prev = `x${i}`; t = o + dur;
}
ff(...ins, '-filter_complex', fl.join(';'), '-map', `[${prev}]`, '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', `${OUT}quietwins-about-video.mp4`);
console.log('done', t, 's');
