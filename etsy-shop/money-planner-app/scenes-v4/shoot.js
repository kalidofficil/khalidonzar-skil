// Real app screenshots for the v4 scenes (example data, buyer view, no example bar).
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const { serve, APP_DIR } = require('../delivery/app-shots.js');
const OUT = path.join(__dirname, 'shots');
const DEV = {
  laptop: { viewport: { width: 1440, height: 1007 }, deviceScaleFactor: 2 },
  tabletL: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  tabletP: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
};
const ROUTES = ['home', 'budget', 'calendar', 'bills', 'debt', 'savings', 'paycheck', 'reports', 'spending', 'goals'];
(async () => {
  const server = await serve(APP_DIR);
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  for (const [dev, opts] of Object.entries(DEV)) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    await page.goto(base); await page.waitForTimeout(300);
    await page.click('#welcome [data-action=load-example]'); await page.waitForTimeout(300);
    await page.evaluate(() => { const k = 'qwm-money-planner-v1'; const d = JSON.parse(localStorage.getItem(k)); d.isExample = false; localStorage.setItem(k, JSON.stringify(d)); });
    for (const r of ROUTES) {
      await page.goto(base + '#' + r); await page.reload(); await page.waitForTimeout(450);
      await page.evaluate(() => { window.scrollTo(0, 0); const t = document.getElementById('toast'); if (t) t.hidden = true; });
      await page.screenshot({ path: path.join(OUT, dev + '-' + r + '.png') });
    }
    await ctx.close();
  }
  await browser.close(); server.close();
})();
