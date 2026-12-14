// Brand story video for the QuietWinsMoney shop ("A day with QuietWins").
// Story: the problem -> the promise -> one calm day with each real product in use -> what you get -> sign-off.
// Every product shot is real footage from the shop's own listing videos. No AI images. No audio.
//   node shop-banner/make_story.mjs   ->  shop-banner/story/quietwins-brand-story.mp4
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOP = HERE + '../', OUT = HERE + 'story/', TMP = '/tmp/qw-story/';
mkdirSync(TMP, { recursive: true });
const b64 = (f) => readFileSync(f).toString('base64');
const RJ = SHOP + 'digital-reading-journal/fonts/';
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64(RJ + 'allura-latin-400-normal.woff2')}) format('woff2')}`;
const GOLD = '#E2B979', CREAM = '#FFF4EE', PINK = '#F2B8CD';
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const FPS = 30, ENC = ['-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', String(FPS)];

// ---------- layers (720 x 540 CSS, rendered at 2x) ----------
const BG = `<div style="position:absolute;inset:0;background:
 radial-gradient(380px 260px at 50% 46%,rgba(178,75,121,.42),transparent 70%),
 radial-gradient(420px 300px at 94% 104%,rgba(126,40,86,.75),transparent 70%),
 radial-gradient(380px 260px at 4% -4%,rgba(110,36,78,.7),transparent 70%),
 linear-gradient(160deg,#3A1230,#240A1C)"></div>
 <div style="position:absolute;inset:16px;border:1px solid rgba(226,185,121,.38);border-radius:6px"></div>`;
const STAR = (x, y, s, c = GOLD, o = 1) => `<svg style="position:absolute;left:${x}px;top:${y}px;opacity:${o}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10z" fill="${c}"/></svg>`;
const C = (top, inner) => `<div style="position:absolute;left:0;right:0;top:${top}px;text-align:center">${inner}</div>`;
const kick = (t) => `<div style="font:800 11px Nunito;letter-spacing:.32em;text-transform:uppercase;color:${GOLD}">${t}</div>`;
const serif = (t, s = 46) => `<div style="font:600 ${s}px/1.12 Fraunces;letter-spacing:-.02em;color:${CREAM}">${t}</div>`;
const em = (t) => `<em style="color:${PINK}">${t}</em>`;
const script = (t, s = 38) => `<div style="font:400 ${s}px/1 Allura;color:${PINK}">${t}</div>`;
const WORD = (s = 60) => `<div style="font:600 ${s}px/1 Fraunces;letter-spacing:-.03em;color:${CREAM}">QuietWins${em('Money')}</div>`;
const chip = (t) => `<div style="position:absolute;right:28px;bottom:26px;padding:7px 14px;border-radius:99px;background:rgba(42,12,34,.86);box-shadow:inset 0 0 0 1px rgba(226,185,121,.6),0 8px 20px rgba(0,0,0,.25);font:800 10.5px Nunito;letter-spacing:.18em;text-transform:uppercase;color:${CREAM}">${STAR(0, 0, 0)}<span style="color:${GOLD}">✦</span>&nbsp; ${t}</div>`;
const badges = (list) => `<div style="display:flex;gap:12px;justify-content:center">${list.map((t) => `<span style="padding:9px 16px;border-radius:99px;box-shadow:inset 0 0 0 1.2px ${GOLD};font:800 11px Nunito;letter-spacing:.16em;text-transform:uppercase;color:${CREAM}">✦ ${t}</span>`).join('')}</div>`;

// ---------- the story ----------
// card: { dur, layers: [[html, startSec]] }   clip: { src, ss, dur, chip }
const P = (d, v) => `${SHOP}${d}/${v}/etsy-listing-video.mp4`;
const chapter = (n, time, title, line) => ({
  dur: 2.6, layers: [
    [C(170, kick(`${n} &nbsp;·&nbsp; ${time}`)), 0.15],
    [C(205, serif(title, 50)), 0.45],
    [C(300, script(line, 34)), 0.9],
  ],
});
const SCENES = [
  { dur: 3.4, layers: [[C(214, serif(`Planning used to feel ${em('loud')}.`, 48)), 0.3]] },
  { dur: 3.6, layers: [[C(170, serif('Too many boxes.', 40)), 0.15], [C(226, serif('Too many rules.', 40)), 0.75], [C(282, serif(`Too much ${em('guilt')}.`, 40)), 1.35]] },
  { dur: 4.2, layers: [[C(150, kick('So we made it')), 0.2], [C(184, serif(em('quiet.'), 74)), 0.5], [C(300, script('calm tools, one small win at a time', 34)), 1.3], [STAR(232, 196, 16) + STAR(470, 176, 10, PINK), 0.5]] },

  chapter('01', 'Morning', `Pick ${em('one')} thing.`, 'the rest can wait'),
  { src: P('adhd-digital-planner-2027', 'listing-video'), ss: 4, dur: 6, chip: 'Planner 2027' },

  chapter('02', 'Payday', `Know what's ${em('safe')} to spend.`, 'before the money disappears'),
  { src: P('product-2', 'listing-videos'), ss: 0.8, dur: 4.8, chip: 'Cozy Paycheck Budget' },

  chapter('03', 'Lunch break', `Log it in ${em('10 seconds')}.`, 'set it once, the year fills in'),
  { src: P('product-3', 'listing-videos'), ss: 4.2, dur: 6.4, chip: 'Set-It-Once Budget' },

  chapter('04', 'Evening', `Write how the book ${em('felt')}.`, 'stars, spice and your thoughts'),
  { src: P('digital-reading-journal', 'listing-video'), ss: 2, dur: 6, chip: 'QuietWins Reading Journal' },

  chapter('05', 'Before bed', `Watch your shelves ${em('fill')}.`, 'one book at a time'),
  { src: P('book-tracker', 'listing-videos'), ss: 1, dur: 6.4, chip: 'Cozy Library Book Tracker' },

  { dur: 4.4, layers: [
    [C(150, serif(`No guilt. No ${em('perfect')} days.`, 42)), 0.2],
    [C(214, serif('Just small wins that add up.', 34)), 0.8],
    [C(300, badges(['ADHD-friendly', 'Pay once', 'Free updates'])), 1.5],
  ] },
  { dur: 5, layers: [
    [C(150, WORD(64)), 0.2],
    [C(240, script('one small win at a time', 38)), 0.8],
    [C(320, badges(['Instant download', 'Digital &amp; printable'])), 1.4],
    [STAR(140, 120, 14) + STAR(580, 140, 10, PINK) + STAR(600, 380, 9) + STAR(120, 400, 8, PINK), 0.6],
  ] },
];

