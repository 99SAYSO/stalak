/* The styles (asked for by the owner on 30/12: « on devrait aussi l'ajouter à stalak, ils sont super stylés »): 14 looks laid over a short moment of the snippet,
   the ones of the reel he sent, made again from scratch (recipes: « Carnet de montage des clips de rap », fx.py). Each starts right on the beat (montage.js says where).
   What a look needs to know of the pictures (who is there, what is bright, where the face is, a few points to follow) is worked out ahead of time, in the
   background (visage.mjs), small: Styles.ready(key, …). Then Styles.at(key, …) draws any picture of the moment with the graphics chip: the same drawing for the preview
   and for the video that is saved, at any size. All sizes below are those of a picture 1080 wide.
   Nothing is asked of the person: no picture leaves the phone. */
window.Styles = (() => {
'use strict';
const pal = (...l) => l.flatMap(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255));
/* p: how far apart the dots are, rel: how high the bright ones rise, bg: how much of what is behind is seen, g: contrast, glow: [how wide, how strong], sp: sparkles [how many, how big, colour], sh: colours apart on the edges */
const DOTS = {
  chaleur: { p: 12, rel: 1.6, bg: .75, g: 1.5, pal: pal('#140028', '#5a0a96', '#e11446', '#ff6e0a', '#ffbe14', '#ffe15a'), glow: [16, .8], sp: [3, 46] },
  fantome: { p: 10, rel: 1.6, bg: .5, g: 1.5, pal: pal('#0c0e16', '#323e5a', '#6e82aa', '#becdeb', '#ffffff'), glow: [16, .8], sp: [8, 46] },
  paillettes: { p: 9, rel: 1.6, bg: .8, g: 1.5, pal: pal('#1e0808', '#782d2d', '#cd6e64', '#f5beaa', '#fff0e1'), glow: [20, .9], sp: [60, 95] },
  glace: { p: 8, rel: 1.6, bg: .5, g: 1.5, pal: pal('#040e12', '#144655', '#4696a5', '#aae1e1', '#f5ffff'), glow: [16, .8], sh: 5, sp: [3, 46] },
  vide: { p: 14, rel: 2, bg: .8, g: 1.5, pal: pal('#190008', '#820023', '#e10f3c', '#ff466e', '#ffc8d2'), glow: [26, 1], sh: 7, sp: [4, 46] },
  etoiles: { p: 11, rel: 1.4, bg: .35, g: 1.5, pal: pal('#020823', '#0a3296', '#287deb', '#82d7ff', '#ffffff'), glow: [16, .8], sp: [9, 46] } };
const FIRE = pal('#460000', '#be1405', '#f0500a', '#fa9619', '#ffe146', '#fffaaa'), PINK = pal('#5a0028', '#eb2878', '#ff96c3', '#ffebf5', '#ffffff'), CODE = 'ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789', ASCII = ' .:-=+x%#&8@W';
const FPS = 30, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), VS = '#version 300 es\nout vec2 p; void main(){ vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }';
/* A: the picture. D: what is known of it, small (light, edges, person). M: the 6 x 10 tables that even out its light. L: how lit each place of the look is. R: V / 1080 pixels */
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 p; out vec4 o; uniform sampler2D A, D, M, L, G; uniform vec2 S, V; uniform vec4 F; uniform vec3 P[6]; uniform int N; uniform float t, q, a, b, c, d;
vec3 ramp(float x){ x = clamp(x, 0., 1.) * float(N - 1); int i = min(int(x), N - 2); return mix(P[i], P[i + 1], x - float(i)); }
float hash(vec2 v){ vec3 z = fract(vec3(v.xyx) * .1031); z += dot(z, z.yzx + 33.33); return fract((z.x + z.y) * z.z); }
float face(vec2 u){ vec2 e = (u - F.xy) / max(F.zw, vec2(.001)); return F.z > 0. ? 1. - smoothstep(.75, 1.2, length(e)) : 0.; }
float even(vec2 u){ float l = dot(texture(A, u).rgb, vec3(.299, .587, .114)), x = (l * 255. + .5) / 256.; vec2 g = clamp(u * vec2(6., 10.) - .5, vec2(0.), vec2(5., 9.)), i = floor(g), f = g - i, j = min(i + 1., vec2(5., 9.));
  #define TB(X, Y) texture(M, vec2(x, ((Y) * 6. + (X) + .5) / 60.)).r
  return mix(mix(TB(i.x, i.y), TB(j.x, i.y), f.x), mix(TB(i.x, j.y), TB(j.x, j.y), f.x), f.y); }
