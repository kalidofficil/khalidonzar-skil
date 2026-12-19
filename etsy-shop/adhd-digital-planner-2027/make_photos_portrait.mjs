// Etsy listing photos for the PORTRAIT edition of the QuietWins Planner (Light = Blush, Dark = Plum Night).
//   PORTRAIT=1 node make_photos_portrait.mjs          all photos
//   PORTRAIT=1 node make_photos_portrait.mjs 01 03    only some
// Output: listing-photos-portrait/NN-name.jpg, 3000 x 2250 (4:3). Every page shown is a real portrait page,
// rendered from the same HTML as the PDFs in release-portrait/. Sample handwriting shows pages in use.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PORTRAIT } from './build.mjs';
import { spread, callout, ic, kick, title, em, lead, pill, photo, abs, P, W, H, DAY, DAY2, FILL_DAY, WEEK, FILL_MONTH, FILL_DOPA, initShots } from './make_photos.mjs';

if (!PORTRAIT) throw new Error('Run with PORTRAIT=1');
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./listing-photos-portrait/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const L = 'blush', D = 'plumnight';
const DARK_INK = '#FFE3EE';
const FILL_DAY_DARK = FILL_DAY.replaceAll('#33264F', DARK_INK);
// The week is split over two portrait pages: Mon-Wed (with this week's 3) and Thu-Sun (with wins and brain dump).
const fillDays = (sel, ones, lists) => `
  ${ones.map((t, k) => `HW.one('${sel}', ${k}, '${t}');`).join('\n  ')}
  { const rows = document.querySelector('${sel}').querySelectorAll('.day');
    ${JSON.stringify(lists)}.forEach((list, k) => list.forEach((t, j) => { const c = rows[k].querySelectorAll('.ck')[j]; c.appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); })); }`;
const FILL_WEEK_L = (s) => `
  HW.ck('${s}', "This week's 3", ['Finish the report', 'Book car service', 'Call grandma'], [1, 0, 0]);
  HW.ln('${s}', 'Not this week', ['Clean the garage', 'New phone plan'], 32);` + fillDays(s, ['Report draft', 'Team meeting', 'Car service call'], [['gym 20 min', 'pay phone bill'], ['email Sam'], []]);
const FILL_WEEK_R = (s) => fillDays(s, ['Pay rent', 'Groceries + meal prep', 'Rest day', 'Plan next week'], [['library books'], ['laundry'], ['park with kids'], []]) + `
  HW.ln('${s}', 'Wins', ['Report sent early!', 'Walked 4 days'], 30);
  HW.ln('${s}', 'Brain dump', ['gift for Mia', 'dentist forms', 'cancel the gym trial?'], 30);`;
