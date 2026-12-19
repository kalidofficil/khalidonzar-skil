// Makes the buyer guide PDF and the 5 Etsy download zips (one per colour, each with all 4 editions + the guide).
// Run after build.mjs:  node package.mjs
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { THEMES, fileName, PORTRAIT } from './build.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const FONT_DIR = HERE + '../adhd-budget-app/src/fonts/';
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FONT_DIR + f).toString('base64')}) format('woff2')`;
const T = THEMES.blush;
const GUIDE = PORTRAIT ? 'QuietWins-Portrait-Planner-How-To-Start.pdf' : 'QuietWins-Planner-How-To-Start.pdf';

const step = (n, t, d) => `<div class="st"><span>${n}</span><div><b>${t}</b><p>${d}</p></div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Nunito;font-weight:600;src:${woff('nunito-latin-600-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito;font-weight:600;color:${T.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:8.5in;height:11in;padding:.7in .75in;background:${T.paper};position:relative;page-break-after:always}
.k{font-weight:800;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:${T.accent}}
h1{font:600 38px/1.1 Fraunces;letter-spacing:-.02em;margin:8px 0 10px}
h2{font:600 22px Fraunces;margin:26px 0 10px}
p,li{font-size:13.5px;line-height:1.55;color:#5a4150}
.st{display:flex;gap:14px;margin:12px 0}.st span{width:30px;height:30px;border-radius:50%;background:${T.accent};color:#fff;display:grid;place-items:center;font:600 15px Fraunces;flex:none}
.st b{font-size:15px}
.card{background:${T.soft2};border:1.5px solid ${T.line};border-radius:14px;padding:14px 18px;margin:10px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}td,th{text-align:left;padding:8px 6px;border-bottom:1.2px solid ${T.line}}th{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:${T.accent}}
ul{padding-left:18px}.foot{position:absolute;bottom:.5in;left:.75in;right:.75in;font-size:11px;color:#9a8290}
</style></head><body>
<section class="pg">
  <div class="k">QuietWins Planner · Start here</div>
  <h1>Welcome. Let's get your<br>planner open in 2 minutes.</h1>
  <p>Thank you for your order. This planner is a hyperlinked PDF: tap a tab or a button and it jumps to that page. It works in any note-taking app that opens PDFs.</p>
  <h2>1. Pick your file</h2>
  ${PORTRAIT ? `<p>Your order has 4 downloads: Light (Blush) and Dark (Plum Night), each with a Monday start and a Sunday start. Every download holds 2 planners. Pick one:</p>
  <table><tr><th>File name has</th><th>Use it if</th></tr>
    <tr><td><b>Portrait · 2027</b></td><td>You want dated pages for 2027, with a full page for every day</td></tr>
    <tr><td><b>Portrait · Undated</b></td><td>You want to start any month, any year, and write the dates yourself</td></tr>
    <tr><td><b>Monday / Sunday</b></td><td>The day your week starts</td></tr></table>
  <p style="margin-top:8px">Hold your tablet upright (portrait). Every page is one full page.</p>` : `<p>Every download has the same 4 versions in your colour. Pick one:</p>
  <table><tr><th>File name has</th><th>Use it if</th></tr>
    <tr><td><b>2027 · Monday</b></td><td>You want dated pages for 2027 and your week starts on Monday</td></tr>
    <tr><td><b>2027 · Sunday</b></td><td>Dated pages for 2027, week starts on Sunday</td></tr>
    <tr><td><b>Undated · Monday / Sunday</b></td><td>You want to start any month, any year, and write the dates yourself</td></tr></table>`}
  <p style="margin-top:8px">The 2027 versions include a free bonus December 2026, so you can start right away.</p>
  <h2>2. Open it in your app</h2>
  <div class="grid">
    <div class="card"><b>iPad: GoodNotes or Notability</b><p>Save the PDF to Files. In the app tap <b>+</b> then <b>Import</b>, and choose the PDF.</p></div>
    <div class="card"><b>Android tablet or Chromebook</b><p>Use an app that keeps PDF links working, such as Xodo, Samsung Notes, Noteshelf or Flexcil. Open the PDF from your Downloads.</p></div>
  </div>
  <p>On a computer, unzip the download first (double-click the zip, or right-click and choose Extract).</p>
  <h2>3. Use the links</h2>
  ${step(1, 'Switch to read mode to tap links', 'In GoodNotes tap the pen icon to turn off writing, or use the hand/read tool. In other apps, tap with your finger while a pen tool is not selected.')}
  ${step(2, 'Tabs on the right, menu on top', 'The month tabs and the top bar (Start, Year, Today, Brain dump, Toolkit, Money, Notes) are on every page. In the 2027 versions, tap any date on a calendar to open that day.')}
  ${step(3, 'Need more pages?', 'Duplicate any page, like Today or Notes, as often as you like with your app’s duplicate page option.')}
  <div class="foot">QuietWins Planner · For personal use. Please don't share or resell the files.</div>
</section>
<section class="pg">
  <div class="k">How to use it, the gentle way</div>
  <h1>Plan the week.<br>Let the rest be optional.</h1>
  ${step(1, 'Sunday or Monday: pick this week’s 3', 'Open the week page and write 3 things that matter. Anything else you do is a bonus.')}
  ${step(2, 'Each day: one thing', 'Every day box starts with “One thing”. If that gets done, the day counts.')}
  ${step(3, 'Brain too busy? Dump it', 'Tap Brain dump on the top bar, write everything down, then sort it later.')}
  ${step(4, 'Hard day? Open the Toolkit', 'Make it smaller, the dopamine menu, the stuck list and the rough day plan are made for those days.')}
  ${step(5, 'Missed a week? Just start on today', 'Blank pages are normal. Nothing breaks. Tap the month tab and pick up from here.')}
  <h2>Stickers, covers and your own sections</h2>
  <p>Stickers: open Toolkit, then Stickers or More stickers. Copy one with your app's lasso tool and paste it on any page.</p>
  <p>Covers: open Toolkit, then Cover options. Move the cover you like to page 1 with your app's move page option.</p>
  <p>My sections: 6 sections at the end of the Toolkit. Write your own name on each one, for a hobby, school or work.</p>
  <h2>Questions?</h2>
  <p>Message us through Etsy, we are happy to help. If a link does not work, first check that your app's pen tool is off, then try opening the PDF again.</p>
  <div class="card" style="margin-top:22px"><p><b>Good to know:</b> this planner is a planning tool with an ADHD-friendly layout. It is not medical advice or a treatment.</p></div>
  <div class="foot">QuietWins Planner · For personal use. Please don't share or resell the files.</div>
</section></body></html>`;

const OUT = HERE + (PORTRAIT ? 'dist-portrait/' : 'dist/'), REL = HERE + (PORTRAIT ? 'release-portrait/' : 'release/');
mkdirSync(REL, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html); await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: OUT + GUIDE, width: '8.5in', height: '11in', printBackground: true });
await browser.close();
console.log(GUIDE, statSync(OUT + GUIDE).size);

const SETS = PORTRAIT
  ? [['blush', 'Light', 'mon', 'Monday'], ['blush', 'Light', 'sun', 'Sunday'], ['plumnight', 'Dark', 'mon', 'Monday'], ['plumnight', 'Dark', 'sun', 'Sunday']]
      .map(([t, look, d, day]) => ({ zipName: `QuietWins-Portrait-Planner-2027-${look}-${day}-Start.zip`, files: [fileName(t, `dated-${d}`), fileName(t, `undated-${d}`)] }))
  : Object.keys(THEMES).map((t) => ({ zipName: `QuietWins-Planner-${THEMES[t].name.replace(/\s+/g, '-')}.zip`, files: ['dated-mon', 'dated-sun', 'undated-mon', 'undated-sun'].map((e) => fileName(t, e)) }));
for (const set of SETS) {
  const zip = REL + set.zipName;
  const files = set.files.concat(GUIDE);
  for (const f of files) if (!existsSync(OUT + f)) throw new Error('missing ' + f);
  if (existsSync(zip)) execFileSync('rm', [zip]);
  execFileSync('zip', ['-9', '-j', '-q', zip, ...files.map((f) => OUT + f)]);
  const mb = statSync(zip).size / 1e6;
  console.log(zip.split('/').pop(), mb.toFixed(1) + ' MB', mb > 20 ? 'TOO BIG FOR ETSY' : 'ok');
}
