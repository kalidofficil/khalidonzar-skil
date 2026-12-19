// QuietWins Planner 2027: an ADHD-friendly, hyperlinked digital planner for GoodNotes, Notability and other PDF apps.
// Landscape "open book" spreads (one PDF page = one 2-page spread), drawn in HTML/CSS and printed to PDF by Chromium,
// which keeps every <a href="#id"> as a working link inside the PDF.
//
//   node build.mjs                 all themes and editions -> dist/*.pdf
//   node build.mjs blush dated-mon  one theme, one edition (fast preview)
//
// Editions: dated-mon, dated-sun (Dec 2026 bonus + all of 2027), undated-mon, undated-sun.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const FONT_DIR = HERE + '../adhd-budget-app/src/fonts/';
export const PORTRAIT = process.env.PORTRAIT === '1';
const OUT = HERE + (PORTRAIT ? 'dist-portrait/' : 'dist/');
mkdirSync(OUT, { recursive: true });

const [PW, PH] = PORTRAIT ? [1024, 1366] : [1366, 1024]; // iPad 4:3, landscape spreads or portrait pages
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FONT_DIR + f).toString('base64')}) format('woff2')`;
const FONTS = `
@font-face{font-family:Nunito;font-weight:400;src:${woff('nunito-latin-400-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:600;src:${woff('nunito-latin-600-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:700;src:${woff('nunito-latin-700-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}`;

// ---------- themes: calm, low-contrast paper with one accent ----------
export const THEMES = {
  blush:     { name: 'Blush',      dark: false, deskDark: false, desk: '#F2D5E0', paper: '#FFF9FB', ink: '#3E1F2F', muted: '#9A7486', line: '#F0DCE4', accent: '#C2668D', soft: '#F8E3EB', soft2: '#FDF2F6', warm: '#F3CBD8' },
  rose:      { name: 'Rose',       dark: false, deskDark: false, desk: '#E3A3BB', paper: '#FFF8FA', ink: '#3E1F2F', muted: '#94707F', line: '#EFD8E1', accent: '#B24B79', soft: '#F6DDE7', soft2: '#FCF0F4', warm: '#EFC6D4' },
  berry:     { name: 'Berry',      dark: false, deskDark: true,  desk: '#9C3F6C', paper: '#FFF8FA', ink: '#3A1A2C', muted: '#8F6C7D', line: '#ECD6E0', accent: '#8E2F5E', soft: '#F3DCE6', soft2: '#FBEFF4', warm: '#EBC5D3' },
  plum:      { name: 'Plum',       dark: false, deskDark: true,  desk: '#4E1A3B', paper: '#FFF7FA', ink: '#3A1730', muted: '#8C6A7C', line: '#ECD7E0', accent: '#6E2350', soft: '#F2DDE7', soft2: '#FBF0F5', warm: '#F0BFD0' },
  plumnight: { name: 'Plum Night', dark: true,  deskDark: true,  desk: '#250C1E', paper: '#38152F', ink: '#F8E8EF', muted: '#CBA6B8', line: '#5A2B4C', accent: '#F2A7C2', soft: '#4B1E40', soft2: '#421A39', warm: '#5E2A4E' }
};
const EDITIONS = {
  'dated-mon':   { dated: true,  start: 1, label: '2027 · Monday start' },
  'dated-sun':   { dated: true,  start: 0, label: '2027 · Sunday start' },
  'undated-mon': { dated: false, start: 1, label: 'Undated · Monday start' },
  'undated-sun': { dated: false, start: 0, label: 'Undated · Sunday start' }
};

// ---------- dates ----------
const DAY = 86400000;
const D = (y, m, d) => new Date(Date.UTC(y, m, d));
const add = (d, n) => new Date(d.getTime() + n * DAY);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON3 = MONTHS.map((m) => m.slice(0, 3));
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const dayId = (d) => `d-${d.toISOString().slice(0, 10)}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function calendar(ed) {
  const s = ed.start;
  const months = ed.dated
    ? [{ y: 2026, m: 11, bonus: true }, ...MONTHS.map((_, m) => ({ y: 2027, m }))]
    : MONTHS.map((_, m) => ({ n: m + 1 }));
  months.forEach((mo, i) => { mo.id = ed.dated ? `m-${mo.y}-${mo.m + 1}` : `m-${i + 1}`; mo.i = i; });
  let weeks = [];
  if (ed.dated) {
    let w = D(2026, 11, 1); while (w.getUTCDay() !== s) w = add(w, -1);
    const firstOf27 = D(2027, 0, 1);
    while (w <= D(2027, 11, 31)) { weeks.push({ start: w }); w = add(w, 7); }
    const w1 = weeks.findIndex((wk) => add(wk.start, 6) >= firstOf27);
    weeks.forEach((wk, i) => {
      wk.id = `w-${i + 1}`; wk.i = i;
      wk.label = i >= w1 ? `Week ${i - w1 + 1}` : 'Bonus week';
      const mid = add(wk.start, 3);
      wk.month = months.find((mo) => mo.y === mid.getUTCFullYear() && mo.m === mid.getUTCMonth()) || months[0];
    });
  } else {
    const per = [4, 4, 5, 4, 4, 5, 4, 4, 5, 4, 4, 5];
    let k = 0;
    per.forEach((n, mi) => { for (let j = 0; j < n; j++) { weeks.push({ id: `w-${k + 1}`, i: k, label: `Week ${k + 1}`, month: months[mi] }); k++; } });
  }
  const weekOf = (d) => weeks.find((wk) => wk.start && d >= wk.start && d < add(wk.start, 7));
  const monthOf = (d) => months.find((mo) => mo.y === d.getUTCFullYear() && mo.m === d.getUTCMonth());
  return { months, weeks, weekOf, monthOf, s };
}

// ---------- tiny UI kit ----------
const icon = (p, size = 18, sw = 1.8) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  year: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  today: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.6A3 3 0 0 0 9 19.5a2.5 2.5 0 0 0 3-2.4V7A2.5 2.5 0 0 0 9 4.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.6A3 3 0 0 1 15 19.5a2.5 2.5 0 0 1-3-2.4"/>',
  tools: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  note: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 15h6"/>',
  star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  sprout: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 13c0-3-2.3-5-5.5-5 0 3 2.3 5 5.5 5z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  cart: '<path d="M3.5 4.5h2l2.2 10.5h10l2-7.5H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
  sparkle: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>'
};
const a = (href, inner, cls = '', st = '') => `<a href="#${href}" class="${cls}" style="${st}">${inner}</a>`;
const kicker = (t) => `<div class="kick">${t}</div>`;
const h1 = (t, sub = '') => `<div class="h1">${t}</div>${sub ? `<div class="sub">${sub}</div>` : ''}`;
const box = (label, body, st = '', ic = '') => `<div class="box" style="${st}">${label ? `<div class="bl">${ic ? icon(I[ic], 15, 2) : ''}${label}</div>` : ''}${body}</div>`;
const lines = (h, g = 30) => `<div class="ln" style="height:${h}px;background-size:100% ${g}px"></div>`;
const dots = (h) => `<div class="dots" style="height:${h}px"></div>`;
const checks = (n, g = 30) => `<div class="cks">${Array.from({ length: n }, () => `<div class="ck" style="height:${g}px"><i></i></div>`).join('')}</div>`;
const field = (label, w = '100%') => `<div class="fld" style="width:${w}"><span>${label}</span></div>`;
const row = (...cols) => `<div class="row">${cols.join('')}</div>`;
const col = (flex, html) => `<div style="flex:${flex};min-width:0;display:flex;flex-direction:column;gap:14px">${html}</div>`;

// ---------- the spread frame ----------
function spread(T, C, ed, { id, tab = -1, nav = '', left, right, foot = '', kind = '' }) {
  const tabs = C.months.map((mo, i) => {
    const lab = ed.dated ? (mo.bonus ? `Dec<br><b>'26</b>` : MON3[mo.m]) : String(i + 1).padStart(2, '0');
    return a(mo.id, `<span>${lab}</span>`, 'tab' + (i === tab ? ' on' : '') + (mo.bonus ? ' bonus' : ''));
  }).join('');
  const navItems = [['index', 'home', 'Start'], ['year', 'year', 'Year'], ['today', 'today', 'Today'], ['brain', 'brain', 'Brain dump'], ['toolkit', 'tools', 'Toolkit'], ['money', 'coin', 'Money'], ['notes', 'note', 'Notes']]
    .map(([h, ic, t]) => a(h, `${icon(I[ic], 16, 2)}<span>${t}</span>`, 'nv' + (nav === h ? ' on' : ''))).join('');
  const navBar = `<div class="nav">${a('cover', `<span class="brandmark">${icon(I.sprout, 16, 2.2)}</span>`, 'nvlogo')}${navItems}<div class="nvsp"></div><span class="ed">${ed.dated ? '2027' : 'Undated'}</span></div>`;
  if (PORTRAIT) {
    // Portrait: each spread becomes two pages (left page, then right page), each with its own frame layer.
    const one = (pid, side, html) => `<section class="pg" id="${pid}" data-k="${tab}|${nav}|${kind}|${side}"${kind ? ' data-s="1"' : ''}>
    ${navBar}<div class="book"><div class="page ${side === 'L' ? 'l' : 'r'}">${html}</div></div><div class="tabs">${tabs}</div>${foot}</section>`;
    return one(id, 'L', left) + one(`${id}-r`, 'R', right);
  }
  return `<section class="pg" id="${id}" data-k="${tab}|${nav}|${kind}"${kind ? ' data-s="1"' : ''}>
    ${navBar}
    <div class="book"><div class="page l">${left}</div><div class="spine"></div><div class="page r">${right}</div></div>
    <div class="tabs">${tabs}</div>${foot}
  </section>`;
}

// ---------- pages ----------
function cover(T, C, ed) {
  return `<section class="pg cover" id="cover">
    <div class="cv">
      <div class="cvband"></div>
      <div class="cvin">
        <div class="cvk">${icon(I.sprout, 22, 2.2)} QuietWins Planner</div>
        <div class="cvy">${ed.dated ? '2027' : 'Any year'}</div>
        <div class="cvt">A calm planner<br>for busy brains.</div>
        <div class="cvs">Weekly focus · one page for today · a toolkit for the hard days</div>
        ${a('index', `Open my planner ${icon(I.right, 20, 2.4)}`, 'cvbtn')}
      </div>
      <div class="cvfoot">${esc(ed.label)} · ${T.name}</div>
    </div></section>`;
}

const GROUPS = [
  ['Plan your day', [['today', 'Today', 'One page for one day', 'today'], ['brain', 'Brain dump', 'Empty your head, then sort it', 'brain'], ['smaller', 'Make it smaller', 'Big task into tiny steps', 'sparkle'], ['routines', 'Routines', 'Morning and evening', 'sun'], ['wkone', 'Week templates', 'One page and time blocks', 'year']]],
  ['Focus & feelings', [['dopamine', 'Dopamine menu', 'Your go-to boosts', 'bolt'], ['focus', 'Focus sessions', 'Timers and body doubling', 'today'], ['energy', 'Energy & mood', 'Energy budget, year in pixels', 'sun'], ['rough', 'Rough day plan', 'When everything slips', 'heart'], ['journal', 'Journal', 'Gentle prompts', 'note']]],
  ['Habits & rest', [['habits', 'Habit tracker', 'Most days counts', 'check'], ['sleep', 'Sleep & water', 'Rest, water and moving', 'moon'], ['wins', 'Wins & done list', 'See what you did', 'star'], ['reset', 'Weekly reset', 'Reset and look back', 'sprout']]],
  ['Money', [['money', 'Budget & bills', 'Safe to spend', 'coin'], ['subs', 'Subscriptions', 'And the 48-hour pause', 'pause'], ['savings', 'Savings', 'Tracker and sinking funds', 'sprout'], ['debt', 'Debt & spending', 'Payoff plan and log', 'coin']]],
  ['Life admin', [['goals', 'Goals', 'Planner and 30-day challenge', 'star'], ['projects', 'Projects', 'Plan it, then waiting on', 'tools'], ['appts', 'Appointments', 'And important info', 'today'], ['remember', 'Remember', 'People, ideas, where it is', 'note'], ['meals', 'Meals', 'Meal plan and groceries', 'cup'], ['home', 'Home', 'Ten-minute tidy zones', 'home'], ['lists', 'Lists', 'Watch, read and gift ideas', 'gift']]],
  ['Notes & extras', [['notes', 'Notes', 'Lined, dot, grid, blank', 'note'], ['cornell', 'Cornell & meetings', 'Study and meeting notes', 'tools'], ['custom1', 'My sections', '6 sections to name yourself', 'sparkle'], ['stickers', 'Stickers', 'Copy and paste', 'gift'], ['stickers2', 'More stickers', 'Mood, energy, progress', 'heart'], ['cover2', 'Cover options', '4 more covers', 'star']]]
];
function altCovers(T, C, ed) {
  const yr = ed.dated ? '2027' : 'Any year';
  const btn = (st = '') => a('index', `Open my planner ${icon(I.right, 18, 2.4)}`, 'cvbtn', st);
  const note = `<div class="cvnote">Cover option · to use it, move this page to the front of your planner</div>`;
  const plum = T.dark ? T.desk : '#3B1530', pink = T.dark ? T.accent : T.warm;
  return [
    `<section class="pg cover" id="cover2"><div class="cv" style="background:${T.paper};border:14px solid ${T.accent}"><div class="cvin" style="color:${T.ink};text-align:center;left:80px;right:80px;top:150px">
       <div class="cvk" style="justify-content:center;color:${T.accent}">${icon(I.sprout, 22, 2.2)} QuietWins Planner</div>
       <div class="cvy" style="color:${T.accent};font-size:170px">${yr}</div><div class="cvt">Plan gently.</div><div class="cvs" style="opacity:1;color:${T.muted}">One small step at a time</div>${btn(`background:${T.accent};color:${T.dark ? T.desk : '#fff'}`)}</div></div>${note}</section>`,
    `<section class="pg cover" id="cover3"><div class="cv" style="background:${T.accent}"><div class="cvband"></div><div class="cvin">
       <div class="cvk">${icon(I.sprout, 22, 2.2)} QuietWins Planner</div>
       <div class="cvy" style="font-size:330px;line-height:.9;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.85)">${ed.dated ? '27' : 'Hi.'}</div>
       <div class="cvt">Small steps,<br>big year.</div>${btn()}</div></div>${note}</section>`,
    `<section class="pg cover" id="cover4"><div class="cv" style="background:${plum}"><div class="cvband" style="background:${pink};opacity:.9"></div><div class="cvin" style="color:#FBEAF1">
       <div class="cvk" style="color:${pink}">${icon(I.sparkle, 22, 2.2)} QuietWins Planner</div>
       <div class="cvt" style="font-size:76px;margin-top:40px">Calm days<br>ahead.</div>
       <div class="cvy" style="font-size:120px;color:${pink};margin-top:30px">${yr}</div>${btn(T.dark ? `background:${pink};color:${plum}` : `color:${plum}`)}</div></div>${note}</section>`,
    `<section class="pg cover" id="cover5"><div class="cv" style="background:linear-gradient(90deg,${T.soft} 0 42%,${T.accent} 42%)"><div class="cvin" style="left:auto;right:90px;width:560px;text-align:right">
       <div class="cvk" style="justify-content:flex-end">QuietWins Planner ${icon(I.sprout, 22, 2.2)}</div>
       <div class="cvy" style="font-size:150px">${yr}</div><div class="cvt">My busy-brain<br>planner.</div>${btn()}</div>
       <div style="position:absolute;left:70px;top:120px;bottom:120px;width:380px;display:flex;flex-direction:column;justify-content:center;gap:18px">${['Weekly focus', ed.dated ? 'Daily pages' : 'Today pages', 'Toolkit for hard days', 'Money pages'].map((t) => `<div style="font:600 34px Fraunces;color:${T.accent}">${t}</div>`).join('')}</div></div>${note}</section>`
  ];
}

const TOOLKIT = GROUPS.flatMap(([, items]) => items);

function index(T, C, ed) {
  const left = `${kicker('Start here')}${h1('Hi. This planner<br>is on your side.')}
    <div class="lead">Plan your <b>week</b>, not every hour. Use <b>Today</b> only on the days you want to. Skip days freely, nothing breaks.</div>
    <div class="steps">
      ${[['Tap a tab', 'The month tabs on the right and the bar on top take you anywhere in one tap.'],
         ['Pick this week\'s 3', 'Each week starts with 3 things that matter. Everything else is a bonus.'],
         ['Brain busy? Dump it', 'Brain dump and the toolkit are one tap away, on every page.']]
         .map(([t, d], i) => `<div class="step"><span class="num">${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}
    </div>
    <div class="tip">${icon(I.heart, 16, 2)} A tool, not a test. Blank pages are fine.</div>
    ${box('Inside your planner', `<div class="list">${(ed.dated ? ['A daily page for every day of 2027, plus December 2026', '13 months and 57 weeks, all linked', '32 tools for focus, feelings, money and life admin', '6 sections you can name yourself', 'Stickers, and 5 covers to choose from'] : ['12 undated months and 52 weeks', 'A Today page and a week template to duplicate', '32 tools for focus, feelings, money and life admin', '6 sections you can name yourself', 'Stickers, and 5 covers to choose from']).map((t) => `<div class="li" style="height:40px;font-size:15px">${icon(I.check, 16, 2.4)}${t}</div>`).join('')}</div>`, 'margin-top:auto', 'gift')}`;
  const right = `${kicker('Jump to')}
    <div class="jump">
      ${a('year', `${icon(I.year)} Year at a glance`, 'jl')}${a('goals', `${icon(I.star)} Year goals and key dates`, 'jl')}
    </div>
    <div class="bl2">Months</div>
    <div class="chips">${C.months.map((mo, i) => a(mo.id, ed.dated ? (mo.bonus ? 'Dec 2026 ✦' : MON3[mo.m]) : `Month ${i + 1}`, 'chip')).join('')}</div>
    <div class="bl2">Toolkit</div>
    <div class="tk">${TOOLKIT.map(([h, t, , ic]) => a(h, `${icon(I[ic], 15, 2)}<span>${t}</span>`, 'tki')).join('')}</div>
`;
  return spread(T, C, ed, { id: 'index', nav: 'index', left, right });
}

function miniMonth(C, ed, mo, big = false) {
  const head = (ed.start ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((d) => `<i>${d}</i>`).join('');
  let cells = '';
  if (ed.dated) {
    const first = D(mo.y, mo.m, 1); const off = (first.getUTCDay() - C.s + 7) % 7;
    const n = new Date(Date.UTC(mo.y, mo.m + 1, 0)).getUTCDate();
    cells = '<b></b>'.repeat(off) + Array.from({ length: n }, (_, k) => { return a(dayId(D(mo.y, mo.m, k + 1)), k + 1, 'dd'); }).join('');
  } else cells = '<b class="blank"></b>'.repeat(35);
  return `<div class="mini${big ? ' big' : ''}">${a(mo.id, ed.dated ? `${MONTHS[mo.m]}${mo.bonus ? ' 2026' : ''}` : `Month ${mo.i + 1}: ______`, 'mt')}<div class="mg">${head}${cells}</div></div>`;
}

function year(T, C, ed) {
  const ms = C.months.filter((mo) => !mo.bonus);
  const left = `${kicker(ed.dated ? 'Year at a glance' : 'Your year')}${h1(ed.dated ? '2027' : 'The year ahead', ed.dated ? 'Tap a month, or tap a day to open that day.' : 'Tap a month to open it.')}<div class="yg">${ms.slice(0, 6).map((mo) => miniMonth(C, ed, mo)).join('')}</div>`;
  const right = `<div style="height:96px"></div><div class="yg">${ms.slice(6).map((mo) => miniMonth(C, ed, mo)).join('')}</div>`;
  return spread(T, C, ed, { id: 'year', nav: 'year', left, right });
}

function goals(T, C, ed) {
  const areas = [['Life & home', 'home'], ['Work & learning', 'tools'], ['Money', 'coin'], ['Rest & fun', 'heart']];
  const left = `${kicker('Year goals')}${h1('Gentle goals', 'Pick small ones. One per area is plenty.')}
    <div class="g2">${areas.map(([t, ic]) => box(t, `${lines(118)}<div class="small">First tiny step:</div>${lines(30)}`, '', ic)).join('')}</div>
    ${box('One word for this year', lines(30), 'margin-top:14px')}`;
  const right = `${kicker('Key dates')}${h1('Birthdays & big days')}
    <div class="kd">${(ed.dated ? MON3 : MON3.map((_, i) => `Month ${i + 1}`)).map((m) => `<div class="kdb"><div class="kdm">${m}</div>${lines(84, 28)}</div>`).join('')}</div>`;
  return spread(T, C, ed, { id: 'goals', nav: 'year', left, right });
}

function month(T, C, ed, mo) {
  const title = ed.dated ? `${MONTHS[mo.m]}` : 'Month: ____________';
  const head = (ed.start ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).map((d) => `<div class="ch">${d}</div>`).join('');
  let grid = '', weekLinks = '';
  const wks = C.weeks.filter((w) => w.month === mo);
  if (ed.dated) {
    const first = D(mo.y, mo.m, 1); let st = first; while (st.getUTCDay() !== C.s) st = add(st, -1);
    const last = new Date(Date.UTC(mo.y, mo.m + 1, 0));
    const rows = [];
    for (let w = st; w <= last; w = add(w, 7)) rows.push(w);
    rows.forEach((w) => {
      const wk = C.weekOf(w);
      weekLinks += a(wk.id, (wk.label.replace(/\D/g, '') ? `W${wk.label.replace(/\D/g, '')}` : 'B'), 'wl', `height:${100 / rows.length}%`);
      for (let k = 0; k < 7; k++) {
        const d = add(w, k); const inM = d.getUTCMonth() === mo.m;
        grid += a(dayId(d), `<span>${d.getUTCDate()}</span>`, 'cell' + (inM ? '' : ' out') + ((d.getUTCDay() === 0 || d.getUTCDay() === 6) ? ' we' : ''));
      }
    });
    grid = `<div class="cal" style="grid-template-rows:34px repeat(${rows.length},1fr)">${head}${grid}</div>`;
  } else {
    for (let k = 0; k < 35; k++) grid += `<div class="cell"><span class="blankn"></span></div>`;
    wks.forEach((wk) => { weekLinks += a(wk.id, `W${wk.i + 1}`, 'wl', `height:${100 / wks.length}%`); });
    grid = `<div class="cal" style="grid-template-rows:34px repeat(5,1fr)">${head}${grid}</div>`;
  }
  const left = `<div class="mh"><div>${kicker(ed.dated ? (mo.bonus ? 'Bonus month · start now' : String(mo.y)) : 'Undated month')}<div class="h1">${title}</div></div>
      <div class="mnav">${mo.i > 0 ? a(C.months[mo.i - 1].id, icon(I.left, 18, 2.4), 'arr') : ''}${mo.i < C.months.length - 1 ? a(C.months[mo.i + 1].id, icon(I.right, 18, 2.4), 'arr') : ''}</div></div>
    <div class="calw"><div class="wls">${weekLinks}</div>${grid}</div>`;
  const right = `${box('This month\'s 3', checks(3, 34), '', 'star')}
    ${row(col(1, box('Dates & bills', checks(6, 30), '', 'coin')), col(1, box('Looking forward to', lines(180), '', 'heart')))}
    ${habitMini(ed, mo)}
    ${row(col(1, box('What worked', lines(90))), col(1, box('What to drop', lines(90))))}
    <div class="wkrow">${wks.map((wk) => a(wk.id, `${wk.label}${wk.start ? `<small>${MON3[wk.start.getUTCMonth()]} ${wk.start.getUTCDate()}</small>` : ''}`, 'wkc')).join('')}</div>`;
  return spread(T, C, ed, { id: mo.id, tab: mo.i, left, right });
}

function habitMini(ed, mo) {
  const n = ed.dated ? new Date(Date.UTC(mo.y, mo.m + 1, 0)).getUTCDate() : 31;
  const head = Array.from({ length: n }, (_, k) => `<i>${k + 1}</i>`).join('');
  const rows = Array.from({ length: 4 }, () => `<div class="hr"><div class="hn"></div>${'<b></b>'.repeat(n)}</div>`).join('');
  return box('Habits · most days counts', `<div class="hab"><div class="hr hh"><div class="hn"></div>${head}</div>${rows}</div>`, '', 'check');
}

function week(T, C, ed, wk) {
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = wk.start ? add(wk.start, k) : null;
    const name = DOW[(C.s + k) % 7];
    return { name, d };
  });
  const dayBox = ({ name, d }, h) => `<div class="day" style="height:${h}px">
      ${d ? a(dayId(d), `<span class="dn">${name} <em>open day ›</em></span><span class="dd2">${d.getUTCDate()}${d.getUTCDate() === 1 ? ` <small>${MON3[d.getUTCMonth()]}</small>` : ''}</span>`, 'dh var') : `<div class="dh var"><span class="dn">${name}</span><span class="dd2 blank">__</span></div>`}
      <div class="one">${icon(I.star, 14, 2)}<span>One thing:</span></div>
      ${checks(Math.max(2, Math.floor((h - 78) / 28)), 28)}</div>`;
  const range = wk.start ? `${MON3[wk.start.getUTCMonth()]} ${wk.start.getUTCDate()} – ${MON3[add(wk.start, 6).getUTCMonth()]} ${add(wk.start, 6).getUTCDate()}` : 'Dates: ____________';
  const prev = C.weeks[wk.i - 1], next = C.weeks[wk.i + 1];
  const left = `<div class="mh var"><div>${kicker(range)}<div class="h1">${wk.label}</div></div>
      <div class="mnav">${a(wk.month.id, `${icon(I.year, 16, 2)} ${ed.dated ? MON3[wk.month.m] : 'Month'}`, 'pill')}${prev ? a(prev.id, icon(I.left, 18, 2.4), 'arr') : ''}${next ? a(next.id, icon(I.right, 18, 2.4), 'arr') : ''}</div></div>
    <div class="w3">${box('This week\'s 3', checks(3, 32), 'flex:1.25', 'star')}${box('Not this week', lines(96, 32), 'flex:1', 'pause')}</div>
    ${days.slice(0, 3).map((d) => dayBox(d, 196)).join('')}`;
  const right = `${days.slice(3, 5).map((d) => dayBox(d, 196)).join('')}
    <div class="row">${days.slice(5, 7).map((d) => `<div style="flex:1;min-width:0">${dayBox(d, 196)}</div>`).join('')}</div>
    <div class="row">${box('Brain dump', dots(176), 'flex:1.3', 'brain')}${box('Wins', lines(176, 30), 'flex:1', 'heart')}</div>`;
  return spread(T, C, ed, { id: wk.id, tab: wk.month.i, left, right, kind: 'week' });
}

// ---------- daily pages (dated editions): 4 spreads per week, two days per spread ----------
function dayPage(T, C, ed, wk, d, prevD, nextD) {
  const hours = Array.from({ length: 18 }, (_, k) => { const h = k + 6; return `<div class="tb2"><span>${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}</span></div>`; }).join('');
  const mo = C.monthOf(d);
  return `<div class="dayp" id="${dayId(d)}">
    <div class="mh var"><div>${kicker(`${DOW[d.getUTCDay()]} · ${wk.label}`)}<div class="h1">${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}</div></div>
      <div class="mnav">${a(wk.id, `${icon(I.year, 15, 2)} Week`, 'pill')}${mo ? a(mo.id, MON3[d.getUTCMonth()], 'pill') : ''}${prevD ? a(dayId(prevD), icon(I.left, 18, 2.4), 'arr') : ''}${nextD ? a(dayId(nextD), icon(I.right, 18, 2.4), 'arr') : ''}</div></div>
    ${box('The one thing', lines(32, 32), 'border-color:var(--ac)', 'star')}
    <div class="row" style="flex:1;min-height:0">
      ${col(1.05, box('Time blocks', `<div class="tbs2">${hours}</div>`, 'flex:1', 'today'))}
      ${col(1, box('Top 3', checks(3, 29), '', 'sparkle') + box('Basics', `<div class="drops">${'<i></i>'.repeat(8)}<span>water</span></div><div class="basics sm">${['Food', 'Move', 'Rest', 'Meds / vitamins'].map((t) => `<span><i></i>${t}</span>`).join('')}</div>`, '', 'check') + box('Brain dump', '<div class="dots" style="flex:1;min-height:90px"></div>', 'flex:1;display:flex;flex-direction:column', 'brain'))}
    </div>
    <div class="row">${box('Spent today', lines(30, 30), 'flex:1', 'coin')}${box('One win', lines(30, 30), 'flex:1.4', 'heart')}</div>
  </div>`;
}

function dailySpreads(T, C, ed, wk, allDays) {
  const days = Array.from({ length: 7 }, (_, k) => add(wk.start, k));
  const out = [];
  for (let k = 0; k < 7; k += 2) {
    const d1 = days[k], d2 = days[k + 1];
    const i1 = allDays.findIndex((x) => x.getTime() === d1.getTime());
    const left = dayPage(T, C, ed, wk, d1, allDays[i1 - 1], allDays[i1 + 1]);
    const right = d2 ? dayPage(T, C, ed, wk, d2, allDays[i1], allDays[i1 + 2])
      : `<div class="mh var"><div>${kicker(wk.label)}<div class="h1">Week notes</div></div><div class="mnav">${a(wk.id, `${icon(I.year, 15, 2)} Back to week`, 'pill')}</div></div>
         ${dots(560)}${row(box('Best moment this week', lines(60, 30), 'flex:1', 'heart'), box('Carry over', checks(2, 30), 'flex:1', 'right'))}`;
    out.push(spread(T, C, ed, { id: `${wk.id}-d${k / 2 + 1}`, tab: (C.monthOf(d1) || wk.month).i, nav: 'days', left, right, kind: d2 ? 'day' : 'daynotes' }));
  }
  return out;
}

// ---------- toolkit ----------
const tk = (T, C, ed, id, left, right) => spread(T, C, ed, { id, nav: ['today', 'brain', 'money', 'notes', 'notes2'].includes(id) ? id.replace('2', '') : 'toolkit', left, right });

function toolkitPages(T, C, ed) {
  const P = [];
  const grp = ([g, items]) => `<div class="bl2">${g}</div><div class="tkg">${items.map(([h, t, d, ic]) => a(h, `<span class="tki2">${icon(I[ic], 18, 2)}</span><div><b>${t}</b><small>${d}</small></div>`, 'tkr')).join('')}</div>`;
  P.push(tk(T, C, ed, 'toolkit', `${kicker('ADHD-friendly toolkit')}${h1('Tools for the busy-brain days')}<div class="sub">Use what helps, skip the rest. Duplicate any page as often as you like.</div>${GROUPS.slice(0, 3).map(grp).join('')}`,
    `${GROUPS.slice(3).map(grp).join('')}`));

  const hours = Array.from({ length: 15 }, (_, k) => `<div class="tb"><span>${((k + 7 - 1) % 12) + 1}${k + 7 < 12 ? 'am' : 'pm'}</span></div>`).join('');
  P.push(tk(T, C, ed, 'today', `${kicker('Today')}${h1('Date: ____________', 'Duplicate this page whenever you want a day page.')}
      ${box('The one thing', lines(34, 34), 'border-color:var(--accent)', 'star')}
      ${row(col(1, box('The basics', `<div class="basics">${['Water', 'Food', 'Move', 'Rest', 'Outside', 'Meds / vitamins'].map((t) => `<span><i></i>${t}</span>`).join('')}</div>`, '', 'check')),
            col(1, box('Energy right now', `<div class="energy">${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}</div><div class="small" style="margin-top:8px">Low energy? Pick the smallest task.</div>`, '', 'bolt')))}
      ${box('Top 3', checks(3, 32), '', 'sparkle')}
      ${row(col(1, box('Must', checks(3, 28))), col(1, box('Should', checks(3, 28))), col(1, box('Could', checks(3, 28))))}`,
    `${row(col(1.15, box('Time blocks', `<div class="tbs">${hours}</div>`, '', 'today')),
           col(1, box('Brain dump', dots(330), '', 'brain') + box('A reward for after', lines(64, 32), '', 'gift') + box('Reply to', checks(3, 28), '', 'note')))}`));

  P.push(tk(T, C, ed, 'brain', `${kicker('Brain dump')}${h1('Empty your head here', 'Everything, in any order. No sorting yet.')}${dots(700)}`,
    `${kicker('Now sort it')}${h1('Where does it go?')}
      <div class="g2">${[['Do today', 'bolt', 'Tiny and urgent'], ['Put on a day', 'year', 'Give it a date'], ['Ask for help', 'heart', 'Someone else can'], ['Let it go', 'pause', 'Not now, maybe never']].map(([t, ic, s]) => box(t, `<div class="small">${s}</div>${checks(7, 30)}`, '', ic)).join('')}</div>`));

  P.push(tk(T, C, ed, 'smaller', `${kicker('Make it smaller')}${h1('Big task, tiny steps', 'Make the first step so small it feels silly.')}
      ${[1, 2].map(() => box('The big task', `${lines(32, 32)}<div class="small" style="margin:8px 0 2px">Steps (2–10 minutes each)</div>${checks(6, 30)}<div class="row" style="margin-top:8px">${field('Start by')}${field('Done by')}</div>`, '', 'sparkle')).join('')}`,
    `${kicker('Time guess log')}${h1('How long did it really take?', 'Time blindness is real. Guessing gets better with practice.')}
      <table class="tbl"><tr><th>Task</th><th>My guess</th><th>Real time</th></tr>${'<tr><td></td><td></td><td></td></tr>'.repeat(18)}</table>`));

  P.push(tk(T, C, ed, 'dopamine', `${kicker('Dopamine menu')}${h1('Your menu of boosts', 'Order from here instead of scrolling.')}
      <div class="g2">${[['Starters', '5 minutes'], ['Mains', '20+ minutes'], ['Sides', 'Pair with a boring task'], ['Desserts', 'Easy to overdo, go gentle']].map(([t, s]) => box(t, `<div class="small">${s}</div>${checks(6, 30)}`, '', 'bolt')).join('')}</div>
      ${box('Specials', `<div class="small">Rare treats for big wins</div>${checks(2, 30)}`, 'margin-top:14px', 'star')}`,
    `${kicker('Stuck?')}${h1('When you can\'t start')}
      ${box('Try one', `<div class="list">${['Drink some water', 'Set a 5-minute timer', 'Do the task badly on purpose', 'Change rooms or music', 'Body double: call or sit with someone', 'Write the very next step', 'Make it a game or a race', 'Take a 10-minute brain break'].map((t) => `<div class="li"><i></i>${t}</div>`).join('')}</div>`, '', 'sparkle')}
      ${box('My own tricks', checks(5, 30), 'margin-top:14px', 'heart')}`));

  P.push(tk(T, C, ed, 'routines', `${kicker('Morning')}${h1('Morning routine', 'Short beats perfect. 3 to 6 steps.')}
      ${box('', `<table class="tbl"><tr><th style="width:70%">Step</th><th>Time</th></tr>${'<tr><td></td><td></td></tr>'.repeat(8)}</table>`)}
      ${box('On a low day, just do', checks(2, 30), 'margin-top:14px', 'heart')}`,
    `${kicker('Evening')}${h1('Evening wind down', 'Set up tomorrow-you.')}
      ${box('', `<table class="tbl"><tr><th style="width:70%">Step</th><th>Time</th></tr>${'<tr><td></td><td></td></tr>'.repeat(8)}</table>`)}
      ${box('Ready for tomorrow', `<div class="basics">${['Keys & bag', 'Clothes out', 'Phone charging', 'Tomorrow\'s one thing'].map((t) => `<span><i></i>${t}</span>`).join('')}</div>`, 'margin-top:14px', 'moon')}`));

  P.push(tk(T, C, ed, 'reset', `${kicker('Weekly reset')}${h1('15-minute weekly reset')}
      ${box('', `<div class="list">${['Clear the brain dump boxes', 'Check bills and dates for next week', 'Move unfinished tasks (or drop them)', 'Pick next week\'s 3', 'Look at the calendar for the next 2 weeks', 'Tidy one small zone', 'Plan one fun thing'].map((t) => `<div class="li"><i></i>${t}</div>`).join('')}</div>`, '', 'sprout')}
      ${box('My extra steps', checks(4, 30), 'margin-top:14px')}`,
    `${kicker('Look back')}${h1('Weekly review')}
      ${row(col(1, box('Wins, big or small', lines(150))), col(1, box('What was hard', lines(150))))}
      ${box('What helped', lines(90), '', 'heart')}
      ${box('Next week\'s 3', checks(3, 32), '', 'star')}
      ${box('Energy this week', `<div class="energy">${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}</div>`, '', 'bolt')}`));

  P.push(tk(T, C, ed, 'rough', `${kicker('Rough day plan')}${h1('When everything slips', 'Fill this in on a good day. Use it on a hard one.')}
      ${box('The minimum that counts as a good day', checks(4, 30), '', 'heart')}
      ${box('Things that usually help me', checks(5, 30), 'margin-top:14px', 'sparkle')}
      ${box('People I can text', checks(3, 30), 'margin-top:14px', 'note')}`,
    `${kicker('Reset in 10 tiny steps')}${h1('Start again, from here')}
      ${box('', `<div class="list">${['Drink a glass of water', 'Eat something simple', 'Open a window or step outside', 'Put on clean clothes', 'Clear one surface', 'Write 3 things in the brain dump', 'Pick one tiny task', 'Do it for 5 minutes', 'Tell someone how you feel', 'Rest without guilt'].map((t, i) => `<div class="li"><span class="num s">${i + 1}</span>${t}</div>`).join('')}</div>`)}
      <div class="tip" style="margin-top:14px">${icon(I.heart, 16, 2)} Missing days is normal. Just start on today's page.</div>`));

  const hab = (n) => `<div class="hab big"><div class="hr hh"><div class="hn">Habit</div>${Array.from({ length: 31 }, (_, k) => `<i>${k + 1}</i>`).join('')}</div>${Array.from({ length: n }, () => `<div class="hr"><div class="hn"></div>${'<b></b>'.repeat(31)}</div>`).join('')}</div>`;
  P.push(tk(T, C, ed, 'habits', `${kicker('Habit tracker')}${h1('Most days counts', 'A blank box is not a failure. Aim for most days, not every day.')}${box('Month: ________', hab(10), '', 'check')}`,
    `${kicker('Habit ideas')}${h1('Tiny habits that stick')}
      ${box('Stack it', `<div class="small">After I… I will…</div>${Array.from({ length: 4 }, () => `<div class="stack">${field('After I')}${field('I will')}</div>`).join('')}`, '', 'sprout')}
      ${box('Make it easy', checks(4, 30), 'margin-top:14px', 'sparkle')}
      ${box('My reward', lines(60), 'margin-top:14px', 'gift')}`));

  P.push(tk(T, C, ed, 'wins', `${kicker('Wins jar')}${h1('Fill the jar', 'Colour a coin for every win. Small ones count most.')}
      <div class="jar"><svg viewBox="0 0 300 360" width="300" height="360"><path d="M90 20h120v30c0 8 40 22 40 60v200c0 22-18 40-40 40H90c-22 0-40-18-40-40V110c0-38 40-52 40-60z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M80 20h140" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      ${Array.from({ length: 30 }, (_, k) => `<circle cx="${82 + (k % 6) * 27 + (Math.floor(k / 6) % 2) * 13}" cy="${320 - Math.floor(k / 6) * 38}" r="12" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/>`).join('')}</svg></div>
      ${box('Reward when it\'s full', lines(60), '', 'gift')}`,
    `${kicker('Done list')}${h1('Look what I did', 'Write it after you do it. It all counts.')}${checks(24, 30)}`));

  P.push(tk(T, C, ed, 'money', `${kicker('Money')}${h1('Monthly budget', 'Month: ____________')}
      ${row(col(1, box('Money in', checks(3, 30), '', 'coin')), col(1, box('Savings & goals', checks(3, 30), '', 'sprout')))}
      ${box('Bills & must-pays', `<table class="tbl"><tr><th style="width:55%">Bill</th><th>Due</th><th>Amount</th><th>Paid</th></tr>${'<tr><td></td><td></td><td></td><td><i class="cbx"></i></td></tr>'.repeat(7)}</table>`, '', 'note')}
      <div class="safe">${icon(I.sparkle, 20, 2)}<div><b>Safe to spend</b><small>money in − bills − savings</small></div><div class="safebox"></div></div>
      <div class="xsell">Want the math done for you? <b>QuietWins Money</b> is our budget app for phone and laptop.</div>`,
    `${kicker('Bills checklist')}${h1('Paid it? Tick it.')}
      <table class="tbl bills"><tr><th>Bill</th>${(ed.dated ? MON3 : MON3.map((_, i) => i + 1)).map((m) => `<th>${m}</th>`).join('')}</tr>${`<tr><td></td>${'<td><i class="cbx"></i></td>'.repeat(12)}</tr>`.repeat(14)}</table>
      ${box('No-spend days this month', `<div class="nsd">${Array.from({ length: 31 }, (_, k) => `<i>${k + 1}</i>`).join('')}</div>`, 'margin-top:14px', 'pause')}`));

  P.push(tk(T, C, ed, 'subs', `${kicker('Subscriptions')}${h1('Subscription check-up', 'Did I use it last month? Keep or cancel, no wrong answer.')}
      <table class="tbl"><tr><th style="width:40%">Subscription</th><th>Cost</th><th>Renews</th><th>Keep</th><th>Cancel</th></tr>${'<tr><td></td><td></td><td></td><td><i class="cbx"></i></td><td><i class="cbx"></i></td></tr>'.repeat(14)}</table>`,
    `${kicker('Impulse pause')}${h1('Want it? Wait 48 hours.', 'Write it here first. Still want it in 2 days? Then decide.')}
      <table class="tbl"><tr><th style="width:42%">I want</th><th>Price</th><th>Date</th><th>Still want it?</th></tr>${'<tr><td></td><td></td><td></td><td></td></tr>'.repeat(14)}</table>`));

  P.push(tk(T, C, ed, 'projects', `${kicker('Project')}${h1('Project: ____________')}
      ${row(field('Goal'), field('Due'))}
      ${box('Why it matters', lines(60), 'margin-top:14px', 'heart')}
      ${box('Steps', checks(10, 30), 'margin-top:14px', 'sparkle')}`,
    `${kicker('Waiting on')}${h1('Waiting on others')}
      <table class="tbl"><tr><th style="width:45%">What</th><th>Who</th><th>Since</th><th>Nudge</th></tr>${'<tr><td></td><td></td><td></td><td></td></tr>'.repeat(8)}</table>
      ${box('Project notes', dots(230), 'margin-top:14px', 'note')}`));

  P.push(tk(T, C, ed, 'remember', `${kicker('Things to remember')}${h1('So your brain doesn\'t have to')}
      ${box('Where I put it', `<table class="tbl"><tr><th>Thing</th><th>Where</th></tr>${'<tr><td></td><td></td></tr>'.repeat(7)}</table>`, '', 'home')}
      ${box('People to reply to', checks(5, 30), 'margin-top:14px', 'note')}`,
    `${kicker('Ideas parking lot')}${h1('Great ideas, parked for later', 'Park it here so you can finish what you started.')}${dots(560)}
      ${box('Things I lent', checks(3, 30), 'margin-top:14px', 'gift')}`));

  P.push(tk(T, C, ed, 'meals', `${kicker('Meals')}${h1('Meal plan', 'Week of ____________')}
      <table class="tbl meal"><tr><th></th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr>${DOW.slice(1).concat(DOW[0]).map((d) => `<tr><td><b>${d.slice(0, 3)}</b></td><td></td><td></td><td></td></tr>`).join('')}</table>
      ${box('Easy backup meals', checks(4, 30), 'margin-top:14px', 'heart')}`,
    `${kicker('Groceries')}${h1('Shopping list')}
      <div class="g2">${['Fruit & veg', 'Fridge', 'Pantry', 'Home & other'].map((t) => box(t, checks(8, 30), '', 'cart')).join('')}</div>`));

  P.push(tk(T, C, ed, 'home', `${kicker('Ten-minute tidy')}${h1('One zone, ten minutes', 'Set a timer. Stop when it rings.')}
      <div class="g2">${['Kitchen', 'Living room', 'Bedroom', 'Bathroom', 'Desk', 'Entry & car'].map((t) => box(t, checks(5, 28), '', 'home')).join('')}</div>`,
    `${kicker('Home upkeep')}${h1('Every so often')}
      <table class="tbl"><tr><th style="width:52%">Task</th><th>How often</th><th>Last done</th></tr>${'<tr><td></td><td></td><td></td></tr>'.repeat(10)}</table>
      ${box('Laundry this week', `<div class="basics">${['Wash', 'Dry', 'Fold', 'Put away'].map((t) => `<span><i></i>${t}</span>`).join('')}</div>`, 'margin-top:14px', 'sparkle')}`));

  const words = ['Today', 'Done!', 'Pay day', 'Bill due', 'Rest day', 'Appointment', 'Call back', 'Tiny win', 'Do it anyway', 'One thing', 'Not today', 'Birthday', 'Trash day', 'Laundry', 'Meal prep', 'Focus time', 'Deadline', 'Self care', 'Errands', 'Fun plans'];
  const icons = ['star', 'heart', 'check', 'coin', 'sprout', 'sun', 'moon', 'bolt', 'cup', 'gift', 'cart', 'sparkle', 'today', 'pause', 'brain', 'home'];
  P.push(tk(T, C, ed, 'stickers', `${kicker('Stickers')}${h1('Copy and paste', 'Use the lasso tool to copy a sticker onto any page.')}
      <div class="stk">${words.map((w, i) => `<span class="sw s${i % 4}">${w}</span>`).join('')}</div>`,
    `<div style="height:96px"></div><div class="stk icons">${icons.concat(icons).map((ic, i) => `<span class="si s${i % 4}">${icon(I[ic], 30, 2)}</span>`).join('')}</div>
      <div class="stk">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w, i) => `<span class="sw s${i % 4}">${w}</span>`).join('')}</div>`));

  // ---- v2 additions ----
  const tbl = (cols, n, w0 = '', cls = '') => `<table class="tbl ${cls}"><tr>${cols.map((c, i) => `<th${i === 0 && w0 ? ` style="width:${w0}"` : ''}>${c}</th>`).join('')}</tr>${`<tr>${'<td></td>'.repeat(cols.length)}</tr>`.repeat(n)}</table>`;
  const sq = (n) => `<span class="sqs">${'<i></i>'.repeat(n)}</span>`;

  P.push(tk(T, C, ed, 'focus', `${kicker('Focus sessions')}${h1('One timer at a time', 'Pick one task, set a timer, stop when it rings. Breaks count.')}
      ${tbl(['Date', 'Task', 'Planned', 'Real', 'Done'], 15, '18%')}`,
    `${kicker('Body doubling')}${h1('Work next to someone', 'A friend on a call, a library, a co-working video. Write what helps.')}
      ${tbl(['When', 'With who or where', 'What I did'], 8, '20%')}
      ${box('Focus helpers that work for me', checks(6, 30), 'margin-top:14px', 'sparkle')}`));

  const pix = `<div class="pix"><b></b>${MON3.map((m) => `<b>${ed.dated ? m[0] : ''}</b>`).join('')}${Array.from({ length: 31 }, (_, r) => `<b>${r + 1}</b>${'<i></i>'.repeat(12)}`).join('')}</div>`;
  P.push(tk(T, C, ed, 'energy', `${kicker('Energy budget')}${h1('Spend your energy on purpose', 'Some things drain you, some fill you back up. Both are worth knowing.')}
      ${row(col(1, box('Drains me', checks(8, 30), '', 'bolt')), col(1, box('Fills me up', checks(8, 30), '', 'heart')))}
      ${box('Today I have energy for', `<div class="batt">${[1, 2, 3, 4, 5].map((n) => `<span><i style="height:${n * 20}%"></i></span>`).join('')}<small>Colour the battery, then plan to match it.</small></div>`, '', 'sun')}
      ${box('Low-energy tasks I can still do', checks(3, 30), '', 'check')}`,
    `${kicker('Year in pixels')}${h1('One colour a day')}
      <div class="key">${['Great', 'Good', 'Okay', 'Low', 'Rough'].map((t) => `<span><i></i>${t}</span>`).join('')}</div>${pix}`));

  P.push(tk(T, C, ed, 'sleep', `${kicker('Rest log')}${h1('Sleep & rest', 'Month: ____________')}
      ${tbl(['Day', 'Bed', 'Up', 'Hours', 'How I feel 1–5'], 31, '12%', 'tight')}`,
    `${kicker('Water & move')}${h1('Little and often', 'Month: ____________')}
      <table class="tbl tight"><tr><th style="width:12%">Day</th><th>Water</th><th>Move (min)</th><th>Outside</th></tr>${Array.from({ length: 31 }, (_, k) => `<tr><td><b>${k + 1}</b></td><td>${sq(8)}</td><td></td><td><i class="cbx"></i></td></tr>`).join('')}</table>`));

  const prompts = ['What made today a little easier?', 'What is taking up space in my head?', 'One thing I handled better than last time', 'What do I need more of this week?', 'Something I can let go of', 'Who or what made me smile?', 'What would make tomorrow 1% easier?', 'A worry, and one small thing I can do about it', 'Something I am proud of, even if it is small', 'What helped me focus today?', 'What did my body need today?', 'A kind thing to say to myself right now'];
  P.push(tk(T, C, ed, 'journal', `${kicker('Journal prompts')}${h1('Not sure what to write?', 'Pick one prompt. Two lines is enough.')}
      <div class="list">${prompts.map((t, i) => `<div class="li"><span class="num s">${i + 1}</span>${t}</div>`).join('')}</div>`,
    `${kicker('Journal')}${h1('Date: ____________')}${field('Prompt')}${lines(640, 34)}`));

  P.push(tk(T, C, ed, 'savings', `${kicker('Savings tracker')}${h1('Saving for: __________')}
      ${row(field('Goal amount'), field('By when'))}
      ${box('Colour one box for every 2% saved', `<div class="coins">${'<i></i>'.repeat(50)}</div>`, 'margin-top:14px', 'coin')}
      ${tbl(['Date', 'Added', 'Total so far'], 8, '30%')}`,
    `${kicker('Sinking funds')}${h1('Little pots for big costs', 'Gifts, car, holidays, yearly bills: save a little every month.')}
      <div class="g2">${[1, 2, 3, 4].map(() => box('', `${field('Fund')}${row(field('Target'), field('Monthly'))}<div class="coins sm">${'<i></i>'.repeat(20)}</div>`)).join('')}</div>`));

  P.push(tk(T, C, ed, 'debt', `${kicker('Debt payoff')}${h1('One debt at a time', 'Pay the minimum on all, then extra on one. When it is gone, roll that money to the next.')}
      ${tbl(['Debt', 'Balance', 'Minimum', 'Rate', 'Order'], 8, '32%')}
      ${box('Paid off! Celebrate each one', checks(4, 30), 'margin-top:14px', 'star')}`,
    `${kicker('Spending log')}${h1('Where did it go?', 'No judging. Just noticing.')}
      ${tbl(['Date', 'What', 'Category', 'Amount', 'Need / want'], 17, '14%')}`));

  P.push(tk(T, C, ed, 'goals', `${kicker('Goal planner')}${h1('Goal: ____________')}
      ${row(field('Why it matters'), field('By when'))}
      ${[1, 2, 3].map((n) => box(`Milestone ${n}`, checks(3, 28), 'margin-top:10px', 'sprout')).join('')}
      ${row(box('First tiny step', lines(30, 30), 'flex:1;margin-top:10px', 'sparkle'), box('Reward', lines(30, 30), 'flex:1;margin-top:10px', 'gift'))}`,
    `${kicker('30-day challenge')}${h1('Challenge: ____________', 'Missed a day? Skip the box and keep going. That still counts.')}
      <div class="days30">${Array.from({ length: 30 }, (_, k) => `<i>${k + 1}</i>`).join('')}</div>
      ${box('Notes', lines(150, 30), 'margin-top:14px', 'note')}`));

  P.push(tk(T, C, ed, 'appts', `${kicker('Appointments')}${h1('Where I need to be')}
      ${tbl(['Date', 'Time', 'What', 'Where', 'Done'], 15, '15%')}`,
    `${kicker('Important info')}${h1('Find it fast')}
      ${row(col(1, box('Where my documents are', lines(120, 30), '', 'home')), col(1, box('Emergency contacts', lines(120, 30), '', 'heart')))}
      ${box('Renewals & expiry dates', tbl(['What', 'Renews on', 'Reminder set'], 6, '50%'), '', 'year')}
      ${box('Services & numbers', lines(90, 30), '', 'note')}`));

  P.push(tk(T, C, ed, 'lists', `${kicker('Watch & read')}${h1('Books, shows & films')}
      ${tbl(['Title', 'Book / show / film', 'Rating'], 16, '50%')}`,
    `${kicker('Gift ideas')}${h1('Ideas, ready when you need them', 'Write it down the moment you hear it.')}
      ${tbl(['Person', 'Idea', 'Budget', 'Bought'], 16, '26%')}`));

  const dayN = (ed.start ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  P.push(tk(T, C, ed, 'wkone', `${kicker('Week on one page')}${h1('Week of ____________', 'Duplicate this page for any week.')}
      ${box('This week\'s 3', checks(3, 30), '', 'star')}
      <div class="g2">${dayN.map((d) => box(d, checks(3, 26))).join('')}${box('Notes', lines(78, 26))}</div>`,
    `${kicker('Time-block week')}${h1('See the whole week')}
      <table class="tbl tbw"><tr><th></th>${dayN.map((d) => `<th>${d}</th>`).join('')}</tr>${Array.from({ length: 17 }, (_, k) => { const h = k + 6; return `<tr><td>${((h + 11) % 12) + 1}${h < 12 ? 'a' : 'p'}</td>${'<td></td>'.repeat(7)}</tr>`; }).join('')}</table>`));

  P.push(tk(T, C, ed, 'cornell', `${kicker('Cornell notes')}${h1('Topic: ____________')}
      <div class="cornell"><div><small>Key words & questions</small></div><div><small>Notes</small></div></div>
      ${box('Summary in 2 lines', lines(60, 30), '', 'sparkle')}`,
    `${kicker('Meeting notes')}${h1('Meeting: ____________')}
      ${row(field('Date'), field('Who'))}
      ${box('Notes', lines(330, 30), 'margin-top:12px', 'note')}
      ${box('Action items: who does what by when', checks(6, 30), '', 'check')}`));

  for (let n = 1; n <= 6; n++) {
    P.push(tk(T, C, ed, `custom${n}`, `${kicker(`My section ${n}`)}<div class="h1">Section: ____________</div><div class="sub">Make it yours: a hobby, school, work, a side project.</div>${lines(700, 34)}`,
      `${kicker(`My section ${n}`)}${dots(800)}`));
  }

  const faces = [['M8 14c1 1.5 2.4 2.2 4 2.2s3-.7 4-2.2', 'Great'], ['M8.5 14.5c1 .8 2.2 1.2 3.5 1.2s2.5-.4 3.5-1.2', 'Good'], ['M8.5 15h7', 'Okay'], ['M8.5 16c1-.8 2.2-1.2 3.5-1.2s2.5.4 3.5 1.2', 'Low'], ['M8 16.5c1-1.4 2.4-2 4-2s3 .6 4 2', 'Rough']];
  const faceSvg = (p) => icon(`<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><path d="${p}"/>`, 40, 1.6);
  const words2 = ['Brain break', 'Body double', 'Hyperfocus', 'Done is better than perfect', 'Small steps', 'Future me says thanks', 'Out of energy', 'Reset day', 'Snack break', 'Ask for help', 'Start ugly', 'Phone away', 'Timer on', 'Waiting on', 'Doing', 'Done', 'To do', 'Pay day', 'No-spend day', 'I did it!'];
  P.push(tk(T, C, ed, 'stickers2', `${kicker('More stickers')}${h1('Busy-brain stickers', 'Copy with the lasso tool and paste anywhere.')}
      <div class="stk">${words2.map((w, i) => `<span class="sw s${i % 4}">${w}</span>`).join('')}</div>`,
    `${kicker('Mood, energy & progress')}<div class="faces">${faces.map(([p, t], i) => `<span class="s${i % 4 === 3 ? 1 : i % 4}">${faceSvg(p)}<small>${t}</small></span>`).join('')}</div>
      <div class="batts">${[1, 2, 3, 4, 5].map((n) => `<span><i style="width:${n * 20}%"></i></span>`).join('')}</div>
      <div class="bars">${[0, 25, 50, 75, 100].map((n) => `<span><i style="width:${n}%"></i><b>${n}%</b></span>`).join('')}</div>
      <div class="nums">${Array.from({ length: 31 }, (_, k) => `<i class="s${k % 2 ? 1 : 0}">${k + 1}</i>`).join('')}</div>`));

  P.push(tk(T, C, ed, 'notes', `${kicker('Notes')}${h1('Lined')}${lines(780, 34)}`, `${kicker('Notes')}${h1('Dot grid')}${dots(780)}`));
  P.push(tk(T, C, ed, 'notes2', `${kicker('Notes')}${h1('Grid')}<div class="grid" style="height:780px"></div>`, `${kicker('Notes')}${h1('Blank')}<div style="height:780px"></div>`));
  return P;
}

// ---------- styles ----------
const css = (T) => `${FONTS}
@page{size:${PW}px ${PH}px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito;color:${T.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.pg{width:${PW}px;height:${PH}px;position:relative;overflow:hidden;background:${T.desk};page-break-after:always;break-after:page}
.nav{position:absolute;left:30px;right:92px;top:16px;height:42px;display:flex;align-items:center;gap:6px}
.nvlogo{width:38px;height:38px;border-radius:12px;background:${T.accent};color:${T.dark ? T.paper : '#fff'};display:grid;place-items:center;margin-right:6px}
.nv{display:flex;align-items:center;gap:7px;height:36px;padding:0 15px;border-radius:999px;font-weight:800;font-size:15px;color:${T.deskDark ? '#F6DDE8' : T.muted};background:${T.deskDark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'}}
.nv.on{background:${T.paper};color:${T.accent}}
.nvsp{flex:1}.ed{font:600 20px Fraunces;color:${T.deskDark ? '#F6DDE8' : T.muted};letter-spacing:-.01em}
.book{position:absolute;left:30px;top:70px;width:1238px;height:930px;display:flex}
.book .page{border-bottom:5px solid ${T.dark ? '#16060f' : 'rgba(60,10,40,.10)'}}
.page{flex:1;background:${T.paper};padding:30px 34px;display:flex;flex-direction:column;gap:14px;min-width:0}
.page.l{border-radius:20px 4px 4px 20px}.page.r{border-radius:4px 20px 20px 4px}
.spine{width:14px;background:linear-gradient(90deg,${T.paper},${T.dark ? T.desk : '#e6d3db'} 50%,${T.paper})}
.tabs{position:absolute;right:16px;top:82px;width:62px;height:906px;display:flex;flex-direction:column;gap:5px}
.tab{flex:1;border-radius:0 14px 14px 0;background:${T.soft};color:${T.muted};font-weight:800;font-size:14px;display:grid;place-items:center;text-align:center;line-height:1.05;letter-spacing:.02em;text-transform:uppercase}
.tab.bonus{background:${T.soft2};font-size:12px}.tab.bonus b{font-size:13px}
.tab.on{background:${T.accent};color:${T.dark ? T.paper : '#fff'}}
.kick{font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${T.accent}}
.h1{font:600 40px/1.05 Fraunces;letter-spacing:-.02em;color:${T.ink}}
.sub,.small{font-size:15px;font-weight:600;color:${T.muted}}
.lead{font-size:20px;line-height:1.5;font-weight:600;color:${T.muted}}.lead b{color:${T.ink}}
.box{border:1.6px solid ${T.line};border-radius:16px;padding:12px 16px;background:${T.paper}}
.bl{display:flex;align-items:center;gap:7px;font-weight:800;font-size:14px;letter-spacing:.04em;color:${T.ink};margin-bottom:6px;text-transform:uppercase}
.bl svg{color:${T.accent}}
.bl2{font-weight:800;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:${T.muted};margin-top:8px}
.ln{background-image:linear-gradient(to bottom,transparent calc(100% - 1.4px),${T.line} calc(100% - 1.4px));background-repeat:repeat-y}
.dots{background-image:radial-gradient(${T.dark ? '#6a3a5c' : '#dcc6d0'} 1.3px,transparent 1.6px);background-size:24px 24px;border-radius:10px}
.grid{background-image:linear-gradient(${T.line} 1px,transparent 1px),linear-gradient(90deg,${T.line} 1px,transparent 1px);background-size:24px 24px}
.cks{display:flex;flex-direction:column}
.ck{display:flex;align-items:center;gap:10px;border-bottom:1.4px solid ${T.line}}
.ck i,.basics i,.li i,.cbx{width:16px;height:16px;border:1.8px solid ${T.dark ? '#7a4a6c' : '#cfb3c0'};flex:none;display:inline-block}
.row{display:flex;gap:14px}
.fld{border-bottom:1.6px solid ${T.line};padding:6px 0;font-size:14px;font-weight:800;color:${T.muted};min-height:36px;display:flex;align-items:flex-end}
.steps{display:flex;flex-direction:column;gap:18px;margin-top:10px}
.step{display:flex;gap:16px;align-items:flex-start}.step b{font-size:21px}.step p{font-size:17px;color:${T.muted};font-weight:600;margin-top:3px;line-height:1.4}
.num{width:38px;height:38px;border-radius:50%;background:${T.accent};color:${T.dark ? T.paper : '#fff'};display:grid;place-items:center;font:600 20px Fraunces;flex:none}
.num.s{width:28px;height:28px;font-size:15px}
.tip{display:flex;align-items:center;gap:10px;padding:14px 18px;border-radius:14px;background:${T.soft};font-weight:800;font-size:16px;color:${T.ink}}.tip svg{color:${T.accent}}
.jump{display:flex;flex-direction:column;gap:8px}
.jl{display:flex;align-items:center;gap:12px;padding:13px 16px;border-radius:14px;background:${T.soft2};border:1.5px solid ${T.line};font-weight:800;font-size:18px}.jl svg{color:${T.accent}}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{padding:8px 14px;border-radius:999px;background:${T.soft};font-weight:800;font-size:15px}
.tk{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.tki{display:flex;align-items:center;gap:7px;padding:7px 9px;border-radius:12px;background:${T.soft2};border:1.5px solid ${T.line};font-weight:800;font-size:12.5px;line-height:1.15}.tki svg{color:${T.accent}}
.yg{display:grid;grid-template-columns:1fr 1fr;gap:18px 24px;flex:1}
.mini .mt{display:block;font:600 21px Fraunces;margin-bottom:6px;color:${T.ink}}
.mg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}
.mg i{font-style:normal;font-size:11px;font-weight:800;color:${T.muted}}
.mg .dd,.mg b{font-size:14px;font-weight:700;height:26px;line-height:26px}
.mg .dd:nth-child(7n){color:${T.accent}}
.mg b.blank{border:1.4px dashed ${T.line}}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.kd{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.kdb{border:1.5px solid ${T.line};border-radius:12px;padding:8px 12px}.kdm{font-weight:800;font-size:14px;color:${T.accent};text-transform:uppercase;letter-spacing:.06em}
.mh{display:flex;justify-content:space-between;align-items:flex-end}
.mnav{display:flex;gap:8px;align-items:center}
.arr{width:40px;height:40px;border-radius:50%;background:${T.soft};display:grid;place-items:center;color:${T.ink}}
.pill{display:flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:999px;background:${T.soft};font-weight:800;font-size:15px}
.calw{flex:1;display:flex;gap:6px;min-height:0}
.wls{width:40px;display:flex;flex-direction:column;padding-top:34px}
.wl{display:grid;place-items:center;font-weight:800;font-size:12px;color:${T.accent};border-radius:10px;background:${T.soft2};margin:3px 0}
.cal{flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.ch{text-align:center;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:${T.muted};align-self:center}
.cell{background:${T.soft2};border-radius:12px;padding:6px 8px;display:block}
.cell span{font-weight:800;font-size:16px}.cell.we{background:${T.soft}}
.cell.out span{color:${T.muted};opacity:.45}.cell.out{background:none}
.blankn{display:block;width:24px;height:20px;border-bottom:1.5px solid ${T.line}}
.hab{display:flex;flex-direction:column;gap:3px}
.hr{display:flex;gap:2px;align-items:center}.hn{width:96px;flex:none;height:22px;border-bottom:1.4px solid ${T.line};font-size:12px;font-weight:800;color:${T.muted}}
.hr b{flex:1;height:14px;border:1.3px solid ${T.dark ? '#6a3a5c' : '#e0cbd5'}}
.hh i{flex:1;font-style:normal;font-size:9px;font-weight:800;text-align:center;color:${T.muted}}
.hab.big .hr b{height:30px}.hab.big .hn{width:120px;height:34px;font-size:14px}.hab.big .hh i{font-size:11px}.hab.big{gap:8px}
.wkrow{display:flex;gap:8px;margin-top:auto}
.wkc{flex:1;padding:8px 10px;border-radius:12px;background:${T.soft};font-weight:800;font-size:14px;text-align:center;line-height:1.2}.wkc small{display:block;font-size:11.5px;color:${T.muted}}
.w3{display:flex;gap:14px}
.day{border:1.5px solid ${T.line};border-radius:16px;padding:10px 14px;overflow:hidden}
.dh{display:flex;justify-content:space-between;align-items:baseline}
.dn{font-weight:800;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:${T.muted}}
.dd2{font:600 26px Fraunces;color:${T.ink}}.dd2 small{font:800 13px Nunito;color:${T.accent};text-transform:uppercase}.dd2.blank{color:${T.line}}
.one{display:flex;align-items:center;gap:6px;font-weight:800;font-size:13.5px;color:${T.accent};border-bottom:1.6px solid ${T.accent}33;padding:4px 0 6px}
.basics{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px;font-weight:700;font-size:15px}.basics span{display:flex;align-items:center;gap:9px}
.energy{display:flex;gap:10px}.energy i{flex:1;height:38px;border-radius:12px;border:1.6px solid ${T.line};display:grid;place-items:center;font:600 18px Fraunces;font-style:normal;color:${T.muted}}
.tbs{display:flex;flex-direction:column}.tb{height:52px;border-bottom:1.4px solid ${T.line};font-size:13px;font-weight:800;color:${T.muted};padding-top:4px}
.dayp{display:flex;flex-direction:column;gap:12px;height:100%}
.tbs2{display:flex;flex-direction:column}.tb2{height:30px;border-bottom:1.3px solid ${T.line};font-size:12px;font-weight:800;color:${T.muted};padding-top:3px}
.drops{display:flex;align-items:center;gap:7px;margin:2px 0 8px}.drops i{width:17px;height:17px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:1.6px solid ${T.accent}88}.drops span{font-size:12px;font-weight:800;color:${T.muted};margin-left:4px}
.basics.sm{font-size:13.5px;gap:7px 10px}
a.dh{display:flex}.dn em{font-style:normal;font-size:11px;letter-spacing:.04em;text-transform:none;color:${T.accent};margin-left:6px}
:root{--ac:${T.accent}}
.tkg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}.tkg .tkr{padding:8px 12px;gap:12px;border-radius:14px}.tkg .tkr b{font-size:15.5px}.tkg .tkr small{font-size:12px}.tkg .tki2{width:36px;height:36px}
.sqs{display:inline-flex;gap:4px}.sqs i{width:13px;height:13px;border:1.4px solid ${T.dark ? '#7a4a6c' : '#cfb3c0'}}
.tbl.tight td{height:22px}.tbl.tight th{padding:4px 8px}
.pix{display:grid;grid-template-columns:28px repeat(12,1fr);gap:2px 4px;margin-top:4px}.pix b{font-size:10px;font-weight:800;color:${T.muted};text-align:center;line-height:17px}.pix i{height:17px;border:1.2px solid ${T.line}}
.key{display:flex;gap:14px;font-weight:800;font-size:13px;color:${T.muted}}.key span{display:flex;align-items:center;gap:6px}.key i{width:18px;height:18px;border:1.6px solid ${T.dark ? '#7a4a6c' : '#cfb3c0'}}
.batt{display:flex;align-items:flex-end;gap:8px}.batt span{width:40px;height:56px;border:2px solid ${T.accent};border-radius:6px;position:relative}.batt small{font-size:13px;font-weight:700;color:${T.muted};margin-left:10px;align-self:center}
.batt i{display:none}
.coins{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;margin-top:4px}.coins i{height:30px;border:1.5px solid ${T.dark ? '#7a4a6c' : '#cfb3c0'}}.coins.sm i{height:22px}
.days30{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.days30 i{height:74px;border:1.6px solid ${T.line};border-radius:12px;font-style:normal;font:600 18px Fraunces;color:${T.muted};padding:6px 10px}
.tbw td{height:36px;text-align:center}.tbw td:first-child{width:40px;font-size:12px;font-weight:800;color:${T.muted}}.tbw th{text-align:center}
.cornell{display:flex;height:560px;border:1.6px solid ${T.line};border-radius:16px}.cornell div{padding:10px 14px}.cornell div:first-child{width:34%;border-right:1.6px solid ${T.line}}.cornell div:last-child{flex:1;background-image:linear-gradient(to bottom,transparent calc(100% - 1.4px),${T.line} calc(100% - 1.4px));background-size:100% 32px}
.cornell small{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${T.accent}}
.faces{display:flex;gap:12px;margin:10px 0 18px}.faces span{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 12px;border-radius:18px}.faces small{font-weight:800;font-size:13px}
.batts{display:flex;gap:14px;margin-bottom:18px}.batts span{width:84px;height:38px;border:2.4px solid ${T.accent};border-radius:9px;padding:4px;position:relative}.batts span::after{content:'';position:absolute;right:-8px;top:11px;width:5px;height:12px;background:${T.accent};border-radius:0 3px 3px 0}.batts i{display:block;height:100%;background:${T.accent};border-radius:4px}
.bars{display:flex;flex-direction:column;gap:10px;margin-bottom:18px}.bars span{display:flex;align-items:center;gap:12px;height:22px;width:380px;border-radius:999px;background:${T.soft};position:relative}.bars i{display:block;height:100%;background:${T.accent};border-radius:999px}.bars b{position:absolute;right:-50px;font-size:13px;color:${T.muted}}
.nums{display:flex;flex-wrap:wrap;gap:8px}.nums i{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:16px}
.tbl{width:100%;border-collapse:collapse;font-size:14px}
.tbl th{text-align:left;font-weight:800;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:${T.muted};padding:6px 8px;border-bottom:1.8px solid ${T.accent}55}
.tbl td{height:40px;border-bottom:1.4px solid ${T.line};padding:0 8px;vertical-align:middle}
.tbl.bills th,.tbl.bills td{text-align:center;padding:0 2px}.tbl.bills td:first-child{width:34%}.tbl.bills td{height:42px}
.tbl.meal td{height:70px}
.list{display:flex;flex-direction:column}.li{display:flex;align-items:center;gap:12px;height:44px;border-bottom:1.4px solid ${T.line};font-weight:700;font-size:16px}
.stack{display:flex;gap:12px}
.jar{display:grid;place-items:center;color:${T.accent};flex:1}
.safe{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:16px;background:${T.soft};color:${T.accent}}
.safe b{display:block;color:${T.ink};font-size:18px}.safe small{color:${T.muted};font-weight:700;font-size:13px}
.safebox{margin-left:auto;width:200px;height:48px;border-radius:12px;background:${T.paper};border:1.6px solid ${T.line}}
.xsell{font-size:13.5px;font-weight:700;color:${T.muted};margin-top:auto}.xsell b{color:${T.accent}}
.nsd{display:grid;grid-template-columns:repeat(16,1fr);gap:5px}.nsd i{height:30px;border:1.4px solid ${T.line};font-style:normal;font-size:11px;font-weight:800;color:${T.muted};display:grid;place-items:center}
.tkl{display:flex;flex-direction:column;gap:10px}
.tkr{display:flex;align-items:center;gap:16px;padding:12px 16px;border-radius:16px;background:${T.soft2};border:1.5px solid ${T.line}}
.tkr b{font-size:19px;display:block}.tkr small{font-size:14px;font-weight:700;color:${T.muted}}
.tki2{width:44px;height:44px;border-radius:12px;background:${T.soft};color:${T.accent};display:grid;place-items:center;flex:none}
.stk{display:flex;flex-wrap:wrap;gap:14px;align-content:flex-start}
.sw{padding:12px 22px;border-radius:999px;font-weight:800;font-size:19px}
.si{width:64px;height:64px;border-radius:50%;display:grid;place-items:center}
.s0{background:${T.accent};color:${T.dark ? T.paper : '#fff'}}.s1{background:${T.soft};color:${T.ink}}.s2{background:${T.warm};color:${T.ink}}.s3{background:transparent;border:2px solid ${T.accent};color:${T.accent}}
.cover{background:${T.desk}}
.cv{position:absolute;inset:60px 150px;border-radius:24px 40px 40px 24px;background:${T.accent};overflow:hidden}
.cvband{position:absolute;left:0;top:0;bottom:0;width:46px;background:rgba(0,0,0,.12)}
.cvin{position:absolute;left:130px;top:120px;right:120px;color:${T.dark ? T.ink : '#fff'}}
.cvk{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;letter-spacing:.2em;text-transform:uppercase;opacity:.9}
.cvy{font:600 200px/1 Fraunces;letter-spacing:-.05em;margin-top:24px}
.cvt{font:600 52px/1.08 Fraunces;letter-spacing:-.02em;margin-top:10px}
.cvs{font-size:20px;font-weight:700;opacity:.85;margin-top:18px}
.cvbtn{display:inline-flex;align-items:center;gap:10px;margin-top:40px;padding:16px 28px;border-radius:999px;background:${T.dark ? T.paper : '#fff'};color:${T.accent};font-weight:800;font-size:20px}
.cvnote{position:absolute;left:0;right:0;bottom:22px;text-align:center;font-size:13px;font-weight:700;color:${T.dark ? T.muted : T.ink};opacity:.6}
.cvfoot{position:absolute;right:50px;bottom:36px;color:${T.dark ? T.ink : '#fff'};opacity:.75;font-weight:800;font-size:14px;letter-spacing:.08em;text-transform:uppercase}
.cv{background:${T.dark ? `linear-gradient(140deg,${T.soft},${T.paper})` : `linear-gradient(140deg,${T.accent},${T.accent}dd)`}}
${T.dark ? `.cvin,.cvfoot{color:${T.ink}}.cvy{color:${T.accent}}` : ''}
${PORTRAIT ? portraitCss(T) : ''}`;

// Portrait layout: one page per PDF page. The page keeps its designed 666x930 box and is scaled up to fill
// the 902x1260 paper area, so every page design stays the same, just bigger and easier to write on.
const portraitCss = (T) => `
.nav{right:88px;gap:4px}.nv{padding:0 10px;gap:5px;font-size:14px}.nvlogo{margin-right:2px}
.book{left:30px;top:70px;width:902px;height:1260px;display:block}
.page{width:666px;height:930px;flex:none;zoom:${(902 / 666).toFixed(4)};border-radius:15px!important}
.tabs{top:82px;height:1236px}
.cv{inset:70px 64px;border-radius:24px 36px 36px 24px}
.cvin{left:110px;right:70px;top:230px}.cvy{font-size:170px;white-space:nowrap}.cvt{font-size:54px}
#cover2 .cvin{left:60px!important;right:60px!important;top:260px!important}
#cover3 .cvin{top:200px}
#cover4 .cvin{top:220px}
#cover5 .cv{background:linear-gradient(180deg,${T.soft} 0 40%,${T.accent} 40%)!important}
#cover5 .cvin{left:90px!important;right:90px!important;width:auto!important;top:auto!important;bottom:110px;text-align:left!important}
#cover5 .cvin .cvk{justify-content:flex-start!important}
#cover5 .cv>div:last-child{top:90px!important;bottom:auto!important;left:90px!important;width:auto!important;gap:10px!important}
`;

export function buildHtml(themeKey, edKey) {
  const T = THEMES[themeKey], ed = EDITIONS[edKey], C = calendar(ed);
  const allDays = ed.dated ? C.weeks.flatMap((w) => Array.from({ length: 7 }, (_, k) => add(w.start, k))) : [];
  const pages = [cover(T, C, ed), index(T, C, ed), year(T, C, ed), goals(T, C, ed),
    ...C.months.flatMap((mo) => [month(T, C, ed, mo), ...C.weeks.filter((w) => w.month === mo).flatMap((w) => [week(T, C, ed, w), ...(ed.dated ? dailySpreads(T, C, ed, w, allDays) : [])])]),
    ...toolkitPages(T, C, ed), ...altCovers(T, C, ed)];
  const body = pages.join('');
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const missing = [...new Set([...body.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))].filter((h) => !ids.has(h));
  if (missing.length) throw new Error(`${themeKey}/${edKey}: links to missing pages: ${missing.join(', ')}`);
  return { html: `<!doctype html><html><head><meta charset="utf-8"><style>${css(T)}</style></head><body>${pages.join('')}</body></html>`, count: pages.length };
}

export const fileName = (themeKey, edKey) => `QuietWins-Planner-${PORTRAIT ? 'Portrait-' : ''}${edKey.startsWith('dated') ? '2027' : 'Undated'}-${edKey.endsWith('mon') ? 'Monday' : 'Sunday'}-${THEMES[themeKey].name.replace(/\s+/g, '-')}.pdf`;

// Layered render: the frame (desk, top bar, tabs, paper) repeats on every page, so it is drawn once per
// variant and reused on every page as a shared PDF object; each page then only carries its own content.
// Links stay on the content layer (transparent anchors), so every tab and button keeps working.
const CONTENT_CSS = `.pg[data-k]{background:none!important}
.pg[data-k] .nav a,.pg[data-k] .tabs a{background:transparent!important;color:transparent!important}
.pg[data-k] .nav a>*,.pg[data-k] .tabs a>*,.pg[data-k] .ed{visibility:hidden!important}
.pg[data-k] .page{background:none!important;border-bottom-color:transparent!important}.pg[data-k] .spine{background:none!important}
.pg[data-s] .page *{visibility:hidden!important}.pg[data-s] .page .var,.pg[data-s] .page .var *{visibility:visible!important}`;
const FRAME_CSS = `.pg:not([data-s]) .page>*{visibility:hidden!important}.pg[data-s] .var{visibility:hidden!important}`;

export async function renderPdf(page, html, outPath) {
  const tmp = outPath + '.parts';
  mkdirSync(tmp, { recursive: true });
  await page.setContent(html.replace('</style>', CONTENT_CSS + '</style>'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const keys = await page.evaluate(() => [...document.querySelectorAll('section.pg')].map((s) => s.dataset.k || ''));
  await page.pdf({ path: tmp + '/content.pdf', width: `${PW}px`, height: `${PH}px`, printBackground: true });
  const uniq = [...new Set(keys.filter(Boolean))];
  const head = html.slice(0, html.indexOf('<body>') + 6);
  const secs = html.split('<section ').slice(1).map((x) => '<section ' + x.replace(/<\/body><\/html>$/, ''));
  const frames = uniq.map((k) => secs.find((x) => x.includes(`data-k="${k}"`)));
  await page.setContent(head.replace('</style>', FRAME_CSS + '</style>') + frames.join('') + '</body></html>', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: tmp + '/frames.pdf', width: `${PW}px`, height: `${PH}px`, printBackground: true });
  writeFileSync(tmp + '/map.json', JSON.stringify(keys.map((k) => (k ? uniq.indexOf(k) : -1))));
  execFileSync('python3', [HERE + 'merge_layers.py', tmp + '/content.pdf', tmp + '/frames.pdf', tmp + '/map.json', outPath]);
  execFileSync('rm', ['-r', tmp]);
  return keys.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [onlyTheme, onlyEd] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: PW, height: PH } });
  for (const t of Object.keys(THEMES)) {
    if (onlyTheme && t !== onlyTheme) continue;
    for (const e of Object.keys(EDITIONS)) {
      if (onlyEd && e !== onlyEd) continue;
      const { html } = buildHtml(t, e);
      writeFileSync(OUT + 'last.html', html);
      const n = await renderPdf(page, html, OUT + fileName(t, e));
      console.log(fileName(t, e), n, 'pages', (statSync(OUT + fileName(t, e)).size / 1e6).toFixed(1) + ' MB');
    }
  }
  await browser.close();
}
