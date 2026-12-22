// Etsy listing photos for the Ultimate 2027 Planner, 3000 x 2250 (4:3) JPGs in listing-photos/.
//   node make_photos.mjs          all photos
//   node make_photos.mjs 01 04    only some
// Every page on a screen is a real planner page, rendered from the same HTML as the PDFs. The backdrops and
// ornaments are our own vector art. No AI images are used in these photos.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES, SIZES, FONTS, fillVec, vecColors, COVER_NAMES } from './build.mjs';
import { STICKERS, stickerSvg } from './stickers.mjs';
import { bow, sprig, star4, moon, bouquet } from './art.mjs';
import { illoSticker, PAL } from './illus.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'listing-photos/';
const SHOTS = HERE + 'dist/shots/';
mkdirSync(OUT, { recursive: true });
mkdirSync(SHOTS, { recursive: true });
const W = 3000, H = 2250;
const L = THEMES.lilac, R = THEMES.rose, N = THEMES.night;

// ---------- real page screenshots ----------
const cache = new Map();
async function shots(browser, list) { // list of [theme, O, id]
  const byEd = {};
  for (const [t, o, id] of list) { const k = t + o; (byEd[k] ||= { t, o, ids: new Set() }).ids.add(id); }
  for (const { t, o, ids } of Object.values(byEd)) {
    const need = [...ids].filter((id) => !existsSync(`${SHOTS}${t}-${o}-${id}.png`));
    if (!need.length) continue;
    const [pw, ph] = SIZES[o];
    const page = await browser.newPage({ viewport: { width: pw, height: ph }, deviceScaleFactor: 2.4 });
    const { html } = buildHtml(t, o, 'mon');
    const head = html.slice(0, html.indexOf('<section '));
    const secs = html.slice(head.length).split('<section ').slice(1).map((x) => '<section ' + x.replace(/<\/body><\/html>$/, ''));
    for (const id of need) {
      const sec = secs.find((x) => (x.slice(0, 300).match(/^<section class="pg[^"]*"[^>]*? id="([^"]+)"/) || [])[1] === id);
      await page.setContent(head + sec + '</body></html>', { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(fillVec, vecColors(THEMES[t]));
      await page.screenshot({ path: `${SHOTS}${t}-${o}-${id}.png`, clip: { x: 0, y: 0, width: pw, height: ph } });
    }
    await page.close();
  }
}
const src = (t, o, id) => `file://${SHOTS}${t}-${o}-${id}.png`;

// ---------- building blocks ----------
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
/** Tablet with a real page on screen. o = 'P' or 'L'. w = outer width. */
function tablet(t, o, id, x, y, w, { rot = 0, z = 3, frame = 'dark' } = {}) {
  const [pw, ph] = SIZES[o];
  const bz = w * (o === 'P' ? 0.045 : 0.034), sw = w - bz * 2, sh = sw * ph / pw, h = sh + bz * 2;
  const body = frame === 'light'
    ? 'background:linear-gradient(145deg,#FFFFFF,#EFEAF5 45%,#D9D1E6);box-shadow:0 0 0 2px #CFC6DE,0 50px 90px -40px rgba(31,42,74,.55)'
    : 'background:linear-gradient(150deg,#4A4F63,#1B1E2B 30%,#11131C 66%,#3C4155);box-shadow:0 0 0 1.5px rgba(255,255,255,.14) inset,0 50px 90px -40px rgba(20,24,45,.6)';
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;border-radius:${w * 0.055}px;transform:rotate(${rot}deg);z-index:${z};${body}`)}">
    <img src="${src(t, o, id)}" style="${abs(bz, bz, `width:${sw}px;height:${sh}px;border-radius:${w * 0.022}px`)}"></div>`;
}
const tabletH = (o, w) => { const [pw, ph] = SIZES[o]; const bz = w * (o === 'P' ? 0.045 : 0.034); return (w - bz * 2) * ph / pw + bz * 2; };
/** A page as a loose sheet (no device), with soft shadow. */
const sheet = (t, o, id, x, y, w, { rot = 0, z = 2, r = 14 } = {}) => { const [pw, ph] = SIZES[o]; return `<img src="${src(t, o, id)}" style="${abs(x, y, `width:${w}px;height:${w * ph / pw}px;border-radius:${r}px;transform:rotate(${rot}deg);z-index:${z};box-shadow:0 30px 60px -30px rgba(31,42,74,.45),0 0 0 1px rgba(31,42,74,.06)`)}">`; };
const stylus = (x, y, len, ang) => `<div style="${abs(x, y, `width:${len}px;height:26px;z-index:14;transform-origin:0 50%;transform:rotate(${ang}deg);filter:drop-shadow(0 18px 14px rgba(31,42,74,.3))`)}"><svg width="${len}" height="26" viewBox="0 0 ${len} 26"><defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F1EEF6"/><stop offset="1" stop-color="#CFC8DC"/></linearGradient></defs><path d="M0 13 L40 3 H${len - 13} a10 10 0 0 1 0 20 H40 Z" fill="url(#sb)"/><path d="M0 13 L14 10 V16 Z" fill="#545A72"/></svg></div>`;

const C = { navy: '#26315A', lilac: '#8B78C4', mist: '#EFE9F9', cream: '#FFFCF8', blush: '#F5C4D2', gold: '#D2AF74', muted: '#6F7390', pink: '#C8728F', blue: '#5F8BBD', mauve: '#A8698C' };
const kick = (x, y, t, col = C.lilac, st = '') => `<div style="${abs(x, y, `font:500 30px Jost;letter-spacing:.32em;text-transform:uppercase;color:${col};z-index:12;${st}`)}">${t}</div>`;
const title = (x, y, html, size = 132, col = C.navy, st = '') => `<div style="${abs(x, y, `font:600 ${size}px/1.02 Corm;color:${col};z-index:12;${st}`)}">${html}</div>`;
const em = (t, col = C.lilac) => `<em style="font-style:italic;font-weight:500;color:${col}">${t}</em>`;
const lead = (x, y, t, w = 900, col = C.muted, st = '') => `<div style="${abs(x, y, `width:${w}px;font:400 36px/1.5 Jost;color:${col};z-index:12;${st}`)}">${t}</div>`;
const pill = (t, dark = false) => `<span style="display:inline-flex;align-items:center;gap:12px;padding:16px 28px;border-radius:999px;background:${dark ? 'rgba(255,255,255,.1)' : '#FFFFFFE6'};border:2px solid ${dark ? 'rgba(236,231,244,.35)' : '#D9D1E6'};font:500 27px Jost;letter-spacing:.14em;text-transform:uppercase;color:${dark ? '#ECE7F5' : C.navy}">${t}</span>`;
const pills = (x, y, list, dark, st = '') => `<div style="${abs(x, y, `display:flex;flex-wrap:wrap;gap:16px;z-index:12;${st}`)}">${list.map((p) => pill(p, dark)).join('')}</div>`;
const label = (x, y, t, w, col = C.muted) => `<div style="${abs(x, y, `width:${w}px;text-align:center;font:500 25px Jost;letter-spacing:.24em;text-transform:uppercase;color:${col};z-index:12`)}">${t}</div>`;
const seal = (x, y, big, small, dark = false) => `<div style="${abs(x, y, `width:300px;height:300px;border-radius:50%;background:${dark ? '#ECE7F4' : C.navy};color:${dark ? C.navy : '#FBF8F3'};display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:13;box-shadow:0 0 0 10px ${dark ? 'rgba(236,231,244,.25)' : 'rgba(31,42,74,.12)'},0 30px 50px -20px rgba(20,24,45,.5);outline:2px solid ${C.gold};outline-offset:-16px`)}"><b style="font:600 104px/1 Corm">${big}</b><span style="font:500 22px Jost;letter-spacing:.24em;text-transform:uppercase;margin-top:4px;text-align:center;line-height:1.35">${small}</span></div>`;
const callout = (x, y, n, t, dark = false) => `<div style="${abs(x, y, `display:flex;align-items:center;gap:18px;z-index:15;padding:14px 26px 14px 14px;border-radius:999px;background:${dark ? '#ECE7F4' : '#fff'};box-shadow:0 20px 40px -20px rgba(31,42,74,.45);border:2px solid #E2DBEC`)}"><b style="width:54px;height:54px;border-radius:50%;background:${C.lilac};color:#fff;display:flex;align-items:center;justify-content:center;font:600 30px Corm">${n}</b><span style="font:500 27px Jost;letter-spacing:.08em;color:${C.navy}">${t}</span></div>`;
const dot = (x, y) => `<div style="${abs(x - 16, y - 16, `width:32px;height:32px;border-radius:50%;background:${C.lilac};border:6px solid #fff;z-index:15;box-shadow:0 6px 14px rgba(31,42,74,.35)`)}"></div>`;

// backdrops: our own vector ornaments on soft colour
function backdrop(kind = 'mist') {
  const bgs = {
    mist: `radial-gradient(120% 90% at 20% 10%,#F7F4FB 0,#ECE7F4 55%,#E2DAEE 100%)`,
    blush: `radial-gradient(120% 90% at 80% 10%,#FCF6F7 0,#F6E6EB 55%,#EED6DD 100%)`,
    night: `radial-gradient(120% 90% at 30% 0%,#2C3660 0,#1F2A4A 50%,#141B33 100%)`,
    pastel: `linear-gradient(125deg,#F4EEFC 0,#F7EAF4 45%,#FCE8EF 75%,#EAF1FB 100%)`,
    cream: `radial-gradient(120% 90% at 50% 0%,#FFFDF9 0,#FBF8F3 60%,#F1ECE4 100%)`,
  };
  const night = kind === 'night';
  const starsc = night ? '#C3A46B' : '#C9BEDD';
  const stars = [[120, 140, 30], [2840, 220, 24], [2700, 2060, 34], [210, 2010, 22], [1500, 90, 18], [2920, 1180, 20], [90, 1150, 18]]
    .map(([x, y, s]) => `<div style="${abs(x, y, 'z-index:1')}">${star4(s, starsc)}</div>`).join('');
  return `<div style="${abs(0, 0, `width:${W}px;height:${H}px;background:${bgs[kind]}`)}"></div>${stars}`;
}
const corner = (x, y, w, rot = 0, a = C.lilac, b = C.blush) => `<div style="${abs(x, y, `z-index:2;transform:rotate(${rot}deg)`)}">${bouquet(w, a, b, '#9BA3BC')}</div>`;
const page = (body, kind) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden}</style></head><body>${backdrop(kind)}${body}</body></html>`;

const cute = (n, x, y, s, rot = 0) => `<div style="${abs(x, y, `z-index:13;transform:rotate(${rot}deg);filter:drop-shadow(0 14px 16px rgba(38,49,90,.18))`)}">${illoSticker(n, PAL.light, s)}</div>`;
const badge = (big, small, col) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:250px;height:250px;border-radius:50%;background:#fff;border:6px solid ${col};box-shadow:0 24px 40px -24px rgba(38,49,90,.45)"><b style="font:600 92px/1 Corm;color:${C.navy}">${big}</b><span style="font:700 24px Round;letter-spacing:.16em;text-transform:uppercase;color:${col};margin-top:4px">${small}</span></div>`;
const script = (x, y, t, size = 84, col = C.pink, st = '') => `<div style="${abs(x, y, `font:400 ${size}px Pinyon;color:${col};z-index:12;white-space:nowrap;${st}`)}">${t}</div>`;

// ---------- photos ----------
const PHOTOS = {
  // v3: bright, cute and colour-coded. 00 is the new main thumbnail.
  '00-v3-thumbnail': {
    need: [['lilac', 'P', 'd20270314'], ['lilac', 'L', 'home'], ['lilac', 'P', 'm202704']],
    kind: 'pastel',
    html: () => `
      <div style="${abs(140, 190, 'font:700 34px Round;letter-spacing:.3em;color:' + C.lilac + ';z-index:12')}">DIGITAL PLANNER · GOODNOTES</div>
      ${title(130, 250, `2027<br>${em('Planner', C.pink)}`, 250)}
      ${script(150, 790, 'cute, colour-coded & hyperlinked', 80, C.lilac)}
      <div style="${abs(140, 1010, 'display:flex;gap:34px;z-index:12')}">${badge('775+', 'pages', C.lilac)}${badge('302', 'stickers', C.pink)}${badge('3', 'colours', C.blue)}</div>
      <div style="${abs(150, 1340, 'display:flex;flex-wrap:wrap;gap:18px;width:1150px;z-index:12')}">${['Portrait + landscape', 'Mon or Sun start', 'Dark mode', '+ Google & Outlook buttons'].map((t) => `<span style="padding:18px 32px;border-radius:999px;background:#fff;font:700 30px Round;color:${C.navy};box-shadow:0 14px 30px -18px rgba(38,49,90,.4)">${t}</span>`).join('')}</div>
      ${tablet('lilac', 'L', 'home', 1310, 250, 1560, { z: 3, frame: 'light' })}
      ${tablet('lilac', 'P', 'm202704', 1240, 980, 690, { rot: -4, z: 5, frame: 'light' })}
      ${tablet('lilac', 'P', 'd20270314', 2150, 1010, 690, { rot: 4, z: 6, frame: 'light' })}
      ${cute('bow', 2580, 70, 250, 12)}${cute('coffee', 1980, 1830, 210, -8)}${cute('strawberry', 2780, 1830, 170, 10)}${cute('sparkles', 1210, 130, 160)}
      ${cute('tulip', 1080, 1840, 190, -6)}${cute('star', 950, 560, 150, 10)}${cute('hearts', 2860, 820, 140, 0)}`,
  },
  '00b-v3-sections': {
    need: [['lilac', 'P', 'year'], ['lilac', 'P', 'm202705'], ['lilac', 'P', 'w12'], ['lilac', 'P', 'd20270314'], ['lilac', 'P', 'fin1']],
    kind: 'cream',
    html: () => {
      const S = [['year', 'Year', C.gold, 'goals & calendar'], ['m202705', 'Months', C.lilac, '14 months'], ['w12', 'Weeks', C.blue, '62 weeks'], ['d20270314', 'Days', C.pink, '426 days'], ['fin1', 'Life', C.mauve, '38 pages']];
      return `${kick(150, 170, 'Colour-coded sections', C.lilac)}${title(150, 240, `Every section has ${em('its own colour', C.pink)}`, 120)}
      ${S.map(([id, n, col, sub], i) => { const x = 140 + i * 560, rot = [-3, 2, -2, 3, -1][i]; return `${tablet('lilac', 'P', id, x, 640, 500, { rot, frame: 'light' })}
        <div style="${abs(x + 70, 1430, `width:360px;text-align:center;z-index:12`)}"><span style="display:inline-block;padding:14px 40px;border-radius:999px;background:${col};font:700 34px Round;letter-spacing:.12em;color:#fff">${n.toUpperCase()}</span><div style="font:500 30px Jost;color:${C.muted};margin-top:16px">${sub}</div></div>`; }).join('')}
      ${script(150, 1750, 'Pastel tabs, washi tape, cute art & a little quote on every day', 74, C.lilac)}
      ${cute('calendar', 2700, 120, 190, 8)}${cute('bow', 2400, 1880, 180, -10)}${cute('coffee', 2700, 1850, 180, 6)}`;
    },
  },
  '00c-v3-stickers': {
    need: [['lilac', 'P', 'stk17'], ['lilac', 'P', 'stk24']],
    kind: 'pastel',
    html: () => {
      const names = ['coffee', 'latte', 'books', 'pencil', 'washi', 'notebook', 'laptop', 'bulb', 'piggy', 'bag', 'gift', 'candle', 'bath', 'plant', 'tulip', 'sun', 'icecream', 'pumpkin', 'tree', 'snowflake', 'bow', 'star', 'strawberry', 'cloud'];
      return `${kick(150, 170, 'Sticker book + PNG files', C.pink)}${title(150, 240, `302 stickers, ${em('24 packs', C.pink)}`, 124)}
      ${lead(156, 420, 'Our own cute illustrations, words, dates, labels and bows. Lasso, copy and paste them in the planner, or use the transparent PNGs.', 1250)}
      ${names.map((n, i) => cute(n, 160 + (i % 6) * 215, 720 + Math.floor(i / 6) * 330, 190, [-6, 4, -3, 6, -5, 3][i % 6])).join('')}
      ${tablet('lilac', 'P', 'stk24', 1560, 330, 640, { rot: -3, frame: 'light' })}${tablet('lilac', 'P', 'stk17', 2230, 420, 640, { rot: 4, frame: 'light' })}`;
    },
  },
  '01-thumbnail': {
    need: [['lilac', 'P', 'cover'], ['lilac', 'L', 'home'], ['night', 'P', 'd20270114']],
    kind: 'mist',
    html: () => `
      ${corner(-120, 1650, 640, 90)}
      ${tablet('night', 'P', 'd20270114', 1980, 520, 760, { rot: 5, z: 2 })}
      ${tablet('lilac', 'L', 'home', 1080, 760, 1500, { z: 4 })}
      ${tablet('lilac', 'P', 'cover', 2160, 240, 640, { rot: -3, z: 5, frame: 'light' })}
      ${stylus(1220, 2050, 900, -8)}
      ${kick(150, 230, 'QuietWins · Digital planner')}
      ${title(150, 310, `The Ultimate<br>${em('2027')} Planner`, 178)}
      ${lead(156, 720, 'Hyperlinked for GoodNotes & Notability. Portrait and landscape, light and dark.', 820)}
      ${pills(150, 1000, ['775+ pages', '3 colourways', '300+ stickers'], false, 'width:820px')}
      ${seal(170, 1280, '14', 'months<br>Nov 2026 – Dec 2027')}
      <div style="${abs(560, 1340, 'z-index:12')}">${bow(260, C.lilac, C.navy)}</div>`,
  },
  '02-whats-inside': {
    need: ['home', 'year', 'm202703', 'w12', 'd20270314', 'life', 'notes', 'stk'].map((id) => ['lilac', 'P', id]),
    kind: 'cream',
    html: () => {
      const items = [['home', 'Home dashboard'], ['year', 'Year & goals'], ['m202703', '14 months'], ['w12', '60+ weekly pages'], ['d20270314', '426 daily pages'], ['life', 'Life dashboard'], ['notes', 'Notes & templates'], ['stk', 'Sticker book']];
      const sw = 560, gx = 110, x0 = (W - (4 * sw + 3 * gx)) / 2;
      return `${kick(0, 150, 'What\u2019s inside', C.lilac, `width:${W}px;text-align:center`)}${title(0, 220, `Everything for your ${em('year')}, in one file`, 120, C.navy, `width:${W}px;text-align:center`)}
      ${items.map(([id, t], i) => { const x = x0 + (i % 4) * (sw + gx), y = 520 + Math.floor(i / 4) * 860; return sheet('lilac', 'P', id, x, y, sw) + label(x - 40, y + sw * 4 / 3 + 34, t, sw + 80, C.navy); }).join('')}`;
    },
  },
  '03-hyperlinked': {
    need: [['lilac', 'P', 'd20270314']],
    kind: 'mist',
    html: () => {
      const w = 1200, x = 1560, y = 210;
      return `${kick(150, 300, 'Tap, don\u2019t scroll')}${title(150, 380, `Fully ${em('hyperlinked')}`, 150)}
      ${lead(156, 600, 'Over 26,000 links in every file. Tap a tab, a date or an arrow and jump straight there.', 1100)}
      ${[['1', 'Side tabs: Home, 2027, every month, Life, Notes, Stickers'], ['2', 'Every date on every calendar opens its day'], ['3', 'Breadcrumbs take you back up'], ['4', 'Arrows to the previous and next page'], ['5', 'Each day links to its week']].map(([n, t], i) => callout(150, 900 + i * 190, n, t)).join('')}
      ${tablet('lilac', 'P', 'd20270314', x, y, w)}`;
    },
  },
  '04-colourways': {
    need: [['lilac', 'P', 'm202703'], ['rose', 'P', 'm202703'], ['night', 'P', 'm202703']],
    kind: 'mist',
    html: () => `${kick(0, 150, 'Choose your look', C.lilac, `width:${W}px;text-align:center`)}${title(0, 220, `3 colourways ${em('included')}`, 130, C.navy, `width:${W}px;text-align:center`)}
      ${[['lilac', 'Lavender Dream'], ['rose', 'Blush Ribbon'], ['night', 'Midnight Navy · dark mode']].map(([t, n], i) => { const x = 230 + i * 900, w = 740; return tablet(t, 'P', 'm202703', x, 520, w, { rot: [-2, 0, 2][i] }) + label(x - 40, 520 + tabletH('P', w) + 60, n, w + 80, C.navy); }).join('')}`,
  },
  '05-portrait-landscape': {
    need: [['lilac', 'P', 'w12'], ['lilac', 'L', 'w12']],
    kind: 'blush',
    html: () => `${kick(150, 220, 'Your tablet, your way')}${title(150, 300, `Portrait ${em('&')}<br>landscape`, 150)}
      ${lead(156, 640, 'Both layouts are included, each with a Monday or a Sunday start. Pages are designed for each layout, not squeezed.', 900)}
      ${tablet('lilac', 'P', 'w12', 180, 1000, 640, { rot: -2 })}
      ${tablet('lilac', 'L', 'w12', 1150, 520, 1700, { z: 4 })}
      ${label(1150, 520 + tabletH('L', 1700) + 50, 'Landscape · 1080 × 810', 1700, C.navy)}${label(140, 1000 + tabletH('P', 640) + 30, 'Portrait · 810 × 1080', 720, C.navy)}`,
  },
  '06-monthly': {
    need: ['m202703', 'm202703-goals', 'm202703-habits', 'm202703-well', 'm202703-budget', 'm202703-mem', 'm202703-reset'].map((id) => ['lilac', 'P', id]),
    kind: 'cream',
    html: () => {
      const ids = ['m202703', 'm202703-goals', 'm202703-habits', 'm202703-well', 'm202703-budget', 'm202703-mem', 'm202703-reset'];
      const names = ['Calendar', 'Goals & focus', 'Habit tracker', 'Mood · sleep · water', 'Budget', 'Memories', 'Monthly reset'];
      return `${kick(150, 180, 'Every month')}${title(150, 250, `7 pages for ${em('each month')}`, 120)}${lead(156, 430, '14 months, November 2026 to December 2027. Start today with the bonus months.', 1500)}
      ${tablet('lilac', 'P', ids[0], 150, 640, 1050)}
      ${ids.slice(1).map((id, i) => { const x = 1380 + (i % 3) * 520, y = 640 + Math.floor(i / 3) * 800, w = 440; return sheet('lilac', 'P', id, x, y, w) + label(x - 40, y + w * 4 / 3 + 22, names[i + 1], w + 80, C.navy); }).join('')}`;
    },
  },
  '07-weekly': {
    need: [['lilac', 'L', 'w12'], ['lilac', 'L', 'w12r']],
    kind: 'mist',
    html: () => `${kick(150, 180, 'Every week')}${title(150, 250, `Plan the week, ${em('reset')}, eat well`, 120)}
      ${tablet('lilac', 'L', 'w12', 150, 560, 1500, { rot: -1.5 })}${tablet('lilac', 'L', 'w12r', 1450, 980, 1420, { z: 5, rot: 1.5 })}
      ${pills(150, 1820, ['60+ dated weeks', 'Top 3 & habits', 'Meal plan', 'Grocery list', 'Weekly reset'], false, 'width:1250px')}`,
  },
  '08-daily': {
    need: [['lilac', 'P', 'd20270314'], ['night', 'P', 'd20270315']],
    kind: 'blush',
    html: () => `${kick(150, 300, 'Every day')}${title(150, 380, `A page for<br>${em('every day')}`, 150)}
      ${lead(156, 720, '426 dated daily pages with a 6am – 10pm schedule, top 3, to do, water, mood, habits, notes and gratitude.', 900)}
      ${pills(150, 1100, ['Schedule', 'Top 3', 'To do', 'Water & mood', 'Gratitude'], false, 'width:950px')}
      ${tablet('night', 'P', 'd20270315', 1900, 280, 920, { rot: 4, z: 2 })}${tablet('lilac', 'P', 'd20270314', 1250, 240, 960, { z: 4 })}`,
  },
  '09-year': {
    need: ['goals', 'vision', 'pixels', 'bucket', 'q1', 'c90'].map((id) => ['lilac', 'P', id]),
    kind: 'cream',
    html: () => {
      const items = [['goals', '6 goals + goal pages'], ['vision', 'Vision board'], ['pixels', 'Year in pixels'], ['bucket', '27 things for 2027'], ['q1', 'Quarterly plans'], ['c90', '90-day challenge']];
      const sw = 620, gx = 130, x0 = (W - (3 * sw + 2 * gx)) / 2;
      return `${kick(0, 130, 'Your year', C.lilac, `width:${W}px;text-align:center`)}${title(0, 200, `Dream big, plan ${em('kindly')}`, 116, C.navy, `width:${W}px;text-align:center`)}
      ${items.map(([id, t], i) => { const x = x0 + (i % 3) * (sw + gx), y = 420 + Math.floor(i / 3) * 920; return sheet('lilac', 'P', id, x, y, sw) + label(x - 40, y + sw * 4 / 3 + 28, t, sw + 80, C.navy); }).join('')}`;
    },
  },
  '10-life': {
    need: ['fin1', 'fin2', 'wel1', 'hom1', 'tra1', 'rea2', 'mea1', 'pro1'].map((id) => ['lilac', 'L', id]).concat([['lilac', 'L', 'life']]),
    kind: 'mist',
    html: () => {
      const items = [['fin1', 'Yearly budget'], ['fin2', 'Savings goals'], ['wel1', 'Self-care'], ['hom1', 'Cleaning'], ['tra1', 'Trip planner'], ['rea2', 'Book review']];
      return `${kick(150, 160, 'Life dashboard')}${title(150, 230, `Money, home, travel ${em('& more')}`, 112)}
      ${tablet('lilac', 'L', 'life', 150, 470, 1250)}
      ${items.map(([id, t], i) => { const x = 1520 + (i % 2) * 680, y = 470 + Math.floor(i / 2) * 570, w = 600; return sheet('lilac', 'L', id, x, y, w, { r: 10 }) + label(x, y + w * 0.75 + 22, t, w, C.navy); }).join('')}
      ${pills(150, 1500, ['Budget', 'Savings', 'Debt', 'Bills & subscriptions', 'Wish list', 'Self-care', 'Workout', 'Cleaning', 'Birthdays', 'Projects', 'Travel & packing', 'Reading', 'Recipes'], false, 'width:1260px')}`;
    },
  },
  '11-notes': {
    need: [['lilac', 'P', 'notes'], ['lilac', 'P', 'tc'], ['lilac', 'P', 'tm'], ['lilac', 'P', 'nb1-2'], ['lilac', 'P', 'tbd']],
    kind: 'blush',
    html: () => `${kick(150, 220, 'Notes & templates')}${title(150, 300, `12 notebooks,<br>${em('10 templates')}`, 140)}
      ${lead(156, 640, 'Lined, dot grid, grid, blank, Cornell, to do, meeting notes, undated week, undated day and brain dump. Duplicate any page you need.', 1000)}
      ${tablet('lilac', 'P', 'notes', 1300, 200, 900, { z: 4 })}
      ${sheet('lilac', 'P', 'tc', 2280, 330, 560, { rot: 3 })}${sheet('lilac', 'P', 'tm', 2280, 1180, 560, { rot: -2 })}
      ${sheet('lilac', 'P', 'nb1-2', 180, 1180, 520, { rot: -3 })}${sheet('lilac', 'P', 'tbd', 760, 1250, 480, { rot: 2 })}`,
  },
  '12-stickers': {
    need: [['lilac', 'P', 'stk1']],
    kind: 'cream',
    html: () => {
      const pick = [0, 1, 4, 7, 10, 12, 30, 31, 36, 38, 42, 44, 52, 55, 60, 64, 70, 72, 74, 76, 80, 82, 84, 86, 88, 92, 94, 96, 100, 103, 108, 110, 112, 116, 120, 124, 132, 133, 134, 136, 138, 140, 142, 145, 148, 150];
      const st = pick.map((i, k) => `<div style="display:inline-flex;align-items:center;justify-content:center;margin:10px 14px;zoom:2.7">${stickerSvg(STICKERS[i], L, 74)}</div>`).join('');
      return `${kick(150, 200, 'Sticker book')}${title(150, 270, `302 stickers, ${em('24 packs')}`, 120)}
      ${lead(156, 460, 'Inside the planner, ready to lasso and paste. Also included as transparent PNG files in all 3 colourways.', 1300)}
      ${seal(2500, 160, '302', 'stickers')}
      <div style="${abs(150, 700, `width:2700px;height:1450px;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;background:#FFFFFFB3;border-radius:40px;border:2px solid #E7E0EF;z-index:5`)}">${st}</div>`;
    },
  },
  '13-covers': {
    need: [1, 2, 3, 4, 5, 6, 7, 8].map((c) => ['lilac', 'P', c === 1 ? 'cover' : `cov${c}`]),
    kind: 'mist',
    html: () => {
      const sw = 560, gx = 110, x0 = (W - (4 * sw + 3 * gx)) / 2;
      return `${kick(0, 130, 'Make it yours', C.lilac, `width:${W}px;text-align:center`)}${title(0, 200, `8 covers to ${em('choose from')}`, 116, C.navy, `width:${W}px;text-align:center`)}
      ${[1, 2, 3, 4, 5, 6, 7, 8].map((c, i) => { const x = x0 + (i % 4) * (sw + gx), y = 430 + Math.floor(i / 4) * 900; return sheet('lilac', 'P', c === 1 ? 'cover' : `cov${c}`, x, y, sw, { r: 18 }) + label(x - 40, y + sw * 4 / 3 + 28, COVER_NAMES[i], sw + 80, C.navy); }).join('')}`;
    },
  },
  '14-dark-mode': {
    need: [['night', 'L', 'home'], ['night', 'P', 'm202703-habits']],
    kind: 'night',
    html: () => `${kick(150, 220, 'Midnight edition', '#B3A5D8')}${title(150, 300, `Easy on the eyes<br>${em('at night', '#B3A5D8')}`, 140, '#ECE7F5')}
      ${lead(156, 640, 'A full dark mode version of every page, for late evening planning.', 900, '#B9BDD6')}
      ${tablet('night', 'P', 'm202703-habits', 200, 980, 600, { rot: -3 })}${tablet('night', 'L', 'home', 1150, 470, 1700, { z: 4 })}`,
  },
  '15-compatibility': {
    need: [['lilac', 'P', 'cover']],
    kind: 'cream',
    html: () => {
      const row = (h, t) => `<div style="display:flex;gap:30px;padding:30px 0;border-bottom:2px solid #E7E0EF"><b style="width:520px;font:600 46px Corm;color:${C.navy}">${h}</b><span style="flex:1;font:400 34px/1.5 Jost;color:${C.muted}">${t}</span></div>`;
      return `${kick(150, 170, 'Good to know')}${title(150, 240, `What you ${em('receive')}`, 120)}
      <div style="${abs(150, 470, 'width:1700px;z-index:12')}">
        ${row('5 downloads', '4 zips with the planner (portrait or landscape, Monday or Sunday start), each with all 3 colourways, plus 1 zip with the PNG stickers. A start-here guide is in every zip.')}
        ${row('Works with', 'GoodNotes, Notability, Noteshelf, Samsung Notes, Xodo and other apps that open PDFs and keep their links.')}
        ${row('Devices', 'iPad and Android tablets. A stylus is recommended for writing.')}
        ${row('Dates', 'November 2026 to December 2027, dated.')}
        ${row('Digital only', 'No physical item is shipped. For personal use.')}
      </div>
      ${tablet('lilac', 'P', 'cover', 2050, 420, 780, { rot: 3, frame: 'light' })}`;
    },
  },
};

const want = process.argv.slice(2);
const browser = await chromium.launch();
const list = Object.entries(PHOTOS).filter(([k]) => !want.length || want.some((w) => k.startsWith(w)));
await shots(browser, list.flatMap(([, p]) => p.need));
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [k, p] of list) {
  const html = page(p.html(), p.kind);
  writeFileSync(HERE + 'dist/.photo.html', html);
  await pg.goto('file://' + HERE + 'dist/.photo.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${OUT}${k}.jpg`, type: 'jpeg', quality: 90 });
  console.log(k);
}
await browser.close();
