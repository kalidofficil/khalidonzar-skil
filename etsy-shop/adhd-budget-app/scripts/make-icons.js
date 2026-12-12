// Renders the PNG app icons from icons/icon.svg. Run once after changing the icon.
// Usage: node scripts/make-icons.js
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = fileURLToPath(new URL('../src/icons/', import.meta.url));

const svg = await readFile(DIR + 'icon.svg', 'utf8');
// Maskable: full-bleed square, mark kept inside the 80% safe zone.
const maskable = svg.replace('rx="120"', 'rx="0"').replace('<g ', '<g transform="translate(51.2 51.2) scale(0.8)" ');

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, src] of [['icon-180.png', 180, svg], ['icon-192.png', 192, svg], ['icon-512.png', 512, svg], ['icon-maskable-512.png', 512, maskable]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${src}`);
  await page.screenshot({ path: DIR + name, omitBackground: true });
  console.log('wrote', name);
}
await browser.close();
