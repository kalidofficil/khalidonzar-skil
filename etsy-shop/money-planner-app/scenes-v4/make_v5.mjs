// Money Planner listing photos v5, same colour story and stickers as the Vision Planner, built with the thumbnail v2 rules
// (keyword headline, one big hero device, true proof numbers, one colour story, chips).
//   node make_photos.mjs  -> listing-photos/NN-name.jpg (3000 x 2250)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
let OUT_DIR_SUFFIX = '';
const OUT0 = HERE + 'final-v5';
const W = 1500, H = 1125;
const b64 = (p) => readFileSync(p).toString('base64');
const F1 = HERE + '../../adhd-budget-app/src/fonts/', F2 = HERE + '../../adhd-digital-planner-2027/fonts/';
const FONTS = `@font-face{font-family:Nunito;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-600-normal.woff2')})}
@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${b64(F2 + 'fraunces-latin-600-italic.woff2')})}
@font-face{font-family:Caveat;font-weight:600;src:url(data:font/woff2;base64,${b64(F2 + 'caveat-600.woff2')})}`;

// Colour story v3: candy pink + magenta, with stickers (washi tape, sparkles, hearts, notes).
const t = { bg: '#FBD7E6', glow: 'rgba(255,140,190,.45)', dot: 'rgba(214,51,122,.20)', ink: '#5A0F33', accent: '#D6337A', sub: '#8A3A5E', line: '#F6B3CF', seal: 'linear-gradient(140deg,#F0609E,#B5175E)', chipDot: '#FFD1E4', shadow: 'rgba(120,20,70,.40)' };
// ---------- stickers (all drawn here, no outside art) ----------
const SPARK = (x, y, s, c = '#D6337A', r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg)" viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="${c}"/></svg>`;
const HEART = (x, y, s, c = '#F0609E', r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg);filter:drop-shadow(0 6px 8px rgba(120,20,70,.25))" viewBox="0 0 40 36"><path d="M20 35S2 23.5 2 12C2 6 6.5 2 11.5 2 15 2 18 4 20 7 22 4 25 2 28.5 2 33.5 2 38 6 38 12 38 23.5 20 35 20 35Z" fill="${c}" stroke="#fff" stroke-width="3"/></svg>`;
const TAPE = (x, y, w, r, c = '#F7A8C8') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:40px;z-index:27;transform:rotate(${r}deg);opacity:.86;background:repeating-linear-gradient(45deg,${c} 0 12px,#FFD6E7 12px 24px);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 6px),transparent 100%);box-shadow:0 4px 8px -4px rgba(120,20,70,.3)"></div>`;
const NOTE = (x, y, txt, r = -4, w = 230) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;z-index:28;transform:rotate(${r}deg);padding:26px 20px 18px;background:#FFF4F8;border-radius:6px;box-shadow:0 18px 26px -14px rgba(120,20,70,.45);text-align:center;font:600 33px/1.05 Caveat;color:#B5175E">
  <div style="position:absolute;left:50%;top:-14px;width:110px;height:30px;margin-left:-55px;transform:rotate(3deg);background:repeating-linear-gradient(45deg,#F7A8C8 0 10px,#FFD6E7 10px 20px);opacity:.9"></div>${txt}</div>`;
const STAR = (l1, l2, x, y, s = 210) => { const pts = []; for (let i = 0; i < 32; i++) { const a = Math.PI * i / 16, rr = i % 2 ? 41 : 50; pts.push((50 + rr * Math.cos(a)).toFixed(1) + ',' + (50 + rr * Math.sin(a)).toFixed(1)); }
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:29;transform:rotate(10deg);filter:drop-shadow(0 18px 22px rgba(120,20,70,.4))"><svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0609E"/><stop offset="1" stop-color="#B5175E"/></linearGradient></defs><polygon points="${pts.join(' ')}" fill="url(#sg)"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-opacity=".6" stroke-dasharray="2 2.4" stroke-width="1"/></svg>
  <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:#fff"><div><div style="font:600 ${s * .2}px/1 Fraunces;letter-spacing:-.03em">${l1}</div><div style="font:800 ${s * .075}px/1.1 Nunito;letter-spacing:.14em;text-transform:uppercase;margin-top:4px">${l2}</div></div></div></div>`; };
