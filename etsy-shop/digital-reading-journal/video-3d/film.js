// The camera work, in the browser (WebGL2). The path-traced plates are projected back onto the real geometry from the
// viewpoint they were rendered from, so the camera can move, books can fly, leaves sway and the day turns into evening.
// Every frame is an average of many renders with a jittered pixel, lens and time: real anti-aliasing, focus and motion blur.
import { FILMS } from './shots.js';
const Q = new URLSearchParams(location.search), FILM = Q.get('film'), W = +Q.get('w'), H = W * 3 / 4, P = '/plates/', cv = document.getElementById('c'); cv.width = W; cv.height = H;
const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
const [meta, pack, geo, track] = await Promise.all([P + 'meta.json', P + 'pack.json', P + 'geo.json', '/screen/track.json'].map((u) => fetch(u).then((r) => r.json())));
const S = FILMS[FILM]({ geo, track, meta });

// ---------- small maths ----------
const v3 = { add: (a, b) => a.map((x, i) => x + b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), mul: (a, s) => a.map((x) => x * s), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a) => Math.hypot(...a), norm: (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, mix: (a, b, u) => a.map((x, i) => x + (b[i] - x) * u) };
const mul4 = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; };
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

// ---------- shaders ----------
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv; uniform mat4 VP, M; out vec3 rest, wpos, nrm; out vec2 tuv;
void main(){ rest=p; vec4 w=M*vec4(p,1.); wpos=w.xyz; nrm=mat3(M)*n; tuv=uv; gl_Position=VP*w; }`;
const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec3 rest, wpos, nrm; in vec2 tuv; out vec4 o;
uniform vec3 mCam; uniform vec4 mPar; // master camera: D/FW, shift, aspect
vec2 master(vec3 P){ vec3 d=P-mCam; return vec2(.5+d.x/d.y*mPar.x, .5+(d.z/d.y*mPar.x-mPar.y)*mPar.z); }
vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)), f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float d=.24, q=1.-d*d/(p+d-.76); c*=q/p; float g=1.-1./(.15*(p-q)+1.); return mix(c,vec3(q),g); }`;
const PLATE = COMMON + `
uniform sampler2DArray A, B, T0, T1; uniform vec4 bA, bB, bT0, bT1; uniform vec3 L[5]; uniform sampler2D leaf; uniform vec3 sx, sy, sc; uniform float leafAmt;
uniform int kind; uniform float mixB; uniform float gone[8]; uniform float bx[8]; uniform vec2 w0, w1, ref; uniform vec4 warm; uniform float dim;
vec3 lit(sampler2DArray t, vec4 b, vec2 m, float leafv){ vec2 u=(m-b.xy)/(b.zw-b.xy); vec3 c=vec3(0); for(int i=0;i<5;i++){ vec3 k=L[i]; if(k.x+k.y+k.z<=0.) continue; vec3 s=texture(t,vec3(u,float(i))).rgb*k; if(i==1) s*=leafv; c+=s; } return c; }
float wipe(vec4 b, vec2 m, vec2 w){ vec2 u=(m-b.xy)/(b.zw-b.xy); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return 0.; vec2 e=min(u,1.-u); float f=smoothstep(0.,.03,e.x)*smoothstep(0.,.06,e.y); return f*(1.-smoothstep(w.x-.22,w.x,u.x))*smoothstep(w.y-.22,w.y,u.x+.0001); }
void main(){ vec2 m=master(rest); vec3 d=wpos-sc; float lv=1.-leafAmt*texture(leaf, vec2(dot(d,sx),dot(d,sy))/8.+.5).r;
  vec3 c=lit(A,bA,m,lv), ca=c, cb=c; float mb=mixB;
  if(kind==1){ float a=0.,z=1e-4; for(int i=0;i<8;i++){ float k=exp(-pow((rest.x-bx[i]-.1)/.22,2.)); a+=gone[i]*k; z+=k; } mb=max(mixB,a/z); }
  if(mb>.001||ref.x+ref.y>.5){ cb=lit(B,bB,m,lv); c=mix(c,cb,mb); }
  // wall texts: how much brighter or darker the letters (and their shadow) make the bare wall
  if(kind==1){ float a=wipe(bT0,m,w0); vec3 e=vec3(.002); if(a>.001) c*=mix(vec3(1.),(lit(T0,bT0,m,lv)+e)/((ref.x>.5?cb:ca)+e),a); a=wipe(bT1,m,w1); if(a>.001) c*=mix(vec3(1.),(lit(T1,bT1,m,lv)+e)/((ref.y>.5?cb:ca)+e),a); }
  if(kind==2){ float z=clamp(rest.z/.47,0.,1.); c+=warm.rgb*warm.a*pow(z,2.4); }
  o=vec4(neutral(c)*dim,1.); }`;
