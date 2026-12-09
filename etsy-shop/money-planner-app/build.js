/*
 * build.js — Money Planner: makes the full and demo folders from ONE copy of the code.
 *
 *   node build.js
 *
 * Output:
 *   app-full/            full app  (drag into Netlify Drop)
 *   app-demo/            free demo (drag into Netlify Drop)
 *   release/app-full.zip
 *   release/app-demo.zip
 *
 * Fix things in src/ only, then run this again.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// ---- Settings you may change ------------------------------------------------
const VERSION = '1.0.0';
// Your Etsy listing link for the demo banner. Leave '' until the listing is live.
const ETSY_URL = '';
// -------------------------------------------------------------------------------

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const BUILD_ID = VERSION + '-' + new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 12);

const VARIANTS = [
  { name: 'app-full', demo: false },
  { name: 'app-demo', demo: true }
];

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

fs.mkdirSync(path.join(ROOT, 'release'), { recursive: true });

for (const v of VARIANTS) {
  const out = path.join(ROOT, v.name);
  fs.rmSync(out, { recursive: true, force: true });
  copyDir(SRC, out);

  // 1. The full/demo switch.
  fs.writeFileSync(path.join(out, 'config.js'),
    '/* Written by build.js — edit build.js, not this file. */\n' +
    'window.QWM_CONFIG = ' + JSON.stringify({ demo: v.demo, etsyUrl: v.demo ? ETSY_URL : '', version: VERSION }, null, 2) + ';\n');

  // 2. A new offline-cache name for every build so phones get updates.
  const swPath = path.join(out, 'sw.js');
  const sw = fs.readFileSync(swPath, 'utf8');
  const cacheName = `qwm-money-planner-${v.demo ? 'demo' : 'full'}-${BUILD_ID}`;
  if (!sw.includes("'qwm-money-planner-dev'")) throw new Error('sw.js cache name marker not found');
  fs.writeFileSync(swPath, sw.replace("'qwm-money-planner-dev'", `'${cacheName}'`));

  // 3. Demo: different name on the home screen.
  if (v.demo) {
    const mPath = path.join(out, 'manifest.json');
    const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
    m.name = 'Money Planner (Demo)';
    m.short_name = 'Money Demo';
    fs.writeFileSync(mPath, JSON.stringify(m, null, 2) + '\n');
    const iPath = path.join(out, 'index.html');
    const html = fs.readFileSync(iPath, 'utf8');
    if (!html.includes('<title>Money Planner · QuietWinsMoney</title>')) throw new Error('index.html title marker not found');
    fs.writeFileSync(iPath, html
      .replace('<title>Money Planner · QuietWinsMoney</title>', '<title>Demo · Money Planner · QuietWinsMoney</title>')
      .replace('content="Money Planner"', 'content="Money Demo"'));
  }

  // 4. Every file the service worker saves must exist (catches typos).
  const list = sw.match(/var FILES = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  for (const f of list) {
    if (f !== './' && !fs.existsSync(path.join(out, f))) throw new Error(`${v.name}: sw.js lists a missing file: ${f}`);
  }

  // 5. Zip (index.html at the top of the zip).
  const zipPath = path.join(ROOT, 'release', v.name + '.zip');
  fs.rmSync(zipPath, { force: true });
  execFileSync('zip', ['-q', '-r', '-X', zipPath, '.'], { cwd: out });
  console.log(`Built ${v.name}/ and release/${v.name}.zip (${(fs.statSync(zipPath).size / 1024).toFixed(0)} KB), cache ${cacheName}`);
}
