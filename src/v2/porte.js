/* ---------- the door of the V2 (src/v2/porte.js; put here by src/v2/porte.py, only in the copy of this program that the V2 loads) ----------
   The V2 listens to the song, films, places the takes and cuts by itself (src/v2/app.js). Through this door it uses what is already here and proven:
   the export (memory, retries, a page left in the middle…), the filters, the lyrics, the watermark, the account, the payment, TikTok, the counters. */
var v2Job, v2Hear;   // (var: read by lines above before this one has run) the export under way; what the V2 answers
function v2Do(k){ try { return !!(v2Hear && v2Hear[k] && v2Hear[k]()); } catch(e){ return false; } }
const v2Takes = new Map();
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
  /* the export: one job at a time. job = { list: [{ cuts, need, draw }], on(p), quiet (not counted: the next ones of a pack) }. Gives { ok, blob, name, wm, cat } once it is over, retries included */
  async function run(job){
    if (S.exporting || v2Job) return { ok: false, cat: 'busy' };
    v2Job = job; job.cat = null; S.cuts = job.list[0].cuts.map(c => ({ t0: c.a, t1: c.b, take: v2Takes.get(c.k) })); S.version = (S.version || 0) + 1;
    const over = new Promise(r => { endOf = r; });
    job.end = (made, retry) => { if (endOf && (made || !retry)) endOf({ ok: made }); };
    // refused before it began, or a second go that never starts: the V2 is told, it never waits for nothing
    let idle = 0; const look = setInterval(() => { if (S.exporting || S.resumeF || exportGate) idle = 0; else if (++idle > 6) endOf({ ok: false }); }, 500);
    exportOne().catch(e => { diag('V2 : ' + (e && e.message || e)); });
    const r = await over, cat = job.cat; clearInterval(look); v2Job = null; endOf = null;
    return r.ok ? { ok: true, blob: lastBlob, name: lastName, wm: !!S.lastWm } : { ok: false, cat: r.cat || cat || (S.cancel ? 'cancel' : 'refused') };
  }
  return {
    hear(o){ v2Hear = o; },
    /* ---- the song, as the V2 has listened to it: nothing is analysed a second time ---- */
    song(s){
      if (S.song && S.song.buffer === s.buf) return; stop(true);
      S.song = { name: s.name, demo: !!s.demo, buffer: s.buf, duration: s.buf.duration, on: s.an.on, rms: s.an.rms, bands: s.an.bands, beats: s.beats.slice(), down: s.down || 0, bpm: s.bpm, lyr: s.raw || null };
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
    words: { get lines(){ return S.lyrics.lines; }, ed: () => window.StalakM.ed, none(){ S.lyrics.mode = 'none'; },
      set(i, text){ const l = S.lyrics.lines[i]; if (!l) return; l.text = String(text); delete l.wo; saveLyrics(); }, shift(i, d){ const l = S.lyrics.lines[i]; if (!l || l.t == null) return; l.t = Math.max(0, l.t + d); l.chk = false; saveLyrics(); },
      // no voice was heard to lay them on: one after the other over the part
      even(text){ const l = parseLyrics(text), d = (S.segEnd - S.segStart) / Math.max(1, l.length); l.forEach((x, i) => { x.t = S.segStart + i * d; }); S.lyrics.lines = l; S.lyrics.mode = 'paste'; saveLyrics(); },
      // the first words of the part, for the little film of the offer
      some(){ const w = S.lyrics.mode === 'none' ? [] : timedLines().filter(l => l.end > S.segStart && l.t < S.segEnd).flatMap(l => l.text.split(/\s+/)).filter(Boolean).slice(0, 8); return w.length ? w : null; },
      keep: () => ({ mode: S.lyrics.mode, lines: S.lyrics.lines.map(l => Object.assign({}, l)) }), put(o){ S.lyrics.mode = o ? o.mode : 'none'; S.lyrics.lines = o ? o.lines.map(l => Object.assign({}, l)) : []; } },
    /* ---- the account and the plans ---- */
    can: f => can(f), get user(){ return user() || null; }, get paid(){ return !!ACCT && acctPaid(); }, plan: () => acctPlan(), me: () => ACCT ? ACCT.me() : Promise.resolve(null), get checkout(){ return !!(ACCT && ACCT.checkoutOpen); },
    account(){ acctOpen(); }, plans(why, from){ if (why) lockOpen(why, why); else apGo('pro', { from: from || 'menu' }); }, gallery(){ apGo('gallery'); }, help(){ helpOpen(true); },
    change(f){ if (ACCT) ACCT.onChange(() => setTimeout(f, 0)); document.addEventListener('stalak:plans', f); window.addEventListener('stalak:purchase', () => setTimeout(f, 0)); },
    /* the 1 euro week: its amounts come from Paddle, or nothing (never a guessed amount next to a payment button) */
    offer(){ if (ACCT && !acctPaid()) of1Fetch(); const p = of1Here(); return p ? { today: p.today, then: p.then, fine: of1Fine() } : null; },
    offerEv(kind, where){ of1Ev(kind, where); }, buy(why){ if (of1Here()) offer1Go(); else lockOpen(why || 'nowm'); },
    price(p, n){ const a = plAmounts(p || 'pro'); return n === 'year' ? plMoney(a.y, a.cur) : plMoney(a.m, a.cur); },
    /* ---- after the export ---- */
    video(){ return lastBlob ? { blob: lastBlob, name: lastName, wm: !!S.lastWm } : null; },
    use(blob, name, wm){ lastBlob = blob; lastName = name; S.lastWm = !!wm; S.lastDemo = false; },
    // several videos in one file, for a computer: { name, blob } for each
    async zip(l){ const out = []; for (const x of l){ const u = new Uint8Array(await x.blob.arrayBuffer()); out.push({ name: x.name, blob: x.blob, size: u.length, crc: crc32(u) }); } return makeZip(out); },
    tiktok(){ const k = window.StalakTikTok; if (!k || !k.publishOpen) return false; k.publishOpen(); return true; },
    /* ---- the counters: the same names as the V1, so that the two can be compared ---- */
    ev, step(n, x){ if (sent.has(n)) return; sent.add(n); if (n === 'step_preview'){ const s = performance.now() / 1000; x = { cat: s < 30 ? 's30' : s < 60 ? 's60' : s < 120 ? 's120' : s < 300 ? 's300' : 'slong', ms: Math.round(s * 1000) }; } ev(n, x); },
    diag: x => diag(x), log: () => DIAG.slice(), t: (k, v) => _t(k, v),
    lang(l){ if (l === LANG) return; LANG = l; store.set('stalak:lang', l); applyLang(); },
  };
})();
