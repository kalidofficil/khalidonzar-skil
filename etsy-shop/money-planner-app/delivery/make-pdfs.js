/*
 * delivery/make-pdfs.js — makes the PDFs the buyer downloads from Etsy.
 *
 *   node build.js              (first)
 *   node delivery/make-pdfs.js
 *
 * Output:
 *   release/START-HERE.pdf                   link + QR code to the app, 3 steps, good to know
 *   release/Money-Planner-User-Guide.pdf     every screen, with a short note
 *
 * The app link comes from APP_URL in build.js. Change it there, then run both again.
 * Needs Playwright (Chromium) and the "qrcode" package (npm i qrcode).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

let QR;
try { QR = require('qrcode'); } catch (e) {
  console.error('Missing the "qrcode" package. Run:  npm i qrcode   (then run this again)');
  process.exit(1);
}

const ROOT = path.join(__dirname, '..');
const APP_DIR = path.join(ROOT, 'app-full');
const OUT = path.join(ROOT, 'release');
const buildJs = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
const APP_URL = buildJs.match(/const APP_URL = '([^']+)'/)[1];
const VERSION = buildJs.match(/const VERSION = '([^']+)'/)[1];
const SHOP = 'QuietWinsMoney';

if (!fs.existsSync(path.join(APP_DIR, 'index.html'))) { console.error('Run node build.js first.'); process.exit(1); }

const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (f) => `url(data:font/woff2;base64,${b64(path.join(ROOT, 'src', 'fonts', f))}) format('woff2')`;
const LOGO = 'data:image/svg+xml;base64,' + b64(path.join(ROOT, 'src', 'icons', 'logo-mark-only.svg'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shortUrl = APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');

// ---- Shared look (same colours and fonts as the app) ----------------------------
const BASE_CSS = `
@font-face { font-family: Inter; font-weight: 400; src: ${font('inter-latin-400-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 600; src: ${font('inter-latin-600-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 700; src: ${font('inter-latin-700-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; src: ${font('fraunces-latin-600-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; font-style: italic; src: ${font('fraunces-latin-600-italic.woff2')}; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, sans-serif; color: #2E1F2A; font-size: 13.5px; line-height: 1.5; }
.page { width: 8.5in; height: 11in; padding: 0.6in 0.7in 0.5in; background: #FBF4F2; position: relative; overflow: hidden; page-break-after: always; }
.page:last-child { page-break-after: auto; }
h1, h2, h3 { font-family: Fraunces, Georgia, serif; font-weight: 600; line-height: 1.15; }
h1 { font-size: 38px; letter-spacing: -0.5px; }
h1 em, h2 em { color: #A3506B; }
h2 { font-size: 24px; margin-bottom: 12px; }
h3 { font-size: 17px; margin-bottom: 4px; }
.brand { display: flex; align-items: center; gap: 8px; font-family: Fraunces, serif; font-weight: 600; font-size: 18px; }
.brand img { width: 30px; height: 30px; }
.brand em { color: #A3506B; }
.top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 26px; }
.tag { font-size: 11px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #7E3550; background: #F8DCDC; padding: 5px 10px; border-radius: 99px; }
.muted { color: #6B5763; }
.card { background: #fff; border: 1px solid #EEE2DE; border-radius: 20px; padding: 20px 22px; }
.foot { position: absolute; left: 0.7in; right: 0.7in; bottom: 0.35in; display: flex; justify-content: space-between; font-size: 10.5px; color: #6B5763; }
a { color: inherit; }
`;

// ---- START-HERE.pdf ---------------------------------------------------------------
function startHere(qrSvg) {
  const step = (n, title, body, tint) => `<div class="step"><div class="num" style="background:${tint}">${n}</div><div><h3>${title}</h3>${body}</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
.hero { display: grid; grid-template-columns: 1fr 190px; gap: 24px; align-items: center; margin-top: 4px; }
.lead { font-size: 15px; margin-top: 10px; color: #6B5763; max-width: 420px; }
.open { display: inline-flex; align-items: center; gap: 10px; margin-top: 22px; background: #A3506B; color: #fff; text-decoration: none; font-weight: 700; font-size: 18px; padding: 16px 26px; border-radius: 99px; box-shadow: 0 10px 24px rgba(163,80,107,.28); }
.url { margin-top: 10px; font-size: 13px; color: #6B5763; }
.url a { color: #7E3550; font-weight: 600; }
.qr { background: #fff; border: 1px solid #EEE2DE; border-radius: 22px; padding: 16px; text-align: center; }
.qr svg { width: 150px; height: 150px; display: block; margin: 0 auto 8px; }
.qr p { font-size: 11.5px; color: #6B5763; line-height: 1.35; }
.steps { margin-top: 30px; display: grid; gap: 14px; }
.step { display: grid; grid-template-columns: 44px 1fr; gap: 16px; background: #fff; border: 1px solid #EEE2DE; border-radius: 20px; padding: 18px 20px; }
.step .num { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; font-family: Fraunces, serif; font-size: 22px; font-weight: 600; color: #2E1F2A; }
.step p { color: #6B5763; }
.how { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px; }
.how div { background: #FDF8F6; border: 1px solid #EEE2DE; border-radius: 14px; padding: 10px 12px; font-size: 12px; line-height: 1.4; }
.how b { display: block; font-size: 12.5px; margin-bottom: 2px; }
.tip { margin-top: 16px; font-size: 12.5px; background: #FBEBCF; color: #5E3A00; border-radius: 14px; padding: 11px 14px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.info h3 { display: flex; align-items: center; gap: 8px; }
.info p { color: #6B5763; font-size: 12.8px; }
.dot { width: 10px; height: 10px; border-radius: 99px; display: inline-block; }
.wide { grid-column: 1 / -1; }
.small { font-size: 11.5px; }
</style></head><body>

<section class="page">
  <div class="top"><div class="brand"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div><span class="tag">Start here</span></div>
  <div class="hero">
    <div>
      <h1>Your Money Planner<br>is <em>ready</em>.</h1>
      <p class="lead">Thank you for your order. Open it below, add it to your home screen, and you're set. It takes about two minutes.</p>
      <a class="open" href="${esc(APP_URL)}">Open my Money Planner &rarr;</a>
      <p class="url">Or type this in your browser: <a href="${esc(APP_URL)}">${esc(shortUrl)}</a></p>
    </div>
    <div class="qr">${qrSvg}<p><b>On your phone?</b><br>Point your camera here.</p></div>
  </div>

  <div class="steps">
    ${step(1, 'Open the link in your browser', '<p>Use <b>Safari</b> on iPhone or iPad, and <b>Chrome</b> on Android or a computer. Please open it from this PDF, not from inside the Etsy app.</p>', '#F8E1E3')}
    ${step(2, 'Add it to your home screen', `<p>Now it opens like an app, full screen, with its own icon.</p>
      <div class="how">
        <div><b>iPhone / iPad</b>Tap Share <span class="muted">(square with arrow)</span>, then <b style="display:inline">Add to Home Screen</b>.</div>
        <div><b>Android</b>Tap the menu <span class="muted">(&#8942;)</span>, then <b style="display:inline">Add to Home screen</b> or <b style="display:inline">Install app</b>.</div>
        <div><b>Computer</b>In Chrome or Edge, click the install icon at the right end of the address bar.</div>
      </div>`, '#DDF1EA')}
    ${step(3, 'Type your paycheck', '<p>Enter how much you get paid and how often. That\'s all it needs to start. Want to look around first? Tap <b>Explore with example data</b>, then clear it when you\'re ready.</p>', '#ECE6F6')}
  </div>
  <p class="tip"><b>Keep this PDF.</b> It has your link. Your planner is ready whenever you are, even on busy weeks.</p>
  <div class="foot"><span>${SHOP} · Money Planner ${esc(VERSION)}</span><span>Page 1 of 2</span></div>
</section>

<section class="page">
  <div class="top"><div class="brand"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div><span class="tag">Good to know</span></div>
  <h2>A few things that <em>help</em></h2>
  <div class="grid2" style="margin-top:14px">
    <div class="card info"><h3><span class="dot" style="background:#076A5A"></span>Private by design</h3><p>No account, no sign-up, no ads. Your numbers are saved on your own device and never sent anywhere. After the first open it works with no internet too.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#A3506B"></span>One device, one copy</h3><p>Each phone or computer keeps its own numbers. To move them, go to <b>Settings &rarr; Download backup</b>, then <b>Restore backup</b> on the other device.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#9A5B00"></span>Keep your numbers safe</h3><p>Download a backup about once a month (the app reminds you). Don't clear your browser's history or website data for the app, because that also clears your numbers.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#6B55A6"></span>Free updates</h3><p>When there is an update, you get it by itself the next time you open the app online. Nothing to download again.</p></div>
    <div class="card info wide"><h3><span class="dot" style="background:#2C6A8A"></span>Prefer a file on your computer?</h3><p>Your download also has <b>Money-Planner-Offline.html</b>. Save it to your computer and double-click it: the full planner opens in your browser, with no internet needed. Open it from the same place, in the same browser, each time. It keeps its own numbers, separate from your phone. This file is for computers; on a phone, use the link on page 1.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#7E3550"></span>Need a hand?</h3><p>Send me a message on Etsy (${SHOP}). Tell me your device and what you see, and I'll help you get it working.</p></div>
    <div class="card info"><h3><span class="dot" style="background:#6B5763"></span>Your licence</h3><p>For your own personal use. Please don't share, resell or post the link or the files. Thank you for supporting a small shop.</p></div>
  </div>
  <p class="small muted" style="margin-top:18px">This planner is a tool to help you organise your own money. It is not financial, tax or legal advice.</p>
  <div class="foot"><span>${SHOP} · Money Planner ${esc(VERSION)}</span><span>Page 2 of 2</span></div>
</section>
</body></html>`;
}

// ---- User guide --------------------------------------------------------------------
const SCREENS = [
  { file: 'home', title: 'Home', text: 'Shows what is left until payday, how much that is a day, and the one thing to do next. Start here each day.' },
  { file: 'add', title: 'Add a purchase', text: 'Tap the + button. Type the amount, pick a category, done. You can undo right away if you make a mistake.' },
  { file: 'spending', title: 'Spending', text: 'Every purchase in one list. Filter by time or category, or search a note.' },
  { file: 'bills', title: 'Bills', text: 'Tick a bill when it is paid. Bills that repeat come back on their own.' },
  { file: 'paycheck', title: 'Paycheck plan', text: 'Your next paychecks, with the bills and savings each one needs to cover.' },
  { file: 'budget', title: 'Monthly budget', text: 'One envelope per category. Give each one an amount for the month and see what is left.' },
  { file: 'calendar', title: 'Calendar', text: 'Paydays, due dates and your own notes. Tap a day to add to it.' },
  { file: 'savings', title: 'Savings', text: 'A fund for each thing you are saving for, with how much to put aside each payday.' },
  { file: 'goals', title: 'Goals', text: 'The bigger plans. Break a goal into small steps and tick them off.' },
  { file: 'debt', title: 'Debt payoff', text: 'See your debt-free date, and compare paying the smallest debt first with paying the highest interest first.' },
  { file: 'reports', title: 'Reports', text: 'Your month in plain words, and a look back at your whole year.' },
  { file: 'settings', title: 'Settings', text: 'Colours, dark mode, a PIN lock, your backup, and a fresh start for a new year.' }
];

const FAQ = `<h2 style="margin-top:30px">Questions people ask</h2>
  <div class="faq">
    <div><h3>Do I need internet?</h3><p>Only the first time you open it. After that it works offline.</p></div>
    <div><h3>Can someone else see my numbers?</h3><p>No. There is no account and nothing is sent anywhere. Add a PIN in Settings if you share your device.</p></div>
    <div><h3>I got a new phone. Now what?</h3><p>On the old one: Settings &rarr; Download backup. Open the app on the new one, then Settings &rarr; Restore backup.</p></div>
    <div><h3>I made a mistake.</h3><p>Tap Undo on the message that pops up, or tap the item to change or delete it.</p></div>
    <div><h3>Can I change the colours?</h3><p>Yes. Settings has five colour themes, your own colour, and a dark mode.</p></div>
    <div><h3>A new year is here.</h3><p>Settings &rarr; Archive &amp; start fresh. Your bills and goals stay, and last year is saved.</p></div>
  </div>`;

function guide(shots) {
  const perPage = 8;
  const pages = [];
  for (let i = 0; i < SCREENS.length; i += perPage) pages.push(SCREENS.slice(i, i + perPage));
  const total = pages.length + 1;
  const shot = (s) => `<figure><div class="phone"><img src="data:image/png;base64,${shots[s.file]}" alt=""></div><figcaption><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></figcaption></figure>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
.row3 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px 18px; margin-top: 4px; }
figure { display: flex; flex-direction: column; gap: 10px; }
.phone { border-radius: 24px; padding: 6px; background: #2E1F2A; box-shadow: 0 14px 30px rgba(46,31,42,.16); }
.phone img { display: block; width: 100%; border-radius: 19px; }
figcaption h3 { font-size: 15px; margin-bottom: 2px; }
figcaption p { color: #6B5763; font-size: 11.5px; line-height: 1.4; }
.faq { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.faq div { background: #fff; border: 1px solid #EEE2DE; border-radius: 16px; padding: 13px 16px; }
.faq h3 { font-size: 15px; }
.faq p { color: #6B5763; font-size: 12.3px; }
.list { display: grid; gap: 10px; margin-top: 16px; }
.list li { list-style: none; background: #fff; border: 1px solid #EEE2DE; border-radius: 16px; padding: 12px 16px; display: grid; grid-template-columns: 26px 1fr; gap: 10px; }
.list li span { width: 26px; height: 26px; border-radius: 9px; background: #F8DCDC; color: #7E3550; display: grid; place-items: center; font-weight: 700; font-size: 13px; }
.list p { color: #6B5763; font-size: 12.8px; }
</style></head><body>
<section class="page">
  <div class="top"><div class="brand"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div><span class="tag">User guide</span></div>
  <h1>How your planner <em>works</em></h1>
  <p class="muted" style="font-size:15px;margin-top:10px;max-width:520px">A short tour of every page. You don't need to read it all: start with your paycheck, and come back here when you're curious.</p>
  <h2 style="margin-top:28px">Your first five minutes</h2>
  <ol class="list">
    <li><span>1</span><div><h3>Set your paycheck</h3><p>How much, how often, and your next payday. Home then shows what is left until payday.</p></div></li>
    <li><span>2</span><div><h3>Add your bills</h3><p>Rent, phone, subscriptions. Choose how often they repeat, and they show up on time.</p></div></li>
    <li><span>3</span><div><h3>Log one purchase</h3><p>Tap + and add today's coffee or groceries. That's the habit: a few seconds after you buy.</p></div></li>
    <li><span>4</span><div><h3>Give the month a plan</h3><p>In Monthly budget, give each category an amount. The app shows what is left to plan.</p></div></li>
    <li><span>5</span><div><h3>Download a backup</h3><p>Settings &rarr; Download backup. Do it once a month and your numbers are always safe.</p></div></li>
  </ol>
  <p class="muted" style="margin-top:16px;font-size:12.5px">Small tip: the app opens on Home and shows one next step. If you only do that one thing today, that's a win.</p>
  <div class="foot"><span>${SHOP} · Money Planner ${esc(VERSION)}</span><span>Page 1 of ${total}</span></div>
</section>
${pages.map((list, i) => `<section class="page">
  <div class="top"><div class="brand"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div><span class="tag">User guide</span></div>
  <div class="row3">${list.map(shot).join('')}</div>
  ${i === pages.length - 1 && list.length <= 4 ? FAQ : ''}
  <div class="foot"><span>Screens show example data. Yours will show your own numbers.</span><span>Page ${i + 2} of ${total}</span></div>
</section>`).join('\n')}
</body></html>`;
}

// ---- Screenshots of the real app (example data, phone size) ------------------------
function serve(dir) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(dir, path.normalize(p));
      if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function takeShots(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base);
  await page.click('#welcome [data-action=load-example]');
  await page.waitForTimeout(300);
  const shots = {};
  const snap = async (name) => {
    await page.waitForTimeout(350);
    await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; });
    shots[name] = (await page.screenshot()).toString('base64'); };
  for (const s of SCREENS) {
    if (s.file === 'add') continue;
    await page.goto(base + '#' + s.file);
    await page.reload();
    await page.evaluate(() => window.scrollTo(0, 0));
    await snap(s.file);
    if (s.file === 'home') {
      await page.click('#fab').catch(() => page.click('main [data-action=add-expense]'));
      await page.fill('#sheet input[name=amount]', '6.40');
      await page.fill('#sheet input[name=note]', 'Coffee');
      await snap('add');
      await page.keyboard.press('Escape');
    }
  }
  if (errors.length) throw new Error('App errors while taking screenshots: ' + errors.join(' | '));
  await ctx.close();
  return shots;
}

async function pdf(browser, html, file) {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: file, format: 'Letter', printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log(`Made ${path.relative(ROOT, file)} (${(fs.statSync(file).size / 1024).toFixed(0)} KB)`);
}

(async () => {
  const qrSvg = await QR.toString(APP_URL, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#2E1F2A', light: '#FFFFFF' } });
  const server = await serve(APP_DIR);
  const browser = await chromium.launch();
  try {
    const shots = await takeShots(browser, 'http://127.0.0.1:' + server.address().port + '/');
    await pdf(browser, startHere(qrSvg), path.join(OUT, 'START-HERE.pdf'));
    await pdf(browser, guide(shots), path.join(OUT, 'Money-Planner-User-Guide.pdf'));
    if (process.argv.includes('--html')) {
      fs.writeFileSync(path.join(OUT, 'start-here.preview.html'), startHere(qrSvg));
    }
    console.log('Link in the PDFs: ' + APP_URL);
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
