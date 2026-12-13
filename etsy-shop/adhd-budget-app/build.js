// Builds every edition into dist/. Node only, no dependencies.
//   dist/full, dist/lite, dist/demo        static PWA folders (host on any static host)
//   dist/offline/quietwins-money-offline.html   one file that opens from disk, no server
//   dist/angles/<angle>-full, -demo        listing angle builds (default theme / start screen)
//   release/                               zips for Netlify Drop and the offline file for buyers (full build only)
// Usage: node build.js            (all)
//        node build.js full demo  (only these; "offline" and "angles" are names too)
import { readFile, writeFile, mkdir, rm, readdir, copyFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const CONF = JSON.parse(await readFile(join(ROOT, 'config/editions.json'), 'utf8'));
const PKG = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));
const SKIP = new Set(['styleguide.html', 'styleguide.js', 'config.js']);
const BUDGET = 300 * 1024; // code budget, fonts and icons not counted

const want = new Set(process.argv.slice(2));
const on = (name) => !want.size || want.has(name);

// ---------- helpers ----------
async function walk(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p, base));
    else out.push(relative(base, p).split('\\').join('/'));
  }
  return out.sort();
}
const kb = (n) => (n / 1024).toFixed(1) + ' KB';
const isCode = (f) => /\.(js|css|html|webmanifest)$/.test(f);

const FILES = (await walk(SRC)).filter((f) => !SKIP.has(f));
const hash = createHash('sha1');
for (const f of FILES) hash.update(f).update(await readFile(join(SRC, f)));
hash.update(JSON.stringify(CONF));
const VERSION = `${PKG.version || '2.0.0'}-${hash.digest('hex').slice(0, 8)}`;

function configJs(edition, angle = {}) {
  return `// Written by build.js. Do not edit in dist/.
export const EDITION = ${JSON.stringify(edition)};
export const APP_NAME = ${JSON.stringify(CONF.appName)};
export const SUBTITLE = ${JSON.stringify(CONF.subtitle)};
export const LINKS = ${JSON.stringify(CONF.links)};
export const VERSION = ${JSON.stringify(VERSION)};
export const ANGLE = ${JSON.stringify({ theme: angle.theme || null, mode: angle.mode || null, start: angle.start || null })};
`;
}

// ---------- static editions ----------
async function buildFolder(out, edition, angle) {
  const dir = join(DIST, out);
  await mkdir(dir, { recursive: true });
  let code = 0;
  for (const f of FILES) {
    await mkdir(dirname(join(dir, f)), { recursive: true });
    await copyFile(join(SRC, f), join(dir, f));
    if (isCode(f)) code += (await stat(join(SRC, f))).size;
  }
  const cfg = configJs(edition, angle);
  await writeFile(join(dir, 'config.js'), cfg);
  code += cfg.length;

  const label = CONF.editions[edition].label;
  const man = JSON.parse(await readFile(join(SRC, 'manifest.webmanifest'), 'utf8'));
  if (edition !== 'full') { man.name = `${CONF.appName} ${label}`; man.short_name = `QuietWins ${label}`; }
  await writeFile(join(dir, 'manifest.webmanifest'), JSON.stringify(man, null, 2));

  const list = ['./', ...FILES.filter((f) => f !== 'sw.js').map((f) => './' + f), './config.js'];
  const sw = (await readFile(join(SRC, 'sw.js'), 'utf8'))
    .replace("const VERSION = 'dev';", `const VERSION = ${JSON.stringify(`${edition}-${VERSION}`)};`)
    .replace("const FILES = ['./', './index.html'];", `const FILES = ${JSON.stringify(list)};`);
  await writeFile(join(dir, 'sw.js'), sw);

  report(`${out}/`, code);
}

// ---------- single-file offline edition ----------
// A tiny bundler: each ES module becomes a function in a registry, run in dependency order.
const IMPORT_RE = /^import\s+(\{[^}]*\}|\*\s+as\s+[\w$]+)\s+from\s+'([^']+)';?[ \t]*$/gm;
const EXPORT_DECL_RE = /^export\s+(const|let|var|function\*?|async\s+function|class)\s+([\w$]+)/gm;
const EXPORT_LIST_RE = /^export\s*\{([^}]*)\};?[ \t]*$/gm;

function transform(id, text, sources) {
  const deps = [];
  const names = [];
  let body = text.replace(IMPORT_RE, (_, what, spec) => {
    const dep = posix.normalize(posix.join(posix.dirname(id), spec));
    if (!(dep in sources)) throw new Error(`${id}: cannot find ${spec}`);
    deps.push(dep);
    if (what.startsWith('*')) return `const ${what.replace(/\*\s+as\s+/, '').trim()} = __m[${JSON.stringify(dep)}];`;
    const parts = what.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
      .map((s) => { const [a, b] = s.split(/\s+as\s+/); return b ? `${a}: ${b}` : a; });
    return `const { ${parts.join(', ')} } = __m[${JSON.stringify(dep)}];`;
  });
  body = body.replace(EXPORT_DECL_RE, (_, kind, name) => { names.push([name, name]); return `${kind} ${name}`; });
  body = body.replace(EXPORT_LIST_RE, (_, list) => {
    for (const s of list.split(',').map((x) => x.trim()).filter(Boolean)) {
      const [a, b] = s.split(/\s+as\s+/); names.push([b || a, a]);
    }
    return '';
  });
  if (/^\s*(import|export)\s/m.test(body)) throw new Error(`${id}: an import/export the bundler does not understand`);
  const ret = names.map(([out, local]) => (out === local ? out : `${JSON.stringify(out)}: ${local}`)).join(', ');
  return { deps, code: `${body}\nreturn { ${ret} };` };
}

