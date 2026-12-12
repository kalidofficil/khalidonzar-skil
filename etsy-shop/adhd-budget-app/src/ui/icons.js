// Original line icons, 24x24, drawn with currentColor. icon('home') returns an SVG string.
const P = {
  home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v8.5a1 1 0 0 0 1 1H10v-5h4v5h2.5a1 1 0 0 0 1-1V10"/>',
  plan: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14h3M8 16.8h5"/>',
  spend: '<path d="M6.5 3.5h11v17l-2.75-1.6L12 20.5l-2.75-1.6L6.5 20.5z"/><path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3"/>',
  goals: '<path d="M8 4.5h8M9 4.5v2.2c-2.4 1-4 3.2-4 6.3 0 4 2.9 6.5 7 6.5s7-2.5 7-6.5c0-3.1-1.6-5.3-4-6.3V4.5"/><path d="M12 10.5v5M10.2 12.2c0-.9.8-1.4 1.8-1.4s1.8.5 1.8 1.2c0 1.8-3.6.9-3.6 2.6 0 .7.8 1.3 1.8 1.3s1.8-.4 1.8-1.3"/>',
  more: '<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5.5 12.5 4 4 9-9.5"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  bill: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17M7 14.5h4"/>',
  leaf: '<path d="M5 19c0-8 5-13.5 14-14-.2 9-5.5 14-13 14"/><path d="M5 19c3-3.5 6-6 9.5-8"/>',
  sprout: '<path d="M12 20v-7"/><path d="M12 13c0-3.5-2.5-6-6.5-6 0 3.5 2.5 6 6.5 6z"/><path d="M12 11.5c0-3 2.2-5.5 6.5-5.5 0 3-2.2 5.5-6.5 5.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.2v2.2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".6" fill="currentColor"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7.8v8.4M14.2 9.6c-.3-.8-1.2-1.3-2.2-1.3-1.3 0-2.2.7-2.2 1.6 0 2.3 4.6 1.2 4.6 3.6 0 1-1 1.7-2.4 1.7-1.1 0-2-.5-2.3-1.4"/>',
  pause: '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
  card: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M7 14.5h2.5"/>',
  chart: '<path d="M4.5 19.5h15"/><rect x="6" y="11" width="3" height="6" rx="1"/><rect x="10.5" y="7" width="3" height="10" rx="1"/><rect x="15" y="13" width="3" height="4" rx="1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3.5V5M12 19v1.5M20.5 12H19M5 12H3.5M18 6l-1 1M7 17l-1 1M18 18l-1-1M7 7 6 6"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  backspace: '<path d="M9 5.5h10a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3.5 12z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5h4"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  repeat: '<path d="M5 11V9.5A3.5 3.5 0 0 1 8.5 6H18l-2.5-2.5M19 13v1.5a3.5 3.5 0 0 1-3.5 3.5H6l2.5 2.5"/>',
  edit: '<path d="M5 19l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L9 18z"/><path d="M13.5 7.5l3 3"/>',
  trash: '<path d="M5 7h14M10 4.5h4M7 7l.8 11.5a1.5 1.5 0 0 0 1.5 1.5h5.4a1.5 1.5 0 0 0 1.5-1.5L17 7"/>',
  download: '<path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V5M7.5 9.5 12 5l4.5 4.5M5 19.5h14"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 3.5 3.5"/>',
  sparkle: '<path d="M12 4c.6 3.8 2.2 5.4 6 6-3.8.6-5.4 2.2-6 6-.6-3.8-2.2-5.4-6-6 3.8-.6 5.4-2.2 6-6z"/>',
  arrows: '<path d="M7 7.5h11l-3-3M17 16.5H6l3 3"/>',
  wallet: '<path d="M5 7.5h13a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A2 2 0 0 1 6.5 4.5h10"/><circle cx="16" cy="13.5" r="1.1" fill="currentColor"/>',
  focus: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  battery: '<rect x="3.5" y="7.5" width="15" height="9" rx="2.5"/><path d="M20.5 10.5v3"/><path d="M6.5 10.5v3M9.5 10.5v3"/>'
};

