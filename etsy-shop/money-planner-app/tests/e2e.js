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

  // Envelopes: a budget for the month on screen, the month's income, rollover
  await page.goto(url + '#budget');
  const envInput = page.locator('main input[data-change=env-budget]').first();
  const envCat = await envInput.getAttribute('data-id');
  await envInput.fill('120');
  await envInput.press('Enter');
  st = await page.evaluate(() => window.QWM.state());
  check(Object.values(st.months).some((e) => e.budgets[envCat] === 120), 'envelope budget saved for that month');
  await page.fill('#m-income', '2500');
  await page.press('#m-income', 'Enter');
  st = await page.evaluate(() => window.QWM.state());
  check(Object.values(st.months).some((e) => e.income === 2500), 'month income saved');
  check(/give a job|every dollar has a job|more planned/i.test(await page.textContent('main .ltb')), 'left to budget shows');
  await page.click('main input.switch[data-change=rollover]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.settings.rollover === true, 'rollover switch turns on');

  // Goals with a status
  await page.goto(url + '#goals');
  await page.click('main [data-action=add-ms]');
  await page.fill('#sheet input[name=title]', 'Pay off the store card');
  await page.click('#sheet button[type=submit]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.milestones.length === 1 && st.milestones[0].status === 'todo', 'goal added as not started');
  await page.click('main [data-action=ms-cycle]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.milestones[0].status === 'doing', 'tapping the status moves it to in progress');

  // Calendar: tap a day, add a note
  await page.goto(url + '#calendar');
  await page.click('main [data-action=cal-add][data-id^="note|"]');
  await page.fill('#sheet textarea[name=text]', 'Call the bank');
  await page.click('#sheet button[type=submit]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.dayNotes.length === 1 && st.dayNotes[0].text === 'Call the bank', 'note added to a day');
  check(await page.locator('main .cal .tag.note').count() === 1, 'note shows on the calendar');

  // Year in review
  await page.goto(url + '#reports');
  await page.click('main [data-action=report-view][data-id=year]');
  const thisMonth = new Date().toISOString().slice(0, 7);
  check(await page.locator('main .year-row[data-id="' + thisMonth + '"]').count() === 1, 'year view lists this month');
  check(await page.locator('main .year-row.is-before').count() === (thisMonth.endsWith('-01') ? 0 : 1), 'months before the start are grouped in one row');

  // Own colour stays readable
  await page.goto(url + '#settings');
  await page.locator('main input[type=color]').evaluate((el) => { el.value = '#ffe066'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  st = await page.evaluate(() => window.QWM.state());
  const accentRatio = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const lum = (hex) => {
      const h = hex.trim().replace('#', '');
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
        .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
    };
    const r = (a, b) => { const x = lum(cs.getPropertyValue('--' + a)), y = lum(cs.getPropertyValue('--' + b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    return Math.min(r('accent-ink', 'accent'), r('accent-soft-ink', 'accent-soft'), r('accent', 'surface') / 3 * 4.5);
  });
  check(st.settings.accent === '#ffe066' && accentRatio >= 4.5, 'own colour is saved and text on it stays readable (' + accentRatio.toFixed(2) + ')');
  await page.click('main [data-action=accent-reset]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.settings.accent === '', 'colour goes back to the theme');

  // Every screen opens without errors
  for (const r of ['home', 'spending', 'bills', 'paycheck', 'budget', 'calendar', 'savings', 'goals', 'debt', 'reports', 'settings', 'guide']) {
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

  // New year, fresh start
  await page.goto(url + '#settings');
  await page.fill('#arch-label', '2026');
  await page.click('main [data-action=archive]');
  await page.click('#sheet [data-action=archive-yes]');
  st = await page.evaluate(() => window.QWM.state());
  check(st.archives.length === 1 && st.expenses.length === 0 && st.bills.length === 1, 'archive saves a copy and starts fresh, bills stay');
  check(JSON.parse(st.archives[0].data).expenses.length === 1, 'the archive holds the old spending');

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
  check(await page.locator('#sheet[open]').isVisible(), 'demo welcome card shows once');
  await page.click('#sheet [data-action=close]');
  check(/15 of 15/.test(await page.textContent('.demo-banner')), 'banner counts 15 free changes');
  const before = await page.evaluate(() => window.QWM.state().expenses.length);
  check(before > 50, 'demo has example spending');
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '9');
  await page.click('#sheet button[type=submit]');
  check(/14 of 15/.test(await page.textContent('.demo-banner')), 'one change used');
  await page.reload();
  const after = await page.evaluate(() => window.QWM.state().expenses.length);
  check(after === before, 'demo saves nothing');
  check(await page.locator('#sheet[open]').count() === 0, 'welcome card does not come back');

  // Last free change, then the full-version card
  await page.evaluate(() => localStorage.setItem('qwm-money-demo-left', '1'));
  await page.reload();
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '9');
  await page.click('#sheet button[type=submit]');
  await page.waitForTimeout(1100);
  check(await page.locator('#sheet .full-version').isVisible(), 'full-version card shows after the last free change');
  await page.click('#sheet [data-action=close]');
  const n = await page.evaluate(() => window.QWM.state().expenses.length);
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '9');
  await page.click('#sheet button[type=submit]');
  await page.waitForTimeout(200);
  check(await page.evaluate(() => window.QWM.state().expenses.length) === n, 'no more changes after the free ones');
  check(await page.locator('#sheet .full-version').isVisible(), 'and the full-version card shows again');
  // Nothing is wider than a phone screen
  const wide = [];
  for (const r of ['home', 'spending', 'bills', 'paycheck', 'budget', 'calendar', 'savings', 'goals', 'debt', 'reports', 'settings', 'guide']) {
    await page.goto(url + '#' + r);
    await page.waitForTimeout(60);
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) wide.push(r);
  }
  check(wide.length === 0, 'every screen fits a phone' + (wide.length ? ': ' + wide.join(', ') : ''));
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

async function offlineFile(browser, file) {
  console.log('Offline one-file copy (opened from disk)');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) outside.push(r.url()); });
  const url = 'file://' + file;
  await page.goto(url);
  check(await page.locator('#welcome').isVisible(), 'offline: welcome screen shows');
  await page.fill('#w-amount', '1800');
  await page.click('#welcome button[type=submit]');
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '9');
  await page.click('#sheet button[type=submit]');
  await page.reload();
  const st = await page.evaluate(() => window.QWM.state());
  check(st.settings.payAmount === 1800 && st.expenses.length === 1, 'offline: data stays after reopening');
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => f.family + ' ' + f.weight));
  check(fonts.length === 0, 'offline: all fonts load' + (fonts.length ? ': missing ' + fonts.join(', ') : ''));
  check(await page.$eval('.topbar .brand img', (i) => i.naturalWidth > 0), 'offline: logo shows');
  await page.goto(url + '#settings');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 4000 }).catch(() => null), page.click('main [data-action=backup]')]);
  check(!!dl && /backup.*\.json$/.test(dl.suggestedFilename()), 'offline: backup downloads');
  check(/Last backup/.test(await page.textContent('main')), 'offline: settings shows the last backup date');
  check(errors.length === 0, 'offline: no errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  check(outside.length === 0, 'offline: no internet requests' + (outside.length ? ': ' + outside.join(', ') : ''));
  await ctx.close();
}