`;
const FS = {
  // how lit: the person stands out, what is behind is only its edges. a: how much of the back, b: contrast
  lit: `void main(){ vec4 k = texture(D, p); float h = face(p), f = clamp((k.r - .12) / .75, 0., 1.), s = clamp((k.r - .2) / .72, 0., 1.); float per = pow(f, b) * (1. - h) * .8 + pow(s, b * 1.35) * .92 * h; o = vec4(vec3(clamp(mix(k.g * a, per, k.b), 0., 1.)), 1.); }`,
  // round dots, bigger and higher where it is bright. a: how far apart, b: how high. (L is a drawing of ours: its top is at the bottom)
  dots: `void main(){ vec2 x = p * V, n = floor(x / a); vec3 k = vec3(0.); float aa = V.x / S.x * .7; int up = int(ceil(b)); for (int j = -1; j <= up; j++) for (int i = -1; i < 2; i++){ vec2 e = n + vec2(i, j) + .5, u = e * a / V; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) continue; u.y = 1. - u.y; float l = textureLod(L, u, 0.).r; if (l < .07) continue; float z = textureLod(L, u, 1.6).r;
    vec2 m = (e + vec2(b * .35 * (z - .5), -b * z)) * a; float r = a * (.17 + .36 * l); k = mix(k, ramp(l), 1. - smoothstep(r - aa, r + aa, length(x - m))); } o = vec4(k, 1.); }`,
  // letters chosen by the light, the colours of a fire. a, b: size of a cell, c: how many letters
  feu: `void main(){ vec2 x = p * V, e = vec2(a, b), n = floor(x / e), u = (n + .5) * e / V; float l = textureLod(L, vec2(u.x, 1. - u.y), 0.).r; l = clamp(pow(l, 1.05) * 1.18 + (hash(n + floor(t / 2.) * 7.13) - .5) * .06, 0., 1.); float i = floor(l * (c - 1.) + .5); vec2 f = fract(x / e); o = vec4(ramp(l) * texture(G, vec2((i + f.x) / c, f.y)).r, 1.); }`,
  // green letters that fall in columns, over the light of the picture
  code: `void main(){ vec2 x = p * V, e = vec2(a, b), n = floor(x / e), u = (n + .5) * e / V, f = fract(x / e); float l = clamp(textureLod(L, vec2(u.x, 1. - u.y), 0.).r * 1.5, 0., 1.), k = hash(n), rows = V.y / b, s = .7 + 1.1 * hash(vec2(n.x, 3.)), y0 = rows * hash(vec2(n.x, 9.)); float i = floor(mod(k * c + floor((t + k * 35.) / 5.), c)), z = mod(y0 + s * t - n.y, rows * .62), tr = exp(-z / 11.), v = pow(l, .8) * (.8 + .6 * tr) + .08 * tr;
    vec3 w = vec3(v * .333, min(v * 1.12, 1.), v * .373); if (z < 1. && hash(n + 5.) < .8) w = vec3(.8, .96, .784); o = vec4(w * texture(G, vec2((i + f.x) / c, f.y)).r, 1.); }`,
  nuit: `void main(){ float l = pow(clamp((even(p) - .08) * 1.05, 0., 1.), 1.25), g = max(4., 3.4 * V.x / S.x); vec2 n = floor(p * V / 2.); l += (hash(n + mod(t, 97.) * 13.7) + hash(n.yx + mod(t, 89.) * 5.3) - 1.) * .11; l *= .9 + .1 * cos(p.y * V.y / g * 6.2832); l = max(l, 0.); o = vec4(l * l * .588 + l * .118, l * .882 + .03, l * l * .588 + l * .137, 1.); }`,
  negatif: `void main(){ o = vec4(ramp(1. - even(p)), 1.); }`,
  // the picture melts around the face. q: 0 at the start of the moment, 1 at its end
  fonte: `void main(){ float g = .25 + .75 * min(1., q * 1.6); vec2 x = p * V, k = F.z > 0. ? F.xy * V : V * vec2(.5, .36), w = x - k; float r = 2.3 * (F.z > 0. ? F.z * V.x : 170.), z = pow(clamp(1. - length(w) / r, 0., 1.), 1.4), h = g * z * sin(q * 2.5 + .9); vec2 m = k + vec2(w.x * cos(h) - w.y * sin(h), w.x * sin(h) + w.y * cos(h));
    m.x += g * (26. * sin(x.y / 75. + q * 5.) + 11. * sin(x.y / 31. - q * 7.)); m.y += g * 20. * sin(x.x / 90. + q * 4.) - g * z * 70. * pow(sin(x.x / 60.), 2.); vec2 u = m / V; u = 1. - abs(1. - mod(u, 2.)); vec3 y = texture(A, u).rgb; float l = dot(y, vec3(.3333)); o = vec4(clamp((l + (y - l) * 1.45 - .502) * 1.12 + .478, 0., 1.), 1.); }`,
  // the picture with the person as its transparency, half size: kept for the copies
  tenue: `void main(){ o = vec4(texture(A, p).rgb, smoothstep(.25, .75, texture(D, p).b)); }`,
  // big pixels, few colours, nothing behind the person
  gros: `void main(){ vec3 y = texture(A, p).rgb; float l = dot(y, vec3(.299, .587, .114)), e = mix(l, even(p), .45); y *= clamp(e / max(l, .04), .8, 2.2); y = clamp((y - .22) * 1.38, 0., 1.); y = floor(y * 9.8 + .5) / 9.8; o = vec4(y * step(.5, texture(D, p).b), 1.); }`,
  // L: the drawing, its halo is in G. a: how strong, b: how far the colours go apart
  fin: `void main(){ vec2 u = vec2(p.x, 1. - p.y); vec3 y = texture(L, u).rgb + a * texture(G, u).rgb; if (b > 0.){ float x = b / V.x; y.r = texture(L, u + vec2(x, 0.)).r + a * texture(G, u + vec2(x, 0.)).r; y.b = texture(L, u - vec2(x, 0.)).b + a * texture(G, u - vec2(x, 0.)).b; } o = vec4(min(y, 1.), 1.); }`,
  // one way of the halo. a, b: the step
  flou: `void main(){ vec2 u = vec2(p.x, 1. - p.y), k = vec2(a, b); vec3 y = texture(L, u).rgb * .1964; y += (texture(L, u + k * 1.41).rgb + texture(L, u - k * 1.41).rgb) * .2969; y += (texture(L, u + k * 3.29).rgb + texture(L, u - k * 3.29).rgb) * .0945; y += (texture(L, u + k * 5.2).rgb + texture(L, u - k * 5.2).rgb) * .0104; o = vec4(y, 1.); }` };
// five copies of the person behind them, each a little later
const CLONES = `uniform sampler2D C1, C2, C3, C4, C5; void main(){ vec3 y = texture(A, p).rgb, w = y; vec4 k; vec2 u;
  #define ONE(T, I) u = vec2(p.x + 52. * I * min(1., (t + 3.) / 8.) / V.x, 1. - p.y); k = u.x > 1. ? vec4(0.) : texture(T, u); y = mix(y, k.rgb * (1. - .09 * I), k.a);
  ONE(C5, 5.) ONE(C4, 4.) ONE(C3, 3.) ONE(C2, 2.) ONE(C1, 1.) o = vec4(mix(y, w, smoothstep(.25, .75, texture(D, p).b)), 1.); }`;

let G = null, no = !window.VideoDecoder, lost = 0, pace = null; const sets = new Map(), doing = new Map(), me = { force: false, ms: null };
function chip(){ if (G || no) return G;
  try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL2'); G = { cv, gl, pr: {}, tx: {}, fb: gl.createFramebuffer(), ring: new Map(), ringOf: '', at: {} };
    const g = G; cv.addEventListener('webglcontextlost', () => { g.lost = true; if (G === g){ G = null; if (++lost > 2) no = true; } }); } catch(e){ no = true; console.warn('styles', e.message); } return G; }
const UNIT = { A: 0, D: 1, M: 2, L: 3, G: 4, C1: 5, C2: 6, C3: 7, C4: 8, C5: 9 };
function prog(g, name){ if (g.pr[name]) return g.pr[name]; const gl = g.gl, pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, HEAD + (name === 'clones' ? CLONES : FS[name])]]){ const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(name + ': ' + (gl.getAttachedShaders(pr).map(x => gl.getShaderInfoLog(x)).join(' ') || gl.getProgramInfoLog(pr))); const o = { pr, u: {} }; gl.useProgram(pr); for (const n in UNIT){ const l = gl.getUniformLocation(pr, n); if (l) gl.uniform1i(l, UNIT[n]); } for (const n of ['S', 'V', 'F', 'P', 'N', 't', 'q', 'a', 'b', 'c', 'd']) o.u[n] = gl.getUniformLocation(pr, n); return g.pr[name] = o; }
// a texture of the chip, made once and filled again. fmt: 4 (colours) or 1 (one value); mip: its smaller copies too
function tex(g, name, w, h, fmt, data, mip){ const gl = g.gl; let t = g.tx[name]; gl.activeTexture(gl.TEXTURE15); if (!t){ t = g.tx[name] = { t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, t.t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); } else gl.bindTexture(gl.TEXTURE_2D, t.t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const [i, f] = fmt === 1 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
  if (data && data.byteLength === undefined) gl.texImage2D(gl.TEXTURE_2D, 0, i, f, gl.UNSIGNED_BYTE, data); else if (data || t.w !== w || t.h !== h) gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, gl.UNSIGNED_BYTE, data || null); t.w = w; t.h = h; if (mip && data) gl.generateMipmap(gl.TEXTURE_2D); return t; }
const bind = (g, unit, t) => { g.gl.activeTexture(g.gl.TEXTURE0 + UNIT[unit]); g.gl.bindTexture(g.gl.TEXTURE_2D, t ? t.t : null); };
/* one drawing. to: a texture, or null for the canvas. u: { a, b, …, P: colours }, tx: { L: texture… } */
function run(g, name, to, w, h, u, tx, F){ const gl = g.gl, pr = prog(g, name); if (tx) for (const k in tx) bind(g, k, tx[k]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, to ? g.fb : null); if (to) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to.t, 0); gl.viewport(0, 0, w, h); gl.useProgram(pr.pr); const U = pr.u;
  if (U.S) gl.uniform2f(U.S, w, h); if (U.V) gl.uniform2f(U.V, g.V[0], g.V[1]); if (U.F) gl.uniform4f(U.F, ...(F || g.F)); for (const k of ['t', 'q', 'a', 'b', 'c', 'd']) if (U[k]) gl.uniform1f(U[k], u[k] === undefined ? g[k] || 0 : u[k]); if (U.P && u.P){ gl.uniform3fv(U.P, u.P); gl.uniform1i(U.N, u.P.length / 3); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
// letters side by side, white on black
function letters(g, id, ch, cw, chh, fs){ if (g.at[id] && g.tx['G' + id]) return g.tx['G' + id]; const k = 3, c = document.createElement('canvas'); c.width = ch.length * cw * k; c.height = chh * k; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = `bold ${fs * k}px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Roboto Mono",monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...ch].forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * cw * k, 0, cw * k, chh * k); x.clip(); x.fillText(l, (i + .5) * cw * k, (chh / 2 + 1) * k); x.restore(); }); g.at[id] = true; return tex(g, 'G' + id, c.width, c.height, 4, c, true); }
const rnd = n => { let s = Math.imul(n + 1, 0x9E3779B1) | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// how lit a place is, as the « lit » drawing says it
function litAt(o, f, F, u, v, bg, g){ const i = 4 * (Math.min(o.dh - 1, v * o.dh | 0) * o.dw + Math.min(o.dw - 1, u * o.dw | 0)), l = f.d[i] / 255, P = f.d[i + 2] / 255, r = F[2] > 0 ? Math.hypot((u - F[0]) / F[2], (v - F[1]) / F[3]) : 9, h = 1 - clamp((r - .75) / .45, 0, 1); return clamp((Math.pow(clamp((l - .12) / .75, 0, 1), g) * (1 - h) * .8 + Math.pow(clamp((l - .2) / .72, 0, 1), g * 1.35) * .92 * h) * P + f.d[i + 1] / 255 * bg * (1 - P), 0, 1); }
// little stars that open and close on the bright places: each stays where it is for as long as it lives
function sparks(x, o, f, F, i, n, sz, w, h, bg, g){ const k = w / G.V[0], per = 9; x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#fff';
  for (let j = 0; j < n; j++){ const ph = (i + j * 4) % per, r = rnd(j * 999 + Math.floor((i + j * 4) / per)); let u = -1, v = 0; for (let z = 0; z < 24 && u < 0; z++){ const a = r(), b = r(); if (litAt(o, f, F, a, b, bg, g) > .6){ u = a; v = b; } } const s = sz * k * Math.sin(Math.PI * (ph + .5) / per) * (.4 + .8 * r()); if (u < 0) continue; const X = u * w, Y = v * h;
    x.globalAlpha = .55; x.lineWidth = 1.2 * k; x.beginPath(); x.moveTo(X - s, Y); x.lineTo(X + s, Y); x.moveTo(X, Y - s); x.lineTo(X, Y + s); x.stroke(); x.globalAlpha = 1; x.lineWidth = 2.4 * k; x.beginPath(); x.moveTo(X - s / 3, Y); x.lineTo(X + s / 3, Y); x.moveTo(X, Y - s / 3); x.lineTo(X, Y + s / 3); x.stroke(); x.beginPath(); x.arc(X, Y, Math.max(1.6 * k, s / 11), 0, 7); x.fill(); } }
// where the face is at the picture i: between the two times it was looked at. [x, y, half width, half height] of the head, hair included; 0: nobody
function headAt(o, i){ let a = null, b = null; for (const [j, f] of o.faces){ if (!f) continue; if (j <= i) a = [j, f]; else if (!b) b = [j, f]; } a = a || b; b = b || a; if (!a) return [0, 0, 0, 0]; const k = a[0] === b[0] ? 0 : clamp((i - a[0]) / (b[0] - a[0]), 0, 1), m = n => a[1][n] + (b[1][n] - a[1][n]) * k, x = m('x'), y = m('y'), w = m('w'), h = m('h'); return [x + w / 2, y + h * .36, w * .78, h * .92]; }

/* the head bursts into long shards, on big pixels. x: a canvas of big pixels, t: pictures since the start */
function shards(x, w, h, F, t, img){ const e = clamp((t - 5) / 4, 0, 1); if (!e || !(F[2] > 0)) return; const R = rnd(11), cx = F[0] * w, cy = F[1] * h, r = F[2] * w * 1.12, T = [], sm = shards.c = shards.c || Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), sg = sm.getContext('2d', { willReadFrequently: true }); const iw = img.width, ih = img.height;
  sg.drawImage(img, clamp((F[0] - F[2] / 2) * iw, 0, iw - 2), clamp((F[1] - F[3] / 2) * ih, 0, ih - 2), Math.max(2, F[2] * iw), Math.max(2, F[3] * ih), 0, 0, 8, 8); const px = sg.getImageData(0, 0, 8, 8).data, n01 = () => (R() + R() + R() + R() - 2) * 1.2;
  for (let k = 0; k < 70; k++){ const an = R() * 6.2832 + .012 * t * (R() < .5 ? -1 : 1), l = r * (1.1 + 2.2 * R()) * (e * (2 - e)) * (1 + .13 * Math.sin(t * .5 + k)), wd = .07 + .17 * R(), X = cx + n01() * r * .28, Y = cy + n01() * r * .28, u = Math.cos(an), v = Math.sin(an), wh = R() < .45, m = wh ? .85 + .2 * R() : .7 + R(), j = 4 * (R() * 64 | 0), c = (wh ? [255, 245, 235] : [px[j], px[j + 1], px[j + 2]]).map(q => Math.min(255, q * m)); T.push([R(), X, Y, u, v, l, wd, c]); }
  T.sort((a, b) => a[0] - b[0]); for (const [, X, Y, u, v, l, wd, c] of T){ const ax = X + v * l * wd, ay = Y - u * l * wd, bx = X - v * l * wd * .4, by = Y + u * l * wd * .4, tx = X + u * l, ty = Y + v * l; for (const [k, qx, qy] of [[1, bx, by], [.62, (ax + bx) / 2, (ay + by) / 2]]){ x.fillStyle = `rgb(${c.map(q => q * k | 0)})`; x.beginPath(); x.moveTo(ax, ay); x.lineTo(qx, qy); x.lineTo(tx, ty); x.fill(); } } }
