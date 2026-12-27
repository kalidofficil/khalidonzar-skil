// Sharp pictures of the real Money Planner App with its own example data, for the 3D photos and films.
//   node shots-app.mjs <assets>            -> <assets>/pages/A-*.png (whole screens) and <assets>/cut/*.png (single cards)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), { serve, APP_DIR } = require('../money-planner-app/delivery/app-shots.js');
const A = process.argv[2], K = 'qwm-money-planner-v1', NOW = process.env.NOW || '2027-01-18T09:30:00'; mkdirSync(A + '/pages', { recursive: true }); mkdirSync(A + '/cut', { recursive: true });
const srv = await serve(APP_DIR), base = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), only = process.argv.slice(3);
const DEV = { L: { viewport: { width: 1400, height: 933 }, deviceScaleFactor: 2.1 }, P: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3.4, isMobile: true, hasTouch: true }, T: { viewport: { width: 1180, height: 862 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const ROUTES = ['home', 'spending', 'bills', 'subscriptions', 'paycheck', 'budget', 'calendar', 'savings', 'goals', 'debt', 'reports', 'settings'];
const patch = (st) => [([k, s]) => { const d = JSON.parse(localStorage.getItem(k)); d.isExample = false; Object.assign(d.settings, s || {}); localStorage.setItem(k, JSON.stringify(d)); }, [K, st]];
for (const [d, o] of Object.entries(DEV)) {
  const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', (e) => console.error(d, e.message)); await p.clock.setFixedTime(new Date(NOW)); await p.goto(base); await p.waitForTimeout(400); await p.click('#welcome [data-action=load-example]'); await p.waitForTimeout(400); await p.evaluate(...patch());
  const shot = async (r, name, st, pre) => { if (only.length && !only.some((x) => name.startsWith(x))) return; if (st) await p.evaluate(...patch(st)); await p.goto(base + '#' + r); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { scrollTo(0, 0); const t = document.getElementById('toast'); if (t) t.hidden = true; }); if (pre) await pre(p); await p.screenshot({ path: `${A}/pages/A-${d}-${name}.png` }); };
  // subscriptions have no page of their own: they are marked in the list on the Bills page
  const subs = async (q) => { await q.evaluate(() => { const h = [...document.querySelectorAll('main .card h2')].find((e) => /^All bills/.test(e.textContent.trim())); const root = document.scrollingElement; root.scrollTop += h.closest('.card').getBoundingClientRect().top - (innerWidth < 1200 ? 90 : 70); }); await q.waitForTimeout(150); };
  for (const r of ROUTES) await (r === 'subscriptions' ? shot('bills', r, null, subs) : shot(r, r));
  await shot('reports', 'year', null, async (q) => { await q.click('main [data-action=report-view][data-id=year]'); await q.waitForTimeout(400); });
  const fill = async (q) => { await q.click('main [data-action=add-expense]'); await q.waitForTimeout(400); await q.fill('#sheet input[name=amount]', '6.40'); await q.fill('#sheet input[name=note]', 'Coffee with Sam'); await q.locator('#sheet label, #sheet button').filter({ hasText: /^\s*Coffee\s*$/ }).first().click(); await q.waitForTimeout(200); };
  if (d === 'P') { await shot('home', 'add', null, fill); await shot('spending', 'added', null, async (q) => { await fill(q); await q.click('#sheet button[type=submit]'); await q.waitForTimeout(500); await q.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; }); }); await shot('home', 'home-after'); await p.evaluate((k) => localStorage.removeItem(k), K); await p.goto(base); await p.reload(); await p.waitForTimeout(400); await p.click('#welcome [data-action=load-example]'); await p.waitForTimeout(400); await p.evaluate(...patch()); }
  for (const t of ['sage', 'lavender', 'ocean', 'clay']) await shot('home', 'home-' + t, { theme: t });
  for (const r of ['home', 'budget', 'reports']) await shot(r, r + '-dark', { theme: 'rose', dark: true });
  await c.close(); console.log(d, 'ok');
}
await b.close(); srv.close();
