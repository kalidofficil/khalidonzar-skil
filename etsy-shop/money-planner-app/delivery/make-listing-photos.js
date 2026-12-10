/*
 * delivery/make-listing-photos.js — makes the Etsy listing photos from the real app.
 *
 *   node build.js                       (first)
 *   node delivery/make-listing-photos.js            (all photos)
 *   node delivery/make-listing-photos.js 03 07      (only some)
 *
 * Output: listing-photos/01-cover.jpg ... 14-free-demo.jpg  (3000 x 2250, 4:3)
 * Every screen is a real screenshot of the app with its example data. Device frames,
 * callouts, badges and decorations are drawn in CSS by delivery/brand-kit.js.
 * Set SHOTS_CACHE=/some/file.json to reuse screenshots between runs while designing.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { serve, capture, ROOT, APP_DIR } = require('./app-shots.js');
const K = require('./brand-kit.js');
const D = require('./desk-scene.js');
const { C, icon, phone, laptop, tablet, callout, lines, strip, badge, ring, zoom, logo, leaf, coin, sparkle, arrow, floor, page } = K;

const OUT = path.join(ROOT, 'listing-photos');
const W = 1500, H = 1125;
const DEMO_URL = 'quietwinsmoney-demo.netlify.app';

// Callout card + where its connector line starts. Callout cards are about 96px tall.
function co(x, y, w, ic, title, text, t, side = 'right') {
  const html = callout(x, y, w, ic, title, text, t);
  const a = side === 'right' ? { x: x + w - 6, y: y + 48 } : side === 'left' ? { x: x + 6, y: y + 48 } : side === 'top' ? { x: x + w / 2, y: y + 6 } : { x: x + w / 2, y: y + 90 };
  return { html, a };
}
const link = (c, p, bend) => [c.a.x, c.a.y, p.x, p.y, bend];
// Pin: a point just left (or right) of a part of the screen, in the card's padding, so no text is covered.
const pinL = (D, m, gap = 13) => { const r = D.rect(m); return { x: r.x - gap * (D.sc || 1), y: r.y + r.h / 2 }; };
const pinR = (D, m, gap = 13) => { const r = D.rect(m); return { x: r.x + r.w + gap * (D.sc || 1), y: r.y + r.h / 2 }; };
const clip = (r, max, maxH = 9999) => ({ x: r.x, y: r.y, w: r.w, h: Math.min(r.h, max - r.y - 4, maxH) });
const tap = (p, size = 70) => `<div class="abs" style="left:${p.x - size / 2}px;top:${p.y - size / 2}px;width:${size}px;height:${size}px;z-index:7">
  <i class="abs" style="inset:0;border-radius:50%;background:rgba(255,255,255,.28);border:3px solid rgba(255,255,255,.95);box-shadow:0 0 0 3px rgba(163,80,107,.55),0 8px 20px rgba(46,31,42,.25)"></i></div>`;
const head = (x, y, w, kick, title, lead, size = 74, align = 'left') =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};z-index:4">
    ${kick ? `<div class="kicker" style="margin-bottom:22px"><i></i>${kick}</div>` : ''}
    <h2 style="font-size:${size}px">${title}</h2>
    ${lead ? `<p class="lead" style="margin-top:20px">${lead}</p>` : ''}</div>`;
const pill = (x, y, txt, ic, t = 0, extra = '') =>
  `<div class="abs chip" style="left:${x}px;top:${y}px;background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25);z-index:6;${extra}"><span style="display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:${K.TINT[t][0]}">${icon(ic, 18, K.TINT[t][1], 2.2)}</span>${txt}</div>`;
const checkList = (items) => items.map(([t, s]) => `<div style="display:grid;grid-template-columns:38px 1fr;gap:14px;align-items:start;margin-bottom:20px">
  <span style="width:38px;height:38px;border-radius:50%;background:${C.mint};display:grid;place-items:center">${icon('check', 22, C.mintInk, 2.6)}</span>
  <div><b style="font-size:23px;display:block;line-height:1.25">${t}</b>${s ? `<span style="font-size:18px;color:${C.muted};line-height:1.35;display:block;margin-top:2px">${s}</span>` : ''}</div></div>`).join('');

// ---- The photos ------------------------------------------------------------------
const PHOTOS = [
  ['01-cover', (S) => {
    const deskY = 780;
    const L = laptop(S['laptop-home'], 340, 330, 820, { z: 3 });
    const P = phone(S['phone-home'], 1095, 505, 215, { z: 6, rot: 5 });
    const stat = (x, y, w, ic, k, label, big, sub, rot) => `<div class="abs glass" style="left:${x}px;top:${y}px;width:${w}px;padding:16px 18px;border-radius:22px;transform:rotate(${rot}deg);z-index:7;display:grid;grid-template-columns:50px 1fr;gap:12px;align-items:center">
      <span style="width:50px;height:50px;border-radius:15px;background:${K.TINT[k][0]};display:grid;place-items:center">${icon(ic, 26, K.TINT[k][1], 2.1)}</span>
      <div><span style="display:block;font-size:13px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted}">${label}</span>
      <b style="display:block;font-family:Fraunces,serif;font-size:31px;line-height:1.1;letter-spacing:-.5px;white-space:nowrap">${big}</b><span style="display:block;font-size:14.5px;color:${C.muted}">${sub}</span></div></div>`;
    return D.room(W, H, deskY) +
      `<div class="abs" style="left:0;right:0;top:46px;text-align:center;z-index:5"><span style="display:inline-flex;align-items:center;gap:16px;font-size:17px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.roseInk}">
        <i style="width:70px;height:1.5px;background:${C.roseInk};opacity:.5"></i><img src="${K.LOGO}" style="width:30px" alt="">QuietWinsMoney<i style="width:70px;height:1.5px;background:${C.roseInk};opacity:.5"></i></span></div>
      <h1 class="abs" style="left:0;right:0;top:96px;text-align:center;font-size:82px;z-index:5;letter-spacing:-2px">Know what’s safe to spend,</h1>
      <div class="abs script" style="left:0;right:0;top:168px;text-align:center;font-size:132px;line-height:1;color:${C.rose};z-index:5;transform:rotate(-2deg)">every single day</div>
      <svg class="abs" style="left:560px;top:292px;z-index:5" width="420" height="30" viewBox="0 0 420 30"><path d="M6 20 C 120 4, 280 4, 414 14" stroke="${C.rose}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/></svg>` +
      D.plant(1320, 880, 0.92) +
      D.contact(250, 880, 1000, 60, 0.38) + L.html +
      D.contact(1080, 950, 260, 40, 0.4) + P.html +
      D.mug(150, 960, 0.95) + D.notebooks(20, 1035, 250) +
      stat(190, 455, 262, 'wallet', 0, 'Left until payday', '$1,114.47', 'about $139 a day', -4) +
      stat(1075, 318, 255, 'target', 3, 'Debt-free date', 'Apr 2030', '41 months to go', 4) +
      `<div class="hand" style="left:40px;top:330px;width:250px;transform:rotate(-8deg);z-index:8;font-size:42px">less stress,<br>more quiet wins ♡</div>` +
      `<div class="hand" style="left:1285px;top:222px;width:200px;transform:rotate(7deg);z-index:8;font-size:34px;text-align:center">made for<br>busy brains</div>` +
      badge(1300, 36, 168, 'Try the', 'Free<br>demo', 'before you buy', 10) +
      `<div class="abs" style="left:0;right:0;top:1048px;display:flex;justify-content:center;gap:14px;z-index:9">` +
      [['devices', 'Phone + computer', 0], ['offline', 'Works offline', 1], ['tag', 'Pay once, no subscription', 2], ['lock', 'No bank login', 3]].map(([ic, t, k]) => `<span class="chip glass" style="font-size:19px;padding:11px 18px"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${K.TINT[k][0]}">${icon(ic, 19, K.TINT[k][1], 2.2)}</span>${t}</span>`).join('') + '</div>';
  }],

  ['02-safe-to-spend', (S) => {
    const P = phone(S['phone-home'], 560, 150, 380, { z: 3 });
    const c1 = co(80, 470, 400, 'wallet', 'Left until payday', 'Your real safe-to-spend. It updates the moment you add a spend.', 0, 'right');
    const c2 = co(80, 640, 400, 'clock', 'A daily amount', 'About $139 a day: no more guessing at the checkout.', 1, 'right');
    const c3 = co(1020, 175, 400, 'plus', 'Add a spend in 2 taps', 'The big button is always right there.', 2, 'left');
    const c4 = co(1020, 470, 400, 'bills', 'What’s coming up', 'Next bill and next payday, without digging.', 3, 'left');
    const c5 = co(1020, 800, 400, 'home', 'One tap to everything', 'Spending, Budget, Bills and 9 more tools.', 4, 'left');
    const add = P.rect('add');
    return logo() + head(80, 150, 440, 'Home screen', 'Open it. <em>Know</em> in one second.', '', 66) +
      floor(530, 900, 440, 80) + P.html + ring(add, 5, 26) + c1.html + c2.html + c3.html + c4.html + c5.html +
      lines(W, H, [link(c1, pinL(P, 'hero'), -0.12), link(c2, pinL(P, 'perday'), 0.12), link(c3, { x: add.x + add.w + 5, y: add.y + add.h / 2 }, 0.15), link(c4, pinR(P, 'next'), -0.12), link(c5, P.pt('nav', 0.9, 0.0), 0.12)]) +
      `<div class="hand" style="left:84px;top:860px;width:440px;z-index:6">No spreadsheets.<br>No formulas.<br>Just open it.</div>` +
      leaf(1360, 980, 120, -12) + sparkle(470, 120, 26) + coin(1400, 80, 54, 12) + coin(430, 1000, 60, 8);
  }],

  ['03-add-a-spend', (S) => {
    const xs = [140, 585, 1030], y = 300, w = 330;
    const ps = [phone(S['phone-home'], xs[0], y, w), phone(S['phone-add'], xs[1], y, w), phone(S['phone-added'], xs[2], y, w)];
    const caps = [['Tap “Add expense”', 'From the home screen, any time.'], ['Type it, pick a category', '$6.40, Groceries. That’s it.'], ['Done. Numbers update', 'Your safe-to-spend drops right away.']];
    return logo() + head(250, 120, 1000, '', 'Track a spend in <em>three taps</em>.', 'No receipts to file. No math. Your money left updates on its own.', 66, 'center') +
      ps.map((p, i) => floor(xs[i] - 20, y + p.h - 40, w + 40, 70) + p.html + `<div class="num-badge" style="left:${xs[i] - 24}px;top:${y - 24}px;z-index:8">${i + 1}</div>`).join('') +
      tap(ps[0].pt('add', 0.62, 0.55)) + tap(ps[1].pt('cats', 0.5, 0.115)) +
      arrow(480, 560, 100, 60, 'M5 40 C 35 0, 70 0, 95 30 M78 28 L95 30 L96 12') +
      arrow(925, 560, 100, 60, 'M5 40 C 35 0, 70 0, 95 30 M78 28 L95 30 L96 12') +
      caps.map(([t, s], i) => `<div class="abs card" style="left:${xs[i] - 10}px;top:1020px;width:${w + 20}px;padding:14px 20px;text-align:center;z-index:6"><b style="font-size:21px;display:block">${t}</b><span style="font-size:16px;color:${C.muted}">${s}</span></div>`).join('') +
      `<div class="abs" style="left:${ps[2].pt('hero', 1, 0).x - 10}px;top:${ps[2].pt('hero', 1, 0).y - 46}px;z-index:8" ><span class="chip" style="background:${C.mint};color:${C.mintInk}">${icon('check', 16, C.mintInk, 2.6)}Updated</span></div>` +
      sparkle(1380, 240, 30) + leaf(40, 900, 110, -20);
  }],

  ['04-twelve-tools', (S) => {
    const tools = [['home', 'Safe to spend', 'What’s left until payday'], ['receipt', 'Spending tracker', 'Log a spend in seconds'], ['income', 'Paycheck planner', 'Plan every paycheck'],
      ['budget', 'Monthly budget', 'Envelopes + plan vs real'], ['bills', 'Bill tracker', 'Tick bills off as paid'], ['repeat', 'Subscriptions', 'See the true yearly cost'],
      ['calendar', 'Money calendar', 'Paydays and due dates'], ['debt', 'Debt payoff', 'Snowball or avalanche'], ['piggy', 'Savings goals', 'Sinking funds with rings'],
      ['target', 'Life goals', 'Not started → done'], ['chart', 'Reports', 'Month and year in review'], ['palette', 'Themes + backup', 'Colours, dark mode, backups']];
    const P = phone(S['phone-paycheck'], 1110, 210, 320, { z: 3, rot: 3 });
    const cw = 310, ch = 168, gx = 20, gy = 18, x0 = 80, y0 = 330;
    return logo() + head(80, 150, 1000, '', '12 money tools. <em>One calm app.</em>', '', 64) +
      tools.map(([ic, t, s], i) => {
        const x = x0 + (i % 3) * (cw + gx), y = y0 + Math.floor(i / 3) * (ch + gy), tt = K.TINT[i % 5];
        return `<div class="abs card" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;padding:22px 24px;z-index:3">
          <div style="display:flex;justify-content:space-between;align-items:flex-start"><span style="width:58px;height:58px;border-radius:18px;background:${tt[0]};display:grid;place-items:center">${icon(ic, 30, tt[1], 2)}</span>
          <span style="font-family:Fraunces,serif;font-size:22px;color:#D9C6C0">${String(i + 1).padStart(2, '0')}</span></div>
          <b style="display:block;font-size:24px;margin-top:16px">${t}</b><span style="display:block;font-size:17.5px;color:${C.muted};margin-top:4px">${s}</span></div>`;
      }).join('') +
      floor(1090, 900, 380, 80) + P.html +
      `<div class="hand" style="left:1100px;top:1000px;width:360px;text-align:center;z-index:6">all in one place, no tabs to hunt for</div>` +
      sparkle(1090, 150, 30) + coin(1390, 120, 60, 10);
  }],

  ['05-bills-calendar', (S) => {
    const A = phone(S['phone-bills-paid'], 720, 170, 340, { z: 3 });
    const B = phone(S['phone-calendar'], 1100, 250, 320, { z: 2, rot: 4 });
    const c1 = co(80, 470, 520, 'check', 'Tick it paid', 'One tap marks a bill paid and your numbers update.', 1, 'right');
    const c2 = co(80, 600, 520, 'calendar', 'Paydays + bills on one calendar', 'See which week is tight before it arrives.', 3, 'right');
    const c3 = co(80, 730, 520, 'repeat', 'Subscriptions, added up', 'See what they really cost you in a year.', 2, 'right');
    const ck = A.rect('check');
    return logo() + head(80, 140, 600, 'Bill tracker + calendar', 'Never miss a <em>due date</em> again.', 'Every bill, every payday, in one calm list.', 70) +
      floor(700, 910, 760, 90) + A.html + B.html + ring(ck, 5, 30) + c1.html + c2.html + c3.html +
      lines(W, H, [link(c1, { x: ck.x - 5, y: ck.y + ck.h / 2 }, -0.15)]) +
      `<div class="hand" style="left:84px;top:900px;width:560px;z-index:6">Paid bills get a green tick, so you see what’s done at a glance.</div>` +
      leaf(20, 990, 110, -10) + sparkle(640, 140, 28) + coin(1400, 140, 56);
  }],

  ['06-monthly-budget', (S) => {
    const sh = S['laptop-budget'];
    const L = laptop(sh, 70, 500, 820, { z: 1 });
    const pr = clip(sh.marks.planCard, 900), en = clip(sh.marks.envCard, 900);
    const Z1 = zoom(sh, pr, 960, 130, 470, 'chart', 'Plan vs real', 'Bars show where you’re over, at a glance.', 3);
    const Z2 = zoom(sh, en, 960, 150 + Z1.h + 24, 470, 'wallet', 'Envelopes', 'Give every dollar a job. See what’s left.', 0);
    const r1 = L.rect(pr), r2 = L.rect(en), r3 = L.rect('tiles'), r4 = L.rect('tileLeft');
    const tiles = { x: r3.x, y: r3.y, w: r4.x + r4.w - r3.x, h: r3.h };
    return logo() + head(80, 135, 820, 'Monthly budget', 'A budget that <em>actually adds up</em>.', 'Money in, spent and left at the top. Envelopes, notes, and leftover money that can roll into next month.', 54) +
      floor(30, 1010, 900, 80) + L.html + ring(r1, 3, 10) + ring(r2, 3, 10) + ring(tiles, 3, 10) + Z1.html + Z2.html +
      lines(W, H, [[Z1.left.x, Z1.left.y, r1.x + r1.w + 3, r1.y + r1.h / 2, 0.12], [Z2.left.x, Z2.left.y, r2.x + r2.w * 0.7, r2.y + r2.h + 3, -0.2]]) +
      sparkle(920, 470, 24) + leaf(1400, 1000, 100, 10);
  }],

  ['07-debt-payoff', (S) => {
    const sh = S['laptop-debt'];
    const L = laptop(sh, 70, 500, 820, { z: 1 });
    const pl = clip(sh.marks.planCard, 900), od = clip(sh.marks.orderCard, 900, 300);
    const Z1 = zoom(sh, pl, 960, 130, 470, 'repeat', 'Snowball or avalanche', 'Pick a method. See how your total falls.', 3);
    const Z2 = zoom(sh, od, 960, 150 + Z1.h + 24, 470, 'check', 'A clear payoff order', 'Tap “Paid” each month. Bars fill up.', 1);
    const r1 = L.rect(pl), r2 = L.rect(od), rf = L.rect('freeTile');
    return logo() + head(80, 135, 820, 'Debt payoff planner', 'See your <em>debt-free date</em>.', 'Add your cards and loans once. The plan tells you what to pay first, and the month you’ll be free.', 64) +
      floor(30, 1010, 900, 80) + L.html + ring(r1, 3, 10) + ring(r2, 3, 10) + ring(rf, 4, 12) + Z1.html + Z2.html +
      `<div class="abs" style="left:${rf.x + rf.w / 2 - 210}px;top:405px;z-index:7"><span class="chip" style="background:${C.rose};color:#fff;font-size:19px;padding:10px 16px;box-shadow:0 12px 26px -10px rgba(126,53,80,.6)">${icon('target', 20, '#fff', 2.2)}Your debt-free month</span></div>` +
      lines(W, H, [[Z1.left.x, Z1.left.y, r1.x + r1.w + 3, r1.y + r1.h / 2, 0.15], [Z2.left.x, Z2.left.y, r2.x + r2.w + 3, r2.y + r2.h * 0.6, -0.12], [rf.x + rf.w / 2 - 40, 455, rf.x + rf.w / 2, rf.y - 4, -0.25]]) +
      sparkle(920, 440, 24);
  }],

  ['08-savings-goals', (S) => {
    const A = phone(S['phone-savings'], 640, 170, 350, { z: 3 });
    const B = phone(S['phone-goals'], 1060, 250, 320, { z: 2, rot: 4 });
    return logo() + head(80, 140, 520, 'Savings + goals', 'Watch your savings <em>grow</em>.', '', 70) +
      `<div class="abs" style="left:80px;top:410px;width:500px;z-index:4">${checkList([
        ['Sinking funds with progress rings', 'Holidays, car repairs, a safety net, anything.'],
        ['Know what to save each payday', 'The app works out the amount for each goal.'],
        ['Life goals you can tick off', 'Not started → In progress → Done.'],
        ['Every win counted, quietly', 'No-spend days, bills paid, goals done.']])}</div>` +
      floor(620, 930, 800, 90) + A.html + B.html +
      lines(W, H, [[545, 518, pinL(A, 'each').x, pinL(A, 'each').y, -0.25]]) +
      `<div class="hand" style="left:84px;top:900px;width:480px;z-index:6">Small steps, every payday. They add up.</div>` +
      coin(520, 980, 70, -10) + coin(470, 1040, 52, 12) + leaf(1380, 90, 110, 8) + sparkle(1010, 140, 28);
  }],

  ['09-reports', (S) => {
    const sh = S['laptop-year'];
    const L = laptop(sh, 70, 500, 820, { z: 1 });
    const mo = clip(sh.marks.monthCard, 900, 450), wi = clip(sh.marks.winsCard, 900);
    const Z1 = zoom(sh, mo, 960, 130, 470, 'chart', 'Month by month', 'Money in vs spent, all year.', 1);
    const Z2 = zoom(sh, wi, 960, 150 + Z1.h + 24, 470, 'sparkle', 'Your quiet wins', 'No-spend days, bills paid, goals reached.', 2);
    const r1 = L.rect(mo), r2 = L.rect(wi);
    return logo() + head(80, 135, 820, 'Reports', 'See where your money <em>really goes</em>.', 'Plain-words insights each month, and a full year in review with your totals.', 62) +
      floor(30, 1010, 900, 80) + L.html + ring(r1, 3, 10) + ring(r2, 3, 10) + Z1.html + Z2.html +
      lines(W, H, [[Z1.left.x, Z1.left.y, r1.x + r1.w + 3, r1.y + r1.h * 0.4, 0.12], [Z2.left.x, Z2.left.y, r2.x + r2.w + 3, r2.y + r2.h / 2, -0.12]]) +
      sparkle(920, 470, 24) + leaf(1400, 1000, 100, 10);
  }],

  ['10-adhd-friendly', (S) => {
    const P = phone(S['phone-home-next'], 1040, 160, 380, { z: 3 });
    const pts = [['brain', 'One next step', 'Home always shows the one thing to do now.'], ['tap', 'Two taps to log', 'Fast enough to do it before you forget.'],
      ['wallet', 'Big, clear numbers', 'Safe-to-spend first. Details only when you want them.'], ['undo', 'Undo, no stress', 'Tapped the wrong thing? Undo it.'],
      ['palette', 'Calm, not cluttered', 'Soft colours, plain words, no walls of cells.'], ['sparkle', 'Try it with example data', 'Explore first, set up your own when ready.']];
    const nx = P.rect('next');
    return logo() + head(80, 150, 960, 'Designed for ADHD brains', 'Simple enough for <em>busy brains</em>.', '', 62) +
      pts.map(([ic, t, s], i) => {
        const x = 80 + (i % 2) * 450, y = 330 + Math.floor(i / 2) * 210, tt = K.TINT[i % 5];
        return `<div class="abs" style="left:${x}px;top:${y}px;width:410px;z-index:4"><span style="width:62px;height:62px;border-radius:20px;background:${tt[0]};display:grid;place-items:center;margin-bottom:14px">${icon(ic, 32, tt[1], 2)}</span><b style="font-size:25px;display:block">${t}</b><span style="font-size:18.5px;color:${C.muted};display:block;margin-top:4px;line-height:1.4">${s}</span></div>`;
      }).join('') +
      floor(1010, 960, 440, 80) + P.html + ring(nx, 4, 22) +
      `<div class="hand" style="left:84px;top:990px;width:860px;z-index:6">Less thinking about money. More quiet wins.</div>` +
      sparkle(980, 120, 28) + leaf(1380, 990, 110, 14);
  }],

  ['11-make-it-yours', (S) => {
    const set = [['phone-lavender', 70, 300, 270, -9, 'Lavender', 3], ['phone-sage', 320, 250, 300, -5, 'Sage', 1], ['phone-home', 590, 210, 330, 0, 'Rose', 0], ['phone-ocean', 890, 250, 300, 5, 'Ocean', 4], ['phone-dark', 1160, 300, 270, 9, 'Dark mode', 2]];
    const z = [1, 2, 4, 2, 1];
    return logo() + head(250, 60, 1000, '', 'Make it <em>yours</em>.', 'Five calm colour themes, a dark mode, or pick any colour you like.', 66, 'center') +
      floor(80, 900, 1340, 110) +
      set.map(([k, x, y, w, r], i) => phone(S[k], x, y, w, { rot: r, z: z[i], dark: k === 'phone-dark' }).html).join('') +
      `<div class="abs" style="left:0;right:0;top:1030px;display:flex;justify-content:center;gap:16px;z-index:6">` +
      set.map(([, , , , , n, t]) => `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25)"><i style="width:18px;height:18px;border-radius:50%;background:${n === 'Dark mode' ? '#2A1E24' : K.TINT[t][1]}"></i>${n}</span>`).join('') +
      `<span class="chip" style="background:#fff;border:1.5px dashed ${C.rose};color:${C.roseInk}">${icon('palette', 18, C.roseInk, 2)}Your own colour</span></div>` +
      sparkle(1300, 150, 30) + sparkle(160, 170, 22, C.mintInk);
  }],

  ['12-every-device', (S) => {
    const T = tablet(S['tablet-home'], 80, 370, 620, { z: 1, rot: -2 });
    const L = laptop(S['laptop-calendar'], 760, 340, 660, { z: 1 });
    const P = phone(S['phone-home'], 600, 450, 230, { z: 3 });
    return D.room(W, H, 700) + logo() + head(80, 130, 1340, 'Works everywhere', 'Phone, tablet <em>or computer</em>.', 'iPhone, Android, iPad, Chromebook, Mac, Windows. No app store needed.', 62) +
      D.contact(60, 790, 680, 50, 0.4) + D.contact(700, 790, 780, 50, 0.4) + D.contact(580, 930, 280, 40, 0.45) + T.html + L.html + P.html +
      `<div class="hand" style="left:1180px;top:200px;width:280px;transform:rotate(6deg);z-index:8;text-align:center">your data stays<br>on your device ♡</div>` +
      strip(80, 960, 1340, [['user', 'No account', 'No sign-up, no password'], ['bank', 'No bank login', 'You type what you want'], ['offline', 'Works offline', 'Use it with no signal'], ['shield', 'Private', 'Data stays on your device']]);
  }],

  ['13-what-you-get', (S) => {
    const [start, guide1, guide2] = S.pdf;
    const paper = (src, x, y, w, r, z) => `<img class="abs" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);border-radius:10px;box-shadow:0 30px 60px -20px rgba(46,31,42,.40),0 2px 6px rgba(46,31,42,.08);z-index:${z}">`;
    const P = phone(S['phone-welcome'], 1110, 330, 300, { z: 4 });
    const steps = [['Download from Etsy', 'Open the START HERE PDF.'], ['Tap the link or scan the QR', 'Your app opens in the browser.'], ['Add it to your home screen', 'Now it opens like any other app.']];
    return logo() + head(80, 130, 1340, 'Instant download', 'What you get, and <em>how to start</em>.', '', 66) +
      floor(80, 900, 620, 90) +
      paper(guide2, 330, 330, 360, 6, 1) + paper(guide1, 230, 320, 360, 2, 2) + paper(start, 80, 300, 380, -4, 3) +
      `<div class="abs" style="left:80px;top:830px;width:640px;z-index:5">${checkList([
        ['START HERE guide', 'Your app link + QR code, and 3 easy steps.'],
        ['Illustrated user guide', 'Every screen explained, plus a short FAQ.'],
        ['Offline app file', 'A copy that runs with no internet at all.']])}</div>` +
      steps.map(([t, s], i) => `<div class="abs" style="left:770px;top:${360 + i * 170}px;width:320px;z-index:5"><div class="num-badge" style="position:relative;margin-bottom:12px">${i + 1}</div><b style="font-size:24px;display:block">${t}</b><span style="font-size:18px;color:${C.muted}">${s}</span></div>`).join('') +
      floor(1090, 960, 340, 70) + P.html +
      `<div class="hand" style="left:770px;top:880px;width:320px;z-index:6">Ready to use in about two minutes.</div>` +
      sparkle(1420, 250, 26) + leaf(1390, 960, 110, 12);
  }],

  ['14-free-demo', (S) => {
    const P = phone(S['phone-demo'], 1010, 150, 380, { z: 3 });
    return logo() + `<div class="abs" style="left:80px;top:180px;width:860px;z-index:4">
        <div class="kicker"><i></i>Free live demo</div>
        <h1 style="font-size:96px;margin-top:26px">Try it <em>free</em> before you buy.</h1>
        <p class="lead" style="margin-top:26px;width:760px">Open the demo on your phone or computer, play with the example data, and see if it fits your brain.</p></div>` +
      `<div class="abs card" style="left:80px;top:620px;width:860px;padding:26px 30px;display:grid;grid-template-columns:74px 1fr;gap:22px;align-items:center;z-index:5">
        <span style="width:74px;height:74px;border-radius:22px;background:${C.roseSoft};display:grid;place-items:center">${icon('search', 38, C.roseInk, 2)}</span>
        <div><span style="font-size:18px;color:${C.muted};font-weight:600;letter-spacing:1.5px;text-transform:uppercase">Type this in your browser</span>
        <b style="display:block;font-size:40px;letter-spacing:-.5px;margin-top:4px;color:${C.roseInk};white-space:nowrap">${DEMO_URL}</b></div></div>` +
      `<div class="abs" style="left:80px;top:830px;width:860px;display:flex;gap:16px;flex-wrap:wrap;z-index:5">` +
      [['user', 'No sign-up', 0], ['repeat', '15 free changes', 3], ['lock', 'Nothing is saved', 4]].map(([ic, t, k]) => `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:19px;padding:12px 18px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:${K.TINT[k][0]}">${icon(ic, 20, K.TINT[k][1], 2.2)}</span>${t}</span>`).join('') + `</div>` +
      `<div class="hand" style="left:84px;top:950px;width:820px;z-index:6">Like it? The full version keeps your data and has no limits.</div>` +
      floor(980, 960, 440, 80) + P.html + badge(1300, 830, 170, 'Live', 'Demo', 'free to try', 10) +
      sparkle(960, 140, 28) + coin(940, 900, 66, -10);
  }]
];

// ---- Build ---------------------------------------------------------------------------
async function demoShot(browser) {
  const server = await serve(path.join(ROOT, 'app-demo'));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.goto('http://127.0.0.1:' + server.address().port + '/');
  await pg.evaluate(() => localStorage.setItem('qwm-money-demo-welcomed', '1'));
  await pg.reload();
  await pg.waitForTimeout(500);
  await pg.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; const d = document.querySelector('dialog[open]'); if (d) d.close(); });
  await pg.waitForTimeout(200);
  const buf = await pg.screenshot();
  await ctx.close();
  server.close();
  return { src: 'data:image/png;base64,' + buf.toString('base64'), w: 390, h: 800, marks: {} };
}

function pdfPages() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qwm-pdf-'));
  const one = (pdf, pageNo, name) => {
    execFileSync('pdftoppm', ['-png', '-r', '110', '-f', String(pageNo), '-l', String(pageNo), '-singlefile', path.join(ROOT, 'release', pdf), path.join(tmp, name)]);
    return 'data:image/png;base64,' + fs.readFileSync(path.join(tmp, name + '.png')).toString('base64');
  };
  const out = [one('START-HERE.pdf', 1, 'start'), one('Money-Planner-User-Guide.pdf', 1, 'g1'), one('Money-Planner-User-Guide.pdf', 2, 'g2')];
  fs.rmSync(tmp, { recursive: true, force: true });
  return out;
}

async function getShots(browser) {
  const cache = process.env.SHOTS_CACHE;
  if (cache && fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, 'utf8'));
  const server = await serve(APP_DIR);
  const S = await capture(browser, 'http://127.0.0.1:' + server.address().port + '/');
  server.close();
  S['phone-demo'] = await demoShot(browser);
  if (cache) fs.writeFileSync(cache, JSON.stringify(S));
  return S;
}

module.exports = { getShots };

if (require.main === module) (async () => {
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const S = await getShots(browser);
  S.pdf = pdfPages();

  fs.mkdirSync(OUT, { recursive: true });
  if (!only.length) for (const f of fs.readdirSync(OUT)) if (f.endsWith('.jpg')) fs.unlinkSync(path.join(OUT, f));
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  for (const [name, make] of PHOTOS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await pg.setContent(page(W, H, make(S), PHOTOS.findIndex((p) => p[0] === name)));
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('  ' + name + '.jpg');
  }
  await browser.close();
  console.log('Listing photos written to listing-photos/ (3000 x 2250).');
})().catch((e) => { console.error(e); process.exit(1); });