/* red frames that follow points of the picture, tied together, some filled with a piece of it. Never over the face */
const TAGS = ['N-10', '801.334', 'UY8', '659.021', 'URB', '760', '508'];
function marks(x, img, w, h, f, F, i){ const k = w / 1080, C = [], R = rnd(4), sx = img.width / w; x.lineWidth = 4 * k; x.strokeStyle = x.fillStyle = '#f0192d'; x.font = `600 ${22 * k}px "DM Sans",ui-monospace,Menlo,monospace`; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  f.pts.forEach(([u, v], j) => { const s = [44, 62, 88, 120][R() * 4 | 0] * k, tag = TAGS[R() * 7 | 0], X = u * w, Y = v * h, x0 = clamp(X - s, 2, w - 2 * s - 3), y0 = clamp(Y - s, 40 * k, h - 2 * s - 3); C.push([x0 + s, y0 + s]); if ((i + j * 3) % 11 === 0 && j % 3) return;
    if (j % 3 === 0 && !(F[2] > 0 && Math.hypot((X - F[0] * w) / (F[2] * w + s), (Y - F[1] * h) / (F[3] * h + s)) < 1)){ x.save(); x.beginPath(); x.rect(x0, y0, 2 * s, 2 * s); x.clip(); x.drawImage(img, (x0 + s / 2) * sx, (y0 + s / 2) * sx, s * sx, s * sx, x0, y0, 2 * s, 2 * s); if (j % 2){ x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; } else { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#888'; } x.fillRect(x0, y0, 2 * s, 2 * s); x.restore(); }
    x.strokeRect(x0, y0, 2 * s, 2 * s); x.fillText(tag, x0, y0 - 9 * k); }); x.lineWidth = 2.6 * k; x.beginPath(); for (let j = 1; j < C.length; j++){ const a = j % 2 ? C[0] : C[j - 1]; x.moveTo(...a); x.lineTo(...C[j]); } x.stroke(); }

let out = null, low = null; const page = (c, w, h) => { c = c || document.createElement('canvas'); if (c.width !== w || c.height !== h){ c.width = w; c.height = h; } return c; };
/* img: the picture (upright, filling a frame of w x h). i: how many pictures since the start of the moment, n: how many it has. Gives a canvas, or null */
function paint(g, type, o, img, i, n, w, h, key, zoom = 1){ const gl = g.gl, f = o.f[clamp(i, 0, o.f.length - 1)], F = headAt(o, i), dot = DOTS[type]; g.V = [1080 / zoom, 1080 / zoom * h / w]; g.F = F; g.t = i; g.q = clamp(i / Math.max(1, n), 0, 1);
  if (type === 'reperage'){ out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(img, 0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, w, h); marks(x, img, w, h, f, F, i); return out; }
  bind(g, 'D', tex(g, 'D', o.dw, o.dh, 4, f.d)); if (!dot && type !== 'feu' && type !== 'code') bind(g, 'A', tex(g, 'A', w, h, 4, img, type === 'eclat')); if (type === 'nuit' || type === 'negatif' || type === 'eclat') bind(g, 'M', tex(g, 'M', 256, 60, 1, f.lut));
  if (type === 'eclat'){ const W = 216, H = Math.round(216 * h / w); size(g, W, H); run(g, 'gros', null, W, H, {}); low = page(low, W, H); const l = low.getContext('2d'); l.drawImage(g.cv, 0, 0); shards(l, W, H, F, i, img); out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.imageSmoothingEnabled = false; x.drawImage(low, 0, 0, w, h); x.imageSmoothingEnabled = true; return out; }
  if (type === 'fonte'){ size(g, w, h); run(g, 'fonte', null, w, h, {}); return g.cv; }
  if (type === 'clones'){ if (g.ringOf !== key){ g.ringOf = key; g.ring.clear(); } const rw = w >> 1, rh = h >> 1; if (!g.ring.has(i)){ let slot = 0; if (g.ring.size >= 17){ const [j, s] = [...g.ring.entries()].sort((a, b) => Math.abs(b[0] - i) - Math.abs(a[0] - i))[0]; g.ring.delete(j); slot = s; } else { const used = new Set(g.ring.values()); while (used.has(slot)) slot++; } run(g, 'tenue', tex(g, 'K' + slot, rw, rh, 4, null), rw, rh, {}); g.ring.set(i, slot); }
    const near = j => { let b = i, d = 1e9; for (const k of g.ring.keys()){ const z = Math.abs(k - j); if (z < d){ d = z; b = k; } } return g.tx['K' + g.ring.get(b)]; }, tx = {}; for (let k = 1; k < 6; k++) tx['C' + k] = near(Math.max(f.from || 0, i - 3 * k)); size(g, w, h); run(g, 'clones', null, w, h, {}, tx); return g.cv; }
  // the others: a drawing, its halo, then both together
  const lit = dot || { bg: type === 'feu' ? .55 : .45, g: type === 'feu' ? 1.5 : 1 }; if (dot || type === 'feu' || type === 'code'){ const L = tex(g, 'L', o.dw, o.dh, 4, null, true); run(g, 'lit', L, o.dw, o.dh, { a: lit.bg, b: lit.g }, { L: null }); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, L.t); gl.generateMipmap(gl.TEXTURE_2D); bind(g, 'L', L); }
  // a whole number of pixels from one dot (or letter) to the next: a small picture has no wavy grid on top of the look
  const px = w / g.V[0], whole = v => Math.max(3, Math.round(v * px)) / px, B = tex(g, 'B', w, h, 4, null); let glow = [16, .55], sh = 0, sp = null;
  if (dot){ glow = dot.glow; sh = dot.sh || 0; sp = dot.sp; run(g, 'dots', B, w, h, { a: whole(dot.p), b: dot.rel, P: dot.pal }); }
  else if (type === 'feu'){ glow = [16, .7]; sp = [4, 46]; run(g, 'feu', B, w, h, { a: whole(15), b: whole(17), c: ASCII.length, P: FIRE }, { G: letters(g, 'feu', ASCII, 15, 17, 18) }); }
  else if (type === 'code'){ glow = [14, .55]; run(g, 'code', B, w, h, { a: whole(14), b: whole(18), c: CODE.length }, { G: letters(g, 'code', CODE, 14, 18, 17) }); }
  else { glow = type === 'nuit' ? [30, .18] : [20, .12]; run(g, type, B, w, h, { P: PINK }); }
  const qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2), H1 = tex(g, 'H1', qw, qh, 4, null), H2 = tex(g, 'H2', qw, qh, 4, null), s = glow[0] / 1080 / 2; run(g, 'flou', H1, qw, qh, { a: s, b: 0 }, { L: B, G: null }); run(g, 'flou', H2, qw, qh, { a: 0, b: s * w / h }, { L: H1 });
  size(g, w, h); run(g, 'fin', null, w, h, { a: glow[1], b: sh }, { L: B, G: H2 }); if (!sp) return g.cv; out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.drawImage(g.cv, 0, 0); sparks(x, o, f, F, i, sp[0], sp[1], w, h, lit.bg, lit.g); x.globalAlpha = 1; return out; }
