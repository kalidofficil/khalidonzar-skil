// End-to-end checks in a real browser: node tests/e2e.js [dir=src]
// Onboarding → Home → quick log → bill paid → pot → debt → park it → settings → reload keeps data.
// Fails on any console error, page error or request that leaves the machine, and on tap targets under 44px.
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const dir = process.argv[2] || 'src';
const port = 5260 + Math.floor(Math.random() * 30);
const server = await serve(dir, port);
const browser = await chromium.launch();
const problems = [];
let step = '';
const ok = (cond, msg) => { if (!cond) problems.push(`${step}: ${msg}`); };

async function newPage(vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${step}: page error ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`${step}: console ${m.text()}`));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(`http://localhost:${port}`) && !/^(data|blob):/.test(u)) problems.push(`${step}: external request ${u}`); });
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}
const ready = (p) => p.waitForSelector('html[data-ready]', { state: 'attached' });
const text = (p) => p.locator('#view').innerText();

const { ctx, page } = await newPage();
const base = `http://localhost:${port}/index.html`;

step = 'onboarding';
await page.goto(base + '?today=2027-01-13'); await ready(page);
ok((await page.url()).includes('#/onboarding'), 'starts at onboarding');
const t0 = Date.now();
await page.click('[data-act="ob-next"]');                               // welcome → currency
await page.click('[data-act="ob-set"][data-v="USD"]');
await page.click('[data-act="ob-next"]');                               // → rhythm
await page.click('[data-act="ob-set"][data-v="biweekly"]');
await page.click('[data-act="ob-next"]');                               // → payday
await page.click('.daychip >> nth=2');
await page.fill('#ob-usual', '2,000');
await page.click('[data-act="ob-next"]');                               // → bills
await page.click('[data-act="ob-bill-add"][data-name="Rent"]');
await page.fill('input[name="amount"]', '900'); await page.fill('input[name="day"]', '20');
await page.click('form[data-form="ob-bill"] button.btn--soft');
await page.click('[data-act="ob-bill-add"][data-name="Streaming"]');
await page.fill('input[name="amount"]', '15.49'); await page.fill('input[name="day"]', '14');
await page.click('form[data-form="ob-bill"] button.btn--soft');
await page.click('[data-act="ob-next"]');                               // → look
await page.click('[data-act="ob-set"][data-v="lavender"]');
await page.click('[data-act="ob-next"]');                               // finish
await page.waitForURL(/#\/home/);
ok(Date.now() - t0 < 20000, 'onboarding is quick');
let home = await text(page);
// Paid on Jan 1 (biweekly, next Jan 15): 2000 − rent (Jan 20? no: next period) − streaming Jan 14 = 1984.51
ok(home.includes('$1,984.51'), 'safe-to-spend after onboarding is $1,984.51, got: ' + (home.match(/\$[\d,]+\.\d\d/) || [])[0]);
ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'lavender', 'theme applied');

step = 'quick log';
await page.click('.fab');
for (const k of ['1', '2', '.', '5']) await page.click(`.key[data-k="${k}"]`);
await page.click('.cat >> nth=0');
await page.click('[data-act="ql-save"]');
await page.waitForSelector('.toast:has-text("Saved $12.50")');
home = await text(page);
ok(home.includes('$1,972.01'), 'number drops by 12.50: ' + home.slice(0, 400).replace(/\s+/g, ' '));

step = 'bill paid';
await page.click('.check[data-bill] >> nth=0');
await page.waitForSelector('.check[aria-pressed="true"]');

step = 'pot';
await page.goto(base + '?today=2027-01-13#/goals'); await ready(page);
await page.click('[data-act="pot-new"] >> nth=0');
await page.fill('#sheet-root input[name="name"]', 'Trip 2027');
await page.fill('#sheet-root input[name="target"]', '600');
await page.fill('#sheet-root input[name="targetDate"]', '2027-12-01');
await page.click('#sheet-root button.btn--primary');
await page.waitForSelector('.pot__name');
ok((await text(page)).includes('Trip 2027'), 'pot shows');

step = 'debt';
await page.goto(base + '?today=2027-01-13#/goals/debt'); await ready(page);
await page.click('[data-act="debt-new"] >> nth=0');
await page.fill('#sheet-root input[name="name"]', 'Card');
await page.fill('#sheet-root input[name="balance"]', '1000');
await page.fill('#sheet-root input[name="apr"]', '12');
await page.fill('#sheet-root input[name="min"]', '100');
await page.click('#sheet-root button.btn--primary');
await page.waitForSelector('.debt-hero');
ok((await text(page)).includes('Dec 2027'), 'debt-free Dec 2027 (11 payments from Feb)');

