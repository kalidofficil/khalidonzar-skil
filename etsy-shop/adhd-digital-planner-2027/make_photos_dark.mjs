// Etsy listing photos for the Dark Mode (Plum Night) listing of the QuietWins Planner.
//   node make_photos_dark.mjs          all photos
//   node make_photos_dark.mjs 01 03    only some
// Output: listing-photos-dark/NN-name.jpg, 3000 x 2250 (4:3). Every page shown is a real Plum Night spread,
// rendered from the same HTML as the PDF in the Plum Night zip. Sample handwriting shows pages in use.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { THEMES } from './build.mjs';
import { spread, tablet, card, callout, ic, kick, title, em, lead, photo, abs, P, W, H, DAY, DAY2, FILL_DAY, WEEK, FILL_WEEK, FILL_MONTH, FILL_DOPA, initShots } from './make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./listing-photos-dark/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const T = 'plumnight';
const INK = '#FFE3EE', SOFT = '#E9C3D3', PINK = P.pink;
const FILL_DAY_DARK = FILL_DAY.replaceAll('#33264F', INK);
const FILL_MONEY = `
  HW.ck('#money', 'Money in', ['Salary  2,400', 'Side job  180'], []);
  HW.ck('#money', 'Savings & goals', ['Trip fund  150', 'Rainy day  100'], []);`;
const H1 = (t, size = 60) => title(t, size, '#FFF1F6');
const E = (t) => em(t, PINK);
const K = (t) => kick(t, '#F4C9DA');
const L = (t, size = 22) => lead(t, SOFT, size);
const dpill = (t, icon) => `<span style="display:inline-flex;align-items:center;gap:9px;padding:11px 18px;border-radius:999px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.18);color:#FFF1F6;font:800 17px Nunito">${icon ? ic(icon, 19, PINK) : ''}${t}</span>`;
const dark = { dark: true };

