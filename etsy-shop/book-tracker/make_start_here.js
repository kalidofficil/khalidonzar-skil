/*
 * make_start_here.js — makes START-HERE.pdf, the guide the buyer downloads from Etsy.
 *
 *   node make_start_here.js
 *
 * The four Google Sheets "Make a copy" links (and an optional video link) come from links.json.
 * While a link is empty the PDF shows a dashed "link goes here" box and is marked DRAFT.
 * Needs Playwright (Chromium). Fonts and logo come from ../money-planner-app/src. (Book tracker: Cozy Library.)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const SRC = path.join(HERE, '..', 'money-planner-app', 'src');
const OUT = path.join(HERE, 'START-HERE.pdf');
const SHOP = 'QuietWinsMoney';
const LINKS = JSON.parse(fs.readFileSync(path.join(HERE, 'links.json'), 'utf8'));
const NEEDED = ['blush_example', 'blush_blank', 'night_example', 'night_blank'];
const missing = NEEDED.filter((k) => !/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[^/]+\/copy/.test(LINKS[k] || ''));
const DRAFT = missing.length > 0;

const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (f) => `url(data:font/woff2;base64,${b64(path.join(SRC, 'fonts', f))}) format('woff2')`;
const LOGO = 'data:image/svg+xml;base64,' + b64(path.join(SRC, 'icons', 'logo-mark-only.svg'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = `
@font-face { font-family: Inter; font-weight: 400; src: ${font('inter-latin-400-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 600; src: ${font('inter-latin-600-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 700; src: ${font('inter-latin-700-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; src: ${font('fraunces-latin-600-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; font-style: italic; src: ${font('fraunces-latin-600-italic.woff2')}; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, sans-serif; color: #3A2530; font-size: 13px; line-height: 1.5; }
.page { width: 8.5in; height: 11in; padding: 0.55in 0.7in 0.5in; background: #FBF4F2; position: relative; overflow: hidden; page-break-after: always; }
.page:last-child { page-break-after: auto; }
h1, h2, h3 { font-family: Fraunces, Georgia, serif; font-weight: 600; line-height: 1.15; }
h1 { font-size: 34px; letter-spacing: -0.5px; }
h1 em, h2 em { color: #A3506B; }
h2 { font-size: 21px; margin-bottom: 10px; display: flex; align-items: center; gap: 10px; }
h2 .n { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; font-size: 16px; background: #F6E1E6; color: #7E3550; }
h3 { font-size: 15.5px; margin-bottom: 3px; }
.brand { display: flex; align-items: center; gap: 8px; font-family: Fraunces, serif; font-weight: 600; font-size: 18px; }
.brand img { width: 30px; height: 30px; }
.brand em { color: #A3506B; }
.top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.tags { display: flex; gap: 6px; }
.tag { font-size: 11px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #7E3550; background: #F6E1E6; padding: 5px 10px; border-radius: 99px; }
.tag.draft { background: #3A2530; color: #fff; }
.muted { color: #7D6670; }
.lead { font-size: 14.5px; margin-top: 8px; color: #7D6670; max-width: 520px; }
.card { background: #fff; border: 1px solid #EFDCDF; border-radius: 18px; padding: 16px 18px; }
section.block { margin-top: 22px; }
.themes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.theme { background: #fff; border: 1px solid #EFDCDF; border-radius: 18px; padding: 14px 16px 16px; }
.theme .head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.swatch { display: flex; border-radius: 8px; overflow: hidden; border: 1px solid #EFDCDF; }
.swatch i { width: 14px; height: 26px; display: block; }
.theme h3 { margin: 0; }
.theme .sub { font-size: 11.5px; color: #7D6670; }
.btn { display: flex; align-items: center; justify-content: space-between; text-decoration: none; font-weight: 700; font-size: 14px; padding: 11px 16px; border-radius: 99px; margin-top: 8px; }
.btn.main { background: #A3506B; color: #fff; box-shadow: 0 8px 18px rgba(163,80,107,.25); }
.btn.alt { background: #fff; color: #7E3550; border: 1.5px solid #E8C3CD; }
.btn small { font-weight: 600; font-size: 11px; opacity: .85; }
.btn.todo { background: repeating-linear-gradient(45deg, #FFF, #FFF 8px, #FBEAEE 8px, #FBEAEE 16px); color: #A3506B; border: 1.5px dashed #A3506B; box-shadow: none; }
.hint { margin-top: 10px; font-size: 12px; color: #7D6670; }
.steps { display: grid; gap: 10px; }
.step { display: grid; grid-template-columns: 38px 1fr; gap: 14px; background: #fff; border: 1px solid #EFDCDF; border-radius: 18px; padding: 13px 16px; }
.step .num { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; font-family: Fraunces, serif; font-size: 19px; font-weight: 600; }
.step p { color: #7D6670; font-size: 12.8px; }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
.note { font-size: 12.3px; border-radius: 14px; padding: 11px 14px; }
.note.sand { background: #FBF0D6; color: #5E3A00; }
.note.sky { background: #E2EEF5; color: #1F4E66; }
.note.mint { background: #DDF1EA; color: #05514A; }
.note a { color: inherit; font-weight: 700; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.info h3 { display: flex; align-items: center; gap: 8px; }
.info p { color: #7D6670; font-size: 12.4px; }
.dot { width: 10px; height: 10px; border-radius: 99px; display: inline-block; flex: none; }
.wide { grid-column: 1 / -1; }
table { width: 100%; border-collapse: collapse; font-size: 12.3px; }
.links td:first-child { white-space: nowrap; width: 150px; }
.links a { font-family: "DejaVu Sans Mono", monospace; font-size: 8.6px; color: #7E3550; white-space: nowrap; text-decoration: underline; }
.links td:first-child { width: 140px; }
td { padding: 7px 10px; border-top: 1px solid #F3E4E6; vertical-align: top; }
tr:first-child td { border-top: 0; }
td:first-child { font-weight: 600; white-space: nowrap; }
td:last-child { color: #7D6670; }
.small { font-size: 11px; }
.foot { position: absolute; left: 0.7in; right: 0.7in; bottom: 0.32in; display: flex; justify-content: space-between; font-size: 10.5px; color: #7D6670; }
`;

function btn(key, label, kind) {
  const url = LINKS[key];
  if (!url || missing.includes(key)) {
    return `<span class="btn ${kind} todo">${label}<small>link goes here</small></span>`;
  }
  return `<a class="btn ${kind}" href="${esc(url)}">${label}<small>Make a copy &rarr;</small></a>`;
}

const theme = (name, sub, colours, ex, blank) => `
  <div class="theme">
    <div class="head"><div class="swatch">${colours.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
      <div><h3>${name}</h3><div class="sub">${sub}</div></div></div>
    ${btn(ex, 'With example books', 'main')}
    ${btn(blank, 'Blank copy', 'alt')}
  </div>`;

const step = (n, title, body, bg, ink) =>
  `<div class="step"><div class="num" style="background:${bg};color:${ink}">${n}</div><div><h3>${title}</h3><p>${body}</p></div></div>`;

const top = (label) => `<div class="top"><div class="brand"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div>
  <div class="tags">${DRAFT ? '<span class="tag draft">Draft</span>' : ''}<span class="tag">${label}</span></div></div>`;

const video = LINKS.video
  ? `<p class="note mint"><b>Rather watch?</b> A short walkthrough of every tab: <a href="${esc(LINKS.video)}">watch the video</a>.</p>`
  : '';

const PAGES = 2;
const foot = (n) => `<div class="foot"><span>${SHOP} · Cozy Library Book Tracker</span><span>Page ${n} of ${PAGES}</span></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>

<section class="page">
  ${top('Start here')}
  <h1>Your <em>Cozy Library</em><br>is ready.</h1>
  <p class="lead">Thank you for your order. Type each book once, and your shelves, cover gallery, stats, challenge and year in books fill themselves in.</p>

  <section class="block">
    <h2><span class="n">1</span>Get your copy in Google Sheets</h2>
    <div class="themes">
      ${theme('Blush', 'light and soft', ['#FBF4F2', '#F3DCE0', '#A3506B', '#ECE4F8', '#6F4FA0'], 'blush_example', 'blush_blank')}
      ${theme('Night', 'dark, for reading in bed', ['#1E1928', '#2B2340', '#F2A7BC', '#B9A6EE', '#F5CF8A'], 'night_example', 'night_blank')}
    </div>
    <p class="hint">Click a button and Google asks you to <b>Make a copy</b>. Press it, and your own copy opens in your Google Drive. You need a free Google account. Best on a computer; on a phone, open the link in the Google Sheets app.
    <br><b>The buttons don't click?</b> Every link is also written out on page 2.<br><b>Too big or too small on your screen?</b> In Google Sheets use View &rarr; Zoom.<br><b>Not sure which?</b> Start with the example books to look around, then make a blank copy for your own books.</p>
  </section>

  <section class="block">
    <h2><span class="n">2</span>Set it up (about 5 minutes)</h2>
    <div class="steps">
      ${step(1, 'Setup tab', 'Name your library, pick the year, set your reading goal and your daily pages. Edit the genre and trope lists if you like.', '#F6E1E6', '#8E3B55')}
      ${step(2, 'Library tab', 'One row per book: title and author, then anything you want (dates, rating, spice, format, quote, review). Grey cells fill in by themselves. Every other tab reads from here.', '#ECE6F6', '#5E4A99')}
      ${step(3, 'Covers: click "Allow access" once', 'Type the ISBN (on the back of the book or its store page) and the cover appears. Or paste a link to any cover image. The first time, Google Sheets shows an <b>Allow access</b> button on a cover cell: click it once and all covers load.', '#FBF0D6', '#8A5300')}
    </div>
  </section>

  <div class="row2"${LINKS.video ? ' style="grid-template-columns:1fr 1fr 1fr"' : ''}>
    <p class="note sand"><b>Prefer Excel?</b> The .xlsx files in your Etsy download open in Excel too. Covers show in Microsoft 365; older Excel shows a title card instead.</p>
    <p class="note sky"><b>Keep this PDF.</b> Your Google Sheets links live here.</p>
    ${video}
  </div>
  ${foot(1)}
</section>

<section class="page">
  ${top('Good to know')}
  <h2 style="font-size:24px">A few things that <em>help</em></h2>

  <div class="card" style="margin:12px 0 14px">
    <h3 style="margin-bottom:4px">The buttons don't click? Copy a link into your browser</h3>
    <table class="links">
      <tr><td>Blush · example books</td><td><a href="${esc(LINKS.blush_example)}">${esc(LINKS.blush_example)}</a></td></tr>
      <tr><td>Blush · blank</td><td><a href="${esc(LINKS.blush_blank)}">${esc(LINKS.blush_blank)}</a></td></tr>
      <tr><td>Night · example books</td><td><a href="${esc(LINKS.night_example)}">${esc(LINKS.night_example)}</a></td></tr>
      <tr><td>Night · blank</td><td><a href="${esc(LINKS.night_blank)}">${esc(LINKS.night_blank)}</a></td></tr>
    </table>
  </div>

  <div class="grid2">
    <div class="card info"><h3><span class="dot" style="background:#A3506B"></span>A cover doesn't show?</h3><p>Some books have no cover in the free catalog. Paste a link to a cover image in "Cover image link" instead, or keep the pretty title card.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#5E4A99"></span>Status is automatic</h3><p>Finished date = Read. Started date = Reading. "Want to buy" = Wishlist. DNF = Yes = DNF. Everything else is on your TBR.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#8A5300"></span>Shelves and filters</h3><p>On Shelves, Gallery and TBR, change the dropdowns at the top. Each shelf can show any list: read this year, favorites, TBR, a genre.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#2C6A8A"></span>Reading habit</h3><p>Type the pages you read each day on Reading Habit. The heatmap, streaks and monthly totals follow.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#076A5A"></span>Next year too</h3><p>Change the year on Setup. Your Library stays, and Dashboard, Challenge and Year in Books move to the new year.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#7E3550"></span>An emoji looks like a box?</h3><p>That is just the font on your device. Everything still works.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#076A5A"></span>Your books are private</h3><p>Your copy belongs to you, in your own Google Drive or on your computer. I can't see it.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#A3506B"></span>Need a hand?</h3><p>Send me a message on Etsy (${SHOP}). Tell me which tab and what you see, and I'll help.</p></div>
    <div class="card info wide"><h3><span class="dot" style="background:#7D6670"></span>Your licence</h3><p>For your own personal use. Please don't share, resell or post the links or the files. Example book covers are drawn by the shop; covers you add come from Open Library or from your own links. Thank you for supporting a small shop.</p></div>
  </div>
  ${foot(2)}
</section>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: OUT, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  if (process.argv.includes('--png')) {
    await page.setViewportSize({ width: 816, height: 1056 });
    await page.screenshot({ path: process.argv[process.argv.indexOf('--png') + 1], fullPage: true });
  }
  await browser.close();
  console.log('wrote', OUT);
  if (DRAFT) console.log('DRAFT: these links are still missing or not /copy links:', missing.join(', '));
})();