const SCREEN = COMMON + `
uniform sampler2D page; uniform vec3 s0, sr, sd, so; uniform vec4 penA, penB; uniform float penOn; uniform vec4 bk[8]; uniform vec4 bk2[8]; uniform float glow, gain; uniform vec3 cam;
void main(){ vec3 c=pow(texture(page,tuv).rgb,vec3(2.2)); vec3 r=wpos-s0; vec2 p=vec2(dot(r,sr),dot(r,sd)); float sh=1.;
  if(penOn>0.){ vec2 a=penA.xy,b=penB.xy,ab=b-a; float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.); float hgt=mix(penA.z,penB.z,t), rad=mix(.010,.039,smoothstep(0.,.14,t)), s=.012+hgt*.34; float q=1.-smoothstep(max(rad-s,-.02),rad+s,length(p-a-ab*t)); sh*=1.-.46*penOn*q/(1.+hgt*2.6); }
  for(int i=0;i<8;i++) if(bk2[i].x>0.){ vec2 q=abs(p-bk[i].xy)-bk[i].zw; float s=.02+bk2[i].y*.42, dd=length(max(q,0.))+min(max(q.x,q.y),0.); sh*=1.-.5*bk2[i].x*(1.-smoothstep(-s,s,dd))/(1.+bk2[i].y*1.6); }
  // a faint sheen on the glass, it slides when the camera moves
  vec3 v=normalize(cam-wpos), rf=reflect(-v,so); float g=smoothstep(.0,.5,rf.x*1.4-rf.z*.9+.12)*.022;
  o=vec4(c*sh*gain+g*glow,1.); }`;
const PEN = COMMON + `uniform vec3 cam, kd, kc, amb, rim; void main(){ vec3 N=normalize(nrm), V=normalize(cam-wpos); float d=max(dot(N,kd),0.), w=.5+.5*dot(N,kd); vec3 H=normalize(kd+V); vec3 base=tuv.y>1.5?vec3(.95,.66,.34):tuv.y>.5?vec3(.9,.78,.76):vec3(.93,.9,.9);
  vec3 c=base*(amb+kc*(d*d*.75+w*w*.22)); c+=kc*(pow(max(dot(N,H),0.),90.)*.6+smoothstep(.86,.9,dot(N,H))*.10); c+=rim*pow(1.-max(dot(N,V),0.),2.5); o=vec4(neutral(c),1.); }`;
const FLAME = COMMON + `uniform float on; uniform vec3 fl; void main(){ float z=clamp((rest.z-fl.z)/.19,0.,1.); vec3 c=mix(vec3(1.,.40,.08),vec3(1.,.66,.32),smoothstep(.8,.25,z)); c=mix(c,vec3(1.,.34,.06),smoothstep(.6,1.,z)); o=vec4(c*1.25*on,1.); }`;
const FSV = `#version 300 es
layout(location=0) in vec2 p; out vec2 u; void main(){ u=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FINAL = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform float k; uniform vec3 fp; uniform float fa; uniform float seed, vig, asp;
void main(){ vec3 c=texture(t,u).rgb*k; vec2 d=(u-fp.xy)*vec2(1.,asp); float r=length(d)/fp.z; vec3 g=vec3(1.,.62,.3)*(exp(-r*r/.0011)*.42+exp(-r/.055)*.17)*fa; c=1.-(1.-clamp(c,0.,1.))*(1.-g);
  vec2 q=(u-.5)*vec2(1.,asp); c*=1.-vig*smoothstep(.32,.72,length(q)); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.04);
  c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); float n=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5; o=vec4(c+n/255.,1.); }`;
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))) }; };
const PR = { plate: prog(VS, PLATE), screen: prog(VS, SCREEN), pen: prog(VS, PEN), flame: prog(VS, FLAME), final: prog(FSV, FINAL) };

