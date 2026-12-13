// The QuietWins Money v2 look for listing photos, pins and videos.
// Everything is drawn in HTML/CSS/SVG: no stock photos, no AI images.
// Canvas: 1500 x 1125 CSS px (Etsy 4:3), rendered at 2x = 3000 x 2250.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { icon as appIcon } from '../src/ui/icons.js';

const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const HERE = fileURLToPath(new URL('./', import.meta.url));
const b64 = (f) => readFileSync(f).toString('base64');
const woff = (f) => `url(data:font/woff2;base64,${b64(f)}) format('woff2')`;

export const W = 1500, H = 1125;

// Brand colours: one family pulled from the four app themes.
export const C = {
  ink: '#17211C', muted: '#56635B', cream: '#F7F4EE', paper: '#FFFDF8', line: '#E6E0D3',
  sage: '#3F6E57', sageInk: '#2C5541', sageSoft: '#E1EDE4', mint: '#D3EBDD',
  peach: '#B14F33', peachSoft: '#FFE1D3', lav: '#6650B5', lavSoft: '#E6DFFB',
  teal: '#137A70', tealSoft: '#D5EEEA', amber: '#C9821F', amberSoft: '#FBEBD5', butter: '#F7E3A6',
  night: '#0D141E', night2: '#16202D', nightText: '#E9F0F6', nightTeal: '#52C4B3', nightAmber: '#F0B56A'
};
export const TINTS = {
  sage: [C.sageSoft, C.sageInk], peach: [C.peachSoft, '#8A3820'], lav: [C.lavSoft, '#4A3794'],
  teal: [C.tealSoft, '#0C5A52'], amber: [C.amberSoft, '#7A4B0F'], night: ['#1F2B3A', C.nightTeal]
};
// App screen background per theme, for the phone status bar.
export const SCREEN_BG = {
  'sage-light': ['#F7F4EE', '#1F2A24'], 'sage-dark': ['#121815', '#EDF2EE'],
  'peach-light': ['#FFF6F1', '#2B1C1A'], 'peach-dark': ['#1B1416', '#FBEFEA'],
  'lavender-light': ['#F7F5FC', '#211C33'], 'lavender-dark': ['#15131E', '#F1EEFB'],
  'midnight-light': ['#F2F6F9', '#14212B'], 'midnight-dark': ['#0D141E', '#E9F0F6']
};
export const PHONE_SHOT_H = 797; // 844 minus the drawn status bar

const LOGO = readFileSync(SRC + 'icons/icon.svg', 'utf8');
export const logoMark = (size = 44) => LOGO.replace('<svg ', `<svg width="${size}" height="${size}" style="display:block;border-radius:${size * 0.24}px" `);

// Extra line icons for the listing, same 24px grid as the app's icons.
const EXTRA = {
  offline: '<path d="M2.5 9a14 14 0 0 1 4-2.6M9.5 5.3A14 14 0 0 1 21.5 9M5.5 12.5a9 9 0 0 1 3.3-2M15 10.5a9 9 0 0 1 3.5 2M8.8 16a4.5 4.5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r=".9"/><path d="M3 3l18 18"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  devices: '<rect x="2.5" y="5" width="13" height="10" rx="1.5"/><path d="M5 18.5h8"/><rect x="16" y="8" width="5.5" height="11" rx="1.3"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2"/>',
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 6.3 3.2 3.2 0 0 0 4.5 11a3.3 3.3 0 0 0 1.3 5.4A3.2 3.2 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.4V6.4C12 5 10.9 4 9.5 4zM14.5 4a3 3 0 0 1 2.9 2.3A3.2 3.2 0 0 1 19.5 11a3.3 3.3 0 0 1-1.3 5.4A3.2 3.2 0 0 1 14.5 20c-1.4 0-2.5-1-2.5-2.4"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1A4 4 0 0 0 20.5 10C20.5 6.4 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.4" r="1.1"/><circle cx="15" cy="7.6" r="1.1"/>',
  infinity: '<path d="M12 12c-2-2.7-3.6-4-5.3-4a4 4 0 0 0 0 8c1.7 0 3.3-1.3 5.3-4zm0 0c2 2.7 3.6 4 5.3 4a4 4 0 0 0 0-8c-1.7 0-3.3 1.3-5.3 4z"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20.5h18"/>',
  tap: '<path d="M9.5 11V5.5a1.6 1.6 0 0 1 3.2 0V11l4.6 1a2 2 0 0 1 1.6 2.2l-.6 4.2a2.5 2.5 0 0 1-2.5 2.1H11a3 3 0 0 1-2.4-1.2L5.4 15a1.5 1.5 0 0 1 2.2-2l1.9 1.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  zap: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  text: '<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>',
  csv: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M8.5 12h7M8.5 15h7M8.5 18h7M11 11v8"/>'
};
export function icon(name, size = 26, color = 'currentColor', sw = 1.9) {
  const svg = EXTRA[name]
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA[name]}</svg>`
    : appIcon(name);
  return svg.replace(/<svg[^>]*?(viewBox="[^"]*")[^>]*>/, (m, vb) => `<svg ${vb} width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:block;color:${color}">`);
}

