// Extra real screenshots: laptop at 16:10 and the phone home in every theme.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const { serve, APP_DIR } = require('../delivery/app-shots.js');
const OUT = path.join(__dirname, 'shots');
const K = 'qwm-money-planner-v1';
async function open(browser, opts, base) {
  const ctx = await browser.newContext(opts); const page = await ctx.newPage();
  await page.goto(base); await page.waitForTimeout(300);
  await page.click('#welcome [data-action=load-example]'); await page.waitForTimeout(300);
  await page.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.isExample = false; localStorage.setItem(k, JSON.stringify(d)); }, K);
  return { ctx, page };
}
async function shot(page, base, route, file, settings) {
  if (settings) await page.evaluate(([k, st]) => { const d = JSON.parse(localStorage.getItem(k)); Object.assign(d.settings, st); localStorage.setItem(k, JSON.stringify(d)); }, [K, settings]);
  await page.goto(base + '#' + route); await page.reload(); await page.waitForTimeout(450);
  await page.evaluate(() => { window.scrollTo(0, 0); const t = document.getElementById('toast'); if (t) t.hidden = true; });
  await page.screenshot({ path: path.join(OUT, file) });
}
(async () => {
  const server = await serve(APP_DIR);
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  let { ctx, page } = await open(browser, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, base);
  for (const r of ['home', 'budget', 'calendar', 'bills', 'debt', 'reports']) await shot(page, base, r, 'l16-' + r + '.png');
  await ctx.close();
  ({ ctx, page } = await open(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, base));
  for (const [n, st] of [['rose', { theme: 'rose', dark: false }], ['sage', { theme: 'sage', dark: false }], ['lavender', { theme: 'lavender', dark: false }], ['ocean', { theme: 'ocean', dark: false }], ['dark', { theme: 'rose', dark: true }], ['clay', { theme: 'clay', dark: false }]])
    await shot(page, base, 'home', 'theme-' + n + '.png', st);
  await ctx.close(); await browser.close(); server.close();
})();