// ---------- geometry ----------
const blob = await fetch(P + 'geo.bin').then((r) => r.arrayBuffer()), MESH = {};
const mesh = (pos, nor, uv) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); [[pos, 3], [nor, 3], [uv, 2]].forEach(([d, n], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); return { a, n: pos.length / 3 }; };
for (const g of geo.parts) MESH[g.name] = mesh(new Float32Array(blob, g.offset, g.count * 3), new Float32Array(blob, g.offset + g.count * 12, g.count * 3), new Float32Array(blob, g.offset + g.count * 24, g.count * 2));
{ // the tablet pen, tip at 0, along +z; uv.y marks the part (0 body, 1 tip, 2 gold ring)
  const LEN = 1.5, R = .037, prof = [[0, 0, 1], [.005, .003, 1], [.011, .026, 1], [.029, .14, 1], [.029, .141, 0], [R, .175, 0], [R, LEN - .24, 0], [R + .001, LEN - .24, 2], [R + .001, LEN - .215, 2], [R, LEN - .214, 0], [R, LEN - .03, 0], [R - .01, LEN - .005, 0], [0, LEN, 0]], N = 40, p = [], n = [], u = [];
  for (let k = 0; k < prof.length - 1; k++) { const [r0, z0, m] = prof[k], [r1, z1] = prof[k + 1], sl = Math.atan2(r0 - r1, z1 - z0); for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, V = (r, z, t) => { p.push(r * Math.cos(t), r * Math.sin(t), z); n.push(Math.cos(t) * Math.cos(sl), Math.sin(t) * Math.cos(sl), Math.sin(sl)); u.push(0, m); }; V(r0, z0, a); V(r0, z0, b); V(r1, z1, b); V(r0, z0, a); V(r1, z1, b); V(r1, z1, a); } }
  MESH.pen = mesh(new Float32Array(p), new Float32Array(n), new Float32Array(u)); MESH.pen.len = LEN;
}
const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

// ---------- textures ----------
const params = (t, mi = gl.LINEAR) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mi); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
const TEX = {};
for (const n of Object.keys(pack)) { const k = pack[n], d = new Uint16Array(await fetch(P + n + '.bin').then((r) => r.arrayBuffer())), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA16F, k.w, k.h, 5, 0, gl.RGBA, gl.HALF_FLOAT, d); params(gl.TEXTURE_2D_ARRAY); TEX[n] = { t, b: k.box }; }
const none = { t: gl.createTexture(), b: [0, 0, 1, 1] }; gl.bindTexture(gl.TEXTURE_2D_ARRAY, none.t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA16F, 1, 1, 5, 0, gl.RGBA, gl.HALF_FLOAT, null); params(gl.TEXTURE_2D_ARRAY);
const page = gl.createTexture(); let pageN = -1;
const loadPage = async (n) => { if (n === pageN) return; pageN = n; const im = await createImageBitmap(await fetch(`/screen/${n}.jpg`).then((r) => r.blob()), { imageOrientation: 'flipY' }); gl.bindTexture(gl.TEXTURE_2D, page); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); params(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 3); };