const SPRINKLE = SPARK(70, 250, 34) + SPARK(1400, 230, 26, '#F0609E', 20) + SPARK(120, 1000, 22, '#F0609E') + SPARK(1380, 980, 30) + SPARK(36, 640, 18, '#B5175E') + SPARK(1450, 560, 20, '#B5175E');

const browser = await chromium.launch();
// ---------- real screenshots ----------

// money stickers (drawn here)
const COIN = (x, y, s, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg);filter:drop-shadow(0 8px 10px rgba(120,60,20,.3))" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#E9C46A" stroke="#fff" stroke-width="3"/><circle cx="20" cy="20" r="13" fill="none" stroke="#C9963A" stroke-width="1.6"/><text x="20" y="27" text-anchor="middle" font-family="Fraunces" font-weight="600" font-size="19" fill="#9A6A1E">$</text></svg>`;
const BOW = (x, y, s, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s * .7}px;z-index:27;transform:rotate(${r}deg);filter:drop-shadow(0 8px 10px rgba(120,20,70,.3))" viewBox="0 0 60 42"><path d="M30 18C22 4 6 2 4 10s8 16 26 10z" fill="#F7A8C8" stroke="#fff" stroke-width="2.5"/><path d="M30 18C38 4 54 2 56 10s-8 16-26 10z" fill="#F7A8C8" stroke="#fff" stroke-width="2.5"/><path d="M27 21l-9 19 7-3 4 5 1-21zM33 21l9 19-7-3-4 5-1-21z" fill="#F0609E" stroke="#fff" stroke-width="2"/><circle cx="30" cy="19" r="5.5" fill="#E2468A" stroke="#fff" stroke-width="2.5"/></svg>`;
const PIG = (x, y, s, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:26;transform:rotate(${r}deg);filter:drop-shadow(0 8px 10px rgba(120,20,70,.3))" viewBox="0 0 48 44"><ellipse cx="24" cy="25" rx="18" ry="14" fill="#FFB8D2" stroke="#fff" stroke-width="3"/><path d="M14 14l-3-8 9 5z" fill="#F48FB6" stroke="#fff" stroke-width="2"/><rect x="18" y="9" width="10" height="3" rx="1.5" fill="#B5175E"/><ellipse cx="40" cy="26" rx="5" ry="4.5" fill="#F48FB6" stroke="#fff" stroke-width="2"/><circle cx="31" cy="21" r="1.8" fill="#5A0F33"/><path d="M13 37v4M33 37v4" stroke="#F48FB6" stroke-width="4" stroke-linecap="round"/></svg>`;

const shots = {};
const BGIMG = process.env.BG || '';
const BGCSS = BGIMG ? `url(data:image/jpeg;base64,${b64(HERE + BGIMG)}) center/cover` : t.bg;
if (BGIMG) OUT_DIR_SUFFIX = '-photo';

// ---------- devices (same as thumbnails v2) ----------
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
const SHINE = '<div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.2),transparent 34%);pointer-events:none"></div>';
const floorShadow = (x, y, w, z) => `<div style="${abs(x + w * .05, y, `width:${w * .9}px;height:${w * .075}px;border-radius:50%;background:radial-gradient(closest-side,${t.shadow},transparent);filter:blur(10px);z-index:${z - 1}`)}"></div>`;
function laptop(src, x, y, w, { z = 4 } = {}) {
  const sh = w * .625, bz = w * .02;
  return floorShadow(x - w * .03, y + sh + w * .01, w * 1.06, z) + `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * .028}px ${w * .028}px 5px 5px;background:linear-gradient(160deg,#34303A,#121014);box-shadow:0 0 0 2px rgba(255,255,255,.35) inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:5px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:50% 50%">${SHINE}</div></div>
    <div style="position:relative;margin-left:${-w * .07}px;width:${w * 1.14}px;height:${w * .032}px;border-radius:0 0 ${w * .04}px ${w * .04}px;background:linear-gradient(180deg,#F4F1F2,#D3CDD1 55%,#A39CA2)">
      <div style="${abs(w * .57 - w * .08, 0, `width:${w * .16}px;height:${w * .011}px;border-radius:0 0 8px 8px;background:#B9B2B7`)}"></div></div></div>`;
}
function phone(src, x, y, w, { z = 7, rot = 0 } = {}) {
  const bz = w * .05, sh = (w - bz * 2) * 2.05, h = sh + bz * 2;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * .16}px;background:linear-gradient(150deg,#55505A,#161318 30%,#0F0D10 70%,#47424A);box-shadow:0 0 0 2px rgba(255,255,255,.4) inset,0 40px 60px -24px rgba(0,0,0,.55)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh}px;border-radius:${w * .12}px;overflow:hidden;background:#fff`)}"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block">${SHINE}</div>
    <div style="${abs(w / 2 - w * .14, bz + 7, `width:${w * .28}px;height:${w * .075}px;border-radius:99px;background:#0B0A0C`)}"></div></div>`;
}
const stat = (n, l) => `<div style="width:206px;padding:17px 0 15px;border-radius:22px;text-align:center;background:#fff;box-shadow:0 0 0 1.5px ${t.line},0 20px 34px -20px ${t.shadow}">
  <div style="font:600 ${n.length > 4 ? 46 : 58}px/1 Fraunces;letter-spacing:-.03em;color:${t.accent}">${n}</div>
  <div style="font:800 14px/1.25 Nunito;letter-spacing:.13em;text-transform:uppercase;color:${t.ink};margin-top:8px">${l}</div></div>`;
const sealOld = (l1, l2, x, y) => `<div style="${abs(x, y, `width:186px;height:186px;border-radius:50%;z-index:20;display:grid;place-items:center;text-align:center;transform:rotate(9deg);background:${t.seal};box-shadow:0 20px 34px -14px ${t.shadow},inset 0 0 0 7px rgba(255,255,255,.22)`)}">
  <div style="position:absolute;inset:12px;border-radius:50%;border:2px dashed rgba(255,255,255,.55)"></div>
  <div style="font:800 15px/1.2 Nunito;letter-spacing:.18em;text-transform:uppercase;color:#fff">${l1}<div style="font:600 italic 34px/1.02 Fraunces;letter-spacing:-.01em;text-transform:none;margin-top:5px">${l2}</div></div></div>`;
const seal = (l1, l2, x, y) => STAR(l2, l1, x, y);
const chipRow = (items, y = 1046) => `<div style="${abs(0, y, `width:${W}px;display:flex;justify-content:center;gap:14px;z-index:25`)}">${items.map((s) => `<span style="padding:12px 22px;border-radius:99px;background:linear-gradient(135deg,#E2468A,#B5175E);font:800 17px Nunito;letter-spacing:.06em;color:#fff;white-space:nowrap;box-shadow:0 0 0 3px #fff,0 14px 24px -12px ${t.shadow}"><span style="color:${t.chipDot}">♥</span>&nbsp; ${s}</span>`).join('')}</div>`;
const label = (x, y, w, n, ttl, d, z = 24) => `<div style="${abs(x, y, `width:${w}px;z-index:${z};background:#fff;border-radius:22px;padding:16px 20px;box-shadow:0 0 0 1.5px ${t.line},0 20px 34px -20px ${t.shadow}`)}">
  <div style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${t.accent};color:#fff;display:grid;place-items:center;font:600 17px Fraunces">${n}</span><span style="font:800 19px/1.15 Nunito;color:${t.ink}">${ttl}</span></div>
  <div style="font:600 15.5px/1.38 Nunito;color:${t.sub};margin-top:7px">${d}</div></div>`;
const dots = `background-image:radial-gradient(${t.dot} 1.6px,transparent 1.7px);background-size:28px 28px`;

function page({ kicker, h1, h2, sub, hs = 120, h2s = 96, body, chips, deco = '' }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;background:radial-gradient(1200px 520px at 50% -8%,rgba(255,255,255,.95),transparent 70%),radial-gradient(900px 520px at 50% 68%,rgba(255,255,255,.75),transparent 70%),radial-gradient(700px 480px at 100% 0%,${t.glow},transparent 70%),radial-gradient(640px 480px at 0% 100%,${t.glow},transparent 70%),${BGCSS}}
.dots{position:absolute;inset:0;${dots};-webkit-mask-image:radial-gradient(1100px 700px at 50% 45%,transparent 35%,#000 80%);z-index:0}</style></head><body>
${BGIMG ? "" : '<div class="dots"></div>'}
<div style="${abs(0, 46, `width:${W}px;text-align:center;z-index:30`)}">
  <span style="position:relative;display:inline-block;padding:11px 40px;background:#F7A8C8;font:600 23px Fraunces;letter-spacing:.01em;color:${t.ink};clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);box-shadow:inset 0 -3px 0 rgba(181,23,94,.15)">${kicker}</span>
  <div style="font:600 ${hs}px/.98 Fraunces;letter-spacing:-.035em;color:${t.ink};margin-top:16px;text-shadow:0 4px 0 rgba(255,255,255,.7)">${h1}</div>
  ${h2 ? `<div style="font:600 italic ${h2s}px/1 Fraunces;letter-spacing:-.03em;color:${t.accent};margin-top:2px">${h2}</div>` : ''}
  ${sub ? `<div style="font:600 29px/1.3 Nunito;color:${t.sub};margin-top:${h2 ? 12 : 16}px">${sub}</div>` : ''}
</div>
${body}
${deco}
${SPRINKLE}
${chips ? chipRow(chips) : ''}
<div style="${abs(W - 250, H - 40, `width:220px;text-align:right;font:600 17px Fraunces;color:${t.sub};opacity:.8;z-index:25`)}">QuietWins<em>Money</em></div>
</body></html>`;
}
// ---------- real screenshots of the Money Planner app (example data) ----------
const S = (n) => 'data:image/png;base64,' + b64(HERE + 'shots/' + n + '.png');
for (const n of ['l16-home', 'l16-budget', 'l16-calendar', 'l16-bills', 'l16-debt', 'l16-reports', 'phone-home', 'phone-budget', 'phone-bills', 'phone-savings', 'phone-goals',
  'theme-rose', 'theme-sage', 'theme-lavender', 'theme-ocean', 'theme-clay', 'theme-dark']) shots[n] = S(n);
const L3 = (a, b, c, y0 = 400, gap = 190) => label(40, y0, 300, 1, a[0], a[1]) + label(40, y0 + gap, 300, 2, b[0], b[1]) + label(40, y0 + gap * 2, 300, 3, c[0], c[1]);

const PHOTOS = {
  '01-cover': () => page({ kicker: 'Budget app · phone + laptop', h1: 'Money Planner App', h2: 'Budget, Bills & Savings', hs: 112, h2s: 86, sub: 'See what\'s safe to spend, every single day',
    body: `<div style="${abs(58, 470, 'display:flex;flex-direction:column;gap:18px;z-index:22')}">${stat('1×', 'pay once')}${stat('0', 'bank logins')}${stat('5', 'colour themes')}</div>
      ${laptop(shots['l16-home'], 330, 470, 880)}${phone(shots['phone-home'], 1150, 560, 230, { rot: 4 })}${seal('demo', 'Free', 1240, 340)}`,
    deco: TAPE(290, 452, 150, -30) + TAPE(1205, 548, 120, 22) + HEART(285, 880, 44, '#F0609E', -12) + COIN(1100, 980, 58, -12) + COIN(1150, 1000, 44, 14) + BOW(600, 438, 92, -6) + PIG(270, 960, 64, -8),
    chips: ['Bills', 'Paycheck plan', 'Savings goals', 'Debt payoff', 'Works offline'] }),
  '02-safe-to-spend': () => page({ kicker: 'Your home screen', h1: 'Know what\'s safe', h2: 'to spend, every day', hs: 104, h2s: 84,
    body: `${laptop(shots['l16-home'], 380, 360, 1000)}` + L3(['Left until payday', 'The money you can still use before your next paycheck.'], ['Next bill & payday', 'Always on your home screen, no digging.'], ['Your one next step', 'One small thing to do today, like paying a bill.'], 420),
    deco: TAPE(350, 345, 140, -24) + HEART(1330, 330, 46, '#F0609E', 12) + COIN(1300, 1000, 54, 10) + BOW(1240, 318, 90, 8) }),
  '03-monthly-budget': () => page({ kicker: 'Monthly budget', h1: 'Give every dollar', h2: 'a job', hs: 104, h2s: 90,
    body: `${laptop(shots['l16-budget'], 380, 360, 1000)}` + L3(['Envelopes', 'A budget for each category, every month.'], ['Left to budget', 'See what still needs a job.'], ['Optional rollover', 'Carry unspent money into next month.'], 420),
    deco: TAPE(1240, 345, 140, 24) + HEART(360, 960, 40, '#F0609E', -10) + PIG(1320, 950, 74, 8) }),
  '04-bills': () => page({ kicker: 'Bills & subscriptions', h1: 'Never miss', h2: 'a due date', hs: 108, h2s: 90,
    body: `${laptop(shots['l16-bills'], 380, 360, 900)}${phone(shots['phone-bills'], 1190, 420, 240, { rot: 4 })}` + L3(['Due this pay period', 'Every bill before your next paycheck.'], ['Tap to mark paid', 'Watch the list get shorter.'], ['Subscriptions a year', 'See what they really cost you.'], 420),
    deco: TAPE(350, 345, 140, -24) + NOTE(1180, 920, 'paid ✓', 6, 170) + HEART(1150, 380, 40, '#B5175E', 14) }),
  '05-calendar': () => page({ kicker: 'Calendar', h1: 'Paydays &', h2: 'due dates', hs: 112, h2s: 92, sub: 'Every payday, bill and note on one month view',
    body: `${laptop(shots['l16-calendar'], 260, 430, 980)}`,
    deco: TAPE(230, 415, 150, -26) + TAPE(1150, 415, 140, 24) + NOTE(1200, 780, 'tap a day to add<br>a spend, bill<br>or note ♡', 6, 240) + COIN(180, 940, 56, -10) + HEART(1280, 1000, 44, '#F0609E', 8) }),
  '06-phone': () => page({ kicker: 'Phone · tablet · laptop', h1: 'In your pocket,', h2: 'works offline', hs: 104, h2s: 86,
    body: `${phone(shots['phone-budget'], 260, 360, 290, { rot: -6 })}${phone(shots['phone-home'], 605, 330, 290)}${phone(shots['phone-bills'], 950, 360, 290, { rot: 6 })}`,
    deco: TAPE(230, 345, 120, -22) + TAPE(1170, 345, 120, 24) + NOTE(1220, 660, 'add it to your<br>home screen ♡', 6, 220) + HEART(150, 760, 44, '#F0609E', -10) + PIG(140, 560, 76, -10),
    chips: ['No internet needed', 'Optional PIN', 'Backup & restore', 'No account'] }),
  '07-themes': () => page({ kicker: 'Make it yours', h1: '5 colour themes', h2: 'or your own colour', hs: 104, h2s: 84, sub: 'Light or dark mode, your choice',
    body: ['theme-rose', 'theme-sage', 'theme-lavender', 'theme-ocean', 'theme-clay', 'theme-dark'].map((n, i) => phone(shots[n], 70 + i * 232, 470 + Math.abs(i - 2.5) * 22, 210, { rot: (i - 2.5) * 3 })).join(''),
    deco: HEART(1400, 420, 40, '#F0609E', 10) + BOW(60, 420, 90, -10) }),
  '08-debt-savings': () => page({ kicker: 'Debt payoff · savings', h1: 'Your debt-free date', h2: '& savings goals', hs: 100, h2s: 84,
    body: `${laptop(shots['l16-debt'], 230, 400, 960)}${phone(shots['phone-savings'], 1140, 460, 240, { rot: 4 })}`,
    deco: TAPE(200, 385, 150, -26) + COIN(1100, 990, 60, -10) + COIN(1160, 1010, 46, 14) + PIG(150, 940, 80, -8) + HEART(1330, 430, 40, '#F0609E', 12) }),
  '09-reports-goals': () => page({ kicker: 'Reports · goals', h1: 'See your year', h2: 'in plain words', hs: 108, h2s: 88,
    body: `${laptop(shots['l16-reports'], 230, 400, 960)}${phone(shots['phone-goals'], 1140, 460, 240, { rot: 4 })}`,
    deco: TAPE(200, 385, 150, -26) + NOTE(110, 930, 'your quiet<br>wins ♡', -6, 190) + HEART(1330, 430, 40, '#F0609E', 12) + BOW(1180, 400, 84, 10) })
};

const OUT = OUT0 + OUT_DIR_SUFFIX + '/';
mkdirSync(OUT, { recursive: true });
const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const [name, fn] of Object.entries(PHOTOS)) {
  if (process.argv[2] && !name.startsWith(process.argv[2])) continue;
  await out.setContent(fn(), { waitUntil: 'load' });
  await out.evaluate(() => document.fonts.ready);
  await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 90 });
}
await browser.close();
