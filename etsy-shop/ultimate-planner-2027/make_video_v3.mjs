// v3 Etsy listing video: 14 s, 1920 x 1440 (4:3), no sound -> listing-video/ultimate-2027-listing-video-v3.mp4
// Every screen is a real planner page. The tap demo uses the page HTML itself: each tap lands on the
// exact link that opens the next page, measured in the browser.
// Run after make_v3.mjs (it uses the photos in listing-photos-v3/ and listing-photos/).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES, FONTS, fillVec, vecColors } from './build.mjs';
import { illoSticker, PAL } from './illus.mjs';
import { STICKERS } from './stickers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const D = HERE + 'dist/video3/';
mkdirSync(D, { recursive: true });
mkdirSync(HERE + 'listing-video', { recursive: true });
const browser = await chromium.launch();

// 1. the tap path through real pages: home -> March -> 14 March -> its week -> sticker book
const { html } = buildHtml('lilac', 'P', 'mon');
const head = html.slice(0, html.indexOf('<section '));
const secs = html.slice(head.length).split('<section ').slice(1).map((x) => '<section ' + x.replace(/<\/body><\/html>$/, ''));
const secOf = (id) => secs.find((x) => (x.slice(0, 300).match(/^<section class="pg[^"]*"[^>]*? id="([^"]+)"/) || [])[1] === id);
const path = [['home', '#m202703'], ['m202703', '#d20270314'], ['d20270314', 'WEEK'], [null, '#stk'], ['stk', null]];
const pg = await browser.newPage({ viewport: { width: 810, height: 1080 }, deviceScaleFactor: 1.5 });
const taps = [];
for (let i = 0; i < path.length; i++) {
  const id = path[i][0] || taps[i - 1].next;
  await pg.setContent(head + secOf(id) + '</body></html>', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(fillVec, vecColors(THEMES.lilac));
  await pg.screenshot({ path: `${D}page${i}.png`, clip: { x: 0, y: 0, width: 810, height: 1080 } });
  const sel = path[i][1];
  if (!sel) { taps.push({ id }); break; }
  const r = await pg.evaluate((s) => {
    const a = s === 'WEEK' ? [...document.querySelectorAll('.top a[href^="#w"]')].pop() : [...document.querySelectorAll(`a[href="${s}"]`)].find((x) => x.getBoundingClientRect().width > 0);
    const b = a.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, next: a.getAttribute('href').slice(1) };
  }, sel);
  taps.push({ id, ...r });
}
writeFileSync(D + 'taps.json', JSON.stringify(taps));
await pg.close();

// 2. backgrounds and cards (1920 x 1440)
const W = 1920, H = 1440, NV = '#26315A';
const cute = (n, x, y, s, rot = 0) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);filter:drop-shadow(0 10px 12px rgba(38,49,90,.2))">${illoSticker(n, PAL.light, s)}</div>`;
const doc = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
@font-face{font-family:'Play';font-weight:500;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/playfair-display-latin-500-normal.woff2').toString('base64')})}
@font-face{font-family:'Brush';font-weight:700;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/dancing-script-latin-700-normal.woff2').toString('base64')})}
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:linear-gradient(150deg,#F4EEFC 0,#F9ECF4 55%,#FCEFF3 100%)}</style></head><body>${body}</body></html>`;
const STEPS = ['Open a month', 'Tap a date', 'Jump to the week', 'Open the sticker book'];
const pgb = await browser.newPage({ viewport: { width: W, height: H } });
async function render(body, file) { await pgb.setContent(doc(body), { waitUntil: 'load' }); await pgb.evaluate(() => document.fonts.ready); await pgb.screenshot({ path: D + file }); }
for (let s = 0; s < STEPS.length; s++)
  await render(`<div style="position:absolute;left:120px;top:250px;width:820px">
      <div style="font:700 26px Round;letter-spacing:.3em;color:#8B78C4">TAP, DON'T SCROLL</div>
      <div style="font:700 110px/1 Brush;color:#D86F96;margin-top:26px">Fully</div>
      <div style="font:500 128px/1 Play;color:${NV};margin-top:-6px">hyperlinked</div>
      <div style="font:500 32px/1.5 Jost;color:#6F7390;margin-top:28px">Over 26,000 links in every file. Every tab, date and arrow opens its page.</div>
      <div style="margin-top:44px;display:flex;flex-direction:column;gap:18px">${STEPS.map((t, i) => `<div style="display:flex;align-items:center;gap:20px;font:700 34px Round;color:${i === s ? NV : '#A9A6BE'}"><span style="width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${i === s ? '#D86F96' : '#fff'};color:${i === s ? '#fff' : '#A9A6BE'};font-size:26px">${i + 1}</span>${t}</div>`).join('')}</div></div>
    ${cute('sparkles', 90, 80, 120)}${cute('coffee', 760, 1220, 130, -6)}
    <div style="position:absolute;left:1000px;top:110px;width:860px;height:1220px;border-radius:56px;background:#1B1E2B;box-shadow:0 0 0 3px rgba(255,255,255,.2) inset,0 60px 90px -40px rgba(38,49,90,.6)"></div>`, `demo-bg${s}.png`);
await render(`<div style="position:absolute;left:0;top:250px;width:${W}px;text-align:center">
    <div style="display:inline-block;transform:translateX(-260px) rotate(-5deg);font:700 130px/1 Brush;color:#D86F96">The Ultimate</div>
    <div style="font:500 210px/1 Play;color:${NV};margin-top:-30px">2027 Planner</div>
    <div style="font:700 40px Round;color:${NV};margin-top:44px"><span style="color:#D86F96">Daily · Weekly · Monthly</span> | Life pages | ${STICKERS.length} stickers</div>
    <div style="display:flex;justify-content:center;gap:22px;margin-top:70px">${[['775+ pages', '#E4D9F7'], ['3 colourways', '#F8D3DF'], ['Portrait + landscape', '#D6E6F7'], ['Instant download', '#F6E7C8']].map(([t, b]) => `<span style="padding:18px 34px;border-radius:999px;background:${b};border:4px solid #fff;font:700 32px Round;letter-spacing:.05em;text-transform:uppercase;color:${NV}">${t}</span>`).join('')}</div>
    <div style="font:500 30px Jost;letter-spacing:.2em;text-transform:uppercase;color:#8B78C4;margin-top:70px">GoodNotes · Notability · Noteshelf · Xodo</div></div>
    ${cute('bow', 1580, 90, 190, 10)}${cute('strawberry', 150, 1120, 150, -8)}${cute('tulip', 1660, 1120, 160, 6)}${cute('star', 170, 120, 130, -6)}`, 'end.png');
await browser.close();

// 3. frames + encode
const out = HERE + 'listing-video/ultimate-2027-listing-video-v3.mp4';
execFileSync('python3', [HERE + 'video_v3.py', D, HERE, out], { stdio: 'inherit' });
console.log(out);
