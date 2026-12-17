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

const PHOTOS = {
  async '01-cover'() {
    const day = await spread(T, DAY, { fill: FILL_DAY_DARK });
    const cover = await spread(T, 'cover');
    const T1 = tablet(day, 520, 300, 940, { z: 5 });
    const T2 = tablet(cover, 1010, 95, 420, { rot: 6, z: 3 });
    return photo(`<div style="${abs(78, 92, 'width:470px;z-index:10')}">${K('Plum Night · dark mode')}
        ${H1(`2027 ${E('Dark Mode')}<br>Digital<br>Planner`, 92)}
        <div style="width:410px">${L('ADHD-friendly and hyperlinked, for GoodNotes, Notability and Android tablets.')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px">${dpill('343 pages', 'book')}${dpill('Daily pages', 'sun')}${dpill('Dated + undated', 'calendar')}${dpill('Dark background', 'moon')}</div></div>
      ${T2.html}${T1.html}
      <div style="${abs(398, 846, `z-index:12;width:150px;height:150px;border-radius:50%;background:${PINK};color:${P.deep};display:grid;place-items:center;text-align:center;transform:rotate(-10deg);box-shadow:0 18px 30px -14px rgba(0,0,0,.6)`)}"><div><div style="font:600 40px/1 Fraunces">10k+</div><div style="font:800 14px/1.2 Nunito;letter-spacing:.06em;margin-top:6px">TAPPABLE<br>LINKS</div></div></div>`, dark);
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
