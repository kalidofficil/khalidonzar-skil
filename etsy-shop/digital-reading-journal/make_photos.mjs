// Etsy listing photos for the QuietWins Reading Journal, made from the real journal pages.
//   node make_photos.mjs           all photos
//   node make_photos.mjs 01 03     only some
// Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3). Every page shown is a real spread rendered from the
// same HTML as the PDF; some are filled in with sample handwriting (public-domain classics only).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES } from './build.mjs';
import { tablet, card, callout, ic, kick, title, em, lead, pill, photo, abs, FONTS, P, W, H } from '../adhd-digital-planner-2027/make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'listing-photos/';
mkdirSync(OUT, { recursive: true });

// ---------- handwriting helpers, run inside the page ----------
export const HW_JS = `
window.HW = (() => {
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--hw').trim() || '#33264F';
  const span = (t, st = '') => { const s = document.createElement('span'); s.className = 'hw'; s.textContent = t; s.style.cssText = st; return s; };
  const $ = (s) => document.querySelector(s);
  const boxOf = (scope, label) => [...$(scope).querySelectorAll('.box')].find((b) => (b.querySelector('.bl')?.textContent || '').trim().toLowerCase() === label.toLowerCase());
  const tickSvg = () => '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-5px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="' + ink() + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return {
    fld(scope, label, t) { const f = [...$(scope).querySelectorAll('.fld')].find((x) => x.textContent.trim().toLowerCase() === label.toLowerCase()); f.appendChild(span(t, 'margin-left:12px;text-transform:none;letter-spacing:0')); },
    ln(scope, label, texts, gap = 32) { const l = boxOf(scope, label).querySelector('.ln, .dots'); l.style.position = 'relative'; texts.forEach((t, k) => { if (t) l.appendChild(span(t, 'position:absolute;left:4px;top:' + (k * gap + gap - 32) + 'px')); }); },
    ck(scope, label, texts, ticks = []) { const rows = boxOf(scope, label).querySelectorAll('.ck'); texts.forEach((t, k) => { if (t) rows[k].appendChild(span(t)); if (ticks[k]) rows[k].querySelector('i').innerHTML = tickSvg(); }); },
    chips(scope, label, words) { boxOf(scope, label).querySelectorAll('.cp').forEach((c) => { if (words.includes(c.textContent)) c.classList.add('on'); }); },
    stars(scope, label, n) { const s = boxOf(scope, label).querySelectorAll('.stars svg'); s.forEach((v, k) => { if (k < Math.floor(n)) v.setAttribute('fill', 'var(--ac)'); else if (k < n) { v.setAttribute('fill', 'url(#half)'); } }); },
    td(sel, rows) { const trs = $(sel).querySelectorAll('tr'); rows.forEach((r, k) => r.forEach((t, j) => { if (t) trs[k + 1].children[j].appendChild(span(t, 'margin-left:0')); })); },
    tick(sel) { $(sel).innerHTML = tickSvg(); },
    fill(sel, n, color = 'var(--ac)') { [...document.querySelectorAll(sel)].slice(0, n).forEach((e) => e.style.background = color); },
    in(sel, t, st = '') { $(sel).appendChild(span(t, st)); },
    rect(sel, label) { const el = label ? boxOf(sel, label) : $(sel); const r = el.getBoundingClientRect(); const s = el.closest('section').getBoundingClientRect(); return { x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height }; },
  };
})();`;

