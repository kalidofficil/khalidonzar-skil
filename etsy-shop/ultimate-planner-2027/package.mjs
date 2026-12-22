// Makes the buyer guide PDF and the 5 Etsy download files. Run after build.mjs and export_stickers.mjs:
//   node package.mjs
// Etsy allows 5 files of up to 20 MB, so the 12 planners go in 4 zips (one per layout + week start, each with
// all 3 colourways), and the PNG stickers go in the 5th zip. The guide goes in every zip.
import { createRequire } from 'node:module';
import { mkdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { THEMES, fileName, FONTS, buildHtml } from './build.mjs';
import { STICKERS } from './stickers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const DIST = HERE + 'dist/';
const REL = HERE + 'release/';
mkdirSync(REL, { recursive: true });
const T = THEMES.lilac;
const GUIDE = 'QuietWins-Ultimate-2027-Planner-START-HERE.pdf';
const ids = buildHtml('lilac', 'P', 'mon').ids;
const nDays = ids.filter((x) => /^d\d{8}$/.test(x)).length;
const nWeeks = ids.filter((x) => /^w\d+$/.test(x)).length;

const step = (n, t, d) => `<div class="st"><span>${n}</span><div><b>${t}</b><p>${d}</p></div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Jost;font-weight:400;color:${T.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:8.5in;height:11in;padding:.7in .8in;background:${T.paper};position:relative;page-break-after:always}
.k{font-weight:500;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:${T.acc}}
h1{font:600 40px/1.08 Corm;margin:8px 0 12px}h1 em{font-style:italic;font-weight:500;color:${T.acc}}
h2{font:600 23px Corm;margin:24px 0 8px;padding-bottom:6px;border-bottom:1px solid ${T.line}}
p,li{font-size:13px;line-height:1.6;color:#4A5070}
.st{display:flex;gap:14px;margin:11px 0}.st span{width:30px;height:30px;border-radius:50%;background:${T.soft};color:${T.acc};display:flex;align-items:center;justify-content:center;font:700 16px Corm;flex:none}
.st b{font-size:14px;font-weight:500}
.card{background:${T.soft2};border:1px solid ${T.line};border-radius:14px;padding:12px 16px;margin:8px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px}td,th{text-align:left;padding:7px 6px;border-bottom:1px solid ${T.line}}th{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:${T.acc};font-weight:500}
.foot{position:absolute;bottom:.5in;left:.8in;right:.8in;font-size:10.5px;color:#8A8FA8;letter-spacing:.04em}
</style></head><body>
<section class="pg">
  <div class="k">QuietWins · Ultimate 2027 Planner · Start here</div>
  <h1>Welcome. Let's open your<br><em>planner</em> in two minutes.</h1>
  <p>Thank you for your order. This planner is a hyperlinked PDF: tap a tab, a date or a button and it jumps to that page. It works in note-taking apps that open PDFs and keep their links, such as GoodNotes, Notability, Noteshelf, Samsung Notes and Xodo.</p>
  <h2>1. Pick your file</h2>
  <p>You have 4 planner downloads. Each one holds the same planner in all 3 colourways: <b>Lavender Dream</b>, <b>Blush Ribbon</b> and <b>Midnight Navy</b> (dark mode).</p>
  <table><tr><th>Download</th><th>Choose it if</th></tr>
    <tr><td><b>Portrait · Monday</b></td><td>You hold your tablet upright and your week starts on Monday</td></tr>
    <tr><td><b>Portrait · Sunday</b></td><td>Upright, week starts on Sunday</td></tr>
    <tr><td><b>Landscape · Monday</b></td><td>You hold your tablet sideways, week starts on Monday</td></tr>
    <tr><td><b>Landscape · Sunday</b></td><td>Sideways, week starts on Sunday</td></tr></table>
  <p style="margin-top:8px">The 5th download has the ${STICKERS.length} stickers as transparent PNG files, in all 3 colourways, to add to your app's sticker library. It also has a Bonus-Luxe folder with 10 bonus covers (5 luxe and 5 pastel, portrait and landscape) and 46 photo stickers.</p>
  <h2>2. Open it in your app</h2>
  <div class="grid">
    <div class="card"><b>iPad</b><p>Unzip the download in the Files app (tap the zip). Then in GoodNotes, Notability or Noteshelf tap <b>+</b> › <b>Import</b> and choose the PDF.</p></div>
    <div class="card"><b>Android tablet</b><p>Unzip with your file manager, then open the PDF in Samsung Notes, Noteshelf or Xodo.</p></div>
  </div>
  <h2>3. Tap to move around</h2>
  ${step(1, 'Tap links in the right mode', 'GoodNotes: links work in read-only mode, or tap with your finger while “Stylus only” drawing is on. Notability: tap with your finger.')}
  ${step(2, 'Tabs, path and arrows', 'The side tabs open Home, 2027, each month, Life, Notes and Stickers. The small path at the top takes you back up, and the arrows go to the previous or next page.')}
  ${step(3, 'Every date is a link', 'Tap any date on the year or month calendar to open that day. Each week page links to its 7 days.')}
  <div class="foot">QuietWins Studio · For personal use only. Please do not share or resell the files.</div>
</section>
<section class="pg">
  <div class="k">What's inside</div>
  <h1>Everything has a <em>place</em>.</h1>
  <table>
    <tr><th>Section</th><th>Pages</th></tr>
    <tr><td><b>Start</b></td><td>Cover, Home dashboard, How to use</td></tr>
    <tr><td><b>2027</b></td><td>Year calendar, key dates, 6 goals with a page each, vision board, word of the year, 27 things for 2027, year in pixels, 4 quarterly plans and reviews, 90-day challenge, achievements, year in review</td></tr>
    <tr><td><b>Months</b></td><td>November 2026 to December 2027 (14 months). Each month: calendar, goals, habit tracker, wellness (mood, sleep, water), budget, memories, monthly reset</td></tr>
    <tr><td><b>Weeks</b></td><td>60+ weekly pages (${nWeeks} with a Monday start), each with a weekly reset, meal plan and grocery list page</td></tr>
    <tr><td><b>Days</b></td><td>${nDays} dated daily pages: schedule 6am to 10pm, top 3, to do, water, mood, habits, notes, gratitude</td></tr>
    <tr><td><b>Life</b></td><td>Finance (yearly budget, savings, debt, bills & subscriptions, wish list), wellness, home, projects, travel, reading & media, meals & recipes</td></tr>
    <tr><td><b>Notes</b></td><td>10 templates (lined, dot, grid, blank, Cornell, to do, meeting, undated week, undated day, brain dump) and 12 notebooks</td></tr>
    <tr><td><b>Extras</b></td><td>Sticker book with ${STICKERS.length} stickers in ${new Set(STICKERS.map((s) => s.pack)).size} packs, and 8 covers</td></tr>
  </table>
  <h2>Little tips</h2>
  ${step('✦', 'Change the cover', 'The 8 covers are at the end. Move your favourite to page 1 with your app\u2019s move page option. Every cover links to Home.')}
  ${step('✦', 'Use the stickers', 'Open the Sticker book, lasso a sticker, copy it and paste it on any page. Or import the PNG stickers into your app\u2019s sticker library.')}
  ${step('✦', 'Need more pages?', 'Duplicate any template or notebook page as often as you like.')}
  ${step('✦', 'Start today', 'November and December 2026 are included as bonus months, so you can start planning now.')}
  <h2>Questions?</h2>
  <p>Message us on Etsy, we are happy to help. If a link does not respond, first check that a pen tool is not selected, then try opening the PDF again.</p>
  <div class="foot">QuietWins Studio · For personal use only. Please do not share or resell the files.</div>
</section></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: DIST + GUIDE, width: '8.5in', height: '11in', printBackground: true });
await browser.close();
console.log(GUIDE, nDays, 'days', nWeeks, 'weeks');

const zip = (name, files, cwd = DIST) => {
  const out = REL + name;
  if (existsSync(out)) rmSync(out);
  execFileSync('zip', ['-q', '-9', '-r', out, ...files], { cwd });
  console.log(name, (statSync(out).size / 1e6).toFixed(1), 'MB');
};
for (const o of ['P', 'L']) for (const s of ['mon', 'sun']) {
  const files = Object.keys(THEMES).map((t) => fileName(t, o, s));
  zip(`QuietWins-Ultimate-2027-Planner-${o === 'P' ? 'Portrait' : 'Landscape'}-${s === 'mon' ? 'Monday' : 'Sunday'}.zip`, [...files, GUIDE]);
}
execFileSync('cp', [DIST + GUIDE, DIST + 'stickers/']);
zip('QuietWins-Ultimate-2027-Stickers-PNG.zip', ['.'], DIST + 'stickers/');
