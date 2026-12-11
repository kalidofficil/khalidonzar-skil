/*
 * make_listing_photos.js: the 15 Etsy listing photos for Set-It-Once Budget 2027.
 *
 *   python3 make_shots.py            (first: sharp shots of every tab -> mockup-shots/)
 *   node make_listing_photos.js       (all photos)
 *   node make_listing_photos.js 03 08 (only some)
 *
 * Output: listing-photos/01-cover.jpg ... (3000 x 2250, 4:3).
 * Every screen is a real render of the spreadsheet with its example data (LibreOffice,
 * today = 15 Jan 2027), charts included. Devices, the spreadsheet window and decorations are
 * drawn in CSS (listing-kit.js). No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const L = require('./listing-kit.js');
const { C, S, R, icon, page, light, dark, room, area, crop, card, sheetWin, laptop, tablet, phone, phoneSheet,
  logo, kick, title, stat, chip, pillRow, glow, arrow, note, badge, sparkle, leaf, num, plant, mug, notebooks, contact } = L;

const W = 1500, H = 1125;
const OUT = path.join(__dirname, 'listing-photos');

// ---- Named crops (shot px, 300 dpi) ------------------------------------------------------
const X = {
  dbTop: R(0, 0, 2230, 1395), dbAll: R(0, 0, 2230, 2425),
  dbHero: R(20, 165, 1310, 275), dbCards: R(20, 510, 1310, 290), dbHeroCards: R(20, 165, 1310, 635),
  dbChartIO: R(1372, 168, 836, 490), dbChart60: R(1372, 676, 836, 490), dbChartType: R(1372, 1184, 836, 490),
  dbBottom: R(20, 1868, 2200, 556), dbCatDonut: R(20, 1868, 720, 556), dbGoalsChart: R(752, 1868, 720, 556), dbNW: R(1486, 1868, 726, 556),
  dbComing: R(20, 840, 1310, 440), dbGoals: R(20, 1380, 1310, 290),
  janTop: R(0, 0, 2632, 1480), janTiles: R(30, 365, 2580, 330), janHeroTile: R(30, 365, 1160, 330), janCharts: R(30, 800, 2580, 675),
  janDonut: R(35, 810, 830, 660), janBar: R(905, 810, 830, 660), janLine: R(1775, 810, 835, 660),
  janSummary: R(30, 1515, 1170, 620), janCats: R(1222, 1515, 1400, 885), janBanner: R(30, 220, 2580, 110),
  yrTable: R(20, 300, 1980, 820), yrIO: R(20, 1148, 978, 594), yrStack: R(1008, 1148, 984, 594), yrLine: R(20, 1786, 978, 620), yrCats: R(1008, 1786, 984, 620),
  rec: R(15, 380, 3150, 640), sched: R(15, 300, 2050, 760),
  cal: R(15, 85, 1880, 1110),
  debtBanner: R(20, 205, 2640, 130), debtTable: R(20, 595, 2640, 340), debtPlan: R(20, 1530, 1150, 620), debtChart: R(1300, 1500, 1520, 770),
  goals: R(20, 375, 2620, 390), split: R(20, 560, 3080, 480), splitDonut: R(30, 1290, 1420, 930), subs: R(20, 460, 2320, 390),
  nwChart: R(20, 1630, 1560, 790), acc: R(20, 300, 2200, 620), week: R(15, 80, 1780, 1550)
};

// ---- The photos ----------------------------------------------------------------------
const PHOTOS = [
  // 01 · Cover: desk scene, laptop with the Dashboard, phone with January, tablet with the Year.
  ['01-cover', () => {
    const deskY = 790;
    const lt = laptop(330, 405, 840, (sw, sh) => sheetWin('s-dashboard', R(0, 0, 2230, 0), 0, 0, sw, sh, { chromeless: true, tab: 'Dashboard' }).html, { z: 3 });
    const tb = tablet(40, 520, 400, (sw, sh) => crop('s-year', R(0, 1140, 2000, 1440), 0, 0, sw).html, { z: 2, rot: -4 });
    const ph = phone(1130, 455, 245, phoneSheet('s-jan', [X.janHeroTile, X.janDonut, X.janLine]), { z: 5, rot: 4 });
    return room(W, H, deskY) +
      `<div class="abs" style="left:0;right:0;top:34px;text-align:center;z-index:5"><span style="display:inline-flex;align-items:center;gap:14px;font-size:16px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.sageInk}">
        <i style="width:60px;height:1.5px;background:${C.sageInk};opacity:.45"></i><img src="${L.K.LOGO}" style="width:28px" alt="">Annual + Monthly Budget Spreadsheet<i style="width:60px;height:1.5px;background:${C.sageInk};opacity:.45"></i></span></div>
      <h1 class="abs" style="left:0;right:0;top:78px;text-align:center;font-size:102px;z-index:5;letter-spacing:-3px;line-height:1">The <em>Easy</em> 2027 Budget</h1>
      <div class="abs" style="left:0;right:0;top:204px;text-align:center;z-index:5;font-size:30px;font-weight:600;color:${C.muted};letter-spacing:-.2px">Type your bills <b style="color:${C.ink}">once</b>. The whole year fills in by itself, with charts.</div>
      <div class="abs" style="left:0;right:0;top:262px;display:flex;justify-content:center;gap:12px;z-index:6">
        <span class="chip" style="background:${C.ink};color:#fff;font-size:18px;padding:10px 18px">${icon('sheet', 18, '#fff', 2.2)}Google Sheets + Excel</span>
        <span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:18px;padding:10px 18px">${icon('chart', 18, C.sage, 2.2)}29 tabs · 13 auto charts</span></div>` +
      plant(1335, 880, 0.95) + contact(220, 905, 1030, 60, 0.36) + lt.html + tb.html + contact(1090, 1000, 330, 40, 0.4) + ph.html +
      mug(150, 1000, 0.9) + notebooks(20, 1075, 230) +
      stat(1165, 300, 'Left to spend', '$710', '17 days to go · about $42 a day', { size: 52, rot: 4, col: C.mintInk, z: 8, icon: 'cart' }) +
      stat(40, 330, 'Debt-free', 'Nov 2029', 'snowball or avalanche', { size: 44, rot: -4, z: 8, icon: 'target', col: C.blushInk }) +
      badge(1310, 36, 160, 'Instant', '5', 'files inside', 10) +
      pillRow(1052, [['repeat', 'Set it once', 0], ['chart', 'Charts fill in by themselves', 2], ['brain', 'ADHD-friendly', 1], ['globe', 'Any currency', 3]]);
  }],

  // 02 · Set it once: Recurring -> Calendar -> month.
  ['02-set-it-once', () => {
    const a = card('s-recurring', X.rec, 70, 360, 820, { label: 'Recurring tab', z: 4 });
    const b = card('s-calendar', X.cal, 760, 520, 680, { label: 'Calendar tab', labelBg: C.skyInk, z: 5, rot: 1.5 });
    return light(0) + logo() +
      title(80, 140, 900, '', 'Set it <em>once</em>.<br>The whole year fills in.', '', 74) +
      `<p class="lead abs" style="left:900px;top:150px;width:540px;z-index:5">Type each bill, payday, subscription and savings transfer one time. Every date of 2027 appears on its own.</p>` +
      a.html + b.html + num(48, 330, 1) + num(735, 490, 2, C.skyInk) +
      note(80, 360 + a.h + 40, 600, 'every 2 weeks, monthly, yearly, twice a month…', { rot: -2, size: 36 }) +
      note(860, 520 + b.h + 30, 560, 'each bill lands on its day ✓', { rot: -2, size: 38, col: C.skyInk, align: 'right' }) +
      arrow(640, 330, 860, 470, -0.3) + sparkle(1420, 110, 26) + leaf(1380, 980, 110, 18, 0.5);
  }],

  // 03 · Dashboard (dark): everything at a glance.
  ['03-dashboard', () => {
    const lt = laptop(560, 175, 880, (sw, sh) => sheetWin('s-dashboard', R(0, 0, 2230, 0), 0, 0, sw, sh, { chromeless: true, tab: 'Dashboard' }).html, { z: 3 });
    const win = sheetWin('s-dashboard', R(0, 0, 2230, 0), lt.screen.x, lt.screen.y, lt.screen.w, lt.screen.h, { chromeless: true });
    const hero = win.map(R(20, 165, 1310, 275)), charts = win.map(R(1372, 168, 836, 1500));
    return dark() + logo(80, 62, true) +
      title(80, 190, 440, 'Dashboard tab', 'Your money,<br><em>at a glance</em>.', 'One home screen: what is left, what is coming, and 6 charts.', 66, true) +
      lt.html + glow(hero, C.glow, 4, 10) + glow({ x: charts.x, y: charts.y, w: charts.w, h: Math.min(charts.h, lt.screen.y + lt.screen.h - charts.y - 6) }, '#E9B85A', 4, 10) +
      note(80, 640, 420, 'left to spend this month, in big letters', { col: C.glow, rot: -3, size: 36 }) + arrow(440, 630, hero.x - 10, hero.y + hero.h / 2, -0.25, C.glow, 8) +
      note(1080, 860, 400, 'the charts update every time you type', { col: '#F2D08C', rot: -2, size: 34, align: 'right' }) +
      pillRow(1000, [['cart', 'Left to spend', 0], ['line', 'Next 60 days', 0], ['bell', 'Coming up', 0], ['target', 'Goals', 0], ['donut', 'Where it goes', 0]], true) +
      sparkle(520, 150, 26, C.glow) + sparkle(1440, 1050, 20, '#E9B85A');
  }],

  // 04 · Month tab: 12 monthly dashboards.
  ['04-month', () => {
    const cd = card('s-jan', X.janTop, 250, 300, 1180, { label: 'January tab · one for every month', z: 4 });
    const tiles = cd.map(X.janTiles), charts = cd.map(X.janCharts);
    return light(1) + logo() +
      title(80, 140, 1340, '', '12 monthly <em>dashboards</em>, ready to go.', '', 66) +
      cd.html + glow(tiles, C.gold, 5, 10) + glow(charts, C.sage, 5, 10) +
      note(30, 330, 220, 'left to spend, money in, still to pay, saved', { rot: -4, size: 31, col: C.goldInk }) + arrow(150, 470, tiles.x - 10, tiles.y + 40, 0.25, C.goldInk) +
      note(40, 640, 210, '3 live charts each month', { rot: -4, size: 33 }) + arrow(150, 740, charts.x - 10, charts.y + 140, -0.2) +
      pillRow(1050, [['chart', 'Planned vs actual', 0], ['budget', 'Budget by category', 2], ['calendar', 'Every planned bill', 3], ['roll', 'Leftover rolls over', 1]]);
  }],

  // 05 · Charts showcase (dark): the wow slide.
  ['05-charts', () => {
    const cw = 420, gx = 40, x0 = (W - 3 * cw - 2 * gx) / 2, list = [
      ['s-jan', X.janDonut], ['s-jan', X.janBar], ['s-jan', X.janLine],
      ['s-year', X.yrStack], ['s-dashboard', X.dbNW], ['s-dashboard', X.dbGoalsChart]];
    let h = '';
    list.forEach(([k, r], i) => {
      const c = card(k, r, x0 + (i % 3) * (cw + gx), 330 + Math.floor(i / 3) * 360, cw, { pad: 6, radius: 14, z: 4, rot: [-1.2, 0.8, -0.6, 0.9, -1, 1.1][i] });
      h += c.html;
    });
    return dark() + logo(80, 62, true) +
      title(0, 120, W, '', 'Charts that <em>draw themselves</em>.', 'Type a number. Every chart in the file updates. Nothing to set up.', 70, true, 'center') + h +
      badge(1300, 40, 160, 'Included', '13', 'auto charts', 10) +
      `<div class="abs" style="left:0;right:0;top:1060px;text-align:center;z-index:9;font-size:18px;color:#B9C9BF;font-weight:600;letter-spacing:.3px">Real charts from the file, with its example numbers</div>`;
  }],

  // 06 · Calendar.
  ['06-calendar', () => {
    const cd = card('s-calendar', X.cal, 70, 300, 900, { label: 'Calendar tab', labelBg: C.skyInk, z: 4 });
    const money = cd.map(R(20, 536, 1418, 36));
    return light(3) + logo() +
      title(80, 140, 900, '', 'Every bill on its <em>day</em>.', '', 70) +
      `<p class="lead abs" style="left:1010px;top:300px;width:440px;z-index:5">Paydays, bills, subscriptions and savings in a real month view. Pick any month.</p>` +
      cd.html + glow({ x: money.x + 10, y: money.y, w: money.w - 20, h: money.h }, C.gold, 3, 8) +
      note(1010, 470, 440, '💰 your everyday money at the end of each day', { size: 36, rot: -2, col: C.goldInk }) + arrow(1060, 560, money.x + money.w - 40, money.y + money.h / 2, 0.25, C.goldInk) +
      stat(1030, 680, 'Lowest this month', '$413', 'on Jan 6, so you see it coming', { size: 54, icon: 'bell', col: C.skyInk }) +
      pillRow(1050, [['calendar', 'Up to 3 lines a day + “more”', 3], ['repeat', 'Fills in from Recurring', 0]]);
  }],

  // 07 · Everyday money forecast (dark).
  ['07-forecast', () => {
    const big = card('s-dashboard', X.dbChart60, 560, 230, 860, { z: 4, pad: 8 });
    const acc = card('s-accounts', X.acc, 80, 640, 640, { label: 'Accounts tab', labelBg: C.skyInk, z: 5, rot: -1.5 });
    return dark() + logo(80, 62, true) +
      title(80, 190, 440, 'See ahead', 'See the <em>dip</em> before it happens.', '', 64, true) +
      big.html + acc.html +
      stat(80, 450, 'Lowest in the next 30 days', '$986 · Jan 21', '', { dk: true, size: 46, col: C.glow, icon: 'bell' }) +
      note(900, 230 + big.h + 24, 520, 'every account: today, end of month, end of year', { col: '#F2D08C', size: 34, rot: -2, align: 'right' }) +
      sparkle(1430, 160, 24, C.glow);
  }],

  // 08 · Year.
  ['08-year', () => {
    const t = card('s-year', X.yrTable, 70, 300, 760, { label: 'Year tab', z: 4 });
    const a = card('s-year', X.yrStack, 870, 290, 560, { z: 5, rot: 1.5, pad: 6 });
    const b = card('s-year', X.yrCats, 900, 680, 520, { z: 5, rot: -1.2, pad: 6 });
    return light(2) + logo() +
      title(80, 140, 1300, '', 'Your whole <em>year</em>, one page.', '', 66) +
      t.html + a.html + b.html +
      stat(90, 300 + t.h + 40, 'Left over in 2027', '$11,030', 'if the year goes to plan', { size: 52, icon: 'piggy', col: C.mintInk }) +
      note(420, 330 + t.h + 40, 420, 'every month: income, bills, spending, saved', { size: 34, rot: -2 });
  }],

  // 09 · Debt payoff.
  ['09-debt', () => {
    const t = card('s-debt', X.debtTable, 70, 380, 900, { label: 'Debt Payoff tab', labelBg: C.blushInk, z: 4 });
    const c = card('s-debt', X.debtChart, 760, 560, 680, { z: 5, rot: 1.2, pad: 6 });
    return light(2) + logo() +
      title(80, 140, 800, 'Snowball or avalanche', 'See your <em>debt-free</em> date.', '', 68) +
      stat(1080, 150, 'Debt-free by', 'Nov 2029', '34 months to go · $1,438 less interest', { size: 58, col: C.blushInk, icon: 'target', rot: 3 }) +
      t.html + c.html +
      note(80, 380 + t.h + 40, 560, 'each debt shows the month it’s gone', { size: 38, rot: -2, col: C.blushInk }) +
      note(80, 380 + t.h + 110, 600, 'pay the minimums + a little extra, and it rolls down to the next one ✓', { size: 32, rot: -2 });
  }],

  // 10 · Savings goals + net worth.
  ['10-savings', () => {
    const g = card('s-goals', X.goals, 70, 330, 960, { label: 'Savings Goals tab', labelBg: C.mintInk, z: 4 });
    const ch = card('s-dashboard', X.dbGoalsChart, 120, 330 + g.h + 70, 460, { z: 5, rot: -1.5, pad: 6 });
    const nw = card('s-dashboard', X.dbNW, 640, 330 + g.h + 60, 470, { z: 5, rot: 1.2, pad: 6 });
    return light(0) + logo() +
      title(80, 140, 900, 'Sinking funds + net worth', 'Watch your savings <em>grow</em>.', '', 66) +
      g.html + ch.html + nw.html +
      stat(1120, 360, 'Saved so far', '$1,975', 'toward 4 goals', { size: 56, col: C.mintInk, icon: 'piggy', rot: 3 }) +
      note(1150, 600, 320, 'how much a month to reach each goal on time', { size: 34, rot: -3, col: C.mintInk }) +
      note(1150, 830, 320, 'net worth, month by month, mostly automatic', { size: 34, rot: -3 }) + arrow(1150, 870, 1110, 900, 0.3);
  }],

  // 11 · 50/30/20 + subscriptions.
  ['11-leaks', () => {
    const s = card('s-503020', X.split, 70, 330, 880, { label: '50-30-20 tab', labelBg: C.lavInk, z: 4 });
    const d = card('s-503020', X.splitDonut, 1000, 250, 430, { z: 5, rot: 2, pad: 6 });
    const sb = card('s-subs', X.subs, 70, 330 + s.h + 90, 880, { label: 'Subscriptions tab', labelBg: C.lavInk, z: 4 });
    return light(1) + logo() +
      title(80, 140, 900, '', 'Find the money <em>leaks</em>.', '', 68) +
      s.html + d.html + sb.html +
      note(990, 660, 460, 'needs, wants and savings vs your split: 50/30/20, 60/20/20, 70/20/10 or your own', { size: 31, rot: -2, col: C.lavInk }) +
      stat(1030, 860, 'Subscriptions', '$919 a year', 'mark the ones to cancel', { size: 46, col: C.lavInk, icon: 'card' });
  }],

  // 12 · Two themes.
  ['12-themes', () => {
    const view = R(0, 0, 2632, 0);
    const a = laptop(80, 300, 760, (sw, sh) => sheetWin('s-jan', view, 0, 0, sw, sh, { chromeless: true, tab: 'Jan' }).html, { z: 3 });
    const b = laptop(660, 420, 760, (sw, sh) => sheetWin('n-jan', view, 0, 0, sw, sh, { chromeless: true, tab: 'Jan' }).html, { z: 4 });
    return light(3) + logo() +
      title(0, 120, W, '', '2 calm <em>themes</em>.', 'Same 29 tabs. Light sage, or dark and easy on the eyes. Each with example numbers + a blank copy.', 72, false, 'center') +
      a.html + b.html +
      `<div class="abs" style="left:250px;top:${300 + a.h + 26}px;z-index:9"><span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:20px;padding:10px 18px"><i style="width:18px;height:18px;border-radius:50%;background:${C.sage}"></i>Sage</span></div>
      <div class="abs" style="left:1130px;top:${420 + b.h + 22}px;z-index:9"><span class="chip" style="background:${C.night};color:#fff;font-size:20px;padding:10px 18px"><i style="width:18px;height:18px;border-radius:50%;background:${C.glow}"></i>Night</span></div>`;
  }],

  // 13 · What's inside: 16 of the 29 tabs.
  ['13-whats-inside', () => {
    const tabs = [['s-dashboard', 'Dashboard', 'Home screen + 6 charts'], ['s-setup', 'Setup', 'Accounts, categories, budgets'], ['s-recurring', 'Recurring', 'Set it once'], ['s-schedule', 'Schedule', 'Every date of the year'],
      ['s-log', 'Money Log', 'One line per spend'], ['s-accounts', 'Accounts', 'Today, month end, year end'], ['s-calendar', 'Calendar', 'Bills on their day'], ['s-week', 'This Week', 'Your weekly budget'],
      ['s-jan', 'Jan … Dec', '12 monthly dashboards'], ['s-quarter', 'Quarter', '3 months side by side'], ['s-year', 'Year', 'The year + 4 charts'], ['s-yearcat', 'Year by Category', 'A heat map of the year'],
      ['s-503020', '50-30-20', 'Needs, wants, savings'], ['s-goals', 'Savings Goals', 'Sinking funds'], ['s-debt', 'Debt Payoff', 'Snowball or avalanche'], ['s-networth', 'Net Worth', 'Month by month']];
    const cw = 312, ch = 176, gx = 22, gy = 20, x0 = (W - 4 * cw - 3 * gx) / 2, y0 = 250;
    const h = tabs.map(([k, n, d], i) => {
      const x = x0 + (i % 4) * (cw + gx), y = y0 + Math.floor(i / 4) * (ch + gy);
      const im = crop(k, R(0, 0, S[k].w, S[k].w * 0.42), 8, 8, cw - 16, { z: 1, radius: 8 });
      return `<div class="abs" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;border-radius:16px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.14);overflow:hidden;z-index:4">
        <div style="position:absolute;left:0;top:0;width:${cw}px;height:${ch - 54}px;overflow:hidden">${im.html}</div>
        <div style="position:absolute;left:14px;right:10px;bottom:9px;color:#fff"><b style="font-size:17px;display:block">${String(i + 1).padStart(2, '0')} · ${n}</b><span style="font-size:13.5px;color:#B9C9BF">${d}</span></div></div>`;
    }).join('');
    return dark() + logo(80, 62, true) +
      title(80, 120, 900, '', '29 tabs. All <em>connected</em>.', '', 66, true) +
      `<div class="abs" style="left:1040px;top:140px;z-index:9">${chip('sheet', '40,000+ formulas fill it in', 0, true, 18)}</div>` + h +
      `<div class="abs" style="left:0;right:0;top:1062px;text-align:center;z-index:9;font-size:18px;color:#B9C9BF;font-weight:600">+ Start Here, Subscriptions, and hidden helper tabs that do the math</div>`;
  }],

  // 14 · Made for busy brains: features.
  ['14-busy-brains', () => {
    const F = [['repeat', 'Set it once', 'Type a bill one time. Weekly to yearly, it shows up on every date.', 0],
      ['swap', 'From and to accounts', 'Every line says which account pays and which one gets the money.', 3],
      ['globe', 'Any currency', '$, €, £, MAD, ₹, ¥ and more. Not just for the US.', 2],
      ['edit', 'One-time changes', 'A bill was bigger once? Type the new amount. Type 0 to skip it.', 1],
      ['roll', 'Leftover rolls over', 'Money you did not spend can carry into next month.', 5],
      ['lock', 'No bank login', 'You type what you want. Your numbers stay in your file.', 4]];
    const cw = 400, chh = 200, gx = 26, x0 = 80;
    const h = F.map(([ic, t, d, k], i) => {
      const x = x0 + (i % 2) * (cw + gx), y = 300 + Math.floor(i / 2) * (chh + 22);
      return `<div class="abs card" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;padding:24px;z-index:4">
        <span style="width:50px;height:50px;border-radius:15px;background:${L.TINT[k][0]};display:grid;place-items:center">${icon(ic, 26, L.TINT[k][1], 2)}</span>
        <b style="display:block;font-size:24px;margin-top:16px">${t}</b><span style="display:block;font-size:17.5px;color:${C.muted};margin-top:6px;line-height:1.38">${d}</span></div>`;
    }).join('');
    const ph = phone(1020, 250, 330, phoneSheet('s-jan', [X.janHeroTile, X.janBar, X.janLine]), { z: 5, rot: 3 });
    return light(0) + logo() +
      title(80, 140, 1100, 'ADHD-friendly', 'Simple enough for <em>busy brains</em>.', '', 60) + h + ph.html +
      note(1010, 970, 420, 'one number to check: left to spend', { size: 34, rot: -3 }) + sparkle(1430, 230, 24);
  }],

  // 15 · What you get + 3 steps.
  ['15-what-you-get', () => {
    const pdf = (src, x, y, w, rot, z) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z};transform:rotate(${rot}deg);border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 40px 80px -24px rgba(25,45,35,.45);border:1px solid ${C.line}"><img src="${src}" style="display:block;width:100%"></div>`;
    const files = [['file', 'START-HERE.pdf', 'Your 4 Google Sheets links + tips', 4], ['sheet', 'Sage · example numbers', 'Excel file (.xlsx)', 0], ['sheet', 'Sage · blank', 'Excel file (.xlsx)', 0],
      ['sheet', 'Night · example numbers', 'Excel file (.xlsx)', 3], ['sheet', 'Night · blank', 'Excel file (.xlsx)', 3]];
    const steps = [['Setup', 'Your currency, accounts and budgets.'], ['Recurring', 'Type everything that repeats, once.'], ['Money Log', 'Add a spend in 10 seconds. Done.']];
    return light(3) + logo() +
      title(80, 140, 900, 'Instant download', 'Ready in <em>15 minutes</em>.', '', 68) +
      pdf(path.join(S['s-start'].src, '..', 'start-here-2.png'), 250, 330, 330, 5, 3) + pdf(path.join(S['s-start'].src, '..', 'start-here-1.png'), 90, 300, 360, -3, 4) +
      `<div class="abs card" style="left:560px;top:300px;width:420px;padding:22px 24px;z-index:5">
        <div style="font-size:14px;font-weight:700;letter-spacing:2px;color:${C.muted};margin-bottom:12px">5 FILES ON ETSY</div>` +
      files.map(([ic, t, d, k]) => `<div style="display:grid;grid-template-columns:40px 1fr;gap:12px;align-items:center;margin-bottom:13px"><span style="width:40px;height:40px;border-radius:12px;background:${L.TINT[k][0]};display:grid;place-items:center">${icon(ic, 21, L.TINT[k][1], 2)}</span><div><b style="font-size:18px;display:block">${t}</b><span style="font-size:14.5px;color:${C.muted}">${d}</span></div></div>`).join('') + '</div>' +
      steps.map(([t, d], i) => num(1030, 330 + i * 160, i + 1) + `<div class="abs" style="left:1100px;top:${334 + i * 160}px;width:340px;z-index:5"><b style="font-size:25px;display:block">${t}</b><span style="font-size:18px;color:${C.muted};line-height:1.35">${d}</span></div>`).join('') +
      `<div class="abs" style="left:560px;top:760px;width:420px;z-index:5">${['Google Sheets (free) or Excel 2010+', 'Computer, tablet or phone', 'Pay once: no subscription, no bank login'].map((t) => `<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px"><span style="width:30px;height:30px;border-radius:50%;background:${C.sageSoft};display:grid;place-items:center">${icon('check', 18, C.sageInk, 2.6)}</span><b style="font-size:18px">${t}</b></div>`).join('')}</div>` +
      note(80, 900, 440, 'click a button in the PDF: your own copy opens in Google Sheets', { size: 32, rot: -3 }) + leaf(1360, 950, 120, 15, 0.55);
  }]
];

// ---- Render ------------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const tmp = path.join(__dirname, '.photo.html');
  for (const [name, fn] of PHOTOS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    fs.writeFileSync(tmp, page(W, H, fn()));
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    const png = path.join(OUT, name + '.png');
    await pg.screenshot({ path: png });
    require('child_process').execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').save('${png.replace('.png', '.jpg')}', quality=92, optimize=True)`]);
    fs.unlinkSync(png);
    console.log('  ', name + '.jpg');
  }
  fs.unlinkSync(tmp);
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { X, W, H };
