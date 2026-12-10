/*
 * delivery/desk-scene.js — a calm home-office desk, drawn in SVG and CSS (no photos):
 * blush wall with window light, oak desk with wood grain, and props (plant, notebooks,
 * mug with the QuietWinsMoney sprout, dried-grass vase). Used by the cover photo.
 */
'use strict';
const { LOGO } = require('./brand-kit.js');

// Wall + desk. deskY = where the desk top starts (the back edge).
function room(W, H, deskY) {
  return `
  <div class="abs" style="inset:0;background:linear-gradient(180deg,#F6E3E1 0%,#F3DCDA 45%,#EFD5D2 ${(deskY / H) * 100}%);z-index:0"></div>
  <div class="abs" style="left:-200px;top:-260px;width:1100px;height:${deskY + 300}px;background:linear-gradient(120deg,rgba(255,250,244,.85),rgba(255,250,244,0) 65%);filter:blur(30px);z-index:0"></div>
  ${[0, 1, 2].map((i) => `<div class="abs" style="left:${160 + i * 210}px;top:-120px;width:130px;height:${deskY + 160}px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));transform:skewX(-24deg);filter:blur(22px);z-index:0"></div>`).join('')}
  <svg class="abs" style="left:${W - 520}px;top:40px;z-index:0;filter:blur(9px);opacity:.16" width="480" height="${deskY - 40}" viewBox="0 0 480 ${deskY - 40}">
    ${leafyShadow(480, deskY - 40)}</svg>
  <div class="abs" style="left:0;right:0;top:${deskY - 70}px;height:70px;background:linear-gradient(180deg,rgba(120,70,70,0),rgba(120,70,70,.10));z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY}px;bottom:0;z-index:0;background:linear-gradient(180deg,#E9D3BD 0%,#E2C6AA 30%,#D8B898 100%)"></div>
  <svg class="abs" style="left:0;top:${deskY}px;z-index:0;opacity:.55;mix-blend-mode:multiply" width="${W}" height="${H - deskY}">
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0025 0.09" numOctaves="3" seed="7"/>
      <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .44  0 0 0 0 .30  0 0 0 1.4 -.45"/></filter>
    <rect width="100%" height="100%" filter="url(#grain)"/></svg>
  <div class="abs" style="left:0;right:0;top:${deskY}px;height:3px;background:rgba(255,248,240,.9);z-index:0"></div>
  <div class="abs" style="left:0;right:0;top:${deskY + 3}px;height:40px;background:linear-gradient(180deg,rgba(90,55,40,.14),rgba(90,55,40,0));z-index:0"></div>
  <div class="abs" style="left:-100px;top:${deskY}px;width:1000px;height:${H - deskY}px;background:radial-gradient(ellipse at 30% 20%,rgba(255,248,236,.55),rgba(255,248,236,0) 60%);z-index:0"></div>
  <div class="abs" style="left:0;right:0;bottom:0;height:140px;background:linear-gradient(180deg,rgba(80,48,35,0),rgba(80,48,35,.14));z-index:0"></div>`;
}

// Soft shadow of a leafy branch on the wall.
function leafyShadow(w, h) {
  let s = `<path d="M${w * 0.9} ${h} C ${w * 0.7} ${h * 0.6}, ${w * 0.55} ${h * 0.35}, ${w * 0.2} 0" stroke="#5A2F35" stroke-width="6" fill="none"/>`;
  for (let i = 0; i < 16; i++) {
    const t = i / 16, x = w * 0.9 - (w * 0.7) * t, y = h - h * t;
    const r = 20 + (i % 3) * 6, a = (i % 2 ? 1 : -1) * 38;
    s += `<ellipse cx="${x + a}" cy="${y}" rx="${r}" ry="${r * 0.55}" transform="rotate(${a} ${x + a} ${y})" fill="#5A2F35"/>`;
  }
  return s;
}