export const FONTS = `
@font-face { font-family: Nunito; font-weight: 400; src: ${woff(SRC + 'fonts/nunito-latin-400-normal.woff2')}; }
@font-face { font-family: Nunito; font-weight: 600; src: ${woff(SRC + 'fonts/nunito-latin-600-normal.woff2')}; }
@font-face { font-family: Nunito; font-weight: 700; src: ${woff(SRC + 'fonts/nunito-latin-700-normal.woff2')}; }
@font-face { font-family: Nunito; font-weight: 800; src: ${woff(SRC + 'fonts/nunito-latin-800-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; src: ${woff(SRC + 'fonts/fraunces-latin-600-normal.woff2')}; }
@font-face { font-family: Hand; font-weight: 600; src: ${woff(HERE + 'fonts/caveat-600.woff2')}; }`;

export const BASE = (w, h) => `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${w}px; height: ${h}px; overflow: hidden; }
body { font-family: Nunito, sans-serif; color: ${C.ink}; background: ${C.cream}; position: relative; -webkit-font-smoothing: antialiased; }
.abs { position: absolute; }
h1, h2 { font-family: Fraunces, Georgia, serif; font-weight: 600; letter-spacing: -0.035em; line-height: 0.98; }
.hl { background: linear-gradient(180deg, transparent 60%, var(--hl, ${C.butter}) 60%, var(--hl, ${C.butter}) 92%, transparent 92%); padding: 0 .06em; margin: 0 -.06em; border-radius: 4px; }
.lead { font-size: 25px; line-height: 1.38; color: ${C.muted}; font-weight: 600; }
.kicker { display: inline-flex; align-items: center; gap: 10px; padding: 9px 18px 9px 14px; border-radius: 999px; background: rgba(255,255,255,.8);
  border: 1.5px solid rgba(23,33,28,.08); font-weight: 800; font-size: 15px; letter-spacing: .14em; text-transform: uppercase; color: ${C.sageInk};
  box-shadow: 0 8px 22px -14px rgba(23,33,28,.35); }
.kicker i { width: 10px; height: 10px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 22%, transparent); }
.hand { font-family: Hand, cursive; font-weight: 600; line-height: 1; }
.chip { display: inline-flex; align-items: center; gap: 10px; padding: 10px 18px 10px 10px; border-radius: 999px; background: #fff; font-weight: 800; font-size: 19px;
  border: 1.5px solid rgba(23,33,28,.07); box-shadow: 0 14px 30px -16px rgba(23,33,28,.4); white-space: nowrap; }
.chip .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; }
.card { background: rgba(255,255,255,.93); border: 1.5px solid rgba(255,255,255,.9); border-radius: 26px;
  box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 26px 50px -24px rgba(23,33,28,.42), 0 2px 6px rgba(23,33,28,.05); }
.dark .card { background: rgba(31,43,58,.92); border-color: rgba(255,255,255,.06); color: ${C.nightText}; }
.dark .kicker { background: rgba(255,255,255,.07); border-color: rgba(255,255,255,.1); color: ${C.nightTeal}; }
.dark .lead { color: #A9BACB; }
.dark h1, .dark h2 { color: #F3F7FA; }
.grain { position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: multiply; z-index: 0; }
`;

