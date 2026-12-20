// Etsy listing photos for the Reading Journal DARK EDITION (a separate listing: 4 dark colours).
//   node make_photos_dark.mjs        all photos -> listing-photos-dark/
//   node make_photos_dark.mjs 01 10  only some
// Same real pages and the same photo layouts as make_photos.mjs, with the dark colours swapped in.
import { readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { E, runPhotos, PHOTOS, shot, laptop, spread, FILL_SHELF, FILL_REVIEW, FILL_TBR, FILL_QUICK } from './make_photos.mjs';
import { THEMES } from './build.mjs';
import { tablet, card, callout, ic, kick, title, em, lead, pill, abs, P, W, H } from '../adhd-digital-planner-2027/make_photos.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const font = (fam, file, w = 400) => `@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/' + file).toString('base64')}) format('woff2')}`;
const FX = `<style>${font('Allura', 'allura-latin-400-normal.woff2')}${font('Corm', 'cormorant-garamond-latin-600-normal.woff2', 600)}</style>`;
const GOLD = '#E8C47E', MOON = '#FFF4DC', SOFT = '#CBD3EA';
// Night sky background for the dark-only photos (sits over the shop's plum background).
const night = (extra = '') => `<div style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:0;background:radial-gradient(900px 620px at 50% 38%,rgba(232,196,126,.16),transparent 62%),radial-gradient(800px 600px at 100% 0%,#3A1735 0,transparent 60%),radial-gradient(700px 600px at 0% 100%,#24123A 0,transparent 62%),linear-gradient(170deg,#121A30,#0B0F1D 60%,#1A0D1E)`)}"></div>
  ${[[120, 140, 2], [260, 70, 1.5], [1380, 120, 2], [1250, 60, 1.4], [70, 520, 1.6], [1440, 560, 1.8], [620, 40, 1.2], [930, 70, 1.6], [180, 960, 1.4], [1350, 980, 1.5]].map(([x, y, r]) => `<div style="${abs(x, y, `width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:${MOON};opacity:.8;box-shadow:0 0 ${r * 6}px ${MOON};z-index:1`)}"></div>`).join('')}${extra}`;
const moonIc = (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="${GOLD}"/></svg>`;
const darkPill = (t, icon) => pill(t, icon, `background:rgba(255,255,255,.10);color:#FFF4E8;box-shadow:0 0 0 1.5px rgba(255,255,255,.16) inset`);
const darkMark = `<div style="${abs(56, 1062, `display:flex;align-items:center;gap:10px;font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${SOFT};z-index:20`)}"><span style="width:26px;height:26px;border-radius:8px;background:${GOLD};display:grid;place-items:center;color:#0D1322">${ic('book', 15)}</span>QuietWins Reading Journal · Dark Edition</div>`;
const FILL_CLUB = `
  const ln = (sel, arr, gap = 32) => { const l = document.querySelector(sel); if (!l) return; l.style.position = 'relative'; arr.forEach((t, k) => { if (t) l.appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t, style: 'position:absolute;left:4px;top:' + (k * gap) + 'px' })); }); };
  const ls = document.querySelectorAll('#club .ln'); [['Persuasion, Jane Austen', 'Sunday, at Maya', 'Bring: snacks + tabs'], ['Was Anne right to wait?', 'Favourite letter line', 'Who would we cast?'], ['Everyone loved the ending', 'Sam thought it was slow', 'Next month: Jane Eyre']].forEach((a, k) => { if (ls[k]) { ls[k].style.position = 'relative'; a.forEach((t, j) => ls[k].appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t, style: 'position:absolute;left:4px;top:' + (j * 32) + 'px' }))); } });`;


E.out = 'listing-photos-dark/';
E.th = {
  '01-shelf1': 'espresso', '01-mb-1': 'midnight', '01-q-1': 'forest',
  '02-index': 'midnight',
  '03-shelf1': 'midnight', '03-b-1': 'midnight',
  '04-b-1': 'espresso',
  '05-mb-1': 'forest', '05-b-1': 'forest',
  '06-q-1': 'plumnight',
  '07-m-1': 'midnight', '07-year': 'espresso',
  '08-lists': 'forest',
  '09-goals': 'espresso', '09-challenge': 'espresso', '09-classics': 'espresso',
  '11-stickers': 'midnight', '11-stickers2': 'plumnight'
};
E.text = {
  '01-kick': 'Book tracker · Reading journal · Dark mode',
  '01-sub': 'Dark Edition',
  '01-pill': '4 dark colours',
  '01-badge': '4', '01-badge2': 'DARK<br>COLOURS',
  '02-tile': ['4', 'dark colours: Plum Night, Midnight Ink, Forest Night, Espresso'],
  '10-keys': ['plumnight', 'midnight', 'forest', 'espresso'],
  '10-pos': [[210, 225, 520], [770, 225, 520], [210, 665, 520], [770, 665, 520]],
  '10-kick': 'All 4 dark colours included',
  '10-title': 'Easy on your eyes, <em style="font-style:italic;color:#B24B79">day or night.</em>',
  '11-label': 'Plum Night stickers',
  '12-files': '4 PDFs, one per colour (Plum Night, Midnight Ink, Forest Night, Espresso). Each is the full 256-page journal.'
};

// ---------- new thumbnail: one big, clear night scene ----------
PHOTOS['01-cover'] = async () => {
  const sh = await spread('midnight', 'shelf1', { fill: FILL_SHELF('midnight') });
  const rv = await spread('espresso', 'b-1', { fill: FILL_REVIEW });
  const q = await spread('forest', 'q-1', { fill: FILL_QUICK });
  const T = tablet(sh, 310, 318, 880, { z: 6 });
  const sw = ['plumnight', 'midnight', 'forest', 'espresso'].map((k) => `<i style="width:30px;height:30px;border-radius:50%;background:${THEMES[k].paper};box-shadow:0 0 0 3px ${THEMES[k].accent}"></i>`).join('');
  return shot(`${FX}${night()}
    <div style="${abs(0, 52, `width:${W}px;text-align:center;z-index:10`)}">
      <div style="font:800 17px Nunito;letter-spacing:.3em;text-transform:uppercase;color:${GOLD}">Book tracker · GoodNotes · iPad</div>
      <div style="font:400 132px/1 Allura;color:${MOON};margin-top:10px;text-shadow:0 0 40px rgba(232,196,126,.35)">Dark Mode</div>
      <div style="font:600 70px/1 Corm;letter-spacing:.16em;text-transform:uppercase;color:#FFFFFF;margin-top:2px;padding-left:.16em">Reading Journal</div></div>
    ${card(rv, 20, 540, 390, { rot: -7, z: 4 })}${card(q, 1090, 540, 390, { rot: 7, z: 4 })}
    ${T.html}
    <div style="${abs(1112, 58, `z-index:12;width:150px;height:150px;border-radius:50%;background:${GOLD};color:#1A1530;display:grid;place-items:center;text-align:center;transform:rotate(9deg);box-shadow:0 18px 34px -14px rgba(0,0,0,.7)`)}"><div><div style="font:600 40px/1 Fraunces">4</div><div style="font:800 13px/1.2 Nunito;letter-spacing:.08em;margin-top:4px">DARK<br>COLOURS</div><div style="display:flex;gap:4px;justify-content:center;margin-top:8px">${sw.replaceAll('30px', '14px').replaceAll('3px', '1.5px')}</div></div></div>
    <div style="${abs(0, 1010, `width:${W}px;display:flex;justify-content:center;gap:12px;z-index:11`)}">${darkPill('256 pages', 'book')}${darkPill('200 books', 'star')}${darkPill('7,100+ links', 'tap')}${darkPill('Easy on your eyes', 'moon')}</div>`, { dark: true, mark: false });
};

// ---------- 6 extra photos (13-18) ----------
PHOTOS['13-night'] = async () => {
  const rv = await spread('midnight', 'b-1', { fill: FILL_REVIEW });
  const T = tablet(rv, 560, 250, 900, { z: 6 });
  return shot(`${night()}<div style="${abs(70, 120, 'width:460px;z-index:10')}">${moonIc(64)}${kick('Dark Edition', GOLD)}${title(`Made for reading ${em('at night.', GOLD)}`, 64, '#FFFFFF')}
      ${lead('Dark pages don\'t light up the room. Write your review in bed, right after the last chapter.', SOFT, 22)}
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:34px;align-items:flex-start">${darkPill('Softer on your eyes', 'moon')}${darkPill('Same 256 pages', 'book')}${darkPill('4 night colours', 'sparkle')}</div></div>
    ${T.html}${darkMark}`, { dark: true, mark: false });
};
PHOTOS['14-covers'] = async () => {
  const keys = ['plumnight', 'midnight', 'forest', 'espresso'];
  const shots = []; for (const k of keys) shots.push(await spread(k, 'cover'));
  const pos = [[210, 225], [770, 225], [210, 665], [770, 665]];
  return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('4 covers, one in each colour')}${title(`Write your ${em('name')} on the cover.`, 60)}</div>
    ${keys.map((k, i) => card(shots[i], pos[i][0], pos[i][1], 520, { label: THEMES[k].name })).join('')}`, { mark: false });
};
PHOTOS['15-tbr'] = async () => {
  const tb = await spread('espresso', 'tbr', { fill: FILL_TBR });
  const wi = await spread('espresso', 'wish');
  const T = tablet(tb, 330, 270, 840, { z: 5 });
  return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('TBR, wishlist & library')}${title(`Never lose a ${em('book rec')} again.`, 60)}</div>
    ${T.html}
    ${callout(40, 330, 270, 'book', '40-book TBR', 'Title, author, genre, owned and priority.')}
    ${callout(40, 600, 270, 'heart', 'Wishlist', 'Books to buy, with price and release date.')}
    ${callout(1195, 330, 270, 'calendar', 'Library loans', 'Due dates, holds and books lent to friends.')}
    ${card(wi, 1165, 610, 280, { rot: 3, z: 7, label: 'Wishlist & library page' })}`);
};
PHOTOS['16-wrap'] = async () => {
  const wr = await spread('forest', 'wrap');
  const qu = await spread('forest', 'quotes');
  const T = tablet(wr, 520, 250, 930, { z: 5 });
  return shot(`<div style="${abs(80, 100, 'width:420px;z-index:10')}">${kick('Year wrap-up & quotes')}${title(`Your year in ${em('books.')}`, 60)}
      ${lead('At the end of the year: your top 10, favourite characters, best quotes and how much you read.')}</div>
    ${card(qu, 70, 620, 430, { rot: -3, z: 6, label: 'Favourite quotes, 2 spreads' })}${T.html}`);
};
PHOTOS['17-devices'] = async () => {
  const sh = await spread('plumnight', 'shelf1', { fill: FILL_SHELF('plumnight') });
  const rv = await spread('midnight', 'b-1', { fill: FILL_REVIEW });
  const T = tablet(rv, 760, 410, 700, { z: 7 });
  return shot(`${night()}<div style="${abs(0, 70, `width:${W}px;text-align:center;z-index:10`)}">${kick('Works where you read', GOLD)}${title(`iPad, Android tablets ${em('&amp; Chromebooks', GOLD)}`, 56, '#FFFFFF')}</div>
    ${laptop(sh, 50, 400, 640, { z: 5 })}${T.html}
    <div style="${abs(0, 990, `width:${W}px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;z-index:11`)}">${['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil'].map((t) => darkPill(t, 'check')).join('')}</div>`, { dark: true, mark: false });
};
PHOTOS['18-club'] = async () => {
  const cl = await spread('plumnight', 'club', { fill: FILL_CLUB });
  const T = tablet(cl, 330, 270, 840, { z: 5 });
  return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Book club pages')}${title(`Bring your notes to ${em('book club.')}`, 60)}</div>
    ${T.html}
    ${callout(40, 380, 260, 'book', 'Meeting notes', 'Book, date, host and what to bring.')}
    ${callout(40, 640, 260, 'sparkle', 'Questions', 'Write them down before you meet.')}
    ${callout(1200, 380, 260, 'heart', 'What we talked about', 'Plus the club rating and next month\'s pick.')}
    ${callout(1200, 640, 260, 'star', 'Reading bingo', 'Play it together with your club.')}`);
};

await runPhotos(process.argv.slice(2));

// Final upload order (18 photos): listing-photos-dark-final/NN-name.jpg
const ORDER = ['01-cover', '10-colours', '02-whats-inside', '03-bookshelf', '04-review', '13-night', '05-moodboard', '06-quick-log', '07-month-year', '08-lists', '09-challenges', '15-tbr', '14-covers', '16-wrap', '18-club', '11-stickers', '17-devices', '12-how-it-works'];
const FIN = HERE + 'listing-photos-dark-final/';
mkdirSync(FIN, { recursive: true });
ORDER.forEach((n, i) => { try { copyFileSync(HERE + 'listing-photos-dark/' + n + '.jpg', FIN + String(i + 1).padStart(2, '0') + '-' + n.slice(3) + '.jpg'); } catch {} });
