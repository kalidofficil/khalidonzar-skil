/*
 * pinterest/make_week_pins.js: one week of Pinterest pins (2:3) in the QuietWinsMoney colours.
 *
 *   node pinterest/make_week_pins.js          (all pins)
 *   node pinterest/make_week_pins.js 03 07    (only some)
 *
 * Output: pinterest/week-01/01-....jpg (2000 x 3000). Titles, descriptions, boards and links
 * are in pinterest/week-01.md. Value pins (checklists, how-tos) are our own content; product
 * pins reuse the real listing photos. No AI images.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const L = require('../product-3/listing-kit.js');
const { C, K, icon, page, light, blush, sparkle, leaf } = L;

const W = 1000, H = 1500;
const OUT = path.join(__dirname, 'week-01');
const ROOT = path.join(__dirname, '..');
const P1 = (f) => path.join(ROOT, 'money-planner-app', 'listing-photos', f);
const P2 = (f) => path.join(ROOT, 'product-2', 'listing-photos', f);
const P3 = (f) => path.join(ROOT, 'product-3', 'listing-photos', f);
const TINT = [[C.sageSoft, C.sageInk], [C.sand, C.goldInk], [C.lav, C.lavInk], [C.sky, C.skyInk], [C.mint, C.mintInk]];

// ---- Pieces --------------------------------------------------------------------------------
const brand = (y = 52) => `<div class="abs" style="left:0;right:0;top:${y}px;text-align:center;z-index:9">
  <span style="display:inline-flex;align-items:center;gap:14px;font-size:18px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.sageInk}">
  <i style="width:56px;height:1.5px;background:${C.sageInk};opacity:.5"></i><img src="${K.LOGO}" style="width:28px" alt="">QuietWinsMoney<i style="width:56px;height:1.5px;background:${C.sageInk};opacity:.5"></i></span></div>`;
const h1 = (y, html, size = 80) => `<h1 class="abs" style="left:50px;right:50px;top:${y}px;text-align:center;font-size:${size}px;letter-spacing:-2px;line-height:1.04;z-index:9">${html}</h1>`;
const script = (y, txt, size = 104, rot = -3) => `<div class="abs script" style="left:0;right:0;top:${y}px;text-align:center;font-size:${size}px;line-height:1;color:${C.sage};z-index:9;transform:rotate(${rot}deg)">${txt}</div>`;
const sub = (y, txt, size = 27) => `<p class="abs" style="left:80px;right:80px;top:${y}px;text-align:center;font-size:${size}px;line-height:1.4;color:${C.muted};z-index:9">${txt}</p>`;
const cta = (txt, y = 1396) => `<div class="abs" style="left:0;right:0;top:${y}px;text-align:center;z-index:11"><span style="display:inline-flex;align-items:center;gap:12px;background:${C.sage};color:#fff;font-size:24px;font-weight:700;padding:16px 32px;border-radius:99px;box-shadow:0 16px 30px -14px rgba(120,40,70,.6)">${txt}<span style="font-size:26px">→</span></span></div>`;
const chips = (y, items) => `<div class="abs" style="left:30px;right:30px;top:${y}px;display:flex;justify-content:center;flex-wrap:wrap;gap:12px;z-index:11">${items.map(([ic, t], i) => `<span class="chip" style="font-size:21px;padding:10px 17px;background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25)"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:${TINT[i % 5][0]}">${icon(ic, 20, TINT[i % 5][1], 2.2)}</span>${t}</span>`).join('')}</div>`;
// A listing photo shown as a framed card. fx/fy = which part to keep when the box crops it (0..1).
const photo = (src, x, y, w, h, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 5};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}
  padding:10px;border-radius:26px;background:#fff;border:1px solid ${C.line};box-shadow:0 50px 90px -30px rgba(46,31,42,.45),0 12px 24px -12px rgba(46,31,42,.18)">
  <img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${(o.fx ?? 0.5) * 100}% ${(o.fy ?? 0.5) * 100}%;border-radius:17px;display:block"></div>`;
const box = (x, y, w, h, inner, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ''}z-index:${o.z || 6};padding:${o.pad ?? 30}px;border-radius:28px;
  background:${o.bg || '#fff'};border:1.5px solid ${o.border || C.line};box-shadow:0 34px 70px -34px rgba(46,31,42,.38)">${inner}</div>`;
const tick = (col = C.sage, s = 30) => `<span style="flex:none;width:${s}px;height:${s}px;border-radius:9px;border:3px solid ${col};background:#fff"></span>`;
// Checklist in columns: items = [title, hint].
const checklist = (items, cols = 2, gapY = 22, ts = 27, hs = 18) => `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);column-gap:26px;row-gap:${gapY}px">${items.map(([t, h]) =>
  `<div style="display:flex;gap:14px;align-items:flex-start">${tick()}<div><b style="display:block;font-size:${ts}px;line-height:1.15">${t}</b>${h ? `<span style="display:block;font-size:${hs}px;color:${C.muted};margin-top:4px;line-height:1.3">${h}</span>` : ''}</div></div>`).join('')}</div>`;
const numRow = (n, t, h, k = 0, ts = 30) => `<div style="display:flex;gap:20px;align-items:flex-start">
  <span style="flex:none;width:58px;height:58px;border-radius:50%;background:${TINT[k % 5][0]};color:${TINT[k % 5][1]};font-family:Fraunces,serif;font-size:30px;display:grid;place-items:center">${n}</span>
  <div style="padding-top:4px"><b style="display:block;font-size:${ts}px;line-height:1.2">${t}</b>${h ? `<span style="display:block;font-size:20px;color:${C.muted};margin-top:5px;line-height:1.35">${h}</span>` : ''}</div></div>`;
const kicker = (y, txt) => `<div class="abs" style="left:0;right:0;top:${y}px;text-align:center;z-index:9"><span style="display:inline-block;font-size:17px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${C.sageInk};background:#fff;border:1.5px solid ${C.line};padding:9px 18px;border-radius:99px">${txt}</span></div>`;
const money = (n) => '$' + n.toLocaleString('en-US');

// ---- The 14 pins ---------------------------------------------------------------------------
const PINS = [
  // Mon · value: subscriptions checklist -> Set-It-Once
  ['01-subscriptions-to-check', () => light(2) + brand() + kicker(108, 'Before January') +
    h1(170, '12 subscriptions<br>to <em>check</em> this week', 80) +
    sub(368, 'Cancel, pause or keep. Three forgotten $11.99 apps<br>cost about <b style="color:' + C.ink + '">$431 a year</b>.') +
    box(50, 500, 900, null, checklist([
      ['Streaming TV', 'Do you still watch all of them?'], ['Music', 'Family or student plan?'],
      ['Cloud storage', 'Phone and computer'], ['Phone apps', 'Check your app store list'],
      ['Gym or fitness', 'Used it this month?'], ['Food delivery pass', 'Pays off only if you order a lot'],
      ['Meal kits', 'Pause the weeks you are away'], ['Shopping memberships', 'Free shipping clubs'],
      ['News + magazines', 'Digital and print'], ['Gaming', 'Online passes and add-ons'],
      ['Software + AI tools', 'Monthly vs yearly price'], ['Free trials', 'Ones that turned paid']], 2, 44, 30, 20), { pad: 36 }) +
    sparkle(880, 360, 30) + chips(1290, [['repeat', 'Subscription tracker'], ['sheet', 'Google Sheets + Excel']]) + cta('Track them all in one budget')],

  // Mon · product: Set-It-Once hero
  ['02-set-it-once-budget', () => blush() + brand() +
    h1(120, 'Type your bills <em>once</em>.<br>The whole year fills in.', 74) +
    sub(316, 'A 2027 budget spreadsheet for Google Sheets and Excel:<br>monthly budget, bill tracker, debt and savings.') +
    photo(P3('03-dashboard.jpg'), 40, 460, 920, 700, { fx: 0.55, fy: 0.6 }) +
    chips(1210, [['sheet', '29 tabs'], ['chart', '13 charts'], ['repeat', 'Set it once'], ['brain', 'ADHD-friendly']]) +
    cta('The Easy 2027 Budget')],

  // Tue · value: biweekly paycheck -> Cozy Paycheck
  ['03-biweekly-paycheck-budget', () => {
    const pay = (x, title, date, rows) => box(x, 640, 435, null, `
      <div style="font-size:16px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.muted}">${date}</div>
      <div style="font-family:Fraunces,serif;font-size:36px;margin:2px 0 14px">${title} <span style="color:${C.sage}">$1,450</span></div>
      ${rows.map(([n, v, s]) => `<div style="display:flex;justify-content:space-between;font-size:22px;padding:9px 0;border-top:1px solid ${C.line};${s ? `color:${C.mintInk};font-weight:700` : ''}"><span>${n}</span><b>${money(v)}</b></div>`).join('')}
      <div style="display:flex;justify-content:space-between;font-size:24px;padding:12px 14px;margin-top:10px;border-radius:14px;background:${C.mint};color:${C.mintInk};font-weight:700"><span>Left to plan</span><span>$0</span></div>`, { pad: 26 });
    return light(1) + brand() + h1(115, 'How to budget a<br><em>biweekly paycheck</em>', 80) +
      box(50, 330, 900, null, [
        ['List your bills by due date.', 0], ['Give each bill to the paycheck before it is due.', 1],
        ['Plan food, gas, savings and fun.', 2], ['Stop when the paycheck reaches $0.', 3]].map(([t, k], i) =>
        `<div style="display:flex;gap:16px;align-items:center;margin:${i ? 14 : 0}px 0 0"><span style="flex:none;width:44px;height:44px;border-radius:50%;background:${TINT[k][0]};color:${TINT[k][1]};font-family:Fraunces,serif;font-size:24px;display:grid;place-items:center">${i + 1}</span><b style="font-size:25px">${t}</b></div>`).join(''), { pad: 26 }) +
      pay(50, 'Paycheck 1', 'Jan 1 – Jan 14', [['Rent', 1100], ['Phone', 65], ['Groceries', 200], ['Savings', 85, 1]]) +
      pay(515, 'Paycheck 2', 'Jan 15 – Jan 28', [['Car payment', 320], ['Insurance', 140], ['Electric', 110], ['Internet', 60], ['Groceries', 200], ['Gas', 120], ['Fun money', 100], ['Savings', 400, 1]]) +
      `<div class="hand" style="left:60px;top:1060px;width:420px;font-size:36px;transform:rotate(-3deg)">every dollar has a job, one paycheck at a time</div>` +
      cta('Paycheck budget spreadsheet');
  }],

  // Tue · value: sinking funds -> Set-It-Once
  ['04-sinking-funds-list', () => {
    const funds = ['Car repairs', 'Car registration', 'Gifts + holidays', 'Birthdays', 'Vacation', 'Medical + dental', 'Pet care', 'Home repairs',
      'Back to school', 'Clothes + shoes', 'Yearly subscriptions', 'Yearly insurance', 'New phone or laptop', 'Haircuts + self care', 'Emergency fund'];
    return blush() + brand() + h1(115, '15 <em>sinking funds</em><br>to start in 2027', 82) +
      sub(320, 'Save a little each month for the costs that are not monthly.<br>No more “surprise” bills.') +
      `<div class="abs" style="left:50px;right:50px;top:470px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;z-index:6">${funds.map((f, i) =>
        `<span style="display:inline-flex;align-items:center;gap:10px;font-size:26px;font-weight:700;padding:14px 22px;border-radius:99px;background:${TINT[i % 5][0]};color:${TINT[i % 5][1]};border:2px solid #fff;box-shadow:0 12px 24px -14px rgba(46,31,42,.35)"><span style="font-family:Fraunces,serif;opacity:.7">${i + 1}</span>${f}</span>`).join('')}</div>` +
      box(90, 1010, 820, null, `<div style="text-align:center"><div style="font-size:17px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:${C.muted}">The easy math</div>
        <div style="font-family:Fraunces,serif;font-size:46px;margin:8px 0 6px">Yearly cost ÷ 12 = <em style="color:${C.sage}">monthly</em></div>
        <div style="font-size:24px;color:${C.muted}">Gifts $600 a year → save <b style="color:${C.ink}">$50 a month</b></div></div>`) +
      leaf(860, 1250, 110, 18, 0.5) + cta('Savings goals tracker inside');
  }],

  // Wed · value: $1,000 savings challenge, the "viral" version: huge number readable as a
  // thumbnail, a save cue, a half-coloured grid (shows how it works + feels satisfying), progress bar.
  ['05-1000-savings-challenge', () => {
    const amounts = [];
    [[10, 10], [20, 10], [25, 10], [45, 10]].forEach(([v, n]) => { for (let i = 0; i < n; i++) amounts.push(v); });
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = amounts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [amounts[i], amounts[j]] = [amounts[j], amounts[i]]; }
    const col = { 10: TINT[3], 20: TINT[2], 25: TINT[1], 45: TINT[0] };
    const fill = { 10: '#5E9CBF', 20: '#8C76C4', 25: '#D9A54A', 45: '#C8718C' }; // softer brand tints for coloured boxes
    const done = new Set([0, 3, 6, 8, 11, 13, 17, 20, 22, 27, 31]); // boxes already coloured in the example
    const saved = amounts.reduce((t, a, i) => t + (done.has(i) ? a : 0), 0), pct = Math.round(saved / 10);
    const cell = (a, i) => done.has(i)
      ? `<div style="height:62px;border-radius:16px;background:${fill[a]};display:flex;align-items:center;justify-content:center;gap:6px;font-family:Fraunces,serif;font-size:29px;color:#fff;box-shadow:0 8px 16px -8px ${fill[a]}">${icon('check', 22, '#fff', 3)}$${a}</div>`
      : `<div style="height:62px;border-radius:16px;border:3px dashed ${col[a][1]}66;background:#fff;display:grid;place-items:center;font-family:Fraunces,serif;font-size:29px;color:${col[a][1]}">$${a}</div>`;
    return blush() + brand(44) +
      `<div class="abs" style="left:0;right:0;top:96px;text-align:center;z-index:9"><span style="display:inline-flex;align-items:center;gap:10px;font-size:19px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#fff;background:${C.ink};padding:10px 20px;border-radius:99px">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>Save this for January</span></div>` +
      `<div class="abs" style="left:0;right:0;top:146px;text-align:center;font-family:Fraunces,serif;font-weight:600;font-style:italic;font-size:210px;line-height:1;letter-spacing:-6px;color:${C.sage};z-index:8;text-shadow:0 18px 40px rgba(126,53,80,.18)">$1,000</div>` +
      h1(360, 'Savings Challenge', 88) +
      script(448, 'in 2027', 88, -4) +
      box(60, 560, 880, null, `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">${amounts.map(cell).join('')}</div>`, { pad: 26 }) +
      `<div class="hand" style="left:650px;top:500px;width:330px;font-size:34px;transform:rotate(4deg);z-index:12">color one every payday!</div>` +
      box(60, 1222, 880, null, `<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:22px"><b>Saved so far: <span style="color:${C.mintInk}">${money(saved)}</span></b><span style="color:${C.muted}">${pct}% there · 40 boxes = $1,000</span></div>
        <div style="height:18px;border-radius:9px;background:${C.line};margin-top:12px;overflow:hidden"><i style="display:block;height:100%;width:${pct}%;border-radius:9px;background:linear-gradient(90deg,${C.sage},#D27A95)"></i></div>`, { pad: 22 }) +
      sparkle(890, 190, 34) + sparkle(90, 240, 24) + cta('Track your savings in the 2027 budget', 1394);
  }],

  // Wed · product: 13 charts
  ['06-charts-draw-themselves', () => light(3) + brand() +
    h1(118, '13 budget charts<br>that <em>draw themselves</em>', 78) +
    sub(316, 'Type a spend in the Money Log. Your monthly, yearly<br>and savings charts update on their own.') +
    photo(P3('05-charts.jpg'), 40, 460, 920, 700, { fx: 0.5, fy: 0.62 }) +
    chips(1210, [['chart', 'Monthly + yearly'], ['donut', 'Where it went'], ['line', 'Net worth']]) +
    cta('Budget spreadsheet 2027')],

  // Thu · value: snowball vs avalanche -> Money Planner app
  ['07-debt-snowball-vs-avalanche', () => {
    const debts = { store: ['Store card', 400, '12%'], med: ['Medical bill', 900, '0%'], cc: ['Credit card', 3100, '24%'], car: ['Car loan', 6200, '7%'] };
    const col = (x, title, rule, why, order, k) => box(x, 470, 430, null, `
      <div style="font-family:Fraunces,serif;font-size:44px;color:${TINT[k][1]}">${title}</div>
      <div style="font-size:22px;font-weight:700;margin:6px 0 4px">${rule}</div><div style="font-size:19px;color:${C.muted};margin-bottom:18px">${why}</div>
      ${order.map((d, i) => { const [n, b, r] = debts[d]; return `<div style="display:flex;align-items:center;gap:14px;padding:13px 14px;margin-top:10px;border-radius:16px;background:${i ? '#fff' : TINT[k][0]};border:1.5px solid ${i ? C.line : 'transparent'}">
        <span style="flex:none;width:40px;height:40px;border-radius:50%;background:${TINT[k][1]};color:#fff;font-family:Fraunces,serif;font-size:22px;display:grid;place-items:center">${i + 1}</span>
        <div style="flex:1"><b style="font-size:22px;display:block">${n}</b><span style="font-size:17px;color:${C.muted}">${money(b)} · ${r} interest</span></div></div>`; }).join('')}`, { pad: 26 });
    return blush() + brand() + h1(112, 'Debt <em>snowball</em><br>vs debt <em>avalanche</em>', 84) +
      sub(330, 'Same 4 debts, two orders. Which one would you pay first?') +
      col(50, 'Snowball', 'Smallest balance first', 'Quick wins keep you going', ['store', 'med', 'cc', 'car'], 0) +
      col(520, 'Avalanche', 'Highest interest first', 'Usually pays the least interest', ['cc', 'store', 'car', 'med'], 3) +
      box(50, 1040, 900, null, `<div style="font-size:23px;line-height:1.45;text-align:center"><b>Both work the same way:</b> pay the minimum on every debt,<br>then put every extra dollar on debt number 1.</div>`, { pad: 24, bg: C.cream }) +
      chips(1215, [['target', 'Debt payoff tracker'], ['chart', 'Debt-free date']]) + cta('See your debt-free date');
  }],

  // Thu · value: bills to write down -> Set-It-Once
  ['08-bills-to-write-down', () => light(1) + brand() + kicker(108, 'Before January 1') +
    h1(170, 'Write down<br>every <em>bill</em> once', 84) +
    sub(370, 'Then you only check them off. Most people forget<br>2 or 3 from this list.') +
    box(50, 500, 900, null, checklist([
      ['Rent or mortgage'], ['Electric'], ['Water + trash'], ['Gas or heating'], ['Internet'], ['Phone'],
      ['Car payment'], ['Car insurance'], ['Health insurance'], ['Renters or home insurance'], ['Credit card minimums'], ['Student loan'],
      ['Childcare'], ['Gym'], ['Streaming + apps'], ['Yearly fees (car tags, memberships)']].map(([t]) => [t]), 2, 40, 29), { pad: 38 }) +
    chips(1250, [['bell', 'Bill tracker'], ['clock', 'Bill calendar']]) + cta('Type them once, the year fills in')],

  // Fri · value: tips for busy brains -> Money Planner app
  ['09-budget-tips-busy-brains', () => blush() + brand() +
    h1(115, '5 budgeting tips<br>for <em>busy brains</em>', 86) +
    sub(330, 'ADHD-friendly ideas that make a budget easier to keep.') +
    box(50, 440, 900, null, [
      ['Look at one number', 'What is left until payday. Not 40 cells.'],
      ['Set bills once', 'Let repeating bills come back by themselves.'],
      ['Log a spend right away', 'One line, about 10 seconds, while you remember.'],
      ['Keep a fun money line', 'A budget with zero fun breaks by week two.'],
      ['Count small wins', 'Tick each paid bill. Progress you can see.']].map(([t, h], i) => `<div style="margin-top:${i ? 48 : 0}px">${numRow(i + 1, t, h, i, 34)}</div>`).join(''), { pad: 44 }) +
    leaf(70, 1230, 100, -20, 0.5) + sparkle(880, 300, 28) + cta('ADHD-friendly budget planner')],

  // Fri · product: Cozy Paycheck Budget
  ['10-cozy-paycheck-budget', () => light(0) + brand() +
    h1(118, 'Budget by <em>paycheck</em>,<br>not by month', 80) +
    sub(316, 'Every 2027 payday with the bills it has to cover, plus<br>what is safe to spend each day. Sheets + Excel.') +
    photo(P2('01-cover.jpg'), 40, 460, 920, 700, { fx: 0.5, fy: 0.75 }) +
    chips(1210, [['repeat', 'Weekly · biweekly · monthly'], ['brain', 'ADHD-friendly']]) +
    cta('Paycheck budget spreadsheet')],

  // Sat · value: no-spend January -> Cozy Paycheck
  ['11-no-spend-january-rules', () => light(2) + brand() +
    h1(112, '<em>No-spend</em> January:<br>10 simple rules', 84) +
    box(50, 340, 900, null, [
      'Bills, rent, groceries and gas are allowed.', 'Pick 3 “yes” extras before you start.', 'Unsubscribe from store emails.',
      'Remove saved cards from shopping apps.', 'Cook from the pantry first.', 'Wait 48 hours before any extra buy.',
      'Plan free fun: walks, library, movie night.', 'Write down every spend.', 'Move what you saved to savings on Fridays.',
      'Missed a day? Just start again tomorrow.'].map((t, i) => `<div style="display:flex;gap:18px;align-items:center;padding:13px 0;${i ? `border-top:1px solid ${C.line}` : ''}">
        <span style="flex:none;width:46px;height:46px;border-radius:50%;background:${TINT[i % 5][0]};color:${TINT[i % 5][1]};font-family:Fraunces,serif;font-size:23px;display:grid;place-items:center">${i + 1}</span><b style="font-size:26px">${t}</b></div>`).join(''), { pad: 28 }) +
    `<div class="hand" style="left:0;right:0;top:1300px;text-align:center;font-size:38px;transform:rotate(-2deg)">count your no-spend days, not your mistakes</div>` +
    cta('Track no-spend days')],

  // Sat · product: money leaks
  ['12-find-your-money-leaks', () => blush() + brand() +
    h1(118, 'Where did my<br><em>money</em> go?', 92) +
    sub(330, 'See your biggest spending categories, your subscriptions<br>and what they cost you a year.') +
    photo(P3('11-leaks.jpg'), 40, 470, 920, 690, { fx: 0.5, fy: 0.6 }) +
    chips(1210, [['donut', 'Spending tracker'], ['repeat', 'Subscription tracker']]) +
    cta('Find your money leaks')],

  // Sun · value: 50/30/20 on $3,000 -> Set-It-Once
  ['13-50-30-20-budget-example', () => {
    const part = (y, pct, amt, name, ex, k, w) => box(50, y, 900, null, `
      <div style="display:flex;align-items:center;gap:22px">
        <span style="flex:none;width:120px;height:120px;border-radius:30px;background:${TINT[k][0]};color:${TINT[k][1]};font-family:Fraunces,serif;font-size:46px;display:grid;place-items:center">${pct}</span>
        <div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-family:Fraunces,serif;font-size:40px">${name}</b><b style="font-family:Fraunces,serif;font-size:42px;color:${TINT[k][1]}">${amt}</b></div>
        <div style="height:14px;border-radius:7px;background:${C.line};margin:10px 0 10px"><i style="display:block;height:100%;width:${w}%;border-radius:7px;background:${TINT[k][1]}"></i></div>
        <div style="font-size:21px;color:${C.muted}">${ex}</div></div></div>`, { pad: 26 });
    return light(3) + brand() + h1(112, 'The <em>50/30/20</em> budget<br>on a $3,000 month', 80) +
      sub(318, 'A simple starting split. Change it to fit your life.') +
      part(420, '50%', '$1,500', 'Needs', 'Rent, bills, groceries, gas, insurance, minimum payments', 0, 50) +
      part(640, '30%', '$900', 'Wants', 'Eating out, shopping, hobbies, trips, streaming', 1, 30) +
      part(860, '20%', '$600', 'Savings + debt', 'Emergency fund, sinking funds, extra debt payments', 4, 20) +
      `<div class="hand" style="left:80px;right:80px;top:1110px;text-align:center;font-size:38px;transform:rotate(-2deg)">your sheet can do this math for you every month</div>` +
      chips(1250, [['donut', '50/30/20 tab'], ['sheet', 'Google Sheets + Excel']]) + cta('Budget spreadsheet 2027');
  }],

  // Sun · product: bill calendar
  ['14-bill-calendar-2027', () => light(1) + brand() +
    h1(118, 'Every bill on<br><em>its day</em>', 92) +
    sub(330, 'A 2027 bill calendar that fills in from the bills<br>you typed once. Paydays included.') +
    photo(P3('06-calendar.jpg'), 40, 470, 920, 690, { fx: 0.5, fy: 0.6 }) +
    chips(1210, [['bell', 'Bill tracker'], ['clock', 'Bill calendar'], ['repeat', 'Set it once']]) +
    cta('The Easy 2027 Budget')]
];

// ---- Render --------------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const tmp = path.join(__dirname, '.pin.html');
  for (const [name, fn] of PINS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    fs.writeFileSync(tmp, page(W, H, fn()));
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    const png = path.join(OUT, name + '.png');
    await pg.screenshot({ path: png });
    require('child_process').execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').save('${png.replace('.png', '.jpg')}', quality=90, optimize=True)`]);
    fs.unlinkSync(png);
    console.log('  ', name + '.jpg');
  }
  fs.unlinkSync(tmp);
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
