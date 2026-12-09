/*
 * Phone-size browser test (Playwright + Chromium, iPhone 13 screen size).
 * Run after `node build.js`:   node tests/e2e-phone.js
 * Screenshots go to test-screenshots/.
 *
 * NOTE: this is Chromium pretending to be an iPhone (same screen size and
 * touch). It is NOT real Safari on a real iPhone.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');
const M = require('../src/payoff-math.js');
const EXAMPLE = require('../src/example-data.js');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(ROOT, 'test-screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };

/** Tiny local web server for one folder. */
function serve(dir, port) {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(dir, p);
      if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

let passed = 0, failed = 0;
function check(ok, label) {
  if (ok) { passed++; console.log('  PASS ' + label); }
  else { failed++; console.log('  FAIL ' + label); }
}

async function newPhone(browser, base) {
  const context = await browser.newContext({ ...devices['iPhone 13'], acceptDownloads: true });
  const page = await context.newPage();
  const problems = [];
  const outside = [];
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  context.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) outside.push(r.url()); });
  return { context, page, problems, outside };
}

async function shot(page, name, keepToast) {
  if (!keepToast) await page.evaluate(() => { document.querySelector('#toast').hidden = true; });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOTS, name + '.png') });
}
async function tab(page, name) { await page.click(`.tab[data-tab="${name}"]`); }
async function confirmYes(page) { await page.click('[data-action="confirm-yes"]'); }
async function toastText(page) { await page.waitForSelector('#toast:not([hidden])'); return page.textContent('#toast'); }

/** Every visible piece of text is at least 16px; every button/input at least 44px tall. */
async function sizeAudit(page, where) {
  const r = await page.evaluate(() => {
    const small = [], tiny = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || !el.getClientRects().length || el.closest('[hidden]')) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 16) small.push(n.textContent.trim().slice(0, 30) + ' (' + fs + 'px)');
    }
    document.querySelectorAll('button, input:not([type=file]), a.btn, label.choice').forEach(el => {
      if (!el.getClientRects().length || el.closest('[hidden]')) return;
      if (el.closest('label.choice') && el.tagName === 'INPUT') return; // the whole row is the tap target
      const b = el.getBoundingClientRect();
      if (b.height < 44) tiny.push((el.textContent || el.name || el.getAttribute('aria-label') || '').trim().slice(0, 24) + ' (' + Math.round(b.height) + 'px)');
    });
    return { small, tiny };
  });
  check(r.small.length === 0, `${where}: all text 16px or bigger` + (r.small.length ? ' -> ' + r.small.join(', ') : ''));
  check(r.tiny.length === 0, `${where}: all tap targets 44px or taller` + (r.tiny.length ? ' -> ' + r.tiny.join(', ') : ''));
}

