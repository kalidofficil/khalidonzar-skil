// Vector stickers drawn by us. Each sticker is {pack, kind, ...}; stickerSvg(s, theme, size) draws it.
// Text is typeset by us, so it is always spelled right. The same SVGs are exported as transparent PNGs.
import { I, bow, sprig, moon, star4 } from './art.mjs';
import { illo, PAL } from './illus.mjs';

const X = { // extra icons for stickers
  tooth: '<path d="M7 4c-2.5 0-3.5 2.5-3 5 .4 2 1.5 3 1.8 5.5.4 3.5 1 6 2.4 6 1.6 0 1.4-5 3.8-5s2.2 5 3.8 5c1.4 0 2-2.5 2.4-6 .3-2.5 1.4-3.5 1.8-5.5.5-2.5-.5-5-3-5-2 0-3 1-5 1s-3-1-5-1z"/>',
  scissors: '<circle cx="6.5" cy="17" r="2.8"/><circle cx="17.5" cy="17" r="2.8"/><path d="M8.5 15 18 4M15.5 15 6 4"/>',
  nail: '<path d="M8 21V11a4 4 0 0 1 8 0v10z"/><path d="M10 9.5a2 2 0 0 1 4 0V13h-4z"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  cake: '<path d="M4 20h16v-7H4z"/><path d="M4 15c2 1.5 4 1.5 5.3 0s4-1.5 5.4 0 4 1.5 5.3 0M12 13V9M12 6.5V6"/>',
  balloon: '<path d="M12 15c3.5 0 6-3 6-6.5S15.5 3 12 3 6 5 6 8.5 8.5 15 12 15z"/><path d="M12 15l-1 2h2zM12 17c0 2 2 2.5 1 4.5"/>',
  wine: '<path d="M8 3h8l-.5 5a3.5 3.5 0 0 1-7 0z"/><path d="M12 11.5V20M8.5 20.5h7"/>',
  flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2 0 2.8 5 1.6 5 4.4 0 1.2-1 2.1-2.5 2.1-1 0-2-.5-2.5-1.5M12 6v1.5M12 16.5V18"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 14.5h4"/>',
  receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  jar: '<path d="M7 6h10v2c1.5 1 2 2.5 2 4v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-6c0-1.5.5-3 2-4z"/><path d="M7 3.5h10V6H7zM10 14h4"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18l-1.5-3.5h-15z"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3M5 16l3 3"/>',
  cap: '<path d="M2.5 9 12 5l9.5 4-9.5 4z"/><path d="M6.5 11v4.5c3.5 2.5 7.5 2.5 11 0V11M21.5 9v5"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  present: '<rect x="3.5" y="4.5" width="17" height="11" rx="1.5"/><path d="M12 15.5V20M8 20h8M7 12l3-3 2 2 4-4"/>',
  bath: '<path d="M3.5 12h17v2a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5z"/><path d="M6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/><circle cx="14" cy="8" r="1"/><circle cx="17" cy="6" r="1.4"/>',
  bottle: '<path d="M10 3h4v3l1.5 2v12a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V8L10 6z"/><path d="M8.5 12h7"/>',
  tea: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3c-1 1.5 1 2 0 3.5M12 3c-1 1.5 1 2 0 3.5"/>',
  pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="m9.5 8.5 5 7"/>',
  shoe: '<path d="M3 16.5V10l4 1 3-3 3 4c2 1.5 5 1.5 7 2.5 1 .5 1 2.5 0 2.5H4a1 1 0 0 1-1-1z"/><path d="M3 18.5h18"/>',
  bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9 12 16h-6M14 6h2.5"/>',
  wave: '<path d="M3 15c2 0 2-1.5 4.5-1.5S9.5 15 12 15s2-1.5 4.5-1.5S18.5 15 21 15M3 19c2 0 2-1.5 4.5-1.5S9.5 19 12 19s2-1.5 4.5-1.5S18.5 19 21 19"/><circle cx="14" cy="6" r="2"/><path d="m8 11 4-3 3 2"/>',
  steps: '<path d="M7 4c-2 0-2.5 3-2.5 5S6 12 7 12s2-1 2-3-.5-5-2-5zM5 14h4l-.5 3a1.5 1.5 0 0 1-3 0zM17 8c-2 0-2.5 3-2.5 5S16 16 17 16s2-1 2-3-.5-5-2-5zM15 18h4l-.5 2a1.5 1.5 0 0 1-3 0z"/>',
  mat: '<rect x="4" y="5" width="12" height="14" rx="2"/><path d="M16 7a2.5 2.5 0 0 1 0 5"/><circle cx="18.5" cy="16.5" r="2.5"/>',
  stretch: '<circle cx="12" cy="5" r="2"/><path d="M5 10l7-2 7 2M12 8v6l-4 6M12 14l4 6"/>',
  latte: '<path d="M6 8h11l-1.5 11a2 2 0 0 1-2 1.5h-4a2 2 0 0 1-2-1.5z"/><path d="M5 5.5h13V8H5zM10 13.5c1-1.2 2-1.2 3 0-1 1-2 1.5-1.5 2.5"/>',
  macaron: '<path d="M4 10a8 4 0 0 1 16 0zM4 14a8 4 0 0 0 16 0z"/><path d="M3.5 12h17"/>',
  clip: '<path d="M8 12V6.5a3.5 3.5 0 0 1 7 0v10a5 5 0 0 1-10 0V8"/><path d="M12 8v8.5a1.5 1.5 0 0 1-3 0V12"/>',
  binder: '<path d="M5 12h14l-1.5 8h-11z"/><path d="M8 12 7 4h2l1 8M16 12l1-8h-2l-1 8"/>',
  washi: '<circle cx="10" cy="12" r="7"/><circle cx="10" cy="12" r="2.5"/><path d="M10 5h10v5H15"/>',
  stamp: '<path d="M5 4h14v16H5z" stroke-dasharray="2 1.8"/><path d="M8 15l3-4 2 2 3-4M8 7h8"/>',
  pin: '<circle cx="12" cy="8" r="4.5"/><path d="M12 12.5V21"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M10 4.5l2 2 2-2M10 19.5l2-2 2 2"/>',
  tree: '<path d="M12 3 6 11h3l-4 6h14l-4-6h3z"/><path d="M12 17v4"/>',
  tulip: '<path d="M12 21V11M8 4c0 4 1 7 4 7s4-3 4-7l-2 2-2-3-2 3z"/><path d="M12 17c-2 0-4-1-5-3M12 15c2 0 3.5-1 4-2.5"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 1-4 0"/>',
  lemon: '<ellipse cx="12" cy="13" rx="8" ry="6.5" transform="rotate(-30 12 13)"/><path d="M15 6c1-2 3-3 5-2"/>',
  shell: '<path d="M12 20c-5 0-8-4-8-8 0-5 4-8 8-8s8 3 8 8c0 4-3 8-8 8z"/><path d="M12 20V6M12 20 7 8M12 20l5-12M12 20 4.5 12M12 20l7.5-8"/>',
  pumpkin: '<path d="M12 7c-5 0-8 2.5-8 6.5S7 20 12 20s8-2.5 8-6.5S17 7 12 7z"/><path d="M12 7c-2 2-2 11 0 13M12 7c2 2 2 11 0 13M12 7V4l2-1"/>',
  mapleleaf: '<path d="M12 3l1.5 4 3-1.5-1 4 4 .5-3 3 1 3-4-1-1.5 4-1.5-4-4 1 1-3-3-3 4-.5-1-4 3 1.5z"/><path d="M12 15v6"/>',
  mitten: '<path d="M8 21h8v-3H8zM8 18V9a4 4 0 0 1 8 0v9"/><path d="M8 13c-2.5-1-3.5-3.5-2-5s3 0 2 2"/>',
  cocoa: '<path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 11h1a2.5 2.5 0 0 1 0 5h-1"/><circle cx="9" cy="7" r="1.6"/><circle cx="12.5" cy="6.5" r="1.4"/>',
  sunflower: '<circle cx="12" cy="10" r="3"/><path d="M12 3v2M12 15v2M5 10h2M17 10h2M7 5l1.4 1.4M15.6 13.6 17 15M7 15l1.4-1.4M15.6 6.4 17 5M12 17v4"/>',
  kite: '<path d="M12 2.5 18 9l-6 9-6-9z"/><path d="M12 2.5V18M6 9h12M12 18c0 2-2 2-2 3.5"/>',
};
const ico = (k) => X[k] || I[k] || '';

