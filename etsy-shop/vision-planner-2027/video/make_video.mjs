// Laptop-on-a-desk video of the real Vision Planner app, drawn in code (no AI, no stock).
//   node video/make_video.mjs            -> video/out/vision-planner-reel.mp4 (1080x1920) + vision-planner-square.mp4 (1080x1080)
// Every screen frame is a real screenshot of dist/index.html; page flips are the app's own flip, stepped frame by frame.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const APP = fileURLToPath(new URL('../dist/index.html', import.meta.url));
const OUT = HERE + 'out/', TMP = HERE + '.frames/';
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(OUT, { recursive: true });
const FPS = 30, AW = 1440, AH = 900;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// ---------- 1. screen frames from the real app ----------
const browser = await chromium.launch();
const app = await browser.newPage({ viewport: { width: AW, height: AH } });
await app.addInitScript(() => { window.__qwManual = true; localStorage.clear(); });
await app.goto('file://' + APP + '?date=2027-01-20');
await app.evaluate(() => { __qw.state().theme = 'rose'; __qw.paint(); return document.fonts.ready; });
await app.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {})))); await app.waitForTimeout(1200);
const rect = async (sel) => app.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);

const screens = []; // per output frame: file index
let n = 0;
const shot = async () => { const f = `${TMP}s${String(n).padStart(4, '0')}.jpg`; await app.screenshot({ path: f, type: 'jpeg', quality: 92 }); return f; };
const cursor = []; // keyframes {t, x, y}
const clicks = [];
let t = 0;
const hold = async (dur) => { const f = await shot(); n++; for (let i = 0; i < Math.round(dur * FPS); i++) screens.push(f); t += dur; };
async function flip(trigger, dur = 0.8) {
  await trigger();
  const fl = await app.evaluate(() => !!window.__qwFlip);
  if (fl) {
    const k = Math.round(dur * FPS);
    for (let i = 1; i <= k; i++) {
      await app.evaluate((v) => window.__qwFlip.set(v), ease(i / k));
      const f = await shot(); n++; screens.push(f);
    }
    await app.evaluate(() => { window.__qwFlip.end(); window.__qwFlip = null; });
  }
  t += dur;
}
async function clickAt(sel, before = 0.45) {
  const p = await rect(sel);
  cursor.push({ t: t - before, ...p }, { t, ...p });
  clicks.push(t);
  return p;
}

cursor.push({ t: 0, x: 980, y: 640 });
await hold(0.7);
await clickAt('.page.r .gl[data-goal="0"]', 0.55); await hold(0.35);
await flip(() => app.evaluate(() => __qw.go('goal', { goal: 0 })));
await hold(0.45);
await clickAt('[data-act="next"]', 0.45); await hold(0.3);
await flip(() => app.evaluate(() => __qw.go('goal', { goal: 1 })));
await hold(0.4);
await clickAt('.nav button:nth-child(2)', 0.45); await hold(0.25);
await flip(() => app.evaluate(() => __qw.go('today')));
await hold(0.3);
await clickAt('.page.l .step .ck', 0.4);
await app.click('.page.l .step .ck'); await app.waitForTimeout(450);
await hold(0.7);
await clickAt('.nav button:nth-child(4)', 0.45); await hold(0.2);
await flip(() => app.evaluate(() => __qw.go('year')));
await hold(0.45);
await clickAt('.nav .sw', 0.45);
const CTA_AT = t + 0.15;
await app.evaluate(() => { __qw.state().theme = 'berry'; __qw.paint(); });
await hold(0.8);
await clickAt('.nav button:nth-child(3)', 0.45); await hold(0.2);
await flip(() => app.evaluate(() => __qw.go('goals')));
await hold(0.35);
await clickAt('.nav button:nth-child(1)', 0.45); await hold(0.2);
await flip(() => app.evaluate(() => __qw.go('vision')));
cursor.push({ t: t + 0.6, x: 1180, y: 600 });
await hold(1.5);
const TOTAL = screens.length;
console.log('screen frames', n, 'video frames', TOTAL, (TOTAL / FPS).toFixed(1) + 's');