export const ICONS = Object.keys(P);

export function icon(name, { size, label, cls = '' } = {}) {
  const body = P[name] || P.sparkle;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  const wh = size ? ` width="${size}" height="${size}"` : '';
  return `<svg viewBox="0 0 24 24"${wh} class="${cls}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${body}</svg>`;
}

// Small illustrations for empty states and celebrations. Colours come from theme tokens.
export const ART = {
  sprout: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="100" rx="34" ry="8" fill="var(--surface-2)"/><path d="M40 86h40l-5 16H45z" fill="var(--accent)"/><path d="M60 86V58" stroke="var(--primary)" stroke-width="4" stroke-linecap="round"/><path d="M60 64c0-14-10-24-26-24 0 14 10 24 26 24z" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="3"/><path d="M60 58c0-12 9-21 24-21 0 12-9 21-24 21z" fill="var(--accent-soft)" stroke="var(--primary)" stroke-width="3"/><circle cx="92" cy="26" r="4" fill="var(--accent)"/><circle cx="24" cy="30" r="3" fill="var(--primary-soft)"/></svg>`,
  jar: (coins = 0, goal = 20) => {
    const h = Math.round(52 * Math.min(1, coins / goal));
    return `<svg viewBox="0 0 74 92" aria-hidden="true"><rect x="16" y="4" width="42" height="10" rx="4" fill="var(--accent)"/><path d="M14 18h46c4 0 6 3 6 7v52c0 7-5 11-12 11H20c-7 0-12-4-12-11V25c0-4 2-7 6-7z" fill="var(--surface-2)" stroke="var(--border)" stroke-width="2"/><clipPath id="jarclip"><path d="M14 18h46c4 0 6 3 6 7v52c0 7-5 11-12 11H20c-7 0-12-4-12-11V25c0-4 2-7 6-7z"/></clipPath><rect x="8" y="${88 - h}" width="58" height="${h}" fill="var(--accent)" clip-path="url(#jarclip)" opacity=".9"/>${coins ? `<circle cx="28" cy="${Math.max(30, 82 - h)}" r="6" fill="var(--accent-ink)" opacity=".25"/>` : ''}<path d="M18 28v40" stroke="var(--surface)" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`;
  },
  calendar: `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="22" y="28" width="76" height="70" rx="14" fill="var(--surface)" stroke="var(--border)" stroke-width="3"/><path d="M22 48h76" stroke="var(--border)" stroke-width="3"/><rect x="22" y="28" width="76" height="20" rx="10" fill="var(--primary-soft)"/><path d="M42 20v16M78 20v16" stroke="var(--primary)" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="66" r="6" fill="var(--accent)"/><circle cx="66" cy="66" r="6" fill="var(--surface-2)"/><circle cx="46" cy="84" r="6" fill="var(--surface-2)"/><path d="m60 82 6 6 12-14" stroke="var(--good)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  coins: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="98" rx="38" ry="8" fill="var(--surface-2)"/><g fill="var(--accent)" stroke="var(--accent-ink)" stroke-width="2.5"><ellipse cx="46" cy="86" rx="20" ry="7"/><path d="M26 86v-8c0 4 9 7 20 7s20-3 20-7v8"/><ellipse cx="46" cy="76" rx="20" ry="7"/><path d="M26 76v-8c0 4 9 7 20 7s20-3 20-7v8"/><ellipse cx="46" cy="66" rx="20" ry="7"/><ellipse cx="80" cy="84" rx="16" ry="6"/><path d="M64 84v-8c0 3 7 6 16 6s16-3 16-6v8"/><ellipse cx="80" cy="74" rx="16" ry="6"/></g><path d="M86 30c.6 6 3 8.5 9 9-6 .6-8.4 3-9 9-.6-6-3-8.4-9-9 6-.5 8.4-3 9-9z" fill="var(--primary)"/></svg>`
};
