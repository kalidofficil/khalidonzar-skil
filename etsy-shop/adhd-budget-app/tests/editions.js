// Checks the built editions in dist/: Lite rules, Demo rules, the offline single file,
// offline reload through the service worker, and the angle builds.
// Usage: node build.js && node tests/editions.js
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../scripts/serve.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const port = 5300 + Math.floor(Math.random() * 30);
const server = await serve('dist', port);
const browser = await chromium.launch();
const host = `http://localhost:${port}`;
const problems = [];
let step = '';
const ok = (cond, msg) => { if (!cond) problems.push(`${step}: ${msg}`); };
const T = 'today=2027-01-13';

async function newPage(vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${step}: page error ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`${step}: console ${m.text()}`));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(host) && !/^(data|blob|file):/.test(u)) problems.push(`${step}: external request ${u}`); });
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}
const ready = (p) => p.waitForSelector('html[data-ready]', { state: 'attached' });
const text = (p) => p.locator('#view').innerText();

// ---------- Lite ----------
step = 'lite';
{
  const { ctx, page } = await newPage();
  await page.goto(`${host}/lite/index.html?sample=1&${T}#/home`); await ready(page);
  ok(await page.evaluate(() => document.documentElement.dataset.edition) === 'lite', 'edition is lite');
  ok((await text(page)).includes('$310.64'), 'safe-to-spend works in Lite');
  for (const s of ['goals/debt', 'more/insights', 'more/tax', 'more/jar', 'more/date', 'spend/park']) {
    await page.goto(`${host}/lite/index.html?${T}#/${s}`); await ready(page);
    ok(await page.isVisible('.unlock'), `${s} shows the unlock card`);
  }
  await page.goto(`${host}/lite/index.html?${T}#/goals`); await ready(page);
  ok(!(await page.isVisible('.unlock')), 'savings pots are open in Lite');
  ok(!(await page.isVisible('.modal, [role="dialog"]')), 'no pop-ups');
  await ctx.close();
}

// ---------- Demo ----------
step = 'demo';
{
  const { ctx, page } = await newPage();
  await page.goto(`${host}/demo/index.html?${T}`); await ready(page);
  ok(!(await page.url()).includes('onboarding'), 'demo skips onboarding');
  ok(await page.isVisible('.demo-banner'), 'demo banner shows');
  const before = await page.locator('.hero__num').innerText();
  await page.click('.fab');
  for (const k of ['2', '0']) await page.click(`.key[data-k="${k}"]`);
  await page.click('.cat >> nth=0');
  await page.click('[data-act="ql-save"]');
  await page.waitForSelector('.toast');
  ok(await page.locator('.hero__num').innerText() !== before, 'logging changes the number');
  await page.reload(); await ready(page);
  ok(await page.locator('.hero__num').innerText() === before, 'demo forgets changes on reload');
  ok(!(await page.evaluate(() => navigator.serviceWorker.controller)), 'no service worker in demo');
  await ctx.close();
}

// ---------- Full: offline reload through the service worker ----------
step = 'offline reload';
{
  const { ctx, page } = await newPage();
  await page.goto(`${host}/full/index.html?sample=1&${T}#/home`); await ready(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await ready(page);
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'service worker controls the page');
  await ctx.setOffline(true);
  await page.goto(`${host}/full/index.html?${T}#/goals`); await ready(page);
  ok((await text(page)).includes('Calm fund'), 'app opens offline with data');
  await ctx.close();
}

// ---------- Offline single file ----------
step = 'offline file';
{
  const file = 'file://' + fileURLToPath(new URL('../dist/offline/quietwins-money-offline.html', import.meta.url));
  const { ctx, page } = await newPage();
  await page.goto(`${file}?${T}`); await ready(page);
  ok((await page.url()).includes('#/onboarding'), 'starts at onboarding');
  ok(await page.evaluate(async () => (await document.fonts.load('700 16px Nunito')).length > 0), 'bundled font loads');
  await page.goto(`${file}?sample=1&${T}#/home`); await ready(page);
  ok((await text(page)).includes('$310.64'), 'number is right');
  await page.goto(`${file}?${T}#/goals`); await ready(page);
  ok((await text(page)).includes('Calm fund'), 'data is kept between opens');
  for (const s of ['plan', 'plan/bills', 'spend', 'goals/debt', 'more/insights', 'more/settings']) {
    await page.goto(`${file}?${T}#/${s}`); await ready(page);
    ok((await text(page)).length > 40, `${s} renders`);
  }
  await ctx.close();
}

// ---------- Angle builds ----------
step = 'angles';
{
  const { ctx, page } = await newPage();
  await page.goto(`${host}/angles/pastel-full/index.html?${T}`); await ready(page);
  ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'lavender', 'pastel starts in lavender');
  await page.goto(`${host}/angles/dark-demo/index.html?${T}`); await ready(page);
  ok(await page.evaluate(() => document.documentElement.dataset.mode) === 'dark', 'dark angle is dark');
  await page.goto(`${host}/angles/debt-demo/index.html?${T}`); await ready(page);
  ok((await page.url()).includes('#/goals/debt'), 'debt angle opens on Debt payoff');
  await ctx.close();
}

await browser.close();
server.close();
if (problems.length) { console.log('FAIL\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('editions: all checks passed');
