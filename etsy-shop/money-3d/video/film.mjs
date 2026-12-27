// Renders a film from its plates and screens, with the browser engine of ../../vision-planner-2027/listing-v2/video (film.html, film.js) and this folder's shots.js.
//   node film.mjs <line|year|safe|pocket> <plates-dir> <screen-dir> <out> <width> <samples> [workers | still times...]
// <out> ending in .mp4 makes the film; otherwise it is a folder for still frames at the given times.
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), HERE = fileURLToPath(new URL('./', import.meta.url)), ENG = fileURLToPath(new URL('../../vision-planner-2027/listing-v2/video/', import.meta.url));
const [FILM, PL, SC, OUT, W, N, ...REST] = process.argv.slice(2), MP4 = OUT.endsWith('.mp4'), FPS = 30, T = 15, MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg' };
// the engine as it is, plus one thing: a film may pick which wall is behind the scene right now, which things have left a shadow on it, and how far that shadow spreads
const engine = readFileSync(ENG + 'film.js', 'utf8').replace("bind(p, 'A', 0, TEX.bg);", "bind(p, 'A', 0, TEX[st.bg || 'bg']);").replace("geo.stk.flatMap((b) => [b.pos[0], b.pos[2]])", "st.at || geo.stk.flatMap((b) => [b.pos[0], b.pos[2]])")
  .replace('uniform int kind; uniform float gone[', 'uniform int kind; uniform float soft; uniform float gone[').replace('/.36;', '/soft;').replace("gl.uniform1i(p.u('kind'), 1);", "gl.uniform1i(p.u('kind'), 1); gl.uniform1f(p.u('soft'), st.soft || .36);");
if (!["TEX[st.bg || 'bg']", 'st.at ||', 'uniform float soft;', '/soft;', 'st.soft ||'].every((x) => engine.includes(x))) throw new Error('film.js changed');
const srv = createServer((q, r) => {
  const u = q.url.split('?')[0]; if (u === '/film.js') { r.writeHead(200, { 'content-type': MIME.js }); return r.end(engine); }
  const f = u.startsWith('/plates/') ? `${PL}/${u.slice(8)}` : u.startsWith('/screen/') ? `${SC}/${u.slice(8)}` : u === '/shots.js' ? HERE + 'shots.js' : ENG + u.slice(1); if (!existsSync(f) || u.includes('..')) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream', 'content-length': statSync(f).size }); createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/film.html?film=${FILM}&w=${W}`;
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error('PAGE', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 400)); }); await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 300000 }); return { b, p }; };
const shot = (p, i) => p.evaluate(([i, n]) => window.renderFrame(i, n, false), [i, +N]).then((s) => Buffer.from(s, 'base64'));
if (!MP4) { mkdirSync(OUT, { recursive: true }); const { b, p } = await open(); for (const t of REST) { const t0 = Date.now(); writeFileSync(`${OUT}/f-${(+t).toFixed(2).padStart(5, '0')}.jpg`, await shot(p, Math.round(t * FPS))); console.log(t, Date.now() - t0, 'ms'); } await b.close(); }
else {
  const dir = OUT + '.frames'; mkdirSync(dir, { recursive: true }); const n = T * FPS, w = +(REST[0] || 2); let next = 0;
  await Promise.all(Array.from({ length: w }, async () => { const { b, p } = await open(); for (let i; (i = next++) < n;) { const f = `${dir}/${String(i).padStart(4, '0')}.jpg`; if (existsSync(f)) continue; writeFileSync(f + '.part', await shot(p, i)); renameSync(f + '.part', f); if (i % 50 === 0) console.log(FILM, 'frame', i); } await b.close(); }));
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/%04d.jpg`, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-movflags', '+faststart', '-an', OUT], { stdio: 'inherit' }); if (r.status === 0) console.log(FILM, 'done');
}
srv.close();
