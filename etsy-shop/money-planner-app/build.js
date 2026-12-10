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
 *   release/Money-Planner-Offline.html   one-file copy for computers (no internet, no zip)
 *
 * Fix things in src/ only, then run this again.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const crypto = require('crypto');

// ---- Settings you may change ------------------------------------------------
const VERSION = '1.0.0';
// Your Etsy listing link for the demo banner. Leave '' until the listing is live.
const ETSY_URL = 'https://www.etsy.com/listing/4637356268/adhd-budget-planner-app-paycheck-bills';
// The web address of the FULL app (your Netlify site). The PDFs for buyers link here.
const APP_URL = 'https://quietwinsmoney.netlify.app';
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

// ---- 6. One-file offline copy for computers ------------------------------------
// Everything (styles, fonts, icons, code) goes inside ONE .html file, so the buyer
// downloads it from Etsy and double-clicks it. No zip, no internet, no install.
function dataUri(file, type) {
  return 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
}
function buildOffline() {
  const dir = path.join(ROOT, 'app-full');
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const logo = dataUri(path.join(dir, 'icons', 'logo-mark-only.svg'), 'image/svg+xml');

  let css = read('styles.css');
  let fonts = 0;
  css = css.replace(/url\('fonts\/([\w.-]+\.woff2)'\)/g, (m, f) => { fonts++; return "url('" + dataUri(path.join(dir, 'fonts', f), 'font/woff2') + "')"; });
  if (fonts !== 5) throw new Error('offline: expected 5 fonts in styles.css, found ' + fonts);

  const scripts = ['core.js', 'payoff-math.js', 'icons.js', 'charts.js', 'example-data.js', 'app.js'];
  const config = 'window.QWM_CONFIG = ' + JSON.stringify({ demo: false, etsyUrl: '', version: VERSION, offline: true }) + ';';
  let js = [config].concat(scripts.map(read)).join('\n;\n');
  js = js.split('icons/logo-mark-only.svg').join(logo);
  if (/<\/script|<!--/i.test(js)) throw new Error('offline: code contains text that would break an inline script');
  js = '\n' + js + '\n'; // the hash covers exactly the text between <script> and </script>
  const hash = crypto.createHash('sha256').update(js, 'utf8').digest('base64');

  let html = read('index.html');
  const swap = (from, to) => { if (!html.includes(from)) throw new Error('offline: marker not found: ' + from); html = html.split(from).join(to); };
  swap(html.match(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/)[0],
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">`);
  swap('<!-- No outside requests: fonts, icons and code are all local files. -->', '<!-- Offline copy: everything is inside this one file. Made by build.js. -->');
  swap('<link rel="manifest" href="manifest.json">\n', '');
  swap('<link rel="apple-touch-icon" href="icons/app-icon-180.png">\n', '');
  html = html.replace(/ *<link rel="preload"[^>]*>\n/g, '');
  swap('href="icons/favicon-32.png"', 'href="' + dataUri(path.join(dir, 'icons', 'favicon-32.png'), 'image/png') + '"');
  swap('src="icons/logo-mark-only.svg"', 'src="' + logo + '"');
  swap('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');
  const tags = html.match(/ *<script src="config\.js"><\/script>[\s\S]*<script src="app\.js"><\/script>/);
  if (!tags) throw new Error('offline: script tags not found');
  html = html.replace(tags[0], () => '  <script>' + js + '</script>');
  const outside = html.replace(/<script>[\s\S]*<\/script>/, '').replace(/<style>[\s\S]*<\/style>/, '');
  const left = outside.match(/(src|href)="(?!data:|#)[^"]*"/);
  if (left) throw new Error('offline: a file link is left: ' + left[0]);

  const out = path.join(ROOT, 'release', 'Money-Planner-Offline.html');
  fs.writeFileSync(out, html);
  console.log(`Built release/Money-Planner-Offline.html (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
}
buildOffline();
fs.writeFileSync(path.join(ROOT, 'release', 'app-url.txt'), APP_URL + '\n');
