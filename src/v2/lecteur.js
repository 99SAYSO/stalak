/* The player of the edit. The owner, 29/12: « la vidéo, elle saccade grave quand on met des effets […] faut pas qu'il y ait des bugs au moment du montage ».
   Before, one <video> per take ran under the page and had to be caught up at every cut and every effect: that is what stuttered.
   Now every picture is made ahead of time, half a second before it is needed, straight from the file of the take. The song is the only clock: it never
   waits, and at each moment the page only has to show a picture that is already there. The effects are part of these pictures.
   - Reader   one take, picture by picture (as FrameSource in the app): goes on, jumps, or gets ready for the next place where it is seen
   - program  what each picture of the part is made of, worked out once from the edit (montage.js)
   - Film     makes the pictures in order, a little ahead of the one on screen
   - draw     puts a picture on a canvas: the free version, or the Pro one with its effects */
window.Lecteur = (() => {
'use strict';
const FPS = 30, W = 576, H = 1024, SMALL = matchMedia('(pointer:coarse)').matches, AHEAD = SMALL ? 15 : 20, FIRST = 8, DEPTH = SMALL ? 5 : 7;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stat = { made: 0, late: 0, skip: 0, fail: 0 };

/* ---------------- a take ---------------- */
// the file of a take, opened once: its pictures (still compressed), and where the decoder can start. null when this phone cannot read it picture by picture
const files = new Map();
// file: the video itself when the page has it (one of the phone's own), else it is found again through its address
function open(url, file){ if (!files.has(url)) files.set(url, look(url, file).catch(e => { console.warn('take', e && e.message); return null; })); return files.get(url); }
// its pictures cannot be used here after all: the page's own player will show it
const forget = url => files.set(url, Promise.resolve(null));
/* A clip cut on the phone (Photos, QuickTime) still holds, hidden, what was filmed before the cut: only a short list in the file says so, and without it the lips would be
   late by as much. wait: seconds before the track starts, from: where it then starts in what was filmed, len: how long it lasts */
const start = (track, movie) => { let wait = 0; for (const e of track && track.edits || []){ const len = e.segment_duration / movie; if (e.media_time >= 0) return { wait, from: e.media_time / track.timescale, len }; wait += len; } return null; };
const shown = async file => { const x = await window.Engine.readIndex(file); return x && start(x.info.videoTracks[0], x.info.timescale); };
async function look(url, file){ if (!window.VideoDecoder) return null; for (let i = 0; i < 60 && !window.MP4Box; i++) await new Promise(r => setTimeout(r, 100));
  const E = window.Engine, b = file || await (await fetch(url)).blob(), r = await E.indexedSpec(b) || await E.fullSpec(b); if (!r) return null;
  if (!await VideoDecoder.isConfigSupported(r.config).then(x => x.supported, () => false)) return null;
  const s = r.samples, ts = s[0].timescale, on = r.file && await shown(b).catch(() => null); let max = 0, min = r.minCts; for (const x of s) max = Math.max(max, x.cts); if (on && on.from * ts < max) min = Math.round((on.from - on.wait) * ts); else if (on) on.len = 0; const keys = []; s.forEach((x, i) => { if (x.is_sync) keys.push(i); }); if (!keys.length) keys.push(0);
  if (r.file) pieces(b, s);
  return { samples: s, config: r.config, min, keys, keyTs: keys.map(i => (s[i].cts - min) * 1e6 / ts), fps: clamp(r.fps || 30, 5, 240), end: on && on.len ? Math.min((max - min) / ts, on.wait + on.len - 1 / clamp(r.fps || 30, 5, 240)) : (max - min) / ts, w: r.vW, h: r.vH, rot: r.rot || 0, straight: false, back: Math.max(0, Math.round((min - r.minCts) * 1e6 / ts)) }; }

/* A whole song filmed in 4K weighs more than what a phone can hold: only the index of the file is read at first, and the pictures' bytes are read by pieces of
   about a second, just before they are needed. The ones used longest ago are let go of first */
const MEM = SMALL ? 9e7 : 28e7, kept = new Set(); let held = 0, tick = 0;
function pieces(file, s){ let p = null; s.forEach((x, i) => { const lo = x.offset, hi = x.offset + x.size; if (!p || i - p.i >= 45 || Math.max(p.hi, hi) - Math.min(p.lo, lo) > 12e6) p = { file, s, i, n: 0, lo, hi, on: null, at: 0 }; p.n++; p.lo = Math.min(p.lo, lo); p.hi = Math.max(p.hi, hi); x.p = p; }); }
const drop = p => { held -= p.hi - p.lo; kept.delete(p); p.on = null; for (let i = p.i; i < p.i + p.n; i++) p.s[i].data = null; };
function load(p){ return p.on = p.on || window.Engine.withTimeout(p.file.slice(p.lo, p.hi).arrayBuffer(), 20000, 'file').then(b => { const u = new Uint8Array(b); if (u.length < p.hi - p.lo) throw new Error('file cut short');
    for (let i = p.i; i < p.i + p.n; i++){ const x = p.s[i]; x.data = u.subarray(x.offset - p.lo, x.offset - p.lo + x.size); } p.at = ++tick; held += u.length; kept.add(p);
    if (held > MEM) for (const o of [...kept].sort((a, b) => a.at - b.at)){ if (o === p || held <= MEM * .8) break; drop(o); } }).catch(e => { p.on = null; throw e; }); }

class Reader {
  constructor(sp){ this.sp = sp; this.q = []; this.d = null; this.next = 0; this.fed = -Infinity; this.w = []; this.io = null; this.err = null; this.out = 0; this.to = null; this.on = false; this.lastUs = null; this.run = 0; this.tries = 0; }
  ts(x){ return (x.cts - this.sp.min) * 1e6 / x.timescale; }
  key(us){ const K = this.sp.keyTs; let lo = 0, hi = K.length - 1; if (us < K[0]) return 0; while (lo < hi){ const m = (lo + hi + 1) >> 1; if (K[m] <= us) lo = m; else hi = m - 1; } return lo; }
  // back: the pictures hidden before the start are decoded too (the next ones are made from them). Safari's decoder loses pictures whose time is under zero: it gets later times
  make(){ const back = this.sp.back, d = this.d = new VideoDecoder({
      // the pictures are kept in time order, whatever order they come out in
      output: f => { if (d !== this.d || !this.on) return f.close(); this.out++; if (back){ const o = f; f = new VideoFrame(o, { timestamp: o.timestamp - back }); o.close(); } if (this.to != null && f.timestamp < this.to) f.close(); else { const q = this.q; let i = q.length; while (i > 0 && q[i - 1].timestamp > f.timestamp) i--; q.splice(i, 0, f); } this.feed(); this.wake(); },
      error: e => { if (d === this.d){ this.err = e; this.wake(); } } }); d.configure(this.sp.config); }
  wake(){ const w = this.w; this.w = []; for (const f of w) f(); }
  wait(){ return new Promise(r => { this.w.push(r); setTimeout(r, 30); }); }
  shut(){ const d = this.d; this.d = null; if (d) try { d.close(); } catch(e){} }
  empty(){ for (const f of this.q) f.close(); this.q.length = 0; }
  // starts again from the key picture before us
  reset(us){ this.empty(); this.to = null; this.io = null; this.err = null; this.run++; this.flushed = this.done = false; this.lastUs = null;
    if (this.d && this.d.state === 'configured') try { this.d.reset(); this.d.configure(this.sp.config); } catch(e){ this.shut(); this.make(); } else { this.shut(); this.make(); }
    // pictures written after a key picture but shown before it cannot be decoded from there (an iPhone's own videos): they are left out
    const k = this.sp.straight ? 0 : this.sp.keys[this.key(us)]; this.next = k; this.fed = -Infinity; this.lead = this.sp.samples[k].cts; this.on = true; }
  // can the decoder simply go on to us, or is it cheaper to start again?
  can(us){ const q = this.q, half = .5e6 / this.sp.fps; if (!this.on || !this.d || this.err || this.to != null && us < this.to) return false; if (q.length ? us < q[0].timestamp - half : us < this.fed - 2e6) return false; return this.sp.straight || this.sp.keys[this.key(us)] < this.next + 4; }
  feed(){ const s = this.sp.samples, q = this.q, d = this.d; if (!d || d.state !== 'configured' || this.err) return;
    while (this.next < s.length && d.decodeQueueSize + q.length < DEPTH){ const x = s[this.next], p = x.p; if (!x.data){ this.fetch(p); return; } if (p){ p.at = ++tick; const z = s[p.i + p.n]; if (z && !z.p.on) load(z.p).catch(() => {}); } this.next++; if (x.cts < this.lead) continue; const t = this.ts(x); try { d.decode(new EncodedVideoChunk({ type: x.is_sync ? 'key' : 'delta', timestamp: t + this.sp.back, duration: x.duration * 1e6 / x.timescale, data: x.data })); } catch(e){ this.err = e; return; } this.fed = Math.max(this.fed, t); } }
  // the bytes of the next pictures are not there yet: it goes on by itself once they are
  fetch(p){ if (this.io === p) return; this.io = p; const end = e => { if (this.io !== p) return; this.io = null; if (e) this.err = e; this.feed(); this.wake(); }; load(p).then(() => end(), end); }
  // waits until the pictures needed are out of the decoder. enough(): are they there? tidy(): lets go of those of before
  async until(us, tidy, enough){ if (!this.can(us)) this.reset(us); const q = this.q;
    for (let idle = 0, seen = this.out; ; ){
      if (this.err){ if (++this.tries > 3) throw this.err; if (this.tries === 2) this.sp.straight = true; await new Promise(r => setTimeout(r, 20)); this.shut(); this.reset(us); continue; }
      if (this.out !== seen || this.io){ seen = this.out; idle = 0; } else if (++idle > 200) throw new Error('the decoder no longer answers');
      tidy(); this.feed(); if (enough() || this.done) break;
      if (this.next >= this.sp.samples.length && !this.flushed){ this.flushed = true; const run = this.run, end = () => { if (run === this.run){ this.done = true; this.wake(); } }; this.d.flush().then(end, end); }
      await this.wait(); }
    this.tries = 0; return q; }
  /* the picture shown at t (seconds). Smoothness: a take filmed at about 30 pictures a second, whose times are a little uneven, gives its very next picture
     when it is asked for the next one of the video, as long as it stays within one picture of the right time */
  async frameAt(t){ const us = t * 1e6, fps = this.sp.fps, half = .5e6 / fps, fd = 1e6 / fps, q = this.q, seq = this.lastUs != null && Math.abs(us - this.lastUs - 1e6 / FPS) < 2000 && fps > FPS * .94 && fps < FPS * 1.06, after = seq ? this.lastTs : -Infinity, lp = seq ? this.last : null;
    await this.until(us, () => { while (q.length >= 2 && q[1].timestamp <= us + half && (!seq || q[0] === lp || q[0].timestamp < after || q[0].timestamp < us - fd)) q.shift().close(); }, () => q.length && q[q.length - 1].timestamp >= us + half);
    if (!q.length){ this.lastUs = null; return null; } let pick = q[0]; for (const f of q){ if (f.timestamp <= us + half) pick = f; else break; }
    if (seq){ const i = lp ? q.indexOf(lp) : -1, nx = i >= 0 ? q[i + 1] : q.find(f => f.timestamp > after); if (nx && Math.abs(nx.timestamp - us) <= fd) pick = nx; } this.lastUs = us; this.lastTs = pick.timestamp; this.last = pick; return pick; }
  // the two pictures around t, for a slow motion. b: null at the very end of the take
  async pair(t){ const us = t * 1e6, q = this.q; this.lastUs = null; await this.until(us, () => { while (q.length >= 2 && q[1].timestamp <= us) q.shift().close(); }, () => q.length >= 2 && q[q.length - 1].timestamp > us); return q.length ? { a: q[0], b: q[1] || null } : null; }
  // off screen until t: gets there now, so that the picture is ready when its turn comes
  aim(t){ const us = t * 1e6; if (!this.can(us)) this.reset(us); const to = this.to = us - 1.5e6 / this.sp.fps, q = this.q; while (q.length && q[0].timestamp < to) q.shift().close(); this.lastUs = null; this.feed(); }
  // not seen for a while: nothing is kept
  rest(){ if (!this.d) return; this.io = null; this.run++; this.on = false; this.empty(); this.shut(); this.lastUs = null; }
  close(){ this.rest(); }
}
// a picture of a take as it fills the frame: upright, the right way round, a little above the middle
function paint(g, f, w, h, sp, mir){ const turned = sp.rot % 180 !== 0, vw = turned ? sp.h : sp.w, vh = turned ? sp.w : sp.h, k = Math.max(w / vw, h / vh); g.save(); if (mir){ g.translate(w, 0); g.scale(-1, 1); } g.translate((w - vw * k) / 2, (h - vh * k) * .22); g.scale(k, k);
  if (sp.rot === 90){ g.translate(vw, 0); g.rotate(Math.PI / 2); } else if (sp.rot === 180){ g.translate(vw, vh); g.rotate(Math.PI); } else if (sp.rot === 270){ g.translate(0, vh); g.rotate(-Math.PI / 2); } g.drawImage(f, 0, 0, sp.w, sp.h); g.restore(); }

/* ---------------- the pictures of the part ---------------- */
/* what each picture is made of. K: the take on screen, X: the effect, V: how white, use[v]: the next picture where this reader is needed (one reader for each take, and one
   more for each slow motion: the same take is then read at two places at once) */
function program(P, takes){ const L = P.L, N = Math.max(1, Math.ceil(L * FPS - .02)), K = new Uint8Array(N), X = new Array(N).fill(null), V = new Float32Array(N), slow = P.fx.filter(e => Montage.SPEED[e.type]), n = takes.length, use = Array.from({ length: n + slow.length }, () => new Int32Array(N).fill(-1)); let back = 0;
  const time = i => Math.min(L - 1e-3, (i + .5) / FPS); for (let i = 0; i < N; i++){ const o = Montage.at(P, time(i)); K[i] = o.k; X[i] = o.fx; V[i] = o.white; use[o.k][i] = i; if (o.fx){ if (o.fx.k != null) use[o.fx.k][i] = i; if (o.fx.slow) use[n + slow.indexOf(o.fx.slow)][i] = i; if (o.fx.back) back = Math.max(back, Math.round(o.fx.back * FPS)); } }
  for (const u of use) for (let i = N - 2; i >= 0; i--) if (u[i] < 0) u[i] = u[i + 1];
  // the next picture (turns included) where reader v is needed, from m on
  const next = (v, m) => { const i = m % N, u = use[v]; return u[i] >= 0 ? m - i + u[i] : u[0] >= 0 ? m - i + N + u[0] : Infinity; };
  return { P, L, N, K, X, V, n, slow, ways: ways(P, takes), sty: looks(P, takes), next, back, time }; }
/* a video that has been made, played back as it is (one file, one decoder): what was saved is what is seen, and nothing of the edit is made again.
   sp: the file, opened (once). L: seconds. shape: [w, h] */
const whole = (sp, L, [w, h]) => ({ takes: [{ id: 'made', sp, mir: false, at: p => p - .5 / FPS }], P: { L, cuts: [{ a: 0, b: L, k: 0 }], fx: [], made: true, h: Math.round(W * h / w / 2) * 2 } });
// the slow motions: which take, between which seconds of it
const ways = (P, takes) => P.fx.filter(e => Montage.SPEED[e.type]).map(e => { const T = takes[e.k], a = T.at(e.w0 + 1e-4), len = e.t - e.w0; return { e, T, a, b: a + Montage.slowT(e.type, len, len), key: [T.id, +!!T.mir, e.type, a.toFixed(3), len.toFixed(3)].join('|') }; });

// the styles: which take, between which seconds of it, and what finds out who is there (styles.js)
const looks = (P, takes) => P.fx.filter(e => e.style && !e.wait).map(e => { const T = takes[e.k], a = T.at(Montage.onFrame(e.w0)), len = e.t - e.w0; return { e, T, a, b: a + len, key: keyOf(e, T, a, len) }; });
const keyOf = (e, T, a, len) => [T.id, +!!T.mir, 'style' + Styles.needs(e.type), a.toFixed(3), len.toFixed(3)].join('|');
const readyLook = (s, go, w = W, h = H, key = s.key) => Styles.ready(key, { type: s.e ? s.e.type : 'petit', reader: () => new Reader(s.T.sp), a: s.a, b: s.b, w, h, paint: (g, f, w, h) => paint(g, f, w, h, s.T.sp, s.T.mir), go, ask: Faces.ask });
const readyLooks = (l, go) => Promise.all(l.map(s => { Styles.tune(s.e.type); return readyLook(s, go); }));

const pool = []; let away = false;   // away: the player is put away, its pictures are given back to the phone
function canvas(h = H){ away = false; const c = pool.pop() || document.createElement('canvas'); if (c.width !== W || c.height !== h){ c.width = W; c.height = h; } c.g = c.g || c.getContext('2d', { alpha: false }); return c; }
const gone = c => { c.width = c.height = 1; }, free = s => { for (const c of [s.a, s.b]) if (c) if (away || pool.length >= 48) gone(c); else pool.push(c); s.a = s.b = s.o = null; };

const hands = new Map();   // the readers, shared by a film and the next one: `take|v`
class Film {
  /* takes: [{ id, sp, mir, at(p): seconds in its file at the moment p of the part }]. P: the edit. from: where it starts, in seconds of the part. last: the film before it, which stops making pictures */
  constructor(takes, P, from, last){ this.takes = takes; this.pr = program(P, takes); this.slots = new Map(); this.turn = 0; this.m0 = clamp(Math.floor(from * FPS + 1e-6), 0, this.pr.N - 1); this.made = this.head = this.m0 - 1; this.alive = true; this.aimed = []; this.firstSlow = new Map(); this.w = []; this.ready = new Promise(r => { this.go = r; }); this.over = this.run(last); }
  hand(v){ const pr = this.pr, sp = v < pr.n ? this.takes[v].sp : pr.ways[v - pr.n].T.sp, id = v < pr.n ? 't' + v : 's' + (v - pr.n); let r = hands.get(id); if (r && r.sp !== sp){ r.close(); r = null; } if (!r) hands.set(id, r = new Reader(sp)); return r; }
  wake(){ const w = this.w; this.w = []; for (const f of w) f(); }
  nap(){ return new Promise(r => { this.w.push(r); setTimeout(r, 120); }); }
  stop(){ this.alive = false; this.wake(); this.go(false); return this.over; }
  // the edit changes under way (an effect turned off, another format): the pictures already made are shown, the next ones follow the new one
  change(P){ if (this.pr.P.made) return; this.pr = program(P, this.takes); this.aimed = []; this.firstSlow.clear(); this.slows(); }
  // is this style shown this time? From its first picture, or not at all
  styleOn(m, i, x){ const pr = this.pr, j = pr.sty.findIndex(s => s.e === x.style), id = 's' + j + '|' + Math.floor(m / pr.N); if (j < 0) return null; if (!this.firstSlow.has(id)) this.firstSlow.set(id, (i === 0 || !pr.X[i - 1] || pr.X[i - 1].style !== x.style) && Styles.has(pr.sty[j].key)); return this.firstSlow.get(id) ? pr.sty[j] : null; }
  // the movements of the slow motions, measured ahead of time
  slows(){ const on = () => this.alive && !this.closed, [w, h] = [W, H]; readyLooks(this.pr.sty, on); return Promise.all(this.pr.ways.map(s => Ralenti.ready(s.key, { reader: () => new Reader(s.T.sp), a: s.a, b: s.b, w, h, paint: (g, f, w, h) => paint(g, f, w, h, s.T.sp, s.T.mir), go: on }))); }
  async run(last){ if (last) await last.stop(); let t0 = performance.now();
    try { while (this.alive){ let m = this.made + 1; if (m > this.head + AHEAD){ await this.nap(); t0 = performance.now(); continue; }
        // too late for this one: straight to the pictures still to come, never a wrong one
        if (this.head >= this.m0 && m <= this.head){ stat.skip += this.head + 2 - m; m = this.head + 2; } await this.make(m); if (!this.alive) break; if (this.made - this.m0 >= FIRST - 1) this.go(true);
        if (performance.now() - t0 > 7){ await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } } }
    catch(e){ if (!this.alive) return this.go(false);   // (put away while it was waiting for a picture: nothing has failed)
      stat.fail++; console.warn('film', e && e.message); this.err = e; this.alive = false; this.go(false); if (Lecteur.onfail) Lecteur.onfail(e, !!this.pr.P.made); } }
  async make(m){ const pr = this.pr, h = pr.P.h || H, i = m % pr.N, p = pr.time(i), k = pr.K[i], x = pr.X[i], T = this.takes[k], f = await this.hand(k).frameAt(clamp(T.at(p), 0, T.sp.end)); if (!this.alive) return;
    const s = { m, p, k, a: canvas(h), b: null, o: null, n: 0, fy: 0, w: pr.V[i], made: !!pr.P.made, fx: x, us: f ? f.timestamp : -1 }; if (s.w > 0 && !this.slowOn(m, i, x)) s.w = 0; if (f) paint(s.a.g, f, W, h, T.sp, T.mir);
    if (x){ if (x.k != null){ const C = this.takes[x.k], c = await this.hand(x.k).frameAt(clamp(C.at(p), 0, C.sp.end)); if (c && this.alive){ s.b = canvas(); paint(s.b.g, c, W, H, C.sp, C.mir); s.ub = c.timestamp; } }
      else if (x.back) s.o = this.slots.get(m - Math.round(x.back * FPS)) || null;
      else if (x.bands){ s.n = x.bands; s.fy = x.fy; }
      else if (x.style){ const y = f && this.styleOn(m, i, x), c = y && Styles.at(y.key, x.style.type, s.a, x.at, y.b - y.a, W, H); if (c){ s.b = canvas(); s.b.g.drawImage(c, 0, 0, W, H); } }
      // a slow motion is there from its first picture, or not this time
      else if (x.slow){ const j = pr.slow.indexOf(x.slow), way = pr.ways[j];
        if (this.slowOn(m, i, x)){ const t = way.a + x.at - x.slow.w0, two = await this.hand(pr.n + j).pair(clamp(t, 0, T.sp.end)), c = this.alive && Ralenti.at(way.key, t * 1e6, two, (g, f, w, h) => paint(g, f, w, h, T.sp, T.mir)); if (c){ s.b = canvas(); s.b.g.drawImage(c, 0, 0, W, H); s.ub = t * 1e6; } } } }
    if (!this.alive){ free(s); return; } this.slots.set(m, s); this.made = m; stat.made++; this.aims(m, pr); }
  // is the slow motion of this moment (or the one that has just ended, for its flash) shown this time?
  slowOn(m, i, x){ const pr = this.pr, p = pr.time(i), j = x && x.slow ? pr.slow.indexOf(x.slow) : pr.slow.findIndex(e => p >= e.t - 1e-4 && p < e.t + .6), id = j + '|' + Math.floor(m / pr.N); if (j < 0) return false;
    if (x && x.slow && !this.firstSlow.has(id)) this.firstSlow.set(id, (i === 0 || !pr.X[i - 1] || pr.X[i - 1].slow !== x.slow) && Ralenti.has(pr.ways[j].key)); return !!this.firstSlow.get(id); }
  // every other reader gets ready for the next picture where it is needed; the ones not needed for long let go of everything
  aims(m, pr){ for (let v = 0; v < pr.n + pr.slow.length; v++){ const nm = pr.next(v, m + 1), far = nm - m; if (far <= 1){ this.aimed[v] = nm; continue; } if (far > 150){ const r = hands.get(v < pr.n ? 't' + v : 's' + (v - pr.n)); if (r) r.rest(); this.aimed[v] = null; continue; }
      if (this.aimed[v] === nm || far > 80) continue; if (v >= pr.n && !Ralenti.has(pr.ways[v - pr.n].key)) continue; this.aimed[v] = nm; const p = pr.time(nm % pr.N), e = v < pr.n ? null : pr.slow[v - pr.n], T = e ? pr.ways[v - pr.n].T : this.takes[v]; this.hand(v).aim(clamp(e ? pr.ways[v - pr.n].a : T.at(p), 0, T.sp.end)); } }
  // the picture of a moment. x: seconds since the start of the part, the turns of the song included
  see(x){ const pr = this.pr, q = Math.max(0, Math.floor(x / pr.L + 1e-9)), m = (this.turn + q) * pr.N + clamp(Math.floor((x - q * pr.L) * FPS + 1e-6), 0, pr.N - 1); if (m > this.head){ this.head = m; this.wake(); }
    let s = this.slots.get(m); if (!s){ if (m !== this.lateAt){ this.lateAt = m; stat.late++; } for (let j = m - 1; j > m - 40 && !s; j--) s = this.slots.get(j); }
    const keep = Math.min(m, s ? s.m : m) - pr.back - 1; for (const [j, o] of this.slots){ if (j >= keep) break; this.slots.delete(j); free(o); } return s || null; }
  // the song stops here, and will start again from the same place
  hold(x){ this.turn += Math.max(0, Math.floor(x / this.pr.L + 1e-9)); }
  close(){ this.closed = true; return this.stop().then(() => { for (const s of this.slots.values()) free(s); this.slots.clear(); }); }
}

/* puts a moment on a canvas, filled and never stretched. pro: with its effects */
function draw(g, w, h, s, pro){ if (!s || !s.a) return; const im = pro && (s.b || s.o && s.o.a) || s.a, iw = im.width, ih = im.height;
  if (pro && s.n){ const bh = h / s.n, sh = iw * bh / w, y = Montage.band(sh / ih, s.fy) * ih; for (let j = 0; j < s.n; j++){ const y0 = Math.round(j * bh), y1 = Math.round((j + 1) * bh); g.drawImage(im, 0, y, iw, sh, 0, y0, w, y1 - y0); } }
  else { const k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.drawImage(im, (iw - sw) / 2, (ih - sh) * .22, sw, sh, 0, 0, w, h); }
  if (pro && s.w > 0){ g.fillStyle = `rgba(255,255,255,${s.w.toFixed(3)})`; g.fillRect(0, 0, w, h); } }

/* ---------------- where the faces are (the repeated shot never cuts one) ---------------- */
// rows: one line every 0.2 s of the take, [x, y, w, h, score] in parts of the picture, null when nobody is seen, undefined when it was not looked at yet
const Faces = (() => { let wk = null, id = 0, idle = 0; const asks = new Map(), rows = new Map();
  const send = (m, tr) => new Promise((ok, no) => { const i = ++id; asks.set(i, { ok, no }); wk.postMessage(Object.assign({ id: i }, m), tr || []); }), ask = async (m, tr) => { await start(); return send(m, tr); };
  /* the worker and its models weigh more than all the pictures of the page: put away when nobody needs them, before an export above all (31/12: an iPhone closed the page
     during an export with five effects and a filter). It opens again by itself the next time it is asked something */
  function end(){ clearTimeout(idle); if (!wk || asks.size) return !wk; wk.terminate(); wk = null; return true; }
  const rest = () => { clearTimeout(idle); if (SMALL) idle = setTimeout(end, 30000); };
  function start(){ if (wk) return wk.up; wk = new Worker('visage.mjs', { type: 'module' }); wk.onmessage = e => { const a = asks.get(e.data.id); asks.delete(e.data.id); if (!asks.size) rest(); if (a) e.data.ok ? a.ok(e.data.r || null) : a.no(new Error(e.data.err)); }; wk.onerror = () => { for (const a of asks.values()) a.no(new Error('worker')); asks.clear(); }; return wk.up = send({ base: location.origin + '/vendor/voit-1' }); }
  async function find(T, a, b){ if (!rows.has(T.id)) rows.set(T.id, []); const l = rows.get(T.id), rd = new Reader(T.sp), c = document.createElement('canvas'); c.width = 288; c.height = 512; const g = c.getContext('2d');
    try { await start(); for (let i = Math.max(0, Math.floor(a / .2)); i <= Math.ceil(Math.min(b, T.sp.end) / .2); i++){ if (l[i] !== undefined) continue; const f = await rd.frameAt(Math.min(i * .2, T.sp.end)); if (!f) break; paint(g, f, 288, 512, T.sp, T.mir); const im = await createImageBitmap(c); const r = await ask({ img: im }, [im]); l[i] = r ? [r.x, r.y, r.w, r.h, r.sc] : null; } }
    catch(e){ console.warn('faces', e && e.message); for (let i = Math.max(0, Math.floor(a / .2)); i <= Math.ceil(b / .2); i++) if (l[i] === undefined) l[i] = null; } finally { rd.close(); } return l; }
  // for the styles: the same worker, a picture after the other
  // are two hands making a frame (what: hands), is the person well cut out (clean), between two moments of a take? One line every 0.2 s, as for the faces: true, false, undefined when nobody has looked; 0 when the film itself cuts to another shot just before (an already edited video): the cut-out of one would land on the other
  const saw = { hands: new Map(), clean: new Map() }; async function check(what, T, a, b){ const m = saw[what]; if (!m.has(T.id)) m.set(T.id, []); const l = m.get(T.id), rd = new Reader(T.sp), c = document.createElement('canvas'); c.width = 288; c.height = 512; const g = c.getContext('2d'), i1 = Math.ceil(Math.min(b, T.sp.end) / .2);
    const s = document.createElement('canvas'); s.width = 18; s.height = 32; const sg = s.getContext('2d', { willReadFrequently: true }); let was = null; const jump = f => { paint(sg, f, 18, 32, T.sp, T.mir); const d = sg.getImageData(0, 0, 18, 32).data; let n = 0; if (was) for (let k = 0; k < d.length; k += 4) n += Math.abs(d[k] + d[k + 1] + d[k + 2] - was[k] - was[k + 1] - was[k + 2]) / 3; was = d; return n / 576 > 35; };
    try { await start(); for (let i = Math.max(0, Math.floor(a / .2)); i <= i1; i++){ if (l[i] !== undefined){ was = null; continue; } let cut = false; for (const x of [i * .2 - .2, i * .2 - 2 / 15, i * .2 - 1 / 15]) if (x >= 0 && (x > i * .2 - .19 || !was)){ const f = await rd.frameAt(Math.min(x, T.sp.end)); if (f && jump(f)) cut = true; }
      const f = await rd.frameAt(Math.min(i * .2, T.sp.end)); if (!f) break; if (jump(f) || cut){ l[i] = 0; continue; } paint(g, f, 288, 512, T.sp, T.mir); const im = await createImageBitmap(c); l[i] = !!await ask({ img: im, [what]: true }, [im]); } }
    catch(e){ console.warn(what, e && e.message); } finally { rd.close(); for (let i = Math.max(0, Math.floor(a / .2)); i <= Math.ceil(b / .2); i++) if (l[i] === undefined) l[i] = false; } }
  return { rows, find, saw, check, end, ask }; })();

/* ---------------- what the page uses ---------------- */
let film = null, next = null;
const Lecteur = {
  FPS, W, H, keyOf, stat, whole, once: file => look(null, file), open, forget, start, Reader, Faces, draw, paint, canvas, onfail: null, get film(){ return film; },
  // gets a film ready from a place of the part, while the one on screen goes on with the pictures it has. true when it can start
  async cue(takes, P, from){ const last = next || film, f = next = new Film(takes, P, from, last); const ok = await f.ready; return next === f && ok ? f : null; },
  // the film got ready becomes the one on screen
  show(f){ if (f !== next && f !== film) return; const o = film; film = f; if (next === f) next = null; if (o && o !== f) o.close(); f.slows(); },
  // the slow motions of an edit, measured before it is shown
  // the look of a small picture of a take, for the buttons of the styles. a: seconds in the take
  look1(T, a, go){ const s = { T, a, b: Math.min(a + .4, T.sp.end), key: ['petit', T.id, +!!T.mir, a.toFixed(2)].join('|') }; return readyLook(s, go).then(ok => ok ? s.key : null); },
  // is this style ready in this edit?
  shown: (takes, P, type) => looks(P, takes).some(s => s.e.type === type && Styles.has(s.key)),
  // (go: as long as somebody still wants them)
  slows(takes, P, go = () => true){ return Promise.all([readyLooks(looks(P, takes), go), ...ways(P, takes).map(s => Ralenti.ready(s.key, { reader: () => new Reader(s.T.sp), a: s.a, b: s.b, w: W, h: H, paint: (g, f, w, h) => paint(g, f, w, h, s.T.sp, s.T.mir), go }))]); },
  close(){ for (const f of [film, next]) if (f) f.close(); film = next = null; for (const r of hands.values()) r.rest(); },
  /* before an export: all that the player and the looks keep for later is let go of. An iPhone closes a page that takes too much, without a word */
  async away(keep){ const l = [film, next].filter(Boolean).map(f => f.close()); film = next = null; await Promise.race([Promise.all(l), new Promise(r => setTimeout(r, 1500))]); for (const r of hands.values()) r.close(); hands.clear(); away = true; pool.splice(0).forEach(gone); for (const p of [...kept]) drop(p); Styles.rest(keep); Ralenti.rest(); for (let i = 0; i < 40 && !Faces.end(); i++) await new Promise(r => setTimeout(r, 50)); }
};
return Lecteur;
})();