const S = [];
const add = (pack, list) => list.forEach((x) => S.push({ pack, ...x }));

// 1. functional planning (30)
add('Planning essentials', [
  ...['To do', 'Today', 'Due', 'Notes', 'Plans', 'Reminder'].map((t, i) => ({ kind: 'label', shape: ['pill', 'scallop', 'oval', 'tab', 'pill', 'scallop'][i], text: t, tone: i % 3, w: 104 })),
  ...['Important', 'Urgent', 'Pending', 'Done'].map((t, i) => ({ kind: 'label', shape: 'flag', text: t, tone: i % 3, w: 104 })),
  ...[0, 1, 2].map((i) => ({ kind: 'sticky', tone: i, w: 78 })),
  ...[0, 1, 2].map((i) => ({ kind: 'highlight', tone: i, w: 120 })),
  ...[0, 1].map((i) => ({ kind: 'checklist', tone: i, w: 84 })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ kind: 'num', n, tone: n % 3, w: 40 })),
  { kind: 'arrow', tone: 0, w: 90 }, { kind: 'arrow', tone: 1, w: 90, flip: true },
]);
// 2. appointments (12)
add('Appointments & events', [['heart', 'Doctor'], ['tooth', 'Dentist'], ['scissors', 'Hair'], ['nail', 'Nails'], ['briefcase', 'Meeting'], ['phone', 'Call'], ['cake', 'Birthday'], ['balloon', 'Party'], ['wine', 'Date night'], ['plane', 'Travel'], ['flag', 'Deadline'], ['coin', 'Pay day']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 3. work & study (10)
add('Work & study', [['laptop', 'Work'], ['briefcase', 'Office'], ['book', 'Study'], ['pencil', 'Homework'], ['note', 'Exam'], ['present', 'Present'], ['mail', 'Email'], ['target', 'Focus'], ['flag', 'Due'], ['cap', 'Class']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 4. self-care (12)
add('Self-care', [['bath', 'Bath'], ['bottle', 'Skincare'], ['bed', 'Sleep'], ['drop', 'Water'], ['leaf', 'Walk'], ['mat', 'Yoga'], ['tea', 'Tea time'], ['pen', 'Journal'], ['moon', 'Rest day'], ['smile', 'Face mask'], ['pill', 'Vitamins'], ['heart', 'Me time']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 5. finance (10)
add('Money', [['coin', 'Pay day'], ['receipt', 'Bills due'], ['jar', 'Savings'], ['wallet', 'No spend'], ['list', 'Budget'], ['coin', 'Coins'], ['wallet', 'Wallet'], ['card', 'Card'], ['receipt', 'Receipt'], ['star', 'Goal met']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 6. fitness (8)
add('Fitness', [['dumbbell', 'Gym'], ['shoe', 'Run'], ['mat', 'Pilates'], ['bike', 'Cycle'], ['steps', 'Steps'], ['stretch', 'Stretch'], ['wave', 'Swim'], ['moon', 'Rest']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 7. flowers (12)
add('Flowers', Array.from({ length: 12 }, (_, i) => ({ kind: 'flower', v: i % 4, tone: Math.floor(i / 4), w: [110, 70, 80, 96][i % 4] })));
// 8. bows & ribbons (12)
add('Bows & ribbons', [
  ...[0, 1, 2, 0, 1, 2].map((t, i) => ({ kind: 'bow', tone: t, w: i < 3 ? 84 : 58 })),
  ...['hello', 'today', 'this week'].map((t, i) => ({ kind: 'banner', text: t, tone: i, w: 140 })),
  ...[0, 1, 2].map((t) => ({ kind: 'ribbon', tone: t, w: 120 })),
]);
// 9. coffee & stationery (10)
add('Coffee & stationery', [['cup', ''], ['latte', ''], ['macaron', ''], ['clip', ''], ['binder', ''], ['pen', ''], ['washi', ''], ['mail', ''], ['stamp', ''], ['pin', '']].map(([ic], i) => ({ kind: 'icon', ic, tone: i % 3, w: 58 })));
// 10. seasonal (16)
add('Seasons', [['snow', 'Winter'], ['mitten', ''], ['cocoa', ''], ['tree', ''], ['tulip', 'Spring'], ['umbrella', ''], ['kite', ''], ['flower', ''], ['sunflower', 'Summer'], ['lemon', ''], ['shell', ''], ['sun', ''], ['mapleleaf', 'Autumn'], ['pumpkin', ''], ['tea', ''], ['leaf', '']].map(([ic, t], i) => (t ? { kind: 'badge', ic, text: t, tone: Math.floor(i / 4) % 3 } : { kind: 'icon', ic, tone: Math.floor(i / 4) % 3, w: 58 })));
// 11. words (20)
add('Little words', ["you've got this", 'one step at a time', 'done!', 'proud of you', 'rest is productive', 'small wins', 'today', 'important', "don't forget", 'yay!', 'good vibes', 'self-care', 'focus', 'keep going', 'breathe', 'well done', 'new month', 'hello 2027', 'treat yourself', 'you did it'].map((t, i) => ({ kind: 'word', text: t, tone: i % 3, script: i % 2 === 0 })));

// 12. dates 1-31 (31)
add('Dates', Array.from({ length: 31 }, (_, i) => ({ kind: 'num', n: i + 1, tone: i % 3, w: 44 })));
// 13. months & days (19)
add('Months & days', [
  ...['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((t, i) => ({ kind: 'label', shape: ['tab', 'scallop', 'pill'][i % 3], text: t, tone: i % 3, w: 120 })),
  ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((t, i) => ({ kind: 'label', shape: 'oval', text: t, tone: i % 3, w: 112 })),
]);
// 14. mood & weather (12)
add('Mood & weather', [['smile', 'Happy'], ['heart', 'Loved'], ['leaf', 'Calm'], ['star', 'Proud'], ['moon', 'Tired'], ['bulb', 'Inspired'], ['sun', 'Sunny'], ['umbrella', 'Rainy'], ['snow', 'Snowy'], ['kite', 'Windy'], ['drop', 'Showers'], ['sunflower', 'Warm']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 15. habits (12)
add('Habits', [['book', 'Read'], ['leaf', 'Meditate'], ['drop', '8 glasses'], ['steps', '10k steps'], ['bed', 'Early night'], ['pill', 'Vitamins'], ['pen', 'Journal'], ['phone', 'No phone'], ['fork', 'Cook at home'], ['mat', 'Move'], ['music', 'Practice'], ['heart', 'Gratitude']].map(([ic, t], i) => ({ kind: 'badge', ic, text: t, tone: i % 3 })));
// 16. big moments (10)
add('Big moments', ['new year', 'birthday', 'anniversary', 'holiday', 'vacation', 'payday', 'moving day', 'first day', 'celebrate', 'family day'].map((t, i) => ({ kind: 'banner', text: t, tone: i % 3, w: 140 })));

// 17-24. illustrated cuties: soft pastel fills, navy outline, white die-cut border (drawn in illus.mjs)
const ill = (pack, names, w = 84) => add(pack, names.map((n) => ({ kind: 'illo', n, w })));
ill('Cozy coffee & books', ['coffee', 'latte', 'tea', 'books', 'openbook', 'bookmark']);
ill('Cute stationery', ['pencil', 'pen', 'paperclip', 'washi', 'notebook', 'envelope', 'calendar', 'scissors']);
ill('Study & work cuties', ['laptop', 'gradcap', 'bulb', 'clock', 'checklist', 'briefcase']);
ill('Shopping & money', ['piggy', 'coins', 'wallet', 'bag', 'receipt', 'card', 'gift']);
ill('Pamper cuties', ['candle', 'bath', 'plant', 'mask', 'sleep', 'water']);
ill('Holiday cuties', ['snowflake', 'heart', 'tulip', 'umbrella', 'sun', 'icecream', 'shell', 'leaf', 'pumpkin', 'tree', 'cake', 'balloon']);
ill('Hearts, bows & sparkles', ['star', 'sparkles', 'bow', 'hearts', 'moon', 'ribbon', 'cloud', 'flower', 'strawberry']);
add('Sweet words', [['coffee', 'coffee first'], ['star', 'you did it!'], ['bag', 'treat yourself'], ['books', 'study time'], ['candle', 'self-care day'], ['piggy', 'pay day!'], ['openbook', 'bookworm'], ['sparkles', 'make it happen'], ['moon', 'sweet dreams'], ['sun', 'happy day'], ['heart', 'love this'], ['checklist', 'all done']].map(([n, text], i) => ({ kind: 'illoword', n, text, tone: i % 3, w: 150 })));

export const STICKERS = S;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;');
export function stickerSvg(s, T, size) {
  const navy = T.dark ? '#283052' : T.navy;
  const tones = [[T.acc, '#FFFFFF'], [T.blush, navy], [T.dark ? '#3A4270' : T.soft, T.dark ? '#ECE7F5' : navy]];
  const [bg, fg] = tones[s.tone || 0];
  const W = '#FFFFFF';
  const out = (vb, w, h, inner) => `<svg viewBox="${vb}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">${inner}</svg>`;
  const die = 'stroke="#FFFFFF" stroke-width="5" paint-order="stroke"';
  const txt = (x, y, t, fs, col, fam = 'Jost', wt = 500, ls = 1.6, extra = '') => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${fs}" font-weight="${wt}" letter-spacing="${ls}" fill="${col}" text-anchor="middle" dominant-baseline="middle" ${extra}>${esc(t)}</text>`;
  const ic = (k, x, y, sz, col, sw = 1.6) => `<g transform="translate(${x} ${y}) scale(${sz / 24})" fill="none" stroke="${col}" stroke-width="${sw * 24 / sz}" stroke-linecap="round" stroke-linejoin="round">${ico(k)}</g>`;
  const w = size;
  switch (s.kind) {
    case 'label': {
      const L = s.text.toUpperCase();
      const lw = Math.max(80, L.length * 9 + 34), lh = 32;
      let shape;
      if (s.shape === 'pill') shape = `<rect x="0" y="0" width="${lw}" height="${lh}" rx="16" fill="${bg}" ${die}/>`;
      if (s.shape === 'oval') shape = `<ellipse cx="${lw / 2}" cy="${lh / 2}" rx="${lw / 2}" ry="${lh / 2 + 2}" fill="${bg}" ${die}/>`;
      if (s.shape === 'tab') shape = `<path d="M0 6a6 6 0 0 1 6-6h${lw - 12}a6 6 0 0 1 6 6v${lh - 6}H0z" fill="${bg}" ${die}/>`;
      if (s.shape === 'flag') shape = `<path d="M0 0h${lw}l-12 ${lh / 2} 12 ${lh / 2}H0z" fill="${bg}" ${die}/>`;
      if (s.shape === 'scallop') { const n = Math.round(lw / 12); shape = `<path d="M6 0${Array.from({ length: n }, (_, i) => ` a${lw / n / 2 - .1} 4 0 0 1 ${lw / n - 0.2} 0`).join('')} V${lh} ${Array.from({ length: n }, () => ` a${lw / n / 2 - .1} 4 0 0 1 -${lw / n - 0.2} 0`).join('')}z" fill="${bg}" ${die} transform="translate(-6 0)"/>`; }
      const inner = `${shape}<rect x="4" y="4" width="${lw - 8 - (s.shape === 'flag' ? 10 : 0)}" height="${lh - 8}" rx="${s.shape === 'pill' ? 12 : 3}" fill="none" stroke="${fg}" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="${s.shape === 'scallop' ? '2 2' : '0'}"/>${txt((lw - (s.shape === 'flag' ? 10 : 0)) / 2, lh / 2 + 1, L, 11.5, fg)}`;
      return out(`-4 -4 ${lw + 8} ${lh + 8}`, (lw + 8) * size / 112, (lh + 8) * size / 112, inner);
    }
    case 'sticky': return out('-4 -4 88 88', w, w, `<path d="M0 0h80v60l-20 20H0z" fill="${bg}" ${die}/><path d="M60 80V64a4 4 0 0 1 4-4h16z" fill="${fg}" fill-opacity=".2"/><path d="M10 22h50M10 36h50M10 50h36" stroke="${fg}" stroke-opacity=".3"/><rect x="28" y="-6" width="24" height="10" rx="2" fill="${T.gold}" fill-opacity=".85" transform="rotate(-6 40 0)"/>`);
    case 'highlight': return out('-4 -4 128 28', w, w * 28 / 128, `<path d="M2 3 118 0l2 10-2 10L2 18l-2-8z" fill="${bg}" fill-opacity=".85" ${die}/>`);
    case 'checklist': return out('-4 -4 92 104', w, w * 104 / 92, `<rect width="84" height="96" rx="10" fill="${W}" stroke="${bg}" stroke-width="2"/><rect width="84" height="22" rx="10" fill="${bg}"/><rect y="12" width="84" height="10" fill="${bg}"/>${txt(42, 12, 'CHECKLIST', 9, fg)}${[0, 1, 2, 3].map((i) => `<rect x="10" y="${32 + i * 16}" width="10" height="10" rx="3" fill="none" stroke="${T.acc}" stroke-width="1.3"/><path d="M26 ${41 + i * 16}h48" stroke="${T.line}" />`).join('')}`);
    case 'num': return out('-4 -4 48 48', w, w, `<circle cx="20" cy="20" r="20" fill="${bg}" ${die}/><circle cx="20" cy="20" r="16" fill="none" stroke="${fg}" stroke-opacity=".4" stroke-width=".8"/>${txt(20, 21.5, String(s.n), 20, fg, 'Corm', 700, 0)}`);
    case 'arrow': return out('-4 -4 98 48', w, w * 48 / 98, `<g transform="${s.flip ? 'scale(-1 1) translate(-90 0)' : ''}"><path d="M4 30C24 6 54 4 78 18" fill="none" stroke="${bg}" stroke-width="3.5" stroke-linecap="round"/><path d="M68 10l12 9-14 5" fill="none" stroke="${bg}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    case 'badge': {
      const L = s.text.toUpperCase(); const lw = Math.max(92, L.length * 8.6 + 46);
      return out(`-4 -4 ${lw + 8} 44`, (lw + 8) * size / 112, 44 * size / 112, `<rect width="${lw}" height="36" rx="18" fill="${bg}" ${die}/><circle cx="18" cy="18" r="13" fill="${W}" fill-opacity="${s.tone === 0 ? .25 : .7}"/>${ic(s.ic, 8, 8, 20, fg, 1.7)}${txt(18 + (lw - 18) / 2 + 2, 19, L, 11, fg)}`);
    }
    case 'icon': return out('-6 -6 60 60', w * .75, w * .75, `<circle cx="24" cy="24" r="24" fill="${bg}" ${die}/>${ic(s.ic, 10, 10, 28, fg, 1.6)}`);
    case 'flower': {
      const pal = [[T.acc, T.gold], [T.blush, T.gold], ['#9FB0D0', T.gold]][s.tone];
      if (s.v === 0) return sprig(s.w, pal[0], pal[1], T.dark ? '#8C93B4' : '#9BA3BC');
      const fl = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="${-r * .62}" rx="${r * .44}" ry="${r * .58}" fill="${pal[0]}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .3}" fill="${pal[1]}"/></g>`;
      if (s.v === 1) return out('-4 -4 48 48', s.w * .7, s.w * .7, `<circle cx="20" cy="20" r="22" fill="#fff"/>${fl(20, 20, 20)}`);
      if (s.v === 2) return out('-4 -4 68 58', s.w, s.w * 58 / 68, `<path d="M30 54C30 40 28 30 30 20M30 40c-8-2-14-8-14-14 8 0 13 6 14 14zM30 34c6-2 12-6 14-12-8 0-13 4-14 12z" stroke="#9BA3BC" stroke-width="1.6" fill="#B8BFD3"/>${fl(30, 14, 12)}${fl(14, 28, 8)}${fl(46, 26, 7)}`);
      return out('-4 -4 108 44', s.w, s.w * 44 / 108, `<path d="M4 36C30 30 60 18 96 10" stroke="#9BA3BC" stroke-width="1.8" fill="none"/>${fl(14, 32, 7)}${fl(36, 26, 9)}${fl(60, 18, 8)}${fl(82, 12, 7)}${fl(98, 8, 5)}`);
    }
    case 'bow': { const c = [T.acc, T.blush, T.dark ? '#B9C6E0' : '#9FB0D0'][s.tone]; return bow(s.w, c, T.dark ? '#121628' : T.navy); }
    case 'illo': return `<svg viewBox="-8 -8 80 80" width="${w}" height="${w}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">${illo(s.n, PAL[T.pal || 'light'], 'die')}${illo(s.n, PAL[T.pal || 'light'])}</svg>`;
    case 'illoword': {
      const P2 = PAL[T.pal || 'light'], tw = Math.round(s.text.length * 9.4 + 34);
      const fill = [P2.a, P2.p, P2.b][s.tone || 0];
      return out(`-6 -6 ${tw + 70} 62`, w * (tw + 70) / 150, w * 62 / 150, `<rect x="34" y="12" width="${tw}" height="30" rx="15" fill="${fill}" stroke="#FFFFFF" stroke-width="9"/><rect x="34" y="12" width="${tw}" height="30" rx="15" fill="${fill}" stroke="${P2.o}" stroke-width="1.8"/>${txt(42 + tw / 2, 28, s.text, 21, P2.o, 'Pinyon', 400, 0)}<g transform="translate(-2 0) scale(.78)">${illo(s.n, P2, 'die')}${illo(s.n, P2)}</g>`);
    }
    case 'banner': return out('-6 -4 152 46', w, w * 46 / 152, `<path d="M0 10h16v22H0l6-11z" fill="${bg}" fill-opacity=".7"/><path d="M140 10h-16v22h16l-6-11z" fill="${bg}" fill-opacity=".7"/><path d="M12 4h116v26H12z" fill="${bg}" ${die}/>${txt(70, 18, s.text, 19, fg, 'Pinyon', 400, 0)}`);
    case 'ribbon': return out('-4 -4 128 36', w, w * 36 / 128, `<path d="M0 14C30 0 50 26 70 12S106 4 120 14l-4 6c-14-8-30-2-46 8S26 18 4 22z" fill="${bg}" ${die}/>`);
    case 'word': {
      const scr = s.script; const fs = scr ? 30 : 13; const lw = scr ? s.text.length * 8.6 + 40 : s.text.length * 9.4 + 40;
      return out(`-6 -6 ${lw + 12} 52`, (lw + 12) * .78, 52 * .78, `<rect width="${lw}" height="40" rx="${scr ? 20 : 8}" fill="${bg}" ${die}/>${scr ? '' : `<rect x="4" y="4" width="${lw - 8}" height="32" rx="5" fill="none" stroke="${fg}" stroke-opacity=".35" stroke-width=".8"/>`}${txt(lw / 2, scr ? 22 : 21, scr ? s.text : s.text.toUpperCase(), fs, fg, scr ? 'Pinyon' : 'Jost', scr ? 400 : 500, scr ? 0 : 1.8)}`);
    }
  }
  return '';
}
