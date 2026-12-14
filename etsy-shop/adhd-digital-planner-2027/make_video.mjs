// Etsy listing video for the QuietWins Planner: 15 s, 1440 x 1080 (4:3), no sound (Etsy plays listing videos muted).
//   node make_video.mjs
// Output: listing-video/etsy-listing-video.mp4
// It shows the real planner pages (same HTML as the PDF) and the real tap path: year -> month -> day -> toolkit.
// Handwriting is sample text; it appears in three steps so the day page fills up on screen.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initShots, spread, tablet, ic, kick, title, em, abs, blobs, confetti, brandmark, FONTS, P, W, H, DAY, FILL_DAY, FILL_MONTH, FILL_DOPA } from './make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'listing-video/';
mkdirSync(OUT, { recursive: true });
const FPS = 30, T = 15;

const browser = await chromium.launch();
await initShots(browser);

// ---- the screens (real pages) ----
const L = FILL_DAY.split('\n').map((s) => s.trim()).filter(Boolean);
const stage1 = [L[0], L[2]].join('\n');
const stage2 = [L[0], L[2], L[1], L[3], L[7]].join('\n');
const cover = await spread('plum', 'cover');
const year = await spread('blush', 'year', { rects: { mar: ['#year a[href="#m-2027-3"]'] } });
const month = await spread('blush', 'm-2027-3', { fill: FILL_MONTH, rects: { d15: ['#m-2027-3 a.cell[href="#d-2027-03-15"]'] } });
const day0 = await spread('blush', DAY, { rects: { kit: [`section:has(${DAY}) .nav a[href="#toolkit"]`] } });
const day1 = await spread('blush', DAY, { fill: stage1 });
const day2 = await spread('blush', DAY, { fill: stage2 });
const day3 = await spread('blush', DAY, { fill: FILL_DAY });
const kit = await spread('blush', 'toolkit', { rects: { dopa: ['#toolkit a[href="#dopamine"]'] } });
const dopa = await spread('blush', 'dopamine', { fill: FILL_DOPA });
const colours = [];
for (const k of ['rose', 'berry', 'plum', 'plumnight']) colours.push(await spread(k, DAY, { fill: FILL_DAY }));

// [shot, time it starts to show]
const SCREENS = [[cover, 0], [year, 2.2], [month, 3.95], [day0, 5.75], [day1, 6.55], [day2, 7.35], [day3, 8.15], [kit, 9.75], [dopa, 11.05],
  [colours[0], 12.05], [colours[1], 12.45], [colours[2], 12.85], [colours[3], 13.25]];
const cx = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
// taps, in page px (1366 x 1024 screen), [time, point]
const TAPS = [[3.6, cx(year.rects.mar)], [5.4, cx(month.rects.d15)], [9.4, cx(day0.rects.kit)], [10.7, cx(kit.rects.dopa)]];
const NAMES = [[12.05, 'Rose'], [12.45, 'Berry'], [12.85, 'Plum'], [13.25, 'Plum Night · dark mode']];

const TW = 1020, TX = (W - TW) / 2, TY = 232;
const tab = tablet(cover, TX, TY, TW, { z: 3 });
const bz = TW * 0.032, sc = (TW - bz * 2) / 1366;

const CAPS = [
  [0, 2.1, kick('QuietWins Planner · 2027'), title(`The ${em('ADHD-friendly')} digital planner`, 62)],
  [2.1, 5.65, kick('343 pages · 10,000+ links'), title(`Every day of 2027 is ${em('one tap')} away.`, 62)],
  [5.65, 9.6, kick('One thing · Top 3 · Time blocks · Brain dump'), title(`A calm page for ${em('every day.')}`, 62)],
  [9.6, 11.95, kick('Dopamine menu · Money · Habits · Routines'), title(`${em('32 tools')} for real life.`, 62)],
  [11.95, 13.75, kick('All included'), title(`${em('5 colours,')} with a dark mode.`, 62)],
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;${blobs(false)}}
.cap{position:absolute;left:0;top:62px;width:${W}px;text-align:center;z-index:10;opacity:0}
.scr{position:absolute;left:${bz}px;top:${bz}px;width:${1366 * sc}px;height:${1024 * sc}px;border-radius:${TW * 0.018}px;opacity:0}
#tap{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;z-index:6;opacity:0;pointer-events:none;
  background:radial-gradient(closest-side,rgba(178,75,121,.55),rgba(178,75,121,.25) 70%,transparent);border:3px solid rgba(255,255,255,.9)}
