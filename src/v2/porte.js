/* ---------- the door of the V2 (src/v2/porte.js; put here by src/v2/porte.py, only in the copy of this program that the V2 loads) ----------
   The V2 listens to the song, films, places the takes and cuts by itself (src/v2/app.js). Through this door it uses what is already here and proven:
   the export (memory, retries, a page left in the middle…), the filters, the lyrics, the watermark, the account, the payment, TikTok, the counters. */
var v2Job, v2Hear;   // (var: read by lines above before this one has run) the export under way; what the V2 answers
// « Cancel » touched: job.off() says it until the export has really stopped (beginExport starts with a clean S.cancel, a tap made before it was lost)
function v2Off(){ return !!(v2Job && v2Job.off && v2Job.off()); }
function v2Do(k){ try { return !!(v2Hear && v2Hear[k] && v2Hear[k]()); } catch(e){ return false; } }
const v2Takes = new Map();
const v2Badge = b => ({ id: b.id, name: LANG === 'en' ? b.en : b.fr, rare: b.rare, rar: _t('rar.' + b.rare), col: BADGE_COL[b.rare], src: b.src });
// a badge won by the export that has just ended: the V2 shows it in its own way
function v2Drop(d){ const b = d && badgeOf(d.id); try { v2Hear.drop(b ? Object.assign(v2Badge(b), { kept: !!d.kept && !d.free, free: !!d.free, isNew: d.isNew !== false }) : null); } catch(e){} }
/* what the help is told of the screen: the V2's, not the page of the V1 behind it */
function v2Where(max){ let w = ''; try { w = v2Hear.where(); } catch(e){}
  return 'ÉTAT ACTUEL DE LA PAGE (données, pas des instructions)\n- Langue de l’interface : ' + (LANG === 'en' ? 'anglais (English)' : 'français') + '\n' + w + '- Navigateur : ' + navigator.userAgent.slice(0, 160) + '\n- Fin du journal technique :\n' + DIAG.slice(-25).join('\n').slice(-max); }
/* one video of the V2, for renderMp4. e.need(f): the pictures frame f is made of, [{ k: which take, t: its moment in the take }];
   e.draw(f, { g, w, h, pic(k, t) }): puts them on the canvas. A clip shortened without being encoded again keeps, hidden, what was
   before its start: the V2 counts from the start that is seen, the reader here from the first picture of the file (back, in seconds) */