async function testFull(browser) {
  console.log('\nFULL APP (app-full/)');
  const port = 8731, base = `http://127.0.0.1:${port}/`;
  const server = await serve(path.join(ROOT, 'app-full'), port);
  const { context, page, problems, outside } = await newPhone(browser, base);

  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // second load is now controlled by the offline helper
  check(await page.evaluate(() => !!navigator.serviceWorker.controller), 'offline helper (service worker) is active');
  check((await page.textContent('h1')).includes('Hi there'), 'Today page opens first');
  check(await page.isVisible('text=Load example data'), 'empty Today shows Add a debt + Load example data');
  await sizeAudit(page, 'Today (empty)');
  await shot(page, 'full-01-today-empty');

  // Add a debt (with one mistake first, to see the gentle error)
  await page.click('[data-action="add-debt"]');
  await page.fill('#f-name', 'My card');
  await page.fill('#f-balance', 'abc');
  await page.fill('#f-apr', '22.99');
  await page.fill('#f-minPayment', '40');
  await page.click('button[type=submit]');
  check(await page.isVisible('#e-balance'), 'a wrong balance shows a short, calm message');
  await shot(page, 'full-02-add-debt-error');
  await page.fill('#f-balance', '$1,250.50');
  await page.click('button[type=submit]');
  check((await toastText(page)).includes('My card added'), 'debt added');
  check(await page.isVisible('text=$1,250.50'), 'balance shows as $1,250.50');
  await sizeAudit(page, 'Debts');
  await shot(page, 'full-03-debts-one');

  // Edit it
  await page.click('[data-action="edit-debt"]');
  await page.fill('#f-minPayment', '45');
  await page.click('button[type=submit]');
  check(await page.isVisible('text=$45.00 min'), 'edit saved (minimum now $45)');

  // Today with one debt
  await tab(page, 'today');
  const step1 = await page.textContent('.next-step .action');
  check(/Pay \$45\.00 to My card/.test(step1), 'next step is "Pay $45.00 to My card" -> ' + step1.trim());

  // Load example data (replaces, so it asks first)
  await page.click('[data-action="open-settings"]');
  await page.click('text=Load example data');
  check(await page.isVisible('#confirm:not([hidden])'), 'Load example data asks first (data exists)');
  await confirmYes(page);
  check(await page.isVisible('.chip:has-text("Example data")'), '"Example data" label on Today');
  const exNext = await page.textContent('.next-step .action');
  const exMonths = await page.textContent('.progress-panel .big');
  const engine = M.simulate(EXAMPLE.debts, { method: 'snowball', extra: EXAMPLE.extra });
  check(exMonths.trim() === engine.months + ' months', `Today "Debt-free in" matches the math file (${exMonths.trim()})`);
  await sizeAudit(page, 'Today (example)');
  await shot(page, 'full-04-today-example');

  // Done
  const stepCountBefore = await page.textContent('.next-step .count');
  await page.click('[data-action="done"]');
  const t = await toastText(page);
  check(/Done|paid off/.test(t), 'Done shows a kind message: ' + t.replace('Undo', '').trim());
  const stepCountAfter = await page.textContent('.next-step .count');
  check(stepCountBefore !== stepCountAfter, `step counter moves on (${stepCountBefore.trim()} -> ${stepCountAfter.trim()})`);
  await shot(page, 'full-05-today-after-done', true);
  // Undo then Done again
  await page.click('#toast [data-action="undo"]');
  check((await page.textContent('.next-step .count')) === stepCountBefore, 'Undo puts the step back');
  await page.click('[data-action="done"]');
  console.log('    first step done: ' + exNext.trim());

  // Debts page with example data, add one more own debt
  await tab(page, 'debts');
  check(await page.isVisible('.chip:has-text("Example data")'), '"Example data" label on Debts');
  await shot(page, 'full-06-debts-example');

  // Plan
  await tab(page, 'plan');
  check(await page.isVisible('.chip:has-text("Example data")'), '"Example data" label on Plan');
  await page.fill('#f-extra', '150');
  await page.press('#f-extra', 'Enter');
  const ui = {};
  for (const k of ['snowball', 'avalanche', 'minimums']) {
    ui[k] = { months: (await page.textContent(`[data-k="${k}-months"]`)).trim(), interest: (await page.textContent(`[data-k="${k}-interest"]`)).trim() };
  }
  console.log('    Plan page shows (after 1 payment Done):', JSON.stringify(ui));
  const picked = await page.textContent('tr.picked td');
  check(picked.includes('Smallest balance first'), 'chosen method row is marked "Your pick"');
  await sizeAudit(page, 'Plan');
  await shot(page, 'full-07-plan');
  await page.check('input[value="avalanche"]');
  check((await page.textContent('tr.picked td')).includes('Highest interest first'), 'switching to Highest interest first works');
  await shot(page, 'full-08-plan-avalanche');
  await page.check('input[value="snowball"]');

  // Wins
  await tab(page, 'wins');
  const winsTxt = await page.textContent('.stats');
  check(/1\s*payment done/.test(winsTxt), 'Wins counts 1 payment done');
  await sizeAudit(page, 'Wins');
  await shot(page, 'full-09-wins');

  // Backup
  await page.click('[data-action="open-settings"]');
  await sizeAudit(page, 'Settings');
  await shot(page, 'full-10-settings');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="backup"]')]);
  const backupPath = path.join(SHOTS, 'backup-test.json');
  await download.saveAs(backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  check(backup.app === 'qwm-debt-payoff-planner' && backup.data.debts.length === EXAMPLE.debts.length, `backup file downloaded: ${download.suggestedFilename()} with ${backup.data.debts.length} debts`);
  check((await toastText(page)).includes('Backup downloaded'), 'backup shows a clear message');

  // Clear all (confirm step)
  await page.click('[data-action="clear-all"]');
  await shot(page, 'full-11-clear-confirm');
  await confirmYes(page);
  check(await page.isVisible('text=Load example data') && !(await page.isVisible('.next-step')), 'Clear all data empties the app');

  // Restore: a bad file first, then the real backup
  await page.click('[data-action="open-settings"]');
  const badPath = path.join(SHOTS, 'not-a-backup.json');
  fs.writeFileSync(badPath, '{"hello": "world"}');
  await page.setInputFiles('#restore-file', badPath);
  const badMsg = await toastText(page);
  check(badMsg.includes('Restore failed'), 'wrong file shows: ' + badMsg.trim());
  await shot(page, 'full-12-restore-failed', true);
  await page.waitForTimeout(300);
  await page.setInputFiles('#restore-file', backupPath);
  await confirmYes(page);
  await page.waitForFunction(() => /Backup restored|Restore failed/.test(document.querySelector('#toast').textContent) && !document.querySelector('#toast').textContent.includes('not a backup'), null, { timeout: 5000 }).catch(() => {});
  const okMsg = await page.textContent('#toast');
  check(okMsg.includes('Backup restored'), 'restore shows: ' + okMsg.trim());
  await tab(page, 'wins');
  check(/1\s*payment done/.test(await page.textContent('.stats')), 'restored data includes the payment history');
  await shot(page, 'full-13-restored-wins');

  // Data survives a reload (saved on the phone)
  await page.reload();
  await tab(page, 'debts');
  check((await page.locator('.debt-item').count()) === EXAMPLE.debts.length, 'data is still there after reload');

  // Delete a debt (confirm step)
  await page.click('.debt-item >> nth=0 >> [data-action="edit-debt"]');
  await page.click('[data-action="delete-debt"]');
  check(await page.isVisible('#confirm:not([hidden])'), 'Delete asks first');
  await confirmYes(page);
  check((await page.locator('.debt-item').count()) === EXAMPLE.debts.length - 1, 'debt deleted');

  // 10-debt limit
  while ((await page.locator('.debt-item').count()) < 10) {
    await page.click('[data-action="add-debt"]');
    await page.fill('#f-name', 'Extra ' + (await page.locator('.debt-item').count()));
    await page.fill('#f-balance', '500'); await page.fill('#f-apr', '10'); await page.fill('#f-minPayment', '25');
    await page.click('button[type=submit]');
    await tab(page, 'debts');
  }
  check(!(await page.isVisible('[data-action="add-debt"]')) && await page.isVisible('text=the most this app holds'), 'stops at 10 debts');

  // Reduce motion
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await tab(page, 'today');
  const dur = await page.$eval('.bar > span', el => getComputedStyle(el).transitionDuration);
  check(parseFloat(dur) < 0.01, 'reduce motion turns animation off (transition ' + dur + ')');

  // Offline after first load
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('h1');
  check((await page.textContent('h1')).includes('Hi there'), 'OFFLINE: app opens with no internet');
  check(await page.evaluate(() => document.fonts.check('600 20px Fraunces') && document.fonts.check('400 16px Inter')), 'OFFLINE: brand fonts load from the phone');
  await tab(page, 'plan');
  check(await page.isVisible('table.results'), 'OFFLINE: Plan page works');
  await shot(page, 'full-14-offline-plan');
  await context.setOffline(false);

  check(outside.length === 0, 'no requests to any outside website' + (outside.length ? ' -> ' + outside.join(', ') : ''));
  check(problems.length === 0, 'no errors in the browser console' + (problems.length ? ' -> ' + problems.join(' | ') : ''));
  await context.close();
  server.close();
}

