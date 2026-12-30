/* What is in a picture (App, 29/12/2026 then 30/12), in a worker, on the device: nothing is sent anywhere. Same engine as look.mjs, its two lightest models:
   - the face, alone: for the shot repeated 3 times, only where the whole face fits. Answer: null, or the box { x, y, w, h, sc } as parts of the picture (0 to 1)
   - what the styles need (styles.js), picture after picture of a short moment: d (light evened out, edges, person: 4 bytes a point, half the size of the picture),
     lut (the 6 x 10 tables that even the light out), pts (up to 11 points followed from the first picture on), face (when it is asked for) */
import { FaceDetector, ImageSegmenter } from '/vendor/voit-1/vision_bundle.mjs';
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
const T = { key: '', q: null, pts: null, v: null };
function follow(q, w, h){ // each point: the square around it, found again near where it was going
  const p = T.q, R = 8, Z = 12; T.pts = T.pts.map(([x, y], n) => { const X = Math.round(x), Y = Math.round(y), [vx, vy] = T.v[n]; if (X < R + 1 || Y < R + 1 || X > w - R - 2 || Y > h - R - 2) return [x, y]; let best = 1e9, bx = 0, by = 0; const cost = (dx, dy) => { let s = 0; for (let j = -R; j <= R; j += 2){ let a = (Y + j) * w + X - R, b = (Y + j + dy) * w + X - R + dx; for (let i = -R; i <= R; i += 2, a += 2, b += 2) s += Math.abs(p[a] - q[b]); if (s > best) return s; } return s; };
    const in_ = (dx, dy) => X + dx > R && X + dx < w - R - 1 && Y + dy > R && Y + dy < h - R - 1, x0 = Math.round(vx), y0 = Math.round(vy); for (const [st, rg] of [[2, Z], [1, 1]]){ const cx0 = st === 2 ? x0 : bx, cy0 = st === 2 ? y0 : by; for (let dy = -rg; dy <= rg; dy += st) for (let dx = -rg; dx <= rg; dx += st){ if (!in_(cx0 + dx, cy0 + dy)) continue; const c = cost(cx0 + dx, cy0 + dy) + (Math.abs(dx) + Math.abs(dy)) * .5; if (c < best){ best = c; bx = cx0 + dx; by = cy0 + dy; } } }
    if (best > 81 * 34) { bx = by = 0; } T.v[n] = [bx * .7, by * .7]; return [x + bx, y + by]; }); }
let c2 = null, x2 = null, c3 = null, x3 = null;
async function prep(img, key, first, look){
  const w = img.width, h = img.height, dw = w >> 1, dh = h >> 1; if (!c2 || c2.width !== w || c2.height !== h){ c2 = new OffscreenCanvas(w, h); x2 = c2.getContext('2d', { willReadFrequently: true }); } x2.drawImage(img, 0, 0); const px = x2.getImageData(0, 0, w, h).data, q = new Uint8Array(w * h); for (let i = 0; i < q.length; i++) q[i] = (77 * px[4 * i] + 150 * px[4 * i + 1] + 29 * px[4 * i + 2]) >> 8;
  const lut = tables(q, w, h, 2.8), l = new Float32Array(dw * dh), f = look ? face(img) : null;
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const g = (q[2 * y * w + 2 * x] + q[2 * y * w + 2 * x + 1] + q[(2 * y + 1) * w + 2 * x] + q[(2 * y + 1) * w + 2 * x + 1]) >> 2, gx = Math.max(0, Math.min(5, (x + .5) / dw * 6 - .5)), gy = Math.max(0, Math.min(9, (y + .5) / dh * 10 - .5)), i = gx | 0, j = gy | 0, i1 = Math.min(5, i + 1), j1 = Math.min(9, j + 1), u = gx - i, v = gy - j, L = (a, b) => lut[(b * 6 + a) * 256 + g]; l[y * dw + x] = ((L(i, j) * (1 - u) + L(i1, j) * u) * (1 - v) + (L(i, j1) * (1 - u) + L(i1, j1) * u) * v) / 255; }
  // the person
  if (sg === null) sgUp = sgUp || people(); const can = await sgUp, P = new Float32Array(dw * dh); let got = false;
  if (can) try { if (!c3){ c3 = new OffscreenCanvas(N, N); x3 = c3.getContext('2d', { willReadFrequently: true }); } x3.drawImage(img, 0, 0, N, N); const r = sg.segment(c3), ms = r.confidenceMasks, m = ms[ms.length - 1], a = m.getAsFloat32Array(), mw = m.width, mh = m.height; for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const X = (x + .5) / dw * mw - .5, Y = (y + .5) / dh * mh - .5, i = Math.max(0, X | 0), j = Math.max(0, Y | 0), i1 = Math.min(mw - 1, i + 1), j1 = Math.min(mh - 1, j + 1), u = Math.max(0, X - i), v = Math.max(0, Y - j); P[y * dw + x] = Math.max(0, Math.min(1, ((a[j * mw + i] * (1 - u) + a[j * mw + i1] * u) * (1 - v) + (a[j1 * mw + i] * (1 - u) + a[j1 * mw + i1] * u) * v - .3) / .4)); } r.close(); got = true; } catch (e){ console.warn('person', e && e.message); sgUp = Promise.resolve(false); }
  // it cannot be had here: the middle of the picture, roughly the shape of somebody
  if (!got) for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++){ const u = (x + .5) / dw - .5, v = (y + .5) / dh, r = v < .42 ? Math.hypot(u / .2, (v - .32) / .16) : Math.abs(u) / (.24 + .2 * Math.min(1, (v - .42) * 4)); P[y * dw + x] = Math.max(0, Math.min(1, (1.15 - r) / .3)); }
  if (first || T.key !== key){ T.key = key; T.pts = corners(q, w, h, P, dw, dh); T.v = T.pts.map(() => [0, 0]); } else follow(q, w, h); T.q = q;
  const m = blur(l.slice(), dw, dh, 3), d = new Uint8Array(4 * dw * dh); for (let i = 0; i < l.length; i++){ d[4 * i] = l[i] * 255; d[4 * i + 1] = Math.min(255, (Math.abs(l[i] - m[i]) * 2.2 + l[i] * .25) * 255); d[4 * i + 2] = P[i] * 255; d[4 * i + 3] = 255; }
  return { d, lut, pts: T.pts.map(([x, y]) => [x / w, y / h]), face: f, nb: !got };
}
let line = Promise.resolve();   // one at a time, in order: the points are followed from one picture to the next
onmessage = e => { line = line.then(async () => {
  const { id, base, img } = e.data;
  try { if (base){ await init(base); postMessage({ id, ok: true }); return; }
    if (e.data.prep){ const r = await prep(img, e.data.prep, e.data.i === 0, e.data.look); img.close(); postMessage({ id, ok: true, r }, [r.d.buffer, r.lut.buffer]); return; }
    const r = face(img); img.close(); postMessage({ id, ok: true, r }); }
  catch (x){ postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) }); }
}); };
