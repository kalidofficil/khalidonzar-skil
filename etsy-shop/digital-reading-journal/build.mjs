// QuietWins Reading Journal: a hyperlinked, undated digital reading journal and book tracker for GoodNotes,
// Notability and other PDF apps. Landscape "open book" spreads drawn in HTML/CSS and printed to PDF by Chromium,
// which keeps every <a href="#id"> as a working link inside the PDF.
//
//   node build.mjs          all 5 colours -> dist/*.pdf
//   node build.mjs blush    one colour (fast preview)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const FONT_DIR = HERE + '../adhd-budget-app/src/fonts/';
const MERGE = HERE + '../adhd-digital-planner-2027/merge_layers.py';
const BUNDLE = !!process.env.BUNDLE; // the Reading Bundle edition: the last page points to the trackers in the same bundle
const OUT = process.env.BUNDLE ? process.env.BUNDLE + '/' : HERE + 'dist/';
mkdirSync(OUT, { recursive: true });

export const SHOP_URL = 'https://www.etsy.com/shop/QuietWinsMoney';
export const BOOKS = 100;
const PW = 1366, PH = 1024; // iPad landscape, 4:3
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FONT_DIR + f).toString('base64')}) format('woff2')`;
const FONTS = `
@font-face{font-family:Nunito;font-weight:400;src:${woff('nunito-latin-400-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:600;src:${woff('nunito-latin-600-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:700;src:${woff('nunito-latin-700-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}`;

// Same 5 colours as the QuietWins Planner, so the shop looks like one family.
export const THEMES = {
  blush:     { name: 'Blush',      dark: false, deskDark: false, desk: '#F2D5E0', paper: '#FFF9FB', ink: '#3E1F2F', muted: '#9A7486', line: '#F0DCE4', accent: '#C2668D', soft: '#F8E3EB', soft2: '#FDF2F6', warm: '#F3CBD8' },
  rose:      { name: 'Rose',       dark: false, deskDark: false, desk: '#E3A3BB', paper: '#FFF8FA', ink: '#3E1F2F', muted: '#94707F', line: '#EFD8E1', accent: '#B24B79', soft: '#F6DDE7', soft2: '#FCF0F4', warm: '#EFC6D4' },
  berry:     { name: 'Berry',      dark: false, deskDark: true,  desk: '#9C3F6C', paper: '#FFF8FA', ink: '#3A1A2C', muted: '#8F6C7D', line: '#ECD6E0', accent: '#8E2F5E', soft: '#F3DCE6', soft2: '#FBEFF4', warm: '#EBC5D3' },
  plum:      { name: 'Plum',       dark: false, deskDark: true,  desk: '#4E1A3B', paper: '#FFF7FA', ink: '#3A1730', muted: '#8C6A7C', line: '#ECD7E0', accent: '#6E2350', soft: '#F2DDE7', soft2: '#FBF0F5', warm: '#F0BFD0' },
  plumnight: { name: 'Plum Night', dark: true,  deskDark: true,  desk: '#250C1E', paper: '#38152F', ink: '#F8E8EF', muted: '#CBA6B8', line: '#5A2B4C', accent: '#F2A7C2', soft: '#4B1E40', soft2: '#421A39', warm: '#5E2A4E' },
  // Dark Edition only (a separate listing): three more night colours.
  midnight:  { name: 'Midnight Ink', dark: true, deskDark: true, desk: '#0D1322', paper: '#1A2236', ink: '#EEF1F8', muted: '#A8B1C9', line: '#2F3B58', accent: '#E8C47E', soft: '#263049', soft2: '#212A41', warm: '#35415F',
               edge: '#4D5B7C', dot: '#3E4B6A', mid: '#8E9CC2', pale: '#CBD3EA', f3: '#3B4972', f5: '#2C3757', shadow: '#05080F', plank: '#2F3B58', plankSh: '#090E1A', navInk: '#DCE2F2', cvink: '#F3D9A6' },
  forest:    { name: 'Forest Night', dark: true, deskDark: true, desk: '#0E1913', paper: '#1B2A22', ink: '#EEF4EF', muted: '#A9BEB0', line: '#2F4438', accent: '#B5DBA5', soft: '#25382D', soft2: '#203228', warm: '#33493C',
               edge: '#4C6756', dot: '#3E5747', mid: '#88AA94', pale: '#D0E3D4', f3: '#3C5747', f5: '#2D4337', shadow: '#060F0A', plank: '#2F4438', plankSh: '#09130E', navInk: '#DCEBDF', cvink: '#D9EFCF' },
  espresso:  { name: 'Espresso', dark: true, deskDark: true, desk: '#1A110D', paper: '#2A1E18', ink: '#F6EDE5', muted: '#C4AF9F', line: '#473529', accent: '#E6AA6E', soft: '#38291F', soft2: '#31241C', warm: '#4A372B',
               edge: '#6B5243', dot: '#584337', mid: '#B48D71', pale: '#E7D4C4', f3: '#5A4233', f5: '#46332A', shadow: '#0B0705', plank: '#473529', plankSh: '#100A07', navInk: '#EFE0D3', cvink: '#F2CFA8' }
};
// Plum Night's values for the dark-only details; the light themes never read them.
const DARK_DEFAULTS = { edge: '#7a4a6c', dot: '#6a3a5c', mid: '#B9789A', pale: '#E6C3D3', f3: '#6B3159', f5: '#55223F', shadow: '#16060f', plank: '#5A2B4C', plankSh: '#2a0f22', navInk: '#F6DDE8' };
for (const t of Object.values(THEMES)) for (const [k, v] of Object.entries(DARK_DEFAULTS)) t[k] ??= v;
export const ORIGINAL = ['blush', 'rose', 'berry', 'plum', 'plumnight'];      // the 5-colour listing
export const DARK_EDITION = ['plumnight', 'midnight', 'forest', 'espresso'];  // the Dark Edition listing
export const fileName = (k) => `QuietWins-Reading-Journal-${THEMES[k].name.replace(/\s+/g, '-')}.pdf`;

// ---------- tiny UI kit ----------
const icon = (p, size = 18, sw = 1.8) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  book: '<path d="M4 5.5A2 2 0 0 1 6 3.5h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20.5V5.5M8 7.5h7"/>',
  open: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5zM12 6.5v13"/>',
  shelf: '<path d="M3 20.5h18"/><rect x="4.5" y="6" width="3.5" height="14.5" rx=".8"/><rect x="9" y="3.5" width="3.5" height="17" rx=".8"/><path d="m14.5 6.8 3.3-.9 3 13.7-3.4.9z"/>',
  year: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="17.5" r="1"/>',
  star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  quote: '<path d="M10 7.5H6.5A1.5 1.5 0 0 0 5 9v3.5h4V16c0 1-1 2-2.5 2M19 7.5h-3.5A1.5 1.5 0 0 0 14 9v3.5h4V16c0 1-1 2-2.5 2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  note: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 15h6"/>',
  chat: '<path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  cart: '<path d="M3.5 4.5h2l2.2 10.5h10l2-7.5H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sparkle: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>',
  pepper: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.6 3-5.6 3.6-9.5 2.4 1.5 3.9 4 3.9 6.3 1-.9 1.6-2.2 1.6-3.6 2.5 2 3.9 4.5 3.9 6.8 0 3.4-2.6 6-6.5 6z"/>',
  headphones: '<path d="M4.5 16v-3a7.5 7.5 0 0 1 15 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>',
  tablet: '<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M10.5 18h3"/>',
  cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.5 1 2.5M11.5 3.5c0 1 1 1.5 1 2.5"/>',
  glasses: '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14c1-1 3-1 4 0M3 14l1-6M21 14l-1-6"/>',
  bookmark: '<path d="M7 3.5h10v17l-5-4-5 4z"/>',
  library: '<path d="M3.5 9 12 4l8.5 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3.5 20h17"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  sprout: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 13c0-3-2.3-5-5.5-5 0 3 2.3 5 5.5 5z"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17.5 5-4.5 4 3.5 3-2.5 4 3.5"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.9-1 1.4-2.1-.6-1.2.1-2.4 1.5-2.4h2A3.6 3.6 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.8" r="1"/>',
  bolt: '<path d="M13 3.5 5.5 13h6l-1 7.5L18 11h-6z"/>',
  jar: '<path d="M7.5 3.5h9M8 3.5v3l-2 2.5v10a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V9l-2-2.5v-3"/><path d="M9 13h6M9 16.5h4"/>'
};
const a = (href, inner, cls = '', st = '') => `<a href="#${href}" class="${cls}" style="${st}">${inner}</a>`;
const kicker = (t) => `<div class="kick">${t}</div>`;
const h1 = (t, sub = '') => `<div class="h1">${t}</div>${sub ? `<div class="sub">${sub}</div>` : ''}`;
const box = (label, body, st = '', ic = '') => `<div class="box" style="${st}">${label ? `<div class="bl">${ic ? icon(I[ic], 15, 2) : ''}${label}</div>` : ''}${body}</div>`;
const lines = (h, g = 32) => `<div class="ln" style="height:${h}px;background-size:100% ${g}px"></div>`;
const dots = (h) => `<div class="dots" style="height:${h}px"></div>`;
const checks = (n, g = 32) => `<div class="cks">${Array.from({ length: n }, () => `<div class="ck" style="height:${g}px"><i></i></div>`).join('')}</div>`;
const field = (label, st = '') => `<div class="fld" style="${st}"><span>${label}</span></div>`;
const row = (...cols) => `<div class="row">${cols.join('')}</div>`;
const col = (flex, html) => `<div style="flex:${flex};min-width:0;display:flex;flex-direction:column;gap:12px">${html}</div>`;
const tbl = (cols, n, widths = [], cls = '') => `<table class="tbl ${cls}"><tr>${cols.map((c, i) => `<th${widths[i] ? ` style="width:${widths[i]}"` : ''}>${c}</th>`).join('')}</tr>${`<tr>${'<td></td>'.repeat(cols.length)}</tr>`.repeat(n)}</table>`;
const chips = (words, cls = 'cp') => `<div class="cps">${words.map((w) => `<span class="${cls}">${w}</span>`).join('')}</div>`;
const stars = (n = 5, s = 30) => `<span class="stars">${Array.from({ length: n }, () => icon(I.star, s, 1.6)).join('')}</span>`;
const peppers = (n = 5, s = 26) => `<span class="stars">${Array.from({ length: n }, () => icon(I.pepper, s, 1.6)).join('')}</span>`;

// ---------- the spread frame ----------
const NAV = [['index', 'home', 'Start'], ['year', 'year', 'My year'], ['shelf1', 'shelf', 'Bookshelf'], ['q-1', 'bolt', 'Quick log'], ['tbr', 'list', 'TBR'], ['challenge', 'trophy', 'Challenge'], ['quotes', 'quote', 'Quotes'], ['wrap', 'star', 'Wrap-up'], ['notes', 'note', 'Notes']];
function spread({ id, tab = -1, nav = '', left, right, kind = '' }) {
  const tabs = Array.from({ length: 12 }, (_, i) => a(`m-${i + 1}`, `<span>${String(i + 1).padStart(2, '0')}</span>`, 'tab' + (i === tab ? ' on' : ''))).join('');
  const navItems = NAV.map(([h, ic, t]) => a(h, `${icon(I[ic], 16, 2)}<span>${t}</span>`, 'nv' + (nav === h ? ' on' : ''))).join('');
  return `<section class="pg" id="${id}" data-k="${tab}|${nav}|${kind}"${kind ? ' data-s="1"' : ''}>
    <div class="nav">${a('cover', `<span class="brandmark">${icon(I.open, 18, 2.1)}</span>`, 'nvlogo')}${navItems}<div class="nvsp"></div><span class="ed">Reading Journal</span></div>
    <div class="book"><div class="page l">${left}</div><div class="spine"></div><div class="page r">${right}</div></div>
    <div class="tabs"><div class="tabh">Month</div>${tabs}</div>
  </section>`;
}
const ghost = (k, t, sub = '') => `<div style="visibility:hidden;display:flex;flex-direction:column;gap:12px">${kicker(k)}${h1(t, sub)}</div>`;
const ghostHead = `<div class="mh" style="visibility:hidden"><div><div class="kick">x</div><div class="h1">x</div></div><div class="mnav"><span class="pill">x</span></div></div><div class="sub" style="visibility:hidden">x</div>`;
const head = (k, title, links = '', cls = '') => `<div class="mh ${cls}"><div>${kicker(k)}<div class="h1">${title}</div></div><div class="mnav">${links}</div></div>`;

// ---------- pages ----------
function cover(T) {
  return `<section class="pg cover" id="cover">
    <div class="cv"><div class="cvband"></div>
      <div class="cvin">
        <div class="cvk">${icon(I.open, 22, 2.2)} QuietWins</div>
        <div class="cvt">My Reading<br>Journal</div>
        <div class="cvs">Book tracker · reviews · TBR · reading challenge</div>
        <div class="cvown"><span>This journal belongs to</span><i></i></div>
        ${a('index', `Open my journal ${icon(I.right, 20, 2.4)}`, 'cvbtn')}
      </div>
      <div class="cvbooks">${coverBooks(T)}</div>
      <div class="cvfoot">Undated · ${T.name}</div>
    </div></section>`;
}
function coverBooks(T) {
  const c = T.dark ? [T.accent, T.warm, T.mid, T.soft, T.pale] : ['rgba(255,255,255,.92)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,.75)', 'rgba(255,255,255,.4)', 'rgba(255,255,255,.65)'];
  const hs = [230, 290, 262, 214, 276, 246];
  return hs.map((h, i) => `<i style="height:${h}px;background:${c[i % c.length]};${i === 3 ? 'transform:rotate(9deg) translateX(8px);transform-origin:bottom left' : ''}"></i>`).join('') + `<span class="cvplant">${plant(T, 150)}</span>`;
}

const plant = (T, s = 90) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M30 62h40l-5 32H35z" fill="${T.dark ? T.accent : T.accent}"/><path d="M50 62C48 40 30 30 18 32c2 14 14 26 32 30zM50 62c2-24 18-36 32-34-2 16-14 30-32 34zM50 62c-1-22 4-40 0-52-8 14-8 34 0 52z" fill="${T.dark ? '#7FA58C' : '#8DB59A'}"/></svg>`;
const mug = (T, s = 70) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 40h52v30a20 20 0 0 1-20 20H38a20 20 0 0 1-20-20z" fill="${T.accent}"/><path d="M70 48h6a11 11 0 0 1 0 22h-6" fill="none" stroke="${T.accent}" stroke-width="7"/><path d="M34 12c-4 6 4 10 0 18M48 10c-4 6 4 10 0 18" fill="none" stroke="${T.muted}" stroke-width="4" stroke-linecap="round"/></svg>`;
const stack = (T, s = 90) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="8" y="74" width="84" height="16" rx="3" fill="${T.accent}"/><rect x="14" y="58" width="72" height="16" rx="3" fill="${T.warm}"/><rect x="10" y="42" width="78" height="16" rx="3" fill="${T.dark ? T.mid : T.muted}"/><path d="M20 80h60M24 64h50M20 48h56" stroke="${T.paper}" stroke-width="2" opacity=".6"/></svg>`;
const candle = (T, s = 80) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="34" y="44" width="32" height="48" rx="4" fill="${T.warm}"/><path d="M50 14c8 10 8 18 0 24-8-6-8-14 0-24z" fill="#F2B45A"/><path d="M50 38v6" stroke="${T.ink}" stroke-width="3"/></svg>`;

function index(T) {
  const left = `${kicker('Start here')}${h1('Hi, reader.<br>This journal is yours.')}
    <div class="lead">Log every book in a few taps. Write as much or as little as you like. Nothing breaks if you skip a page.</div>
    <div class="steps">
      ${[['Fill a spine on your shelf', 'Write the title on a spine, then tap it. Each spine opens its own review page.'],
         ['Log the month', 'The tabs on the right open each month: books finished, pages per day, book of the month.'],
         ['Keep the lists going', 'TBR, wishlist, library loans, series, quotes and a 50-book challenge are one tap away.']]
         .map(([t, d], i) => `<div class="step"><span class="num">${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}
    </div>
    <div class="decorow">${stack(T, 92)}${mug(T, 74)}${plant(T, 100)}${candle(T, 80)}</div>
    ${box('Inside your journal', `<div class="list">${['200 books: 100 full reviews + 100 quick reviews', '12 undated monthly logs and a year at a glance', 'TBR, wishlist, library loans, DNF and reread lists', 'A moodboard page for every reviewed book', '5 challenges, bingo, series, quotes, wrap-up, stickers'].map((t) => `<div class="li">${icon(I.check, 16, 2.4)}${t}</div>`).join('')}</div>`, '', 'gift')}`;
  const J = [['year', 'year', 'My reading year', 'Goals, books by month, reading days'], ['shelf1', 'shelf', 'Bookshelf', 'Books 1 to 50'], ['shelf2', 'shelf', 'Bookshelf 2', 'Books 51 to 100'], ['q-1', 'bolt', 'Quick log', 'Books 101 to 200'], ['mb-1', 'image', 'Moodboards', 'One for every book'],
    ['tbr', 'list', 'TBR', 'To be read, 40 lines'], ['wish', 'cart', 'Wishlist & library', 'Books to buy, loans due'], ['challenge', 'trophy', 'Reading challenge', '50 prompts'], ['goals', 'sparkle', 'Goals & bingo', '10 · 25 · 50 · 100 books'], ['classics', 'library', 'Classics & tropes', '2 more challenges'],
    ['series', 'book', 'Series & genres', 'Track every series'], ['authors', 'heart', 'Authors & DNF', 'Favourites, rereads, DNF'], ['quotes', 'quote', 'Favourite quotes', '2 spreads'],
    ['club', 'chat', 'Book club', 'Meeting notes'], ['wrap', 'star', 'Year wrap-up', 'Your year in books'], ['stickers', 'sparkle', 'Stickers', 'Copy and paste'],
    ['notes', 'note', 'Notes', 'Lined and dot'], ['more', 'gift', 'More from QuietWins', 'Spreadsheet version']];
  const right = `${kicker('Jump to')}
    <div class="jg">${J.map(([h, ic, t, d]) => a(h, `<span class="tki2">${icon(I[ic], 18, 2)}</span><div><b>${t}</b><small>${d}</small></div>`, 'tkr')).join('')}</div>
    <div class="bl2">Months</div>
    <div class="chips">${Array.from({ length: 12 }, (_, i) => a(`m-${i + 1}`, `Month ${i + 1}`, 'chip')).join('')}</div>`;
  return spread({ id: 'index', nav: 'index', left, right });
}

function year(T) {
  const left = `${kicker('My reading year')}${h1('Year: ________')}
    ${row(field('Books goal', 'flex:1'), field('Pages goal', 'flex:1'), field('Word for my reading year', 'flex:1.6'))}
    ${box('Colour a book for every book you finish', `<div class="b100">${Array.from({ length: 100 }, (_, k) => `<i><b>${k + 1}</b></i>`).join('')}</div>`, '', 'book')}
    ${box('Books by month · colour one block per book', `<div class="bym">${Array.from({ length: 12 }, (_, m) => `<div><span>${'<i></i>'.repeat(10)}</span><b>${m + 1}</b></div>`).join('')}</div>`, 'flex:1', 'year')}`;
  const pix = `<div class="pix"><b></b>${Array.from({ length: 12 }, (_, m) => `<b>${m + 1}</b>`).join('')}${Array.from({ length: 31 }, (_, r) => `<b>${r + 1}</b>${'<i></i>'.repeat(12)}`).join('')}</div>`;
  const right = `${kicker('Reading days')}${h1('One square a day', 'Colour each day by how much you read.')}
    <div class="key">${['1–20 pages', '21–50 pages', '51+ pages', 'Finished a book'].map((t, i) => `<span><i class="k${i}"></i>${t}</span>`).join('')}</div>${pix}`;
  return spread({ id: 'year', nav: 'year', left, right });
}

// Bookshelf: 8 shelves of 13 slots; slots 1-100 are linked spines, the rest are little decorations.
const SLOTS = 13;
function shelfRow(T, start, decorAt) {
  const hs = [0.86, 1, 0.92, 0.8, 0.97, 0.88, 1, 0.84, 0.95, 0.9, 0.82, 0.98, 0.9];
  const fills = T.dark ? [T.soft, T.warm, T.f3, T.soft2, T.f5] : [T.soft, T.warm, T.soft2, '#fff', T.soft];
  let html = '';
  for (let s = 0; s < SLOTS; s++) {
    const n = start + s;
    if (n > BOOKS || s === decorAt) {
      const deco = [plant(T, 86), mug(T, 64), stack(T, 80), candle(T, 74)][(start + s) % 4];
      html += `<span class="deco">${deco}</span>`;
      continue;
    }
    html += a(`b-${n}`, `<em></em><em></em><span>${n}</span>`, 'sp', `height:${Math.round(hs[(n * 7) % 13] * 100)}%;background:${fills[n % fills.length]}`);
  }
  return `<div class="shelf">${html}</div><div class="plank"></div>`;
}
function shelves(T) {
  // 4 shelves per spread side... we lay out 2 shelves per page, 4 pages total.
  let n = 1; const pages = [];
  for (let p = 0; p < 4; p++) {
    let html = '';
    for (let r = 0; r < 2; r++) {
      const remaining = BOOKS - n + 1;
      const decorAt = remaining > SLOTS ? ((p * 2 + r) % 2 ? SLOTS - 1 : -1) : -1;
      html += shelfRow(T, n, decorAt);
      n += decorAt >= 0 ? SLOTS - 1 : SLOTS;
    }
    pages.push(html);
  }
  const first = (p) => { const m = pages[p].match(/href="#b-(\d+)"/g) || []; const ns = m.map((x) => +x.replace(/\D/g, '')); return [Math.min(...ns), Math.max(...ns)]; };
  const r1 = first(0), r2 = first(1), r3 = first(2), r4 = first(3);
  return [
    spread({ id: 'shelf1', nav: 'shelf1', left: `${head('Bookshelf', 'My shelf', a('shelf2', `Shelf 2 ${icon(I.right, 16, 2.4)}`, 'pill'))}<div class="sub">Write a title on a spine, then tap it to open its review. Books ${r1[0]}–${r2[1]}.</div>${pages[0]}`, right: `<div class="mh" style="visibility:hidden"><div>${kicker('x')}<div class="h1">x</div></div></div><div class="sub">Tip: colour the spines by genre, or by your rating.</div>${pages[1]}` }),
    spread({ id: 'shelf2', nav: 'shelf1', left: `${head('Bookshelf', 'My shelf · 2', a('shelf1', `${icon(I.left, 16, 2.4)} Shelf 1`, 'pill'))}<div class="sub">Books ${r3[0]}–${r4[1]}. Need more? Duplicate this spread in your app.</div>${pages[2]}`, right: `<div class="mh" style="visibility:hidden"><div>${kicker('x')}<div class="h1">x</div></div></div><div class="sub">Tip: duplicate a spread when you run out of spines.</div>${pages[3]}${a('q-1', `${icon(I.bolt, 16, 2)} Books 101–200 live in the Quick log ${icon(I.right, 16, 2.4)}`, 'pill', 'align-self:flex-end;margin-top:auto')}` })
  ];
}
const shelfOf = (n) => (n <= 50 ? 'shelf1' : 'shelf2');

function review(T, n) {
  const nav = `${a(shelfOf(n), `${icon(I.shelf, 16, 2)} Shelf`, 'pill')}${a(`mb-${n}`, `${icon(I.image, 16, 2)} Moodboard`, 'pill')}${n > 1 ? a(`b-${n - 1}`, icon(I.left, 18, 2.4), 'arr') : ''}${n < BOOKS ? a(`b-${n + 1}`, icon(I.right, 18, 2.4), 'arr') : ''}`;
  const left = `${head(`Book ${n} of ${BOOKS}`, 'Book review', nav, 'var')}
    <div class="row">
      <div class="cvbox"><span>${icon(I.book, 30, 1.6)}<br>Draw or paste<br>the cover</span></div>
      ${col(1, `${field('Title')}${field('Author')}${row(field('Genre', 'flex:1.3'), field('Pages', 'flex:.7'))}${row(field('Series', 'flex:1.3'), field('Book #', 'flex:.7'))}${row(field('Started', 'flex:1'), field('Finished', 'flex:1'))}`)}
    </div>
    ${row(box('My rating', `${stars(5, 34)}<div class="tiny">Colour half a star for halves</div>`, 'flex:1.15', 'star'), box('Spice level', peppers(5, 30), 'flex:1', 'pepper'))}
    ${box('How I read it', chips(['Print', 'Ebook', 'Audiobook', 'Library', 'My own', 'Borrowed']), '', 'open')}
    ${box('The mood · circle any', chips(['Cozy', 'Funny', 'Dark', 'Sad', 'Hopeful', 'Tense', 'Romantic', 'Mysterious', 'Adventurous', 'Slow', 'Fast-paced', 'Thoughtful']), '', 'heart')}
    ${box('Tropes & tags', lines(96), 'flex:1', 'sparkle')}`;
  const right = `${box('In one sentence', lines(64), '', 'chat')}
    ${box('My thoughts', lines(258), '', 'note')}
    ${row(box('Favourite quote', lines(128), 'flex:1', 'quote'), box('Favourite character', lines(128), 'flex:1', 'heart'))}
    ${row(box('Recommend it?', chips(['Yes!', 'Maybe', 'No']), 'flex:1', 'check'), box('Reread it?', chips(['Yes', 'Maybe', 'No']), 'flex:1', 'bookmark'))}
    ${box('Read next · similar books', lines(64), 'flex:1', 'list')}`;
  return spread({ id: `b-${n}`, nav: 'shelf1', left, right, kind: 'review' });
}

function month(T, m) {
  const nav = `${m > 1 ? a(`m-${m - 1}`, icon(I.left, 18, 2.4), 'arr') : ''}${m < 12 ? a(`m-${m + 1}`, icon(I.right, 18, 2.4), 'arr') : ''}`;
  const left = `${head(`Reading month ${m}`, 'Month: ____________', nav)}
    ${box('Books I finished', tbl(['#', 'Title', 'Author', 'Pages', 'Rating'], 10, ['6%', '38%', '28%', '11%', '17%']), '', 'book')}
    ${box('Pages read each day', `<div class="ppd">${Array.from({ length: 31 }, (_, k) => `<i><b>${k + 1}</b></i>`).join('')}</div>`, 'flex:1', 'year')}`;
  const right = `<div class="stat4">${['Books', 'Pages', 'Hours', 'Audiobooks'].map((t) => `<div><span></span><b>${t}</b></div>`).join('')}</div>
    ${box('Currently reading', Array.from({ length: 3 }, () => `<div class="cr"><div class="fld" style="flex:1"><span></span></div><div class="prog">${'<i></i>'.repeat(10)}</div></div>`).join(''), '', 'open')}
    ${row(box('Book of the month', `<div class="row"><div class="cvbox sm"></div>${col(1, lines(160))}</div>`, 'flex:1.25', 'trophy'), box('Up next', checks(5, 34), 'flex:1', 'list'))}
    ${box('Month notes', lines(288), 'flex:1', 'note')}`;
  return spread({ id: `m-${m}`, tab: m - 1, left, right });
}

const PROMPTS = ['A book you have owned for over a year', 'A book under 250 pages', 'A book over 500 pages', 'A book set somewhere you want to visit', 'A debut novel',
  'A book with a colour in the title', 'A book a friend recommended', 'A book from the library', 'An audiobook', 'A book you can finish in one weekend',
  'A classic you never read', 'A book in translation', 'A book with a map inside', 'A book set in winter', 'A book set in summer',
  'A book with a one-word title', 'A memoir or biography', 'A book about food or cooking', 'A mystery', 'A book with a dragon, ghost or witch',
  'A book that makes you laugh', 'A book you picked for its cover', 'An author from another country', 'A book from the year you were born', 'A reread of an old favourite',
  'An animal on the cover', 'A book set in a school', 'A number in the title', 'A book that became a film or show', 'A poetry collection',
  'A genre you never read', 'A love story', 'A book set in the future', 'A book set in the past', 'A book told in letters or diary entries',
  'An author with your initials', 'A book from a small bookshop', 'A book about a family', 'A book with a big twist', 'A short story collection',
  'A book set by the sea', 'A book that teaches you a skill', 'The first book in a series', 'The last book in a series you started', 'A cosy read for a rainy day',
  'A book picked by a coin flip from your TBR', 'A book released this year', 'A book about friendship', 'A buddy read', 'Your choice: any book that makes you happy'];
function challenge(T) {
  const li = (k) => `<div class="chl"><i></i><span class="cn">${k + 1}</span><div><b>${PROMPTS[k]}</b><em></em></div></div>`;
  return spread({ id: 'challenge', nav: 'challenge',
    left: `${head('Reading challenge', '50 prompts', a('goals', `More challenges ${icon(I.right, 16, 2.4)}`, 'pill'))}<div class="sub">Write the title you picked under each prompt. Tick it when you finish.</div><div class="chg">${Array.from({ length: 25 }, (_, k) => li(k)).join('')}</div>`,
    right: `${ghostHead}<div class="chg">${Array.from({ length: 25 }, (_, k) => li(k + 25)).join('')}</div>` });
}

// ---------- moodboards: one per reviewed book ----------
// 4 collage layouts rotate so the pages do not all look the same.
const LAYOUTS = [
  ['1/1/3/3', '1/3/2/4', '2/3/3/4', '3/1/4/2', '3/2/4/4'],
  ['1/1/2/3', '1/3/3/4', '2/1/4/2', '2/2/3/3', '3/2/4/4'],
  ['1/1/3/2', '1/2/2/4', '2/2/4/3', '3/1/4/2', '2/3/4/4'],
  ['1/1/2/2', '1/2/3/4', '2/1/4/2', '3/2/4/3', '3/3/4/4']
];
const photo = (area, i) => `<div class="ph" style="grid-area:${area}">${i % 3 === 0 ? '<b class="tape"></b>' : ''}${icon(I.image, 26, 1.6)}</div>`;
function moodboard(T, n) {
  const L = (n - 1) % 4;
  const nav = `${a(`b-${n}`, `${icon(I.left, 16, 2.4)} Review`, 'pill')}${n > 1 ? a(`mb-${n - 1}`, icon(I.left, 18, 2.4), 'arr') : ''}${n < BOOKS ? a(`mb-${n + 1}`, icon(I.right, 18, 2.4), 'arr') : ''}`;
  const left = `${head(`Book ${n} · moodboard`, 'The feel of it', nav, 'var')}
    ${row(field('Title', 'flex:1.4'), field('Author', 'flex:1'))}
    <div class="mood">${LAYOUTS[L].map(photo).join('')}</div>`;
  const right = `${head('Moodboard', 'Vibes &amp; notes', `<span class="pill">${icon(I.sparkle, 16, 2)} Paste photos, stickers, anything</span>`)}
    ${box('The book in 3 words', `<div class="row">${field('1', 'flex:1')}${field('2', 'flex:1')}${field('3', 'flex:1')}</div>`, '', 'sparkle')}
    ${row(box('Its colours', `<div class="pal">${'<i></i>'.repeat(5)}</div>`, 'flex:1', 'palette'), box('Read it with', `<div class="pal ic">${['cup', 'moon', 'headphones', 'heart'].map((k) => `<span>${icon(I[k], 22, 1.8)}</span>`).join('')}</div>`, 'flex:1', 'cup'))}
    ${row(box('Soundtrack', `<div class="list">${Array.from({ length: 5 }, (_, k) => `<div class="li sm"><span class="num s">${k + 1}</span></div>`).join('')}</div>`, 'flex:1', 'music'),
      box('Dream cast', tbl(['Character', 'Played by'], 5, ['50%', '50%'], 'sm'), 'flex:1.15', 'heart'))}
    <div class="row" style="flex:1">${`<div class="ph" style="flex:1"><b class="tape"></b>${icon(I.image, 24, 1.6)}</div>`}${box('Scenes I keep picturing', lines(186, 31), 'flex:1.3', 'note')}</div>`;
  return spread({ id: `mb-${n}`, nav: 'shelf1', left, right, kind: `mood${L}` });
}

// ---------- quick log: books 101-200, four to a spread ----------
export const QPAGES = 25;
function qcard(n) {
  return `<div class="qk">
    <div class="qkt"><span class="qn var">Book ${n}</span>${stars(5, 21)}<span class="qf">${['tablet', 'headphones', 'book'].map((k) => `<i>${icon(I[k], 15, 1.9)}</i>`).join('')}</span></div>
    <div class="row"><div class="cvbox xs">${icon(I.book, 22, 1.6)}</div>
      ${col(1, `${field('Title')}${row(field('Author', 'flex:1.3'), field('Genre', 'flex:1'))}${row(field('Started', 'flex:1'), field('Finished', 'flex:1'), field('Pages', 'flex:.7'))}`)}</div>
    <div class="row" style="flex:1;gap:14px"><div style="flex:1.5;display:flex;flex-direction:column"><div class="qkl">My thoughts</div>${lines(124, 31)}</div>
      <div style="flex:1;display:flex;flex-direction:column"><div class="qkl">Best moment</div>${lines(124, 31)}</div></div>
  </div>`;
}
function quick(T, p) {
  const first = BOOKS + (p - 1) * 4 + 1;
  const strip = `<div class="qs">${Array.from({ length: QPAGES }, (_, k) => a(`q-${k + 1}`, `${k + 1}`, 'qsn' + (k + 1 === p ? ' on' : ''))).join('')}</div>`;
  const nav = `${p > 1 ? a(`q-${p - 1}`, icon(I.left, 18, 2.4), 'arr') : ''}${p < QPAGES ? a(`q-${p + 1}`, icon(I.right, 18, 2.4), 'arr') : ''}`;
  const left = `${head(`Quick log · books ${first}–${first + 3}`, 'Quick reviews', nav, 'var')}${qcard(first)}${qcard(first + 1)}`;
  const right = `<div class="mh"><div><div class="kick">Jump to page</div></div></div>${strip}${qcard(first + 2)}${qcard(first + 3)}`;
  return spread({ id: `q-${p}`, nav: 'q-1', left: left, right: right.replace(strip, `<div class="var">${strip}</div>`), kind: 'quick' });
}

// ---------- more challenges ----------
const BINGO = ['A book under 200 pages', 'A new-to-me author', 'A green cover', 'Set in a city', 'A book from a friend',
  'A reread', 'A book with a map', 'Written before 1950', 'An audiobook', 'A book in one day',
  'A series starter', 'Over 400 pages', 'Free square: any book', 'A library book', 'A cozy mystery',
  'A book set at sea', 'A title with a name', 'A five-star read', 'A buddy read', 'A book with an animal',
  'Set in another country', 'A debut', 'A book you DNF-ed before', 'A one-word title', 'A book from your TBR jar'];
const CLASSICS = ['Pride and Prejudice · Austen', 'Jane Eyre · C. Brontë', 'Wuthering Heights · E. Brontë', 'Little Women · Alcott', 'Frankenstein · Shelley',
  'Dracula · Stoker', 'The Picture of Dorian Gray · Wilde', 'Great Expectations · Dickens', 'Anne of Green Gables · Montgomery', 'The Secret Garden · Burnett',
  'Emma · Austen', 'Persuasion · Austen', 'North and South · Gaskell', 'Middlemarch · Eliot', 'Sense and Sensibility · Austen',
  'The Count of Monte Cristo · Dumas', 'Les Misérables · Hugo', 'Anna Karenina · Tolstoy', 'Crime and Punishment · Dostoevsky', 'Moby-Dick · Melville',
  'The Wind in the Willows · Grahame', 'Treasure Island · Stevenson', 'The Age of Innocence · Wharton', 'Alice in Wonderland · Carroll', 'The Odyssey · Homer'];
const TROPES = ['Enemies to lovers', 'Friends to lovers', 'Found family', 'Second chance', 'Fake dating', 'Forced proximity', 'Slow burn', 'Grumpy & sunshine',
  'Chosen one', 'Heist', 'Locked room', 'Small town', 'Road trip', 'Royal secrets', 'Magic school', 'Time loop', 'Unreliable narrator', 'Dual timeline',
  'Rivals', 'Quest', 'Morally grey hero', 'Secret identity', 'Snowed in', 'Only one bed'];
function moreChallenges(T) {
  const count = (n, cols) => box(`${n} book challenge`, `<div class="cnt" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: n }, (_, k) => `<i>${k + 1}</i>`).join('')}</div>`, '', 'trophy');
  const goals = spread({ id: 'goals', nav: 'challenge',
    left: `${head('Pick your goal', 'Book count goals', `${a('challenge', icon(I.left, 18, 2.4), 'arr')}${a('classics', icon(I.right, 18, 2.4), 'arr')}`)}
      <div class="sub">Choose one goal, or race through all four. Colour a circle for every book you finish.</div>
      ${row(col(1, count(10, 5)), col(1.5, count(25, 9)))}${count(50, 13)}${count(100, 17)}`,
    right: `${head('Reading bingo', 'Five in a row wins', '')}<div class="sub">Write the title in the square, then colour it in. Go for a line, then a full card.</div>
      <div class="bingo">${BINGO.map((t, k) => `<div class="${k === 12 ? 'free' : ''}"><b>${t}</b><em></em></div>`).join('')}</div>` });
  const classics = spread({ id: 'classics', nav: 'challenge',
    left: `${head('Classics challenge', '25 timeless reads', `${a('goals', `${icon(I.left, 16, 2.4)} Goals`, 'pill')}`)}
      <div class="sub">Tick the ones you finish and give each a quick rating.</div>
      <div class="cls">${CLASSICS.map((t) => { const [b, au] = t.split(' · '); return `<div><i></i><b>${b}</b><small>${au}</small>${stars(5, 15)}</div>`; }).join('')}</div>`,
    right: `${head('Trope challenge', 'Read one of each', '')}<div class="sub">Write the book you read for each trope. Colour the heart when it is done.</div>
      <div class="trp">${TROPES.map((t) => `<div><span>${icon(I.heart, 18, 1.9)}<b>${t}</b></span><em></em></div>`).join('')}</div>` });
  return [goals, classics];
}

function lists(T) {
  const P = [];
  P.push(spread({ id: 'tbr', nav: 'tbr', left: `${kicker('To be read')}${h1('My TBR', 'Add books the moment you hear about them.')}${tbl(['Title', 'Author', 'Genre', 'Own it', 'Read'], 20, ['40%', '28%', '16%', '8%', '8%'], 'tbr')}`,
    right: `${ghost('x', 'x', 'x')}${tbl(['Title', 'Author', 'Genre', 'Own it', 'Read'], 20, ['40%', '28%', '16%', '8%', '8%'], 'tbr')}` }));
  P.push(spread({ id: 'wish', nav: 'tbr', left: `${kicker('Wishlist')}${h1('Books to buy', 'With the price and release date, so you can plan.')}${tbl(['Title', 'Author', 'Price', 'Out on', 'Got it'], 19, ['36%', '26%', '13%', '15%', '10%'])}`,
    right: `${kicker('Library loans')}${h1('Borrowed books', 'Never pay a late fee again.')}${tbl(['Title', 'Library', 'Borrowed', 'Due', 'Back'], 12, ['36%', '22%', '15%', '15%', '12%'])}
      ${row(box('Holds & requests', checks(4, 34), 'flex:1', 'library'), box('Lent to friends', checks(4, 34), 'flex:1', 'heart'))}` }));
  const series = Array.from({ length: 6 }, () => box('', `${row(field('Series', 'flex:1.4'), field('Author', 'flex:1'))}<div class="sr">${Array.from({ length: 12 }, (_, k) => `<i>${k + 1}</i>`).join('')}</div>`)).join('');
  const GEN = ['Fantasy', 'Romance', 'Mystery', 'Thriller', 'Literary', 'Sci-fi', 'Historical', 'Horror', 'Young adult', 'Classics', 'Non-fiction', 'Memoir', 'Poetry', '__________'];
  P.push(spread({ id: 'series', nav: 'tbr', left: `${kicker('Series tracker')}${h1('Series I am reading', 'Colour each book as you finish it.')}${series}`,
    right: `${kicker('Genre tracker')}${h1('What I read', 'Colour one box for each book in that genre.')}
      <div class="gen">${GEN.map((g) => `<div><b>${g}</b><span>${'<i></i>'.repeat(20)}</span></div>`).join('')}</div>` }));
  P.push(spread({ id: 'authors', nav: 'tbr', left: `${kicker('Authors')}${h1('Authors I love', 'And the next book of theirs I want to read.')}${tbl(['Author', 'Favourite book', 'Next to read'], 9, ['32%', '36%', '32%'])}
      ${box('New authors I discovered', lines(160), 'margin-top:6px', 'sparkle')}`,
    right: `${kicker('DNF & rereads')}${h1('Did not finish', 'Stopping is allowed. Note why, so you know what you like.')}${tbl(['Title', 'Stopped at', 'Why'], 7, ['40%', '18%', '42%'])}
      ${box('Rereads & comfort books', tbl(['Title', 'Times read', 'Why I love it'], 5, ['40%', '18%', '42%']), 'margin-top:6px', 'bookmark')}` }));
  const qcard = () => `<div class="qc">${icon(I.quote, 26, 1.8)}${lines(96)}<div class="row">${field('Book', 'flex:1.6')}${field('Page', 'flex:.5')}</div></div>`;
  P.push(spread({ id: 'quotes', nav: 'quotes', left: `${kicker('Favourite quotes')}${h1('Lines I want to keep')}${qcard()}${qcard()}${qcard()}`, right: `${ghost('x', 'x')}${qcard()}${qcard()}${qcard()}${a('quotes2', `More quotes ${icon(I.right, 16, 2.4)}`, 'pill', 'align-self:flex-end')}` }));
  P.push(spread({ id: 'quotes2', nav: 'quotes', left: `${kicker('Favourite quotes')}${h1('More lines to keep')}${qcard()}${qcard()}${qcard()}`, right: `${ghost('x', 'x')}${qcard()}${qcard()}${qcard()}${a('quotes', `${icon(I.left, 16, 2.4)} Back`, 'pill', 'align-self:flex-end')}` }));
  P.push(spread({ id: 'club', nav: 'notes', left: `${kicker('Book club')}${h1('Meeting notes')}
      ${row(field('Date', 'flex:1'), field('Book', 'flex:2'))}${row(field('Host / where', 'flex:1'), field('Next book', 'flex:2'))}
      ${box('Questions to bring', checks(6, 34), 'margin-top:4px', 'chat')}
      ${box('My thoughts before we meet', lines(190), 'flex:1', 'note')}`,
    right: `${kicker('Book club')}${h1('What we talked about')}${box('Discussion notes', lines(450), '', 'chat')}
      ${row(box('Club rating', stars(5, 30), 'flex:1', 'star'), box('Best idea from tonight', lines(64), 'flex:1.3', 'sparkle'))}` }));
  P.push(spread({ id: 'wrap', nav: 'wrap', left: `${kicker('Year wrap-up')}${h1('My year in books', 'Fill it in at the end of the year. Be proud of every page.')}
      <div class="stat4">${['Books read', 'Pages', 'Audiobooks', 'New authors'].map((t) => `<div><span></span><b>${t}</b></div>`).join('')}</div>
      <div class="g2">${[['Favourite book', 'trophy'], ['Biggest surprise', 'sparkle'], ['Best character', 'heart'], ['Made me cry', 'moon'], ['Couldn\'t put down', 'bookmark'], ['Most quoted', 'quote']].map(([t, ic]) => box(t, lines(128), '', ic)).join('')}</div>`,
    right: `${box('My top 10', `<div class="list">${Array.from({ length: 10 }, (_, k) => `<div class="li"><span class="num s">${k + 1}</span></div>`).join('')}</div>`, '', 'star')}
      ${box('Next year I want to read', lines(256), 'flex:1', 'sprout')}` }));
  P.push(...stickerPages(T));
  P.push(spread({ id: 'notes', nav: 'notes', left: `${kicker('Notes')}${h1('Lined')}${lines(776, 34)}`, right: `${kicker('Notes')}${h1('Dot grid')}${dots(776)}` }));
  P.push(spread({ id: 'more', nav: 'index', left: `${kicker('Thank you')}${h1('Happy reading!')}
      <div class="lead">Thank you for choosing a small shop. If this journal makes your reading life a little cozier, a short review on Etsy helps other readers find it.</div>
      ${box('Need help?', `<div class="lead" style="font-size:17px">Send us a message on Etsy. We answer every message and we are happy to help you set up your journal.</div>`, '', 'chat')}
      ${box('Tips', `<div class="list">${['Copy a sticker with the lasso tool, then paste it anywhere', 'Need more review pages? Duplicate any page in your app', 'Turn on read-only or hide the toolbar to tap links easily', 'Write month names with the month stickers'].map((t) => `<div class="li" style="font-size:14.5px">${icon(I.sparkle, 15, 2)}${t}</div>`).join('')}</div>`, '', 'sparkle')}
      <div class="decorow">${stack(T, 120)}${mug(T, 96)}${plant(T, 130)}</div>`,
    right: `${kicker(BUNDLE ? 'Also in your bundle' : 'More from QuietWins')}${h1('Want it to do the maths for you?')}
      <div class="lead">${BUNDLE ? 'Your bundle has two book trackers for Google Sheets and Excel: <b>Cozy Library</b> and <b>Moonlit Library</b>. Type a book once and your shelves, cover gallery, stats and year in books fill in by themselves. Your copy links are in START-HERE.pdf.' : 'Our <b>Cozy Library Book Tracker</b> is a spreadsheet for Google Sheets and Excel. Type a book once and it fills your shelves, cover gallery, stats and year in books by itself.'}</div>
      <div class="list">${['Covers appear from the ISBN', 'Shelves with coloured spines', 'Charts for books, pages and genres', 'TBR jar, series and reading challenge', 'Light and dark themes'].map((t) => `<div class="li">${icon(I.check, 16, 2.4)}${t}</div>`).join('')}</div>
      <a class="cvbtn shop" href="${SHOP_URL}">Visit the QuietWins shop ${icon(I.right, 20, 2.4)}</a>` }));
  return P;
}

function stickerPages(T) {
  const words = ['Currently reading', 'Finished!', 'DNF', 'TBR', 'New favourite', 'Reread', 'Library book', 'Book club', 'Buddy read', 'Could not stop', 'Plot twist!', 'I cried', 'Annotated', 'Cozy read', 'Audiobook', 'Ebook', 'Out today', 'Signed copy', 'Book haul', 'Reading slump', 'Spicy', 'Five stars', 'Series done', 'Book date'];
  const ics = ['book', 'open', 'bookmark', 'cup', 'glasses', 'headphones', 'tablet', 'library', 'star', 'heart', 'pepper', 'quote', 'moon', 'sprout', 'trophy', 'sparkle', 'jar', 'gift'];
  return [spread({ id: 'stickers', nav: 'notes', left: `${kicker('Stickers')}${h1('Bookish stickers', 'Use the lasso tool to copy a sticker onto any page.')}
      <div class="stk">${words.map((w, i) => `<span class="sw s${i % 4}">${w}</span>`).join('')}</div>`,
    right: `${ghost('x', 'x', 'x')}<div class="stk">${ics.map((ic, i) => `<span class="si s${i % 4}">${icon(I[ic], 34, 2)}</span>`).join('')}</div>
      <div class="stk">${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((w, i) => `<span class="sw mo s${(i + 1) % 4}">${w}</span>`).join('')}</div>
      <div class="stk">${[1, 2, 3, 4, 5].map((n) => `<span class="sw s1 rate">${stars(n, 22)}</span>`).join('')}</div>
      <div class="stk deco2">${stack(T, 96)}${mug(T, 80)}${plant(T, 100)}${candle(T, 86)}</div>` })];
}

// ---------- styles ----------
const css = (T) => `${FONTS}
@page{size:${PW}px ${PH}px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito;color:${T.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
:root{--ac:${T.accent}}
.pg{width:${PW}px;height:${PH}px;position:relative;overflow:hidden;background:${T.desk};page-break-after:always;break-after:page}
.nav{position:absolute;left:30px;right:92px;top:16px;height:42px;display:flex;align-items:center;gap:6px}
.nvlogo{width:38px;height:38px;border-radius:12px;background:${T.accent};color:${T.dark ? T.paper : '#fff'};display:grid;place-items:center;margin-right:6px}
.nv{display:flex;align-items:center;gap:7px;height:36px;padding:0 14px;border-radius:999px;font-weight:800;font-size:14.5px;color:${T.deskDark ? T.navInk : T.muted};background:${T.deskDark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'}}
.nv.on{background:${T.paper};color:${T.accent}}
.nvsp{flex:1}.ed{font:600 19px Fraunces;color:${T.deskDark ? T.navInk : T.muted};letter-spacing:-.01em}
.book{position:absolute;left:30px;top:70px;width:1238px;height:930px;display:flex}
.book .page{border-bottom:5px solid ${T.dark ? T.shadow : 'rgba(60,10,40,.10)'}}
.page{flex:1;background:${T.paper};padding:28px 32px;display:flex;flex-direction:column;gap:12px;min-width:0}
.page.l{border-radius:20px 4px 4px 20px}.page.r{border-radius:4px 20px 20px 4px}
.spine{width:14px;background:linear-gradient(90deg,${T.paper},${T.dark ? T.desk : '#e6d3db'} 50%,${T.paper})}
.tabs{position:absolute;right:16px;top:82px;width:62px;height:906px;display:flex;flex-direction:column;gap:5px}
.tabh{height:28px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${T.deskDark ? T.navInk : T.muted};display:grid;place-items:center}
.tab{flex:1;border-radius:0 14px 14px 0;background:${T.soft};color:${T.muted};font-weight:800;font-size:15px;display:grid;place-items:center}
.tab.on{background:${T.accent};color:${T.dark ? T.paper : '#fff'}}
.kick{font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${T.accent}}
.h1{font:600 38px/1.05 Fraunces;letter-spacing:-.02em;color:${T.ink}}
.sub{font-size:15px;font-weight:600;color:${T.muted}}
.tiny{font-size:11.5px;font-weight:700;color:${T.muted};margin-top:2px}
.lead{font-size:19px;line-height:1.5;font-weight:600;color:${T.muted}}.lead b{color:${T.ink}}
.box{border:1.6px solid ${T.line};border-radius:16px;padding:10px 16px;background:${T.paper}}
.bl{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px;letter-spacing:.04em;color:${T.ink};margin-bottom:6px;text-transform:uppercase}
.bl svg{color:${T.accent}}
.bl2{font-weight:800;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:${T.muted};margin-top:6px}
.ln{background-image:linear-gradient(to bottom,transparent calc(100% - 1.4px),${T.line} calc(100% - 1.4px));background-repeat:repeat-y}
.dots{background-image:radial-gradient(${T.dark ? T.dot : '#dcc6d0'} 1.3px,transparent 1.6px);background-size:24px 24px;border-radius:10px}
.cks{display:flex;flex-direction:column}
.ck{display:flex;align-items:center;gap:10px;border-bottom:1.4px solid ${T.line}}
.ck i,.chl>i{width:16px;height:16px;border:1.8px solid ${T.dark ? T.edge : '#cfb3c0'};flex:none;display:inline-block;border-radius:4px}
.row{display:flex;gap:12px}
.fld{border-bottom:1.6px solid ${T.line};padding:4px 0;font-size:13.5px;font-weight:800;color:${T.muted};min-height:40px;display:flex;align-items:flex-end;text-transform:uppercase;letter-spacing:.04em}
.steps{display:flex;flex-direction:column;gap:16px;margin-top:6px}
.step{display:flex;gap:16px;align-items:flex-start}.step b{font-size:20px}.step p{font-size:16px;color:${T.muted};font-weight:600;margin-top:3px;line-height:1.4}
.num{width:38px;height:38px;border-radius:50%;background:${T.accent};color:${T.dark ? T.paper : '#fff'};display:grid;place-items:center;font:600 20px Fraunces;flex:none}
.num.s{width:28px;height:28px;font-size:15px}
.list{display:flex;flex-direction:column}.li{display:flex;align-items:center;gap:12px;height:40px;border-bottom:1.4px solid ${T.line};font-weight:700;font-size:15.5px}.li svg{color:${T.accent}}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{padding:8px 13px;border-radius:999px;background:${T.soft};font-weight:800;font-size:14.5px}
.jg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tkr{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;background:${T.soft2};border:1.5px solid ${T.line}}
.tkr b{font-size:15.5px;display:block}.tkr small{font-size:12px;font-weight:700;color:${T.muted}}
.tki2{width:36px;height:36px;border-radius:11px;background:${T.soft};color:${T.accent};display:grid;place-items:center;flex:none}
.mh{display:flex;justify-content:space-between;align-items:flex-end}
.mnav{display:flex;gap:8px;align-items:center}
.arr{width:40px;height:40px;border-radius:50%;background:${T.soft};display:grid;place-items:center;color:${T.ink}}
.pill{display:flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:999px;background:${T.soft};font-weight:800;font-size:15px}.pill svg{color:${T.accent}}
.b100{display:grid;grid-template-columns:repeat(20,1fr);gap:5px 4px}
.b100 i{height:42px;border:1.5px solid ${T.dark ? T.edge : '#d9c0cc'};border-radius:3px 3px 2px 2px;position:relative}
.b100 i:nth-child(3n){height:38px;margin-top:4px}.b100 i:nth-child(4n+1){height:40px;margin-top:2px}
.b100 b{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:8.5px;font-weight:800;color:${T.muted}}
.bym{display:flex;gap:10px;height:calc(100% - 26px);min-height:200px}
.bym div{flex:1;display:flex;flex-direction:column;align-items:stretch;gap:4px}.bym span{flex:1;display:flex;flex-direction:column-reverse;gap:3px}
.bym i{flex:1;border:1.4px solid ${T.dark ? T.edge : '#e0cbd5'};border-radius:3px}.bym b{text-align:center;font-size:12px;font-weight:800;color:${T.muted}}
.key{display:flex;gap:14px;font-weight:800;font-size:13px;color:${T.muted};flex-wrap:wrap}.key span{display:flex;align-items:center;gap:6px}.key i{width:18px;height:18px;border:1.6px solid ${T.dark ? T.edge : '#cfb3c0'};border-radius:4px}
.key .k0{background:${T.soft}}.key .k1{background:${T.warm}}.key .k2{background:${T.dark ? T.mid : T.muted}}.key .k3{background:${T.accent}}
.pix{display:grid;grid-template-columns:28px repeat(12,1fr);gap:2px 4px;margin-top:4px}.pix b{font-size:10.5px;font-weight:800;color:${T.muted};text-align:center;line-height:20px}.pix i{height:20px;border:1.2px solid ${T.line};border-radius:3px}
.shelf{height:330px;display:flex;align-items:flex-end;gap:4px;padding:0 6px;margin-top:6px}
.sp{flex:1;min-width:0;border:1.8px solid ${T.dark ? T.edge : '#d9bccb'};border-radius:5px 5px 2px 2px;display:flex;flex-direction:column;align-items:center;padding:10px 0 8px;position:relative}
.sp em{display:block;width:70%;height:3px;border-radius:2px;background:${T.accent}55;margin-bottom:5px}
.sp span{margin-top:auto;width:26px;height:26px;border-radius:50%;background:${T.paper};border:1.4px solid ${T.line};display:grid;place-items:center;font-size:11.5px;font-weight:800;color:${T.accent}}
.deco{flex:1.6;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px}
.plank{height:16px;border-radius:5px;background:${T.dark ? T.plank : T.warm};box-shadow:0 5px 0 ${T.dark ? T.plankSh : 'rgba(60,10,40,.10)'};margin-bottom:22px}
.cvbox{width:200px;height:286px;flex:none;border:2px dashed ${T.dark ? T.edge : '#d9bccb'};border-radius:10px;display:grid;place-items:center;text-align:center;font-size:13px;font-weight:800;color:${T.muted};background:${T.soft2};line-height:1.35}
.cvbox svg{color:${T.accent};margin-bottom:6px}.cvbox.sm{width:118px;height:168px}
.stars{display:inline-flex;gap:6px;color:${T.accent}}
.cps{display:flex;flex-wrap:wrap;gap:7px}
.cp{padding:6px 12px;border-radius:999px;border:1.5px solid ${T.line};background:${T.soft2};font-weight:800;font-size:13.5px;color:${T.ink}}
.tbl{width:100%;border-collapse:collapse;font-size:14px;table-layout:fixed}
.tbl th{text-align:left;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:${T.muted};padding:6px 8px;border-bottom:1.8px solid ${T.accent}55}
.tbl td{height:38px;border-bottom:1.4px solid ${T.line};padding:0 8px}
.ppd{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}.ppd i{height:66px;border:1.5px solid ${T.line};border-radius:10px;position:relative}
.ppd b{position:absolute;left:7px;top:4px;font-size:11px;font-weight:800;color:${T.muted}}
.stat4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.stat4 div{border-radius:16px;background:${T.soft2};border:1.5px solid ${T.line};padding:10px 14px;display:flex;flex-direction:column;gap:4px}
.stat4 span{height:44px;border-bottom:1.6px solid ${T.line}}.stat4 b{font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${T.accent}}
.cr{display:flex;align-items:flex-end;gap:14px;margin-bottom:4px}.prog{display:flex;gap:3px;padding-bottom:6px}.prog i{width:20px;height:16px;border:1.4px solid ${T.dark ? T.edge : '#d9c0cc'};border-radius:3px}
.chg{display:flex;flex-direction:column}
.chl{display:flex;align-items:center;gap:10px;height:29.6px;border-bottom:1.3px solid ${T.line}}
.chl .cn{width:24px;font-size:12px;font-weight:800;color:${T.accent};text-align:right;flex:none}
.chl div{flex:1;min-width:0;display:flex;align-items:center;gap:8px}.chl b{font-size:13.5px;font-weight:700;white-space:nowrap}.chl em{flex:1}
.sr{display:grid;grid-template-columns:repeat(12,1fr);gap:6px;margin-top:10px}.sr i{height:46px;border:1.6px solid ${T.dark ? T.edge : '#d9bccb'};border-radius:4px 4px 2px 2px;font-style:normal;font-size:12px;font-weight:800;color:${T.muted};display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px}
.gen{display:flex;flex-direction:column;gap:8px}.gen div{display:flex;align-items:center;gap:10px}.gen b{width:110px;font-size:14px;font-weight:800;flex:none}
.gen span{flex:1;display:grid;grid-template-columns:repeat(20,1fr);gap:3px}.gen i{height:34px;border:1.4px solid ${T.dark ? T.edge : '#e0cbd5'};border-radius:3px}
.qc{border:1.6px solid ${T.line};border-radius:18px;padding:12px 18px;background:${T.soft2};color:${T.accent}}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.stk{display:flex;flex-wrap:wrap;gap:13px;align-content:flex-start}
.sw{padding:11px 20px;border-radius:999px;font-weight:800;font-size:18px}
.sw.rate{padding:9px 16px}.sw.rate .stars{gap:3px}
.sw.mo{font:600 20px Fraunces;padding:9px 18px}
.si{width:70px;height:70px;border-radius:50%;display:grid;place-items:center}
.s0{background:${T.accent};color:${T.dark ? T.paper : '#fff'}}.s1{background:${T.soft};color:${T.ink}}.s2{background:${T.warm};color:${T.ink}}.s3{background:transparent;border:2px solid ${T.accent};color:${T.accent}}
.s0 .stars{color:inherit}
.deco2{align-items:flex-end;gap:26px;margin-top:10px}
.decorow{display:flex;align-items:flex-end;gap:24px;margin-top:auto;justify-content:center}
.cover{background:${T.desk}}
.cv{position:absolute;inset:60px 150px;border-radius:24px 40px 40px 24px;overflow:hidden;background:${T.dark ? `linear-gradient(140deg,${T.soft},${T.paper})` : `linear-gradient(140deg,${T.accent},${T.accent}dd)`}}
.cvband{position:absolute;left:0;top:0;bottom:0;width:46px;background:rgba(0,0,0,.12)}
.cvin{position:absolute;left:130px;top:130px;width:560px;color:${T.dark ? T.ink : '#fff'}}
.cvk{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;letter-spacing:.2em;text-transform:uppercase;opacity:.9}
.cvt{font:600 108px/1 Fraunces;letter-spacing:-.03em;margin-top:26px}
${T.dark ? `.cvt{color:${T.accent}}` : ''}
.cvs{font-size:20px;font-weight:700;opacity:.85;margin-top:22px}
.cvbtn{display:inline-flex;align-items:center;gap:10px;margin-top:40px;padding:16px 28px;border-radius:999px;background:${T.dark ? T.accent : '#fff'};color:${T.dark ? T.paper : T.accent};font-weight:800;font-size:20px}
.cvbtn.shop{align-self:flex-start;background:${T.accent};color:${T.dark ? T.paper : '#fff'};margin-top:auto}
.cvbooks{position:absolute;right:70px;bottom:0;height:330px;display:flex;align-items:flex-end;gap:10px}
.cvbooks i{display:block;width:54px;border-radius:6px 6px 0 0}
.cvplant{margin-left:6px;align-self:flex-end}
.cvown{margin-top:34px;width:330px;display:flex;flex-direction:column;gap:6px}.cvown span{font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;opacity:.8}.cvown i{height:40px;border-bottom:2px solid currentColor;opacity:.55}
.mood{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:12px}
.ph{position:relative;border:2px dashed ${T.dark ? T.edge : '#d9bccb'};border-radius:12px;background:${T.soft2};display:grid;place-items:center;color:${T.dark ? T.edge : '#d9bccb'};min-height:90px}
.tape{position:absolute;top:-11px;left:50%;width:84px;height:22px;margin-left:-42px;background:${T.warm};opacity:.85;transform:rotate(-4deg);border-radius:2px}
.pal{display:flex;gap:10px;padding:4px 0}.pal i{width:40px;height:40px;border-radius:50%;border:1.8px dashed ${T.dark ? T.edge : '#cfb3c0'}}
.pal.ic span{width:40px;height:40px;border-radius:50%;background:${T.soft};color:${T.accent};display:grid;place-items:center}
.li.sm{height:34px}
.tbl.sm td{height:34px}.tbl.tbr td{height:36px}
.qk{flex:1;border:1.6px solid ${T.line};border-radius:18px;padding:12px 16px;display:flex;flex-direction:column;gap:8px;background:${T.paper}}
.qkt{display:flex;align-items:center;gap:12px}.qn{font:600 20px Fraunces;color:${T.accent};margin-right:auto}
.qf{display:flex;gap:5px}.qf i{width:28px;height:28px;border-radius:50%;border:1.5px solid ${T.line};display:grid;place-items:center;color:${T.muted}}
.cvbox.xs{width:104px;height:148px}
.qkl{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${T.muted}}
.qs{display:grid;grid-template-columns:repeat(25,1fr);gap:3px;margin-top:-4px}
.qsn{height:26px;border-radius:6px;background:${T.soft2};border:1.3px solid ${T.line};display:grid;place-items:center;font-size:12px;font-weight:800;color:${T.muted}}
.qsn.on{background:${T.accent};color:${T.dark ? T.paper : '#fff'};border-color:${T.accent}}
.cnt{display:grid;gap:6px}.cnt i{aspect-ratio:1;border-radius:50%;border:1.6px solid ${T.dark ? T.edge : '#d9bccb'};display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;color:${T.muted}}
.bingo{flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);gap:7px}
.bingo div{border:1.6px solid ${T.line};border-radius:12px;padding:8px;display:flex;flex-direction:column;background:${T.soft2}}
.bingo b{font-size:12.5px;font-weight:800;line-height:1.25;color:${T.ink}}.bingo em{flex:1;border-bottom:1.3px solid ${T.line};margin-bottom:6px}
.bingo .free{background:${T.accent};border-color:${T.accent}}.bingo .free b{color:${T.dark ? T.paper : '#fff'};font:600 16px/1.2 Fraunces;margin:auto 0;text-align:center}.bingo .free em{display:none}
.cls{display:flex;flex-direction:column}.cls div{display:flex;align-items:center;gap:10px;height:31.5px;border-bottom:1.3px solid ${T.line}}
.cls i{width:16px;height:16px;border:1.8px solid ${T.dark ? T.edge : '#cfb3c0'};border-radius:4px;flex:none}.cls b{font-size:14.5px;font-weight:700}.cls small{font-size:12.5px;font-weight:700;color:${T.muted};margin-right:auto}
.trp{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px}.trp div{border:1.5px solid ${T.line};border-radius:12px;padding:6px 12px;display:flex;flex-direction:column;gap:2px}
.trp span{display:flex;align-items:center;gap:7px;color:${T.accent}}.trp b{font-size:13.5px;font-weight:800;color:${T.ink}}.trp em{flex:1;border-bottom:1.3px solid ${T.line};min-height:20px}
.cvfoot{position:absolute;left:130px;bottom:40px;color:${T.dark ? T.ink : '#fff'};opacity:.75;font-weight:800;font-size:14px;letter-spacing:.08em;text-transform:uppercase}
`;

export function buildHtml(themeKey) {
  const T = THEMES[themeKey];
  const pages = [cover(T), index(T), year(T), ...shelves(T),
    ...Array.from({ length: BOOKS }, (_, k) => review(T, k + 1)),
    ...Array.from({ length: 12 }, (_, k) => month(T, k + 1)),
    ...Array.from({ length: BOOKS }, (_, k) => moodboard(T, k + 1)),
    ...Array.from({ length: QPAGES }, (_, k) => quick(T, k + 1)),
    challenge(T), ...moreChallenges(T), ...lists(T)];
  const body = pages.join('');
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const missing = [...new Set([...body.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))].filter((h) => !ids.has(h));
  if (missing.length) throw new Error(`${themeKey}: links to missing pages: ${missing.join(', ')}`);
  for (let n = 1; n <= BOOKS; n++) if (!body.includes(`href="#b-${n}" class="sp"`)) throw new Error(`book ${n} has no spine on the shelf`);
  return { html: `<!doctype html><html><head><meta charset="utf-8"><style>${css(T)}</style></head><body>${body}</body></html>`, count: pages.length };
}

// Layered render (same idea as the planner): the frame of each kind of page is drawn once and reused,
// and review spreads also share their lines and boxes, so 130+ pages stay small.
const CONTENT_CSS = `.pg[data-k]{background:none!important}
.pg[data-k] .nav a,.pg[data-k] .tabs a{background:transparent!important;color:transparent!important}
.pg[data-k] .nav a>*,.pg[data-k] .tabs a>*,.pg[data-k] .ed,.pg[data-k] .tabh{visibility:hidden!important}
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
  const hd = html.slice(0, html.indexOf('<body>') + 6);
  const secs = html.split('<section ').slice(1).map((x) => '<section ' + x.replace(/<\/body><\/html>$/, ''));
  const frames = uniq.map((k) => secs.find((x) => x.includes(`data-k="${k}"`)));
  await page.setContent(hd.replace('</style>', FRAME_CSS + '</style>') + frames.join('') + '</body></html>', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: tmp + '/frames.pdf', width: `${PW}px`, height: `${PH}px`, printBackground: true });
  writeFileSync(tmp + '/map.json', JSON.stringify(keys.map((k) => (k ? uniq.indexOf(k) : -1))));
  execFileSync('python3', [MERGE, tmp + '/content.pdf', tmp + '/frames.pdf', tmp + '/map.json', outPath]);
  execFileSync('rm', ['-r', tmp]);
  return keys.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [only] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: PW, height: PH } });
  const list = only === 'dark' ? DARK_EDITION : only ? [only] : ORIGINAL;
  for (const t of list) {
    const { html } = buildHtml(t);
    writeFileSync(OUT + `${t}.html`, html);
    const n = await renderPdf(page, html, OUT + fileName(t));
    console.log(fileName(t), n, 'pages', (statSync(OUT + fileName(t)).size / 1e6).toFixed(2) + ' MB');
  }
  await browser.close();
}
