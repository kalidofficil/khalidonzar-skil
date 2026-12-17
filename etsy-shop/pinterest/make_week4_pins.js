// Week 4 Pinterest pins: 15 designs from the 2027 research Top 15 (research-2027/).
// Real product renders only, built in code. Run: node pinterest/make_week4_pins.js [name-prefix]
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const SHOP = path.join(__dirname, '..');
const M12 = require(path.join(SHOP, '12-month-savings/make_photos.js'));
const { cards } = require(path.join(SHOP, '12-month-savings/build.js'));
const OUT = path.join(__dirname, 'week-04');
const W = 1000, H = 1500;

const b64 = (f) => fs.readFileSync(path.join(SHOP, f)).toString('base64');
const src = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${b64(f)}`;
const NUN = 'adhd-budget-app/src/fonts/';
const CSS = M12.CSS + `
@font-face{font-family:Nunito;font-weight:600;src:url(data:font/woff2;base64,${b64(NUN + 'nunito-latin-600-normal.woff2')}) format('woff2')}
@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(NUN + 'nunito-latin-800-normal.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito}`;
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
const SHINE = '<div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.2),transparent 34%);pointer-events:none"></div>';


// ---------- devices ----------
const shadowUnder = (x, y, w, c = 'rgba(40,20,30,.35)') => `<div style="${abs(x + w * .06, y, `width:${w * .88}px;height:${w * .07}px;border-radius:50%;background:radial-gradient(closest-side,${c},transparent);filter:blur(12px);z-index:3`)}"></div>`;
function tablet(f, x, y, w, { rot = 0, z = 6, pos = '50% 0', light = false } = {}) {
  const bz = w * .032, sh = (w - bz * 2) * .75, h = sh + bz * 2;
  const body = light ? 'linear-gradient(150deg,#F2EEF0,#CFC8CD 40%,#F7F4F5)' : 'linear-gradient(150deg,#4C4750,#18151A 28%,#111012 64%,#3F3A42)';
  return shadowUnder(x, y + h - w * .035, w) + `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .045}px;background:${body};box-shadow:0 0 0 2px rgba(255,255,255,.35) inset,0 50px 70px -36px rgba(0,0,0,.55)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .016}px;overflow:hidden;background:#fff`)}"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div></div>`;
}
function laptop(f, x, y, w, { z = 6, pos = '50% 0' } = {}) {
  const sh = w * .625, bz = w * .022;
  return shadowUnder(x - w * .04, y + sh + w * .005, w * 1.08) + `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * .028}px ${w * .028}px 5px 5px;background:linear-gradient(160deg,#34303A,#121014);box-shadow:0 0 0 2px rgba(255,255,255,.3) inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:4px;overflow:hidden;background:#fff`)}"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">${SHINE}</div></div>
    <div style="position:relative;margin-left:${-w * .07}px;width:${w * 1.14}px;height:${w * .034}px;border-radius:0 0 ${w * .04}px ${w * .04}px;background:linear-gradient(180deg,#F4F1F2,#D3CDD1 55%,#A39CA2)"></div></div>`;
}
function phone(f, x, y, w, { z = 8, rot = 0, pos = '50% 0' } = {}) {
  const bz = w * .05, sh = (w - bz * 2) * 2.05, h = sh + bz * 2;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .16}px;background:linear-gradient(150deg,#55505A,#161318 30%,#0F0D10 70%,#47424A);box-shadow:0 0 0 2px rgba(255,255,255,.4) inset,0 40px 60px -24px rgba(0,0,0,.55)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .12}px;overflow:hidden;background:#fff`)}"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${SHINE}</div>
    <div style="${abs(w / 2 - w * .14, bz + 7, `width:${w * .28}px;height:${w * .075}px;border-radius:99px;background:#0B0A0C`)}"></div></div>`;
}
const pencil = (x, y, rot, z = 9, len = 420) => `<div style="${abs(x, y, `width:20px;height:${len}px;z-index:${z};transform:rotate(${rot}deg);transform-origin:50% 100%;border-radius:10px 10px 4px 4px;background:linear-gradient(90deg,#E9E5E8,#FFFFFF 45%,#CFC9CD);box-shadow:8px 18px 26px -10px rgba(0,0,0,.4)`)}"><div style="${abs(0, len, 'width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:30px solid #D8D2D6')}"></div></div>`;
const paper = (f, x, y, w, { rot = 0, z = 6, crop } = {}) => `<div style="${abs(x, y, `width:${w}px;${crop ? `height:${crop}px;` : ''}z-index:${z};transform:rotate(${rot}deg);border-radius:6px;overflow:hidden;background:#fff;box-shadow:0 3px 4px rgba(40,20,30,.12),0 26px 46px rgba(40,20,30,.24)`)}"><img src="${src(f)}" style="width:100%;display:block"></div>`;
const shot = (f, x, y, w, h, { pos = '50% 0', r = 18, z = 6, rot = 0, border = '' } = {}) => `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};border-radius:${r}px;overflow:hidden;transform:rotate(${rot}deg);${border};box-shadow:0 26px 50px -20px rgba(40,20,30,.4)`)}"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}"></div>`;
const card = (set, i, x, y, w, o = {}) => M12.place(cards(set)[i], x, y, w, o);

