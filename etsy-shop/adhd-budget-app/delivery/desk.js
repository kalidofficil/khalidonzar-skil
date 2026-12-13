// Cozy desk props drawn in SVG/CSS (no photos, no AI images): wall, wooden desk, coffee mug,
// plant, notebook with pen, sticky note and a phone stand. Used by the listing cover.
import { logoMark } from './brand.js';

let uid = 0;
const id = (p) => `${p}${++uid}`;

/** Warm wall with soft window light, a wooden desk from y = top, and an optional bottom band. */
export function room(w, h, top, { wall = ['#F7EAE1', '#EFDACD'], wood = ['#EBD4B7', '#DCBB96'], edge = '#C79F78' } = {}) {
  return `
  <div class="abs" style="left:0;top:0;width:${w}px;height:${top}px;background:linear-gradient(180deg,${wall[0]},${wall[1]});z-index:0"></div>
  <div class="abs" style="left:${w * 0.52}px;top:-${h * 0.2}px;width:${w * 0.16}px;height:${h * 1.1}px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,250,244,.55),rgba(255,255,255,0));transform:rotate(24deg);filter:blur(18px);z-index:0"></div>
  <div class="abs" style="left:${w * 0.72}px;top:-${h * 0.2}px;width:${w * 0.09}px;height:${h * 1.1}px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,250,244,.45),rgba(255,255,255,0));transform:rotate(24deg);filter:blur(14px);z-index:0"></div>
  <div class="abs" style="left:0;top:${top - 60}px;width:${w}px;height:60px;background:linear-gradient(180deg,rgba(120,80,60,0),rgba(120,80,60,.10));z-index:0"></div>
  <div class="abs" style="left:0;top:${top}px;width:${w}px;height:${h - top}px;z-index:0;
    background:
      repeating-linear-gradient(178deg,rgba(150,105,70,.0) 0 22px,rgba(150,105,70,.06) 22px 24px,rgba(150,105,70,0) 24px 51px),
      linear-gradient(180deg,${wood[0]},${wood[1]})"></div>
  <div class="abs" style="left:0;top:${top}px;width:${w}px;height:3px;background:rgba(255,255,255,.55);z-index:0"></div>
  <div class="abs" style="left:0;top:${top + 3}px;width:${w}px;height:14px;background:linear-gradient(180deg,${edge}55,transparent);z-index:0"></div>`;
}

const shadow = (x, y, w, h, o = 0.28, z = 1) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,40,25,${o}),transparent);filter:blur(4px);z-index:${z}"></div>`;

/** Terracotta mug of latte with steam, the brand mark printed on it. Box w x (w*1.15). */
export function mug(x, y, w, { z = 6, color = ['#B8532F', '#DE8A62', '#A9472A'] } = {}) {
  const b = id('mb'), c = id('cf'), s = id('st'), h = w * 1.15;
  return `${shadow(x - w * 0.05, y + h * 0.86, w * 1.15, h * 0.2, 0.35, z - 1)}
  <svg class="abs" style="left:${x}px;top:${y}px;z-index:${z}" width="${w}" height="${h}" viewBox="0 0 200 230">
    <defs>
      <linearGradient id="${b}" x1="0" x2="1"><stop offset="0" stop-color="${color[2]}"/><stop offset=".32" stop-color="${color[1]}"/><stop offset=".62" stop-color="${color[0]}"/><stop offset="1" stop-color="${color[2]}"/></linearGradient>
      <radialGradient id="${c}" cx=".45" cy=".45"><stop offset="0" stop-color="#C9976C"/><stop offset=".55" stop-color="#8C5B3B"/><stop offset="1" stop-color="#5A3722"/></radialGradient>
      <filter id="${s}"><feGaussianBlur stdDeviation="3.2"/></filter>
    </defs>
    <g filter="url(#${s})" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55">
      <path d="M70 52 C 55 32, 88 22, 72 2"/><path d="M98 50 C 84 28, 116 20, 100 -4"/><path d="M124 52 C 112 34, 140 26, 126 6"/>
    </g>
    <path d="M152 92 C 200 88, 202 168, 150 170" stroke="${color[2]}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M152 92 C 194 90, 195 164, 150 166" stroke="${color[1]}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".55"/>
    <path d="M26 64 L30 190 Q32 220 64 220 L118 220 Q150 220 152 190 L156 64 Z" fill="url(#${b})"/>
    <ellipse cx="91" cy="64" rx="65" ry="16" fill="${color[1]}"/>
    <ellipse cx="91" cy="66" rx="57" ry="12" fill="url(#${c})"/>
    <path d="M91 74 C 78 62, 72 70, 80 66 C 86 62, 90 66, 91 68 C 92 66, 96 62, 102 66 C 110 70, 104 62, 91 74 Z" fill="#F3E2CC" opacity=".9"/>
    <path d="M40 80 L44 186" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".18"/>
  </svg>
  <div class="abs" style="left:${x + w * 0.31}px;top:${y + h * 0.5}px;width:${w * 0.2}px;height:${w * 0.2}px;z-index:${z};opacity:.92;filter:saturate(.2) brightness(2.3)">${logoMark(w * 0.2)}</div>`;
}

