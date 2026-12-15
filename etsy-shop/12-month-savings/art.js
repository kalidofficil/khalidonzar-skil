/*
 * art.js: every illustration of the 12 Month Savings Challenge cards, drawn in SVG by hand in code.
 * No AI images, no clip art. Three sets: critters (kawaii animals), flowers (birth flowers), treats (kawaii desserts).
 * Each function returns SVG markup for a 200 x 200 viewBox.
 */
'use strict';
const OL = '#4A2C3A'; // outline
const S = (w = 5) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (inner, vb = '0 0 200 200') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;overflow:visible">${inner}</svg>`;

// ---------- kawaii face ----------
function face(y = 112, dx = 24, { mouth = 'w', blushY = 16, scale = 1, eyeFill = OL } = {}) {
  const r = 7.5 * scale, ry = 9.5 * scale;
  const eye = (x) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${eyeFill}"/><circle cx="${x + 2.6 * scale}" cy="${y - 3.6 * scale}" r="${3 * scale}" fill="#fff"/><circle cx="${x - 2.4 * scale}" cy="${y + 3.8 * scale}" r="${1.4 * scale}" fill="#fff"/>`;
  const by = y + blushY * scale, bx = dx + 14 * scale;
  const blush = `<ellipse cx="${100 - bx}" cy="${by}" rx="${10 * scale}" ry="${6.5 * scale}" fill="#FF8FB1" opacity=".7"/><ellipse cx="${100 + bx}" cy="${by}" rx="${10 * scale}" ry="${6.5 * scale}" fill="#FF8FB1" opacity=".7"/>`;
  const my = y + 12 * scale, m = 4.5 * scale;
  const mouths = {
    w: `<path d="M${100 - 2 * m} ${my} q${m} ${6 * scale} ${2 * m} 0 q${m} ${6 * scale} ${2 * m} 0" fill="none" ${S(3.6 * scale)}/>`,
    smile: `<path d="M${100 - 2 * m} ${my} q${2 * m} ${9 * scale} ${4 * m} 0" fill="none" ${S(3.6 * scale)}/>`,
    open: `<path d="M${100 - 1.6 * m} ${my} q${1.6 * m} ${11 * scale} ${3.2 * m} 0z" fill="#E0566F" ${S(3 * scale)}/>`
  };
  return eye(100 - dx) + eye(100 + dx) + blush + mouths[mouth];
}

