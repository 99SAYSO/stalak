/* Where is the face in a picture (App, 29/12/2026, effects of a snippet: the shot repeated 3 times only where the whole face fits).
   The light detector alone (no face.task), in a worker, on the device: nothing is sent anywhere. Same engine as look.mjs.
   Answer: null, or the box { x, y, w, h, sc } as parts of the picture (0 to 1). */
import { FaceDetector } from '/vendor/voit-1/vision_bundle.mjs';
const N = 256; let fd = null, cv = null, cx = null;
async function init(base){
  const { default: factory } = await import(base + '/wasm/vision_wasm_module_internal.js');
  globalThis.ModuleFactory = factory;
  fd = await FaceDetector.createFromOptions({ wasmLoaderPath: '', wasmBinaryPath: base + '/wasm/vision_wasm_module_internal.wasm' },
    { baseOptions: { modelAssetPath: base + '/blaze.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: 0.4 });
  cv = new OffscreenCanvas(N, N); cx = cv.getContext('2d', { willReadFrequently: true });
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
onmessage = async e => {
  const { id, base, img } = e.data;
  try { if (base){ await init(base); postMessage({ id, ok: true }); return; } const r = face(img); img.close(); postMessage({ id, ok: true, r }); }
  catch (x){ postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) }); }
};