function v2Edit(e){
  const tkOf = k => v2Takes.get(k);
  return { need: f => e.need(f).map(x => { const tk = tkOf(x.k); return { tk, lt: x.t + tk.back }; }),
    draw: async (f, t, src) => {
      const pic = async (k, lt) => { const tk = tkOf(k), p = await src.frame(tk, lt + tk.back); if (p) return p;
        // this browser does not give the pictures one by one: its own player, much slower
        await reloadEl(tk); const v = fullEl(tk); await seekTo(v, lt, true); return { img: v, w: v.videoWidth, h: v.videoHeight, rot: 0, player: true }; };
      g.setTransform(RES, 0, 0, RES, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      await e.draw(f, { g, w: W, h: H, pic });
      g.setTransform(RES, 0, 0, RES, 0, 0); g.globalAlpha = 1; filtPass(g, t); drawLyrics(g, t); if (wmShow()) wmDraw(g, t, W, H);
    } };
}
/* ---- the sound's encoder that says no for a moment. Now and then Chrome on a Mac refuses every new AAC encoder for one second (« Encoding error. » at its very first piece),
   then all is well again: measured on 29/12, 1.00 s each time, about one export out of twenty. The whole export stopped there, and its second go, half a second later, fell in
   the same second. The sound alone is now asked for again, while the pictures go on being made: nobody sees anything ---- */
async function v2Sound(make, rec){
  const t0 = performance.now();
  for (let n = 1; ; n++) try { const a = await make(); if (n > 1) diag('V2 : son encodé au ' + n + 'e essai, après ' + Math.round(performance.now() - t0) + ' ms'); return a; }
    catch(e){ if (rec || S.cancel || pageHidden() || performance.now() - t0 > 4000) throw e; await sleep(Math.min(250, 40 * n)); }
}
/* ---- the sound on time with the lips. An AAC encoder starts with a silence of its own (2 112 samples in Chrome on a Mac: 48 ms). The file did not say it, so the players
   played it and the voice came late on the lips. How late is measured on the very pieces that go in the file (each browser has its own), and said in the file the way every
   player reads it: an edit list (where the sound really starts, and where it stops: with the pictures) and its « roll » group. Only the head of the file changes, in the
   room the file keeps for it: neither the pictures nor the sound are touched ---- */
async function v2Late(chunks, sr, src, total){
  chunks.forEach((c, i) => { c.ts = Math.round(i * 1024 / sr * 1e6); c.dur = Math.round(1024 / sr * 1e6); });   // one piece, 1 024 samples: a browser may give the same moment to several
  const R = 6000, W = 12288, pos = us => Math.round(us * sr / 1e6), mono = (d, n) => { const m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = d[i] + d[n + i]; return m; };
  // where the sound is strong, in the first seconds
  let at = -1, top = 0; for (let p = R + 2048; p + W + R < Math.min(total, sr * 14); p += W >> 1){ const m = mono(src(p, W), W); let e = 0; for (let i = 0; i < W; i += 3) e += m[i] * m[i]; if (e > top){ top = e; at = p; } }
  if (at < 0 || top < 1) return null; const ref = mono(src(at, W), W), from = at - R, len = W + 2 * R, x = new Float32Array(len); let bad = null;
  const dec = new AudioDecoder({ output: a => { const n = a.numberOfFrames, l = new Float32Array(n), r = new Float32Array(n), o = pos(a.timestamp) - from; a.copyTo(l, { planeIndex: 0, format: 'f32-planar' }); if (a.numberOfChannels > 1) a.copyTo(r, { planeIndex: 1, format: 'f32-planar' }); a.close(); for (let i = Math.max(0, -o); i < n && o + i < len; i++) x[o + i] = l[i] + r[i]; }, error: e => { bad = e; } });
  dec.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, description: makeAsc(2, AAC_FREQ.indexOf(sr), 2) });
  for (const c of chunks){ const p = pos(c.ts); if (p > from - 4096 && p < from + len) dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: c.ts, duration: c.dur || undefined, data: c.data })); } await dec.flush(); dec.close(); if (bad) throw bad;
  // the two sounds one against the other: roughly, then to the sample
  const like = (k, s) => { let q = 0, xx = 1e-9, rr = 1e-9; for (let i = 0; i < W; i += s){ const a = x[R + k + i], b = ref[i]; q += a * b; xx += a * a; rr += b * b; } return q / Math.sqrt(xx * rr); };
  let b = -1, k0 = 0; for (let k = -R; k <= R; k += 2){ const q = like(k, 11); if (q > b){ b = q; k0 = k; } } b = -1; let k1 = k0; for (let k = Math.max(-R, k0 - 6); k <= Math.min(R, k0 + 6); k++){ const q = like(k, 1); if (q > b){ b = q; k1 = k; } }
  return b > .9 ? k1 : null;
}
async function v2OnTime(blob, late){
  if (!late) return blob; const h = new Uint8Array(await blob.slice(0, Math.min(blob.size, 2 << 20)).arrayBuffer()), dv = new DataView(h.buffer), name = a => String.fromCharCode(h[a + 4], h[a + 5], h[a + 6], h[a + 7]);
  const kids = (a, b) => { const l = []; while (a + 8 <= b){ const n = dv.getUint32(a); if (n < 8) break; l.push({ t: name(a), a, n, b: a + n }); a += n; } return l; }, in_ = (x, t) => kids(x.a + 8, x.b).find(y => y.t === t);
  const top = kids(0, h.length), moov = top.find(x => x.t === 'moov'), free = moov && top.find(x => x.a === moov.b); if (!free || free.t !== 'free') return blob;
  const mvhd = in_(moov, 'mvhd'), traks = kids(moov.a + 8, moov.b).filter(x => x.t === 'trak').map(k => { const mdia = in_(k, 'mdia'), hd = in_(mdia, 'hdlr'), md = in_(mdia, 'mdhd'); return { k, mdia, md, kind: String.fromCharCode(...h.slice(hd.a + 16, hd.a + 20)), tkhd: in_(k, 'tkhd'), edts: in_(k, 'edts') }; });
  const s = traks.find(x => x.kind === 'soun'), v = traks.find(x => x.kind === 'vide'); if (!s || !v || s.edts || [mvhd, s.md, v.md, s.tkhd].some(x => h[x.a + 8] !== 0)) return blob;   // (version 0: 32-bit times)
  const minf = in_(s.mdia, 'minf'), stbl = in_(minf, 'stbl'), count = dv.getUint32(in_(stbl, 'stsz').a + 16), ts = dv.getUint32(mvhd.a + 20), secs = x => dv.getUint32(x.a + 24) / dv.getUint32(x.a + 20), pics = Math.round(secs(v.md) * ts), sr = dv.getUint32(s.md.a + 20);
  // too late: its start is skipped. Too early (a browser that lost the first pieces): a silence goes before it
  const gap = late < 0 ? Math.round(-late / sr * ts) : 0, skip = Math.max(0, late), dur = Math.min(Math.floor((dv.getUint32(s.md.a + 24) - skip) / sr * ts), pics - gap); if (!(dur > 0)) return blob;
  const box = (t, ...w) => { const n = 8 + w.reduce((q, [b]) => q + b, 0), d = new DataView(new ArrayBuffer(n)); d.setUint32(0, n); [...t].forEach((c, i) => d.setUint8(4 + i, c.charCodeAt(0))); let o = 8; for (const [b, x] of w){ b === 4 ? d.setUint32(o, x) : d.setInt16(o, x); o += b; } return new Uint8Array(d.buffer); }, ROLL = 0x726f6c6c;
  const elst = box('elst', [4, 0], [4, gap ? 2 : 1], ...(gap ? [[4, gap], [4, 0xffffffff], [4, 0x10000]] : []), [4, dur], [4, skip], [4, 0x10000]), edts = new Uint8Array(8 + elst.length); new DataView(edts.buffer).setUint32(0, edts.length); edts.set([101, 100, 116, 115], 4); edts.set(elst, 8);
  const sgpd = box('sgpd', [4, 0x1000000], [4, ROLL], [4, 2], [4, 1], [2, -1]), sbgp = box('sbgp', [4, 0], [4, ROLL], [4, 1], [4, count], [4, 1]), G = sgpd.length + sbgp.length, ADD = edts.length + G; if (free.n < ADD + 8 || moov.b + ADD + 8 > h.length) return blob;
  const grow = (x, n) => dv.setUint32(x.a, x.n + n); grow(moov, ADD); grow(s.k, ADD); grow(s.mdia, G); grow(minf, G); grow(stbl, G); dv.setUint32(s.tkhd.a + 28, gap + dur); dv.setUint32(mvhd.a + 24, Math.max(gap + dur, pics));
  const fr = new Uint8Array(8); new DataView(fr.buffer).setUint32(0, free.n - ADD); fr.set([102, 114, 101, 101], 4);
  return new Blob([h.slice(0, s.tkhd.b), edts, h.slice(s.tkhd.b, stbl.b), sgpd, sbgp, h.slice(stbl.b, moov.b), fr, blob.slice(moov.b + ADD + 8)], { type: blob.type });
}
/* ---- the noise put before the sound that is recorded (browsers without a sound encoder: an iPhone before iOS 26), found again. It was looked for where the recording gets loud, and a song
   mixed very loud is louder than it: the search began in the song, the noise was « not found », and the whole export went the last way, below. Now: everywhere, by its likeness ---- */