let shotPage, cur = null;
async function load(theme) {
  if (cur === theme) return;
  const { html } = buildHtml(theme);
  const ink = THEMES[theme].dark ? '#FFE3EE' : '#33264F';
  const extra = `${FONTS}:root{--hw:${ink}}.hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${ink};margin-left:10px;white-space:nowrap}
    .cp.on{box-shadow:0 0 0 2.6px ${ink};transform:rotate(-2deg)}
    .sp span.hw{writing-mode:vertical-rl;transform:rotate(180deg);margin:6px 0 0;font-size:22px;max-height:74%;overflow:hidden;width:auto;height:auto;border:0;background:none;border-radius:0;display:block;color:inherit}
    .cvbox .art{width:100%;height:100%;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:18px;gap:10px}`;
  await shotPage.setContent(html.replace('</style>', extra + '</style>').replace('<body>', '<body><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="half"><stop offset="50%" stop-color="' + THEMES[theme].accent + '"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs></svg>'), { waitUntil: 'load' });
  await shotPage.addScriptTag({ content: HW_JS });
  await shotPage.evaluate(() => document.fonts.ready);
  cur = theme;
}
/** Screenshot one spread. fill: JS run in the page first. rects: {name: [selector, boxLabel?]}. */
export async function spread(theme, id, { fill = '', rects = {} } = {}) {
  await load(theme);
  if (fill) await shotPage.evaluate(fill);
  const r = {};
  for (const [k, [sel, label]] of Object.entries(rects)) r[k] = await shotPage.evaluate(([s, l]) => HW.rect(s, l), [sel, label]);
  const buf = await shotPage.locator(`section#${id}`).screenshot({ type: 'jpeg', quality: 90 });
  if (fill) cur = null;
  return { src: `data:image/jpeg;base64,${buf.toString('base64')}`, rects: r };
}
export async function initShots(b) { shotPage = await b.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2 }); return shotPage; }

// ---------- sample handwriting (public-domain classics) ----------
const COVER = (bg, fg, t, a) => `'<div class="art" style="background:${bg};color:${fg}"><div style="font:600 30px/1.05 Fraunces">${t}</div><div style="width:40px;height:2px;background:${fg};opacity:.6"></div><div style="font:800 12px Nunito;letter-spacing:.16em;text-transform:uppercase">${a}</div></div>'`;
export const FILL_REVIEW = `
  document.querySelector('#b-1 .cvbox').innerHTML = ${COVER('#8E2F5E', '#FFE9F1', 'Pride &amp; Prejudice', 'Jane Austen')};
  HW.fld('#b-1', 'Title', 'Pride and Prejudice'); HW.fld('#b-1', 'Author', 'Jane Austen');
  HW.fld('#b-1', 'Genre', 'Classic romance'); HW.fld('#b-1', 'Pages', '432');
  HW.fld('#b-1', 'Series', 'standalone'); HW.fld('#b-1', 'Started', 'Jan 3'); HW.fld('#b-1', 'Finished', 'Jan 12');
  HW.stars('#b-1', 'My rating', 4.5); HW.stars('#b-1', 'Spice level', 1);
  HW.chips('#b-1', 'How I read it', ['Print', 'My own']);
  HW.chips('#b-1', 'The mood · circle any', ['Funny', 'Romantic', 'Thoughtful']);
  HW.ln('#b-1', 'Tropes & tags', ['enemies to lovers, slow burn', 'first impressions are wrong!']);
  HW.ln('#b-1', 'In one sentence', ['Witty, warm and so much better than I expected.']);
  HW.ln('#b-1', 'My thoughts', ['', 'Lizzy is the best. Funny and stubborn and smart.', 'Mr Darcy started rude but the letter changed', 'everything for me. Loved the sisters too.', 'Slow at the start, could not put it down after', 'the ball at Netherfield.']);
  HW.ln('#b-1', 'Favourite quote', ['', 'The letter scene, p. 201', 'Mrs Bennet and her nerves']);
  HW.ln('#b-1', 'Favourite character', ['', 'Elizabeth Bennet', 'and Mr Bennet, so dry!']);
  HW.chips('#b-1', 'Recommend it?', ['Yes!']); HW.chips('#b-1', 'Reread it?', ['Yes']);
  HW.ln('#b-1', 'Read next · similar books', ['', 'Persuasion, Emma, North and South']);`;
const TITLES = ['Pride and Prejudice', 'Jane Eyre', 'Little Women', 'Emma', 'Dracula', 'The Secret Garden', 'Persuasion', 'Frankenstein', 'Anne of Green Gables', 'Heidi', 'Peter Pan', 'Middlemarch', 'Treasure Island',
  'Wuthering Heights', 'Black Beauty', 'Sherlock Holmes', 'The Odyssey', 'North and South', 'Moby Dick', 'Little Princess', 'Kidnapped', 'Walden', 'Cranford', 'Ivanhoe', 'Rebecca of Sunnybrook'];