const contact = (x, y, w, h, o = 0.28) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,40,30,${o}),rgba(70,40,30,0));z-index:1"></div>`;

// Eucalyptus in a ceramic pot. x = left of pot, base = desk y the pot stands on, s = scale.
function plant(x, base, s = 1) {
  const pw = 150 * s, ph = 140 * s;
  const leaves = [];
  const stems = [[-80, -330, -40], [-20, -380, 0], [50, -350, 30], [95, -260, 55], [-110, -230, -55], [10, -300, 10]];
  let svg = '';
  stems.forEach(([ex, ey, bend], k) => {
    const sx = pw / 2, sy = 30 * s, cx = sx + bend * s, cy = sy + ey * s * 0.5, tx = sx + ex * s, ty = sy + ey * s;
    svg += `<path d="M${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}" stroke="#6E7F5E" stroke-width="${3 * s}" fill="none"/>`;
    for (let i = 1; i <= 7; i++) {
      const t = i / 7.5, px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * tx, py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ty;
      const r = (17 - i * 1.2) * s, side = i % 2 ? 1 : -1, col = ['#8FA88A', '#9DB596', '#7E9A7A', '#A9BFA0'][(i + k) % 4];
      leaves.push(`<ellipse cx="${px + side * r * 0.8}" cy="${py}" rx="${r}" ry="${r * 0.78}" fill="${col}" stroke="#6F8A6B" stroke-width="${0.8 * s}" opacity=".96"/>`);
    }
  });
  const W = pw + 260 * s, H = ph + 420 * s, ox = 130 * s, oy = 400 * s;
  return contact(x - 30 * s, base - 22 * s, pw + 120 * s, 50 * s, 0.32) +
    `<svg class="abs" style="left:${x - ox}px;top:${base - ph - oy}px;z-index:2;overflow:visible" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <g transform="translate(${ox} ${oy - 30 * s})">${svg}${leaves.join('')}</g>
    <defs><linearGradient id="pot" x1="0" x2="1"><stop offset="0" stop-color="#E9DCCF"/><stop offset=".35" stop-color="#FBF5EE"/><stop offset=".7" stop-color="#EADBCB"/><stop offset="1" stop-color="#CDB8A6"/></linearGradient></defs>
    <g transform="translate(${ox} ${oy})">
      <path d="M0 0 H${pw} L${pw - 14 * s} ${ph - 10 * s} Q ${pw / 2} ${ph + 6 * s} ${14 * s} ${ph - 10 * s} Z" fill="url(#pot)"/>
      <ellipse cx="${pw / 2}" cy="0" rx="${pw / 2}" ry="${12 * s}" fill="#D9C7B5"/><ellipse cx="${pw / 2}" cy="${2 * s}" rx="${pw / 2 - 8 * s}" ry="${8 * s}" fill="#6B5446"/>
      <path d="M${8 * s} ${34 * s} H${pw - 8 * s}" stroke="#D8C3AE" stroke-width="${2 * s}"/></g></svg>`;
}

// Two stacked notebooks with a gold pen. x = left, base = desk y, w = width.
function notebooks(x, base, w = 260) {
  const book = (y, h, col, edge, inset) => `
    <div class="abs" style="left:${x + inset}px;top:${y}px;width:${w - inset * 2}px;height:${h}px;border-radius:6px 10px 10px 6px;background:${col};box-shadow:inset 0 -4px 0 rgba(0,0,0,.08);z-index:2"></div>
    <div class="abs" style="left:${x + inset + 10}px;top:${y + 4}px;width:${w - inset * 2 - 18}px;height:${h - 9}px;border-radius:2px;background:repeating-linear-gradient(180deg,${edge} 0 2px,#E9DFD2 2px 3px);z-index:2;clip-path:inset(0 0 0 92%)"></div>`;
  return contact(x - 20, base - 16, w + 40, 34, 0.35) +
    book(base - 30, 30, 'linear-gradient(180deg,#B9858C,#A9737B)', '#F6EFE6', 0) +
    book(base - 56, 26, 'linear-gradient(180deg,#9DB09A,#8AA087)', '#F6EFE6', 14) +
    `<div class="abs" style="left:${x + 40}px;top:${base - 66}px;width:${w - 60}px;height:9px;border-radius:5px;background:linear-gradient(180deg,#F3D88E,#C9A04A 60%,#A9822F);transform:rotate(-4deg);box-shadow:0 4px 6px rgba(70,40,20,.25);z-index:3"></div>`;
}

