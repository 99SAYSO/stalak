/* « Un montage qui voit » (App, 22/12/2026): looks at one picture of a take and says where the face is and how it is turned.
   Runs on the device only: nothing is sent anywhere. MediaPipe tasks-vision 1.5.0 (Apache 2.0, LICENSE.txt), served by the site.
   Used in a worker (worker.mjs) or, when the browser cannot do that, in the page.
   Answer for a picture: null (no face read), or { lo, yaw, pitch, sharp, w }:
   - lo: the lower part of the face (eyes to chin) put straight, 32×32 grey levels. The app compares it with the other pictures
     of the same take: a hand in front of the mouth no longer looks like them. No skin colour is used anywhere;
   - yaw, pitch: degrees (pitch > 0: looking down); sharp: sharpness of the face, relative to its contrast; w: width of the face. */
import { FaceLandmarker, FaceDetector } from './vision_bundle.mjs';
const N = 256;
let fl = null, fd = null, last = null;
const mk = (w, h) => { let c; if (typeof OffscreenCanvas !== 'undefined') c = new OffscreenCanvas(w, h); else { c = document.createElement('canvas'); c.width = w; c.height = h; } return [c, c.getContext('2d', { willReadFrequently: true })]; };
let A, B, LO, SH;
export async function init(base){
  // the engine is loaded here, and handed over before each task: the library lets go of it after each one (and a browser runs an
  // imported file only once), so the 2nd task would find nothing
  const { default: factory } = await import(base + '/wasm/vision_wasm_module_internal.js');
  const fs = { wasmLoaderPath: '', wasmBinaryPath: base + '/wasm/vision_wasm_module_internal.wasm' };
  const o = m => ({ baseOptions: { modelAssetPath: base + '/' + m, delegate: 'CPU' }, runningMode: 'IMAGE' });
  globalThis.ModuleFactory = factory;
  fd = await FaceDetector.createFromOptions(fs, { ...o('blaze.tflite'), minDetectionConfidence: 0.25 });
  globalThis.ModuleFactory = factory;
  fl = await FaceLandmarker.createFromOptions(fs, { ...o('face.task'), outputFacialTransformationMatrixes: true, minFaceDetectionConfidence: 0.2, minFacePresenceConfidence: 0.2 });
  A = mk(N, N); B = mk(N, N); LO = mk(32, 32); SH = mk(48, 48);
}
/* first: a new take starts, forget where the last face was */
export function look(img, first){
  const W = img.width, H = img.height, side = Math.min(W, H); if (first) last = null;
  // the detector reads squares: the top and a little lower (upright picture), left, centre and right (wide one), then around the last face
  const sq = H >= W ? [[0, 0, W], [0, Math.min(H - W, Math.round(H * 0.18)), W]] : [[(W - H) / 2, 0, H], [0, 0, H], [W - H, 0, H]];
  if (last) sq.push([Math.max(0, Math.min(W - side * 0.6, last.cx - side * 0.3)), Math.max(0, Math.min(H - side * 0.6, last.cy - side * 0.3)), side * 0.6]);
  let best = null;
  for (const [ox, oy, sz] of sq){
    A[1].drawImage(img, ox, oy, sz, sz, 0, 0, N, N);
    for (const d of fd.detect(A[0]).detections){
      const s = sz / N, b = d.boundingBox, cx = ox + (b.originX + b.width / 2) * s, cy = oy + (b.originY + b.height / 2) * s, w = b.width * s, sc = d.categories[0].score;
      const v = sc - (last && Math.hypot(cx - last.cx, cy - last.cy) > side * 0.35 ? 0.3 : 0);
      if (w > side * 0.1 && (!best || v > best.v)) best = { cx, cy, w, sc, v };
    }
  }
  if (!best) return null;
  if (best.sc > 0.45) last = best;
  const S = best.w * 2.2;
  B[1].fillStyle = '#000'; B[1].fillRect(0, 0, N, N); B[1].drawImage(img, best.cx - S / 2, best.cy - S / 2, S, S, 0, 0, N, N);
  const r = fl.detect(B[0]), L = r.faceLandmarks[0]; if (!L || !r.facialTransformationMatrixes[0]) return null;
  const p = j => [L[j].x * N, L[j].y * N], m = r.facialTransformationMatrixes[0].data;
  const yaw = Math.asin(Math.max(-1, Math.min(1, -m[2]))) * 57.3, pitch = Math.atan2(m[6], m[10]) * 57.3;
  // the lower face, straightened from the outer corners of the eyes and the chin
  const e1 = p(33), e2 = p(263), ch = p(152), mx = (e1[0] + e2[0]) / 2, my = (e1[1] + e2[1]) / 2, ux = e2[0] - e1[0], uy = e2[1] - e1[1], vx = ch[0] - mx, vy = ch[1] - my;
  const a = ux * 1.2 / 32, b = uy * 1.2 / 32, c = vx * 0.8 / 32, d = vy * 0.8 / 32, e = mx - 0.6 * ux + 0.25 * vx, f = my - 0.6 * uy + 0.25 * vy, D = a * d - b * c;
  if (!(Math.abs(D) > 1e-4)) return null;
  const q = LO[1]; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 32, 32); q.setTransform(d / D, -b / D, -c / D, a / D, (c * f - d * e) / D, (b * e - a * f) / D); q.drawImage(B[0], 0, 0);
  const pl = q.getImageData(0, 0, 32, 32).data, lo = new Uint8Array(1024); for (let j = 0; j < 1024; j++) lo[j] = 0.3 * pl[4*j] + 0.59 * pl[4*j+1] + 0.11 * pl[4*j+2];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const k of L){ x0 = Math.min(x0, k.x * N); x1 = Math.max(x1, k.x * N); y0 = Math.min(y0, k.y * N); y1 = Math.max(y1, k.y * N); }
  SH[1].drawImage(B[0], x0, y0, x1 - x0, y1 - y0, 0, 0, 48, 48);
  const ps = SH[1].getImageData(0, 0, 48, 48).data, Y = new Float32Array(2304); let mu = 0; for (let j = 0; j < 2304; j++){ Y[j] = 0.3 * ps[4*j] + 0.59 * ps[4*j+1] + 0.11 * ps[4*j+2]; mu += Y[j] / 2304; }
  let g = 0, v = 0; for (const y of Y) g += (y - mu) ** 2;
  for (let y = 1; y < 47; y++) for (let x = 1; x < 47; x++){ const j = y * 48 + x; v += (4 * Y[j] - Y[j-1] - Y[j+1] - Y[j-48] - Y[j+48]) ** 2; }
  return { lo, yaw, pitch, sharp: v / (g + 1000), w: best.w / side };
}
