// QuietWins Ultimate 2027 Digital Planner: hyperlinked PDF for GoodNotes, Notability, Noteshelf, Samsung Notes, Xodo.
// Every page is HTML/CSS printed to PDF by Chromium, which keeps <a href="#id"> as working links in the PDF.
//   node build.mjs                      -> every theme x orientation x week start into dist/
//   node build.mjs lilac P mon          -> one file (fast preview)
// Themes: lilac (Lavender Dream), rose (Blush Ribbon), night (Midnight Navy, dark mode). Orientation: P portrait, L landscape.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { I, icon, bow, star4, moon, pearl, sprig, bouquet } from './art.mjs';
import { STICKERS, stickerSvg } from './stickers.mjs';
import { illoSvg, PAL } from './illus.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'dist/';
mkdirSync(OUT, { recursive: true });

// ---------- themes ----------
// Brand palette: dusty lavender, baby pink, deep navy, warm ivory, champagne gold, powder blue, soft mauve.
// Every section has its own colour (sec): deep = text accents, mid = tabs & washi, soft = fills.
const SEC = {
  home: ['#8B78C4', '#C9B9EC', '#F1ECFA'], year: ['#B38A4E', '#E6CC96', '#FAF2E2'], month: ['#8B78C4', '#C9B9EC', '#F1ECFA'],
  week: ['#5F8BBD', '#B4D0EE', '#EAF2FB'], day: ['#C8728F', '#F5BFCF', '#FCEAF0'], life: ['#A8698C', '#DDB0CB', '#F8EBF3'],
  notes: ['#5F8BBD', '#B4D0EE', '#EAF2FB'], stk: ['#C8728F', '#F5BFCF', '#FCEAF0'],
};
const SEC_DARK = Object.fromEntries(Object.entries(SEC).map(([k, [d, m]]) => [k, [m, m, '#2E3760']]));
export const THEMES = {
  lilac: { name: 'Lavender-Dream', ink: '#26315A', acc: '#8B78C4', soft: '#EFE9F9', soft2: '#F7F3FC', paper: '#FFFCF8', desk: '#EDE4F6', blush: '#F5C4D2', gold: '#D2AF74', line: '#E2DAEE', muted: '#7A7E9C', navy: '#26315A', onAcc: '#FFFFFF', dark: false, sec: SEC, pal: 'light', tabs: ['#DCD0F2', '#F8D5E0', '#D4E4F5', '#EBD5E4', '#F3E5C6'] },
  rose: { name: 'Blush-Ribbon', ink: '#2E3557', acc: '#C8728F', soft: '#FCE8EE', soft2: '#FEF4F7', paper: '#FFFCFA', desk: '#F9E3EA', blush: '#F5C4D2', gold: '#D2AF74', line: '#EFDCE3', muted: '#82809A', navy: '#2E3557', onAcc: '#FFFFFF', dark: false, sec: SEC, pal: 'light', tabs: ['#F8D5E0', '#EBD5E4', '#DCD0F2', '#D4E4F5', '#F3E5C6'] },
  night: { name: 'Midnight-Navy', ink: '#F1ECF8', acc: '#C9B9EC', soft: '#323B66', soft2: '#2A3258', paper: '#232B4E', desk: '#161C36', blush: '#F5C4D2', gold: '#E3C68E', line: '#414A78', muted: '#A9ADCB', navy: '#10152B', onAcc: '#1D2445', dark: true, sec: SEC_DARK, pal: 'dark', tabs: ['#3B4474', '#4A3F6E', '#3A4C78', '#4B4068', '#4D4A5E'] },
};
const SIZES = { P: [810, 1080], L: [1080, 810] };
const STARTS = { mon: 1, sun: 0 };

// ---------- dates ----------
const DAY = 864e5;
const D = (y, m, d) => new Date(Date.UTC(y, m, d));
const add = (d, n) => new Date(d.getTime() + n * DAY);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dk = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
const FIRST = D(2026, 10, 1), LAST = D(2027, 11, 31);
const inRange = (d) => d >= FIRST && d <= LAST;

