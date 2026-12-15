/*
 * make_listing_photos.js: the 18 Etsy listing photos for Debt-Free Payoff Planner 2.0.
 *
 *   python3 make_shots.py              (first: sharp shots of every tab -> mockup-shots/)
 *   node make_listing_photos.js         (all photos)
 *   node make_listing_photos.js 03 08   (only some)
 *
 * Output: listing-photos/01-cover.jpg ... 18-*.jpg (3000 x 2250, 4:3).
 * Every screen is a real render of the spreadsheet (charts included). Devices, stickers and
 * decorations are drawn in CSS in the shop's colours: plum, berry, pink, blush, cream, gold.
 * No AI images, no app logos.
 */
'use strict';
const fs = require('fs');
const path = require('path');
process.env.SHOTS = path.join(__dirname, 'mockup-shots');
const { chromium } = require('playwright');
const L = require('../product-3/listing-kit.js');
const { S, R, crop, K } = L;

const W = 1500, H = 1125;
const OUT = path.join(__dirname, 'listing-photos');

// ---- Colours (QuietWins brand kit) -----------------------------------------------------------
const P = {
  plum: '#5A1F43', night: '#2A0C22', night2: '#240A1C', berry: '#B24B79', pink: '#F2B8CD', blush: '#FBE9EF',
  cream: '#FFF4EE', gold: '#E2B979', goldDeep: '#B8862E', ink: '#3A1230', muted: '#8A5A75', mint: '#2F8F6F', mintSoft: '#DDF1E8', line: '#F2C9D8'
};
const icon = (n, s = 22, c = 'currentColor', sw = 2) => L.icon(n, s, c, sw);

// ---- Backgrounds ---------------------------------------------------------------------------------
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")}")`;
const grain = (o = 0.07) => `<div class="abs" style="inset:0;background:${GRAIN};opacity:${o};mix-blend-mode:overlay;z-index:40;pointer-events:none"></div>`;
const STAR = (x, y, s, c = P.gold, o = 1, z = 3) => `<svg class="abs" style="left:${x}px;top:${y}px;opacity:${o};z-index:${z}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10z" fill="${c}"/></svg>`;
const stars = (list, c = P.gold) => list.map(([x, y, s, o]) => STAR(x, y, s, c, o == null ? 1 : o)).join('');
// Floating chart shapes behind everything: donut rings, bar charts, coins, a dotted path.
function decor(k, dk) {
  const c1 = dk ? 'rgba(242,184,205,.13)' : 'rgba(178,75,121,.10)', c2 = dk ? 'rgba(226,185,121,.16)' : 'rgba(184,134,46,.13)';
  const donut = (x, y, d, c, pct) => `<svg class="abs" style="left:${x}px;top:${y}px;z-index:1" width="${d}" height="${d}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="16"/>
    <circle cx="50" cy="50" r="38" fill="none" stroke="${c2}" stroke-width="16" stroke-dasharray="${pct * 2.39} 239" transform="rotate(-90 50 50)"/></svg>`;
  const bars = (x, y, w, c, rot = 0) => `<svg class="abs" style="left:${x}px;top:${y}px;z-index:1;transform:rotate(${rot}deg)" width="${w}" height="${w}" viewBox="0 0 100 100">
    ${[[8, 60], [30, 40], [52, 70], [74, 25]].map(([bx, by]) => `<rect x="${bx}" y="${by}" width="16" height="${92 - by}" rx="4" fill="${c}"/>`).join('')}<path d="M4 94h92" stroke="${c}" stroke-width="3"/></svg>`;
  const coin = (x, y, d) => `<svg class="abs" style="left:${x}px;top:${y}px;z-index:1" width="${d}" height="${d}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="${c2}" stroke-width="6"/>
    <text x="50" y="66" text-anchor="middle" font-family="Fraunces,serif" font-size="46" font-weight="600" fill="${c2}">$</text></svg>`;
  const path_ = (d) => `<svg class="abs" style="left:0;top:0;z-index:1" width="1500" height="1125"><path d="${d}" fill="none" stroke="${c1}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/></svg>`;
  return [
    donut(-70, 640, 260, c1, 70) + bars(1330, 120, 150, c1, -6) + coin(1360, 880, 90) + coin(60, 120, 60) + path_('M-20 980 C 300 900, 520 1080, 820 1010 S 1300 900, 1540 980'),
    donut(1290, 650, 280, c1, 45) + bars(-20, 140, 170, c1, 5) + coin(120, 920, 80) + coin(1380, 110, 64) + path_('M-20 120 C 300 40, 520 200, 820 110 S 1300 20, 1540 140'),
    donut(1250, -90, 300, c1, 60) + bars(30, 860, 160, c1, -4) + coin(1320, 940, 84) + coin(90, 150, 56) + path_('M-20 1060 C 360 980, 600 1120, 900 1040 S 1320 960, 1540 1040')
  ][k % 3];
}
function dark(k = 0) {
  const G = [
    ['640px 460px at 50% 70%,rgba(194,102,141,.40)', '720px 480px at 100% 100%,rgba(126,40,86,.8)', '640px 420px at 0% 0%,rgba(110,36,78,.75)'],
    ['700px 500px at 20% 80%,rgba(194,102,141,.38)', '760px 520px at 100% 0%,rgba(126,40,86,.85)', '520px 420px at 0% 0%,rgba(226,185,121,.18)'],
    ['800px 520px at 80% 60%,rgba(178,75,121,.42)', '620px 480px at 0% 100%,rgba(126,40,86,.8)', '520px 380px at 50% 0%,rgba(226,185,121,.16)']
  ][k % 3];
  return `<div class="abs" style="inset:0;z-index:0;background:radial-gradient(${G[0]},transparent 70%),radial-gradient(${G[1]},transparent 70%),radial-gradient(${G[2]},transparent 70%),linear-gradient(165deg,#43163A 0%,#2E0E27 55%,#220A1C 100%)"></div>` + decor(k, true);
}
function light(k = 0) {
  const B = [
    [['#F6C3D3', -220, -260, 820], ['#F9E2C2', 1080, 700, 760], ['#F2D0E6', 1040, -300, 560]],
    [['#F9E2C2', -240, -240, 740], ['#F6C3D3', 1060, 640, 780], ['#FBE9EF', 600, 900, 600]],
    [['#F2D0E6', 1020, -260, 760], ['#F6C3D3', -260, 700, 740], ['#F9E2C2', 420, 980, 520]]
  ][k % 3];
  return `<div class="abs" style="inset:0;z-index:0;background:${P.cream}"></div>` +
    B.map(([c, x, y, s]) => `<i class="abs" style="z-index:0;background:${c};left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;filter:blur(70px);opacity:.95"></i>`).join('') +
    `<div class="abs" style="inset:0;z-index:0;background-image:radial-gradient(rgba(90,31,67,.11) 1.4px, transparent 1.6px);background-size:26px 26px;-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.85),rgba(0,0,0,0) 62%)"></div>` + decor(k, false);
}