function size(g, w, h){ if (g.cv.width !== w || g.cv.height !== h){ g.cv.width = w; g.cv.height = h; } }

/* can this device draw them in time? Measured once on the dots, the longest to draw; slower, they are made smaller, and not at all under half the size */
function warm(w, h){ if (pace != null) return pace > 0; const g = chip(); if (!g){ pace = 0; return false; }
  try { const c = document.createElement('canvas'), W = c.width = w >> 1, H = c.height = h >> 1, o = { dw: 16, dh: 28, f: [{ d: new Uint8Array(16 * 28 * 4).fill(150), lut: new Uint8Array(256 * 60), pts: [] }], faces: [] }, px = new Uint8Array(4); let ms = Infinity; c.getContext('2d');
    const go = () => { const t = performance.now(); paint(g, 'vide', o, c, 0, 1, W, H, '-'); g.gl.readPixels(0, 0, 1, 1, g.gl.RGBA, g.gl.UNSIGNED_BYTE, px); return performance.now() - t; }; go(); for (let i = 0; i < 3 && (i < 1 || ms < 40); i++) ms = Math.min(ms, go()); me.ms = ms; pace = me.force || ms * 4 < 14 ? 1 : ms * 2.25 < 14 ? .75 : ms < 14 ? .5 : 0; } catch(e){ console.warn('styles', e.message); pace = 0; }
  if (!pace) no = true; return pace > 0; }
