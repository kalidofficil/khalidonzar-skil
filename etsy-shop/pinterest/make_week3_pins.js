/*
 * pinterest/make_week3_pins.js: week 3, 15 pins (2:3, 1000 x 1500 at 2x = 2000 x 3000) across all live listings.
 *   node pinterest/make_week3_pins.js [01 05 …]
 * Every screen, page and card is the real product (PDF pages, app screenshots, workbook renders, card HTML).
 * No AI images, no competitor artwork. Titles, descriptions, boards, links and schedule: week-03.md.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const SHOP = path.join(__dirname, '..');
const M12 = require(path.join(SHOP, '12-month-savings/make_photos.js'));
const { cards } = require(path.join(SHOP, '12-month-savings/build.js'));
const OUT = path.join(__dirname, 'week-03');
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

// ---------- assets (all real product renders) ----------
const A = {
  plDay: 'shop-banner/shots/planner-day-rose.jpg', plDop: 'videos-v2/planner/src/rose-307-307.jpg', plMonth: 'videos-v2/planner/src/rose-73-073.jpg',
  plCover: 'videos-v2/planner/src/rose-1-001.jpg', plNight: 'videos-v2/planner/src/Plum-Night-85-085.jpg', plWeek: 'shop-banner/shots/planner-week-blush.jpg',
  jShelf: 'videos-v2/journal/src/blush-4-filled.jpg', jRev: 'videos-v2/journal/src/rose-6-filled.jpg', jCover: 'videos-v2/journal/src/blush-1-001.jpg', jMood: 'shop-banner/shots/reading-journal-moodboard.jpg',
  btWrap: 'book-tracker/mockup-shots/b-wrapped.png', btShelves: 'book-tracker/mockup-shots/b-shelves.png',
  mpLaptop: 'videos-v2/money-app/src/home.png', mpPhone: 'shop-banner/shots/mp-phone-home.png',
  adPhone: 'adhd-budget-app/screenshots/app/home-sage-light-phone.png', adPhoneQl: 'adhd-budget-app/screenshots/app/home-ql-sage-light-phone.png', adDebt: 'adhd-budget-app/screenshots/app/goals-debt-sage-light-phone.png',
  b27Dash: 'product-3/mockup-shots/a-dashboard.png', b27Night: 'product-3/mockup-shots/n-dashboard.png',
  debtDash: 'debt-payoff-spreadsheet/mockup-shots/b-dashboard.png',
  u44: 'savings-challenge-bundle/shots/U-44.png', l53: 'savings-challenge-bundle/shots/L-53.png', u59: 'savings-challenge-bundle/shots/U-59.png',
};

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

const PINS = {
  // 1 · product showcase · premium minimalist
  '01-adhd-digital-planner-2027': () => `<div style="position:absolute;inset:0;background:#FBF6F3"></div><div style="position:absolute;inset:0;${dots('#EBD9DE')}"></div>
    ${kicker(84, 'GoodNotes · iPad · Android', '#B0507A')}
    ${center(128, 'Digital planner<br><em style="color:#B0507A">for ADHD brains</em>', 'font:600 88px/1.02 Fraunces;letter-spacing:-.03em;color:#3E1830')}
    ${center(352, 'one thing a day · a brain dump on every page', 'font:600 28px Nunito;color:#6E4A5C')}
    ${tablet(A.plDay, 60, 470, 880, { rot: -3 })}${pencil(880, 690, 24)}
    ${center(1168, [chip('343 pages', '#3E1830', '#fff'), chip('10,000+ links', '#B0507A', '#fff'), chip('5 colours + dark', '#F2D3DE', '#3E1830')].join(''), '')}
    ${cta(1275, 'See inside the 2027 planner →', '#3E1830')}${brand('#3E1830')}`,

  // 2 · educational · bold typography
  '02-dopamine-menu-ideas': () => {
    const menu = [['Starters', '5 minutes', ['tea + one song', 'open a window', 'stretch']], ['Mains', '20–40 minutes', ['a walk outside', 'cook something easy', 'a hobby you love']], ['Sides', 'pair with a boring task', ['a podcast', 'a candle', 'a playlist']], ['Desserts', 'small treats, on purpose', ['one episode', 'a short scroll', 'a snack you like']]];
    return `<div style="position:absolute;inset:0;background:#E2477F"></div><div style="position:absolute;inset:0;${dots('rgba(255,255,255,.16)', 34)}"></div>
    ${center(60, 'What is a', 'font:600 40px Fredoka;color:#FFE1EC')}
    ${center(100, 'DOPAMINE<br>MENU?', 'font:700 150px/.9 Fredoka;color:#fff;letter-spacing:-.01em;text-shadow:0 8px 0 #B8295E')}
    ${center(400, 'a ready-made list of small, kind things to do<br>when your brain needs a lift', 'font:600 29px/1.35 Nunito;color:#FFE9F1')}
    <div style="${abs(60, 520, 'width:880px;display:grid;grid-template-columns:1fr 1fr;gap:22px;z-index:20')}">${menu.map(([h, s, it]) => `<div style="background:#fff;border-radius:30px;padding:26px 28px;box-shadow:0 24px 40px -22px rgba(80,0,30,.55)">
      <div style="font:700 40px Fredoka;color:#B8295E">${h}</div><div style="font:800 17px Nunito;letter-spacing:.12em;text-transform:uppercase;color:#E2477F;margin:2px 0 12px">${s}</div>
      ${it.map((t) => `<div style="font:600 26px Nunito;color:#4A1631;padding:6px 0;border-top:2px dashed #F6D4E0">${t}</div>`).join('')}</div>`).join('')}</div>
    ${tablet(A.plDop, 250, 1065, 500, { rot: 3, light: true })}
    ${cta(1395, 'Ready-made page in our 2027 planner', '#4A1631', '#fff', 24)}`;
  },

  // 3 · problem → solution · soft pastel
  '03-brain-dump-5-minutes': () => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#EEE7FB,#FBEFF5)"></div>
    ${center(70, 'Too many thoughts?', 'font:400 84px Hand;color:#7A4FB5')}
    ${center(160, 'Try a 5-minute<br>brain dump', 'font:600 96px/1 Fraunces;letter-spacing:-.03em;color:#2E2142')}
    <div style="${abs(80, 420, 'width:840px;z-index:20;display:flex;gap:16px')}">${[['1', 'Write everything', 'no order, no judging'], ['2', 'Circle one thing', 'the one that matters today'], ['3', 'Park the rest', 'it is safe on the page']].map(([n, a, b]) => `<div style="flex:1;background:#fff;border-radius:28px;padding:24px 20px;text-align:center;box-shadow:0 20px 40px -24px rgba(60,30,90,.45)">
      <div style="width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:#7A4FB5;color:#fff;font:700 34px/64px Fredoka">${n}</div><div style="font:800 25px Nunito;color:#2E2142">${a}</div><div style="font:600 20px Nunito;color:#7B6B8C;margin-top:4px">${b}</div></div>`).join('')}</div>
    ${tablet(A.plDay, -60, 700, 900, { rot: -4, pos: '100% 0' })}${pencil(790, 800, 28)}
    ${txt(560, 612, 380, 'a brain dump box on every daily page ↓', 'font:400 36px/1.05 Hand;color:#7A4FB5;transform:rotate(-4deg);text-align:right')}
    ${cta(1372, 'Get the ADHD planner →', '#2E2142')}${brand('#2E2142', 1452)}`,

  // 4 · seasonal checklist · luxury editorial
  '04-new-year-reset-checklist': () => {
    const L = [['Pick 3 goals, not 30', 1], ['List every bill and its due date', 1], ['Set a monthly budget', 1], ['Cancel one subscription you skip', 0], ['Choose a savings challenge', 0], ['Plan only your first week', 0], ['Start a 2027 reading list', 0], ['Clear one surface: desk or bag', 0]];
    return `<div style="position:absolute;inset:0;background:#2A1424"></div><div style="position:absolute;inset:28px;border:2px solid #C9A46A;border-radius:8px;z-index:2"></div>
    ${kicker(90, 'Save for January 1st', '#C9A46A')}
    ${center(138, 'New Year<br><em>Reset</em>', 'font:600 124px/.95 Fraunces;letter-spacing:-.03em;color:#FBEFE6')}
    ${center(408, 'a calm 2027 checklist', 'font:400 50px Script;color:#E8C9A0')}
    <div style="${abs(110, 500, 'width:780px;z-index:20')}">${L.map(([t, d]) => `<div style="display:flex;align-items:center;gap:22px;padding:17px 6px;border-bottom:1px solid rgba(201,164,106,.35)">
      <div style="flex:none;width:42px;height:42px;border-radius:10px;border:2.5px solid #C9A46A;display:grid;place-items:center;background:${d ? '#C9A46A' : 'transparent'}">${d ? tick('#2A1424') : ''}</div>
      <div style="font:600 31px Nunito;color:${d ? '#B9A3A9' : '#FBEFE6'};${d ? 'text-decoration:line-through;text-decoration-color:#C9A46A' : ''}">${t}</div></div>`).join('')}</div>
    ${tablet(A.plCover, 360, 1120, 280, { rot: -5, light: true })}
    ${cta(1370, 'Plan it in our 2027 planner', '#C9A46A', '#2A1424', 24)}${brand('#E8C9A0', 1440)}`;
  },

  // 5 · idea board · soft collage
  '05-reading-journal-ideas': () => `<div style="position:absolute;inset:0;background:#F7EEE6"></div><div style="position:absolute;inset:0;${dots('#E6D3C3', 26)}"></div>
    ${center(60, '4 reading journal', 'font:600 70px Fraunces;letter-spacing:-.02em;color:#5B2A3C')}
    ${center(140, 'spread ideas for 2027', 'font:400 78px Hand;color:#C25B7B')}
    ${[[A.jShelf, 60, 300, -3, 'a bookshelf you fill in'], [A.jRev, 515, 330, 3, 'a review for every book'], [A.jMood, 55, 760, 2, 'a moodboard per read'], [A.plWeek ? A.jCover : A.jCover, 520, 790, -2, 'a cover to make it yours']].map(([f, x, y, r, l]) =>
      `<div style="${abs(x, y, `width:430px;z-index:10;transform:rotate(${r}deg);background:#fff;padding:12px 12px 56px;border-radius:6px;box-shadow:0 26px 40px -22px rgba(70,30,40,.45)`)}"><div style="height:322px;overflow:hidden"><img src="${src(f)}" style="width:100%;height:100%;object-fit:cover;object-position:0 0"></div><div style="font:400 34px Hand;color:#5B2A3C;text-align:center;margin-top:8px">${l}</div></div>`).join('')}
    ${center(1250, 'all ready-made in one GoodNotes journal', 'font:700 28px Nunito;color:#5B2A3C')}
    ${cta(1310, 'Get the digital reading journal →', '#C25B7B')}${brand('#5B2A3C', 1430)}`,

  // 6 · list pin · editorial type
  '06-reading-challenge-prompts': () => {
    const P = ['A book under 250 pages', 'A book with a map inside', 'A classic you never read', 'A book set in winter', 'A book you picked for its cover', 'A reread of an old favourite', 'A book told in letters or diary entries', 'A cosy read for a rainy day', 'A book picked by a coin flip from your TBR', 'A buddy read'];
    return `<div style="position:absolute;inset:0;background:#24324A"></div><div style="position:absolute;inset:0;${dots('rgba(255,255,255,.07)', 28)}"></div>
    ${kicker(70, '2027 reading challenge', '#F2C38B')}
    ${center(112, '<span style="font-size:190px;line-height:.85">50</span><br>reading prompts', 'font:600 66px/1 Fraunces;letter-spacing:-.03em;color:#FFF6EA')}
    ${center(392, 'here are 10 to start with', 'font:400 44px Hand;color:#F2C38B')}
    <div style="${abs(90, 470, 'width:820px;z-index:20;background:#FFF9F0;border-radius:26px;padding:24px 36px;box-shadow:0 30px 50px -26px rgba(0,0,0,.6)')}">${P.map((t, i) => `<div style="display:flex;gap:18px;align-items:center;padding:12px 0;${i ? 'border-top:2px dotted #E7D7C2' : ''}"><div style="flex:none;width:44px;font:600 30px Fraunces;color:#C77B45;text-align:right">${i + 1}</div><div style="font:600 27px Nunito;color:#24324A">${t}</div></div>`).join('')}</div>
    ${center(1222, '+ 40 more, goals 10 · 25 · 50 · 100 and a bingo card', 'font:700 25px Nunito;color:#DCE3EE')}
    ${cta(1296, 'Save it · get all 50 in the journal', '#F2C38B', '#24324A', 25)}${brand('#F2C38B', 1420)}`;
  },

  // 7 · product showcase · luxury dark
  '07-book-tracker-wrapped': () => `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 30%,#4B2A5E,#1E1027)"></div>
    ${kicker(84, 'Book tracker spreadsheet', '#E6B8F0')}
    ${center(126, 'Your 2027<br><em style="color:#F3C7DA">in books</em>', 'font:600 120px/.95 Fraunces;letter-spacing:-.03em;color:#FFF4FA')}
    ${center(395, 'books, pages, favourite genre and every cover,<br>wrapped up for you at the end of the year', 'font:600 27px/1.4 Nunito;color:#D9C8E3')}
    ${laptop(A.btWrap, 70, 540, 860)}
    ${center(1135, [chip('Google Sheets + Excel', '#F3C7DA', '#3A1A47'), chip('covers fill in themselves', '#fff', '#3A1A47'), chip('light + dark', '#8E5BB5', '#fff')].join(''), '')}
    ${cta(1270, 'Track your reading year →', '#F3C7DA', '#3A1A47')}${brand('#E6B8F0', 1430)}`,

  // 8 · before / after
  '08-before-after-money-app': () => {
    const note = (x, y, r, c, t) => `<div style="${abs(x, y, `width:190px;height:170px;z-index:12;transform:rotate(${r}deg);background:${c};padding:20px 18px;font:400 36px/1.05 Hand;color:#3A2E22;box-shadow:0 18px 26px -14px rgba(0,0,0,.35)`)}">${t}</div>`;
    return `<div style="${abs(0, 0, `width:${W}px;height:700px;background:#EDE7DD`)}"></div><div style="${abs(0, 700, `width:${W}px;height:800px;background:#DDEFE4`)}"></div>
    ${txt(60, 52, 500, 'Before', 'font:600 80px Fraunces;color:#7B6A55')}
    ${note(70, 190, -6, '#FFE98A', 'rent due<br>the 1st??')}${note(300, 170, 4, '#FFC2D1', 'cancel<br>that app')}${note(540, 200, -3, '#C9E7FF', 'how much<br>is left?')}${note(760, 180, 6, '#FFE98A', 'card<br>payment!')}
    ${note(180, 410, 3, '#C9E7FF', '4 budget<br>apps…')}${note(430, 420, -5, '#FFE98A', 'paycheck<br>gone?')}${note(680, 410, 2, '#FFC2D1', 'savings<br>someday')}
    ${txt(60, 735, 500, 'After', 'font:600 80px Fraunces;color:#1F5A3C')}
    ${txt(380, 758, 560, 'one calm budget app', 'font:400 50px Hand;color:#2C8259;text-align:right')}
    ${laptop(A.mpLaptop, 60, 870, 700)}${phone(A.mpPhone, 700, 830, 230, { rot: 4 })}
    ${cta(1340, 'Try the free demo →', '#1F5A3C')}${brand('#1F5A3C', 1440)}`;
  },

  // 9 · feature highlight · modern productivity
  '09-adhd-budget-safe-to-spend': () => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#E6F2EC,#F8F3EC)"></div>
    ${kicker(76, 'ADHD budget app', '#2F7D5B')}
    ${center(118, '“How much can<br>I spend today?”', 'font:600 82px/1.03 Fraunces;letter-spacing:-.03em;color:#173A2C')}
    ${center(330, 'one number, updated every time you log a spend', 'font:600 28px Nunito;color:#4E6B5E')}
    ${phone(A.adPhone, 330, 420, 340)}
    ${txt(48, 560, 270, '<div style="font:800 18px Nunito;letter-spacing:.14em;color:#2F7D5B">SAFE TO SPEND</div><div style="font:400 40px/1.05 Hand;color:#173A2C;margin-top:6px">until payday, after bills + savings</div>', 'text-align:right')}
    ${txt(48, 880, 270, '<div style="font:800 18px Nunito;letter-spacing:.14em;color:#2F7D5B">DAILY CHECK-IN</div><div style="font:400 40px/1.05 Hand;color:#173A2C;margin-top:6px">one tap: did you spend today?</div>', 'text-align:right')}
    ${txt(690, 700, 270, '<div style="font:800 18px Nunito;letter-spacing:.14em;color:#2F7D5B">BILLS COMING UP</div><div style="font:400 40px/1.05 Hand;color:#173A2C;margin-top:6px">no surprise due dates</div>')}
    ${txt(690, 1000, 270, '<div style="font:800 18px Nunito;letter-spacing:.14em;color:#2F7D5B">NO BANK LOGIN</div><div style="font:400 40px/1.05 Hand;color:#173A2C;margin-top:6px">works offline, pay once</div>')}
    ${cta(1310, 'See the ADHD budget app →', '#173A2C')}${brand('#173A2C', 1425)}`,

  // 10 · clean product mockup
  '10-budget-template-2027': () => `<div style="position:absolute;inset:0;background:#F3F6F1"></div><div style="${abs(0, 0, `width:${W}px;height:560px;background:#2F7D5B`)}"></div>
    ${kicker(82, 'Google Sheets + Excel', '#CFEBDC')}
    ${center(124, 'Budget template<br>2027', 'font:600 112px/.98 Fraunces;letter-spacing:-.035em;color:#fff')}
    ${center(382, 'set it up once, then see the whole year', 'font:600 30px Nunito;color:#DDF2E6')}
    ${laptop(A.b27Dash, 80, 500, 840)}
    <div style="${abs(80, 1080, 'width:840px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;z-index:20')}">${[['29', 'tabs'], ['12', 'currencies'], ['2', 'themes'], ['1', 'money log']].map(([n, l]) => `<div style="background:#fff;border-radius:22px;padding:18px 0;text-align:center;box-shadow:0 0 0 2px #D7E7DD"><div style="font:600 52px Fraunces;color:#2F7D5B">${n}</div><div style="font:800 17px Nunito;letter-spacing:.12em;text-transform:uppercase;color:#4E6B5E">${l}</div></div>`).join('')}</div>
    ${cta(1270, 'Get the 2027 budget spreadsheet →', '#173A2C')}${brand('#173A2C', 1420)}`,

  // 11 · question hook · problem → answer
  '11-when-will-i-be-debt-free': () => `<div style="position:absolute;inset:0;background:#FBEFF3"></div>
    ${center(70, 'When will I be', 'font:600 70px Fraunces;letter-spacing:-.02em;color:#4A1631')}
    ${center(150, 'debt-free?', 'font:600 150px/1 Fraunces;letter-spacing:-.04em;color:#B03F78;font-style:italic')}
    ${center(330, 'type your debts once and see the date', 'font:600 30px Nunito;color:#6E4A5C')}
    ${laptop(A.debtDash, 90, 430, 820)}
    <div style="${abs(600, 380, 'z-index:20;transform:rotate(6deg);background:#4A1631;color:#fff;border-radius:26px;padding:20px 30px;text-align:center;box-shadow:0 24px 40px -18px rgba(74,22,49,.6)')}"><div style="font:800 16px Nunito;letter-spacing:.2em;color:#F3B6CE">SAMPLE PLAN</div><div style="font:600 54px Fraunces">May 2030</div></div>
    <div style="${abs(90, 1010, 'width:820px;z-index:20;display:flex;gap:14px')}">${[['Snowball', 'smallest first'], ['Avalanche', 'highest interest'], ['Credit score', 'fullest card'], ['Custom', 'your order']].map(([a, b]) => `<div style="flex:1;background:#fff;border-radius:20px;padding:16px 8px;text-align:center;box-shadow:0 0 0 2px #F0CFDC"><div style="font:800 22px Nunito;color:#4A1631">${a}</div><div style="font:600 17px Nunito;color:#9C6B82">${b}</div></div>`).join('')}</div>
    ${center(1140, 'compare 4 methods side by side', 'font:400 46px Hand;color:#B03F78')}
    ${cta(1260, 'Find your debt-free date →', '#4A1631')}${brand('#4A1631', 1420)}`,

  // 12 · habit tracker · cozy minimal
  '12-simple-habit-tracker': () => `<div style="position:absolute;inset:0;background:#FFF7EF"></div><div style="${abs(-120, -140, 'width:600px;height:600px;border-radius:50%;background:#F9DCC8;z-index:1')}"></div><div style="${abs(640, 1080, 'width:520px;height:520px;border-radius:50%;background:#F3D3DF;z-index:1')}"></div>
    ${txt(70, 90, 860, 'A habit tracker<br>you will <em style="color:#C0583A">actually</em> use', 'font:600 84px/1.02 Fraunces;letter-spacing:-.03em;color:#3A1F18')}
    ${txt(70, 300, 860, 'small habits, one month at a time. Tick what you did, skip the guilt on the days you did not.', 'font:600 29px/1.4 Nunito;color:#6B4E44')}
    ${tablet(A.plMonth, 70, 460, 860, { rot: 2, light: true })}${pencil(860, 640, 22)}
    <div style="${abs(70, 1150, 'width:860px;z-index:20;display:flex;gap:12px;flex-wrap:wrap')}">${['water', 'meds', 'move', 'read', 'sleep by 11'].map((h, i) => `<div style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:99px;padding:10px 20px 10px 12px;box-shadow:0 0 0 2px #F2DDD0"><span style="width:34px;height:34px;border-radius:50%;background:${i < 3 ? '#C0583A' : '#F4E6DD'};display:grid;place-items:center">${i < 3 ? tick('#fff').replace('width="30" height="30"', 'width="22" height="22"') : ''}</span><span style="font:800 22px Nunito;color:#3A1F18">${h}</span></div>`).join('')}</div>
    ${cta(1300, 'Inside the ADHD planner 2027 →', '#3A1F18')}${brand('#3A1F18', 1425)}`,

  // 13 · big number · bold
  '13-10k-savings-challenge': () => `<div style="position:absolute;inset:0;background:#FFD84D"></div><div style="position:absolute;inset:0;${dots('rgba(120,80,0,.12)', 32)}"></div>
    ${center(56, 'Save', 'font:700 70px Fredoka;color:#3B2A06')}
    ${center(120, '$10,000', 'font:700 196px/1 Fredoka;letter-spacing:-.03em;color:#3B2A06;text-shadow:0 8px 0 #fff')}
    ${center(330, 'in 2027, one coloured cell at a time', 'font:700 34px Nunito;color:#5A4210')}
    ${paper(A.u44, 140, 430, 560, { rot: -4, crop: 760 })}${paper(A.l53, 560, 560, 320, { rot: 6, crop: 430, z: 7 })}
    ${txt(560, 1010, 360, '+ 100 envelope, 52 week and 67 more challenges', 'font:400 40px/1.05 Hand;color:#3B2A06;transform:rotate(-3deg)')}
    ${center(1200, [chip('70 challenges', '#3B2A06', '#FFD84D'), chip('Letter · A4 · A6', '#fff', '#3B2A06')].join(''), '')}
    ${cta(1295, 'Get the savings challenge bundle →', '#3B2A06', '#FFD84D')}${brand('#3B2A06', 1420)}`,

  // 14 · inspirational · feminine elegant
  '14-small-savings-still-bloom': () => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#FBEEF3,#F4E6F7)"></div>
    ${center(110, 'Small savings', 'font:400 120px Script;color:#7A3D86')}
    ${center(240, 'still bloom', 'font:400 120px Script;color:#C2507E')}
    ${center(420, 'a flower to colour for every bit you save', 'font:600 30px Nunito;color:#6E4A72')}
    ${card('bloom', 3, 110, 560, 330, { rot: -9, z: 6, used: .7 })}${card('bloom', 0, 335, 520, 340, { z: 8 })}${card('bloom', 4, 560, 560, 330, { rot: 9, z: 7, used: .35 })}
    ${center(1100, '12 birth flowers · $100 to $500 a month · A6 binder', 'font:700 25px Nunito;color:#7A3D86')}
    ${cta(1190, 'Start your 2027 savings challenge', '#7A3D86', '#fff', 25)}${brand('#7A3D86', 1420)}`,

  // 15 · lifestyle · cozy desk scene
  '15-cozy-january-money-date': () => `<div style="position:absolute;inset:0;background:#E9DCCB"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 2px,transparent 2px 120px)"></div>
    ${center(66, 'Cozy January', 'font:400 74px Hand;color:#8A5A2E')}
    ${center(140, 'money date', 'font:600 112px/1 Fraunces;letter-spacing:-.03em;color:#3A2A1E')}
    ${center(282, 'tea, a cute tracker and 20 minutes with your goals', 'font:600 28px Nunito;color:#6B5240')}
    <div style="${abs(640, 380, 'width:230px;height:230px;border-radius:50%;z-index:6;background:radial-gradient(circle at 50% 50%,#8B5A3C 0 58%,#F7F1EA 60% 72%,#E4D6C6 74%);box-shadow:0 24px 36px -16px rgba(60,40,20,.5)')}"></div>
    <div style="${abs(845, 470, 'width:70px;height:46px;border:14px solid #F7F1EA;border-left:none;border-radius:0 30px 30px 0;z-index:5')}"></div>
    ${card('critters', 3, 90, 420, 380, { rot: -6, z: 8, used: .55 })}${card('critters', 2, 470, 690, 360, { rot: 5, z: 9 })}
    ${pencil(380, 860, -30, 10, 360)}
    <div style="${abs(110, 990, 'width:300px;height:70px;z-index:7;transform:rotate(-8deg);background:repeating-linear-gradient(90deg,#F6C7D3 0 22px,#FBE3EA 22px 44px);opacity:.9;border-radius:4px')}"></div>
    ${center(1150, '12 kawaii critters · one card a month', 'font:700 27px Nunito;color:#3A2A1E')}
    ${cta(1230, 'Make saving cute this year →', '#3A2A1E')}${brand('#3A2A1E', 1420)}`,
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