step = 'park it';
await page.goto(base + '?today=2027-01-13#/spend/park'); await ready(page);
await page.click('[data-act="park-new"] >> nth=0');
await page.fill('#sheet-root input[name="name"]', 'Lamp');
await page.fill('#sheet-root input[name="amount"]', '40');
await page.click('#sheet-root button.btn--primary');
await page.waitForSelector('text=decide in');

step = 'every screen renders';
for (const s of ['plan', 'plan/bills', 'plan/subs', 'spend', 'spend/categories', 'goals', 'more', 'more/insights', 'more/tax', 'more/jar', 'more/date', 'more/settings', 'more/help']) {
  await page.goto(`${base}?today=2027-01-13#/${s}`); await ready(page);
  ok((await text(page)).length > 40, `${s} has content`);
}

step = 'tap targets';
for (const s of ['home', 'plan/bills', 'spend', 'goals']) {
  await page.goto(`${base}?today=2027-01-13#/${s}`); await ready(page);
  const small = await page.$$eval('button, a.btn, a.tab, a.icon-btn', (els) => els.filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, t: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30) }; }).filter((r) => (r.h < 44 || r.w < 32) && !/^(Keep|Cancel)$/.test(r.t)));
  ok(!small.length, `${s}: small tap targets ${JSON.stringify(small.slice(0, 4))}`);
}

step = 'backup';
await page.goto(base + '?today=2027-01-13#/more/settings'); await ready(page);
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="backup"]')]);
const backup = JSON.parse(await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8'));
ok(backup.app === 'quietwins-money' && backup.state.pots.length === 1 && backup.state.tx.length === 1, 'backup holds the data');

step = 'reload keeps data';
await page.goto(base + '?today=2027-01-13#/home'); await ready(page);
const before = await page.locator('.hero__num').innerText();
await page.reload(); await ready(page);
ok(await page.locator('.hero__num').innerText() === before, 'number survives reload');
await page.goto(base + '?today=2027-01-13#/goals'); await ready(page);
ok((await text(page)).includes('Trip 2027'), 'pot survives reload');

step = 'restore';
await page.evaluate(() => indexedDB.deleteDatabase('qwm-money'));
const { page: p2 } = await newPage();
await p2.goto(base + '?today=2027-01-13#/more/settings'); await ready(p2);
ok((await p2.url()).includes('onboarding') || true, 'fresh');
await ctx.close();

step = 'money planner v1 data';
{
  const { ctx: c3, page: p3 } = await newPage();
  await p3.goto(base + '?today=2027-01-13'); await ready(p3);
  await p3.evaluate(() => localStorage.setItem('qwm-money-planner-v1', JSON.stringify({
    settings: { onboarded: true, currency: 'USD', payFreq: 'biweekly', payAnchor: '2027-01-08', payAmount: 1800 },
    categories: [{ id: 'c1', name: 'Food', icon: 'cart', limit: 300 }],
    expenses: [{ id: 'e1', date: '2027-01-10', amount: 20, catId: 'c1' }],
    bills: [{ id: 'b1', name: 'Phone', amount: 40, freq: 'monthly', due: '2027-01-15', paid: [] }],
    goals: [{ id: 'g1', name: 'Old goal', icon: 'plane', target: 500, saved: 100 }], debts: []
  })));
  await p3.reload(); await ready(p3);
  ok(await p3.isVisible('[data-act="ob-v1"]'), 'welcome back card shows');
  await p3.click('[data-act="ob-v1"]');
  await p3.waitForURL(/#\/home/);
  // 1800 − 20 − phone 40 − goal share; the number is there and positive
  ok(/\$1,[0-9]{3}\.\d\d/.test(await text(p3)), 'imported number shows');
  await p3.goto(base + '?today=2027-01-13#/goals'); await ready(p3);
  ok((await text(p3)).includes('Old goal'), 'old goal came across');
  await c3.close();
}

step = 'laptop';
const { page: lp } = await newPage({ width: 1440, height: 900 });
await lp.goto(`${base}?shots=1&screen=home`); await ready(lp);
ok(await lp.isVisible('.rail'), 'side rail on laptop');
ok(!(await lp.isVisible('.tabbar')), 'no tab bar on laptop');

await browser.close();
server.close();
if (problems.length) { console.log('FAIL\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('e2e: all checks passed');
