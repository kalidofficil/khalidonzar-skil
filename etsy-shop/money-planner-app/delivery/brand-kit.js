/*
 * delivery/brand-kit.js — the QuietWinsMoney look for listing photos and videos:
 * fonts, colours, device frames (drawn in CSS), callouts, badges and decorations.
 * Everything here is our own drawing. Canvas: 1500 x 1125 CSS px (rendered at 2x).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Icons } = require('../src/icons.js');

const ROOT = path.join(__dirname, '..');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (f) => `url(data:font/woff2;base64,${b64(path.join(ROOT, 'src', 'fonts', f))}) format('woff2')`;
const dfont = (f) => `url(data:font/woff2;base64,${b64(path.join(__dirname, 'fonts', f))}) format('woff2')`; // Allura + Caveat (SIL OFL)
const LOGO = 'data:image/svg+xml;base64,' + b64(path.join(ROOT, 'src', 'icons', 'logo-mark-only.svg'));
// A few extra line icons for the listing (same 24px grid and stroke style as the app's icons).
const EXTRA = {
  offline: '<path d="M2.5 9a14 14 0 0 1 4-2.6M9.5 5.3A14 14 0 0 1 21.5 9M5.5 12.5a9 9 0 0 1 3.3-2M15 10.5a9 9 0 0 1 3.5 2M8.8 16a4.5 4.5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r=".9"/><path d="M3 3l18 18"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  devices: '<rect x="2.5" y="5" width="13" height="10" rx="1.5"/><path d="M5 18.5h8"/><rect x="16" y="8" width="5.5" height="11" rx="1.3"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2"/>',
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 6.3 3.2 3.2 0 0 0 4.5 11a3.3 3.3 0 0 0 1.3 5.4A3.2 3.2 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.4V6.4C12 5 10.9 4 9.5 4zM14.5 4a3 3 0 0 1 2.9 2.3A3.2 3.2 0 0 1 19.5 11a3.3 3.3 0 0 1-1.3 5.4A3.2 3.2 0 0 1 14.5 20c-1.4 0-2.5-1-2.5-2.4"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1A4 4 0 0 0 20.5 10C20.5 6.4 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.4" r="1.1"/><circle cx="15" cy="7.6" r="1.1"/>',
  infinity: '<path d="M12 12c-2-2.7-3.6-4-5.3-4a4 4 0 0 0 0 8c1.7 0 3.3-1.3 5.3-4zm0 0c2 2.7 3.6 4 5.3 4a4 4 0 0 0 0-8c-1.7 0-3.3 1.3-5.3 4z"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20.5h18"/>',
  tap: '<path d="M9.5 11V5.5a1.6 1.6 0 0 1 3.2 0V11l4.6 1a2 2 0 0 1 1.6 2.2l-.6 4.2a2.5 2.5 0 0 1-2.5 2.1H11a3 3 0 0 1-2.4-1.2L5.4 15a1.5 1.5 0 0 1 2.2-2l1.9 1.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
};
const svgOf = (name) => EXTRA[name]
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA[name]}</svg>`
  : Icons.icon(name);
const icon = (name, size = 26, color = 'currentColor', sw = 1.8) =>
  svgOf(name).replace('<svg ', `<svg width="${size}" height="${size}" style="color:${color}" `).replace('stroke-width="1.8"', `stroke-width="${sw}"`);

const C = { bg: '#FBF4F2', ink: '#2E1F2A', muted: '#6B5763', rose: '#A3506B', roseInk: '#7E3550', roseSoft: '#F8DCDC', mint: '#DDF1EA', mintInk: '#076A5A',
  sand: '#FBF0D6', sandInk: '#9A5B00', lav: '#ECE6F6', lavInk: '#6B55A6', sky: '#E2EEF5', skyInk: '#2C6A8A', line: '#EEE2DE' };
const TINT = [[C.roseSoft, C.roseInk], [C.mint, C.mintInk], [C.sand, C.sandInk], [C.lav, C.lavInk], [C.sky, C.skyInk]];

const CSS = (W, H) => `
@font-face { font-family: Inter; font-weight: 400; src: ${font('inter-latin-400-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 600; src: ${font('inter-latin-600-normal.woff2')}; }
@font-face { font-family: Inter; font-weight: 700; src: ${font('inter-latin-700-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; src: ${font('fraunces-latin-600-normal.woff2')}; }
@font-face { font-family: Fraunces; font-weight: 600; font-style: italic; src: ${font('fraunces-latin-600-italic.woff2')}; }
@font-face { font-family: Script; src: ${dfont('allura-400.woff2')}; }
@font-face { font-family: Hand; font-weight: 600; src: ${dfont('caveat-600.woff2')}; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { font-family: Inter, sans-serif; color: ${C.ink}; background: ${C.bg}; position: relative; -webkit-font-smoothing: antialiased; }
.abs { position: absolute; }
.bgfx { position: absolute; inset: 0; overflow: hidden; }
.bgfx .blob { position: absolute; border-radius: 50%; filter: blur(60px); opacity: .85; }
.bgfx .dots { position: absolute; inset: 0; background-image: radial-gradient(rgba(126,53,80,.10) 1.4px, transparent 1.6px); background-size: 26px 26px; -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.9), rgba(0,0,0,0) 70%); }
.floor { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(46,31,42,.20), rgba(46,31,42,0)); }
h1, h2, h3 { font-family: Fraunces, Georgia, serif; font-weight: 600; letter-spacing: -1.2px; line-height: 1.02; }
h1 em, h2 em, h3 em { color: ${C.rose}; }
.kicker { display: inline-flex; align-items: center; gap: 10px; background: #fff; border: 1.5px solid ${C.line}; border-radius: 99px; padding: 10px 18px 10px 12px; font-size: 18px; font-weight: 700; letter-spacing: 2.4px; text-transform: uppercase; color: ${C.roseInk}; box-shadow: 0 6px 18px rgba(46,31,42,.06); }
.kicker i { width: 12px; height: 12px; border-radius: 50%; background: ${C.rose}; box-shadow: 0 0 0 5px ${C.roseSoft}; }
.lead { font-size: 27px; color: ${C.muted}; line-height: 1.42; }
.logo { position: absolute; display: flex; align-items: center; gap: 10px; font-family: Fraunces, serif; font-weight: 600; font-size: 27px; }
.logo img { width: 40px; height: 40px; }
.logo em { color: ${C.rose}; }
/* phone */
.ph { position: absolute; background: linear-gradient(145deg, #4A3640, #1B1116 55%, #33242C); box-shadow: 0 50px 90px -20px rgba(46,31,42,.45), 0 18px 30px -12px rgba(46,31,42,.35), inset 0 0 0 1.5px rgba(255,255,255,.14); }
.ph .bt { position: absolute; background: #2A1C23; border-radius: 3px; }
.ph-screen { position: relative; overflow: hidden; height: 100%; background: ${C.bg}; }
.ph-status { display: flex; align-items: center; justify-content: space-between; padding: 0 7%; font-weight: 700; font-family: Inter, sans-serif; position: relative; }
.ph-status .island { position: absolute; left: 50%; top: 22%; transform: translateX(-50%); background: #0E080B; border-radius: 99px; }
.ph-status svg { display: block; }
.ph-glare { position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.16), rgba(255,255,255,0) 35%); pointer-events: none; }
/* laptop + tablet */
.lt-lid { background: linear-gradient(160deg, #3A2B33, #160E12); box-shadow: 0 40px 80px -20px rgba(46,31,42,.40), inset 0 0 0 1.5px rgba(255,255,255,.10); position: relative; }
.lt-lid img { display: block; width: 100%; border-radius: 4px; }
.lt-cam { position: absolute; left: 50%; transform: translateX(-50%); border-radius: 50%; background: #3B3036; }
.lt-base { position: relative; background: linear-gradient(180deg, #F1E7E4 0%, #D9CBC7 60%, #B9AAA6 100%); box-shadow: 0 30px 40px -18px rgba(46,31,42,.45); }
.lt-base::before { content: ''; position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: 16%; height: 36%; border-radius: 0 0 12px 12px; background: linear-gradient(#C8B9B5, #DCCFCB); }
.tb { position: absolute; background: linear-gradient(150deg, #43323B, #170F13 60%, #2E2128); box-shadow: 0 45px 80px -20px rgba(46,31,42,.42), inset 0 0 0 1.5px rgba(255,255,255,.12); }
.tb img { display: block; width: 100%; }
/* callouts */
.co { position: absolute; background: #fff; border-radius: 22px; padding: 16px 20px 17px 16px; display: grid; grid-template-columns: 52px 1fr; gap: 14px; align-items: center; box-shadow: 0 22px 44px -14px rgba(46,31,42,.28), 0 2px 6px rgba(46,31,42,.06); border: 1.5px solid rgba(238,226,222,.9); }
.co .ci { width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center; }
.co b { display: block; font-size: 22px; line-height: 1.2; }
.co span { display: block; font-size: 17.5px; color: ${C.muted}; line-height: 1.35; margin-top: 3px; }
.num-badge { position: absolute; width: 58px; height: 58px; border-radius: 50%; background: ${C.rose}; color: #fff; font-family: Fraunces, serif; font-size: 30px; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(163,80,107,.35); border: 4px solid #fff; }
/* strip */
.strip { position: absolute; background: rgba(255,255,255,.92); border: 1.5px solid ${C.line}; border-radius: 30px; display: grid; box-shadow: 0 24px 50px -20px rgba(46,31,42,.25); backdrop-filter: blur(8px); }
.strip > div { display: grid; grid-template-columns: 58px 1fr; gap: 14px; align-items: center; padding: 20px 22px; }
.strip > div + div { border-left: 1.5px solid ${C.line}; }
.strip .si { width: 58px; height: 58px; border-radius: 18px; display: grid; place-items: center; }
.strip b { font-size: 20px; display: block; line-height: 1.2; }
.strip span { font-size: 15.5px; color: ${C.muted}; display: block; margin-top: 2px; line-height: 1.3; }
/* badge */
.badge { position: absolute; border-radius: 50%; display: grid; place-items: center; text-align: center; color: #fff; background: radial-gradient(circle at 30% 25%, #C56C88, ${C.rose} 55%, #8A3F59); box-shadow: 0 22px 40px -12px rgba(126,53,80,.55); }
.badge::before { content: ''; position: absolute; inset: 9px; border-radius: 50%; border: 2px dashed rgba(255,255,255,.55); }
.badge small { display: block; font-size: 15px; letter-spacing: 2px; font-weight: 700; text-transform: uppercase; opacity: .92; }
.badge strong { display: block; font-family: Fraunces, serif; font-size: 44px; line-height: .95; margin: 4px 0; }
/* hand note */
.hand { position: absolute; font-family: Hand, cursive; font-weight: 600; color: ${C.roseInk}; font-size: 40px; line-height: 1.05; }
.script { font-family: Script, cursive; font-weight: 400; letter-spacing: 0; }
.glass { background: rgba(255,255,255,.66); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); border: 1.5px solid rgba(255,255,255,.85); box-shadow: 0 24px 50px -18px rgba(70,35,40,.35); }
.card { background: #fff; border: 1.5px solid ${C.line}; border-radius: 28px; box-shadow: 0 22px 44px -18px rgba(46,31,42,.22); }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 99px; font-size: 17px; font-weight: 700; }
`;

const STATUS_ICONS = (s, col) => `<span style="display:flex;gap:${5 * s}px;align-items:center">
  <svg width="${17 * s}" height="${11 * s}" viewBox="0 0 17 11"><g fill="${col}"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></g></svg>
  <svg width="${15 * s}" height="${11 * s}" viewBox="0 0 15 11"><path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.2-1.3A10 10 0 0 0 7.5.4 10 10 0 0 0 .6 3.1l1.2 1.3a8.2 8.2 0 0 1 5.7-2.2zm0 3.4c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.6 6.6 0 0 0 7.5 3.8 6.6 6.6 0 0 0 2.9 5.6l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3zm0 3.3a1.6 1.6 0 0 0-1.1.5L7.5 10.6l1.1-1.2a1.6 1.6 0 0 0-1.1-.5z" fill="${col}"/></svg>
  <svg width="${25 * s}" height="${12 * s}" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.2" fill="none" stroke="${col}" opacity=".45"/><rect x="2" y="2" width="18" height="8" rx="2" fill="${col}"/><path d="M23 4v4c.8-.3 1.3-1 1.3-2s-.5-1.7-1.3-2z" fill="${col}" opacity=".45"/></svg></span>`;

// Phone: x,y = top-left of the frame. w = outer width. Returns { html, pt(markName, ax, ay) }.
function phone(shot, x, y, w, o = {}) {
  const p = Math.round(w * 0.042), sw = w - 2 * p, sc = sw / shot.w, sb = 44 * sc, sh = sb + shot.h * sc;
  const dark = !!o.dark, statusBg = dark ? '#17110F' : C.bg, statusCol = dark ? '#fff' : C.ink;
  const btn = (side, top, h) => `<i class="bt" style="${side}:-${Math.max(2, w * 0.012)}px;top:${top * sh}px;width:${Math.max(3, w * 0.014)}px;height:${h * sh}px"></i>`;
  const html = `<div class="ph" style="left:${x}px;top:${y}px;width:${w}px;height:${sh + 2 * p}px;padding:${p}px;border-radius:${w * 0.165}px;${o.rot ? `transform:rotate(${o.rot}deg);` : ''}z-index:${o.z || 2};${o.style || ''}">
    ${btn('left', 0.17, 0.05)}${btn('left', 0.25, 0.09)}${btn('left', 0.36, 0.09)}${btn('right', 0.27, 0.13)}
    <div class="ph-screen" style="border-radius:${w * 0.13}px;background:${statusBg}">
      <div class="ph-status" style="height:${sb}px;font-size:${15 * sc}px;background:${statusBg};color:${statusCol}">
        <span style="padding-left:${10 * sc}px">9:41</span><b class="island" style="width:${108 * sc}px;height:${30 * sc}px"></b>${STATUS_ICONS(sc, statusCol)}
      </div>
      <img src="${shot.src}" style="width:${sw}px;display:block">
      ${(o.layers || []).map(([id, l]) => `<img id="${id}" src="${l.src}" style="position:absolute;left:0;top:${sb}px;width:${sw}px;opacity:0">`).join('')}
      ${o.overlay || ''}
      <div class="ph-glare"></div>
    </div></div>`;
  const pt = (m, ax = 0.5, ay = 0.5) => {
    const r = shot.marks[m];
    if (!r) throw new Error('mark not found: ' + m);
    return { x: x + p + (r.x + r.w * ax) * sc, y: y + p + sb + (r.y + r.h * ay) * sc };
  };
  const rect = (m, grow = 0) => {
    const r = shot.marks[m];
    if (!r) throw new Error('mark not found: ' + m);
    return { x: x + p + (r.x - grow) * sc, y: y + p + sb + (r.y - grow) * sc, w: (r.w + 2 * grow) * sc, h: (r.h + 2 * grow) * sc };
  };
  return { html, pt, rect, h: sh + 2 * p, sc, screen: { x: x + p, y: y + p + sb } };
}

function laptop(shot, x, y, w, o = {}) {
  const p = Math.round(w * 0.024), sw = w - 2 * p, sh = sw * shot.h / shot.w;
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${o.z || 1}">
    <div class="lt-lid" style="padding:${p * 1.25}px ${p}px ${p * 1.5}px;border-radius:${w * 0.03}px ${w * 0.03}px ${w * 0.008}px ${w * 0.008}px">
      <i class="lt-cam" style="top:${p * 0.45}px;width:${p * 0.32}px;height:${p * 0.32}px"></i><img src="${shot.src}">
      ${(o.layers || []).map(([id, l]) => `<img id="${id}" src="${l.src}" style="position:absolute;left:${p}px;top:${p * 1.25}px;width:${sw}px;border-radius:4px;opacity:0">`).join('')}</div>
    <div class="lt-base" style="height:${w * 0.032}px;margin:0 -${w * 0.075}px;border-radius:0 0 ${w * 0.05}px ${w * 0.05}px"></div></div>`;
  const k = sw / shot.w;
  const pt = (m, ax = 0.5, ay = 0.5) => {
    const r = shot.marks[m];
    if (!r) throw new Error('mark not found: ' + m);
    return { x: x + p + (r.x + r.w * ax) * k, y: y + p * 1.25 + (r.y + r.h * ay) * k };
  };
  const rect = (m, grow = 0) => {
    const r = typeof m === 'string' ? shot.marks[m] : m;
    if (!r) throw new Error('mark not found: ' + m);
    return { x: x + p + (r.x - grow) * k, y: y + p * 1.25 + (r.y - grow) * k, w: (r.w + 2 * grow) * k, h: (r.h + 2 * grow) * k };
  };
  return { html, pt, rect, h: sh + p * 2.75 + w * 0.032, screen: { x: x + p, y: y + p * 1.25, w: sw, h: sh } };
}

function tablet(shot, x, y, w, o = {}) {
  const p = Math.round(w * 0.03), sw = w - 2 * p, sh = sw * shot.h / shot.w;
  const html = `<div class="tb" style="left:${x}px;top:${y}px;width:${w}px;padding:${p}px;border-radius:${w * 0.05}px;${o.rot ? `transform:rotate(${o.rot}deg);` : ''}z-index:${o.z || 1}">
    <img src="${shot.src}" style="border-radius:${w * 0.02}px"></div>`;
  return { html, h: sh + 2 * p };
}

const callout = (x, y, w, ic, title, text, t = 0, extra = '') =>
  `<div class="co" style="left:${x}px;top:${y}px;width:${w}px;z-index:6;${extra}"><div class="ci" style="background:${TINT[t][0]}">${icon(ic, 28, TINT[t][1], 2)}</div><div><b>${title}</b>${text ? `<span>${text}</span>` : ''}</div></div>`;

// Curved dashed connector lines with a dot at the target. lines: [[x1,y1,x2,y2,bend]]
function lines(W, H, list) {
  return `<svg class="abs" style="left:0;top:0;z-index:5;overflow:visible" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` + list.map(([x1, y1, x2, y2, bend = 0.25]) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const cx = mx - dy * bend, cy = my + dx * bend;
    return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${C.rose}" stroke-width="2.6" stroke-dasharray="2 9" stroke-linecap="round"/>
      <circle cx="${x2}" cy="${y2}" r="13" fill="${C.rose}" opacity=".18"/><circle cx="${x2}" cy="${y2}" r="7" fill="${C.rose}" stroke="#fff" stroke-width="3"/>`;
  }).join('') + '</svg>';
}

const strip = (x, y, w, items) => `<div class="strip" style="left:${x}px;top:${y}px;width:${w}px;grid-template-columns:repeat(${items.length},1fr);z-index:7">` +
  items.map(([ic, t, s], i) => `<div><div class="si" style="background:${TINT[i % 5][0]}">${icon(ic, 30, TINT[i % 5][1], 2)}</div><div><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div></div>`).join('') + '</div>';

const badge = (x, y, size, top, big, bottom, rot = -8) =>
  `<div class="badge" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;transform:rotate(${rot}deg);z-index:8"><div style="width:${size * 0.72}px"><small style="font-size:${size * 0.068}px;letter-spacing:${size * 0.008}px">${top}</small><strong style="font-size:${size * 0.21}px">${big}</strong><small style="font-size:${size * 0.064}px;letter-spacing:${size * 0.006}px">${bottom}</small></div></div>`;

// A soft outline around part of a screen (rect in canvas px).
const ring = (r, pad = 8, rad = 16) =>
  `<div class="abs" style="left:${r.x - pad}px;top:${r.y - pad}px;width:${r.w + 2 * pad}px;height:${r.h + 2 * pad}px;border-radius:${rad}px;border:3px solid ${C.rose};box-shadow:0 0 0 6px rgba(163,80,107,.16);z-index:5"></div>`;

// A zoomed-in crop of a screenshot inside a card, with a title. r = region in screenshot px.
function zoom(shot, r, x, y, w, ic, title, text, t = 0) {
  const iw = w - 24, s = iw / r.w, ih = r.h * s;
  const html = `<div class="abs card" style="left:${x}px;top:${y}px;width:${w}px;padding:12px;z-index:6;box-shadow:0 30px 60px -18px rgba(46,31,42,.35)">
    <div style="display:grid;grid-template-columns:48px 1fr;gap:12px;align-items:center;padding:6px 8px 14px">
      <span style="width:48px;height:48px;border-radius:15px;background:${TINT[t][0]};display:grid;place-items:center">${icon(ic, 26, TINT[t][1], 2)}</span>
      <div><b style="display:block;font-size:22px;line-height:1.2">${title}</b>${text ? `<span style="display:block;font-size:16.5px;color:${C.muted};margin-top:2px;line-height:1.3">${text}</span>` : ''}</div></div>
    <div style="width:${iw}px;height:${ih}px;border-radius:14px;border:1.5px solid ${C.line};background:url(${shot.src}) no-repeat;background-size:${shot.w * s}px auto;background-position:-${r.x * s}px -${r.y * s}px"></div></div>`;
  return { html, h: ih + 92, left: { x: x + 4, y: y + 92 + ih / 2 }, top: { x: x + w / 2, y: y + 4 }, right: { x: x + w - 4, y: y + 92 + ih / 2 } };
}

const logo = (x = 80, y = 62) => `<div class="logo" style="left:${x}px;top:${y}px;z-index:9"><img src="${LOGO}" alt=""><span>QuietWins<em>Money</em></span></div>`;

const leaf = (x, y, s, rot, col = C.mintInk, op = 0.9) =>
  `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);opacity:${op};z-index:0" width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 95 C50 70 50 55 50 40" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/><path d="M50 62 C30 62 16 48 14 28 C35 28 49 40 50 62Z" fill="${col}"/><path d="M50 50 C52 28 67 14 88 13 C88 34 73 49 50 50Z" fill="#7FD6BF"/></svg>`;
const coin = (x, y, s, rot = 0) =>
  `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);z-index:0" width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="54" r="40" fill="#D9A441"/><circle cx="50" cy="48" r="40" fill="#F2C766"/><circle cx="50" cy="48" r="30" fill="none" stroke="#D9A441" stroke-width="4"/><text x="50" y="63" text-anchor="middle" font-family="Fraunces, serif" font-size="42" font-weight="600" fill="#B07A1E">$</text></svg>`;
const sparkle = (x, y, s, col = C.rose) =>
  `<svg class="abs" style="left:${x}px;top:${y}px;z-index:0" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1.5c.6 4.7 2.8 6.9 7.5 7.5-4.7.6-6.9 2.8-7.5 7.5-.6-4.7-2.8-6.9-7.5-7.5 4.7-.6 6.9-2.8 7.5-7.5z" fill="${col}"/></svg>`;
const arrow = (x, y, w, h, d, rot = 0) =>
  `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);z-index:6;overflow:visible" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="${C.roseInk}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const BLOBS = [
  [['#F6CFD6', -180, -220, 760], ['#CFEDE2', 1040, 640, 760], ['#E6DDF6', 980, -260, 520]],
  [['#E6DDF6', 980, -240, 760], ['#F6CFD6', -240, 700, 700], ['#FBEBCB', 600, 900, 500]],
  [['#CFEDE2', -220, -220, 700], ['#FBEBCB', 1080, 700, 700], ['#F6CFD6', 900, -300, 520]],
  [['#FBEBCB', 1040, -240, 720], ['#D7E8F2', -220, 740, 700], ['#F6CFD6', 400, 980, 480]]
];
const bg = (W, H, k = 0) => `<div class="bgfx">${BLOBS[k % 4].map(([c, x, y, s]) => `<i class="blob" style="background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px"></i>`).join('')}<div class="dots"></div></div>`;
const floor = (x, y, w, h) => `<div class="floor" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:0"></div>`;

const page = (W, H, body, k = 0, extraCss = '') =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${CSS(W, H)}${extraCss}</style></head><body>${bg(W, H, k)}${body}</body></html>`;

module.exports = { C, TINT, icon, LOGO, phone, laptop, tablet, callout, lines, strip, badge, ring, zoom, logo, leaf, coin, sparkle, arrow, floor, page };