export const FILL_SHELF = (theme) => {
  const T = THEMES[theme];
  const cols = T.dark ? ['#9E4A78', '#C77A9F', '#7A3A62', '#E7A6C1', '#5E8A6E', '#B98A5A'] : ['#C2668D', '#E9A9C0', '#8E2F5E', '#F3CBD8', '#9DBFA6', '#E7C39A'];
  const ink = T.dark ? '#2A0F22' : '#33264F';
  return TITLES.map((t, k) => `{ const s = document.querySelector('#shelf1 a.sp[href="#b-${k + 1}"]'); s.style.background='${cols[(k * 5) % cols.length]}'; const h = Object.assign(document.createElement('span'), { className: 'hw', textContent: ${JSON.stringify(t)} }); h.style.color='${['#8E2F5E', '#7A3A62', '#9E4A78'].includes(cols[(k * 5) % cols.length]) ? '#FFF1F6' : ink}'; s.insertBefore(h, s.querySelector('span')); }`).join('\n');
};
export const FILL_MONTH = `
  HW.in('#m-1 .h1', 'January', 'font-size:44px;margin-left:16px');
  HW.td('#m-1 .tbl', [['1', 'Pride and Prejudice', 'Jane Austen', '432', '4.5 ★'], ['2', 'The Secret Garden', 'F. H. Burnett', '288', '4 ★'], ['3', 'Dracula', 'Bram Stoker', '418', '3.5 ★'], ['4', 'Persuasion', 'Jane Austen', '256', '5 ★']]);
  [12, 30, 0, 45, 22, 60, 80, 15, 0, 35, 40, 28, 70, 90, 10, 0, 25].forEach((n, k) => { if (n) HW.in('#m-1 .ppd i:nth-child(' + (k + 1) + ')', String(n), 'display:block;margin:22px 0 0 12px;font-size:24px'); });
  ['4', '1,394', '31', '1'].forEach((t, k) => HW.in('#m-1 .stat4 div:nth-child(' + (k + 1) + ') span', t, 'display:block;font-size:34px;margin:4px 0 0'));
  const cr = document.querySelectorAll('#m-1 .cr'); [['Jane Eyre', 6], ['Middlemarch', 2]].forEach(([t, n], k) => { cr[k].querySelector('.fld').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); [...cr[k].querySelectorAll('.prog i')].slice(0, n).forEach((i) => i.style.background = 'var(--ac)'); });
  document.querySelector('#m-1 .cvbox.sm').innerHTML = ${COVER('#5E8A6E', '#F4FFF6', 'Per&shy;sua&shy;sion', 'Jane Austen')}.replace('30px', '19px');
  HW.ln('#m-1', 'Book of the month', ['Persuasion', 'Anne Elliot!!', 'quiet, kind, perfect', 'ending made me cry'], 32);
  HW.ck('#m-1', 'Up next', ['Jane Eyre', 'Little Women', 'Emma'], [1, 0, 0]);
  HW.ln('#m-1', 'Month notes', ['Joined the library book club', 'Reading slump mid month, audiobooks helped', 'Goal for next month: 1 classic + 1 cozy read']);`;
export const FILL_YEAR = `
  HW.in('#year .h1', '2027', 'font-size:44px');
  HW.fld('#year', 'Books goal', '40'); HW.fld('#year', 'Pages goal', '12,000'); HW.fld('#year', 'Word for my reading year', 'curious');
  HW.fill('#year .b100 i', 23);
  [4, 3, 5, 2, 4, 5].forEach((n, m) => [...document.querySelectorAll('#year .bym > div:nth-child(' + (m + 1) + ') span i')].slice(0, n).forEach((i) => i.style.background = 'var(--ac)'));
  const shades = ['${'#F8E3EB'}', '${'#F3CBD8'}', 'var(--ac)', ''];
  const px = [...document.querySelectorAll('#year .pix i')];
  for (let d = 0; d < 31; d++) for (let m = 0; m < 6; m++) { const v = (d * 7 + m * 13) % 10; const c = v < 3 ? shades[0] : v < 7 ? shades[1] : v < 8 ? shades[2] : ''; if (c) px[d * 12 + m].style.background = c; }`;
export const FILL_TBR = `
  HW.td('#tbr .page.l .tbl', [['Jane Eyre', 'Charlotte Bronte', 'Classic', '✓', ''], ['Little Women', 'Louisa May Alcott', 'Classic', '✓', '✓'], ['Emma', 'Jane Austen', 'Romance', '', ''], ['Frankenstein', 'Mary Shelley', 'Horror', '✓', ''], ['Anne of Green Gables', 'L. M. Montgomery', 'Cozy', '', ''], ['Middlemarch', 'George Eliot', 'Literary', '✓', '']]);`;