// ---------- leaf shadows, swaying ----------
const LC = new OffscreenCanvas(768, 768), lx = LC.getContext('2d'), leafT = gl.createTexture();
const sdir = geo.sun, sxv = v3.norm(v3.cross(sdir, [0, 0, 1])), syv = v3.norm(v3.cross(sxv, sdir)), sctr = v3.sub([.2, geo.wallY, 2.5], v3.mul(sdir, 5.2));
let rs = 11; const rnd = (a, b) => { rs = (rs * 16807) % 2147483647; return a + (b - a) * (rs / 2147483647); };
const STEMS = [[-2.6, 1.6, -.5, 2.0], [-2.9, .5, -.1, 1.9], [2.9, 1.7, 3.5, 1.9], [3.1, .4, 2.9, 1.7]].map(([x, y, a, l], i) => { const L = []; let px = 0, py = 0, q = a; for (let k = 0; k < l / .13; k++) { px += .13 * Math.cos(q); py += .13 * Math.sin(q); q += rnd(-.12, .08); for (const s of [-1, 1]) L.push([px, py, q + s * rnd(.6, 1.1), rnd(.3, .5), rnd(0, 6.28)]); } return { x, y, L, ph: i * 1.7 }; });
function leaves(t) {
  lx.filter = 'none'; lx.fillStyle = '#000'; lx.fillRect(0, 0, 768, 768); lx.filter = 'blur(4px)'; lx.fillStyle = '#fff'; const k = 96, wind = Math.sin(t * .8) * .6 + Math.sin(t * 1.9 + 1) * .4;
  for (const s of STEMS) { lx.save(); lx.translate(384 + s.x * k, 384 + s.y * k); lx.rotate(.045 * wind + .02 * Math.sin(t * 1.3 + s.ph)); lx.beginPath(); for (const [x, y, a0, L, ph] of s.L) { const a = a0 + .1 * Math.sin(t * 2.1 + ph) + .05 * wind; [[0, 0], [.25, .13], [.55, .17], [.82, .09], [1, 0], [.82, -.09], [.55, -.17], [.25, -.13]].forEach(([u, v], i) => { const X = (x + L * (u * Math.cos(a) - v * Math.sin(a))) * k, Y = (y + L * (u * Math.sin(a) + v * Math.cos(a))) * k; i ? lx.lineTo(X, Y) : lx.moveTo(X, Y); }); lx.closePath(); } lx.fill('nonzero'); lx.restore(); }
  gl.bindTexture(gl.TEXTURE_2D, leafT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, LC); params(gl.TEXTURE_2D);
}

// ---------- targets ----------
const target = (depth) => { const f = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { f, t }; };
const ONE = target(true), SUM = target(false), COPY = prog(FSV, `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; void main(){ o=vec4(texture(t,u).rgb,1.); }`);
gl.getExtension('EXT_float_blend');

// ---------- camera: verticals stay vertical, the lens shifts ----------
function camera(c, jx, jy, lens) {
  const d = 8.9 * Math.pow(c.fw / 4.72, .6), yaw = Math.atan2(c.ox, d), foc = d / c.fw, r = [Math.cos(yaw), Math.sin(yaw), 0], f = [-Math.sin(yaw), Math.cos(yaw), 0];
  const base = [c.tx + Math.sin(yaw) * d, -.12 - Math.cos(yaw) * d, c.cz], pos = [base[0] + r[0] * lens[0], base[1] + r[1] * lens[0], base[2] + lens[1]];
  const shx = lens[0] * foc / d, shy = lens[1] * foc / d - (c.tz - c.cz) / c.fw, n = .3, F = 40, a = W / H;
  // clip.x = 2*foc*x + 2*shx*depth, clip.y = 2*a*(foc*z + shy*depth), w = depth
  const X = [2 * foc * r[0] + (2 * shx + jx) * f[0], 2 * foc * r[1] + (2 * shx + jx) * f[1], 0], Y = [(2 * a * shy + jy) * f[0], (2 * a * shy + jy) * f[1], 2 * a * foc], A = (F + n) / (F - n), Bz = -2 * F * n / (F - n);
  const M = new Float32Array([X[0], Y[0], A * f[0], f[0], X[1], Y[1], A * f[1], f[1], X[2], Y[2], 0, 0, -v3.dot(X, pos), -v3.dot(Y, pos), -A * v3.dot(f, pos) + Bz, -v3.dot(f, pos)]);
  return { M, pos };
}
const project = (M, p) => { const q = [0, 1, 3].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); return [q[0] / q[2] * .5 + .5, q[1] / q[2] * .5 + .5, q[2]]; };