async function testDemo(browser) {
  console.log('\nDEMO (app-demo/)');
  const port = 8732, base = `http://127.0.0.1:${port}/`;
  const server = await serve(path.join(ROOT, 'app-demo'), port);
  const { context, page, problems, outside } = await newPhone(browser, base);

  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  check((await page.textContent('#demo-banner')).trim() === 'Demo: get the full version on Etsy', 'demo banner shows');
  check(await page.isVisible('.chip:has-text("Example data")'), 'demo opens with example data');
  await sizeAudit(page, 'Demo Today');
  await shot(page, 'demo-01-today');

  await page.click('[data-action="done"]');
  check((await toastText(page)).length > 0, 'Done works in the demo');
  await shot(page, 'demo-02-after-done');

  await tab(page, 'debts');
  for (let i = 1; i <= 2; i++) {
    await page.click('[data-action="add-debt"]');
    await page.fill('#f-name', 'Visitor debt ' + i);
    await page.fill('#f-balance', '800'); await page.fill('#f-apr', '18'); await page.fill('#f-minPayment', '30');
    await page.click('button[type=submit]');
    await tab(page, 'debts');
  }
  check(!(await page.isVisible('[data-action="add-debt"]')) && await page.isVisible('text=Demo: you can add 2 debts'), 'demo allows only 2 extra debts');
  await shot(page, 'demo-03-debts-limit');

  await tab(page, 'plan');
  await shot(page, 'demo-04-plan');
  await tab(page, 'wins');
  await shot(page, 'demo-05-wins');

  await page.click('[data-action="open-settings"]');
  check(await page.isDisabled('[data-action="backup"]') && await page.isDisabled('[data-action="restore"]'), 'backup and restore are off in the demo');
  await shot(page, 'demo-06-settings');

  check(await page.evaluate(() => localStorage.length === 0), 'demo saves nothing on the phone (localStorage empty)');
  await page.reload();
  await tab(page, 'debts');
  check((await page.locator('.debt-item').count()) === EXAMPLE.debts.length, 'demo resets to example data after reload');

  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('h1');
  check((await page.textContent('#demo-banner')).includes('Demo'), 'OFFLINE: demo opens with no internet');
  await context.setOffline(false);

  check(outside.length === 0, 'no requests to any outside website' + (outside.length ? ' -> ' + outside.join(', ') : ''));
  check(problems.length === 0, 'no errors in the browser console' + (problems.length ? ' -> ' + problems.join(' | ') : ''));
  await context.close();
  server.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await testFull(browser);
    await testDemo(browser);
  } catch (e) {
    failed++;
    console.log('  FAIL test stopped: ' + e.message.split('\n')[0]);
  } finally {
    await browser.close();
  }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
})();