// ---------- 1. Kawaii critters ----------
function critter(kind, c) {
  const head = (cy = 115, rx = 72, ry = 62, fill = c.fur) => `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${S()}/>`;
  const roundEars = (fill = c.fur, inner = c.inner) => `<circle cx="46" cy="62" r="23" fill="${fill}" ${S()}/><circle cx="154" cy="62" r="23" fill="${fill}" ${S()}/><circle cx="48" cy="64" r="11" fill="${inner}"/><circle cx="152" cy="64" r="11" fill="${inner}"/>`;
  const pointEars = (fill = c.fur, inner = c.inner, tip = null) => `<path d="M36 86 L44 26 L86 58 Z" fill="${fill}" ${S()}/><path d="M164 86 L156 26 L114 58 Z" fill="${fill}" ${S()}/>
    <path d="M47 74 L51 42 L73 60 Z" fill="${inner}"/><path d="M153 74 L149 42 L127 60 Z" fill="${inner}"/>${tip ? `<path d="M41 50 L44 26 L60 38 Z" fill="${tip}" ${S(4)}/><path d="M159 50 L156 26 L140 38 Z" fill="${tip}" ${S(4)}/>` : ''}`;
  const muzzle = (fill = c.inner, y = 132) => `<ellipse cx="100" cy="${y}" rx="26" ry="18" fill="${fill}" ${S(4)}/><ellipse cx="100" cy="${y - 8}" rx="8" ry="5.5" fill="${OL}"/>`;
  const smallFace = (y = 108) => face(y, 26, { blushY: 22 });
  const k = {
    bear: () => roundEars() + head() + muzzle() + `<g>${face(106, 28, { blushY: 22, mouth: 'smile' }).replace(/<path[^>]*q[^>]*\/>$/, '')}</g><path d="M93 136 q7 7 14 0" fill="none" ${S(3.6)}/>`,
    cat: () => pointEars() + head() + smallFace() + `<g ${S(3)}><path d="M28 118 h22 M30 128 l20 -4 M172 118 h-22 M170 128 l-20 -4" fill="none"/></g><path d="M96 116 h8 l-4 4z" fill="#F07C9B" ${S(2.5)}/>`,
    frog: () => `<circle cx="62" cy="68" r="28" fill="${c.fur}" ${S()}/><circle cx="138" cy="68" r="28" fill="${c.fur}" ${S()}/>` + head(122, 76, 56) +
      `<circle cx="62" cy="68" r="16" fill="#fff" ${S(3.5)}/><circle cx="138" cy="68" r="16" fill="#fff" ${S(3.5)}/><circle cx="64" cy="70" r="8" fill="${OL}"/><circle cx="140" cy="70" r="8" fill="${OL}"/><circle cx="67" cy="66" r="3" fill="#fff"/><circle cx="143" cy="66" r="3" fill="#fff"/>
      <ellipse cx="48" cy="130" rx="11" ry="7" fill="#FF8FB1" opacity=".7"/><ellipse cx="152" cy="130" rx="11" ry="7" fill="#FF8FB1" opacity=".7"/><path d="M70 126 q30 26 60 0" fill="none" ${S(4)}/>`,
    bunny: () => `<g transform="rotate(-10 70 60)"><ellipse cx="70" cy="40" rx="17" ry="44" fill="${c.fur}" ${S()}/><ellipse cx="70" cy="44" rx="8" ry="30" fill="${c.inner}"/></g><g transform="rotate(10 130 60)"><ellipse cx="130" cy="40" rx="17" ry="44" fill="${c.fur}" ${S()}/><ellipse cx="130" cy="44" rx="8" ry="30" fill="${c.inner}"/></g>` + head(120, 70, 58) + face(116, 25) + `<path d="M96 122 h8 l-4 4z" fill="#F07C9B" ${S(2.5)}/>`,
    chick: () => `<path d="M100 56 q-6 -22 6 -30 q-2 14 10 14 q-8 6 -16 16z" fill="${c.fur}" ${S(4)}/>` + head(118, 70, 64) + face(110, 26, { mouth: 'smile', blushY: 18 }).replace(/<path[^>]*\/>$/, '') + `<path d="M88 124 L112 124 L100 138 Z" fill="#FFA23A" ${S(4)}/>`,
    puppy: () => head() + `<ellipse cx="38" cy="104" rx="20" ry="38" fill="${c.inner}" ${S()} transform="rotate(18 38 104)"/><ellipse cx="162" cy="104" rx="20" ry="38" fill="${c.inner}" ${S()} transform="rotate(-18 162 104)"/>
      <ellipse cx="128" cy="100" rx="22" ry="18" fill="${c.inner}" opacity=".8"/>` + face(108, 26, { blushY: 22, mouth: 'open' }) + `<ellipse cx="100" cy="114" rx="8" ry="5.5" fill="${OL}"/>`,
    panda: () => roundEars(OL, '#6B5560') + head(115, 72, 62, '#fff') + `<ellipse cx="72" cy="110" rx="17" ry="20" fill="${OL}" transform="rotate(-25 72 110)"/><ellipse cx="128" cy="110" rx="17" ry="20" fill="${OL}" transform="rotate(25 128 110)"/>
      <circle cx="74" cy="108" r="7" fill="#fff"/><circle cx="126" cy="108" r="7" fill="#fff"/><circle cx="75" cy="109" r="4" fill="${OL}"/><circle cx="127" cy="109" r="4" fill="${OL}"/>
      <ellipse cx="54" cy="134" rx="10" ry="6.5" fill="#FF8FB1" opacity=".7"/><ellipse cx="146" cy="134" rx="10" ry="6.5" fill="#FF8FB1" opacity=".7"/><ellipse cx="100" cy="126" rx="7" ry="5" fill="${OL}"/><path d="M92 134 q4 6 8 0 q4 6 8 0" fill="none" ${S(3.6)}/>`,
    hamster: () => `<circle cx="54" cy="64" r="16" fill="${c.fur}" ${S()}/><circle cx="146" cy="64" r="16" fill="${c.fur}" ${S()}/><circle cx="55" cy="65" r="8" fill="#F7A9BF"/><circle cx="145" cy="65" r="8" fill="#F7A9BF"/>` + head(118, 74, 62) +
      `<path d="M30 130 q70 -40 140 0 q-10 46 -70 48 q-60 -2 -70 -48z" fill="${c.inner}"/>` + `<ellipse cx="100" cy="118" rx="74" ry="62" fill="none" ${S()}/>` + face(112, 24) + `<path d="M96 118 h8 l-4 4z" fill="#F07C9B" ${S(2.5)}/>`,
    owl: () => `<path d="M40 70 L42 30 L74 58Z M160 70 L158 30 L126 58Z" fill="${c.fur}" ${S()}/>` + head(115, 70, 64) + `<path d="M40 150 q60 30 120 0 q-10 20 -60 26 q-50 -6 -60 -26z" fill="${c.inner}"/>
      <circle cx="72" cy="104" r="24" fill="#fff" ${S(4)}/><circle cx="128" cy="104" r="24" fill="#fff" ${S(4)}/>` + face(104, 28, { blushY: 26 }).replace(/<path[^>]*\/>$/, '') + `<path d="M92 124 L108 124 L100 138Z" fill="#FFA23A" ${S(4)}/>`,
    fox: () => pointEars(c.fur, c.inner, OL) + head(118, 72, 60) + `<path d="M28 116 q30 -6 72 36 q42 -42 72 -36 q-10 50 -72 62 q-62 -12 -72 -62z" fill="#fff"/><ellipse cx="100" cy="118" rx="72" ry="60" fill="none" ${S()}/>` + face(110, 28, { blushY: 22 }).replace(/<path[^>]*\/>$/, '') + `<ellipse cx="100" cy="132" rx="7" ry="5" fill="${OL}"/><path d="M93 140 q3.5 5 7 0 q3.5 5 7 0" fill="none" ${S(3.4)}/>`,
    reindeer: () => `<g fill="none" stroke="#B07A4A" stroke-width="9" stroke-linecap="round"><path d="M62 70 L40 20 M50 44 L26 38 M46 32 L58 14"/><path d="M138 70 L160 20 M150 44 L174 38 M154 32 L142 14"/></g>
      <ellipse cx="34" cy="92" rx="20" ry="11" fill="${c.fur}" ${S()} transform="rotate(-20 34 92)"/><ellipse cx="166" cy="92" rx="20" ry="11" fill="${c.fur}" ${S()} transform="rotate(20 166 92)"/>` + head(118, 66, 62) + `<ellipse cx="100" cy="140" rx="30" ry="22" fill="${c.inner}"/>` + face(108, 24, { blushY: 22 }).replace(/<path[^>]*\/>$/, '') + `<circle cx="100" cy="134" r="12" fill="#E5484D" ${S(4)}/><circle cx="96" cy="130" r="3.5" fill="#fff"/><path d="M92 150 q8 7 16 0" fill="none" ${S(3.6)}/>`,
    penguin: () => head(115, 72, 64, OL) + `<path d="M100 82 q-30 -22 -52 8 q-14 40 20 66 q20 12 32 12 q12 0 32 -12 q34 -26 20 -66 q-22 -30 -52 -8z" fill="#fff"/>` + face(112, 24) .replace(/<path[^>]*\/>$/, '') + `<path d="M90 124 L110 124 L100 136Z" fill="#FFA23A" ${S(3.5)}/>`
  };
  return svg(k[kind]());
}

