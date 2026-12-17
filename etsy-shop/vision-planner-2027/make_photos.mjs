// Etsy listing photos for the 2027 Vision Planner web app: real screenshots in drawn devices.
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
const P = { plum: '#4E1A3B', rose: '#B24B79', pink: '#E3A3BB', muted: '#8C6A7C', blush: '#F6E1E9' };

const browser = await chromium.launch();
// ---------- screenshots ----------
const shots = {};
async function capture(name, fn, { w = 1440, h = 900, theme = 'blush', scale = 2 } = {}) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await p.addInitScript((th) => { localStorage.clear(); window.__qwTheme = th; }, theme);
  await p.goto(APP);
  await p.evaluate(() => { const s = __qw.state(); s.theme = window.__qwTheme; __qw.paint(); return document.fonts.ready; });
  if (fn) await fn(p);
  await p.waitForTimeout(900);
  shots[name] = 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
  await p.close();
}
const go = (v, o) => (p) => p.evaluate(([v, o]) => __qw.go(v, o === undefined ? {} : { goal: o }), [v, o]);
await capture('vision', null);
await capture('today', go('today'));
await capture('goal', go('goal', 0));
await capture('goal2', go('goal', 1));
await capture('goals', go('goals'));
await capture('year', go('year'));
await capture('review', go('review'));
for (const th of ['rose', 'sage', 'berry', 'night']) await capture('vision-' + th, null, { theme: th });
await capture('year-sage', go('year'), { theme: 'sage' });
await capture('phone-today', go('today'), { w: 390, h: 844, scale: 3 });
await capture('phone-vision', null, { w: 390, h: 844, scale: 3, theme: 'sage' });