// Month: the calendar is on page 1 (#m-2027-3), the month's 3, dates & bills on page 2 (#m-2027-3-r).
const FILL_MONTH_P = FILL_MONTH.replace(/HW\.(ck|ln)\('#m-2027-3'/g, "HW.$1('#m-2027-3-r'");
const FILL_MONEY = `
  HW.ck('#money', 'Money in', ['Salary  2,400', 'Side job  180'], []);
  HW.ck('#money', 'Savings & goals', ['Trip fund  150', 'Rainy day  100'], []);`;

// Real numbers, counted from the built PDFs by verify_links.py (2027 Monday edition and Undated edition).
const FACTS = { pages: '681', undatedPages: '213', links: '17,000+' };

/** Portrait tablet with a 1024x1366 page on screen. Returns html and a map from page px to photo px. */
function ptablet(shot, x, y, w, { rot = 0, z = 3, light = false } = {}) {
  const bz = w * 0.045, sw = w - bz * 2, sc = sw / 1024, sh = 1366 * sc, h = sh + bz * 2;
  const body = light
    ? `background:linear-gradient(145deg,#FFFFFF,#F6E3EC 45%,#E9C6D6);box-shadow:0 0 0 ${w * 0.005}px #E7A9C0,0 46px 80px -34px rgba(46,15,36,.6)`
    : `background:linear-gradient(150deg,#55474F,#1C1519 28%,#120D10 64%,#43363E);box-shadow:0 0 0 1.5px rgba(255,255,255,.14) inset,0 40px 70px -36px rgba(46,15,36,.6)`;
  const html = `<div style="${abs(x + w * 0.08, y + h - w * 0.04, `width:${w * 0.84}px;height:${w * 0.12}px;border-radius:50%;background:radial-gradient(closest-side,rgba(46,15,36,.4),transparent);filter:blur(12px);transform:rotate(${rot}deg);z-index:${z - 1}`)}"></div>
    <div style="${abs(x, y, `width:${w}px;height:${h}px;border-radius:${w * 0.07}px;transform:rotate(${rot}deg);z-index:${z};${body}`)}">
      <img src="${shot.src}" style="${abs(bz, bz, `width:${sw}px;height:${sh}px;border-radius:${w * 0.03}px`)}"></div>`;
  const pt = (px, py) => ({ x: x + bz + px * sc, y: y + bz + py * sc });
  const at = (r, side = 'c') => ({ c: pt(r.x + r.w / 2, r.y + r.h / 2), l: pt(r.x, r.y + r.h / 2), r: pt(r.x + r.w, r.y + r.h / 2), t: pt(r.x + r.w / 2, r.y), b: pt(r.x + r.w / 2, r.y + r.h) })[side];
  return { html, pt, at, h, w };
}
const stylus = (x, y, len, ang) => `<div style="${abs(x, y - 12, `width:${len}px;height:24px;z-index:14;transform-origin:0 50%;transform:rotate(${ang}deg);filter:drop-shadow(0 16px 14px rgba(46,15,36,.35))`)}">
  <svg width="${len}" height="24" viewBox="0 0 ${len} 24"><defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F4E8EE"/><stop offset="1" stop-color="#D7BFCB"/></linearGradient></defs>
  <path d="M0 12 L38 3 H${len - 12} a9 9 0 0 1 0 18 H38 Z" fill="url(#sb)"/><path d="M0 12 L13 9 V15 Z" fill="#6B4A5C"/></svg></div>`;
const chip = (t, dark) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;background:${dark ? 'rgba(255,255,255,.12)' : '#fff'};border:1.5px solid ${dark ? 'rgba(255,214,231,.4)' : 'rgba(178,75,121,.18)'};color:${dark ? '#FFF4F8' : P.plum};font:800 17px Nunito;box-shadow:0 8px 20px -14px rgba(46,15,36,.5)"><span style="color:${dark ? '#FF8EBE' : P.rose}">♥</span>${t}</span>`;
const label = (x, y, t, dark) => `<div style="${abs(x, y, `z-index:12;font:800 15px Nunito;letter-spacing:.16em;text-transform:uppercase;color:${dark ? '#F4C9DA' : P.muted}`)}">${t}</div>`;

const PHOTOS = {
  async '01-cover'() {
    const light = await spread(L, DAY, { fill: FILL_DAY, rects: { one: [DAY, 'The one thing'] } });
    const dark = await spread(D, DAY2, { fill: FILL_DAY_DARK });
    const T1 = ptablet(light, 600, 150, 560, { z: 6, light: true });
    const T2 = ptablet(dark, 1050, 230, 420, { rot: 5, z: 4 });
    const one = T1.at(light.rects.one, 'r');
    return photo(`<div style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:0;background:radial-gradient(760px 560px at 82% 12%,rgba(255,170,205,.45),transparent 62%),radial-gradient(620px 520px at 4% 96%,rgba(240,150,185,.35),transparent 60%),linear-gradient(155deg,#FFF6F9,#F6DEE8)`)}"></div>
      <div style="${abs(78, 96, 'width:500px;z-index:10')}">
        <div style="display:inline-block;padding:11px 26px 11px 20px;background:linear-gradient(90deg,${P.rose},#8E2F5E);color:#fff;font:800 16px Nunito;letter-spacing:.2em;text-transform:uppercase;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%)">Portrait · upright iPad</div>
        ${title(`2027<br>${em('Portrait')}<br>Digital<br>Planner`, 92)}
        <div style="width:440px">${lead('Hyperlinked for GoodNotes, Notability and Android tablets. A full page for every day.', P.muted, 22)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px;width:470px">${[`${FACTS.pages} pages`, 'Light + Dark mode', 'Dated + Undated', 'Mon or Sun start'].map((t) => chip(t)).join('')}</div></div>
      ${T2.html}${T1.html}
      ${stylus(one.x - 40, one.y + 30, 380, 52)}
      ${label(640, 1080, 'Light · Blush')}${label(1130, 1080, 'Dark · Plum Night')}`);
  },

  async '02-whats-inside'() {
    const idx = await spread(L, 'index');
    const T1 = ptablet(idx, 900, 170, 520);
    const tiles = [[FACTS.pages, 'pages in the 2027 planner'], [FACTS.links, 'links, every date tappable'], ['365', 'days, each with its own full page'], ['57', 'weekly pages, plus 13 months'], ['32', 'ADHD-friendly tools'], ['2', 'looks: Light and Dark mode'], ['4', 'versions: 2027 or undated, Monday or Sunday start'], ['5', 'covers + 2 sticker pages']];
    return photo(`<div style="${abs(80, 80, 'width:780px;z-index:10')}">${kick('Everything you get')}${title(`One portrait planner, ${em('all of this')} inside.`, 58)}</div>
      <div style="${abs(80, 330, 'width:760px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:10')}">${tiles.map(([n, t]) => `<div style="background:#fff;border-radius:22px;padding:18px 22px;box-shadow:0 0 0 1px rgba(78,26,59,.06),0 14px 30px -20px rgba(46,15,36,.45)"><div style="font:600 40px/1 Fraunces;color:${P.rose}">${n}</div><div style="font:700 16px/1.35 Nunito;color:${P.plum};margin-top:8px">${t}</div></div>`).join('')}</div>
      ${T1.html}`);
  },

  async '03-daily-page'() {
    const day = await spread(L, DAY, { fill: FILL_DAY, rects: { one: [DAY, 'The one thing'], time: [DAY, 'Time blocks'], top: [DAY, 'Top 3'], basics: [DAY, 'Basics'], brain: [DAY, 'Brain dump'], win: [DAY, 'One win'], nav: [`${DAY} .mh .mnav`] } });
    const Tb = ptablet(day, 530, 150, 600);
    const r = day.rects;
    return photo(`<div style="${abs(60, 70, 'width:440px;z-index:10')}">${kick('A full page for every day')}${title(`Room to ${em('write.')}`, 64)}${lead('Portrait gives each day a whole page: big boxes, easy to write in.', P.muted, 20)}</div>
      ${Tb.html}
      ${callout(60, 430, 300, 'star', 'The one thing', 'If this gets done, the day counts.', Tb.at(r.one, 'l'))}
      ${callout(60, 640, 300, 'clock', 'Time blocks', '6am to 11pm, for the days you want them.', Tb.at(r.time, 'l'))}
      ${callout(60, 860, 300, 'coin', 'Spent today', 'A small money check, every day.', Tb.at(r.win, 'l'))}
      ${callout(1190, 150, 270, 'arrows', 'Tap to move', 'Week, month, next and previous day.', Tb.at(r.nav, 'r'))}
      ${callout(1190, 400, 270, 'check', 'Top 3', 'Three tasks, not thirty.', Tb.at(r.top, 'r'))}
      ${callout(1190, 610, 270, 'drop', 'The basics', 'Water, food, move, rest, meds.', Tb.at(r.basics, 'r'))}
      ${callout(1190, 830, 270, 'brain', 'Brain dump', 'Empty your head, sort it later.', Tb.at(r.brain, 'r'))}`);
  },

  async '04-weekly'() {
    const wk = await spread(L, WEEK, { fill: FILL_WEEK_L(WEEK), rects: { three: [WEEK, "This week's 3"], day: [`${WEEK} .day:nth-of-type(3)`] } });
    const WEEK_R = 'section:has(a.dh[href="#d-2027-03-18"])';
    const wk2 = await spread(L, WEEK_R, { fill: FILL_WEEK_R(WEEK_R) });
    const T1 = ptablet(wk, 360, 200, 510, { z: 5 });
    const T2 = ptablet(wk2, 920, 215, 490, { rot: 3, z: 4 });
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('57 weekly pages')}${title(`Three things a week. ${em('That’s the plan.')}`, 56)}</div>
      ${T1.html}${T2.html}
      ${callout(60, 420, 270, 'star', "This week's 3", 'Plus a “not this week” box.', T1.at(wk.rects.three, 'l'))}
      ${callout(60, 700, 270, 'sparkle', 'One thing per day', 'Small, clear and doable.', T1.at(wk.rects.day, 'l'))}
      ${callout(1200, 960, 270, 'heart', 'Wins + brain dump', 'Thursday to Sunday on page 2.')}`);
  },

  async '05-month-year'() {
    const mo = await spread(L, 'm-2027-3', { fill: FILL_MONTH_P });
    const yr = await spread(L, 'year');
    const T1 = ptablet(mo, 260, 205, 540, { z: 5 });
    const T2 = ptablet(yr, 830, 215, 520, { rot: 3, z: 4 });
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Months and the whole year')}${title(`Tap any date, ${em('open that day.')}`, 56)}</div>
      ${T1.html}${T2.html}
      ${label(380, 1020, 'Monthly calendar · 13 months')}${label(1000, 1020, 'Year at a glance')}`);
  },

  async '06-light-dark'() {
    const a = await spread(L, 'm-2027-3', { fill: FILL_MONTH_P });
    const b = await spread(D, 'm-2027-3', { fill: FILL_MONTH_P.replaceAll('#33264F', DARK_INK) });
    const T1 = ptablet(a, 300, 200, 450, { z: 5, light: true });
    const T2 = ptablet(b, 780, 200, 450, { z: 5 });
    return photo(`<div style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:0;background:linear-gradient(90deg,#FFF6F9 0 50%,#4A1A3C 50%)`)}"></div>
      <div style="${abs(80, 70, 'width:640px;text-align:center;z-index:10')}">${kick('Light mode')}${title(`${em('Blush')} for the day`, 50)}</div>
      <div style="${abs(780, 70, 'width:640px;text-align:center;z-index:10')}">${kick('Dark mode', '#F4C9DA')}${title(`${em('Plum Night', '#FFB3D1')} for the night`, 50, '#FFF4F8')}</div>
      ${T1.html}${T2.html}
      <div style="${abs(0, 1060, `width:${W}px;text-align:center;z-index:12;font:800 17px Nunito;letter-spacing:.14em;text-transform:uppercase;color:#C9A3B6`)}">Both included · same pages, same links</div>`, { mark: false });
  },

  async '07-toolkit'() {
    const tk = await spread(L, 'toolkit');
    const dp = await spread(L, '#dopamine', { fill: FILL_DOPA });
    const T1 = ptablet(tk, 240, 170, 560, { z: 5 });
    const T2 = ptablet(dp, 820, 180, 540, { rot: 3, z: 4 });
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('32 tools · ADHD-friendly')}${title(`For the ${em('busy-brain')} days.`, 56)}</div>
      ${T1.html}${T2.html}
      <div style="${abs(60, 960, 'width:250px;z-index:12')}">${pill('Focus sessions', 'clock')}</div>
      <div style="${abs(1270, 960, 'width:240px;z-index:12')}">${pill('Dopamine menu', 'sparkle')}</div>`);
  },

  async '08-money'() {
    const m = await spread(L, 'money', { fill: FILL_MONEY });
    const s = await spread(L, 'savings');
    const T1 = ptablet(m, 240, 170, 560, { z: 5 });
    const T2 = ptablet(s, 820, 180, 540, { rot: 3, z: 4 });
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Money pages inside')}${title(`Budget, bills, ${em('savings')}, debt.`, 56)}</div>
      ${T1.html}${T2.html}
      <div style="${abs(0, 1010, `width:${W}px;text-align:center;z-index:12;font:800 16px Nunito;letter-spacing:.14em;text-transform:uppercase;color:${P.muted}`)}">Budget & bills · subscriptions · savings & sinking funds · debt payoff & spending log</div>`);
  },

  async '09-covers-stickers'() {
    const c1 = await spread(L, 'cover'), c2 = await spread(L, 'cover3'), c3 = await spread(D, 'cover2'), st = await spread(L, 'stickers2');
    const a = ptablet(c1, 90, 300, 300, { rot: -4, z: 3 }), b = ptablet(c2, 330, 260, 300, { z: 4 }), c = ptablet(c3, 570, 300, 300, { rot: 4, z: 3 });
    const T = ptablet(st, 960, 170, 460, { z: 5 });
    return photo(`<div style="${abs(80, 70, 'width:820px;z-index:10')}">${kick('Make it yours')}${title(`5 covers, ${em('stickers')} and 6 sections you name.`, 50)}</div>
      ${a.html}${b.html}${c.html}${T.html}`);
  },

  async '10-versions'() {
    const steps = [['download', 'Download', 'After you buy, open Purchases on Etsy and download the files.'], ['book', 'Open in your app', 'Unzip, then import the PDF into GoodNotes, Notability, Xodo or similar.'], ['tap', 'Tap & plan', 'Hold your tablet upright, use the tabs and links.']];
    const files = [['Light · Monday start', '2027 + Undated'], ['Light · Sunday start', '2027 + Undated'], ['Dark · Monday start', '2027 + Undated'], ['Dark · Sunday start', '2027 + Undated']];
    const apps = ['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil'];
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('What you download', '#F4C9DA')}${title(`4 files, ${em('ready in minutes.', P.pink)}`, 58, '#FFF1F6')}</div>
      <div style="${abs(110, 250, 'width:1280px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;z-index:10')}">${files.map(([t, d], k) => `<div style="background:${k < 2 ? '#FFF6F9' : 'rgba(255,255,255,.08)'};border:1.5px solid ${k < 2 ? '#fff' : 'rgba(255,255,255,.16)'};border-radius:22px;padding:22px 22px">
        <div style="display:flex;align-items:center;gap:10px;color:${k < 2 ? P.rose : P.pink}">${ic('download', 24)}<b style="font:800 13px Nunito;letter-spacing:.14em;text-transform:uppercase">zip ${k + 1}</b></div>
        <div style="font:600 25px/1.15 Fraunces;color:${k < 2 ? P.plum : '#FFF1F6'};margin-top:12px">${t}</div><div style="font:700 16px Nunito;color:${k < 2 ? P.muted : '#E9C3D3'};margin-top:6px">${d} + start guide</div></div>`).join('')}</div>
      <div style="${abs(110, 520, 'width:1280px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;z-index:10')}">${steps.map(([i, t, d], k) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:26px;padding:26px 26px">
        <div style="display:flex;align-items:center;gap:14px"><span style="width:48px;height:48px;border-radius:50%;background:${P.pink};color:${P.deep};display:grid;place-items:center;font:600 24px Fraunces">${k + 1}</span>${ic(i, 28, P.pink)}</div>
        <div style="font:600 28px Fraunces;color:#FFF1F6;margin-top:16px">${t}</div><div style="font:600 17px/1.45 Nunito;color:#E9C3D3;margin-top:8px">${d}</div></div>`).join('')}</div>
      <div style="${abs(80, 860, 'width:1340px;text-align:center;z-index:10')}"><div style="font:800 15px Nunito;letter-spacing:.18em;text-transform:uppercase;color:#E9C3D3;margin-bottom:14px">Works on iPad, Android tablets and Chromebooks</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${apps.map((t) => pill(t, 'check')).join('')}</div>
        <div style="font:600 15px Nunito;color:#C9A3B6;margin-top:18px">Digital download, nothing is shipped. For personal use. An ADHD-friendly layout, not medical advice.</div></div>`, { dark: true });
  }
};

const browser = await chromium.launch();
const shot = await initShots(browser);
await shot.setViewportSize({ width: 1024, height: 1366 });
const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const only = process.argv.slice(2);
for (const [name, fn] of Object.entries(PHOTOS)) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const html = await fn();
  await out.setContent(html, { waitUntil: 'load' });
  await out.evaluate(() => document.fonts.ready);
  await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 90 });
  console.log(name);
}
await browser.close();