/* what the looks need to know of a moment of a take. ask: speaks to the worker that finds the faces (lecteur.js). a, b: seconds in the take. paint(g, picture, w, h) */
function ready(key, { reader, a, b, paint: put, w, h, go, ask }){ if (sets.has(key)) return Promise.resolve(true); if (doing.has(key)) return doing.get(key); if (!warm(w, h)) return Promise.resolve(false);
  const job = (async () => { const n = Math.max(1, Math.round((b - a) * FPS)), z = 144 / Math.min(w, h), dw = Math.round(w * z / 2) * 2, dh = Math.round(h * z / 2) * 2, c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), o = { dw, dh, f: [], faces: [] }; c.width = dw * 2; c.height = dh * 2; let rd = null, wait = [];
    try { rd = reader(); for (let i = 0; i < n; i++){ if (!go()) return false; const f = await rd.frameAt(clamp(a + (i + .5) / FPS, 0, rd.sp.end)); if (!f) throw new Error('no picture'); put(x, f, c.width, c.height); const im = await createImageBitmap(c), look = i % 5 === 0 || i === n - 1;
        wait.push(ask({ img: im, prep: key, i, look }, [im]).then(r => { o.f[i] = { d: r.d, lut: r.lut, pts: r.pts }; if (look) o.faces.push([i, r.face]); if (r.nb) o.nb = true; })); if (wait.length > 2) await wait.shift(); }
      await Promise.all(wait); wait = [];
      // a cut inside the take itself (a video that was already edited): the copies never come from before it
      for (let i = 1, c = 0; i < n; i++){ const p = o.f[i - 1].d, q = o.f[i].d; let s = 0, m = 0; for (let j = 0; j < q.length; j += 52, m++) s += Math.abs(p[j] - q[j]); if (s / m > 42) c = i; o.f[i].from = c; } o.faces.sort((p, q) => p[0] - q[0]); o.seen = o.faces.some(q => q[1]); while (sets.size > 7) sets.delete(sets.keys().next().value); sets.set(key, o); return true; }
    catch(e){ console.warn('styles', e && e.message); return false; } finally { await Promise.allSettled(wait); if (rd) rd.close(); doing.delete(key); } })(); doing.set(key, job); return job; }
