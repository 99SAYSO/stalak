/* How near each place of a picture is (App, 30/12/2026), in a worker of its own, on the device: nothing is sent anywhere. Depth Anything V2 Small (Apache 2.0), weights in 8 bits,
   run by ONNX Runtime Web (MIT): on the graphics chip on a computer with Chrome or Edge, on the processor everywhere else, with smaller pictures. On an iPhone the version for the graphics chip
   takes so much memory that Safari closes the page (31/12). level: 1 when the page was closed all the same the time before: smaller still. The one who asks closes it when it is no longer needed: its memory is given back.
   In: { id, img, level } (the picture is closed here). Out: { id, ok, z, w, h, step } : w x h values, big is near, no unit; step: look at one picture out of step */
const dir = new URL('.', import.meta.url).href; let up = null;
const SIZE = 31118698;
// (asked twice more before giving up)
const get = async (u, n = 2) => { try { const r = await fetch(u, n < 2 ? { cache: 'reload' } : {}); if (!r.ok) throw new Error('relief ' + r.status); return r; } catch (x){ if (!n) throw x; await new Promise(r => setTimeout(r, 900)); return get(u, n - 1); } };
async function make(level){
  // straight to its place, a little at a time: never twice in memory
  let all = new Uint8Array(SIZE); for (let i = 0, at = 0; i < 2; i++){ const rd = (await get(dir + 'relief.part' + i)).body.getReader(); for (;;){ const { done, value } = await rd.read(); if (done) break; all.set(value, at); at += value.length; } if (i && at !== SIZE) throw new Error('relief size'); }
  const start = async gpu => { const n = gpu ? 'gpu' : 'cpu', pr = await get(dir + n + '.gz'), wasm = await new Response(pr.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), ort = await import(dir + n + '.mjs'), w = gpu ? 252 : level ? 140 : 196, h = gpu ? 448 : level ? 252 : 350; ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { mjs: dir + n + '-run.mjs' }; ort.env.wasm.wasmBinary = wasm;
    const s = await ort.InferenceSession.create(all, { executionProviders: [gpu ? 'webgpu' : 'wasm'], freeDimensionOverrides: { batch_size: 1, height: h, width: w }, graphOptimizationLevel: 'all', logSeverityLevel: 3, ...(gpu ? {} : { enableCpuMemArena: false }) }), c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
    const see = async img => { x.drawImage(img, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, n = w * h, a = new Float32Array(3 * n); for (let i = 0; i < n; i++){ a[i] = (p[4 * i] / 255 - .485) / .229; a[n + i] = (p[4 * i + 1] / 255 - .456) / .224; a[2 * n + i] = (p[4 * i + 2] / 255 - .406) / .225; }
      const t = new ort.Tensor('float32', a, [1, 3, h, w]), r = (await s.run({ image: t })).depth, z = new Float32Array(await r.getData()); r.dispose(); t.dispose(); return z; };
    return { see, w, h, gpu }; };
  let e = null; if (!level && navigator.gpu && navigator.userAgentData && !navigator.userAgentData.mobile) try { if (await navigator.gpu.requestAdapter()){ const g = await start(true), c = new OffscreenCanvas(8, 8), x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 8, 4); const z = await g.see(c); if (z.every(Number.isFinite) && z.some(v => v)) e = g; } } catch (x){ console.warn('relief gpu', x && x.message); }
  e = e || await start(false); all = null; const c = new OffscreenCanvas(8, 8); c.getContext('2d'); await e.see(c); const t = performance.now(); await e.see(c); const ms = performance.now() - t; e.ms = ms; e.step = ms < 90 ? 1 : ms < 220 ? 2 : ms < 700 ? 3 : 4; return e;
}
let line = Promise.resolve();
onmessage = ev => { line = line.then(async () => { const { id, img, level } = ev.data; try { const e = await (up = up || make(level)); if (!img){ postMessage({ id, ok: true, step: e.step, gpu: e.gpu, ms: e.ms }); return; } const z = await e.see(img); img.close(); postMessage({ id, ok: true, z, w: e.w, h: e.h, step: e.step }, [z.buffer]); } catch (x){ up = null; postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) }); } }); };
