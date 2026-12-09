// End-to-end check of the built app in a real browser.
// Run after `node build.js`:  node tests/e2e.js
// Needs Playwright with Chromium installed.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(dir, path.normalize(p));
      if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

let failures = 0;
function check(ok, label) {
  console.log((ok ? '  ok   ' : '  FAIL ') + label);
  if (!ok) failures++;
}

async function fullApp(browser, url) {
  console.log('Full version');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url);

  // Onboarding
  check(await page.locator('#welcome').isVisible(), 'welcome screen shows on first open');
  await page.click('#welcome button[type=submit]');
  check((await page.textContent('#w-err')).length > 0, 'empty paycheck amount is refused');
  await page.fill('#w-amount', '2,000');
  await page.fill('#w-name', 'Sam');
  await page.click('#welcome button[type=submit]');
  check(await page.locator('#welcome').isHidden(), 'welcome closes after setup');
  let st = await page.evaluate(() => window.QWM.state());
  check(st.settings.payAmount === 2000, 'paycheck saved as 2000');

  // Add an expense
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '12.50');
  await page.fill('#sheet input[name=note]', 'Coffee beans');
  await page.click('#sheet button[type=submit]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses.length === 1 && st.expenses[0].amount === 12.5, 'expense added');
  check(/12\.50/.test(await page.textContent('#toast')), 'toast confirms the expense');

  // Edit it
  await page.goto(url + '#spending');
  await page.click('[data-action=edit-expense]');
  await page.fill('#sheet input[name=amount]', '15');
  await page.click('#sheet button[type=submit]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses[0].amount === 15, 'expense edited');

  // Undo the edit
  await page.click('#toast [data-action=undo]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses[0].amount === 12.5, 'undo brings back the old amount');

  // Add a bill and mark it paid
  await page.goto(url + '#bills');
  await page.click('main [data-action=add-bill]');
  await page.fill('#sheet input[name=name]', 'Rent');
  await page.fill('#sheet input[name=amount]', '900');
  await page.click('#sheet button[type=submit]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.bills.length === 1, 'bill added');
  const toggle = page.locator('[data-action=bill-toggle]').first();
  if (await toggle.count()) {
    await toggle.click();
    st = await page.evaluate(() => window.QWM.state());
    check(Object.keys(st.bills[0].paid || {}).length === 1, 'bill marked paid');
    await page.click('#toast [data-action=undo]');
    st = await page.evaluate(() => window.QWM.state());
    check(Object.keys(st.bills[0].paid || {}).length === 0, 'undo un-marks the bill');
  } else {
    check(false, 'new bill shows in the next 30 days');
  }

  // Data survives a reload
  await page.reload();
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses.length === 1 && st.bills.length === 1, 'data is still there after reload');

  // Month tabs: a tab opens that month's budget
  const year = new Date().getFullYear();
  await page.goto(url + '#home');
  await page.click('#month-tabs [data-id="' + year + '-03"]');
  check(page.url().endsWith('#budget') && /March/.test(await page.textContent('main .month-nav strong')), 'March tab opens the March budget');
  await page.click('#month-tabs [data-id="' + year + '-05"]');
  check(/May/.test(await page.textContent('main .month-nav strong')) &&
    (await page.getAttribute('#month-tabs [data-id="' + year + '-05"]', 'aria-current')) === 'true', 'May tab switches the month and is marked');

  // Every screen opens without errors
  for (const r of ['home', 'spending', 'bills', 'paycheck', 'budget', 'calendar', 'savings', 'debt', 'reports', 'settings']) {
    await page.goto(url + '#' + r);
    await page.waitForTimeout(80);
  }

  // Backup, clear, restore
  await page.goto(url + '#settings');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-action=backup]')]);
  const backupPath = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  check(backup.app === 'qwm-money-planner' && backup.data.expenses.length === 1, 'backup file has the data');
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  check(await page.locator('#welcome').isVisible(), 'cleared app shows welcome again');
  await page.click('#welcome [data-action=load-example]').catch(() => {});
  await page.goto(url + '#settings');
  await page.setInputFiles('#restore-file', backupPath);
  await page.waitForTimeout(200);
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses.length === 1 && st.bills.length === 1 && st.settings.payAmount === 2000, 'restore brings the backup back');

  // A file that is not a backup changes nothing
  const bad = path.join(path.dirname(backupPath), 'not-a-backup.json');
  fs.writeFileSync(bad, '{"hello":1}');
  await page.setInputFiles('#restore-file', bad);
  await page.waitForTimeout(200);
  st = await page.evaluate(() => window.QWM.state());
  check(st.expenses.length === 1, 'a wrong file changes nothing');

  // Works offline after the first visit
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await ctx.setOffline(true);
  await page.reload();
  check(await page.locator('main h1').isVisible(), 'opens with no internet');
  await ctx.setOffline(false);

  check(errors.length === 0, 'no errors in the console' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await ctx.close();
}

async function demoApp(browser, url) {
  console.log('Demo version');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(url);
  check(await page.locator('.demo-banner').isVisible(), 'demo banner shows');
  check(await page.locator('#welcome').isHidden(), 'demo opens straight on the example');
  const before = await page.evaluate(() => window.QWM.state().expenses.length);
  check(before > 50, 'demo has example spending');
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '9');
  await page.click('#sheet button[type=submit]');
  await page.reload();
  const after = await page.evaluate(() => window.QWM.state().expenses.length);
  check(after === before, 'demo saves nothing');
  await page.goto(url + '#settings');
  check(await page.locator('[data-action=backup]').isDisabled(), 'backup is off in the demo');
  await ctx.close();
}