/* q: seconds since the start of the moment, len: how long it lasts */
function at(key, type, img, q, len, w, h, whole, zoom){ const o = sets.get(key), g = o && chip(); if (!g || g.lost) return null; sets.delete(key); sets.set(key, o);
  try { const k = whole ? 1 : pace || 1; return paint(g, type, o, img, Math.floor(q * FPS + 1e-3), Math.round(len * FPS), Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2, key, zoom); } catch(e){ console.warn('styles', type, e.message); no = true; G = null; return null; } }
// the graphics chip gets the drawing ready ahead of time: the first picture of a look never waits
function tune(type){ const g = chip(); if (g) try { const d = DOTS[type]; for (const n of d ? ['lit', 'dots', 'flou', 'fin'] : type === 'feu' || type === 'code' ? ['lit', type, 'flou', 'fin'] : type === 'clones' ? ['tenue', 'clones'] : type === 'eclat' ? ['gros'] : type === 'fonte' ? ['fonte'] : type === 'reperage' ? [] : [type, 'flou', 'fin']) prog(g, n); } catch(e){ console.warn('styles', e.message); no = true; } }
return Object.assign(me, { ready, at, warm, tune, has: k => sets.has(k), seen: k => !!(sets.get(k) || {}).seen, size: () => pace, ok: () => !no });
})();
