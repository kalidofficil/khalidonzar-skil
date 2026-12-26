// Renders a film from its plates and screens.
//   node film.mjs <film> <plates-dir> <screen-dir> <out> <width> <samples> [workers | still times...]
// <out> ending in .mp4 makes the film; otherwise it is a folder for still frames at the given times.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), HERE = fileURLToPath(new URL('./', import.meta.url));
const [FILM, PL, SC, OUT, W, N, ...REST] = process.argv.slice(2), MP4 = OUT.endsWith('.mp4'), FPS = 30, T = 15;
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg' };
const srv = createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/plates/') ? `${PL}/${u.slice(8)}` : u.startsWith('/screen/') ? `${SC}/${u.slice(8)}` : HERE + u.slice(1); if (!existsSync(f) || u.includes('..')) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream', 'content-length': statSync(f).size }); createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/film.html?film=${FILM}&w=${W}`;
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error('PAGE', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error(m.text().slice(0, 400)); }); await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 300000 }); return { b, p }; };
const shot = (p, i, still) => p.evaluate(([i, n, s]) => window.renderFrame(i, n, s), [i, +N * (FILM === 'shelf' && (i < 88 || (i > 366 && i < 408)) ? 2 : 1), still]) /* twice the samples while books fly */.then((s) => Buffer.from(s, 'base64'));
if (!MP4) { mkdirSync(OUT, { recursive: true }); const { b, p } = await open(); for (const t of REST) { const t0 = Date.now(); writeFileSync(`${OUT}/f-${(+t).toFixed(2).padStart(5, '0')}.jpg`, await shot(p, Math.round(t * FPS), false)); console.log(t, Date.now() - t0, 'ms'); } await b.close(); }
else {
  const dir = OUT + '.frames'; mkdirSync(dir, { recursive: true }); const n = T * FPS, w = +(REST[0] || 2); let next = 0;
  await Promise.all(Array.from({ length: w }, async () => { const { b, p } = await open(); for (let i; (i = next++) < n;) { const f = `${dir}/${String(i).padStart(4, '0')}.jpg`; if (existsSync(f)) continue; writeFileSync(f, await shot(p, i, false)); if (i % 50 === 0) console.log(FILM, 'frame', i); } await b.close(); }));
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/%04d.jpg`, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-movflags', '+faststart', '-an', OUT], { stdio: 'inherit' });
  if (r.status === 0) { rmSync(dir, { recursive: true }); console.log(FILM, 'done'); }
}
srv.close();