// ---------- cover v2 kit: light tablet frame, stylus and stickers ----------
function lightTablet(shot, x, y, w, { rot = 0, z = 3 } = {}) {
  const bz = w * 0.034, sw = w - bz * 2, sc = sw / 1366, sh = 1024 * sc, h = sh + bz * 2;
  const html = `<div style="${abs(x + w * 0.06, y + h - w * 0.02, `width:${w * 0.88}px;height:${w * 0.08}px;border-radius:50%;background:radial-gradient(closest-side,rgba(30,6,22,.55),transparent);filter:blur(12px);transform:rotate(${rot}deg);z-index:${z - 1}`)}"></div>
    <div style="${abs(x, y, `width:${w}px;height:${h}px;border-radius:${w * 0.05}px;transform:rotate(${rot}deg);z-index:${z};background:linear-gradient(145deg,#FFFFFF,#F6E3EC 45%,#E9C6D6);box-shadow:0 0 0 ${w * 0.004}px #E7A9C0,0 0 0 ${w * 0.009}px rgba(255,214,231,.55),0 46px 80px -34px rgba(20,4,15,.75)`)}">
      <img src="${shot.src}" style="${abs(bz, bz, `width:${sw}px;height:${sh}px;border-radius:${w * 0.02}px;box-shadow:0 0 0 1.5px rgba(78,26,59,.25)`)}"></div>`;
  return { html, pt: (px, py) => ({ x: x + bz + px * sc, y: y + bz + py * sc }), h, w };
}
/** Stylus lying with its tip at (x, y), body going down-right. */
const stylus = (x, y, len, ang) => `<div style="${abs(x, y - 13, `width:${len}px;height:26px;z-index:14;transform-origin:0 50%;transform:rotate(${ang}deg);filter:drop-shadow(0 16px 14px rgba(20,4,15,.45))`)}">
  <svg width="${len}" height="26" viewBox="0 0 ${len} 26"><defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F7E6EE"/><stop offset="1" stop-color="#D9B3C5"/></linearGradient></defs>
  <path d="M0 13 L40 4 H${len - 14} a9 9 0 0 1 9 9 a9 9 0 0 1 -9 9 H40 Z" fill="url(#sb)"/><path d="M0 13 L14 9.8 V16.2 Z" fill="#6B4A5C"/>
  <rect x="${len * 0.62}" y="4" width="16" height="18" fill="#F0609E"/><rect x="${len * 0.62 + 22}" y="4" width="5" height="18" fill="#FFB3D1"/></svg></div>`;
const SPARK = (x, y, s, c, r = 0) => `<svg style="${abs(x, y, `width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg)`)}" viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="${c}"/></svg>`;
const HEART = (x, y, s, c, r = 0) => `<svg style="${abs(x, y, `width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg);filter:drop-shadow(0 6px 8px rgba(20,4,15,.35))`)}" viewBox="0 0 40 36"><path d="M20 35S2 23.5 2 12C2 6 6.5 2 11.5 2 15 2 18 4 20 7 22 4 25 2 28.5 2 33.5 2 38 6 38 12 38 23.5 20 35 20 35Z" fill="${c}" stroke="#fff" stroke-width="3"/></svg>`;
const TAPE = (x, y, w, r) => `<div style="${abs(x, y, `width:${w}px;height:38px;z-index:27;transform:rotate(${r}deg);opacity:.9;background:repeating-linear-gradient(45deg,#F7A8C8 0 12px,#FFD6E7 12px 24px);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 6px),transparent 100%);box-shadow:0 4px 8px -4px rgba(20,4,15,.4)`)}"></div>`;
const NOTE = (x, y, txt, r, w) => `<div style="${abs(x, y, `width:${w}px;z-index:28;transform:rotate(${r}deg);padding:26px 18px 18px;background:#FFF4F8;border-radius:6px;box-shadow:0 18px 26px -14px rgba(20,4,15,.6);text-align:center;font:600 33px/1.05 Caveat;color:#B5175E`)}">
  <div style="position:absolute;left:50%;top:-14px;width:110px;height:30px;margin-left:-55px;transform:rotate(3deg);background:repeating-linear-gradient(45deg,#F7A8C8 0 10px,#FFD6E7 10px 20px);opacity:.9"></div>${txt}</div>`;
const STAR = (l1, l2, x, y, s) => { const pts = []; for (let i = 0; i < 32; i++) { const a = Math.PI * i / 16, rr = i % 2 ? 41 : 50; pts.push((50 + rr * Math.cos(a)).toFixed(1) + ',' + (50 + rr * Math.sin(a)).toFixed(1)); }
  return `<div style="${abs(x, y, `width:${s}px;height:${s}px;z-index:29;transform:rotate(-10deg);filter:drop-shadow(0 18px 22px rgba(20,4,15,.5))`)}"><svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8EBE"/><stop offset="1" stop-color="#C21D6A"/></linearGradient></defs><polygon points="${pts.join(' ')}" fill="url(#sg)"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-opacity=".6" stroke-dasharray="2 2.4" stroke-width="1"/></svg>
  <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:#fff"><div><div style="font:600 ${s * .22}px/1 Fraunces;letter-spacing:-.03em">${l1}</div><div style="font:800 ${s * .072}px/1.15 Nunito;letter-spacing:.12em;text-transform:uppercase;margin-top:4px">${l2.replace(' ', '<br>')}</div></div></div></div>`; };

const PHOTOS = {
  async '01-cover'() {
    // v2: lighter plum background, a big light-frame tablet with the real filled daily spread,
    // the real Plum Night cover behind it, a stylus circling "the one thing", and stickers.
    const day = await spread(T, DAY, { fill: FILL_DAY_DARK, rects: { one: [DAY, 'The one thing'] } });
    const cover = await spread(T, 'cover');
    const main = lightTablet(day, 548, 300, 900, { z: 6 });
    const back = lightTablet(cover, 1030, 58, 410, { rot: 7, z: 3 });
    const one = day.rects.one;
    const c1 = main.pt(one.x - 6, one.y - 4), c2 = main.pt(one.x + one.w + 6, one.y + one.h + 4);
    const ring = `<svg style="${abs(c1.x - 24, c1.y - 22, `width:${c2.x - c1.x + 48}px;height:${c2.y - c1.y + 44}px;z-index:12;overflow:visible`)}" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d="M8 52 C 6 14, 60 6, 92 22 C 104 34, 98 82, 56 92 C 22 98, 2 80, 10 44 C 14 30, 30 20, 48 16" fill="none" stroke="#FF8EBE" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" style="stroke-width:5px"/></svg>`;
    const tip = { x: c2.x + 6, y: c2.y + 14 };
    const scribble = `<div style="${abs(640, 226, 'z-index:13;transform:rotate(-4deg);font:700 48px/1 Caveat;color:#FFC4DC;white-space:nowrap;text-shadow:0 2px 10px rgba(40,6,30,.5)')}">start here ♡</div>
      <svg style="${abs(540, 262, 'width:120px;height:200px;z-index:13;overflow:visible')}" viewBox="0 0 120 200"><path d="M92 8 C 30 14, 14 70, 48 150 M30 136 L50 156 L64 130" fill="none" stroke="#FFC4DC" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return photo(`<div style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:0;background:radial-gradient(760px 560px at 78% 18%,rgba(255,150,200,.38),transparent 62%),radial-gradient(620px 520px at 8% 92%,rgba(240,96,158,.30),transparent 60%),linear-gradient(150deg,#7C3068 0%,#5C2150 48%,#431839 100%)`)}"></div>
      <div style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:1;background-image:radial-gradient(rgba(255,214,231,.16) 1.6px,transparent 1.8px);background-size:30px 30px`)}"></div>
      <div style="${abs(78, 86, 'width:470px;z-index:10')}">
        <div style="display:inline-block;padding:11px 26px 11px 20px;background:linear-gradient(90deg,#FF8EBE,#F0609E);color:#4A0F33;font:800 16px Nunito;letter-spacing:.2em;text-transform:uppercase;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%);box-shadow:0 10px 20px -10px rgba(0,0,0,.4)">Plum Night · dark mode</div>
        <div style="font:600 96px/1 Fraunces;letter-spacing:-.03em;color:#FFF4F8;margin-top:22px">2027 <em style="font-style:italic;color:#FFB3D1">Dark<br>Mode</em><br>Digital<br>Planner</div>
        <div style="font:600 22px/1.42 Nunito;color:#F7D9E6;margin-top:20px;width:420px">ADHD-friendly and hyperlinked, for GoodNotes, Notability and Android tablets.</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px;width:450px">${['343 pages', 'Dated + undated', 'Daily pages', 'Easy on the eyes'].map((t) => `<span style="padding:11px 18px;border-radius:999px;background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.08));border:1.5px solid rgba(255,214,231,.45);color:#FFF4F8;font:800 17px Nunito"><span style="color:#FF8EBE">♥</span> ${t}</span>`).join('')}</div></div>
      ${back.html}${main.html}${ring}${scribble}
      ${stylus(tip.x, tip.y, 440, 48)}
      ${STAR('10k+', 'tappable links', 432, 838, 196)}
      ${NOTE(1196, 930, 'plan the day,<br>even at night ♡', 5, 240)}
      ${TAPE(1062, 64, 150, -18)}${TAPE(1330, 118, 130, 24)}
      ${HEART(512, 250, 50, '#F0609E', -12)}${HEART(1440, 520, 40, '#FF8EBE', 14)}
      ${SPARK(92, 30, 30, '#FFB3D1')}${SPARK(980, 40, 26, '#FFD6E7', 20)}${SPARK(1460, 380, 22, '#FFB3D1')}${SPARK(500, 1040, 28, '#FFD6E7')}${SPARK(40, 720, 20, '#FF8EBE')}${SPARK(1000, 1060, 20, '#FFB3D1')}`, dark);
  },

  async '02-whats-inside'() {
    const idx = await spread(T, 'index');
    const T1 = tablet(idx, 760, 330, 680);
    const tiles = [['343', 'pages in the 2027 version'], ['10,000+', 'links, every date tappable'], ['Every day', 'of 2027 has its own page'], ['57', 'weekly spreads'], ['32', 'ADHD-friendly tools'], ['1', 'dark colour: Plum Night'], ['4', 'versions: 2027 or undated, Mon or Sun start'], ['5', 'covers + 2 sticker sheets']];
    return photo(`<div style="${abs(80, 80, 'width:1340px;z-index:10')}">${K('Everything you get')}${H1(`One dark planner, ${E('all of this')} inside.`, 62)}</div>
      <div style="${abs(80, 260, 'width:640px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:10')}">${tiles.map(([n, t]) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:22px;padding:20px 22px"><div style="font:600 42px/1 Fraunces;color:${PINK}">${n}</div><div style="font:700 16.5px/1.35 Nunito;color:#FFF1F6;margin-top:8px">${t}</div></div>`).join('')}</div>
      ${T1.html}`, dark);
  },

  async '03-daily-page'() {
    const day = await spread(T, DAY, { fill: FILL_DAY_DARK, rects: { one: [DAY, 'The one thing'], time: [DAY, 'Time blocks'], basics: [DAY2, 'Basics'], brain: [DAY2, 'Brain dump'], win: [DAY, 'One win'], nav: [`${DAY2} .mh .mnav`] } });
    const Tb = tablet(day, 330, 255, 840);
    const r = day.rects;
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${K('A page for every day')}${H1(`Plan the day, ${E('even at night.')}`)}</div>
      ${Tb.html}
      ${callout(40, 300, 260, 'star', 'The one thing', 'If this gets done, the day counts.', Tb.at(r.one, 'l'))}
      ${callout(40, 560, 260, 'clock', 'Time blocks', '6am to 11pm, for the days you want them.', Tb.at(r.time, 'l'))}
      ${callout(40, 820, 260, 'heart', 'Spent today + one win', 'Notice money and progress.', Tb.at(r.win, 'b'))}
      ${callout(1200, 330, 260, 'arrows', 'Tap to move', 'Week, month, next and previous day.', Tb.at(r.nav, 'r'))}
      ${callout(1200, 590, 260, 'drop', 'The basics', 'Water, food, move, rest, meds.', Tb.at(r.basics, 'r'))}
      ${callout(1200, 830, 260, 'brain', 'Brain dump', 'Empty your head, sort it later.', Tb.at(r.brain, 'r'))}`, dark);
  },

  async '04-weekly'() {
    const wk = await spread(T, WEEK, { fill: FILL_WEEK(WEEK), rects: { three: [WEEK, "This week's 3"], day: [`${WEEK} .page.l .day:nth-of-type(3)`], wins: [WEEK, 'Wins'], brain: [WEEK, 'Brain dump'] } });
    const Tb = tablet(wk, 330, 255, 840);
    const r = wk.rects;
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${K('57 weekly spreads')}${H1(`Three things a week. ${E('That’s the plan.')}`)}</div>
      ${Tb.html}
      ${callout(40, 330, 260, 'star', "This week's 3", 'Plus a “not this week” box to park the rest.', Tb.at(r.three, 'l'))}
      ${callout(40, 680, 260, 'sparkle', 'One thing per day', 'Small, clear and doable.', Tb.at(r.day, 'l'))}
      ${callout(1200, 520, 260, 'heart', 'Wins', 'See what you did, not what you missed.', Tb.at(r.wins, 'r'))}
      ${callout(1200, 820, 260, 'brain', 'Brain dump', 'For everything that pops up.', Tb.at(r.brain, 'b'))}`, dark);
  },

  async '05-month-year'() {
    const mo = await spread(T, 'm-2027-3', { fill: FILL_MONTH.replaceAll('#33264F', INK) });
    const yr = await spread(T, 'year');
    const T1 = tablet(mo, 470, 300, 960, { z: 4 });
    const T2 = tablet(yr, 70, 560, 520, { rot: -4, z: 6 });
    return photo(`<div style="${abs(80, 80, 'width:600px;z-index:10')}">${K('Months & year')}${H1(`See the big picture, ${E('gently.')}`)}
        ${L('13 months (with a bonus December 2026) and a year at a glance. Tap any date to open that day.')}</div>
      ${T1.html}${T2.html}`, dark);
  },

  async '06-toolkit'() {
    const ids = [['dopamine', 'Dopamine menu'], ['brain', 'Brain dump + sort it'], ['smaller', 'Make it smaller'], ['rough', 'Rough day plan'], ['energy', 'Energy budget + year in pixels'], ['focus', 'Focus sessions + body doubling']];
    const shots = [];
    for (const [id] of ids) shots.push(await spread(T, id, id === 'dopamine' ? { fill: FILL_DOPA } : {}));
    const lab = (s) => s.replace(`color:${P.plum}`, 'color:#FFF1F6');
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${K('ADHD-friendly toolkit')}${H1(`32 tools for the ${E('busy-brain')} days.`)}</div>
      ${ids.map(([, label], i) => lab(card(shots[i], 95 + (i % 3) * 445, 270 + Math.floor(i / 3) * 400, 420, { label }))).join('')}`, dark);
  },

  async '07-money'() {
    const ids = [['money', 'Monthly budget + bills checklist'], ['subs', 'Subscriptions + 48-hour pause'], ['savings', 'Savings + sinking funds'], ['debt', 'Debt payoff + spending log']];
    const shots = [];
    for (const [id] of ids) shots.push(await spread(T, id, id === 'money' ? { fill: FILL_MONEY } : {}));
    const lab = (s) => s.replace(`color:${P.plum}`, 'color:#FFF1F6');
    return photo(`<div style="${abs(80, 80, 'width:520px;z-index:10')}">${K('Money pages')}${H1(`Money, ${E('without')} the dread.`, 62)}
        ${L('Safe-to-spend box, bills you tick off, a pause before impulse buys, and savings you colour in.', 23)}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">${dpill('Any currency', 'coin')}${dpill('No bank login', 'check')}</div></div>
      ${ids.map(([, label], i) => lab(card(shots[i], 640 + (i % 2) * 420, 120 + Math.floor(i / 2) * 470, 395, { label }))).join('')}`, dark);
  },

  async '08-covers-stickers'() {
    const covers = [];
    for (const id of ['cover', 'cover2', 'cover3', 'cover4', 'cover5']) covers.push(await spread(T, id));
    const st = await spread(T, 'stickers2');
    return photo(`<div style="${abs(80, 80, 'width:560px;z-index:10')}">${K('Make it yours')}${H1(`5 covers,<br>${E('lots')} of stickers.`, 62)}
        ${L('Busy-brain words, mood faces, energy batteries and progress bars. Copy and paste with the lasso tool.')}</div>
      ${covers.map((c, i) => card(c, 80 + i * 112, 640 - (i % 2) * 26, 300, { rot: -8 + i * 4, z: 3 + i })).join('')}
      ${tablet(st, 690, 230, 760).html}`, dark);
  },

  async '09-versions'() {
    const a1 = await spread(T, WEEK);
    const a2 = await spread(T, 'w-1', { ed: 'undated-sun' });
    const apps = ['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil', 'Any PDF app with links'];
    const lab = (s) => s.replace(`color:${P.plum}`, 'color:#FFF1F6');
    return photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${K('4 versions in the download')}${H1(`Dated 2027 ${E('and')} undated.`)}</div>
      ${lab(card(a1, 110, 260, 600, { label: '2027 · Monday or Sunday start · bonus Dec 2026' }))}
      ${lab(card(a2, 790, 260, 600, { label: 'Undated · Monday or Sunday start · start any month' }))}
      <div style="${abs(80, 800, 'width:1340px;text-align:center;z-index:10')}"><div style="font:800 17px Nunito;letter-spacing:.18em;text-transform:uppercase;color:${SOFT};margin-bottom:16px">Works on iPad, Android tablets and Chromebooks</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${apps.map((t) => dpill(t, 'check')).join('')}</div></div>`, dark);
  },

  async '10-how-it-works'() {
    const steps = [['download', 'Download', 'After you buy, open Purchases on Etsy and download the zip.'], ['book', 'Open in your app', 'Unzip, then import the PDF into GoodNotes, Notability, Xodo or similar.'], ['tap', 'Tap & plan', 'Use the tabs and links. Duplicate any page you need more of.']];
    return photo(`<div style="${abs(80, 90, 'width:1340px;text-align:center;z-index:10')}">${K('How it works')}${H1(`Ready in ${E('3 minutes.')}`, 66)}</div>
      <div style="${abs(110, 330, 'width:1280px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px;z-index:10')}">${steps.map(([i, t, d], k) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:28px;padding:34px 30px">
        <div style="display:flex;align-items:center;gap:14px"><span style="width:54px;height:54px;border-radius:50%;background:${PINK};color:${P.deep};display:grid;place-items:center;font:600 26px Fraunces">${k + 1}</span>${ic(i, 30, PINK)}</div>
        <div style="font:600 32px Fraunces;color:#FFF1F6;margin-top:22px">${t}</div><div style="font:600 19px/1.45 Nunito;color:${SOFT};margin-top:10px">${d}</div></div>`).join('')}</div>
      <div style="${abs(110, 760, `width:1280px;display:grid;grid-template-columns:1fr 1fr;gap:28px;z-index:10;font:600 18px/1.5 Nunito;color:${SOFT}`)}">
        <div><b style="color:#FFF1F6;font-weight:800">In the download:</b> 1 zip in Plum Night (dark mode) with the 4 versions and a how-to-start guide.</div>
        <div><b style="color:#FFF1F6;font-weight:800">Good to know:</b> digital download, nothing is shipped. For personal use. An ADHD-friendly layout, not medical advice.</div></div>`, dark);
  },
};

if (!THEMES[T]?.dark) throw new Error('Plum Night theme not found');
const browser = await chromium.launch();
await initShots(browser);
const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const only = process.argv.slice(2);
for (const [name, fn] of Object.entries(PHOTOS)) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  await out.setContent(await fn(), { waitUntil: 'load' });
  await out.evaluate(() => document.fonts.ready);
  await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 90 });
  console.log(name);
}
await browser.close();