// Ceramic mug with the sprout logo. x = left, base = desk y, s = scale.
function mug(x, base, s = 1) {
  const w = 120 * s, h = 132 * s;
  return contact(x - 16 * s, base - 16 * s, w + 70 * s, 34 * s, 0.34) +
    `<div class="abs" style="left:${x + w - 14 * s}px;top:${base - h + 30 * s}px;width:${52 * s}px;height:${64 * s}px;border:${13 * s}px solid #EDE2D8;border-left:none;border-radius:0 ${34 * s}px ${34 * s}px 0;z-index:2;box-shadow:inset -3px 0 4px rgba(0,0,0,.06)"></div>
    <div class="abs" style="left:${x}px;top:${base - h}px;width:${w}px;height:${h}px;border-radius:${8 * s}px ${8 * s}px ${26 * s}px ${26 * s}px;background:linear-gradient(90deg,#E2D5C9,#FBF6F0 35%,#F1E7DD 70%,#D3C2B3);z-index:3;display:grid;place-items:center">
      <img src="${LOGO}" style="width:${46 * s}px;opacity:.9" alt=""></div>
    <div class="abs" style="left:${x}px;top:${base - h - 9 * s}px;width:${w}px;height:${20 * s}px;border-radius:50%;background:radial-gradient(ellipse at 50% 60%,#6B4A3A,#3F2A20 70%);border:${4 * s}px solid #F4ECE3;z-index:4"></div>
    <svg class="abs" style="left:${x + 20 * s}px;top:${base - h - 120 * s}px;z-index:4;opacity:.45;filter:blur(2px)" width="${80 * s}" height="${110 * s}" viewBox="0 0 80 110">
      <path d="M25 105 C 10 80, 40 70, 25 45 S 35 15, 28 2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M52 105 C 40 85, 64 72, 50 50 S 58 22, 52 8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}

// Small bud vase with dried grass.
function vase(x, base, s = 1) {
  const w = 70 * s, h = 120 * s;
  let grass = '';
  for (let i = 0; i < 9; i++) {
    const a = -32 + i * 8, len = (230 + (i % 3) * 40) * s;
    grass += `<g transform="rotate(${a} 60 ${300 * s})"><path d="M60 ${300 * s} L60 ${300 * s - len}" stroke="#C8AE8C" stroke-width="${2 * s}"/>
      <ellipse cx="60" cy="${300 * s - len + 26 * s}" rx="${9 * s}" ry="${34 * s}" fill="#EBDCC4" opacity=".95"/></g>`;
  }
  return contact(x - 14 * s, base - 14 * s, w + 30 * s, 28 * s, 0.3) +
    `<svg class="abs" style="left:${x + w / 2 - 60}px;top:${base - h - 300 * s + 40 * s}px;z-index:2;overflow:visible" width="120" height="${300 * s}">${grass}</svg>
    <div class="abs" style="left:${x}px;top:${base - h}px;width:${w}px;height:${h}px;border-radius:${30 * s}px ${30 * s}px ${22 * s}px ${22 * s}px;background:linear-gradient(90deg,#C99A8F,#E7C2B8 40%,#D7A99D 75%,#B88A80);z-index:3"></div>`;
}

module.exports = { room, plant, notebooks, mug, vase, contact };