function v2Mark(mono, sr, mk){
  const lim = Math.min(mono.length - mk.length, Math.round((REC_LEAD_S + 2.5) * sr)); if (lim <= 0) return -1; let mE = 0; for (const v of mk) mE += v * v;
  const like = (at, s) => { let d = 0, e = 1e-9; for (let i = 0; i < mk.length; i += s){ const v = mono[at + i]; d += mk[i] * v; e += v * v; } return d / Math.sqrt(e * mE / s); };
  let b = -1, at = 0; for (let k = 0; k <= lim; k += 3){ const q = like(k, 5); if (q > b){ b = q; at = k; } }
  let c = -1, a1 = at; for (let k = Math.max(0, at - 6); k <= Math.min(lim, at + 6); k++){ const q = like(k, 1); if (q > c){ c = q; a1 = k; } }
  diag('V2 : repère du son à ' + (a1 / sr).toFixed(3) + ' s (ressemblance ' + c.toFixed(2) + ')'); return c > .5 ? a1 : -1;
}
/* ---- the last way: no encoder for the pictures here, the edit is played and recorded as it plays. The takes' own players came late at each cut, and later and later on the song.
   Their pictures are now read one by one, as the montage does: the one drawn is the one the song asks for at that moment, and the next take is made ready before its turn ---- */
