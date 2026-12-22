// Our own vector art for the Ultimate 2027 Planner: icons, motifs and covers. All drawn here, no outside artwork.

export const svg = (vb, inner, w, h = w, st = '') => `<svg viewBox="${vb}" width="${w}" height="${h}" style="${st}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

// ---- line icons (24 grid, stroke = currentColor) ----
export const I = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  list: '<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17" r="1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  wallet: '<rect x="3.5" y="6.5" width="17" height="13" rx="2.5"/><path d="M3.5 10h17M15.5 14.5h2"/><path d="M6 6.5 15 3.5l1 3"/>',
  piggy: '<path d="M5 11.5a6.5 5 0 0 1 12.5-1.5H19l1 2-1.5 1v2.5h-2l-1 2.5h-2l-.5-1.5h-3l-.5 1.5h-2l-1-2.8A5 5 0 0 1 5 11.5z"/><path d="M10 7.5h3"/>',
  book: '<path d="M4 5.5c3-1 5.5-.8 8 1 2.5-1.8 5-2 8-1v13c-3-1-5.5-.8-8 1-2.5-1.8-5-2-8-1z"/><path d="M12 6.5v13"/>',
  plane: '<path d="M10.5 13.5 4 11l1.5-1.5 7 .5 4.5-4.5a1.8 1.8 0 0 1 2.5 2.5L15 12.5l.5 7L14 21l-2.5-6.5-3 3v2l-1.5 1-1-3-3-1 1-1.5h2z"/>',
  house: '<path d="M4 20V10l8-6 8 6v10z"/><path d="M9.5 20v-6h5v6"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
  fork: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 10v11M16 3c-2 1.5-2.5 4-2.5 7H17V3zM17 10v11"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  bulb: '<path d="M9 17h6M10 20.5h4M12 3.5a5.5 5.5 0 0 0-3.5 9.8c.6.5 1 1.2 1 2V17h5v-1.7c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
  note: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 15h6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  sparkle: '<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10z"/>',
  dumbbell: '<path d="M3 12h2M19 12h2M7 8v8M17 8v8M5 9.5v5M19 9.5v5M7 12h10"/>',
  flower: '<circle cx="12" cy="10" r="2"/><path d="M12 8c0-3 3-4 3-1.5S13.5 9 12 8zm2 2c3 0 4 3 1.5 3S13 11.5 14 10zm-2 2c0 3-3 4-3 1.5S10.5 11 12 12zm-2-2c-3 0-4-3-1.5-3S11 8.5 10 10z"/><path d="M12 13v8M12 18c-2 0-3.5-1-4-2.5"/>',
  camera: '<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 7 10 4.5h4L15.5 7"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5"/><circle cx="7" cy="11" r="1.8"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>',
  layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  sticker: '<path d="M5 4.5h14v9l-6 6H5z"/><path d="M13 19.5v-4a2 2 0 0 1 2-2h4"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.5-1-2.6 0-1 .8-1.7 1.9-1.7h2.3A3.5 3.5 0 0 0 20.5 11 8 8 0 0 0 12 3.5z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
  briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5v-2h6v2M3.5 12.5h17"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  tv: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M9 21h6M9 3l3 3 3-3"/>',
  spark2: '<path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"/>',
};
export const icon = (k, s = 16, sw = 1.6) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[k] || ''}</svg>`;

