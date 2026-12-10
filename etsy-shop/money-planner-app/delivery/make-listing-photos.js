/*
 * delivery/make-listing-photos.js — makes the Etsy listing photos from the real app.
 *
 *   node build.js                       (first)
 *   node delivery/make-listing-photos.js
 *
 * Output: listing-photos/01-cover.jpg ... 10-try-the-demo.jpg  (3000 x 2250, 4:3)
 * The phone and laptop frames are drawn here in plain CSS (no outside mockups).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const APP_DIR = path.join(ROOT, 'app-full');
const OUT = path.join(ROOT, 'listing-photos');
const buildJs = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
const DEMO_URL = 'quietwinsmoney-demo.netlify.app';

const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (f) => `url(data:font/woff2;base64,${b64(path.join(ROOT, 'src', 'fonts', f))}) format('woff2')`;
const LOGO = 'data:image/svg+xml;base64,' + b64(path.join(ROOT, 'src', 'icons', 'logo-mark-only.svg'));
const png = (buf) => 'data:image/png;base64,' + buf.toString('base64');

// ---- Screenshots of the real app ----------------------------------------------------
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

async function shots(browser, base) {
  const out = {};
  const errors = [];
  async function device(name, opts, list) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
    await page.goto(base);
    await page.click('#welcome [data-action=load-example]');
    await page.waitForTimeout(300);
    // Photos show the app as a buyer sees it, without the "example data" bar.
    await page.evaluate(() => {
      const k = 'qwm-money-planner-v1';
      const d = JSON.parse(localStorage.getItem(k));
      d.isExample = false;
      localStorage.setItem(k, JSON.stringify(d));
    });
    for (const s of list) {
      if (s.settings) {
        await page.evaluate((st) => {
          const k = 'qwm-money-planner-v1';
          const d = JSON.parse(localStorage.getItem(k));
          Object.assign(d.settings, st);
          localStorage.setItem(k, JSON.stringify(d));
        }, s.settings);
      }
      await page.goto(base + '#' + s.route);
      await page.reload();
      await page.waitForTimeout(350);
      if (s.click) { await page.click(s.click); await page.waitForTimeout(350); }
      if (s.fill) { for (const [sel, v] of s.fill) await page.fill(sel, v); }
      if (s.scroll) await page.evaluate((y) => window.scrollTo(0, y), s.scroll);
      await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; });
      await page.waitForTimeout(250);
      out[name + '-' + s.id] = png(await page.screenshot());
    }
    await ctx.close();
  }
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
  const laptop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
  await device('phone', phone, [
    { id: 'home', route: 'home' },
    { id: 'add', route: 'home', click: 'main [data-action=add-expense]', fill: [['#sheet input[name=amount]', '6.40'], ['#sheet input[name=note]', 'Coffee']] },
    { id: 'bills', route: 'bills' },
    { id: 'calendar', route: 'calendar' },
    { id: 'budget', route: 'budget' },
    { id: 'debt', route: 'debt' },
    { id: 'savings', route: 'savings' },
    { id: 'goals', route: 'goals' },
    { id: 'reports', route: 'reports' },
    { id: 'year', route: 'reports', click: 'main [data-action=report-view][data-id=year]' },
    { id: 'sage', route: 'home', settings: { theme: 'sage' } },
    { id: 'lavender', route: 'budget', settings: { theme: 'lavender' } },
    { id: 'dark', route: 'home', settings: { theme: 'rose', dark: true } }
  ]);
  await device('laptop', laptop, [
    { id: 'home', route: 'home' },
    { id: 'budget', route: 'budget' },
    { id: 'debt', route: 'debt' },
    { id: 'year', route: 'reports', click: 'main [data-action=report-view][data-id=year]' },
    { id: 'calendar', route: 'calendar' }
  ]);
  if (errors.length) throw new Error('App errors: ' + errors.join(' | '));
  return out;
}

// ---- Look ----------------------------------------------------------------------------
const CSS = `
@font-face { font-family: Inter; font-weight: 400; src: ${font('inter-latin-400-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 600; src: ${font('inter-latin-600-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 700; src: ${font('inter-latin-700-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; src: ${font('fraunces-latin-600-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; font-style: italic; src: ${font('fraunces-latin-600-italic.woff2')}; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1500px; height: 1125px; overflow: hidden; }
body { font-family: Inter, sans-serif; color: #2E1F2A; background: #FBF4F2; position: relative; }
.bg { position: absolute; inset: 0; overflow: hidden; z-index: 0; }
.bg i { position: absolute; border-radius: 50%; filter: blur(2px); }
.scene { position: absolute; inset: 0; z-index: 1; }
h1, h2 { font-family: Fraunces, Georgia, serif; font-weight: 600; letter-spacing: -1px; line-height: 1.04; }
h1 em, h2 em { color: #A3506B; }
h1 { font-size: 104px; }
h2 { font-size: 78px; }
.kicker { font-size: 22px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: #7E3550; }
.lead { font-size: 30px; color: #6B5763; line-height: 1.4; }
.brand { position: absolute; display: flex; align-items: center; gap: 10px; font-family: Fraunces, serif; font-weight: 600; font-size: 30px; }
.brand img { width: 44px; height: 44px; }
.brand em { color: #A3506B; }
.pills { display: flex; flex-wrap: wrap; gap: 14px; }
.pill { background: #fff; border: 2px solid #EEE2DE; border-radius: 99px; padding: 14px 24px; font-size: 25px; font-weight: 600; display: flex; align-items: center; gap: 10px; box-shadow: 0 6px 18px rgba(46,31,42,.06); }
.pill b { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
.phone { position: absolute; background: #241820; border-radius: 52px; padding: 11px; box-shadow: 0 40px 80px rgba(46,31,42,.22), 0 6px 16px rgba(46,31,42,.12); }
.phone img { display: block; width: 100%; border-radius: 42px; }
.laptop { position: absolute; }
.laptop .lid { background: #241820; border-radius: 26px 26px 0 0; padding: 18px 18px 22px; box-shadow: 0 40px 80px rgba(46,31,42,.18); }
.laptop .lid img { display: block; width: 100%; border-radius: 6px; }
.laptop .base { height: 26px; margin: 0 -7%; background: linear-gradient(#E9DDD9, #CDBFBB); border-radius: 0 0 22px 22px; box-shadow: 0 20px 40px rgba(46,31,42,.18); position: relative; }
.laptop .base::before { content: ''; position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: 18%; height: 9px; border-radius: 0 0 12px 12px; background: #BFB0AC; }
.list { list-style: none; display: grid; gap: 22px; }
.list li { display: grid; grid-template-columns: 48px 1fr; gap: 18px; align-items: start; font-size: 29px; line-height: 1.35; }
.list li span { width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; font-weight: 700; font-size: 24px; color: #2E1F2A; }
.list li small { display: block; font-size: 23px; color: #6B5763; margin-top: 2px; }
.card { background: #fff; border: 2px solid #EEE2DE; border-radius: 30px; box-shadow: 0 14px 34px rgba(46,31,42,.07); }
.note { position: absolute; background: #fff; border-radius: 22px; padding: 16px 22px; font-size: 24px; font-weight: 600; box-shadow: 0 14px 34px rgba(46,31,42,.12); display: flex; align-items: center; gap: 12px; }
.note b { width: 16px; height: 16px; border-radius: 50%; display: inline-block; flex: none; }
`;
const TINTS = ['#F8E1E3', '#DDF1EA', '#FBF0D6', '#ECE6F6', '#E2EEF5'];
const bg = (k) => {
  const sets = [
    [['#F8DCDC', -160, -200, 760], ['#DDF1EA', 1060, 700, 700]],
    [['#ECE6F6', 1000, -260, 760], ['#F8DCDC', -220, 760, 640]],
    [['#DDF1EA', -200, -220, 700], ['#FBF0D6', 1100, 760, 640]],
    [['#FBF0D6', 1050, -220, 700], ['#E2EEF5', -200, 780, 620]]
  ][k % 4];
  return '<div class="bg">' + sets.map(([c, x, y, s]) => `<i style="background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:.75"></i>`).join('') + '</div>';
};
const brand = (x, y) => `<div class="brand" style="left:${x}px;top:${y}px"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div>`;
const phone = (img, x, y, w, extra = '') => `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;${extra}"><img src="${img}" alt=""></div>`;
const laptop = (img, x, y, w) => `<div class="laptop" style="left:${x}px;top:${y}px;width:${w}px"><div class="lid"><img src="${img}" alt=""></div><div class="base"></div></div>`;
const list = (items) => '<ul class="list">' + items.map(([t, s], i) => `<li><span style="background:${TINTS[i % 5]}">${i + 1}</span><div>${t}${s ? '<small>' + s + '</small>' : ''}</div></li>`).join('') + '</ul>';
const pills = (items) => '<div class="pills">' + items.map(([t, c]) => `<span class="pill"><b style="background:${c}"></b>${t}</span>`).join('') + '</div>';
const note = (t, c, x, y) => `<div class="note" style="left:${x}px;top:${y}px"><b style="background:${c}"></b>${t}</div>`;
const page = (body, k) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${bg(k)}<div class="scene">${body}</div></body></html>`;

// ---- The 10 photos --------------------------------------------------------------------
function scenes(S, pdf) {
  return [
    ['01-cover', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:210px;width:640px">
        <p class="kicker">Digital budget app</p>
        <h1 style="margin-top:18px">Budget Planner <em>App</em></h1>
        <p class="lead" style="margin-top:24px">Paycheck budget, bills, debt payoff and savings, in one calm place.</p>
        <div style="margin-top:36px">${pills([['Phone + computer', '#A3506B'], ['Works offline', '#076A5A'], ['No subscription', '#6B55A6'], ['Free updates', '#9A5B00']])}</div>
      </div>
      ${laptop(S['laptop-home'], 720, 250, 720)}
      ${phone(S['phone-home'], 1140, 430, 260)}
    `, 0)],

    ['02-what-you-get', page(`
      ${brand(90, 70)}
      <h2 style="position:absolute;left:90px;top:170px">What you <em>get</em></h2>
      <p class="lead" style="position:absolute;left:90px;top:270px;width:900px">Instant download. Nothing to install. Nothing is shipped.</p>
      <div style="position:absolute;left:90px;top:380px;right:90px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px">
        ${[
          ['The Money Planner app', 'Opens in your browser on phone and computer. Add it to your home screen.', `<div style="height:330px;display:grid;place-items:center"><div class="phone" style="position:relative;width:146px;padding:7px;border-radius:30px"><img src="${S['phone-home']}" style="border-radius:24px"></div></div>`],
          ['START HERE guide', 'Your link and a QR code. Open the app in seconds.', `<div style="height:330px;display:grid;place-items:center"><img src="${pdf.start}" style="width:230px;border-radius:10px;box-shadow:0 14px 30px rgba(46,31,42,.16)"></div>`],
          ['Picture guide', 'Every page explained, plus common questions.', `<div style="height:330px;display:grid;place-items:center"><img src="${pdf.guide}" style="width:230px;border-radius:10px;box-shadow:0 14px 30px rgba(46,31,42,.16)"></div>`],
          ['Offline computer copy', 'One HTML file. Double-click, and it works with no internet.', `<div style="height:330px;display:grid;place-items:center"><div style="width:200px;height:250px;border-radius:22px;background:#fff;border:2px solid #EEE2DE;box-shadow:0 14px 30px rgba(46,31,42,.12);display:grid;place-items:center;position:relative"><img src="${LOGO}" style="width:90px"><span style="position:absolute;bottom:22px;font-weight:700;font-size:26px;color:#fff;background:#2C6A8A;border-radius:10px;padding:4px 14px">.HTML</span></div></div>`]
        ].map(([t, s, art]) => `<div class="card" style="padding:26px 24px 30px">${art}<h3 style="font-family:Fraunces,serif;font-size:32px;margin-top:14px">${t}</h3><p style="font-size:22px;color:#6B5763;margin-top:8px;line-height:1.4">${s}</p></div>`).join('')}
      </div>
    `, 1)],

    ['03-safe-to-spend', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:200px;width:700px">
        <h2>Know what's <em>left</em> until payday</h2>
        <div style="margin-top:44px">${list([
          ['Left until payday, and how much a day', 'Bills and savings already taken out'],
          ['One next step on Home', 'Pay this bill, or log today. Just one thing.'],
          ['Add a purchase in seconds', 'Tap +, type the amount, done. Undo is there.']
        ])}</div>
      </div>
      ${phone(S['phone-home'], 880, 120, 300, 'transform:rotate(-3deg)')}
      ${phone(S['phone-add'], 1160, 260, 270, 'transform:rotate(4deg)')}
    `, 2)],

    ['04-bills', page(`
      ${brand(90, 70)}
      ${phone(S['phone-bills'], 90, 250, 330, 'transform:rotate(-3deg)')}
      ${phone(S['phone-calendar'], 430, 170, 330, 'transform:rotate(2deg)')}
      <div style="position:absolute;left:840px;top:290px;width:600px">
        <h2>Never miss a <em>bill</em></h2>
        <div style="margin-top:44px">${list([
          ['Tick a bill when it\'s paid', 'Repeating bills come back on their own'],
          ['See what\'s coming up', 'Due dates and paydays on one calendar'],
          ['Know which paycheck pays what', 'Plan the next paychecks ahead']
        ])}</div>
      </div>
    `, 3)],

    ['05-monthly-budget', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:180px;width:1320px;text-align:center">
        <h2>Give every dollar a <em>job</em></h2>
        <p class="lead" style="margin-top:16px">Envelope budget for each month. Plan it, then see plan vs real at a glance.</p>
      </div>
      ${laptop(S['laptop-budget'], 250, 400, 860)}
      ${phone(S['phone-budget'], 1100, 470, 230)}
    `, 0)],

    ['06-debt-payoff', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:200px;width:640px">
        <h2 style="font-size:66px">See your <em style="white-space:nowrap">debt-free</em> date</h2>
        <div style="margin-top:44px">${list([
          ['Every debt in one place', 'Balance, rate and minimum payment'],
          ['Snowball or avalanche', 'See which one gets you there sooner'],
          ['Log each payment', 'Watch the balance go down']
        ])}</div>
      </div>
      ${laptop(S['laptop-debt'], 760, 230, 660)}
      ${phone(S['phone-debt'], 690, 520, 230)}
    `, 1)],

    ['07-savings-goals', page(`
      ${brand(90, 70)}
      ${phone(S['phone-savings'], 90, 170, 330, 'transform:rotate(-3deg)')}
      ${phone(S['phone-goals'], 440, 250, 330, 'transform:rotate(3deg)')}
      <div style="position:absolute;left:850px;top:290px;width:580px">
        <h2>Save for what <em>matters</em></h2>
        <div style="margin-top:44px">${list([
          ['A fund for each thing', 'With how much to set aside each payday'],
          ['Bigger goals, small steps', 'Tick off steps and watch the progress'],
          ['Little wins you can see', 'A quiet cheer when you hit a goal']
        ])}</div>
      </div>
    `, 2)],

    ['08-reports', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:200px;width:560px">
        <h2>Your money in <em>plain words</em></h2>
        <div style="margin-top:44px">${list([
          ['A short summary each month', 'Where it went, in sentences, not tables'],
          ['Your whole year at a glance', 'In, out and saved, month by month'],
          ['Export to a spreadsheet', 'CSV, any time you want it']
        ])}</div>
      </div>
      ${laptop(S['laptop-year'], 700, 220, 720)}
      ${phone(S['phone-reports'], 1180, 470, 220)}
    `, 3)],

    ['09-calm-design', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:170px;width:1320px;text-align:center">
        <h2>Calm, <em>ADHD-friendly</em> design</h2>
        <p class="lead" style="margin-top:16px">Big clear numbers. One next step. No clutter.</p>
      </div>
      ${phone(S['phone-sage'], 330, 330, 240, 'transform:rotate(-4deg)')}
      ${phone(S['phone-home'], 630, 310, 240)}
      ${phone(S['phone-dark'], 930, 330, 240, 'transform:rotate(4deg)')}
      <div style="position:absolute;left:0;right:0;top:930px;display:flex;justify-content:center">${pills([['5 colours + your own', '#3F7A5E'], ['Dark mode', '#2E1F2A'], ['PIN lock', '#6B55A6'], ['Private: stays on your device', '#076A5A']])}</div>
    `, 0)],

    ['10-try-the-demo', page(`
      ${brand(90, 70)}
      <div style="position:absolute;left:90px;top:190px;width:760px">
        <p class="kicker">Try it before you buy</p>
        <h2 style="margin-top:16px">Play with the <em>free demo</em></h2>
        <div class="card" style="margin-top:34px;padding:24px 30px;display:inline-block">
          <p style="font-size:22px;color:#6B5763">Type this in your browser:</p>
          <p style="font-size:36px;font-weight:700;color:#7E3550;margin-top:6px;white-space:nowrap">${DEMO_URL}</p>
        </div>
        <h3 style="font-family:Fraunces,serif;font-size:38px;margin-top:50px">After you buy</h3>
        <div style="margin-top:22px">${list([
          ['Download your files from Etsy', 'On etsy.com: You, then Purchases'],
          ['Open START HERE, tap the button', 'Or scan the QR code with your phone'],
          ['Add it to your home screen', 'It opens like any other app']
        ])}</div>
      </div>
      ${phone(S['phone-home'], 980, 150, 330, 'transform:rotate(3deg)')}
    `, 1)]
  ];
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'qwm-'));
  const pdfImg = (name) => {
    execFileSync('pdftoppm', ['-r', '60', '-f', '1', '-l', '1', '-png', path.join(ROOT, 'release', name), path.join(tmp, name)]);
    const f = fs.readdirSync(tmp).find((x) => x.startsWith(name) && x.endsWith('.png'));
    return png(fs.readFileSync(path.join(tmp, f)));
  };
  const pdf = { start: pdfImg('START-HERE.pdf'), guide: pdfImg('Money-Planner-User-Guide.pdf') };
  const server = await serve(APP_DIR);
  const browser = await chromium.launch();
  try {
    const S = await shots(browser, 'http://127.0.0.1:' + server.address().port + '/');
    const ctx = await browser.newContext({ viewport: { width: 1500, height: 1125 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    const only = process.argv[2];
    for (const [name, html] of scenes(S, pdf)) {
      if (only && !name.startsWith(only)) continue;
      await pg.setContent(html, { waitUntil: 'load' });
      await pg.evaluate(() => document.fonts.ready);
      const file = path.join(OUT, name + '.jpg');
      await pg.screenshot({ path: file, type: 'jpeg', quality: 90 });
      console.log(`Made listing-photos/${name}.jpg (${(fs.statSync(file).size / 1024).toFixed(0)} KB)`);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