function calendar(s) {
  const months = [{ y: 2026, m: 10 }, { y: 2026, m: 11 }, ...MONTHS.map((_, m) => ({ y: 2027, m }))];
  months.forEach((mo, i) => { mo.i = i; mo.id = `m${mo.y}${String(mo.m + 1).padStart(2, '0')}`; mo.name = MONTHS[mo.m]; mo.bonus = mo.y === 2026; });
  const weeks = [];
  let w = FIRST; while (w.getUTCDay() !== s) w = add(w, -1);
  while (w <= D(2027, 11, 31)) { weeks.push({ start: w }); w = add(w, 7); }
  const w1 = weeks.findIndex((wk) => add(wk.start, 6) >= D(2027, 0, 1));
  weeks.forEach((wk, i) => {
    wk.i = i; wk.id = `w${i + 1}`;
    wk.label = i >= w1 ? `Week ${i - w1 + 1}` : `Bonus week ${i + 1}`;
    wk.days = Array.from({ length: 7 }, (_, j) => add(wk.start, j));
    const mid = add(wk.start, 3);
    wk.month = months.find((mo) => mo.y === mid.getUTCFullYear() && mo.m === mid.getUTCMonth()) || (mid < FIRST ? months[0] : months[13]);
  });
  const days = [];
  for (let d = FIRST; d <= LAST; d = add(d, 1)) days.push(d);
  const weekOf = (d) => weeks.find((wk) => d >= wk.start && d < add(wk.start, 7));
  const monthOf = (d) => months.find((mo) => mo.y === d.getUTCFullYear() && mo.m === d.getUTCMonth());
  const dow = Array.from({ length: 7 }, (_, j) => DOW[(s + j) % 7]);
  return { months, weeks, days, weekOf, monthOf, dow, s };
}
const fmt = (d) => `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
const short = (d) => `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`;

// ---------- small UI kit ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const A = (href, inner, cls = '', st = '') => `<a href="#${href}" class="${cls}" style="${st}">${inner}</a>`;
const box = (title, body, { ic = '', cls = '', st = '', right = '' } = {}) =>
  `<div class="box ${cls}" style="${st}">${title ? `<div class="bt">${ic ? icon(ic, 13, 1.8) : ''}<span>${title}</span>${right ? `<i class="btr">${right}</i>` : ''}</div>` : ''}${body}</div>`;
// Ruled lines, checkboxes, dots and grids are drawn as plain vector paths (big enough for any box, clipped by it),
// so they stay sharp at any zoom. SVG <pattern> fills would be turned into bitmaps in the PDF.
const patd = (cls, st) => `<div class="${cls}" style="${st}"><svg width="100%" height="100%" data-v="${cls}"></svg></div>`;
const lines = (st = '') => patd('ln', st);
const checks = (st = '') => patd('ck', st);
const dots = (st = '') => patd('dt', st);
const gridp = (st = '') => patd('gp', st);
const WSL = 17, WWA = 15;
const f1 = (n) => +n.toFixed(2);
const circ = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${r} ${r} 0 1 0 ${f1(2 * r)} 0a${r} ${r} 0 1 0 ${f1(-2 * r)} 0`;
const rrect = (x, y, w, h, r) => `M${f1(x + r)} ${f1(y)}h${f1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${f1(h - 2 * r)}a${r} ${r} 0 0 1 -${r} ${r}h${f1(2 * r - w)}a${r} ${r} 0 0 1 -${r} -${r}v${f1(2 * r - h)}a${r} ${r} 0 0 1 ${r} -${r}z`;
const mixc = (a, b, t) => '#' + [1, 3, 5].map((k) => Math.round(parseInt(a.slice(k, k + 2), 16) * t + parseInt(b.slice(k, k + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
// rings drawn as two round-capped zero-length strokes (native PDF round caps: tiny and sharp)
const ringRow = (pts, r, ring, fill) => { const d = pts.map(([x, y]) => `M${x} ${y}h0`).join(''); return `<path d="${d}" stroke="${ring}" stroke-width="${2 * r + 1}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${fill}" stroke-width="${2 * r - 1}" stroke-linecap="round" fill="none"/>`; };
const rowCircles = (n, cw, r, T, op = .5, cy = cw / 2) => ringRow(Array.from({ length: n }, (_, i) => [i * cw + cw / 2, cy]), r, mixc(T.acc, T.paper, op), T.paper);
const nums = (n, st = '') => `<div class="nums" style="${st}">${Array.from({ length: n }, (_, i) => `<div><b>${i + 1}</b></div>`).join('')}</div>`;
const fields = (arr) => `<div class="fields">${arr.map((f) => `<div class="fd"><span>${f}</span></div>`).join('')}</div>`;
const circles = (n, cls = '') => `<div class="circ ${cls}">${Array.from({ length: n }, () => '<i></i>').join('')}</div>`;
const drops = (n) => `<div class="drops">${Array.from({ length: n }, () => icon('drop', 17, 1.4)).join('')}</div>`;
const moods = () => `<div class="moods">${['smile', 'heart', 'sun', 'moon', 'sparkle'].map((k) => `<span>${icon(k, 17, 1.4)}</span>`).join('')}</div>`;
const stars5 = () => `<div class="stars">${Array.from({ length: 5 }, () => icon('star', 16, 1.4)).join('')}</div>`;
const prompts = (arr) => arr.map((q) => box(q, lines())).join('');

// layout: CSS grid with named areas, different for portrait and landscape
function lay(O, spec, blocks) {
  const g = spec[O] || spec.P;
  const st = `grid-template-columns:${g.c};grid-template-rows:${g.r};grid-template-areas:${g.a.map((x) => `'${x}'`).join(' ')}`;
  return `<div class="lay" style="${st}">${Object.entries(blocks).map(([k, v]) => `<div class="cell" style="grid-area:${k}">${v}</div>`).join('')}</div>`;
}

// ---------- build one planner ----------
function buildHtml(themeKey, O, startKey) {
  const T = THEMES[themeKey];
  const [W, H] = SIZES[O];
  const C = calendar(STARTS[startKey]);
  const pages = [];
  const P = (o) => { pages.push(o); return o; };
  const L = O === 'L';
  const deco = (k) => {
    if (k === 'bow') return bow(46, T.acc, T.navy);
    if (k === 'sprig') return sprig(92, T.acc, T.gold, T.dark ? '#7F86A8' : '#9BA3BC');
    if (k === 'moon') return `${moon(22, T.gold)}${star4(10, T.acc, 'margin:0 0 14px 4px')}${star4(7, T.gold, 'margin-bottom:22px')}`;
    return '';
  };

  // ---- front ----
  P({ id: 'cover', kind: 'cover', body: coverArt(T, 1, O) });
  P({ id: 'home', tab: 'home', crumbs: [], kick: 'Welcome to your year', title: 'My <em>2027</em>', deco: 'bow', body: homeBody() });
  P({ id: 'howto', tab: 'home', crumbs: [['home', 'Home']], kick: 'Start here', title: 'How to <em>use</em>', deco: 'sprig', body: howtoBody() });

  // ---- year ----
  const yearPages = [
    ['year', '2027 <em>calendar</em>', 'Tap any date to open its day', yearCalBody, 'moon'],
    ['keydates', 'Key <em>dates</em>', 'Birthdays, holidays & plans', keyDatesBody, 'sprig'],
    ['goals', 'Goals for <em>2027</em>', 'Six goals, each with its own page', goalsBody, 'bow'],
    ...[1, 2, 3, 4, 5, 6].map((n) => [`g${n}`, `Goal <em>${n}</em>`, 'From big goal to small steps', () => goalPage(n), 'sprig']),
    ['vision', 'Vision <em>board</em>', 'Paste photos, stickers & words', visionBody, 'moon'],
    ['word', 'Word of the <em>year</em>', 'One word, many intentions', wordBody, 'bow'],
    ['bucket', '27 things for <em>2027</em>', 'Little adventures & big dreams', bucketBody, 'sprig'],
    ['pixels', 'Year in <em>pixels</em>', 'Colour each day by mood', pixelsBody, 'moon'],
    ...[1, 2, 3, 4].map((q) => [`q${q}`, `Quarter <em>${q}</em>`, 'Plan the quarter, then look back', () => quarterBody(q), 'sprig']),
    ['c90', '90-day <em>challenge</em>', 'Colour one circle each day you show up', c90Body, 'bow'],
    ['wins', 'Achievements <em>& wins</em>', 'Big and small, they all count', winsBody, 'moon'],
    ['review', '2027 in <em>review</em>', 'Your year, looking back', reviewBody, 'sprig'],
    ['y2028', '2028 at a <em>glance</em>', 'Plan ahead into next year', y2028Body, 'moon'],
  ];
  yearPages.forEach(([id, title, kick, fn, dk2]) => P({ id, tab: 'year', crumbs: [['home', 'Home'], ['year', '2027']], kick, title, deco: dk2, body: fn(), chips: yearChips(id) }));

  // ---- months, weeks, days (interleaved: month pages, then each week with its days) ----
  const MPAGES = [['', 'Calendar'], ['goals', 'Goals'], ['habits', 'Habits'], ['well', 'Wellness'], ['budget', 'Budget'], ['mem', 'Memories'], ['reset', 'Reset']];
  const mid = (mo, k) => mo.id + (k ? '-' + k : '');
  const weeksByMonth = new Map(C.months.map((mo) => [mo.id, []]));
  C.weeks.forEach((wk) => weeksByMonth.get(wk.month.id).push(wk));
  for (const mo of C.months) {
    const mcr = [['home', 'Home'], [mo.bonus ? 'home' : 'year', mo.bonus ? 'Bonus 2026' : '2027']];
    const nd = new Date(Date.UTC(mo.y, mo.m + 1, 0)).getUTCDate();
    MPAGES.forEach(([k, lab]) => P({
      id: mid(mo, k), tab: mo.id, ...(k ? { tpl: 'm-' + k + (k === 'habits' || k === 'well' ? nd : ''), railVar: true } : {}), crumbs: mcr, kick: `${mo.name} ${mo.y}${mo.bonus ? ' · bonus month' : ''}`,
      title: k ? `${mo.name} <em>${lab.toLowerCase()}</em>` : `<em>${mo.name}</em>`, deco: ['moon', 'bow', 'sprig'][MPAGES.findIndex((x) => x[0] === k) % 3],
      chips: MPAGES.map(([k2, l2]) => [mid(mo, k2), l2, k2 === k]), body: monthBody(mo, k),
    }));
    for (const wk of weeksByMonth.get(mo.id)) {
      const wcr = [...mcr, [mo.id, mo.name]];
      const wchips = [[wk.id, 'Week', true], [wk.id + 'r', 'Reset & meals', false], ...wk.days.map((d) => [inRange(d) ? 'd' + dk(d) : '', DOW[d.getUTCDay()].slice(0, 3) + ' ' + d.getUTCDate(), false])];
      P({ id: wk.id, tpl: 'week', tab: mo.id, crumbs: wcr, kick: `${short(wk.days[0])} – ${short(wk.days[6])}, ${wk.days[6].getUTCFullYear()}`, title: `${wk.label.replace(/(\d+)$/, '<em>$1</em>')}`, deco: 'moon', chips: wchips, body: weekBody(wk), prev: C.weeks[wk.i - 1]?.id, next: C.weeks[wk.i + 1]?.id });
      P({ id: wk.id + 'r', tpl: 'reset', tab: mo.id, crumbs: [...wcr, [wk.id, wk.label]], kick: `${short(wk.days[0])} – ${short(wk.days[6])}`, title: 'Weekly reset <em>& meals</em>', deco: 'sprig', chips: wchips.map((c, i) => [c[0], c[1], i === 1]), body: resetBody(wk), prev: wk.id, next: wk.days.find(inRange) ? 'd' + dk(wk.days.find(inRange)) : undefined });
      for (const d of wk.days.filter(inRange)) {
        const dmo = C.monthOf(d);
        const prev = add(d, -1), next = add(d, 1);
        P({
          id: 'd' + dk(d), tpl: 'day', tab: dmo.id, crumbs: [['home', 'Home'], [dmo.id, `${dmo.name} ${dmo.y}`], [wk.id, wk.label]], kick: `${fmt(d)} · ${wk.label}`,
          title: `<em>${DOW[d.getUTCDay()]}</em>`, deco: '', chips: wk.days.map((x) => [inRange(x) ? 'd' + dk(x) : '', `${DOW[x.getUTCDay()].slice(0, 1)}<b>${x.getUTCDate()}</b>`, +x === +d, 'day']),
          body: dayBody(d), prev: inRange(prev) ? 'd' + dk(prev) : undefined, next: inRange(next) ? 'd' + dk(next) : undefined,
        });
      }
    }
  }

  // ---- life ----
  const LIFE = [
    ['fin', 'Finance', 'wallet', [['fin1', 'Yearly <em>budget</em>', finYear], ['fin2', 'Savings <em>goals</em>', finSave], ['fin3', 'Debt <em>tracker</em>', finDebt], ['fin4', 'Bills & <em>subscriptions</em>', finBills], ['fin5', 'Wish <em>list</em>', finWish], ['fin6', '52-week <em>savings</em>', finSav52, '52 weeks'], ['fin7', 'No-spend <em>challenge</em>', finNoSpend, 'No spend'], ['fin8', 'Net <em>worth</em>', finNet]]],
    ['well', 'Wellness', 'heart', [['wel1', 'Self-care <em>menu</em>', welMenu], ['wel2', 'Workout <em>log</em>', welWorkout], ['wel3', 'Wellness <em>check-in</em>', welCheck, 'Check-in'], ['wel4', 'Sleep <em>log</em>', welSleep], ['wel5', 'Cycle <em>log</em>', welCycle], ['wel6', 'Habit <em>year</em>', welHabitYear]]],
    ['home2', 'Home', 'house', [['hom1', 'Cleaning <em>schedule</em>', homClean], ['hom2', 'Home <em>projects</em>', homProj], ['hom3', 'Birthdays & <em>contacts</em>', homBdays, 'Birthdays'], ['hom4', 'Gift <em>planner</em>', homGift], ['hom5', 'Event <em>planner</em>', homEvent]]],
    ['proj', 'Productivity', 'target', [['pro0', 'Projects <em>overview</em>', proOverview, 'Projects'], ['pro1', 'Project <em>planner</em>', () => proPage(1), 'Project 1'], ['pro2', 'Project <em>planner</em>', () => proPage(2), 'Project 2'], ['pro3', 'Project <em>planner</em>', () => proPage(3), 'Project 3'], ['pro4', 'Priority <em>matrix</em>', proMatrix, 'Matrix'], ['pro5', 'Weekly <em>review</em>', proReview, 'Review'], ['pro6', 'Focus <em>sessions</em>', proFocus, 'Focus'], ['pro7', 'Decision <em>maker</em>', proDecide, 'Decide']]],
    ['trav', 'Travel', 'plane', [['tra1', 'Trip <em>planner</em>', tripPage], ['tra2', 'Trip <em>planner</em>', tripPage], ['tra3', 'Packing <em>list</em>', packPage]]],
    ['read', 'Reading & media', 'book', [['rea1', 'Reading <em>log</em>', readLog], ['rea2', 'Book <em>review</em>', bookReview], ['rea3', 'Book <em>review</em>', bookReview], ['rea4', 'To read <em>& to watch</em>', tbrWatch, 'To read'], ['rea5', 'Movies <em>& shows</em>', reaShows, 'Shows']]],
    ['meal', 'Meals', 'fork', [['mea1', 'Recipe <em>card</em>', recipe], ['mea2', 'Recipe <em>card</em>', recipe], ['mea3', 'Favourite <em>meals</em>', favMeals]]],
  ];
  P({ id: 'life', tab: 'life', crumbs: [['home', 'Home']], kick: 'Undated pages for everything else', title: 'Life <em>dashboard</em>', deco: 'bow', body: lifeBody() });
  for (const [sid, sname, sic, list] of LIFE) for (const [id, title, fn] of list) {
    P({ id, tab: 'life', crumbs: [['home', 'Home'], ['life', 'Life']], kick: sname, title, deco: ['sprig', 'moon', 'bow'][list.findIndex((x) => x[0] === id) % 3], chips: list.map(([i2, t2, , sh]) => [i2, sh || t2.replace(/<\/?em>/g, ''), i2 === id]), body: fn() });
  }

  // ---- notes: templates + notebooks ----
  const TPL = [['tl', 'Lined', lines], ['td', 'Dot grid', dots], ['tg', 'Grid', gridp], ['tb', 'Blank', () => '<div class="fill"></div>'], ['tc', 'Cornell notes', cornell], ['tt', 'To-do list', todoTpl], ['tm', 'Meeting notes', meetTpl], ['tw', 'Undated week', undWeek], ['tdy', 'Undated day', undDay], ['tbd', 'Brain dump', brainDump]];
  P({ id: 'notes', tab: 'notes', crumbs: [['home', 'Home']], kick: 'Duplicate any page you need', title: 'Notes <em>& templates</em>', deco: 'sprig', body: notesBody() });
  for (const [id, name, fn] of TPL) P({ id, tab: 'notes', crumbs: [['home', 'Home'], ['notes', 'Notes']], kick: 'Template · duplicate me', title: name.replace(/^(\S+)/, '<em>$1</em>'), deco: '', body: box('', fn(), { cls: 'grow' }) });
  for (let n = 1; n <= 12; n++) for (let p = 1; p <= 2; p++) P({ id: `nb${n}-${p}`, tab: 'notes', crumbs: [['home', 'Home'], ['notes', 'Notes']], kick: `Notebook ${n} · page ${p}`, title: `Notebook <em>${n}</em>`, deco: '', chips: [[`nb${n}-1`, 'Page 1', p === 1], [`nb${n}-2`, 'Page 2', p === 2]], body: box('', p === 1 ? lines() : dots(), { cls: 'grow' }) });

  // ---- stickers + covers ----
  const PACKS = [...new Set(STICKERS.map((s) => s.pack))];
  const STK_CHIP = { 'Cozy coffee & books': 'Cozy', 'Cute stationery': 'Stationery', 'Study & work cuties': 'Study', 'Shopping & money': 'Shopping', 'Pamper cuties': 'Pamper', 'Holiday cuties': 'Holidays', 'Hearts, bows & sparkles': 'Sparkles', 'Sweet words': 'Sweet', 'Appointments & events': 'Events', 'Coffee & stationery': 'Coffee', 'Months & days': 'Months', 'Mood & weather': 'Mood', 'Big moments': 'Moments', 'Planning essentials': 'Planning', 'Little words': 'Words' };
  P({ id: 'stk', tab: 'stk', crumbs: [['home', 'Home']], kick: `${STICKERS.length} stickers · also included as PNG files`, title: 'Sticker <em>book</em>', deco: 'bow', body: stickerIndex(PACKS) });
  PACKS.forEach((pk, i) => P({ id: `stk${i + 1}`, tab: 'stk', crumbs: [['home', 'Home'], ['stk', 'Stickers']], kick: 'Lasso a sticker, copy & paste it anywhere', title: pk.replace(/^(\S+)/, '<em>$1</em>'), deco: '', chips: PACKS.map((p2, j) => [`stk${j + 1}`, STK_CHIP[p2] || p2.split(' ')[0].replace(/,$/, ''), j === i]), body: stickerSheet(pk) }));
  P({ id: 'covers', tab: 'stk', crumbs: [['home', 'Home']], kick: 'Move your favourite to the front', title: 'Choose your <em>cover</em>', deco: 'moon', body: coversIndex() });
  for (let c = 2; c <= 8; c++) P({ id: `cov${c}`, kind: 'cover', body: coverArt(T, c, O) });

  // ---------- page bodies ----------
  function homeBody() {
    let hci = 0; const card = (id, ic, t, sub) => A(id, `<span class="hc-ic">${icon(ic, 22, 1.5)}</span><b>${t}</b><small>${sub}</small>`, 'hcard', `--hc:${T.tabs[hci++ % T.tabs.length]}`);
    const monthsGrid = C.months.map((mo) => A(mo.id, `<b>${mo.name.slice(0, 3)}</b><small>${mo.y}</small>`, 'hm' + (mo.bonus ? ' bonus' : ''))).join('');
    return lay(O, { P: { c: '1fr 1fr', r: 'auto auto auto 1fr', a: ['cards cards', 'months months', 'today today', 'notes year'] }, L: { c: '1.25fr 1fr', r: 'auto auto 1fr', a: ['cards months', 'cards today', 'notes year'] } }, {
      cards: `<div class="hcards">${card('year', 'cal', '2027', 'calendar & goals')}${card('goals', 'target', 'Goals', 'big & small')}${card(C.months[2].id, 'grid', 'Months', 'Jan – Dec')}${card(C.weeks.find((w) => w.label === 'Week 1').id, 'list', 'Weeks', '53 weeks')}${card('life', 'heart', 'Life', 'money, home, travel')}${card('notes', 'note', 'Notes', '12 notebooks')}${card('stk', 'sticker', 'Stickers', `${STICKERS.length} included`)}${card('howto', 'bulb', 'Start here', 'how it works')}</div>`,
      months: box('Months', `<div class="hmonths">${monthsGrid}</div>`, { ic: 'cal', right: 'Nov & Dec 2026 bonus' }),
      today: box('Quick links', `<div class="qlinks">${A('vision', 'Vision board')}${A('bucket', '27 for 2027')}${A('pixels', 'Year in pixels')}${A('fin1', 'Budget')}${A('wel1', 'Self-care')}${A('rea1', 'Reading log')}${A('covers', 'Covers')}${A('review', 'Year review')}</div>`, { ic: 'sparkle' }),
      notes: box('This year I want to…', lines(), { ic: 'heart' }),
      year: box('My word for 2027', `<div class="word">${A('word', '<span>tap to choose your word</span>')}</div>${lines()}`, { ic: 'star' }),
    });
  }
  function howtoBody() {
    const step = (n, t, x) => `<div class="step"><b>${n}</b><div><h4>${t}</h4><p>${x}</p></div></div>`;
    return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr', a: ['a b', 'c c'] }, L: { c: '1fr 1fr 1fr', r: '1fr auto', a: ['a b c', 'a b c'] } }, {
      a: box('Get started', step(1, 'Open the PDF in your app', 'On iPad: tap the file, Share, then choose GoodNotes, Notability or Noteshelf. On Android: open it in Samsung Notes, Xodo or Noteshelf.') + step(2, 'Choose your cover', 'Eight covers are at the back. Move the one you love to the front.') + step(3, 'Tap to move around', 'Side tabs open Home, the year, each month, Life, Notes and Stickers. Every date opens its day.'), { ic: 'bulb' }),
      b: box('Tips for tapping links', step('i', 'GoodNotes', 'Links work in read-only mode, or tap with your finger while "Stylus only" is on.') + step('ii', 'Notability', 'Tap links with your finger in the default mode.') + step('iii', 'Arrows & breadcrumbs', 'The arrows go to the previous and next page. The small path at the top climbs back up.') + step('iv', 'Add to calendar', 'Each day has Google Cal and Outlook buttons. They open a new event for that date. Nothing syncs back.'), { ic: 'sparkle' }),
      c: box('Make it yours', step('✦', 'Stickers', 'Use the Sticker book pages: lasso a sticker, copy and paste. Or import the PNG stickers into your app\'s sticker library.') + step('✦', 'Templates', 'Duplicate any page in Notes & templates whenever you need more.') + step('✦', 'Nov & Dec 2026', 'Two bonus months come first, so you can start planning today.'), { ic: 'heart' }),
    });
  }
  function miniMonth(mo, big = false) {
    const first = D(mo.y, mo.m, 1);
    let st = first; while (st.getUTCDay() !== C.s) st = add(st, -1);
    const cells = [];
    for (let i = 0; i < 42; i++) { const d = add(st, i); cells.push(d.getUTCMonth() === mo.m ? A('d' + dk(d), d.getUTCDate(), 'mmd') : '<span></span>'); }
    return `<div class="mini${big ? ' big' : ''}">${A(mo.id, `${mo.name}${mo.bonus ? ' ' + mo.y : ''}`, 'mmt')}<div class="mmg">${C.dow.map((d) => `<i>${d[0]}</i>`).join('')}${cells.join('')}</div></div>`;
  }
  function yearChips(id) {
    const ys = [['year', 'Calendar'], ['goals', 'Goals'], ['vision', 'Vision'], ['bucket', '27 for 27'], ['pixels', 'Pixels'], ['q1', 'Quarters'], ['review', 'Review']];
    const grp = { y2028: 'review', g1: 'goals', g2: 'goals', g3: 'goals', g4: 'goals', g5: 'goals', g6: 'goals', keydates: 'year', word: 'vision', q2: 'q1', q3: 'q1', q4: 'q1', c90: 'q1', wins: 'review' };
    return ys.map(([i, t]) => [i, t, i === (grp[id] || id)]);
  }
  function y2028Body() {
    const mm = (m) => { const first = D(2028, m, 1); let st = first; while (st.getUTCDay() !== C.s) st = add(st, -1);
      const cells = Array.from({ length: 42 }, (_, i) => { const d = add(st, i); return d.getUTCMonth() === m ? `<span class="mmd">${d.getUTCDate()}</span>` : '<span></span>'; });
      return `<div class="mini"><span class="mmt">${MONTHS[m]} 2028</span><div class="mmg">${C.dow.map((x) => `<i>${x[0]}</i>`).join('')}${cells.join('')}</div></div>`; };
    return `<div class="ycal ${O}">${MONTHS.map((_, m) => mm(m)).join('')}</div>`;
  }
  function yearCalBody() { return `<div class="ycal ${O}">${C.months.slice(2).map((mo) => miniMonth(mo)).join('')}</div>`; }
  function keyDatesBody() { return `<div class="kd ${O}">${MONTHS.map((m) => box(m, lines())).join('')}</div>`; }
  function goalsBody() {
    return `<div class="gl ${O}">${[1, 2, 3, 4, 5, 6].map((n) => box(`Goal ${n}`, `${fields(['Goal', 'By when'])}<div class="gbar"><i></i></div>${A('g' + n, 'Open goal page ' + icon('right', 12, 2), 'pill')}`, { ic: 'target' })).join('')}</div>`;
  }
  function goalPage(n) {
    return lay(O, { P: { c: '1fr 1fr', r: 'auto auto 1fr auto', a: ['g g', 'why when', 'steps steps', 'rew mile'] }, L: { c: '1fr 1.2fr', r: 'auto 1fr auto auto', a: ['g steps', 'why steps', 'when steps', 'rew mile'] } }, {
      g: box('My goal', `<div class="bigline"></div>${fields(['Category', 'Start date'])}`, { ic: 'target' }),
      why: box('Why it matters', lines('min-height:110px')), when: box('Deadline & milestones', `${fields(['Deadline'])}${checks('min-height:90px')}`),
      steps: box('10 steps to get there', nums(10)), rew: box('My reward', lines('min-height:70px')), mile: box('Progress', `<div class="prog">${Array.from({ length: 10 }, (_, i) => `<i>${(i + 1) * 10}%</i>`).join('')}</div>`),
    });
  }
  function visionBody() { return `<div class="vision ${O}">${Array.from({ length: L ? 8 : 9 }, (_, i) => `<div class="ph"><span>${['dream', 'feel', 'go', 'learn', 'grow', 'love', 'save', 'create', 'rest'][i]}</span></div>`).join('')}</div>`; }
  function wordBody() {
    return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['w w', 'a b', 'c d'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr', a: ['w w w', 'a b c'] } }, {
      w: `<div class="wordbig"><small>my word for 2027</small><div class="wl"></div>${bow(54, T.acc, T.navy)}</div>`,
      a: box('What it means to me', lines(), { ic: 'heart' }), b: box('I will live it by…', checks(), { ic: 'check' }), c: box('Let go of', lines(), { ic: 'leaf' }), ...(L ? {} : { d: box('Welcome in', lines(), { ic: 'sparkle' }) }),
    });
  }
  function bucketBody() { return `<div class="bucket ${O}">${Array.from({ length: 27 }, (_, i) => `<div class="bk"><i></i><b>${i + 1}</b><span></span></div>`).join('')}</div>`; }
  function pixelsBody() {
    const head = `<div class="px-h"><span></span>${MONTHS.map((m) => `<b>${m[0]}</b>`).join('')}</div>`;
    const rows = Array.from({ length: 31 }, (_, d) => `<div class="px-r"><span>${d + 1}</span>${MONTHS.map((_, m) => (d < new Date(Date.UTC(2027, m + 1, 0)).getUTCDate() ? '<i></i>' : '<i class="x"></i>')).join('')}</div>`).join('');
    const key = ['amazing', 'happy', 'calm', 'tired', 'sad', 'stressed'].map((k, i) => `<div class="pk"><i style="background:${[T.acc, T.blush, T.soft, '#C9CEDB', '#A7B4CC', T.gold][i]}"></i>${k}</div>`).join('');
    return lay(O, { P: { c: '1fr 150px', r: '1fr', a: ['g k'] }, L: { c: '1fr 200px', r: '1fr', a: ['g k'] } }, { g: `<div class="px">${head}${rows}</div>`, k: box('Colour key', key + lines('margin-top:10px'), { ic: 'palette' }) });
  }
  function quarterBody(q) {
    const ms = C.months.slice(2 + (q - 1) * 3, 5 + (q - 1) * 3);
    return lay(O, { P: { c: '1fr 1fr 1fr', r: 'auto 1fr 1fr', a: ['m1 m2 m3', 'goals goals focus', 'wins less next'] }, L: { c: '1fr 1fr 1fr 1fr', r: 'auto 1fr', a: ['m1 m2 m3 goals', 'focus wins less next'] } }, {
      m1: miniMonth(ms[0]), m2: miniMonth(ms[1]), m3: miniMonth(ms[2]),
      goals: box(`Q${q} goals`, checks(), { ic: 'target' }), focus: box('Focus areas', lines(), { ic: 'star' }),
      wins: box('Review: wins', lines(), { ic: 'heart' }), less: box('Review: lessons', lines(), { ic: 'bulb' }), next: box('Next quarter', lines(), { ic: 'right' }),
    });
  }
  function c90Body() {
    return lay(O, { P: { c: '1fr', r: 'auto auto 1fr', a: ['f', 'c', 'n'] }, L: { c: '1.3fr 1fr', r: 'auto 1fr', a: ['c f', 'c n'] } }, {
      f: box('My challenge', fields(['I will', 'Start date', 'Reward'])), c: `<div class="c90">${Array.from({ length: 90 }, (_, i) => `<i>${i + 1}</i>`).join('')}</div>`, n: box('Notes', lines()),
    });
  }
  function winsBody() { return `<div class="wins ${O}">${['January – March', 'April – June', 'July – September', 'October – December'].map((t) => box(t, checks(), { ic: 'star' })).join('')}</div>`; }
  function reviewBody() { return `<div class="kd ${O} rv">${['Best moments of 2027', 'What I am proud of', 'What I learned', 'Favourite books, films & songs', 'People who made my year', 'Places I went', 'What I want to keep', 'What I want to change', 'Dear 2028 me…'].map((t) => box(t, lines())).join('')}</div>`; }

  function monthBody(mo, k) {
    const first = D(mo.y, mo.m, 1);
    const ndays = new Date(Date.UTC(mo.y, mo.m + 1, 0)).getUTCDate();
    if (!k) {
      let st = first; while (st.getUTCDay() !== C.s) st = add(st, -1);
      const rows = [];
      for (let r = 0; r < 6; r++) {
        const wd = add(st, r * 7);
        if (r === 5 && wd.getUTCMonth() !== mo.m) break;
        const wk = C.weekOf(wd);
        rows.push(`${wk ? A(wk.id, `W<br>${wk.label.match(/\d+$/)[0]}`, 'wkl') : '<span></span>'}${Array.from({ length: 7 }, (_, j) => { const d = add(wd, j); const inm = d.getUTCMonth() === mo.m; return inm && inRange(d) ? A('d' + dk(d), `<b>${d.getUTCDate()}</b>`, 'cday') : `<span class="cday off"><b>${d.getUTCDate()}</b></span>`; }).join('')}`);
      }
      const grid = `<div class="mcal" style="grid-template-rows:auto repeat(${rows.length},1fr)"><span></span>${C.dow.map((d) => `<i>${d.slice(0, 3)}</i>`).join('')}${rows.join('')}</div>`;
      return lay(O, { P: { c: '1fr 1fr 1fr', r: '1fr 210px', a: ['cal cal cal', 'f t n'] }, L: { c: '1fr 230px', r: '1fr 1fr 1fr', a: ['cal f', 'cal t', 'cal n'] } }, {
        cal: grid, f: box('Monthly focus', lines(), { ic: 'target' }), t: box('To do', checks(), { ic: 'check' }), n: box('Notes', lines(), { ic: 'note' }),
      });
    }
    if (k === 'goals') return lay(O, { P: { c: '1fr 1fr', r: '1fr 1fr auto', a: ['g1 g2', 'g3 kd', 'feel feel'] }, L: { c: '1fr 1fr 1fr', r: '1fr auto', a: ['g1 g2 g3', 'kd kd feel'] } }, {
      g1: box('Goal 1', fields(['Goal']) + checks(), { ic: 'target' }), g2: box('Goal 2', fields(['Goal']) + checks(), { ic: 'target' }), g3: box('Goal 3', fields(['Goal']) + checks(), { ic: 'target' }),
      kd: box('Key dates', lines('min-height:120px'), { ic: 'cal' }), feel: box('This month I want to feel', `<div class="feel">${['calm', 'proud', 'rested', 'brave', 'loved', 'focused', 'joyful', 'free'].map((x) => `<span>${x}</span>`).join('')}</div>`, { ic: 'heart' }),
    });
    if (k === 'habits') {
      const cw = L ? 24 : 17;
      const cols = `<div class="hcols">${Array.from({ length: ndays }, (_, i) => `<b style="width:${cw}px">${i + 1}</b>`).join('')}</div>`;
      const rows = Array.from({ length: L ? 10 : 14 }, () => `<div class="hr"><span></span><svg width="${cw * ndays}" height="${cw}">${rowCircles(ndays, cw, Math.min(7.5, cw / 2 - 1.5), T)}</svg></div>`).join('');
      return lay(O, { P: { c: '1fr', r: '1fr auto', a: ['h', 'n'] }, L: { c: '1fr', r: '1fr auto', a: ['h', 'n'] } }, {
        h: `<div class="hab" style="--n:${ndays}"><div class="hr hh"><span>habit</span>${cols}</div>${rows}</div>`, n: box('Habit notes', lines('min-height:70px'), { ic: 'leaf' }),
      });
    }
    if (k === 'well') {
      const rows = Array.from({ length: ndays }, (_, i) => `<div class="wr"><b>${i + 1}</b><span class="mo"><svg width="16" height="16">${ringRow([[8, 8]], 7, mixc(T.acc, T.paper, .55), T.paper)}</svg></span><svg class="sl" width="${8 * WSL}" height="12"><path d="${Array.from({ length: 8 }, (_, j) => rrect(j * WSL + 1, 1, WSL - 3, 10, 3)).join('')}" fill="none" stroke="${T.line}" stroke-width="1"/></svg><svg class="wa" width="${8 * WWA}" height="12">${rowCircles(8, WWA, 5, T, .4, 6)}</svg><span class="ln1"></span></div>`).join('');
      return `<div class="well"><div class="wr wh"><b></b><span class="mo">mood</span><span class="sl" style="width:${8 * WSL}px">${[4, 5, 6, 7, 8, 9, 10, 11].map((h) => `<em style="width:${WSL}px">${h}</em>`).join('')}</span><span class="wa">water ${icon('drop', 11, 1.6)}</span><span class="ln1">note</span></div>${rows}</div>`;
    }
    if (k === 'budget') return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['sum sum', 'inc bills', 'spend save'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr', a: ['sum sum sum', 'inc bills spend'] } }, {
      sum: `<div class="sums">${['Income', 'Bills', 'Spending', 'Savings', 'Left over'].map((x) => `<div><small>${x}</small><span></span></div>`).join('')}</div>`,
      inc: box('Income', table(['Source', 'Date', 'Amount'], 6)), bills: box('Bills', table(['✓', 'Bill', 'Due', 'Amount'], 9)),
      spend: box('Spending', table(['Category', 'Budget', 'Spent'], L ? 12 : 8)), ...(L ? {} : { save: box('Savings', table(['Goal', 'Added', 'Total'], 7)) }),
    });
    if (k === 'mem') return lay(O, { P: { c: '1fr 1fr 1fr', r: '1fr 1fr auto', a: ['p1 p2 p3', 'p4 p5 p6', 'h h h'] }, L: { c: '1fr 1fr 1fr 1.1fr', r: '1fr 1fr', a: ['p1 p2 p3 h', 'p4 p5 p6 h'] } }, {
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`p${i}`, '<div class="ph"></div>'])), h: box('Highlights of the month', lines(), { ic: 'camera' }),
    });
    if (k === 'reset') return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['rate rate', 'wins less', 'next tasks'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr 1fr', a: ['rate rate rate', 'wins less tasks', 'next next tasks'] } }, {
      rate: `<div class="rate"><small>rate this month</small>${stars5()}<small>one word</small><span class="u"></span></div>`,
      wins: box('Wins', lines(), { ic: 'star' }), less: box('Lessons', lines(), { ic: 'bulb' }), next: box('Next month I will…', lines(), { ic: 'right' }),
      tasks: box('Monthly reset', `<div class="cl">${['Review my budget', 'Back up photos', 'Clear the inbox', 'Plan next month', 'Clean out the fridge', 'Change the bedsheets', 'Check subscriptions', 'Treat myself'].map((t) => `<div><i></i>${t}</div>`).join('')}</div>`, { ic: 'check' }),
    });
  }
  function table(heads, n) { return `<div class="tb" style="--c:${heads.length}"><div class="tr th">${heads.map((h) => `<span>${h}</span>`).join('')}</div>${Array.from({ length: n }, () => `<div class="tr">${heads.map((h) => `<span>${h === '✓' ? '<i></i>' : ''}</span>`).join('')}</div>`).join('')}</div>`; }

  function weekBody(wk) {
    const dayBox = (d) => {
      const lab = `<b>${DOW[d.getUTCDay()].slice(0, 3)}</b> ${d.getUTCDate()}`;
      return `<div class="wd">${inRange(d) ? A('d' + dk(d), lab, 'wdh var') : `<span class="wdh off var">${lab}</span>`}${checks()}</div>`;
    };
    const focus = box('This week', `<div class="wf"><small>top 3</small>${nums(3)}<small>habits</small>${Array.from({ length: 3 }, () => `<div class="hrow"><span></span>${circles(7)}</div>`).join('')}</div>`, { ic: 'star' });
    const blocks = Object.fromEntries(wk.days.map((d, i) => [`d${i}`, dayBox(d)]));
    return lay(O, { P: { c: '1fr 1fr', r: '1fr 1fr 1fr 1fr', a: ['f d0', 'd1 d2', 'd3 d4', 'd5 d6'] }, L: { c: '1fr 1fr 1fr 1fr', r: '1fr 1fr', a: ['f d0 d1 d2', 'd3 d4 d5 d6'] } }, { f: focus, ...blocks });
  }
  function resetBody(wk) {
    const meal = `<div class="meal"><div class="mr mh"><span></span><b>breakfast</b><b>lunch</b><b>dinner</b></div>${wk.days.map((d) => `<div class="mr"><span>${DOW[d.getUTCDay()].slice(0, 3)}</span><i></i><i></i><i></i></div>`).join('')}</div>`;
    return lay(O, { P: { c: '1.4fr 1fr', r: '1fr 1fr auto', a: ['meal groc', 'reset groc', 'cur cur'] }, L: { c: '1.5fr 1fr 1fr', r: '1fr auto', a: ['meal groc reset', 'meal groc cur'] } }, {
      meal: box('Meal plan', meal, { ic: 'fork' }), groc: box('Grocery list', checks(), { ic: 'bag' }),
      reset: box('Weekly reset', `<div class="cl">${['Laundry', 'Tidy my space', 'Grocery shop', 'Plan the week', 'Check the budget', 'Self-care time', 'Call someone I love', 'Rest'].map((t) => `<div><i></i>${t}</div>`).join('')}</div>`, { ic: 'sparkle' }),
      cur: box('Currently', `<div class="cur">${[['book', 'reading'], ['tv', 'watching'], ['music', 'listening']].map(([i, t]) => `<div>${icon(i, 15, 1.5)}<small>${t}</small><span></span></div>`).join('')}</div>`, { ic: 'heart' }),
    });
  }
  // "Add to calendar" buttons: open a new all-day event for this date in Google Calendar or Outlook (no sync back).
  function calLinks(d) {
    const ds = dk(d), dn = dk(add(d, 1)), iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    return `<a class="calb" href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;dates=${ds}/${dn}">+ Google Cal</a><a class="calb" href="https://outlook.live.com/calendar/0/deeplink/compose?allday=true&amp;startdt=${iso}">+ Outlook</a>`;
  }
  function dayBody(d) {
    const hours = Array.from({ length: 17 }, (_, i) => { const h = 6 + i; return `<div class="hr1"><b>${h % 12 || 12}<small>${h < 12 ? 'am' : 'pm'}</small></b><span></span></div>`; }).join('');
    return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr auto auto', a: ['sch top', 'sch todo', 'sch wm', 'notes cur'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr auto', a: ['sch top wm', 'sch todo notes', 'sch todo cur'] } }, {
      sch: box('Schedule', `<div class="sched">${hours}</div>`, { ic: 'clock', right: calLinks(d) }), top: box('Top 3', nums(3), { ic: 'star' }), todo: box('To do', checks(), { ic: 'check' }),
      wm: box('Water, mood & habits', `${drops(8)}${moods()}<div class="hrow3">${Array.from({ length: 3 }, () => `<div><i></i><span></span></div>`).join('')}</div>`, { ic: 'drop' }),
      notes: box('Notes', lines(L ? '' : 'min-height:120px'), { ic: 'note' }), cur: box('Grateful for', lines(L ? 'min-height:56px' : 'min-height:120px'), { ic: 'heart' }),
    });
  }

  function lifeBody() {
    return `<div class="life ${O}">${LIFE.map(([sid, sname, sic, list]) => `<div class="lc">${A(list[0][0], `<span class="hc-ic">${icon(sic, 22, 1.5)}</span><b>${sname}</b>`, 'lch')}<div class="lcl">${list.map(([id, t]) => A(id, t.replace(/<\/?em>/g, ''))).join('')}</div></div>`).join('')}<div class="lc deco">${bouquet(150, T.acc, T.blush, T.dark ? '#7F86A8' : '#9BA3BC')}</div></div>`;
  }
  function finYear() { return box('', `<div class="ftab"><div class="fr fh"><span></span>${MONTHS.map((m) => `<b>${m.slice(0, 3)}</b>`).join('')}</div>${['Income', 'Bills', 'Groceries', 'Transport', 'Fun', 'Shopping', 'Savings', 'Debt', 'Other', 'Total spent', 'Left over'].map((r) => `<div class="fr"><span>${r}</span>${'<i></i>'.repeat(12)}</div>`).join('')}</div>`, { cls: 'grow' }); }
  function finSave() { return `<div class="sv ${O}">${[1, 2, 3, 4].map((n) => box(`Savings goal ${n}`, `${fields(['For', 'Target'])}<div class="jar">${Array.from({ length: 20 }, (_, i) => `<i>${(i + 1) * 5}%</i>`).join('')}</div>`, { ic: 'piggy' })).join('')}</div>`; }
  function finDebt() { return lay(O, { P: { c: '1fr', r: 'auto 1fr', a: ['f', 't'] }, L: { c: '1fr 2fr', r: '1fr', a: ['f t'] } }, { f: box('Debt', fields(['Owed to', 'Total', 'Interest', 'Monthly payment', 'Debt-free by'])), t: box('Payments', table(['Date', 'Paid', 'Balance'], L ? 16 : 18)) }); }
  function finBills() { return box('', table(['✓', 'Bill or subscription', 'Due day', 'Amount', 'How I pay'], L ? 16 : 24), { cls: 'grow' }); }
  function finWish() { return box('', table(['✓', 'Item', 'Where', 'Price', 'Saved'], L ? 16 : 24), { cls: 'grow' }); }
  function welMenu() { return `<div class="kd ${O}">${[['Quick (5 min)', 'drop'], ['Body', 'dumbbell'], ['Mind', 'bulb'], ['Comfort', 'heart'], ['Social', 'smile'], ['Outside', 'leaf']].map(([t, i]) => box(t, checks(), { ic: i })).join('')}</div>`; }
  function welWorkout() { return box('', table(['Date', 'Workout', 'Minutes', 'How I felt'], L ? 16 : 24), { cls: 'grow' }); }
  function welCheck() { return lay(O, { P: { c: '1fr 1fr', r: '1fr 1fr 1fr', a: ['a b', 'c d', 'e f'] }, L: { c: '1fr 1fr 1fr', r: '1fr 1fr', a: ['a b c', 'd e f'] } }, Object.fromEntries(['Sleep', 'Movement', 'Food', 'Stress', 'Joy', 'One small change'].map((t, i) => ['abcdef'[i], box(t, `${stars5()}${lines()}`)]))); }
  function homClean() {
    const z = ['Daily', 'Weekly', 'Monthly', 'Seasonal'];
    const items = { Daily: ['Make the bed', 'Dishes', 'Wipe counters', '10-min tidy'], Weekly: ['Vacuum', 'Mop floors', 'Bathroom', 'Laundry', 'Bins out'], Monthly: ['Fridge', 'Windows', 'Dust shelves', 'Wash towels'], Seasonal: ['Wardrobe swap', 'Deep clean oven', 'Declutter', 'Curtains'] };
    return `<div class="sv ${O}" style="${L ? 'grid-template-columns:repeat(4,1fr)' : ''}">${z.map((t) => box(t, `<div class="cl">${items[t].map((x) => `<div><i></i>${x}</div>`).join('')}</div>${checks()}`, { ic: 'house' })).join('')}</div>`;
  }
  function homProj() { return box('', table(['✓', 'Project', 'Room', 'Budget', 'By when'], L ? 16 : 24), { cls: 'grow' }); }
  function homBdays() { return `<div class="kd ${O}">${MONTHS.map((m) => box(m, lines(), { ic: 'gift' })).join('')}</div>`; }
  function proOverview() { return `<div class="sv ${O}">${[1, 2, 3].map((n) => box(`Project ${n}`, `${fields(['Name', 'Deadline'])}<div class="gbar"><i></i></div>${A('pro' + n, 'Open project ' + icon('right', 12, 2), 'pill')}`, { ic: 'target' })).join('')}${box('Ideas for later', lines(), { ic: 'bulb' })}</div>`; }
  function proPage(n) { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['f f', 'steps steps', 'res notes'] }, L: { c: '1fr 1.4fr 1fr', r: 'auto 1fr', a: ['f steps notes', 'res steps notes'] } }, { f: box(`Project ${n}`, fields(['Project', 'Goal', 'Start', 'Deadline'])), steps: box('Tasks', table(['✓', 'Task', 'Due'], L ? 14 : 12)), res: box('Resources & links', lines()), notes: box('Notes', lines()) }); }
  function tripPage() { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['f f', 'plan book', 'plan bud'] }, L: { c: '1fr 1.3fr 1fr', r: 'auto 1fr', a: ['f plan book', 'bud plan book'] } }, { f: box('Trip', fields(['Destination', 'Dates', 'With'])), plan: box('Day by day', nums(7)), book: box('Bookings', checks(), { ic: 'plane' }), bud: box('Budget', table(['Item', 'Cost'], 6)) }); }
  function packPage() { return `<div class="sv ${O}">${['Clothes', 'Toiletries', 'Tech', 'Documents', 'Extras', 'Before I leave'].map((t) => box(t, checks(), { ic: 'bag' })).join('')}</div>`; }
  function readLog() { return box('', table(['✓', 'Title', 'Author', 'Finished', 'Rating'], L ? 16 : 24), { cls: 'grow' }); }
  function bookReview() { return lay(O, { P: { c: '150px 1fr', r: 'auto 1fr 1fr', a: ['cov info', 'love love', 'quote quote'] }, L: { c: '170px 1fr 1fr', r: 'auto 1fr', a: ['cov info quote', 'love love quote'] } }, { cov: '<div class="ph tall"><span>cover</span></div>', info: box('Book', fields(['Title', 'Author', 'Started', 'Finished']) + stars5()), love: box('What I loved', lines()), quote: box('Favourite quotes', lines()) }); }
  function tbrWatch() { return lay(O, { P: { c: '1fr', r: '1fr 1fr', a: ['a', 'b'] }, L: { c: '1fr 1fr', r: '1fr', a: ['a b'] } }, { a: box('To read', checks(), { ic: 'book' }), b: box('To watch', checks(), { ic: 'tv' }) }); }
  function recipe() { return lay(O, { P: { c: '1fr 1.4fr', r: 'auto 1fr', a: ['f f', 'ing steps'] }, L: { c: '1fr 1fr 1.3fr', r: 'auto 1fr', a: ['f ing steps', 'ph ing steps'] } }, { f: box('Recipe', fields(['Name', 'Serves', 'Time'])), ing: box('Ingredients', checks(), { ic: 'bag' }), steps: box('Method', nums(8)), ph: '<div class="ph"><span>photo</span></div>' }); }
  function finSav52() { const q = (k) => box(`Weeks ${k * 13 + 1} – ${k * 13 + 13}`, `<div class="tb" style="--c:3"><div class="tr th"><span>Week</span><span>Saved</span><span>✓</span></div>${Array.from({ length: 13 }, (_, i) => `<div class="tr"><span>${k * 13 + i + 1}</span><span></span><span><i></i></span></div>`).join('')}</div>`, { ic: 'piggy' });
    return lay(O, { P: { c: '1fr 1fr 1fr 1fr', r: 'auto 1fr', a: ['f f f f', 'a b c d'] }, L: { c: '1fr 1fr 1fr 1fr', r: 'auto 1fr', a: ['f f f f', 'a b c d'] } }, { f: box('My challenge', `<div class="two">${fields(['Saving for', 'Goal amount'])}${fields(['Start date', 'Weekly amount'])}</div>`), a: q(0), b: q(1), c: q(2), d: q(3) }); }
  function finNoSpend() { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr', a: ['g g', 'r w'] }, L: { c: '1.4fr 1fr', r: '1fr 1fr', a: ['g r', 'g w'] } }, {
    g: box('30 days', `<div class="nsg">${Array.from({ length: 30 }, (_, i) => `<div><b>${i + 1}</b><i></i></div>`).join('')}</div>`, { ic: 'wallet', right: 'colour a day with no extra spending' }),
    r: box('My rules', checks(), { ic: 'list' }), w: box('Money saved & reward', fields(['Saved', 'Reward']) + lines(), { ic: 'gift' }) }); }
  function finNet() { return lay(O, { P: { c: '1fr 1fr', r: '1fr auto', a: ['a d', 'm m'] }, L: { c: '1fr 1fr 1fr', r: '1fr', a: ['a d m'] } }, {
    a: box('What I own', table(['Asset', 'Value'], L ? 13 : 10), { ic: 'piggy' }), d: box('What I owe', table(['Debt', 'Balance'], L ? 13 : 10), { ic: 'card' }),
    m: box('Net worth by month', `<div class="tb" style="--c:2"><div class="tr th"><span>Month</span><span>Net worth</span></div>${MONTHS.map((m) => `<div class="tr"><span>${m}</span><span></span></div>`).join('')}</div>`, { ic: 'star' }) }); }
  function welSleep() { return box('', table(['Date', 'Bedtime', 'Woke up', 'Hours', 'How I slept'], L ? 16 : 24), { cls: 'grow' }); }
  function welCycle() { return lay(O, { P: { c: '1fr', r: '1fr auto', a: ['t', 'n'] }, L: { c: '2fr 1fr', r: '1fr', a: ['t n'] } }, { t: box('Cycle log', table(['Start', 'End', 'Length', 'Notes'], L ? 14 : 16), { ic: 'cal' }), n: box('Notes', lines(L ? '' : 'min-height:110px'), { ic: 'note' }) }); }
  function welHabitYear() {
    const head = `<div class="px-h"><span></span>${MONTHS.map((m) => `<b>${m[0]}</b>`).join('')}</div>`;
    const rows = Array.from({ length: 31 }, (_, d) => `<div class="px-r"><span>${d + 1}</span>${MONTHS.map((_, m) => (d < new Date(Date.UTC(2027, m + 1, 0)).getUTCDate() ? '<i></i>' : '<i class="x"></i>')).join('')}</div>`).join('');
    return lay(O, { P: { c: '1fr 160px', r: '1fr', a: ['g k'] }, L: { c: '1fr 220px', r: '1fr', a: ['g k'] } }, { g: `<div class="px">${head}${rows}</div>`, k: box('My habit', fields(['Habit', 'Why']) + `<small class="hint">Colour each day you did it.</small>` + lines('margin-top:8px'), { ic: 'check' }) }); }
  function homGift() { return box('', table(['✓', 'For', 'Occasion', 'Gift idea', 'Budget'], L ? 16 : 24), { cls: 'grow' }); }
  function homEvent() { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['f f', 'g t', 'b t'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr', a: ['f g t', 'b g t'] } }, {
    f: box('Event', fields(['What', 'Date & time', 'Where'])), g: box('Guests', checks(), { ic: 'smile' }), t: box('To do', checks(), { ic: 'check' }), b: box('Budget', table(['Item', 'Cost'], 6), { ic: 'wallet' }) }); }
  function proMatrix() { const q = [['Do now', 'urgent & important'], ['Plan it', 'important, not urgent'], ['Ask for help', 'urgent, not important'], ['Let it go', 'not urgent, not important']];
    return `<div class="sv ${O}" style="grid-template-columns:1fr 1fr">${q.map(([t, sub]) => box(t, checks(), { ic: 'target', right: sub })).join('')}</div>`; }
  function proReview() { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr 1fr', a: ['r r', 'w l', 'n e'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr', a: ['r r r', 'w l n'] } }, {
    r: `<div class="rate"><small>week of</small><span class="u"></span><small>how it went</small>${stars5()}</div>`,
    w: box('Wins', lines(), { ic: 'star' }), l: box('What didn\'t work', lines(), { ic: 'bulb' }), n: box('Next week\'s focus', nums(3), { ic: 'right' }), ...(L ? {} : { e: box('Notes', lines(), { ic: 'note' }) }) }); }
  function proFocus() { return box('', `<div class="tb" style="--c:3"><div class="tr th"><span>Task</span><span>Sessions</span><span>Done</span></div>${Array.from({ length: L ? 16 : 24 }, () => `<div class="tr"><span></span><span>${'<i></i>'.repeat(4)}</span><span><i></i></span></div>`).join('')}</div>`, { cls: 'grow' }); }
  function proDecide() { return lay(O, { P: { c: '1fr 1fr', r: 'auto 1fr auto', a: ['f f', 'p c', 'd d'] }, L: { c: '1fr 1fr 1fr', r: 'auto 1fr', a: ['f f f', 'p c d'] } }, {
    f: box('The decision', fields(['I am deciding', 'By when'])), p: box('Pros', checks(), { ic: 'check' }), c: box('Cons', checks(), { ic: 'list' }), d: box('My gut & my choice', lines(L ? '' : 'min-height:120px'), { ic: 'heart' }) }); }
  function reaShows() { return box('', table(['✓', 'Title', 'Film or show', 'Where', 'Rating'], L ? 16 : 24), { cls: 'grow' }); }
  function favMeals() { return `<div class="sv ${O}">${['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Takeaway', 'To try'].map((t) => box(t, lines(), { ic: 'fork' })).join('')}</div>`; }

  function notesBody() {
    const nbs = Array.from({ length: 12 }, (_, i) => A(`nb${i + 1}-1`, `<i style="background:${[T.acc, T.blush, T.soft, T.gold][i % 4]}"></i><b>Notebook ${i + 1}</b><span class="u"></span>`, 'nbk')).join('');
    return lay(O, { P: { c: '1fr', r: 'auto 1fr', a: ['t', 'n'] }, L: { c: '1fr 1.3fr', r: '1fr', a: ['t n'] } }, {
      t: box('Templates', `<div class="tpl">${TPL.map(([id, n]) => A(id, `${icon('note', 15, 1.5)}${n}`)).join('')}</div>`, { ic: 'layers' }),
      n: box('My notebooks', `<div class="nbs">${nbs}</div>`, { ic: 'folder', right: 'write a name on each' }),
    });
  }
  function cornell() { return `<div class="corn"><div>${lines()}</div><div>${lines()}</div><div>${lines()}</div></div>`; }
  function todoTpl() { return `<div class="two">${checks()}${checks()}</div>`; }
  function meetTpl() { return `${fields(['Meeting', 'Date', 'People'])}<div class="two">${box('Notes', lines())}${box('Actions', checks())}</div>`; }
  function undWeek() { return `<div class="uw">${C.dow.map((d) => `<div><b>${d}</b>${checks()}</div>`).join('')}<div><b>Notes</b>${lines()}</div></div>`; }
  function undDay() { return `${fields(['Date'])}<div class="two">${box('Top 3', nums(3)) + box('To do', checks())}${box('Notes', lines())}</div>`; }
  function brainDump() { return `<div class="bd">${['Must do', 'Could do', 'Worries', 'Ideas'].map((t) => box(t, lines())).join('')}</div>`; }

  function stickerIndex(packs) { return `<div class="stx ${O}">${packs.map((pk, i) => A(`stk${i + 1}`, `<div class="sx">${STICKERS.filter((s) => s.pack === pk).slice(0, 3).map((s) => stickerSvg(s, T, s.kind === 'word' ? 30 : 44)).join('')}</div><b>${pk}</b><small>${STICKERS.filter((s) => s.pack === pk).length} stickers</small>`, 'stc')).join('')}</div>`; }
  function stickerSheet(pk) { const list = STICKERS.filter((s) => s.pack === pk); return `<div class="sheet ${O}" style="--n:${list.length}">${list.map((s) => `<div class="si">${stickerSvg(s, T, (s.w || 74) * (s.kind === 'illoword' ? 1.25 : s.kind === 'illo' && list.length <= 9 ? 2.5 : list.length <= 12 ? 2 : list.length <= 20 ? 1.7 : 1.45) * (L ? .9 : 1))}</div>`).join('')}</div>`; }
  function coversIndex() { return `<div class="cvx ${O}">${[1, 2, 3, 4, 5, 6, 7, 8].map((c) => A(c === 1 ? 'cover' : `cov${c}`, `<div class="cvt">${coverArt(T, c, O, true)}</div><small>${COVER_NAMES[c - 1]}</small>`, 'cvl')).join('')}</div>`; }

  // ---------- identity: section colours, illustrations, washi tape, little quotes ----------
  const secOf = (p) => (p.tpl === 'day' ? 'day' : p.tpl === 'week' || p.tpl === 'reset' ? 'week' : /^m2/.test(p.tab) ? 'month' : p.tab);
  const SEASON = ['snowflake', 'heart', 'tulip', 'umbrella', 'flower', 'sun', 'icecream', 'shell', 'books', 'leaf', 'pumpkin', 'tree'];
  const LIFE_ILLO = { fin: 'piggy', wel: 'candle', hom: 'plant', pro: 'checklist', tra: 'sun', rea: 'books', mea: 'strawberry' };
  const MSUB = { goals: 'star', habits: 'checklist', well: 'water', budget: 'piggy', mem: 'heart', reset: 'candle' };
  const illoFor = (p) => {
    if (p.tpl === 'day') return 'coffee';
    if (p.tpl === 'week') return 'calendar';
    if (p.tpl === 'reset') return 'strawberry';
    if (p.tpl && p.tpl.startsWith('m-')) return MSUB[p.tpl.slice(2).replace(/\d+$/, '')] || 'flower';
    if (/^m2\d+$/.test(p.id)) return SEASON[+p.id.slice(5, 7) - 1];
    if (p.id === 'home') return 'flower'; if (p.id === 'howto') return 'bulb';
    if (p.tab === 'year') return { year: 'calendar', keydates: 'cake', goals: 'star', vision: 'sparkles', word: 'pen', bucket: 'balloon', pixels: 'hearts', wins: 'star', review: 'moon', y2028: 'moon' }[p.id] || (p.id.startsWith('q') || p.id === 'c90' ? 'clock' : 'star');
    if (p.id === 'life') return 'hearts';
    if (p.tab === 'life') return LIFE_ILLO[p.id.slice(0, 3)] || 'heart';
    if (p.id === 'notes') return 'notebook';
    if (p.tab === 'notes') return p.id.startsWith('nb') ? 'pencil' : 'paperclip';
    if (p.id === 'covers') return 'sparkles';
    if (p.tab === 'stk') return 'bow';
    return 'flower';
  };
  const pal = PAL[T.pal];
  const washi = (sec) => { const [, m] = T.sec[sec]; let dots = ''; for (let x = 10; x < 112; x += 12) dots += `<circle cx="${x}" cy="${x % 24 ? 8 : 14}" r="2.1" fill="#FFFFFF"/>`; return `<svg class="washi" viewBox="0 0 120 22" width="120" height="22"><path d="M2 1h116l-3 4 3 4-3 4 3 4-3 4H2l3-4-3-4 3-4-3-4 3-4z" fill="${m}"/>${dots}</svg>`; };
  const QUOTES = ['Small steps still count', 'Be gentle with yourself today', 'Today is a fresh page', 'Progress, not perfection', 'You are doing better than you think', 'Rest is part of the plan', 'One thing at a time', 'Make today a little lovely', 'Begin where you are', 'Little by little, a little becomes a lot', 'Choose calm', 'Done is better than perfect', 'Your pace is the right pace', 'Bloom where you are planted', 'Kind thoughts, kind plans', 'Breathe in, plan gently', 'Do it for future you', 'Celebrate the small wins', 'Slow mornings are allowed', 'You have time for what matters', 'Plan with love', 'Grow through what you go through', 'Make space for joy', 'Today, choose you', 'Soft heart, strong mind', 'Every day is a new chance', 'Keep it simple', 'A tidy plan, a lighter mind', 'Hello, beautiful day', 'Trust the timing', 'Dream it, plan it, do it', 'Little habits, big change', 'Be proud of how far you have come', 'Find the good in today', 'Your goals are worth it', 'Gentle routines, happy days', 'Water your dreams', 'You are allowed to start again', 'Focus on what you can do', 'Make it a sweet day', 'Shine in your own way', 'Calm mind, clear plans', 'Fill your cup first', 'Happiness is homemade', 'Take the next small step', 'Good things are coming', 'Write it down, let it go', 'Enjoy the little things', 'Quiet wins are still wins', 'Be the energy you want to feel', 'Today is full of tiny chances', 'Rest, reset, rise', 'Plans change, and that is okay', 'Smile, you are on your way', 'Keep going, gently', 'Make room for magic', 'Show up for yourself', 'Love the life you are planning', 'Be your own cheerleader', 'Kindness first'];
  const quoteFor = (p) => { const n = p.id.replace(/\D/g, ''); return QUOTES[(+n.slice(-4) * 7 + +n.slice(-2)) % QUOTES.length]; };

  // ---------- frame ----------
  const TABS = [['home', icon('home', 16, 1.6), 'home'], ['year', '<b>2027</b>', 'year'], ...C.months.map((mo) => [mo.id, `<b>${mo.name.slice(0, 3)}</b>${mo.bonus ? '<small>26</small>' : ''}`, mo.id]), ['life', icon('heart', 16, 1.6), 'life'], ['notes', icon('note', 16, 1.6), 'notes'], ['stk', icon('sticker', 16, 1.6), 'stk']];
  const order = pages.map((p) => p.id);
  const html = pages.map((p, i) => {
    if (p.kind === 'cover') return `<section class="pg cover" id="${p.id}">${p.body}<a href="#home" class="cvlink"></a></section>`;
    const prev = p.prev !== undefined ? p.prev : order[i - 1];
    const next = p.next !== undefined ? p.next : order[i + 1];
    const crumbs = (p.crumbs || []).map(([h, t]) => A(h, t)).join('<i>/</i>');
    const tv = (t) => (p.tpl ? `<span class="var">${t}</span>` : t);
    const chips = (p.chips || []).map(([h, t, on, cls]) => (h ? A(h, tv(t), `chip ${cls || ''} ${on ? 'on' + (p.tpl ? ' var' : '') : ''}`) : `<span class="chip ${cls || ''} off">${tv(t)}</span>`)).join('');
    const tabs = TABS.map(([h, inner, key], ti) => A(h, inner, 'tab' + (p.tab === key ? ' on' : '') + (key.startsWith('m2026') ? ' b26' : ''), `--tc:${T.tabs[ti % T.tabs.length]}`)).join('');
    const sec = secOf(p), [sd, sm, ss] = T.sec[sec] || T.sec.home;
    const hdeco = `<div class="hdeco${p.tpl ? '' : ' var'}">${illoSvg(illoFor(p), pal, O === 'L' ? 50 : 58)}</div>`;
    const quote = p.tpl === 'day' || p.tpl === 'week' ? `<div class="quote var">${quoteFor(p)}</div>` : '';
    return `<section class="pg s-${sec}" style="--sd:${sd};--sc:${sm};--ss:${ss}" id="${p.id}" data-k="${(p.tpl || 'u') + '|' + sec}" data-r="${p.tab}"><div class="paper">${washi(sec)}${hdeco}
      <header class="top${p.tpl ? '' : ' var'}"><div class="crumbs${p.tpl ? ' var' : ''}">${crumbs || '<span class="brand">QuietWins · 2027</span>'}</div><div class="arrows">${prev ? A(prev, icon('left', 14, 2), 'ar') : ''}${next ? A(next, icon('right', 14, 2), 'ar') : ''}</div></header>
      <div class="head var"><div><div class="kick">${p.kick || ''}</div><h1>${p.title}</h1></div>${quote}</div>
      ${chips ? `<nav class="chips${p.tpl ? '' : ' var'} ${p.chips?.[0]?.[3] === 'day' ? 'days' : p.tpl === 'week' || p.tpl === 'reset' ? 'wkc' : ''}">${chips}</nav>` : ''}
      <main class="${p.tpl ? '' : 'var'}">${p.body}</main></div><nav class="rail">${tabs}</nav></section>`;
  }).join('');
  return { html: `<!doctype html><html><head><meta charset="utf-8"><style>${css(T, W, H, O)}</style></head><body>${html}</body></html>`, count: pages.length, ids: order };
}