// ---------- devices ----------
const abs = (x, y, st = '') => `position:absolute;left:${x}px;top:${y}px;${st}`;
function laptop(src, x, y, w, { z = 3, rot = 0 } = {}) {
  const sh = w / 1.6, bz = w * 0.025, bar = w * 0.028;
  const h = sh + bz * 2 + bar;
  return `<div style="${abs(x, y, `width:${w + bz * 2}px;z-index:${z};transform:rotate(${rot}deg)`)}">
    <div style="position:relative;height:${h}px;border-radius:${w * 0.03}px ${w * 0.03}px 6px 6px;background:#17181B;box-shadow:0 0 0 2px #2A2B2F">
      <div style="${abs(bz, bz, `width:${w}px;height:${sh + bar}px;border-radius:4px;overflow:hidden;background:#fff`)}">
        <div style="height:${bar}px;background:linear-gradient(#F1EFF0,#E5E2E4);display:flex;align-items:center;gap:${bar * 0.22}px;padding:0 ${bar * 0.4}px"><i style="width:${bar * 0.3}px;height:${bar * 0.3}px;border-radius:50%;background:#E0605A"></i><i style="width:${bar * 0.3}px;height:${bar * 0.3}px;border-radius:50%;background:#E6B14A"></i><i style="width:${bar * 0.3}px;height:${bar * 0.3}px;border-radius:50%;background:#5FB55A"></i><b style="margin-left:${bar * 0.5}px;height:${bar * 0.56}px;width:45%;border-radius:99px;background:#fff"></b></div>
        <img src="${src}" style="display:block;width:${w}px;height:${sh}px"></div></div>
    <div style="height:${w * 0.028}px;margin:0 -${w * 0.06}px;border-radius:0 0 ${w * 0.05}px ${w * 0.05}px;background:linear-gradient(#D5D8DC,#A8ABB0);box-shadow:0 30px 50px -22px rgba(46,15,36,.55)"><div style="width:16%;height:40%;margin:0 auto;border-radius:0 0 8px 8px;background:#B9BCC1"></div></div></div>`;
}
function phone(src, x, y, w, { z = 6, rot = 0 } = {}) {
  const h = w * 844 / 390, b = w * 0.045;
  return `<div style="${abs(x, y, `width:${w + b * 2}px;height:${h + b * 2}px;border-radius:${w * 0.16}px;background:#17181B;padding:${b}px;z-index:${z};transform:rotate(${rot}deg);box-shadow:0 0 0 2px #2E2F33,0 34px 60px -26px rgba(46,15,36,.6)`)}">
    <img src="${src}" style="width:${w}px;height:${h}px;border-radius:${w * 0.12}px;display:block;object-fit:cover;object-position:top"></div>`;
}
const kick = (t, c = P.rose) => `<div style="font:800 17px Nunito;letter-spacing:.22em;text-transform:uppercase;color:${c}">${t}</div>`;
const title = (t, size = 64, c = P.plum) => `<div style="font:600 ${size}px/1.04 Fraunces;letter-spacing:-.02em;color:${c};margin-top:12px">${t}</div>`;
const em = (t) => `<em style="font-style:italic;color:${P.rose}">${t}</em>`;
const lead = (t, size = 22) => `<div style="font:600 ${size}px/1.42 Nunito;color:${P.muted};margin-top:14px">${t}</div>`;
const pill = (t) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:10px 17px;border-radius:999px;background:#fff;color:${P.plum};font:800 16px Nunito;box-shadow:0 8px 20px -12px rgba(46,15,36,.4)"><span style="width:8px;height:8px;border-radius:50%;background:${P.rose}"></span>${t}</span>`;
const note = (x, y, w, t, d, z = 9) => `<div style="${abs(x, y, `width:${w}px;z-index:${z};background:#fff;border-radius:20px;padding:15px 18px;box-shadow:0 0 0 1px rgba(78,26,59,.07),0 18px 34px -18px rgba(46,15,36,.45)`)}"><div style="font:800 18px/1.2 Nunito;color:${P.plum}">${t}</div><div style="font:600 14.5px/1.35 Nunito;color:${P.muted};margin-top:4px">${d}</div></div>`;
const photo = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{margin:0;padding:0;box-sizing:border-box}
  body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;background:radial-gradient(800px 560px at 88% 4%,#F9D3E1 0,transparent 62%),radial-gradient(760px 620px at 0% 100%,#F4D9E4 0,transparent 60%),linear-gradient(160deg,#FFF6F9,#F8E6EE)}</style></head>
  <body>${body}<div style="${abs(56, 1064, `font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${P.muted}`)}">QuietWins · 2027 Vision Planner</div></body></html>`;

const PHOTOS = {
  '01-cover': () => photo(`<div style="${abs(80, 96, 'width:520px;z-index:10')}">${kick('Digital planner · web app')}${title(`2027<br>Digital<br>${em('Vision')} Planner`, 84)}
      ${lead('Your vision board, your dreams broken into small steps, and just 3 steps a day.')}
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px">${pill('Laptop, tablet & phone')}${pill('Offline file included')}${pill('5 colours')}${pill('Your own photos')}</div></div>
    ${laptop(shots.vision, 600, 190, 760)}${phone(shots['phone-today'], 1200, 480, 190)}`),
  '02-vision-board': () => photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Vision board')}${title(`Put your 2027 ${em('on one page.')}`)}</div>
    ${laptop(shots.vision, 250, 250, 980)}
    ${note(40, 360, 250, 'Use your own photos', 'Tap a picture and pick one from your device.')}
    ${note(40, 640, 250, 'Word of the year', 'Write it in your own words.')}
    ${note(1210, 360, 250, 'All your dreams', 'With a "by" month and a progress bar.')}
    ${note(1210, 640, 250, 'Coming up', 'The next milestones, so you know what is next.')}`),
  '03-dreams-to-steps': () => photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Dreams into steps')}${title(`Big dream, ${em('small steps.')}`)}</div>
    ${laptop(shots.goal, 250, 250, 980)}
    ${note(40, 330, 250, 'Where I am', 'Tap + or − to count books, km, money or anything.')}
    ${note(40, 610, 250, 'Days I work on it', 'Pick the weekdays for this dream.')}
    ${note(1210, 330, 250, 'Milestones by month', 'Each one with its own small steps.')}
    ${note(1210, 610, 250, 'Minutes per step', 'Tick a step and its minutes count as time put in.')}`),
  '04-today': () => photo(`<div style="${abs(80, 90, 'width:520px;z-index:10')}">${kick('Today')}${title(`Just ${em('3 small')} steps today.`, 62)}
      ${lead('The planner picks 3 steps from your dreams for today. Tick them off, then write one line about your day.')}
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">${pill('Brain dump')}${pill('This week at a glance')}${pill('How I feel')}</div></div>
    ${laptop(shots.today, 620, 220, 760)}${phone(shots['phone-today'], 520, 560, 190, { rot: -4 })}`),
  '05-year': () => photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('The year')}${title(`Watch the ${em('days add up.')}`)}</div>
    ${laptop(shots.year, 250, 250, 980)}
    ${note(40, 360, 250, 'Twelve months', 'Every milestone in the month it is due.')}
    ${note(1210, 330, 250, 'Days I showed up', 'A dot for each day you did a step.')}
    ${note(1210, 610, 250, 'Streak + hours', 'Longest streak and hours put in, counted for you.')}`),
  '06-colours': () => photo(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('5 colours, switch any time')}${title(`Blush, Rose, Sage, Berry ${em('and')} Plum Night.`, 56)}</div>
    ${[['vision', 'Blush'], ['vision-rose', 'Rose'], ['vision-sage', 'Sage'], ['vision-berry', 'Berry'], ['vision-night', 'Plum Night']].map(([k, n], i) => {
      const x = [90, 560, 1030, 325, 795][i], y = i < 3 ? 250 : 640;
      return `<div style="${abs(x, y, 'width:380px;z-index:3')}"><img src="${shots[k]}" style="width:380px;height:237px;border-radius:16px;display:block;box-shadow:0 22px 40px -22px rgba(46,15,36,.55)"><div style="margin-top:12px;text-align:center;font:800 17px Nunito;color:${P.plum}">${n}</div></div>`; }).join('')}`),
  '07-review': () => photo(`<div style="${abs(80, 90, 'width:520px;z-index:10')}">${kick('Review & backup')}${title(`Ten quiet minutes, ${em('once a month.')}`, 60)}
      ${lead('Wins, what worked, what to drop and one focus for next month. Save a backup file any time.')}
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px">${pill('Private: saved on your device')}${pill('Backup & restore')}${pill('Print')}</div></div>
    ${laptop(shots.review, 620, 230, 760)}`),
  '08-how-it-works': () => {
    const steps = [['1', 'Download', 'Open the START HERE PDF from your Etsy purchase.'], ['2', 'Open the planner', 'Tap the link, or open the offline file on a computer.'], ['3', 'Make it yours', 'Clear the sample, add your dreams and photos.']];
    return photo(`<div style="${abs(80, 80, 'width:1340px;text-align:center;z-index:10')}">${kick('How it works')}${title(`Ready in ${em('3 minutes.')}`)}</div>
    <div style="${abs(110, 280, 'width:760px;display:grid;gap:18px;z-index:10')}">${steps.map(([n, t, d]) => `<div style="display:flex;gap:20px;align-items:center;background:#fff;border-radius:24px;padding:22px 26px;box-shadow:0 18px 34px -22px rgba(46,15,36,.45)"><span style="flex:none;width:54px;height:54px;border-radius:50%;background:${P.rose};color:#fff;display:grid;place-items:center;font:600 26px Fraunces">${n}</span><div><div style="font:600 28px Fraunces;color:${P.plum}">${t}</div><div style="font:600 18px/1.4 Nunito;color:${P.muted};margin-top:4px">${d}</div></div></div>`).join('')}
      <div style="font:600 17px/1.5 Nunito;color:${P.muted};margin-top:8px"><b style="color:${P.plum}">Works in:</b> Chrome, Safari, Edge and Firefox on laptops, Chromebooks, iPad, Android tablets and phones. No app store, no account, no sign-up.</div></div>
    ${phone(shots['phone-vision'], 1000, 240, 300, { rot: 3 })}`);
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
