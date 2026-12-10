/*
 * delivery/app-shots.js — screenshots of the real app (example data) for the listing
 * photos and videos. Each shot also measures where chosen parts of the screen are,
 * so callouts and taps can point at the right place.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');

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

const DEVICES = {
  phone: { viewport: { width: 390, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }
};

// One plan entry per screenshot. marks: name -> CSS selector to measure (first match).
const PLAN = {
  phone: [
    { id: 'welcome', fresh: true },
    { id: 'home', route: 'home', marks: { hero: '.hero-num', perday: '.hero-sub', next: '.mini-list', add: 'main [data-action=add-expense]', nav: '#bottom-nav' } },
    { id: 'add', route: 'home', click: 'main [data-action=add-expense]', fill: [['#sheet input[name=amount]', '6.40'], ['#sheet input[name=note]', 'Coffee with Sam']], marks: { amount: '#sheet input[name=amount]', cats: '#sheet fieldset', save: '#sheet button[type=submit]' } },
    { id: 'added', route: 'home', click: 'main [data-action=add-expense]', fill: [['#sheet input[name=amount]', '6.40'], ['#sheet input[name=note]', 'Coffee with Sam']], submit: '#sheet button[type=submit]', keepToast: true, marks: { toast: '#toast', hero: '.hero-num' } },
    { id: 'bills', route: 'bills', scroll: 'card:text=Next 30 days', marks: { check: 'main .row .check[aria-pressed=false]', subs: 'text=Subscriptions a year' } },
    { id: 'bills-paid', route: 'bills', scroll: 'card:text=Next 30 days', click: 'main .row .check[aria-pressed=false]', marks: { check: 'main .row.is-paid .check >> nth=1' } },
    { id: 'bills-top', route: 'bills', marks: { due: 'text=Due this pay period', subs: 'text=Subscriptions a year' } },
    { id: 'home-next', route: 'home', scroll: 'card:text=Your one next step', marks: { next: '.next-step' } },
    { id: 'calendar', route: 'calendar' },
    { id: 'paycheck', route: 'paycheck' },
    { id: 'budget', route: 'budget', marks: { ltb: 'main .ltb' } },
    { id: 'debt', route: 'debt', marks: { free: 'text=Apr 2030 >> nth=0' } },
    { id: 'savings', route: 'savings', marks: { each: 'text=Each payday >> nth=0', ring: 'text=Safety net >> nth=0' } },
    { id: 'goals', route: 'goals' },
    { id: 'reports', route: 'reports', marks: { words: 'text=In plain words' } },
    { id: 'settings', route: 'settings' },
    { id: 'sage', route: 'home', settings: { theme: 'sage' } },
    { id: 'lavender', route: 'budget', settings: { theme: 'lavender' } },
    { id: 'ocean', route: 'savings', settings: { theme: 'ocean' } },
    { id: 'dark', route: 'home', settings: { theme: 'rose', dark: true } }
  ],
  tablet: [
    { id: 'home', route: 'home' },
    { id: 'calendar', route: 'calendar' }
  ],
  laptop: [
    { id: 'home', route: 'home' },
    { id: 'budget', route: 'budget', marks: { tiles: 'card:text=Money in >> nth=0', tileLeft: 'card:main >> text=Left >> nth=0', envCard: 'card:text=Envelopes >> nth=0', planCard: 'card:text=Plan vs real', notesCard: 'card:text=Notes for December' } },
    { id: 'debt', route: 'debt', marks: { freeTile: 'card:text=Apr 2030 >> nth=0', planCard: 'card:text=Your plan', orderCard: 'card:text=Payoff order', compareCard: 'card:text=Compare >> nth=0' } },
    { id: 'year', route: 'reports', click: 'main [data-action=report-view][data-id=year]', marks: { monthCard: 'card:text=Month by month', wentCard: 'card:text=Where it went', winsCard: 'card:text=Your quiet wins', keptTile: 'card:text=Kept >> nth=0' } },
    { id: 'calendar', route: 'calendar' },
    { id: 'goals', route: 'goals' }
  ]
};

async function capture(browser, base) {
  const out = {};
  const errors = [];
  for (const [dev, opts] of Object.entries(DEVICES)) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(dev + ': ' + e.message));
    await page.goto(base);
    await page.waitForTimeout(300);
    for (const s of PLAN[dev]) {
      if (s.fresh) {
        out[dev + '-' + s.id] = await snap(page, opts, s);
        continue;
      }
      if (!out[dev + '-loaded']) {
        await page.click('#welcome [data-action=load-example]');
        await page.waitForTimeout(300);
        await page.evaluate(() => { // show the app as a buyer sees it, without the "example data" bar
          const k = 'qwm-money-planner-v1';
          const d = JSON.parse(localStorage.getItem(k));
          d.isExample = false;
          localStorage.setItem(k, JSON.stringify(d));
        });
        out[dev + '-loaded'] = true;
      }
      const before = await page.evaluate(() => localStorage.getItem('qwm-money-planner-v1'));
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
      await page.evaluate(() => window.scrollTo(0, 0));
      if (s.click) { await page.click(s.click); await page.waitForTimeout(400); }
      if (s.fill) { for (const [sel, v] of s.fill) await page.fill(sel, v); }
      if (s.submit) { await page.click(s.submit); await page.waitForTimeout(500); }
      if (s.scroll) { // bring a card up to just under the sticky header
        const card = s.scroll.startsWith('card:');
        await page.locator(card ? s.scroll.slice(5) : s.scroll).first().evaluate((el, c) => {
          const t = c ? (el.closest('.tile, .card, section') || el) : el;
          const head = document.querySelector('.topbar, header');
          const top = head ? head.getBoundingClientRect().bottom : 60;
          window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - top - 14);
        }, card);
        await page.waitForTimeout(250);
      }
      out[dev + '-' + s.id] = await snap(page, opts, s);
      // put the data back so every shot starts from the same example
      await page.evaluate((d) => localStorage.setItem('qwm-money-planner-v1', d), before);
    }
    await ctx.close();
  }
  if (errors.length) throw new Error('App errors: ' + errors.join(' | '));
  return out;
}

async function snap(page, opts, s) {
  if (!s.keepToast) await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; });
  await page.waitForTimeout(250);
  const marks = {};
  for (const [name, sel] of Object.entries(s.marks || {})) {
    // "card:<selector>" measures the whole card, tile or section around the match.
    const card = sel.startsWith('card:');
    const loc = page.locator(card ? sel.slice(5) : sel).first();
    marks[name] = await loc.evaluate((el, c) => {
      const t = c ? (el.closest('.tile, .card, section') || el) : el;
      const r = t.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }, card, { timeout: 2000 }).catch(() => null);
  }
  const buf = await page.screenshot();
  return { src: 'data:image/png;base64,' + buf.toString('base64'), w: opts.viewport.width, h: opts.viewport.height, marks };
}

module.exports = { serve, capture, ROOT, APP_DIR: path.join(ROOT, 'app-full') };
