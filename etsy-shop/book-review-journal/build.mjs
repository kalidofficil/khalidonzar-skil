// QuietWins Book Review Journal: a printable (and tablet-friendly) book review journal.
// Portrait pages drawn in HTML/CSS and printed to PDF by Chromium. Every page is laid out once at a design width of
// 816 px and zoomed to the paper size, so Letter, A4 and A5 all come from the same code. Lined areas fill whatever
// height is left, so nothing is squashed or cut on the taller A4/A5 pages.
//
//   node build.mjs              all files -> dist/
//   node build.mjs cream a5     one theme + one size (fast preview)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const FONT_DIR = HERE + '../adhd-budget-app/src/fonts/';
const SAMPLE = !!process.env.SAMPLE;   // SAMPLE=1: example handwriting on a few pages, for listing photos only
const OUT = process.env.BUNDLE ? process.env.BUNDLE + '/' : HERE + (SAMPLE ? 'samples/' : 'dist/'); // BUNDLE: the Reading Bundle edition, with its own last page
mkdirSync(OUT, { recursive: true });

export const SHOP_URL = 'https://www.etsy.com/shop/QuietWinsMoney';
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FONT_DIR + f).toString('base64')}) format('woff2')`;
const FONTS = `
@font-face{font-family:Nunito;font-weight:400;src:${woff('nunito-latin-400-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:600;src:${woff('nunito-latin-600-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:700;src:${woff('nunito-latin-700-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}
@font-face{font-family:Caveat;font-weight:600;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/caveat-600.woff2').toString('base64')}) format('woff2')}`;

// Cream: ink-friendly for printing (white paper, thin lines, colour only in small accents).
// Night: for tablets (GoodNotes, Notability), same navy + pink as the Moonlit Library tracker.
export const THEMES = {
  cream: { name: 'Printable', paper: '#FFFFFF', ink: '#3A1730', muted: '#8C6A7C', line: '#E7D5DE', accent: '#B24B79', soft: '#FBF1F5', box: '#F1E2E9', spine: ['#F6D9E4', '#E9DDF5', '#DCEBF7', '#F8E9D2', '#DFF1E7'] },
  ivory: { name: 'Luxury-Ivory-Gold', lux: 1, paper: '#FBF7EF', ink: '#221C16', muted: '#8A7660', line: '#E2D5BE', accent: '#A9824A', soft: '#F5EDDF', box: '#EFE4D1', spine: ['#EFE1C6', '#E8D6CF', '#DCD8CB', '#EADCC0', '#D9CFC0'] },
  noir: { name: 'Luxury-Black-Gold', lux: 1, paper: '#151311', ink: '#F2E9DA', muted: '#B3A38C', line: '#3B342B', accent: '#CDA968', soft: '#1D1A17', box: '#2A251F', spine: ['#3A3126', '#43392C', '#2F2A24', '#4A3E2E', '#38302A'] },
  emerald: { name: 'Luxury-Emerald-Gold', lux: 1, paper: '#FBF8F1', ink: '#123528', muted: '#5E7A6C', line: '#D9E2D6', accent: '#B08A43', soft: '#EEF3EC', box: '#E2EADF', spine: ['#1F4D3A', '#2E6650', '#B08A43', '#3E7A5E', '#163F30'], coverBg: '#123528', coverInk: '#F4ECD8' },
  burgundy: { name: 'Luxury-Burgundy-Gold', lux: 1, paper: '#FCF7F3', ink: '#3E0F1C', muted: '#86606A', line: '#EAD9DA', accent: '#B4894A', soft: '#F6ECEB', box: '#EFDEDD', spine: ['#6B1A2E', '#8A2B40', '#B4894A', '#5A1426', '#9B4255'], coverBg: '#4A1222', coverInk: '#F6EAD7' },
  navy: { name: 'Luxury-Navy-Gold', lux: 1, paper: '#FAF8F3', ink: '#14213D', muted: '#62708C', line: '#DCE1EA', accent: '#B48A3C', soft: '#EEF1F6', box: '#E1E6EF', spine: ['#1D2F57', '#2C4475', '#B48A3C', '#3B5791', '#16244A'], coverBg: '#14213D', coverInk: '#F3EAD6' },
  champagne: { name: 'Luxury-Blush-Champagne', lux: 1, paper: '#FFFBF8', ink: '#3B2A2A', muted: '#9A7F7A', line: '#F0DEDA', accent: '#B9926A', soft: '#FBEFEB', box: '#F5E3DE', spine: ['#E9C3C0', '#D9A9A6', '#C9A27E', '#F1D5CF', '#BE8F8B'], coverBg: '#E9CFC9', coverInk: '#3B2A2A' },
  night: { name: 'Night', paper: '#1A2236', ink: '#EEF1F8', muted: '#A8B1C9', line: '#34405F', accent: '#F2A7C2', soft: '#212A41', box: '#2C3753', spine: ['#3A3F66', '#3B4A72', '#4A3B66', '#3E5468', '#5A3B5C'] }
};
// Paper sizes in mm. Design width is always 816 px (Letter at 96 dpi); height follows the paper's ratio.
export const SIZES = { letter: { name: 'US-Letter', w: 215.9, h: 279.4 }, a4: { name: 'A4', w: 210, h: 297 }, a5: { name: 'A5', w: 148, h: 210 } };
export const BUILDS = [['cream', 'letter'], ['cream', 'a4'], ['cream', 'a5'], ['night', 'letter'], ['emerald', 'letter'], ['emerald', 'a4'], ['emerald', 'a5'], ['navy', 'letter'], ['navy', 'a4'], ['navy', 'a5']];
export const fileName = (t, s) => `QuietWins-Book-Review-Journal-${THEMES[t].name}-${SIZES[s].name}.pdf`;
const DW = 816;
const CORNER = "<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46' viewBox='0 0 46 46' fill='none' stroke='GOLD' stroke-width='1.3'><path d='M2 30V2h28'/><path d='M7 24V7h17'/><path d='M7 7l7 7'/><path d='M14 10.5l3.5 3.5-3.5 3.5-3.5-3.5z' fill='GOLD'/></svg>";
const REVIEWS = 30, QUICK = 10, NONFIC = 4;

// ---------- icons (our own line drawings) ----------
const svg = (p, s = 18, sw = 1.7, fill = 'none') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const P = {
  star: '<path d="m12 3.6 2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.3 6.9 19l1.1-5.6-4.2-3.9 5.7-.7z"/>',
  pepper: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.6 3-5.6 3.6-9.5 2.4 1.5 3.9 4 3.9 6.3 1-.9 1.6-2.2 1.6-3.6 2.5 2 3.9 4.5 3.9 6.8 0 3.4-2.6 6-6.5 6z"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.5 1 2.5M11.5 3.5c0 1 1 1.5 1 2.5"/>',
  tear: '<path d="M12 3.5c3 4.2 5.5 7.4 5.5 10.5a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6.3 5.5-10.5z"/>',
  laugh: '<circle cx="12" cy="12" r="8.5"/><path d="M8 14c1 2 2.4 3 4 3s3-1 4-3zM9 9.5v.5M15 9.5v.5"/>',
  bolt: '<path d="M13 3 5.5 13.5H11L10 21l8-11h-5.5z"/>',
  spark: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5zM12 6.5v13"/>',
  quote: '<path d="M10 7.5H6.5A1.5 1.5 0 0 0 5 9v3.5h4V16c0 1-1 2-2.5 2M19 7.5h-3.5A1.5 1.5 0 0 0 14 9v3.5h4V16c0 1-1 2-2.5 2"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  leaf: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 13c0-3-2.3-5-5.5-5 0 3 2.3 5 5.5 5z"/>'
};
const MOODS = [['cup', 'cozy'], ['heart', 'swoony'], ['tear', 'sad'], ['laugh', 'funny'], ['bolt', 'tense'], ['spark', 'mind-blown']];

// ---------- building blocks ----------
// S: example handwriting for the current page (SAMPLE mode only). Public-domain classics only.
let S = null;
const hw = (t) => `<u class="hw">${t}</u>`;
const box = (n) => `<i class="cb${S?.chk?.includes(n) ? ' on' : ''}"></i>${n}`;
const stars = (n = 5, s = 22, f = 0) => `<span class="row">${Array.from({ length: n }, (_, i) => svg(P.star, s, 1.5, i < f ? 'currentColor' : 'none')).join('')}</span>`;
const peppers = (n = 5, s = 20, f = 0) => `<span class="row">${Array.from({ length: n }, (_, i) => svg(P.pepper, s, 1.5, i < f ? 'currentColor' : 'none')).join('')}</span>`;
const moods = (s = 20) => `<span class="row moods">${MOODS.map(([k, t]) => `<span class="mood${S?.mood?.includes(t) ? ' on' : ''}">${svg(P[k], s, 1.5)}<small>${t}</small></span>`).join('')}</span>`;
const field = (label, flex = 1) => `<div class="field" style="flex:${flex}"><span>${label}</span><b>${S?.f?.[label] ? hw(S.f[label]) : ''}</b></div>`;
const frow = (...f) => `<div class="frow">${f.join('')}</div>`;
// A titled box whose ruled lines fill all the height it gets.
const lined = (label, flex = 1, ic = '') => `<div class="lined" style="flex:${flex}"><div class="lt">${ic ? svg(P[ic], 15, 1.8) : ''}${label}</div><div class="ruled">${S?.l?.[label] ? `<div class="hwl">${S.l[label]}</div>` : ''}</div></div>`;
const head = (kick, title, id = '') => `<div class="ph"${id ? ` id="${id}"` : ''}><div class="kick">${kick}</div><h2>${title}</h2></div>`;
const foot = (n) => `<div class="pf"><a href="#contents">${svg(P.home, 13, 2)} contents</a><span>QuietWins · Book Review Journal</span><span>${n}</span></div>`;
// Table with header row and n empty rows that share the remaining height.
const table = (cols, n) => `<div class="tbl" style="grid-template-columns:${cols.map((c) => c[1]).join(' ')};grid-template-rows:auto repeat(${n},1fr)">` +
  cols.map((c) => `<div class="th">${c[0]}</div>`).join('') +
  Array.from({ length: n }, (_, r) => cols.map((c, i) => `<div class="td">${c[2] ? c[2](r) : ''}</div>`).join('')).join('') + '</div>';

// ---------- example handwriting (SAMPLE=1) ----------
const REVIEW1 = { stars: 5, spice: 1, chk: ['Print', 'Library', 'yes'], mood: ['swoony', 'funny'],
  f: { Title: 'Pride and Prejudice', Author: 'Jane Austen', Genre: 'Classic romance', Pages: '432', Started: 'Jan 3', Finished: 'Jan 12',
       'In one sentence': 'Two proud people slowly learn to see each other clearly.', 'Read it if you like': 'witty banter, slow burn, sisters' },
  l: { 'What I loved': 'The banter! Every talk between Lizzy<br>and Darcy feels like a duel.<br>And the sisters made me laugh.',
       "What I didn't": 'Mr Collins was a bit too much<br>(on purpose, I know).',
       'Favourite character': 'Elizabeth. She says what<br>she thinks.', 'Best quote': '"I could easily forgive his<br>pride, if he had not<br>mortified mine."',
       'Final thoughts': 'A comfort read I will come back to every winter.<br>Next: Persuasion, for the letter scene everyone talks about.' } };
const QUICK_EX = [
  { stars: 4, spice: 0, chk: ['Ebook'], mood: ['cozy'], f: { Title: 'The Secret Garden', Author: 'F. H. Burnett', Genre: 'Classic', Finished: 'Jan 18' },
    l: { 'My thoughts': 'So cozy. The garden waking up felt like spring<br>coming early. Perfect January read.' } },
  { stars: 3, spice: 0, chk: ['Audio'], mood: ['tense'], f: { Title: 'Frankenstein', Author: 'Mary Shelley', Genre: 'Gothic', Finished: 'Jan 25' },
    l: { 'My thoughts': 'Sadder than I expected. I felt for the creature<br>more than for Victor.' } }];
const LOG_EX = [['Pride and Prejudice', 'Jane Austen', 'Jan 12', 5], ['The Secret Garden', 'F. H. Burnett', 'Jan 18', 4], ['Frankenstein', 'Mary Shelley', 'Jan 25', 3],
  ['Little Women', 'L. M. Alcott', 'Feb 6', 5], ['Jane Eyre', 'Charlotte Brontë', 'Feb 19', 4], ['Persuasion', 'Jane Austen', 'Mar 2', 5]];
const LOGX = (p, r, k) => (SAMPLE && !p && LOG_EX[r] ? hw(LOG_EX[r][k]) : '');

// ---------- pages ----------
function pages() {
  const out = [];
  const add = (body, id = '') => { out.push({ body, id }); S = null; };
  const ex = (o) => { if (SAMPLE) S = o; };

  // 1 cover (3 designs; the other two are at the end)
  // book spines for the cover art (our own drawing)
  const spines = (hs, off = 0) => hs.map((h, i) => `<i style="height:${h}%;background:var(--sp${(i + off) % 5})${i === hs.length - 1 ? ';transform:rotate(9deg);transform-origin:bottom left' : ''}"></i>`).join('');
  const orn = `<div class="orn"><b></b>${svg(P.spark, 14, 1.4, 'currentColor')}<b></b></div>`;
  const cover = (v) => `<div class="cover cv${v}"><div class="cv-in">
    <div class="cv-top"><div class="orn"><b></b><span>QuietWins</span><b></b></div></div>
    ${v === 1 ? `<div class="arch">
        <span class="moon">${svg(P.moon, 30, 1.3)}</span><span class="st1">${svg(P.spark, 16, 1.3, 'currentColor')}</span><span class="st2">${svg(P.spark, 11, 1.3, 'currentColor')}</span>
        <div class="shelf s1">${spines([74, 88, 66, 94, 80, 70])}<span class="plant">${svg(P.leaf, 44, 1.3)}<em></em></span></div>
        <div class="shelf s2"><span class="stack"><i></i><i></i><i></i></span>${spines([90, 70, 84, 96, 76, 86, 68], 2)}</div></div>`
      : v === 2
      ? `<div class="arch a2"><span class="moon">${svg(P.moon, 30, 1.3)}</span><span class="st1">${svg(P.spark, 16, 1.3, 'currentColor')}</span><span class="st2">${svg(P.spark, 11, 1.3, 'currentColor')}</span><div class="stackart">${[[250, 0, -3], [210, 2, 2], [270, 4, -1], [230, 1, 3], [200, 3, -2], [240, 0, 1]].map(([w, c, r]) => `<i style="width:${w}px;background:var(--sp${c});transform:rotate(${r}deg)"></i>`).join('')}</div></div>`
      : `<div class="arch a3"><span class="st1">${svg(P.spark, 16, 1.3, 'currentColor')}</span><span class="st2">${svg(P.spark, 11, 1.3, 'currentColor')}</span><div class="openart">${svg(P.book, 190, 0.8)}<span class="m1">${svg(P.moon, 36, 1.3)}</span></div></div>`}
    <div class="cv-title"><small>Book Review</small><h1>Journal</h1></div>
    ${orn}
    <p class="cv-sub">A year of stories, one review at a time</p>
    <div class="cv-fields"><div class="belongs"><span>This journal belongs to</span><b></b></div>
    <div class="cv-year"><span>Reading year</span><b></b></div></div>
    <div class="cv-foot">${REVIEWS} full reviews · ${QUICK * 2} quick reviews · reading challenges · year in review</div></div></div>`;
  add(cover(1), 'cover');

  // 2 contents + how to use
  const toc = [['Reading goals & year at a glance', 'goals'], ['Colour-in bookshelf (50 books)', 'shelf'], ['Reading challenges & book bingo', 'chal'], ['Reading log (50 books)', 'log'],
    ['Monthly reading log (12 months)', 'm1'], [`Full book reviews (${REVIEWS})`, 'r1'], [`Quick reviews (${QUICK * 2})`, 'q1'], [`Non-fiction notes (${NONFIC})`, 'n1'],
    ['Character notes', 'chars'], ['Favourite quotes', 'quotes'], ['Favourite authors', 'authors'], ['Did not finish', 'dnf'], ['TBR, wishlist & seasonal TBR', 'tbr'],
    ['Books to buy', 'buy'], ['Library & audiobook trackers', 'lib'], ['Series tracker', 'series'], ['Book club notes', 'club'], ['My top 10 & book of the year', 'top10'],
    ['Year in review', 'wrap'], ['Notes & dot grid', 'notes'], ['Extra covers', 'covers']];
  add(head('Start here', 'Contents & <em>how to use</em>', 'contents') + `<div class="two">
    <div class="toc">${toc.map(([t, id]) => `<a href="#${id}"><span>${t}</span><i></i>${svg('<path d="m9.5 6 6 6-6 6"/>', 14, 2)}</a>`).join('')}</div>
    <div class="how">
      <div class="card"><b>1 · Log it</b><p>When you finish a book, add it to the reading log and give it a number.</p></div>
      <div class="card"><b>2 · Review it</b><p>Use a full review for books you want to remember, and a quick review for the rest.</p></div>
      <div class="card"><b>3 · Colour it</b><p>Colour one spine on the bookshelf for every book you finish.</p></div>
      <div class="card"><b>4 · Look back</b><p>At the end of the year, fill in your top 10 and your year in review.</p></div>
      <div class="key"><div class="lt">Rating key</div>
        <div class="krow">${stars(5, 18)}<span>colour the stars, halves are fine</span></div>
        <div class="krow">${peppers(5, 17)}<span>spice level, 0 to 5</span></div>
        <div class="krow">${moods(17)}</div></div>
      <p class="tip">Printing: print only the pages you need, as many times as you like. Tip: print the review pages double-sided.</p>
    </div></div>`);

  // 3 goals + year at a glance
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  add(head('My reading year', 'Goals & <em>year at a glance</em>', 'goals') +
    frow(field('Books I want to read this year'), field('Pages', 0.6)) +
    `<div class="grow2">${lined('This year I want to read more…', 1)}${lined('Books I am excited about', 1)}</div>
    <div class="months">${M.map((m) => `<div class="mo"><div class="mn">${m}</div><div class="mline"><span>books</span><b></b></div><div class="mline"><span>favourite</span><b></b></div></div>`).join('')}</div>`);

  // 4 colour-in bookshelf
  add(head('Colour one spine for every book you finish', 'My <em>bookshelf</em>', 'shelf') +
    `<div class="shelves">${Array.from({ length: 5 }, (_, r) => `<div class="srow">${Array.from({ length: 10 }, (_, c) => {
      const n = r * 10 + c + 1, h = [86, 74, 94, 80, 70, 90, 78, 96, 72, 84][(c + r * 3) % 10];
      return `<div class="sp" style="height:${h}%${SAMPLE && n <= 14 ? `;background:var(--sp${n % 5})` : ''}"><span>${n}</span></div>`;
    }).join('')}</div>`).join('')}</div>` + frow(field('Books finished'), field('Favourite spine colour'), field('Goal reached on')));

  // reading challenges
  const circ = (n, cols, fill = 0) => `<div class="cgr" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: n }, (_, i) => `<i class="cc${SAMPLE && i < fill ? ' on' : ''}">${i + 1}</i>`).join('')}</div>`;
  add(head('Reading challenge', '100-book <em>challenge</em>', 'chal') + `<p class="lead">Colour one circle for every book you finish. Any book counts.</p>` +
    `<div class="c100">${circ(100, 10, 14)}</div>` + frow(field('Started on'), field('Finished on'), field('Reward', 1.2)));
  add(head('Reading challenge', 'Pick your <em>goal</em>') + `<p class="lead">Choose one, or do them in order: 12, then 25, then 50.</p>` +
    [[12, 'One book a month'], [25, 'Twenty-five this year'], [50, 'Fifty-book year']].map(([n, t]) => `<div class="chal"><div class="lt">${svg(P.star, 15, 1.8)}${n} books · ${t}</div>${circ(n, 13)}</div>`).join('') +
    `<div class="chal" style="flex:1"><div class="lt">${svg(P.spark, 15, 1.8)}My own goal</div>${frow(field('Goal'), field('By', 0.5))}${frow(field('Why it matters to me'))}</div>`);
  add(head('Reading challenge', 'Alphabet <em>challenge</em>') + `<p class="lead">Read a book whose title (or author) starts with each letter.</p>` +
    table([['', '40px', (r) => `<span class="num big">${String.fromCharCode(65 + r)}</span>`], ['Title', '2fr'], ['Author', '1.3fr'], ['Done', '58px', () => box('')]], 26));
  add(head('Reading challenge', 'Read around <em>the world</em>') + `<p class="lead">One book set in, or written by someone from, each place you pick.</p>` +
    table([['Country / place', '1.3fr'], ['Title', '1.8fr'], ['Author', '1.3fr'], ['Done', '58px', () => box('')]], 24));
  const BINGO = ['a classic', 'under 200 pages', 'over 500 pages', 'a debut novel', 'set in another country', 'a re-read', 'a friend picked it', 'it has a map', 'an audiobook', 'non-fiction',
    'book 1 of a series', 'a blue cover', 'FREE<br>any book', 'poetry', 'it made me cry', 'a mystery', 'a book club pick', 'a translated book', 'older than me', 'a love story',
    'from a library', 'a fantasy world', 'a new-to-me author', 'one-day read', 'a book gift'];
  const BMARK = ['a classic', 'a re-read', 'an audiobook', 'from a library', 'a love story', 'it made me cry'];
  add(head('Reading challenge', 'Book <em>bingo</em>', 'bingo') + `<p class="lead">Cross off a square when a book fits it. Five in a row is a bingo.</p>` +
    `<div class="bingo">${BINGO.map((t, i) => `<div class="bc${i === 12 ? ' free' : ''}${SAMPLE && BMARK.includes(t) ? ' on' : ''}">${t}</div>`).join('')}</div>` + frow(field('Bingo on'), field('Prize for me', 1.3)));

  // 5-6 reading log (2 x 25)
  for (let p = 0; p < 2; p++) add(head('Reading log', `Books <em>${p * 25 + 1}–${p * 25 + 25}</em>`, p === 0 ? 'log' : '') +
    table([['#', '34px', (r) => `<span class="num">${p * 25 + r + 1}</span>`], ['Title', '2.2fr', (r) => LOGX(p, r, 0)], ['Author', '1.4fr', (r) => LOGX(p, r, 1)], ['Finished', '0.9fr', (r) => LOGX(p, r, 2)], ['Rating', '108px', (r) => stars(5, 15, SAMPLE && !p && LOG_EX[r] ? LOG_EX[r][3] : 0)], ['Review', '58px', () => '<span class="pg">p.</span>']], 25));

  // monthly reading log (12)
  const MX = [['Pride and Prejudice', 'Jane Austen', 'Print', 5], ['The Secret Garden', 'F. H. Burnett', 'Ebook', 4], ['Frankenstein', 'Mary Shelley', 'Audio', 3]];
  for (let m = 0; m < 12; m++) { const sx = SAMPLE && m === 0; add(head('Monthly reading log', `<em>${M[m]}</em>`, `m${m + 1}`) +
    frow(field('Books this month'), field('Pages', 0.6), field('Goal', 0.6)) +
    table([['Title', '2fr', (r) => (sx && MX[r] ? hw(MX[r][0]) : '')], ['Author', '1.3fr', (r) => (sx && MX[r] ? hw(MX[r][1]) : '')], ['Format', '0.8fr', (r) => (sx && MX[r] ? hw(MX[r][2]) : '')],
      ['Rating', '108px', (r) => stars(5, 15, sx && MX[r] ? MX[r][3] : 0)]], 12) +
    `<div class="grow2" style="flex:.55">${lined('Book of the month', 1, 'star')}${lined('Next month I want to read', 1, 'leaf')}</div>`); }

  // full reviews
  for (let i = 1; i <= REVIEWS; i++) { if (i === 1) ex(REVIEW1); add(`<div class="ph rv" id="r${i}"><div><div class="kick">Book review</div><h2>No. <em>${i}</em></h2></div><div class="rate">${stars(5, 24, S?.stars || 0)}<div class="sp-row">spice ${peppers(5, 19, S?.spice || 0)}</div></div></div>
    <div class="rtop"><div class="cover-box"><span>draw or stick<br>the cover</span></div><div class="rfields">
      ${frow(field('Title'))}${frow(field('Author'))}${frow(field('Genre'), field('Pages', 0.5))}${frow(field('Started', 0.8), field('Finished', 0.8))}
      <div class="chips">${['Print', 'Ebook', 'Audio', 'Library', 'Re-read'].map(box).join('')}</div>${moods(19)}</div></div>
    ${frow(field('In one sentence'))}
    <div class="grow2">${lined('What I loved', 1, 'heart')}${lined('What I didn\'t', 1, 'bolt')}</div>
    <div class="grow2">${lined('Favourite character', 0.8, 'spark')}${lined('Best quote', 0.8, 'quote')}</div>
    ${lined('Final thoughts', 1.2, 'book')}
    <div class="frow end">${field('Read it if you like')}<div class="chips">Re-read? ${['yes', 'maybe', 'no'].map(box).join('')}</div></div>`); }

  // quick reviews (2 per page)
  const quick = (n) => { if (p0 === 0) ex(QUICK_EX[n - 1]); const r = `<div class="quick"><div class="qh"><b>Quick review ${n}</b>${stars(5, 18, S?.stars || 0)}${peppers(5, 16, S?.spice || 0)}</div>
    ${frow(field('Title'), field('Author', 0.8))}${frow(field('Genre', 0.8), field('Finished', 0.6))}<div class="chips">${['Print', 'Ebook', 'Audio'].map(box).join('')}</div>${moods(16)}
    ${lined('My thoughts', 1)}</div>`; S = null; return r; };
  let p0 = 0;
  for (let p = 0; p < QUICK; p++, p0 = p) add(head('Quick reviews', `Books worth a <em>few lines</em>`, p === 0 ? 'q1' : '') + `<div class="qwrap">${quick(p * 2 + 1)}${quick(p * 2 + 2)}</div>`);

  // non-fiction
  for (let i = 1; i <= NONFIC; i++) add(head('Non-fiction notes', `What I <em>learned</em>`, i === 1 ? 'n1' : '') +
    frow(field('Title'), field('Author', 0.8)) + frow(field('Topic'), field('Finished', 0.5), `<div class="field" style="flex:.7"><span>Rating</span>${stars(5, 16)}</div>`) +
    lined('The big idea, in my own words', 0.8, 'spark') + `<div class="grow2">${lined('3 things I learned', 1, 'leaf')}${lined('What I will try', 1, 'heart')}</div>` +
    lined('Best quote', 0.6, 'quote') + lined('Notes', 1.2, 'book'));

  // characters
  for (let p = 0; p < 2; p++) add(head('Character notes', `Who I <em>met</em>`, p === 0 ? 'chars' : '') + `<div class="cgrid">${Array.from({ length: 6 }, () => `<div class="ccard">${frow(field('Name'))}${frow(field('Book'))}<div class="chips">${['loved', 'hated', 'it\'s complicated'].map(box).join('')}</div>${lined('Why they stayed with me', 1)}</div>`).join('')}</div>`);

  // quotes
  for (let p = 0; p < 2; p++) add(head('Favourite quotes', `Words I want to <em>keep</em>`, p === 0 ? 'quotes' : '') + `<div class="qgrid">${Array.from({ length: 6 }, () => `<div class="qcard">${svg(P.quote, 22, 1.6)}<div class="ruled"></div>${frow(field('from'), field('p.', 0.3))}</div>`).join('')}</div>`);

  // favourite authors
  add(head('Favourite authors', 'Authors I <em>love</em>', 'authors') + table([['Author', '1.4fr'], ['Favourite book by them', '1.8fr'], ['Books read', '0.7fr'], ['Want to read next', '1.6fr']], 22));

  // dnf
  add(head('Did not finish', 'Books I <em>let go</em>', 'dnf') + table([['Title', '2fr'], ['Author', '1.3fr'], ['Stopped at', '0.8fr'], ['Why I stopped', '2.2fr'], ['Try again?', '84px', () => box('')]], 18));

  // tbr + wishlist
  add(head('To be read', 'My <em>TBR</em> pile', 'tbr') + table([['', '30px', () => box('')], ['Title', '2fr'], ['Author', '1.3fr'], ['Recommended by', '1.3fr'], ['Own it?', '70px', () => box('')]], 28));
  add(head('Wishlist', 'Books I <em>want</em>', '') + table([['', '30px', () => box('')], ['Title', '2fr'], ['Author', '1.3fr'], ['Release / where', '1.3fr'], ['Price', '70px']], 28));

  // seasonal tbr
  add(head('To be read', 'Seasonal <em>TBR</em>') + `<div class="seasons">${[['Spring', 'leaf'], ['Summer', 'spark'], ['Autumn', 'cup'], ['Winter', 'moon']].map(([t, ic]) => lined(t, 1, ic)).join('')}</div>`);
  // books to buy
  add(head('Shopping list', 'Books to <em>buy</em>', 'buy') + table([['', '30px', () => box('')], ['Title', '2fr'], ['Author', '1.3fr'], ['Format', '0.8fr'], ['Where', '1fr'], ['Price', '70px']], 26));
  // library
  add(head('Library tracker', 'Borrowed <em>books</em>', 'lib') + table([['Title', '2fr'], ['Library', '1.1fr'], ['Borrowed', '0.8fr'], ['Due', '0.8fr'], ['Returned', '74px', () => box('')]], 24));
  // audiobooks & podcasts
  add(head('Listening tracker', 'Audiobooks & <em>podcasts</em>') + table([['Title / episode', '2fr'], ['Narrator / host', '1.3fr'], ['Length', '0.7fr'], ['Finished', '0.8fr'], ['Rating', '108px', () => stars(5, 15)]], 24));

  // series
  add(head('Series tracker', 'Series I am <em>reading</em>', 'series') + `<div class="sgrid">${Array.from({ length: 8 }, () => `<div class="scard">${frow(field('Series'), field('Author', 0.8))}<div class="dots">${Array.from({ length: 10 }, (_, i) => `<i>${i + 1}</i>`).join('')}</div><div class="chips">${['reading', 'waiting for next', 'finished'].map(box).join('')}</div></div>`).join('')}</div>`);

  // book club
  for (let p = 0; p < 3; p++) add(head('Book club notes', `Meeting <em>notes</em>`, p === 0 ? 'club' : '') +
    frow(field('Book'), field('Date', 0.5)) + frow(field('Host / where'), field('Next book', 1)) +
    lined('Questions to ask', 1, 'quote') + `<div class="grow2">${lined('What others said', 1, 'heart')}${lined('What I said', 1, 'spark')}</div>` + lined('My rating after the talk', 0.5, 'star'));

  // top 10
  add(head('The best of my year', 'My top <em>10</em> books', 'top10') + `<div class="top">${Array.from({ length: 10 }, (_, i) => `<div class="tcard"><span class="tn">${i + 1}</span><div class="tf">${frow(field('Title'), field('Author', 0.7))}${frow(field('Why it made the list'))}</div></div>`).join('')}</div>`);

  // book of the year
  add(head('The best of my year', 'Book of <em>the year</em>') + `<div class="rtop"><div class="cover-box big"><span>draw or stick<br>the cover</span></div><div class="rfields">
      ${frow(field('Title'))}${frow(field('Author'))}${frow(field('Genre'), field('Read in', 0.6))}<div class="rate" style="align-items:flex-start">${stars(5, 26)}</div></div></div>` +
    lined('Why this book won', 1, 'star') + `<div class="grow2">${lined('A moment I will remember', 1, 'heart')}${lined('Who I would give it to', 1, 'book')}</div>` + lined('Runners-up', 0.6, 'spark'));

  // year in review
  add(head('Year in review', 'My reading <em>year</em>', 'wrap') + `<div class="stats">${['Books read', 'Pages read', 'Favourite genre', 'Most read author', 'Five-star books', 'Books I did not finish'].map((t) => `<div class="stat"><small>${t}</small><b></b></div>`).join('')}</div>` +
    `<div class="grow2">${lined('Best book', 0.5, 'star')}${lined('Biggest surprise', 0.5, 'spark')}</div><div class="grow2">${lined('Book that made me cry', 0.5, 'tear')}${lined('Favourite character', 0.5, 'heart')}</div>` +
    lined('Next year I want to…', 1, 'leaf'));

  // notes + thank you
  for (let p = 0; p < 2; p++) add(head('Notes', 'Notes & <em>lists</em>', p === 0 ? 'notes' : '') + lined('', 1));
  for (let p = 0; p < 2; p++) add(head('Notes', 'Dot <em>grid</em>') + `<div class="dotgrid"></div>`);
  add(cover(2), 'covers');
  add(cover(3));
  add(`<div class="thanks">${svg(P.moon, 46, 1.4)}<h2>Thank you for <em>reading with us</em></h2>
    <p>${process.env.BUNDLE ? 'Happy reading! Want to see your shelves fill up by themselves? Your bundle also has two book tracker spreadsheets that do the counting for you. The links are in START-HERE.pdf.' : 'Happy reading! If you want to see your shelves fill up by themselves, our book tracker spreadsheet does the counting for you.'}</p>
    <a href="${SHOP_URL}">Visit QuietWinsMoney on Etsy</a>
    <p class="small">For personal use. Please don't share or resell the files. Our own design and words; made by The QuietWins Studio.</p></div>`);
  return out;
}

function html(t, s) {
  const T = THEMES[t], S = SIZES[s];
  const W = S.w * 96 / 25.4, Hpx = S.h * 96 / 25.4, z = W / DW, DH = Hpx / z;
  const ps = pages();
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  @page{size:${S.w}mm ${S.h}mm;margin:0}
  :root{--paper:${T.paper};--ink:${T.ink};--muted:${T.muted};--line:${T.line};--acc:${T.accent};--soft:${T.soft};--box:${T.box};${T.spine.map((c, i) => `--sp${i}:${c}`).join(';')}}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:var(--paper)}
  body{font-family:Nunito,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{color:inherit;text-decoration:none}
  .page{width:${DW}px;height:${Math.floor(DH * 100) / 100 - 0.3}px;zoom:${z};padding:44px 48px 30px;display:flex;flex-direction:column;gap:12px;overflow:hidden;break-after:page;position:relative;background:var(--paper)}
  .page:last-child{break-after:auto}
  ${T.lux ? `.page{padding:54px 58px 40px}
  .page:before{content:'';position:absolute;inset:18px;border:1.2px solid var(--acc);pointer-events:none}
  .page:after{content:'';position:absolute;inset:23px;border:.6px solid var(--acc);opacity:.55;pointer-events:none}
  .pf{bottom:26px!important}
  .ph{border-bottom:1px solid var(--acc)}
  .ph h2{font-size:33px;letter-spacing:.2px}
  .kick{color:var(--acc);letter-spacing:3.6px}
  .lined,.card,.chal,.ccard,.qcard,.scard,.tcard,.quick,.tbl,.bc,.mo,.dotgrid,.cover-box{border-radius:4px!important}
  .th{letter-spacing:2px}` : ''}
  h1,h2{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.3px}
  em{font-style:italic;color:var(--acc)}
  .ph{display:flex;flex-direction:column;gap:2px;padding-bottom:6px;border-bottom:2px solid var(--line)}
  .ph h2{font-size:34px;line-height:1.05}
  .kick{font-size:11px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:var(--muted)}
  .ph.rv{flex-direction:row;justify-content:space-between;align-items:flex-end}
  .rate{display:flex;flex-direction:column;align-items:flex-end;gap:4px;color:var(--acc)}
  .sp-row{display:flex;gap:6px;align-items:center;font-size:11px;font-weight:700;color:var(--muted);letter-spacing:1px;text-transform:uppercase}
  .sp-row svg{color:var(--acc)}
  .row{display:inline-flex;gap:3px;align-items:center}
  .moods{gap:12px;color:var(--muted)}.mood{display:inline-flex;flex-direction:column;align-items:center;gap:1px}.mood small{font-size:9.5px;font-weight:700}
  .frow{display:flex;gap:16px;align-items:flex-end}
  .frow.end{align-items:center}
  .field{display:flex;align-items:flex-end;gap:8px;min-width:0}
  .field span{font-size:11.5px;font-weight:800;color:var(--muted);white-space:nowrap;letter-spacing:.3px}
  .field b{flex:1;border-bottom:1.4px solid var(--line);height:22px;display:flex;align-items:flex-end;padding-bottom:2px;overflow:hidden}
  .field .row{color:var(--acc)}
  .chips{display:flex;gap:14px;align-items:center;font-size:12px;font-weight:700;color:var(--muted);flex-wrap:wrap}
  .cb{display:inline-block;width:13px;height:13px;border:1.5px solid var(--acc);border-radius:4px;margin-right:5px;vertical-align:-2px}
  .hw{font-family:Caveat,cursive;font-weight:600;font-size:21px;color:var(--ink);text-decoration:none;line-height:1;padding-left:4px;white-space:nowrap}
  .td .hw{font-size:18px}
  .hwl{font-family:Caveat,cursive;font-weight:600;font-size:21px;line-height:28.4px;color:var(--ink);padding:0 2px;white-space:nowrap;position:relative;top:-3px}
  .cb.on{background:var(--acc)}
  .mood.on{color:var(--acc)}.mood.on small{color:var(--acc)}
  .lined{display:flex;flex-direction:column;min-height:56px;border:1.4px solid var(--line);border-radius:14px;padding:9px 14px 6px}
  .lt{display:flex;gap:6px;align-items:center;font-size:11.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--acc)}
  .ruled{flex:1;background:repeating-linear-gradient(transparent 0 27px,var(--line) 27px 28.4px);margin-top:4px}
  .grow2{display:flex;gap:14px;flex:1;min-height:0}.grow2>.lined{flex:1}
  .pf{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.6px;padding-top:4px}
  .pf a{display:inline-flex;gap:4px;align-items:center;color:var(--acc)}
  /* cover */
  .cv-top{font-size:13px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:var(--acc)}
  .page:has(.cover){padding:0!important;background-image:none!important}
  .page:has(.cover):before,.page:has(.cover):after{display:none}
  .cover{flex:1;display:flex;padding:26px;background:var(--soft);color:var(--ink)}
  .cv-in{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:46px 56px 34px;border:1.6px solid var(--acc);outline:.8px solid var(--acc);outline-offset:-8px;position:relative}
  .cv-in:before,.cv-in:after{content:'';position:absolute;width:60px;height:60px;border:1.6px solid var(--acc)}
  .cv-in:before{top:14px;left:14px;border-right:0;border-bottom:0}.cv-in:after{bottom:14px;right:14px;border-left:0;border-top:0}
  .orn{display:flex;align-items:center;gap:12px;color:var(--acc)}.orn b{width:70px;height:1.4px;background:var(--acc)}
  .cv-top .orn span,.cv-top span{font-size:13px;font-weight:800;letter-spacing:7px;text-transform:uppercase;color:var(--acc)}
  .cv-top .orn b{width:46px}
  .arch{position:relative;width:400px;height:350px;border:2px solid var(--acc);border-radius:200px 200px 6px 6px;outline:1px solid var(--acc);outline-offset:6px;display:flex;flex-direction:column;justify-content:flex-end;padding:0 34px 18px;gap:16px;background:linear-gradient(180deg,transparent 30%,rgba(255,255,255,.06))}
  .arch .moon{position:absolute;top:52px;left:50%;margin-left:-15px;color:var(--acc)}
  .arch .st1{position:absolute;top:86px;left:98px;color:var(--acc)}.arch .st2{position:absolute;top:70px;right:110px;color:var(--acc)}
  .shelf{display:flex;align-items:flex-end;gap:4px;height:96px;padding:0 8px;border-bottom:7px solid var(--acc);position:relative}
  .shelf i{width:26px;border:1.4px solid var(--acc);border-bottom:0;border-radius:4px 4px 0 0;position:relative}
  .shelf i:before,.shelf i:after{content:'';position:absolute;left:3px;right:3px;height:2px;background:var(--acc);opacity:.85}
  .shelf i:before{top:14%}.shelf i:after{top:22%}
  .plant{margin-left:auto;align-self:flex-end;display:flex;flex-direction:column;align-items:center;color:var(--acc)}
  .plant em{display:block;width:30px;height:26px;border:1.4px solid var(--acc);border-top-width:4px;border-radius:0 0 8px 8px;margin-top:-6px}
  .stack{display:flex;flex-direction:column;gap:3px;margin-right:10px}.stack i{display:block;width:64px;height:13px;border:1.4px solid var(--acc);border-radius:3px;background:var(--sp1)}
  .stack i:nth-child(2){width:56px;margin-left:5px;background:var(--sp3)}.stack i:before,.stack i:after{display:none}
  .cv-title{display:flex;flex-direction:column;align-items:center;line-height:1}
  .cv-title small{font-family:Fraunces,serif;font-weight:600;font-size:30px;letter-spacing:9px;text-transform:uppercase;color:var(--ink);margin-bottom:-2px}
  .cv-title h1{font-family:Fraunces,serif;font-style:italic;font-weight:600;font-size:118px;line-height:1.02;color:var(--acc);letter-spacing:-1px}
  .cv-sub{font-family:Fraunces,serif;font-style:italic;font-weight:600;font-size:20px;color:var(--muted)}
  .cv-fields{display:flex;flex-direction:column;align-items:center;gap:20px;width:100%}
  .belongs,.cv-year{display:flex;flex-direction:column;align-items:center;gap:6px;width:420px}
  .belongs span,.cv-year span{font-size:11.5px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:var(--muted)}
  .belongs b,.cv-year b{width:100%;border-bottom:1.4px solid var(--acc);height:28px}.cv-year{width:200px}
  .cv-foot{font-size:11px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:var(--muted)}
  .arch.a2{justify-content:flex-end;align-items:center;padding-bottom:26px}.arch.a3{justify-content:center;align-items:center;padding:0}
  .arch .stackart i{height:34px}
  .arch .openart{height:auto}.arch .openart .m1{top:-30px;right:-8px}
  .stackart{display:flex;flex-direction:column;align-items:center;gap:5px;padding-bottom:6px;border-bottom:7px solid var(--acc)}
  .stackart i{display:block;height:30px;border:1.6px solid var(--acc);border-radius:5px}
  .openart{position:relative;color:var(--acc);height:160px;display:grid;place-items:center}
  .openart span{position:absolute}.openart .m1{top:-6px;right:-30px}.openart .s1{top:10px;left:-30px}.openart .s2{bottom:30px;right:-44px}
  .cv3{background:var(--paper)}
  ${T.coverBg ? `.cover{background:${T.coverBg}!important;box-shadow:none!important;outline:0!important}
  .cover .cv-title small{color:${T.coverInk}}.cover .cv-sub,.cover .belongs span,.cover .cv-year span,.cover .cv-foot{color:${T.coverInk};opacity:.78}
  .cover .cv-title h1{color:#D2AE68;text-shadow:0 1.5px 0 #7E6128,0 0 18px rgba(210,174,104,.18)}
  .cover .arch{background:linear-gradient(180deg,rgba(255,255,255,.02),rgba(255,255,255,.07))}` : ''}
  .lead{font-size:13.5px;color:var(--muted);font-weight:600;margin-top:-4px}
  .c100{flex:1;display:flex;align-items:center}.c100 .cgr{width:100%}
  .cgr{display:grid;gap:8px}
  .cc{aspect-ratio:1;border:1.6px solid var(--acc);border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;color:var(--muted)}
  .cc.on{background:var(--sp1);color:var(--ink)}
  .chal{border:1.4px solid var(--line);border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:10px}
  .chal .cc{font-size:11px}
  .num.big{font-family:Fraunces,serif;font-size:17px}
  .bingo{flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);gap:8px}
  .bc{border:1.4px solid var(--line);border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;font-size:14px;font-weight:700;line-height:1.25}
  .bc.free{background:var(--soft);color:var(--acc);font-family:Fraunces,serif;font-size:18px}
  .bc.on{background:var(--soft);border-color:var(--acc);position:relative}
  .bc.on:after{content:'';position:absolute;inset:16%;border:3px solid var(--acc);border-radius:50%;opacity:.55}
  .seasons{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px}
  .dotgrid{flex:1;border:1.4px solid var(--line);border-radius:14px;background-image:radial-gradient(circle,var(--line) 1.7px,transparent 2px);background-size:24px 24px;background-position:center}
  .cover-box.big{width:190px;height:262px}
  .shelfart{display:flex;align-items:flex-end;gap:5px;height:150px;padding:0 14px;border-bottom:7px solid var(--acc);border-radius:2px}
  .shelfart i{width:26px;border:1.6px solid var(--acc);border-bottom:0;border-radius:5px 5px 0 0;transform-origin:bottom left}
  /* contents */
  .two{display:grid;grid-template-columns:1.05fr 1fr;gap:26px;flex:1}
  .toc{display:flex;flex-direction:column;justify-content:space-between}
  .toc a{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;padding:4px 2px;border-bottom:1px solid var(--line)}
  .toc a i{flex:1}.toc a svg{color:var(--acc)}
  .how{display:flex;flex-direction:column;gap:10px}
  .card{border:1.4px solid var(--line);border-radius:14px;padding:10px 14px}.card b{font-size:14px;color:var(--acc)}.card p{font-size:13px;line-height:1.4;margin-top:2px}
  .key{border-radius:14px;background:var(--soft);padding:12px 14px;display:flex;flex-direction:column;gap:8px}
  .krow{display:flex;gap:10px;align-items:center;font-size:12px;color:var(--muted);font-weight:700}.krow .row{color:var(--acc)}
  .tip{font-size:12px;color:var(--muted);line-height:1.45;margin-top:auto}
  /* months */
  .months{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;flex:1.6}
  .mo{border:1.4px solid var(--line);border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;justify-content:space-around}
  .mn{font-family:Fraunces,serif;font-size:17px;color:var(--acc)}
  .mline{display:flex;gap:6px;align-items:flex-end;font-size:10.5px;font-weight:800;color:var(--muted)}.mline b{flex:1;border-bottom:1.2px solid var(--line);height:18px}
  /* shelf */
  .shelves{flex:1;display:flex;flex-direction:column;gap:12px}
  .srow{flex:1;display:flex;align-items:flex-end;gap:8px;padding:0 10px;border-bottom:8px solid var(--line);border-radius:2px}
  .sp{flex:1;border:1.6px solid var(--acc);border-bottom:0;border-radius:6px 6px 0 0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}
  .sp span{font-size:11px;font-weight:800;color:var(--muted)}
  /* tables */
  .tbl{flex:1;display:grid;border:1.4px solid var(--line);border-radius:12px;overflow:hidden}
  .th{font-size:10.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--acc);padding:8px 8px;background:var(--soft);border-bottom:1.4px solid var(--line)}
  .td{border-bottom:1px solid var(--line);border-right:1px solid var(--line);display:flex;align-items:center;padding:0 8px;color:var(--acc)}
  .td:nth-last-child(-n+0){border-bottom:0}
  .num{font-size:11px;font-weight:800;color:var(--muted)}.pg{font-size:11px;font-weight:700;color:var(--muted)}
  /* review */
  .rtop{display:flex;gap:18px}
  .cover-box{width:150px;height:208px;flex:none;border:1.6px dashed var(--acc);border-radius:10px;display:grid;place-items:center;text-align:center;font-size:11px;font-weight:700;color:var(--muted);background:var(--soft)}
  .rfields{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:6px}
  /* quick */
  .qwrap{flex:1;display:flex;flex-direction:column;gap:16px}
  .quick{flex:1;border:1.4px solid var(--line);border-radius:16px;padding:12px 16px;display:flex;flex-direction:column;gap:8px}
  .qh{display:flex;gap:14px;align-items:center;color:var(--acc)}.qh b{font-family:Fraunces,serif;font-size:19px;font-weight:600;margin-right:auto}
  .quick .lined{border:0;padding:0}
  /* grids */
  .cgrid,.qgrid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:12px}
  .ccard,.qcard{border:1.4px solid var(--line);border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:7px;min-height:0}
  .ccard .lined{border:0;padding:0;min-height:0}.qcard svg{color:var(--acc)}
  .sgrid{flex:1;display:grid;grid-template-rows:repeat(8,1fr);gap:9px}
  .scard{border:1.4px solid var(--line);border-radius:12px;padding:8px 14px;display:flex;flex-direction:column;justify-content:space-around;gap:4px}
  .dots{display:flex;gap:8px}.dots i{width:26px;height:26px;border-radius:50%;border:1.5px solid var(--acc);display:grid;place-items:center;font-style:normal;font-size:10px;font-weight:800;color:var(--muted)}
  .top{flex:1;display:grid;grid-template-rows:repeat(10,1fr);gap:8px}
  .tcard{display:flex;gap:14px;align-items:center;border:1.4px solid var(--line);border-radius:12px;padding:4px 14px}
  .tn{font-family:Fraunces,serif;font-size:28px;color:var(--acc);width:34px;text-align:center}.tf{flex:1;display:flex;flex-direction:column;gap:2px}
  .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .stat{border:1.4px solid var(--line);border-radius:12px;padding:8px 12px;height:74px;display:flex;flex-direction:column}
  .stat small{font-size:10.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--muted)}.stat b{flex:1}
  .thanks{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;color:var(--acc)}
  .thanks h2{font-size:40px;color:var(--ink)}.thanks p{font-size:16px;line-height:1.5;color:var(--ink);max-width:500px}
  .thanks a{padding:12px 26px;border-radius:99px;background:var(--acc);color:var(--paper);font-weight:800;font-size:15px}
  .thanks .small{font-size:11.5px;color:var(--muted)}
  ${T.coverBg ? (() => { const c = (r) => `url("data:image/svg+xml,${encodeURIComponent(CORNER.replace(/GOLD/g, T.accent)).replace(/'/g, '%27')}")`;
    return `.page{background-color:var(--paper);background-image:${[0, 1, 2, 3].map(c).join(',')};background-repeat:no-repeat;background-size:46px;background-position:10px 10px,right 10px top 10px,left 10px bottom 10px,right 10px bottom 10px}
  .page:nth-child(n){}
  .ph{background:${T.coverBg};margin:0 -8px;padding:14px 22px 13px;border:0;border-bottom:3px solid var(--acc);border-radius:3px}
  .ph h2{color:${T.coverInk}}.ph .kick{color:var(--acc)}.ph em{color:var(--acc)}
  .ph .rate{color:var(--acc)}.ph .sp-row{color:${T.coverInk};opacity:.85}
  .th{background:${T.coverBg};color:${T.coverInk};border-bottom:2px solid var(--acc)}
  .lined,.card,.chal,.ccard,.qcard,.scard,.tcard,.quick,.mo{background:var(--soft);border-color:var(--box)}
  .lt{color:${T.ink}}.lt svg{color:var(--acc)}
  .cover{border-radius:0!important}
  .toc a svg{color:var(--acc)}.key{background:var(--box)}`; })() : ''}
  </style></head><body>${ps.map((p, i) => `<section class="page"${p.id && !p.body.includes(`id="${p.id}"`) ? ` id="${p.id}"` : ''}>${p.body}${i && !p.body.includes('class="cover cv') ? foot(i + 1) : ''}</section>`).join('')}</body></html>`;
}

const args = process.argv.slice(2);
const list = args.length ? [[args[0], args[1] || 'letter']] : BUILDS;
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [t, s] of list) {
  const tmp = OUT + `_${t}-${s}.html`;
  writeFileSync(tmp, html(t, s));
  await page.goto('file://' + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: OUT + fileName(t, s), preferCSSPageSize: true, printBackground: true });
  rmSync(tmp);
  console.log('  ', fileName(t, s));
}
await browser.close();
