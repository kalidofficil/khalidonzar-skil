// Etsy listing photos for the Book Review Journal, made from the real PDF pages (no AI images).
//   SAMPLE=1 node build.mjs cream letter && SAMPLE=1 node build.mjs night letter && node build.mjs
//   node make_photos.mjs          -> listing-photos/NN-name.jpg, 3000 x 2250
// Example handwriting uses public-domain classics only. Thumbnail safe zone (square crop): x 187..1312 of 1500.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOTS = HERE + 'shots/', OUT = HERE + 'listing-photos/';
mkdirSync(SHOTS, { recursive: true }); mkdirSync(OUT, { recursive: true });
const W = 1500, H = 1125;
const FONT_DIR = HERE + '../adhd-budget-app/src/fonts/';
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FONT_DIR + f).toString('base64')}) format('woff2')`;

// page images: [key, pdf, page]
const PDF = {
  s: 'samples/QuietWins-Book-Review-Journal-Printable-US-Letter.pdf', sn: 'samples/QuietWins-Book-Review-Journal-Night-US-Letter.pdf',
  b: 'dist/QuietWins-Book-Review-Journal-Printable-US-Letter.pdf', a4: 'dist/QuietWins-Book-Review-Journal-Printable-A4.pdf', a5: 'dist/QuietWins-Book-Review-Journal-Printable-A5.pdf'
};
const NEED = [['s', 1], ['s', 2], ['s', 5], ['s', 6], ['s', 9], ['s', 12], ['b', 85], ['b', 76], ['b', 78], ['b', 79], ['b', 92], ['s', 3], ['s', 4], ['s', 10], ['s', 24], ['s', 54], ['b', 64], ['b', 68], ['b', 70], ['b', 73], ['b', 74], ['b', 80], ['b', 81], ['b', 84], ['b', 86], ['b', 11], ['b', 87],
  ['sn', 1], ['sn', 24], ['sn', 54], ['a4', 24], ['a5', 24], ['b', 24]];
const img = (k, p) => {
  const f = `${SHOTS}${k}-${p}.png`;
  if (!existsSync(f)) execFileSync('pdftoppm', ['-r', '150', '-png', '-singlefile', '-f', String(p), '-l', String(p), HERE + PDF[k], f.slice(0, -4)]);
  return `data:image/png;base64,${readFileSync(f).toString('base64')}`;
};
for (const [k, p] of NEED) img(k, p);

const ink = '#3A1730', acc = '#B24B79', muted = '#8C6A7C', blush = '#F8E3EB';
const CSS = `
@font-face{font-family:Nunito;font-weight:600;src:${woff('nunito-latin-600-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}
@font-face{font-family:Caveat;font-weight:600;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/caveat-600.woff2').toString('base64')}) format('woff2')}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito,sans-serif;color:${ink};
  background:radial-gradient(900px 700px at 20% 10%,#FFF6F9,transparent 70%),radial-gradient(800px 600px at 90% 95%,#F3D3E0,transparent 70%),linear-gradient(160deg,#FBEAF0,#F4DCE6)}
.abs{position:absolute}
h1,h2{font-family:Fraunces,serif;font-weight:600;letter-spacing:-.5px}
em{font-style:italic;color:${acc}}
.sheet{position:absolute;background:#fff;box-shadow:0 2px 3px rgba(80,30,55,.12),0 30px 60px -20px rgba(80,30,55,.45);border-radius:3px}
.sheet img{display:block;width:100%;height:100%;border-radius:3px}
.pill{display:inline-block;padding:10px 24px;border-radius:99px;background:${acc};color:#fff;font-weight:800;font-size:18px;letter-spacing:3px;text-transform:uppercase}
.badge{position:absolute;width:150px;height:150px;border-radius:50%;background:#fff;box-shadow:0 18px 34px -12px rgba(80,30,55,.5);display:grid;place-items:center;text-align:center;z-index:20;border:3px solid ${blush}}
.badge b{display:block;font-family:Fraunces,serif;font-size:46px;line-height:1;color:${acc}}
.badge small{display:block;font-size:14px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:${muted};margin-top:4px}
.tape{position:absolute;width:120px;height:34px;background:repeating-linear-gradient(45deg,rgba(242,167,194,.75) 0 10px,rgba(255,255,255,.55) 10px 20px);z-index:15;box-shadow:0 2px 4px rgba(0,0,0,.08)}
.label{font-size:15px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${acc}}
.feat{display:flex;gap:14px;align-items:flex-start;font-size:22px;font-weight:600;line-height:1.3}
.feat i{flex:none;width:30px;height:30px;border-radius:50%;background:${acc};color:#fff;font-style:normal;font-weight:800;display:grid;place-items:center;font-size:16px;margin-top:2px}
.note{font-family:Caveat,cursive;font-weight:600;color:${acc}}
.foot{position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:15px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:${muted}}
.pencil{position:absolute;height:16px;border-radius:3px;background:linear-gradient(#F7C9D9,#E9A6BE);z-index:12;box-shadow:0 8px 14px -6px rgba(80,30,55,.5)}
.pencil:after{content:'';position:absolute;right:-30px;top:0;border-left:30px solid #F3E1C8;border-top:8px solid transparent;border-bottom:8px solid transparent}
.pencil:before{content:'';position:absolute;left:-14px;top:0;width:14px;height:16px;border-radius:3px 0 0 3px;background:#D98AA8}
.tablet{position:absolute;padding:18px;border-radius:34px;background:linear-gradient(145deg,#2B2F45,#151826);box-shadow:0 40px 70px -24px rgba(30,10,30,.7)}
.tablet img{display:block;width:100%;border-radius:12px}
`;
// Letter page ratio 1.294; A4 1.414; A5 1.419
const sheet = (src, x, y, w, rot = 0, z = 5, r = 1.294) => `<div class="sheet" style="left:${x}px;top:${y}px;width:${w}px;height:${w * r}px;transform:rotate(${rot}deg);z-index:${z}"><img src="${src}"></div>`;
const tape = (x, y, rot) => `<div class="tape" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"></div>`;
const badge = (x, y, big, small, rot = 0) => `<div class="badge" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><div><b>${big}</b><small>${small}</small></div></div>`;
const pencil = (x, y, w, rot) => `<div class="pencil" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg)"></div>`;
const title = (y, kick, t, size = 74, sub = '') => `<div class="abs" style="left:190px;right:190px;top:${y}px;text-align:center;z-index:30"><span class="pill">${kick}</span><h1 style="font-size:${size}px;margin-top:16px;line-height:1">${t}</h1>${sub ? `<p style="margin-top:12px;font-size:23px;font-weight:600;color:${muted}">${sub}</p>` : ''}</div>`;
const feats = (x, y, w, list) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;display:grid;gap:20px;z-index:30">${list.map((t, i) => `<div class="feat"><i>${i + 1}</i><span>${t}</span></div>`).join('')}</div>`;
const thumb = (src, label, x, y, w, r = 1.294) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:center">${sheet(src, 0, 0, w, 0, 5, r).replace('style="', 'style="position:relative;')}<div class="label" style="margin-top:14px;font-size:15px">${label}</div></div>`;

const PHOTOS = [
  ['01-cover', () => title(42, 'Printable · A4 · A5 · US Letter', 'Book Review <em>Journal</em>', 84) +
    sheet(img('s', 54), 330, 330, 520, -7, 4) + sheet(img('s', 4), 660, 320, 520, 6, 5) + sheet(img('s', 24), 470, 290, 560, -1, 8) + tape(640, 270, -4) +
    badge(205, 520, '93', 'pages', -8) + badge(1145, 470, '30', 'full reviews', 7) + badge(1150, 690, '+2', 'night &amp;<br>luxury', -5) + pencil(170, 900, 300, -22)],

  ['02-whats-inside', () => title(34, "What's inside", '93 pages for <em>every book</em> you read', 58) +
    [['s', 4, 'Colour-in shelf'], ['s', 9, 'Book bingo'], ['s', 10, 'Reading log'], ['s', 12, 'Monthly logs ×12'], ['s', 24, 'Full reviews ×30'], ['s', 54, 'Quick reviews ×20'],
      ['b', 64, 'Non-fiction ×4'], ['b', 70, 'Quotes'], ['b', 74, 'TBR & wishlist'], ['b', 80, 'Series'], ['b', 85, 'Book of the year'], ['b', 86, 'Year in review']]
      .map(([k, p, t], i) => thumb(img(k === 'b' && p === 2 ? 's' : k, p), t, 85 + (i % 6) * 225, 205 + Math.floor(i / 6) * 440, 205)).join('')],

  ['03-full-review', () => sheet(img('s', 24), 90, 70, 760, -2, 5) + tape(380, 50, 3) +
    `<div class="abs" style="left:920px;top:110px;width:500px;z-index:30"><span class="pill">Full review</span><h2 style="font-size:56px;margin:18px 0 26px;line-height:1.02">One page per book you <em>loved</em></h2></div>` +
    feats(920, 400, 500, ['Colour the stars and spice level', 'Tick format and mood: cozy, swoony, sad, funny, tense, mind-blown', 'What I loved, what I didn\'t, favourite character, best quote', 'A box to draw or stick the cover', '30 pages, numbered, so your log can point to them'])],

  ['04-quick-nonfiction', () => title(40, 'Quick reviews + non-fiction', 'Short notes for the <em>rest</em>', 62) +
    sheet(img('s', 54), 230, 250, 500, -4, 5) + sheet(img('b', 64), 790, 260, 500, 4, 5) + tape(420, 230, -3) + tape(970, 240, 4) +
    `<div class="abs note" style="left:240px;top:1010px;font-size:34px;z-index:30">20 quick reviews, 2 per page</div><div class="abs note" style="left:880px;top:1010px;font-size:34px;z-index:30">4 non-fiction pages</div>`],

  ['05-shelf-log', () => title(40, 'Track your year', 'Colour a spine for <em>every book</em>', 62) +
    sheet(img('s', 4), 220, 250, 510, -3, 5) + sheet(img('s', 10), 780, 250, 510, 3, 5) + pencil(560, 1000, 360, -8) +
    `<div class="abs note" style="left:230px;top:1020px;font-size:32px;z-index:30">50-book shelf</div><div class="abs note" style="left:1030px;top:1020px;font-size:32px;z-index:30">50-book log</div>`],

  ['06-more-pages', () => title(28, 'For real readers', 'Quotes, characters, <em>TBR</em> & more', 54) +
    [['b', 70, 'Favourite quotes'], ['b', 68, 'Character notes'], ['b', 73, 'Did not finish'], ['b', 74, 'TBR pile'], ['b', 80, 'Series tracker'], ['b', 81, 'Book club notes']]
      .map(([k, p, t], i) => thumb(img(k, p), t, 200 + (i % 3) * 400, 200 + Math.floor(i / 3) * 450, 300)).join('')],

  ['06b-challenges', () => title(34, 'Make it a game', 'Reading <em>challenges</em> & book bingo', 56) +
    sheet(img('s', 5), 110, 250, 410, -4, 5) + sheet(img('s', 9), 545, 230, 410, 0, 6) + sheet(img('s', 12), 980, 250, 410, 4, 5) +
    `<div class="abs note" style="left:150px;top:820px;font-size:32px;z-index:30">100-book challenge</div><div class="abs note" style="left:650px;top:800px;font-size:32px;z-index:30">book bingo</div><div class="abs note" style="left:1010px;top:820px;font-size:32px;z-index:30">12 monthly logs</div>` +
    `<div class="foot" style="bottom:70px;font-size:19px">+ pick-your-goal · alphabet A–Z · around the world</div>`],

  ['06c-trackers', () => title(34, 'Every kind of reader', 'Library, audiobooks & <em>seasonal TBR</em>', 54) +
    [['b', 78, 'Library tracker'], ['b', 79, 'Audiobooks & podcasts'], ['b', 76, 'Seasonal TBR'], ['b', 72, 'Favourite authors'], ['b', 77, 'Books to buy'], ['b', 92, 'Extra covers']]
      .map(([k, p, t], i) => thumb(img(k, p), t, 200 + (i % 3) * 400, 200 + Math.floor(i / 3) * 450, 300)).join('')],

  ['07-year-in-review', () => title(40, 'End of the year', 'Look back on your <em>reading year</em>', 60) +
    sheet(img('b', 84), 140, 260, 420, -4, 5) + sheet(img('b', 85), 545, 240, 420, 1, 6) + sheet(img('b', 86), 945, 260, 420, 4, 5)],

  ['08-night-tablet', () => `<div class="abs" style="inset:0;background:linear-gradient(160deg,#1E2640,#111727)"></div>` +
    `<div class="abs" style="left:190px;right:190px;top:44px;text-align:center;z-index:30"><span class="pill" style="background:#F2A7C2;color:#1A2236">Included</span><h1 style="font-size:62px;margin-top:14px;color:#EEF1F8">Night version for <em style="color:#F2A7C2">tablets</em></h1>
      <p style="margin-top:10px;font-size:22px;color:#A8B1C9;font-weight:600">Write in GoodNotes, Notability or any PDF app · tap "contents" to jump</p></div>` +
    `<div class="tablet" style="left:300px;top:270px;width:470px;transform:rotate(-4deg)"><img src="${img('sn', 1)}"></div><div class="tablet" style="left:730px;top:280px;width:470px;transform:rotate(4deg)"><img src="${img('sn', 24)}"></div>`],

  ['09-sizes', () => title(40, 'Print at home', 'Three sizes, <em>one journal</em>', 62, 'Same pages, sized for your printer or binder') +
    sheet(img('b', 24), 170, 330, 430, -2, 5) + sheet(img('a4', 24), 640, 330, 418, 0, 5, 1.414) + sheet(img('a5', 24), 1100, 450, 295, 2, 5, 1.419) +
    `<div class="abs label" style="left:300px;top:930px;font-size:20px">US Letter</div><div class="abs label" style="left:820px;top:940px;font-size:20px">A4</div><div class="abs label" style="left:1225px;top:900px;font-size:20px">A5</div>`],

  ['10-how-it-works', () => title(40, 'Instant download', 'How it <em>works</em>', 66) +
    `<div class="abs" style="left:140px;top:280px;width:1220px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px;z-index:30">` +
    [['1', 'Download', 'Your 5 files appear in your Etsy purchases right after checkout.'], ['2', 'Print or open', 'Print the size you want, or open the Night version on your tablet.'], ['3', 'Read & review', 'Review each book, colour your shelf and look back at the end of the year.']]
      .map(([n, t, d]) => `<div style="background:#fff;border-radius:26px;padding:34px 30px;box-shadow:0 24px 46px -20px rgba(80,30,55,.45);min-height:330px"><div style="width:62px;height:62px;border-radius:50%;background:${acc};color:#fff;display:grid;place-items:center;font-family:Fraunces,serif;font-size:32px">${n}</div><h2 style="font-size:36px;margin:22px 0 12px">${t}</h2><p style="font-size:21px;line-height:1.45;color:${muted};font-weight:600">${d}</p></div>`).join('') + '</div>' +
    `<div class="abs" style="left:140px;right:140px;top:700px;background:#fff;border-radius:22px;padding:24px 34px;z-index:30;box-shadow:0 18px 40px -20px rgba(80,30,55,.4)"><div class="label">You get 5 files · 93 pages each</div>
      <p style="margin-top:10px;font-size:21px;font-weight:600;line-height:1.6">Printable Letter · A4 · A5 · Night tablet version · Luxury Edition zip (Emerald &amp; Gold + Navy &amp; Gold)</p>
      <p style="margin-top:6px;font-size:17px;color:${muted};font-weight:600">Digital download, no physical item is shipped. Colours on screen and on paper can look a little different.</p></div>`],
];

const only = process.argv.slice(2);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const [name, fn] of PHOTOS) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const tmp = OUT + '_tmp.html';
  writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${fn()}</body></html>`);
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 92 });
  console.log('  ', name);
}
rmSync(OUT + '_tmp.html', { force: true });
await browser.close();