// small accent icons (viewBox 0 0 100 100)
const ICONS = {
  snow: `<g stroke="#7FB8E6" stroke-width="8" stroke-linecap="round" fill="none"><path d="M50 8v84M14 29l72 42M14 71l72-42"/><path d="M40 14l10 10 10-10M40 86l10-10 10 10"/></g>`,
  heart: `<path d="M50 88C22 68 6 52 6 33 6 19 17 9 30 9c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 19-16 35-44 55z" fill="#F7779B" ${S(5)}/><ellipse cx="28" cy="30" rx="7" ry="5" fill="#fff" opacity=".7"/>`,
  clover: `<g fill="#5CC08A" ${S(5)}><circle cx="50" cy="30" r="19"/><circle cx="30" cy="56" r="19"/><circle cx="70" cy="56" r="19"/></g><path d="M50 56 q4 24 16 36" fill="none" stroke="#3F9A68" stroke-width="7" stroke-linecap="round"/>`,
  egg: `<ellipse cx="50" cy="54" rx="34" ry="42" fill="#FFE07A" ${S(5)}/><path d="M18 52 l10 -8 10 8 10 -8 10 8 10 -8 10 8 10 -8" fill="none" stroke="#F07C9B" stroke-width="6" stroke-linejoin="round"/><circle cx="34" cy="72" r="5" fill="#8FC7F0"/><circle cx="62" cy="76" r="5" fill="#8FC7F0"/>`,
  tulip: `<path d="M50 60 v34" stroke="#4FA36E" stroke-width="7"/><path d="M26 22 l12 14 12 -18 12 18 12 -14 v22 q0 22 -24 22 q-24 0 -24 -22z" fill="#F7779B" ${S(5)}/><path d="M50 84 q-18 -4 -24 -18 q18 2 24 18z" fill="#6CC28C" ${S(4)}/>`,
  sun: `<g stroke="#F2A93B" stroke-width="7" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => `<path d="M50 50 m0 -32 v-12" transform="rotate(${i * 45} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="26" fill="#FFD54F" ${S(5)}/><circle cx="42" cy="48" r="3" fill="${OL}"/><circle cx="58" cy="48" r="3" fill="${OL}"/><path d="M44 58 q6 6 12 0" fill="none" ${S(3.5)}/>`,
  melon: `<path d="M8 40 a42 42 0 0 0 84 0z" fill="#5CC08A" ${S(5)}/><path d="M17 40 a33 33 0 0 0 66 0z" fill="#FF6F86"/><g fill="${OL}"><ellipse cx="38" cy="54" rx="3" ry="5"/><ellipse cx="50" cy="62" rx="3" ry="5"/><ellipse cx="62" cy="54" rx="3" ry="5"/></g>`,
  sunflower: `<g fill="#FFC93C" ${S(4)}>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="50" cy="20" rx="9" ry="17" transform="rotate(${i * 36} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="17" fill="#8A5A3B" ${S(4)}/>`,
  apple: `<path d="M50 30 c-14 -12 -40 -8 -40 22 c0 24 18 40 30 40 c6 0 6 -3 10 -3 c4 0 4 3 10 3 c12 0 30 -16 30 -40 c0 -30 -26 -34 -40 -22z" fill="#F0565E" ${S(5)}/><path d="M50 30 q2 -14 10 -20" fill="none" ${S(5)}/><path d="M56 18 q16 -10 24 2 q-14 8 -24 -2z" fill="#6CC28C" ${S(4)}/><ellipse cx="30" cy="46" rx="6" ry="9" fill="#fff" opacity=".6"/>`,
  pumpkin: `<g fill="#FF9A3C" ${S(5)}><ellipse cx="32" cy="58" rx="20" ry="30"/><ellipse cx="68" cy="58" rx="20" ry="30"/><ellipse cx="50" cy="58" rx="20" ry="32"/></g><path d="M50 26 q0 -12 8 -18" fill="none" stroke="#6B8E4E" stroke-width="7" stroke-linecap="round"/>`,
  acorn: `<path d="M24 46 q26 -26 52 0 v4 h-52z" fill="#8A5A3B" ${S(5)}/><path d="M28 50 h44 v10 q0 30 -22 34 q-22 -4 -22 -34z" fill="#E6A867" ${S(5)}/><path d="M50 22 v-12" ${S(6)}/>`,
  gift: `<rect x="12" y="38" width="76" height="54" rx="6" fill="#E5484D" ${S(5)}/><rect x="8" y="28" width="84" height="16" rx="5" fill="#F0565E" ${S(5)}/><path d="M50 28 v64" stroke="#FFD54F" stroke-width="10"/><path d="M50 28 q-26 -24 -24 -4 q4 8 24 4 q20 4 24 -4 q2 -20 -24 4z" fill="#FFD54F" ${S(4)}/>`,
  star: `<path d="M50 5l12.6 28 30.4 3.2-22.8 20.6 6.5 30L50 71.4 23.3 86.8l6.5-30L7 36.2 37.4 33z" fill="#FFD54F" ${S(5)}/>`,
  coin: `<circle cx="50" cy="50" r="40" fill="#FFD54F" ${S(5)}/><circle cx="50" cy="50" r="29" fill="none" stroke="#E0A92E" stroke-width="5"/><text x="50" y="63" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="38" fill="#B8862E">$</text>`
};
const icon = (k) => svg(ICONS[k], '0 0 100 100');

