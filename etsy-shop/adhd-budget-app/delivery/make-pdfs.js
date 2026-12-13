// The PDFs the buyer downloads from Etsy, made from real app screenshots.
//   node delivery/make-pdfs.js
// Output (US Letter):
//   release/QuietWins-Money-Your-App-Link.pdf the app link as a button and a QR code, 3 steps, good to know
//   release/QuietWins-Money-Guide.pdf    every part of the app, with short notes and real screens
// The app link comes from hosting.full in config/editions.json.
// The FAQ comes from src/screens/help.js, so the app and the guide always say the same thing.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const QR = require('qrcode');
const { C, phone, icon, logoMark } = K;

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = ROOT + 'release/';
mkdirSync(OUT, { recursive: true });
const CONF = JSON.parse(readFileSync(ROOT + 'config/editions.json', 'utf8'));
const APP = CONF.hosting.full;
const DEMO = CONF.hosting.demo;
const short = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const PKG = JSON.parse(readFileSync(ROOT + 'package.json', 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PH = K.PHONE_SHOT_H;
const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, dsf: 2, ...more });

// FAQ straight from the app's Help screen.
const helpSrc = readFileSync(ROOT + 'src/screens/help.js', 'utf8');
const FAQ = [...helpSrc.split('const FAQ = [')[1].split('];')[0].matchAll(/\['((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'\]/g)].map((m) => [m[1], m[2]].map((s) => s.replace(/\\'/g, "'")));
if (FAQ.length < 8) throw new Error('Could not read the FAQ from help.js');

// ---------- page look ----------
const PW = 816, PHT = 1056; // US Letter at 96 px per inch
const CSS = `${K.FONTS}${K.BASE(PW, PHT)}
@page { size: 8.5in 11in; margin: 0; }
html, body { width: ${PW}px; height: auto; overflow: visible; background: ${C.cream}; }
.pg { width: ${PW}px; height: ${PHT}px; position: relative; overflow: hidden; page-break-after: always; break-after: page; }
.pg:last-child { page-break-after: auto; break-after: auto; }
.pg > .abs { z-index: 2; }
h1 { font-size: 44px; } h2 { font-size: 34px; }
p, li { font-size: 14.5px; line-height: 1.5; }
.muted { color: ${C.muted}; }
.kicker { font-size: 11.5px; padding: 6px 13px 6px 11px; gap: 8px; } .kicker i { width: 8px; height: 8px; }
.card { border-radius: 20px; box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 14px 30px -18px rgba(23,33,28,.35), 0 1px 3px rgba(23,33,28,.05); }
.num { width: 30px; height: 30px; border-radius: 50%; background: ${C.sage}; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 15px; flex: none; }
.note { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 16px; }
.note > div > b { display: block; font-size: 16px; font-weight: 800; margin-bottom: 2px; }
.note > div > span { font-size: 14px; line-height: 1.45; color: ${C.muted}; font-weight: 600; display: block; }
.ic { width: 42px; height: 42px; border-radius: 13px; display: grid; place-items: center; flex: none; }
.tip { border-radius: 16px; padding: 14px 18px; background: ${C.sageSoft}; color: ${C.sageInk}; font-weight: 700; font-size: 14px; line-height: 1.45; }
.tip b { font-weight: 800; }
.btn { display: inline-flex; align-items: center; gap: 10px; background: ${C.sage}; color: #fff; text-decoration: none; font-weight: 800; font-size: 22px; padding: 14px 26px; border-radius: 999px; box-shadow: 0 12px 24px -12px rgba(44,85,65,.7); }
.foot { position: absolute; left: 56px; right: 56px; bottom: 34px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 700; color: ${C.muted}; z-index: 3; }
.faq { break-inside: avoid; margin-bottom: 14px; }
.faq b { display: block; font-size: 15px; font-weight: 800; margin-bottom: 2px; }
.faq span { font-size: 13.5px; line-height: 1.45; color: ${C.muted}; font-weight: 600; }
kbd { font-family: Nunito; font-weight: 800; background: #fff; border: 1.5px solid ${C.line}; border-radius: 7px; padding: 0 6px; font-size: .95em; }
`;
const bgs = [
  () => K.aurora(C.cream, [[90, 80, 340, '#DCEBDF'], [760, 120, 300, '#F3E6CB'], [740, 1000, 360, '#E6DFFB', 0.7], [80, 980, 280, '#FFE1D3', 0.6]], { grain: false }),
  () => K.aurora('#F6F7F2', [[760, 90, 320, '#DCEBDF'], [60, 1000, 340, '#F3E6CB', 0.8]], { grain: false }),
  () => K.aurora('#FBF7F3', [[80, 90, 300, '#FFE1D3', 0.8], [770, 1000, 340, '#DCEBDF', 0.8]], { grain: false })
];
let pageNo = 0;
const pg = (body, { bg = 1, foot = true, label = '' } = {}) => {
  pageNo++;
  return `<section class="pg">${bgs[bg]()}${body}${foot ? `<div class="foot"><span style="display:flex;align-items:center;gap:8px">${logoMark(22)} QuietWins Money${label ? ` · ${esc(label)}` : ''}</span><span>${pageNo}</span></div>` : ''}</section>`;
};
const header = (x, y, w, kick, title, lead, { size = 40, kickColor } = {}) =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px">
    ${kick ? `<span class="kicker" ${kickColor ? `style="color:${kickColor}"` : ''}><i></i>${esc(kick)}</span>` : ''}
    <h2 style="font-size:${size}px;margin-top:${kick ? 14 : 0}px">${title}</h2>
    ${lead ? `<p class="muted" style="font-size:16px;font-weight:600;margin-top:10px;line-height:1.45">${lead}</p>` : ''}</div>`;
const notes = (x, y, w, list, { numbered = true } = {}) =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px">${list.map(([t, d], i) => `<div class="note">${numbered ? `<span class="num">${i + 1}</span>` : ''}<div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div>`;
const T = { sage: [C.sageSoft, C.sageInk], peach: [C.peachSoft, '#8A3820'], lav: [C.lavSoft, '#4A3794'], teal: [C.tealSoft, '#0C5A52'], amber: [C.amberSoft, '#7A4B0F'] };
const iconCard = (ic, tint, title, text) => {
  const [bg, ink] = T[tint];
  return `<div class="card" style="padding:18px 20px;display:flex;gap:14px;align-items:flex-start"><span class="ic" style="background:${bg}">${icon(ic, 22, ink, 2)}</span><div><b style="display:block;font-size:16px;font-weight:800;margin-bottom:3px">${title}</b><span style="font-size:13.5px;line-height:1.45;color:${C.muted};font-weight:600;display:block">${text}</span></div></div>`;
};

// ---------- START HERE ----------
async function startHere() {
  pageNo = 0;
  const qr = await QR.toString(APP, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: C.ink, light: '#0000' } });
  const home = await P('home');
  const H = phone(home, 548, 196, 222, { floor: false });
  const step = (n, title, text, ic, tint) => {
    const [bg, ink] = T[tint];
    return `<div class="card" style="padding:20px 20px 18px;position:relative">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span class="num" style="width:34px;height:34px;font-size:17px">${n}</span><span class="ic" style="background:${bg}">${icon(ic, 22, ink, 2)}</span></div>
      <b style="display:block;font-size:18px;font-weight:800;margin-bottom:6px">${title}</b><div style="font-size:13.5px;line-height:1.5;color:${C.muted};font-weight:600">${text}</div></div>`;
  };
  const p1 = pg(`
    <div class="abs" style="left:56px;top:44px;display:flex;align-items:center;gap:12px">${logoMark(40)}<div><div style="font:600 22px Fraunces;letter-spacing:-.02em">QuietWins Money</div><div style="font-size:12.5px;font-weight:800;color:${C.muted};letter-spacing:.08em;text-transform:uppercase">ADHD Budget Planner</div></div></div>
    <div class="abs" style="right:56px;top:56px"><span class="kicker"><i></i>Start here</span></div>
    <div class="abs" style="left:56px;top:128px;width:470px">
      <h1 style="font-size:50px">Welcome! Your app is <span class="hl">ready</span>.</h1>
      <p class="muted" style="font-size:17px;font-weight:600;margin-top:14px">Setting up takes about 2 minutes. This page has everything you need.</p>
    </div>
    <div class="card abs" style="left:56px;top:330px;width:456px;padding:26px 28px">
      <div style="font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${C.sageInk};margin-bottom:12px">Your app link</div>
      <a class="btn" href="${APP}">Open my app ${icon('next', 22, '#fff', 2.6)}</a>
      <div style="font-size:19px;font-weight:800;margin-top:14px;word-break:break-all">${esc(short(APP))}</div>
      <div style="font-size:13px;color:${C.muted};font-weight:600;margin-top:2px">Tap the button, or type the link into Safari or Chrome.</div>
      <div style="height:1.5px;background:${C.line};margin:18px 0"></div>
      <div style="display:flex;gap:18px;align-items:center">
        <div style="width:112px;height:112px;flex:none;padding:8px;background:#fff;border-radius:14px;border:1.5px solid ${C.line}">${qr.replace('<svg ', '<svg width="94" height="94" ')}</div>
        <div><b style="display:block;font-size:16px;font-weight:800">Reading this on a computer?</b><span style="font-size:13.5px;line-height:1.45;color:${C.muted};font-weight:600">Point your phone's camera at this code to open the app on your phone.</span></div>
      </div>
    </div>
    ${H.html}
    <div class="abs hand" style="left:590px;top:684px;font-size:25px;color:${C.sageInk};transform:rotate(-3deg);width:200px;text-align:center">your number, ready<br>in 2 minutes</div>
    <div class="abs" style="left:56px;top:748px;width:704px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      ${step(1, 'Open the link', 'On your phone, tablet or laptop. No account, no password, no app store.', 'tap', 'sage')}
      ${step(2, 'Add it to your home screen', '<b>iPhone:</b> Share → Add to Home Screen.<br><b>Android:</b> ⋮ → Install app.', 'phone', 'peach')}
      ${step(3, 'Answer 5 quick questions', 'Your payday, your bills and a look you like. Then your number is ready.', 'sparkle', 'lav')}
    </div>`, { bg: 0, label: 'Start here' });

  const p2 = pg(`
    ${header(56, 64, 700, 'Good to know', 'A few things worth <span class="hl">knowing</span>.', 'Read them once, then enjoy your calm number.')}
    <div class="abs" style="left:56px;top:250px;width:704px;display:grid;grid-template-columns:1fr 1fr;gap:16px">
      ${iconCard('offline', 'teal', 'There is also an offline copy', 'Double-click <b>QuietWins-Money-Offline.html</b> on your computer. The whole app opens with no internet. The link version also works offline after the first open.')}
      ${iconCard('shield', 'sage', 'Your money stays on your device', 'No account, no bank login, no tracking. Nothing is sent anywhere, so nobody else can see it, including us.')}
      ${iconCard('download', 'amber', 'Back up once a month', 'More → Settings &amp; backup → <b>Back up</b>. Keep the file somewhere safe, like your email. The app reminds you.')}
      ${iconCard('devices', 'lav', 'Each browser keeps its own copy', 'Safari and Chrome don\'t share data. To move to a new phone: Back up, send the file to yourself, then <b>Restore</b> on the new one.')}
      ${iconCard('sparkle', 'peach', 'Had Money Planner (v1)?', 'Open your usual link. The welcome screen offers <b>Bring my data in</b>. Settings → Restore also takes your old backup file.')}
      ${iconCard('heart', 'sage', 'Free updates', 'New features arrive in the same link. You never need to download again.')}
    </div>
    <div class="abs" style="left:56px;top:760px;width:704px">
      <div class="tip"><b>Something not working?</b> Send a message to <b>QuietWinsMoney</b> on Etsy and tell me your device (for example "iPhone, Safari"). I'll help.</div>
      <div class="tip" style="margin-top:12px;background:${C.lavSoft};color:#4A3794"><b>Want the full tour?</b> Open <b>QuietWins-Money-Guide.pdf</b>. It shows every screen with short notes.</div>
      <p class="muted" style="font-size:12px;font-weight:600;margin-top:22px;line-height:1.5">For personal use. Please don't share or resell the link or files. This app helps you plan; it is not financial, legal or medical advice. Version ${esc(PKG.version)}.</p>
    </div>`, { bg: 1, label: 'Start here' });
  return [p1, p2];
}

// ---------- GUIDE ----------
async function guide() {
  pageNo = 0;
  const pages = [];

  // 1. Cover
  {
    const a = await P('home', 'sage'), b = await P('plan', 'peach'), c = await P('goals', 'lavender');
    const B = phone(b, 90, 470, 200, { rot: -7, theme: 'peach', floor: false, z: 3 });
    const A = phone(a, 300, 420, 216, { theme: 'sage', floor: false, z: 5 });
    const Cc = phone(c, 526, 470, 200, { rot: 7, theme: 'lavender', floor: false, z: 3 });
    pages.push(pg(`
      <div class="abs" style="left:56px;top:56px;display:flex;align-items:center;gap:12px">${logoMark(40)}<div style="font:600 22px Fraunces;letter-spacing:-.02em">QuietWins Money</div></div>
      <div class="abs" style="left:56px;top:150px;width:704px;text-align:center">
        <span class="kicker"><i></i>Getting started guide</span>
        <h1 style="font-size:58px;margin-top:18px">Budgeting, but <span class="hl">calm</span>.</h1>
        <p class="muted" style="font-size:18px;font-weight:600;margin-top:16px">Every part of the app in 10 short pages, with real screens.<br>Read it all, or just the page you need.</p>
      </div>
      ${B.html}${A.html}${Cc.html}
      <div class="card abs" style="left:150px;top:930px;width:516px;padding:14px 22px;display:flex;justify-content:space-between;font-size:13px;font-weight:800;color:${C.muted}">
        <span>Setup 2</span><span>Home 3</span><span>Log 4</span><span>Plan 5</span><span>Spend 6</span><span>Goals 7</span><span>Extras 8</span><span>Comfort 9</span><span>FAQ 10</span></div>`, { bg: 0, foot: false }));
  }

  // 2. Setup
  {
    const s = [await P('onboarding', 'sage', 'light', { step: 0 }), await P('onboarding', 'sage', 'light', { step: 3 }), await P('onboarding', 'sage', 'light', { step: 5 })];
    const xs = [56, 300, 544], w = 216;
    const D = s.map((x, i) => phone(x, xs[i], 270, w, { floor: false }));
    const cap = ['Welcome', 'Your payday', 'Pick a look'];
    pages.push(pg(`
      ${header(56, 64, 704, 'Step 1 · Setup', 'Set up in about <span class="hl">2 minutes</span>.', 'Open your link and answer 5 quick questions. You can change every answer later in Settings.')}
      ${D.map((d) => d.html).join('')}
      ${cap.map((c, i) => `<div class="abs" style="left:${xs[i]}px;top:${270 + D[0].h + 10}px;width:${w}px;text-align:center;font-weight:800;font-size:15px"><span class="num" style="display:inline-grid;width:24px;height:24px;font-size:13px;margin-right:6px;vertical-align:-5px">${i + 1}</span>${c}</div>`).join('')}
      ${notes(56, 830, 704, [
        ['Currency and pay rhythm', 'Weekly, every 2 weeks, twice a month, monthly, or "It changes" if your pay is irregular.'],
        ['Next payday and usual paycheck', 'Use the amount that lands in your bank, after tax. A rough number is fine.'],
        ['Main bills and a colour theme', 'Add just the big ones now (rent, phone). You can add the rest any time.']
      ], { numbered: false })}`, { label: 'Setup' }));
  }

  // 3. Home
  {
    const h = await P('home', 'sage', 'light');
    const A = phone(h, 56, 200, 300, { floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Home', 'One number: <span class="hl">safe to spend</span>.', '')}
      ${A.html}
      ${notes(392, 210, 368, [
        ['Safe to spend until payday', 'The money in this paycheck, minus bills, savings and extra debt payments, minus what you already spent. Tap it to see the sum.'],
        ['About how much per day', 'The same number split over the days left, with a ring that counts down to payday.'],
        ['Daily check-in', '"Spent anything today?" Log it, or tap <b>Nope</b>. Both count, and a missed day never breaks your streak.'],
        ['Next bills', 'What is due before payday. Tap a bill to mark it paid.'],
        ['Below zero?', 'It happens. Home shows how much you are over and two easy fixes: take from a savings pot, or save less this paycheck. No red alarms.']
      ])}
      <div class="abs" style="left:392px;top:690px;width:368px"><div class="tip"><b>Too much on screen?</b> Turn on <b>Focus mode</b> (just the number) or <b>Simple mode</b> in Settings.</div></div>`, { label: 'Home' }));
  }

  // 4. Quick log
  {
    const a = await P('home', 'sage', 'light', { step: 'qlamount' }), b = await P('home', 'sage', 'light', { step: 'qlsaved' });
    const A = phone(a, 56, 230, 250, { floor: false }), B = phone(b, 330, 230, 250, { floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Every day · 10 seconds', 'Log a spend in <span class="hl">3 taps</span>.', '')}
      ${A.html}${B.html}
      ${notes(604, 240, 160, [
        ['Tap Spent', 'The big button at the bottom.'],
        ['Type the amount', 'Then pick a category.'],
        ['Save', 'Your number updates right away.']
      ])}
      <div class="abs" style="left:56px;top:${230 + A.h + 30}px;width:704px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">
        ${iconCard('undo', 'sage', 'Undo', 'Wrong amount? Tap <b>Undo</b> on the little message, or edit it in Spend.')}
        ${iconCard('plus', 'teal', 'Money in', 'Got paid, or a refund? Switch to <b>Money in</b> at the top of the keypad.')}
        ${iconCard('csv', 'amber', 'Split or import', '<b>Split</b> one spend over 2 categories. Or import your bank\'s CSV file in Spend.')}
      </div>`, { label: 'Log a spend' }));
  }

  // 5. Plan
  {
    const a = await P('plan', 'peach'), b = await P('plan/bills', 'peach');
    const A = phone(a, 56, 210, 250, { theme: 'peach', floor: false }), B = phone(b, 330, 210, 250, { theme: 'peach', floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Plan', 'Know which paycheck <span class="hl" style="--hl:#FFD3BF">pays which bill</span>.', '')}
      ${A.html}${B.html}
      ${notes(604, 220, 160, [
        ['Paycheck plan', 'Bills come out first, then savings and debt. The rest is yours.'],
        ['Move a bill', 'Paid one early? Move it to another paycheck.'],
        ['Bill calendar', 'Due dates and paydays together.']
      ])}
      <div class="abs" style="left:56px;top:${210 + A.h + 30}px;width:704px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
        ${iconCard('bell', 'peach', 'Bill reminders', 'Settings → <b>Download calendar reminders</b>. Open the file and your bills appear in your phone\'s calendar.')}
        ${iconCard('repeat', 'lav', 'Subscriptions', 'Mark a bill as a subscription. Plan → Subscriptions shows the yearly cost, with <b>Keep</b> or <b>Cancel</b>.')}
      </div>`, { label: 'Plan', bg: 2 }));
  }

  // 6. Spend
  {
    const a = await P('spend/categories', 'sage'), b = await P('spend/park', 'sage');
    const A = phone(a, 56, 210, 250, { floor: false }), B = phone(b, 330, 210, 250, { floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Spend', 'See where it goes. <span class="hl">Pause</span> what can wait.', '')}
      ${A.html}${B.html}
      ${notes(604, 220, 160, [
        ['Categories', 'A budget per category, with a bar that fills up.'],
        ['Rollover', 'What is left moves to next paycheck.'],
        ['Cover it', 'Went over? Move money from a category with room.'],
        ['Park it', 'Want it now? Park it for 48 hours, then decide.']
      ])}
      <div class="abs" style="left:56px;top:${210 + A.h + 30}px;width:704px"><div class="tip"><b>Park it</b> keeps a "saved by waiting" total of everything you let go. Small wins add up.</div></div>`, { label: 'Spend' }));
  }

  // 7. Goals
  {
    const a = await P('goals', 'lavender'), b = await P('goals/debt', 'midnight', 'dark');
    const A = phone(a, 56, 210, 250, { theme: 'lavender', floor: false }), B = phone(b, 330, 210, 250, { theme: 'midnight', mode: 'dark', floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Goals', 'Savings pots and a <span class="hl" style="--hl:#DCD2FB">debt-free date</span>.', '')}
      ${A.html}${B.html}
      ${notes(604, 220, 160, [
        ['Savings pots', 'Holiday, car, emergency. Set an amount per paycheck and see the full-by date.'],
        ['Debt payoff', 'Add your debts. Pick snowball or avalanche.'],
        ['Extra slider', 'Add a little extra and watch the date move closer.']
      ])}
      <div class="abs" style="left:56px;top:${210 + A.h + 30}px;width:704px"><div class="tip" style="background:${C.lavSoft};color:#4A3794"><b>Snowball or avalanche?</b> Snowball pays the smallest debt first for quick wins. Avalanche pays the highest interest first and costs the least. Both work: pick the one you'll stick with.</div></div>`, { label: 'Goals', bg: 2 }));
  }

  // 8. Extras
  {
    const list = [['more/insights', 'Insights', 'This paycheck vs last, and your month in review.'], ['more/tax', 'ADHD tax', 'Late fees and "oops" costs, with one gentle tip.'], ['more/jar', 'Reward jar', 'Coins for check-ins and paid bills. Fill it, then treat yourself.'], ['more/date', 'Money date', '10 minutes a week, 4 small steps, with a timer.']];
    const s = [];
    for (const [sc] of list) s.push(await P(sc, 'sage'));
    const w = 160, xs = [56, 240, 424, 608];
    const D = s.map((x, i) => phone(x, xs[i], 230, w, { floor: false }));
    pages.push(pg(`
      ${header(56, 64, 704, 'More tab', 'Little extras that <span class="hl">help it stick</span>.', 'All in the More tab. Use the ones you like and ignore the rest.')}
      ${D.map((d) => d.html).join('')}
      ${list.map(([, t, d], i) => `<div class="abs" style="left:${xs[i] - 6}px;top:${230 + D[0].h + 14}px;width:${w + 12}px;text-align:center"><b style="display:block;font-size:16px;font-weight:800">${t}</b><span style="font-size:13px;line-height:1.4;color:${C.muted};font-weight:600">${d}</span></div>`).join('')}
      <div class="abs" style="left:56px;top:880px;width:704px"><div class="tip"><b>Help</b> is in the More tab too: short answers and how to add the app to your home screen.</div></div>`, { label: 'Extras' }));
  }

  // 9. Comfort + backup
  {
    const a = await P('more/settings', 'sage', 'light', { settings: { lowStim: true, easyRead: true } });
    const A = phone(a, 56, 200, 270, { floor: false });
    pages.push(pg(`
      ${header(56, 64, 704, 'Settings & backup', 'Make it <span class="hl">comfortable</span>. Keep it safe.', '')}
      ${A.html}
      ${notes(360, 205, 400, [
        ['4 themes, light and dark', 'Sage, Peach, Lavender and Midnight. Or Auto, to follow your phone.'],
        ['Easy-read font and 3 text sizes', 'Wider letters that are easier to tell apart.'],
        ['Low-stim and reduce motion', 'Flat colours, no glow, no animations or vibration.'],
        ['Simple mode and Focus mode', 'Fewer things on Home, or just the one number.']
      ], { numbered: false })}
      <div class="card abs" style="left:360px;top:610px;width:400px;padding:20px 22px">
        <b style="display:flex;gap:10px;align-items:center;font-size:17px;font-weight:800;margin-bottom:8px"><span class="ic" style="width:34px;height:34px;border-radius:11px;background:${C.amberSoft}">${icon('download', 18, '#7A4B0F', 2)}</span>Back up and restore</b>
        <ol style="padding-left:18px;font-size:13.5px;line-height:1.6;color:${C.muted};font-weight:600">
          <li>More → Settings &amp; backup → <b>Back up</b></li>
          <li>Send the file to yourself (email or cloud drive)</li>
          <li>On a new phone or browser: open the app, then <b>Restore</b> and pick the file</li>
        </ol>
      </div>
      <div class="abs" style="left:360px;top:850px;width:400px"><div class="tip" style="background:${C.peachSoft};color:#8A3820"><b>Starting over?</b> Settings → <b>Clear all data on this device</b>. Make a backup first if you might want it back.</div></div>`, { label: 'Settings & backup', bg: 2 }));
  }

  // 10. FAQ
  {
    const half = Math.ceil(FAQ.length / 2);
    const col = (list) => list.map(([q, a]) => `<div class="faq"><b>${esc(q)}</b><span>${esc(a)}</span></div>`).join('');
    pages.push(pg(`
      ${header(56, 64, 704, 'Questions', 'Short <span class="hl">answers</span>.', '')}
      <div class="abs" style="left:56px;top:190px;width:340px">${col(FAQ.slice(0, half))}</div>
      <div class="abs" style="left:420px;top:190px;width:340px">${col(FAQ.slice(half))}</div>
      <div class="abs" style="left:56px;top:900px;width:704px"><div class="tip"><b>Still stuck?</b> Message <b>QuietWinsMoney</b> on Etsy with your device (for example "Android, Chrome"). Your app link: <b>${esc(short(APP))}</b></div></div>`, { label: 'Questions' }));
  }
  return pages;
}

