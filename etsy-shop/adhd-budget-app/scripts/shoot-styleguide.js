// Screenshots the styleguide in every theme x mode, then builds one overview image.
// Usage: node scripts/shoot-styleguide.js [dsf=2]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.js';

const DSF = Number(process.argv[2] || 2);
const OUT = fileURLToPath(new URL('../screenshots/styleguide/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const THEMES = ['sage', 'peach', 'lavender', 'midnight'];
const server = await serve('src', 5181);
const browser = await chromium.launch();
const errors = [];
for (const theme of THEMES) {
  for (const mode of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DSF });
    page.on('console', (m) => m.type() === 'error' && errors.push(`${theme}/${mode}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${theme}/${mode}: ${e.message}`));
    page.on('request', (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && errors.push('external request ' + r.url()));
    await page.goto(`http://localhost:5181/styleguide.html?shot=1&theme=${theme}&mode=${mode}`);
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 8000 }).catch((e) => { console.log(errors.join('\n')); throw e; });
    await page.screenshot({ path: `${OUT}${theme}-${mode}.png`, fullPage: true });
    await page.close();
  }
}
// Overview: the top of each theme, light above dark.
const img = (f) => 'data:image/png;base64,' + readFileSync(OUT + f).toString('base64');
const names = { sage: 'Sage Linen', peach: 'Peach Sorbet', lavender: 'Lavender Haze', midnight: 'Midnight Calm' };
const html = `<body style="margin:0;background:#F4F1EC;font-family:sans-serif;padding:28px;display:grid;grid-template-columns:repeat(4,390px);gap:22px">
${THEMES.map((t) => `<div><div style="font:800 20px sans-serif;margin:0 0 10px;color:#2a2a2a">${names[t]}</div>
${['light', 'dark'].map((m) => `<div style="height:930px;overflow:hidden;border-radius:28px;margin-bottom:18px;box-shadow:0 10px 30px rgba(0,0,0,.15)"><img src="${img(`${t}-${m}.png`)}" style="width:390px;display:block"></div>`).join('')}</div>`).join('')}</body>`;
writeFileSync(OUT + 'overview.html', html);
const p = await browser.newPage({ viewport: { width: 4 * 390 + 3 * 22 + 56, height: 2 * 948 + 80 }, deviceScaleFactor: DSF });
await p.goto('file://' + OUT + 'overview.html');
await p.screenshot({ path: OUT + 'overview.png', fullPage: true });
await browser.close();
server.close();
console.log(errors.length ? errors.join('\n') : 'No console errors, no external requests.');
