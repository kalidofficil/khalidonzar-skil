/*
 * WCAG contrast check for every text/background pair the app uses.
 * Run: node tests/contrast-check.js
 * AA rule: normal text >= 4.5, large text (24px, or 18.66px bold) >= 3.0,
 * non-text parts like progress bars and input borders >= 3.0.
 */
'use strict';
const C = {
  cream: '#FBF4F2', blush: '#F8DCDC', rose: '#A3506B', roseSoft: '#EDB9C4',
  plum: '#2E1F2A', plumMuted: '#5E4A57', mint: '#0A7C6A', mintSoft: '#D9F1EA',
  mintLight: '#7FD6BF', white: '#FFFFFF'
};
function lum(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
// [foreground, background, where it is used, needed ratio]
const PAIRS = [
  ['plum', 'cream', 'Body text on page', 4.5],
  ['plum', 'blush', 'Text on blush panels', 4.5],
  ['plum', 'white', 'Text in cards and inputs', 4.5],
  ['plumMuted', 'cream', 'Small labels on page', 4.5],
  ['plumMuted', 'white', 'Small labels in cards', 4.5],
  ['plumMuted', 'blush', 'Small labels on blush', 4.5],
  ['white', 'rose', 'Next-step card text, main buttons', 4.5],
  ['rose', 'white', 'Done button text (white pill on rose card)', 4.5],
  ['rose', 'cream', 'Rose italic heading word (large text)', 3.0],
  ['rose', 'cream', 'Rose italic heading word (if judged as normal text)', 4.5],
  ['mint', 'cream', 'Mint numbers / wins text on page', 4.5],
  ['mint', 'mintSoft', 'Big mint number on mint-soft panel (large text, 32px)', 3.0],
  ['mint', 'mintSoft', 'Small mint text on mint-soft (NOT used: labels there are plum)', 4.5],
  ['mint', 'white', 'Mint text in white cards', 4.5],
  ['plum', 'mintSoft', 'Small labels on mint-soft panel', 4.5],
  ['plum', 'roseSoft', 'Plum text on rose-soft', 4.5],
  ['mint', 'mintSoft', 'Progress bar fill vs track (non-text)', 3.0],
  ['plumMuted', 'cream', 'Input borders (non-text)', 3.0],
  ['mintLight', 'cream', 'Mint light as TEXT on cream (not used for text)', 4.5]
];
let fails = 0;
console.log('Foreground on background'.padEnd(26), 'ratio'.padStart(6), ' need', ' result', ' use');
for (const [f, b, use, need] of PAIRS) {
  const r = ratio(C[f], C[b]);
  const ok = r >= need;
  if (!ok && !use.toLowerCase().includes('not used')) fails++;
  console.log(`${f} on ${b}`.padEnd(26), r.toFixed(2).padStart(6), String(need).padStart(5), ok ? '  PASS ' : '  FAIL ', use);
}
console.log(fails ? `\n${fails} pair(s) the app relies on FAIL` : '\nEvery pair the app relies on passes AA.');
process.exitCode = fails ? 1 : 0;
