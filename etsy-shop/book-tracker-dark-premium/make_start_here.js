/*
 * make_start_here.js: START-HERE.pdf for the Moonlit Library Book Tracker (what the buyer downloads from Etsy).
 *   node make_start_here.js       (links from links.json)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const LINKS = JSON.parse(fs.readFileSync(path.join(HERE, 'links.json'), 'utf8'));
const OUT = path.join(HERE, 'buyer', 'START-HERE.pdf');
const FONTS = path.join(HERE, '..', 'book-tracker', 'fonts');
const b64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, f)).toString('base64')}) format('woff2')`;
const ok = ['example', 'blank'].every((k) => /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[^/]+\/copy$/.test(LINKS[k] || ''));
if (!ok) throw new Error('links.json needs the two /copy links');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const CSS = `
@font-face{font-family:Corm;font-weight:600;src:${b64('cormorant-garamond-latin-600-normal.woff2')}}
@font-face{font-family:Corm;font-weight:700;src:${b64('cormorant-garamond-latin-700-normal.woff2')}}
@font-face{font-family:Corm;font-weight:500;font-style:italic;src:${b64('cormorant-garamond-latin-500-italic.woff2')}}
@page{size:Letter;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Inter,'Liberation Sans',sans-serif;color:#F3EEE4;font-size:13px;line-height:1.55}
.page{width:8.5in;height:11in;padding:.5in .7in;position:relative;overflow:hidden;page-break-after:always;
  background:radial-gradient(600px 420px at 90% 0%,rgba(143,169,216,.18),transparent 65%),radial-gradient(700px 500px at 0% 100%,rgba(242,184,198,.14),transparent 60%),linear-gradient(165deg,#1C2545,#11162A 70%)}
.page:last-child{page-break-after:auto}
h1{font-family:Corm,serif;font-weight:600;font-size:54px;line-height:.95}
h1 em,h2 em{font-style:italic;font-weight:500;color:#F2B8C6}
h2{font-family:Corm,serif;font-weight:700;font-size:26px;margin:16px 0 6px}
.kick{font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#F2B8C6;font-weight:700}
.lead{color:#A9A6B5;font-size:14px;margin-top:12px}
.btn{display:block;margin:9px 0;padding:12px 18px;border-radius:14px;background:#1D2440;border:1.5px solid rgba(242,184,198,.35);text-decoration:none;color:#F3EEE4}
.btn b{display:block;font-family:Corm,serif;font-size:22px}
.btn span{display:block;color:#F2B8C6;font-size:10.5px;word-break:break-all;margin-top:4px}
.step{display:flex;gap:16px;margin:8px 0;padding:10px 16px;border-radius:14px;background:#1D2440;border:1px solid #2C3042}
.step .n{flex:none;font-family:Corm,serif;font-size:40px;font-weight:700;color:#F2B8C6;line-height:.9;width:28px}
.step b{font-size:14px}
.step p{color:#C9C6D3;font-size:12.5px;margin-top:2px}
ul{margin:6px 0 0 18px;color:#C9C6D3}
li{margin:5px 0}
.moon{position:absolute;right:.7in;top:.55in;width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 38% 35%,#FFF6DE,#F2D9A0 45%,#CDAA66);box-shadow:0 0 50px 10px rgba(242,217,160,.25)}
.foot{position:absolute;left:.7in;right:.7in;bottom:.4in;display:flex;justify-content:space-between;font-size:10px;color:#7F7C8C}
`;
const foot = (n) => `<div class="foot"><span>QuietWinsMoney · The Moonlit Library Book Tracker</span><span>Page ${n} of 2</span></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<section class="page"><div class="moon"></div>
  <div class="kick">Start here</div>
  <h1 style="margin-top:12px">Your <em>Moonlit Library</em><br>is ready.</h1>
  <p class="lead">Thank you for your order! Click a button below: Google Sheets makes your own copy. It is free; you only need a Google account.</p>
  <h2>Your Google Sheets <em>copies</em></h2>
  <a class="btn" href="${esc(LINKS.example)}"><b>With example books →</b>See how everything looks first, then delete the example rows in the Library tab.<span>${esc(LINKS.example)}</span></a>
  <a class="btn" href="${esc(LINKS.blank)}"><b>Blank →</b>Start fresh with your own books.<span>${esc(LINKS.blank)}</span></a>
  <p class="lead" style="font-size:12px">Using Excel? Download the .xlsx files from your Etsy purchase (Excel for Microsoft 365; book covers need the IMAGE function).</p>
  <h2>4 steps</h2>
  <div class="step"><div class="n">1</div><div><b>Make your copy</b><p>Click a button above, then "Make a copy". The copy is yours, in your Google Drive.</p></div></div>
  <div class="step"><div class="n">2</div><div><b>Setup tab</b><p>Pick the year, your reading goal, your daily pages and a name for your library. Edit the genres and tropes if you like.</p></div></div>
  <div class="step"><div class="n">3</div><div><b>Library tab</b><p>One row per book. Type the ISBN for the cover. The first time, click "Allow access" at the top of the cover cells.</p></div></div>
  <div class="step"><div class="n">4</div><div><b>Enjoy</b><p>Dashboard, Shelves, Gallery, Monthly Goals and every other tab fill in by themselves.</p></div></div>
  ${foot(1)}</section>
<section class="page">
  <div class="kick">Good to know</div>
  <h2 style="margin-top:10px">Tips</h2>
  <ul>
    <li><b>Status is automatic:</b> a Finished date = Read, a Started date only = Reading, no dates = TBR, Own it? "Want to buy" = Wishlist, DNF? "Yes" = DNF.</li>
    <li><b>Ratings</b> take half stars (4.5 = ★★★★½). <b>Spice</b> goes from 0 to 5.</li>
    <li><b>Series:</b> type the series name, the book number and how many books it has.</li>
    <li><b>Monthly Goals:</b> type a book goal and a page goal for each month. The moon fills up: 🌑 0%, 🌓 50%, 🌕 goal reached.</li>
    <li><b>Reading Habit:</b> type the pages you read each day to see streaks and the color map.</li>
    <li><b>Covers</b> come from Open Library, a free book catalog. If a book has no cover there, paste any cover image link in "Cover image link".</li>
    <li><b>Phone or tablet:</b> use the Google Sheets app. The Library tab is the easiest place to add books on the go.</li>
    <li>Cells with formulas are shaded: leave them as they are and everything keeps working.</li>
  </ul>
  <h2>Need help?</h2>
  <p style="color:#C9C6D3">Send us a message on Etsy. We answer every message, usually within a day.</p>
  <h2>Your licence</h2>
  <p style="color:#C9C6D3">For your own personal use. Please don't share, resell or post the links or the files. The example book covers are drawn by our shop; covers you add come from Open Library or from your own links.</p>
  <p style="color:#A9A6B5;margin-top:26px;font-style:italic">Designed, planned and tested by The QuietWins Studio, built with the help of AI tools.</p>
  ${foot(2)}</section></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: OUT, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('wrote', OUT);
})();