// ---------- render PNG layers ----------
const html = (body, bg) => `<!doctype html><html><head><meta charset="utf-8"><style>${FX}*{margin:0;padding:0;box-sizing:border-box}
html,body{width:720px;height:540px;background:transparent;overflow:hidden;position:relative;font-family:Nunito}</style></head><body>${bg ? BG : ''}${body}</body></html>`;
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 720, height: 540 }, deviceScaleFactor: 2 });
const shot = async (body, file, bg = false) => {
  await pg.setContent(html(body, bg), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: file, omitBackground: !bg });
};
await shot('', TMP + 'bg.png', true);
for (const [i, s] of SCENES.entries()) {
  if (s.layers) for (const [j, [h]] of s.layers.entries()) await shot(h, `${TMP}s${i}-l${j}.png`);
  if (s.chip) await shot(chip(s.chip), `${TMP}s${i}-chip.png`);
}
await browser.close();

// ---------- render each scene ----------
const parts = [];
for (const [i, s] of SCENES.entries()) {
  const out = `${TMP}part${i}.mp4`; parts.push([out, s.dur]);
  if (s.layers) {
    // slow push-in on the background, each text layer fades in and rises 14px
    const ins = ['-loop', '1', '-framerate', String(FPS), '-t', String(s.dur), '-i', TMP + 'bg.png'];
    const n = Math.round(s.dur * FPS);
    const fl = [`[0:v]scale=2880:2160,zoompan=z='1+0.04*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=1440x1080:fps=${FPS}[b0]`];
    s.layers.forEach(([, st], j) => {
      ins.push('-loop', '1', '-framerate', String(FPS), '-t', String(s.dur), '-i', `${TMP}s${i}-l${j}.png`);
      fl.push(`[${j + 1}:v]format=rgba,fade=in:st=${st}:d=0.7:alpha=1[t${j}]`);
      fl.push(`[b${j}][t${j}]overlay=x=0:y='28*max(0\\,1-(t-${st})/0.7)':eval=frame[b${j + 1}]`);
    });
    fl.push(`[b${s.layers.length}]format=yuv420p[v]`);
    ff(...ins, '-filter_complex', fl.join(';'), '-map', '[v]', '-t', String(s.dur), ...ENC, out);
  } else {
    ff('-ss', String(s.ss), '-t', String(s.dur), '-i', s.src, '-loop', '1', '-framerate', String(FPS), '-t', String(s.dur), '-i', `${TMP}s${i}-chip.png`,
      '-filter_complex', `[0:v]scale=1440:1080,fps=${FPS},setsar=1[c];[1:v]format=rgba,fade=in:st=0.6:d=0.6:alpha=1[k];[c][k]overlay=0:0,format=yuv420p[v]`,
      '-map', '[v]', '-t', String(s.dur), ...ENC, out);
  }
}

// ---------- join with soft crossfades ----------
const X = 0.6, ins = [], fl = [];
parts.forEach(([f]) => ins.push('-i', f));
let prev = '0:v', t = parts[0][1];
for (let i = 1; i < parts.length; i++) {
  const o = (t - X).toFixed(2);
  fl.push(`[${prev}][${i}:v]xfade=transition=fade:duration=${X}:offset=${o}[x${i}]`);
  prev = `x${i}`; t = t - X + parts[i][1];
}
fl.push(`[${prev}]fade=out:st=${(t - 0.8).toFixed(2)}:d=0.8,format=yuv420p[v]`);
ff(...ins, '-filter_complex', fl.join(';'), '-map', '[v]', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + 'quietwins-brand-story.mp4');
console.log('done', t.toFixed(1), 's');
