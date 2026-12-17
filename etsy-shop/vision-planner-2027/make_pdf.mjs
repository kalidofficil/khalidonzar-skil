// Buyer PDF: release/QuietWins-Vision-Planner-START-HERE.pdf (2 pages, Letter). Link comes from config.json.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const { appUrl } = JSON.parse(readFileSync(HERE + 'config.json', 'utf8'));
const b64 = (p) => readFileSync(p).toString('base64');
const F1 = HERE + '../adhd-budget-app/src/fonts/', F2 = HERE + '../adhd-digital-planner-2027/fonts/';
const img = (p) => 'data:image/jpeg;base64,' + b64(p);
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Nunito;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-600-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${b64(F2 + 'fraunces-latin-600-italic.woff2')})}
@page{size:Letter;margin:0}*{margin:0;padding:0;box-sizing:border-box}
body{font:600 13.5px/1.5 Nunito;color:#3E1F2F}
.pg{width:8.5in;height:11in;padding:.7in .75in;position:relative;background:linear-gradient(160deg,#FFF6F9,#F8E6EE);page-break-after:always;overflow:hidden}
.k{font:800 11px Nunito;letter-spacing:.22em;text-transform:uppercase;color:#B24B79}
h1{font:600 46px/1.02 Fraunces;color:#4E1A3B;margin:10px 0 12px}h1 em,h2 em{color:#B24B79}
h2{font:600 24px/1.1 Fraunces;color:#4E1A3B;margin:22px 0 8px}
.btn{display:block;margin:22px 0 8px;padding:20px;border-radius:18px;background:#4E1A3B;color:#fff;text-align:center;text-decoration:none;font:800 20px Nunito;letter-spacing:.06em}
.url{text-align:center;font:800 13px Nunito;color:#8C6A7C;word-break:break-all}
ol{margin:6px 0 0 18px}li{margin:6px 0}
.card{background:#fff;border-radius:16px;padding:16px 18px;margin-top:12px;box-shadow:0 10px 24px -16px rgba(46,15,36,.4)}
.shot{width:100%;height:3.4in;object-fit:cover;border-radius:12px;margin-top:16px;box-shadow:0 16px 30px -18px rgba(46,15,36,.5)}
.foot{position:absolute;left:.75in;right:.75in;bottom:.45in;font:800 9.5px Nunito;letter-spacing:.18em;text-transform:uppercase;color:#8C6A7C}
</style></head><body>
<div class="pg"><div class="k">Start here · QuietWins</div><h1>Your 2027 <em>Vision</em> Planner</h1>
<p>Thank you for your order! Your planner is a web app. It opens in your browser, so there is nothing to install and no account to make.</p>
<a class="btn" href="${appUrl}">OPEN MY PLANNER →</a><div class="url">${appUrl}</div>
<h2>Keep it one tap away</h2>
<div class="card"><b>iPhone / iPad (Safari):</b> open the link, tap Share, then <b>Add to Home Screen</b>.<br>
<b>Android (Chrome):</b> open the link, tap ⋮, then <b>Add to Home screen</b>.<br>
<b>Laptop / Chromebook:</b> open the link and bookmark it (Ctrl+D or ⌘+D).</div>
<h2>Prefer a file on your computer?</h2>
<p>Your download also has <b>QuietWins-Vision-Planner-Offline.html</b>. Double-click it to open the same planner in your browser, with no internet needed. Best on a laptop or Chromebook.</p>
<img class="shot" src="${img(HERE + 'listing-photos/02-vision-board.jpg')}">
<div class="foot">QuietWins Studio · personal use only · please don't share the link or files</div></div>
<div class="pg"><div class="k">How to use it</div><h1 style="font-size:38px">Dreams into <em>small steps</em></h1>
<ol>
<li><b>Look around first.</b> The planner opens with a sample plan so you can see how it works. When you are ready, tap <b>Start fresh</b>.</li>
<li><b>Vision:</b> tap a picture to use your own photo, and write your word for the year.</li>
<li><b>Dreams:</b> add up to 8 dreams. Give each one a "by" month, milestones and small steps with minutes.</li>
<li><b>Today:</b> the planner picks 3 steps from your dreams. Tick them off, use the brain dump, and write one line about your day.</li>
<li><b>Year:</b> see milestones by month, the days you showed up, your longest streak and the hours you put in.</li>
<li><b>Review:</b> once a month, write your wins, what worked, what to drop and one focus. Change the colour here too.</li>
</ol>
<h2>Your data is private</h2>
<p>Everything you type stays in your browser on that device. Nothing is sent to us or anyone else. Because of that, each device keeps its own copy, and clearing your browser data clears your planner.</p>
<div class="card"><b>Save a backup now and then:</b> Review → <b>Save backup</b> downloads a small file. To move to another device or browser, open the planner there and tap <b>Restore</b>.</div>
<h2>Need help?</h2><p>Send us a message on Etsy. We're happy to help you set it up.</p>
<div class="foot">QuietWins Studio · made with love · AI tools helped with parts of the writing and code; we checked every screen by hand</div></div>
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: HERE + 'release/QuietWins-Vision-Planner-START-HERE.pdf', format: 'Letter', printBackground: true });
await b.close(); console.log('pdf ok');