const TL = geo.screen[0], ER = v3.sub(geo.screen[1], TL), ED = v3.sub(geo.screen[3], TL), sr = v3.norm(ER), sd = v3.norm(ED), so = v3.norm(v3.cross(sr, sd)).map((x) => -x), SW = v3.len(ER), SHh = v3.len(ED); if (so[1] > 0) so.forEach((x, i) => { so[i] = -x; });
const onPage = (x, y, z = 0) => v3.add(v3.add(v3.add(TL, v3.mul(ER, x / 1366)), v3.mul(ED, y / 1024)), v3.mul(so, z));
const U3 = (p, n, v) => gl.uniform3fv(p.u(n), v);
const bind = (p, name, unit, x) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, x.t); gl.uniform1i(p.u(name), unit); gl.uniform4fv(p.u('b' + name), x.b); };
const common = (p, VP) => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u('VP'), false, VP); U3(p, 'mCam', meta.cam); gl.uniform4f(p.u('mPar'), meta.D / meta.FW, (meta.MID - meta.CZ) / meta.FW, 4 / 3, 0); };
const draw = (p, m, M = ID) => { gl.uniformMatrix4fv(p.u('M'), false, M); gl.bindVertexArray(MESH[m].a); gl.drawArrays(gl.TRIANGLES, 0, MESH[m].n); };

function scene(t, cam) {
  const st = S.state(t), VP = cam.M, light = st.light; gl.bindFramebuffer(gl.FRAMEBUFFER, ONE.f); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
  // near things first, the wall last: whatever they cover is never shaded
  // the page
  const s = PR.screen; common(s, VP); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, page); gl.uniform1i(s.u('page'), 5); U3(s, 's0', TL); U3(s, 'sr', sr); U3(s, 'sd', sd); U3(s, 'so', so); U3(s, 'cam', cam.pos); gl.uniform1f(s.u('glow'), st.sheen); gl.uniform1f(s.u('gain'), st.gain);
  const lp = [.30, .42]; // shadows fall to the lower right
  const pen = st.pen, b1 = new Float32Array(32), b2 = new Float32Array(32);
  st.books.forEach((b, i) => { if (!b || !b.fly) return; const r = v3.sub(b.c, TL), h = v3.dot(r, so); if (h < 0) return; b1.set([v3.dot(r, sr) + h * lp[0], v3.dot(r, sd) + h * lp[1], b.hw, b.hh], i * 4); b2.set([1, h, 0, 0], i * 4); });
  gl.uniform4fv(s.u('bk'), b1); gl.uniform4fv(s.u('bk2'), b2); gl.uniform1f(s.u('penOn'), pen ? 1 : 0);
  let PM; if (pen) { const dir = v3.norm(v3.add(v3.add(v3.mul(sr, pen.dir[0]), v3.mul(sd, pen.dir[1])), v3.mul(so, pen.dir[2]))), tip = onPage(pen.x, pen.y, pen.h), L = MESH.pen.len, tail = v3.add(tip, v3.mul(dir, L)); const q = (x) => { const r = v3.sub(x, TL), h = v3.dot(r, so); return [v3.dot(r, sr) + h * lp[0], v3.dot(r, sd) + h * lp[1], h, 0]; }; gl.uniform4fv(s.u('penA'), q(tip)); gl.uniform4fv(s.u('penB'), q(tail)); const a = v3.norm(v3.cross([0, 0, 1], dir)), b = v3.cross(dir, a); PM = new Float32Array([...a, 0, ...b, 0, ...dir, 0, ...tip, 1]); }
  draw(s, 'screen');
  if (pen) { const q = PR.pen; common(q, VP); U3(q, 'cam', cam.pos); U3(q, 'kd', v3.norm(v3.mix([-.55, -.6, .7], [-.8, -.35, .5], st.eve))); U3(q, 'kc', v3.mix([1.05, 1, .97], [.75, .42, .26], st.eve)); U3(q, 'amb', v3.mix([.24, .17, .20], [.1, .06, .1], st.eve)); U3(q, 'rim', v3.mix([.3, .2, .24], [.12, .05, .06], st.eve)); draw(q, 'pen', PM); }
  if (st.flame > .01) { const q = PR.flame; common(q, VP); gl.uniform1f(q.u('on'), Math.min(1, st.flame)); U3(q, 'fl', geo.flame); const [fx, fy, fz] = geo.flame, k = st.flick, sc = Math.min(1, st.flame), hh = sc * (1 + .12 * k[0]), ww = sc * (1 - .06 * k[0]); draw(q, 'flame', new Float32Array([ww, 0, 0, 0, 0, ww, 0, 0, .1 * k[1], 0, hh, 0, fx - ww * fx - .1 * k[1] * fz, fy - ww * fy, fz - hh * fz, 1])); }
  const p = PR.plate; common(p, VP); gl.uniform3fv(p.u('L'), light.flat()); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, leafT); gl.uniform1i(p.u('leaf'), 4); U3(p, 'sx', sxv); U3(p, 'sy', syv); U3(p, 'sc', sctr); gl.uniform1f(p.u('leafAmt'), .72); gl.uniform1f(p.u('dim'), 1);
  gl.uniform1i(p.u('kind'), 0);
  st.books.forEach((b, i) => { if (!b) return; bind(p, 'A', 0, TEX['b' + i] || TEX.books); const a = TEX['a' + i]; bind(p, 'B', 1, a || none); gl.uniform1f(p.u('mixB'), a ? b.free : 0); draw(p, 'book' + i, b.M); });
  bind(p, 'A', 0, TEX.tab); gl.uniform1f(p.u('mixB'), 0); draw(p, 'body');
  bind(p, 'A', 0, TEX.candle); gl.uniform1i(p.u('kind'), 2); gl.uniform4f(p.u('warm'), .62, .27, .1, st.flame * .95); draw(p, 'candle');
  // wall and shelf
  bind(p, 'A', 0, TEX.bg); bind(p, 'B', 1, TEX.bg0 || none); gl.uniform1i(p.u('kind'), 1); gl.uniform1f(p.u('mixB'), 0); gl.uniform1fv(p.u('gone'), st.gone); gl.uniform1fv(p.u('bx'), geo.books.map((b) => b.pos[0]));
  st.text.slice(0, 2).forEach((x, i) => { bind(p, 'T' + i, 2 + i, x ? TEX['t_' + x.n] : none); gl.uniform2f(p.u('w' + i), x ? x.in * 1.24 : -1, x ? x.out * 1.24 : 0); });
  gl.uniform2f(p.u('ref'), ...st.text.map((x) => (x && S.nobooks.includes(x.n) ? 1 : 0))); draw(p, 'wall'); draw(p, 'shelf');
  return st;
}