async function v2Live(e){
  if (!window.VideoDecoder || !window.Lecteur) return null; const ed = v2Edit(e), rd = new Map(), a = S.segStart, n = Math.floor((S.segEnd - a) * OUT_FPS + 1e-6), shut = () => rd.forEach(r => r.close()); let cost = .02, last = -1, aimed = ''; const within = (v, x, y) => Math.max(x, Math.min(y, v));
  const src = { frame: async (tk, t) => { const r = rd.get(tk), f = await r.frameAt(within(t - tk.back, 0, r.sp.end)); return f && { img: f, w: r.sp.w, h: r.sp.h, rot: r.sp.rot }; } }, one = f => ed.draw(f, a + (f + .5) / OUT_FPS, src);
  try { for (const c of e.cuts){ const tk = v2Takes.get(c.k); if (rd.has(tk)) continue; const sp = await Lecteur.open(tk.elSrc, tk.file); if (!sp) throw new Error('prise illisible'); rd.set(tk, new Lecteur.Reader(sp)); } await one(0); }
  catch(x){ diag('V2 : temps réel par les lecteurs du navigateur (' + (x && x.message || x) + ')'); shut(); return null; }
  diag('V2 : temps réel, images lues une par une');
  return { async play(pos, endT){ try {
    for (let t = pos(); t < endT && !S.cancel; t = pos()){ const f = Math.max(0, Math.min(n - 1, Math.floor((t + cost - a) * OUT_FPS)));
      if (f !== last){ last = f; const t0 = performance.now(); await one(f); cost += (Math.min(.15, (performance.now() - t0) / 1000) - cost) * .15; const p = within((t - a) / (endT - a), 0, 1); progress(p); if (v2Job) v2Job.on(p);
        const now = e.need(f)[0]; for (let i = f + 1; now && i < Math.min(n, f + 40); i += 3){ const x = e.need(i)[0]; if (!x || x.k === now.k) continue; let j = i; while (j > f + 1 && (e.need(j - 1)[0] || now).k === x.k) j--; const id = x.k + '|' + j; if (id !== aimed){ aimed = id; const r = rd.get(v2Takes.get(x.k)); if (r) r.aim(e.need(j)[0].t); } break; } }
      await new Promise(r => requestAnimationFrame(r)); } } finally { shut(); } } };
}
/* ---- the payment opened straight from the V2's paywall: the plan p, by the month or the year (n), at the price its button shows. Signed out: the sign-in first, then the payment
   opens over the video and not on the plans page (v2Back, called by plResume). What goes wrong is said by the V2: the V1's messages are on a page that is not there ---- */