// ---------- render ----------
async function pdf(pages, file) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${pages.join('')}</body></html>`;
  const tmp = ROOT + 'delivery/.cache/pdf.html';
  writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: PW, height: PHT } });
  await page.goto('file://' + tmp);
  await page.evaluate(() => document.fonts.ready);
  // Re-encode screenshots as JPEG so the PDF stays small.
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img')) {
      if (!img.src.startsWith('data:image/png')) continue;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      img.src = c.toDataURL('image/jpeg', 0.9);
      await img.decode();
    }
  });
  await page.pdf({ path: OUT + file, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  if (process.argv.includes('--png')) {
    const n = await page.evaluate(() => document.querySelectorAll('.pg').length);
    for (let i = 0; i < n; i++) {
      const el = (await page.$$('.pg'))[i];
      await el.screenshot({ path: ROOT + `delivery/.cache/${file.replace('.pdf', '')}-${i + 1}.png` });
    }
  }
  await browser.close();
  console.log(file, (statSync(OUT + file).size / 1024 / 1024).toFixed(2) + ' MB', pages.length + ' pages');
}

try {
  await pdf(await startHere(), 'QuietWins-Money-Your-App-Link.pdf');
  await pdf(await guide(), 'QuietWins-Money-Guide.pdf');
} finally {
  await stop();
}