export const FILL_CHALLENGE = `
  const rows = document.querySelectorAll('#challenge .chl');
  [[0, 'Middlemarch'], [1, 'The Secret Garden'], [2, 'Moby Dick'], [6, 'Persuasion'], [8, 'Dracula (audio)'], [10, 'Pride and Prejudice'], [13, 'Little Women']].forEach(([k, t]) => { rows[k].querySelector('i').innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-5px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="#33264F" stroke-width="3.2" stroke-linecap="round"/></svg>'; rows[k].querySelector('em').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); });`;

const mark = (dark = false) => `<div style="${abs(56, 1062, `display:flex;align-items:center;gap:10px;font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${dark ? '#F4C9DA' : P.muted};z-index:20`)}">
  <span style="width:26px;height:26px;border-radius:8px;background:${dark ? P.pink : P.rose};display:grid;place-items:center;color:${dark ? P.deep : '#fff'}">${ic('book', 15)}</span>QuietWins Reading Journal</div>`;
const shot = (body, o = {}) => photo(body + (o.mark === false ? '' : mark(o.dark)), { dark: o.dark, mark: false });
const badge = (x, y, big, small, rot = -10) => `<div style="${abs(x, y, `z-index:12;width:158px;height:158px;border-radius:50%;background:${P.rose};color:#fff;display:grid;place-items:center;text-align:center;transform:rotate(${rot}deg);box-shadow:0 18px 30px -14px rgba(46,15,36,.6)`)}"><div><div style="font:600 42px/1 Fraunces">${big}</div><div style="font:800 13.5px/1.2 Nunito;letter-spacing:.06em;margin-top:6px">${small}</div></div></div>`;