const GRAIN = `<svg class="grain" width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .36  0 0 0 0 .3  0 0 0 .07 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;

/** Soft aurora background. blobs: [[x, y, r, colour, opacity]] */
export function aurora(base, blobs, { grain = true, dots = false } = {}) {
  return `<div class="abs" style="inset:0;background:${base};z-index:0"></div>
  ${blobs.map(([x, y, r, c, o = 0.9]) => `<div class="abs" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:radial-gradient(closest-side,${c},transparent);opacity:${o};z-index:0"></div>`).join('')}
  ${dots ? `<div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(23,33,28,.11) 1.3px,transparent 1.5px);background-size:28px 28px;-webkit-mask-image:radial-gradient(ellipse at 50% 40%,#000,transparent 75%)"></div>` : ''}
  ${grain ? GRAIN : ''}`;
}
export const BG = {
  cream: () => aurora(C.cream, [[180, 140, 520, '#DCEBDF'], [1350, 120, 480, '#F3E6CB'], [1250, 1050, 560, '#E6DFFB', 0.8], [150, 1050, 420, '#FFE1D3', 0.7]]),
  sage: () => aurora('#F1F5EF', [[250, 200, 600, '#D3EBDD'], [1300, 900, 620, '#F3E6CB', 0.85], [1350, 120, 380, '#E1EDE4']], { dots: true }),
  peach: () => aurora('#FFF6F1', [[200, 160, 560, '#FFDCCB'], [1350, 950, 620, '#E6DCFA', 0.9], [1300, 120, 360, '#FCE0D4']]),
  lavender: () => aurora('#F7F5FC', [[230, 180, 560, '#E3DBFB'], [1320, 930, 620, '#D3F1E6', 0.9], [1250, 100, 360, '#EFEBFA']]),
  teal: () => aurora('#F2F6F9', [[220, 180, 560, '#D0ECE8'], [1320, 950, 600, '#F9E3C4', 0.9]]),
  night: () => aurora(C.night, [[260, 180, 620, 'rgba(82,196,179,.22)'], [1300, 980, 640, 'rgba(240,181,106,.16)'], [1350, 120, 420, 'rgba(183,166,242,.16)']], { grain: false })
};

/** Status bar drawn above a phone screenshot (time, signal, wifi, battery). */
function statusBar(theme, mode, w) {
  const [bg, fg] = SCREEN_BG[`${theme}-${mode}`] || SCREEN_BG['sage-light'];
  const s = w / 390;
  return `<div style="height:${47 * s}px;background:${bg};color:${fg};display:flex;align-items:flex-end;justify-content:space-between;padding:0 ${30 * s}px ${8 * s}px ${44 * s}px;font:700 ${15.5 * s}px/1 -apple-system,'SF Pro Text',Nunito,sans-serif">
    <span>9:41</span>
    <span style="display:flex;gap:${6 * s}px;align-items:center">
      <svg width="${17 * s}" height="${11 * s}" viewBox="0 0 17 11" fill="${fg}"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.6" y="5" width="3" height="6" rx=".8"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8"/><rect x="13.8" y="0" width="3" height="11" rx=".8"/></svg>
      <svg width="${15 * s}" height="${11 * s}" viewBox="0 0 15 11" fill="none" stroke="${fg}" stroke-width="1.7" stroke-linecap="round"><path d="M1 4a9.5 9.5 0 0 1 13 0M3.4 6.6a6 6 0 0 1 8.2 0"/><circle cx="7.5" cy="9.3" r=".9" fill="${fg}"/></svg>
      <svg width="${26 * s}" height="${12 * s}" viewBox="0 0 26 12"><rect x=".6" y=".6" width="22" height="10.8" rx="3.2" fill="none" stroke="${fg}" stroke-opacity=".4"/><rect x="2.4" y="2.4" width="17" height="7.2" rx="1.8" fill="${fg}"/><rect x="23.6" y="4" width="1.6" height="4" rx=".8" fill="${fg}" fill-opacity=".4"/></svg>
    </span></div>`;
}

/**
 * A phone drawn in CSS around a real screenshot.
 * shot: from shots.js (phone size, height PHONE_SHOT_H). w: outer width in px.
 * o: { rot, theme, mode, z, shadow, floor, id }
 * Returns { html, sx, sy, sc } where (sx, sy) is the screen's top-left of the app content and sc its scale.
 */
export function phone(shot, x, y, w, o = {}) {
  const { rot = 0, theme = 'sage', mode = 'light', z = 3, shadow = true, floor = true, island = true, layers = '' } = o;
  const bez = w * 0.032, sw = w - bez * 2, sc = sw / 390;
  const sbH = 47 * sc, scrH = sbH + shot.h * sc;
  const h = scrH + bez * 2, r = w * 0.16;
  const html = `
  ${floor ? `<div class="abs" style="left:${x + w * 0.08}px;top:${y + h - w * 0.06}px;width:${w * 0.84}px;height:${w * 0.16}px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,28,24,.34),transparent);filter:blur(6px);transform:rotate(${rot}deg);z-index:${z - 1}"></div>` : ''}
  <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;transform:rotate(${rot}deg);z-index:${z};
    background:linear-gradient(150deg,#4A4E55 0%,#1B1D21 18%,#0E0F12 50%,#26282D 82%,#55595F 100%);
    ${shadow ? `box-shadow:0 0 0 1.5px rgba(255,255,255,.18) inset,0 ${w * 0.12}px ${w * 0.2}px -${w * 0.07}px rgba(20,28,24,.5),0 ${w * 0.03}px ${w * 0.05}px rgba(20,28,24,.18);` : ''}">
    <i class="abs" style="left:-${w * 0.008}px;top:${h * 0.2}px;width:${w * 0.012}px;height:${h * 0.05}px;border-radius:3px;background:#2B2E33"></i>
    <i class="abs" style="left:-${w * 0.008}px;top:${h * 0.28}px;width:${w * 0.012}px;height:${h * 0.08}px;border-radius:3px;background:#2B2E33"></i>
    <i class="abs" style="right:-${w * 0.008}px;top:${h * 0.25}px;width:${w * 0.012}px;height:${h * 0.11}px;border-radius:3px;background:#2B2E33"></i>
    <div class="abs" style="left:${bez}px;top:${bez}px;width:${sw}px;height:${scrH}px;border-radius:${r - bez}px;overflow:hidden;background:#000">
      ${statusBar(theme, mode, sw)}
      <img src="${shot.src}" style="display:block;width:${sw}px;height:${shot.h * sc}px">
      ${typeof layers === 'function' ? layers({ sbH, sw, sc }) : layers}
      ${island ? `<i class="abs" style="left:${sw / 2 - sw * 0.155}px;top:${sc * 11}px;width:${sw * 0.31}px;height:${sc * 33}px;border-radius:99px;background:#000"></i>` : ''}
      <i class="abs" style="inset:0;background:linear-gradient(125deg,rgba(255,255,255,.10),rgba(255,255,255,0) 32%);pointer-events:none"></i>
    </div>
  </div>`;
  return { html, sx: x + bez, sy: y + bez + sbH, sc, w, h, sbH, scrW: sw, x, y };
}

/** Laptop: screen with a thin black bezel, camera, and an aluminium base. shot: laptop size (1440x900). */
export function laptop(shot, x, y, w, o = {}) {
  const { z = 2 } = o;
  const bez = w * 0.018, top = w * 0.024, sw = w - bez * 2, sc = sw / shot.w, sh = shot.h * sc;
  const lidH = sh + top + bez, baseH = w * 0.03;
  const html = `
  <div class="abs" style="left:${x - w * 0.06}px;top:${y + lidH + baseH - w * 0.02}px;width:${w * 1.12}px;height:${w * 0.07}px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,28,24,.32),transparent);filter:blur(8px);z-index:${z - 1}"></div>
  <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${lidH}px;border-radius:${w * 0.022}px ${w * 0.022}px ${w * 0.006}px ${w * 0.006}px;z-index:${z};
    background:#0F1013;box-shadow:0 0 0 1.5px #3A3D43 inset,0 40px 70px -40px rgba(20,28,24,.55)">
    <i class="abs" style="left:${w / 2 - 4}px;top:${top / 2 - 4}px;width:8px;height:8px;border-radius:50%;background:#26292E;box-shadow:0 0 0 2px #1A1C20"></i>
    ${o.screen ? `<div class="abs" style="left:${bez}px;top:${top}px;width:${sw}px;height:${sh}px;border-radius:3px;overflow:hidden"><img src="${shot.src}" style="display:block;width:${sw}px;height:${sh}px">${o.screen({ sw, sh, sc })}</div>` : `<img class="abs" src="${shot.src}" style="left:${bez}px;top:${top}px;width:${sw}px;height:${sh}px;border-radius:3px">`}
    <i class="abs" style="left:${bez}px;top:${top}px;width:${sw}px;height:${sh}px;background:linear-gradient(120deg,rgba(255,255,255,.08),transparent 40%);pointer-events:none"></i>
  </div>
  <div class="abs" style="left:${x - w * 0.07}px;top:${y + lidH}px;width:${w * 1.14}px;height:${baseH}px;z-index:${z};
    border-radius:0 0 ${w * 0.04}px ${w * 0.04}px / 0 0 ${baseH}px ${baseH}px;
    background:linear-gradient(180deg,#E9EBEE 0%,#C9CDD3 45%,#9EA3AA 100%);box-shadow:0 1px 0 #fff inset">
    <i class="abs" style="left:${w * 0.57 - w * 0.08}px;top:0;width:${w * 0.16}px;height:${baseH * 0.38}px;border-radius:0 0 10px 10px;background:linear-gradient(180deg,#B9BEC5,#D4D8DD)"></i>
  </div>`;
  return { html, sx: x + bez, sy: y + top, sc, w, h: lidH + baseH };
}

/** Tablet in portrait. shot: tablet size (834 x 1194). */
export function tablet(shot, x, y, w, o = {}) {
  const { z = 2, rot = 0 } = o;
  const bez = w * 0.04, sw = w - bez * 2, sc = sw / shot.w, sh = shot.h * sc, h = sh + bez * 2;
  const html = `
  <div class="abs" style="left:${x + w * 0.06}px;top:${y + h - w * 0.05}px;width:${w * 0.88}px;height:${w * 0.12}px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,28,24,.3),transparent);filter:blur(8px);transform:rotate(${rot}deg);z-index:${z - 1}"></div>
  <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${w * 0.07}px;transform:rotate(${rot}deg);z-index:${z};
    background:linear-gradient(150deg,#4A4E55,#16181B 25%,#0E0F12 60%,#3A3D43);box-shadow:0 0 0 1.5px rgba(255,255,255,.16) inset,0 50px 80px -40px rgba(20,28,24,.5)">
    <img class="abs" src="${shot.src}" style="left:${bez}px;top:${bez}px;width:${sw}px;height:${sh}px;border-radius:${w * 0.035}px">
  </div>`;
  return { html, sx: x + bez, sy: y + bez, sc, w, h };
}

/** Point on a device screen from a rect in the shot (CSS px of the app). side: l, r, t, b, c */
export function at(dev, rect, side = 'c', gap = 0) {
  const x = dev.sx + rect.x * dev.sc, y = dev.sy + rect.y * dev.sc, w = rect.w * dev.sc, h = rect.h * dev.sc;
  return { l: { x: x - gap, y: y + h / 2 }, r: { x: x + w + gap, y: y + h / 2 }, t: { x: x + w / 2, y: y - gap }, b: { x: x + w / 2, y: y + h + gap }, c: { x: x + w / 2, y: y + h / 2 } }[side];
}
/** Box on screen around a rect in the shot, for a highlight ring. */
export function ringAround(dev, rect, { pad = 8, color = C.sage, r = 22 } = {}) {
  const x = dev.sx + rect.x * dev.sc - pad, y = dev.sy + rect.y * dev.sc - pad, w = rect.w * dev.sc + pad * 2, h = rect.h * dev.sc + pad * 2;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;border:3px solid ${color};box-shadow:0 0 0 6px color-mix(in srgb, ${color} 18%, transparent);z-index:8"></div>`;
}

/** Zoomed-in crop of a shot, as a floating card. rect in app CSS px; scale = zoom factor. */
export function zoom(shot, rect, x, y, scale, o = {}) {
  const { radius = 24, z = 7, border = '#fff', rot = 0 } = o;
  const w = rect.w * scale, h = rect.h * scale;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${radius}px;overflow:hidden;z-index:${z};transform:rotate(${rot}deg);
    border:4px solid ${border};box-shadow:0 40px 60px -30px rgba(20,28,24,.55),0 4px 10px rgba(20,28,24,.08)">
    <img src="${shot.src}" style="position:absolute;left:${-rect.x * scale}px;top:${-rect.y * scale}px;width:${shot.w * scale}px;height:${shot.h * scale}px"></div>`;
}

/** Callout card: icon tile, title, one line. tint: key of TINTS. */
export function callout(x, y, w, ic, title, text, tint = 'sage', o = {}) {
  const [bg, ink] = TINTS[tint];
  const { z = 6, size = 1 } = o;
  return `<div class="abs card" style="left:${x}px;top:${y}px;width:${w}px;padding:${18 * size}px ${22 * size}px ${18 * size}px ${18 * size}px;z-index:${z};display:grid;grid-template-columns:${54 * size}px 1fr;gap:${16 * size}px;align-items:center">
    <span style="width:${54 * size}px;height:${54 * size}px;border-radius:${17 * size}px;background:${bg};display:grid;place-items:center">${icon(ic, 28 * size, ink, 2.1)}</span>
    <span><b style="display:block;font-size:${22 * size}px;line-height:1.15;font-weight:800">${title}</b>${text ? `<span style="display:block;font-size:${17 * size}px;line-height:1.3;color:${C.muted};margin-top:3px;font-weight:600">${text}</span>` : ''}</span></div>`;
}

/** Dashed connector from a to b with a dot at b. */
export function connect(a, b, color = C.sage, bend = 0.2) {
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * bend, my = (a.y + b.y) / 2 - (b.x - a.x) * bend;
  return `<svg class="abs" width="100%" height="100%" style="left:0;top:0;z-index:9;overflow:visible;pointer-events:none">
    <path d="M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
    <circle cx="${b.x}" cy="${b.y}" r="9" fill="#fff" stroke="${color}" stroke-width="4"/><circle cx="${a.x}" cy="${a.y}" r="5" fill="${color}"/></svg>`;
}

/** Hand-drawn arrow. */
export function arrow(a, b, color = C.ink, bend = 0.25, width = 3.2) {
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * bend, my = (a.y + b.y) / 2 - (b.x - a.x) * bend;
  const ang = Math.atan2(b.y - my, b.x - mx), L = 18;
  const p1 = { x: b.x - L * Math.cos(ang - 0.45), y: b.y - L * Math.sin(ang - 0.45) }, p2 = { x: b.x - L * Math.cos(ang + 0.45), y: b.y - L * Math.sin(ang + 0.45) };
  return `<svg class="abs" width="100%" height="100%" style="left:0;top:0;z-index:9;overflow:visible;pointer-events:none"><g fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}"/><path d="M${p1.x} ${p1.y} L${b.x} ${b.y} L${p2.x} ${p2.y}"/></g></svg>`;
}

export const hand = (x, y, text, { size = 38, color = C.ink, rot = -3, w = 'auto', align = 'left', z = 9 } = {}) =>
  `<div class="abs hand" style="left:${x}px;top:${y}px;width:${typeof w === 'number' ? w + 'px' : w};font-size:${size}px;color:${color};transform:rotate(${rot}deg);text-align:${align};z-index:${z}">${text}</div>`;

export const chip = (x, y, text, ic, tint = 'sage', o = {}) => {
  const [bg, ink] = TINTS[tint];
  return `<div class="abs chip" style="left:${x}px;top:${y}px;z-index:${o.z || 8};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}${o.style || ''}"><span class="ic" style="background:${bg}">${icon(ic, 20, ink, 2.3)}</span>${text}</div>`;
};

/** Heading block: kicker pill, Fraunces title, lead line. */
export function heading(x, y, w, { kick, title, lead, size = 78, align = 'left', kickColor, leadSize } = {}) {
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};z-index:5">
    ${kick ? `<div class="kicker" style="margin-bottom:24px;${kickColor ? `color:${kickColor}` : ''}"><i></i>${kick}</div>` : ''}
    <h2 style="font-size:${size}px">${title}</h2>
    ${lead ? `<p class="lead" style="margin-top:22px;${leadSize ? `font-size:${leadSize}px` : ''}">${lead}</p>` : ''}</div>`;
}

/** Round sticker badge. */
export function sticker(x, y, d, top, big, bottom, { bg = C.sage, fg = '#fff', rot = -10, z = 10 } = {}) {
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;background:${bg};color:${fg};transform:rotate(${rot}deg);z-index:${z};
    display:grid;place-items:center;text-align:center;box-shadow:0 0 0 6px rgba(255,255,255,.9),0 24px 40px -18px rgba(20,28,24,.5)">
    <div><div style="font-weight:800;font-size:${d * 0.1}px;letter-spacing:.12em;text-transform:uppercase;opacity:.9">${top}</div>
    <div style="font-family:Fraunces;font-weight:600;font-size:${d * 0.25}px;line-height:1;margin:${d * 0.02}px 0">${big}</div>
    <div style="font-weight:800;font-size:${d * 0.1}px;letter-spacing:.1em;text-transform:uppercase;opacity:.9">${bottom}</div></div></div>`;
}

