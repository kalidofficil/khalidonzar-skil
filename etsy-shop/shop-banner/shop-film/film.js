// The camera work of the shop film, in the browser (WebGL2). Seven sets of path-traced layers (the whole cabinet and each of its six rooms) are put back on
// the real shapes, each from the viewpoint it was rendered from. So one camera can travel through the whole cabinet, lights go on room by room, cards and
// books fly in, and the screens play the real products. Every frame is the average of many renders with a jittered pixel, lens and time.
import { SHOTS, T_END } from './shots.js';
const Q = new URLSearchParams(location.search), W = +Q.get('w'), H = Math.round(W * 9 / 16), P = '/plates/', cv = document.getElementById('c'); cv.width = W; cv.height = H;
const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false }); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
const [pack, geo] = await Promise.all(['pack.json', 'geo.json'].map((u) => fetch(P + u).then((r) => r.json()))), S = SHOTS(geo), [RW, RH, DV, BD, FY, BY] = geo.room;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), NM = 16;

// ---------- shaders ----------
const HEAD = `#version 300 es
precision highp float; precision highp sampler2DArray; `;
const TONE = `vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)), f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float d=.24, q=1.-d*d/(p+d-.76); c*=q/p; float g=1.-1./(.15*(p-q)+1.); return mix(c,vec3(q),g); }`;
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv; uniform mat4 VP, M; out vec3 rest, wpos, nrm; out vec2 tuv;
void main(){ rest=p; vec4 w=M*vec4(p,1.); wpos=w.xyz; nrm=mat3(M)*n; tuv=uv; gl_Position=VP*w; }`;
const IN = HEAD + `in vec3 rest, wpos, nrm; in vec2 tuv; out vec4 o; ` + TONE;
const PLATE = IN + `
uniform sampler2D tA, tA0, tB, tC, tW, tW0; uniform vec4 bA, bA0, bB, bC, bW, bW0; uniform vec3 pA, pB, pC, pW; uniform vec2 fA, fB, fC, fW; uniform vec2 oA, oB, oC; uniform float useA, useB, useC, kw;
uniform int kind; uniform float cut, hasW0; uniform vec4 at[${NM}]; uniform float gone[${NM}], soft; uniform int nat; uniform vec4 coin; uniform float coinOn; uniform vec3 glowP, glowC; uniform vec3 tint;
vec2 pr(vec3 P, vec3 c, vec2 f){ vec3 d=P-c; return vec2(.5+d.x/d.y*f.x, .5+(d.z/d.y*f.x-f.y)*${(16 / 9).toFixed(6)}); }
vec4 tx(sampler2D t, vec4 b, vec2 m){ return texture(t,(m-b.xy)/(b.zw-b.xy)); }
float inb(vec4 b, vec2 m, float e){ vec2 u=(m-b.xy)/(b.zw-b.xy); vec2 q=min(u,1.-u); return smoothstep(0.,e,q.x)*smoothstep(0.,e,q.y); }
float cell(vec2 q, vec2 o){ vec2 d=abs(q-o)/vec2(${((RW + DV) / 2).toFixed(4)},${((RH + BD) / 2).toFixed(4)}); float k=max(0.,1.30-max(d.x,d.y)); return k*k*k; }
void main(){ vec4 c=vec4(0); float s=0., mb=0.; vec2 mW=pr(rest,pW,fW);
  if(kind==1){ for(int i=0;i<nat;i++){ vec2 r=max(vec2(0.),abs(rest.xz-at[i].xy)-at[i].zw)/soft; mb=max(mb,gone[i]*(1.-smoothstep(0.,1.,length(r)))); } }
  if(kind==2){ vec2 q=vec2(clamp(rest.x,${(-1.5 * (RW + DV)).toFixed(3)},${(1.5 * (RW + DV)).toFixed(3)}),clamp(rest.z,${(BD / 2).toFixed(3)},${(geo.top - BD / 2).toFixed(3)}));
    if(useA>0.){ vec2 m=pr(rest,pA,fA); float w=useA*cell(q,oA)*inb(bA,m,.03); if(w>0.){ c+=tx(tA,bA,m)*w; s+=w; } }
    if(useB>0.){ vec2 m=pr(rest,pB,fB); float w=useB*cell(q,oB)*inb(bB,m,.03); if(w>0.){ c+=tx(tB,bB,m)*w; s+=w; } }
    if(useC>0.){ vec2 m=pr(rest,pC,fC); float w=useC*cell(q,oC)*inb(bC,m,.03); if(w>0.){ c+=tx(tC,bC,m)*w; s+=w; } }
    if(s>0.) { float k=s/(s+.0004); c=c/s*k; s=k; }
  } else if(useA>0.){ vec2 m=pr(rest,pA,fA); float w=kind==1?inb(bA,m,.02):step(0.,min(min(m.x-bA.x,bA.z-m.x),min(m.y-bA.y,bA.w-m.y))); if(w>0.){ vec4 a=tx(tA,bA,m);
      if(kind==1&&mb>.002) a=mix(a,tx(tA0,bA0,m),mb);
      c=a*w; s=w; } }
  float r=1.-(1.-kw)*s; vec4 v=vec4(c.rgb,c.a)*(1.-kw); if(r>.001){ vec4 w=tx(tW,bW,mW); if(kind==1&&mb>.002&&hasW0>.5) w=mix(w,tx(tW0,bW0,mW),mb); v+=w*r; } if(cut>0.&&v.a<cut) discard;
  vec3 k=v.rgb*tint;
  if(coinOn>0.){ float h=max(0.,coin.z-coin.w-rest.z*step(.5,nrm.z)); if(nrm.z>.7&&rest.z<coin.z){ vec2 d=(rest.xy-coin.xy)/vec2(.17+h*.5,.07+h*.35); k*=1.-.62*coinOn*exp(-dot(d,d))/(1.+h*5.); } }
  vec3 gd=rest-glowP; k+=k*glowC*exp(-dot(gd,gd)*1.1);
  o=vec4(neutral(k),1.); }`;
const SCREEN = IN + `uniform sampler2D page; uniform vec3 cam; uniform float gain; void main(){ vec3 c=pow(texture(page,tuv).rgb,vec3(2.2)); vec3 v=normalize(cam-wpos), N=normalize(nrm); if(dot(N,v)<0.) N=-N; vec3 r=reflect(-v,N); float g=smoothstep(.0,.5,r.x*1.3-r.z*.8+.10)*.020; o=vec4(c*gain+vec3(.0045,.003,.005)+g*(.25+gain),0.); }`;
const GOLD = IN + `uniform sampler2D env; uniform vec3 cam, axis, up; uniform float mode, lit;
vec3 pano(vec3 r, float l){ return textureLod(env,vec2(.5+atan(r.x,r.y)/6.2831853,.5+asin(clamp(r.z,-1.,1.))/3.14159265),l).rgb; }
float box(vec3 r, vec3 d, float a){ return smoothstep(cos(a),cos(a*.55),dot(r,normalize(d))); }
void main(){ vec3 N=normalize(nrm), V=normalize(cam-wpos); if(dot(N,V)<0.) N=-N; float face=smoothstep(.75,.95,abs(dot(N,axis))), rr=length(rest.xz); vec3 R=normalize(wpos-dot(wpos,axis)*axis-(up-dot(up,axis)*axis)+1e-5), T=cross(axis,R);
  vec3 H1=normalize(V+normalize(vec3(-.55,-.7,.62))), H2=normalize(V+normalize(vec3(.75,-.5,.35))); float h1=dot(T,H1), h2=dot(T,H2), fan=(pow(1.-min(1.,h1*h1),46.)+.6*pow(1.-min(1.,h2*h2),70.))*face*smoothstep(.02,.07,rr);
  vec3 r=reflect(-V,N), e=pano(r,2.), d=pano(N,5.); float soft=box(r,vec3(-.6,-.55,.75),.62)*1.2+box(r,vec3(.9,-.25,.35),.34)*.8+.16*smoothstep(-.4,.8,r.z);
  vec3 F=mix(vec3(.98,.565,.16),vec3(1.,.92,.74),pow(1.-max(dot(N,V),0.),4.)), c=e*F*.8+F*(d*.75+lit*(.20+soft*.62+fan*.62))+vec3(.085,.026,.004)*lit;
  if(mode>.5) c=vec3(.105,.012,.055)*(d*1.8+.25+.5*lit)+soft*.05*lit; o=vec4(neutral(c),1.); }`;
const FLAT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 c; layout(location=2) in vec2 uv; uniform mat4 VP; out vec4 col; out vec2 q; void main(){ col=c; q=uv; gl_Position=VP*vec4(p,1.); }`;
const SPARK = HEAD + `in vec4 col; in vec2 q; out vec4 o; void main(){ float r=length(q); float star=exp(-r*r*7.)+.55*(exp(-abs(q.x)*26.)*exp(-abs(q.y)*3.2)+exp(-abs(q.y)*26.)*exp(-abs(q.x)*3.2)); star*=smoothstep(1.,.6,r); o=vec4(col.rgb*star*col.a,0.); }`;
const PAPER = HEAD + `in vec4 col; in vec2 q; out vec4 o; void main(){ o=vec4(col.rgb,1.); }`;
const FSV = `#version 300 es
layout(location=0) in vec2 p; out vec2 u; void main(){ u=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const MIXER = HEAD + `in vec2 u; out vec4 o; uniform sampler2DArray t; uniform vec3 L[8]; uniform int n; void main(){ vec4 c=vec4(0.); for(int i=0;i<n;i++){ vec4 q=texture(t,vec3(u,float(i))); c.rgb+=q.rgb*L[i]; if(i==0) c.a=q.a; } o=c; }`;
const FINAL = HEAD + `in vec2 u; out vec4 o; uniform sampler2D t, b; uniform float k, seed, fade; void main(){ vec3 c=texture(t,u).rgb*k; c+=texture(b,u).rgb*.20*(1.-min(c,1.)*.8);
  vec2 q=(u-.5)*vec2(1.,.5625); c*=1.-.16*smoothstep(.30,.66,length(q)); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.05); c=clamp(c*fade,0.,1.); c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  float n=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5; o=vec4(c+n/255.,1.); }`;
const BRIGHT = HEAD + `in vec2 u; out vec4 o; uniform sampler2D t; uniform float k; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec4 q=texture(t,u+(vec2(x,y)-1.5)*px); c+=q.rgb*min(1.,q.a*k); } c*=k/16.; float m=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.80,1.05,m),1.); }`;
const BLUR = HEAD + `in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=vec3(0.); float s=0.; for(int i=-12;i<=12;i++){ float w=exp(-float(i*i)/52.); c+=texture(t,u+d*float(i)).rgb*w; s+=w; } o=vec4(c/s,1.); }`;
const COPY = HEAD + `in vec2 u; out vec4 o; uniform sampler2D t; void main(){ o=texture(t,u); }`;
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))) }; };
const CUTS = ' if(cut>0.&&v.a<cut) discard;', PR = { plate: prog(VS, PLATE.replace(CUTS, '')), cut: prog(VS, PLATE), screen: prog(VS, SCREEN), gold: prog(VS, GOLD), spark: prog(FLAT, SPARK), paper: prog(FLAT, PAPER), mix: prog(FSV, MIXER), final: prog(FSV, FINAL), bright: prog(FSV, BRIGHT), blur: prog(FSV, BLUR), copy: prog(FSV, COPY) };

// ---------- shapes ----------
const blob = await fetch(P + 'geo.bin').then((r) => r.arrayBuffer()), MESH = {}, PARTS = geo.parts;
for (const g of PARTS) { const a = gl.createVertexArray(); gl.bindVertexArray(a); [[0, 3], [12, 3], [24, 2]].forEach(([o, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(blob, g.offset + g.count * o, g.count * n), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); MESH[g.name] = { a, n: g.count, g }; }
const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const dyn = gl.createVertexArray(), dynB = gl.createBuffer(); gl.bindVertexArray(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, dynB); [[3, 0], [4, 12], [2, 28]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); });

// ---------- plates: loaded when a room comes near, mixed once for every change of light ----------
const par = (t, mi = gl.LINEAR, wr = gl.CLAMP_TO_EDGE) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mi); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
const RAW = {}, MIXED = {}; const none = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, none); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); par(gl.TEXTURE_2D);
const load = async (n) => {
  if (RAW[n] || !pack[n]) return; const k = pack[n], d = new Uint16Array(await fetch(P + n + '.bin').then((r) => r.arrayBuffer())), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA16F, k.w, k.h, k.g.length, 0, gl.RGBA, gl.HALF_FLOAT, d); par(gl.TEXTURE_2D_ARRAY); RAW[n] = t;
  const m = gl.createTexture(), f = gl.createFramebuffer(), env = n.endsWith('-env'); gl.bindTexture(gl.TEXTURE_2D, m); gl.texStorage2D(gl.TEXTURE_2D, env ? 8 : 1, gl.RGBA16F, k.w, k.h); par(gl.TEXTURE_2D, env ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, env ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m, 0); MIXED[n] = { t: m, f, key: '', b: k.box, env };
};
const drop = (n) => { if (!RAW[n]) return; gl.deleteTexture(RAW[n]); gl.deleteTexture(MIXED[n].t); gl.deleteFramebuffer(MIXED[n].f); delete RAW[n]; delete MIXED[n]; };
const mixLight = (n, L) => {
  const m = MIXED[n], k = pack[n]; if (!m) return; const w = k.g.flatMap((g) => L[g]), key = w.map((x) => x.toFixed(3)).join(); if (key === m.key) return; m.key = key; const p = PR.mix; gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.viewport(0, 0, k.w, k.h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, RAW[n]); gl.uniform1i(p.u('t'), 0); while (w.length < 24) w.push(0); gl.uniform3fv(p.u('L'), w); gl.uniform1i(p.u('n'), k.g.length); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (m.env) { gl.bindTexture(gl.TEXTURE_2D, m.t); gl.generateMipmap(gl.TEXTURE_2D); }
};
const NAMES = Object.keys(pack), ofView = (v) => NAMES.filter((n) => n.startsWith(v + '-')); let near = [];

// ---------- screens ----------
const SCR = PARTS.filter((g) => g.kind === 'screen').map((g) => ({ g, t: gl.createTexture(), url: '' }));
const loadPage = async (s, url) => { if (s.url === url) return; s.url = url; const im = await createImageBitmap(await fetch(url).then((r) => r.blob()), { imageOrientation: 'flipY' }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR); };

// ---------- targets ----------
const target = (w, h, depth, fmt = gl.RGBA32F, fl = gl.NEAREST) => { const f = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); par(gl.TEXTURE_2D, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { f, t, w, h }; };
const ONE = target(W, H, true), SUM = target(W, H, false, gl.RGBA32F, gl.LINEAR), BW = W >> 2, BH = H >> 2, B0 = target(BW, BH, false, gl.RGBA16F, gl.LINEAR), B1 = target(BW, BH, false, gl.RGBA16F, gl.LINEAR);

// ---------- camera: lines stay straight, the lens shifts. fw = width of the picture at the front of the cabinet. ----------
function camera(c, jx, jy, lens) {
  const D = c.D, foc = D / c.fw, dt = D + c.focus, px = c.tx + c.ox + lens[0], pz = c.h + lens[1], py = FY - D, shx = (c.tx - px) / dt * foc, shy = (c.tz - pz) / dt * foc, n = .5, F = 80, a = W / H;
  // depth = y - py; x' = 2*(foc*(x-px)/depth - shx), y' = 2*a*(foc*(z-pz)/depth - shy)
  const X = [2 * foc, -2 * shx + jx, 0], Y = [0, -2 * a * shy + jy, 2 * a * foc], A = (F + n) / (F - n), Bz = -2 * F * n / (F - n);
  return { pos: [px, py, pz], M: new Float32Array([X[0], Y[0], 0, 0, X[1], Y[1], A, 1, X[2], Y[2], 0, 0, -X[0] * px - X[1] * py, -Y[1] * py - Y[2] * pz, -A * py + Bz, -py]) };
}
const VIEW = Object.fromEntries(Object.entries(geo.views).map(([k, v]) => [k, { p: [v.x, v.y - v.D, v.h], f: [v.D / v.fw, (v.z - v.h) / v.fw] }]));
const U = (p, n, v) => (v.length === 3 ? gl.uniform3fv(p.u(n), v) : v.length === 2 ? gl.uniform2fv(p.u(n), v) : gl.uniform4fv(p.u(n), v));
const src = (p, k, unit, plate, v) => { const m = plate && MIXED[plate]; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, m ? m.t : none); gl.uniform1i(p.u('t' + k), unit); U(p, 'b' + k, m ? m.b : [0, 0, 1, 1]); if (v) { U(p, 'p' + k, VIEW[v].p); U(p, 'f' + k, VIEW[v].f); } return m ? 1 : 0; };
const draw = (p, m, M = ID) => { gl.uniformMatrix4fv(p.u('M'), false, M); gl.bindVertexArray(MESH[m].a); gl.drawArrays(gl.TRIANGLES, 0, MESH[m].n); };
const quads = (p, VP, L) => { if (!L.length) return; const d = new Float32Array(L.length * 54); let i = 0; for (const q of L) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { d.set([q.p[0] + q.a[0] * u + q.b[0] * v, q.p[1] + q.a[1] * u + q.b[1] * v, q.p[2] + q.a[2] * u + q.b[2] * v, ...q.c, u, v], i); i += 9; } gl.useProgram(p.p); gl.uniformMatrix4fv(p.u('VP'), false, VP); gl.bindVertexArray(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, dynB); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, L.length * 6); };

function scene(t, cam, st) {
  const VP = cam.M; gl.bindFramebuffer(gl.FRAMEBUFFER, ONE.f); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const inside = (g, pad = 0) => { let l = 9, r = -9, b = 9, u = -9; for (const x of [g.lo[0] - pad, g.hi[0] + pad]) for (const y of [g.lo[1], g.hi[1]]) for (const z of [g.lo[2] - pad, g.hi[2] + pad]) { const w = VP[7] * y + VP[15], X = (VP[0] * x + VP[4] * y + VP[12]) / w, Y = (VP[5] * y + VP[9] * z + VP[13]) / w; l = Math.min(l, X); r = Math.max(r, X); b = Math.min(b, Y); u = Math.max(u, Y); } return l < 1.02 && r > -1.02 && b < 1.02 && u > -1.02; };
  const s = PR.screen; gl.useProgram(s.p); gl.uniformMatrix4fv(s.u('VP'), false, VP); U(s, 'cam', cam.pos); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(s.u('page'), 0); for (const q of SCR) { if (!inside(q.g)) continue; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.uniform1f(s.u('gain'), st.screen[q.g.room - 1]); draw(s, q.g.name); }
  const live = st.kw < .999; let p; const use = (x) => { p = x; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u('VP'), false, VP); gl.uniform1f(p.u('kw'), st.kw); gl.uniform1f(p.u('coinOn'), 0); U(p, 'glowC', [0, 0, 0]); U(p, 'tint', [1, 1, 1]); gl.uniform1i(p.u('kind'), 0); src(p, 'A0', 1, null); src(p, 'B', 2, null); src(p, 'C', 3, null); gl.uniform1f(p.u('hasW0'), src(p, 'W0', 5, null)); gl.uniform1f(p.u('useB'), 0); gl.uniform1f(p.u('useC'), 0); };
  const spots = (i, st, pad, soft) => { const at = [], go = []; for (const q of PARTS) if (q.kind === 'mov' && q.room === i && st.gone[q.name] > .001) { at.push(q.c[0], q.c[2], (q.hi[0] - q.lo[0]) * .5 + pad, (q.hi[2] - q.lo[2]) * .5 + pad); go.push(st.gone[q.name]); } gl.uniform1i(p.u('nat'), go.length); if (go.length) { gl.uniform4fv(p.u('at'), at); gl.uniform1fv(p.u('gone'), go); } gl.uniform1f(p.u('soft'), soft); };
  const thing = (g, M) => { src(p, 'W', 4, g.kind === 'wide' ? 'wide-' + g.layer : 'wide-obj', 'wide'); const r = String(g.room || ''); gl.uniform1f(p.u('useA'), g.room && live ? src(p, 'A', 0, `${r}-${g.layer}`, r) : 0); if (p === PR.cut) gl.uniform1f(p.u('cut'), .5); const pin = g.name === '3/dev' && live && MIXED['3-dev0']; if (pin) { src(p, 'A0', 1, '3-dev0'); spots(3, st, .03, .02); gl.uniform1i(p.u('kind'), 1); } draw(p, g.name, M); if (pin) gl.uniform1i(p.u('kind'), 0); };
  for (const three of [true, false]) { use(three ? PR.cut : PR.plate); for (const g of PARTS) if (g.kind === 'mov' && (g.room === 3) === three) { const m = st.mov[g.name]; if (m && inside(g, 1.2)) thing(g, m.M); } }
  for (const g of PARTS) { if (g.kind === 'room' && inside(g)) thing(g); else if (g.kind === 'wide') { const m = g.name === 'tops' ? { M: ID } : st.mov[g.name]; if (m && inside(g, .4)) thing(g, m.M); } }
  // the gold ticks
  const c = PR.gold; gl.useProgram(c.p); gl.uniformMatrix4fv(c.u('VP'), false, VP); U(c, 'cam', cam.pos); st.coins.forEach((k, i) => { if (!k) return; const e = MIXED[`${i + 1}-env`]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.uniform1i(c.u('env'), 0); gl.uniform1f(c.u('lit'), k.lit); U(c, 'axis', [k.M[4], k.M[5], k.M[6]].map((x) => x / Math.hypot(k.M[4], k.M[5], k.M[6]))); U(c, 'up', k.p); gl.uniform1f(c.u('mode'), 0); draw(c, 'coin', k.M); gl.uniform1f(c.u('mode'), 1); draw(c, 'tick', k.M); });
  quads(PR.paper, VP, st.paper);
  // rooms, then the frame and the wall
  gl.useProgram(p.p); gl.uniform1i(p.u('kind'), 1); src(p, 'W', 4, 'wide-bg', 'wide'); gl.uniform1f(p.u('hasW0'), src(p, 'W0', 5, 'wide-bg0'));
  for (let i = 1; i <= 6; i++) { const g = MESH['bg' + i].g; if (!inside(g)) continue; const v = String(i), k = st.coins[i - 1]; gl.uniform1f(p.u('useA'), live ? src(p, 'A', 0, v + '-bg', v) : 0); src(p, 'A0', 1, v + '-bg0'); spots(i, st, .05, .28);
    gl.uniform1f(p.u('coinOn'), k ? 1 : 0); if (k) U(p, 'coin', [k.p[0], k.p[1], k.p[2], geo.coin[2]]); const G = st.glow[i - 1]; U(p, 'glowP', G ? G.p : [0, 0, 0]); U(p, 'glowC', G ? G.c : [0, 0, 0]); draw(p, 'bg' + i); }
  gl.uniform1f(p.u('coinOn'), 0); U(p, 'glowC', [0, 0, 0]); gl.uniform1i(p.u('kind'), 2); src(p, 'A0', 1, null); const n3 = near.slice(0, 3); ['A', 'B', 'C'].forEach((k, j) => { const v = n3[j]; gl.uniform1f(p.u('use' + k), v && live ? src(p, k, [0, 2, 3][j], v + '-bg', v) : (src(p, k, [0, 2, 3][j], null), 0)); if (v) U(p, 'o' + k, [geo.org[v - 1][0], geo.org[v - 1][1] + RH / 2]); }); draw(p, 'bg');
  if (st.spark.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); quads(PR.spark, VP, st.spark); gl.depthMask(true); gl.disable(gl.BLEND); }
}
const pass = (p, f, tx, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : W, f ? f.h : H); gl.useProgram(p.p); tx.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u(n), i); }); set && set(p); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };

for (const n of ofView('wide')) await load(n); for (let i = 1; i <= 6; i++) await load(i + '-env');
const busy = (t) => { const a = S.camera(t), b = S.camera(t + 1 / 60), px = (Math.abs(a.tx - b.tx) + Math.abs(a.tz - b.tz) + Math.abs(a.fw - b.fw) * .5) / a.fw * W; let q = px / 3.2; for (const [k, n, r] of S.fast) if (t > k - n && t < k + r) q = Math.max(q, W / 130); return q; };
window.renderFrame = async (i, N0, still) => {
  const N = Math.round(Math.min(N0 * 2.6, Math.max(N0, busy(i / 30))));
  const t0 = i / 30, st0 = S.state(t0 + .008); near = st0.near.map(String); const keep = new Set(near); for (const n of Object.keys(RAW)) { const v = n.split('-')[0]; if (v !== 'wide' && !n.endsWith('-env') && !keep.has(v)) drop(n); } if (st0.kw < .999) for (const v of near) for (const n of ofView(v)) await load(n);
  for (const s of SCR) await loadPage(s, st0.page[s.g.name]);
  for (const n of Object.keys(RAW)) { if (st0.kw <= 0 && !live0(n)) continue; mixLight(n, st0.light); }
  const ca = S.camera(t0), cb = S.camera(t0 + 1 / 60), step = (d) => Math.max(1.1, Math.min(4, Math.abs(d) / ca.fw * W / N * .62)), bx = step(cb.tx - ca.tx), by = step(cb.tz - ca.tz);        // in a fast move the pixel gets as wide as one step, so the blur stays soft
  gl.bindFramebuffer(gl.FRAMEBUFFER, SUM.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let k = 0; k < N; k++) {
    const t = t0 + (still ? 0 : .5 * (k + .5) / N / 30), a = halton(k + 1, 2) * 2 * Math.PI, r = Math.sqrt(halton(k + 1, 3)), cs = S.camera(t), jx = (halton(k + 1, 5) - .5) * 2 * bx / W, jy = (halton(k + 1, 7) - .5) * 2 * by / H; scene(t, camera(cs, jx, jy, [Math.cos(a) * r * cs.ap, Math.sin(a) * r * cs.ap]), S.state(t));
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pass(PR.copy, SUM, [['t', ONE.t]]);
  }
  gl.disable(gl.BLEND); pass(PR.bright, B0, [['t', SUM.t]], (p) => { gl.uniform1f(p.u('k'), 1 / N); gl.uniform2f(p.u('px'), 1 / W, 1 / H); }); for (const s of [1, 2.2]) { pass(PR.blur, B1, [['t', B0.t]], (p) => gl.uniform2f(p.u('d'), s / BW, 0)); pass(PR.blur, B0, [['t', B1.t]], (p) => gl.uniform2f(p.u('d'), 0, s / BH)); }
  pass(PR.final, null, [['t', SUM.t], ['b', B0.t]], (p) => { gl.uniform1f(p.u('k'), 1 / N); gl.uniform1f(p.u('seed'), i % 97); gl.uniform1f(p.u('fade'), 1); }); gl.finish();
  const b = await new Promise((r) => cv.toBlob(r, 'image/jpeg', .97)), a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let j = 0; j < a.length; j += 32768) s += String.fromCharCode(...a.subarray(j, j + 32768)); return btoa(s);
};
const live0 = (n) => true;
window.T_END = T_END; window.ready = true;