function order(mods, entry) {
  const done = [], seen = new Set(), stack = new Set();
  const visit = (id) => {
    if (seen.has(id)) return;
    if (stack.has(id)) throw new Error(`import cycle at ${id}`);
    stack.add(id);
    for (const d of mods[id].deps) visit(d);
    stack.delete(id); seen.add(id); done.push(id);
  };
  visit(entry);
  return done;
}

async function buildOffline(out, edition, angle) {
  const sources = {};
  for (const f of FILES.filter((f) => f.endsWith('.js') && f !== 'sw.js')) sources[f] = await readFile(join(SRC, f), 'utf8');
  sources['config.js'] = configJs(edition, angle);
  const mods = {};
  for (const [id, text] of Object.entries(sources)) mods[id] = transform(id, text, sources);
  const ids = order(mods, 'app.js');
  const js = `(function () {\n'use strict';\nconst __m = Object.create(null);\n` +
    ids.map((id) => `// ---- ${id}\n__m[${JSON.stringify(id)}] = (function () {\n${mods[id].code}\n})();`).join('\n') + '\n})();';

  let html = await readFile(join(SRC, 'index.html'), 'utf8');
  const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">\n?/g)];
  let css = '';
  for (const [, href] of sheets) {
    let text = await readFile(join(SRC, href), 'utf8');
    const base = posix.dirname(href);
    const urls = [...text.matchAll(/url\('([^']+\.woff2)'\)/g)];
    for (const [m, u] of urls) {
      const data = await readFile(join(SRC, posix.normalize(posix.join(base, u))));
      text = text.replace(m, `url(data:font/woff2;base64,${data.toString('base64')})`);
    }
    css += text + '\n';
  }
  const svg = await readFile(join(SRC, 'icons/icon.svg'));
  html = html
    .replace(/<link rel="stylesheet" href="[^"]+">\n?/g, '')
    .replace(/<link rel="manifest"[^>]*>\n?/, '')
    .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
    .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${svg.toString('base64')}">`)
    .replace('</head>', () => `<style>\n${css}</style>\n</head>`)
    .replace(/<script type="module" src="app.js"><\/script>/, () => `<script>\n${js.replace(/<\/(script)/gi, '<\\/$1')}\n</script>`);
  if (html.includes('src="app.js"')) throw new Error('offline: could not inline app.js');

  const file = join(DIST, out);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  report(out, Buffer.byteLength(html) - Buffer.byteLength(css) + Buffer.byteLength(css.replace(/url\(data:font[^)]*\)/g, 'url()')), Buffer.byteLength(html));
}

// ---------- run ----------
let over = false;
function report(name, code, total) {
  const flag = code > BUDGET ? '  OVER BUDGET' : '';
  if (flag) over = true;
  console.log(`  ${name.padEnd(44)} code ${kb(code).padStart(9)}${total ? `   file ${kb(total)}` : ''}${flag}`);
}

if (!want.size) await rm(DIST, { recursive: true, force: true });
console.log(`QuietWins Money ${VERSION}`);
for (const ed of Object.keys(CONF.editions)) {
  if (!on(ed)) continue;
  if (want.size) await rm(join(DIST, ed), { recursive: true, force: true });
  await buildFolder(ed, ed);
}
if (on('offline')) await buildOffline('offline/quietwins-money-offline.html', 'full');
if (on('angles')) {
  for (const [name, angle] of Object.entries(CONF.angles || {})) {
    for (const ed of angle.editions || ['full', 'demo']) await buildFolder(`angles/${name}-${ed}`, ed, angle);
  }
}
// ---------- release (only on a full build) ----------
if (!want.size) {
  const REL = join(ROOT, 'release');
  // Only replace what this script makes: the buyer PDFs from delivery/make-pdfs.js stay.
  await mkdir(REL, { recursive: true });
  for (const f of await readdir(REL)) if (/\.(zip|html)$|^VERSION\.txt$/.test(f)) await rm(join(REL, f), { force: true });
  for (const ed of Object.keys(CONF.editions)) {
    const zip = join(REL, `QuietWins-Money-${ed}.zip`);
    execFileSync('zip', ['-q', '-r', '-X', zip, '.'], { cwd: join(DIST, ed) });
    console.log(`  release/${relative(REL, zip).padEnd(36)} ${kb((await stat(zip)).size)}`);
  }
  await copyFile(join(DIST, 'offline/quietwins-money-offline.html'), join(REL, 'QuietWins-Money-Offline.html'));
  await writeFile(join(REL, 'VERSION.txt'), VERSION + '\n');
}

if (over) { console.error(`Code is over the ${kb(BUDGET)} budget.`); process.exit(1); }
console.log('Done.');