// ---------- 2. the desk scene ----------
const b64 = (p) => readFileSync(p).toString('base64');
const F1 = HERE + '../../adhd-budget-app/src/fonts/', F2 = HERE + '../../adhd-digital-planner-2027/fonts/';
const FONTS = `@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${b64(F2 + 'fraunces-latin-600-italic.woff2')})}`;

function scene(W, H, L) {
  // L: layout {sx, sy, sw, textY, lampX, deskY, s}
  const sh = Math.round(L.sw / 1.6), bar = Math.round(L.sw * 0.03), bz = Math.round(L.sw * 0.022);
  const lidW = L.sw + bz * 2, lidH = sh + bar + bz * 2;
  const lidX = L.sx - bz, lidY = L.sy - bz - bar;
  const hingeY = lidY + lidH;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:${W}px;height:${H}px;overflow:hidden;background:#FBD7E6}
  #cam{position:absolute;inset:-40px;transform-origin:50% 60%}
  .wall{position:absolute;inset:0;background:radial-gradient(rgba(214,51,122,.16) 1.6px,transparent 1.8px) 0 0/30px 30px,radial-gradient(1200px 900px at 18% 18%,#FFE6F0 0,#FBD3E3 45%,#F3B9D0 100%)}
  .wall::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,0) 55%,rgba(150,30,90,.08))}
  .desk{position:absolute;left:0;right:0;top:${L.deskY}px;bottom:0;background:linear-gradient(180deg,#FFF1F6,#FBE0EB 40%,#F5CCDD)}
  .desk::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:rgba(255,255,255,.9);box-shadow:0 -6px 18px rgba(150,30,90,.14)}
  .lamp{position:absolute;left:${L.lampX}px;top:0;width:340px;height:${L.deskY + 40}px;filter:blur(1.6px)}
  .shade{position:absolute;left:0;top:${L.shadeY}px;width:300px;height:${L.shadeH}px;clip-path:polygon(22% 0,78% 0,100% 100%,0 100%);
    background:repeating-linear-gradient(90deg,#FFE3EE 0 9px,#F4A9C8 9px 12px,#FFEAF2 12px 20px);box-shadow:inset 0 -20px 30px rgba(180,40,100,.15)}
  .shade::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,255,255,.35),rgba(0,0,0,.08))}
  .glow{position:absolute;left:-120px;top:${L.shadeY - 120}px;width:560px;height:${L.shadeH + 360}px;background:radial-gradient(closest-side,rgba(255,210,230,.6),transparent)}
  .stem{position:absolute;left:146px;top:${L.shadeY + L.shadeH - 6}px;width:7px;height:${L.deskY - L.shadeY - L.shadeH + 18}px;background:linear-gradient(90deg,#8A6A3A,#E0C48A 45%,#9C7B45)}
  .base{position:absolute;left:84px;top:${L.deskY - 6}px;width:132px;height:30px;border-radius:50%;background:radial-gradient(ellipse at 40% 30%,#F1DBA6,#B48C4E 55%,#7C5C2D);box-shadow:0 10px 18px rgba(60,40,20,.25)}
  .lid{position:absolute;left:${lidX}px;top:${lidY}px;width:${lidW}px;height:${lidH}px;border-radius:${L.sw * 0.028}px ${L.sw * 0.028}px 6px 6px;background:#16171A;box-shadow:0 0 0 2px #2A2B2F,0 30px 60px -20px rgba(40,30,25,.45)}
  .scr{position:absolute;left:${bz}px;top:${bz}px;width:${L.sw}px;height:${sh + bar}px;overflow:hidden;border-radius:4px;background:#fff}
  .chrome{height:${bar}px;background:linear-gradient(#F1EFF0,#E6E3E5);display:flex;align-items:center;gap:${bar * 0.25}px;padding:0 ${bar * 0.4}px;border-bottom:1px solid #D6D2D4}
  .chrome i{width:${bar * 0.3}px;height:${bar * 0.3}px;border-radius:50%;background:#E0605A}.chrome i:nth-child(2){background:#E6B14A}.chrome i:nth-child(3){background:#5FB55A}
  .chrome b{margin-left:${bar * 0.6}px;height:${bar * 0.58}px;width:46%;border-radius:${bar}px;background:#fff;box-shadow:inset 0 0 0 1px #DCD8DA}
  .scr img{display:block;width:${L.sw}px;height:${sh}px}
  .glare{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10) 0,rgba(255,255,255,0) 38%,rgba(255,255,255,.05) 70%,rgba(255,255,255,0));pointer-events:none}
  .cam{position:absolute;left:${lidX + lidW / 2 - 5}px;top:${lidY + bar * 0.15}px;width:6px;height:6px;border-radius:50%;background:#2C2D31}
  .basek{position:absolute;left:${lidX - L.sw * 0.05}px;top:${hingeY}px;width:${lidW + L.sw * 0.1}px;height:${L.sw * 0.62}px;transform-origin:50% 0;transform:perspective(${L.sw * 1.1}px) rotateX(58deg);
    background:linear-gradient(180deg,#8F9298,#CDD0D5 3%,#C3C6CB 50%,#B8BBC0);border-radius:0 0 ${L.sw * 0.03}px ${L.sw * 0.03}px;box-shadow:0 -2px 0 #6E7177}
  .keys{position:absolute;left:9%;right:9%;top:6%;height:44%;display:flex;flex-direction:column;gap:2.2%;padding:1.2%;border-radius:8px;background:#A9ACB2;box-shadow:inset 0 2px 4px rgba(0,0,0,.25)}
  .keys div{flex:1;display:flex;gap:0.6%}
  .keys i{flex:1;border-radius:3px;background:linear-gradient(#2B2C30,#1D1E21);box-shadow:inset 0 1px 0 #3d3f44}
  .keys i.w2{flex:1.7}.keys i.w3{flex:2.3}.keys i.sp{flex:6.5}
  .keys div:first-child{flex:.6}
  .pad{position:absolute;left:31%;width:38%;top:56%;height:36%;border-radius:12px;background:linear-gradient(#C9CCD1,#BDC0C5);box-shadow:inset 0 0 0 1.5px #A6A9AF}
  .cur{position:absolute;left:0;top:0;width:${L.sw * 0.018}px;z-index:5;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
  .ring{position:absolute;width:${L.sw * 0.05}px;height:${L.sw * 0.05}px;margin:-${L.sw * 0.025}px 0 0 -${L.sw * 0.025}px;border-radius:50%;background:rgba(214,51,122,.35);z-index:4;opacity:0}
  .txt{position:absolute;left:0;right:0;top:${L.textY}px;text-align:center;color:#5A0F33;z-index:10}
  .txt .a{font:800 ${L.t1}px/1.12 Nunito;letter-spacing:-.005em}
  .txt .b{font:600 italic ${L.t2}px/1.05 Fraunces;letter-spacing:-.025em;color:#D6337A;margin-top:${L.t1 * 0.2}px}
  .txt .c{display:inline-block;margin-top:${L.t1 * 0.45}px;padding:${L.t1 * 0.28}px ${L.t1 * 0.6}px;border-radius:99px;background:linear-gradient(135deg,#E2468A,#B5175E);box-shadow:0 0 0 4px #fff,0 14px 24px -12px rgba(120,20,70,.45);color:#fff;font:800 ${L.t1 * 0.62}px Nunito;letter-spacing:.08em}
  .txt.cta{opacity:0}
  .spk{position:absolute;z-index:9;width:var(--s);height:var(--s);transform-origin:50% 50%}
  .tape{position:absolute;z-index:9;height:${L.sw * 0.04}px;opacity:.88;background:repeating-linear-gradient(45deg,#F59CC2 0 12px,#FFD6E7 12px 24px);box-shadow:0 4px 8px -4px rgba(120,20,70,.35)}
  .hrt{position:absolute;z-index:9;filter:drop-shadow(0 6px 8px rgba(120,20,70,.3))}
  .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(120,20,70,.16));z-index:20;pointer-events:none}
  #grain{position:absolute;inset:0;z-index:21;opacity:.07;mix-blend-mode:multiply;pointer-events:none}
  </style></head><body>
  <div id="cam"><div class="wall"></div><div class="lamp"><div class="glow"></div><div class="stem"></div><div class="shade"></div><div class="base"></div></div><div class="desk"></div>
  <div class="basek"><div class="keys"><div>${'<i></i>'.repeat(14)}</div><div>${'<i></i>'.repeat(13)}<i class="w2"></i></div><div><i class="w2"></i>${'<i></i>'.repeat(12)}<i></i></div><div><i class="w3"></i>${'<i></i>'.repeat(11)}<i class="w3"></i></div><div><i class="w3"></i>${'<i></i>'.repeat(10)}<i class="w3"></i></div><div><i></i><i></i><i></i><i class="w2"></i><i class="sp"></i><i class="w2"></i><i></i><i></i><i></i></div></div><div class="pad"></div></div>
    <div class="tape" style="left:${lidX - L.sw * 0.04}px;top:${lidY - L.sw * 0.01}px;width:${L.sw * 0.17}px;transform:rotate(-28deg)"></div>
  <div class="tape" style="left:${lidX + lidW - L.sw * 0.12}px;top:${lidY - L.sw * 0.015}px;width:${L.sw * 0.17}px;transform:rotate(26deg)"></div>
  <div class="hrt" style="left:${lidX + lidW - L.sw * 0.03}px;top:${lidY + lidH * 0.62}px;width:${L.sw * 0.07}px;transform:rotate(14deg)"><svg viewBox="0 0 40 36"><path d="M20 35S2 23.5 2 12C2 6 6.5 2 11.5 2 15 2 18 4 20 7 22 4 25 2 28.5 2 33.5 2 38 6 38 12 38 23.5 20 35 20 35Z" fill="#F0609E" stroke="#fff" stroke-width="3"/></svg></div>
  <div class="hrt" style="left:${lidX - L.sw * 0.05}px;top:${lidY + lidH * 0.8}px;width:${L.sw * 0.05}px;transform:rotate(-12deg)"><svg viewBox="0 0 40 36"><path d="M20 35S2 23.5 2 12C2 6 6.5 2 11.5 2 15 2 18 4 20 7 22 4 25 2 28.5 2 33.5 2 38 6 38 12 38 23.5 20 35 20 35Z" fill="#B5175E" stroke="#fff" stroke-width="3"/></svg></div>
  <div class="spk" style="--s:${L.sw * 0.05}px;left:${W * 0.08}px;top:${L.textY - L.t1 * 0.6}px"><svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="#D6337A"/></svg></div>
  <div class="spk" style="--s:${L.sw * 0.035}px;left:${W * 0.88}px;top:${L.textY + L.t1 * 0.4}px"><svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="#F0609E"/></svg></div>
  <div class="spk" style="--s:${L.sw * 0.03}px;left:${W * 0.9}px;top:${lidY - L.sw * 0.08}px"><svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="#B5175E"/></svg></div>
  <div class="spk" style="--s:${L.sw * 0.04}px;left:${W * 0.05}px;top:${lidY + lidH * 0.35}px"><svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="#F0609E"/></svg></div>
  <div class="lid"><div class="cam"></div><div class="scr" id="scr"><div class="chrome"><i></i><i></i><i></i><b></b></div><img id="img"><div class="glare"></div>
    <div class="ring" id="ring"></div><svg class="cur" id="cur" viewBox="0 0 12 18"><path d="M1 1v14l3.6-3.4 2.3 5.4 2.4-1-2.3-5.3H12z" fill="#fff" stroke="#111" stroke-width="1.1" stroke-linejoin="round"/></svg></div></div></div>
  <div class="txt hook" id="hook"><div class="a">${L.hook1}</div><div class="b">${L.hook2}</div></div>
  <div class="txt cta" id="cta"><div class="a">${L.cta1}</div><div class="b">${L.cta2}</div><div class="c">${L.cta3}</div></div>
  <div class="vig"></div><svg id="grain"><filter id="n"><feTurbulence id="tb" type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="1"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
  <script>
  const K = ${L.sw} / ${AW}, BAR = ${bar};
  window.frame = (src, cx, cy, ring, hookO, ctaO, t) => new Promise((res) => {
    const img = document.getElementById('img');
    const done = () => {
      const c = document.getElementById('cur'); c.style.transform = 'translate(' + cx * K + 'px,' + (cy * K + BAR) + 'px)';
      const r = document.getElementById('ring'); r.style.left = cx * K + 'px'; r.style.top = (cy * K + BAR) + 'px'; r.style.opacity = ring; r.style.transform = 'scale(' + (0.6 + (1 - ring) * 0.8) + ')';
      document.getElementById('hook').style.opacity = hookO; document.getElementById('cta').style.opacity = ctaO;
      document.getElementById('cta').style.transform = 'translateY(' + (1 - ctaO) * 16 + 'px)';
      const cam = document.getElementById('cam');
      cam.style.transform = 'translate(' + (Math.sin(t * 0.9) * 6 + Math.sin(t * 2.3) * 1.5) + 'px,' + (Math.cos(t * 0.7) * 5 + Math.sin(t * 1.9) * 1.2) + 'px) rotate(' + (Math.sin(t * 0.5) * 0.25) + 'deg) scale(' + (1.03 + t * 0.002) + ')';
      document.querySelectorAll('.spk').forEach((e, i) => { e.style.transform = 'scale(' + (0.75 + 0.3 * Math.sin(t * 4 + i * 1.7)) + ') rotate(' + (t * 20 + i * 30) + 'deg)'; });
      document.getElementById('tb').setAttribute('seed', String(Math.floor(t * 30) % 97));
      requestAnimationFrame(() => res());
    };
    if (img.getAttribute('src') === src) done(); else { img.onload = done; img.setAttribute('src', src); }
  });
  </script></body></html>`;
}

const COPY = { hook1: 'I wrote down every 2027 dream<br>and turned it into this', hook2: 'dreamy little planner', cta1: 'the 2027 digital planner', cta2: 'with a real vision board', cta3: 'ON ETSY · QUIETWINSMONEY' };
const FORMATS = {
  reel: { W: 1080, H: 1920, L: { sx: 82, sy: 1060, sw: 916, textY: 380, lampX: 830, shadeY: 660, shadeH: 230, deskY: 1640, t1: 46, t2: 80, ...COPY } },
  square: { W: 1080, H: 1080, L: { sx: 104, sy: 300, sw: 872, textY: 46, lampX: 900, shadeY: 150, shadeH: 200, deskY: 860, t1: 32, t2: 52, ...COPY } }
};

const lerp = (a, b, k) => a + (b - a) * k;
function cursorAt(tt) {
  let i = 0; while (i < cursor.length - 1 && cursor[i + 1].t <= tt) i++;
  const a = cursor[i], b = cursor[i + 1] || a;
  if (tt <= a.t || a === b) return a;
  const k = ease(Math.min(1, (tt - a.t) / (b.t - a.t || 1)));
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
}
cursor.sort((a, b) => a.t - b.t);

for (const [name, { W, H, L }] of Object.entries(FORMATS)) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  writeFileSync(`${TMP}scene-${name}.html`, scene(W, H, L));
  await page.goto(`file://${TMP}scene-${name}.html`);
  await page.evaluate(() => document.fonts.ready);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', `${OUT}vision-planner-${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < TOTAL; i++) {
    const tt = i / FPS;
    const c = cursorAt(tt);
    const ck = clicks.map((x) => tt - x).filter((d) => d >= 0 && d < 0.35)[0];
    const ring = ck === undefined ? 0 : 1 - ck / 0.35;
    const ctaO = Math.max(0, Math.min(1, (tt - CTA_AT) / 0.3));
    await page.evaluate(([s, x, y, r, h, ct, t2]) => window.frame(s, x, y, r, h, ct, t2), ['file://' + screens[i], c.x, c.y, ring, 1 - ctaO, ctaO, tt]);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('wrote', name);
  await page.close();
}
await browser.close();
rmSync(TMP, { recursive: true, force: true });