/** Leafy plant in a cream ceramic pot. Box w x (w*1.9). */
export function plant(x, y, w, { z = 3 } = {}) {
  const p = id('pt'), l1 = id('lf'), l2 = id('lg'), h = w * 1.9;
  // A bushy plant: stems fan out from the pot, each with a leaf at the tip and one part-way up.
  const N = 15, leafs = [], stems = [];
  for (let i = 0; i < N; i++) {
    const a = -78 + (i * 156) / (N - 1) + ((i * 53) % 11) - 5;
    const len = 95 + ((i * 37) % 70) - Math.abs(a) * 0.35;
    const rad = (a * Math.PI) / 180, sx = 100 + a * 0.25, sy = 248;
    const ex = sx + Math.sin(rad) * len * 1.05, ey = sy - Math.cos(rad) * len * 1.25;
    const g = i % 2 ? l1 : l2, L = 64 + ((i * 13) % 26);
    stems.push(`<path d="M${sx} ${sy} Q ${sx + Math.sin(rad) * len * 0.3} ${sy - len * 0.7}, ${ex} ${ey}" stroke="#4E7A5A" stroke-width="2.6" fill="none"/>`);
    const leafAt = (px, py, ang, size, grad, dark) => `<g transform="translate(${px} ${py}) rotate(${ang})"><path d="M0 0 C ${size * 0.25} -${size * 0.5}, ${size * 0.8} -${size * 0.46}, ${size} 0 C ${size * 0.8} ${size * 0.46}, ${size * 0.25} ${size * 0.5}, 0 0 Z" fill="url(#${grad})" ${dark ? 'opacity=".85"' : ''}/>
      <path d="M3 0 L ${size * 0.88} 0" stroke="#E8F1E6" stroke-width="1.5" opacity=".5"/></g>`;
    const tipAng = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI + (((i * 29) % 30) - 15);
    leafs.push({ z: Math.abs(a), html: leafAt(ex, ey, tipAng, L, g) });
    const mx = sx + Math.sin(rad) * len * 0.5, my = sy - Math.cos(rad) * len * 0.62;
    leafs.push({ z: 200 - Math.abs(a), html: leafAt(mx, my, tipAng + (i % 2 ? 48 : -48), L * 0.78, i % 2 ? l2 : l1, true) });
  }
  leafs.sort((p1, p2) => p2.z - p1.z);
  return `${shadow(x + w * 0.05, y + h * 0.93, w * 0.9, h * 0.1, 0.3, z - 1)}
  <svg class="abs" style="left:${x}px;top:${y}px;z-index:${z};overflow:visible" width="${w}" height="${h}" viewBox="0 0 200 380">
    <defs>
      <linearGradient id="${p}" x1="0" x2="1"><stop offset="0" stop-color="#DCCAB3"/><stop offset=".35" stop-color="#F8F0E6"/><stop offset=".7" stop-color="#EBDDCB"/><stop offset="1" stop-color="#D2BDA3"/></linearGradient>
      <linearGradient id="${l1}" x1="0" x2="1"><stop offset="0" stop-color="#3F6B4E"/><stop offset="1" stop-color="#7FAA86"/></linearGradient>
      <linearGradient id="${l2}" x1="0" x2="1"><stop offset="0" stop-color="#557F60"/><stop offset="1" stop-color="#9DC2A0"/></linearGradient>
    </defs>
    ${stems.join('')}${leafs.map((l) => l.html).join('')}
    <path d="M38 250 L50 360 Q52 376 70 376 L130 376 Q148 376 150 360 L162 250 Z" fill="url(#${p})"/>
    <rect x="32" y="240" width="136" height="20" rx="8" fill="#F4EADD"/>
    <ellipse cx="100" cy="243" rx="60" ry="6" fill="#6B4A33" opacity=".75"/>
  </svg>`;
}

