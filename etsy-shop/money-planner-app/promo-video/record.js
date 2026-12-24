// Real screen recordings of the Money Planner app for the promo video (example data).
// A soft pink tap dot shows every touch. Output: rec/<device>-<take>.webm
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { serve, APP_DIR } = require('../delivery/app-shots.js');
const OUT = path.join(__dirname, 'rec');
const K = 'qwm-money-planner-v1';
const DOT = `(() => { const d = document.createElement('div'); d.id = 'tapdot';
  d.style.cssText = 'position:fixed;z-index:99999;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(214,51,122,.28);border:3px solid rgba(214,51,122,.75);pointer-events:none;opacity:0;transition:opacity .2s, transform .25s;transform:scale(.6)';
  document.body.appendChild(d);
  window.__tap = (x, y) => { d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.opacity = 1; d.style.transform = 'scale(1)'; setTimeout(() => { d.style.opacity = 0; d.style.transform = 'scale(.6)'; }, 380); }; })()`;
async function tap(page, sel) {
  const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox(); if (!b) return;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.evaluate(DOT.replace('(() =>', '(() => { if (document.getElementById("tapdot")) return; })() || (() =>'));
  await page.evaluate(([x, y]) => window.__tap && window.__tap(x, y), [x, y]);
  await page.waitForTimeout(180); await el.click(); await page.waitForTimeout(650);
}
async function type(page, sel, text) { await page.locator(sel).first().click(); for (const ch of text) { await page.keyboard.type(ch); await page.waitForTimeout(90); } }
async function go(page, route) { await page.evaluate((r) => { location.hash = r; window.scrollTo(0, 0); }, route); await page.waitForTimeout(900); }
async function smooth(page, dy, ms = 1200) { await page.evaluate(([dy, ms]) => new Promise((res) => { const y0 = scrollY, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + dy * e); k < 1 ? requestAnimationFrame(f) : res(); })(t0); }), [dy, ms]); await page.waitForTimeout(300); }

async function take(browser, base, dev, name, opts, script) {
  const ctx0 = await browser.newContext(opts); const p0 = await ctx0.newPage();
  await p0.goto(base); await p0.waitForTimeout(300);
  await p0.click('#welcome [data-action=load-example]'); await p0.waitForTimeout(300);
  await p0.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.isExample = false; localStorage.setItem(k, JSON.stringify(d)); }, K);
  const state = await ctx0.storageState(); await ctx0.close();
  const ctx = await browser.newContext({ ...opts, storageState: state, recordVideo: { dir: OUT, size: opts.viewport } });
  const page = await ctx.newPage();
  await page.goto(base + '#home'); await page.waitForTimeout(400);
  await page.evaluate(DOT);
  await script(page);
  const v = page.video(); await ctx.close();
  fs.renameSync(await v.path(), path.join(OUT, `${dev}-${name}.webm`));
}

(async () => {
  const server = await serve(APP_DIR);
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const tablet = { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
  const laptop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

  // A: open on home, add a coffee, see the number update
  for (const [dev, o] of [['tablet', tablet], ['phone', phone]]) await take(browser, base, dev, 'A-add-expense', o, async (p) => {
    await p.waitForTimeout(1400);
    await tap(p, 'main [data-action=add-expense]');
    await type(p, '#sheet input[name=amount]', '6.40'); await p.waitForTimeout(300);
    await type(p, '#sheet input[name=note]', 'Latte'); await p.waitForTimeout(400);
    await tap(p, '#sheet button[type=submit]'); await p.waitForTimeout(1800);
  });
  // B: bills, mark one paid
  for (const [dev, o] of [['tablet', tablet], ['phone', phone]]) await take(browser, base, dev, 'B-bill-paid', o, async (p) => {
    await go(p, 'bills'); await p.waitForTimeout(900);
    await smooth(p, 260); await tap(p, 'main .row .check[aria-pressed=false]'); await p.waitForTimeout(1500);
  });
  // C: tour of the sections (laptop + tablet)
  for (const [dev, o] of [['laptop', laptop], ['tablet', tablet]]) await take(browser, base, dev, 'C-tour', o, async (p) => {
    for (const r of ['home', 'paycheck', 'budget', 'savings', 'debt', 'reports']) { await go(p, r); await p.waitForTimeout(1100); await smooth(p, 220, 900); }
    await go(p, 'home'); await p.waitForTimeout(1200);
  });
  // D: phone scroll on home
  await take(browser, base, 'phone', 'D-scroll', phone, async (p) => { await p.waitForTimeout(800); await smooth(p, 700, 2600); await p.waitForTimeout(500); await smooth(p, -700, 1800); await p.waitForTimeout(600); });
  await browser.close(); server.close();
})();
