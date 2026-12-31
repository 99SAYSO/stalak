/* The video that is saved: what each of its pictures is made of. The app's export (src/v2/porte.js) asks for them one by one and gives the pictures of the takes, at full size.
   The same plan and the same rules as the player's (montage.js, lecteur.js): what was seen is what is saved */
window.Sortie = (() => {
'use strict';
const FPS = 30, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* P: the edit (Montage.dress). F: the takes, as the player has them ({ id, sp, mir, at(p) }). L: how long, a: where it starts in the song. fx: with the effects.
   frame: the shape the edit is made in, [9, 16], or the video's own when a take was filmed sideways. A picture may be asked for again after a failure */
function film({ P, F, L, a, fx, frame }){
  const mid = f => Math.min(L - 1e-3, (f + .5) / FPS), end = (T, t) => clamp(t, 0, T.sp ? T.sp.end : 1e6), plain = (k, p) => ({ T: F[k], k: F[k].id, t: end(F[k], F[k].at(p) - .5 / FPS) });
  // o: the moment of the edit, x: its effect, b: the picture of a take under it
  const what = f => { const p = mid(f), o = Montage.at(P, p), x = fx ? o.fx : null; if (x && x.back){ const q = mid(Math.max(0, f - Math.round(x.back * FPS))); return { p, o, x, b: plain(Montage.at(P, q).k, q) }; } return { p, o, x, b: plain(x && x.k != null ? x.k : o.k, p) }; };
  // the slow motions: measured when their turn comes, at the size of the video, each with its own reader
  const ways = new Map();
  function way(e, w, h){ let s = ways.get(e); if (s) return s; const T = F[e.k], len = e.t - e.w0, from = T.at(e.w0 + 1e-4); s = { T, from, rd: null, ok: false, up: null, paint: (g, f, w, h) => Lecteur.paint(g, f, w, h, T.sp, T.mir), key: ['export', T.id, +!!T.mir, e.type, from.toFixed(3), len.toFixed(3), w, h].join('|') }; ways.set(e, s);
    s.up = T.sp && window.Ralenti ? Ralenti.ready(s.key, { reader: () => new Lecteur.Reader(T.sp), a: from, b: from + Montage.slowT(e.type, len, len), w, h, paint: s.paint, go: () => !stopped }).then(ok => { s.ok = ok; }, () => {}) : Promise.resolve(); return s; }
  /* the styles: what they need to know of the pictures was worked out for the preview (the same key as in lecteur.js), and is used again; when it is not there any more, it is worked out here.
     prepare(): all of them before the first picture is made, one after the other: the encoder then never waits for them */
  const sty = new Map(); function look(e, w, h){ let s = sty.get(e); if (s) return s; const T = F[e.k], len = e.t - e.w0, a = T.at(Montage.onFrame(e.w0)); s = { ok: false, len, key: Lecteur.keyOf(e, T, a, len) }; sty.set(e, s);
    const how = { type: e.type, reader: () => new Lecteur.Reader(T.sp), a, b: a + len, w, h, paint: (g, f, w, h) => Lecteur.paint(g, f, w, h, T.sp, T.mir), go: () => !stopped, ask: Lecteur.Faces.ask };
    s.up = T.sp ? (async () => { if (Styles.busy(s.key)) await Styles.busy(s.key); Styles.tune(e.type); s.ok = await Styles.ready(s.key, how); })().catch(x => { console.warn('styles', x && x.message); }) : Promise.resolve(); s.sharp = () => Styles.sharp(s.key, how).catch(x => { console.warn('styles', x && x.message); return false; }); return s; }
  async function prepare(on){ const l = fx ? P.fx.filter(e => e.style && !e.wait) : []; for (let i = 0; i < l.length && !stopped; i++){ on(i / l.length); await look(l[i], 1080, Math.round(1080 * frame[1] / frame[0])).up; } on(1); Lecteur.Faces.end(); }
  // what a moment needed at full size is let go of as soon as it has passed: never two of them at once
  function past(p){ for (const [e, s] of ways) if (s.rd && (p > e.t + .1 || p < e.w0)){ s.rd.close(); s.rd = null; Ralenti.rest(s.key); } for (const [e, s] of sty) if (s.big && (p > e.t + .1 || p < e.w0)){ s.big = false; Styles.blunt(s.key); } }
  const full = document.createElement('canvas'), fg = full.getContext('2d', { alpha: false }); let stopped = false;
  async function draw(f, { g, w, h, pic }){ const { p, o, x, b } = what(f); past(p); const vh = Math.round(w * frame[1] / frame[0]); let on = b, done = false;
    if (x && x.slow){ const s = way(x.slow, w, vh); await s.up; if (s.ok){ const t = end(s.T, s.from + x.at - x.slow.w0); on = { T: s.T, k: s.T.id, t }; s.rd = s.rd || new Lecteur.Reader(s.T.sp); const c = Ralenti.at(s.key, t * 1e6, await s.rd.pair(t), s.paint); if (c){ Lecteur.draw(g, w, h, { a: c }, false); done = true; } } }
    if (!done){ const y = x && x.style ? look(x.style, w, vh) : null; if (y) await y.up; if (y && y.ok && !y.big){ y.big = true; if (!await y.sharp()) y.ok = false; } const im = await pic(on.k, on.t);
      if (x && (x.bands || y && y.ok)){ if (full.width !== w || full.height !== vh){ full.width = w; full.height = vh; } Lecteur.paint(fg, im.img, w, vh, im, on.T.mir); Lecteur.draw(g, w, h, x.bands ? { a: full, n: x.bands, fy: x.fy } : { a: Styles.at(y.key, x.style.type, full, x.at, y.len, w, vh, true) || full }, true); }
      else { g.save(); g.translate(0, (h - vh) * .22); Lecteur.paint(g, im.img, w, vh, im, on.T.mir); g.restore(); } }
    // the white flash belongs to the slow motion: without it here, no flash either
    if (fx && o.white > 0){ const e = P.fx.find(e => Montage.SPEED[e.type] && !e.wait && p > e.w0 && p < e.t + .6), s = e && ways.get(e); if (!s || s.ok){ g.fillStyle = `rgba(255,255,255,${o.white.toFixed(3)})`; g.fillRect(0, 0, w, h); } } }
  return { cuts: P.cuts.map(c => ({ a: a + c.a, b: a + c.b, k: F[c.k].id })), prepare, need: f => { const { x, b } = what(f); return x && x.slow && b.T.sp ? [] : [{ k: b.k, t: b.t }]; }, draw,
    keys: () => new Set(P.fx.filter(e => e.style && !e.wait).map(e => Lecteur.keyOf(e, F[e.k], F[e.k].at(Montage.onFrame(e.w0)), e.t - e.w0))),
    stop(){ stopped = true; for (const s of ways.values()) if (s.rd) s.rd.close(); ways.clear(); Styles.rest(); Ralenti.rest(); full.width = full.height = 1; } };
}
return { FPS, film };
})();
