/* What is in a picture (App, 29/12/2026 then 30/12), in a worker, on the device: nothing is sent anywhere. Same engine as look.mjs, its two lightest models:
   - the face, alone: for the shot repeated 3 times, only where the whole face fits. Answer: null, or the box { x, y, w, h, sc } as parts of the picture (0 to 1)
   - what the styles need (styles.js), picture after picture of a short moment: d (light evened out, edges, person: 4 bytes a point, half the size of the picture),
     lut (the 6 x 10 tables that even the light out), pts (up to 11 points followed from the first picture on), face (when it is asked for)
     and, only for the looks that need it (want): z (how near each place is), bave and coule (where each place of the picture has slid to), quad (the frame made
     by two hands), plate (what is behind the person). Two of them have a model of their own, fetched the first time: /vendor/relief-2/ (Depth Anything V2 Small, 31 MB, in a worker of its own), mains.task (8 MB) */
import { FaceDetector, ImageSegmenter, HandLandmarker } from '/vendor/voit-1/vision_bundle.mjs';
const N = 256; let fd = null, cv = null, cx = null, sg = null, sgUp = null, dir = '';
const wasm = () => ({ wasmLoaderPath: '', wasmBinaryPath: dir + '/wasm/vision_wasm_module_internal.wasm' });
async function init(base){
  dir = base; const { default: factory } = await import(base + '/wasm/vision_wasm_module_internal.js');
  globalThis.ModuleFactory = factory;
  fd = await FaceDetector.createFromOptions(wasm(), { baseOptions: { modelAssetPath: base + '/blaze.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: 0.4 });
  cv = new OffscreenCanvas(N, N); cx = cv.getContext('2d', { willReadFrequently: true });
}
// who is there: only asked for by the styles. false when it cannot be had
async function people(){
  try { const { default: factory } = await import(dir + '/wasm/vision_wasm_module_internal.js'); globalThis.ModuleFactory = factory;
    sg = await ImageSegmenter.createFromOptions(wasm(), { baseOptions: { modelAssetPath: dir + '/seg.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false }); return true; }
  catch (e){ console.warn('person', e && e.message); return false; }
}
// a model that only one look needs: fetched when it is first asked for. When it cannot be had, it is asked for again the next time
const lazy = make => { let up = null; return () => up = up || make().catch(e => { console.warn('model', e && e.message); up = null; throw e; }); };
const engine = async () => { const { default: factory } = await import(dir + '/wasm/vision_wasm_module_internal.js'); globalThis.ModuleFactory = factory; };
const fingers = lazy(async () => { await engine(); return HandLandmarker.createFromOptions(wasm(), { baseOptions: { modelAssetPath: dir + '/mains.task', delegate: 'CPU' }, runningMode: 'IMAGE', numHands: 2, minHandDetectionConfidence: .3, minHandPresenceConfidence: .3 }); });
/* the frame two hands make: the highest and the lowest point of each. [x, y] four times, in parts of the picture; null: not two hands, one much higher than the other, or no room between them */
async function quad(img){ const h = (await fingers()).detect(img).landmarks || []; if (h.length < 2) return null; const mid = q => q.reduce((s, p) => s + p.x, 0) / q.length, [a, b] = [...h].sort((p, q) => mid(p) - mid(q)), end = (q, k) => q.reduce((m, p) => k * p.y < k * m.y ? p : m), l = [end(a, 1), end(b, 1), end(b, -1), end(a, -1)].map(p => [p.x, p.y]); let s = 0; l.forEach((p, i) => { const q = l[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; }); const y = q => q.reduce((s, p) => s + p.y, 0) / q.length, long = Math.max(...l.map((p, i) => Math.hypot(p[0] - l[(i + 2) % 4][0], (p[1] - l[(i + 2) % 4][1]) * 16 / 9))); return Math.abs(s) / 2 > .0065 && Math.abs(y(a) - y(b)) < .11 && Math.abs(s) * 8 / 9 / long / long > .2 ? l : null; }
/* how near each place is: { z, w, h, step }, big is near, no unit (styles.js spreads them out); step: this device should look at one picture out of step. The engine is big: closed when
   nobody has asked for a few seconds, so that the video being saved has all the memory */
let rw = null, rn = 0, rt = 0; const rq = new Map();
function shut(why){ if (rw) rw.terminate(); rw = null; for (const q of rq.values()) q.no(new Error(why)); rq.clear(); }
// on phones, in Safari and in Firefox: the same model as on a computer (Depth Anything V2 Small, written again for the engine that is already here: proche.tflite, 25 MB), smaller pictures.
// The worker of /vendor/relief-2/ takes +800 MB in Safari's engine (measured 31/12), more than an iPhone gives.
// level 1: the page was closed in the middle of it the time before. The lightest one, less fine (MiDaS v2.1 small, 17 MB)
const seg = f => lazy(async () => { await engine(); return ImageSegmenter.createFromOptions(wasm(), { baseOptions: { modelAssetPath: dir + '/' + f, delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false }); });
const fine = seg('proche.tflite'), light = seg('relief.tflite'); let c4 = null, x4 = null, pace = 0;
const roomy = !!self.navigator.userAgentData && !navigator.userAgentData.mobile;
async function near(img, level){ if (level || !roomy){ const eng = await (level ? light : fine)(), [w, h] = level ? [160, 288] : [196, 350]; if (!c4){ c4 = new OffscreenCanvas(w, h); x4 = c4.getContext('2d', { willReadFrequently: true }); } x4.drawImage(img, 0, 0, w, h);
    const see = () => { const t = performance.now(), r = eng.segment(c4), m = r.confidenceMasks[0], o = { z: new Float32Array(m.getAsFloat32Array()), w: m.width, h: m.height }; r.close(); return [o, performance.now() - t]; };
    // (how long one takes, seen on the second one: the first one also gets the engine ready)
    let [o, ms] = see(); if (!pace){ [o, ms] = see(); pace = ms < 220 ? 2 : ms < 700 ? 3 : 4; } return { ...o, step: pace }; }
  if (!rw){ rw = new Worker('/vendor/relief-2/worker.mjs', { type: 'module' }); rw.onmessage = e => { const q = rq.get(e.data.id); rq.delete(e.data.id); if (q) e.data.ok ? q.ok(e.data) : q.no(new Error(e.data.err)); }; rw.onerror = () => shut('relief'); }
  clearTimeout(rt); const im = await createImageBitmap(img), id = ++rn; try { return await new Promise((ok, no) => { rq.set(id, { ok, no }); rw.postMessage({ id, img: im }, [im]); }); } finally { clearTimeout(rt); rt = setTimeout(() => shut('idle'), 12000); } }
/* what moved between two pictures: for each square of 8, how far it went (in points of the picture). Then evened out with the squares around */
function moves(p, q, w, h){ const gw = w >> 3, gh = h >> 3, f = new Float32Array(gw * gh * 2), R = 8; let vx = 0, vy = 0;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++){ const X = Math.min(w - R - 1, Math.max(R, i * 8 + 4)), Y = Math.min(h - R - 1, Math.max(R, j * 8 + 4)); let best = 1e9, bx = 0, by = 0;
    const go = (dx, dy, tax) => { if (X + dx < R || X + dx >= w - R || Y + dy < R || Y + dy >= h - R) return; let s = tax; for (let v = -R; v < R; v += 2){ let a = (Y + v) * w + X - R, b = (Y + v + dy) * w + X - R + dx; for (let u = -R; u < R; u += 2, a += 2, b += 2) s += Math.abs(p[a] - q[b]); if (s >= best) return; } best = s; bx = dx; by = dy; };
    go(0, 0, 0); if (best > 150){ go(vx, vy, 20); for (let dy = -12; dy <= 12; dy += 3) for (let dx = -12; dx <= 12; dx += 3) go(dx, dy, 40); const cx0 = bx, cy0 = by; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) go(cx0 + dx, cy0 + dy, 40); } f[2 * (j * gw + i)] = vx = bx; f[2 * (j * gw + i) + 1] = vy = by; }
  const o = even({ f, gw, gh }); return o; }
function even({ f, gw, gh }){ const o = new Float32Array(f.length); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) for (let k = 0; k < 2; k++){ let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++){ const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= gw || y >= gh) continue; const m = a || b ? 1 : 2; s += m * f[2 * (y * gw + x) + k]; n += m; } o[2 * (j * gw + i) + k] = s / n; } return { f: o, gw, gh }; }
/* the picture that slides: D says how far each place comes from, in the picture it started from. It goes on from one picture to the next: the pieces drift apart. 270 x 480 places */
const BW = 270, BH = 480, dice = n => { let s = Math.imul(n + 1, 0x9E3779B1) | 0; const u = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return () => (u() + u() + u() + u() - 2) * 1.73; };
function slide(D, F){ const o = new Float32Array(BW * BH * 2); for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){ const i = y * BW + x, fx = F[2 * i], fy = F[2 * i + 1], a = Math.max(0, Math.min(BW - 1, Math.round(x - fx))), b = Math.max(0, Math.min(BH - 1, Math.round(y - fy))), k = 2 * (b * BW + a); o[2 * i] = (D ? D[k] : 0) + fx; o[2 * i + 1] = (D ? D[k + 1] : 0) + fy; } return o; }
const pack = D => { const o = new Uint8Array(BW * BH * 4); for (let i = 0; i < BW * BH; i++) for (let k = 0; k < 2; k++){ const v = Math.max(0, Math.min(65535, Math.round((D[2 * i + k] / BW + 1) * 32767.5))); o[4 * i + 2 * k] = v >> 8; o[4 * i + 2 * k + 1] = v & 255; } return o; };
// blocks of 6: what moves in each, x k, made uneven (r: how much)
function blocks(m, w, k, seed, uneven){ const o = new Float32Array(BW * BH * 2), g = dice(seed), nx = BW / 6, ny = BH / 6, z = BW / w; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const X = Math.max(0, (i + .5) / nx * m.gw - .5), Y = Math.max(0, (j + .5) / ny * m.gh - .5), a = X | 0, b = Y | 0, a1 = Math.min(m.gw - 1, a + 1), b1 = Math.min(m.gh - 1, b + 1), at = c => (m.f[2 * (b * m.gw + a) + c] * (1 - X + a) + m.f[2 * (b * m.gw + a1) + c] * (X - a)) * (1 - Y + b) + (m.f[2 * (b1 * m.gw + a) + c] * (1 - X + a) + m.f[2 * (b1 * m.gw + a1) + c] * (X - a)) * (Y - b), [u, v] = uneven(at(0) * z * k, at(1) * z * k, g, (i + .5) / nx, (j + .5) / ny); for (let y = j * 6; y < j * 6 + 6; y++) for (let x = i * 6; x < i * 6 + 6; x++){ o[2 * (y * BW + x)] = u; o[2 * (y * BW + x) + 1] = v; } } return o; }
// what is behind the person: seen as they move, and the rest filled from around
function wide(P, w, h, r){ const o = new Float32Array(w * h), t = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let m = 0; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) if (P[y * w + k] > m) m = P[y * w + k]; t[y * w + x] = m; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let m = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) if (t[k * w + x] > m) m = t[k * w + x]; o[y * w + x] = m; } return o; }
function fill(a, w, h){ const L = [{ a, w, h }]; while (L[L.length - 1].w > 2 && L[L.length - 1].h > 2){ const p = L[L.length - 1], W = (p.w + 1) >> 1, H = (p.h + 1) >> 1, b = new Float32Array(W * H * 4); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++){ const i = 4 * (y * p.w + x), j = 4 * ((y >> 1) * W + (x >> 1)), n = p.a[i + 3]; for (let k = 0; k < 3; k++) b[j + k] += p.a[i + k] * n; b[j + 3] += n; } for (let j = 0; j < b.length; j += 4) if (b[j + 3] > 0){ for (let k = 0; k < 3; k++) b[j + k] /= b[j + 3]; b[j + 3] = Math.min(1, b[j + 3]); } L.push({ a: b, w: W, h: H }); }
  for (let l = L.length - 2; l >= 0; l--){ const p = L[l], q = L[l + 1], at = (x, y, k) => q.a[4 * (Math.max(0, Math.min(q.h - 1, y)) * q.w + Math.max(0, Math.min(q.w - 1, x))) + k]; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++){ const i = 4 * (y * p.w + x), n = p.a[i + 3]; if (n >= 1) continue; const X = x / 2 - .25, Y = y / 2 - .25, x0 = Math.floor(X), y0 = Math.floor(Y), u = X - x0, v = Y - y0; for (let k = 0; k < 3; k++){ const c = (at(x0, y0, k) * (1 - u) + at(x0 + 1, y0, k) * u) * (1 - v) + (at(x0, y0 + 1, k) * (1 - u) + at(x0 + 1, y0 + 1, k) * u) * v; p.a[i + k] = p.a[i + k] * n + c * (1 - n); } p.a[i + 3] = 1; } }
  return a; }