// ---- Type ----------------------------------------------------------------------------------------
// Headline block: kicker line, script word, serif line, sub. dk = on a dark background.
function head(y, script, serif, sub, o = {}) {
  const dk = !!o.dk, x = o.x == null ? 0 : o.x, w = o.w || W, al = o.align || 'center';
  const kick = o.kicker ? `<div style="display:flex;align-items:center;justify-content:${al === 'center' ? 'center' : 'flex-start'};gap:16px;font:700 16px Inter;letter-spacing:.32em;text-transform:uppercase;color:${dk ? P.gold : P.goldDeep}">
      ${al === 'center' ? `<i style="width:60px;height:1.5px;background:linear-gradient(90deg,transparent,${dk ? P.gold : P.goldDeep})"></i>` : ''}${o.kicker}<i style="width:60px;height:1.5px;background:linear-gradient(90deg,${dk ? P.gold : P.goldDeep},transparent)"></i></div>` : '';
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${al};z-index:10">${kick}
    ${script ? `<div class="script" style="font-size:${o.ss || 104}px;line-height:1;color:${dk ? P.pink : P.berry};margin-top:${o.kicker ? 2 : 0}px;${dk ? 'text-shadow:0 8px 30px rgba(0,0,0,.35)' : ''}">${script}</div>` : ''}
    <h1 style="font-size:${o.size || 76}px;letter-spacing:-2px;color:${dk ? P.cream : P.ink};margin-top:${script ? -12 : 6}px;${dk ? 'text-shadow:0 10px 40px rgba(0,0,0,.4)' : ''}">${serif}</h1>
    ${sub ? `<div style="font:600 ${o.subSize || 25}px/1.35 Inter;color:${dk ? '#F6D9E4' : P.muted};margin-top:14px;${al === 'center' ? 'margin-left:auto;margin-right:auto;' : ''}max-width:${o.subW || 1000}px">${sub}</div>` : ''}</div>`;
}
const brand = (dk = true, y = 1072) => `<div class="abs" style="left:0;top:${y}px;width:${W}px;text-align:center;font:600 21px Fraunces;color:${dk ? P.cream : P.ink};z-index:12">QuietWins<em style="color:${dk ? P.pink : P.berry}">Money</em>
  <span style="font:700 11.5px Inter;letter-spacing:.3em;color:${dk ? P.gold : P.goldDeep};margin-left:10px">· DEBT-FREE PAYOFF PLANNER ·</span></div>`;

// ---- Stickers (die-cut look: white border, soft shadow) ------------------------------------------
function sticker(x, y, txt, o = {}) {
  const bg = o.bg || P.berry, fg = o.fg || '#fff', s = o.size || 22, rot = o.rot == null ? -4 : o.rot;
  const em = o.emoji ? `<span style="font-family:'Noto Color Emoji';font-size:${s * 1.25}px;line-height:1">${o.emoji}</span>` : '';
  return `<div class="abs" style="left:${x}px;top:${y}px;z-index:${o.z || 14};transform:rotate(${rot}deg)">
    <div style="display:inline-flex;align-items:center;gap:${s * 0.45}px;padding:${s * 0.55}px ${s * 0.95}px;border-radius:${o.round ? '50%' : '999px'};background:${bg};color:${fg};
      font:800 ${s}px/1.05 Inter;letter-spacing:.02em;white-space:nowrap;border:${Math.max(4, s * 0.26)}px solid #fff;box-shadow:0 14px 26px -10px rgba(42,12,34,.55),0 2px 0 rgba(0,0,0,.05)">${em}${txt}</div></div>`;
}
// Round seal sticker.
function seal(x, y, d, top, big, bottom, o = {}) {
  const rot = o.rot == null ? 8 : o.rot, gold = o.gold !== false;
  const bg = gold ? 'radial-gradient(circle at 35% 30%,#F4D9A6,#E2B979 55%,#BF9150)' : `radial-gradient(circle at 35% 30%,#D873A0,${P.berry} 55%,#7E2E55)`;
  const fg = gold ? '#3A1230' : '#fff';
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;z-index:${o.z || 15};display:grid;place-items:center;text-align:center;transform:rotate(${rot}deg);
      background:${bg};box-shadow:0 18px 34px -12px rgba(0,0,0,.55),inset 0 0 0 ${d * 0.04}px rgba(255,255,255,.28);border:${d * 0.035}px solid #fff">
    <div style="position:absolute;inset:${d * 0.08}px;border-radius:50%;border:1.5px dashed ${gold ? 'rgba(58,18,48,.45)' : 'rgba(255,255,255,.6)'}"></div>
    <div style="font:800 ${d * 0.075}px/1.25 Inter;letter-spacing:.18em;text-transform:uppercase;color:${fg}">${top}
      <div style="font:600 italic ${d * 0.2}px/1.02 Fraunces;letter-spacing:-.01em;text-transform:none;margin:${d * 0.02}px 0">${big}</div>${bottom}</div></div>`;
}
const confetti = (x0, y0, w, h, n = 40, seed = 3) => {
  let s = seed, out = '';
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cols = [P.pink, P.gold, P.berry, '#FFFFFF', '#F6C3D3', P.mint];
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * w, y = y0 + rnd() * h, c = cols[i % cols.length], r = rnd() * 180, sz = 8 + rnd() * 12;
    out += i % 3 === 0 ? `<i class="abs" style="left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${c};z-index:13;opacity:.9"></i>`
      : `<i class="abs" style="left:${x}px;top:${y}px;width:${sz * 0.5}px;height:${sz * 1.4}px;border-radius:2px;background:${c};transform:rotate(${r}deg);z-index:13;opacity:.9"></i>`;
  }
  return out;
};

// ---- Devices (plum bezels, rose-gold base) -------------------------------------------------------
const SHINE = '<div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 34%);pointer-events:none"></div>';
const floorShadow = (x, y, w, z, dk = true) => `<div class="abs" style="left:${x + w * 0.05}px;top:${y}px;width:${w * 0.9}px;height:${w * 0.09}px;border-radius:50%;background:radial-gradient(closest-side,${dk ? 'rgba(10,2,8,.8)' : 'rgba(90,31,67,.35)'},transparent);filter:blur(12px);z-index:${z - 1}"></div>`;
// inner(sw, sh) -> screen html
function laptop(x, y, w, inner, o = {}) {
  const sh = w * 0.625, bz = w * 0.022, z = o.z || 4;
  return floorShadow(x - w * 0.03, y + sh + w * 0.01, w * 1.06, z, o.dk !== false) + `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * 0.03}px ${w * 0.03}px 6px 6px;background:linear-gradient(160deg,#2A2228,#0E0A0D);box-shadow:0 0 0 2.5px #E7C3BC inset">
      <div style="position:absolute;left:${bz}px;top:${bz}px;width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:6px;overflow:hidden;background:#fff">${inner(w - bz * 2, sh - bz * 2)}${SHINE}</div></div>
    <div style="position:relative;margin-left:${-w * 0.07}px;width:${w * 1.14}px;height:${w * 0.032}px;border-radius:0 0 ${w * 0.04}px ${w * 0.04}px;background:linear-gradient(180deg,#F8E3DE,#E0B9B2 55%,#B88E88)">
      <div style="position:absolute;left:${w * 0.49}px;top:0;width:${w * 0.16}px;height:${w * 0.011}px;border-radius:0 0 8px 8px;background:#C99C95"></div></div></div>`;
}
function tablet(x, y, w, inner, o = {}) {
  const bz = w * 0.032, sw = w - bz * 2, sh = sw * (o.portrait ? 1.34 : 0.75), z = o.z || 4;
  return (o.rot ? '' : floorShadow(x, y + sh + bz * 2 - w * 0.02, w, z, o.dk !== false)) + `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${sh + bz * 2}px;z-index:${z};transform:rotate(${o.rot || 0}deg);border-radius:${w * 0.045}px;
      background:linear-gradient(150deg,#55474F,#1C1519 28%,#120D10 64%,#43363E);box-shadow:0 0 0 2.5px #E7C3BC inset,0 50px 70px -36px rgba(0,0,0,.9)">
    <div style="position:absolute;left:${bz}px;top:${bz}px;width:${sw}px;height:${sh}px;border-radius:${w * 0.018}px;overflow:hidden;background:#fff">${inner(sw, sh)}${SHINE}</div></div>`;
}
function phone(x, y, w, inner, o = {}) {
  const bz = w * 0.05, sw = w - bz * 2, sh = sw * 2.05, z = o.z || 7;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${sh + bz * 2}px;z-index:${z};transform:rotate(${o.rot || 0}deg);border-radius:${w * 0.16}px;
      background:linear-gradient(150deg,#5A4B54,#1A1418 30%,#110C0F 70%,#4A3B44);box-shadow:0 0 0 2px #E7C3BC inset,0 40px 60px -24px rgba(0,0,0,.85)">
    <div style="position:absolute;left:${bz}px;top:${bz}px;width:${sw}px;height:${sh}px;border-radius:${w * 0.12}px;overflow:hidden;background:${o.bg || P.cream}">${inner(sw, sh)}${SHINE}</div>
    <div style="position:absolute;left:${w / 2 - w * 0.14}px;top:${bz + 7}px;width:${w * 0.28}px;height:${w * 0.075}px;border-radius:99px;background:#0B080A;z-index:3"></div></div>`;
}
// Screen fillers
const fit = (k, r) => (sw, sh) => crop(k, r, 0, 0, sw, { z: 1 }).html;            // region scaled to the screen width
const fitH = (k, r, bg) => (sw, sh) => {                                         // region scaled to fit, centred
  const s = Math.min(sw / r.w, sh / r.h), w = r.w * s;
  return `<div class="abs" style="inset:0;background:${bg || '#fff'}"></div>` + crop(k, r, (sw - w) / 2, (sh - r.h * s) / 2, w, { z: 1 }).html;
};
// Generic green spreadsheet icon (our own drawing, not a product logo).
const gridIcon = (d, bg = '#1E8E5A') => `<svg width="${d}" height="${d}" viewBox="0 0 40 40" style="flex:none;display:block"><rect x="2" y="2" width="36" height="36" rx="9" fill="${bg}"/>
  <rect x="9" y="10" width="22" height="20" rx="2.5" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M9 17h22M9 23.5h22M17 10v20" stroke="#fff" stroke-width="2.6"/></svg>`;
// "Google Sheets" die-cut sticker. o.sub = small second line.
function gsSticker(x, y, o = {}) {
  const s = o.size || 1, rot = o.rot == null ? -5 : o.rot;
  return `<div class="abs" style="left:${x}px;top:${y}px;z-index:${o.z || 18};transform:rotate(${rot}deg)">
    <div style="display:inline-flex;align-items:center;gap:${12 * s}px;padding:${10 * s}px ${20 * s}px ${10 * s}px ${12 * s}px;border-radius:${20 * s}px;background:#fff;border:${6 * s}px solid #fff;
      box-shadow:0 0 0 ${2 * s}px rgba(30,142,90,.25),0 18px 32px -12px rgba(42,12,34,.55)">${gridIcon(46 * s)}
      <div style="text-align:left"><div style="font:800 ${21 * s}px/1.05 Inter;color:#1F3D2E;white-space:nowrap">Google Sheets</div>
      <div style="font:700 ${12.5 * s}px/1.3 Inter;letter-spacing:.12em;text-transform:uppercase;color:#1E8E5A;margin-top:${3 * s}px;white-space:nowrap">${o.sub || 'Template · ready to use'}</div></div></div></div>`;
}
// Small round "works in" chips row: Sheets / Excel / Numbers.
const appChips = (x, y, dk = true) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:17;display:flex;gap:10px">${[['#1E8E5A', 'Google Sheets'], ['#1D6F42', 'Excel'], ['#2E9E47', 'Numbers']]
  .map(([c, t]) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:7px 14px 7px 8px;border-radius:99px;background:${dk ? 'rgba(255,255,255,.95)' : '#fff'};border:1.5px solid ${P.line};font:800 15px Inter;color:${P.ink};box-shadow:0 10px 22px -12px rgba(42,12,34,.5)">${gridIcon(24, c)}${t}</span>`).join('')}</div>`;
// Corner ribbon banner. side: 'right' | 'left'.
const ribbon = (txt, side = 'right', bg = P.gold, fg = P.ink) => `<div class="abs" style="${side}:-74px;top:46px;width:330px;transform:rotate(${side === 'right' ? 45 : -45}deg);z-index:30;
  background:${bg};color:${fg};text-align:center;padding:12px 0;font:800 16px Inter;letter-spacing:.2em;text-transform:uppercase;box-shadow:0 10px 24px -8px rgba(0,0,0,.45);border-top:2px dashed rgba(255,255,255,.55);border-bottom:2px dashed rgba(255,255,255,.55)">${txt}</div>`;
// Wide banner strip (top of the photo).
const topBanner = (txt, dk = true) => `<div class="abs" style="left:0;top:0;width:1500px;height:40px;z-index:29;background:${dk ? P.gold : P.plum};color:${dk ? P.ink : P.cream};display:flex;align-items:center;justify-content:center;gap:22px;font:800 14px Inter;letter-spacing:.26em;text-transform:uppercase">${txt}</div>`;

// A spreadsheet app window around a shot: title bar, menus, toolbar, formula bar, sheet tabs.
// Generic drawing (no product logo). Content = region r of shot k, scaled to the window width.
const SHEET_TABS = ['Start Here', 'My Debts', 'Dashboard', 'Compare', 'Payment Tracker', 'Snowball', 'Avalanche', 'Credit Score'];
const WIN_CHROME = 92, WIN_TABS = 32;   // in units of window-width / 1000
function win(k, r, tab = 'Dashboard', content) {
  return (sw, sh) => {
    const s = sw / 1000, nk = k[0] === 'n';
    const pillB = (w) => `<i style="display:inline-block;width:${w * s}px;height:${12 * s}px;border-radius:${6 * s}px;background:#E4E7EB;margin-right:${8 * s}px"></i>`;
    const tabs = SHEET_TABS.map((n) => n === tab
      ? `<span style="padding:0 ${14 * s}px;display:inline-flex;align-items:center;background:#fff;color:#1E8E5A;font-weight:800;border-radius:${6 * s}px ${6 * s}px 0 0;box-shadow:0 -1px 0 #DADCE0 inset;border-bottom:${3 * s}px solid #1E8E5A">${n}</span>`
      : `<span style="padding:0 ${11 * s}px;display:inline-flex;align-items:center;color:#5F6368">${n}</span>`).join('');
    const c = content ? { html: content(sw, WIN_CHROME * s, sh - (WIN_CHROME + WIN_TABS) * s) } : crop(k, r, 0, WIN_CHROME * s, sw, { z: 1 });
    return `<div class="abs" style="inset:0;background:${nk ? '#240A1C' : '#fff'}"></div>${c.html}
    <div class="abs" style="left:0;top:0;width:${sw}px;height:${WIN_CHROME * s}px;background:#F9FBFD;z-index:3;font-family:Inter;border-bottom:1px solid #DADCE0">
      <div style="height:${38 * s}px;display:flex;align-items:center;gap:${10 * s}px;padding:0 ${14 * s}px">${gridIcon(26 * s)}
        <b style="font-size:${15 * s}px;font-weight:600;color:#202124;white-space:nowrap">Debt-Free Payoff Planner</b>
        <span style="font-size:${12 * s}px;color:#80868B">☆</span><span style="font-size:${11 * s}px;color:#80868B;white-space:nowrap">Saved to Drive</span>
        <span style="margin-left:auto;display:flex;gap:${8 * s}px;align-items:center"><span style="padding:${5 * s}px ${14 * s}px;border-radius:${14 * s}px;background:#C2E7D4;color:#0B5132;font-size:${12 * s}px;font-weight:700">Share</span>
        <i style="width:${24 * s}px;height:${24 * s}px;border-radius:50%;background:${P.berry}"></i></span></div>
      <div style="height:${22 * s}px;display:flex;align-items:center;gap:${15 * s}px;padding:0 ${48 * s}px;font-size:${11.5 * s}px;color:#3C4043;white-space:nowrap">
        <span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Data</span><span>Tools</span><span>Extensions</span><span>Help</span></div>
      <div style="height:${30 * s}px;display:flex;align-items:center;padding:0 ${14 * s}px;margin:0 ${10 * s}px;border-radius:${15 * s}px;background:#EDF2FA">${pillB(22)}${pillB(22)}${pillB(40)}${pillB(60)}${pillB(28)}${pillB(28)}${pillB(50)}${pillB(34)}${pillB(70)}</div></div>
    <div class="abs" style="left:0;bottom:0;width:${sw}px;height:${WIN_TABS * s}px;z-index:3;background:#F1F3F4;border-top:1px solid #DADCE0;display:flex;align-items:stretch;gap:${2 * s}px;padding:0 ${10 * s}px;font:600 ${11.5 * s}px Inter;white-space:nowrap;overflow:hidden">
      <span style="display:inline-flex;align-items:center;padding:0 ${8 * s}px;color:#5F6368;font-size:${17 * s}px">+</span><span style="display:inline-flex;align-items:center;padding:0 ${8 * s}px;color:#5F6368;font-size:${14 * s}px">≡</span>${tabs}</div>`;
  };
}

// Stack of crops on a phone (scroll view).
const stack = (k, pieces, bg) => (sw, sh) => {
  let y = sw * 0.16, out = `<div class="abs" style="inset:0;background:${bg}"></div>`;
  for (const r of pieces) { const c = crop(k, r, sw * 0.03, y, sw * 0.94, { z: 1, radius: 8 }); out += c.html; y += c.h + sw * 0.03; }
  return out;
};

// A floating "paper" card holding a crop.
function card(k, r, x, y, w, o = {}) {
  const pad = o.pad == null ? 10 : o.pad, c = crop(k, r, pad, pad, w - 2 * pad, { z: 1, radius: 10 });
  const nk = k[0] === 'n';
  return { h: c.h + 2 * pad, html: `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${c.h + 2 * pad}px;z-index:${o.z || 6};transform:rotate(${o.rot || 0}deg)">
    <div style="position:absolute;inset:0;border-radius:18px;background:${nk ? '#33112A' : '#fff'};border:1.5px solid ${nk ? 'rgba(255,255,255,.14)' : P.line};overflow:hidden;
      box-shadow:${o.shadow || '0 50px 90px -30px rgba(42,12,34,.55),0 12px 24px -12px rgba(42,12,34,.25)'}">${c.html}</div></div>`, map: (q) => { const m = c.map(q); return { x: m.x + x, y: m.y + y, w: m.w, h: m.h }; } };
}
const label = (x, y, txt, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;z-index:16;transform:rotate(${o.rot || 0}deg);display:inline-flex;align-items:center;gap:10px;padding:10px 18px 10px 12px;border-radius:99px;background:${o.bg || P.night};color:#fff;font:700 18px Inter;box-shadow:0 14px 28px -12px rgba(42,12,34,.6)">
  <span style="width:30px;height:30px;border-radius:50%;background:${o.dot || P.gold};color:${P.ink};display:grid;place-items:center;font:800 15px Inter">${o.n || '✦'}</span>${txt}</div>`;
const hand = (x, y, w, txt, o = {}) => `<div class="hand" style="left:${x}px;top:${y}px;width:${w}px;z-index:16;font-size:${o.size || 38}px;color:${o.col || P.berry};text-align:${o.align || 'left'};transform:rotate(${o.rot || -3}deg)">${txt}</div>`;
const arrow = (x1, y1, x2, y2, bend = 0.25, col = P.berry) => L.arrow(x1, y1, x2, y2, bend, col, 15, W, H);
const glow = (q, col = P.gold, pad = 6, rad = 12) => L.glow(q, col, pad, rad, 12);
const pill = (t, dk = true) => `<span style="padding:12px 22px;border-radius:99px;background:${dk ? 'rgba(42,12,34,.72)' : '#fff'};box-shadow:inset 0 0 0 1.4px ${dk ? P.gold : P.line}${dk ? '' : ',0 10px 24px -14px rgba(42,12,34,.35)'};font:800 15.5px Inter;letter-spacing:.12em;text-transform:uppercase;color:${dk ? P.cream : P.ink};white-space:nowrap"><span style="color:${dk ? P.gold : P.goldDeep}">✦</span>&nbsp; ${t}</span>`;
const pills = (y, list, dk = true) => `<div class="abs" style="left:0;width:${W}px;top:${y}px;display:flex;justify-content:center;gap:14px;z-index:12">${list.map((t) => pill(t, dk)).join('')}</div>`;
const featureBox = (x, y, w, ic, t, d, o = {}) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;display:grid;grid-template-columns:58px 1fr;gap:16px;align-items:center;padding:18px 20px;border-radius:22px;
  ${o.dk ? 'background:rgba(255,255,255,.07);border:1.5px solid rgba(226,185,121,.35)' : `background:#fff;border:1.5px solid ${P.line};box-shadow:0 22px 44px -20px rgba(42,12,34,.3)`}">
  <span style="width:58px;height:58px;border-radius:18px;display:grid;place-items:center;background:${o.dk ? 'rgba(226,185,121,.16)' : P.blush};font-family:'Noto Color Emoji';font-size:30px">${ic}</span>
  <div><b style="display:block;font:700 22px/1.2 Inter;color:${o.dk ? P.cream : P.ink}">${t}</b><span style="display:block;font:500 16.5px/1.35 Inter;color:${o.dk ? '#E6C3D3' : P.muted};margin-top:3px">${d}</span></div></div>`;

// ---- Named crops (shot px, 300 dpi). Dashboard is 2224 px wide. ---------------------------------
const X = {
  dTop: R(0, 0, 2224, 1390), dHead: R(0, 0, 2224, 410), dKpi: R(26, 186, 2172, 222), dMiles: R(26, 400, 2172, 160),
  dDonut1: R(30, 575, 680, 735), dDonut2: R(705, 575, 690, 735), dLine: R(1395, 575, 815, 735), dCharts: R(26, 575, 2190, 735),
  dCards: R(26, 1340, 2172, 1050), dCards2: R(26, 1340, 2172, 700), dCard1: R(40, 1385, 440, 330), dMonth: R(26, 2395, 2172, 700),
  dAll: R(0, 0, 2224, 3166), dMid: R(0, 380, 2224, 1700),
  cCards: R(0, 170, 2425, 540), cCharts: R(0, 690, 2425, 900), cLine: R(20, 690, 1260, 900), cBar: R(1290, 690, 820, 900), cGuide: R(0, 1600, 2425, 620), cTop: R(0, 0, 2425, 1590),
  mTable: R(0, 140, 2427, 690), mSettings: R(0, 860, 2427, 420), mAll: R(0, 0, 2427, 1633), mTableLeft: R(0, 140, 1480, 720),
  sTop: R(0, 0, 2425, 1190), sAll: R(0, 0, 2425, 2833),
  tAll: R(0, 0, 2418, 1918), tTop: R(0, 0, 2418, 1150)
};

// ---- The photos ----------------------------------------------------------------------------------
const PHOTOS = [
  // 01 · Cover (same look as the shop thumbnails, richer)
  ['01-cover', () => dark(0) +
    topBanner('✦ Instant download &nbsp;·&nbsp; Google Sheets &nbsp;·&nbsp; Excel &nbsp;·&nbsp; Numbers ✦') +
    head(54, 'Debt-Free', 'Payoff Planner', '', { dk: true, ss: 112, size: 84 }) +
    laptop(285, 300, 930, win('s-dashboard', R(0, 0, 2224, 1340))) +
    phone(1065, 590, 180, stack('n-dashboard', [X.dKpi, X.dDonut1, X.dCard1], P.night2), { rot: 6, bg: P.night2, z: 9 }) +
    gsSticker(205, 262, { rot: -6, size: 0.95, sub: 'Spreadsheet template' }) +
    seal(1120, 150, 150, 'Instant', 'Download', '✦ ✦ ✦') +
    sticker(205, 455, 'Debt-free date', { emoji: '🎉', bg: P.gold, fg: P.ink, rot: -7, size: 18 }) +
    sticker(215, 900, '4 payoff methods', { emoji: '❄️', bg: P.berry, rot: 5, size: 18 }) +
    sticker(1080, 470, 'Donut charts', { emoji: '🍩', bg: P.mint, rot: 6, size: 18, z: 16 }) +
    brand() + stars([[1180, 110, 18], [330, 120, 16, 0.9], [1430, 560, 14, 0.8], [140, 470, 12, 0.7]]) + grain()],

  // 02 · Debt-free date + KPI cards
  ['02-debt-free-date', () => {
    const k = card('s-dashboard', X.dKpi, 80, 470, 1340);
    return light(0) + head(70, 'Know the month', 'you’ll be debt-free.', 'Type your debts once. The planner works out the date, the interest and how far you’ve come.', { kicker: 'Your dashboard', ss: 96, size: 74 }) +
      k.html + glow(k.map({ x: 26, y: 186, w: 430, h: 222 }), P.gold, 4, 14) +
      sticker(96, 400, 'Apr 2030', { emoji: '🎉', bg: P.berry, rot: -6, size: 30 }) +
      sticker(640, 418, '26% paid off', { emoji: '💪', bg: P.mint, rot: 3, size: 22 }) +
      sticker(1060, 410, 'saves $5,995', { emoji: '💰', bg: P.gold, fg: P.ink, rot: -3, size: 22 }) +
      `<div class="abs" style="left:80px;top:${470 + k.h + 60}px;width:1340px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;z-index:9">` +
      [['📅', 'Debt-free date', 'The exact month, in big letters'], ['📉', 'Debt left', 'Out of what you started with'], ['⭐', 'Paid off so far', 'Every dollar counts']]
        .map(([e, t, d]) => featureBox(0, 0, 430, e, t, d).replace('class="abs" style="left:0px;top:0px;', 'style="position:relative;')).join('') + '</div>' +
      hand(1100, 960, 340, 'it updates by itself ✦', { rot: -4 }) + brand(false) + grain(0.04);
  }],

  // 03 · Whole dashboard on a laptop with callouts
  ['03-dashboard', () => {
    const lx = 330, ly = 300, lw = 840, bz = lw * 0.022, sw = lw - bz * 2, s = sw / X.dTop.w, top = WIN_CHROME * sw / 1000;
    const at = (q) => ({ x: lx + bz + q.x * s, y: ly + bz + top + q.y * s, w: q.w * s, h: q.h * s });
    return dark(1) + head(46, '', 'Your whole plan, <em style="color:' + P.pink + '">one page.</em>', 'Cards, donuts, a debt-left chart and milestone stickers that light up.', { dk: true, kicker: 'Debt-free dashboard', size: 70 }) +
      laptop(lx, ly, lw, win('s-dashboard', X.dTop)) + gsSticker(1150, 250, { rot: 6, size: 0.9 }) +
      label(60, 380, '5 big number cards', { n: 1 }) + arrow(260, 430, at({ x: 200, y: 290 }).x, at({ x: 200, y: 290 }).y, 0.2, P.gold) +
      label(60, 560, 'Milestone stickers', { n: 2 }) + arrow(250, 610, at({ x: 300, y: 480 }).x, at({ x: 300, y: 480 }).y, -0.2, P.gold) +
      label(60, 760, '2 donut charts', { n: 3 }) + arrow(230, 790, at({ x: 380, y: 950 }).x, at({ x: 380, y: 950 }).y, -0.25, P.gold) +
      label(1220, 520, 'Debt left, month by month', { n: 4 }) + arrow(1290, 580, at({ x: 1900, y: 900 }).x, at({ x: 1900, y: 900 }).y, 0.25, P.gold) +
      label(1240, 760, 'A card for every debt', { n: 5 }) + arrow(1300, 815, at({ x: 1700, y: 1330 }).x, at({ x: 1700, y: 1330 }).y, -0.3, P.gold) +
      pills(985, ['Updates by itself', 'Nothing to set up', 'Example data inside']) + brand() + stars([[1280, 200, 20], [190, 150, 14, 0.8]]) + grain();
  }],

  // 04 · Charts: donuts + line
  ['04-charts', () => {
    const a = card('s-dashboard', X.dDonut1, 70, 330, 420, { rot: -3 }), b = card('s-dashboard', X.dDonut2, 520, 360, 420, { rot: 2 }), c = card('s-dashboard', X.dLine, 970, 330, 470, { rot: 3 });
    return light(1) + head(60, 'Watch it shrink', 'Charts that fill in by themselves.', '', { kicker: 'Donuts · line chart', ss: 100, size: 66 }) +
      a.html + b.html + c.html +
      sticker(90, 300, 'Paid vs left', { bg: P.plum, rot: -6, size: 20 }) + sticker(560, 330, 'Debt vs interest', { bg: P.berry, rot: 3, size: 20 }) + sticker(1010, 300, 'Your plan vs minimums', { bg: P.goldDeep, rot: 4, size: 20 }) +
      sticker(320, 800, '26% gone!', { emoji: '🎉', bg: P.mint, rot: -8, size: 26 }) + sticker(1110, 820, '6 years sooner', { emoji: '⏰', bg: P.berry, rot: -4, size: 26 }) +
      `<div class="abs" style="left:0;top:930px;width:${W}px;text-align:center;font:600 24px Inter;color:${P.muted};z-index:9">See your progress at a glance, every time you open it.</div>` +
      brand(false) + grain(0.04);
  }],

  // 05 · Debt cards
  ['05-debt-cards', () => {
    const c = card('s-dashboard', X.dCards2, 70, 300, 1080);
    const one = card('s-dashboard', X.dCard1, 1060, 560, 400, { rot: 5, z: 9 });
    return dark(2) + head(46, 'A card for', 'every single debt.', 'Paid-off date, progress bar, what’s left, and a sticker when it’s gone.', { dk: true, kicker: 'Up to 15 debts', ss: 96, size: 68 }) +
      c.html + one.html +
      sticker(1180, 500, 'FOCUS DEBT', { emoji: '⭐', bg: P.gold, fg: P.ink, rot: 6, size: 22 }) +
      sticker(860, 930, 'PAID OFF', { emoji: '🎉', bg: P.mint, rot: -6, size: 26 }) +
      sticker(120, 950, 'card use 56%', { emoji: '💳', bg: P.berry, rot: -3, size: 22 }) +
      sticker(480, 960, 'progress bars ■■■□', { bg: P.plum, rot: 3, size: 20 }) +
      brand() + confetti(820, 860, 380, 140, 22) + grain();
  }],

  // 06 · Milestones stickers
  ['06-milestones', () => {
    const m = card('s-dashboard', X.dMiles, 110, 430, 1280);
    const big = [['🌱', '25% done', P.mint], ['💪', 'Halfway!', P.berry], ['🔥', '75% done', P.goldDeep], ['🎉', 'Debt-free!', P.plum]];
    return light(2) + head(60, 'Celebrate', 'every win along the way.', 'Milestone stickers light up by themselves as you pay. Small wins keep busy brains going.', { kicker: 'ADHD-friendly motivation', ss: 110, size: 66 }) +
      m.html + glow(m.map({ x: 26, y: 400, w: 434, h: 160 }), P.gold, 3, 10) +
      big.map(([e, t, c], i) => sticker(150 + i * 320, 680 + (i % 2) * 40, t, { emoji: e, bg: c, rot: [-6, 4, -3, 6][i], size: 30 })).join('') +
      sticker(560, 880, 'First debt gone', { emoji: '⭐', bg: P.gold, fg: P.ink, rot: -2, size: 26 }) +
      confetti(60, 620, 1380, 380, 46, 7) + brand(false) + grain(0.04);
  }],

  // 07 · This month: pay these (+ ticks)
  ['07-this-month', () => {
    const c = card('a-dashboard', R(26, 2395, 2172, 470), 70, 300, 960);
    return dark(1) + head(60, '', 'This month: <em style="color:' + P.pink + '">pay these.</em>', '', { dk: true, kicker: 'No thinking needed', size: 66, x: 70, w: 900, align: 'left' }) +
      c.html +
      phone(1080, 220, 300, stack('a-dashboard', [R(26, 2395, 1300, 560), X.dCard1], P.cream), { rot: 4 }) +
      sticker(760, 260, 'Tick ✓ as you pay', { bg: P.mint, rot: 4, size: 22 }) +
      sticker(760, 640, 'extra goes here', { emoji: '⭐', bg: P.gold, fg: P.ink, rot: -4, size: 22 }) +
      featureBox(70, 760, 460, '🧾', 'Exact amounts', 'Minimum + extra, for each debt', { dk: true }) +
      featureBox(560, 760, 460, '✅', 'Paid? ✓', 'Rows turn green when ticked', { dk: true }) +
      brand() + stars([[1400, 120, 18], [1000, 160, 12, 0.7]]) + grain();
  }],

  // 08 · 4 methods
  ['08-four-methods', () => {
    const M = [['❄️', 'Snowball', 'Smallest balance first', 'Quick wins keep you going', P.plum], ['⛰️', 'Avalanche', 'Highest interest first', 'Usually the least interest', P.berry],
      ['💳', 'Credit Score', 'Fullest card first', 'Brings card use down fast', '#C9748F'], ['✏️', 'Custom', 'Your own order', 'You decide what matters', P.goldDeep]];
    return light(0) + head(60, 'Pick your way', '4 payoff methods, built in.', 'Switch with one dropdown. Everything recalculates in a second.', { kicker: 'Snowball · Avalanche · Credit Score · Custom', ss: 100, size: 66 }) +
      M.map(([e, t, a, b, c], i) => `<div class="abs" style="left:${80 + i * 345}px;top:${400 + (i % 2) * 24}px;width:320px;height:420px;border-radius:30px;background:#fff;border:1.5px solid ${P.line};box-shadow:0 40px 70px -30px rgba(42,12,34,.45);overflow:hidden;z-index:8;transform:rotate(${[-2, 1.5, -1, 2][i]}deg)">
        <div style="height:150px;background:${c};display:grid;place-items:center;position:relative">
          <span style="font-family:'Noto Color Emoji';font-size:74px">${e}</span>
          <span style="position:absolute;bottom:-22px;left:50%;transform:translateX(-50%);background:#fff;border:3px solid ${c};border-radius:99px;padding:6px 18px;font:800 15px Inter;letter-spacing:.16em;color:${c};text-transform:uppercase">Method ${i + 1}</span></div>
        <div style="padding:40px 26px 0;text-align:center"><b style="display:block;font:600 38px/1.05 Fraunces;color:${P.ink}">${t}</b>
          <div style="font:700 19px/1.35 Inter;color:${P.ink};margin-top:14px">${a}</div><div style="font:500 17px/1.35 Inter;color:${P.muted};margin-top:8px">${b}</div></div></div>`).join('') +
      sticker(560, 870, '+ Minimums only, to see what you save', { bg: P.plum, rot: -2, size: 21 }) + brand(false) + grain(0.04);
  }],

  // 09 · Compare
  ['09-compare', () => {
    const top = card('v-compare', X.cCards, 150, 280, 1200), line = card('s-compare', X.cLine, 110, 300 + top.h + 24, 640, { rot: -1.5 }), bar = card('s-compare', X.cBar, 800, 300 + top.h + 24, 440, { rot: 2 });
    return dark(0) + head(40, 'Compare', 'Which way saves the most?', '', { dk: true, kicker: 'Side by side', ss: 92, size: 62 }) +
      top.html + line.html + bar.html +
      sticker(560, 248, 'Avalanche picked: highlighted in gold', { emoji: '✨', bg: P.gold, fg: P.ink, rot: -2, size: 19 }) +
      sticker(1140, 880, 'saves $6,126', { emoji: '💰', bg: P.mint, rot: -5, size: 26 }) + grain();
  }],

  // 10 · Which method is right for you
  ['10-which-method', () => {
    const g = card('s-compare', X.cGuide, 90, 360, 1320);
    return light(1) + head(60, 'Not sure?', 'Which method is right for you.', 'A friendly guide inside: pick it if…, the good, and what to keep in mind.', { kicker: 'Built-in guide', ss: 100, size: 64 }) +
      g.html + sticker(1120, 320, 'Plain English', { emoji: '💬', bg: P.berry, rot: 5, size: 22 }) +
      sticker(120, 330, 'No finance words', { emoji: '🧠', bg: P.plum, rot: -5, size: 22 }) +
      hand(980, 900, 440, 'pick one, switch any time', { rot: -3 }) + brand(false) + grain(0.04);
  }],

  // 11 · My Debts (type once)
  ['11-my-debts', () => {
    const t = card('s-debts', X.mTable, 70, 300, 1360), st = card('s-debts', R(0, 875, 1600, 410), 70, 345 + t.h, 820, { rot: -1 });
    return dark(2) + head(46, '', 'Type in the <em style="color:' + P.pink + '">pink cells.</em> That’s it.', '', { dk: true, kicker: 'One tab to fill in', size: 64 }) +
      t.html + st.html + glow(t.map({ x: 98, y: 205, w: 1590, h: 345 }), P.pink, 4, 12) +
      featureBox(950, 360 + t.h, 480, '✍️', 'Name, balance, rate, minimum', 'Plus type and credit limit for cards', { dk: true }) +
      featureBox(950, 480 + t.h, 480, '🔢', 'Payoff order worked out', 'For all 4 methods, automatically', { dk: true }) +
      sticker(1110, 250, 'Example debts inside', { emoji: '👀', bg: P.gold, fg: P.ink, rot: 4, size: 20 }) + brand() + grain();
  }],

  // 12 · Payment tracker
  ['12-payment-tracker', () => {
    return light(2) + head(60, 'Tick it off', 'Month by month, for 30 years.', '', { kicker: 'Payment tracker', ss: 100, size: 64, x: 70, w: 640, align: 'left' }) +
      tablet(660, 230, 790, win('a-tracker', R(0, 0, 2418, 1650), 'Payment Tracker'), { dk: false }) +
      featureBox(70, 400, 540, '✅', 'Paid? ✓ every month', 'Ticked months turn green', {}) +
      featureBox(70, 530, 540, '📊', 'Progress bar ■■■□□', 'See the % gone, month by month', {}) +
      featureBox(70, 660, 540, '🎉', 'Payoff stickers', '“Visa card paid off” the month it happens', {}) +
      sticker(1080, 840, 'Phone plan paid off', { emoji: '🎉', bg: P.berry, rot: -4, size: 22 }) +
      sticker(150, 840, 'DEBT-FREE! You did it.', { emoji: '🏁', bg: P.mint, rot: 3, size: 24 }) + brand(false) + grain(0.04);
  }],

  // 13 · Night theme
  ['13-night-theme', () => dark(1) + head(46, 'Night', 'A dark mode, too.', 'Same planner, easy on the eyes at night.', { dk: true, kicker: 'Theme 2 of 2', ss: 110, size: 66 }) +
    laptop(300, 380, 820, win('n-dashboard', X.dTop)) +
    phone(1140, 420, 210, stack('n-dashboard', [X.dKpi, X.dDonut1, X.dCard1], P.night2), { rot: 5, bg: P.night2 }) +
    sticker(120, 480, 'Night', { emoji: '🌙', bg: P.night, rot: -6, size: 26 }) + pills(985, ['Same features', 'Same charts', 'Pick your mood']) + brand() +
    stars([[1260, 200, 22], [200, 260, 14, 0.8], [1100, 330, 12, 0.7]]) + grain()],

  // 14 · Blush vs Night
  ['14-two-themes', () => {
    const a = card('s-dashboard', X.dMid, 80, 300, 640, { rot: -2 }), b = card('n-dashboard', X.dMid, 780, 300, 640, { rot: 2 });
    return light(0) + head(50, '', 'Two themes in one download.', '', { kicker: 'Blush &amp; Night', size: 64 }) +
      a.html + b.html + sticker(300, 250, 'Blush', { emoji: '🌸', bg: P.berry, rot: -5, size: 26 }) + sticker(1000, 250, 'Night', { emoji: '🌙', bg: P.night, rot: 5, size: 26 }) + grain(0.04);
  }],

  // 15 · Works everywhere
  ['15-devices', () => dark(0) + head(46, 'Anywhere', 'Laptop, tablet or phone.', 'Google Sheets (free), Microsoft Excel and Apple Numbers.', { dk: true, kicker: 'Works on every device', ss: 110, size: 64 }) +
    laptop(420, 420, 700, win('s-compare', X.cTop, 'Compare')) +
    tablet(70, 540, 430, fit('s-dashboard', X.dTop), { z: 5, rot: -4 }) +
    phone(1130, 470, 200, stack('s-dashboard', [X.dKpi, X.dDonut2, X.dCard1], P.cream), { rot: 5 }) +
    pills(985, ['Google Sheets', 'Excel', 'Numbers', 'Any currency']) + brand() + stars([[1300, 230, 20], [180, 210, 14, 0.8]]) + grain()],

  // 16 · What's inside (tabs)
  ['16-whats-inside', () => {
    const T = [['s-start', X.sTop, '📋', 'Start Here', '3 steps + method guide'], ['s-debts', X.mTable, '✍️', 'My Debts', 'The only tab you type in'], ['s-dashboard', X.dTop, '✨', 'Dashboard', 'Cards, donuts, stickers'],
      ['s-compare', X.cTop, '⚖️', 'Compare', '4 methods side by side'], ['a-tracker', X.tTop, '✅', 'Payment Tracker', '30 years, tick ✓ each month'], ['s-snowball', R(0, 0, 2446, 592), '🔒', '5 method tabs', 'The full math, locked']];
    return light(1) + head(48, '', 'What’s inside', '', { kicker: '10 tabs · 2 themes', size: 66 }) +
      T.map(([k, r, e, t, d], i) => {
        const x = 80 + (i % 3) * 450, y = 210 + Math.floor(i / 3) * 420;
        const c = crop(k, R(r.x, r.y, r.w, Math.min(r.h, r.w * 0.62)), 0, 0, 410, { z: 1 });
        return `<div class="abs" style="left:${x}px;top:${y}px;width:430px;padding:10px;border-radius:22px;background:#fff;border:1.5px solid ${P.line};box-shadow:0 30px 60px -28px rgba(42,12,34,.45);z-index:6">
          <div style="position:relative;width:410px;height:${Math.min(c.h, 254)}px;overflow:hidden;border-radius:12px;border:1px solid ${P.line}">${c.html}</div>
          <div style="display:flex;gap:12px;align-items:center;padding:12px 6px 4px"><span style="font-family:'Noto Color Emoji';font-size:28px">${e}</span>
            <div><b style="font:700 21px Inter;color:${P.ink};display:block">${t}</b><span style="font:500 15.5px Inter;color:${P.muted}">${d}</span></div></div></div>`;
      }).join('') + brand(false) + grain(0.04);
  }],

  // 17 · ADHD-friendly features
  ['17-adhd-friendly', () => dark(2) + head(46, 'Calm', 'Made for busy brains.', '', { dk: true, kicker: 'ADHD-friendly', ss: 110, size: 66 }) +
    featureBox(80, 330, 650, '🎨', 'Colour-coded', 'Pink = type here. Green = progress. Gold = wins.', { dk: true }) +
    featureBox(770, 330, 650, '🔒', 'Nothing breaks', 'Formula tabs are locked (no password)', { dk: true }) +
    featureBox(80, 470, 650, '⚡', 'One number to watch', 'Your debt-free date, front and centre', { dk: true }) +
    featureBox(770, 470, 650, '⭐', 'Small wins', 'Stickers and milestones keep you going', { dk: true }) +
    featureBox(80, 610, 650, '👀', 'Example first', 'See it working before you type a thing', { dk: true }) +
    featureBox(770, 610, 650, '🧾', 'This month, done', 'Exact amounts to pay, with a ✓ box', { dk: true }) +
    card('s-dashboard', X.dMiles, 230, 790, 1040, { rot: -1 }).html + brand() + grain()],

  // 18 · Instant download / how it works
  ['18-how-it-works', () => {
    const steps = [['1', 'Download', 'Unzip: 2 files, Blush and Night.'], ['2', 'Open', 'Upload to Google Drive, or open in Excel or Numbers.'], ['3', 'Type your debts', 'The dashboard fills in. Pick a method. Done.']];
    return light(0) + head(50, 'Instant download', 'Ready in 10 minutes.', '', { kicker: 'How it works', ss: 100, size: 66 }) +
      steps.map(([n, t, d], i) => `<div class="abs" style="left:${80 + i * 455}px;top:330px;width:430px;padding:30px 28px;border-radius:28px;background:#fff;border:1.5px solid ${P.line};box-shadow:0 30px 60px -28px rgba(42,12,34,.4);z-index:8">
        <div style="width:64px;height:64px;border-radius:50%;background:${[P.plum, P.berry, P.goldDeep][i]};color:#fff;display:grid;place-items:center;font:600 32px Fraunces;border:4px solid #fff;box-shadow:0 10px 24px rgba(90,31,67,.35)">${n}</div>
        <b style="display:block;font:600 34px Fraunces;color:${P.ink};margin-top:16px">${t}</b><div style="font:500 19px/1.4 Inter;color:${P.muted};margin-top:8px">${d}</div></div>`).join('') +
      `<div class="abs" style="left:80px;top:650px;width:1340px;display:flex;gap:18px;justify-content:center;z-index:8">${['✓ Google Sheets (free), Excel, Numbers', '✓ Pay once, no subscription', '✓ No bank login'].map((t) => `<span style="padding:14px 22px;border-radius:99px;background:${P.plum};color:#fff;font:700 19px Inter">${t}</span>`).join('')}</div>` +
      `<div class="abs" style="left:180px;top:770px;width:1140px;text-align:center;font:500 18px/1.5 Inter;color:${P.muted};z-index:8">Digital download, nothing is shipped. A planning tool, not financial advice.<br>Designed, planned and tested by us, built with the help of AI tools.</div>` +
      seal(1210, 860, 170, 'Instant', 'Download', '✦ ✦ ✦') + sticker(120, 900, 'Questions? Message us', { emoji: '💌', bg: P.berry, rot: -4, size: 22 }) + brand(false) + grain(0.04);
  }]
];

// ---- Render ---------------------------------------------------------------------------------------
const ADD = {
  '02': () => gsSticker(1150, 40, { rot: 5, size: 0.85 }) + ribbon('Auto-filled', 'left', P.berry, '#fff'),
  '03': () => '',
  '04': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Auto charts', 'right', P.berry, '#fff') + appChips(470, 1000, false),
  '05': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('15 debts', 'right'),
  '06': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('ADHD-friendly', 'right', P.plum, '#fff'),
  '07': () => gsSticker(1150, 40, { rot: 5, size: 0.85 }) + sticker(1000, 1000, 'Paid ✓', { bg: P.mint, rot: -6, size: 24 }),
  '08': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('4 methods', 'right') + appChips(470, 950, false),
  '09': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Side by side', 'right'),
  '10': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + appChips(470, 1000, false),
  '11': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Type once', 'right'),
  '12': () => gsSticker(1150, 30, { rot: 5, size: 0.8 }),
  '13': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Dark mode', 'right'),
  '14': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('2 themes', 'right', P.berry, '#fff') + appChips(470, 1000, false),
  '15': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Any device', 'right'),
  '16': () => gsSticker(1150, 40, { rot: 5, size: 0.85 }) + ribbon('10 tabs', 'left', P.berry, '#fff'),
  '17': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Busy brains', 'right'),
  '18': () => gsSticker(60, 40, { rot: -5, size: 0.85 }) + ribbon('Instant download', 'right', P.berry, '#fff')
};
const EXTRA_CSS = `.hand{font-family:Hand,cursive}.shot{position:absolute;overflow:hidden}.shot img{position:absolute;max-width:none;display:block}`;
async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  const tmp = path.join(__dirname, '.photo.html');
  for (const [name, fn] of PHOTOS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    fs.writeFileSync(tmp, K.page(W, H, fn() + (ADD[name.slice(0, 2)] || (() => ''))(), 0, EXTRA_CSS));
    await pg.goto('file://' + tmp);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(200);
    const png = path.join(OUT, name + '.png');
    await pg.screenshot({ path: png });
    require('child_process').execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').save('${png.replace('.png', '.jpg')}', quality=92, optimize=True)`]);
    fs.unlinkSync(png);
    console.log('  ', name + '.jpg');
  }
  fs.unlinkSync(tmp);
  await browser.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { win, gsSticker, appChips, ribbon, topBanner, gridIcon, X, W, H, P, PHOTOS, dark, light, head, sticker, seal, confetti, laptop, tablet, phone, fit, stack, card, brand, grain, stars, pills, featureBox };
