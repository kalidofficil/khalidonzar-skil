// Monday Dec 21 extra pins: 3 planner showcase pins (stat tiles + tablet + feature tiles). Our own layout, words and real planner pages.
// Run: node pinterest/make_monday_pins.js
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



// ---------- Monday extra pins: product showcase with stat tiles (our own layout, words and pages) ----------
const PL = { day: 'shop-banner/shots/planner-day-rose.jpg', week: 'shop-banner/shots/planner-week-blush.jpg', night: 'videos-v2/planner/src/Plum-Night-85-085.jpg' };
const ICON = {
  star: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  cloud: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  cal: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  link: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  moon: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  check: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="${c}" stroke-width="2"/><path d="M8 12.5l3 3 5-6" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  palette: (c) => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1.2-1.9-.5-1 .1-2.1 1.3-2.1H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z" fill="none" stroke="${c}" stroke-width="2"/><circle cx="7.5" cy="11" r="1.3" fill="${c}"/><circle cx="11" cy="7" r="1.3" fill="${c}"/><circle cx="15.5" cy="8.5" r="1.3" fill="${c}"/></svg>`,
};
function showcase(o) {
  const { bg, ink, accent, soft, tileBg, kick, h1, h1size = 132, sub, stats, img, feats, ctaT, badge, footer, dark } = o;
  const statRow = `<div style="${abs(60, 350, 'width:880px;z-index:20;display:grid;grid-template-columns:repeat(4,1fr);gap:16px')}">${stats.map(([n, l]) => `<div style="background:${tileBg};border:2.5px solid ${soft};border-radius:26px;padding:16px 0 14px;text-align:center"><div style="font:600 50px/1 Fraunces;color:${accent};letter-spacing:-.02em">${n}</div><div style="font:800 15px Nunito;letter-spacing:.18em;text-transform:uppercase;color:${ink};margin-top:8px">${l}</div></div>`).join('')}</div>`;
  const featGrid = `<div style="${abs(60, 1098, 'width:880px;z-index:20;display:grid;grid-template-columns:1fr 1fr;gap:16px')}">${feats.map(([ic, a, b], i) => `<div style="display:flex;gap:16px;align-items:center;background:${o.featBg[i]};border-radius:24px;padding:18px 20px">
      <div style="flex:none">${ICON[ic](ink)}</div><div><div style="font:800 23px Nunito;letter-spacing:.06em;text-transform:uppercase;color:${ink}">${a}</div><div style="font:600 19px Nunito;color:${ink};opacity:.75;margin-top:2px">${b}</div></div></div>`).join('')}</div>`;
  return `<div style="position:absolute;inset:0;background:${bg}"></div><div style="position:absolute;inset:0;${dots(dark ? 'rgba(255,255,255,.05)' : 'rgba(150,60,100,.08)', 28)}"></div>
    ${center(46, `<span style="display:inline-block;padding:10px 26px;border-radius:99px;border:2.5px solid ${accent};font:800 19px Nunito;letter-spacing:.24em;text-transform:uppercase;color:${accent}">${kick}</span>`, '')}
    ${center(92, h1, `font:600 ${h1size}px/.92 Fraunces;letter-spacing:-.045em;color:${ink}`)}
    ${center(h1size > 120 ? 232 : 280, sub, `font:400 italic 40px Fraunces;color:${accent}`)}
    ${statRow}
    ${tablet(img, 110, 468, 780, { z: 8, light: !dark })}
    <div style="${abs(812, 480, `width:170px;height:170px;border-radius:50%;z-index:25;background:${accent};color:${dark ? '#2A1328' : '#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:rotate(10deg);box-shadow:0 18px 30px -14px rgba(0,0,0,.45);border:5px solid ${dark ? '#2A1328' : '#fff'}`)}">${badge}</div>
    ${featGrid}
    ${cta(1325, ctaT, accent, dark ? '#2A1328' : '#fff', 30)}
    <div style="${abs(0, 1440, `width:${W}px;height:60px;z-index:20;background:${soft};display:flex;align-items:center;justify-content:center;gap:18px`)}"><span style="font:600 24px Fraunces;color:${ink}">QuietWins<em>Money</em></span><span style="font:800 15px Nunito;letter-spacing:.18em;color:${ink};opacity:.8">${footer}</span></div>`;
}
const STATS = [['343', 'pages'], ['10,400', 'links'], ['5', 'colours'], ['4', 'editions']];
const badgeTxt = (a, b) => `<div style="font:600 40px/1 Fraunces">${a}</div><div style="font:800 15px/1.25 Nunito;letter-spacing:.12em;text-transform:uppercase;margin-top:6px">${b}</div>`;
const PINS = {
  '16-adhd-planner-2027-showcase': () => showcase({ bg: '#FBF3F1', ink: '#3B1630', accent: '#C2457F', soft: '#F6D3E1', tileBg: '#fff',
    kick: 'Digital planner 2027', h1: 'ADHD Planner', sub: 'for GoodNotes, iPad &amp; Android', stats: STATS, img: PL.day,
    badge: badgeTxt('2027', '+ bonus<br>Dec 2026'),
    feats: [['star', 'One thing a day', 'every daily page starts here'], ['cloud', 'Brain dump', 'empty your head, then plan'], ['link', 'Hyperlinked tabs', 'year, month, week, day'], ['cal', 'Monday or Sunday', 'pick your start day']],
    featBg: ['#F7D9E5', '#F6E1D3', '#EBD9EE', '#F3DCE6'], ctaT: 'Shop the 2027 planner →', footer: 'DAY · WEEK · MONTH · BRAIN DUMP · MONEY' }),
  '17-weekly-planner-2027-showcase': () => showcase({ bg: 'linear-gradient(180deg,#FBE3EC,#F7D3E1)', ink: '#4A1631', accent: '#B03F78', soft: '#F1C3D6', tileBg: 'rgba(255,255,255,.85)',
    kick: 'Blush edition', h1: 'Weekly Planner<br>2027', h1size: 98, sub: 'a calm week on your iPad', stats: STATS, img: PL.week,
    badge: badgeTxt('3', 'things<br>this week'),
    feats: [['check', "This week's 3", 'only 3 things that matter'], ['cloud', 'Not this week', 'park it without guilt'], ['star', 'Wins', 'see what you did'], ['palette', '5 colours', 'blush to plum night']],
    featBg: ['#fff', '#FDEFF4', '#FDEFF4', '#fff'], ctaT: 'See the weekly pages →', footer: 'WEEKLY · DAILY · DATED + UNDATED' }),
  '18-dark-mode-planner-2027-showcase': () => showcase({ bg: 'radial-gradient(110% 80% at 50% 25%,#4A2147,#1E0F1E)', ink: '#FFEAF3', accent: '#F4A7C9', soft: '#3A1D38', tileBg: 'rgba(255,255,255,.06)', dark: true,
    kick: 'Plum Night edition', h1: 'Dark Mode<br>Planner 2027', h1size: 98, sub: 'easy on the eyes after dark', stats: STATS, img: PL.night,
    badge: badgeTxt('Dark', 'mode<br>included'),
    feats: [['moon', 'Plum Night', 'a dark colour, same pages'], ['link', 'Hyperlinked tabs', 'one tap to any month'], ['cal', 'Dated + undated', 'start any month'], ['cloud', 'Brain dump', 'on every daily page']],
    featBg: ['rgba(244,167,201,.16)', 'rgba(255,255,255,.08)', 'rgba(255,255,255,.08)', 'rgba(244,167,201,.16)'], ctaT: 'Shop the dark planner →', footer: 'GOODNOTES · NOTABILITY · ANY PDF APP' }),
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