// ---------- covers ----------
export const COVER_NAMES = ['Moonlit bows', 'Lilac gingham', 'Forget-me-nots', 'Night sky', 'Pearl scallops', 'Ribbon stripes', 'Sweet peas', 'Watercolour dusk'];
export function coverArt(T, n, O, thumb = false) {
  const navy = T.dark ? '#0F1426' : T.navy;
  const lilac = T.acc, soft = T.dark ? '#2A3150' : T.soft, cream = T.dark ? '#F4EFF8' : '#FBF8F3', blush = T.blush, gold = T.gold;
  const id = `c${n}${thumb ? 't' : ''}`;
  const [CW, CH] = O === 'L' ? [1080, 810] : [810, 1080];
  const pat = (w, h, inner, bg, sfx = '') => { const pid = id + sfx; let u = ''; for (let y = 0; y < CH; y += h) for (let x = 0; x < CW; x += w) u += `<g transform="translate(${x} ${y})">${inner}</g>`; return `<svg class="cvbg" width="100%" height="100%" viewBox="0 0 ${CW} ${CH}" preserveAspectRatio="xMidYMid slice">${bg !== 'transparent' ? `<rect width="${CW}" height="${CH}" fill="${bg}"/>` : ''}${u}</svg>`; };
  const bowP = (c, d) => `<g transform="scale(.42)"><path d="M60 38C46 20 22 8 12 16 2 24 8 44 26 46 40 48 52 44 60 38zM60 38C74 20 98 8 108 16 118 24 112 44 94 46 80 48 68 44 60 38zM56 42 40 74l10-3 6 7 6-34zM64 42l16 32-10-3-6 7-6-34z" fill="${c}"/><ellipse cx="60" cy="39" rx="8" ry="9" fill="${d}"/></g>`;
  const starP = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M12 1.5 14 10l8.5 2L14 14l-2 8.5L10 14 1.5 12 10 10z" fill="${c}"/>`;
  const flower = (x, y, r, p, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="${-r * .62}" rx="${r * .42}" ry="${r * .55}" fill="${p}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .28}" fill="${c}"/></g>`;
  let bg, labelDark = false;
  if (n === 1) bg = pat(150, 130, `<g transform="translate(14 14)">${bowP(lilac, cream)}</g><g transform="translate(89 79)">${bowP(blush, cream)}</g>${starP(100, 20, .7, gold)}${starP(30, 92, .55, gold)}<circle cx="75" cy="60" r="2.4" fill="${cream}" fill-opacity=".8"/><circle cx="135" cy="118" r="2" fill="${cream}" fill-opacity=".7"/>`, navy);
  if (n === 2) bg = pat(46, 46, `<rect width="23" height="46" fill="${lilac}" fill-opacity=".33"/><rect width="46" height="23" fill="${lilac}" fill-opacity=".33"/>`, cream);
  if (n === 3) bg = pat(170, 150, `${flower(30, 30, 11, lilac, gold)}${flower(118, 52, 9, blush, gold)}${flower(70, 112, 12, lilac, gold)}${flower(150, 128, 7, '#9FB0D0', gold)}<path d="M30 42c4 10 10 16 22 18M118 62c-6 8-14 12-24 12M70 125c6 6 12 8 20 8" stroke="#9BA3BC" stroke-width="2" fill="none"/>`, cream);
  if (n === 4) bg = pat(220, 200, `${starP(20, 30, .6, gold)}${starP(140, 20, .4, cream)}${starP(90, 110, .8, gold)}${starP(180, 150, .5, lilac)}${starP(40, 170, .35, cream)}<circle cx="60" cy="80" r="1.6" fill="${cream}"/><circle cx="170" cy="90" r="1.3" fill="${cream}"/><circle cx="120" cy="180" r="1.5" fill="${lilac}"/>`, navy);
  if (n === 5) bg = pat(60, 60, `<circle cx="30" cy="30" r="22" fill="none" stroke="${lilac}" stroke-width="1.4" fill-opacity=".55"/><circle cx="30" cy="8" r="3" fill="${cream}"/><circle cx="0" cy="30" r="3" fill="${cream}"/>`, soft);
  if (n === 6) bg = pat(120, 40, `<rect width="54" height="40" fill="${navy}"/><rect x="54" width="2" height="40" fill="${gold}"/><rect x="56" width="4" height="40" fill="${navy}"/><rect x="60" width="54" height="40" fill="${lilac}"/><rect x="114" width="2" height="40" fill="${gold}"/><rect x="116" width="4" height="40" fill="${lilac}"/>`, navy);
  if (n === 7) bg = `<div class="cvbg" style="background:${blush}"></div><div class="cvc tl">${bouquet(300, lilac, cream, '#7E88A6')}</div><div class="cvc br">${bouquet(300, lilac, cream, '#7E88A6')}</div>`;
  if (n === 8) bg = `<svg class="cvbg" width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100"><defs><radialGradient id="${id}r" cx=".5" cy="1.15" r="1" gradientTransform="translate(0 0) scale(1 1)"><stop offset="0" stop-color="${blush}"/><stop offset=".4" stop-color="${lilac}"/><stop offset=".82" stop-color="${navy}"/></radialGradient></defs><rect width="100" height="100" fill="url(#${id}r)"/></svg>` + pat(240, 220, `${starP(30, 40, .5, gold)}${starP(170, 90, .35, cream)}${starP(100, 180, .45, gold)}`, 'transparent', 's');
  if (n === 2 || n === 5) labelDark = true;
  return `<div class="cv cv${n}${thumb ? ' th' : ''}">${bg}<div class="cvlab${labelDark ? ' ld' : ''}">${n === 2 ? `<div class="cvbow">${bow(110, navy, '#0B1022')}</div>` : `<div class="cvorn">${star4(12, gold)}${moon(16, gold)}${star4(12, gold)}</div>`}<small>QuietWins</small><div class="cvy">2027</div><div class="cvt2">digital planner</div><div class="cvd">January – December<span>+ November &amp; December 2026</span></div></div></div>`;
}

// ---------- styles ----------
const FD = HERE + 'fonts/';
const ff = (fam, file, w, s = 'normal') => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${readFileSync(FD + file).toString('base64')}) format('woff2')}`;
export const FONTS = [ff('Corm', 'cormorant-garamond-latin-500-normal.woff2', 500), ff('Corm', 'cormorant-garamond-latin-600-normal.woff2', 600), ff('Corm', 'cormorant-garamond-latin-700-normal.woff2', 700), ff('Corm', 'cormorant-garamond-latin-500-italic.woff2', 500, 'italic'), ff('Corm', 'cormorant-garamond-latin-600-italic.woff2', 600, 'italic'),
  ff('Jost', 'jost-latin-300-normal.woff2', 300), ff('Jost', 'jost-latin-400-normal.woff2', 400), ff('Jost', 'jost-latin-500-normal.woff2', 500), ff('Jost', 'jost-latin-600-normal.woff2', 600), ff('Pinyon', 'pinyon-script-latin-400-normal.woff2', 400), ff('Round', 'quicksand-latin-500-normal.woff2', 500), ff('Round', 'quicksand-latin-600-normal.woff2', 600), ff('Round', 'quicksand-latin-700-normal.woff2', 700), ff('Italiana', 'italiana-latin-400-normal.woff2', 400)].join('\n');

const css = (T, W, H, O) => `${FONTS}
@page{size:${W}px ${H}px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${T.desk}}
body{font-family:Jost,sans-serif;color:${T.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.pg{width:${W}px;height:${H}px;position:relative;overflow:hidden;page-break-after:always;background:${T.desk};display:flex}
.paper{flex:1;margin:14px 0 14px 14px;background:${T.paper};border-radius:16px 0 0 16px;padding:${O === 'L' ? '14px 22px 18px 26px' : '18px 24px 20px 28px'};display:flex;flex-direction:column;min-width:0;box-shadow:0 1px 0 ${T.line}}
.rail{width:54px;display:flex;flex-direction:column;padding:14px 0;gap:3px}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${T.soft};color:${T.muted};border-radius:0 10px 10px 0;font-size:${O === 'L' ? 9.5 : 10.5}px;letter-spacing:1.2px;text-transform:uppercase;line-height:1;margin-right:8px}
.tab b{font-weight:500}.tab small{font-size:7.5px;margin-top:1px}
.tab.b26{background:${T.soft2}}
.tab.on{background:${T.acc};color:${T.onAcc};margin-right:0}
.top{display:flex;justify-content:space-between;align-items:center;height:22px;font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;color:${T.muted}}
.crumbs{display:flex;gap:8px;align-items:center}.crumbs a{color:${T.muted}}.crumbs i{font-style:normal;color:${T.line}}
.arrows{display:flex;gap:6px}.ar{width:26px;height:22px;border-radius:7px;background:${T.soft};display:flex;align-items:center;justify-content:center;color:${T.ink}}
.head{display:flex;justify-content:space-between;align-items:flex-end;margin:${O === 'L' ? 2 : 6}px 0 ${O === 'L' ? 8 : 12}px;padding-bottom:${O === 'L' ? 7 : 10}px;border-bottom:1px solid ${T.line};position:relative}
.head:after{content:'';position:absolute;left:0;bottom:-1px;width:64px;height:2px;background:${T.gold}}
.kick{font-size:10.5px;letter-spacing:2.6px;text-transform:uppercase;color:${T.acc};font-weight:500}
h1{font-family:Corm,serif;font-weight:600;font-size:${O === 'L' ? 34 : 40}px;line-height:1.05;letter-spacing:.3px}
h1 em{font-style:italic;font-weight:500;color:${T.acc}}
.deco{display:flex;align-items:flex-end;gap:2px;margin-bottom:2px}
.chips{display:flex;gap:6px;margin:-2px 0 ${O === 'L' ? 8 : 12}px;flex-wrap:wrap}
.chip{font-size:10.5px;letter-spacing:1.2px;text-transform:uppercase;padding:5px 11px;border-radius:20px;background:${T.soft2};border:1px solid ${T.line};color:${T.muted}}
.chip.on{background:${T.acc};border-color:${T.acc};color:${T.onAcc}}.FR .chip.on{background:${T.soft2};border-color:${T.line}}.chip:not(.on)>span.var{color:${T.muted}!important}.chip.off,.chip.off>span.var{color:${T.line}!important;background:transparent}
.chips.days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.chips.wkc{display:grid;grid-template-columns:.9fr 1.5fr repeat(7,1fr);gap:5px}.chips.wkc .chip{text-align:center;padding:5px 0;font-size:${O === 'L' ? 10 : 9}px;letter-spacing:.8px}
.chips.days .chip{text-align:center;padding:5px 0;font-size:10px}.chips.days .chip b{font-family:Corm;font-size:16px;margin-left:5px;letter-spacing:0}
main{flex:1;min-height:0;display:flex;flex-direction:column}
.lay{flex:1;display:grid;gap:12px;min-height:0;min-width:0}
.cell{min-height:0;min-width:0;display:flex;flex-direction:column}
.cell>.box,.cell>div{flex:1}
.box{border:1px solid ${T.line};border-radius:12px;padding:10px 12px 10px;background:${T.dark ? T.soft2 : '#FFFFFF80'};display:flex;flex-direction:column;min-height:0;min-width:0;gap:6px}
.box.grow{flex:1}
.bt{display:flex;align-items:center;gap:6px;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;font-weight:500;color:${T.ink}}
.bt svg{color:${T.acc};flex:none}.bt .btr{margin-left:auto;font-style:normal;color:${T.muted};letter-spacing:1px;font-size:9.5px}
.ln,.ck,.dt,.gp{flex:1;min-height:28px}
.ln svg,.ck svg,.dt svg,.gp svg{display:block}
.fill{flex:1}
.nums{display:flex;flex-direction:column;flex:1}
.nums>div{flex:1;min-height:28px;border-bottom:1px solid ${T.line};display:flex;align-items:center}
.nums b{width:20px;height:20px;border-radius:50%;background:${T.soft};color:${T.acc};font-family:Corm;font-size:13px;display:flex;align-items:center;justify-content:center;font-weight:700}
.fields{display:flex;flex-direction:column;gap:2px}
.fd{height:28px;border-bottom:1px solid ${T.line};display:flex;align-items:flex-end;padding-bottom:4px}
.fd span{font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;color:${T.muted}}
.bigline{height:40px;border-bottom:1.5px solid ${T.acc}66}
.circ{display:flex;gap:5px}.circ i{width:14px;height:14px;border-radius:50%;border:1.2px solid ${T.acc}88}
.drops{display:flex;gap:4px;color:${T.acc}}.moods{display:flex;gap:9px;color:${T.muted}}
.stars{display:flex;gap:3px;color:${T.gold}}
.pill{align-self:flex-start;margin-top:6px;font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;padding:5px 10px;border-radius:20px;background:${T.soft};color:${T.ink};display:flex;align-items:center;gap:4px}
.gbar{height:10px;border-radius:6px;background:${T.soft};margin-top:8px}
.ph{border:1.5px dashed ${T.acc}77;border-radius:12px;background:${T.soft2};display:flex;align-items:center;justify-content:center;min-height:80px}
.ph span{font-family:Pinyon;font-size:26px;color:${T.acc}99}
.ph.tall{height:220px;flex:none}
.u{display:inline-block;border-bottom:1px solid ${T.line};flex:1;height:18px}
.cl{display:flex;flex-direction:column}.cl>div{height:28px;border-bottom:1px solid ${T.line};display:flex;align-items:center;gap:8px;font-size:12.5px;color:${T.ink}}
.cl i{width:12px;height:12px;border-radius:4px;border:1.2px solid ${T.acc}AA;flex:none}
/* home */
.hcards{display:grid;grid-template-columns:repeat(${O === 'L' ? 2 : 4},1fr);gap:10px;height:100%}
.hcard{border-radius:14px;background:${T.soft};padding:12px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;min-height:${O === 'L' ? 80 : 104}px;position:relative}
.hcard b{font-family:Corm;font-size:22px;font-weight:600}.hcard small{font-size:9.5px;letter-spacing:1.4px;text-transform:uppercase;color:${T.muted}}
.hc-ic{position:absolute;top:12px;left:12px;color:${T.acc}}
.hmonths{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.hm{border:1px solid ${T.line};border-radius:10px;padding:7px 0;text-align:center;display:flex;flex-direction:column}
.hm b{font-family:Corm;font-size:18px;font-weight:600}.hm small{font-size:8.5px;letter-spacing:1px;color:${T.muted}}.hm.bonus{background:${T.soft2};border-style:dashed}
.qlinks{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.qlinks a{font-size:10.5px;letter-spacing:1px;text-transform:uppercase;text-align:center;padding:8px 2px;border-radius:9px;background:${T.soft2};border:1px solid ${T.line}}
.word a{display:block;font-family:Pinyon;font-size:34px;color:${T.acc};text-align:center;padding:4px 0}
.word span{font-family:Jost;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${T.muted}}
.step{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid ${T.line}}.step:last-child{border:0}
.step>b{width:30px;height:30px;flex:none;border-radius:50%;background:${T.soft};color:${T.acc};font-family:Corm;font-size:18px;display:flex;align-items:center;justify-content:center}
.step h4{font-family:Corm;font-size:20px;font-weight:600}.step p{font-size:12.5px;line-height:1.45;color:${T.muted}}
/* year */
.ycal{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 4 : 3},1fr);gap:10px 14px}
.mini{border:1px solid ${T.line};border-radius:12px;padding:8px 9px;display:flex;flex-direction:column}
.mmt{font-family:Corm;font-size:19px;font-weight:600;color:${T.ink};margin-bottom:4px}
.mmg{display:grid;grid-template-columns:repeat(7,1fr);flex:1;align-content:space-between}
.mmg i{font-style:normal;font-size:8.5px;letter-spacing:1px;color:${T.acc};text-align:center}
.mmd{font-size:11.5px;text-align:center;padding:2px 0;border-radius:6px}
.kd{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 4 : 3},1fr);grid-auto-rows:1fr;gap:10px}
.kd.rv{grid-template-columns:repeat(3,1fr)}
.gl{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 3 : 2},1fr);gap:12px}
.prog{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.prog i{font-style:normal;font-size:8.5px;text-align:center;border:1px solid ${T.line};border-radius:6px;padding:12px 0 3px;color:${T.muted}}
.vision{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 4 : 3},1fr);gap:12px}
.wordbig{display:flex;align-items:center;gap:20px;padding:6px 4px}.wordbig small{font-family:Pinyon;font-size:32px;color:${T.acc};white-space:nowrap}.wl{flex:1;height:52px;border-bottom:1.5px solid ${T.acc}66}
.bucket{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 3 : 2},1fr);grid-auto-rows:1fr;gap:0 18px}
.bk{display:flex;align-items:center;gap:8px;border-bottom:1px solid ${T.line}}.bk i{width:13px;height:13px;border-radius:4px;border:1.2px solid ${T.acc}AA}.bk b{font-family:Corm;font-size:15px;color:${T.acc};width:20px}
.px{flex:1;display:flex;flex-direction:column}
.px-h,.px-r{display:grid;grid-template-columns:22px repeat(12,1fr);gap:3px;flex:1}.px-h{flex:none;margin-bottom:3px}
.px-h b{font-family:Corm;text-align:center;font-size:15px;color:${T.acc}}.px-r span{font-size:9px;color:${T.muted};text-align:right;padding-right:3px;align-self:center}
.px-r i{border:1px solid ${T.line};border-radius:4px;margin-bottom:3px}.px-r i.x{border:0;background:repeating-linear-gradient(45deg,${T.line} 0 1px,transparent 1px 5px)}
.pk{display:flex;align-items:center;gap:8px;font-size:12px;height:26px}.pk i{width:16px;height:16px;border-radius:5px;border:1px solid ${T.line}}
.c90{display:grid;grid-template-columns:repeat(10,1fr);gap:8px;padding:10px 4px;align-content:center}
.c90 i{aspect-ratio:1;border-radius:50%;border:1.2px solid ${T.acc}88;font-style:normal;font-size:10px;color:${T.muted};display:flex;align-items:center;justify-content:center}
.wins{flex:1;display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
/* month */
.mcal{flex:1;display:grid;grid-template-columns:26px repeat(7,1fr);gap:4px}
.mcal>i{font-style:normal;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${T.acc};text-align:center;padding-bottom:3px}
.cday{border:1px solid ${T.line};border-radius:10px;padding:5px 7px;background:${T.dark ? T.soft2 : '#fff'}}.cday b{font-family:Corm;font-size:17px;font-weight:600}
.cday.off{background:transparent;color:${T.line}}
.wkl{font-size:8.5px;letter-spacing:1px;color:${T.acc};display:flex;align-items:center;justify-content:center;text-align:center;border-radius:8px;background:${T.soft}}
.feel{display:flex;flex-wrap:wrap;gap:6px}.feel span{font-family:Corm;font-style:italic;font-size:16px;padding:3px 12px;border-radius:20px;border:1px solid ${T.line}}
.hab{flex:1;display:flex;flex-direction:column;border:1px solid ${T.line};border-radius:12px;padding:8px}
.hr{display:flex;flex:1;align-items:center;border-bottom:1px solid ${T.line}}.hr>span{flex:1}.hr svg{display:block}
.hcols{display:flex}.hcols b{font-size:8.5px;text-align:center;color:${T.muted};font-weight:400}
.hr.hh{flex:none;height:24px}.hr.hh>span{font-size:9.5px;letter-spacing:2px;text-transform:uppercase;color:${T.acc}}
.well{flex:1;display:flex;flex-direction:column;border:1px solid ${T.line};border-radius:12px;padding:6px 10px}
.wr{flex:1;display:grid;grid-template-columns:24px 40px auto auto 1fr;gap:10px;align-items:center;border-bottom:1px solid ${T.line}}
.wr b{font-family:Corm;font-size:13px;color:${T.acc};text-align:center}.wr .mo i{display:block;width:14px;height:14px;border-radius:50%;border:1px solid ${T.acc}88;margin:auto}
.wr svg{display:block}
.wr.wh{flex:none;height:26px;font-size:9px;letter-spacing:1.4px;text-transform:uppercase;color:${T.muted}}.wr.wh em{font-style:normal;font-size:8.5px;text-align:center;display:inline-block}.wr.wh .sl{display:flex}.wr.wh .wa{display:flex;gap:4px;align-items:center;color:${T.acc}}
.sums{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.sums div{border-radius:12px;background:${T.soft};padding:8px 10px;height:58px;display:flex;flex-direction:column}.sums small{font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;color:${T.muted}}
.tb{flex:1;display:flex;flex-direction:column}
.tr{flex:1;display:grid;grid-template-columns:${'auto '.repeat(0)}repeat(var(--c),1fr);border-bottom:1px solid ${T.line};min-height:24px}
.tr span{border-left:1px solid ${T.line};display:flex;align-items:center;justify-content:center}.tr span:first-child{border-left:0}
.tr span i{width:12px;height:12px;border-radius:4px;border:1.2px solid ${T.acc}AA}
.tr.th{flex:none;height:24px;font-size:9.5px;letter-spacing:1.6px;text-transform:uppercase;color:${T.acc};border-bottom:1.2px solid ${T.acc}55}
.rate{display:flex;align-items:center;gap:14px;padding:8px 14px;border-radius:12px;background:${T.soft}}.rate small{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${T.muted}}
/* week */
.wd{border:1px solid ${T.line};border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;background:${T.dark ? T.soft2 : '#fff'}}
.wdh{font-family:Corm;font-size:19px;color:${T.ink};display:flex;align-items:baseline;gap:6px;border-bottom:1px solid ${T.line};padding-bottom:3px}.wdh b{font-family:Jost;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:${T.acc};font-weight:500}
.wdh.off,.wdh.off b{color:${T.line}}
.wf{display:flex;flex-direction:column;flex:1}.wf small{font-size:9.5px;letter-spacing:2px;text-transform:uppercase;color:${T.muted};margin-top:6px}
.hrow{display:flex;align-items:center;gap:8px;height:28px;border-bottom:1px solid ${T.line}}.hrow span{flex:1}
.meal{flex:1;display:flex;flex-direction:column}
.mr{flex:1;display:grid;grid-template-columns:42px 1fr 1fr 1fr;gap:6px;padding:3px 0}.mr span{font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:${T.acc};align-self:center}
.mr i{border:1px solid ${T.line};border-radius:8px}.mr.mh{flex:none}.mr.mh b{font-size:9px;letter-spacing:1.6px;text-transform:uppercase;color:${T.muted};font-weight:400;text-align:center}
.cur{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.cur div{display:flex;align-items:center;gap:6px;color:${T.acc};border-bottom:1px solid ${T.line};height:30px}.cur small{font-size:9.5px;letter-spacing:1.4px;text-transform:uppercase;color:${T.muted}}
/* day */
.sched{flex:1;display:flex;flex-direction:column}
.hr1{flex:1;display:flex;align-items:stretch;border-bottom:1px solid ${T.line}}
.hr1 b{width:40px;font-family:Corm;font-size:15px;color:${T.acc};display:flex;align-items:center;gap:1px;font-weight:600}.hr1 b small{font-family:Jost;font-size:8px;color:${T.muted};font-weight:400}
.hr1 span{flex:1;border-left:1px solid ${T.line}}
.hrow3{display:flex;flex-direction:column;margin-top:4px}.hrow3>div{display:flex;align-items:center;gap:8px;height:26px;border-bottom:1px solid ${T.line}}.hrow3 i{width:12px;height:12px;border-radius:50%;border:1.2px solid ${T.acc}AA}
/* life */
.life{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 4 : 3},minmax(0,1fr));grid-auto-rows:1fr;gap:12px}${O === 'L' ? '' : '.life .lc.deco{grid-column:span 2}'}
.lc{border:1px solid ${T.line};border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px;background:${T.dark ? T.soft2 : '#fff'}}
.lch{display:flex;align-items:center;gap:10px;font-family:Corm;font-size:22px;font-weight:600;border-bottom:1px solid ${T.line};padding-bottom:6px}.lch .hc-ic{position:static}
.lcl{display:flex;flex-direction:column}.lcl a{font-size:11px;letter-spacing:.8px;padding:3px 0;border-bottom:1px dotted ${T.line};color:${T.muted}}
.calb{font-size:8.5px;letter-spacing:.8px;padding:3px 8px;margin-left:5px;border-radius:12px;border:1px solid ${T.line};background:${T.soft2};color:${T.muted};font-style:normal;text-transform:uppercase;white-space:nowrap}
.nsg{display:grid;grid-template-columns:repeat(${O === 'L' ? 6 : 10},1fr);gap:8px;flex:1}.nsg div{border:1px solid ${T.line};border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 0}.nsg b{font:500 15px Corm;color:${T.muted}}.nsg i{width:18px;height:18px;border-radius:50%;border:1.2px solid ${T.acc}}
.hint{display:block;font-size:10px;color:${T.muted};margin-top:8px}
.lc.deco{align-items:center;justify-content:center;background:${T.soft2}}
.ftab{flex:1;display:flex;flex-direction:column}
.fr{flex:1;display:grid;grid-template-columns:110px repeat(12,1fr);border-bottom:1px solid ${T.line}}
.fr span{font-size:10.5px;letter-spacing:1.2px;text-transform:uppercase;color:${T.ink};align-self:center}.fr i{border-left:1px solid ${T.line}}
.fr.fh{flex:none;height:26px}.fr.fh b{font-family:Corm;font-size:14px;color:${T.acc};text-align:center;align-self:center}
.sv{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 3 : 2},1fr);grid-auto-rows:1fr;gap:12px}
.jar{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;flex:1;align-content:center}.jar i{font-style:normal;font-size:9px;text-align:center;border:1px solid ${T.line};border-radius:8px;padding:9px 0;color:${T.muted}}
/* notes */
.tpl{display:grid;grid-template-columns:repeat(${O === 'L' ? 2 : 5},1fr);gap:8px}.tpl a{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:9px;border-radius:10px;background:${T.soft2};border:1px solid ${T.line}}.tpl svg{color:${T.acc}}
.nbs{display:grid;grid-template-columns:repeat(${O === 'L' ? 2 : 3},1fr);gap:10px;flex:1}
.nbk{display:flex;align-items:center;gap:10px;border:1px solid ${T.line};border-radius:12px;padding:8px 10px;background:${T.dark ? T.soft : '#fff'}}.nbk i{width:12px;align-self:stretch;border-radius:6px}.nbk b{font-family:Corm;font-size:17px;font-weight:600;white-space:nowrap}
.corn{flex:1;display:grid;grid-template-columns:1fr 2.4fr;grid-template-rows:1fr 120px;gap:10px}.corn>div{display:flex;flex-direction:column;border:1px solid ${T.line};border-radius:10px;padding:6px 8px}.corn>div:last-child{grid-column:1/3}
.two{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.uw{flex:1;display:grid;grid-template-columns:repeat(${O === 'L' ? 4 : 2},1fr);gap:10px}.uw>div{border:1px solid ${T.line};border-radius:12px;padding:8px;display:flex;flex-direction:column}.uw b{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${T.acc};font-weight:500}
.bd{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px}
/* stickers */
.stx{flex:1;min-height:0;display:grid;grid-template-columns:repeat(${O === 'L' ? 6 : 4},minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:10px}
.stc{border:1px solid ${T.line};border-radius:14px;padding:8px;overflow:hidden;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:${T.dark ? T.soft2 : '#fff'}}
.stc b{font-family:Corm;font-size:17px;font-weight:600;text-align:center}.stc small{font-size:9px;letter-spacing:1.4px;text-transform:uppercase;color:${T.muted}}.sx{display:flex;gap:4px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:100%;max-height:60%;overflow:hidden}
.sheet{flex:1;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:14px 16px;border-radius:14px;background:${T.dark ? T.soft2 : '#fff'};border:1px solid ${T.line};padding:16px}
.si{display:flex;align-items:center;justify-content:center}
.cvx{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:12px}
.cvl{display:flex;flex-direction:column;align-items:center;gap:6px}.cvl small{font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:${T.muted}}
.cvt{width:100%;flex:1;position:relative;border-radius:10px;overflow:hidden;border:1px solid ${T.line}}
.cvt .cv{position:absolute;inset:0;transform-origin:0 0}
/* covers */
.pg.cover{background:${T.navy}}.cvlink{position:absolute;inset:0;z-index:5}
.cv{position:absolute;inset:0;overflow:hidden}
.cvbg{position:absolute;inset:0;width:100%;height:100%}
.cvc{position:absolute}.cvc.tl{top:-40px;left:-40px;transform:rotate(180deg)}.cvc.br{bottom:-40px;right:-40px}
.cvlab{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:${O === 'L' ? 46 : 60}%;padding:${O === 'L' ? '34px 20px 30px' : '46px 24px 40px'};background:#FBF8F3;border-radius:18px;text-align:center;color:#1F2A4A;box-shadow:0 0 0 6px rgba(251,248,243,.35);outline:1.5px solid ${T.gold};outline-offset:-12px}
.cvlab small{display:block;font-size:11px;letter-spacing:5px;text-transform:uppercase;color:#8E7FB8;margin-top:8px}
.cvy{font-family:Italiana;font-size:${O === 'L' ? 104 : 120}px;line-height:1;letter-spacing:6px;margin-top:6px}
.cvt2{font-family:Corm;font-style:italic;font-weight:500;font-size:${O === 'L' ? 32 : 36}px;color:#8E7FB8;margin-top:-2px}
.cvd{font-size:10.5px;letter-spacing:3px;text-transform:uppercase;color:#7B7F98;margin-top:16px;display:flex;flex-direction:column;gap:4px}.cvd span{font-size:9.5px;letter-spacing:2px;opacity:.85}
.cvorn{display:flex;justify-content:center;align-items:center;gap:8px}
.cvbow{position:absolute;top:-46px;left:50%;transform:translateX(-50%)}
.cv.th .cvlab{width:64%;padding:12px 6px 10px;border-radius:8px;outline-offset:-5px;box-shadow:none}.cv.th .cvy{font-size:34px;letter-spacing:2px;margin-top:0}.cv.th .cvt2{font-size:13px}.cv.th small,.cv.th .cvd,.cv.th .cvorn,.cv.th .cvbow{display:none}

/* ===== v3 identity ===== */
.paper{position:relative;border-radius:22px 0 0 22px;box-shadow:0 0 0 1px ${T.line},0 6px 0 -2px ${T.dark ? '#0E1328' : '#FFFFFF'}}
.washi{position:absolute;top:-7px;left:50%;margin-left:-60px;transform:rotate(-2deg);z-index:3}
.hdeco{position:absolute;right:${O === 'L' ? 22 : 26}px;top:${O === 'L' ? 26 : 30}px;z-index:2}
.head{padding-right:${O === "L" ? 70 : 80}px}
.head:after{background:var(--sc);height:3px;border-radius:2px;width:80px;bottom:-2px}
.kick{font-family:Round;font-weight:700;font-size:10px;letter-spacing:2.4px;color:var(--sd)}
h1 em{color:var(--sd)}
.quote{font-family:Pinyon;font-size:${O === 'L' ? 21 : 23}px;color:var(--sd);white-space:nowrap;margin-left:auto;padding:0 6px 2px;align-self:flex-end}
.top{font-family:Round;font-weight:600}
.tab{background:var(--tc);color:${T.dark ? '#E7E2F3' : T.navy};font-family:Round;font-weight:700;border-radius:0 12px 12px 0}
.tab.b26{background:var(--tc);opacity:1}
.tab.on{background:${T.acc};color:${T.onAcc}}
.ar{background:var(--ss);color:var(--sd)}
.chip{font-family:Round;font-weight:700;background:${T.dark ? T.soft2 : '#FFFFFF'};border-color:${T.line}}
.chip.on{background:var(--sd);border-color:var(--sd);color:${T.dark ? T.navy : '#FFFFFF'}}
.box{border-radius:16px;border-color:${T.line};background:${T.dark ? T.soft2 : '#FFFFFF'}}
.bt{font-family:Round;font-weight:700;font-size:10px;letter-spacing:1.8px;align-self:flex-start;background:var(--ss);color:${T.ink};padding:4px 10px 4px 7px;border-radius:20px;margin:-2px 0 2px -3px;max-width:100%}
.bt svg{color:var(--sd)}.bt .btr{font-family:Jost}
.box:has(.btr) .bt,.bt:has(.btr){align-self:stretch}
.nums b{background:var(--ss);color:var(--sd)}
.step>b{background:var(--ss);color:var(--sd)}
.hcard{background:var(--hc);border:1px solid ${T.dark ? T.line : '#FFFFFF'}}.hc-ic{color:${T.dark ? T.ink : T.navy}}
${O === "L" ? ".hcard .hc-ic{left:auto;right:12px}" : ""}
.hcard b{font-family:Corm}.hcard small{font-family:Round;font-weight:700}
.hm{font-family:Round}.hm b{font-family:Corm}
.qlinks a{font-family:Round;font-weight:700;background:var(--ss)}
.lc{border-radius:18px}.lch{font-family:Corm}
.mmt{color:var(--sd)}
.mcal>i{font-family:Round;font-weight:700;color:var(--sd)}
.cday{border-radius:12px}
.wkl{font-family:Round;font-weight:700;background:var(--ss);color:var(--sd)}
.wd{border-radius:14px}.wdh b{font-family:Round;font-weight:700;color:var(--sd)}
.hr1 b{color:var(--sd)}
.tr.th{font-family:Round;font-weight:700;color:var(--sd)}
.fd span,.wf small,.cur small,.rate small,.sums small,.mr span,.pk,.stc small,.cvl small{font-family:Round;font-weight:700}
.calb{font-family:Round;font-weight:700;background:var(--ss);color:var(--sd);border-color:transparent}
.stc b{font-family:Corm}
`;

// ---------- render ----------
const fileName = (t, o, s) => `QuietWins-Ultimate-2027-Planner-${THEMES[t].name}-${o === 'P' ? 'Portrait' : 'Landscape'}-${s === 'mon' ? 'Monday' : 'Sunday'}.pdf`;

// Layered render: pages that share a frame key (same template and same open tab) draw their frame once; it is
// reused under each page as one shared PDF object. Each page itself then only carries what changes (.var parts)
// plus invisible link boxes, so every tab, date and button keeps working while the file stays small.
const CONTENT_CSS = `html,body{background:none!important}.pg[data-k]{background:none!important}.pg[data-k] *{visibility:hidden}
.pg[data-k] .var,.pg[data-k] .var *{visibility:visible}
.pg[data-k] a:not(.var a):not(.var){visibility:visible!important;color:transparent!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important;outline:none!important}
.pg[data-k] a:not(.var a):not(.var) *:not(.var):not(.var *){visibility:hidden!important}`;
const FRAME_CSS = `.pg .var{visibility:hidden!important}.pg .chip.on.var{visibility:visible!important}.pg .chip.on.var *{visibility:hidden!important}`;

// Runs in the page: draws each ruled/checkbox/dot/grid area to its exact measured size.
export function fillVec(C) {
  const f = (n) => +n.toFixed(2);
  const rr = (x, y, w, h, r) => `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${f(h - 2 * r)}a${r} ${r} 0 0 1 -${r} ${r}h${f(2 * r - w)}a${r} ${r} 0 0 1 -${r} -${r}v${f(2 * r - h)}a${r} ${r} 0 0 1 ${r} -${r}z`;
  for (const sv of document.querySelectorAll('svg[data-v]')) {
    const w = Math.floor(sv.clientWidth || sv.parentElement.clientWidth), h = Math.floor(sv.clientHeight || sv.parentElement.clientHeight);
    const k = sv.dataset.v; let d = '', out = '';
    if (k === 'ln' || k === 'ck') {
      const n = Math.floor(h / 28);
      for (let i = 0; i < n; i++) d += `M0 ${27.5 + i * 28}H${w}`;
      out = `<path d="${d}" stroke="${C.line}" stroke-width="1" fill="none"/>`;
      if (k === 'ck') { let b = ''; for (let i = 0; i < n; i++) b += `M4 ${10 + i * 28}h8v8h-8z`; out += `<path d="${b}" stroke="${C.acc}" stroke-opacity=".7" stroke-width="3.4" stroke-linejoin="round" fill="none"/><path d="${b}" stroke="${C.bg}" stroke-width="1" stroke-linejoin="round" fill="${C.bg}"/>`; }
    } else if (k === 'dt') {
      for (let y = 10; y < h - 4; y += 20) { d += `M10 ${y}h0`; for (let x = 30; x < w - 4; x += 20) d += 'm20 0h0'; }
      out = `<path d="${d}" stroke="${C.dot}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    } else if (k === 'gp') {
      for (let y = .5; y <= h; y += 20) d += `M0 ${y}H${w}`;
      for (let x = .5; x <= w; x += 20) d += `M${x} 0V${h}`;
      out = `<path d="${d}" stroke="${C.line}" stroke-width="1" fill="none"/>`;
    }
    sv.innerHTML = out;
  }
}
export const vecColors = (T) => ({ line: T.line, acc: T.acc, bg: T.dark ? T.soft2 : '#FDFCFA', dot: T.dark ? '#5A628A' : '#C3BBD3' });

export async function renderPdf(page, html, outPath, W, H, T) {
  const tmp = outPath + '.parts';
  mkdirSync(tmp, { recursive: true });
  await page.setContent(html.replace('</style>', CONTENT_CSS + '</style>'), { waitUntil: 'load', timeout: 0 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(fillVec, vecColors(T));
  // Two shared layers under each page: the page body (one per template + section) and the tab rail (one per open tab).
  const keys = await page.evaluate(() => [...document.querySelectorAll('section.pg')].map((x) => [x.dataset.k || '', x.dataset.r || '']));
  await page.pdf({ path: tmp + '/content.pdf', width: `${W}px`, height: `${H}px`, printBackground: true, timeout: 0 });
  const ub = [...new Set(keys.map((k) => k[0]).filter(Boolean))], ur = [...new Set(keys.map((k) => k[1]).filter(Boolean))];
  const cut = html.indexOf('<section ');
  const head = html.slice(0, cut);
  const secs = html.slice(cut).split('<section ').slice(1).map((x) => '<section ' + x.replace(/<\/body><\/html>$/, ''));
  const bodies = ub.map((k) => secs.find((x) => x.includes(`data-k="${k}"`)).replace('<section class="pg', '<section class="FB pg'));
  const rails = ur.map((k) => secs.find((x) => x.includes(`data-r="${k}"`) && !x.includes('class="pg cover"')).replace('<section class="pg', '<section class="FRL pg'));
  const LAYER_CSS = `html,body{background:none!important}section.FB.pg .rail,section.FB.pg .rail *{visibility:hidden!important}section.FRL.pg{background:none!important}section.FRL.pg .paper{background:none!important;box-shadow:none!important}section.FRL.pg .paper *,section.FRL.pg .paper .chip.on.var,section.FRL.pg .paper .chip.on.var *{visibility:hidden!important}`;
  await page.setContent(head.replace('</style>', FRAME_CSS + LAYER_CSS + '</style>').replace('<body>', '<body class="FR">') + bodies.join('') + rails.join('') + '</body></html>', { waitUntil: 'load', timeout: 0 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(fillVec, vecColors(T));
  await page.pdf({ path: tmp + '/frames.pdf', width: `${W}px`, height: `${H}px`, printBackground: true, timeout: 0 });
  writeFileSync(tmp + '/map.json', JSON.stringify(keys.map(([b, r]) => (b ? [ub.indexOf(b), ub.length + ur.indexOf(r)] : []))));
  const uniq = [...ub, ...ur];
  execFileSync('python3', [HERE + 'merge_layers.py', tmp + '/content.pdf', tmp + '/frames.pdf', tmp + '/map.json', outPath]);
  execFileSync('rm', ['-r', tmp]);
  return { pages: keys.length, frames: uniq.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [ot, oo, os] = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const t of Object.keys(THEMES)) for (const o of ['P', 'L']) for (const s of ['mon', 'sun']) {
    if ((ot && t !== ot) || (oo && o !== oo) || (os && s !== os)) continue;
    const [W, H] = SIZES[o];
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const { html } = buildHtml(t, o, s);
    writeFileSync(OUT + 'last.html', html);
    const f = OUT + fileName(t, o, s);
    const r = await renderPdf(page, html, f, W, H, THEMES[t]);
    await page.close();
    console.log(fileName(t, o, s), r.pages, 'pages', r.frames, 'frames', (statSync(f).size / 1e6).toFixed(1) + ' MB');
  }
  await browser.close();
}
export { buildHtml, fileName, SIZES };