// Text colours against the backgrounds they sit on, for every theme, light and dark.
async function contrast(browser, url) {
  console.log('Colour contrast (4.5:1 for text, 3:1 for large text and icons)');
  const page = await browser.newPage();
  await page.goto(url);
  const PAIRS = [
    ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['muted', 'surface', 4.5], ['muted', 'bg', 4.5],
    ['accent-ink', 'accent', 4.5], ['accent-soft-ink', 'accent-soft', 4.5], ['accent', 'surface', 3],
    ['accent', 'bg', 3], ['win', 'surface', 4.5], ['win', 'win-soft', 4.5], ['warn', 'surface', 4.5],
    ['warn', 'warn-soft', 4.5], ['danger', 'surface', 4.5],
    ['text', 'tile-1', 4.5], ['text', 'tile-2', 4.5], ['text', 'tile-3', 4.5], ['text', 'tile-4', 4.5], ['text', 'tile-5', 4.5],
    ['muted', 'tile-1', 4.5], ['muted', 'tile-2', 4.5], ['muted', 'tile-3', 4.5], ['muted', 'tile-4', 4.5], ['muted', 'tile-5', 4.5]
  ];
  let worst = 99;
  for (const theme of ['rose', 'sage', 'lavender', 'ocean', 'clay']) {
    for (const dark of ['0', '1']) {
      const bad = await page.evaluate(({ theme, dark, PAIRS }) => {
        const el = document.documentElement;
        el.setAttribute('data-theme', theme);
        el.setAttribute('data-dark', dark);
        const cs = getComputedStyle(el);
        const lum = (hex) => {
          const h = hex.trim().replace('#', '');
          return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
            .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
            .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
        };
        return PAIRS.map(([a, b, min]) => {
          const la = lum(cs.getPropertyValue('--' + a)), lb = lum(cs.getPropertyValue('--' + b));
          const r = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
          return { a, b, min, r };
        });
      }, { theme, dark, PAIRS });
      const fails = bad.filter((p) => p.r < p.min);
      bad.forEach((p) => { worst = Math.min(worst, p.r); });
      check(fails.length === 0, theme + (dark === '1' ? ' dark' : ' light') +
        (fails.length ? ': ' + fails.map((p) => p.a + ' on ' + p.b + ' ' + p.r.toFixed(2)).join(', ') : ''));
    }
  }
  console.log('  lowest ratio: ' + worst.toFixed(2));

  for (const dark of ['0', '1']) {
    const low = await page.evaluate((dark) => {
      document.documentElement.setAttribute('data-dark', dark);
      const box = document.createElement('div');
      document.body.appendChild(box);
      const out = [];
      const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map((v) => +v / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
        .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
      for (let i = 1; i <= 12; i++) {
        const b = document.createElement('button');
        b.className = 'mt mt-' + i;
        box.appendChild(b);
        const cs = getComputedStyle(b);
        const a = rgb(cs.color), c = rgb(cs.backgroundColor);
        const r = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
        if (r < 4.5) out.push(i + ': ' + r.toFixed(2));
      }
      box.remove();
      return out;
    }, dark);
    check(low.length === 0, 'month tabs readable, ' + (dark === '1' ? 'dark' : 'light') + (low.length ? ': ' + low.join(', ') : ''));
  }
  await page.close();
}

(async () => {
  const root = path.join(__dirname, '..');
  const full = await serve(path.join(root, 'app-full'));
  const demo = await serve(path.join(root, 'app-demo'));
  const browser = await chromium.launch();
  try {
    await fullApp(browser, 'http://127.0.0.1:' + full.address().port + '/');
    await demoApp(browser, 'http://127.0.0.1:' + demo.address().port + '/');
    await contrast(browser, 'http://127.0.0.1:' + full.address().port + '/');
  } finally {
    await browser.close();
    full.close();
    demo.close();
  }
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})();
