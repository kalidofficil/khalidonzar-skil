/*
 * Pinterest video pin for the Cozy Library Book Tracker.
 *
 *   node make_pin_video.js
 *
 * Output: pin-videos/pinterest-pin-video.mp4 (1080 x 1920, 9:16, 15 s, no sound)
 *         pin-videos/pinterest-pin-cover.jpg (a cover frame you can upload as the pin cover)
 *
 * The 15 s listing video (listing-videos/etsy-listing-video.mp4, run make_listing_video.js first)
 * plays in a rounded frame on a deep purple page with the title and the main features.
 * The page is drawn with Playwright, then ffmpeg puts the video into it.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

process.env.SHOTS = path.join(__dirname, 'mockup-shots');
const L = require('../product-3/listing-kit.js');
const { sparkle } = L;

const W = 1080, H = 1920;
const OUT = path.join(__dirname, 'pin-videos');
const SRC = path.join(__dirname, 'listing-videos', 'etsy-listing-video.mp4');
const LILAC = '#C9B6E8', GOLDL = '#E9C77E';
// Where the video sits (4:3, same as the listing video).
const V = { x: 40, y: 600, w: 1000, h: 750, r: 34 };

const b64f = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64')}) format('woff2')`;
const FONTS = `<style>
@font-face { font-family: Corm; font-weight: 600; src: ${b64f('cormorant-garamond-latin-600-normal.woff2')}; }
@font-face { font-family: Corm; font-weight: 500; font-style: italic; src: ${b64f('cormorant-garamond-latin-500-italic.woff2')}; }
html, body { background: transparent !important; }
</style>`;
// Without the kit's own page decoration (its pastel blobs), so only this design shows.
const page = (body) => L.page(W, H, body).replace(/<div class="bgfx">[\s\S]*?<div class="dots"><\/div><\/div>/, '').replace('</head>', FONTS + '</head>');

function background() {
  const star = (x, y, r, o) => `<i class="abs" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;border-radius:50%;background:#fff;opacity:${o};box-shadow:0 0 ${r * 3}px rgba(255,255,255,.8)"></i>`;
  let stars = '';
  for (let n = 0; n < 70; n++) {
    const a = (n * 97) % W, b = (n * 53 + (n % 7) * 61) % 560;
    stars += star(a, b, 1.5 + (n % 3), 0.25 + (n % 4) * 0.15);
    if (n % 2) stars += star((n * 131) % W, 1400 + ((n * 71) % 500), 1.5 + (n % 2), 0.2 + (n % 3) * 0.12);
  }
  const chip = (t) => `<span style="padding:14px 28px;border-radius:99px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.2);font-size:30px;font-weight:600;color:#fff;letter-spacing:.3px;white-space:nowrap">${t}</span>`;
  return `<div class="abs" style="inset:0;background:
      radial-gradient(900px 700px at 50% 52%, rgba(160,120,230,.5), transparent 70%),
      radial-gradient(700px 600px at 0% 0%, rgba(242,167,188,.26), transparent 70%),
      radial-gradient(800px 700px at 100% 18%, rgba(120,80,200,.45), transparent 70%),
      linear-gradient(180deg,#1C1030 0%,#2C1A4E 45%,#3B2468 100%)"></div>` + stars +
    `<div class="abs" style="left:0;right:0;top:150px;text-align:center"><span style="display:inline-flex;align-items:center;gap:18px;font-size:24px;font-weight:700;letter-spacing:7px;text-transform:uppercase;color:${LILAC}">
      <i style="width:80px;height:1px;background:linear-gradient(90deg,transparent,${GOLDL})"></i>Google Sheets + Excel<i style="width:80px;height:1px;background:linear-gradient(90deg,${GOLDL},transparent)"></i></span></div>
    <div class="abs" style="left:0;right:0;top:182px;text-align:center;font-family:Script,cursive;font-size:176px;line-height:1.05;
      background:linear-gradient(100deg,#F6D9FF 10%,#D9C4FF 45%,#F6B8CB 90%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 30px rgba(190,150,255,.45))">Cozy Library</div>
    <div class="abs" style="left:0;right:0;top:372px;text-align:center;font-family:Corm,serif;font-weight:600;font-size:70px;letter-spacing:20px;padding-left:20px;color:#fff;text-shadow:0 4px 30px rgba(20,8,40,.6)">BOOK TRACKER</div>
    <div class="abs" style="left:0;right:0;top:470px;text-align:center;font-family:Corm,serif;font-style:italic;font-weight:500;font-size:44px;color:#E6DAF7">your books, on real shelves</div>
    <div class="abs" style="left:${V.x - 70}px;top:${V.y + V.h - 120}px;width:${V.w + 140}px;height:260px;border-radius:50%;background:radial-gradient(closest-side,rgba(201,182,232,.5),rgba(201,182,232,0));filter:blur(12px)"></div>
    <div class="abs" style="left:${V.x - 8}px;top:${V.y - 8}px;width:${V.w + 16}px;height:${V.h + 16}px;border-radius:${V.r + 8}px;
      background:linear-gradient(135deg,#F6E3B0,${GOLDL} 40%,#B98B3A 75%,#F6E3B0);box-shadow:0 40px 80px -20px rgba(10,4,25,.75),0 0 60px rgba(201,182,232,.35)"></div>
    <div class="abs" style="left:${V.x}px;top:${V.y}px;width:${V.w}px;height:${V.h}px;border-radius:${V.r}px;background:#2A1745"></div>
    <div class="abs" style="left:0;right:0;top:1405px;display:flex;flex-direction:column;align-items:center;gap:20px">
      <div style="display:flex;gap:18px">${chip('Covers from ISBN')}${chip('TBR jar')}</div>
      <div style="display:flex;gap:18px">${chip('Blush + Night themes')}${chip('Instant download')}</div></div>
    <div class="abs" style="left:0;right:0;top:1600px;text-align:center;font-family:Corm,serif;font-style:italic;font-weight:500;font-size:40px;color:${GOLDL}">✦ tap to see all 13 tabs ✦</div>`;
}

// Drawn on top of the video: the gold badge and a few sparkles.
function foreground() {
  return `<div class="badge abs" style="left:${V.x + V.w - 150}px;top:${V.y - 80}px;width:170px;height:170px;transform:rotate(8deg);
      background:radial-gradient(circle at 30% 25%,#F6E3B0,${GOLDL} 55%,#B98B3A);box-shadow:0 22px 40px -12px rgba(10,4,25,.7)">
      <div style="text-align:center;color:#3B2468;line-height:1"><small style="display:block;font-size:20px;font-weight:700;letter-spacing:2px;text-transform:uppercase">Includes</small>
      <strong style="display:block;font-family:Corm,serif;font-weight:600;font-size:66px">13</strong>
      <small style="display:block;font-size:20px;font-weight:700;letter-spacing:2px;text-transform:uppercase">tabs</small></div></div>` +
    sparkle(70, 560, 34, GOLDL) + sparkle(985, 1390, 28, '#F6B8CB') + sparkle(120, 1370, 22, '#D9C4FF') + sparkle(960, 320, 26, GOLDL) + sparkle(110, 300, 22, '#F6B8CB');
}

// White rounded rectangle on black: the video's alpha mask.
const mask = () => `<!doctype html><html><head><style>html,body{margin:0;background:#000}</style></head><body>
  <div style="width:${V.w}px;height:${V.h}px;border-radius:${V.r}px;background:#fff"></div></body></html>`;

async function shot(browser, html, file, size, transparent) {
  const pg = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: file, omitBackground: !!transparent });
  await pg.close();
}

(async () => {
  if (!fs.existsSync(SRC)) throw new Error('Run make_listing_video.js first: ' + SRC + ' is missing');
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pin-'));
  const browser = await chromium.launch();
  await shot(browser, page(background()), path.join(tmp, 'bg.png'), { width: W, height: H });
  await shot(browser, page(foreground()), path.join(tmp, 'fg.png'), { width: W, height: H }, true);
  await shot(browser, mask(), path.join(tmp, 'mask.png'), { width: V.w, height: V.h });
  await browser.close();

  const mp4 = path.join(OUT, 'pinterest-pin-video.mp4');
  // The looped pictures never end, so the length comes from the listing video.
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString().trim();
  execFileSync('ffmpeg', ['-y', '-v', 'error',
    '-loop', '1', '-i', path.join(tmp, 'bg.png'),
    '-i', SRC,
    '-loop', '1', '-i', path.join(tmp, 'mask.png'),
    '-loop', '1', '-i', path.join(tmp, 'fg.png'),
    '-filter_complex',
    `[1:v]scale=${V.w}:${V.h}:flags=lanczos,format=rgba[v];[2:v]format=gray,scale=${V.w}:${V.h}[m];[v][m]alphamerge[vm];` +
    `[0:v][vm]overlay=${V.x}:${V.y}:shortest=1[a];[a][3:v]overlay=0:0:shortest=1,format=yuv420p[out]`,
    '-map', '[out]', '-t', dur, '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', mp4]);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '2.2', '-i', mp4, '-frames:v', '1', '-q:v', '2', path.join(OUT, 'pinterest-pin-cover.jpg')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Wrote', mp4);
})();