// ---------- the photos ----------
const PHOTOS = {
  async '01-cover'() {
    const sh = await spread('blush', 'shelf1', { fill: FILL_SHELF('blush') });
    const rv = await spread('plum', 'b-1', { fill: FILL_REVIEW });
    const cv = await spread('blush', 'cover');
    const T1 = tablet(sh, 560, 255, 900, { z: 5 });
    const T2 = tablet(rv, 620, 700, 470, { rot: -5, z: 7 });
    const T3 = tablet(cv, 1080, 80, 380, { rot: 6, z: 3 });
    return shot(`<div style="${abs(78, 92, 'width:500px;z-index:10')}">${kick('Digital reading journal')}
        ${title(`Reading<br>Journal &amp;<br>${em('Book Tracker')}`, 90)}
        <div style="width:440px">${lead('Hyperlinked for GoodNotes, Notability and Android tablets. Tap a spine, open its review.', P.muted, 22)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px;width:460px">${pill('129 pages', 'book')}${pill('100 book reviews', 'star')}${pill('5 colours', 'heart')}${pill('Dark mode', 'moon')}</div></div>
      ${T3.html}${T1.html}${T2.html}
      ${badge(390, 860, '3,100+', 'TAPPABLE<br>LINKS')}`);
  },

  async '02-whats-inside'() {
    const idx = await spread('blush', 'index');
    const T1 = tablet(idx, 760, 330, 680);
    const tiles = [['129', 'pages in every colour'], ['100', 'linked book review pages'], ['3,100+', 'links, every tab and spine tappable'], ['12', 'undated monthly reading logs'], ['50', 'reading challenge prompts'], ['5', 'colours, including dark mode'], ['40', 'TBR lines + wishlist + library loans'], ['60+', 'bookish stickers']];
    return shot(`<div style="${abs(80, 80, 'width:1340px;z-index:10')}">${kick('Everything you get')}${title(`One journal, ${em('all of this')} inside.`, 64)}</div>
      <div style="${abs(80, 260, 'width:640px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:10')}">${tiles.map(([n, t]) => `<div style="background:#fff;border-radius:22px;padding:20px 22px;box-shadow:0 14px 30px -20px rgba(46,15,36,.45)"><div style="font:600 42px/1 Fraunces;color:${P.rose}">${n}</div><div style="font:700 16.5px/1.35 Nunito;color:${P.plum};margin-top:8px">${t}</div></div>`).join('')}</div>
      ${T1.html}`);
  },

  async '03-bookshelf'() {
    const sh = await spread('blush', 'shelf1', { fill: FILL_SHELF('blush'), rects: { sp: ['#shelf1 a.sp[href="#b-1"]'], deco: ['#shelf1 .deco'], tabs: ['#shelf1 .tabs'] } });
    const rv = await spread('blush', 'b-1', { fill: FILL_REVIEW });
    const T = tablet(sh, 70, 280, 860, { z: 4 });
    const r = sh.rects;
    const p = T.at(r.sp, 't');
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('A bookshelf that links')}${title(`Write the title. ${em('Tap the spine.')}`, 60)}</div>
      ${T.html}${card(rv, 990, 330, 450, { label: 'Opens that book’s review page', z: 6 })}
      <svg style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:9;overflow:visible`)}"><path d="M${p.x} ${p.y} C ${p.x} 200, 1050 200, 1100 320" fill="none" stroke="${P.rose}" stroke-width="3" stroke-dasharray="8 7" stroke-linecap="round"/><path d="M1086 300l15 22 8-25" fill="none" stroke="${P.rose}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p.x}" cy="${p.y}" r="10" fill="${P.rose}" stroke="#fff" stroke-width="3.5"/></svg>
      ${callout(990, 760, 450, 'book', '100 spines, 100 review pages', 'Colour the spines by genre or rating. Each one is a link.')}`);
  },

  async '04-review'() {
    const rv = await spread('blush', 'b-1', { fill: FILL_REVIEW, rects: { cover: ['#b-1 .cvbox'], rating: ['#b-1', 'My rating'], spice: ['#b-1', 'Spice level'], mood: ['#b-1', 'The mood · circle any'], thoughts: ['#b-1', 'My thoughts'], quote: ['#b-1', 'Favourite character'], nav: ['#b-1 .mh .mnav'] } });
    const T = tablet(rv, 330, 255, 840);
    const r = rv.rects;
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('A review page for every book')}${title(`Remember ${em('why')} you loved it.`, 60)}</div>
      ${T.html}
      ${callout(40, 300, 260, 'book', 'Draw or paste the cover', 'Plus title, author, genre, pages, series and dates.', T.at(r.cover, 'l'))}
      ${callout(40, 590, 260, 'star', 'Stars & spice', 'Half stars too. Colour them in.', T.at(r.rating, 'l'))}
      ${callout(40, 850, 260, 'heart', 'Mood & tropes', 'Circle the vibe, note the tropes.', T.at(r.mood, 'l'))}
      ${callout(1200, 300, 260, 'arrows', 'Tap to move', 'Back to the shelf, next or previous book.', T.at(r.nav, 'r'))}
      ${callout(1200, 560, 260, 'sparkle', 'Your thoughts', 'One sentence, then as much as you like.', T.at(r.thoughts, 'r'))}
      ${callout(1200, 820, 260, 'heart', 'Quotes & characters', 'And would you recommend or reread it?', T.at(r.quote, 'r'))}`);
  },

  async '05-month-year'() {
    const mo = await spread('blush', 'm-1', { fill: FILL_MONTH });
    const yr = await spread('blush', 'year', { fill: FILL_YEAR });
    const T1 = tablet(mo, 470, 300, 960, { z: 4 });
    const T2 = tablet(yr, 70, 580, 520, { rot: -4, z: 6 });
    return shot(`<div style="${abs(80, 80, 'width:620px;z-index:10')}">${kick('Monthly logs & your year')}${title(`Watch your ${em('reading year')} grow.`, 58)}
        ${lead('12 undated months: books finished, pages per day, book of the month. Plus a year at a glance.')}</div>
      ${T1.html}${T2.html}
      <div style="${abs(1140, 228, 'z-index:9')}">${pill('Start any month', 'calendar')}</div>`);
  },

  async '06-lists'() {
    const ids = [['tbr', 'TBR · 40 lines', FILL_TBR], ['wish', 'Wishlist & library loans'], ['series', 'Series & genre tracker'], ['authors', 'Authors, DNF & rereads'], ['quotes', 'Favourite quotes'], ['club', 'Book club notes']];
    const shots = [];
    for (const [id, , f] of ids) shots.push(await spread('blush', id, f ? { fill: f } : {}));
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Every list a reader needs')}${title(`Your TBR, ${em('finally')} in one place.`, 60)}</div>
      ${ids.map(([, label], i) => card(shots[i], 95 + (i % 3) * 445, 270 + Math.floor(i / 3) * 400, 420, { label })).join('')}`);
  },

  async '07-challenge'() {
    const ch = await spread('rose', 'challenge', { fill: FILL_CHALLENGE });
    const wr = await spread('rose', 'wrap');
    const T1 = tablet(ch, 560, 250, 880, { z: 4 });
    return shot(`<div style="${abs(80, 90, 'width:440px;z-index:10')}">${kick('Reading challenge')}${title(`50 prompts to ${em('read wider.')}`, 60)}
        ${lead('From “a book under 250 pages” to “a book picked by a coin flip”. Plus a year wrap-up for your top 10.')}</div>
      ${card(wr, 80, 650, 470, { rot: -3, z: 6, label: 'Year in books wrap-up' })}${T1.html}`);
  },

  async '08-colours'() {
    const keys = ['blush', 'rose', 'berry', 'plum', 'plumnight'];
    const shots = [];
    for (const k of keys) shots.push(await spread(k, 'b-1', { fill: FILL_REVIEW }));
    const pos = [[80, 300, 640], [780, 300, 640], [80, 760, 410], [545, 760, 410], [1010, 760, 410]];
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('All 5 colours included')}${title(`Pick a colour for ${em('your shelf.')}`, 60)}</div>
      ${keys.map((k, i) => card(shots[i], pos[i][0], pos[i][1] - (i < 2 ? 70 : 0), pos[i][2], { label: THEMES[k].name + (THEMES[k].dark ? ' (dark mode)' : '') })).join('')}`, { mark: false });
  },

  async '09-stickers'() {
    const st = await spread('blush', 'stickers');
    const st2 = await spread('plumnight', 'stickers');
    return shot(`<div style="${abs(80, 90, 'width:520px;z-index:10')}">${kick('Bookish stickers')}${title(`Make every page ${em('yours.')}`, 62)}
        ${lead('Currently reading, DNF, five stars, plot twist, month names, star ratings and cozy decor. Copy and paste with the lasso tool.')}</div>
      ${card(st2, 120, 640, 470, { rot: -4, z: 4, label: 'Dark mode stickers' })}${tablet(st, 640, 230, 810).html}`);
  },

  async '10-how-it-works'() {
    const steps = [['download', 'Download', 'After you buy, open Purchases on Etsy and download the PDF in your colour.'], ['book', 'Open in your app', 'Import the PDF into GoodNotes, Notability, Xodo, Samsung Notes or similar.'], ['tap', 'Tap & read', 'Fill a spine, tap it, review the book. Duplicate any page you need more of.']];
    const apps = ['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil'];
    return shot(`<div style="${abs(80, 90, 'width:1340px;text-align:center;z-index:10')}">${kick('How it works', '#F4C9DA')}${title(`Ready in ${em('2 minutes.', P.pink)}`, 66, '#FFF1F6')}</div>
      <div style="${abs(110, 320, 'width:1280px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px;z-index:10')}">${steps.map(([i, t, d], k) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:28px;padding:34px 30px">
        <div style="display:flex;align-items:center;gap:14px"><span style="width:54px;height:54px;border-radius:50%;background:${P.pink};color:${P.deep};display:grid;place-items:center;font:600 26px Fraunces">${k + 1}</span>${ic(i, 30, P.pink)}</div>
        <div style="font:600 32px Fraunces;color:#FFF1F6;margin-top:22px">${t}</div><div style="font:600 19px/1.45 Nunito;color:#E9C3D3;margin-top:10px">${d}</div></div>`).join('')}</div>
      <div style="${abs(110, 735, 'width:1280px;text-align:center;z-index:10')}"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${apps.map((t) => pill(t, 'check')).join('')}</div></div>
      <div style="${abs(110, 840, 'width:1280px;display:grid;grid-template-columns:1fr 1fr;gap:28px;z-index:10;font:600 18px/1.5 Nunito;color:#E9C3D3')}">
        <div><b style="color:#FFF1F6;font-weight:800">In the download:</b> 5 PDFs, one per colour (Blush, Rose, Berry, Plum, Plum Night). Each is the full 129-page journal.</div>
        <div><b style="color:#FFF1F6;font-weight:800">Good to know:</b> digital download, nothing is shipped. Landscape, undated, for iPad, Android tablets and Chromebooks. Personal use.</div></div>`, { dark: true });
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const browser = await chromium.launch();
  await initShots(browser);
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
}
