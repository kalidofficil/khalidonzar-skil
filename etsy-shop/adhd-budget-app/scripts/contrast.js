// Checks every text/background pair in every theme against WCAG AA.
// Usage: node scripts/contrast.js   (exit code 1 if any pair fails)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url)), 'utf8');

// [fg, bg, minimum]. 4.5 for text, 3 for large numbers, icons and UI parts.
const PAIRS = [
  ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['text', 'surface-2', 4.5], ['text', 'bg-2', 4.5],
  ['text-muted', 'bg', 4.5], ['text-muted', 'surface', 4.5], ['text-muted', 'surface-2', 4.5],
  ['primary', 'surface', 4.5], ['primary', 'bg', 4.5], ['primary-contrast', 'primary', 4.5],
  ['primary-ink', 'primary-soft', 4.5], ['text', 'primary-soft', 4.5],
  ['accent-ink', 'accent-soft', 4.5], ['accent-contrast', 'accent', 4.5], ['text', 'accent-soft', 4.5],
  ['good', 'surface', 4.5], ['good', 'good-soft', 4.5],
  ['attention', 'surface', 4.5], ['attention-ink', 'attention-soft', 4.5], ['attention', 'bg', 4.5],
  ['info', 'surface', 4.5], ['info', 'info-soft', 4.5],
  ['hero-ink', 'hero-a', 4.5], ['hero-ink', 'hero-b', 4.5],
  ['chart-1', 'surface', 3]
];
const SOFT = ['chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6']; // reported only: charts always carry text labels

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const blocks = [...css.matchAll(/\[data-theme="(\w+)"\]\[data-mode="(\w+)"\]\s*\{([^}]*)\}/g)];
let fails = 0;
const lines = [];
for (const [, theme, mode, body] of blocks) {
  const v = Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
  const bad = [];
  let worst = Infinity;
  for (const [fg, bg, min] of PAIRS) {
    if (!v[fg] || !v[bg]) { bad.push(`missing --${!v[fg] ? fg : bg}`); continue; }
    const r = ratio(v[fg], v[bg]);
    worst = Math.min(worst, r);
    if (r < min) bad.push(`${fg} on ${bg}: ${r.toFixed(2)} < ${min}`);
  }
  const soft = SOFT.map((c) => `${c} ${ratio(v[c], v.surface).toFixed(1)}`).join(', ');
  fails += bad.length;
  lines.push(`${bad.length ? '✗' : '✓'} ${theme}/${mode}  lowest ${worst.toFixed(2)}  (charts: ${soft})`);
  for (const b of bad) lines.push('    ' + b);
}
if (blocks.length !== 8) { lines.push(`✗ expected 8 theme blocks, found ${blocks.length}`); fails++; }
console.log(lines.join('\n'));
if (fails) { console.log(`\n${fails} contrast problem(s).`); process.exit(1); }
console.log('\nAll pairs pass AA.');
