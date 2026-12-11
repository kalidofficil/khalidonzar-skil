/*
 * listing-kit.js: the sage look for the Set-It-Once Budget listing photos and videos.
 *
 * Fonts, icons and the logo come from the shop's brand kit (../money-planner-app/delivery);
 * the colours, backgrounds, devices and spreadsheet window are drawn here in CSS.
 * Screens are real renders of the spreadsheet (make_shots.py), shown with <img>, so the
 * pages are written to a file next to mockup-shots/ and opened from there.
 * Canvas: 1500 x 1125 CSS px for photos (rendered at 2x = 3000 x 2250).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const KIT = path.join(__dirname, '..', 'money-planner-app', 'delivery');
const K = require(path.join(KIT, 'brand-kit.js'));
const D = require(path.join(KIT, 'desk-scene.js'));

const SHOTS = process.env.SHOTS || path.join(__dirname, 'mockup-shots');
const META = JSON.parse(fs.readFileSync(path.join(SHOTS, 'shots.json'), 'utf8'));
const S = {};
for (const [k, m] of Object.entries(META)) S[k] = { key: k, src: path.join(SHOTS, m.file), w: m.w, h: m.h, words: m.words };

// ---- Colours ---------------------------------------------------------------------------
const C = {
  // QuietWinsMoney store colours (brand-kit.js): blush cream, plum ink, rose, soft pastels.
  bg: '#FBF4F2', cream: '#FFFAF8', ink: '#2E1F2A', muted: '#6B5763', line: '#EEE2DE',
  sage: '#A3506B', sageInk: '#7E3550', sageSoft: '#F8DCDC', mint: '#DDF1EA', mintInk: '#076A5A',
  gold: '#D99A2B', goldInk: '#8A5300', sand: '#FBF0D6', blush: '#A3506B', blushInk: '#8E3B55', rose: '#F7E0E2',
  lav: '#ECE6F6', lavInk: '#5E4A99', sky: '#E2EEF5', skyInk: '#245F7E',
  night: '#131C17', night2: '#1C2A22', glow: '#9FD8B9', pale: '#CFE3D5'
};
const TINT = [[C.sageSoft, C.sageInk], [C.sand, C.goldInk], [C.lav, C.lavInk], [C.sky, C.skyInk], [C.rose, C.blushInk], [C.mint, C.mintInk]];

const icon = (name, size = 26, color = 'currentColor', sw = 1.8) => (MY[name]
  ? `<svg width="${size}" height="${size}" style="color:${color};flex:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MY[name]}</svg>`
  : K.icon(name, size, color, sw));
const MY = {
  sheet: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11"/>',
  chart: '<path d="M4 20V4M4 20h16"/><rect x="7" y="11" width="3" height="6" rx=".6"/><rect x="12" y="7" width="3" height="10" rx=".6"/><rect x="17" y="13" width="3" height="4" rx=".6"/>',
  donut: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5V8M18.5 17l-3.4-2.4"/>',
  line: '<path d="M3.5 17.5l5-6 4 3.5 7.5-9"/><path d="M3.5 20.5h17"/>',
  repeat: '<path d="M17 2.5l3 3-3 3"/><path d="M4 11V9.5a4 4 0 0 1 4-4h12"/><path d="M7 21.5l-3-3 3-3"/><path d="M20 13v1.5a4 4 0 0 1-4 4H4"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1A4 4 0 0 0 20.5 10C20.5 6.4 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.4" r="1.1"/><circle cx="15" cy="7.6" r="1.1"/>',
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 6.3 3.2 3.2 0 0 0 4.5 11a3.3 3.3 0 0 0 1.3 5.4A3.2 3.2 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.4V6.4C12 5 10.9 4 9.5 4zM14.5 4a3 3 0 0 1 2.9 2.3A3.2 3.2 0 0 1 19.5 11a3.3 3.3 0 0 1-1.3 5.4A3.2 3.2 0 0 1 14.5 20c-1.4 0-2.5-1-2.5-2.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>',
  swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  roll: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>',
  download: '<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>'
};

// ---- Page + CSS -------------------------------------------------------------------------
const CSS3 = `
h1 em, h2 em, h3 em { color: ${C.sage}; font-style: italic; }
.kicker { color: ${C.sageInk}; border-color: ${C.line}; }
.kicker i { background: ${C.sage}; box-shadow: 0 0 0 5px ${C.sageSoft}; }
.lead { color: ${C.muted}; }
.logo em { color: ${C.sage}; }
.hand { color: ${C.sageInk}; }
body { background: ${C.bg}; color: ${C.ink}; }
h1, h2, h3 { color: ${C.ink}; }
.badge { background: radial-gradient(circle at 30% 25%, #E9B85A, ${C.gold} 55%, #B97A16); box-shadow: 0 22px 40px -12px rgba(138,83,0,.5); }
.card { border-color: ${C.line}; }
.shot { position: absolute; overflow: hidden; }
.shot img { position: absolute; max-width: none; display: block; }
`;
const page = (W, H, body) => K.page(W, H, body, 0, CSS3);

// Backgrounds
const light = (k = 0) => {
  const B = [
    [['#F8DCDC', -200, -240, 780], ['#FBF0D6', 1060, 660, 760], ['#ECE6F6', 1000, -280, 560]],
    [['#ECE6F6', 1000, -260, 760], ['#F8DCDC', -260, 700, 720], ['#FBF0D6', 560, 920, 520]],
    [['#FBF0D6', -220, -240, 720], ['#F8DCDC', 1080, 700, 720], ['#E2EEF5', 940, -300, 480]],
    [['#E2EEF5', 1040, -240, 720], ['#F8DCDC', -220, 740, 720], ['#FBF0D6', 380, 980, 480]]
  ][k % 4];
  return `<div class="abs" style="inset:0;z-index:0;background:${C.bg}"></div>` +
    B.map(([c, x, y, s]) => `<i class="abs" style="z-index:0;background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;filter:blur(70px);opacity:.9"></i>`).join('') +
    `<div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(126,53,80,.10) 1.4px, transparent 1.6px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.85),rgba(0,0,0,0) 65%)"></div>`;
};
const dark = () => `<div class="abs" style="inset:0;z-index:0;background:
    radial-gradient(900px 700px at 6% 0%, rgba(79,122,99,.55), transparent 60%),
    radial-gradient(800px 700px at 100% 100%, rgba(217,154,43,.22), transparent 60%),
    radial-gradient(600px 500px at 96% 4%, rgba(36,95,126,.35), transparent 60%), ${C.night}"></div>
  <div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(255,255,255,.06) 1.3px, transparent 1.5px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 75%)"></div>`;
const blush = () => `<div class="abs" style="inset:0;z-index:0;background:
    radial-gradient(900px 720px at 4% 0%, #F6CDD6, transparent 62%),
    radial-gradient(820px 720px at 100% 100%, #F9E2C2, transparent 60%),
    radial-gradient(640px 520px at 98% 2%, #E4DAF5, transparent 62%),
    radial-gradient(700px 600px at 30% 100%, #FADCE3, transparent 60%), #FCEFEF"></div>
  <div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(126,53,80,.10) 1.4px, transparent 1.6px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 75%)"></div>`;
// A calm blush room: wall with window light + oak desk.
function room(W, H, deskY) {
  return `<div class="abs" style="inset:0;background:linear-gradient(180deg,#FBEDEC 0%,#F7E3E3 50%,#F2D9DA ${(deskY / H) * 100}%);z-index:0"></div>
  <div class="abs" style="left:-200px;top:-260px;width:1100px;height:${deskY + 300}px;background:linear-gradient(120deg,rgba(255,253,245,.9),rgba(255,253,245,0) 65%);filter:blur(30px);z-index:0"></div>
  ${[0, 1, 2].map((i) => `<div class="abs" style="left:${160 + i * 210}px;top:-120px;width:130px;height:${deskY + 160}px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));transform:skewX(-24deg);filter:blur(22px);z-index:0"></div>`).join('')}
  <div class="abs" style="left:0;right:0;top:${deskY - 70}px;height:70px;background:linear-gradient(180deg,rgba(90,40,60,0),rgba(90,40,60,.08));z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY}px;bottom:0;z-index:0;background:linear-gradient(180deg,#EBD8C2 0%,#E3C9AE 30%,#D8B898 100%)"></div>
  <svg class="abs" style="left:0;top:${deskY}px;z-index:0;opacity:.5;mix-blend-mode:multiply" width="${W}" height="${H - deskY}">
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0025 0.09" numOctaves="3" seed="7"/>
      <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .44  0 0 0 0 .30  0 0 0 1.4 -.45"/></filter><rect width="100%" height="100%" filter="url(#grain)"/></svg>
  <div class="abs" style="left:0;right:0;top:${deskY}px;height:3px;background:rgba(255,250,240,.9);z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY + 3}px;height:40px;background:linear-gradient(180deg,rgba(90,55,40,.14),rgba(90,55,40,0));z-index:0"></div>
  <div class="abs" style="left:0;right:0;bottom:0;height:140px;background:linear-gradient(180deg,rgba(80,48,35,0),rgba(80,48,35,.14));z-index:0"></div>`;
}

// ---- Shots ------------------------------------------------------------------------------
// Box of the nth word that starts with t (shot px).
function word(k, t, nth = 0) {
  const hits = S[k].words.filter((w) => w[0].startsWith(t));
  if (!hits[nth]) throw new Error(`word "${t}" (#${nth}) not found in ${k}`);
  const [, x, y, w, h] = hits[nth];
  return { x, y, w, h };
}
function area(k, parts, pad = 10) {
  const bs = parts.map((p) => (Array.isArray(p) ? word(k, p[0], p[1]) : word(k, p)));
  const x1 = Math.min(...bs.map((b) => b.x)) - pad, y1 = Math.min(...bs.map((b) => b.y)) - pad;
  const x2 = Math.max(...bs.map((b) => b.x + b.w)) + pad, y2 = Math.max(...bs.map((b) => b.y + b.h)) + pad;
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
const R = (x, y, w, h) => ({ x, y, w, h });

// The region r of shot k, drawn w px wide. Returns { html, h, map(q) } (q in shot px -> canvas px).
function crop(k, r, x, y, w, o = {}) {
  const sh = S[k], s = w / r.w, h = r.h * s;
  const html = `<div class="shot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 3};${o.radius != null ? `border-radius:${o.radius}px;` : ''}${o.css || ''}">
    <img src="${sh.src}" style="left:${-r.x * s}px;top:${-r.y * s}px;width:${sh.w * s}px"></div>`;
  return { html, h, w, s, map: (q) => ({ x: x + (q.x - r.x) * s, y: y + (q.y - r.y) * s, w: q.w * s, h: q.h * s }) };
}

// A floating card with a crop of a tab. o.label = small pill above it, o.rot, o.pad (white mat).
function card(k, r, x, y, w, o = {}) {
  const pad = o.pad == null ? 10 : o.pad, iw = w - 2 * pad;
  const c = crop(k, r, pad, pad, iw, { z: 1, radius: Math.max(4, (o.radius == null ? 16 : o.radius) - pad) });
  const h = c.h + 2 * pad, night = k[0] === 'n';
  const label = o.label ? `<div style="position:absolute;left:16px;top:-44px;z-index:2"><span class="chip" style="background:${o.labelBg || C.sageInk};color:#fff;font-size:15px;padding:7px 13px;letter-spacing:.3px;box-shadow:0 8px 18px -8px rgba(46,31,42,.5)">${icon(o.labelIcon || 'sheet', 15, '#fff', 2.2)}${o.label}</span></div>` : '';
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 3};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}">${label}
    <div style="position:absolute;inset:0;border-radius:${o.radius == null ? 16 : o.radius}px;background:${night ? C.night2 : '#fff'};border:1px solid ${night ? 'rgba(255,255,255,.12)' : C.line};
      box-shadow:${o.shadow || '0 50px 90px -30px rgba(46,31,42,.42),0 12px 24px -12px rgba(46,31,42,.16)'};overflow:hidden">${c.html}</div></div>`;
  return { html, h, w, map: (q) => { const m = c.map(q); return { x: m.x + x, y: m.y + y, w: m.w, h: m.h }; } };
}

// ---- Spreadsheet window (our own generic drawing: no app logo or branding) ------------------
const TABS = [['Dashboard', C.sage], ['Setup', C.sage], ['Recurring', C.goldInk], ['Schedule', C.skyInk], ['Money Log', C.blushInk], ['Accounts', C.skyInk],
  ['Calendar', C.skyInk], ['This Week', C.mintInk], ['Jan', C.sage], ['Feb', C.goldInk], ['Mar', C.skyInk], ['Apr', C.blushInk], ['May', C.sage], ['Year', C.sage], ['Debt Payoff', C.blushInk]];
function sheetWin(k, view, x, y, w, h, o = {}) {
  const s = w / 1000, tb = 40 * s, mb = 30 * s, bb = 36 * s, chrome = tb + mb, night = k[0] === 'n';
  const ch = h - chrome - bb, sc = w / view.w;
  const pill = (pw) => `<i style="display:inline-block;width:${pw * s}px;height:${13 * s}px;border-radius:${7 * s}px;background:#E6E8E1;margin-right:${9 * s}px"></i>`;
  const tabs = TABS.map(([n, col]) => n === o.tab
    ? `<span style="padding:0 ${12 * s}px;height:100%;display:inline-flex;align-items:center;background:#fff;color:${col};font-weight:700;border-bottom:${3 * s}px solid ${col};box-shadow:0 0 0 1px #E3E5DE">${n}</span>`
    : `<span style="padding:0 ${9 * s}px;height:100%;display:inline-flex;align-items:center;color:#66706A;border-bottom:${3 * s}px solid ${col}38">${n}</span>`).join('');
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${o.z || 2};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}
      background:#fff;overflow:hidden;font-family:Inter,sans-serif;${o.chromeless ? '' : `border-radius:${14 * s}px;box-shadow:${o.shadow || '0 40px 80px -24px rgba(46,31,42,.42),0 4px 12px rgba(46,31,42,.08)'};border:1px solid #E3E5DE;`}">
    <div style="height:${tb}px;display:flex;align-items:center;gap:${10 * s}px;padding:0 ${16 * s}px;background:#fff">
      <span style="width:${24 * s}px;height:${24 * s}px;border-radius:${6 * s}px;background:${C.sage};display:grid;place-items:center">${icon('sheet', 16 * s, '#fff', 2.2)}</span>
      <b style="font-size:${17 * s}px;font-weight:600;color:${C.ink};white-space:nowrap">Set-It-Once Budget 2027</b>
      <span style="font-size:${13 * s}px;color:#949C96;white-space:nowrap">· Saved</span>
      <span style="margin-left:auto;display:flex;gap:${8 * s}px"><i style="width:${70 * s}px;height:${22 * s}px;border-radius:${11 * s}px;background:${C.sageSoft}"></i><i style="width:${22 * s}px;height:${22 * s}px;border-radius:50%;background:#E6E8E1"></i></span></div>
    <div style="height:${mb}px;display:flex;align-items:center;padding:0 ${16 * s}px;gap:${16 * s}px;font-size:${13 * s}px;color:#66706A;white-space:nowrap;border-bottom:1px solid #ECEEE7">
      <span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Data</span><span style="margin-left:${10 * s}px">${pill(30)}${pill(50)}${pill(24)}${pill(60)}${pill(36)}</span></div>
    <div class="shot" style="left:0;top:${chrome}px;width:${w}px;height:${ch}px;background:${night ? '#161E1A' : C.bg}">
      <img src="${S[k].src}" style="left:${-view.x * sc}px;top:${-view.y * sc}px;width:${S[k].w * sc}px"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:${bb}px;display:flex;align-items:stretch;gap:${2 * s}px;padding:0 ${10 * s}px;background:#F3F4EF;border-top:1px solid #E3E5DE;font-size:${12.5 * s}px;white-space:nowrap;overflow:hidden">
      <span style="display:inline-flex;align-items:center;padding:0 ${10 * s}px;color:#949C96;font-size:${18 * s}px">+</span>${tabs}</div></div>`;
  const map = (q) => ({ x: x + (q.x - view.x) * sc, y: y + chrome + (q.y - view.y) * sc, w: q.w * sc, h: q.h * sc });
  return { html, map, content: { x, y: y + chrome, w, h: ch } };
}

// ---- Devices (drawn in CSS) ---------------------------------------------------------------
// Laptop: inner = function(sw, sh) -> html of the screen. Returns { html, h, screen }.
function laptop(x, y, w, inner, o = {}) {
  const p = Math.round(w * 0.024), sw = w - 2 * p, sh = Math.round(sw * 0.625);
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${o.z || 2}">
    <div style="position:relative;padding:${p * 1.2}px ${p}px ${p * 1.4}px;border-radius:${w * 0.028}px ${w * 0.028}px ${w * 0.008}px ${w * 0.008}px;background:linear-gradient(160deg,#2E3531,#111513);box-shadow:0 40px 80px -20px rgba(25,40,30,.42),inset 0 0 0 1.5px rgba(255,255,255,.10)">
      <i style="position:absolute;left:50%;top:${p * 0.42}px;transform:translateX(-50%);width:${p * 0.3}px;height:${p * 0.3}px;border-radius:50%;background:#3A423D"></i>
      <div style="position:relative;width:${sw}px;height:${sh}px;border-radius:3px;overflow:hidden;background:#fff">${inner(sw, sh)}</div>
      <div style="position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.10),rgba(255,255,255,0) 32%);pointer-events:none"></div></div>
    <div style="position:relative;height:${w * 0.03}px;margin:0 -${w * 0.07}px;border-radius:0 0 ${w * 0.05}px ${w * 0.05}px;background:linear-gradient(180deg,#F2F3F0 0%,#D5D9D4 55%,#AFB5AF 100%);box-shadow:0 30px 40px -18px rgba(25,40,30,.45)">
      <i style="position:absolute;left:50%;top:0;transform:translateX(-50%);width:16%;height:38%;border-radius:0 0 12px 12px;background:linear-gradient(#C3C8C2,#DADDD8)"></i></div></div>`;
  return { html, h: sh + p * 2.6 + w * 0.03, screen: { x: x + p, y: y + p * 1.2, w: sw, h: sh } };
}
// Tablet, landscape (4:3).
function tablet(x, y, w, inner, o = {}) {
  const b = Math.round(w * 0.035), sw = w - 2 * b, sh = Math.round(sw * 0.72);
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${sh + 2 * b}px;z-index:${o.z || 2};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}
      padding:${b}px;border-radius:${w * 0.05}px;background:linear-gradient(150deg,#3A413C,#121614 60%,#2A302C);box-shadow:0 45px 80px -20px rgba(25,40,30,.45),inset 0 0 0 1.5px rgba(255,255,255,.12)">
    <div style="position:relative;width:${sw}px;height:${sh}px;border-radius:${w * 0.018}px;overflow:hidden;background:#fff">${inner(sw, sh)}</div>
    <div style="position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.12),rgba(255,255,255,0) 30%);pointer-events:none"></div></div>`;
  return { html, h: sh + 2 * b, screen: { x: x + b, y: y + b, w: sw, h: sh } };
}
// Phone (portrait). inner = function(sw, sh) -> html below the status bar.
function phone(x, y, w, inner, o = {}) {
  const b = Math.round(w * 0.04), sw = w - 2 * b, sh = Math.round(sw * 2.05), st = sw * 0.11;
  const html = `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${sh + 2 * b}px;z-index:${o.z || 4};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}
      padding:${b}px;border-radius:${w * 0.17}px;background:linear-gradient(145deg,#3B433E,#121614 55%,#2C332F);box-shadow:0 50px 90px -20px rgba(25,40,30,.45),0 18px 30px -12px rgba(25,40,30,.3),inset 0 0 0 1.5px rgba(255,255,255,.14)">
    <div style="position:relative;width:${sw}px;height:${sh}px;border-radius:${w * 0.13}px;overflow:hidden;background:${o.night ? '#161E1A' : C.bg}">
      <div style="height:${st}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${sw * 0.09}px;font-size:${sw * 0.045}px;font-weight:700;color:${o.night ? '#fff' : C.ink};position:relative">
        <span>9:41</span><i style="position:absolute;left:50%;top:${st * 0.22}px;transform:translateX(-50%);width:${sw * 0.3}px;height:${st * 0.56}px;border-radius:99px;background:#0B0E0C"></i>
        <span style="display:flex;gap:${sw * 0.015}px;align-items:center"><i style="width:${sw * 0.05}px;height:${sw * 0.03}px;border-radius:2px;background:currentColor;opacity:.85"></i><i style="width:${sw * 0.065}px;height:${sw * 0.032}px;border-radius:3px;border:1.5px solid currentColor"></i></span></div>
      <div style="position:relative;height:${sh - st}px;overflow:hidden">${inner(sw, sh - st)}</div></div>
    <div style="position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.14),rgba(255,255,255,0) 32%);pointer-events:none"></div></div>`;
  return { html, h: sh + 2 * b, screen: { x: x + b, y: y + b + st, w: sw, h: sh - st } };
}
// A phone screen in a spreadsheet app: header + a stack of crops of one tab.
function phoneSheet(k, pieces, title = 'Set-It-Once Budget 2027', tab = 'Jan') {
  return (sw, sh) => {
    const night = k[0] === 'n', hd = sw * 0.12;
    let y = hd + sw * 0.03, body = '';
    for (const r of pieces) {
      const c = crop(k, r, sw * 0.03, y, sw * 0.94, { z: 1, radius: 8 });
      body += c.html;
      y += c.h + sw * 0.03;
    }
    return `<div class="abs" style="left:0;top:0;width:${sw}px;height:${hd}px;display:flex;align-items:center;gap:${sw * 0.03}px;padding:0 ${sw * 0.04}px;background:#fff;border-bottom:1px solid #E3E5DE;z-index:2">
        <span style="font-size:${sw * 0.07}px;color:#66706A">‹</span><span style="width:${sw * 0.065}px;height:${sw * 0.065}px;border-radius:${sw * 0.016}px;background:${C.sage};display:grid;place-items:center">${icon('sheet', sw * 0.042, '#fff', 2.2)}</span>
        <b style="font-size:${sw * 0.042}px;color:${C.ink};font-weight:600;white-space:nowrap;overflow:hidden">${title}</b></div>
      <div class="abs" style="left:0;top:${hd}px;right:0;bottom:0;background:${night ? '#161E1A' : C.bg}"></div>${body}
      <div class="abs" style="left:0;right:0;bottom:0;height:${sw * 0.1}px;background:#F3F4EF;border-top:1px solid #E3E5DE;display:flex;align-items:center;gap:${sw * 0.04}px;padding:0 ${sw * 0.04}px;font-size:${sw * 0.036}px;color:#66706A;z-index:2;white-space:nowrap">
        <span>Dashboard</span><span style="color:${C.sage};font-weight:700;border-bottom:2px solid ${C.sage}">${tab}</span><span>Calendar</span><span>Year</span></div>`;
  };
}

// ---- Small design pieces ----------------------------------------------------------------
const logo = (x = 80, y = 62, dk = false) => `<div class="logo" style="left:${x}px;top:${y}px;z-index:9;${dk ? 'color:#fff' : ''}"><img src="${K.LOGO}" alt=""><span>QuietWins<em style="color:${dk ? C.glow : C.sage}">Money</em></span></div>`;
const kick = (txt, dk = false) => `<div class="kicker" style="${dk ? 'background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#DCEBDF;box-shadow:none' : ''}"><i></i>${txt}</div>`;
const title = (x, y, w, k, t, lead, size = 72, dk = false, align = 'left') => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:5;text-align:${align}">
  ${k ? `<div style="margin-bottom:22px">${kick(k, dk)}</div>` : ''}
  <h2 style="font-size:${size}px;${dk ? 'color:#fff' : ''}">${dk ? t.replace(/<em>/g, `<em style="color:${C.glow}">`) : t}</h2>
  ${lead ? `<p class="lead" style="margin-top:18px;${dk ? 'color:#B9C9BF' : ''}">${lead}</p>` : ''}</div>`;
const stat = (x, y, label, big, sub, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:${o.z || 7};${o.w ? `width:${o.w}px;` : ''}${o.rot ? `transform:rotate(${o.rot}deg);` : ''}padding:18px 24px;border-radius:22px;
  ${o.dk ? 'background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16)' : `background:#fff;border:1.5px solid ${C.line};box-shadow:0 30px 60px -24px rgba(46,31,42,.35)`}">
  <span style="display:flex;align-items:center;gap:8px;font-size:${o.ls || 14}px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${o.dk ? '#B9C9BF' : C.muted}">${o.icon ? icon(o.icon, 17, o.col || C.sage, 2.2) : ''}${label}</span>
  <b style="display:block;font-family:Fraunces,serif;font-weight:600;font-size:${o.size || 60}px;line-height:1.05;letter-spacing:-1.5px;color:${o.col || (o.dk ? '#fff' : C.ink)};white-space:nowrap;margin-top:4px">${big}</b>
  ${sub ? `<span style="display:block;font-size:${o.ss || 17}px;color:${o.dk ? '#B9C9BF' : C.muted};margin-top:3px">${sub}</span>` : ''}</div>`;
const chip = (ic, t, k = 0, dk = false, size = 19) => `<span class="chip" style="font-size:${size}px;padding:11px 18px;${dk ? 'background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16);color:#fff' : `background:#fff;border:1.5px solid ${C.line};box-shadow:0 10px 24px -12px rgba(46,31,42,.25)`}"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:${dk ? 'rgba(255,255,255,.1)' : TINT[k][0]}">${icon(ic, 19, dk ? C.glow : TINT[k][1], 2.2)}</span>${t}</span>`;
const pillRow = (y, items, dk = false, W = 1500) => `<div class="abs" style="left:0;width:${W}px;top:${y}px;display:flex;justify-content:center;flex-wrap:wrap;gap:14px;z-index:9">` + items.map(([ic, t, k]) => chip(ic, t, k, dk)).join('') + '</div>';
// Soft highlight ring over a canvas rect.
const glow = (q, col = C.gold, pad = 6, rad = 12, z = 6) => `<div class="abs" style="left:${q.x - pad}px;top:${q.y - pad}px;width:${q.w + 2 * pad}px;height:${q.h + 2 * pad}px;border-radius:${rad}px;border:3.5px solid ${col};box-shadow:0 0 0 7px ${col}30,0 14px 30px -10px ${col}88;z-index:${z}"></div>`;
// Hand-drawn arrow from (x1, y1) to (x2, y2).
function arrow(x1, y1, x2, y2, bend = 0.25, col = C.sageInk, z = 8, W = 1500, H = 1125) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  const tx = x2 - cx, ty = y2 - cy, Ln = Math.hypot(tx, ty) || 1, ux = tx / Ln, uy = ty / Ln, hl = 20, hw = 0.5;
  const a1 = [x2 - hl * (ux * Math.cos(hw) - uy * Math.sin(hw)), y2 - hl * (uy * Math.cos(hw) + ux * Math.sin(hw))];
  const a2 = [x2 - hl * (ux * Math.cos(-hw) - uy * Math.sin(-hw)), y2 - hl * (uy * Math.cos(-hw) + ux * Math.sin(-hw))];
  return `<svg class="abs" style="left:0;top:0;z-index:${z};overflow:visible" width="${W}" height="${H}"><g fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}"/><path d="M${a1[0]} ${a1[1]} L${x2} ${y2} L${a2[0]} ${a2[1]}"/></g></svg>`;
}
const note = (x, y, w, txt, o = {}) => `<div class="hand" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;font-size:${o.size || 38}px;color:${o.col || C.sageInk};text-align:${o.align || 'left'};${o.rot ? `transform:rotate(${o.rot}deg);` : ''}">${txt}</div>`;
const badge = (x, y, size, top, big, bottom, rot = -8) => K.badge(x, y, size, top, big, bottom, rot);
const sparkle = (x, y, s, col = C.gold) => K.sparkle(x, y, s, col).replace('z-index:0', 'z-index:6');
const leaf = (x, y, s, rot, op = 0.9) => K.leaf(x, y, s, rot, C.sage, op);
const num = (x, y, n, col = C.sage) => `<div class="abs" style="left:${x}px;top:${y}px;width:54px;height:54px;border-radius:50%;background:${col};color:#fff;font-family:Fraunces,serif;font-size:28px;display:grid;place-items:center;box-shadow:0 10px 24px rgba(126,53,80,.35);border:4px solid #fff;z-index:9">${n}</div>`;
const plant = D.plant, mug = D.mug, notebooks = D.notebooks, contact = D.contact;

module.exports = { C, TINT, S, R, K, D, icon, page, light, dark, blush, room, word, area, crop, card, sheetWin, laptop, tablet, phone, phoneSheet,
  logo, kick, title, stat, chip, pillRow, glow, arrow, note, badge, sparkle, leaf, num, plant, mug, notebooks, contact };