/** 4-point sparkle. */
export const sparkle = (x, y, s, color = C.amber, rot = 0, z = 4) =>
  `<svg class="abs" style="left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg)" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1c.9 6.2 3.8 9.1 10 10-6.2.9-9.1 3.8-10 10-.9-6.2-3.8-9.1-10-10C8.2 10.1 11.1 7.2 12 1z" fill="${color}"/></svg>`;

/** A coin. */
export const coin = (x, y, s, rot = 0, z = 4) =>
  `<div class="abs" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;z-index:${z};transform:rotate(${rot}deg);
    background:radial-gradient(circle at 35% 30%,#FFE9A8,#E7B547 55%,#B9852A);box-shadow:0 0 0 ${s * 0.06}px #C99434 inset,0 ${s * 0.18}px ${s * 0.3}px -${s * 0.1}px rgba(90,60,10,.45)">
    <div style="position:absolute;inset:${s * 0.18}px;border-radius:50%;border:${s * 0.04}px solid rgba(150,100,20,.45)"></div></div>`;

/** Brand line used on every photo. */
export function brand(x = 56, y = 1050, { dark = false } = {}) {
  return `<div class="abs" style="left:${x}px;top:${y}px;display:flex;align-items:center;gap:12px;z-index:12">${logoMark(38)}
    <span style="font-family:Fraunces;font-weight:600;font-size:24px;letter-spacing:-.02em;color:${dark ? '#F3F7FA' : C.ink}">QuietWins Money</span></div>`;
}

export function page(body, { dark = false, w = W, h = H } = {}) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTS}${BASE(w, h)}</style></head><body class="${dark ? 'dark' : ''}">${body}</body></html>`;
}

/** Point on the edge of a device screen, level with a rect in the shot (keeps connectors off the screen). */
export function edge(dev, rect, side = 'l', gap = 0) {
  const y = dev.sy + (rect.y + rect.h / 2) * dev.sc;
  const sw = (dev.screenW || 390) * dev.sc;
  return side === 'l' ? { x: dev.sx - gap, y } : { x: dev.sx + sw + gap, y };
}
