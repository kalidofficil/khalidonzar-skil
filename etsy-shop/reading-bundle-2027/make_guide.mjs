// 0-START-HERE-Reading-Bundle-Guide.pdf of the Reading Bundle (the guide the buyer opens first).   node make_guide.mjs <out.pdf>
// Reads the Google Sheets copy links from the two tracker folders, so a changed link only has to be changed there.
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const H = path.dirname(fileURLToPath(import.meta.url)), R = path.join(H, '..'), OUT = process.argv[2] || path.join(H, '0-START-HERE-Reading-Bundle-Guide.pdf');
const C = JSON.parse(fs.readFileSync(R + '/book-tracker/links.json')), M = JSON.parse(fs.readFileSync(R + '/book-tracker-dark-premium/links.json'));
const L = { ce: C.blush_example, cb: C.blush_blank, ne: C.night_example, nb: C.night_blank, me: M.example, mb: M.blank };
for (const [k, v] of Object.entries(L)) if (!/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[^/]+\/copy$/.test(v || '')) throw new Error('not a /copy link: ' + k);
const F = R + '/adhd-budget-app/src/fonts/', f64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(F + f).toString('base64')}) format('woff2')`;
const img = (n, c = '') => `<img class="${c}" src="data:image/jpeg;base64,${fs.readFileSync(`${H}/guide/${n}.jpg`).toString('base64')}" alt="">`;
const N = 5, css = `
@font-face{font-family:Fr;font-weight:600;src:${f64('fraunces-latin-600-normal.woff2')}}
${[400, 600, 700, 800].map((w) => `@font-face{font-family:Nu;font-weight:${w};src:${f64(`nunito-latin-${w}-normal.woff2`)}}`).join('')}
@page{size:Letter;margin:0}*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 13.4px/1.5 Nu,sans-serif;color:#4A1732;background:#FFF8F0}
.p{width:8.5in;height:11in;padding:.62in .72in;position:relative;overflow:hidden;page-break-after:always;background:#FFF8F0}.p:last-child{page-break-after:auto}
.band{position:absolute;left:0;right:0;top:0;height:2.02in;background:var(--c)}.band~.kick,.band~h1,.band~p{position:relative}
.kick{font-weight:800;font-size:11px;letter-spacing:2.6px;text-transform:uppercase;color:var(--k)}
h1{font:600 45px/1.04 Fr;color:#FFF4E6;margin-top:6px}h1+p{color:#FFF4E6;font-size:14.6px;margin-top:8px;max-width:5.9in}
h2{font:600 23px/1.2 Fr;margin:20px 0 8px;color:var(--c)}h3{font-weight:800;font-size:14.5px}
.row{display:flex;gap:14px}.row>*{flex:1;min-width:0}.card{background:#fff;border-radius:14px;padding:13px 16px;border:1.4px solid #F1DDCF}
.btn{display:block;text-decoration:none;color:#FFF8F0;background:var(--b);border-radius:11px;padding:9px 14px;font-weight:800;font-size:13.6px;margin-top:8px;text-align:center}
.btn.o{background:#fff;color:var(--b);border:1.8px solid var(--b)}
.n{flex:none;width:30px;height:30px;border-radius:50%;background:var(--c);color:#FFF4E6;font:600 17px/29px Fr;text-align:center}
.st{display:flex;gap:13px;margin:9px 0;align-items:flex-start}.st p{margin-top:1px}
img{display:block;width:100%;border-radius:9px;border:1.4px solid #EBD5C6}.links{font-size:9.4px;line-height:1.55;color:#6B4358;word-break:break-all}.links b{color:#4A1732;font-size:10.4px}
ul{padding-left:18px}li{margin:4.5px 0}.foot{position:absolute!important;left:.72in;right:.72in;bottom:.36in;display:flex;justify-content:space-between;font-size:10px;color:#9A7584}
.tag{display:inline-block;background:#FBE3A6;border-radius:20px;padding:2px 11px;font-weight:800;font-size:11.5px}.small{font-size:12px;color:#6B4358}
a{color:inherit}`;
const foot = (n) => `<div class="foot"><span>QuietWinsMoney · Reading Bundle</span><span>Page ${n} of ${N}</span></div>`;
const page = (n, c, k, kick, h, p, body) => `<section class="p" style="--c:${c};--k:${k}"><div class="band"></div><div class="kick">${kick}</div><h1>${h}</h1><p>${p}</p><div style="position:absolute;top:2.26in;left:.72in;right:.72in">${body}</div>${foot(n)}</section>`;
const st = (n, h, t) => `<div class="st"><div class="n">${n}</div><div><h3>${h}</h3><p>${t}</p></div></div>`;
const btn = (l, t, b, o = '') => `<a class="btn ${o}" style="--b:${b}" href="${l}">${t}</a>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Reading Bundle: START HERE</title><style>${css}</style></head><body>
${page(1, '#D9512F', '#FFE0A8', 'Start here', 'Your Reading Bundle is ready', 'Thank you so much for your order! You have five products here. Pick the one that sounds like you, or use them all.', `
  <div class="row" style="align-items:stretch">
    <div class="card" style="--c:#C93F2B">${img('B-L-shelves')}<h2 style="margin-top:12px">Type it</h2><p><b>2 book trackers</b> for Google Sheets and Excel. Type a book once and the shelves, stats and year in books fill in.</p><p style="margin-top:7px"><span class="tag">page 2</span></p></div>
    <div class="card" style="--c:#C2456C">${img('J-rose-shelf')}<h2 style="margin-top:12px">Write it</h2><p><b>2 digital journals</b>, 8 colors, for GoodNotes and other PDF note apps. Tap a spine and its review page opens.</p><p style="margin-top:7px"><span class="tag">page 3</span></p></div>
    <div class="card" style="--c:#1F5A46"><div style="display:flex;gap:7px;height:128px;overflow:hidden;border-radius:9px"><div>${img('K-cream-24')}</div><div>${img('K-emerald-1')}</div></div><h2 style="margin-top:12px">Print it</h2><p><b>1 printable journal</b>, 93 pages, in US Letter, A4 and A5, with a Night and a Luxury Edition.</p><p style="margin-top:7px"><span class="tag">page 4</span></p></div>
  </div>
  <h2>What is in your download</h2>
  <div class="card"><ul style="list-style:none;padding:0">
    <li><b>0-START-HERE-Reading-Bundle-Guide.pdf</b> · this guide, with your 6 Google Sheets links. Please keep it.</li>
    <li><b>1-TYPE-IT-Book-Trackers-Excel.zip</b> · 6 Excel files</li>
    <li><b>2-WRITE-IT-Digital-Journal-Light.zip</b> · Blush, Rose, Berry, Plum</li>
    <li><b>3-WRITE-IT-Digital-Journal-Dark.zip</b> · Plum Night, Midnight Ink, Forest Night, Espresso</li>
    <li><b>4-PRINT-IT-Book-Review-Journal.zip</b> · 10 printable PDFs</li></ul></div>
  <h2>How to open a zip</h2>
  <p><b>iPad or iPhone:</b> save it to the Files app and tap it once. <b>Android:</b> tap it in the Files app, then Extract. <b>Windows:</b> right-click, Extract All. <b>Mac:</b> double-click. If the Etsy app does not let you download, open etsy.com in your browser and go to Purchases.</p>`)}
${page(2, '#C93F2B', '#FFE0A8', 'Type it', 'Your two book trackers', 'Click a button, then "Make a copy". The copy is yours, in your own Google Drive. You only need a free Google account.', `
  <div class="row">
    <div class="card">${img('B-L-dash')}<h3 style="margin-top:9px;font-size:16px">Cozy Library</h3><p class="small">13 tabs, light and soft (Blush) or dark (Night)</p>${btn(L.ce, 'Blush, with example books', '#B4466A')}${btn(L.cb, 'Blush, blank', '#B4466A', 'o')}${btn(L.ne, 'Night, with example books', '#5B4590')}${btn(L.nb, 'Night, blank', '#5B4590', 'o')}</div>
    <div class="card">${img('M-L-gallery')}<h3 style="margin-top:9px;font-size:16px">Moonlit Library</h3><p class="small">15 tabs, dark mode, with Monthly Goals and a Mood Board</p>${btn(L.me, 'With example books', '#26305F')}${btn(L.mb, 'Blank', '#26305F', 'o')}<p class="small" style="margin-top:10px"><b>Which one?</b> Look around in a copy with example books first. Then make a blank copy for your own books.</p></div>
  </div>
  ${st(1, 'Setup tab', 'Name your library, pick the year and type your reading goal.')}
  ${st(2, 'Library tab', 'One row per book. Title and author are enough to start; every other tab reads from here.')}
  ${st(3, 'Covers', 'Type the ISBN from the back of the book. The first time, click <b>Allow access</b> on a cover cell. No cover there? Paste a link to a picture of it.')}
  <p class="small"><b>Excel:</b> open the files from folder 1. Covers show in Excel for Microsoft 365; older versions show a title card.</p>
  <div class="links" style="margin-top:9px"><b>A button does not click? Copy the link into your browser.</b><br>Cozy Blush, example: ${L.ce}<br>Cozy Blush, blank: ${L.cb}<br>Cozy Night, example: ${L.ne}<br>Cozy Night, blank: ${L.nb}<br>Moonlit, example: ${L.me}<br>Moonlit, blank: ${L.mb}</div>`)}
${page(3, '#C2456C', '#FFE9C2', 'Write it', 'Your digital reading journal', 'The same 256-page journal in 8 colors. Pick one, import it and keep the others for next year.', `
  <div class="row"><div>${img('J-rose-shelf')}<p class="small" style="margin-top:5px;text-align:center"><b>Light:</b> Blush, Rose, Berry, Plum (folder 2)</p></div><div>${img('J-midnight-review')}<p class="small" style="margin-top:5px;text-align:center"><b>Dark:</b> Plum Night, Midnight Ink, Forest Night, Espresso (folder 3)</p></div></div>
  <h2>Import it</h2>
  ${st(1, 'Open the folder', 'On your tablet, tap the zip in the Files app. A folder with 4 PDFs appears.')}
  ${st(2, 'Open one PDF in your note app', 'Tap Share, then choose GoodNotes, Notability, Noteshelf, Xodo, Samsung Notes or another PDF note app. Import it as a new document.')}
  ${st(3, 'Turn on the links', 'In GoodNotes, switch to read-only mode (the pen icon with a line through it) and tap. In most other apps you tap a link with the pen tool off.')}
  <h2>Write your first book</h2>
  <div class="row"><div class="card"><h3>Shelf</h3><p>Write the title on a spine and tap it. Its review page opens.</p></div><div class="card"><h3>Review and moodboard</h3><p>100 full reviews, each with a moodboard, and 100 quick reviews.</p></div><div class="card"><h3>The rest of the year</h3><p>12 monthly logs, TBR, 5 challenges, bingo, series, quotes and a wrap-up. It is undated.</p></div></div>
  <p class="small" style="margin-top:14px"><b>Tip:</b> keep the clean PDF. For a new year, import it again and you have an empty journal.</p>`)}
${page(4, '#1F5A46', '#FBE3A6', 'Print it', 'Your printable journal', '93 pages. Print the whole journal, or only the page you need today.', `
  <div class="row">${['K-cream-24','K-emerald-1','K-navy-9','K-night-4'].map((n) => `<div>${img(n)}</div>`).join('')}</div>
  <h2>Which file?</h2>
  <div class="row"><div class="card"><h3>Printable</h3><p>White pages, easy on ink. US Letter, A4 or A5.</p></div><div class="card"><h3>Luxury Edition</h3><p>Emerald and Gold or Navy and Gold. US Letter, A4 or A5.</p></div><div class="card"><h3>Night</h3><p>Dark pages in US Letter. Made for a tablet: on paper it uses a lot of ink.</p></div></div>
  <h2>Printing</h2>
  ${st(1, 'Choose the file with your paper size', 'US and Canada: US Letter. Most other countries: A4. Small binder or planner: A5.')}
  ${st(2, 'Print at 100% (Actual size)', 'If your printer cuts the edge, choose "Fit to page" instead.')}
  ${st(3, 'Pick your pages', 'Type the page numbers in the print window. Page 24 is the first full review page; print it as often as you like.')}
  ${st(4, 'Bind it', 'Hole-punch it for a ring binder, or ask a print shop for a spiral. The first page and the two on pages 91 and 92 are three different covers.')}
  <p class="small" style="margin-top:10px">Colors look a little different on every screen and printer. Print one page first.</p>`)}
${page(5, '#26305F', '#F8C9D4', 'Together', 'How we use them together', 'You do not have to do all of this. One tracker is enough. But this is how the five fit.', `
  ${st(1, 'You finish a book: 1 minute', 'Type one row in the tracker: title, dates, stars. Your shelves and stats are done.')}
  ${st(2, 'You loved it: 10 minutes', 'Write its page in the digital journal, or print one review page. Save the quote before you forget it.')}
  ${st(3, 'The month ends', 'Look at the Dashboard and the calendar. Copy your favorite into the monthly log and choose your next read with the TBR tab.')}
  ${st(4, 'The year ends', 'Open Year in Books, take a screenshot, then fill in your top 10 on paper and keep it.')}
  <h2>Good to know</h2>
  <div class="card"><ul>
    <li><b>Any year.</b> In the trackers you change the year on the Setup tab (2024 to 2032). The journals are undated.</li>
    <li><b>Example books.</b> The books and covers in the example copies only show you how it works. Use a blank copy for your own.</li>
    <li><b>Private.</b> Your copies live in your own Google Drive or on your device. We can't see them.</li>
    <li><b>Backup.</b> Keep the zip files somewhere safe. You can also download them again from your Etsy purchases.</li></ul></div>
  <h2>Need a hand?</h2>
  <p>Send us a message on Etsy. Tell us which product and what you see, and we will help you. We read every message.</p>
  <h2>Your license</h2>
  <p>For your own personal use, on all your devices. Please don't share, resell or post the files or the links. Covers you add come from Open Library, a free book catalog, or from your own links.</p>
  <p class="small" style="margin-top:14px">Designed by The QuietWins Studio with the help of AI tools. The example covers and stickers in the Moonlit Library are AI-made illustrations. Happy reading!</p>`)}
</body></html>`;
const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
const over = await p.$$eval('.p', (a) => a.map((s) => { const f = s.querySelector('.foot').getBoundingClientRect().top; return Math.round(f - Math.max(...[...s.querySelectorAll('p,li,img,.card,.links')].map((e) => e.getBoundingClientRect().bottom))); }));
console.log('free space above the footer, px:', over.join(' ')); if (Math.min(...over) < 6) console.log('!! a page is too full');
await p.pdf({ path: OUT, format: 'Letter', printBackground: true, preferCSSPageSize: true }); await b.close(); console.log('wrote', OUT, Math.round(fs.statSync(OUT).size / 1024), 'KB');