// (an old Safari cannot look for faces here: a style goes without)
function seen(img){ try { return face(img); } catch (x){ console.warn('face', x && x.message); return null; } }
function face(img){
  const W = img.width, H = img.height, m = Math.min(W, H), sq = [];
  // squares over the whole picture, then smaller ones for someone far from the camera
  if (H >= W) for (const k of [0, 0.5, 1]) sq.push([0, (H - W) * k, W]); else for (const k of [0, 0.5, 1]) sq.push([(W - H) * k, 0, H]);
  const scan = list => { let best = null;
    for (const [ox, oy, sz] of list){ cx.drawImage(img, ox, oy, sz, sz, 0, 0, N, N);
      for (const d of fd.detect(cv).detections){ const s = sz / N, b = d.boundingBox, sc = d.categories[0].score, w = b.width * s;
        if (w > m * 0.08 && (!best || sc > best.sc)) best = { x: (ox + b.originX * s) / W, y: (oy + b.originY * s) / H, w: w / W, h: b.height * s / H, sc }; } }
    return best; };
  const a = scan(sq); if (a && a.sc > 0.6) return a;
  const z = m * 0.6, far = []; for (const kx of [0, 0.5, 1]) for (const ky of [0, 0.35, 0.7]) far.push([(W - z) * kx, (H - z) * ky, z]);
  const b = scan(far); return !a || b && b.sc > a.sc ? b : a;
}
/* the light evened out square by square (CLAHE, as OpenCV does it): one table for each of the 6 x 10 squares */
function tables(q, w, h, clip){
  const T = new Uint8Array(60 * 256), hist = new Float32Array(256);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++){ const x0 = Math.floor(i * w / 6), x1 = Math.floor((i + 1) * w / 6), y0 = Math.floor(j * h / 10), y1 = Math.floor((j + 1) * h / 10), n = (x1 - x0) * (y1 - y0), top = clip * n / 256; hist.fill(0);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) hist[q[y * w + x]]++;
    let over = 0; for (let k = 0; k < 256; k++) if (hist[k] > top){ over += hist[k] - top; hist[k] = top; } over /= 256; let s = 0; const o = (j * 6 + i) * 256; for (let k = 0; k < 256; k++){ s += hist[k] + over; T[o + k] = Math.min(255, s * 255 / n); } }
  return T;
}
function blur(a, w, h, r){ // three passes of a mean: close to a bell
  const t = new Float32Array(a.length), n = 2 * r + 1; for (let k = 0; k < 2; k++){
    for (let y = 0; y < h; y++){ let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.max(0, Math.min(w - 1, x))]; for (let x = 0; x < w; x++){ t[y * w + x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++){ let s = 0; for (let y = -r; y <= r; y++) s += t[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = 0; y < h; y++){ a[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } } return a; }
// good places to follow: corners, far from each other, some on the person, some around
function corners(q, w, h, P, dw, dh){
  const S = 6, l = []; for (let y = 24; y < h - 24; y += 6) for (let x = 20; x < w - 20; x += 6){ let a = 0, b = 0, c = 0; for (let j = -S; j <= S; j += 2) for (let i = -S; i <= S; i += 2){ const k = (y + j) * w + x + i, gx = q[k + 1] - q[k - 1], gy = q[k + w] - q[k - w]; a += gx * gx; b += gy * gy; c += gx * gy; } const e = (a + b - Math.sqrt((a - b) * (a - b) + 4 * c * c)) / 2; if (e > 400) l.push([e, x, y, P[Math.min(dh - 1, y >> 1) * dw + Math.min(dw - 1, x >> 1)] > .5]); }
  l.sort((p, r) => r[0] - p[0]); const out = [], n = [0, 0], far = w * .19; for (const [, x, y, on] of l){ if (n[+on] >= (on ? 6 : 5) || out.some(o => Math.hypot(o[0] - x, o[1] - y) < far)) continue; n[+on]++; out.push([x, y]); if (out.length > 10) break; } return out; }
// what is kept from one picture of a moment to the next. Several moments can be looked at in turns
const kept = new Map(); let T = null;
function follow(q, w, h){ // each point: the square around it, found again near where it was going
  const p = T.q, R = 8, Z = 12; T.pts = T.pts.map(([x, y], n) => { const X = Math.round(x), Y = Math.round(y), [vx, vy] = T.v[n]; if (X < R + 1 || Y < R + 1 || X > w - R - 2 || Y > h - R - 2) return [x, y]; let best = 1e9, bx = 0, by = 0; const cost = (dx, dy) => { let s = 0; for (let j = -R; j <= R; j += 2){ let a = (Y + j) * w + X - R, b = (Y + j + dy) * w + X - R + dx; for (let i = -R; i <= R; i += 2, a += 2, b += 2) s += Math.abs(p[a] - q[b]); if (s > best) return s; } return s; };
    const in_ = (dx, dy) => X + dx > R && X + dx < w - R - 1 && Y + dy > R && Y + dy < h - R - 1, x0 = Math.round(vx), y0 = Math.round(vy); for (const [st, rg] of [[2, Z], [1, 1]]){ const cx0 = st === 2 ? x0 : bx, cy0 = st === 2 ? y0 : by; for (let dy = -rg; dy <= rg; dy += st) for (let dx = -rg; dx <= rg; dx += st){ if (!in_(cx0 + dx, cy0 + dy)) continue; const c = cost(cx0 + dx, cy0 + dy) + (Math.abs(dx) + Math.abs(dy)) * .5; if (c < best){ best = c; bx = cx0 + dx; by = cy0 + dy; } } }
    if (best > 81 * 34) { bx = by = 0; } T.v[n] = [bx * .7, by * .7]; return [x + bx, y + by]; }); }
let c2 = null, x2 = null, c3 = null, x3 = null;
// the person: 0 to 1 for each of dw x dh places. got: false when a rough shape is given instead
async function body(img, dw, dh){
  if (sg === null) sgUp = sgUp || people(); const can = await sgUp, P = new Float32Array(dw * dh); let got = false;
  if (can) try { if (!c3){ c3 = new OffscreenCanvas(N, N); x3 = c3.getContext('2d', { willReadFrequently: true }); } x3.drawImage(img, 0, 0, N, N); const r = sg.segment(c3), ms = r.confidenceMasks, m = ms[ms.length - 1], a = m.getAsFloat32Array(), mw = m.width, mh = m.height; for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const X = (x + .5) / dw * mw - .5, Y = (y + .5) / dh * mh - .5, i = Math.max(0, X | 0), j = Math.max(0, Y | 0), i1 = Math.min(mw - 1, i + 1), j1 = Math.min(mh - 1, j + 1), u = Math.max(0, X - i), v = Math.max(0, Y - j); P[y * dw + x] = Math.max(0, Math.min(1, ((a[j * mw + i] * (1 - u) + a[j * mw + i1] * u) * (1 - v) + (a[j1 * mw + i] * (1 - u) + a[j1 * mw + i1] * u) * v - .3) / .4)); } r.close(); got = true; } catch (e){ console.warn('person', e && e.message); sgUp = Promise.resolve(false); }
  // it cannot be had here: the middle of the picture, roughly the shape of somebody
  if (!got) for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const u = (x + .5) / dw - .5, v = (y + .5) / dh, r = v < .42 ? Math.hypot(u / .2, (v - .32) / .16) : Math.abs(u) / (.24 + .2 * Math.min(1, (v - .42) * 4)); P[y * dw + x] = Math.max(0, Math.min(1, (1.15 - r) / .3)); }
  // crumbs far from them (a seat, a poster) are not them: only the biggest piece stays, and those nearly as big
  if (got){ const L = new Int32Array(P.length), n = [0], st = []; for (let k = 0; k < P.length; k++){ if (L[k] || P[k] <= .3) continue; const id = n.length; let c = 0; L[k] = id; st.push(k); while (st.length){ const j = st.pop(), x = j % dw; c++; for (const m of [x ? j - 1 : -1, x < dw - 1 ? j + 1 : -1, j - dw, j + dw]) if (m >= 0 && m < P.length && !L[m] && P[m] > .3){ L[m] = id; st.push(m); } } n.push(c); } const big = Math.max(...n) * .3; for (let k = 0; k < P.length; k++) if (n[L[k]] < big) P[k] = 0; }
  return { P, got };
}
async function prep(img, key, i, look, want, n){
  const first = !i, w = img.width, h = img.height, dw = w >> 1, dh = h >> 1; if (!c2 || c2.width !== w || c2.height !== h){ c2 = new OffscreenCanvas(w, h); x2 = c2.getContext('2d', { willReadFrequently: true }); } x2.drawImage(img, 0, 0); const px = x2.getImageData(0, 0, w, h).data, q = new Uint8Array(w * h); for (let k = 0; k < q.length; k++) q[k] = (77 * px[4 * k] + 150 * px[4 * k + 1] + 29 * px[4 * k + 2]) >> 8;
  const lut = tables(q, w, h, 2.8), l = new Float32Array(dw * dh), f = look ? seen(img) : null;
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const g = (q[2 * y * w + 2 * x] + q[2 * y * w + 2 * x + 1] + q[(2 * y + 1) * w + 2 * x] + q[(2 * y + 1) * w + 2 * x + 1]) >> 2, gx = Math.max(0, Math.min(5, (x + .5) / dw * 6 - .5)), gy = Math.max(0, Math.min(9, (y + .5) / dh * 10 - .5)), i = gx | 0, j = gy | 0, i1 = Math.min(5, i + 1), j1 = Math.min(9, j + 1), u = gx - i, v = gy - j, L = (a, b) => lut[(b * 6 + a) * 256 + g]; l[y * dw + x] = ((L(i, j) * (1 - u) + L(i1, j) * u) * (1 - v) + (L(i, j1) * (1 - u) + L(i1, j1) * u) * v) / 255; }
  const { P, got } = await body(img, dw, dh);
  T = kept.get(key); if (first || !T){ kept.delete(key); while (kept.size > 11) kept.delete(kept.keys().next().value); kept.set(key, T = { q: null, pts: corners(q, w, h, P, dw, dh) }); T.v = T.pts.map(() => [0, 0]); } else follow(q, w, h);
  const more = await extra(img, i, want, n, { q, px, w, h, P, dw, dh, f }); T.q = q; if (i === n - 1) kept.delete(key);
  const m = blur(l.slice(), dw, dh, 3), d = new Uint8Array(4 * dw * dh); for (let i = 0; i < l.length; i++){ d[4 * i] = l[i] * 255; d[4 * i + 1] = Math.min(255, (Math.abs(l[i] - m[i]) * 2.2 + l[i] * .25) * 255); d[4 * i + 2] = P[i] * 255; d[4 * i + 3] = 255; }
  return { d, lut, pts: T.pts.map(([x, y]) => [x / w, y / h]), face: f, nb: !got, ...more };
}
async function extra(img, i, want, n, { q, px, w, h, P, dw, dh, f }){
  const o = {}, W = want || {}; if (f) T.face = f;
  if (W.z && (i % (T.step || 1) === 0 || i === n - 1)){ const p = near(img, W.z - 1), put = r => { o.z = r.z; o.zw = r.w; o.zh = r.h; }; if (T.step){ p.catch(() => {}); o.z = p; } else { const r = await p; T.step = r.step; put(r); } }   // (after the first one, the next picture is looked at meanwhile)
  if (W.z && T.step > 1 && T.q) o.mv = moves(T.q, q, w, h);   // (between two pictures that were looked at, what is near moves along)
  if (W.hands && (i % 2 === 0 || i === n - 1)) o.quad = await quad(img);
  if ((W.bave || W.coule) && T.q){ const s = W.coule, m = W.bave || i === s ? moves(T.q, q, w, h) : null;
    if (W.bave){ T.D = slide(T.D, blocks(m, w, 1.7, i, (x, y, g) => { const k = Math.hypot(x, y) > .75 ? .9 : .3; return [x + g() * k, y + g() * k]; })); o.bave = pack(T.D); }
    // the movement of one moment goes on by itself, the same everywhere: the picture runs. The face, less. Where nothing moved, it falls slowly
    if (W.coule && i >= s){ if (i === s) T.m = even(even(even(m))); const c = T.face, H = (x, y) => c ? 1 - .93 * Math.max(0, 1 - Math.max(0, Math.hypot((x - c.x - c.w / 2) / (c.w * .8), (y - c.y - c.h * .4) / (c.h * .95)) - .8) / .6) : 1;
      const F = blocks(T.m, w, 1, i + 500, (x, y, g, u, v) => { const l = Math.hypot(x, y), k = Math.min(4, 2.75 / Math.max(.3, l)) * Math.min(1, l / .4), e = H(u, v) * (1 + .25 * g()); return [x * k * e, (y * k + (1 - Math.min(1, l / .4)) * .9 * P[Math.min(dh - 1, v * dh | 0) * dw + Math.min(dw - 1, u * dw | 0)]) * e]; }); T.C = slide(T.C, F); o.coule = pack(T.C); } }
  if (W.plate){ const S = T.S = T.S || new Float32Array(w * h * 4), last = i === n - 1; if (i % 3 === 0 || last){ const D = wide(P, dw, dh, 5); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (D[Math.min(dh - 1, y >> 1) * dw + Math.min(dw - 1, x >> 1)] > .1) continue; const k = 4 * (y * w + x); S[k] += px[k]; S[k + 1] += px[k + 1]; S[k + 2] += px[k + 2]; S[k + 3]++; } }
    if (last){ for (let k = 0; k < S.length; k += 4) if (S[k + 3]){ S[k] /= S[k + 3]; S[k + 1] /= S[k + 3]; S[k + 2] /= S[k + 3]; S[k + 3] = 1; } fill(S, w, h); o.plate = new Uint8Array(S.length); for (let k = 0; k < S.length; k++) o.plate[k] = k % 4 === 3 ? 255 : S[k]; o.pw = w; o.ph = h; T.S = null; } }
  return o;
}
let line = Promise.resolve();   // one at a time, in order: the points are followed from one picture to the next
onmessage = e => { line = line.then(async () => {
  const { id, base, img } = e.data;
  try { if (base){ await init(base); postMessage({ id, ok: true }); return; }
    if (e.data.prep){ const r = await prep(img, e.data.prep, e.data.i, e.data.look, e.data.want, e.data.n), send = () => { img.close(); postMessage({ id, ok: true, r }, [r.d, r.lut, r.z, r.bave, r.coule, r.plate].filter(Boolean).map(a => a.buffer)); }; if (r.z && r.z.then) r.z.then(v => { r.z = v.z; r.zw = v.w; r.zh = v.h; send(); }).catch(x => postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) })); else send(); return; }
    // are they cut out well here? Nothing in front of them (a wheel, a table): they go down to the bottom of the picture
    if (e.data.clean){ const { P, got } = await body(img, 72, 128); img.close(); let c = 0; for (let y = 121; y < 127; y++) for (let x = 0; x < 72; x++) c += P[y * 72 + x] > .5; postMessage({ id, ok: true, r: got && c / 432 > .2 }); return; }
    if (e.data.hands){ const r = await quad(img); img.close(); postMessage({ id, ok: true, r }); return; }
    const r = face(img); img.close(); postMessage({ id, ok: true, r }); }
  catch (x){ postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) }); }
}); };
