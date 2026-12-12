/**
 * make_covers.js: original book covers for the example books, drawn in CSS/SVG (no AI images,
 * no publisher artwork). Used only in the listing photos, where make_shots.py pastes them into
 * the cover cells. Buyers' own sheets show real covers from the ISBN.
 *
 *   node make_covers.js            -> covers/00.png ... (one per book in books.json)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { page } = require('../money-planner-app/delivery/brand-kit.js');

const W = 480, H = 720;
const books = JSON.parse(fs.readFileSync(path.join(__dirname, 'books.json'), 'utf8'));
const OUT = path.join(__dirname, 'covers');
fs.mkdirSync(OUT, { recursive: true });

// [background, accent, ink, light] palettes: pastels and a few deep tones, all in the brand family
const PAL = [
  ['#F3C6CF', '#A3506B', '#4A2234', '#FFF6F4'], ['#2F3E5C', '#E8B86A', '#F8EBD3', '#3E5075'], ['#C9DCCB', '#4F7A63', '#24382E', '#EEF5EC'],
  ['#7E3550', '#F3C6CF', '#FFF1F3', '#93425F'], ['#E9DDF5', '#6B55A6', '#2E2450', '#F7F2FC'], ['#F6D9B8', '#B5653B', '#4A2614', '#FFF4E8'],
  ['#1F2A3A', '#C9B6E8', '#EDE6FA', '#2B3A50'], ['#BFE0E6', '#2C6A8A', '#173A4A', '#EAF6F8'], ['#F7E3A6', '#9A5B00', '#3E2A08', '#FFF8E2'],
  ['#5A3A55', '#F4B9A0', '#FBE9E2', '#6B4866'], ['#FBE3E3', '#C76B8A', '#5A2338', '#FFFFFF'], ['#3B4A3F', '#E3C88E', '#F5EBD2', '#4A5C4F'],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const short = (t) => t.replace(/\s*\(.*\)$/, '');
const sub = (t) => (t.match(/\((.*)\)$/) || [])[1] || '';
const fit = (t, base) => Math.max(26, Math.min(base, Math.round(base * 13 / Math.max(13, t.length * 0.82))));

const moon = (c) => `<svg width="90" height="90" viewBox="0 0 90 90"><path d="M60 12a36 36 0 1 0 18 52A30 30 0 1 1 60 12z" fill="${c}"/></svg>`;
const flower = (c, s = 60) => `<svg width="${s}" height="${s}" viewBox="0 0 60 60">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="30" cy="16" rx="9" ry="14" fill="${c}" transform="rotate(${a} 30 30)" opacity=".9"/>`).join('')}<circle cx="30" cy="30" r="7" fill="#fff" opacity=".8"/></svg>`;
const leafy = (c) => `<svg width="300" height="300" viewBox="0 0 260 200" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round">
  <path d="M130 200 C130 140 120 90 132 20"/>${[40, 70, 100, 130, 160].map((y, i) => `<path d="M${130 + (i % 2 ? 2 : -2)} ${y} q ${i % 2 ? 50 : -50} -18 ${i % 2 ? 70 : -70} -5 q ${i % 2 ? -30 : 30} 22 ${i % 2 ? -70 : 70} 5z" fill="${c}" fill-opacity=".25"/>`).join('')}</svg>`;
const waves = (a, b) => `<svg width="${W}" height="220" viewBox="0 0 480 220" preserveAspectRatio="none">
  <path d="M0 80 Q 60 40 120 80 T 240 80 T 360 80 T 480 80 V220 H0z" fill="${a}" opacity=".55"/>
  <path d="M0 120 Q 60 80 120 120 T 240 120 T 360 120 T 480 120 V220 H0z" fill="${a}" opacity=".8"/>
  <path d="M0 165 Q 60 130 120 165 T 240 165 T 360 165 T 480 165 V220 H0z" fill="${b}"/></svg>`;
const hills = (a, b) => `<svg width="${W}" height="260" viewBox="0 0 480 260" preserveAspectRatio="none">
  <path d="M0 140 L90 60 L170 130 L260 30 L360 120 L430 70 L480 110 V260 H0z" fill="${a}" opacity=".6"/>
  <path d="M0 190 Q 120 110 240 170 T 480 150 V260 H0z" fill="${b}"/></svg>`;
const frame = (c) => `<div class="abs" style="inset:22px;border:3px solid ${c};border-radius:4px"></div><div class="abs" style="inset:32px;border:1px solid ${c};border-radius:2px;opacity:.8"></div>`;
const orn = (c) => `<svg width="120" height="24" viewBox="0 0 120 24"><path d="M2 12 H46 M74 12 H118" stroke="${c}" stroke-width="2"/><path d="M60 3 L69 12 L60 21 L51 12z" fill="${c}"/></svg>`;

function design(b, i) {
  const [bg, ac, ink, lt] = PAL[(i * 5 + 3) % PAL.length];
  const t = esc(short(b.title)), a = esc(b.author), s = esc(sub(b.title));
  const T = (base, extra = '') => `<div style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:${fit(short(b.title), base)}px;line-height:1.05;letter-spacing:-.5px;${extra}">${t}</div>`;
  const A = (extra = '') => `<div style="font-family:Inter;font-weight:600;font-size:19px;letter-spacing:3px;text-transform:uppercase;${extra}">${a}</div>`;
  const S = s ? `<div style="font-family:Hand;font-size:30px;margin-top:8px">${s}</div>` : '';
  const kind = i % 8;
  if (kind === 0) // cloth with gold frame
    return `<div class="abs" style="inset:0;background:${bg}"></div>${frame(ac)}
      <div class="abs" style="inset:90px 60px auto;text-align:center;color:${ink}">${orn(ac)}<div style="height:26px"></div>${T(58, 'font-style:italic')}${S}<div style="height:26px"></div>${orn(ac)}</div>
      <div class="abs" style="left:0;right:0;bottom:80px;text-align:center;color:${ink}">${A()}</div>`;
  if (kind === 1) // night sky arch
    return `<div class="abs" style="inset:0;background:${ink}"></div>
      <div class="abs" style="left:70px;right:70px;top:60px;height:360px;border-radius:170px 170px 8px 8px;background:linear-gradient(180deg,${bg},${lt});overflow:hidden">
        <div class="abs" style="right:40px;top:50px">${moon(ac)}</div><div class="abs" style="left:-70px;bottom:-20px">${hills(ac, ink)}</div></div>
      <div class="abs" style="left:40px;right:40px;top:450px;text-align:center;color:${lt}">${T(50, 'font-style:italic')}${S}<div style="height:14px"></div>${A(`color:${ac}`)}</div>`;
  if (kind === 2) // big type block
    return `<div class="abs" style="inset:0;background:${bg}"></div><div class="abs" style="left:0;right:0;top:0;height:16px;background:${ac}"></div>
      <div class="abs" style="left:44px;right:44px;top:90px;color:${ink}">${T(84, 'font-style:italic')}${S}</div>
      <div class="abs" style="left:44px;bottom:70px;color:${ac}">${A()}</div><div class="abs" style="right:40px;bottom:50px">${flower(ac, 90)}</div>`;
  if (kind === 3) // botanical
    return `<div class="abs" style="inset:0;background:${lt}"></div><div class="abs" style="left:90px;bottom:40px;transform:scale(1.7);transform-origin:50% 100%">${leafy(ac)}</div>
      <div class="abs" style="left:40px;right:40px;top:80px;text-align:center;color:${ink}">${T(60)}${S}<div style="height:18px"></div>${A(`color:${ac};font-size:17px`)}</div>`;
  if (kind === 4) // sea
    return `<div class="abs" style="inset:0;background:linear-gradient(180deg,${lt},${bg})"></div><div class="abs" style="left:0;bottom:0">${waves(ac, ink)}</div>
      <div class="abs" style="left:190px;top:330px;width:100px;height:100px;border-radius:50%;background:${ac};opacity:.6"></div>
      <div class="abs" style="left:40px;right:40px;top:70px;text-align:center;color:${ink}">${T(58, 'font-style:italic')}${S}<div style="height:16px"></div>${A()}</div>`;
  if (kind === 5) // pattern with label plate
    return `<div class="abs" style="inset:0;background:${bg};background-image:radial-gradient(${ac} 3px, transparent 3.5px);background-size:34px 34px"></div>
      <div class="abs" style="left:50px;right:50px;top:170px;padding:40px 26px;background:${lt};border:3px solid ${ac};border-radius:14px;text-align:center;color:${ink}">${T(52)}${S}<div style="height:18px"></div>${A(`color:${ac};font-size:16px`)}</div>`;
  if (kind === 6) // split band
    return `<div class="abs" style="inset:0;background:${ink}"></div><div class="abs" style="left:0;right:0;top:240px;height:250px;background:${bg}"></div>
      <div class="abs" style="left:40px;top:70px">${flower(ac, 120)}</div><div class="abs" style="right:50px;top:110px">${flower(lt, 70)}</div>
      <div class="abs" style="left:40px;right:40px;top:270px;text-align:center;color:${ink}">${T(54, 'font-style:italic')}${S}</div>
      <div class="abs" style="left:0;right:0;bottom:80px;text-align:center;color:${lt}">${A()}</div>`;
  // 7: circle window
  return `<div class="abs" style="inset:0;background:${lt}"></div>
    <div class="abs" style="left:90px;top:70px;width:300px;height:300px;border-radius:50%;background:linear-gradient(160deg,${bg},${ac});overflow:hidden"><div class="abs" style="left:-90px;bottom:-40px">${hills(lt, ink)}</div></div>
    <div class="abs" style="left:40px;right:40px;top:405px;text-align:center;color:${ink}">${T(52)}${S}<div style="height:14px"></div>${A(`color:${ac};font-size:17px`)}</div>`;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (let i = 0; i < books.length; i++) {
    const html = page(W, H, `<div class="abs" style="inset:0;overflow:hidden">${design(books[i], i)}
      <div class="abs" style="left:0;top:0;bottom:0;width:14px;background:linear-gradient(90deg,rgba(0,0,0,.18),rgba(255,255,255,.12),rgba(0,0,0,0))"></div></div>`);
    await pg.setContent(html, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, String(i).padStart(2, '0') + '.png') });
  }
  await browser.close();
  console.log('covers:', books.length);
})();