// ---- motifs ----
// satin bow with two loops, knot and tails; c = main colour, d = shade
export const bow = (w, c, d = c, st = '') => svg('0 0 120 80', `
  <path d="M60 38C46 20 22 8 12 16 2 24 8 44 26 46 40 48 52 44 60 38z" fill="${c}"/>
  <path d="M60 38C74 20 98 8 108 16 118 24 112 44 94 46 80 48 68 44 60 38z" fill="${c}"/>
  <path d="M60 38C48 28 30 20 20 22c10 4 24 12 40 16zM60 38c12-10 30-18 40-16-10 4-24 12-40 16z" fill="${d}" fill-opacity=".45"/>
  <path d="M56 42 40 74l10-3 6 7 6-34zM64 42l16 32-10-3-6 7-6-34z" fill="${c}"/>
  <path d="M56 42 44 68l6-2 4 6zM64 42l12 26-6-2-4 6z" fill="${d}" fill-opacity=".35"/>
  <ellipse cx="60" cy="39" rx="8" ry="9" fill="${d}"/><ellipse cx="58" cy="37" rx="3" ry="3.5" fill="#fff" fill-opacity=".35"/>`, w, w * 2 / 3, st);

export const star4 = (w, c, st = '') => svg('0 0 24 24', `<path d="M12 1.5 14 10l8.5 2L14 14l-2 8.5L10 14 1.5 12 10 10z" fill="${c}"/>`, w, w, st);
export const moon = (w, c, st = '') => svg('0 0 24 24', `<path d="M17.5 16.5A8 8 0 0 1 9 4.2 8.5 8.5 0 1 0 19.8 15a8 8 0 0 1-2.3 1.5z" fill="${c}"/>`, w, w, st);
export const pearl = (w, st = '') => svg('0 0 20 20', `<defs><radialGradient id="pg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#F1ECF3"/><stop offset="1" stop-color="#CFC5D6"/></radialGradient></defs><circle cx="10" cy="10" r="9" fill="url(#pg)"/>`, w, w, st);

// forget-me-not sprig: 5-petal flowers on a curved stem
export const sprig = (w, petal, centre, leaf, st = '') => {
  const fl = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * .62}" rx="${r * .42}" ry="${r * .55}" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .28}" fill="${centre}"/></g>`;
  return svg('0 0 120 60', `<path d="M6 52C30 44 52 30 70 20 84 12 100 8 114 8" stroke="${leaf}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M34 42c-6-8-2-16 6-18-2 8-2 12-6 18zM62 25c-2-9 4-15 12-15-3 6-5 11-12 15zM88 13c4-7 11-8 16-5-5 3-9 5-16 5z" fill="${leaf}"/>
    ${fl(22, 46, 9)}${fl(50, 32, 11)}${fl(78, 18, 9)}${fl(104, 10, 7)}${fl(40, 22, 6)}`, w, w / 2, st);
};

// sweet pea / soft florals cluster for corners
export const bouquet = (w, a, b, leaf, st = '') => {
  const pea = (x, y, r, c, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C-${r} -${r * .2} -${r} -${r * 1.4} 0 -${r * 1.1} ${r} -${r * 1.4} ${r} -${r * .2} 0 0z" fill="${c}"/><path d="M0 0C-${r * .5} -${r * .1} -${r * .6} -${r * .7} 0 -${r * .55} ${r * .6} -${r * .7} ${r * .5} -${r * .1} 0 0z" fill="#fff" fill-opacity=".35"/></g>`;
  return svg('0 0 160 160', `<path d="M10 150C40 110 70 80 120 30M40 112C60 100 80 96 104 98M70 80C70 60 76 44 88 30" stroke="${leaf}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M52 100c-10-12-4-24 8-26-2 10-2 18-8 26zM96 52c4-12 16-14 24-10-8 4-14 8-24 10zM80 92c10-6 22-4 26 4-10 0-16-2-26-4z" fill="${leaf}"/>
    ${pea(120, 34, 16, a, 20)}${pea(100, 50, 13, b, -10)}${pea(88, 32, 11, b, 30)}${pea(108, 98, 13, a, 80)}${pea(62, 86, 12, a, -30)}${pea(40, 116, 10, b, 10)}${pea(130, 60, 9, b, 60)}`, w, w, st);
};

// thin double frame with scalloped corners (used on covers and dashboards)
export const scallopRow = (n, r, c) => Array.from({ length: n }, (_, i) => `<circle cx="${r + i * r * 2}" cy="0" r="${r}" fill="${c}"/>`).join('');