// ---------- type ----------
const txt = (x, y, w, html, st) => `<div style="${abs(x, y, `width:${w}px;z-index:30;${st}`)}">${html}</div>`;
const center = (y, html, st) => txt(0, y, W, html, `text-align:center;${st}`);
const cta = (y, t, bg, fg = '#fff', px = 27) => center(y, `<span style="display:inline-block;padding:${px * .62}px ${px * 1.35}px;border-radius:99px;background:${bg};color:${fg};font:800 ${px}px Nunito;letter-spacing:.02em;box-shadow:0 16px 30px -14px rgba(0,0,0,.45)">${t}</span>`, '');
const brand = (c, y = 1446) => center(y, 'QuietWins<em>Money</em>', `font:600 24px Fraunces;color:${c};opacity:.85`);
const kicker = (y, t, c) => center(y, t, `font:800 19px Nunito;letter-spacing:.3em;text-transform:uppercase;color:${c}`);
const chip = (t, bg, fg) => `<span style="display:inline-block;padding:11px 20px;margin:6px;border-radius:99px;background:${bg};color:${fg};font:800 19px Nunito;letter-spacing:.03em">${t}</span>`;
const dots = (c, s = 30) => `background-image:radial-gradient(${c} 1.6px,transparent 1.8px);background-size:${s}px ${s}px`;
const tick = (c) => `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 13 9.5 18 20 6" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;


// ---------- week 4 assets (real renders: planner/journal PDF pages, app and spreadsheet shots) ----------
const S = 'pinterest/week-04/src/';
const B4 = {
  plYear: S + 'pl-blush-3-003.jpg', plGoals: S + 'pl-blush-4-004.jpg', plDay: S + 'pl-blush-7-007.jpg', plToday: S + 'pl-blush-304-304.jpg',
  plDump: S + 'pl-blush-305-305.jpg', plDop: S + 'pl-blush-307-307.jpg', plReset: S + 'pl-blush-309-309.jpg', plHabit: S + 'pl-blush-311-311.jpg',
  plGoal: S + 'pl-blush-326-326.jpg', plNightYear: S + 'pl-night-3-003.jpg', plNightDay: S + 'pl-night-7-007.jpg', plUndated: S + 'pl-und-7-007.jpg',
  rjYear: S + 'rj-3-003.jpg', rjShelf: S + 'rj-4-004.jpg', rjMonth: S + 'rj-106-106.jpg', rjReview: S + 'rj-118-118.jpg', rjChallenge: S + 'rj-243-243.jpg',
  rjGoal: S + 'rj-244-244.jpg', rjTbr: S + 'rj-246-246.jpg', rjSeries: S + 'rj-248-248.jpg', rjQuotes: S + 'rj-250-250.jpg', rjWrap: S + 'rj-253-253.jpg',
  mpHome: S + 'mp-home.png', mpBills: S + 'mp-bills.png', mpPay: S + 'mp-paycheck.png', mpCal: S + 'mp-calendar.png', mpSave: S + 'mp-savings.png', mpDebt: S + 'mp-debt.png',
  dDebts: 'debt-payoff-spreadsheet/mockup-shots/s-debts.png', dCompare: 'debt-payoff-spreadsheet/mockup-shots/s-compare.png', dDash: 'debt-payoff-spreadsheet/mockup-shots/s-dashboard.png',
  dNightDash: 'debt-payoff-spreadsheet/mockup-shots/n-dashboard.png', dNightTrack: 'debt-payoff-spreadsheet/mockup-shots/n-tracker.png',
  bRec: 'product-3/mockup-shots/s-recurring.png', bCal: 'product-3/mockup-shots/s-calendar.png', bDash: 'product-3/mockup-shots/s-dashboard.png', bNight: 'product-3/mockup-shots/n-dashboard.png',
  btDash: 'book-tracker/mockup-shots/b-dashboard.png', btTbr: 'book-tracker/mockup-shots/b-tbr.png', btSeries: 'book-tracker/mockup-shots/b-series.png', btWrap: 'book-tracker/mockup-shots/b-wrapped.png',
  sv: (n) => `savings-challenge-bundle/shots/L-${String(n).padStart(2, '0')}.png`,
};
const num = (n, bg, fg, s = 64) => `<div style="flex:none;width:${s}px;height:${s}px;border-radius:50%;background:${bg};color:${fg};font:700 ${s * .52}px/${s}px Fredoka;text-align:center">${n}</div>`;
const label = (t, c) => `<div style="font:800 17px Nunito;letter-spacing:.16em;text-transform:uppercase;color:${c}">${t}</div>`;

const PINS = {
  // 1 · how-to steps · blush editorial
  '01-debt-free-date-3-steps': () => {
    const st = [['List your debts', 'balance, rate and minimum, once', B4.dDebts, '0 0'], ['Pick a method', 'snowball, avalanche and 2 more, side by side', B4.dCompare, '0 0'], ['See your date', 'the dashboard shows your debt-free month', B4.dDash, '0 0']];
    return `<div style="position:absolute;inset:0;background:#FFF5F7"></div><div style="${abs(0, 0, `width:${W}px;height:430px;background:#4A1631`)}"></div>
    ${kicker(70, 'Debt-free 2027', '#F3B6CE')}
    ${center(112, '3 steps to see your<br><em style="color:#F7A8C8">debt-free date</em>', 'font:600 82px/1.02 Fraunces;letter-spacing:-.03em;color:#fff')}
    ${st.map(([a, b, f, pos], i) => `<div style="${abs(60, 470 + i * 285, 'width:880px;height:255px;z-index:10;background:#fff;border-radius:30px;box-shadow:0 22px 40px -24px rgba(74,22,49,.45);display:flex;align-items:center;gap:26px;padding:0 26px')}">
      ${num(i + 1, '#B03F78', '#fff', 70)}<div style="flex:1"><div style="font:600 40px Fraunces;color:#4A1631;letter-spacing:-.02em">${a}</div><div style="font:600 23px/1.3 Nunito;color:#8A5F73;margin-top:6px">${b}</div></div>
      <div style="flex:none;width:330px;height:205px;border-radius:16px;overflow:hidden;box-shadow:0 0 0 2px #F3D6E2"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}"></div></div>`).join('')}
    ${center(1330, 'Google Sheets & Excel · blush + night themes', 'font:700 24px Nunito;color:#8A5F73')}
    ${cta(1375, 'Get the debt payoff spreadsheet →', '#4A1631', '#fff', 25)}`;
  },

  // 2 · numbered grid of 10 real spreads · cream collage
  '02-10-reading-journal-spreads': () => {
    const P = [[B4.rjYear, 'My reading year'], [B4.rjShelf, 'Bookshelf'], [B4.rjMonth, 'Reading month'], [B4.rjReview, 'Book review'], [B4.rjChallenge, '50 prompts'],
      [B4.rjGoal, 'Goal + bingo'], [B4.rjTbr, 'TBR list'], [B4.rjSeries, 'Series + genres'], [B4.rjQuotes, 'Favourite quotes'], [B4.rjWrap, 'Year wrap-up']];
    return `<div style="position:absolute;inset:0;background:#F8EFE7"></div><div style="position:absolute;inset:0;${dots('#EBDCCF', 28)}"></div>
    ${center(54, '10 reading journal', 'font:600 72px Fraunces;letter-spacing:-.03em;color:#5B2A3C')}
    ${center(134, 'spreads to start 2027', 'font:400 80px Hand;color:#C25B7B')}
    <div style="${abs(50, 270, 'width:900px;z-index:10;display:grid;grid-template-columns:1fr 1fr;gap:18px 22px')}">${P.map(([f, t], i) => `<div style="background:#fff;border-radius:14px;padding:10px;box-shadow:0 16px 28px -18px rgba(70,30,40,.5)">
      <div style="height:${140}px;overflow:hidden;border-radius:8px"><img src="${src(f)}" style="width:100%;display:block;object-fit:cover"></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:8px">${num(i + 1, '#C25B7B', '#fff', 34)}<span style="font:800 21px Nunito;color:#5B2A3C">${t}</span></div></div>`).join('')}</div>
    ${cta(1355, 'All 10 in one GoodNotes journal →', '#5B2A3C', '#fff', 25)}${brand('#5B2A3C', 1448)}`;
  },

  // 3 · setup guide · lilac productivity
  '03-adhd-planner-setup': () => {
    const st = [['Empty your head', 'brain dump first, sort later'], ['Pick the one thing', 'only one, at the top of the page'], ['Choose your top 3', 'everything else can wait'], ['Block the time', 'put the 3 into real hours']];
    return `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#F1EAFB,#FFF4F7)"></div>
    ${kicker(70, 'ADHD-friendly planning', '#7A4FB5')}
    ${center(110, 'How we set up<br>a planner page', 'font:600 88px/1 Fraunces;letter-spacing:-.035em;color:#2E2142')}
    ${center(316, 'in 4 small steps, every morning', 'font:400 46px Hand;color:#B0507A')}
    ${tablet(B4.plDay, 70, 400, 860, { rot: -2, light: true })}
    <div style="${abs(60, 1030, 'width:880px;z-index:20;display:grid;grid-template-columns:1fr 1fr;gap:14px')}">${st.map(([a, b], i) => `<div style="display:flex;gap:16px;align-items:center;background:#fff;border-radius:24px;padding:16px 18px;box-shadow:0 16px 30px -22px rgba(60,30,90,.5)">
      ${num(i + 1, '#7A4FB5', '#fff', 54)}<div><div style="font:800 24px Nunito;color:#2E2142">${a}</div><div style="font:600 19px Nunito;color:#7B6B8C">${b}</div></div></div>`).join('')}</div>
    ${cta(1305, 'See the 2027 ADHD planner →', '#2E2142')}${brand('#2E2142', 1432)}`;
  },

  // 4 · product tour · dark luxe
  '04-2027-digital-planner-tour': () => `<div style="position:absolute;inset:0;background:radial-gradient(110% 70% at 50% 20%,#4A2147,#1D0F1E)"></div>
    ${kicker(76, 'GoodNotes · Notability · any PDF app', '#E9B7D3')}
    ${center(118, '2027 Digital<br>Planner', 'font:600 122px/.94 Fraunces;letter-spacing:-.04em;color:#FFF1F7')}
    ${center(372, 'a tour of what is inside', 'font:400 52px Hand;color:#F4A7C9')}
    ${tablet(B4.plNightYear, 70, 470, 640, { rot: -4 })}${tablet(B4.plDay, 330, 760, 610, { rot: 3, light: true })}
    <div style="${abs(60, 1225, 'width:880px;z-index:20;display:flex;flex-wrap:wrap;justify-content:center')}">${[chip('2027 dated + undated', '#F4A7C9', '#3A1236'), chip('5 colours incl. dark', '#fff', '#3A1236'), chip('343 pages', '#7A3A75', '#fff'), chip('Monday or Sunday start', '#fff', '#3A1236')].join('')}</div>
    ${cta(1345, 'Take the full tour →', '#F4A7C9', '#3A1236', 25)}${brand('#E9B7D3', 1445)}`,

  // 5 · type once → see the year · sage flow
  '05-budget-template-set-once': () => `<div style="position:absolute;inset:0;background:#F2F6F1"></div>
    ${kicker(70, 'Budget template 2027', '#2F7D5B')}
    ${center(110, 'Type each bill once.<br><em style="color:#2F7D5B">See the whole year.</em>', 'font:600 72px/1.05 Fraunces;letter-spacing:-.03em;color:#173A2C')}
    ${txt(80, 328, 840, label('1 · type it once on the Recurring tab', '#2F7D5B'), '')}
    ${shot(B4.bRec, 80, 365, 840, 330, { pos: '0 0', r: 20 })}
    ${txt(0, 690, W, '↓', 'text-align:center;font:600 60px Fraunces;color:#2F7D5B')}
    ${txt(80, 765, 840, label('2 · it fills the Calendar for you', '#2F7D5B'), '')}
    ${shot(B4.bCal, 80, 800, 840, 300, { pos: '0 0', r: 20 })}
    ${txt(80, 1110, 840, 'every date lands on the Calendar, the month tabs and the Dashboard by itself', 'font:600 26px/1.35 Nunito;color:#4E6B5E;text-align:center')}
    ${center(1190, [chip('29 tabs', '#173A2C', '#fff'), chip('Google Sheets + Excel', '#fff', '#173A2C'), chip('sage + night', '#CFEBDC', '#173A2C')].join(''), '')}
    ${cta(1290, 'Get the 2027 budget spreadsheet →', '#2F7D5B', '#fff', 25)}${brand('#173A2C', 1430)}`,

  // 6 · three phones · warm pink
  '06-budget-planner-on-your-phone': () => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#FBEFEF,#F6E2E6)"></div><div style="${abs(-160, 900, 'width:700px;height:700px;border-radius:50%;background:#F1CBD5;z-index:1')}"></div>
    ${center(70, 'The budget planner', 'font:600 76px Fraunces;letter-spacing:-.03em;color:#4A1E2E')}
    ${center(156, 'that lives on your phone', 'font:400 70px Hand;color:#B0506E')}
    ${phone(B4.mpBills, 60, 380, 290, { rot: -6, z: 7 })}${phone(B4.mpHome, 355, 330, 300, { z: 9 })}${phone(B4.mpPay, 650, 380, 290, { rot: 6, z: 7 })}
    <div style="${abs(70, 1040, 'width:860px;z-index:20;display:grid;grid-template-columns:repeat(3,1fr);gap:14px')}">${[['Left until payday', 'one number for today'], ['Bills + paychecks', 'what each pay covers'], ['Works offline', 'after the first visit']].map(([a, b]) => `<div style="background:#fff;border-radius:22px;padding:18px 14px;text-align:center;box-shadow:0 14px 26px -18px rgba(90,30,50,.5)"><div style="font:800 22px Nunito;color:#4A1E2E">${a}</div><div style="font:600 18px Nunito;color:#8F6573;margin-top:4px">${b}</div></div>`).join('')}</div>
    ${center(1185, 'your numbers stay on your device', 'font:700 25px Nunito;color:#6E4553')}
    ${cta(1260, 'See the money planner app →', '#4A1E2E')}${brand('#4A1E2E', 1425)}`,

  // 7 · monthly habit page · peach calm
  '07-january-habit-tracker': () => `<div style="position:absolute;inset:0;background:#FFF3EA"></div><div style="position:absolute;inset:0;${dots('#F5DCCB', 30)}"></div>
    ${center(46, 'January', 'font:400 96px Hand;color:#C0583A')}
    ${center(168, 'habit tracker', 'font:600 104px/1 Fraunces;letter-spacing:-.04em;color:#3A1F18')}
    ${center(300, '“most days” counts. a blank box is not a failure.', 'font:600 28px Nunito;color:#6B4E44')}
    ${tablet(B4.plHabit, 60, 380, 880, { rot: 1.5, light: true })}${pencil(865, 560, 22)}
    <div style="${abs(70, 1080, 'width:860px;z-index:20;background:#fff;border-radius:26px;padding:22px 30px;box-shadow:0 18px 30px -20px rgba(90,40,20,.4)')}">
      ${label('Start with just 3', '#C0583A')}
      <div style="display:flex;gap:12px;margin-top:12px">${['drink water', 'move 10 min', 'read 5 pages'].map((h) => `<div style="flex:1;display:flex;align-items:center;gap:10px;background:#FFF3EA;border-radius:99px;padding:10px 16px"><span style="width:32px;height:32px;border-radius:50%;background:#C0583A;display:grid;place-items:center">${tick('#fff').replace('width="30" height="30"', 'width="20" height="20"')}</span><span style="font:800 21px Nunito;color:#3A1F18">${h}</span></div>`).join('')}</div></div>
    ${cta(1295, 'Inside the ADHD planner 2027 →', '#3A1F18')}${brand('#3A1F18', 1425)}`,

  // 8 · vision-board mood · night + blush
  '08-debt-free-2027-vision': () => {
    const q = (x, y, r, bg, fg, t, s = 44) => `<div style="${abs(x, y, `z-index:20;transform:rotate(${r}deg);background:${bg};color:${fg};padding:20px 26px;border-radius:8px;font:400 ${s}px/1.05 Hand;box-shadow:0 18px 30px -16px rgba(0,0,0,.5)`)}">${t}</div>`;
    return `<div style="position:absolute;inset:0;background:#1F1424"></div><div style="position:absolute;inset:0;${dots('rgba(255,255,255,.06)', 30)}"></div>
    ${center(70, 'debt-free', 'font:400 150px Script;color:#F7B9CF')}
    ${center(250, '2027', 'font:600 150px/1 Fraunces;letter-spacing:-.04em;color:#FFF3F8')}
    ${shot(B4.dNightDash, 100, 460, 520, 640, { pos: '0 0', r: 16, rot: -4, z: 8 })}
    ${shot(B4.dNightTrack, 470, 620, 450, 340, { pos: '0 0', r: 16, rot: 5, z: 9 })}
    ${q(560, 470, 6, '#F7B9CF', '#3A1236', 'one less<br>payment', 42)}
    ${q(520, 1000, -5, '#FFF3F8', '#3A1236', 'paid off ✓', 50)}
    ${q(70, 1080, 3, '#C9E7D6', '#173A2C', 'tiny wins<br>add up', 42)}
    ${center(1270, 'payoff stickers · a card for every debt · night + blush', 'font:700 24px Nunito;color:#E7CADB')}
    ${cta(1325, 'Start your debt-free plan →', '#F7B9CF', '#3A1236', 25)}${brand('#F7B9CF', 1440)}`;
  },

  // 9 · how-to 4 steps · coral + real page
  '09-how-to-make-dopamine-menu': () => {
    const st = [['List what lifts you', 'songs, walks, snacks, people'], ['Sort by time', '5-minute starters, 20+ minute mains'], ['Add sides', 'pair a podcast with a boring task'], ['Keep it in sight', 'open it before you open an app']];
    return `<div style="position:absolute;inset:0;background:#FF8A65"></div><div style="${abs(0, 690, `width:${W}px;height:810px;background:#FFF1EA`)}"></div>
    ${center(62, 'How to make a', 'font:600 44px Fredoka;color:#FFE3D8')}
    ${center(110, 'dopamine menu', 'font:700 122px/1 Fredoka;color:#fff;letter-spacing:-.01em;text-shadow:0 7px 0 #D9573A')}
    ${center(250, 'in 4 easy steps', 'font:400 52px Hand;color:#5A1F10')}
    ${tablet(B4.plDop, 130, 340, 740, { rot: -2, light: true })}
    <div style="${abs(60, 960, 'width:880px;z-index:20;display:flex;flex-direction:column;gap:12px')}">${st.map(([a, b], i) => `<div style="display:flex;gap:18px;align-items:center;background:#fff;border-radius:22px;padding:13px 20px;box-shadow:0 12px 24px -18px rgba(120,40,10,.5)">
      ${num(i + 1, '#FF8A65', '#fff', 50)}<div style="font:800 25px Nunito;color:#5A1F10">${a}</div><div style="font:600 21px Nunito;color:#A0614C;margin-left:auto">${b}</div></div>`).join('')}</div>
    ${cta(1325, 'Ready-made page in our ADHD planner', '#5A1F10', '#fff', 24)}${brand('#5A1F10', 1440)}`;
  },

  // 10 · 6 challenge pages · fresh mint
  '10-6-savings-challenges-january': () => {
    const C = [[53, '100 Envelope'], [59, '52 Week 2027'], [58, 'Penny (365 days)'], [63, 'Biweekly $2,000'], [65, '12 Month $1,200'], [67, 'No-Spend Month']];
    return `<div style="position:absolute;inset:0;background:#E3F4EC"></div><div style="position:absolute;inset:0;${dots('#C8E6D7', 30)}"></div>
    ${center(56, '6 savings challenges', 'font:600 76px Fraunces;letter-spacing:-.035em;color:#173A2C')}
    ${center(146, 'to start in January 2027', 'font:400 64px Hand;color:#2F8F5B')}
    <div style="${abs(55, 270, 'width:890px;z-index:10;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 20px')}">${C.map(([n, t], i) => `<div style="transform:rotate(${[-2, 1.5, -1, 1, -1.5, 2][i]}deg)"><div style="background:#fff;border-radius:6px;overflow:hidden;height:${(282 * 1650 / 1275) * .98}px;box-shadow:0 18px 30px -18px rgba(20,60,40,.5)"><img src="${src(B4.sv(n))}" style="width:100%;display:block"></div>
      <div style="margin-top:10px;text-align:center"><span style="display:inline-block;background:#173A2C;color:#fff;font:800 19px Nunito;padding:7px 14px;border-radius:99px">${i + 1} · ${t}</span></div></div>`).join('')}</div>
    ${center(1180, 'pick one, print it, colour as you save', 'font:700 27px Nunito;color:#2B5A45')}
    ${center(1222, [chip('70 challenges in the bundle', '#173A2C', '#fff'), chip('Letter · A4 · A6', '#fff', '#173A2C')].join(''), '')}
    ${cta(1320, 'Get the savings challenge bundle →', '#2F8F5B', '#fff', 25)}${brand('#173A2C', 1435)}`;
  },

  // 11 · laptop hero · night theme
  '11-google-sheets-budget-2027': () => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#14261F,#1F3A30)"></div>
    ${kicker(78, 'For Google Sheets & Excel', '#9FD9BC')}
    ${center(120, 'Google Sheets<br>budget 2027', 'font:600 110px/.96 Fraunces;letter-spacing:-.04em;color:#F1FBF5')}
    ${center(372, 'a dashboard that fills itself in from what you type', 'font:600 28px Nunito;color:#B9DCCB')}
    ${laptop(B4.bNight, 70, 480, 860)}
    <div style="${abs(80, 1080, 'width:840px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;z-index:20')}">${[['29', 'tabs'], ['2', 'themes'], ['12', 'month tabs']].map(([n, l]) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(159,217,188,.4);border-radius:22px;padding:16px 0;text-align:center"><div style="font:600 54px Fraunces;color:#9FD9BC">${n}</div><div style="font:800 17px Nunito;letter-spacing:.14em;text-transform:uppercase;color:#D7EEE2">${l}</div></div>`).join('')}</div>
    ${cta(1290, 'See the budget spreadsheet →', '#9FD9BC', '#14261F', 26)}${brand('#9FD9BC', 1430)}`,

  // 12 · text-led prompt list · navy + blush
  '12-reading-journal-prompts': () => {
    const P = ['Which line do you want to remember?', 'Who would you give this book to?', 'What surprised you?', 'Which character felt most real?', 'Where did you read most of it?', 'What did it make you want to do?',
      'One word for the ending', 'Would you read it again? Why?', 'What will you read next because of it?', 'Which scene stayed with you?', 'How did it change your mood?', 'Rate it, then explain in 3 words'];
    return `<div style="position:absolute;inset:0;background:#FDF2F5"></div><div style="${abs(0, 0, `width:${W}px;height:360px;background:#2B2D4F`)}"></div>
    ${center(60, '12 reading journal', 'font:600 70px Fraunces;letter-spacing:-.03em;color:#FFF3F7')}
    ${center(140, 'prompts for 2027', 'font:400 82px Hand;color:#F4A9C3')}
    <div style="${abs(60, 300, 'width:880px;z-index:10;background:#fff;border-radius:28px;padding:22px 34px;box-shadow:0 26px 44px -26px rgba(43,45,79,.55)')}">${P.map((t, i) => `<div style="display:flex;gap:16px;align-items:baseline;padding:10px 0;${i ? 'border-top:2px dotted #F1D7E1' : ''}"><div style="flex:none;width:40px;font:600 28px Fraunces;color:#C25B7B;text-align:right">${i + 1}</div><div style="font:600 26px Nunito;color:#2B2D4F">${t}</div></div>`).join('')}</div>
    ${tablet(B4.rjReview, 630, 1075, 300, { rot: 6, light: true, z: 12 })}
    ${txt(70, 1120, 520, 'write your answers on the review page, one for every book', 'font:400 40px/1.05 Hand;color:#2B2D4F')}
    ${cta(1365, 'Get the digital reading journal →', '#2B2D4F', '#fff', 25)}${brand('#2B2D4F', 1452)}`;
  },

  // 13 · laptop + two cards · plum book tracker
  '13-track-every-book-2027': () => `<div style="position:absolute;inset:0;background:#F6EEF8"></div><div style="${abs(560, -120, 'width:620px;height:620px;border-radius:50%;background:#E8D5F0;z-index:1')}"></div>
    ${txt(70, 80, 860, 'Track every book<br>you read <em style="color:#8E5BB5">in 2027</em>', 'font:600 88px/1 Fraunces;letter-spacing:-.035em;color:#3A1A47')}
    ${txt(70, 300, 860, 'one spreadsheet for your shelf, your TBR, your series and your year in numbers', 'font:600 28px/1.4 Nunito;color:#6D5578')}
    ${laptop(B4.btDash, 70, 405, 860, { pos: '50% 0' })}
    ${shot(B4.btTbr, 60, 1025, 420, 230, { pos: '0 0', r: 18, rot: -3, z: 9 })}${shot(B4.btSeries, 520, 1025, 420, 230, { pos: '0 0', r: 18, rot: 3, z: 9 })}
    ${txt(60, 1268, 420, 'TBR', 'text-align:center;font:800 20px Nunito;letter-spacing:.18em;color:#8E5BB5')}${txt(520, 1268, 420, 'SERIES', 'text-align:center;font:800 20px Nunito;letter-spacing:.18em;color:#8E5BB5')}
    ${cta(1330, 'Get the book tracker →', '#3A1A47')}${brand('#3A1A47', 1432)}`,

  // 14 · 12 kawaii cards grid · sunny
  '14-save-6000-kawaii': () => `<div style="position:absolute;inset:0;background:#FFF6D9"></div><div style="position:absolute;inset:0;${dots('#F6E3A6', 30)}"></div>
    ${center(54, 'Save', 'font:700 62px Fredoka;color:#5A3D06')}
    ${center(110, '$6,000', 'font:700 170px/1 Fredoka;letter-spacing:-.03em;color:#5A3D06;text-shadow:0 7px 0 #fff')}
    ${center(290, '$500 a month · one cute critter card for each month', 'font:700 28px Nunito;color:#7A5A16')}
    ${Array.from({ length: 12 }, (_, m) => card('critters', 3 + m, 62 + (m % 4) * 222, 370 + Math.floor(m / 4) * 290, 200, { rot: [-3, 2, -1, 3, 2, -2, 3, -1, -2, 1, -3, 2][m], z: 5 + m, used: m < 2 ? .9 : m === 2 ? .4 : 0 })).join('')}
    ${center(1250, 'also as $250 · $100 · blank, any amount', 'font:700 25px Nunito;color:#7A5A16')}
    ${cta(1310, 'Get the kawaii savings cards →', '#5A3D06', '#FFF6D9', 25)}${brand('#5A3D06', 1432)}`,

  // 15 · checklist · fresh light editorial (week 3 had the dark one)
  '15-new-year-reset-2027-checklist': () => {
    const L = ['Write down 3 wins from 2026', 'Pick one word for 2027', 'Choose one gentle goal per area', 'Add birthdays and big days', 'Empty your head in a brain dump', 'Pick one tiny habit to start', 'Set a 15-minute weekly reset', 'Plan only the first week'];
    return `<div style="position:absolute;inset:0;background:#F4F1FB"></div><div style="${abs(40, 40, `width:920px;height:1420px;border-radius:40px;background:#fff;box-shadow:0 30px 60px -40px rgba(60,40,110,.5);z-index:1`)}"></div>
    ${kicker(96, '2027 · save for later', '#6C55B5')}
    ${center(136, 'New year reset', 'font:600 96px/1 Fraunces;letter-spacing:-.04em;color:#251B45')}
    ${center(248, 'checklist', 'font:400 84px Hand;color:#D2668F')}
    <div style="${abs(120, 370, 'width:760px;z-index:20')}">${L.map((t, i) => `<div style="display:flex;align-items:center;gap:20px;padding:15px 4px;border-bottom:2px solid #EEE9F7">
      <div style="flex:none;width:40px;height:40px;border-radius:12px;border:3px solid #6C55B5;display:grid;place-items:center;background:${i < 2 ? '#6C55B5' : '#fff'}">${i < 2 ? tick('#fff').replace('width="30" height="30"', 'width="24" height="24"') : ''}</div>
      <div style="font:600 30px Nunito;color:${i < 2 ? '#A49BBE' : '#251B45'};${i < 2 ? 'text-decoration:line-through' : ''}">${t}</div></div>`).join('')}</div>
    ${tablet(B4.plGoals, 280, 985, 440, { rot: -3, light: true })}
    ${cta(1368, 'Plan your reset in our 2027 planner', '#251B45', '#fff', 24)}`;
  },
};


async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  for (const [name, fn] of Object.entries(PINS)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${fn()}<script>${M12.COLOR_IN}</script></body></html>`, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('  ', name);
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