/** Closed notebook with an elastic band and a pen on top. */
export function notebook(x, y, w, { z = 7, rot = -7, cover = '#4F7A5E', title = 'Money notes' } = {}) {
  const h = w * 0.66;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);z-index:${z}">
    <div class="abs" style="left:10px;top:14px;width:${w}px;height:${h}px;border-radius:14px;background:rgba(70,40,25,.28);filter:blur(10px)"></div>
    <div class="abs" style="left:6px;top:6px;width:${w - 4}px;height:${h - 2}px;border-radius:10px 16px 16px 10px;background:repeating-linear-gradient(180deg,#FBF6EE 0 3px,#E9DFD1 3px 4px)"></div>
    <div class="abs" style="left:0;top:0;width:${w - 6}px;height:${h - 6}px;border-radius:10px 16px 16px 10px;background:linear-gradient(135deg,${cover},color-mix(in srgb,${cover} 75%,#000));box-shadow:inset 0 1px 0 rgba(255,255,255,.25)">
      <div class="abs" style="left:${w * 0.07}px;top:0;width:3px;height:100%;background:rgba(0,0,0,.12)"></div>
      <div class="abs" style="right:${w * 0.1}px;top:0;width:${w * 0.035}px;height:100%;background:linear-gradient(90deg,#E9DCC8,#C9B79E)"></div>
      <div class="abs" style="left:${w * 0.16}px;top:${h * 0.3}px;display:flex;align-items:center;gap:${w * 0.03}px;opacity:.9">
        <span style="filter:saturate(0) brightness(2.4)">${logoMark(w * 0.11)}</span>
        <span style="font:600 ${w * 0.075}px Fraunces;color:#F3E9DA;letter-spacing:-.02em">${title}</span></div>
    </div>
    <div class="abs" style="left:${w * 0.18}px;top:${h * 0.78}px;width:${w * 0.86}px;height:${w * 0.028}px;border-radius:99px;transform:rotate(-14deg);transform-origin:left;
      background:linear-gradient(180deg,#F6EBDD,#D9C3A5 60%,#B99E7D);box-shadow:0 8px 10px -4px rgba(70,40,25,.4)">
      <i class="abs" style="right:-${w * 0.04}px;top:${w * 0.004}px;width:${w * 0.05}px;height:${w * 0.02}px;border-radius:0 99px 99px 0;background:#2B221D"></i>
      <i class="abs" style="left:${w * 0.1}px;top:-${w * 0.004}px;width:${w * 0.16}px;height:${w * 0.036}px;border-radius:4px;background:linear-gradient(180deg,#E7C98F,#B88F4B)"></i></div>
  </div>`;
}

/** Yellow sticky note with tape and handwritten lines. */
export function sticky(x, y, w, lines, { z = 4, rot = 5, color = '#FBE3A0', ink = '#5B4636', size } = {}) {
  const fs = size || w * 0.15;
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;transform:rotate(${rot}deg);z-index:${z}">
    <div class="abs" style="inset:8px -4px -8px 6px;background:rgba(90,60,30,.22);filter:blur(9px);border-radius:4px"></div>
    <div class="abs" style="inset:0;background:linear-gradient(160deg,${color},color-mix(in srgb,${color} 88%,#C79A3E));border-radius:3px 3px 3px 18px"></div>
    <div class="abs" style="left:${w * 0.3}px;top:-${w * 0.07}px;width:${w * 0.4}px;height:${w * 0.14}px;background:rgba(255,255,255,.55);transform:rotate(-4deg);box-shadow:0 2px 4px rgba(0,0,0,.06)"></div>
    <div class="abs hand" style="left:${w * 0.11}px;top:${w * 0.13}px;right:${w * 0.08}px;font-size:${fs}px;line-height:1.22;color:${ink}">${lines.join('<br>')}</div>
  </div>`;
}

/** Wooden phone stand: a block with a lip the phone rests on. */
export function stand(x, y, w, { z = 3 } = {}) {
  return `${shadow(x - w * 0.06, y + w * 0.15, w * 1.12, w * 0.16, 0.35, z - 1)}
  <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.22}px;border-radius:${w * 0.04}px;z-index:${z};
    background:linear-gradient(180deg,#D8B48C,#B98E63);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 6px 10px -6px rgba(70,40,25,.5)">
    <i class="abs" style="left:0;right:0;top:${w * 0.07}px;height:2px;background:rgba(90,55,30,.18)"></i></div>`;
}
