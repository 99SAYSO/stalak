/* A smooth slow motion (approved by the owner on 29/12, branch claude/project-thread-f0o8r9, « très très beau, c'est parfait »).
   A take has 30 pictures a second: slowed down, each one would stay 2 or 3 times on the screen and it stutters. The pictures in between are made:
   the movement between two pictures of the take is measured both ways (flowKit, on small grey copies, in a worker), then both are moved to the
   moment asked for and blended by the graphics chip.
   Ralenti.ready(key, …) measures the movements of a slowed shot ahead of time, in the background; only they are kept, not the pictures (a phone
   has little memory). Ralenti.at(key, us, two, …) makes the picture of any moment from the two pictures of the take around it, or gives null */
window.Ralenti = (() => {
'use strict';
function flowKit(){
  /* a small grey picture, then half its size again and again, each with its slopes */
  function pyr(G, w, h){
    const P = [{ I: G, w, h }];
    while (P.length < 5 && Math.min(P[P.length-1].w, P[P.length-1].h) >= 40){ const p = P[P.length-1], W2 = p.w >> 1, H2 = p.h >> 1, o = new Float32Array(W2 * H2);
      for (let y=0; y<H2; y++) for (let x=0; x<W2; x++){ const i = 2*y*p.w + 2*x; o[y*W2+x] = (p.I[i] + p.I[i+1] + p.I[i+p.w] + p.I[i+p.w+1]) / 4; }
      P.push({ I: o, w: W2, h: H2 }); }
    for (const p of P){ const n = p.w * p.h, gx = p.gx = new Float32Array(n), gy = p.gy = new Float32Array(n), I = p.I;
      for (let y=0; y<p.h; y++) for (let x=0; x<p.w; x++){ const i = y*p.w + x; gx[i] = (I[x < p.w-1 ? i+1 : i] - I[x ? i-1 : i]) / 2; gy[i] = (I[y < p.h-1 ? i+p.w : i] - I[y ? i-p.w : i]) / 2; } }
    return P;
  }
  function flowBlur(F, w, h){   // a 7-tap bell, both ways, on the two parts of the movement
    const K = [0.27, 0.216, 0.111, 0.037], T = new Float32Array(F.length);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) for (let c=0; c<2; c++){ let s = K[0] * F[2*(y*w+x)+c]; for (let k=1; k<4; k++) s += K[k] * (F[2*(y*w+Math.max(0, x-k))+c] + F[2*(y*w+Math.min(w-1, x+k))+c]); T[2*(y*w+x)+c] = s; }
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) for (let c=0; c<2; c++){ let s = K[0] * T[2*(y*w+x)+c]; for (let k=1; k<4; k++) s += K[k] * (T[2*(Math.max(0, y-k)*w+x)+c] + T[2*(Math.min(h-1, y+k)*w+x)+c]); F[2*(y*w+x)+c] = s; }
  }
  /* for each pixel of a, where it is in b. Dense inverse search (Kroeger 2016): small squares are followed from the smallest copy up
     to the largest, each from where the squares of the copy before had gone, then averaged by how well they match, and smoothed */
  function flowOf(A, B, iters){
    const S = 8, ST = 4; let F = null, fw = 0, fh = 0;
    const T = new Float32Array(64), DX = new Float32Array(64), DY = new Float32Array(64);
    for (let l=A.length-1; l>=0; l--){
      const a = A[l], b = B[l], w = a.w, h = a.h, I = a.I, J = b.I, N = new Float32Array(2*w*h), WT = new Float32Array(w*h);
      const nx = Math.floor((w - S) / ST) + 1, ny = Math.floor((h - S) / ST) + 1, U = new Float32Array(nx * ny), V = new Float32Array(nx * ny);
      // how badly a square matches when it is moved by (u, v), and optionally the push to give it
      let pu = 0, pv = 0;
      const err = (x0, y0, u, v, mean) => {
        let X = x0 + u, Y = y0 + v; X = X < 0 ? 0 : X > w - S - 1.001 ? w - S - 1.001 : X; Y = Y < 0 ? 0 : Y > h - S - 1.001 ? h - S - 1.001 : Y;
        const ix = X | 0, iy = Y | 0, fx = X - ix, fy = Y - iy, k00 = (1-fx)*(1-fy), k10 = fx*(1-fy), k01 = (1-fx)*fy, k11 = fx*fy; let s = 0, m = 0, bx = 0, by = 0;
        for (let y=0, k=0; y<S; y++){ let j = (iy + y) * w + ix; for (let x=0; x<S; x++, k++, j++){ const d = k00*J[j] + k10*J[j+1] + k01*J[j+w] + k11*J[j+w+1] - T[k]; m += d; s += d*d; bx += d * DX[k]; by += d * DY[k]; } }
        m /= 64; pu = bx - m * mean[0]; pv = by - m * mean[1]; return s - 64 * m * m;
      }, mean = [0, 0];
      for (let q=0; q<ny; q++) for (let p=0; p<nx; p++){
        const x0 = p * ST, y0 = q * ST; let hxx = 0, hyy = 0, hxy = 0, sx = 0, sy = 0;
        for (let y=0, k=0; y<S; y++) for (let x=0; x<S; x++, k++){ const i = (y0+y)*w + x0 + x, gx = a.gx[i], gy = a.gy[i]; T[k] = I[i]; DX[k] = gx; DY[k] = gy; hxx += gx*gx; hyy += gy*gy; hxy += gx*gy; sx += gx; sy += gy; }
        mean[0] = sx; mean[1] = sy; hxx -= sx*sx/64; hyy -= sy*sy/64; hxy -= sx*sy/64; hxx += 8; hyy += 8;
        const det = hxx*hyy - hxy*hxy; let u = 0, v = 0;
        if (F){ const cx = Math.min(fw-1, (x0 + 4) >> 1), cy = Math.min(fh-1, (y0 + 4) >> 1), i = 2*(cy*fw+cx); u = 2*F[i]; v = 2*F[i+1]; }
        let best = err(x0, y0, u, v, mean), bu = u, bv = v, ppu = pu, ppv = pv;
        // a neighbour already followed may know better
        for (const i of [p ? q*nx+p-1 : -1, q ? (q-1)*nx+p : -1]) if (i >= 0){ const e = err(x0, y0, U[i], V[i], mean); if (e < best * 0.9){ best = e; bu = U[i]; bv = V[i]; ppu = pu; ppv = pv; } }
        const u0 = bu, v0 = bv; u = bu; v = bv;
        if (det > 1e-3 && best > 64) for (let it=0; it<iters; it++){
          const du = (hyy*ppu - hxy*ppv) / det, dv = (hxx*ppv - hxy*ppu) / det; u -= du; v -= dv;
          if (Math.abs(u-u0) > S || Math.abs(v-v0) > S) break;
          const e = err(x0, y0, u, v, mean); ppu = pu; ppv = pv; if (e < best){ best = e; bu = u; bv = v; } else if (e > best * 1.3) break;
          if (du*du + dv*dv < 0.0025) break;
        }
        U[q*nx+p] = bu; V[q*nx+p] = bv;
      }
      for (let q=0; q<ny; q++) for (let p=0; p<nx; p++){ const u = U[q*nx+p], v = V[q*nx+p], iu = Math.round(u), iv = Math.round(v), x0 = p*ST, y0 = q*ST;
        for (let y=y0; y<y0+S; y++) for (let x=x0; x<x0+S; x++){ const i = y*w+x, X = Math.max(0, Math.min(w-1, x+iu)), Y = Math.max(0, Math.min(h-1, y+iv)), d = Math.abs(J[Y*w+X] - I[i]), k = 1 / Math.max(1, d); N[2*i] += k*u; N[2*i+1] += k*v; WT[i] += k; } }
      for (let y=0; y<h; y++) for (let x=0; x<w; x++){ const i = y*w+x; if (WT[i] > 0){ N[2*i] /= WT[i]; N[2*i+1] /= WT[i]; } else { const j = Math.min(y, (ny-1)*ST+S-1)*w + Math.min(x, (nx-1)*ST+S-1); N[2*i] = N[2*j]; N[2*i+1] = N[2*j+1]; } }
      flowBlur(N, w, h); F = N; fw = w; fh = h;
    }
    return F;
  }
  /* both ways, side by side: [to b x, y, to a x, y] per pixel, as parts of the picture */
  return (a, b, w, h) => { const A = pyr(a, w, h), B = pyr(b, w, h), f = flowOf(A, B, 5), g = flowOf(B, A, 5), o = new Float32Array(4 * w * h);
    for (let i=0; i<w*h; i++){ o[4*i] = f[2*i] / w; o[4*i+1] = f[2*i+1] / h; o[4*i+2] = g[2*i] / w; o[4*i+3] = g[2*i+1] / h; } return o; };
}
const VS = '#version 300 es\nout vec2 p; void main(){ vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }';
// where the two moved pictures disagree (a hand hidden, too fast), the nearest one in time wins: no double contour
const FS = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 p; out vec4 o; uniform sampler2D A, B, F; uniform float s;
void main(){ vec4 f = texture(F, p); vec2 a = p - (1. - s) * s * f.xy + s * s * f.zw, b = p + (1. - s) * (1. - s) * f.xy - s * (1. - s) * f.zw;
  float e = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++){ vec2 d = vec2(i, j) * vec2(.0075, .0042); e += dot(abs(textureLod(A, a + d, 1.).rgb - textureLod(B, b + d, 1.).rgb), vec3(85. / 9.)); }
  float k = clamp((e - 14.) / 30., 0., 1.), w = mix(s, 1. / (1. + exp(-(s - .5) * 14.)), k);
  o = vec4(mix(textureLod(A, a, 0.).rgb, textureLod(B, b, 0.).rgb, w), 1.); }`;
let G = null, no = !window.VideoDecoder, lost = 0, W = null, id = 0, here = null, big = null, sm = null, turn = Promise.resolve(); const wait = new Map(), sets = new Map(), doing = new Map(), me = { force: false, ms: null };
function chip(){ if (G || no) return G;
  try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false }); if (!gl) throw new Error('no WebGL2');
    const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]){ const x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(pr, x); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('program refused');
    gl.useProgram(pr); ['A', 'B', 'F'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(pr, n), i)); const g = { cv, gl, s: gl.getUniformLocation(pr, 's'), lost: false };
    cv.addEventListener('webglcontextlost', () => { g.lost = true; if (G === g){ G = null; sets.clear(); if (++lost > 2) no = true; } }); G = g; } catch(e){ no = true; console.warn('slow motion', e.message); }
  return G; }
function tex(g, img, fw, fh){ const gl = g.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fw ? gl.LINEAR : gl.LINEAR_MIPMAP_NEAREST);
  if (fw) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.FLOAT, img); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); } return t; }
// the movement, in a worker (the page stays free); no worker here: on the page
function flow(a, b, w, h){
  if (W === null) try { const u = URL.createObjectURL(new Blob(['const F = (' + flowKit + ')(); onmessage = e => { const d = e.data, r = F(d.a, d.b, d.w, d.h); postMessage({ id: d.id, r }, [r.buffer]); };'], { type: 'text/javascript' })), k = W = new Worker(u);
    k.onmessage = e => { const q = wait.get(e.data.id); wait.delete(e.data.id); if (q) q.ok(e.data.r); }; k.onerror = () => { W = false; for (const q of wait.values()) q.here(); wait.clear(); }; } catch(e){ W = false; }
  const self = () => (here = here || flowKit())(a, b, w, h); if (!W) return Promise.resolve(self()); return new Promise(ok => { const i = ++id; wait.set(i, { ok, here: () => ok(self()) }); W.postMessage({ id: i, a, b, w, h }); }); }
// the small grey copy of a picture of the take, as it fills the frame
function grey(f, paint, w, h){ big = big || document.createElement('canvas'); sm = sm || document.createElement('canvas'); if (big.width !== w || big.height !== h){ big.width = w; big.height = h; } paint(big.getContext('2d'), f, w, h);
  const k = 320 / Math.max(w, h), gw = Math.round(w * k / 4) * 4, gh = Math.round(h * k / 4) * 4; if (sm.width !== gw || sm.height !== gh){ sm.width = gw; sm.height = gh; } const x = sm.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, gw, gh);
  const d = x.getImageData(0, 0, gw, gh).data, q = new Float32Array(gw * gh); for (let i = 0; i < q.length; i++) q[i] = .299 * d[4 * i] + .587 * d[4 * i + 1] + .114 * d[4 * i + 2]; return { ts: f.timestamp, q, gw, gh }; }
// a cut inside the take itself (a video that was already edited): nothing goes from one picture to the other, the nearest one is shown as it is
const near = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i += 5, n++) s += Math.abs(a[i] - b[i]); return s / n < 26; };
const drop = o => { if (G && !G.lost) for (const t of [...o.f.values(), ...o.t.values()]) G.gl.deleteTexture(t); };
/* how big the pictures can be here: measured once, on a small one, before anything plays (the first drawing also makes the graphics chip prepare its program).
   A device that would take more than 14 ms for each picture gets smaller ones, or no slow motion at all: it never makes the preview stutter */
let pace = null; function warm(w, h){ if (pace != null) return pace > 0; const g = chip(); if (!g){ pace = 0; return false; } const gl = g.gl, px = new Uint8Array(4), k = .5, c = document.createElement('canvas'), W0 = c.width = Math.round(w * k), H0 = c.height = Math.round(h * k), A = tex(g, c), B = tex(g, c), F = tex(g, new Float32Array(64), 4, 4);
  g.cv.width = W0; g.cv.height = H0; [A, B, F].forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1f(g.s, .5); const go = (x, y) => { const t = performance.now(); gl.viewport(0, 0, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
  go(8, 8); let ms = Infinity; for (let i = 0; i < 3 && (i < 1 || ms < 40); i++) ms = Math.min(ms, go(W0, H0)); for (const t of [A, B, F]) gl.deleteTexture(t); me.ms = ms; pace = me.force || ms * 4 < 14 ? 1 : ms * 2.25 < 14 ? .75 : ms < 14 ? .5 : 0; if (!pace){ no = true; console.info('slow motion: too slow to draw here'); } return pace > 0; }
/* reader: a reader of the take of its own. a, b: seconds in the take. paint(g, picture, w, h). w, h: how big the pictures are. go(): false to give up */
function ready(key, { reader, a, b, paint, w, h, go }){ if (sets.has(key)) return Promise.resolve(true); if (doing.has(key)) return doing.get(key); if (!warm(w, h)) return Promise.resolve(false); w = Math.round(w * pace / 2) * 2; h = Math.round(h * pace / 2) * 2;
  const job = turn = turn.catch(() => {}).then(async () => { const g = chip(), o = { f: new Map(), t: new Map(), w, h }; let rd = null, ok = false;
    try { if (!g || !go()) return false; rd = reader(); let prev = null, x = Math.max(0, a);
      for (;;){ if (!go() || g.lost) return false; const two = await rd.pair(x); if (!two) throw new Error('no picture');
        for (const f of prev ? [two.b] : [two.a, two.b]){ if (!f || prev && f.timestamp <= prev.ts) continue; const q = grey(f, paint, w, h); if (prev && near(prev.q, q.q)){ const F = await flow(prev.q, q.q, q.gw, q.gh); if (g.lost) return false; o.f.set(prev.ts, tex(g, F, q.gw, q.gh)); } prev = q; }
        if (!two.b || prev.ts >= b * 1e6) break; x = Math.max(prev.ts / 1e6 + 1e-4, prev.ts / 1e6 + .028 - 1 / Math.max(1, rd.sp.fps)); await new Promise(r => setTimeout(r, 4)); }
      if (o.f.size < 2) throw new Error('too short'); while (sets.size > 5){ const [k0, o0] = sets.entries().next().value; sets.delete(k0); drop(o0); } sets.set(key, o); ok = true; return true; }
    catch(e){ console.warn('slow motion', e && e.message); return false; } finally { if (rd) rd.close(); if (!ok) drop(o); doing.delete(key); } }); doing.set(key, job); return job; }
// two: the pictures of the take around us, { a, b }
function at(key, us, two, paint){ const o = G && !G.lost && sets.get(key); if (!o || !two || !two.a) return null; const F = o.f.get(two.a.timestamp); if (!F || !two.b) return null; sets.delete(key); sets.set(key, o); const g = G, gl = g.gl, { w, h } = o;
  const T = f => { let t = o.t.get(f.timestamp); if (!t){ big = big || document.createElement('canvas'); if (big.width !== w || big.height !== h){ big.width = w; big.height = h; } paint(big.getContext('2d'), f, w, h); t = tex(g, big); o.t.set(f.timestamp, t); while (o.t.size > 3){ const [k, x] = o.t.entries().next().value; o.t.delete(k); gl.deleteTexture(x); } } return t; }, A = T(two.a), B = T(two.b);
  if (g.cv.width !== w || g.cv.height !== h){ g.cv.width = w; g.cv.height = h; } gl.viewport(0, 0, w, h); [A, B, F].forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform1f(g.s, Math.max(0, Math.min(1, (us - two.a.timestamp) / (two.b.timestamp - two.a.timestamp)))); gl.drawArrays(gl.TRIANGLES, 0, 3); return g.cv; }
// the pictures of a slow motion that has passed (key), or of all of them, are given back. What was measured stays, except for an export's (all), never used twice
const calm = o => { if (G && !G.lost) for (const t of o.t.values()) G.gl.deleteTexture(t); o.t.clear(); };
function rest(key){ if (key){ const o = sets.get(key); if (o) calm(o); return; } for (const [k, o] of sets) if (k.startsWith('export')){ sets.delete(k); drop(o); } else calm(o); for (const c of [big, sm, G && G.cv]) if (c) c.width = c.height = 1; }
return Object.assign(me, { ready, rest, at, warm, has: k => !!(G && sets.has(k)) });
})();