window.renderFrame = async (i, N, still) => {
  const t0 = i / 30; await loadPage(track.idx[Math.min(track.idx.length - 1, Math.floor(i))]); leaves(t0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, SUM.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); let st, c;
  for (let k = 0; k < N; k++) {
    const u = (k + .5) / N, t = t0 + (still ? 0 : .42 * u / 30), a = halton(k + 1, 2) * 2 * Math.PI, r = Math.sqrt(halton(k + 1, 3)), cs = S.camera(t), jx = (halton(k + 1, 5) - .5) * 2.2 / W, jy = (halton(k + 1, 7) - .5) * 2.2 / H;
    c = camera(cs, jx, jy, [Math.cos(a) * r * cs.ap, Math.sin(a) * r * cs.ap]); st = scene(t, c);
    gl.bindFramebuffer(gl.FRAMEBUFFER, SUM.f); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(COPY.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ONE.t); gl.uniform1i(COPY.u('t'), 0); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const f = PR.final, q = project(c.M, v3.add(geo.flame, [0, 0, .08])); gl.useProgram(f.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, SUM.t); gl.uniform1i(f.u('t'), 0); gl.uniform1f(f.u('k'), 1 / N); gl.uniform3f(f.u('fp'), q[0], q[1], 8.9 / q[2] * 4.72 / S.camera(t0).fw * Math.pow(S.camera(t0).fw / 4.72, .6)); gl.uniform1f(f.u('fa'), st.flame * (1 + .1 * st.flick[0]) * (.55 + .45 * st.eve)); gl.uniform1f(f.u('seed'), i % 97); gl.uniform1f(f.u('vig'), .1 + .12 * st.eve); gl.uniform1f(f.u('asp'), H / W); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  const b = await new Promise((r) => cv.toBlob(r, 'image/jpeg', .96)); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let j = 0; j < a.length; j += 32768) s += String.fromCharCode(...a.subarray(j, j + 32768)); return btoa(s);
};
window.ready = true;
