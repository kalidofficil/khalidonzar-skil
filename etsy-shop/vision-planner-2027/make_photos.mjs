// Etsy listing photos for the 2027 Vision Planner, built with the thumbnail v2 rules
// (keyword headline, one big hero device, true proof numbers, one colour story, chips).
//   node make_photos.mjs  -> listing-photos/NN-name.jpg (3000 x 2250)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const APP = 'file://' + HERE + 'dist/index.html?date=2027-01-20';
const OUT = HERE + 'listing-photos/';
mkdirSync(OUT, { recursive: true });
const W = 1500, H = 1125;
const b64 = (p) => readFileSync(p).toString('base64');
const F1 = HERE + '../adhd-budget-app/src/fonts/', F2 = HERE + '../adhd-digital-planner-2027/fonts/';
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
const shots = {};
async function capture(name, fn, { w = 1440, h = 900, theme = 'rose', scale = 2 } = {}) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await p.addInitScript((th) => { localStorage.clear(); window.__qwTheme = th; }, theme);
  await p.goto(APP);
  await p.evaluate(() => { const s = __qw.state(); s.theme = window.__qwTheme; __qw.paint(); return document.fonts.ready; });
  if (fn) await fn(p);
  await p.waitForTimeout(1000);
  shots[name] = 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
  await p.close();
}
const go = (v, o) => (p) => p.evaluate(([v, o]) => __qw.go(v, o === undefined ? {} : { goal: o }), [v, o]);
await capture('vision', null);
await capture('today', go('today'));
await capture('goal', go('goal', 3));
await capture('goals', go('goals'));
await capture('year', go('year'));
await capture('review', go('review'));
for (const th of ['blush', 'sage', 'berry', 'night']) await capture('vision-' + th, null, { theme: th });
await capture('phone-today', go('today'), { w: 390, h: 844, scale: 3 });
await capture('phone-vision', null, { w: 390, h: 844, scale: 3 });
await capture('phone-goal', go('goal', 1), { w: 390, h: 844, scale: 3, theme: 'sage' });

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
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;background:radial-gradient(900px 520px at 50% 68%,rgba(255,255,255,.75),transparent 70%),radial-gradient(700px 480px at 100% 0%,${t.glow},transparent 70%),radial-gradient(640px 480px at 0% 100%,${t.glow},transparent 70%),${t.bg}}
.dots{position:absolute;inset:0;${dots};-webkit-mask-image:radial-gradient(1100px 700px at 50% 45%,transparent 35%,#000 80%);z-index:0}</style></head><body>
<div class="dots"></div>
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

const PHOTOS = {
  // Thumbnail: headline = main keyword, hero laptop + phone, 3 true proof numbers, seal, chips.
  '01-cover': () => page({ kicker: 'Web app · laptop + phone', h1: '2027 Digital Planner', h2: 'Vision Board & Goals', hs: 116, h2s: 92, sub: 'Turn every dream into 3 small steps a day',
    body: `<div style="${abs(58, 470, 'display:flex;flex-direction:column;gap:18px;z-index:22')}">${stat('6', 'photo vision board')}${stat('3', 'steps a day')}${stat('5', 'colour themes')}</div>
      ${laptop(shots.vision, 330, 470, 880)}${phone(shots['phone-today'], 1150, 560, 230, { rot: 4 })}${STAR('2027', 'web app', 1240, 350)}`, deco: TAPE(290, 452, 150, -30) + TAPE(1205, 548, 120, 22) + HEART(285, 880, 44, '#F0609E', -12) + HEART(1110, 470, 34, '#B5175E', 14),
    chips: ['Vision board', 'Goals into steps', 'Habit streaks', 'Monthly review', 'Offline file'] }),
  '02-vision-board': () => page({ deco: TAPE(1120, 285, 150, 28) + NOTE(55, 730, 'dream big,<br>start small ♡', -5) + HEART(1210, 880, 40), kicker: 'Vision board', h1: 'Your 2027 on one page', hs: 92, sub: 'Use your own photos · write your word for the year',
    body: `${laptop(shots.vision, 170, 300, 1060)}
      ${label(40, 420, 270, 1, 'Your photos', 'Tap a picture and choose one from your phone or computer.')}
      ${label(1200, 330, 270, 2, 'All your dreams', 'Each with a "by" month and a progress bar.')}
      ${label(1200, 620, 270, 3, 'Coming up', 'Your next milestones, so you always know what is next.')}`,
    chips: ['6 photos', 'Word of the year', 'Up to 8 dreams'] }),
  '03-dreams-to-steps': () => page({ deco: TAPE(140, 318, 150, -26) + HEART(1150, 300, 40, '#F0609E', 12) + HEART(330, 960, 30, '#B5175E'), kicker: 'Dreams into steps', h1: 'Big dream,', h2: 'small steps.', hs: 92, h2s: 80,
    body: `${laptop(shots.goal, 170, 330, 1060)}
      ${label(40, 420, 270, 1, 'Where I am', 'Tap + or − to count km, books, money or anything.')}
      ${label(40, 700, 270, 2, 'Days I work on it', 'Pick the weekdays for this dream.')}
      ${label(1200, 420, 270, 3, 'Milestones by month', 'Each with small steps you can tick off.')}
      ${label(1200, 700, 270, 4, 'Minutes per step', 'Ticked steps add up to hours put in.')}`,
    chips: ['Progress counter', 'Milestones', 'Steps with minutes'] }),
  '04-today': () => page({ deco: TAPE(270, 318, 140, -26) + TAPE(1195, 392, 110, 18) + HEART(1100, 940, 40), kicker: 'Today', h1: 'Just 3 small steps', h2: 'a day.', hs: 92, h2s: 80,
    body: `${laptop(shots.today, 300, 330, 900)}${phone(shots['phone-today'], 1130, 400, 250, { rot: 4 })}
      ${label(40, 470, 290, 1, 'Picked for you', 'The planner picks 3 steps from your dreams for today.')}
      ${label(40, 740, 290, 2, 'Brain dump + one line', 'Empty your head, then note what went well.')}`,
    chips: ['3 steps a day', 'Up next', 'This week', 'How I feel'] }),
  '05-year': () => page({ deco: TAPE(1130, 318, 150, 26) + NOTE(60, 740, 'every dot<br>is a win ♡', -5) + HEART(1230, 960, 38, '#F0609E', 10), kicker: 'The year', h1: 'Watch the days', h2: 'add up.', hs: 92, h2s: 80,
    body: `${laptop(shots.year, 170, 330, 1060)}
      ${label(40, 470, 270, 1, 'Twelve months', 'Every milestone sits in the month it is due.')}
      ${label(1200, 420, 270, 2, 'Days I showed up', 'A dot for every day you did a step.')}
      ${label(1200, 700, 270, 3, 'Streak + hours', 'Longest streak and hours put in, counted for you.')}`,
    chips: ['Year in dots', 'Longest streak', 'Hours put in'] }),
  '06-colours': () => page({ deco: TAPE(70, 318, 120, -24) + TAPE(1380, 318, 110, 22) + HEART(720, 1000, 44) + NOTE(1210, 720, 'pick your<br>vibe ♡', 6, 210), kicker: '5 colour themes', h1: 'Switch the mood', h2: 'any time.', hs: 92, h2s: 80,
    body: [['vision-blush', 'Blush'], ['vision', 'Rose'], ['vision-sage', 'Sage'], ['vision-berry', 'Berry'], ['vision-night', 'Plum Night']].map(([k, n], i) => {
      const x = [95, 560, 1025, 327, 792][i], y = i < 3 ? 330 : 680;
      return `<div style="${abs(x, y, 'width:380px;z-index:3')}"><img src="${shots[k]}" style="width:380px;height:237px;border-radius:16px;display:block;box-shadow:0 0 0 1.5px ${t.line},0 22px 40px -22px ${t.shadow}"><div style="margin-top:12px;text-align:center;font:800 18px Nunito;letter-spacing:.08em;text-transform:uppercase;color:${t.ink}">${n}</div></div>`; }).join('') }),
  '07-phone': () => page({ deco: TAPE(250, 320, 120, -22) + TAPE(1170, 322, 120, 24) + NOTE(1240, 640, 'plan from<br>the sofa ♡', 6, 210) + HEART(150, 760, 44, '#F0609E', -10), kicker: 'Laptop · tablet · phone', h1: 'Plan anywhere,', h2: 'in your browser.', hs: 92, h2s: 80,
    body: `${phone(shots['phone-vision'], 240, 330, 300, { rot: -5 })}${phone(shots['phone-today'], 600, 300, 300)}${phone(shots['phone-goal'], 960, 330, 300, { rot: 5 })}`,
    chips: ['No app store', 'No account', 'Private: saved on your device'] }),
  '08-how-it-works': () => {
    const steps = [['Download', 'Open the START HERE PDF from your Etsy purchase.'], ['Open the planner', 'Tap the link, or open the offline file on a computer.'], ['Make it yours', 'Clear the sample, then add your dreams and photos.']];
    return page({ deco: NOTE(560, 845, 'you\'ve got<br>this ♡', -4, 220) + TAPE(1010, 292, 120, 20) + HEART(880, 300, 40), kicker: 'How it works', h1: 'Ready in', h2: '3 minutes.', hs: 92, h2s: 80,
      body: `<div style="${abs(90, 330, 'width:760px;display:grid;gap:18px;z-index:10')}">${steps.map(([ttl, d], i) => `<div style="display:flex;gap:20px;align-items:center;background:#fff;border-radius:24px;padding:22px 26px;box-shadow:0 0 0 1.5px ${t.line},0 20px 34px -22px ${t.shadow}"><span style="flex:none;width:56px;height:56px;border-radius:50%;background:${t.accent};color:#fff;display:grid;place-items:center;font:600 26px Fraunces">${i + 1}</span><div><div style="font:600 29px Fraunces;color:${t.ink}">${ttl}</div><div style="font:600 18px/1.4 Nunito;color:${t.sub};margin-top:4px">${d}</div></div></div>`).join('')}
        <div style="font:600 17px/1.5 Nunito;color:${t.sub};margin-top:6px"><b style="color:${t.ink}">You get:</b> START HERE PDF with your planner link + the offline file. Works in Chrome, Safari, Edge and Firefox.</div></div>
      ${phone(shots['phone-vision'], 1000, 300, 300, { rot: 4 })}`,
      chips: ['Instant download', 'Personal use', 'Message us for help'] });
  }
};

const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const [name, fn] of Object.entries(PHOTOS)) {
  await out.setContent(fn(), { waitUntil: 'load' });
  await out.evaluate(() => document.fonts.ready);
  await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 90 });
  console.log(name);
}
await browser.close();
