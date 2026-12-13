// Pinterest pins from real app screenshots: 1000 x 1500 CSS px rendered at 2x = 2000 x 3000 (2:3).
//   node delivery/make-pins.js
// Texts, boards and links for each pin are in pinterest/pins.md.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { C, phone, at, edge, heading, chip, hand, arrow, sparkle, coin, logoMark, icon, zoom, ringAround, aurora, callout, connect } = K;
const PH = K.PHONE_SHOT_H;
const PW = 1000, PHH = 1500;
const OUT = fileURLToPath(new URL('../pinterest/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, ...more });

const BGS = {
  sage: () => aurora('#F3F5EF', [[120, 160, 520, '#D3EBDD'], [900, 260, 420, '#F3E6CB'], [850, 1400, 560, '#E6DFFB', 0.8], [100, 1350, 420, '#FFE1D3', 0.6]]),
  peach: () => aurora('#FFF6F1', [[150, 160, 520, '#FFDCCB'], [880, 1350, 560, '#E6DCFA', 0.9]]),
  lavender: () => aurora('#F7F5FC', [[150, 180, 520, '#E3DBFB'], [880, 1350, 560, '#D3F1E6', 0.9]]),
  teal: () => aurora('#F2F6F9', [[150, 180, 520, '#D0ECE8'], [880, 1350, 560, '#F9E3C4', 0.9]]),
  night: () => aurora(C.night, [[180, 200, 560, 'rgba(82,196,179,.22)'], [850, 1300, 600, 'rgba(240,181,106,.16)']], { grain: false })
};
const foot = (dark = false) => `<div class="abs" style="left:0;right:0;bottom:44px;display:flex;justify-content:center;align-items:center;gap:12px;z-index:20">${logoMark(44)}
  <span style="font:600 28px Fraunces;letter-spacing:-.02em;color:${dark ? '#F3F7FA' : C.ink}">QuietWins Money</span>
  <span style="font-size:20px;font-weight:700;color:${dark ? '#A9BACB' : C.muted}">· on Etsy</span></div>`;
const top = (kick, title, lead, o = {}) => `<div class="${o.dark ? 'dark' : ''}">${heading(60, 70, PW - 120, { kick, size: o.size || 76, align: 'center', title, lead, leadSize: 27, kickColor: o.kickColor })}</div>`;
const page = (body, dark = false) => K.page(`<style>.kicker{font-size:18px}</style>${body}`, { w: PW, h: PHH, dark });

const PINS = {
  async 'pin-01-safe-to-spend'() {
    const s = await P('home', 'sage', 'light', { rects: { num: '.hero__num' } });
    const A = phone(s, 300, 400, 410);
    return page(`${BGS.sage()}
      ${top('ADHD-friendly budget app', 'Know what’s <span class="hl">safe to spend</span> until payday', 'One calm number. Bills and savings already taken out.')}
      ${A.html}${ringAround(A, s.rects.num, { color: C.amber, pad: 10, r: 20 })}
      ${hand(40, 820, 'just this<br>number', { size: 46, color: C.sageInk, rot: -8, w: 220, align: 'center' })}
      ${arrow({ x: 170, y: 800 }, at(A, s.rects.num, 'l', 14), C.sageInk, -0.3)}
      ${chip(70, 1300, 'No subscription', 'infinity', 'peach')}${chip(385, 1300, 'Works offline', 'offline', 'lav')}${chip(660, 1300, 'No bank login', 'lock', 'teal')}
      ${foot()}`);
  },
  async 'pin-02-adhd-friendly'() {
    const s = await P('home', 'peach', 'light', { step: 'focus' });
    const A = phone(s, 520, 420, 420, { theme: 'peach', rot: 3 });
    const pts = [['focus', 'Focus mode', 'peach'], ['heart', 'Streaks that forgive', 'lav'], ['pause', '48-hour impulse pause', 'teal'], ['coin', 'Reward jar', 'amber'], ['undo', 'Undo everything', 'sage'], ['text', 'Easy-read font', 'peach']];
    return page(`${BGS.peach()}
      ${top('Made for busy brains', 'A budget app that <span class="hl" style="--hl:#FFD3BF">doesn’t judge you</span>', null, { kickColor: '#8A3820', size: 72 })}
      <div class="abs" style="left:50px;top:470px;width:470px;display:flex;flex-direction:column;gap:16px;z-index:6">
        ${pts.map(([ic, t, tint]) => { const [bg, ink] = K.TINTS[tint]; return `<div class="card" style="padding:16px 20px;display:flex;gap:16px;align-items:center;font-size:24px;font-weight:800"><span style="width:52px;height:52px;border-radius:16px;background:${bg};display:grid;place-items:center;flex:none">${icon(ic, 27, ink, 2.1)}</span>${t}</div>`; }).join('')}
      </div>
      ${A.html}
      ${hand(70, 1290, 'no shame. no red alerts.', { size: 46, color: '#8A3820', rot: -4 })}
      ${foot()}`);
  },
  async 'pin-03-debt-free-date'() {
    const s = await P('goals/debt', 'midnight', 'dark');
    const A = phone(s, 300, 400, 410, { theme: 'midnight', mode: 'dark' });
    return page(`${BGS.night()}
      ${top('Debt payoff tracker', `See your <span style="color:${C.nightTeal}">debt‑free date</span>`, 'Snowball or avalanche. Add a little extra and watch it move.', { dark: true })}
      ${A.html}
      <div class="abs" style="left:60px;top:1080px;z-index:12"><div class="chip" style="background:#1F2B3A;color:#E9F0F6;border-color:#2A3849;transform:rotate(-4deg)">${icon('sparkle', 22, C.nightAmber, 2.2)} Saves $1,238 interest</div></div>
      <div class="abs" style="left:640px;top:560px;z-index:12"><div class="chip" style="background:#1F2B3A;color:#E9F0F6;border-color:#2A3849;transform:rotate(4deg)">${icon('calendar', 22, C.nightTeal, 2.2)} 30 months sooner</div></div>
      ${foot(true)}`, true);
  },
  async 'pin-04-never-miss-a-bill'() {
    const s = await P('plan/bills', 'lavender', 'light');
    const z = await P('plan/bills', 'lavender', 'light', { scroll: '.cal__head', rects: { cal: '.cal__grid', head: '.cal__head' } });
    const r = { x: z.rects.head.x - 8, y: z.rects.head.y - 8, w: z.rects.head.w + 16, h: z.rects.cal.y + z.rects.cal.h - z.rects.head.y + 16 };
    const A = phone(s, 80, 470, 430, { theme: 'lavender', rot: -3 });
    return page(`${BGS.lavender()}
      ${top('Bill tracker', 'Never miss <span class="hl" style="--hl:#DCD2FB">a bill</span> again', 'Every due date and payday on one calendar. Reminders go into your phone’s own calendar.', { kickColor: '#4A3794' })}
      ${A.html}
      ${zoom(z, r, 430, 640, 1.3, { rot: 3 })}
      ${chip(470, 1235, 'Tap ✓ when it’s paid', 'check', 'sage')}
      ${chip(470, 1308, 'Paid lately, overdue, coming up', 'bell', 'lav')}
      ${foot()}`);
  },
  async 'pin-05-cozy-themes'() {
    const list = [['sage', 'light'], ['peach', 'light'], ['lavender', 'dark'], ['midnight', 'dark']];
    const shots = [];
    for (const [t, m] of list) shots.push(await P('home', t, m));
    const ph = shots.map((s, i) => phone(s, [25, 250, 470, 695][i], 470 + [90, 0, 0, 90][i], 285, { theme: list[i][0], mode: list[i][1], rot: [-7, -2.5, 2.5, 7][i], z: [3, 5, 5, 3][i] }));
    return page(`${BGS.sage()}
      ${top('Make it yours', '4 cozy themes. <span class="hl">Light and dark.</span>', 'Sage, Peach, Lavender and Midnight. Plus an easy-read font and a low-stim mode.', { size: 72 })}
      ${ph.map((p) => p.html).join('')}
      ${sparkle(880, 420, 40, C.amber)}${sparkle(90, 440, 28, C.lav)}
      ${chip(270, 1230, 'Phone, tablet and laptop', 'devices', 'sage')}
      ${foot()}`);
  },
  async 'pin-06-park-it'() {
    const s = await P('spend/park', 'midnight', 'light', { rects: { saved: '.feature-card' } });
    const A = phone(s, 290, 400, 410, { theme: 'midnight' });
    return page(`${BGS.teal()}
      ${top('Impulse spending?', 'Park it <span class="hl" style="--hl:#F9E3C4">for 48 hours</span>', 'Pause the buy. Decide later. Watch “saved by waiting” grow.', { kickColor: '#0C5A52' })}
      ${A.html}${ringAround(A, s.rects.saved, { color: C.amber, pad: 8, r: 28 })}
      ${hand(712, 1100, 'you probably<br>won’t even<br>want it', { size: 40, color: '#0C5A52', rot: -6, w: 280, align: 'center' })}
      ${foot()}`);
  }
};

const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: PW, height: PHH }, deviceScaleFactor: 2 });
for (const [name, fn] of Object.entries(PINS)) {
  if (process.argv[2] && !name.includes(process.argv[2])) continue;
  await pg.setContent(await fn(), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 90 });
  console.log('pin', name);
}
await browser.close();
await stop();