// ---------- 2. Birth flowers ----------
function petals(n, len, wid, kind, fill, { cx = 100, cy = 100, rot = 0, sw = 3.5, stroke = OL } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = rot + (360 / n) * i;
    const p = kind === 'point'
      ? `<path d="M0 0 C${wid} ${-len * 0.35} ${wid * 0.7} ${-len * 0.85} 0 ${-len} C${-wid * 0.7} ${-len * 0.85} ${-wid} ${-len * 0.35} 0 0Z"`
      : kind === 'notch'
        ? `<path d="M0 0 C${wid} ${-len * 0.3} ${wid} ${-len} ${wid * 0.25} ${-len} L0 ${-len * 0.88} L${-wid * 0.25} ${-len} C${-wid} ${-len} ${-wid} ${-len * 0.3} 0 0Z"`
        : `<ellipse cx="0" cy="${-len / 2}" rx="${wid / 2}" ry="${len / 2}"`;
    out += `${p} transform="translate(${cx} ${cy}) rotate(${a})" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  return out;
}
const leaf = (x, y, rot, len = 46, fill = '#7CC48F') => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C16 -12 18 -${len * 0.7} 0 -${len} C-18 -${len * 0.7} -16 -12 0 0Z" fill="${fill}" ${S(3.5)}/><path d="M0 -4 V-${len - 8}" stroke="#4E9A68" stroke-width="2.5" fill="none"/></g>`;
const stem = (d = 'M100 110 Q96 160 100 196') => `<path d="${d}" fill="none" stroke="#4E9A68" stroke-width="6" stroke-linecap="round"/>`;
function flower(kind, c) {
  const center = (r, f = '#FFC93C') => `<circle cx="100" cy="100" r="${r}" fill="${f}" ${S(3.5)}/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${100 + Math.cos(i) * r * 0.45}" cy="${100 + Math.sin(i * 1.7) * r * 0.45}" r="${r * 0.12}" fill="${OL}" opacity=".35"/>`).join('');
  const base = stem() + leaf(98, 168, -50) + leaf(102, 182, 50, 40);
  const k = {
    carnation: () => base + petals(16, 56, 30, 'round', c.mid, { sw: 3 }) + petals(12, 42, 24, 'round', c.main, { rot: 15, sw: 3 }) + petals(8, 26, 18, 'round', c.light, { rot: 8, sw: 3 }) + `<circle cx="100" cy="100" r="8" fill="${c.main}" ${S(3)}/>`,
    violet: () => base + petals(5, 60, 46, 'round', c.main) + petals(5, 30, 20, 'round', c.mid, { rot: 36 }) + center(12),
    daffodil: () => base + petals(6, 66, 40, 'point', c.main) + `<circle cx="100" cy="100" r="26" fill="${c.mid}" ${S(4)}/><circle cx="100" cy="100" r="17" fill="${c.deep}" ${S(3)}/>` + petals(14, 30, 9, 'round', c.mid, { sw: 0, stroke: 'none' }).replace(/ellipse/g, 'ellipse') + `<circle cx="100" cy="100" r="9" fill="#FFF3B0"/>`,
    daisy: () => base + petals(20, 64, 16, 'round', '#fff', { sw: 3 }) + center(22),
    lily: () => `<path d="M60 196 Q60 80 140 52" fill="none" stroke="#4E9A68" stroke-width="6" stroke-linecap="round"/>` + leaf(56, 196, -18, 120) + leaf(70, 196, 22, 100, '#93D3A2') +
      [[80, 100, 1], [100, 78, 0.9], [121, 64, 0.8], [140, 56, 0.68]].map(([x, y, k]) => `<path d="M${x} ${y} v${10 * k}" stroke="#4E9A68" stroke-width="4"/><path d="M${x - 15 * k} ${y + 34 * k} q0 ${-24 * k} ${15 * k} ${-24 * k} q${15 * k} 0 ${15 * k} ${24 * k} l${-5 * k} ${-4 * k} ${-5 * k} ${4 * k} ${-5 * k} ${-4 * k} ${-5 * k} ${4 * k} ${-5 * k} ${-4 * k}z" fill="#fff" ${S(3.5)}/>`).join(''),
    rose: () => base + petals(6, 60, 54, 'round', c.mid, { rot: 10 }) + `<circle cx="100" cy="100" r="38" fill="${c.main}" ${S(4)}/><path d="M100 100 m-26 0 a26 26 0 1 1 26 26 a18 18 0 1 1 -16 -22 a10 10 0 1 1 12 10" fill="none" ${S(3.5)}/>`,
    larkspur: () => stem('M100 196 Q104 120 100 30') + leaf(100, 186, -55) + leaf(100, 176, 55) +
      [[100, 38, 0.55], [92, 66, 0.7], [110, 92, 0.85], [90, 122, 1], [108, 150, 1.05]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s * 0.42}) translate(-100 -100)">${petals(5, 56, 40, 'round', c.main)}${center(12, '#fff')}</g>`).join(''),
    poppy: () => base + petals(4, 66, 78, 'round', c.main, { rot: 45 }) + petals(4, 50, 60, 'round', c.mid, { rot: 0 }) + `<circle cx="100" cy="100" r="18" fill="${OL}"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${100 + Math.cos(i * 0.785) * 24}" cy="${100 + Math.sin(i * 0.785) * 24}" r="3.5" fill="${OL}"/>`).join(''),
    aster: () => base + petals(24, 66, 13, 'point', c.main, { sw: 2.6 }) + petals(16, 44, 12, 'point', c.mid, { rot: 7, sw: 2.6 }) + center(18),
    marigold: () => base + petals(14, 62, 34, 'notch', c.deep, { sw: 3 }) + petals(12, 46, 30, 'notch', c.main, { rot: 14, sw: 3 }) + petals(9, 28, 22, 'notch', c.mid, { rot: 6, sw: 3 }) + `<circle cx="100" cy="100" r="7" fill="${c.deep}"/>`,
    mum: () => base + petals(22, 66, 18, 'round', c.deep, { sw: 2.6 }) + petals(18, 52, 16, 'round', c.main, { rot: 8, sw: 2.6 }) + petals(14, 36, 14, 'round', c.mid, { rot: 4, sw: 2.6 }) + petals(8, 20, 12, 'round', c.light, { sw: 2.4 }),
    poinsettia: () => leaf(100, 100, 200, 86, '#4E9A68') + leaf(100, 100, 160, 86, '#4E9A68') + petals(6, 70, 34, 'point', c.main, { rot: 30 }) + petals(6, 54, 30, 'point', c.mid, { rot: 0 }) + Array.from({ length: 6 }, (_, i) => `<circle cx="${100 + Math.cos(i * 1.047) * 9}" cy="${100 + Math.sin(i * 1.047) * 9}" r="5" fill="#FFD54F" ${S(2.5)}/>`).join('')
  };
  return svg(k[kind]());
}

