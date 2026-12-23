/* « Un montage qui voit »: look.mjs in a worker, so the page keeps answering while the takes are looked at */
import { init, look } from './look.mjs';
onmessage = async e => {
  const { id, base, img, first } = e.data;
  try { if (base){ await init(base); postMessage({ id, ok: true }); return; } const r = look(img, first); img.close(); postMessage({ id, ok: true, r }); }
  catch (x){ postMessage({ id, ok: false, err: String(x && x.message || x).slice(0, 200) }); }
};
