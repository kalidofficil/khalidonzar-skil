// Screenshots of the real app in screenshot mode (sample data, frozen date).
// Usage: node scripts/shoot-app.js screens=home,plan themes=sage modes=light size=phone dsf=1 out=screenshots/app
// A screen can add a step after "+": home+ql (open quick log with an amount), onboarding+3 (go to step 3), home+how.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const screens = (args.screens || 'home').split(',');
const themes = (args.themes || 'sage').split(',');
const modes = (args.modes || 'light').split(',');
const SIZES = { phone: [390, 844], laptop: [1440, 900], tablet: [834, 1194] };
const [w, h] = SIZES[args.size || 'phone'];
const dsf = Number(args.dsf || 1);
const full = args.full === '1';
const OUT = fileURLToPath(new URL('../' + (args.out || 'screenshots/app') + '/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const port = 5190 + Math.floor(Math.random() * 50);
const server = await serve(args.dir || 'src', port);
const browser = await chromium.launch();
const problems = [];

const STEPS = {
  ql: async (p) => { await p.click('.fab'); for (const k of ['1', '2', '.', '4', '0']) await p.click(`.key[data-k="${k}"]`); await p.click('.cat >> nth=0'); },
  qlin: async (p) => { await p.click('.fab'); await p.click('[data-act="ql-kind"][data-k="in"]'); for (const k of ['8', '5']) await p.click(`.key[data-k="${k}"]`); await p.click('.cat >> nth=1'); },
  how: async (p) => { await p.click('[data-act="how-number"] >> nth=0'); },
  cover: async (p) => { await p.click('[data-act="cover"]'); },
  focus: async (p) => { await p.click('[data-act="focus-on"]'); },
  click: async (p, sel) => { await p.click(sel); }
};

for (const theme of themes) for (const mode of modes) for (const spec of screens) {
  const [screen, step, ...rest] = spec.split('+');
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  page.on('pageerror', (e) => problems.push(`${spec}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`${spec}: ${m.text()}`));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(`http://localhost:${port}`) && !u.startsWith('data:') && !u.startsWith('blob:')) problems.push('external ' + u); });
  const isOb = screen.startsWith('onboarding');
  const url = isOb ? `http://localhost:${port}/index.html?today=2027-01-13&theme=${theme}&mode=${mode}&storage=memory`
    : `http://localhost:${port}/index.html?shots=1&theme=${theme}&mode=${mode}&screen=${screen}`;
  await page.goto(url);
  await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 15000 });
  if (isOb && step) for (let i = 0; i < Number(step); i++) {
    const pick = ['', '', '[data-act="ob-set"][data-v="biweekly"]', '.daychip >> nth=4', '', ''][i + 1];
    await page.click('[data-act="ob-next"]');
    if (pick) await page.click(pick);
    if (i + 1 === 3) await page.fill('#ob-usual', '2,140');
  } else if (step) {
    if (STEPS[step]) await STEPS[step](page, rest.join('+'));
    else await page.click(step);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
  const name = `${spec.replace(/[+/]/g, '-')}-${theme}-${mode}-${args.size || 'phone'}.png`;
  await page.screenshot({ path: OUT + name, fullPage: full });
  await page.close();
  console.log('shot', name);
}
await browser.close();
server.close();
console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'No errors, no external requests.');