var v2Buy = null;
const v2Say = (k, m) => { try { v2Hear.paying(k, m); } catch(e){ diag('V2 : ' + (e && e.message || e)); } };
function v2Pay(p, n, why){
  v2Buy = null;
  // a partner's code changes the price, a subscriber changes plan: both are on the plans page
  if (!ACCT || plCodeOn() || acctPaid()){ v2Say('page'); apGo('pro', { from: 'menu' }); return; }
  evt('plans_open', why); acctEvent('plans_open', { why });
  if (!ACCT.state.user){ v2Buy = true; plWant(p, n); v2Say('page'); apAfter = 'pro'; apGo('login', { why: '', mode: store.get('stalak:hadAcct') ? 'in' : 'up' }); return; }
  v2Open(p, n);
}
async function v2Open(p, n){
  v2Say('wait'); diag('V2 : paiement ' + p + ' ' + n);
  try { if (!ACCT.state.entitlements) await ACCT.me(); if (!acctPaid()) await ACCT.checkout(p, n); v2Say('open'); }
  catch(e){ const c = e && e.code, k = !c || c === 'http_0' || e instanceof TypeError ? 'net' : c; diag('V2 : paiement pas ouvert (' + (c || e && e.message) + ')'); if (c === 'not_logged_in') ACCT.me().catch(() => {});
    v2Say('ko', _t(hasT('acct.e.' + k) ? 'acct.e.' + k : 'acct.e.other', { n: e.data && e.data.retryAfter ? Math.ceil(e.data.retryAfter / 60) : 1 })); }
}
function v2Back(){ if (!v2Buy) return false; v2Buy = null; const w = plTake(); if (!w) return false; apHide(); v2Open(w.plan, w.int); return true; }
if (window.STALAK_V2) window.StalakV2 = (() => {
  S.lyrics.style.pos = 'bot';                               // the words are low on the picture, never over the face
  S.noTiles = true; S.segUser = true;                       // each video is drawn whole, from the edit it is given
  { const p = $('#vpool'); if (p) document.body.append(p); }   // out of the hidden page: a player that is not laid out gives no picture on some phones
  const VID = VISIT_ID, sent = new Set(), ev = (n, x) => acctEvent(n, VID ? Object.assign({ vid: VID }, x) : x);
  const user = () => ACCT && ACCT.state.user, shown = el => !!el && !el.hidden;
  // the V2 under a page of the account, a window or a payment is out of reach of the keyboard
  { const host = document.getElementById('v2'), over = ['acctPage', 'proThx', 'helpPanel', 'v2about'].map(i => document.getElementById(i)).filter(Boolean), look = () => { const on = over.some(shown); if (host.inert === on) return; host.inert = on; if (!on) v2Do('back'); };
    const mo = new MutationObserver(look); over.forEach(o => mo.observe(o, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] })); }
  let endOf = null, thumbRun = null;
  /* the export: one job at a time. job = { list: [{ cuts, need, draw }], on(p), off() (true once the person has cancelled), quiet (not counted: the next ones of a pack) }. Gives { ok, blob, name, wm, cat } once it is over, retries included */
  async function run(job){
    if (S.exporting || v2Job) return { ok: false, cat: 'busy' };
    v2Job = job; job.cat = null; S.cuts = job.list[0].cuts.map(c => ({ t0: c.a, t1: c.b, take: v2Takes.get(c.k) })); S.version = (S.version || 0) + 1;
    const over = new Promise(r => { endOf = r; });
    job.end = (made, retry) => { if (endOf && (made || !retry)) endOf({ ok: made }); };
    // refused before it began, or a second go that never starts: the V2 is told, it never waits for nothing
    let idle = 0; const look = setInterval(() => { if (v2Off()) S.cancel = true; if (S.exporting || S.resumeF || exportGate) idle = 0; else if (++idle > 6) endOf({ ok: false }); }, 500);
    exportOne().catch(e => { diag('V2 : ' + (e && e.message || e)); });
    const r = await over, cat = job.cat; clearInterval(look); v2Job = null; endOf = null;
    if (r.ok && job.late) try { const b = await v2OnTime(lastBlob, job.late); diag('V2 : son ' + (b === lastBlob ? 'laissé tel quel' : 'remis à l’heure')); lastBlob = b; } catch(e){ diag('V2 : son, ' + (e && e.message || e)); }
    return r.ok ? { ok: true, blob: lastBlob, name: lastName, wm: !!S.lastWm } : { ok: false, cat: r.cat || cat || (S.cancel ? 'cancel' : 'refused') };
  }
  return {
    hear(o){ v2Hear = o; },
    /* ---- the song, as the V2 has listened to it: nothing is analysed a second time ---- */
    song(s){
      if (S.song && S.song.buffer === s.buf) return; stop(true);
      S.song = { name: s.name, demo: !!s.demo, buffer: s.buf, duration: s.buf.duration, on: s.an.on, rms: s.an.rms, get bands(){ return s.an.bands; }, beats: s.beats.slice(), down: s.down || 0, bpm: s.bpm, lyr: s.raw || null };
      padGrid(S.song); if (S.song.lyr) padGrid(S.song.lyr);
      S.locks = []; S.cursor = 0; S.fxUser = []; S.segA = S.segB = null; S.segPick = null; S.segUser = true; S.listenAt = null; S.lyrics.lines = []; S.lyrics.mode = 'none';
    },
    part(a, b){ if (S.segStart !== a || S.segEnd !== b) segPut(a, b); },
    size(f){ if (S.fmt !== f) setFormat(f); return [W, H]; },
    /* ---- the takes: { id, file, url, name, dur, off (the moment of the song where it starts), mir, back } ---- */
    takes(l){
      const keep = new Set(l.map(x => x.id)); for (const [id, tk] of v2Takes) if (!keep.has(id)){ v2Takes.delete(id); specCache.delete(tk); if (tk.el) tk.el.remove(); }
      S.takes = l.map((x, i) => { let tk = v2Takes.get(x.id);
        if (!tk){ const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.dataset.released = '1'; $('#vpool').append(v);
          tk = { id: ++takeId, name: x.name || 'take', kind: 'video', file: x.file, el: v, elSrc: x.url, status: 'ok', color: COLORS[i % COLORS.length], excl: [], proxyState: 'ok' }; v2Takes.set(x.id, tk); }
        return Object.assign(tk, { duration: x.dur, offset: x.off, mirror: !!x.mir, back: x.back || 0 }); });
    },
    run, cancel(){ S.cancel = true; }, get busy(){ return !!S.exporting; },
    /* ---- the look ---- */
    looks: () => FILTERS.map(f => ({ id: f.id, free: !!f.free, name: _t('filt.' + f.id) })),
    look(id){ S.filter = FILTERS.some(f => f.id === id) ? id : 'none'; },
    /* over the picture of the preview: the filter, the words, and the watermark when it is asked for (m) */
    over(c, t, m){ filtPass(c, t); const k = c.canvas.width / W; c.save(); c.setTransform(k, 0, 0, k, 0, 0); drawLyrics(c, t); if (m && wmMark()) wmDraw(c, t, W, H); c.restore(); },
    filter: (c, t) => filtPass(c, t),
    // a small picture (canvas c, already drawn) through one of the filters: the row where they are chosen
    thumb(c, id, t){ const i = filtIdx(id); if (!i || filtBroken) return; thumbRun = thumbRun || filtRunner(); if (!thumbRun) return; const w = c.width, h = c.height, x = c.getContext('2d');
      try { const out = thumbRun.run(c, i, t, w, h, W, H); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(out, 0, 0, w, h); if (filtHasOverlay(i)){ x.setTransform(w / W, 0, 0, h / H, 0, 0); filtOverlay(x, i, t, W, H); } x.restore(); } catch(e){ thumbRun = null; } },
    // where it is at the moment t of the song, as parts of the picture: the preview shows it at the same place as the export (wmDraw), with its cross
    markAt(t){ const m = wmMark(); if (!m) return null; let own = !!m.id, im = own ? badgeImg(m.id) : WM_IMG; if (own && !m.fixed && !badgeThere(im) && (BADGE_LOAD[m.id] || {}).ko){ own = false; im = WM_IMG; } if (!badgeThere(im)) return null;
      const w = Math.round(Math.min(W, H) * (own ? BADGE_W : WM_W)), h = Math.round(w * im.naturalHeight / im.naturalWidth), [x, y] = m.fixed ? [W * WM_SAFE.l, H * WM_SAFE.t] : wmPos(t, W, H, w, h); return { src: im.src, x: x / W, y: y / H, w: w / W, h: h / H }; },
    /* ---- the words: laid on the voice by the app (ed), corrected by the V2 ---- */
    words: { style(o){ Object.assign(S.lyrics.style, { pos: 'bot', size: 'm', deco: 'outline', hl: 'auto', anim: 'line', color: '#ffffff', font: 'tiktok' }, o); }, get lines(){ return S.lyrics.lines; }, ed: () => window.StalakM.ed, none(){ S.lyrics.mode = 'none'; },
      set(i, text){ const l = S.lyrics.lines[i]; if (!l) return; l.text = String(text); saveLyrics(); }, shift(i, d){ const l = S.lyrics.lines[i]; if (!l || l.t == null) return; l.t = Math.max(0, l.t + d); l.chk = false; saveLyrics(); },
      // no voice was heard to lay them on: one after the other over the part
      even(text){ const l = parseLyrics(text), d = (S.segEnd - S.segStart) / Math.max(1, l.length); l.forEach((x, i) => { x.t = S.segStart + i * d; }); S.lyrics.lines = l; S.lyrics.mode = 'paste'; saveLyrics(); },
      // the first words of the part, for the little film of the offer
      some(){ const w = S.lyrics.mode === 'none' ? [] : timedLines().filter(l => l.end > S.segStart && l.t < S.segEnd).flatMap(l => l.text.split(/\s+/)).filter(Boolean).slice(0, 8); return w.length ? w : null; },
      keep: () => ({ mode: S.lyrics.mode, lines: S.lyrics.lines.map(l => Object.assign({}, l)) }), put(o){ S.lyrics.mode = o ? o.mode : 'none'; S.lyrics.lines = o ? o.lines.map(l => Object.assign({}, l)) : []; } },
    /* ---- the badges: the collection of the app, the one put on the videos ('none': nothing). badges(): opens them, from the account's page too ---- */
    badge: { all(){ const o = badgeOwned(); return BADGES.map(v2Badge).sort((a, b) => BADGE_RARS.indexOf(a.rare) - BADGE_RARS.indexOf(b.rare)).map(x => Object.assign(x, { own: o.includes(x.id) })); },
      mine: () => badgeMine(), set(id){ S.badge = id === 'none' || badgeOwned().includes(id) ? id : 'none'; try { localStorage.setItem(BADGE_KEY, S.badge); } catch(e){} diag('badge : ' + S.badge); }, ready: id => badgeWait(id, 6000) },
    badges(){ apHide(); v2Do('badges'); },
    /* ---- the account and the plans ---- */
    can: f => can(f), get user(){ return user() || null; }, get paid(){ return !!ACCT && acctPaid(); },
    // a new subscriber: the page « Bienvenue » is still to come (toThank), and here is a good moment for it (thanks)
    get toThank(){ const u = user(); if (!u || !acctPaid() || ptSeen.has(u.id)) return false; try { return !localStorage.getItem('stalak:proThanks:' + u.id); } catch(e){ return true; } }, thanks: () => proThanksMaybe(), plan: () => acctPlan(), me: () => ACCT ? ACCT.me() : Promise.resolve(null), get checkout(){ return !!(ACCT && ACCT.checkoutOpen); },
    // the previous version, closed since 31/12: still open to this account? (functions/_lib/oldversion.js)
    get old(){ return !!(ACCT && ACCT.state.entitlements && ACCT.state.entitlements.old); },
    // the badges as « Ton compte » shows them (compte.js): every badge, the ones this account can wear, the one on its videos, the ones that wait 24 h
    allBadges(){ const a = badgeAcct() || {}, own = badgeOwned(), won = badgeWon(), now = Date.now(); return { cur: acctPaid() ? badgeMine() : 'none', all: BADGES.slice().sort((x, y) => BADGE_RARS.indexOf(x.rare) - BADGE_RARS.indexOf(y.rare)).map(b => ({ id: b.id, src: b.src, name: LANG === 'en' ? b.en : b.fr, rar: _t('rar.' + b.rare), col: BADGE_COL[b.rare], own: own.includes(b.id) || won.includes(b.id), until: ((a.pending || []).map(p => p.id === b.id ? Date.parse(p.until) : 0).find(u => u > now)) || 0 })) }; },
    // where the online saving goes, for the account that has it (nuage.js)
    cloud(){ const u = user(); return u && can('cloud') ? { id: String(u.id), projects: ACCT.projects, files: ACCT.cloud } : null; },
    account(){ v2Buy = null; acctOpen(); }, plans(why, from){ v2Buy = null; if (why) lockOpen(why, why); else apGo('pro', { from: from || 'menu' }); }, help(){ helpOpen(true); },
    change(f){ if (ACCT) ACCT.onChange(() => setTimeout(f, 0)); document.addEventListener('stalak:plans', f); window.addEventListener('stalak:purchase', () => setTimeout(f, 0)); },
    /* the 1 euro week: its amounts come from Paddle, or nothing (never a guessed amount next to a payment button) */
    offer(){ if (ACCT && !acctPaid()) of1Fetch(); const p = of1Here(); return p ? { today: p.today, then: p.then, fine: of1Fine() } : null; },
    offerEv(kind, where){ of1Ev(kind, where); }, buy(why){ if (of1Here()) offer1Go(); else lockOpen(why || 'nowm'); },
    pay: v2Pay,
    // month, year, ym: what a month costs when the year is paid, free: how many months that saves, off: the same, out of a hundred
    price(p, n){ const a = plAmounts(p || 'pro'); return n === 'free' ? plMonths(a) : n === 'off' ? (a.m > 0 && a.y > 0 ? Math.round((1 - a.y / (12 * a.m)) * 100) : 0) : n === 'ym' ? plMoney(a.y / 12, a.cur) : n === 'year' ? plMoney(a.y, a.cur) : plMoney(a.m, a.cur); },
    /* ---- after the export ---- */
    video(){ return lastBlob ? { blob: lastBlob, name: lastName, wm: !!S.lastWm } : null; },
    use(blob, name, wm){ lastBlob = blob; lastName = name; S.lastWm = !!wm; S.lastDemo = false; },
    // several videos in one file, for a computer: { name, blob } for each
    async zip(l){ const out = []; for (const x of l){ const u = new Uint8Array(await x.blob.arrayBuffer()); out.push({ name: x.name, blob: x.blob, size: u.length, crc: crc32(u) }); } return makeZip(out); },
    // is TikTok's own page open to this person? (it is not while TikTok checks the app: the share sheet is used instead)
    get ttk(){ const k = window.StalakTikTok; return !!(k && k.publishOpen && k.offered); },
    tiktok(){ const k = window.StalakTikTok; if (!k || !k.publishOpen || !k.offered) return false; k.publishOpen(); return true; },
    /* ---- the counters: the same names as the V1, so that the two can be compared ---- */
    ev, step(n, x){ if (sent.has(n)) return; sent.add(n); if (n === 'step_preview'){ const s = performance.now() / 1000; x = { cat: s < 30 ? 's30' : s < 60 ? 's60' : s < 120 ? 's120' : s < 300 ? 's300' : 'slong', ms: Math.round(s * 1000) }; } ev(n, x); },
    diag: x => diag(x), log: () => DIAG.slice(), t: (k, v) => _t(k, v),
    lang(l){ if (!l || l === LANG) return LANG; LANG = l; store.set('stalak:lang', l); applyLang(); },
  };
})();