#name{position:absolute;left:50%;top:${TY + tab.h - 92}px;transform:translateX(-50%);z-index:12;opacity:0;padding:12px 24px;border-radius:999px;background:#fff;color:${P.plum};font:800 20px Nunito;box-shadow:0 10px 24px -14px rgba(46,15,36,.5)}
#end{position:absolute;inset:0;z-index:30;opacity:0;${blobs(true)};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
</style></head><body>${confetti(false)}
${CAPS.map(([a, b, k, t], i) => `<div class="cap" id="c${i}">${k}${t}</div>`).join('')}
<div id="tw" style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:3`)}">
  ${tab.html.replace(/<img [^>]*>/, `<div id="screen" style="${abs(0, 0, 'width:100%;height:100%')}">${SCREENS.map(([s], i) => `<img class="scr" id="s${i}" src="${s.src}">`).join('')}
    <div id="tap"></div></div>`)}
</div>
<div id="name"></div>
${brandmark(false)}
<div id="end">
  ${kick('Digital download · 2027', '#F4C9DA')}
  ${title(`QuietWins ${em('Planner', P.pink)}`, 104, '#FFF1F6')}
  <div style="margin-top:34px;display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:1100px">
    ${['343 pages', '10,000+ links', 'Every day of 2027', '32 tools', '5 colours', 'Dated + undated'].map((t) => `<span style="padding:13px 22px;border-radius:999px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.18);color:#FFF1F6;font:800 21px Nunito">${t}</span>`).join('')}
  </div>
  <div style="margin-top:34px;font:600 23px Nunito;color:#E9C3D3">GoodNotes · Notability · Xodo · Android tablets · iPad · Chromebook</div>
  <div style="${abs(0, 1050, `width:${W}px;display:flex;justify-content:center;align-items:center;gap:10px;font:800 16px Nunito;letter-spacing:.2em;text-transform:uppercase;color:#F4C9DA`)}">
    <span style="width:26px;height:26px;border-radius:8px;background:${P.pink};display:grid;place-items:center;color:${P.deep}">${ic('sparkle', 15)}</span>QuietWins Planner</div>
</div>
<script>
const SCREENS=${JSON.stringify(SCREENS.map(([, t]) => t))}, TAPS=${JSON.stringify(TAPS)}, CAPS=${JSON.stringify(CAPS.map(([a, b]) => [a, b]))}, NAMES=${JSON.stringify(NAMES)};
const sc=${sc}, END=13.75;
const cl=(x)=>Math.max(0,Math.min(1,x)), ease=(x)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
window.render=(t)=>{
  // captions: fade + rise
  CAPS.forEach(([a,b],i)=>{const e=document.getElementById('c'+i);const k=Math.min(ease((t-a)/.35),a===0?1:1,ease((b-t)/.3));
    e.style.opacity=t<a||t>b?0:(a===0&&t<.35?ease(t/.35):k);e.style.transform='translateY('+((1-(a===0?1:ease((t-a)/.35)))*18)+'px)';});
  // screens: each fades in over the one before
  SCREENS.forEach((s,i)=>{const e=document.getElementById('s'+i);const d=i===0?1:ease((t-s)/(i>=4&&i<=6?.45:.3));const next=SCREENS[i+1];
    e.style.opacity=t<s&&i>0?0:(next!==undefined&&t>next+.6?0:d);e.style.zIndex=i;});
  // tablet: comes in, zooms a little on the day page
  const intro=ease(t/0.9);
  const zIn=ease((t-5.9)/1.2), zOut=ease((t-9.1)/.8), z=1+0.11*zIn*(1-zOut);
  const tw=document.getElementById('tw');
  tw.style.transformOrigin='${TX + TW * 0.3}px ${TY + 520}px';
  tw.style.transform='translateY('+((1-intro)*90)+'px) scale('+(z*(0.96+0.04*intro))+')';
  tw.style.opacity=intro;
  // taps
  const tp=document.getElementById('tap');tp.style.opacity=0;
  for(const [a,p] of TAPS){const u=(t-(a-.35))/.75;if(u>=0&&u<=1){tp.style.left=(p.x*sc)+'px';tp.style.top=(p.y*sc)+'px';
    const press=u<.45?ease(u/.45):1;tp.style.opacity=u<.45?press:1-ease((u-.45)/.55);tp.style.transform='scale('+(u<.45?1.25-.35*press:0.9+0.9*ease((u-.45)/.55))+')';}}
  // colour names
  const nm=document.getElementById('name');nm.style.opacity=0;
  NAMES.forEach(([a,n],i)=>{const b=i<NAMES.length-1?NAMES[i+1][0]:END;if(t>=a&&t<b){nm.textContent=n;nm.style.opacity=1;}});
  if(t<NAMES[0][0]+.15)nm.style.opacity=t>=NAMES[0][0]?ease((t-NAMES[0][0])/.15):0;
  // end card
  const en=document.getElementById('end');const ue=ease((t-END)/.45);en.style.opacity=ue;
  [...en.children].forEach((c,i)=>{c.style.transform='translateY('+((1-ease((t-END-.1-i*.08)/.5))*24)+'px)'});
};
</script></body></html>`;

const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await pg.setContent(html, { waitUntil: 'load' });
await pg.evaluate(() => document.fonts.ready);
const only = process.argv[2]; // "stills": a few frames to check
if (only === 'stills') {
  for (const t of [3.5, 12.3, 13.62, 14.6]) { await pg.evaluate((x) => window.render(x), t); await pg.screenshot({ path: `${OUT}still-${String(t).replace('.', '_')}.jpg`, type: 'jpeg', quality: 80 }); }
} else {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=1440:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', '-an', OUT + 'etsy-listing-video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(T * FPS);
  for (let i = 0; i < N; i++) {
    await pg.evaluate((x) => window.render(x), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('video done');
}
await browser.close();
