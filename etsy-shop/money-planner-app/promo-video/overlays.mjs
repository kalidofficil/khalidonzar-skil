// Text layers for the promo video, in the v5 colour story (wine #5A0F33, magenta #D6337A, pink #F7A8C8).
// out/ov/<id>-h.png (1440x1080 transparent, for the 4:3 cut) and <id>-v.png (1080x1920, full background for 9:16).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync, mkdirSync } from 'fs';
const HERE = new URL('.', import.meta.url).pathname;
const b64 = (p) => readFileSync(p).toString('base64');
const F1 = HERE + '../../adhd-budget-app/src/fonts/', F2 = HERE + '../../adhd-digital-planner-2027/fonts/';
const FONTS = `@font-face{font-family:Nunito;font-weight:800;src:url(data:font/woff2;base64,${b64(F1 + 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;src:url(data:font/woff2;base64,${b64(F1 + 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(data:font/woff2;base64,${b64(F2 + 'fraunces-latin-600-italic.woff2')})}`;
const SHOTS = [
  { id: 's1', pill: 'Budget app · phone + laptop', h: 'Money Planner App', i: 'Budget, Bills & Savings', big: 1 },
  { id: 's2', pill: 'Your home screen', h: "See what's safe", i: 'to spend, every day' },
  { id: 's3', pill: 'Quick add', h: 'Log a spend', i: 'in seconds' },
  { id: 's4', pill: 'Left until payday', h: 'The number', i: 'updates for you' },
  { id: 's5', pill: 'Bills & subscriptions', h: 'Never miss', i: 'a due date' },
  { id: 's6', pill: 'Paycheck · Budget · Savings · Debt · Reports', h: 'All your money', i: 'in one calm place' },
  { id: 's7', pill: 'Phone · tablet · laptop', h: 'Works on all', i: 'your devices, offline' },
  { id: 's8', pill: 'Free demo inside', h: 'Money Planner App', i: 'pay once, yours to keep' },
];
const SPARK = (x, y, s, c = '#D6337A') => `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px" viewBox="0 0 20 20"><path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z" fill="${c}"/></svg>`;
const text = (s, scale) => `
  <div class="pill" style="font-size:${26 * scale}px;padding:${9 * scale}px ${30 * scale}px">${s.pill}</div>
  <div class="h" style="font-size:${(s.big ? 92 : 74) * scale}px">${s.h}</div>
  <div class="i" style="font-size:${(s.big ? 70 : 62) * scale}px">${s.i}</div>`;
const CSS = `${FONTS}*{margin:0;box-sizing:border-box}body{background:transparent;font-family:Nunito;overflow:hidden}
.wrap{position:absolute;left:0;right:0;text-align:center;display:flex;flex-direction:column;align-items:center}
.pill{display:inline-block;background:#F7A8C8;color:#5A0F33;font-family:Fraunces;font-weight:600;clip-path:polygon(3% 0,97% 0,100% 50%,97% 100%,3% 100%,0 50%);margin-bottom:10px}
.h{font-family:Fraunces;font-weight:600;color:#5A0F33;line-height:1.02;letter-spacing:-.5px}
.i{font-family:Fraunces;font-style:italic;font-weight:600;color:#D6337A;line-height:1.05;margin-top:2px}
.glow .h,.glow .i,.glow .pill{text-shadow:0 0 18px rgba(255,248,251,.95),0 0 40px rgba(255,248,251,.8)}`;
const browser = await chromium.launch();
mkdirSync(HERE + 'out/ov', { recursive: true });
for (const s of SHOTS) {
  let p = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
  await p.setContent(`<style>${CSS}</style><body style="width:1440px;height:1080px">
    <div style="position:absolute;inset:0 0 auto 0;height:420px;background:linear-gradient(180deg,rgba(255,246,250,.82),rgba(255,246,250,.55) 55%,rgba(255,246,250,0))"></div>
    <div class="wrap glow" style="top:34px">${text(s, 1)}</div>
    <div style="position:absolute;right:34px;bottom:26px;font-family:Fraunces;font-weight:600;font-size:28px;color:#5A0F33;text-shadow:0 0 14px #fff">QuietWins<i style="color:#D6337A">Money</i></div></body>`);
  await p.waitForTimeout(150); await p.screenshot({ path: `${HERE}out/ov/${s.id}-h.png`, omitBackground: true }); await p.close();
  p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<style>${CSS}</style><body style="width:1080px;height:1920px;background:radial-gradient(900px 600px at 50% 0%,#fff,transparent 70%),radial-gradient(700px 500px at 100% 100%,#F7A8C8,transparent 70%),linear-gradient(180deg,#FDE6F0,#FBD7E6 60%,#F9C4DA)">
    <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(214,51,122,.18) 2px,transparent 2.5px);background-size:34px 34px"></div>
    ${SPARK(90, 160, 46)}${SPARK(940, 300, 34)}${SPARK(70, 1440, 30, '#F48FB6')}${SPARK(960, 1480, 44)}
    <div class="wrap" style="top:150px">${text(s, s.big ? 1.08 : 1.28)}</div>
    <div style="position:absolute;left:0;right:0;top:1440px;text-align:center"><span style="display:inline-block;background:linear-gradient(180deg,#E0458A,#C42A6E);color:#fff;font-weight:800;font-size:38px;padding:18px 46px;border-radius:999px;box-shadow:0 10px 24px rgba(196,42,110,.35)">♥ Free demo inside</span></div>
    <div style="position:absolute;left:0;right:0;top:1545px;text-align:center;font-family:Fraunces;font-weight:600;font-size:40px;color:#5A0F33">QuietWins<i style="color:#D6337A">Money</i></div></body>`);
  await p.waitForTimeout(150); await p.screenshot({ path: `${HERE}out/ov/${s.id}-v.png` }); await p.close();
}
await browser.close();