async function backupReminder(browser, url) {
  console.log('Backup reminder');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.fill('#w-amount', '2000');
  await page.click('#welcome button[type=submit]');
  await page.click('main [data-action=add-expense]');
  await page.fill('#sheet input[name=amount]', '5');
  await page.click('#sheet button[type=submit]');
  check(await page.locator('.backup-nudge').count() === 0, 'no reminder on day one');
  await page.evaluate(() => localStorage.setItem('qwm-money-first-use', '2020-01-01'));
  await page.goto(url + '#settings'); await page.goto(url + '#home');
  check(await page.locator('.backup-nudge').isVisible(), 'reminder shows after two weeks with no backup');
  await page.click('.backup-nudge [data-action=backup-later]');
  check(await page.locator('.backup-nudge').count() === 0, '"Later" hides the reminder');
  check(/^\d{4}-\d{2}-\d{2}$/.test(await page.evaluate(() => localStorage.getItem('qwm-money-backup-snooze'))), 'snooze date saved');
  await ctx.close();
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
    await backupReminder(browser, 'http://127.0.0.1:' + full.address().port + '/');
    await offlineFile(browser, path.join(root, 'release', 'Money-Planner-Offline.html'));
  } finally {
    await browser.close();
    full.close();
    demo.close();
  }
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})();
