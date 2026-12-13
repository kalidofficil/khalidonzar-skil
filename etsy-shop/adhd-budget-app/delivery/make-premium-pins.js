// Premium Pinterest pins in the warm look of the premium videos: paper, espresso and terracotta,
// a serif headline with one italic accent, and real app screenshots on phone and laptop.
// 1000 x 1500 CSS px rendered at 2x = 2000 x 3000 (2:3).
//   node delivery/make-premium-pins.js            (all)
//   node delivery/make-premium-pins.js debt       (only pins whose name contains "debt")
// Texts, boards and links for each pin are in pinterest/pins.md.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shot, stop } from './shots.js';
import * as K from './brand.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { C, phone, laptop, at, icon, logoMark, hand, ringAround } = K;
const PH = K.PHONE_SHOT_H;
const PW = 1000, PHH = 1500;
const OUT = fileURLToPath(new URL('../pinterest/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const P = (screen, theme = 'sage', mode = 'light', more = {}) => shot({ screen, theme, mode, size: 'phone', height: PH, ...more });

const W = { paper: '#F4ECE1', espresso: '#2B221D', espresso2: '#3A2F28', terra: '#BF5F37', terraSoft: '#F5D9C6', terraLight: '#F0B894', sand: '#E6D6BF', cream: '#FBF6EE', muted: '#6E6157', mutedDark: '#CDBFAE' };

// ---------- pieces ----------
const paperBG = () => K.aurora(W.paper, [[120, 180, 460, W.sand, 0.85], [900, 1350, 480, W.terraSoft, 0.75], [930, 160, 320, '#DCE7DA', 0.8], [60, 1400, 300, '#EADFF2', 0.5]]);
const nightBG = () => K.aurora(W.espresso, [[150, 220, 520, 'rgba(191,95,55,.30)'], [900, 1300, 560, 'rgba(82,160,130,.22)'], [880, 160, 300, 'rgba(230,214,191,.12)']], { grain: false });
/** Serif headline; *words* turn terracotta italic. */
const title = (text, { size = 88, dark = false, align = 'center' } = {}) =>
  `<h1 style="font-family:Fraunces;font-weight:600;font-size:${size}px;line-height:1.02;letter-spacing:-.035em;color:${dark ? W.cream : W.espresso};text-align:${align}">${
    text.replace(/\*([^*]+)\*/g, `<em style="color:${dark ? W.terraLight : W.terra};font-style:italic">$1</em>`).replace(/\n/g, '<br>')}</h1>`;
const kicker = (text, dark = false) => `<span style="display:inline-flex;align-items:center;gap:10px;padding:10px 20px 10px 16px;border-radius:999px;background:${dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.75)'};border:1.5px solid ${dark ? 'rgba(255,255,255,.12)' : 'rgba(43,34,29,.08)'};font-weight:800;font-size:17px;letter-spacing:.16em;text-transform:uppercase;color:${dark ? W.terraLight : W.terra}"><i style="width:9px;height:9px;border-radius:50%;background:currentColor"></i>${text}</span>`;
const lead = (text, dark = false, size = 27) => `<p style="font-size:${size}px;font-weight:700;line-height:1.4;color:${dark ? W.mutedDark : W.muted};margin-top:20px">${text}</p>`;
const head = (y, kick, t, o = {}) => `<div class="abs" style="left:60px;right:60px;top:${y}px;text-align:${o.align || 'center'};z-index:6">
  <div style="margin-bottom:24px">${kicker(kick, o.dark)}</div>${title(t, o)}${o.lead ? lead(o.lead, o.dark, o.leadSize) : ''}</div>`;
const abs = (x, y, html, extra = '') => `<div class="abs" style="left:${x}px;top:${y}px;${extra}">${html}</div>`;
const pill = (text, ic, { dark = false, size = 22, icBg = W.terraSoft, icFg = W.terra, rot = 0 } = {}) =>
  `<span style="display:inline-flex;align-items:center;gap:11px;padding:10px 20px 10px 10px;border-radius:999px;background:${dark ? '#3A2F28' : '#fff'};color:${dark ? W.cream : W.espresso};font-weight:800;font-size:${size}px;white-space:nowrap;transform:rotate(${rot}deg);box-shadow:0 16px 30px -16px rgba(43,34,29,.5);border:1.5px solid ${dark ? 'rgba(255,255,255,.1)' : 'rgba(43,34,29,.06)'}"><span style="width:${size * 1.75}px;height:${size * 1.75}px;border-radius:50%;background:${dark ? 'rgba(240,184,148,.16)' : icBg};display:grid;place-items:center">${icon(ic, size, dark ? W.terraLight : icFg, 2.2)}</span>${text}</span>`;
const num = (n, size = 26, dark = false) => `<span style="width:${size * 1.75}px;height:${size * 1.75}px;flex:none;border-radius:50%;background:${dark ? W.terra : W.espresso};color:${W.cream};display:grid;place-items:center;font:600 ${size}px Fraunces">${n}</span>`;
const foot = (dark = false) => `<div class="abs" style="left:0;right:0;bottom:42px;display:flex;justify-content:center;align-items:center;gap:14px;z-index:20">
  ${logoMark(46)}<span style="font:600 30px Fraunces;letter-spacing:-.02em;color:${dark ? W.cream : W.espresso}">QuietWins Money</span>
  <span style="padding:8px 16px;border-radius:999px;background:${W.terra};color:#fff;font-weight:800;font-size:18px;letter-spacing:.02em">Free demo · on Etsy</span></div>`;
const page = (body, dark = false) => K.page(body, { w: PW, h: PHH, dark });
const ring = (D, r, color = W.terra, pad = 10) => ringAround(D, r, { color, pad, r: 20 });

// ---------- pins ----------
const PINS = {
  async 'pin-07-safe-to-spend-warm'() {
    const s = await P('home', 'sage', 'light', { rects: { num: '.hero__num' } });
    const D = phone(s, 285, 470, 430);
    const n = at(D, s.rects.num, 'l', 16);
    return page(`${paperBG()}
      ${head(70, 'ADHD-friendly budget app', 'Know what’s\n*safe to spend*\nuntil payday.', { size: 86 })}
      ${D.html}${ring(D, s.rects.num)}
      ${hand(40, 760, 'just this<br>one number', { size: 46, color: W.terra, rot: -7, w: 230, align: 'center' })}
      ${K.arrow({ x: 170, y: 860 }, n, W.terra, -0.3)}
      ${abs(700, 760, pill('No subscription', 'infinity', { rot: 4 }), 'z-index:12')}
      ${abs(720, 1010, pill('Works offline', 'offline', { rot: -3, icBg: '#DCE7DA', icFg: C.sageInk }), 'z-index:12')}
      ${abs(40, 1130, pill('No bank login', 'lock', { rot: -4 }), 'z-index:12')}
      ${foot()}`);
  },

  async 'pin-08-not-a-spreadsheet'() {
    const s = await P('home', 'sage', 'light');
    const D = phone(s, 690, 850, 270, { rot: 5, z: 9 });
    const row = (ok, text, dark) => `<div style="display:flex;align-items:center;gap:16px;font-size:30px;font-weight:800;color:${dark ? W.cream : W.espresso}"><span style="width:48px;height:48px;flex:none;border-radius:50%;display:grid;place-items:center;background:${ok ? C.sage : 'rgba(255,255,255,.12)'}">${icon(ok ? 'check' : 'close', 26, ok ? '#fff' : W.terraLight, 3)}</span>${text}</div>`;
    return page(`${paperBG()}
      ${head(70, 'Not another spreadsheet', 'Less setup.\n*More calm.*', { size: 100 })}
      ${abs(60, 430, `<div style="width:880px;height:360px;border-radius:40px;background:${W.espresso};padding:44px 50px;box-shadow:0 40px 70px -40px rgba(43,34,29,.7)">
        <div style="font:600 40px Fraunces;color:${W.mutedDark};margin-bottom:30px">Budget spreadsheets</div>
        <div style="display:flex;flex-direction:column;gap:22px">${row(false, 'Formulas you’re afraid to touch', true)}${row(false, 'Tiny cells on a phone', true)}${row(false, 'An evening of setup', true)}</div></div>`, 'z-index:5')}
      ${abs(60, 830, `<div style="width:880px;height:420px;border-radius:40px;background:#fff;padding:44px 50px;box-shadow:0 40px 70px -40px rgba(43,34,29,.5)">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:34px">${logoMark(54)}<span style="font:600 40px Fraunces;color:${W.espresso}">QuietWins Money</span></div>
        <div style="display:flex;flex-direction:column;gap:24px;width:600px">${row(true, 'One number, worked out')}${row(true, 'Big, calm screens')}${row(true, 'Ready in 2 minutes')}${row(true, 'Pay once, no subscription')}</div></div>`, 'z-index:5')}
      ${D.html}
      ${foot()}`);
  },

  async 'pin-09-adhd-budget-tools'() {
    const s = await P('home', 'sage', 'light', { step: 'focus' });
    const D = phone(s, 575, 470, 390, { rot: 3 });
    const items = [['One calm number', 'Safe to spend until payday'], ['3-tap quick log', 'Before you forget'], ['Park it for 48 hours', 'A pause for impulse buys'], ['Streaks that forgive', 'Miss a day, keep going'], ['Reward jar', 'Small wins, real treats'], ['ADHD tax tracker', 'Late fees, without shame']];
    return page(`${paperBG()}
      ${head(70, 'Made for busy brains', '*6 ADHD-friendly*\nbudget tools', { size: 88 })}
      <div class="abs" style="left:50px;top:450px;width:520px;display:flex;flex-direction:column;gap:24px;z-index:6">
        ${items.map(([t, sub], i) => `<div style="display:flex;align-items:center;gap:18px;padding:21px 22px;border-radius:26px;background:rgba(255,255,255,.88);border:1.5px solid rgba(43,34,29,.06);box-shadow:0 18px 30px -22px rgba(43,34,29,.45)">
          ${num(i + 1, 24)}<div><div style="font-size:27px;font-weight:800;color:${W.espresso};line-height:1.1">${t}</div><div style="font-size:20px;font-weight:700;color:${W.muted};margin-top:4px">${sub}</div></div></div>`).join('')}
      </div>
      ${D.html}
      ${hand(620, 1300, 'focus mode:<br>just one number', { size: 38, color: W.terra, rot: -4, w: 330, align: 'center' })}
      ${foot()}`);
  },

  async 'pin-10-three-taps'() {
    const base = await P('home', 'sage', 'light', { rects: { fab: '.fab' } });
    const ql = await P('home', 'sage', 'light', { step: 'ql', rects: { cat: '.cat' } });
    const qs = await P('home', 'sage', 'light', { step: 'qlsaved', rects: { num: '.hero__num' } });
    const xs = [35, 355, 675], w = 290, y = 500;
    const ds = [base, ql, qs].map((s, i) => phone(s, xs[i], y + (i === 1 ? -30 : 0), w, { z: 3 + i, rot: [-2, 0, 2][i] }));
    const steps = ['Tap Spent', 'Type it, pick<br>a category', 'Done. Number<br>updated.'];
    return page(`${paperBG()}
      ${head(70, 'Quick log', 'Log a spend\nin *3 taps*.', { size: 100 })}
      ${ds.map((d) => d.html).join('')}
      ${ring(ds[0], base.rects.fab, W.terra, 8)}${ring(ds[1], ql.rects.cat, W.terra, 6)}${ring(ds[2], qs.rects.num, W.terra, 8)}
      ${ds.map((d, i) => abs(xs[i], 1150, `<div style="width:${w}px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">${num(i + 1, 26)}<div style="font-size:26px;font-weight:800;line-height:1.2;color:${W.espresso}">${steps[i]}</div></div>`, 'z-index:8')).join('')}
      ${hand(560, 1330, 'before you forget it', { size: 42, color: W.terra, rot: -3 })}
      ${foot()}`);
  },

  async 'pin-11-paycheck-plan'() {
    const lap = await shot({ screen: 'plan', theme: 'sage', mode: 'light', size: 'laptop', dsf: 1.5 });
    const bills = await P('plan/bills', 'sage', 'light');
    const L = laptop(lap, 70, 520, 860, { z: 2 });
    const D = phone(bills, 665, 770, 280, { z: 6 });
    return page(`${paperBG()}
      ${head(70, 'Paycheck budget', 'Every bill matched\nto *a paycheck*.', { size: 86, lead: 'Weekly, biweekly or irregular pay.<br>See what each paycheck covers.' })}
      ${L.html}${D.html}
      ${abs(60, 1150, pill('Phone, tablet & laptop', 'devices', { icBg: '#DCE7DA', icFg: C.sageInk }), 'z-index:8')}
      ${hand(70, 1250, 'no more “wait, which<br>paycheck is this from?”', { size: 40, color: W.terra, rot: -3, w: 560 })}
      ${foot()}`);
  },

  async 'pin-12-debt-free-date-espresso'() {
    const s = await P('goals/debt', 'midnight', 'dark');
    const D = phone(s, 290, 500, 420, { theme: 'midnight', mode: 'dark' });
    return page(`${nightBG()}
      ${head(70, 'Debt payoff tracker', 'See your\n*debt-free date*.', { size: 96, dark: true, lead: 'Snowball or avalanche. Add a little extra and watch the date move.' })}
      ${D.html}
      ${abs(40, 1040, pill('Saves $1,238 interest', 'sparkle', { dark: true, rot: -4 }), 'z-index:12')}
      ${abs(650, 640, pill('30 months sooner', 'calendar', { dark: true, rot: 4 }), 'z-index:12')}
      ${foot(true)}`, true);
  },

  async 'pin-13-savings-pots'() {
    const s = await P('goals', 'sage', 'light');
    const D = phone(s, 300, 470, 420, { rot: -2 });
    return page(`${paperBG()}
      ${head(70, 'Savings pots', 'Save for the\n*fun stuff* too.', { size: 96 })}
      ${D.html}
      ${hand(30, 600, 'calm fund,<br>holidays,<br>beach trip…', { size: 44, color: W.terra, rot: -6, w: 260, align: 'center' })}
      ${abs(690, 820, pill('Taken out each payday', 'coins', { rot: 4, size: 20 }), 'z-index:12')}
      ${abs(30, 1120, pill('See the “full by” date', 'calendar', { rot: -3, size: 20, icBg: '#DCE7DA', icFg: C.sageInk }), 'z-index:12')}
      ${foot()}`);
  },

  async 'pin-14-adhd-tax'() {
    const s = await P('more/tax', 'sage', 'light');
    const D = phone(s, 290, 520, 420, { rot: 2 });
    return page(`${paperBG()}
      ${head(70, 'No shame, just data', 'Track your\n*ADHD tax*.', { size: 100, lead: 'Late fees, impulse regrets, forgotten subscriptions.<br>See them, then shrink them.', leadSize: 26 })}
      ${D.html}
      ${abs(20, 760, pill('Late fees', 'clock', { rot: -5 }), 'z-index:12')}
      ${abs(735, 930, pill('Impulse regret', 'pause', { rot: 4 }), 'z-index:12')}
      ${abs(30, 1120, pill('Forgotten subs', 'repeat', { rot: -3 }), 'z-index:12')}
      ${foot()}`);
  },

  async 'pin-15-cozy-themes-espresso'() {
    const list = [['sage', 'light'], ['peach', 'light'], ['lavender', 'light'], ['midnight', 'dark']];
    const shots = [];
    for (const [t, m] of list) shots.push(await P('home', t, m));
    const ph = shots.map((s, i) => phone(s, [25, 250, 470, 695][i], 520 + [90, 0, 0, 90][i], 285, { theme: list[i][0], mode: list[i][1], rot: [-7, -2.5, 2.5, 7][i], z: [3, 5, 5, 3][i] }));
    return page(`${nightBG()}
      ${head(70, 'Make it yours', 'Pick your\n*cozy theme*.', { size: 100, dark: true, lead: 'Sage, Peach, Lavender and Midnight. Light and dark.' })}
      ${ph.map((p) => p.html).join('')}
      ${abs(0, 1250, `<div style="width:${PW}px;display:flex;justify-content:center;gap:16px">${pill('Easy-read font', 'text', { dark: true })}${pill('Low-stim mode', 'leaf', { dark: true })}</div>`, 'z-index:12')}
      ${foot(true)}`, true);
  },

  async 'pin-16-subscription-tracker'() {
    const s = await P('plan/subs', 'peach', 'light', { rects: { total: '.feature-card' } });
    const D = phone(s, 300, 500, 410, { rot: 2, theme: 'peach' });
    return page(`${paperBG()}
      ${head(70, 'Subscription tracker', 'Find the subscriptions\nyou *forgot about*.', { size: 80, lead: 'See what they cost a month and a year.<br>Keep or cancel each one. No wrong answer.', leadSize: 26 })}
      ${D.html}${ring(D, s.rects.total)}
      ${hand(20, 640, 'wait, I still<br>pay for that?', { size: 44, color: W.terra, rot: -7, w: 270, align: 'center' })}
      ${abs(700, 820, pill('Yearly total', 'calendar', { rot: 4 }), 'z-index:12')}
      ${abs(30, 1000, pill('Keep or cancel', 'check', { rot: -4, icBg: '#DCE7DA', icFg: C.sageInk }), 'z-index:12')}
      ${abs(690, 1150, pill('No bank login', 'lock', { rot: 3 }), 'z-index:12')}
      ${foot()}`);
  },

  async 'pin-17-adhd-friendly-gift'() {
    const lap = await shot({ screen: 'home', theme: 'lavender', mode: 'light', size: 'laptop', dsf: 1.5 });
    const s = await P('home', 'peach', 'light');
    const L = laptop(lap, 60, 560, 760, { z: 2 });
    const D = phone(s, 680, 720, 260, { rot: 4, z: 6, theme: 'peach' });
    const tag = `<div style="width:300px;padding:28px 26px 26px;border-radius:24px 24px 24px 24px;background:${W.cream};transform:rotate(-6deg);box-shadow:0 30px 50px -26px rgba(0,0,0,.7);text-align:center;position:relative">
      <div style="position:absolute;left:50%;top:-14px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:${W.espresso};border:5px solid ${W.terraLight}"></div>
      <div style="display:grid;place-items:center;margin:4px 0 10px">${icon('gift', 54, W.terra, 2)}</div>
      <div style="font:600 34px Fraunces;color:${W.espresso};line-height:1.05">Instant<br>download</div>
      <div style="font-size:19px;font-weight:800;color:${W.muted};margin-top:10px">Send the app link<br>in minutes</div></div>`;
    return page(`${nightBG()}
      ${head(70, 'Last-minute gift idea', 'The *ADHD-friendly* gift\nthey’ll actually use.', { size: 80, dark: true, lead: 'A calm budget app for phone and laptop.<br>Pay once. No subscription for them.', leadSize: 26 })}
      ${L.html}${D.html}
      ${abs(80, 1080, tag, 'z-index:12')}
      ${abs(450, 1150, pill('Works offline', 'offline', { dark: true, rot: -3 }), 'z-index:12')}
      ${abs(470, 1260, pill('Private: no bank login', 'lock', { dark: true, rot: 2 }), 'z-index:12')}
      ${foot(true)}`, true);
  },

  async 'pin-18-sunset-hero'() {
    const S = { plum: '#25133A', coral: '#FF7A59', mango: '#FFC15E', pink: '#FF5E8A', lilac: '#B78CFF', cream: '#FFF4E8' };
    const home = await P('home', 'peach', 'light', { rects: { num: '.hero__num' } });
    const goals = await P('goals', 'lavender', 'light');
    const plan = await P('plan/subs', 'peach', 'light');
    const L = phone(goals, 40, 640, 300, { rot: -9, z: 3, theme: 'lavender' });
    const R = phone(plan, 660, 640, 300, { rot: 9, z: 3, theme: 'peach' });
    const M = phone(home, 300, 560, 400, { z: 6, theme: 'peach' });
    const bg = `<div class="abs" style="inset:0;background:
        radial-gradient(620px 520px at 85% 8%, rgba(255,94,138,.55), transparent 70%),
        radial-gradient(700px 600px at 5% 30%, rgba(183,140,255,.45), transparent 70%),
        radial-gradient(900px 700px at 50% 105%, rgba(255,122,89,.85), transparent 70%),
        radial-gradient(500px 400px at 95% 75%, rgba(255,193,94,.55), transparent 70%),
        linear-gradient(170deg, #1C0E2E 0%, ${S.plum} 45%, #4A1D45 100%)"></div>
      <div class="abs" style="left:-120px;top:980px;width:1240px;height:1240px;border-radius:50%;border:2px solid rgba(255,244,232,.10)"></div>
      <div class="abs" style="left:60px;top:1060px;width:880px;height:880px;border-radius:50%;border:2px solid rgba(255,244,232,.08)"></div>`;
    const glass = (text, ic, color, rot) => `<span style="display:inline-flex;align-items:center;gap:12px;padding:12px 24px 12px 12px;border-radius:999px;background:rgba(37,19,58,.88);border:1.5px solid rgba(255,244,232,.22);color:${S.cream};font-weight:800;font-size:23px;white-space:nowrap;transform:rotate(${rot}deg);box-shadow:0 20px 40px -18px rgba(0,0,0,.6)">
      <span style="width:42px;height:42px;border-radius:50%;background:${color};display:grid;place-items:center">${icon(ic, 23, S.plum, 2.4)}</span>${text}</span>`;
    const grad = `background:linear-gradient(95deg, ${S.mango} 0%, ${S.coral} 50%, ${S.pink} 100%);-webkit-background-clip:text;background-clip:text;color:transparent;font-style:italic;padding-right:8px`;
    return page(`${bg}
      <div class="abs" style="left:50px;right:50px;top:72px;text-align:center;z-index:8">
        <span style="display:inline-flex;align-items:center;gap:10px;padding:10px 22px 10px 16px;border-radius:999px;background:rgba(255,244,232,.1);border:1.5px solid rgba(255,244,232,.22);font-weight:800;font-size:18px;letter-spacing:.16em;text-transform:uppercase;color:${S.mango}"><i style="width:9px;height:9px;border-radius:50%;background:currentColor"></i>ADHD-friendly budget planner</span>
        <h1 style="margin-top:26px;font-family:Fraunces;font-weight:600;font-size:96px;line-height:1.02;letter-spacing:-.04em;color:${S.cream}">The budget app for<br><em style="${grad};display:inline-block;padding:0 14px 10px 4px">busy brains.</em></h1>
        <p style="margin-top:22px;font-size:28px;font-weight:700;line-height:1.4;color:rgba(255,244,232,.78)">One calm number: what’s safe to spend until payday.</p>
      </div>
      ${L.html}${R.html}${M.html}${ring(M, home.rects.num, S.mango, 10)}
      ${abs(28, 560, glass('Pay once', 'infinity', S.mango, -5), 'z-index:12')}
      ${abs(700, 540, glass('Works offline', 'offline', S.lilac, 5), 'z-index:12')}
      ${abs(20, 1170, glass('No bank login', 'lock', '#9FE3C4', -4), 'z-index:12')}
      ${abs(680, 1190, glass('Phone + laptop', 'devices', S.pink, 4), 'z-index:12')}
      <div class="abs" style="left:0;right:0;bottom:40px;display:flex;justify-content:center;align-items:center;gap:14px;z-index:20">
        ${logoMark(46)}<span style="font:600 30px Fraunces;letter-spacing:-.02em;color:${S.cream}">QuietWins Money</span>
        <span style="padding:9px 18px;border-radius:999px;background:linear-gradient(95deg, ${S.mango}, ${S.coral});color:${S.plum};font-weight:900;font-size:18px">Free demo · on Etsy</span></div>`, true);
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
