/*
 * delivery/make-listing-videos.js — makes the listing videos from the real app.
 *
 *   node build.js                        (first)
 *   node delivery/make-listing-videos.js           (both videos)
 *   node delivery/make-listing-videos.js etsy      (only one: etsy | social)
 *
 * Output (no sound, H.264 MP4):
 *   listing-videos/etsy-listing-video.mp4     15 s, 1440 x 1080 (4:3)  -> the Etsy listing video
 *   listing-videos/social-vertical-video.mp4  20 s, 1080 x 1920 (9:16) -> Reels, TikTok, Pinterest
 *
 * Each frame is drawn in the browser (brand-kit.js + real app screenshots), captured,
 * and piped into ffmpeg. Set SHOTS_CACHE=/some/file.json to reuse screenshots.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const { ROOT } = require('./app-shots.js');
const { getShots } = require('./make-listing-photos.js');
const K = require('./brand-kit.js');
const { C, icon, phone, laptop, callout, lines, strip, badge, ring, logo, leaf, coin, sparkle, floor, page } = K;

const OUT = path.join(ROOT, 'listing-videos');
const FPS = 30;

// ---- A tiny keyframe timeline ---------------------------------------------------------
// Every animated thing is a full-canvas layer (or an element with an id). Props:
// o = opacity, x / y = move in px, s = scale, r = rotate in degrees.
class Timeline {
  constructor(W, H) { this.W = W; this.H = H; this.a = {}; }
  add(id, t0, dur, props, ease = 'out') {
    const e = (this.a[id] = this.a[id] || {});
    for (const [p, [from, to]] of Object.entries(props)) (e[p] = e[p] || []).push([t0, t0 + dur, from, to, ease]);
    return this;
  }
  // in / out helpers for whole scenes
  fadeIn(id, t0, dur = 0.35, y = 0) { return this.add(id, t0, dur, y ? { o: [0, 1], y: [y, 0] } : { o: [0, 1] }); }
  fadeOut(id, t0, dur = 0.3) { return this.add(id, t0, dur, { o: [1, 0] }, 'inout'); }
  pop(id, t0, dur = 0.45) { return this.add(id, t0, dur, { o: [0, 1], s: [0.4, 1] }, 'back'); }
  tap(id, t0) { return this.add(id, t0, 0.15, { o: [0, 1] }).add(id, t0, 0.5, { s: [0.5, 1.5] }).add(id, t0 + 0.2, 0.3, { o: [1, 0] }); }
  json() {
    for (const e of Object.values(this.a)) for (const l of Object.values(e)) l.sort((p, q) => p[0] - q[0]);
    return JSON.stringify(this.a);
  }
}
const layer = (id, html, ox, oy) => `<div id="${id}" style="position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:${ox || 0}px ${oy || 0}px;opacity:0">${html}</div>`;
const ripple = (id, p, size = 90) => `<div id="${id}" class="abs" style="left:${p.x - size / 2}px;top:${p.y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:rgba(255,255,255,.35);border:4px solid #fff;box-shadow:0 0 0 4px rgba(163,80,107,.55),0 10px 24px rgba(46,31,42,.3);opacity:0;z-index:9"></div>`;

const RUNTIME = `
const E = { lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
function val(list, t) { if (t < list[0][0]) return list[0][2]; let v = list[0][2];
  for (const [t0, t1, f, to, e] of list) if (t >= t0) v = t >= t1 ? to : f + (to - f) * E[e]((t - t0) / (t1 - t0)); return v; }
const EL = {};
window.render = (t) => { for (const id in ANIM) { const el = EL[id] || (EL[id] = document.getElementById(id)); const a = ANIM[id];
  const g = (p, d) => (a[p] ? val(a[p], t) : d);
  el.style.opacity = g('o', 1); el.style.transform = 'translate(' + g('x', 0) + 'px,' + g('y', 0) + 'px) scale(' + g('s', 1) + ') rotate(' + g('r', 0) + 'deg)'; } };`;

const headHtml = (x, y, w, kick, title, lead, size, align = 'left') =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};z-index:4">
    ${kick ? `<div class="kicker" style="margin-bottom:22px"><i></i>${kick}</div>` : ''}
    <h2 style="font-size:${size}px">${title}</h2>${lead ? `<p class="lead" style="margin-top:18px">${lead}</p>` : ''}</div>`;
const chipHtml = (x, y, txt, ic, bg = C.rose, fg = '#fff', size = 20) =>
  `<div class="abs" style="left:${x}px;top:${y}px;z-index:9"><span class="chip" style="background:${bg};color:${fg};font-size:${size}px;padding:11px 18px;box-shadow:0 14px 30px -10px rgba(126,53,80,.55)">${icon(ic, size + 2, fg, 2.4)}${txt}</span></div>`;
const step = (n, t, s, w = 560) => `<div style="display:grid;grid-template-columns:58px 1fr;gap:18px;align-items:center;width:${w}px">
  <div class="num-badge" style="position:relative;width:58px;height:58px;font-size:28px">${n}</div><div><b style="font-size:27px;display:block">${t}</b><span style="font-size:20px;color:${C.muted}">${s}</span></div></div>`;
const pillRow = (items, size = 20) => items.map(([ic, t, k]) => `<span class="chip" style="background:#fff;border:1.5px solid ${C.line};font-size:${size}px;padding:12px 18px;box-shadow:0 12px 26px -14px rgba(46,31,42,.3)"><span style="display:grid;place-items:center;width:${size + 14}px;height:${size + 14}px;border-radius:11px;background:${K.TINT[k][0]}">${icon(ic, size, K.TINT[k][1], 2.2)}</span>${t}</span>`).join('');

// ---- Etsy video: 15 s, 4:3 ------------------------------------------------------------
function etsyVideo(S) {
  const W = 1500, H = 1125, T = new Timeline(W, H);
  let h = '';

  // 1 · Intro (0 – 3.0)
  {
    const L = laptop(S['laptop-home'], 790, 240, 640);
    const P = phone(S['phone-home'], 690, 345, 270);
    h += layer('s1', [
      layer('s1-logo', logo()),
      layer('s1-head', `<div class="abs" style="left:80px;top:150px;width:640px;z-index:4"><div class="kicker"><i></i>Budget planner app</div>
        <h1 style="font-size:90px;margin-top:26px">Know what’s <em>safe to spend</em>, every day.</h1>
        <p class="lead" style="margin-top:26px;width:560px">A calm, ADHD-friendly money app for your paycheck, bills, debt and savings.</p></div>`),
      layer('s1-lap', floor(760, 650, 760, 90) + L.html),
      layer('s1-ph', floor(660, 880, 340, 70) + P.html),
      layer('s1-badge', badge(1250, 70, 200, 'Try the', 'Free<br>demo', 'before you buy', -10), 1350, 170),
      layer('s1-strip', strip(80, 965, 1340, [['devices', 'Phone + computer', 'One app on every screen'], ['brain', 'ADHD friendly', 'One clear next step'], ['shield', 'Private', 'Your data stays with you'], ['infinity', 'Yours to keep', 'No monthly fees, ever']])),
      layer('s1-deco', sparkle(1210, 300, 34) + sparkle(1460, 330, 22, C.mintInk) + leaf(1380, 760, 130, 18))
    ].join(''));
    T.add('s1', 0, 0.01, { o: [1, 1] }).fadeOut('s1', 2.75);
    T.fadeIn('s1-logo', 0, 0.3).fadeIn('s1-head', 0, 0.5, 30).add('s1-lap', 0, 0.7, { o: [0.2, 1], x: [140, 0] })
      .add('s1-ph', 0.15, 0.7, { o: [0, 1], y: [220, 0] }).pop('s1-badge', 1.0).fadeIn('s1-strip', 0.8, 0.5, 40).fadeIn('s1-deco', 1.1, 0.5);
  }

  // 2 · Add a spend (3.0 – 7.1)
  {
    const x = 840, y = 120, w = 420;
    const P = phone(S['phone-home'], x, y, w, { layers: [['l-add', S['phone-add']], ['l-added', S['phone-added']]] });
    const PA = phone(S['phone-add'], x, y, w), PD = phone(S['phone-added'], x, y, w);
    const hero = PD.pt('hero', 1, 0);
    h += layer('s2', [
      layer('s2-logo', logo(), 0, 0),
      layer('s2-head', headHtml(80, 150, 660, 'Spending tracker', 'Add a spend in <em>three taps</em>.', '', 76)),
      layer('st1', `<div class="abs" style="left:80px;top:500px">${step(1, 'Tap “Add expense”', 'Right on the home screen.')}</div>`),
      layer('st2', `<div class="abs" style="left:80px;top:620px">${step(2, 'Type it, pick a category', '$6.40 · Groceries')}</div>`),
      layer('st3', `<div class="abs" style="left:80px;top:740px">${step(3, 'Done. Numbers update', 'Safe-to-spend drops on its own.')}</div>`),
      layer('s2-ph', floor(820, 990, 460, 80) + P.html + ripple('tp1', P.pt('add', 0.6, 0.5)) + ripple('tp2', PA.pt('cats', 0.5, 0.115))),
      layer('s2-upd', chipHtml(hero.x - 40, hero.y - 64, 'Updated', 'check', C.mintInk), hero.x + 20, hero.y - 40),
      layer('s2-deco', leaf(40, 960, 120, -16) + coin(700, 960, 60, 10) + sparkle(760, 130, 28))
    ].join(''));
    T.fadeIn('s2', 2.95, 0.3).fadeOut('s2', 6.85);
    T.fadeIn('s2-logo', 3.0, 0.3).fadeIn('s2-head', 3.05, 0.5, 30).add('s2-ph', 3.05, 0.6, { o: [0, 1], x: [260, 0] }).fadeIn('s2-deco', 3.3, 0.5);
    T.add('st1', 3.3, 0.3, { o: [0, 1], x: [-30, 0] }).add('st1', 4.05, 0.3, { o: [1, 0.35] });
    T.add('st2', 3.45, 0.3, { o: [0, 0.35], x: [-30, 0] }).add('st2', 4.05, 0.3, { o: [0.35, 1] }).add('st2', 5.4, 0.3, { o: [1, 0.35] });
    T.add('st3', 3.6, 0.3, { o: [0, 0.35], x: [-30, 0] }).add('st3', 5.4, 0.3, { o: [0.35, 1] });
    T.tap('tp1', 3.75).add('l-add', 4.0, 0.35, { o: [0, 1], y: [70, 0] });
    T.tap('tp2', 4.8).add('l-added', 5.3, 0.3, { o: [0, 1] }).pop('s2-upd', 5.65);
  }

  // 3 · Bills (7.1 – 10.0)
  {
    const A = phone(S['phone-bills'], 700, 150, 380, { layers: [['l-paid', S['phone-bills-paid']]] });
    const B = phone(S['phone-calendar'], 1110, 250, 330, { rot: 5 });
    const ck = A.rect('check');
    const c1 = { x: 80, y: 560, w: 540 };
    h += layer('s3', [
      layer('s3-logo', logo()),
      layer('s3-head', headHtml(80, 150, 600, 'Bill tracker + calendar', 'Never miss a <em>due date</em>.', 'Every bill and payday in one calm list.', 76)),
      layer('s3-cal', floor(1090, 960, 360, 70) + B.html),
      layer('s3-ph', floor(680, 980, 420, 80) + A.html + ripple('tp3', { x: ck.x + ck.w / 2, y: ck.y + ck.h / 2 }, 80)),
      layer('s3-ring', ring(ck, 6, 30), ck.x + ck.w / 2, ck.y + ck.h / 2),
      layer('s3-co', callout(c1.x, c1.y, c1.w, 'check', 'Tick it paid', 'One tap. Your numbers update right away.', 1) + lines(W, H, [[c1.x + c1.w - 6, c1.y + 48, ck.x - 6, ck.y + ck.h / 2, -0.15]])),
      layer('s3-co2', callout(80, 700, 540, 'calendar', 'Paydays + due dates', 'See which week is tight before it comes.', 3)),
      layer('s3-deco', coin(1400, 120, 56) + sparkle(640, 140, 28) + leaf(20, 990, 110, -10))
    ].join(''));
    T.fadeIn('s3', 7.0, 0.3).fadeOut('s3', 9.75);
    T.fadeIn('s3-logo', 7.0, 0.3).fadeIn('s3-head', 7.05, 0.5, 30).add('s3-ph', 7.05, 0.6, { o: [0, 1], y: [160, 0] })
      .add('s3-cal', 7.35, 0.7, { o: [0, 1], x: [260, 0], r: [8, 0] }).fadeIn('s3-deco', 7.4, 0.5);
    T.tap('tp3', 7.85).add('l-paid', 8.1, 0.2, { o: [0, 1] }).pop('s3-ring', 8.25).add('s3-co', 8.45, 0.4, { o: [0, 1], x: [-40, 0] }).add('s3-co2', 8.85, 0.4, { o: [0, 1], x: [-40, 0] });
  }

  // 4 · Computer tour (10.0 – 12.8)
  {
    const L = laptop(S['laptop-budget'], 215, 300, 1070, { layers: [['l-debt', S['laptop-debt']], ['l-year', S['laptop-year']]] });
    const LD = laptop(S['laptop-debt'], 215, 300, 1070);
    const rf = LD.rect('freeTile');
    const tab = (id, x, t, ic, k) => layer(id, `<div class="abs" style="left:${x}px;top:200px;z-index:6">${pillRow([[ic, t, k]], 21)}</div>`);
    h += layer('s4', [
      layer('s4-logo', logo()),
      layer('s4-head', headHtml(80, 112, 1340, '', 'Plan it all on the <em>big screen</em>.', '', 60, 'center')),
      tab('tb1', 330, 'Monthly budget', 'budget', 0), tab('tb2', 625, 'Debt payoff', 'debt', 3), tab('tb3', 890, 'Year in review', 'chart', 1),
      layer('s4-lap', floor(150, 1000, 1200, 90) + L.html, 750, 700),
      layer('s4-free', ring(rf, 5, 14) + chipHtml(rf.x - 30, rf.y - 70, 'Debt-free: Apr 2030', 'target'), rf.x + rf.w / 2, rf.y),
      layer('s4-deco', sparkle(1400, 330, 26) + coin(80, 900, 60, -10) + leaf(1380, 960, 110, 12))
    ].join(''));
    T.fadeIn('s4', 9.95, 0.3).fadeOut('s4', 12.55);
    T.fadeIn('s4-logo', 10.0, 0.3).fadeIn('s4-head', 10.0, 0.5, 30).add('s4-lap', 10.05, 0.6, { o: [0, 1], y: [120, 0] }).add('s4-lap', 10.05, 2.7, { s: [0.97, 1.02] }, 'lin').fadeIn('s4-deco', 10.3, 0.5);
    T.add('tb1', 10.3, 0.3, { o: [0, 1], y: [20, 0] }).add('tb1', 10.95, 0.25, { o: [1, 0.4] });
    T.add('tb2', 10.4, 0.3, { o: [0, 0.4], y: [20, 0] }).add('tb2', 10.95, 0.25, { o: [0.4, 1] }).add('tb2', 11.85, 0.25, { o: [1, 0.4] });
    T.add('tb3', 10.5, 0.3, { o: [0, 0.4], y: [20, 0] }).add('tb3', 11.85, 0.25, { o: [0.4, 1] });
    T.add('l-debt', 10.95, 0.3, { o: [0, 1] }).add('l-year', 11.85, 0.3, { o: [0, 1] });
    T.pop('s4-free', 11.25).fadeOut('s4-free', 11.8, 0.2);
  }

  // 5 · End card (12.8 – 15.0)
  {
    const set = [['phone-lavender', 70, 360, 270, -9], ['phone-sage', 320, 310, 300, -5], ['phone-home', 590, 270, 330, 0], ['phone-ocean', 890, 310, 300, 5], ['phone-dark', 1160, 360, 270, 9]];
    const order = [0, 1, 4, 3, 2];
    h += layer('s5', [
      layer('s5-logo', logo()),
      layer('s5-head', headHtml(250, 80, 1000, '', 'Calm money. <em>Quiet wins.</em>', 'Phone + computer · Works offline · No subscription', 70, 'center')),
      ...order.map((i) => { const [k, x, y, w, r] = set[i]; return layer('s5-p' + i, floor(x - 10, y + w * 2.05, w + 20, 60) + phone(S[k], x, y, w, { rot: r, dark: k === 'phone-dark' }).html, x + w / 2, y + 700); }),
      layer('s5-badge', badge(1280, 40, 180, 'Try the', 'Free<br>demo', 'link in the listing', -10), 1370, 130),
      layer('s5-deco', sparkle(160, 200, 26, C.mintInk) + sparkle(1180, 250, 22))
    ].join(''));
    T.fadeIn('s5', 12.75, 0.3);
    T.fadeIn('s5-logo', 12.8, 0.3).fadeIn('s5-head', 12.8, 0.5, 30).fadeIn('s5-deco', 13.2, 0.5);
    [2, 1, 3, 0, 4].forEach((i, n) => T.add('s5-p' + i, 12.95 + n * 0.09, 0.6, { o: [0, 1], y: [380, 0] }));
    T.pop('s5-badge', 13.8);
  }
  return { W, H, dur: 15, html: page(W, H, h, 0), anim: T.json(), outW: 1440, outH: 1080 };
}

// ---- Social video: 20 s, 9:16 -----------------------------------------------------------
function socialVideo(S) {
  const W = 1080, H = 1920, T = new Timeline(W, H);
  let h = '';
  const top = (id, kick, title, lead, size = 84) => layer(id, headHtml(70, 210, 940, kick, title, lead, size, 'center'));
  const brand = (id) => layer(id, `<div class="logo" style="left:50%;top:90px;transform:translateX(-50%);font-size:34px"><img src="${K.LOGO}" style="width:50px;height:50px" alt=""><span>QuietWins<em>Money</em></span></div>`);

  // 1 · Hook (0 – 3.2)
  {
    const P = phone(S['phone-home'], 270, 700, 540);
    h += layer('v1', [brand('v1-logo'),
      top('v1-head', 'Budget planner app', 'Know what’s <em>safe to spend</em>, every day.', '', 96),
      layer('v1-ph', floor(250, 1820, 580, 90) + P.html),
      layer('v1-badge', badge(800, 560, 220, 'Try the', 'Free<br>demo', 'before you buy', 10), 910, 670),
      layer('v1-deco', sparkle(120, 640, 34) + coin(90, 1300, 80, -12) + leaf(880, 1500, 150, 16))].join(''));
    T.add('v1', 0, 0.01, { o: [1, 1] }).fadeOut('v1', 2.95);
    T.fadeIn('v1-logo', 0, 0.4).fadeIn('v1-head', 0.05, 0.6, 40).add('v1-ph', 0.3, 0.9, { o: [0, 1], y: [500, 0] }).pop('v1-badge', 1.1).fadeIn('v1-deco', 1.0, 0.5);
  }

  // 2 · Add a spend (3.2 – 8.0)
  {
    const x = 250, y = 640, w = 580;
    const P = phone(S['phone-home'], x, y, w, { layers: [['v-add', S['phone-add']], ['v-added', S['phone-added']]] });
    const PA = phone(S['phone-add'], x, y, w), PD = phone(S['phone-added'], x, y, w);
    const hero = PD.pt('hero', 1, 0);
    const cap = (id, n, t) => layer(id, `<div class="abs" style="left:70px;top:430px;width:940px;display:flex;justify-content:center;align-items:center;gap:18px;z-index:5"><div class="num-badge" style="position:relative;width:62px;height:62px">${n}</div><b style="font-size:40px">${t}</b></div>`);
    h += layer('v2', [brand('v2-logo'), top('v2-head', '', 'Add a spend in <em>3 taps</em>.', '', 88),
      cap('vc1', 1, 'Tap “Add expense”'), cap('vc2', 2, 'Type it, pick a category'), cap('vc3', 3, 'Done. It updates itself'),
      layer('v2-ph', floor(230, 1810, 620, 90) + P.html + ripple('vt1', P.pt('add', 0.6, 0.5), 120) + ripple('vt2', PA.pt('cats', 0.5, 0.115), 120)),
      layer('v2-upd', chipHtml(hero.x - 130, hero.y - 80, 'Updated', 'check', C.mintInk, '#fff', 26), hero.x, hero.y - 50)].join(''));
    T.fadeIn('v2', 3.15, 0.3).fadeOut('v2', 7.75);
    T.fadeIn('v2-logo', 3.2, 0.3).fadeIn('v2-head', 3.2, 0.5, 30).add('v2-ph', 3.25, 0.6, { o: [0, 1], y: [300, 0] });
    T.fadeIn('vc1', 3.5, 0.3, 20).fadeOut('vc1', 4.45, 0.2).fadeIn('vc2', 4.6, 0.3, 20).fadeOut('vc2', 6.0, 0.2).fadeIn('vc3', 6.15, 0.3, 20);
    T.tap('vt1', 4.1).add('v-add', 4.35, 0.35, { o: [0, 1], y: [90, 0] }).tap('vt2', 5.4).add('v-added', 6.0, 0.3, { o: [0, 1] }).pop('v2-upd', 6.35);
  }

  // 3 · Bills (8.0 – 11.0)
  {
    const A = phone(S['phone-bills'], 250, 640, 580, { layers: [['v-paid', S['phone-bills-paid']]] });
    const ck = A.rect('check');
    h += layer('v3', [brand('v3-logo'), top('v3-head', 'Bill tracker', 'Never miss a <em>due date</em>.', 'Tick a bill paid in one tap.', 84),
      layer('v3-ph', floor(230, 1810, 620, 90) + A.html + ripple('vt3', { x: ck.x + ck.w / 2, y: ck.y + ck.h / 2 }, 110)),
      layer('v3-ring', ring(ck, 8, 40), ck.x + ck.w / 2, ck.y + ck.h / 2)].join(''));
    T.fadeIn('v3', 7.95, 0.3).fadeOut('v3', 10.75);
    T.fadeIn('v3-logo', 8.0, 0.3).fadeIn('v3-head', 8.0, 0.5, 30).add('v3-ph', 8.05, 0.6, { o: [0, 1], y: [300, 0] });
    T.tap('vt3', 8.9).add('v-paid', 9.15, 0.2, { o: [0, 1] }).pop('v3-ring', 9.3);
  }

  // 4 · Computer (11.0 – 14.2)
  {
    const L = laptop(S['laptop-budget'], 60, 760, 960, { layers: [['v-debt', S['laptop-debt']], ['v-year', S['laptop-year']]] });
    const P = phone(S['phone-debt'], 700, 1160, 320);
    const cap = (id, t) => layer(id, `<div class="abs" style="left:70px;top:620px;width:940px;text-align:center;z-index:5">${pillRow([[t[0], t[1], t[2]]], 26)}</div>`);
    h += layer('v4', [brand('v4-logo'), top('v4-head', '', 'Your whole money life, <em>on any screen</em>.', '', 80),
      cap('vb1', ['budget', 'Monthly budget', 0]), cap('vb2', ['debt', 'Debt-free date', 3]), cap('vb3', ['chart', 'Year in review', 1]),
      layer('v4-lap', floor(20, 1420, 1040, 80) + L.html, 540, 1100),
      layer('v4-ph', floor(680, 1850, 360, 60) + P.html),
      layer('v4-deco', sparkle(90, 1500, 30) + coin(120, 1600, 80, -10) + leaf(40, 1250, 120, -14))].join(''));
    T.fadeIn('v4', 10.95, 0.3).fadeOut('v4', 13.95);
    T.fadeIn('v4-logo', 11.0, 0.3).fadeIn('v4-head', 11.0, 0.5, 30).add('v4-lap', 11.05, 0.6, { o: [0, 1], y: [200, 0] }).add('v4-lap', 11.05, 3.0, { s: [0.98, 1.02] }, 'lin')
      .add('v4-ph', 12.0, 0.6, { o: [0, 1], y: [300, 0] }).fadeIn('v4-deco', 11.4, 0.5);
    T.fadeIn('vb1', 11.3, 0.3, 20).fadeOut('vb1', 11.95, 0.2).fadeIn('vb2', 12.1, 0.3, 20).fadeOut('vb2', 13.0, 0.2).fadeIn('vb3', 13.15, 0.3, 20);
    T.add('v-debt', 12.0, 0.3, { o: [0, 1] }).add('v-year', 13.0, 0.3, { o: [0, 1] });
  }

  // 5 · Themes (14.2 – 16.8)
  {
    const set = [['phone-lavender', 0, 860, 320, -10], ['phone-ocean', 760, 860, 320, 10], ['phone-sage', 150, 760, 350, -5], ['phone-dark', 580, 760, 350, 5], ['phone-home', 320, 680, 440, 0]];
    h += layer('v5', [brand('v5-logo'), top('v5-head', '', 'Make it <em>yours</em>.', 'Five calm themes, dark mode, or any colour you like.', 96),
      ...set.map(([k, x, y, w, r], i) => layer('v5-p' + i, phone(S[k], x, y, w, { rot: r, dark: k === 'phone-dark' }).html, x + w / 2, y + 800)),
      layer('v5-floor', floor(60, 1760, 960, 110))].join(''));
    T.fadeIn('v5', 14.15, 0.3).fadeOut('v5', 16.65);
    T.fadeIn('v5-logo', 14.2, 0.3).fadeIn('v5-head', 14.2, 0.5, 30).fadeIn('v5-floor', 14.4, 0.4);
    [4, 2, 3, 0, 1].forEach((i, n) => T.add('v5-p' + i, 14.3 + n * 0.1, 0.6, { o: [0, 1], y: [500, 0] }));
  }

  // 6 · End card (16.8 – 20)
  {
    const P = phone(S['phone-demo'], 300, 900, 480);
    h += layer('v6', [brand('v6-logo'), top('v6-head', 'Free live demo', 'Try it <em>free</em> before you buy.', '', 96),
      layer('v6-url', `<div class="abs card" style="left:90px;top:640px;width:900px;padding:24px 30px;text-align:center;z-index:6"><span style="font-size:20px;color:${C.muted};font-weight:700;letter-spacing:2px;text-transform:uppercase">Link in the listing</span>
        <b style="display:block;font-size:44px;color:${C.roseInk};margin-top:6px;white-space:nowrap">quietwinsmoney-demo.netlify.app</b></div>`),
      layer('v6-pills', `<div class="abs" style="left:40px;top:830px;width:1000px;display:flex;justify-content:center;gap:14px;flex-wrap:wrap;z-index:6">${pillRow([['devices', 'Phone + computer', 0], ['offline', 'Works offline', 1], ['infinity', 'No subscription', 2]], 22)}</div>`),
      layer('v6-ph', floor(280, 1880, 520, 70) + P.html),
      layer('v6-deco', sparkle(100, 1100, 34) + coin(860, 1250, 90, 12) + leaf(60, 1500, 150, -14))].join(''));
    T.fadeIn('v6', 16.75, 0.3);
    T.fadeIn('v6-logo', 16.8, 0.3).fadeIn('v6-head', 16.8, 0.5, 30).pop('v6-url', 17.2, 0.5).fadeIn('v6-pills', 17.5, 0.4, 20).add('v6-ph', 17.1, 0.8, { o: [0, 1], y: [500, 0] }).fadeIn('v6-deco', 17.6, 0.5);
  }
  return { W, H, dur: 20, html: page(W, H, h, 1), anim: T.json(), outW: 1080, outH: 1920 };
}

// ---- Render -------------------------------------------------------------------------------
async function render(browser, v, file, previewDir) {
  const ctx = await browser.newContext({ viewport: { width: v.W, height: v.H }, deviceScaleFactor: v.outW / v.W });
  const pg = await ctx.newPage();
  await pg.setContent(v.html.replace('</body>', `<script>const ANIM = ${v.anim};${RUNTIME}</script></body>`));
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg exited ' + c)) : res())));
  const frames = Math.round(v.dur * FPS);
  for (let i = 0; i < frames; i++) {
    const t = i / FPS;
    await pg.evaluate((tt) => window.render(tt), t);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (previewDir && i % FPS === 0) fs.writeFileSync(path.join(previewDir, path.basename(file, '.mp4') + '-' + String(i / FPS).padStart(2, '0') + 's.jpg'), buf);
  }
  ff.stdin.end();
  await done;
  await ctx.close();
}

(async () => {
  const which = process.argv[2];
  const browser = await chromium.launch();
  const S = await getShots(browser);
  fs.mkdirSync(OUT, { recursive: true });
  const previews = process.env.PREVIEW_DIR;
  if (previews) fs.mkdirSync(previews, { recursive: true });
  if (!which || which === 'etsy') { await render(browser, etsyVideo(S), path.join(OUT, 'etsy-listing-video.mp4'), previews); console.log('  etsy-listing-video.mp4'); }
  if (!which || which === 'social') { await render(browser, socialVideo(S), path.join(OUT, 'social-vertical-video.mp4'), previews); console.log('  social-vertical-video.mp4'); }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