// ---------- 3. Kawaii treats ----------
function treat(kind, c) {
  const f = (y, s = 0.8, m = 'w') => face(y, 20 * s / 0.8, { scale: s, blushY: 14, mouth: m });
  const sprinkles = (pts, cols) => pts.map(([x, y, r], i) => `<rect x="${x}" y="${y}" width="12" height="4.5" rx="2.2" fill="${cols[i % cols.length]}" transform="rotate(${r} ${x + 6} ${y + 2})"/>`).join('');
  const SPR = ['#FF8FB1', '#7FC8F8', '#FFD54F', '#8EE3B0', '#C3A6FF'];
  const k = {
    cocoa: () => `<g fill="none" stroke="#C9B2BC" stroke-width="5" stroke-linecap="round"><path d="M76 40 q-8 -12 0 -24 M100 34 q-8 -12 0 -24 M124 40 q-8 -12 0 -24"/></g>
      <path d="M150 92 q34 0 30 30 q-4 26 -34 22" fill="none" ${S(9)}/><path d="M150 92 q34 0 30 30 q-4 26 -34 22" fill="none" stroke="${c.main}" stroke-width="4"/>
      <path d="M40 66 h116 v70 q0 46 -58 46 q-58 0 -58 -46z" fill="${c.main}" ${S()}/><ellipse cx="98" cy="66" rx="58" ry="12" fill="#8A5A3B" ${S(4)}/>
      <rect x="66" y="52" width="22" height="18" rx="5" fill="#fff" ${S(3.5)} transform="rotate(-12 77 61)"/><rect x="100" y="50" width="22" height="18" rx="5" fill="#FFE2EC" ${S(3.5)} transform="rotate(10 111 59)"/>` + f(118, 0.9),
    cookie: () => `<path d="M100 178C48 140 14 112 14 72 14 44 36 24 62 24c17 0 30 9 38 22 8-13 21-22 38-22 26 0 48 20 48 48 0 40-34 68-86 106z" fill="#E9B777" ${S()}/>
      <path d="M100 160C60 130 32 108 32 76 32 54 48 40 66 40c14 0 26 8 34 20 8-12 20-20 34-20 18 0 34 14 34 36 0 32-28 54-68 84z" fill="${c.main}"/>` + sprinkles([[56, 62, 20], [128, 58, -30], [70, 130, 60], [138, 104, 10], [60, 96, -40]], SPR) + f(96, 0.9),
    donut: () => `<circle cx="100" cy="106" r="76" fill="#E9B777" ${S()}/><path d="M30 96 q0 -64 70 -66 q70 2 70 66 q-6 22 -18 10 q-10 18 -22 2 q-12 16 -26 4 q-12 16 -26 0 q-14 14 -26 -2 q-12 12 -22 -14z" fill="${c.main}" ${S(4)}/>
      <ellipse cx="100" cy="102" rx="18" ry="13" fill="#FFF6EC" ${S(4)}/>` + sprinkles([[48, 70, 30], [70, 48, -20], [130, 52, 40], [148, 82, -10], [112, 42, 70]], SPR) + f(132, 0.75),
    cupcake: () => `<path d="M44 108 h112 l-14 74 h-84z" fill="${c.mid}" ${S()}/><g stroke="${OL}" stroke-width="3" opacity=".35"><path d="M70 110 l4 70 M100 110 v70 M130 110 l-4 70"/></g>
      <path d="M36 108 q-6 -30 26 -34 q0 -34 38 -34 q38 0 38 34 q32 4 26 34z" fill="${c.main}" ${S()}/><circle cx="100" cy="30" r="13" fill="#E5484D" ${S(4)}/><path d="M100 18 q6 -12 14 -14" fill="none" ${S(3.5)}/>` +
      sprinkles([[60, 82, 20], [124, 78, -30], [90, 62, 60]], SPR) + f(140, 0.75),
    strawberry: () => `<path d="M100 186 C40 150 22 100 34 74 C46 50 76 54 100 62 C124 54 154 50 166 74 C178 100 160 150 100 186Z" fill="#F0565E" ${S()}/>
      <path d="M60 60 l-6 -26 26 14 20 -24 20 24 26 -14 -6 26 q-40 -18 -80 0z" fill="#6CC28C" ${S(4)}/>` +
      [[62, 92], [136, 92], [74, 146], [126, 146], [100, 166], [52, 118], [148, 118]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="4.5" fill="#FFE07A"/>`).join('') + f(112, 0.85),
    icecream: () => `<path d="M58 112 L100 192 L142 112z" fill="#E9B777" ${S()}/><g stroke="#B9844A" stroke-width="3"><path d="M70 120 l46 46 M88 116 l38 38 M130 120 l-46 46 M112 116 l-38 38"/></g>
      <circle cx="100" cy="64" r="34" fill="${c.mid}" ${S()}/><path d="M48 112 q-14 -28 16 -38 q36 -12 72 0 q30 10 16 38 q-12 -8 -20 4 q-12 -10 -24 2 q-12 -12 -24 0 q-10 -12 -22 -2 q-6 -10 -14 -4z" fill="${c.main}" ${S()}/>
      <circle cx="100" cy="28" r="10" fill="#E5484D" ${S(4)}/>` + f(92, 0.75),
    popsicle: () => `<rect x="88" y="150" width="24" height="44" rx="10" fill="#E9B777" ${S()}/><path d="M54 70 q0 -52 46 -52 q46 0 46 52 v72 q0 14 -14 14 h-64 q-14 0 -14 -14z" fill="${c.main}" ${S()}/>
      <path d="M54 110 h92 v32 q0 14 -14 14 h-64 q-14 0 -14 -14z" fill="${c.mid}" ${S()}/><path d="M66 46 q4 -12 14 -16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>` + f(84, 0.8),
    watermelon: () => `<path d="M12 70 a88 88 0 0 0 176 0z" fill="#5CC08A" ${S()}/><path d="M26 70 a74 74 0 0 0 148 0z" fill="#fff"/><path d="M32 70 a68 68 0 0 0 136 0z" fill="#FF6F86"/><path d="M12 70 h176" ${S()}/>` +
      [[60, 112], [140, 112], [100, 124], [80, 92], [120, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="6" fill="${OL}"/>`).join('').slice(0, 9999) + f(86, 0.8).replace(/<ellipse[^>]*FF8FB1[^>]*\/>/g, ''),
    apple: () => `<path d="M100 54 c-28 -24 -80 -16 -80 44 c0 48 36 84 60 84 c12 0 12 -6 20 -6 c8 0 8 6 20 6 c24 0 60 -36 60 -84 c0 -60 -52 -68 -80 -44z" fill="${c.main}" ${S()}/>
      <path d="M100 54 q4 -28 20 -42" fill="none" ${S(6)}/><path d="M112 30 q30 -22 50 2 q-28 16 -50 -2z" fill="#6CC28C" ${S(4)}/><ellipse cx="50" cy="90" rx="10" ry="18" fill="#fff" opacity=".55"/>` + f(116, 0.9),
    latte: () => `<path d="M50 54 h100 l-12 128 h-76z" fill="#fff" ${S()}/><path d="M42 40 h116 l-4 16 h-108z" fill="${c.mid}" ${S()}/><path d="M60 22 h80 l6 18 h-92z" fill="${c.mid}" ${S()}/>
      <path d="M58 88 h84 l-5 56 h-74z" fill="${c.main}" ${S(4)}/>` + f(110, 0.75) + `<path d="M118 150 q8 -12 0 -18 q14 4 12 18z" fill="#6CC28C"/>`,
    pie: () => `<path d="M18 120 L182 120 L100 30 Z" fill="${c.main}" ${S()}/><path d="M14 120 h172 v22 q-86 18 -172 0z" fill="#E9B777" ${S()}/>
      <path d="M100 30 q-20 -6 -16 -18 q10 -8 16 2 q6 -10 16 -2 q4 12 -16 18z" fill="#fff" ${S(4)}/>` + f(88, 0.75),
    ginger: () => `<path d="M100 22 a30 30 0 0 1 30 30 q0 8 -4 14 h30 q16 0 16 14 q0 14 -16 14 h-24 l18 60 q4 16 -10 20 q-12 2 -18 -12 l-22 -40 -22 40 q-6 14 -18 12 q-14 -4 -10 -20 l18 -60 h-24 q-16 0 -16 -14 q0 -14 16 -14 h30 q-4 -6 -4 -14 a30 30 0 0 1 30 -30z" fill="#C98A52" ${S()}/>
      <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M44 86 q6 -6 12 0 M144 86 q6 -6 12 0 M70 168 q6 -6 12 0 M118 168 q6 -6 12 0"/></g>
      <circle cx="100" cy="104" r="6" fill="${c.main}" ${S(3)}/><circle cx="100" cy="124" r="6" fill="#8EE3B0" ${S(3)}/>` + f(50, 0.7)
  };
  return svg(k[kind]());
}

module.exports = { critter, flower, treat, icon, face, ICONS, OL };
