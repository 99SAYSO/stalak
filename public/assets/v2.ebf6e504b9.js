/* engine.js */
/* Maquette « la caméra, c'est l'accueil » (28/12/2026) : le vrai moteur de Stalak (rythme, synchro au son, fichier des prises),
   copié mot pour mot de src/app.js par un script. Ne pas corriger ici : corriger src/app.js. */
(function(){
'use strict';
const diag = () => {}, diagT = () => {}, sleep = ms => new Promise(r => setTimeout(r, ms));
let decCtx = null;
const FPS = 100, OUT_FPS = 30;
const AAC_FREQ = [96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350];
const AUDIO_CODEC = /^(mp4a|\.?mp3|mp3|opus|alac|ac-3|ec-3|lpcm|sowt|twos|ipcm|fpcm|flac)/i;
const sampleAt = (arr, x) => { const i = Math.floor(x); if (i<0 || i+1>=arr.length) return 0; const fr = x-i; return arr[i]*(1-fr) + arr[i+1]*fr; };
const pickW = (rnd, list) => { let x = rnd() * list.reduce((s,e)=>s+e[1],0); for (const e of list){ if ((x -= e[1]) <= 0) return e[0]; } return list[list.length-1][0]; };
const PACES = {
  pose:    { hold:.55, bar:[[[4],1]],                                           last:[[[4],.75],[[2,2],.25]] },
  normal:  { hold:.28, bar:[[[4],.72],[[2,2],.28]],                             last:[[[2,2],.5],[[4],.3],[[3,1],.2]] },
  nerveux: { hold:.08, bar:[[[2,2],.5],[[1,1,2],.2],[[2,1,1],.15],[[4],.15]],    last:[[[1,1,1,1],.4],[[2,1,1],.3],[[2,2],.3]] }
};
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(what + ' trop long')), ms))]);
const BAND_SAME = 0.21, BLACK_MIN = 0.3;
function decoder(){ return decCtx || (decCtx = new OfflineAudioContext(1, 1, 44100)); }
function decode(ab){ return new Promise((res, rej) => { try { const p = decoder().decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch(e){ rej(e); } }); }
/* The long calculations on a whole song (1.6 s in one go on a slow phone: the page froze, its decor and its buttons with it) are written as steps. whole() does them at a stretch,
   soft() lets the page draw and answer every 10 ms. The numbers are the same */
const whole = g => { for (;;){ const r = g.next(); if (r.done) return r.value; } };
const breathe = (() => { if (typeof MessageChannel === 'undefined') return () => sleep(0); const c = new MessageChannel(), q = []; c.port1.onmessage = () => { const f = q.shift(); f && f(); }; return () => new Promise(r => { q.push(r); c.port2.postMessage(0); }); })();
async function soft(g){ for (;;){ const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < 10); if (r.done) return r.value; await breathe(); } }
const toMono = buf => whole(monoSteps(buf)), analyse = (mono, sr) => whole(analyseSteps(mono, sr)), findBeats = (on, dur) => whole(beatSteps(on, dur)), align = (song, take) => whole(alignSteps(song, take));
function* monoSteps(buf){ const n = buf.length, c = buf.numberOfChannels, out = new Float32Array(n), add = (d, a, b) => { for (let i=a;i<b;i++) out[i] += d[i]/c; };
  if (c === 2){ const l = buf.getChannelData(0), r = buf.getChannelData(1), both = (a, b) => { for (let i=a;i<b;i++) out[i] = l[i]/2 + r[i]/2; }; for (let a=0;a<n;a+=131072){ both(a, Math.min(n, a+131072)); yield; } return out; }
  for (let ch=0; ch<c; ch++){ const d = buf.getChannelData(ch); for (let a=0;a<n;a+=65536){ add(d, a, Math.min(n, a+65536)); yield; } } return out; }
// later: the 8 bands, 60 % of the time, only say where an imported video goes when its waves have not: they are done if they are asked for
function* analyseSteps(mono, sr, later){
  const hop = Math.round(sr/FPS), N = Math.floor(mono.length/hop);
  const en = new Float32Array(N), rms = new Float32Array(N); let prev = 0;
  const loud = f => { let e=0, r=0; const a=f*hop; for (let i=a;i<a+hop;i++){ const x=mono[i], d=x-prev; prev=x; e+=d*d; r+=x*x; } en[f]=Math.log(1+1000*e/hop); rms[f]=Math.sqrt(r/hop); };
  for (let f=0; f<N; f++){ loud(f); if (f % 128 === 127) yield; }
  const on = new Float32Array(N); for (let f=1; f<N; f++) on[f] = Math.max(0, en[f]-en[f-1]);
  const w = 15, ps = new Float64Array(N+1); for (let f=0; f<N; f++) ps[f+1] = ps[f] + on[f];
  const out = new Float32Array(N);
  for (let f=0; f<N; f++){ const a=Math.max(0,f-w), b=Math.min(N,f+w+1); out[f] = Math.max(0, on[f] - (ps[b]-ps[a])/(b-a)); }
  let mx = 0; for (const v of rms) if (v>mx) mx=v; if (mx>0) for (let f=0; f<N; f++) rms[f] /= mx;
  if (!later) return { on: out, rms, bands: yield* bandSteps(mono, sr) };
  let bands = null; return { on: out, rms, get bands(){ return bands || (bands = whole(bandSteps(mono, sr))); }, ready: async () => { bands = bands || await soft(bandSteps(mono, sr)); } };
}
function fft(re, im){
  const n = re.length;
  for (let i=1, j=0; i<n; i++){ let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j){ let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len=2; len<=n; len<<=1){
    const ang = -2*Math.PI/len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
    for (let i=0; i<n; i+=len){ let cr = 1, ci = 0;
      for (let k=0; k<h; k++){ const p = i+k+h, ar = re[p]*cr - im[p]*ci, ai = re[p]*ci + im[p]*cr; re[p] = re[i+k]-ar; im[p] = im[i+k]-ai; re[i+k] += ar; im[i+k] += ai; const t = cr*wr - ci*wi; ci = cr*wi + ci*wr; cr = t; } }
  }
}
function* bandSteps(mono, sr){
  const D = Math.max(1, Math.round(sr / 11025)), r = sr / D, len = Math.floor(mono.length / D), x = new Float32Array(len);
  const less = (a, b) => { for (let i=a; i<b; i++){ let v = 0; for (let k=0; k<D; k++) v += mono[i*D+k]; x[i] = v / D; } };
  for (let a=0; a<len; a+=16384){ less(a, Math.min(len, a+16384)); yield; }
  const hop = r / FPS, n = 256, NB = 8, N = Math.floor(len / hop);
  const win = new Float32Array(n); for (let i=0; i<n; i++) win[i] = 0.5 - 0.5*Math.cos(2*Math.PI*i/n);
  const edges = []; for (let b=0; b<=NB; b++) edges.push(Math.max(2, Math.round(n * 90 * Math.pow(5000/90, b/NB) / r)));
  const re = new Float32Array(n), im = new Float32Array(n), le = new Float32Array(N*NB);
  const one = f => {
    const c = Math.round(f*hop) - n/2;
    for (let i=0; i<n; i++){ const j = c + i; re[i] = (j >= 0 && j < len ? x[j] : 0) * win[i]; im[i] = 0; }
    fft(re, im);
    for (let b=0; b<NB; b++){ let e = 0; for (let k=edges[b]; k<edges[b+1] && k<n/2; k++) e += re[k]*re[k] + im[k]*im[k]; le[f*NB+b] = Math.log(1e-6 + e); }
  };
  for (let f=0; f<N; f++){ one(f); if (f % 32 === 31) yield; }
  // change from one frame to the next, normalised band by band (a phone speaker's missing bass does not matter)
  const z = new Float32Array(N*NB);
  for (let b=0; b<NB; b++){
    let m = 0, q = 0; for (let f=1; f<N; f++){ const d = le[f*NB+b] - le[(f-1)*NB+b]; m += d; q += d*d; }
    const cnt = Math.max(1, N-1); m /= cnt; const sd = Math.sqrt(Math.max(1e-9, q/cnt - m*m));
    for (let f=1; f<N; f++) z[f*NB+b] = (le[f*NB+b] - le[(f-1)*NB+b] - m) / sd;
  }
  return { z, NB, N };
}
function bandScore(A, B, lag){
  const NB = A.NB, f0 = Math.max(1, -lag), f1 = Math.min(B.N, A.N - lag); let v = 0, n = 0;
  for (let f=f0; f<f1; f++){ const ia = (f+lag)*NB, ib = f*NB; for (let b=0; b<NB; b++) v += A.z[ia+b] * B.z[ib+b]; n++; }
  return n > 50 ? v / (n*NB) : -1;
}
function* beatSteps(on, duration){
  const N = on.length; const sc = []; let bestLag = 50, best = -1;
  for (let lag=30; lag<=90; lag++){ let s=0; for (let i=0;i+lag<N;i++) s += on[i]*on[i+lag]; s /= (N-lag);
    const bpm = 6000/lag; const wt = Math.exp(-0.5*Math.pow(Math.log2(bpm/105)/0.8, 2)); sc[lag]=s*wt; if (sc[lag]>best){best=sc[lag]; bestLag=lag;} if (lag % 8 === 0) yield; }
  const rawLag = bestLag;
  // a right beat also explains its half (8ths), its double and its bar; a period 3/2 or 4/3 off (150 BPM trap read as
  // 100 because of its 8th hats) explains them badly: the period that explains them best is kept
  {
    let m = 0; for (let i=0; i<N; i++) m += on[i]; m /= N;
    const acc = {}, ac = lag => { const l = Math.round(lag); if (acc[l] != null) return acc[l]; let s = 0; for (let i=0; i+l<N; i++) s += (on[i]-m)*(on[i+l]-m); return acc[l] = s / Math.max(1, N - l); };
    const pk = lag => Math.max(ac(lag-1), ac(lag), ac(lag+1));
    const metric = L => pk(L) + pk(L/2) + pk(2*L) + pk(4*L);
    // among the periods that explain them better, the usual preference for tempos near 105 BPM decides
    const base = metric(bestLag), wtOf = L => Math.exp(-0.5*Math.pow(Math.log2(6000/L/105)/0.8, 2));
    let pick = bestLag, pickS = -1;
    for (const r of [2/3, 3/4, 4/3, 3/2]){ const c = Math.round(bestLag * r); if (c < 30 || c > 100 || 4*c >= N/2) continue; const v = metric(c); if (v > base && v * wtOf(c) > pickS){ pick = c; pickS = v * wtOf(c); } }
    bestLag = pick;
  }
  const track = function*(lag){
    let bP = lag, bPh = 0, bS = -1;
    const tryP = P => { for (let ph = 0; ph < P; ph += 1){ let s = 0; for (let x = ph; x < N; x += P) s += sampleAt(on, x); if (s > bS){ bS = s; bP = P; bPh = ph; } } };
    for (let P = lag-0.6; P <= lag+0.6; P += 0.02){ tryP(P); yield; }
    for (let ph = bPh-1; ph <= bPh+1; ph += 0.1){ let s=0; for (let x=ph; x<N; x+=bP) s += sampleAt(on, x); if (s > bS){ bS=s; bPh=ph; } }
    if (bPh < 0) bPh += bP;
    const beats = []; for (let x = bPh; x/FPS <= duration + bP/FPS; x += bP) beats.push(x/FPS);
    let down = 0, dS = -1;
    for (let o=0; o<4; o++){ let s=0; for (let k=o; k<beats.length; k+=4) s += sampleAt(on, beats[k]*FPS) + sampleAt(on, beats[k]*FPS+1); if (s>dS){dS=s; down=o;} }
    return { beats, down, bpm: 6000/bP };
  };
  const out = yield* track(bestLag);
  // the automatic timing of lyrics was tuned with the first reading of the tempo: it keeps it (see autoSync)
  if (bestLag !== rawLag) out.raw = yield* track(rawLag);
  return out;
}
function* alignSteps(song, take){
  const z = a => { let m=0; for (const v of a) m+=v; m/=a.length; let sd=0; for (const v of a) sd+=(v-m)*(v-m); sd=Math.sqrt(sd/a.length)||1; const o=new Float32Array(a.length); for (let i=0;i<a.length;i++) o[i]=(a[i]-m)/sd; return o; };
  const A = z(song.on), B = z(take.on), S_ = A.length, L = B.length;
  const minOv = Math.min(L, 250);
  const lo = -(L - minOv), hi = S_ - minOv; const scores = new Float32Array(hi-lo+1);
  let best=-Infinity, bi=0;
  const at = lag => { const i0=Math.max(0,-lag), i1=Math.min(L, S_-lag); let s=0; for (let i=i0;i<i1;i++) s += B[i]*A[i+lag]; scores[lag-lo]=s; if (s>best){best=s; bi=lag-lo;} };
  for (let lag=lo; lag<=hi; lag++){ at(lag); if (lag % 32 === 0) yield; }
  let m=0; for (const v of scores) m+=v; m/=scores.length; let sd=0; for (const v of scores) sd+=(v-m)*(v-m); sd=Math.sqrt(sd/scores.length)||1;
  const refine = i => { let x = i; if (i>0 && i<scores.length-1){ const a=scores[i-1], b=scores[i], c=scores[i+1], d=a-2*b+c; if (d<0) x += 0.5*(a-c)/d; } return (x+lo)/FPS; };
  // every strong peak is a candidate: drums repeat, so several positions can look right on rhythm alone
  let peaks = [bi];
  for (let i=1; i<scores.length-1; i++){
    if (Math.abs(i-bi) < 40 || scores[i] - m < 0.5*(best - m)) continue;
    let isMax = true; for (let j=Math.max(0,i-30); j<=Math.min(scores.length-1,i+30); j++) if (scores[j] > scores[i]){ isMax = false; break; }
    if (isMax) peaks.push(i);
  }
  peaks.sort((x, y) => scores[y] - scores[x]); peaks = peaks.slice(0, 16);
  let ranked;
  if (song.bands && take.bands){
    ranked = peaks.map(i => ({ i, s: bandScore(song.bands, take.bands, i + lo) })).sort((x, y) => y.s - x.s);
  } else ranked = peaks.map(i => ({ i, s: scores[i] - m }));
  const top = ranked[0], second = ranked[1];
  const ambiguous = !!second && top.s > 0 && second.s >= 0.9 * top.s;
  const cands = [top].concat(ambiguous ? ranked.slice(1).filter(c => c.s >= 0.9 * top.s).slice(0, 5) : []).map(c => refine(c.i));
  // band, cs: how alike the sounds are in the 8 bands, for the place kept and for each candidate (see alignTake, ambPick)
  const kept = [top].concat(ambiguous ? ranked.slice(1).filter(c => c.s >= 0.9 * top.s).slice(0, 5) : []);
  return { offset: refine(top.i), conf: (scores[top.i]-m)/sd, cands, band: song.bands && take.bands ? top.s : null, cs: kept.map(c => c.s) };
}
function isMp4Like(file){ const n = (file.name || '').toLowerCase(), t = file.type || ''; return !(/webm|matroska|ogg/.test(t) || /\.(webm|mkv|ogg|ogv)$/.test(n)); }
function pickAudio(info){ return info.audioTracks[0] || (info.tracks || []).find(t => t.codec && AUDIO_CODEC.test(t.codec) && t.type !== 'video') || null; }
function mp3Header(b){
  for (let i = 0; i + 4 <= Math.min(b.length, 4096); i++){
    if (b[i] !== 0xff || (b[i+1] & 0xe0) !== 0xe0) continue;
    const ver = (b[i+1] >> 3) & 3, sri = (b[i+2] >> 2) & 3, mode = (b[i+3] >> 6) & 3;
    if (ver === 1 || sri === 3) continue;
    const base = [44100, 48000, 32000][sri], sr = ver === 3 ? base : ver === 2 ? base / 2 : base / 4;
    return { sample_rate: sr, channel_count: mode === 3 ? 1 : 2 };
  }
  return null;
}
function fragSamples(buf){
  const dv = new DataView(buf), n = buf.byteLength, out = new Map(), trex = new Map();
  const str = o => String.fromCharCode(dv.getUint8(o), dv.getUint8(o+1), dv.getUint8(o+2), dv.getUint8(o+3));
  const u64 = o => dv.getUint32(o) * 4294967296 + dv.getUint32(o + 4);
  // the boxes between a and b: [type, start, header length, end]
  const boxes = (a, b) => { const r = []; for (let o = a; o + 8 <= b; ){
      let size = dv.getUint32(o), hdr = 8; const type = str(o + 4);
      if (size === 1){ if (o + 16 > b) break; size = u64(o + 8); hdr = 16; } else if (size === 0) size = b - o;
      if (size < hdr || o + size > b) break;
      r.push([type, o, hdr, o + size]); o += size; }
    return r; };
  const top = boxes(0, n); if (!top.some(x => x[0] === 'moof')) return null;
  const moov = top.find(x => x[0] === 'moov');
  if (moov) for (const m of boxes(moov[1] + moov[2], moov[3])) if (m[0] === 'mvex')
    for (const t of boxes(m[1] + m[2], m[3])) if (t[0] === 'trex'){ const o = t[1] + t[2] + 4;
      trex.set(dv.getUint32(o), { dur: dv.getUint32(o + 8), size: dv.getUint32(o + 12), flags: dv.getUint32(o + 16) }); }
  for (const mf of top){
    if (mf[0] !== 'moof') continue;
    let prevEnd = mf[1], first = true;
    for (const tf of boxes(mf[1] + mf[2], mf[3])){
      if (tf[0] !== 'traf') continue;
      const kids = boxes(tf[1] + tf[2], tf[3]), hd = kids.find(x => x[0] === 'tfhd'); if (!hd) continue;
      let o = hd[1] + hd[2]; const hf = dv.getUint32(o) & 0xffffff, id = dv.getUint32(o + 4); o += 8;
      const dft = Object.assign({ dur: 0, size: 0, flags: 0 }, trex.get(id) || {});
      let base = hf & 1 ? u64(o) : (hf & 0x20000) || first ? mf[1] : prevEnd; if (hf & 1) o += 8;
      if (hf & 2) o += 4;
      if (hf & 8){ dft.dur = dv.getUint32(o); o += 4; }
      if (hf & 0x10){ dft.size = dv.getUint32(o); o += 4; }
      if (hf & 0x20){ dft.flags = dv.getUint32(o); o += 4; }
      const list = out.get(id) || []; out.set(id, list);
      let at = base, end = base;
      for (const tr of kids){
        if (tr[0] !== 'trun') continue;
        let p = tr[1] + tr[2]; const rf = dv.getUint32(p) & 0xffffff, cnt = dv.getUint32(p + 4); p += 8;
        // a run that does not say where it starts follows the previous run of the same piece
        if (rf & 1){ at = base + dv.getInt32(p); p += 4; }
        let ff = null; if (rf & 4){ ff = dv.getUint32(p); p += 4; }
        for (let i=0; i<cnt; i++){
          if (rf & 0x100) p += 4;
          const size = rf & 0x200 ? dv.getUint32(p) : dft.size; if (rf & 0x200) p += 4;
          let fl = i === 0 && ff != null ? ff : dft.flags; if (rf & 0x400){ fl = dv.getUint32(p); p += 4; }
          if (rf & 0x800) p += 4;
          list.push({ off: at, size, sync: !((fl >> 16) & 1) }); at += size; end = Math.max(end, at);
        }
      }
      prevEnd = end; first = false;
    }
  }
  return out;
}
function fragFix(buf, mp4, tracks){
  const fr = fragSamples(buf); if (!fr) return;
  let moved = 0;
  for (const [t, list] of tracks){
    if (!t || !list.length) continue;
    const got = fr.get(t.id); if (!got || !got.length) continue;
    const st = mp4.getTrackById(t.id).mdia.minf.stbl, inMoov = (st.stsz && st.stsz.sample_count) || 0;
    if (list.length !== inMoov + got.length){ diag('lecture MP4 : piste ' + t.id + ', ' + list.length + ' échantillons lus pour ' + (inMoov + got.length) + ' annoncés (morceaux laissés tels quels)'); continue; }
    for (let i=0; i<got.length; i++){
      const x = list[inMoov + i], g = got[i];
      if (g.off < 0 || g.off + g.size > buf.byteLength) throw new Error('échantillon hors du fichier');
      if (x.offset !== g.off) moved++;
      x.data = new Uint8Array(buf, g.off, g.size); x.size = g.size; x.offset = g.off; x.is_sync = g.sync;
    }
  }
  if (moved) diag('lecture MP4 : ' + moved + ' échantillons repris au bon endroit (fichier en morceaux sans position de départ)');
}
async function readMp4(file, want){
  if (!window.MP4Box || !isMp4Like(file)) return null;
  let buf; try { buf = await file.arrayBuffer(); } catch(e){ return null; }
  buf.fileStart = 0;
  const mp4 = MP4Box.createFile(); let info = null, failed = false; const vS = [], aS = [];
  mp4.onError = () => { failed = true; };
  mp4.onReady = i => {
    info = i; const vt = i.videoTracks[0], at = pickAudio(i); let any = false;
    mp4.onSamples = (id, user, list) => { const arr = user === 'v' ? vS : aS; for (const x of list) arr.push(x); };
    if (want.video && vt){ mp4.setExtractionOptions(vt.id, 'v', { nbSamples: 1000 }); any = true; }
    if (want.audio && at){ mp4.setExtractionOptions(at.id, 'a', { nbSamples: 1000 }); any = true; }
    if (any) mp4.start();
  };
  try { mp4.appendBuffer(buf); mp4.flush(); } catch(e){ return null; }
  if (failed || !info) return null;
  const vt = info.videoTracks[0], at = pickAudio(info);
  for (let i=0; i<200; i++){
    const vOk = !(want.video && vt) || vS.length >= vt.nb_samples, aOk = !(want.audio && at) || aS.length >= at.nb_samples;
    if (vOk && aOk) break; await sleep(25);
  }
  const out = { vt, at, vS, aS, rot: 0, aPriming: 0, tracks: info.tracks || [] };
  // a fragmented file (a take just filmed): each sample's bytes are taken where the standard says they are (see fragSamples)
  try { fragFix(buf, mp4, [[vt, vS], [at, aS]]); } catch(e){ diag('lecture MP4 : morceaux non vérifiés (' + (e && e.message) + ')'); }
  try {
    if (vt){
      const trak = mp4.getTrackById(vt.id), e = trak.mdia.minf.stbl.stsd.entries[0], box = e && (e.avcC || e.hvcC || e.av1C);
      // the codec settings are copied byte for byte from the file (the parser cannot rewrite HEVC settings)
      out.vDesc = box && box.start != null ? new Uint8Array(buf, box.start + box.hdr_size, box.size - box.hdr_size).slice() : null;
      out.vW = (e && e.width) || vt.video.width; out.vH = (e && e.height) || vt.video.height;
      const m = (trak.tkhd && trak.tkhd.matrix) || vt.matrix || [65536,0,0,0,65536,0];
      const rot = Math.round(Math.atan2(m[1], m[0]) * 180 / Math.PI); out.rot = ((Math.round(rot/90)*90) % 360 + 360) % 360;
    }
    if (at){
      const trak = mp4.getTrackById(at.id);
      out.asc = findAsc(new Uint8Array(buf, trak.start, trak.size));
      const el = trak.edts && trak.edts.elst && trak.edts.elst.entries, first = el && el.find(x => x.media_time >= 0);
      out.aPriming = first ? first.media_time / trak.mdia.mdhd.timescale : 0;
    }
  } catch(e){ diag('lecture MP4 : ' + (e && e.message)); }
  return out;
}
function adts(samples, ot, fi, cc){
  let tot = 0; for (const x of samples) tot += 7 + x.data.length;
  const out = new Uint8Array(tot); let o = 0;
  for (const x of samples){
    const len = 7 + x.data.length;
    out[o] = 0xFF; out[o+1] = 0xF1; out[o+2] = ((ot - 1) << 6) | (fi << 2) | ((cc >> 2) & 1); out[o+3] = ((cc & 3) << 6) | ((len >> 11) & 3);
    out[o+4] = (len >> 3) & 0xFF; out[o+5] = ((len & 7) << 5) | 0x1F; out[o+6] = 0xFC; out.set(x.data, o + 7); o += len;
  }
  return out.buffer;
}
async function webcodecsAudio(r, codec, asc){
  if (!window.AudioDecoder) return null;
  const cfg = { codec, sampleRate: r.at.audio.sample_rate, numberOfChannels: r.at.audio.channel_count || 2 }; if (asc) cfg.description = asc;
  try { const ok = await AudioDecoder.isConfigSupported(cfg); if (!ok.supported) return null; } catch(e){ return null; }
  const parts = []; let err = null, sr = cfg.sampleRate, total = 0;
  const dec = new AudioDecoder({ output: ad => {
      try { sr = ad.sampleRate; const n = ad.numberOfFrames, c = ad.numberOfChannels, m = new Float32Array(n), tmp = new Float32Array(n);
        for (let k=0; k<c; k++){ ad.copyTo(tmp, { planeIndex: k, format: 'f32-planar' }); for (let i=0; i<n; i++) m[i] += tmp[i] / c; }
        parts.push(m); total += n; } catch(e){ err = e; }
      ad.close(); }, error: e => { err = e; } });
  try { dec.configure(cfg); } catch(e){ return null; }
  for (const x of r.aS){ if (err) break; dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(x.cts * 1e6 / x.timescale), data: x.data })); if (dec.decodeQueueSize > 64) await sleep(1); }
  try { await dec.flush(); } catch(e){ err = err || e; }
  try { dec.close(); } catch(e){}
  if (err || !total) return null;
  const mono = new Float32Array(total); let o = 0; for (const q of parts){ mono.set(q, o); o += q.length; }
  return { mono, sr, how: 'décodeur audio' };
}
async function trackAudio(r, tk){
  const at = r.at, codec = at.codec || 'mp4a'; let res = null;
  if (!at.audio){ const h = r.aS[0] && r.aS[0].data && mp3Header(r.aS[0].data); at.audio = h || { sample_rate: 44100, channel_count: 2 }; }
  if (/mp3/i.test(codec)){
    // MP3 frames carry their own headers: the browser decodes them put end to end
    const n = r.aS.reduce((a, x) => a + (x.data ? x.data.length : 0), 0), all = new Uint8Array(n); let o = 0;
    for (const x of r.aS) if (x.data){ all.set(x.data, o); o += x.data.length; }
    try { const b = await decode(all.buffer); res = { mono: toMono(b), sr: b.sampleRate, how: 'piste MP3' }; }
    catch(e){ diagT(tk, 'son : piste MP3 refusée (' + (e && e.name) + ')'); res = await webcodecsAudio(r, 'mp3', null); }
    if (res && r.aPriming > 0){ const k = Math.round(r.aPriming * res.sr); res.mono = res.mono.subarray(Math.min(k, res.mono.length)); }
    return res;
  }
  if (/^mp4a/i.test(codec)){
    let ot, fi, cc;
    if (r.asc && r.asc.length >= 2){ ot = r.asc[0] >> 3; fi = ((r.asc[0] & 7) << 1) | (r.asc[1] >> 7); cc = (r.asc[1] >> 3) & 15; }
    else { const m = codec.match(/mp4a\.40\.(\d+)/); ot = m ? +m[1] : 2; fi = AAC_FREQ.indexOf(at.audio.sample_rate); cc = at.audio.channel_count || 2; }
    if (ot >= 1 && ot <= 4 && fi >= 0 && fi < 13 && cc >= 1 && cc <= 7){
      try { const b = await decode(adts(r.aS, ot, fi, cc)); res = { mono: toMono(b), sr: b.sampleRate, how: 'piste AAC' }; }
      catch(e){ diagT(tk, 'son : piste AAC refusée (' + (e && e.name) + ')'); }
    }
    if (!res) res = await webcodecsAudio(r, 'mp4a.40.' + (ot || 2), r.asc || (fi >= 0 ? makeAsc(ot || 2, fi, cc) : null));
  } else res = await webcodecsAudio(r, /^opus$/i.test(codec) ? 'opus' : codec, null);
  // remove the encoder's silent start, as the file itself says to
  if (res && r.aPriming > 0){ const n = Math.round(r.aPriming * res.sr); res.mono = res.mono.subarray(Math.min(n, res.mono.length)); }
  return res;
}
function findAsc(bytes){
  for (let i=0; i+8<bytes.length; i++){
    if (bytes[i]!==0x65 || bytes[i+1]!==0x73 || bytes[i+2]!==0x64 || bytes[i+3]!==0x73) continue;
    let p = i + 8; const len = () => { let n = 0, k = 0, b; do { b = bytes[p++]; n = (n << 7) | (b & 0x7f); } while ((b & 0x80) && ++k < 4); return n; };
    if (bytes[p++] !== 0x03) continue; len(); p += 2; const fl = bytes[p++]; if (fl & 0x80) p += 2; if (fl & 0x40) p += 1 + bytes[p]; if (fl & 0x20) p += 2;
    if (bytes[p++] !== 0x04) continue; len(); p += 13;
    if (bytes[p++] !== 0x05) continue; const n = len(); return bytes.slice(p, p + n);
  }
  return null;
}
function makeAsc(ot, fi, cc){ return new Uint8Array([(ot << 3) | (fi >> 1), ((fi & 1) << 7) | (cc << 3)]); }
async function readMp4Indexed(file){
  if (!window.MP4Box || !isMp4Like(file)) return null;
  let idx = null; try { idx = await readIndex(file); } catch(e){ return null; }
  if (!idx) return null;
  const info = idx.info, vt = info.videoTracks[0], at = pickAudio(info);
  const out = { vt, at, vS: [], aS: [], rot: 0, aPriming: 0, info, how: 'index' };
  try {
    if (vt){
      const trak = idx.mp4.getTrackById(vt.id), e = trak.mdia.minf.stbl.stsd.entries[0];
      out.vW = (e && e.width) || vt.video.width; out.vH = (e && e.height) || vt.video.height;
      const m = (trak.tkhd && trak.tkhd.matrix) || vt.matrix || [65536,0,0,0,65536,0];
      const rot = Math.round(Math.atan2(m[1], m[0]) * 180 / Math.PI); out.rot = ((Math.round(rot/90)*90) % 360 + 360) % 360;
      out.vDur = vt.duration && vt.timescale ? vt.duration / vt.timescale : 0;
    }
    if (at){
      const trak = idx.mp4.getTrackById(at.id);
      out.asc = findAsc(new Uint8Array(idx.buf, trak.start, trak.size));
      const el = trak.edts && trak.edts.elst && trak.edts.elst.entries, first = el && el.find(x => x.media_time >= 0);
      out.aPriming = first ? first.media_time / trak.mdia.mdhd.timescale : 0;
      const sm = trak.samples || [];
      out.aS = sm.map(x => ({ offset: x.offset, size: x.size, cts: x.cts, dts: x.dts, duration: x.duration, timescale: x.timescale, is_sync: x.is_sync, data: null }));
      // samples stored back to back are read in one go; a few reads run at the same time
      const runs = []; let cur = null;
      for (const x of out.aS){ if (cur && x.offset === cur.end && cur.end - cur.start < 4e6){ cur.items.push(x); cur.end += x.size; } else { cur = { start: x.offset, end: x.offset + x.size, items: [x] }; runs.push(cur); } }
      for (let i = 0; i < runs.length; i += 24){
        await Promise.all(runs.slice(i, i + 24).map(async r => {
          const b = new Uint8Array(await file.slice(r.start, r.end).arrayBuffer());
          for (const x of r.items) x.data = b.subarray(x.offset - r.start, x.offset - r.start + x.size);
        }));
      }
    }
  } catch(e){ diag('lecture MP4 (index) : ' + (e && e.message)); return null; }
  return out;
}
async function readIndex(file){
  const boxes = []; let pos = 0, guard = 0;
  while (pos + 8 <= file.size && guard++ < 5000){
    const h = new DataView(await file.slice(pos, pos + 16).arrayBuffer());
    let size = h.getUint32(0); const type = String.fromCharCode(h.getUint8(4), h.getUint8(5), h.getUint8(6), h.getUint8(7));
    if (size === 1) size = Number(h.getBigUint64(8)); else if (size === 0) size = file.size - pos;
    if (size < 8) break;
    boxes.push({ type, pos, size }); pos += size;
  }
  const keep = boxes.filter(x => x.type === 'ftyp' || x.type === 'moov');
  if (!keep.some(x => x.type === 'moov')) return null;
  const parts = await Promise.all(keep.map(x => file.slice(x.pos, x.pos + x.size).arrayBuffer()));
  const u = new Uint8Array(parts.reduce((a, q) => a + q.byteLength, 0)); let o = 0; for (const q of parts){ u.set(new Uint8Array(q), o); o += q.byteLength; }
  const buf = u.buffer; buf.fileStart = 0;
  const mp4 = MP4Box.createFile(); let info = null; mp4.onError = () => {}; mp4.onReady = i => { info = i; };
  try { mp4.appendBuffer(buf); mp4.flush(); } catch(e){ return null; }
  return info ? { mp4, info, buf } : null;
}
async function indexedSpec(file){
  if (!window.MP4Box || !isMp4Like(file)) return null;
  let idx = null; try { idx = await readIndex(file); } catch(e){}
  if (!idx || !idx.info.videoTracks[0]) return null;
  const vt = idx.info.videoTracks[0], trak = idx.mp4.getTrackById(vt.id), all = trak.samples;
  if (!all || !all.length) return null;
  const e = trak.mdia.minf.stbl.stsd.entries[0], box = e && (e.avcC || e.hvcC || e.av1C);
  const desc = box && box.start != null ? new Uint8Array(idx.buf, box.start + box.hdr_size, box.size - box.hdr_size).slice() : null;
  let codec = vt.codec; if (codec.startsWith('vp08')) codec = 'vp8';
  const config = { codec, codedWidth: (e && e.width) || vt.video.width, codedHeight: (e && e.height) || vt.video.height }; if (desc) config.description = desc;
  const m = (trak.tkhd && trak.tkhd.matrix) || [65536,0,0,0,65536,0];
  const rr = Math.round(Math.atan2(m[1], m[0]) * 180 / Math.PI), rot = ((Math.round(rr/90)*90) % 360 + 360) % 360;
  const samples = all.map(x => ({ offset: x.offset, size: x.size, cts: x.cts, dts: x.dts, duration: x.duration, timescale: x.timescale, is_sync: x.is_sync, data: null }));
  let minCts = Infinity; for (const x of samples) minCts = Math.min(minCts, x.cts);
  const ts = samples[0].timescale, fps = samples.length / ((samples[samples.length-1].dts - samples[0].dts + samples[0].duration) / ts);
  return { samples, config, rot, minCts, fps, codec, file, vW: config.codedWidth, vH: config.codedHeight, how: 'index' };
}
async function fullSpec(file){
  if (file.size > 150*1024*1024) return null; // never load a big file whole in memory
  const r = await readMp4(file, { video: true });
  if (!r || !r.vt || !r.vS.length) return null;
  let codec = r.vt.codec; if (codec.startsWith('vp08')) codec = 'vp8';
  const config = { codec, codedWidth: r.vW, codedHeight: r.vH }; if (r.vDesc) config.description = r.vDesc;
  let minCts = Infinity; for (const x of r.vS) minCts = Math.min(minCts, x.cts);
  const ts = r.vS[0].timescale, fps = r.vS.length / ((r.vS[r.vS.length-1].dts - r.vS[0].dts + r.vS[0].duration) / ts);
  return { samples: r.vS, config, rot: r.rot, minCts, fps, codec, vW: r.vW, vH: r.vH, how: 'fichier entier' };
}
async function remuxTake(file){
  const T0 = performance.now();
  if (!window.Mp4Muxer || !window.MP4Box || !isMp4Like(file)) return null;
  const r = await readMp4(file, { video: true, audio: true });
  if (!r || !r.vt || !r.vS.length){ diag('tournage : MP4 de l’enregistreur non lu, gardé tel quel'); return null; }
  let vc = r.vt.codec || '';
  const vk = /^avc/.test(vc) ? 'avc' : /^(hvc|hev)/.test(vc) ? 'hevc' : /^vp09/.test(vc) ? 'vp9' : /^av01/.test(vc) ? 'av1' : null;
  if (!vk || ((vk === 'avc' || vk === 'hevc') && !r.vDesc)){ diag('tournage : vidéo ' + vc + ' gardée telle quelle'); return null; }
  // VP9: level 0 does not exist (Chrome writes it); 4.0 covers 1080p at 30 i/s
  if (vk === 'vp9'){ const p = vc.split('.'); if (p.length >= 4 && !(+p[2] >= 10)) p[2] = '40'; vc = p.slice(0, 4).join('.'); }
  const at = r.at && r.aS.length ? r.at : null, acod = at ? (at.codec || '') : '';
  const ak = at && /^mp4a/i.test(acod) && r.asc ? 'aac' : at && /^opus$/i.test(acod) ? 'opus' : null;
  if (at && !ak) diag('tournage : son ' + acod + ' non recopié');
  const sr = ak ? at.audio.sample_rate : 0, ch = ak ? (at.audio.channel_count || 1) : 0;
  // every sample on one clock (s): the sound's own encoder start (priming, said by the file) is left out
  const vs = r.vS.slice(); while (vs.length && !vs[0].is_sync) vs.shift();
  if (!vs.length) return null;
  const items = vs.map(x => ({ v: 1, x, t: x.dts / x.timescale }));
  if (ak) for (const x of r.aS){ const t = x.dts / x.timescale - r.aPriming; if (t >= -1e-6) items.push({ v: 0, x, t: Math.max(0, t) }); }
  items.sort((a, b) => a.t - b.t || b.v - a.v);
  const t0 = items[0].t, us = s => Math.max(0, Math.round((s - t0) * 1e6));
  const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'cross-track-offset',
    video: { codec: vk, width: r.vW, height: r.vH, rotation: r.rot || 0, frameRate: 30 },
    audio: ak ? { codec: ak, numberOfChannels: ch, sampleRate: sr } : undefined });
  const vMeta = { decoderConfig: Object.assign({ codec: vc, codedWidth: r.vW, codedHeight: r.vH }, r.vDesc ? { description: r.vDesc } : {}, vk === 'vp9' ? { colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } } : {}) };
  const aMeta = ak ? { decoderConfig: Object.assign({ codec: ak === 'aac' ? acod : 'opus', sampleRate: sr, numberOfChannels: ch }, ak === 'aac' ? { description: r.asc } : {}) } : null;
  let firstV = true, firstA = true, end = 0, keys = 0, gap = 0, lastKey = null;
  for (const it of items){
    const x = it.x, d = Math.round(x.duration * 1e6 / x.timescale);
    if (it.v){
      const pts = us(x.cts / x.timescale), cto = Math.round((x.cts - x.dts) * 1e6 / x.timescale);
      muxer.addVideoChunkRaw(x.data, x.is_sync ? 'key' : 'delta', pts, d, firstV ? vMeta : undefined, cto); firstV = false;
      end = Math.max(end, pts + d);
      if (x.is_sync){ keys++; if (lastKey != null) gap = Math.max(gap, pts - lastKey); lastKey = pts; }
    } else { muxer.addAudioChunkRaw(x.data, 'key', us(it.t), d, firstA ? aMeta : undefined); firstA = false; }
  }
  if (lastKey != null) gap = Math.max(gap, end - lastKey);
  // how smooth the camera was: pictures more than 1.4 frame apart (a camera slowed down by dim light) and the worst second
  { const ts = vs.map(x => x.cts / x.timescale).sort((a, b) => a - b); let late = 0, worst = 99;
    for (let i=1; i<ts.length; i++) if (ts[i] - ts[i-1] > 0.047) late++;
    for (let i=0, j=0; i<ts.length; i++){ while (j < ts.length && ts[j] < ts[i] + 1) j++; if (ts[ts.length-1] - ts[i] >= 1) worst = Math.min(worst, j - i); }
    diag('tournage : fluidité de la caméra : ' + late + ' trou(s) de plus de 47 ms, seconde la plus pauvre ' + (worst === 99 ? '?' : worst + ' images')); }
  muxer.finalize();
  const buf = muxer.target.buffer, vStart = us(vs[0].cts / vs[0].timescale), dur = (end - vStart) / 1e6;
  diag('tournage : MP4 remis en ordre (' + vc + ' ' + r.vW + '×' + r.vH + ', ' + vs.length + ' images, ' + dur.toFixed(1) + ' s, ' + keys + ' images clés, écart max ' + (gap / 1e6).toFixed(1) + ' s' + (ak ? ', son ' + ak : ', sans son') + ', ' + (buf.byteLength / 1048576).toFixed(1) + ' Mo, ' + Math.round(performance.now() - T0) + ' ms)');
  return { buf, dur, fps: vs.length / Math.max(.1, dur) };
}
function rng(seed){ return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
window.Engine = { FPS, BAND_SAME, decode, toMono, analyse, findBeats, align, soft, monoSteps, analyseSteps, beatSteps, alignSteps, readMp4, readMp4Indexed, readIndex, indexedSpec, fullSpec, trackAudio, remuxTake, isMp4Like, withTimeout, rng, pickW, PACES };
})();

/* offre.js */
/* The offer, moving: the comparison of the end screen, and the little films of the paywall.
   Both show the person's own snippet, as the player gives it picture by picture (s, see lecteur.js): the free version, or the Pro one with its effects. */
const Offer = (() => {
  const SW = .48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = q => q * q * q * (q * (6 * q - 15) + 10), wm = Object.assign(new Image(), { src: '/badges/chaine.png' });
  /* where the bar is at each moment of the part (0: the free video is seen whole, 1: the Pro one). It is on the Pro side for every effect, and comes back
     to the free one in between: left, right, left, right, about once a bar */
  function path(P){ const L = P.L, W = [], S0 = { replay: -.22 }; let l = P.fx.map(e => [e.w0 + (S0[e.type] != null ? S0[e.type] : (e.t - e.w0) * (e.type === 'glisse' ? .3 : .15)), e.t + (S0[e.type] != null ? .3 : .45)]); if (!l.length) l = [[L * .2, L * .42], [L * .65, L * .88]];
    for (const w of l){ const z = W[W.length - 1]; if (z && w[0] - z[1] < 2 * SW + .3) z[1] = Math.max(z[1], w[1]); else W.push(w.slice()); }
    return p => { let x = 0; for (const [a, b] of W) for (const o of [-L, 0, L]){ const q = p + o; if (q > a - SW && q < b + SW) x = Math.max(x, q < a ? ease((q - a + SW) / SW) : q > b ? ease((b + SW - q) / SW) : 1); } return x; }; }
  // the watermark, where the export puts it
  function mark(g, w, h, k = 1){ if (!wm.naturalWidth) return; const s = w * .23 * k, z = s * wm.naturalHeight / wm.naturalWidth; g.save(); g.globalAlpha = .96; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = w * .012; g.drawImage(wm, w * .055, h * .8 - z / 2, s, z); g.restore(); }
  // a piece of the picture around the face (fy: where it is, in parts of the picture, when somebody has looked), to fill a little film
  function bust(g, w, h, im, fy){ const iw = im.videoWidth || im.naturalWidth || im.width, ih = im.videoHeight || im.naturalHeight || im.height, sw = iw * .86, sh = Math.min(ih, sw * h / w), y = fy ? clamp(ih * fy - sh * .42, 0, ih - sh) : Math.min(ih * .06, ih - sh); g.drawImage(im, (iw - sw) / 2, y, sw, sh, 0, 0, w, h); }
  // a picture that fills the film, a little closer (k)
  const fill = (g, w, h, im, k = 1) => { const s = Math.max(w / im.width, h / im.height) * k, a = im.width * s, b = im.height * s; g.drawImage(im, (w - a) / 2, (h - b) * .3, a, b); };
  // the yellow bar that wipes, at X
  function bar(g, X, h){ const k = h / 210, G = g.createLinearGradient(X - 46 * k, 0, X, 0); G.addColorStop(0, 'rgba(255,240,170,0)'); G.addColorStop(1, 'rgba(255,240,170,.6)'); g.fillStyle = G; g.fillRect(X - 46 * k, 0, 43 * k, h); g.fillStyle = '#0a0d14'; g.fillRect(X - 5 * k, 0, 10 * k, h); g.fillStyle = '#ffd23f'; g.fillRect(X - 3 * k, 0, 6 * k, h); }
  /* ---- the films of the paywall: the person's own video with what a plan brings. One kind each: wm (the watermark, wiped off), fx (the real effects), ly (the words, sung), lk (the real filters), pk (up to thirty
     videos at once), cl (kept online), bg (the badges). l: [{ k, c }], im: the picture on screen.
     o: { b: where the song is, in felt beats, u: seconds in one of them, t: seconds, fy, words, fx: the effects as they look on this video, or 'again', looks: names of filters, look(c, id, t): puts one on a canvas, badges: [{ im, col }] } ---- */
  const lab = [0, 1].map(() => document.createElement('canvas')), hit = q => 1 + .13 * Math.pow(1 - Math.min(1, q / .3), 3), out = 'round';
  const FILM = {
    wm(g, w, h, im, o){ g.drawImage(im, 0, 0, w, h); const q = (o.b % 4) / 4, e = clamp((q - .22) / .3, 0, 1), X = w * ease(e); if (!wm.naturalWidth) return;
      if (q < .52 || q > .94){ const s = w * .76, z = s * wm.naturalHeight / wm.naturalWidth; g.save(); g.beginPath(); if (q > .94) g.globalAlpha = (q - .94) / .06; g.rect(q > .94 ? 0 : X, 0, w, h); g.clip(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 5; g.drawImage(wm, (w - s) / 2, h * .56 - z / 2, s, z); g.restore(); } if (e > 0 && e < 1) bar(g, X, h); },
    fx(g, w, h, im, o, old){ const n = o.fx.length, per = Math.min(2, n) + 1, j = Math.floor(o.b), q = o.b - j, m = j % per, x = m ? o.fx[(Math.floor(j / per) * (per - 1) + m - 1) % n] : null; if (!x) return g.drawImage(im, 0, 0, w, h); if (x === 'again') return again(g, w, h, q, old(Math.round(o.u * 30))); const k = hit(q) + .05 * q; if (x.fy === undefined) return fill(g, w, h, x, k); g.save(); g.translate(w / 2, h * .42); g.scale(k, k); g.translate(-w / 2, -h * .42); bust(g, w, h, x, x.fy); g.restore(); },
    ly(g, w, h, im, o, old, f){ g.drawImage(im, 0, 0, w, h); const W = o.words, id = W.join(' ') + w; let z = w * .178; const font = z => `900 ${z.toFixed(1)}px "TikTok Sans","DM Sans",sans-serif`; g.font = font(z);
      // in lines, two at a time
      if (f.id !== id){ f.id = id; f.L = []; let l = null, n = 0; const sp = g.measureText(' ').width; W.forEach((s, i) => { const m = g.measureText(s).width; if (!l || n + sp + m > w * .93){ l = { w: [], n: 0 }; f.L.push(l); n = 0; } l.w.push({ s, i, x: n ? n + sp : 0, m }); n = l.n = n ? n + sp + m : m; }); }
      const k = Math.floor(o.b * 2) % W.length, q = (o.b * 2) % 1, at = f.L.findIndex(l => l.w.some(x => x.i === k)), two = f.L.slice(at - at % 2, at - at % 2 + 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = out;
      two.forEach((l, r) => { const s = Math.min(1, w * .93 / l.n), y = h * (two.length > 1 ? .7 : .77) + r * z * 1.24; for (const x of l.w){ const c = x.i === k ? 1 + .16 * Math.pow(1 - Math.min(1, q / .5), 2) : 1; g.save(); g.translate(w / 2 + (x.x + x.m / 2 - l.n / 2) * s, y); g.scale(s * c, s * c); g.lineWidth = z * .25; g.strokeStyle = '#0a0d14'; g.strokeText(x.s, 0, 0); g.fillStyle = x.i <= k ? '#ffe14d' : '#fff'; g.fillText(x.s, 0, 0); g.restore(); } }); },
    lk(g, w, h, im, o){ const L = o.looks, x = o.b / 2, j = Math.floor(x), e = ease(clamp((x - j) * 2 * o.u / .5, 0, 1)), W = Math.round(w * .75), H = Math.round(h * .75) /* the dearest film: the filter is put on a smaller picture */, one = (i, id) => { const c = lab[i]; if (c.width !== W || c.height !== H){ c.width = W; c.height = H; } c.getContext('2d').drawImage(im, 0, 0, W, H); o.look(c, id, o.t); return c; }; if (e < 1) g.drawImage(one(1, L[(j + L.length - 1) % L.length]), 0, 0, w, h);
      const X = w * e; if (e <= 0) return; const c = one(0, L[j % L.length]); g.drawImage(c, 0, 0, W * e, H, 0, 0, X, h); if (e < 1) bar(g, X, h); },
    // one, four, nine, thirty: each at another moment of the video
    pk(g, w, h, im, o, old){ const m = Math.floor(o.b) % 4, q = o.b % 1, [a, b] = [[2, 2], [3, 3], [5, 6], [5, 6]][m], W = w / a, H = h / b, e = m === 3 ? 1 : hit(q) - .13, gap = Math.max(1.5, w / (a > 3 ? 96 : 72)); g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < a * b; i++){ const c = old((i * 11) % 42), k = Math.min(w / W, h / H), sw = W * k, sh = H * k; g.save(); g.translate((i % a + .5) * W, (Math.floor(i / a) + .5) * H); g.scale(e, e); g.drawImage(c, (w - sw) / 2, (h - sh) * .25, sw, sh, -W / 2 + gap / 2, -H / 2 + gap / 2, W - gap, H - gap); g.restore(); }
      if (m > 1){ const s = m === 2 ? .4 + .6 * back(Math.min(1, q / .4)) : 1, z = w * .5; g.save(); g.translate(w / 2, h * .53); g.scale(s, s); g.rotate(-.09); g.font = `400 ${z}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = out; g.lineWidth = z * .24; g.strokeStyle = '#0a0d14'; g.strokeText('×30', 0, 0); g.fillStyle = '#ffd23f'; g.fillText('×30', 0, 0); g.restore(); } },
    // the videos go up in the cloud, one for each beat, and they are there
    cl(g, w, h, im, o, old){ const G = g.createLinearGradient(0, 0, 0, h), cy = h * .37, q0 = o.b % 1, s = 1 + .1 * Math.exp(-7 * q0), cloud = k => { g.beginPath(); for (const [x, y, r] of [[-.27, .05, .17], [-.08, -.09, .225], [.155, -.035, .185], [.3, .075, .14]]){ g.moveTo(w * (x + r) + k, w * y); g.arc(w * x, w * y, w * r + k, 0, 7); } g.rect(-w * .27, w * .02, w * .57, w * .195 + k); g.fill(); };
      G.addColorStop(0, '#103f97'); G.addColorStop(1, '#5fa8f5'); g.fillStyle = G; g.fillRect(0, 0, w, h); const j = Math.floor(o.b);
      for (const i of [1, 0]){ const q = (q0 + i) / 2, a = q * q * (3 - 2 * q), k = 1 - .6 * a, vw = w * .46 * k, vh = vw * h / w, y = h * 1.2 + (cy - h * 1.2) * a, x = w / 2 + ((j - i) % 2 ? -1 : 1) * w * .15 * (1 - a), m = w * .036; g.fillStyle = '#0a0d14'; g.fillRect(x - vw / 2 - m, y - vh / 2 - m, vw + 2 * m, vh + 2 * m); g.fillStyle = '#fff'; g.fillRect(x - vw / 2 - m * .45, y - vh / 2 - m * .45, vw + m * .9, vh + m * .9); g.drawImage(old(((j - i) * 13 % 40 + 40) % 40), x - vw / 2, y - vh / 2, vw, vh); }
      g.save(); g.translate(w / 2, cy); g.scale(s, 1 / s); g.fillStyle = '#0a0d14'; cloud(w * .036); g.fillStyle = '#fff'; cloud(0); g.translate(0, w * .035); g.lineCap = g.lineJoin = out; g.fillStyle = '#7be38f'; g.strokeStyle = '#0a0d14'; g.lineWidth = w * .036; g.beginPath(); g.arc(0, 0, w * .15, 0, 7); g.fill(); g.stroke(); g.lineWidth = w * .055; g.beginPath(); g.moveTo(-w * .068, w * .004); g.lineTo(-w * .015, w * .058); g.lineTo(w * .075, -w * .05); g.stroke(); g.restore(); },
    bg(g, w, h, im, o){ g.drawImage(im, 0, 0, w, h); const l = o.badges.filter(b => b.im.naturalWidth); if (!l.length) return; const j = Math.floor(o.b), q = o.b - j, b = l[j % l.length], s = .5 + .5 * back(Math.min(1, q * o.u / .3)), r = w * .3; g.save(); g.translate(w / 2, h * .66); g.scale(s, s); g.rotate(.06 * (j % 2 ? 1 : -1)); g.fillStyle = '#0a0d14'; g.beginPath(); g.arc(0, 0, r + w * .036, 0, 7); g.fill(); g.fillStyle = b.col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#1f6fd6'; g.beginPath(); g.arc(0, 0, r - w * .04, 0, 7); g.fill(); const z = r * 1.5, y = z * b.im.naturalHeight / b.im.naturalWidth, k = Math.min(1, r * 1.55 / y); g.drawImage(b.im, -z * k / 2, -y * k / 2, z * k, y * k); g.restore(); }
  };
  const back = q => 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2);
  // the picture on screen is made small once, around the face, and every film starts from it: a phone does not read a whole frame four times
  function films(l, im, o){ const f0 = l[0]; if (!im || !f0 || !f0.c.width) return; const old = store(f0.c.width, f0.c.height, im, o.fy), now = old(0);
    for (const f of l){ const g = f.g || (f.g = f.c.getContext('2d')); FILM[f.k](g, f.c.width, f.c.height, now, o, old, f); } }
  /* the two effects of the panel that play by themselves, each on the person's own video. els: their canvases, s: the picture on screen, pics: one picture of each take.
     The last pictures are kept, small, to play them again or slower */
  const past = [], K = 44; let n = 0, w0 = '';
  // the picture on screen joins them, w by h. Gives the way to the one of k pictures ago
  function store(w, h, im, fy){ const id = w + 'x' + h; if (w0 !== id){ past.length = 0; n = 0; w0 = id; } const r = past[n % K] || (past[n % K] = Object.assign(document.createElement('canvas'), { width: w, height: h })); bust(r.getContext('2d'), w, h, im, fy); const now = n++; return k => past[Math.max(0, now - Math.min(K - 2, Math.max(0, k))) % K]; }
  // a moment a second time, with its sign. q: from 0 to 1
  function again(x, w, h, q, im){ x.drawImage(im, 0, 0); const a = Math.min(1, q * 8), z = w * .2; x.save(); x.globalAlpha = a; x.translate(w / 2, h * .5); x.rotate(-Math.PI * 2 * ease(clamp(q / .55, 0, 1))); x.lineCap = 'round'; for (const [lw, col] of [[w * .1, '#0a0d14'], [w * .055, '#fff']]){ x.lineWidth = lw; x.strokeStyle = x.fillStyle = col; x.beginPath(); x.arc(0, 0, z, -.3, Math.PI * 1.45); x.stroke(); x.beginPath(); const e = z * .5; x.moveTo(z - e * .9, -e * .35); x.lineTo(z + e * .15, -e * 1.25); x.lineTo(z + e * .85, 0); x.stroke(); } x.restore(); }
  function fxs(els, t, beat, s){ const im = s.a, c0 = els.replay; if (!im || !c0) return; const w = c0.width, h = c0.height, old = store(w, h, im); let u = beat; while (u < .6) u *= 2; const T = 4 * u, q = t % T, b = q / u, g = k => els[k].g || (els[k].g = els[k].getContext('2d')), white = (x, a) => { if (a > 0){ x.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.fillRect(0, 0, w, h); } };
    // the last moment, a second time
    { const x = g('replay'); if (b >= 2 && b < 3) again(x, w, h, b - 2, old(Math.round(u * 30))); else x.drawImage(old(0), 0, 0); }
    // it slows down, up to a white flash
    { const x = g('slow'), L = 3 * u, late = q < L ? q - Montage.slowT('glisse', L, q) : 0, k = late * 30, i = Math.floor(k), f = k - i; x.globalAlpha = 1; x.drawImage(old(i), 0, 0); if (f > .02){ x.globalAlpha = f; x.drawImage(old(i + 1), 0, 0); x.globalAlpha = 1; } white(x, q < L ? Math.max(0, 1 - (L - q) / .3) : Math.max(0, 1 - (q - L) / .4)); } }
  // the badge that the person's free videos carry (porte.js, markAt)
  const badge = src => { if (wm.src !== src) wm.src = src; };
  return { path, films, fxs, mark, badge, ease };
})();

/* montage.js */
/* The edit of the mock-up, picture by picture: where the cuts are, which effects come where, what is shown at every moment.
   Nothing here touches the page or a video: the preview, the comparison at the end and the tests all read the same answers.
   The five effects are those of the subscriptions, approved by the owner on 29/12 (branch claude/project-thread-f0o8r9):
   clin    the next shot blinks 3 times over the one playing, then the cut lands on it
   replay  the last moment a second time, same size, same speed
   pile    the same shot 2 then 3 times, one above the other, the whole face in each
   glisse  a shot that starts at its normal speed and slows down little by little, up to a white flash
   lent    a whole shot slowed down, up to a white flash
   They all end on the first beat of a bar, where a cut falls. Free or Pro: the cuts are the same.
   The styles (30/12, styles.js) are looks laid over one shot, from its cut or from a beat inside it, for about a second: see looks(). */
(function(root){
'use strict';
const TYPES = ['clin', 'replay', 'pile', 'glisse', 'lent'], SPEED = { glisse: .35, lent: .4 }, WHITE_IN = .45, WHITE_OUT = .5, PILE_AT = .56, EPS = 1e-4;
// sorted by the owner on 30/12, 21:11: only the ones he keeps
const STYLES = ['relief', 'billets', 'chaleur', 'entrees', 'code', 'cale', 'clones', 'nuit', 'panneaux', 'eclat', 'miroir', 'glace', 'papier', 'feu', 'tele', 'vide', 'reperage', 'saccade', 'fantome', 'coule', 'paillettes', 'flash', 'etoiles', 'bave', 'negatif', 'cadre'], NEEDS = { cadre: 'hands', eclat: 'seen', cale: 'seen', entrees: 'clean', panneaux: 'clean' }, ISTYLE = new Set(STYLES);
const TURN = [['glisse', 'clin', 'lent', 'replay'], ['clin', 'glisse', 'replay', 'lent'], ['clin', 'lent', 'replay', 'glisse']];
function rng(seed){ return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
// an eighth of a bar as it is felt: above 115 BPM a rap song is counted twice too fast, a felt bar is two bars of the grid
const eighth = beat => beat < 60 / 115 ? beat : beat / 2;
/* the effects of a list, from the k-th on, those not seen yet first: every effect turned on must be seen at least once. The two slow motions count as one,
   it is one button. done: the effects already placed */
const kind = t => SPEED[t] ? 'slow' : t, turn = (list, k, done) => { const seen = new Set(done.map(e => kind(e.type))); return list.map((_, j) => list[(k + j) % list.length]).sort((p, q) => seen.has(kind(p)) - seen.has(kind(q))); };
// how far the take has gone, d after the start of a slow motion of length len
function slowT(type, len, d){ const k = SPEED[type]; if (type === 'lent') return d * k; const R = .78 * len, q = Math.min(1, d / R); return Math.min(d, R) - (1 - k) * R * q * q * q * q * (q * q - 3 * q + 2.5) + Math.max(0, d - R) * k; }

/* beat: seconds. L: length of the part. one: a moment of the part where a felt bar starts. shots: lengths of the shots, in beats. marks: moments where a cut
   is needed (the example's song goes round). want: the effects asked for (a Set). n: how many takes. has(k, a, b): take k covers this moment.
   face(k, a, b): { fy, n }, the height of the face (0 to 1) and how many times the picture can be repeated with the whole face in it (3, or 2 for a face filmed from
   closer), null when it never fits, undefined when nobody has looked yet */
function plan({ beat, L, one = 0, shots, marks = [], seed = 7, want, n, has, face, seen = () => true, hands = () => null, clean = () => true }){
  const u = eighth(beat), bar = 8 * u, near = .35 * u, len = u >= .33 ? u : 2 * u, HOLD = { clin: 3 * u, replay: 2 * len, pile: 3 * u, glisse: 5 * u, lent: 4 * u };
  let pts = [0], x = 0; for (const b of shots){ x += b * beat; if (x < L - .6 * u) pts.push(x); }
  const cutAt = t => { const i = pts.findIndex(q => Math.abs(q - t) < near && q > 0); if (i > 0) pts[i] = t; else if (t > near) pts.push(t); pts.sort((a, b) => a - b); }, clear = (a, b) => { pts = pts.filter(q => q <= a + near || q >= b - near); };
  for (const m of marks) if (m > near && m < L - near) cutAt(m);
  // where they come: the first beat of each felt bar, one per bar at most; the last one can end the part
  const f0 = ((one % bar) + bar) % bar, spots = []; for (let t = f0; t < L - 5 * u; t += bar) if (t > 3.2 * u) spots.push(t);
  const W = new Set(want), tn = TURN[Math.abs(seed) % 3].filter(k => W.has(k)), end = f0 + Math.floor((L + .03 - f0) / (2 * u)) * 2 * u, last = Math.min(L, end), todo = [];
  if (W.size){ let k = 0, pile = !W.has('pile'); const step = W.size === 1 && spots.length > 2 ? 2 : 1, few = new Set(W.size ? [...W].map(kind) : []).size > spots.length && L - last < 2.2 * u, mid = !pile && !few && spots.length ? (tn.length ? seed % 3 ? spots[1 + seed % Math.max(1, spots.length - 1)] || spots[0] : null : spots[0]) : null;
    spots.forEach((t, i) => { if (i % step) return; const prev = todo[todo.length - 1]; let type = null;
      if (mid != null && !pile && t >= mid - EPS){ type = 'pile'; pile = true; }
      else for (const c of turn(tn, k, todo)){ if (SPEED[c] && (todo.some(e => e.type === c) || prev && SPEED[prev.type]) || prev && tn.length > 2 && prev.type === c) continue; if (HOLD[c] > t + EPS) continue; type = c; k = tn.indexOf(c) + 1; break; }
      if (type) todo.push({ type, t }); });
    if (L - last < 2.2 * u && (!pile || W.size === 1 && W.has('pile') && last - (todo.length ? todo[todo.length - 1].t : 0) > bar)) todo.push({ type: 'pile', t: last, end: true }); }
  // the shots they need: one shot before the first beat, a cut on it, nothing right after
  for (const e of todo){ clear(e.t - HOLD[e.type], e.t); pts = pts.filter(q => q <= e.t + near || q > e.t + .45); if (e.type === 'lent') cutAt(e.t - HOLD.lent); if (!e.end || e.t < L - near) cutAt(e.t); }
  // who is seen when: a few tries, the one where the most effects hold and the takes are the best shared is kept
  const N = pts.length, B = i => i + 1 < N ? pts[i + 1] : L, env = { u, len, L, has, face, seen, hands, clean, f0, near };
  let best = null; const all = Array.from({ length: n }, (_, k) => k);
  for (let j = 0; j < 90; j++){ const r = rng(seed * 101 + j), use = all.map(() => 0), ks = []; let s = 0;
    for (let i = 0; i < N; i++){ const a = pts[i], b = B(i); let ok = all.filter(k => has(k, a, b)); if (!ok.length){ s -= 30; ok = all.filter(k => has(k, a, a + .3)); if (!ok.length) ok = all; }
      let c = ok.filter(k => k !== ks[i - 1]); if (!c.length){ c = ok; if (n > 1) s -= 2; } const w = c.map(k => 1 / (.4 + use[k])), sum = w.reduce((p, q) => p + q, 0); let q = r() * sum, k = c[c.length - 1]; for (let m = 0; m < c.length; m++) if ((q -= w[m]) <= 0){ k = c[m]; break; } ks.push(k); use[k] += b - a; }
    const fx = todo.map(e => holds(env, pts, ks, e, e.type)); s += fx.reduce((p, e) => p + (e ? e.wait ? 6 : 10 : 0), 0) - (Math.max(...use) - Math.min(...use)) / L * 6 + (N > 2 && n > 2 && ks[0] !== ks[N - 1] ? 1 : 0) + all.filter(k => use[k]).length * 2;
    if (!best || s > best.s) best = { s, ks, fx }; }
  const cuts = []; best.ks.forEach((k, i) => { const l = cuts[cuts.length - 1]; if (l && l.k === k && has(k, l.a, B(i))) l.b = B(i); else cuts.push({ a: pts[i], b: B(i), k }); });
  return dress({ cuts, spots: todo, env, seed, u, bar, L }, W);
}
/* does this effect hold on the beat e.t, with these shots (they start at pts, the takes are ks)? What it needs is written once, here */
function holds({ u, len, L, has, face }, pts, ks, e, type){
  const t = e.t; let i = pts.length - 1; while (i > 0 && pts[i] > t - EPS) i--; if (pts[i] > t - EPS) return null;
  const A = ks[i], next = i + 1 < pts.length && Math.abs(pts[i + 1] - t) < EPS ? ks[i + 1] : t > L - EPS ? ks[0] : A; let a = pts[i]; while (i > 0 && ks[i - 1] === A && has(A, pts[i - 1], t)) a = pts[--i];
  const o = { type, t, u, k: A, next };
  if (type === 'replay') return t - 2 * len >= a - .3 * u && has(A, t - 2 * len, t) ? Object.assign(o, { w0: t - len, len }) : null;
  if (type === 'pile'){ if (a > t - 3 * u + .3 * u) return null; const f = face(A, t - 3 * u, t); if (f === null) return null; return Object.assign(o, { w0: t - 3 * u, fy: f && f.fy, most: f ? f.n : 3, wait: f === undefined }); }
  if (A === next || t > L - EPS) return null;
  if (type === 'clin') return a <= t - 2.6 * u && has(next, t - 1.6 * u, t) ? Object.assign(o, { w0: t - 1.5 * u }) : null;
  const w0 = type === 'lent' ? pts[i] : Math.max(a, t - 5.4 * u); return t - w0 >= Math.max(.8, (type === 'lent' ? 2.2 : 4) * u) - .02 && t - w0 <= 6.3 * u && has(A, w0, t) ? Object.assign(o, { w0 }) : null;
}
/* The effects that somebody put somewhere by hand (put: [{ type, a, b }], seconds of the part). A look goes over the cuts: one piece for each shot, only where what it needs is seen. The others end
   on a cut, like everywhere. One that no longer fits is not there: the edit then finds it a place, as if nobody had touched it */
function pieces(P, a, b){ const out = []; for (const c of P.cuts){ const x = Math.max(a, c.a), y = Math.min(b, c.b); if (y - x > .12) out.push({ a: x, b: y, k: c.k }); } return out; }
function byHand(P, put, want){ const out = [], pts = P.cuts.map(c => c.a), ks = P.cuts.map(c => c.k); for (const p of put){ if (!want.includes(p.type)) continue;
    if (ISTYLE.has(p.type)){ const need = NEEDS[p.type]; for (const s of pieces(P, p.a, Math.min(p.b, P.L))){ if (!P.env.has(s.k, s.a, s.b)) continue; const ok = need ? P.env[need](s.k, s.a, s.b) : true; if (ok === null) continue; out.push({ type: p.type, style: true, w0: s.a, t: s.b, u: P.u, k: s.k, wait: ok === undefined, need, fix: p }); } continue; }
    const t = stops(P).find(q => Math.abs(q - p.b) < P.env.near), f = t && holds(P.env, pts, ks, { t }, p.type); if (f) out.push(Object.assign(f, { fix: p })); }
  return out; }
// the moments an effect that is not a look can end on
const stops = P => [...new Set([...P.cuts.map(c => c.a), ...P.spots.map(e => e.t), P.L])].filter(t => t > 0).sort((a, b) => a - b);
const span = e => [e.w0 - (e.style ? 0 : .15), e.t + (SPEED[e.type] ? WHITE_OUT + .1 : e.type === 'clin' ? .5 : 0)], clash = (a, b, l) => l.some(([x, y]) => a < y - EPS && b > x + EPS);
/* where an effect can be moved to: [{ a, b }], one for each beat (or cut) where it fits, the other effects staying where they are (rest). It keeps its length */
const beats = P => { const l = [], st = 2 * P.u; for (let t = P.env.f0 % st; t < P.L + EPS; t += st) l.push(t); for (const c of P.cuts) if (!l.some(t => Math.abs(t - c.a) < P.env.near)) l.push(c.a); if (!l.some(t => Math.abs(t - P.L) < P.env.near)) l.push(P.L); return l.sort((a, b) => a - b); };
const least = P => Math.max(.45, 1.4 * P.u), ALONE = new Set(['flash']);   // (this one blinks: it never starts again on a cut)
const fits = (P, type, a, b, no) => b - a >= least(P) - EPS && b <= P.L + EPS && !clash(a, b, no) && (!ALONE.has(type) || pieces(P, a, b).length < 2) && pieces(P, a, b).every(s => P.env.has(s.k, s.a, s.b));
function places(P, e, rest){ const no = rest.map(span), len = e.b - e.a; if (!ISTYLE.has(e.type)){ const pts = P.cuts.map(c => c.a), ks = P.cuts.map(c => c.k); return stops(P).map(t => holds(P.env, pts, ks, { t }, e.type)).filter(f => f && !f.wait && !clash(...span(f), no)).map(f => ({ a: f.w0, b: f.t })); }
  return beats(P).map(a => { let b = Math.min(P.L, a + len); for (const c of P.cuts) if (Math.abs(c.a - b) < 1.2 * P.u && c.a - a >= least(P) && c.a - a <= len + P.env.near) b = c.a; if (ALONE.has(e.type)) for (const c of P.cuts) if (c.a > a + P.env.near && c.a < b) b = c.a; return { a, b }; }).filter(s => fits(P, e.type, s.a, s.b, no)); }
// where its end can be pulled to: whole beats, four at most
function ends(P, e, rest){ if (!ISTYLE.has(e.type)) return []; const no = rest.map(span), most = Math.min(8 * P.u, 3.3) + P.env.near; return beats(P).filter(b => b > e.a && b - e.a <= most && fits(P, e.type, e.a, b, no)); }
/* the same shots with these effects only (a Set, or a list of names): nothing else moves when one is turned on or off. Never two slow motions in a row,
   one of each kind at most, the repeated shot once; an effect alone comes back every other bar */
function dress(P, want, put = []){
  const every = [...want], fixed = byHand(P, put, every), there = new Set(fixed.map(e => e.type)), busy = fixed.map(e => e.style ? [e.w0 - .5 * P.u, e.t + .5 * P.u] : span(e)), all = every.filter(k => !there.has(k)), W = new Set(all.filter(k => !ISTYLE.has(k))), pts = P.cuts.map(c => c.a), ks = P.cuts.map(c => c.k), tn = TURN[Math.abs(P.seed) % 3].filter(k => W.has(k)), fx = []; let k = 0, pile = 0, left = -9; const alone = W.size === 1;
  const first = P.spots.findIndex(e => W.has(e.type));
  P.spots.forEach((e, i) => { if (alone && P.spots.length > 2 && (left === i - 1 || i + 1 === first)) return; const l = fx.length && left === i - 1 ? fx[fx.length - 1].type : '', mine = W.has(e.type) ? [e.type] : [], order = turn(mine.concat(turn(tn, k, []), W.has('pile') && (alone || !pile) ? ['pile'] : []), 0, alone ? [] : fx);
    for (const type of order){ if (SPEED[type] && (SPEED[l] || fx.some(f => f.type === type)) || type === 'pile' && pile && !alone || type === l && tn.length > 1) continue; const f = holds(P.env, pts, ks, e, type); if (!f || clash(...span(f), busy)) continue; if (type === 'pile') pile++; else k = tn.indexOf(type) + 1; left = i; fx.push(f); return; } });
  const got = [...looks(P, fx, all.filter(k => ISTYLE.has(k)), busy), ...fixed].sort((p, q) => p.t - q.t); return Object.assign({}, P, { fx: got, wait: got.some(e => e.wait) });
}
/* where the styles go. list: the ones chosen, in the order they were. Each covers one shot, or its end from a beat inside it, and stops with the cut: from a bit more than half a second to
   a bit more than a second. One on the first beat of a bar if nothing else is there, else in the middle of the bar; never over another effect nor right after a blink or a flash (3 flashes
   a second at most), never two in a row without the plain picture in between, and the plain picture stays the rule: two styles for three bars at most, unless more were chosen.
   Those that find no place are the first ones that were chosen: the page turns them off */
function looks(P, fx, list, busy = []){
  if (!list.length) return fx; const { u, bar, L, env, cuts, seed } = P, half = bar / 2, near = env.near, shut = l => l.map(e => [e.w0 - .15, e.t + (SPEED[e.type] ? WHITE_OUT + .1 : e.type === 'clin' ? .5 : -.02)]);
  const free = l => { const no = [...shut(l), ...busy], out = []; for (let n = 0, t = env.f0 % half; t < L - u; t += half, n++){ if (t < 1.6 * u) continue; const c = cuts[Math.max(0, cuts.findIndex(c => t < c.b - near))]; if (!c || t < c.a - near) continue; const a = Math.abs(t - c.a) < near ? c.a : t, b = c.b <= a + 4 * u + near ? c.b : a + (u >= .3 ? 3 : 4) * u; if (b - a < Math.max(.5, 1.4 * u) || b > L + EPS || !env.has(c.k, a, b) || no.some(([x, y]) => a < y - EPS && b > x + EPS)) continue; out.push({ a, b, k: c.k, main: Math.abs((t - env.f0) / bar - Math.round((t - env.f0) / bar)) < .1 }); } return out; };
  const pick = l => { const got = []; for (const gap of [2.6 * u, .9 * u]) for (const s of [...l.filter(s => s.main), ...l.filter(s => !s.main)]) if (gap > u || got.length < list.length) if (got.every(g => s.a >= g.b + gap || s.b <= g.a - gap)) got.push(s); return got; };
  let base = fx.slice(), got = pick(free(base)); const twice = () => { for (let i = base.length - 1; i >= 0; i--) if (base.some((e, j) => j !== i && kind(e.type) === kind(base[i].type))) return i; return -1; };
  // no room left: an effect that is there several times gives one of its places, then any of them if there is still no style at all
  while (got.length < list.length && base.length){ let i = twice(); if (i < 0){ if (got.length) break; i = base.length - 1; } base.splice(i, 1); got = pick(free(base)); }
  const most = Math.min(got.length, Math.max(list.length, Math.min(2 * list.length, Math.ceil(L / bar * .6)))), keep = []; got.sort((p, q) => q.main - p.main || p.a - q.a); const pool = got.slice(0, Math.max(most, got.filter(s => s.main).length)).sort((p, q) => p.a - q.a); for (let i = 0; i < most; i++) keep.push(pool[Math.min(pool.length - 1, Math.floor((i + .5) * pool.length / most))]);
  const use = list.slice(-most), put = keep.map(() => null), name = (i, type) => { put[i] = { type, style: true, w0: keep[i].a, t: keep[i].b, u, k: keep[i].k }; };
  /* some need to see something: a face, two hands, or a person with nothing in front. They choose their place first, where it is seen or not looked at yet; the last two can be anywhere, not only at the places kept.
     Nowhere: it is left out */
  const spots = free(base), left = use.filter(k => !NEEDS[k]); for (const k of Object.keys(NEEDS)) if (use.includes(k)){ const ask = s => env[NEEDS[k]](s.k, s.a, s.b), idx = keep.map((_, i) => i).filter(i => !put[i]).sort((p, q) => (p + seed) % most - (q + seed) % most), l = idx.map(i => [i, keep[i]]);
    if (NEEDS[k] !== 'seen') for (const i of idx) for (const s of spots) if (keep.every((g, j) => j === i || s.a >= g.b + .9 * u || s.b <= g.a - .9 * u)) l.push([i, s]);
    const got = l.map(([i, s]) => [i, s, ask(s)]).filter(x => x[2] !== null), x = got.find(x => x[2]) || got[0]; if (x){ keep[x[0]] = x[1]; name(x[0], k); put[x[0]].wait = x[2] === undefined; put[x[0]].need = NEEDS[k]; } }
  let j = 0; if (left.length) put.forEach((e, i) => { if (!e) name(i, left[(j++ + seed) % left.length]); });
  return [...base, ...put.filter(Boolean)].sort((p, q) => p.t - q.t);
}
const cutOf = (P, p) => { let i = P.cuts.findIndex(c => p < c.b - 1e-6); return i < 0 ? P.cuts.length - 1 : i; };
/* what is shown at the moment p of the part. k: the take of the plain edit, at the song's time. fx: null, or what a subscriber sees there instead:
   { k } another take, { back } the picture shown this long before, { bands, fy } the same shot several times, { slow, at } the take's own slowed time, { style, at } a look, since when.
   white: how white the picture is (0 to 1) */
function at(P, p){
  const i = cutOf(P, p), o = { i, k: P.cuts[i].k, p, fx: null, white: 0 };
  for (const e of P.fx){ if (e.wait) continue; if (e.style){ if (p >= e.w0 - EPS && p < e.t - EPS) o.fx = { style: e, at: p - e.w0 }; continue; } const d = p - e.t;
    if (SPEED[e.type] && d > -WHITE_IN && d < WHITE_OUT) o.white = d < 0 ? 1 + d / WHITE_IN : 1 - d / WHITE_OUT;
    if (p < e.w0 - EPS || p >= e.t - EPS) continue;
    if (e.type === 'clin'){ const w = Math.min(.1, e.u * .3); if ([1.5, 1, .5].some(h => p >= e.t - h * e.u - EPS && p < e.t - h * e.u + w - EPS)) o.fx = { k: e.next }; }
    else if (e.type === 'replay') o.fx = { back: e.len };
    else if (e.type === 'pile') o.fx = { bands: p < e.t - 2 * e.u - EPS ? 2 : e.most, fy: e.fy };
    else o.fx = { slow: e, at: e.w0 + slowT(e.type, e.t - e.w0, p - e.w0) }; }
  return o;
}
// where the band of a repeated shot is taken in the picture (0 to 1), so that the whole face is in it. h: how much of the picture's height it shows
const band = (h, fy) => Math.max(0, Math.min(1 - h, fy - PILE_AT * h));
/* does the face fit whole in a band of this height between two moments of a take? rows: [x, y, w, h, score] or null, every 0.2 s, for a picture that fills the frame */
function faceFits(rows, a, b, h = 1 / 3){ const l = []; for (let i = Math.max(0, Math.floor(a / .2)); i <= Math.min(rows.length - 1, Math.ceil(b / .2)); i++) l.push(rows[i]); if (l.some(f => f === undefined) || !l.length) return undefined;
  const got = l.filter(f => f && f[4] >= .5); if (got.length < 2 || got.length < l.length - 1) return null; const top = Math.min(...got.map(f => f[1])), bot = Math.max(...got.map(f => f[1] + f[3])), mid = (top + bot) / 2; if (got.some(f => { const x = f[0] + f[2] / 2; return x < .2 || x > .8; })) return null;
  const from = band(h, mid); return top >= from + .013 && bot <= from + h - .003 ? mid : null; }
// three times if the face is small enough, else twice, else not at all
function faceIn(rows, a, b, h = 1 / 3){ const x = faceFits(rows, a, b, h); if (x !== null) return x === undefined ? x : { fy: x, n: 3 }; const y = faceFits(rows, a, b, h * 1.5); return y == null ? null : { fy: y, n: 2 }; }
// the first picture shown from this moment on (30 a second): the looks are worked out on exactly the pictures that are shown, a flash in the take would show it
const onFrame = t => Math.ceil(t * 30 - .5 - 1e-3) / 30;
root.Montage = { places, ends, onFrame, STYLES, NEEDS, TYPES, SPEED, plan, dress, at, band, faceFits, faceIn, slowT, eighth, rng };
})(typeof window === 'undefined' ? globalThis : window);

/* ralenti.js */
/* A smooth slow motion (approved by the owner on 29/12, branch claude/project-thread-f0o8r9, « très très beau, c'est parfait »).
   A take has 30 pictures a second: slowed down, each one would stay 2 or 3 times on the screen and it stutters. The pictures in between are made:
   the movement between two pictures of the take is measured both ways (flowKit, on small grey copies, in a worker), then both are moved to the
   moment asked for and blended by the graphics chip.
   Ralenti.ready(key, …) measures the movements of a slowed shot ahead of time, in the background; only they are kept, not the pictures (a phone
   has little memory). Ralenti.at(key, us, two, …) makes the picture of any moment from the two pictures of the take around it, or gives null */
window.Ralenti = (() => {
'use strict';
function flowKit(){
  /* a small grey picture, then half its size again and again, each with its slopes */
  function pyr(G, w, h){
    const P = [{ I: G, w, h }];
    while (P.length < 5 && Math.min(P[P.length-1].w, P[P.length-1].h) >= 40){ const p = P[P.length-1], W2 = p.w >> 1, H2 = p.h >> 1, o = new Float32Array(W2 * H2);
      for (let y=0; y<H2; y++) for (let x=0; x<W2; x++){ const i = 2*y*p.w + 2*x; o[y*W2+x] = (p.I[i] + p.I[i+1] + p.I[i+p.w] + p.I[i+p.w+1]) / 4; }
      P.push({ I: o, w: W2, h: H2 }); }
    for (const p of P){ const n = p.w * p.h, gx = p.gx = new Float32Array(n), gy = p.gy = new Float32Array(n), I = p.I;
      for (let y=0; y<p.h; y++) for (let x=0; x<p.w; x++){ const i = y*p.w + x; gx[i] = (I[x < p.w-1 ? i+1 : i] - I[x ? i-1 : i]) / 2; gy[i] = (I[y < p.h-1 ? i+p.w : i] - I[y ? i-p.w : i]) / 2; } }
    return P;
  }
  function flowBlur(F, w, h){   // a 7-tap bell, both ways, on the two parts of the movement
    const K = [0.27, 0.216, 0.111, 0.037], T = new Float32Array(F.length);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) for (let c=0; c<2; c++){ let s = K[0] * F[2*(y*w+x)+c]; for (let k=1; k<4; k++) s += K[k] * (F[2*(y*w+Math.max(0, x-k))+c] + F[2*(y*w+Math.min(w-1, x+k))+c]); T[2*(y*w+x)+c] = s; }
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) for (let c=0; c<2; c++){ let s = K[0] * T[2*(y*w+x)+c]; for (let k=1; k<4; k++) s += K[k] * (T[2*(Math.max(0, y-k)*w+x)+c] + T[2*(Math.min(h-1, y+k)*w+x)+c]); F[2*(y*w+x)+c] = s; }
  }
  /* for each pixel of a, where it is in b. Dense inverse search (Kroeger 2016): small squares are followed from the smallest copy up
     to the largest, each from where the squares of the copy before had gone, then averaged by how well they match, and smoothed */
  function flowOf(A, B, iters){
    const S = 8, ST = 4; let F = null, fw = 0, fh = 0;
    const T = new Float32Array(64), DX = new Float32Array(64), DY = new Float32Array(64);
    for (let l=A.length-1; l>=0; l--){
      const a = A[l], b = B[l], w = a.w, h = a.h, I = a.I, J = b.I, N = new Float32Array(2*w*h), WT = new Float32Array(w*h);
      const nx = Math.floor((w - S) / ST) + 1, ny = Math.floor((h - S) / ST) + 1, U = new Float32Array(nx * ny), V = new Float32Array(nx * ny);
      // how badly a square matches when it is moved by (u, v), and optionally the push to give it
      let pu = 0, pv = 0;
      const err = (x0, y0, u, v, mean) => {
        let X = x0 + u, Y = y0 + v; X = X < 0 ? 0 : X > w - S - 1.001 ? w - S - 1.001 : X; Y = Y < 0 ? 0 : Y > h - S - 1.001 ? h - S - 1.001 : Y;
        const ix = X | 0, iy = Y | 0, fx = X - ix, fy = Y - iy, k00 = (1-fx)*(1-fy), k10 = fx*(1-fy), k01 = (1-fx)*fy, k11 = fx*fy; let s = 0, m = 0, bx = 0, by = 0;
        for (let y=0, k=0; y<S; y++){ let j = (iy + y) * w + ix; for (let x=0; x<S; x++, k++, j++){ const d = k00*J[j] + k10*J[j+1] + k01*J[j+w] + k11*J[j+w+1] - T[k]; m += d; s += d*d; bx += d * DX[k]; by += d * DY[k]; } }
        m /= 64; pu = bx - m * mean[0]; pv = by - m * mean[1]; return s - 64 * m * m;
      }, mean = [0, 0];
      for (let q=0; q<ny; q++) for (let p=0; p<nx; p++){
        const x0 = p * ST, y0 = q * ST; let hxx = 0, hyy = 0, hxy = 0, sx = 0, sy = 0;
        for (let y=0, k=0; y<S; y++) for (let x=0; x<S; x++, k++){ const i = (y0+y)*w + x0 + x, gx = a.gx[i], gy = a.gy[i]; T[k] = I[i]; DX[k] = gx; DY[k] = gy; hxx += gx*gx; hyy += gy*gy; hxy += gx*gy; sx += gx; sy += gy; }
        mean[0] = sx; mean[1] = sy; hxx -= sx*sx/64; hyy -= sy*sy/64; hxy -= sx*sy/64; hxx += 8; hyy += 8;
        const det = hxx*hyy - hxy*hxy; let u = 0, v = 0;
        if (F){ const cx = Math.min(fw-1, (x0 + 4) >> 1), cy = Math.min(fh-1, (y0 + 4) >> 1), i = 2*(cy*fw+cx); u = 2*F[i]; v = 2*F[i+1]; }
        let best = err(x0, y0, u, v, mean), bu = u, bv = v, ppu = pu, ppv = pv;
        // a neighbour already followed may know better
        for (const i of [p ? q*nx+p-1 : -1, q ? (q-1)*nx+p : -1]) if (i >= 0){ const e = err(x0, y0, U[i], V[i], mean); if (e < best * 0.9){ best = e; bu = U[i]; bv = V[i]; ppu = pu; ppv = pv; } }
        const u0 = bu, v0 = bv; u = bu; v = bv;
        if (det > 1e-3 && best > 64) for (let it=0; it<iters; it++){
          const du = (hyy*ppu - hxy*ppv) / det, dv = (hxx*ppv - hxy*ppu) / det; u -= du; v -= dv;
          if (Math.abs(u-u0) > S || Math.abs(v-v0) > S) break;
          const e = err(x0, y0, u, v, mean); ppu = pu; ppv = pv; if (e < best){ best = e; bu = u; bv = v; } else if (e > best * 1.3) break;
          if (du*du + dv*dv < 0.0025) break;
        }
        U[q*nx+p] = bu; V[q*nx+p] = bv;
      }
      for (let q=0; q<ny; q++) for (let p=0; p<nx; p++){ const u = U[q*nx+p], v = V[q*nx+p], iu = Math.round(u), iv = Math.round(v), x0 = p*ST, y0 = q*ST;
        for (let y=y0; y<y0+S; y++) for (let x=x0; x<x0+S; x++){ const i = y*w+x, X = Math.max(0, Math.min(w-1, x+iu)), Y = Math.max(0, Math.min(h-1, y+iv)), d = Math.abs(J[Y*w+X] - I[i]), k = 1 / Math.max(1, d); N[2*i] += k*u; N[2*i+1] += k*v; WT[i] += k; } }
      for (let y=0; y<h; y++) for (let x=0; x<w; x++){ const i = y*w+x; if (WT[i] > 0){ N[2*i] /= WT[i]; N[2*i+1] /= WT[i]; } else { const j = Math.min(y, (ny-1)*ST+S-1)*w + Math.min(x, (nx-1)*ST+S-1); N[2*i] = N[2*j]; N[2*i+1] = N[2*j+1]; } }
      flowBlur(N, w, h); F = N; fw = w; fh = h;
    }
    return F;
  }
  /* both ways, side by side: [to b x, y, to a x, y] per pixel, as parts of the picture */
  return (a, b, w, h) => { const A = pyr(a, w, h), B = pyr(b, w, h), f = flowOf(A, B, 5), g = flowOf(B, A, 5), o = new Float32Array(4 * w * h);
    for (let i=0; i<w*h; i++){ o[4*i] = f[2*i] / w; o[4*i+1] = f[2*i+1] / h; o[4*i+2] = g[2*i] / w; o[4*i+3] = g[2*i+1] / h; } return o; };
}
const VS = '#version 300 es\nout vec2 p; void main(){ vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }';
// where the two moved pictures disagree (a hand hidden, too fast), the nearest one in time wins: no double contour
const FS = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 p; out vec4 o; uniform sampler2D A, B, F; uniform float s;
void main(){ vec4 f = texture(F, p); vec2 a = p - (1. - s) * s * f.xy + s * s * f.zw, b = p + (1. - s) * (1. - s) * f.xy - s * (1. - s) * f.zw;
  float e = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++){ vec2 d = vec2(i, j) * vec2(.0075, .0042); e += dot(abs(textureLod(A, a + d, 1.).rgb - textureLod(B, b + d, 1.).rgb), vec3(85. / 9.)); }
  float k = clamp((e - 14.) / 30., 0., 1.), w = mix(s, 1. / (1. + exp(-(s - .5) * 14.)), k);
  o = vec4(mix(textureLod(A, a, 0.).rgb, textureLod(B, b, 0.).rgb, w), 1.); }`;
let G = null, no = !window.VideoDecoder, lost = 0, W = null, id = 0, here = null, big = null, sm = null, turn = Promise.resolve(); const wait = new Map(), sets = new Map(), doing = new Map(), me = { force: false, ms: null };
function chip(){ if (G || no) return G;
  try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false }); if (!gl) throw new Error('no WebGL2');
    const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]){ const x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(pr, x); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('program refused');
    gl.useProgram(pr); ['A', 'B', 'F'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(pr, n), i)); const g = { cv, gl, s: gl.getUniformLocation(pr, 's'), lost: false };
    cv.addEventListener('webglcontextlost', () => { g.lost = true; if (G === g){ G = null; sets.clear(); if (++lost > 2) no = true; } }); G = g; } catch(e){ no = true; console.warn('slow motion', e.message); }
  return G; }
function tex(g, img, fw, fh){ const gl = g.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fw ? gl.LINEAR : gl.LINEAR_MIPMAP_NEAREST);
  if (fw) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.FLOAT, img); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); } return t; }
// the movement, in a worker (the page stays free); no worker here: on the page
function flow(a, b, w, h){
  if (W === null) try { const u = URL.createObjectURL(new Blob(['const F = (' + flowKit + ')(); onmessage = e => { const d = e.data, r = F(d.a, d.b, d.w, d.h); postMessage({ id: d.id, r }, [r.buffer]); };'], { type: 'text/javascript' })), k = W = new Worker(u);
    k.onmessage = e => { const q = wait.get(e.data.id); wait.delete(e.data.id); if (q) q.ok(e.data.r); }; k.onerror = () => { W = false; for (const q of wait.values()) q.here(); wait.clear(); }; } catch(e){ W = false; }
  const self = () => (here = here || flowKit())(a, b, w, h); if (!W) return Promise.resolve(self()); return new Promise(ok => { const i = ++id; wait.set(i, { ok, here: () => ok(self()) }); W.postMessage({ id: i, a, b, w, h }); }); }
// the small grey copy of a picture of the take, as it fills the frame
function grey(f, paint, w, h){ big = big || document.createElement('canvas'); sm = sm || document.createElement('canvas'); if (big.width !== w || big.height !== h){ big.width = w; big.height = h; } paint(big.getContext('2d'), f, w, h);
  const k = 320 / Math.max(w, h), gw = Math.round(w * k / 4) * 4, gh = Math.round(h * k / 4) * 4; if (sm.width !== gw || sm.height !== gh){ sm.width = gw; sm.height = gh; } const x = sm.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, gw, gh);
  const d = x.getImageData(0, 0, gw, gh).data, q = new Float32Array(gw * gh); for (let i = 0; i < q.length; i++) q[i] = .299 * d[4 * i] + .587 * d[4 * i + 1] + .114 * d[4 * i + 2]; return { ts: f.timestamp, q, gw, gh }; }
// a cut inside the take itself (a video that was already edited): nothing goes from one picture to the other, the nearest one is shown as it is
const near = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i += 5, n++) s += Math.abs(a[i] - b[i]); return s / n < 26; };
const drop = o => { if (G && !G.lost) for (const t of [...o.f.values(), ...o.t.values()]) G.gl.deleteTexture(t); };
/* how big the pictures can be here: measured once, on a small one, before anything plays (the first drawing also makes the graphics chip prepare its program).
   A device that would take more than 14 ms for each picture gets smaller ones, or no slow motion at all: it never makes the preview stutter */
let pace = null; function warm(w, h){ if (pace != null) return pace > 0; const g = chip(); if (!g){ pace = 0; return false; } const gl = g.gl, px = new Uint8Array(4), k = .5, c = document.createElement('canvas'), W0 = c.width = Math.round(w * k), H0 = c.height = Math.round(h * k), A = tex(g, c), B = tex(g, c), F = tex(g, new Float32Array(64), 4, 4);
  g.cv.width = W0; g.cv.height = H0; [A, B, F].forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1f(g.s, .5); const go = (x, y) => { const t = performance.now(); gl.viewport(0, 0, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
  go(8, 8); let ms = Infinity; for (let i = 0; i < 3 && (i < 1 || ms < 40); i++) ms = Math.min(ms, go(W0, H0)); for (const t of [A, B, F]) gl.deleteTexture(t); me.ms = ms; pace = me.force || ms * 4 < 14 ? 1 : ms * 2.25 < 14 ? .75 : ms < 14 ? .5 : 0; if (!pace){ no = true; console.info('slow motion: too slow to draw here'); } return pace > 0; }
/* reader: a reader of the take of its own. a, b: seconds in the take. paint(g, picture, w, h). w, h: how big the pictures are. go(): false to give up */
function ready(key, { reader, a, b, paint, w, h, go }){ if (sets.has(key)) return Promise.resolve(true); if (doing.has(key)) return doing.get(key); if (!warm(w, h)) return Promise.resolve(false); w = Math.round(w * pace / 2) * 2; h = Math.round(h * pace / 2) * 2;
  const job = turn = turn.catch(() => {}).then(async () => { const g = chip(), o = { f: new Map(), t: new Map(), w, h }; let rd = null, ok = false;
    try { if (!g || !go()) return false; rd = reader(); let prev = null, x = Math.max(0, a);
      for (;;){ if (!go() || g.lost) return false; const two = await rd.pair(x); if (!two) throw new Error('no picture');
        for (const f of prev ? [two.b] : [two.a, two.b]){ if (!f || prev && f.timestamp <= prev.ts) continue; const q = grey(f, paint, w, h); if (prev && near(prev.q, q.q)){ const F = await flow(prev.q, q.q, q.gw, q.gh); if (g.lost) return false; o.f.set(prev.ts, tex(g, F, q.gw, q.gh)); } prev = q; }
        if (!two.b || prev.ts >= b * 1e6) break; x = Math.max(prev.ts / 1e6 + 1e-4, prev.ts / 1e6 + .028 - 1 / Math.max(1, rd.sp.fps)); await new Promise(r => setTimeout(r, 4)); }
      if (o.f.size < 2) throw new Error('too short'); while (sets.size > 5){ const [k0, o0] = sets.entries().next().value; sets.delete(k0); drop(o0); } sets.set(key, o); ok = true; return true; }
    catch(e){ console.warn('slow motion', e && e.message); return false; } finally { if (rd) rd.close(); if (!ok) drop(o); doing.delete(key); } }); doing.set(key, job); return job; }
// two: the pictures of the take around us, { a, b }
function at(key, us, two, paint){ const o = G && !G.lost && sets.get(key); if (!o || !two || !two.a) return null; const F = o.f.get(two.a.timestamp); if (!F || !two.b) return null; sets.delete(key); sets.set(key, o); const g = G, gl = g.gl, { w, h } = o;
  const T = f => { let t = o.t.get(f.timestamp); if (!t){ big = big || document.createElement('canvas'); if (big.width !== w || big.height !== h){ big.width = w; big.height = h; } paint(big.getContext('2d'), f, w, h); t = tex(g, big); o.t.set(f.timestamp, t); while (o.t.size > 3){ const [k, x] = o.t.entries().next().value; o.t.delete(k); gl.deleteTexture(x); } } return t; }, A = T(two.a), B = T(two.b);
  if (g.cv.width !== w || g.cv.height !== h){ g.cv.width = w; g.cv.height = h; } gl.viewport(0, 0, w, h); [A, B, F].forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform1f(g.s, Math.max(0, Math.min(1, (us - two.a.timestamp) / (two.b.timestamp - two.a.timestamp)))); gl.drawArrays(gl.TRIANGLES, 0, 3); return g.cv; }
// the pictures of a slow motion that has passed (key), or of all of them, are given back. What was measured stays, except for an export's (all), never used twice
const calm = o => { if (G && !G.lost) for (const t of o.t.values()) G.gl.deleteTexture(t); o.t.clear(); };
function rest(key){ if (key){ const o = sets.get(key); if (o) calm(o); return; } for (const [k, o] of sets) if (k.startsWith('export')){ sets.delete(k); drop(o); } else calm(o); for (const c of [big, sm, G && G.cv]) if (c) c.width = c.height = 1; }
return Object.assign(me, { ready, rest, at, warm, has: k => !!(G && sets.has(k)) });
})();

/* styles.js */
/* The styles (asked for by the owner on 30/12: « on devrait aussi l'ajouter à stalak, ils sont super stylés »): looks laid over a short moment of the snippet, the ones of the
   reels he sent, made again from scratch (recipes: « Carnet de montage des clips de rap », fx.py and fx2.py). He sorted them himself the same evening: only the ones he keeps are
   here. Each starts right on the beat (montage.js says where).
   What a look needs to know of the pictures (who is there, what is bright, where the face is, what moves, how near things are) is worked out ahead of time, in the
   background (visage.mjs), small: Styles.ready(key, …). Then Styles.at(key, …) draws any picture of the moment with the graphics chip: the same drawing for the preview
   and for the video that is saved, at any size. All sizes below are those of a picture 1080 wide.
   Nothing is asked of the person: no picture leaves the phone. */
window.Styles = (() => {
'use strict';
const pal = (...l) => l.flatMap(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255));
/* p: how far apart the dots are, rel: how high the bright ones rise, bg: how much of what is behind is seen, g: contrast, glow: [how wide, how strong], sp: sparkles [how many, how big, colour], sh: colours apart on the edges */
const DOTS = {
  chaleur: { p: 12, rel: 1.6, bg: .75, g: 1.5, pal: pal('#140028', '#5a0a96', '#e11446', '#ff6e0a', '#ffbe14', '#ffe15a'), glow: [16, .8], sp: [3, 46] },
  fantome: { p: 10, rel: 1.6, bg: .5, g: 1.5, pal: pal('#0c0e16', '#323e5a', '#6e82aa', '#becdeb', '#ffffff'), glow: [16, .8], sp: [8, 46] },
  paillettes: { p: 9, rel: 1.6, bg: .8, g: 1.5, pal: pal('#1e0808', '#782d2d', '#cd6e64', '#f5beaa', '#fff0e1'), glow: [20, .9], sp: [60, 95] },
  glace: { p: 8, rel: 1.6, bg: .5, g: 1.5, pal: pal('#040e12', '#144655', '#4696a5', '#aae1e1', '#f5ffff'), glow: [16, .8], sh: 5, sp: [3, 46] },
  vide: { p: 14, rel: 2, bg: .8, g: 1.5, pal: pal('#190008', '#820023', '#e10f3c', '#ff466e', '#ffc8d2'), glow: [26, 1], sh: 7, sp: [4, 46] },
  etoiles: { p: 11, rel: 1.4, bg: .35, g: 1.5, pal: pal('#020823', '#0a3296', '#287deb', '#82d7ff', '#ffffff'), glow: [16, .8], sp: [9, 46] } };
const FIRE = pal('#460000', '#be1405', '#f0500a', '#fa9619', '#ffe146', '#fffaaa'), PINK = pal('#5a0028', '#eb2878', '#ff96c3', '#ffebf5', '#ffffff'), CODE = 'ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789', ASCII = ' .:-=+x%#&8@W';
const FPS = 30, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), VS = '#version 300 es\nout vec2 p; void main(){ vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }';
/* A: the picture. D: what is known of it, small (light, edges, person). M: the 6 x 10 tables that even out its light. L: how lit each place of the look is. R: V / 1080 pixels */
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 p; out vec4 o; uniform sampler2D A, D, M, L, G; uniform vec2 S, V; uniform vec4 F; uniform vec3 P[6]; uniform int N; uniform float t, q, a, b, c, d;
vec3 ramp(float x){ x = clamp(x, 0., 1.) * float(N - 1); int i = min(int(x), N - 2); return mix(P[i], P[i + 1], x - float(i)); }
float hash(vec2 v){ vec3 z = fract(vec3(v.xyx) * .1031); z += dot(z, z.yzx + 33.33); return fract((z.x + z.y) * z.z); }
float face(vec2 u){ vec2 e = (u - F.xy) / max(F.zw, vec2(.001)); return F.z > 0. ? 1. - smoothstep(.75, 1.2, length(e)) : 0.; }
float even(vec2 u){ float l = dot(texture(A, u).rgb, vec3(.299, .587, .114)), x = (l * 255. + .5) / 256.; vec2 g = clamp(u * vec2(6., 10.) - .5, vec2(0.), vec2(5., 9.)), i = floor(g), f = g - i, j = min(i + 1., vec2(5., 9.));
  #define TB(X, Y) texture(M, vec2(x, ((Y) * 6. + (X) + .5) / 60.)).r
  return mix(mix(TB(i.x, i.y), TB(j.x, i.y), f.x), mix(TB(i.x, j.y), TB(j.x, j.y), f.x), f.y); }
`;
const FS = {
  // how lit: the person stands out, what is behind is only its edges. a: how much of the back, b: contrast
  lit: `void main(){ vec4 k = texture(D, p); float h = face(p), f = clamp((k.r - .12) / .75, 0., 1.), s = clamp((k.r - .2) / .72, 0., 1.); float per = pow(f, b) * (1. - h) * .8 + pow(s, b * 1.35) * .92 * h; o = vec4(vec3(clamp(mix(k.g * a, per, k.b), 0., 1.)), 1.); }`,
  // round dots, bigger and higher where it is bright. a: how far apart, b: how high. (L is a drawing of ours: its top is at the bottom)
  dots: `void main(){ vec2 x = p * V, n = floor(x / a); vec3 k = vec3(0.); float aa = V.x / S.x * .7; int up = int(ceil(b)); for (int j = -1; j <= up; j++) for (int i = -1; i < 2; i++){ vec2 e = n + vec2(i, j) + .5, u = e * a / V; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) continue; u.y = 1. - u.y; float l = textureLod(L, u, 0.).r; if (l < .07) continue; float z = textureLod(L, u, 1.6).r;
    vec2 m = (e + vec2(b * .35 * (z - .5), -b * z)) * a; float r = a * (.17 + .36 * l); k = mix(k, ramp(l), 1. - smoothstep(r - aa, r + aa, length(x - m))); } o = vec4(k, 1.); }`,
  // letters chosen by the light, the colours of a fire. a, b: size of a cell, c: how many letters
  feu: `void main(){ vec2 x = p * V, e = vec2(a, b), n = floor(x / e), u = (n + .5) * e / V; float l = textureLod(L, vec2(u.x, 1. - u.y), 0.).r; l = clamp(pow(l, 1.05) * 1.18 + (hash(n + floor(t / 2.) * 7.13) - .5) * .06, 0., 1.); float i = floor(l * (c - 1.) + .5); vec2 f = fract(x / e); o = vec4(ramp(l) * texture(G, vec2((i + f.x) / c, f.y)).r, 1.); }`,
  // green letters that fall in columns, over the light of the picture
  code: `void main(){ vec2 x = p * V, e = vec2(a, b), n = floor(x / e), u = (n + .5) * e / V, f = fract(x / e); float l = clamp(textureLod(L, vec2(u.x, 1. - u.y), 0.).r * 1.5, 0., 1.), k = hash(n), rows = V.y / b, s = .7 + 1.1 * hash(vec2(n.x, 3.)), y0 = rows * hash(vec2(n.x, 9.)); float i = floor(mod(k * c + floor((t + k * 35.) / 5.), c)), z = mod(y0 + s * t - n.y, rows * .62), tr = exp(-z / 11.), v = pow(l, .8) * (.8 + .6 * tr) + .08 * tr;
    vec3 w = vec3(v * .333, min(v * 1.12, 1.), v * .373); if (z < 1. && hash(n + 5.) < .8) w = vec3(.8, .96, .784); o = vec4(w * texture(G, vec2((i + f.x) / c, f.y)).r, 1.); }`,
  nuit: `void main(){ float l = pow(clamp((even(p) - .08) * 1.05, 0., 1.), 1.25), g = max(4., 3.4 * V.x / S.x); vec2 n = floor(p * V / 2.); l += (hash(n + mod(t, 97.) * 13.7) + hash(n.yx + mod(t, 89.) * 5.3) - 1.) * .11; l *= .9 + .1 * cos(p.y * V.y / g * 6.2832); l = max(l, 0.); o = vec4(l * l * .588 + l * .118, l * .882 + .03, l * l * .588 + l * .137, 1.); }`,
  negatif: `void main(){ o = vec4(ramp(1. - even(p)), 1.); }`,
  // the picture with the person as its transparency, half size: kept for the copies
  tenue: `void main(){ o = vec4(texture(A, p).rgb, smoothstep(.25, .75, texture(D, p).b)); }`,
  // big pixels, few colours, nothing behind the person
  gros: `void main(){ vec3 y = texture(A, p).rgb; float l = dot(y, vec3(.299, .587, .114)), e = mix(l, even(p), .45); y *= clamp(e / max(l, .04), .8, 2.2); y = clamp((y - .22) * 1.38, 0., 1.); y = floor(y * 9.8 + .5) / 9.8; o = vec4(y * step(.5, texture(D, p).b), 1.); }`,
  // L: the drawing, its halo is in G. a: how strong, b: how far the colours go apart
  fin: `void main(){ vec2 u = vec2(p.x, 1. - p.y); vec3 y = texture(L, u).rgb + a * texture(G, u).rgb; if (b > 0.){ float x = b / V.x; y.r = texture(L, u + vec2(x, 0.)).r + a * texture(G, u + vec2(x, 0.)).r; y.b = texture(L, u - vec2(x, 0.)).b + a * texture(G, u - vec2(x, 0.)).b; } o = vec4(min(y, 1.), 1.); }`,
  // one way of the halo. a, b: the step
  flou: `void main(){ vec2 u = vec2(p.x, 1. - p.y), k = vec2(a, b); vec3 y = texture(L, u).rgb * .1964; y += (texture(L, u + k * 1.41).rgb + texture(L, u - k * 1.41).rgb) * .2969; y += (texture(L, u + k * 3.29).rgb + texture(L, u - k * 3.29).rgb) * .0945; y += (texture(L, u + k * 5.2).rgb + texture(L, u - k * 5.2).rgb) * .0104; o = vec4(y, 1.); }` };
// the edge of the person, or of what is near, follows the colours of the picture: the small map is laid back on it with care
const FINE = `vec4 fine(vec2 u){ vec2 z = vec2(textureSize(D, 0)), x = u * z - .5, n = floor(x); vec3 k = texture(A, u).rgb; float l = max(0., log2(float(textureSize(A, 0).x) / z.x) - .5); vec4 s = vec4(0.); float w = 0.; for (int j = -1; j < 3; j++) for (int i = -1; i < 3; i++){ vec2 m = n + vec2(i, j), e = (m + .5) / z; vec3 y = textureLod(A, e, l).rgb - k; vec2 f = m - x; float g = exp(-dot(f, f) * .45 - dot(y, y) * 30.) + 1e-5; s += texture(D, e) * g; w += g; } return s / w; }
  float who(vec2 u){ return smoothstep(.3, .7, fine(u).b); } vec2 fold(vec2 u){ return 1. - abs(1. - mod(u, 2.)); }
  float soft(vec2 v){ vec2 i = floor(v), f = fract(v); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
`;
Object.assign(FS, {
  // near is bright, far is dark, and nothing else on it (the owner, 30/12: « je veux aucun texte, écriture etc dessus, juste l'effet »)
  // in the row of buttons (a = 0) a rough guess stands for it. The edges have a little colour, and thin lines run down the picture
  relief: `uniform sampler2D C1; ` + FINE + `float z(vec2 u){ vec2 n = vec2(textureSize(C1, 0)), x = u * n - .5, i = floor(x), f = x - i, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), m = w1 + w2, c = (i + .5 + w2 / m) / n, l = (i - .5) / n, r = (i + 2.5) / n;
      #define Z(X, Y) texture(C1, vec2(X, Y)).r
      return clamp((Z(c.x, l.y) * m.x * w0.y + Z(l.x, c.y) * w0.x * m.y + Z(c.x, c.y) * m.x * m.y + Z(r.x, c.y) * w3.x * m.y + Z(c.x, r.y) * m.x * w3.y) / (m.x * w0.y + w0.x * m.y + m.x * m.y + w3.x * m.y + m.x * w3.y), 0., 1.); }
    // what is as near as the person, or nearer, is bright; the rest is held back (b: how near the person is)
    float lit(float k, float m){ return min((pow(k, .85) * .86 + .05) * (.62 + .38 * m) * 1.05, 1.) * .922; } float lt(float k){ return lit(k, smoothstep(b - .1, b, k)); }
    void main(){ if (a < .5){ vec4 k = fine(p); o = vec4(vec3(lit(k.a, max(smoothstep(.3, .7, k.b), smoothstep(.35, .6, k.a)))), 1.); return; } float e = 2. / V.x; vec3 y = vec3(lt(z(p - vec2(e, 0.))), lt(z(p)), lt(z(p + vec2(e, 0.)))); y *= 1. - .055 * (1. - smoothstep(.3, .5, abs(fract(p.x * V.x / 5.) - .5))); o = vec4(y + (hash(floor(p * S)) - .5) / 255., 1.); }`,
  gris: `void main(){ o = vec4(vec3(1. - dot(texture(A, p).rgb, vec3(.299, .587, .114))), 1.); }`,
  // an old television: lines, a wave that goes down, colours apart
  tele: `vec3 un(vec2 u){ if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec3(0.); vec2 e = vec2(4. / V.x, 0.), s = vec2(5. / V.x, 0.); vec3 k = vec3(texture(A, u - s).r, texture(A, u).g, texture(A, u + s).b); return k * .5 + (texture(A, u + e).rgb + texture(A, u - e).rgb) * .25; }
    void main(){ vec2 x = p * V, z = p * 2. - 1.; float r = dot(z, z), y0 = mod(t * .045, 1.4) * V.y, w = exp(-pow((x.y - y0) / 70., 2.)); vec2 u = .5 + z * (1. + .035 * r) * .5; u.x += 5. * sin(x.y / 9. + t * 2.) * (.25 + 2.2 * w) / V.x; vec3 k = un(u); float l = dot(k, vec3(.3333)); k = clamp(((l + (k - l) * 1.55) * 1.12 - .5) * 1.25 + .463, 0., 1.) * vec3(.88, 1.04, 1.12);
    float g = max(7., 3.6 * V.x / S.x); k *= .52 + .62 * (.5 + .5 * cos(6.2832 * (x.y + t * 1.5) / g)); k *= (1. + .25 * w) * (1. - .45 * clamp(r - .6, 0., 1.)); o = vec4(k, 1.); }`,
  // a sheet that was crumpled: r its light and shade, g its white folds. a: which one
  plis: FINE + `void main(){ vec2 x = vec2(p.x, 1. - p.y) * vec2(540., 960.), w = x + 7. * vec2(soft(x / 32. + a * 17.) + .4 * soft(x / 12. + a), soft(x / 32. + a * 31.) + .4 * soft(x / 12. - a)); float s = 0., c = 0.; for (int i = 0; i < 34; i++){ vec2 k = vec2(float(i) * 3.7 + a * 41., a * 13. + float(i)); float n = hash(k) * 3.1416, L = 90. + 330. * hash(k + 1.), g = hash(k + 2.) < .5 ? -1. : 1.; vec2 m = vec2(hash(k + 3.) * 540., hash(k + 4.) * 960.), v = vec2(sin(n), -cos(n)); float d = dot(w - m, v), l = dot(x - m, vec2(cos(n), sin(n))), e = pow(clamp(1. - abs(l) / L, 0., 1.), .6);
      s += g * e * .045 * (v.x + v.y) * tanh(clamp(d / 2., -4., 4.)) * (1. - smoothstep(45., 65., abs(d))); c += exp(-d * d / 2.6) * e * pow(hash(k + 5.), 2.) * smoothstep(-.5, .2, soft(x / 2.5 + k)); } o = vec4(.5 + s, c * .8, 0., 1.); }`,
  papier: `uniform sampler2D C1; void main(){ vec2 h = vec2(hash(vec2(a, 1.)), hash(vec2(a, 2.))) - .5, x = (p - .5) * V - h * 14.; float n = (hash(vec2(a, 3.)) - .5) * .024, z = 1.03; x = vec2(x.x * cos(n) + x.y * sin(n), -x.x * sin(n) + x.y * cos(n)) / z; vec2 u = x / V + .5; vec3 k = texture(A, u).rgb * .86 + .1; float l = dot(k, vec3(.3333)); k = (l + (k - l) * .82) * vec3(1.05, 1., .93); vec2 f = texture(C1, vec2(u.x, 1. - u.y)).rg; k *= 1. + clamp((f.r - .5) * 1.25, -.45, .5); k += (hash(floor(p * V / 2.) + a * 7.) - .5) * .07; o = vec4(mix(k, vec3(.95, .933, .91), clamp(f.g * 1.7, 0., .9)), 1.); }`,
  // what is behind stands on two panels that turn, the person stays in front. C1: what is behind them, P: how each panel is turned
  panneaux: `uniform sampler2D C1; ` + FINE + `vec3 back(vec2 u){ float m = texture(D, u).b; for (int i = 0; i < 8; i++){ float n = float(i) * .7854; m = max(m, texture(D, u + vec2(cos(n), sin(n) * V.x / V.y) * .035).b); } return mix(texture(A, u).rgb, texture(C1, u).rgb, smoothstep(.05, .4, m)); }
    vec3 pan(vec3 k, vec2 x, mat3 H, float x0, float x1){ vec3 q = H * vec3(x, 1.); if (q.z <= 0.) return k; vec2 s = q.xy / q.z, e = min(s - vec2(x0 + 12., 262.), vec2(x1 - 12., 1738.) - s); float m = smoothstep(-9., 9., min(e.x, e.y)); return m > 0. ? mix(k, back(s / V), m) : k; }
    void main(){ vec2 x = p * V; vec3 k = pan(vec3(.98), x, mat3(P[0], P[1], P[2]), 0., 560.); k = pan(k, x, mat3(P[3], P[4], P[5]), 520., 1080.); float w = sin(t * .42), v = cos(t * .3), z = 1. + .09 * sin(t * .33), n = radians(2.6 * w); vec2 e = x - vec2(540. + 20. * v, 1530.); e = vec2(e.x * cos(n) + e.y * sin(n), -e.x * sin(n) + e.y * cos(n)) / vec2(1.02 * z + .03 * w, 1.02 * z - .03 * w); vec2 u = (e + vec2(540., 1500.)) / V; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) k = mix(k, texture(A, u).rgb, who(u)); o = vec4(k, 1.); }`,
  // the picture that slides in pieces. C1: the picture it started from, C2: where each place comes from
  coule: `uniform sampler2D C1, C2; void main(){ vec4 k = texelFetch(C2, ivec2(p * vec2(270., 480.)), 0); vec2 d = (vec2(k.r * 65280. + k.g * 255., k.b * 65280. + k.a * 255.) / 65535. * 2. - 1.) * vec2(1., .5625), u = 1. - abs(1. - mod(p - d, 2.)); o = vec4(textureLod(C1, u, 0.).rgb, 1.); }`,
  copie: `void main(){ o = vec4(texture(A, p).rgb, 1.); }`,
  perso: FINE + `void main(){ float k = who(p); o = vec4(texture(A, p).rgb * k, k); }`,
  // a: how soft, b: how lit
  billet: `uniform sampler2D C1; void main(){ vec4 k = texture(C1, p, a); o = vec4(k.rgb * b, k.a); }`,
  detoure: FINE + `void main(){ vec2 u = vec2(p.x, p.y); o = vec4(texture(A, u).rgb, who(u)); }`,
  // three times the person, one after the other. P[k]: where, how big, how far still; P[3 + k]: how bent, how blurred, there or not
  entrees: `uniform sampler2D C1, C2, C3; vec4 one(int i, vec2 u){ if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.); float z = smoothstep(0., .05, u.x) * smoothstep(0., .05, 1. - u.x); u.y = 1. - u.y; vec4 k = i == 0 ? texture(C1, u) : i == 1 ? texture(C2, u) : texture(C3, u); k.a *= z; return vec4(k.rgb * k.a, k.a); }
    void main(){ vec2 x = p * V; vec3 y = vec3(.502, .0235, .0314); for (int i = 0; i < 3; i++){ vec3 m = P[i], n = P[3 + i]; if (n.z < .5) continue; float w = n.x, r = radians(9. * w); vec2 c = vec2((F.z > 0. ? F.x : .5) * V.x, 1500.), e = x - vec2(m.x, V.y + 12. - (V.y - 1500.) * m.y); e = vec2(e.x * cos(r) + e.y * sin(r), -e.x * sin(r) + e.y * cos(r)) / (m.y * vec2(1. + .1 * w, 1. - .12 * w)); vec4 k = vec4(0.); int q = n.y > 2. ? 9 : 1; for (int j = 0; j < q; j++) k += one(i, (e + c + vec2(q > 1 ? (float(j) / 8. - .5) * n.y : 0., 0.)) / V); k /= float(q); y = y * (1. - k.a) + k.rgb; } o = vec4(y, 1.); }`,
  miroir: FINE + `void main(){ vec2 x = p * V, f = F.z > 0. ? F.xy * V : V * vec2(.5, .36); float m = V.y * .5, r = F.z > 0. ? F.z * V.x * 1.05 : 150., z = min(a, 400. / r); if (x.y < m) x = V - x; vec2 u = (f + (x - vec2(540., m + r * z + 130.)) / z) / V; float l = dot(texture(A, fold(u)).rgb, vec3(.299, .587, .114)); o = vec4(vec3(clamp((l - .5) * 1.2 + .51, 0., 1.)), 1.); }`,
  // a: how much bigger
  cale: FINE + `void main(){ o = vec4(texture(A, fold(F.xy + (p - vec2(.5, .448)) / a)).rgb, 1.); }` });
// five copies of the person behind them, each a little later
const CLONES = `uniform sampler2D C1, C2, C3, C4, C5; void main(){ vec3 y = texture(A, p).rgb, w = y; vec4 k; vec2 u;
  #define ONE(T, I) u = vec2(p.x + 52. * I * min(1., (t + 3.) / 8.) / V.x, 1. - p.y); k = u.x > 1. ? vec4(0.) : texture(T, u); y = mix(y, k.rgb * (1. - .09 * I), k.a);
  ONE(C5, 5.) ONE(C4, 4.) ONE(C3, 3.) ONE(C2, 2.) ONE(C1, 1.) o = vec4(mix(y, w, smoothstep(.25, .75, texture(D, p).b)), 1.); }`;

let G = null, no = !window.VideoDecoder, lost = 0, pace = null; const sets = new Map(), doing = new Map(), me = { force: false, ms: null };
function chip(){ if (G || no) return G;
  try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL2'); G = { cv, gl, pr: {}, tx: {}, fb: gl.createFramebuffer(), ring: new Map(), ringOf: '', at: {} };
    const g = G; cv.addEventListener('webglcontextlost', () => { g.lost = true; if (G === g){ G = null; if (++lost > 2) no = true; } }); } catch(e){ no = true; console.warn('styles', e.message); } return G; }
const VQ = '#version 300 es\nuniform vec4 Q[4]; out vec2 p; void main(){ p = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = Q[gl_VertexID]; }';   // a sheet in space
const UNIT = { A: 0, D: 1, M: 2, L: 3, G: 4, C1: 5, C2: 6, C3: 7, C4: 8, C5: 9 };
function prog(g, name){ if (g.pr[name]) return g.pr[name]; const gl = g.gl, pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, name === 'billet' ? VQ : VS], [gl.FRAGMENT_SHADER, HEAD + (name === 'clones' ? CLONES : FS[name])]]){ const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(name + ': ' + (gl.getAttachedShaders(pr).map(x => gl.getShaderInfoLog(x)).join(' ') || gl.getProgramInfoLog(pr))); const o = { pr, u: {} }; gl.useProgram(pr); for (const n in UNIT){ const l = gl.getUniformLocation(pr, n); if (l) gl.uniform1i(l, UNIT[n]); } for (const n of ['S', 'V', 'F', 'P', 'N', 't', 'q', 'a', 'b', 'c', 'd', 'Q']) o.u[n] = gl.getUniformLocation(pr, n); return g.pr[name] = o; }
// a texture of the chip, made once and filled again. fmt: 4 (colours) or 1 (one value); mip: its smaller copies too
function tex(g, name, w, h, fmt, data, mip){ const gl = g.gl; let t = g.tx[name]; gl.activeTexture(gl.TEXTURE15); if (!t){ t = g.tx[name] = { t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, t.t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); } else gl.bindTexture(gl.TEXTURE_2D, t.t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const [i, f] = fmt === 1 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
  if (data && data.byteLength === undefined) gl.texImage2D(gl.TEXTURE_2D, 0, i, f, gl.UNSIGNED_BYTE, data); else if (data || t.w !== w || t.h !== h) gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, gl.UNSIGNED_BYTE, data || null); t.w = w; t.h = h; if (mip && data) gl.generateMipmap(gl.TEXTURE_2D); return t; }
const bind = (g, unit, t) => { g.gl.activeTexture(g.gl.TEXTURE0 + UNIT[unit]); g.gl.bindTexture(g.gl.TEXTURE_2D, t ? t.t : null); };
/* one drawing. to: a texture, or null for the canvas. u: { a, b, …, P: colours }, tx: { L: texture… } */
function run(g, name, to, w, h, u, tx, F){ const gl = g.gl, pr = prog(g, name); if (tx) for (const k in tx) bind(g, k, tx[k]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, to ? g.fb : null); if (to) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to.t, 0); gl.viewport(0, 0, w, h); gl.useProgram(pr.pr); const U = pr.u;
  if (U.S) gl.uniform2f(U.S, w, h); if (U.V) gl.uniform2f(U.V, g.V[0], g.V[1]); if (U.F) gl.uniform4f(U.F, ...(F || g.F)); for (const k of ['t', 'q', 'a', 'b', 'c', 'd']) if (U[k]) gl.uniform1f(U[k], u[k] === undefined ? g[k] || 0 : u[k]); if (U.P && u.P){ gl.uniform3fv(U.P, u.P); if (U.N) gl.uniform1i(U.N, u.P.length / 3); } if (u.Q){ gl.uniform4fv(U.Q, u.Q); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } else gl.drawArrays(gl.TRIANGLES, 0, 3); }
// letters side by side, white on black
function letters(g, id, ch, cw, chh, fs){ if (g.at[id] && g.tx['G' + id]) return g.tx['G' + id]; const k = 3, c = document.createElement('canvas'); c.width = ch.length * cw * k; c.height = chh * k; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = `bold ${fs * k}px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Roboto Mono",monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...ch].forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * cw * k, 0, cw * k, chh * k); x.clip(); x.fillText(l, (i + .5) * cw * k, (chh / 2 + 1) * k); x.restore(); }); g.at[id] = true; return tex(g, 'G' + id, c.width, c.height, 4, c, true); }
const rnd = n => { let s = Math.imul(n + 1, 0x9E3779B1) | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// how lit a place is, as the « lit » drawing says it
function litAt(o, f, F, u, v, bg, g){ const i = 4 * (Math.min(o.dh - 1, v * o.dh | 0) * o.dw + Math.min(o.dw - 1, u * o.dw | 0)), l = f.d[i] / 255, P = f.d[i + 2] / 255, r = F[2] > 0 ? Math.hypot((u - F[0]) / F[2], (v - F[1]) / F[3]) : 9, h = 1 - clamp((r - .75) / .45, 0, 1); return clamp((Math.pow(clamp((l - .12) / .75, 0, 1), g) * (1 - h) * .8 + Math.pow(clamp((l - .2) / .72, 0, 1), g * 1.35) * .92 * h) * P + f.d[i + 1] / 255 * bg * (1 - P), 0, 1); }
// little stars that open and close on the bright places: each stays where it is for as long as it lives
function sparks(x, o, f, F, i, n, sz, w, h, bg, g){ const k = w / G.V[0], per = 9; x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#fff';
  for (let j = 0; j < n; j++){ const ph = (i + j * 4) % per, r = rnd(j * 999 + Math.floor((i + j * 4) / per)); let u = -1, v = 0; for (let z = 0; z < 24 && u < 0; z++){ const a = r(), b = r(); if (litAt(o, f, F, a, b, bg, g) > .6){ u = a; v = b; } } const s = sz * k * Math.sin(Math.PI * (ph + .5) / per) * (.4 + .8 * r()); if (u < 0) continue; const X = u * w, Y = v * h;
    x.globalAlpha = .55; x.lineWidth = 1.2 * k; x.beginPath(); x.moveTo(X - s, Y); x.lineTo(X + s, Y); x.moveTo(X, Y - s); x.lineTo(X, Y + s); x.stroke(); x.globalAlpha = 1; x.lineWidth = 2.4 * k; x.beginPath(); x.moveTo(X - s / 3, Y); x.lineTo(X + s / 3, Y); x.moveTo(X, Y - s / 3); x.lineTo(X, Y + s / 3); x.stroke(); x.beginPath(); x.arc(X, Y, Math.max(1.6 * k, s / 11), 0, 7); x.fill(); } }
// where the face is at the picture i: between the two times it was looked at. [x, y, half width, half height] of the head, hair included; 0: nobody
function headAt(o, i){ let a = null, b = null; for (const [j, f] of o.faces){ if (!f) continue; if (j <= i) a = [j, f]; else if (!b) b = [j, f]; } a = a || b; b = b || a; if (!a) return [0, 0, 0, 0]; const k = a[0] === b[0] ? 0 : clamp((i - a[0]) / (b[0] - a[0]), 0, 1), m = n => a[1][n] + (b[1][n] - a[1][n]) * k, x = m('x'), y = m('y'), w = m('w'), h = m('h'); return [x + w / 2, y + h * .36, w * .78, h * .92]; }

/* the head bursts into long shards, on big pixels. x: a canvas of big pixels, t: pictures since the start */
function shards(x, w, h, F, t, img){ const e = clamp((t - 5) / 4, 0, 1); if (!e || !(F[2] > 0)) return; const R = rnd(11), cx = F[0] * w, cy = F[1] * h, r = F[2] * w * 1.12, T = [], sm = shards.c = shards.c || Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), sg = sm.getContext('2d', { willReadFrequently: true }); const iw = img.width, ih = img.height;
  sg.drawImage(img, clamp((F[0] - F[2] / 2) * iw, 0, iw - 2), clamp((F[1] - F[3] / 2) * ih, 0, ih - 2), Math.max(2, F[2] * iw), Math.max(2, F[3] * ih), 0, 0, 8, 8); const px = sg.getImageData(0, 0, 8, 8).data, n01 = () => (R() + R() + R() + R() - 2) * 1.2;
  for (let k = 0; k < 70; k++){ const an = R() * 6.2832 + .012 * t * (R() < .5 ? -1 : 1), l = r * (1.1 + 2.2 * R()) * (e * (2 - e)) * (1 + .13 * Math.sin(t * .5 + k)), wd = .07 + .17 * R(), X = cx + n01() * r * .28, Y = cy + n01() * r * .28, u = Math.cos(an), v = Math.sin(an), wh = R() < .45, m = wh ? .85 + .2 * R() : .7 + R(), j = 4 * (R() * 64 | 0), c = (wh ? [255, 245, 235] : [px[j], px[j + 1], px[j + 2]]).map(q => Math.min(255, q * m)); T.push([R(), X, Y, u, v, l, wd, c]); }
  T.sort((a, b) => a[0] - b[0]); for (const [, X, Y, u, v, l, wd, c] of T){ const ax = X + v * l * wd, ay = Y - u * l * wd, bx = X - v * l * wd * .4, by = Y + u * l * wd * .4, tx = X + u * l, ty = Y + v * l; for (const [k, qx, qy] of [[1, bx, by], [.62, (ax + bx) / 2, (ay + by) / 2]]){ x.fillStyle = `rgb(${c.map(q => q * k | 0)})`; x.beginPath(); x.moveTo(ax, ay); x.lineTo(qx, qy); x.lineTo(tx, ty); x.fill(); } } }
/* red frames that follow points of the picture, tied together, some filled with a piece of it. Never over the face */
const TAGS = ['N-10', '801.334', 'UY8', '659.021', 'URB', '760', '508'];
function marks(x, img, w, h, f, F, i){ const k = w / 1080, C = [], R = rnd(4), sx = img.width / w; x.lineWidth = 4 * k; x.strokeStyle = x.fillStyle = '#f0192d'; x.font = `600 ${22 * k}px "DM Sans",ui-monospace,Menlo,monospace`; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  f.pts.forEach(([u, v], j) => { const s = [44, 62, 88, 120][R() * 4 | 0] * k, tag = TAGS[R() * 7 | 0], X = u * w, Y = v * h, x0 = clamp(X - s, 2, w - 2 * s - 3), y0 = clamp(Y - s, 40 * k, h - 2 * s - 3); C.push([x0 + s, y0 + s]); if ((i + j * 3) % 11 === 0 && j % 3) return;
    if (j % 3 === 0 && !(F[2] > 0 && Math.hypot((X - F[0] * w) / (F[2] * w + s), (Y - F[1] * h) / (F[3] * h + s)) < 1)){ x.save(); x.beginPath(); x.rect(x0, y0, 2 * s, 2 * s); x.clip(); x.drawImage(img, (x0 + s / 2) * sx, (y0 + s / 2) * sx, s * sx, s * sx, x0, y0, 2 * s, 2 * s); if (j % 2){ x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; } else { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#888'; } x.fillRect(x0, y0, 2 * s, 2 * s); x.restore(); }
    x.strokeRect(x0, y0, 2 * s, 2 * s); x.fillText(tag, x0, y0 - 9 * k); }); x.lineWidth = 2.6 * k; x.beginPath(); for (let j = 1; j < C.length; j++){ const a = j % 2 ? C[0] : C[j - 1]; x.moveTo(...a); x.lineTo(...C[j]); } x.stroke(); }

/* the bank notes: our own (no real money). Each turns as it falls, the nearest ones in front of the person, never in the middle of the picture */
const NW = 620, NH = 270; function note(g){ if (g.tx.note) return g.tx.note; const c = document.createElement('canvas'), m = 24; c.width = NW + 2 * m; c.height = NH + 2 * m; const x = c.getContext('2d'), k = '#304e3c'; x.translate(m, m); x.fillStyle = '#c4d6c8'; x.fillRect(0, 0, NW, NH); x.save(); x.beginPath(); x.rect(26, 26, NW - 52, NH - 52); x.clip(); x.strokeStyle = '#b0c6b6'; x.lineWidth = 1.4; x.beginPath(); for (let i = -60; i < NW; i += 9){ x.moveTo(i, 30); x.lineTo(i + 60, NH - 30); } x.stroke(); x.restore(); x.strokeStyle = k; x.lineWidth = 5; x.strokeRect(14, 14, NW - 28, NH - 28); x.lineWidth = 2; x.strokeRect(27, 27, NW - 54, NH - 54); x.fillStyle = '#aac0b0'; x.lineWidth = 4; x.beginPath(); x.ellipse(NW / 2, NH / 2, 85, NH / 2 - 38, 0, 0, 7); x.fill(); x.stroke();
  x.fillStyle = k; x.textAlign = 'center'; x.textBaseline = 'middle'; const f = '"Lilita One","TikTok Sans","DM Sans",sans-serif'; x.font = `900 140px ${f}`; x.fillText('S', NW / 2, NH / 2 + 6); x.font = `900 50px ${f}`; for (const [a, b] of [[80, 64], [NW - 80, 64], [80, NH - 62], [NW - 80, NH - 62]]) x.fillText('99', a, b); const gl = g.gl; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const t = tex(g, 'note', c.width, c.height, 4, c, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); return t; }
const NOTES = (() => { const r = rnd(8), l = []; for (let k = 0; k < 26; k++){ const z = .28 + 1.82 * r(), v = [r(), r(), r(), r(), r(), r(), r(), r()]; let x = -.1 + 1.2 * v[0]; if (z > 1.2 && x > .25 && x < .75) x = x < .5 ? x * .35 : 1 - (1 - x) * .35; l.push({ z, x, y: v[1], v: .6 + .6 * v[2], a: [3, 4, 5].map(i => v[i] * 6.3), s: [6, 7, 2].map(i => (.04 + .09 * v[i]) * (r() < .5 ? -1 : 1)) }); } return l.sort((p, q) => p.z - q.z); })();
function fall(g, i, near, w, h){ const gl = g.gl, H = 1920; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const e of NOTES){ if (e.z > 1 !== near) continue; const [A, B, C] = e.a.map((q, k) => q + e.s[k] * i), ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B), cc = Math.cos(C), sc = Math.sin(C), nz = cb * ca, side = nz < 0 ? -1 : 1, y0 = ((e.y + i * .022 * e.v * e.z) % 1.35 - .17) * H, Q = [];
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ const X = u * (NW / 2 + 24) * .62, Y = v * (NH / 2 + 24) * .62, y1 = Y * ca, z1 = Y * sa, x2 = X * cb * side + z1 * sb, z2 = -X * sb * side + z1 * cb, k = 1100 / (1100 + z2), sx = (x2 * cc - y1 * sc) * k * e.z + e.x * 1080, sy = (x2 * sc + y1 * cc) * k * e.z + y0, q = 1 / k; Q.push((sx / 540 - 1) * q, (1 - sy / (H / 2)) * q, 0, q); }
    const ny = -sa * cc + sb * ca * sc; run(g, 'billet', null, w, h, { a: Math.max(0, Math.abs(e.z - 1) - .3) * 2.2 + .4, b: Math.min(1.05, .42 + .6 * Math.abs(nz * .7 + ny * .5)), Q }, { C1: note(g) }); } gl.disable(gl.BLEND); }
// the flat turn (3 x 3, column after column) that takes four corners to four others
function turn4(a, b){ const M = []; a.forEach(([x, y], i) => { const [u, v] = b[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }); for (let i = 0; i < 8; i++){ let k = i; for (let j = i + 1; j < 8; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j; [M[i], M[k]] = [M[k], M[i]]; for (let j = 0; j < 8; j++){ if (j === i) continue; const q = M[j][i] / M[i][i]; for (let c = i; c < 9; c++) M[j][c] -= q * M[i][c]; } } const h = M.map((l, i) => l[8] / l[i]); return [h[0], h[3], h[6], h[1], h[4], h[7], h[2], h[5], 1]; }
const panels = t => { const w = Math.sin(t * .42), v = Math.cos(t * .3), z = 1 + .09 * Math.sin(t * .33), c = (x, y) => [540 + (x - 540) * z + 26 * w, 960 + (y - 960) * z + 18 * v], q = (x0, x1, to) => turn4(to, [[x0, 250], [x1, 250], [x1, 1750], [x0, 1750]]);
  return [...q(0, 560, [c(20, 420 + 50 * w), c(500, 560 + 30 * v), c(500, 1330 - 20 * v), c(20, 1480 - 60 * w)]), ...q(520, 1080, [c(610, 520 - 40 * v), c(1060, 330 - 60 * w), c(1060, 1560 + 60 * w), c(610, 1400 + 30 * v)])]; };
// back and forth by small steps: the pictures of the moment that are kept for it, and their order
const STEP = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 5, 4, 3, 2, 3];
const runs = n => Math.max(1, Math.min(7, Math.round(n * .25)));   // when the picture starts to run
// what each look needs besides the rest (visage.mjs), and the pictures of the moment it keeps. « petit »: the small pictures of the buttons
/* The depth is the only heavy thing here. A page that Safari closes for lack of memory starts again without a word: a mark is left while the depth is worked out, and taken off at the end.
   Still there when the page opens: it was closed in the middle. The next time is lighter (1), then it is refused, and said (2) */
const Deep = (() => { const K = 'stalak:relief2', get = () => { try { return localStorage.getItem(K) || ''; } catch(e){ return ''; } }, set = v => { try { v ? localStorage.setItem(K, v) : localStorage.removeItem(K); } catch(e){} }; let [lv, on] = get().split('|'); lv = +lv || 0; let n = 0; if (on){ lv = Math.min(2, lv + 1); set(String(lv)); }
  const off = () => set(lv ? String(lv) : ''); addEventListener('pagehide', off); return { get level(){ return lv; }, start(){ if (!n++) set(lv + '|on'); }, end(){ if (!--n) off(); } }; })();
const deep = type => type === 'relief' || type === 'flash';
const NEED = { relief: () => ({ z: 1 + Deep.level }), flash: () => ({ z: 1 + Deep.level }), bave: () => ({ bave: 1 }), coule: n => ({ coule: runs(n) }), cadre: () => ({ hands: 1 }), panneaux: () => ({ plate: 1 }), petit: n => ({ bave: 1, coule: runs(n), plate: 1 }) };
const KEEP = { bave: () => [0], coule: n => [runs(n) - 1], saccade: () => [0, 2, 4, 6, 8, 10], petit: n => [0, runs(n) - 1, 4, 8] };
// how far each square of picture i was, or will be, in picture j: { f: x, y (parts of the picture), gw, gh }
function way(o, i, j){ const one = (o.f.find(f => f.mv) || {}).mv; if (!one || i === j) return null; const { gw, gh } = one, X = gw * 8, Y = gh * 8, f = new Float32Array(gw * gh * 2), st = j < i ? -1 : 1; for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++){ let x = a, y = b; for (let n = i; n !== j; n += st){ const m = o.f[st < 0 ? n : n + 1].mv; if (!m) break; const k = 2 * (clamp(Math.round(y), 0, gh - 1) * gw + clamp(Math.round(x), 0, gw - 1)); x += st * m.f[k] / 8; y += st * m.f[k + 1] / 8; } f[2 * (b * gw + a)] = (x - a) * 8 / X; f[2 * (b * gw + a) + 1] = (y - b) * 8 / Y; } return { f, gw, gh }; }
function pick(z, w, h, x, y, m){ if (m){ const X = clamp((x + .5) / w * m.gw - .5, 0, m.gw - 1), Y = clamp((y + .5) / h * m.gh - .5, 0, m.gh - 1), a = X | 0, b = Y | 0, a1 = Math.min(m.gw - 1, a + 1), b1 = Math.min(m.gh - 1, b + 1), u = X - a, v = Y - b, F = m.f, g = c => (F[2 * (b * m.gw + a) + c] * (1 - u) + F[2 * (b * m.gw + a1) + c] * u) * (1 - v) + (F[2 * (b1 * m.gw + a) + c] * (1 - u) + F[2 * (b1 * m.gw + a1) + c] * u) * v; x += g(0) * w; y += g(1) * h; } x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1); const a = x | 0, b = y | 0, a1 = Math.min(w - 1, a + 1), b1 = Math.min(h - 1, b + 1), u = x - a, v = y - b; return (z[b * w + a] * (1 - u) + z[b * w + a1] * u) * (1 - v) + (z[b1 * w + a] * (1 - u) + z[b1 * w + a1] * u) * v; }
/* how near each place is, spread from dark to bright: the person is bright even with something nearer in front. One scale for the whole shot (nothing breathes); each picture is evened out
   with those around it where nothing moved; those that were not looked at come from the two around, carried along by what moved (o.f[i].mv: how far each square of 8 went). o.z: one byte a place, o.zw x o.zh, for each picture */
function spread(o, zs, n){ const l = [...zs.entries()].sort((a, b) => a[0] - b[0]), { zw, zh } = o; o.z = []; let near = true; for (let i = 1; i < l.length; i++) if (l[i][0] - l[i - 1][0] > 1) near = false;
  for (let i0 = 0; i0 < n;){ let i1 = i0 + 1; while (i1 < n && o.f[i1].from === o.f[i0].from) i1++; const mine = l.filter(([i]) => i >= i0 && i < i1), m = mine.length ? mine : [l.reduce((a, b) => Math.abs(b[0] - i0) < Math.abs(a[0] - i0) ? b : a)], s = [], tops = [], lows = [];
    m.forEach(([i, z], j) => { if (j % Math.ceil(m.length / 8)) return; const d = o.f[i].d, p = []; for (let y = 0; y < zh; y += 4) for (let x = 0; x < zw; x += 4){ const v = z[y * zw + x]; s.push(v); if (d[4 * ((y * o.dh / zh | 0) * o.dw + (x * o.dw / zw | 0)) + 2] > 150) p.push(v); } if (p.length > zw * zh / 16 * .03){ p.sort((a, b) => a - b); tops.push(p[p.length * .85 | 0]); lows.push(p[p.length * .2 | 0]); } });
    s.sort((a, b) => a - b); tops.sort((a, b) => a - b); const lo = s[s.length * .01 | 0], top = s[s.length * .996 | 0], hi = Math.max(lo + 1e-3, tops.length ? Math.min(top, lo + (tops[tops.length >> 1] - lo) * 1.25) : top), k = 255 / (hi - lo), far = lows.length ? clamp((lows.sort((a, b) => a - b)[lows.length >> 1] - lo) / (hi - lo), .1, .6) : .45, calm = (hi - lo) * .07; for (let i = i0; i < i1; i++) o.f[i].far = far;
    const all = new Map(m); for (let i = i0, j = 0; i < i1; i++){ const u = new Uint8Array(zw * zh), z = all.get(i); o.z[i] = u;
      if (z){ const l = [-2, -1, 1, 2].map(q => [all.get(i + q), .8 / (1 + Math.abs(q))]).filter(x => near && x[0]); for (let c = 0; c < u.length; c++){ let v = z[c], t = 1; for (const [y, p] of l) if (Math.abs(y[c] - z[c]) < calm){ v += y[c] * p; t += p; } u[c] = clamp((v / t - lo) * k + .5, 0, 255); } continue; }
      while (j < m.length - 2 && m[j + 1][0] <= i) j++; const A = m[j], B = m[Math.min(m.length - 1, j + 1)], q = A === B ? 0 : clamp((i - A[0]) / (B[0] - A[0]), 0, 1), za = way(o, i, A[0]), zb = way(o, i, B[0]); for (let y = 0, c = 0; y < zh; y++) for (let x = 0; x < zw; x++, c++) u[c] = clamp(((q < 1 ? pick(A[1], zw, zh, x, y, za) * (1 - q) : 0) + (q > 0 ? pick(B[1], zw, zh, x, y, zb) * q : 0) - lo) * k + .5, 0, 255); }
    i0 = i1; } }
// the frame between the hands, evened out over a few pictures
function quads(o, n){ const g = o.f.map(f => f.quad); let was = null; for (let i = 0; i < n; i++){ const l = []; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) if (g[j]) l.push(g[j]); if (l.length){ let q = [0, 1, 2, 3].map(k => [0, 1].map(m => l.reduce((s, a) => s + a[k][m], 0) / l.length)); const c = [0, 1].map(m => q.reduce((s, a) => s + a[m], 0) / 4); q.sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0])); was = q.map(a => a.map((v, m) => c[m] + (v - c[m]) * 1.25)); } o.f[i].q4 = was; } const first = o.f.find(f => f.q4); if (first) for (const f of o.f) f.q4 = f.q4 || first.q4; o.hands = !!first; }
// the face, held in the middle: its way evened out, one size for the whole moment
function hold(o, n){ const l = []; for (let i = 0; i < n; i++) l.push(headAt(o, i)); if (!l[0][2]) return; o.path = l.map((_, i) => { let x = 0, y = 0, s = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++){ const w = Math.exp(-(j - i) * (j - i) / 4); x += l[j][0] * w; y += l[j][1] * w; s += w; } return [x / s, y / s]; }); const W = o.path.map(([x]) => Math.max(.5 / x, .5 / (1 - x))), H = o.path.map(([, y]) => Math.max(.448 / y, .552 / (1 - y))); o.side = clamp(Math.max(...W), .92, 1.3); o.zoom = clamp(190 / (l.reduce((s, f) => s + f[2], 0) / n * 1080 * 1.05), 1.12, 2.2); o.zoom = Math.max(o.zoom, Math.min(1.5, Math.max(...W, ...H))); }

let out = null, low = null; const page = (c, w, h) => { c = c || document.createElement('canvas'); if (c.width !== w || c.height !== h){ c.width = w; c.height = h; } return c; };
const NEW = new Set(['relief', 'flash', 'bave', 'coule', 'tele', 'papier', 'panneaux', 'cadre', 'billets', 'entrees', 'miroir', 'cale', 'saccade']);
/* img: the picture (upright, filling a frame of w x h). i: how many pictures since the start of the moment, n: how many it has. Gives a canvas, or null */
function paint(g, type, o, img, i, n, w, h, key, zoom = 1){ if (NEW.has(type)) zoom = 1; const gl = g.gl, f = o.f[clamp(i, 0, o.f.length - 1)], F = headAt(o, i), dot = DOTS[type]; g.V = [1080 / zoom, 1080 / zoom * h / w]; g.F = F; g.t = i; g.q = clamp(i / Math.max(1, n), 0, 1);
  if (type === 'reperage'){ out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(img, 0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, w, h); marks(x, img, w, h, f, F, i); return out; }
  // the ones that need no drawing of ours: other pictures of the moment
  if (type === 'saccade'){ if (o.small){ out = page(out, w, h); const x = out.getContext('2d'); [0, 4, 8].forEach((j, k) => { const c = o.keep.get(j); if (c){ x.globalAlpha = 1 / (k + 1); x.drawImage(c, 0, 0, w, h); } }); x.globalAlpha = 1; return out; } return o.keep.get(STEP[i % 16] * 2) || o.keep.get(0) || img; }
  if (type === 'flash'){ const k = Math.floor(i / 6) % 4; if (k % 2 && !o.small) return img; type = k === 2 ? 'gris' : 'relief'; }   // slow enough for everybody: under 3 flashes a second
  if (type === 'coule' || type === 'bave'){ const s = type === 'bave' ? 0 : runs(o.f.length) - 1, m = f[type], c = o.keep.get(s); if (!m || !c || type === 'coule' && i >= n - 3 && !o.small) return img; size(g, w, h); run(g, 'coule', null, w, h, {}, { C1: tex(g, 'K0', c.width, c.height, 4, c), C2: tex(g, 'W', 270, 480, 4, m) }); return g.cv; }
  const nuit = type === 'cadre'; if (nuit) type = 'nuit'; const mine = NEW.has(type) && type !== 'tele' || type === 'gris';
  bind(g, 'D', tex(g, 'D', o.dw, o.dh, 4, f.d)); if (mine){ bind(g, 'A', tex(g, 'A', w, h, 4, img, true)); const S = (u, tx, F) => { size(g, w, h); run(g, type, null, w, h, u, tx, F); return g.cv; };
    if (type === 'gris') return S({}); if (type === 'relief'){ const z = o.z && o.z[clamp(i, 0, o.z.length - 1)]; return S({ a: z ? 1 : 0, b: f.far || .45 }, { C1: z ? tex(g, 'Z', o.zw, o.zh, 1, z) : g.tx.D }); }
    if (type === 'miroir') return S({ a: o.side || .92 });
    if (type === 'cale'){ const c = o.path && o.path[Math.min(i, o.path.length - 1)]; return c ? S({ a: o.zoom }, null, [c[0], c[1], F[2], F[3]]) : S({ a: 1.12 }, null, [.5, .448, 0, 0]); }
    if (type === 'papier'){ const v = Math.floor(i / 3) % 5, k = 'pli' + v; if (!g.tx[k]) run(g, 'plis', tex(g, k, 540, 960, 4, null), 540, 960, { a: v + 1 }); return S({ a: v + 1 }, { C1: g.tx[k] }); }
    if (type === 'panneaux'){ if (!o.plate) return img; return S({ t: i + 7, P: panels(i + 7) }, { C1: tex(g, 'plate', o.pw, o.ph, 4, o.plate) }); }
    if (type === 'billets'){ size(g, w, h); run(g, 'copie', null, w, h, {}); fall(g, i, false, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); run(g, 'perso', null, w, h, {}); fall(g, i, true, w, h); return g.cv; }
    if (type === 'entrees'){ const k = Math.min(1, 756 / w), rw = Math.round(w * k), rh = Math.round(h * k), slot = ring(g, 'E' + key, i, 10); if (slot != null) run(g, 'detoure', tex(g, 'E' + slot, rw, rh, 4, null), rw, rh, {}); const z = Math.min(1, n / 32), P = []; for (let j = 0; j < 3; j++) P.push([230, 560, 860][j], [.8, .88, 1][j], 0); for (let j = 0; j < 3; j++){ const u = i - [1, 7, 13][j] * z, e = u < 0 ? 0 : Math.exp(-u / 3); P[3 * j] += 90 * e * (j ? 1 : -1); P.push(e * Math.cos(u * 1.2), u < 5 ? 110 * e : 0, u < 0 ? 0 : 1); } const tx = {}; for (let j = 0; j < 3; j++) tx['C' + (j + 1)] = g.tx['E' + ringAt(g, Math.max(f.from || 0, i - 4 * j))]; return S({ P }, tx); } }
  if (!mine && !dot && type !== 'feu' && type !== 'code') bind(g, 'A', tex(g, 'A', w, h, 4, img, type === 'eclat')); if (type === 'nuit' || type === 'negatif' || type === 'eclat') bind(g, 'M', tex(g, 'M', 256, 60, 1, f.lut));
  if (type === 'eclat'){ const W = 216, H = Math.round(216 * h / w); size(g, W, H); run(g, 'gros', null, W, H, {}); low = page(low, W, H); const l = low.getContext('2d'); l.drawImage(g.cv, 0, 0); shards(l, W, H, F, i, img); out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.imageSmoothingEnabled = false; x.drawImage(low, 0, 0, w, h); x.imageSmoothingEnabled = true; return out; }
  if (type === 'clones'){ const rw = w >> 1, rh = h >> 1, slot = ring(g, key, i, 17); if (slot != null) run(g, 'tenue', tex(g, 'R' + slot, rw, rh, 4, null), rw, rh, {});
    const near = j => g.tx['R' + ringAt(g, j)], tx = {}; for (let k = 1; k < 6; k++) tx['C' + k] = near(Math.max(f.from || 0, i - 3 * k)); size(g, w, h); run(g, 'clones', null, w, h, {}, tx); return g.cv; }
  // the others: a drawing, its halo, then both together
  const lit = dot || { bg: type === 'feu' ? .55 : .45, g: type === 'feu' ? 1.5 : 1 }; if (dot || type === 'feu' || type === 'code'){ const L = tex(g, 'L', o.dw, o.dh, 4, null, true); run(g, 'lit', L, o.dw, o.dh, { a: lit.bg, b: lit.g }, { L: null }); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, L.t); gl.generateMipmap(gl.TEXTURE_2D); bind(g, 'L', L); }
  // a whole number of pixels from one dot (or letter) to the next: a small picture has no wavy grid on top of the look
  const px = w / g.V[0], whole = v => Math.max(3, Math.round(v * px)) / px, B = tex(g, 'B', w, h, 4, null); let glow = [16, .55], sh = 0, sp = null;
  if (dot){ glow = dot.glow; sh = dot.sh || 0; sp = dot.sp; run(g, 'dots', B, w, h, { a: whole(dot.p), b: dot.rel, P: dot.pal }); }
  else if (type === 'feu'){ glow = [16, .7]; sp = [4, 46]; run(g, 'feu', B, w, h, { a: whole(15), b: whole(17), c: ASCII.length, P: FIRE }, { G: letters(g, 'feu', ASCII, 15, 17, 18) }); }
  else if (type === 'code'){ glow = [14, .55]; run(g, 'code', B, w, h, { a: whole(14), b: whole(18), c: CODE.length }, { G: letters(g, 'code', CODE, 14, 18, 17) }); }
  else { glow = type === 'nuit' ? [30, .18] : type === 'tele' ? [22, .27] : [20, .12]; run(g, type, B, w, h, { P: PINK }); }
  const qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2), H1 = tex(g, 'H1', qw, qh, 4, null), H2 = tex(g, 'H2', qw, qh, 4, null), s = glow[0] / 1080 / 2; run(g, 'flou', H1, qw, qh, { a: s, b: 0 }, { L: B, G: null }); run(g, 'flou', H2, qw, qh, { a: 0, b: s * w / h }, { L: H1 });
  size(g, w, h); run(g, 'fin', null, w, h, { a: glow[1], b: sh }, { L: B, G: H2 });
  // between the hands, the world is another one
  if (nuit){ const q = f.q4 || (o.small ? [[.3, .5], [.72, .47], [.74, .68], [.28, .7]] : null); if (!q) return img; out = page(out, w, h); const x = out.getContext('2d'), go = () => { x.beginPath(); q.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](a * w, b * h)); x.closePath(); }; x.globalAlpha = 1; x.drawImage(img, 0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, w, h); x.save(); go(); x.clip(); x.drawImage(g.cv, 0, 0); x.restore(); go(); x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.lineWidth = Math.max(1.5, 5 * w / 1080); x.stroke(); return out; }
  if (!sp) return g.cv; out = page(out, w, h); const x = out.getContext('2d'); x.globalAlpha = 1; x.drawImage(g.cv, 0, 0); sparks(x, o, f, F, i, sp[0], sp[1], w, h, lit.bg, lit.g); x.globalAlpha = 1; return out; }
// a few pictures of the moment are kept on the chip: the place for this one, or null when it is there already. ringAt: the place of the nearest one kept
function ring(g, key, i, most){ if (g.ringOf !== key){ g.ringOf = key; g.ring.clear(); } if (g.ring.has(i)) return null; let slot = 0; if (g.ring.size >= most){ const [j, s] = [...g.ring.entries()].sort((a, b) => Math.abs(b[0] - i) - Math.abs(a[0] - i))[0]; g.ring.delete(j); slot = s; } else { const used = new Set(g.ring.values()); while (used.has(slot)) slot++; } g.ring.set(i, slot); return slot; }
const ringAt = (g, j) => { let b = null, d = 1e9; for (const [k, s] of g.ring){ const z = Math.abs(k - j); if (z < d){ d = z; b = s; } } return b; };
function size(g, w, h){ if (g.cv.width !== w || g.cv.height !== h){ g.cv.width = w; g.cv.height = h; } }

/* can this device draw them in time? Measured once on the dots, the longest to draw; slower, they are made smaller, and not at all under half the size */
function warm(w, h){ if (pace != null) return pace > 0; const g = chip(); if (!g){ pace = 0; return false; }
  try { const c = document.createElement('canvas'), W = c.width = w >> 1, H = c.height = h >> 1, o = { dw: 16, dh: 28, f: [{ d: new Uint8Array(16 * 28 * 4).fill(150), lut: new Uint8Array(256 * 60), pts: [] }], faces: [] }, px = new Uint8Array(4); let ms = Infinity; c.getContext('2d');
    const go = () => { const t = performance.now(); paint(g, 'vide', o, c, 0, 1, W, H, '-'); g.gl.readPixels(0, 0, 1, 1, g.gl.RGBA, g.gl.UNSIGNED_BYTE, px); return performance.now() - t; }; go(); for (let i = 0; i < 3 && (i < 1 || ms < 40); i++) ms = Math.min(ms, go()); me.ms = ms; pace = me.force || ms * 4 < 14 ? 1 : ms * 2.25 < 14 ? .75 : ms < 14 ? .5 : 0; } catch(e){ console.warn('styles', e.message); pace = 0; }
  if (!pace) no = true; return pace > 0; }
/* what the looks need to know of a moment of a take. ask: speaks to the worker that finds the faces (lecteur.js). a, b: seconds in the take. paint(g, picture, w, h) */
// two moments at a time, never more: with many effects at once they would push each other out of the worker's memory (30/12: an effect was then lost, or worked out again and again)
let busy = 0; const queue = [], turn = () => busy < 2 ? (busy++, Promise.resolve()) : new Promise(r => queue.push(r)), leave = () => { const f = queue.shift(); f ? f() : busy--; };
function ready(key, { type, reader, a, b, paint: put, w, h, go: mine, ask }){ if (sets.has(key)) return Promise.resolve(true); if (doing.has(key)){ const d = doing.get(key); d.want.push(mine); return d.job; } if (deep(type) && Deep.level > 1 || !warm(w, h)) return Promise.resolve(false);
  // it goes on as long as one of those who asked for it still wants it
  const want1 = [mine], go = () => want1.some(f => f()); const job = (async () => { await turn(); const d = deep(type); if (d) Deep.start(); try { return await work(); } finally { if (d) Deep.end(); leave(); doing.delete(key); } })(); doing.set(key, { job, want: want1 }); return job;
  async function work(){ if (!go()) return false; const n = Math.max(1, Math.round((b - a) * FPS)), z = 144 / Math.min(w, h), dw = Math.round(w * z / 2) * 2, dh = Math.round(h * z / 2) * 2, c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), o = { dw, dh, f: [], faces: [], keep: new Map(), small: type === 'petit' }, want = NEED[type] && NEED[type](n), keep = KEEP[type] ? KEEP[type](n) : [], zs = new Map(), often = type === 'cale' ? 2 : 5; c.width = dw * 2; c.height = dh * 2; let rd = null, wait = [];
    try { rd = reader(); for (let i = 0; i < n; i++){ if (!go()) return false; const f = await rd.frameAt(clamp(a + (i + .5) / FPS, 0, rd.sp.end)); if (!f) throw new Error('no picture'); put(x, f, c.width, c.height); if (keep.includes(i)){ const k = Math.min(1, (type === 'saccade' ? 720 : 1080) / w), e = document.createElement('canvas'); e.width = Math.round(w * k / 2) * 2; e.height = Math.round(h * k / 2) * 2; put(e.getContext('2d', { alpha: false }), f, e.width, e.height); o.keep.set(i, e); } const im = await createImageBitmap(c), look = i % often === 0 || i === n - 1;
        wait.push(ask({ img: im, prep: key, i, look, n, want }, [im]).then(r => { o.f[i] = { d: r.d, lut: r.lut, pts: r.pts, bave: r.bave, coule: r.coule, quad: r.quad, mv: r.mv }; if (r.z){ zs.set(i, r.z); o.zw = r.zw; o.zh = r.zh; } if (r.plate){ o.plate = r.plate; o.pw = r.pw; o.ph = r.ph; } if (look) o.faces.push([i, r.face]); if (r.nb) o.nb = true; })); if (wait.length > 2) await wait.shift(); }
      await Promise.all(wait); wait = [];
      // a cut inside the take itself (a video that was already edited): the copies never come from before it
      for (let i = 1, c = 0; i < n; i++){ const p = o.f[i - 1].d, q = o.f[i].d; let s = 0, m = 0; for (let j = 0; j < q.length; j += 52, m++) s += Math.abs(p[j] - q[j]); if (s / m > 42) c = i; o.f[i].from = c; } o.faces.sort((p, q) => p[0] - q[0]); o.seen = o.faces.some(q => q[1]); if (zs.size) spread(o, zs, n); else if (o.small) for (const f of o.f) for (let k = 0; k < f.d.length; k += 4){ const y = (k >> 2) / (dw * dh); f.d[k + 3] = Math.max(255 * (.1 + .45 * y), f.d[k + 2] * (.72 + .2 * y)); }
      if (type === 'cadre') quads(o, n); hold(o, n); o.size = 0; for (const f of o.f) for (const q of [f.d, f.lut, f.bave, f.coule]) if (q) o.size += q.length; if (o.z) o.size += o.z.length * o.zw * o.zh; if (o.plate) o.size += o.plate.length; if (SMALL) for (const c of o.keep.values()) o.size += c.width * c.height * 4; sets.set(key, o); let all = 0; for (const s of sets.values()) all += s.size; for (const [k, s] of sets){ if (sets.size < 7 || all < (SMALL ? 7e7 : 11e7)) break; sets.delete(k); empty(s.keep); all -= s.size; } return true; }
    catch(e){ console.warn('styles', e && e.message); return false; } finally { await Promise.allSettled(wait); if (rd) rd.close(); } } }
/* for the video that is saved: the pictures of a moment that a look shows again, at its size. Everything else is already known from the preview, and is not worked out a second time */
const SMALL = matchMedia('(pointer:coarse)').matches, empty = m => { if (m) for (const c of m.values()) c.width = c.height = 1; };
async function sharp(key, { type, reader, a, paint: put, w, h, go }){ const o = sets.get(key); if (!o || !KEEP[type] || o.big) return !!o; const m = Math.min(1, (type === 'saccade' ? 720 : 1080) / w), W = Math.round(w * m / 2) * 2, H = Math.round(h * m / 2) * 2, big = new Map(), rd = reader();
  try { for (const i of KEEP[type](o.f.length)){ if (i >= o.f.length) continue; if (!go()) return false; const f = await rd.frameAt(clamp(a + (i + .5) / FPS, 0, rd.sp.end)); if (!f) throw new Error('no picture'); const c = document.createElement('canvas'); c.width = W; c.height = H; put(c.getContext('2d', { alpha: false }), f, W, H); big.set(i, c); } o.big = big; return true; } finally { rd.close(); } }
// key: this moment only, once it has passed; none: all of them
const blunt = key => { for (const [k, o] of sets) if (o.big && (!key || k === key)){ empty(o.big); o.big = null; } };
/* the chip's pictures and the working canvases are given back: they come again by themselves with the next drawing. keep: the moments still needed, the others are forgotten */
function rest(keep){ blunt(); if (keep) for (const [k, o] of sets) if (!keep.has(k)){ sets.delete(k); empty(o.keep); } const g = G; if (g && !g.lost){ for (const n in g.tx) g.gl.deleteTexture(g.tx[n].t); g.tx = {}; g.at = {}; g.ring.clear(); g.ringOf = ''; g.cv.width = g.cv.height = 1; } for (const c of [out, low]) if (c) c.width = c.height = 1; }
/* q: seconds since the start of the moment, len: how long it lasts */
function at(key, type, img, q, len, w, h, whole, zoom){ const o = sets.get(key), g = o && chip(); if (!g || g.lost) return null; sets.delete(key); sets.set(key, o);
  try { const k = whole ? 1 : pace || 1; return paint(g, type, whole && o.big ? Object.assign({}, o, { keep: o.big }) : o, img, Math.floor(q * FPS + 1e-3), Math.round(len * FPS), Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2, whole ? key + '|whole' : key, zoom); } catch(e){ console.warn('styles', type, e.message); no = true; G = null; return null; } }
const OWN = { relief: ['relief'], flash: ['relief', 'gris'], bave: ['coule'], coule: ['coule'], papier: ['plis', 'papier'], panneaux: ['panneaux'], cadre: ['nuit', 'flou', 'fin'], billets: ['copie', 'billet', 'perso'], entrees: ['detoure', 'entrees'], miroir: ['miroir'], cale: ['cale'], saccade: [] };
// the graphics chip gets the drawing ready ahead of time: the first picture of a look never waits
function tune(type){ const g = chip(); if (g) try { const d = DOTS[type]; for (const n of d ? ['lit', 'dots', 'flou', 'fin'] : type === 'feu' || type === 'code' ? ['lit', type, 'flou', 'fin'] : type === 'clones' ? ['tenue', 'clones'] : type === 'eclat' ? ['gros'] : type === 'reperage' ? [] : OWN[type] || [type, 'flou', 'fin']) prog(g, n); } catch(e){ console.warn('styles', e.message); no = true; } }
return Object.assign(me, { tooBig: type => deep(type) && Deep.level > 1, busy: k => doing.get(k), needs: t => t in NEED || t in KEEP || t === 'cale' ? t : '', ready, sharp, blunt, rest, at, warm, tune, has: k => sets.has(k), seen: k => !!(sets.get(k) || {}).seen, size: () => pace, ok: () => !no });
})();

/* lecteur.js */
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
  function start(){ if (wk) return wk.up; wk = new Worker("/assets/visage.0150d81bde.mjs", { type: 'module' }); wk.onmessage = e => { const a = asks.get(e.data.id); asks.delete(e.data.id); if (!asks.size) rest(); if (a) e.data.ok ? a.ok(e.data.r || null) : a.no(new Error(e.data.err)); }; wk.onerror = () => { for (const a of asks.values()) a.no(new Error('worker')); asks.clear(); }; return wk.up = send({ base: location.origin + '/vendor/voit-1' }); }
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

/* caler.js */
/* Where a video starts in the song. Its sound is laid on the song, wave on wave: only the right place fits, even through a phone's microphone, in a noisy room, or with
   a voice over the beat. The rhythm alone (E.align in the app, 10 ms at a time) can take one bar of a loop for the next one, and the lips are then wrong for the whole
   video: it is kept as the second way, for a video filmed on another version of the song. */
window.Caler = (() => {
'use strict';
/* Both sounds are compared at 5.5 kHz: enough to tell two moments apart, and light for a phone. Twelve seconds of the video are used, in four pieces of three seconds:
   the player heard in the video never runs at exactly the speed of the phone that films, and over twelve seconds in one go the waves would no longer meet.
   F: the size of a transform, W: a piece, DRIFT: how far apart the two speeds can be (0.025 %) */
const R = 5512.5, F = 1 << 15, W = F >> 1, PIECES = 4, DRIFT = 2.5e-4, STEPS = 10, SURE = 18, NEAR = Math.round(.12 * R);
let t0 = 0; const air = async () => { if (performance.now() - t0 > 24){ await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } };

// the sound at 5.5 kHz, its highs brought up (a phone hardly plays or hears the lows)
const sieves = new Map(), T = 32, P = 64;
function sieve(sr){ let K = sieves.get(sr); if (K) return K; K = new Float32Array(P * 2 * T); const fc = 2350 / sr;
  for (let p = 0; p < P; p++){ let s = 0; for (let i = 0; i < 2 * T; i++){ const x = i - T + 1 - p / P, v = (x ? Math.sin(2 * Math.PI * fc * x) / (Math.PI * x) : 2 * fc) * (.5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, x / T)))); K[p * 2 * T + i] = v; s += v; } for (let i = 0; i < 2 * T; i++) K[p * 2 * T + i] /= s; }
  sieves.set(sr, K); return K; }
async function thin(m, sr){ const K = sieve(sr), st = sr / R, n = Math.floor(m.length / st), o = new Float32Array(n); let z = 0;
  for (let j = 0; j < n; j++){ if (!(j & 16383)) await air(); const x = j * st, a = Math.floor(x), q = Math.min(P - 1, Math.round((x - a) * P)) * 2 * T, b = a - T + 1; let v = 0; if (b >= 0 && b + 2 * T <= m.length) for (let i = 0; i < 2 * T; i++) v += m[b + i] * K[q + i]; o[j] = v - .97 * z; z = v; }
  return o; }
// the sum of the squares up to each moment: how loud any stretch is
const loud = s => { const e = new Float64Array(s.length + 1); for (let i = 0; i < s.length; i++) e[i + 1] = e[i] + s[i] * s[i]; return e; };

let tab = null;
function tables(){ if (tab) return tab; const c = new Float64Array(F), s = new Float64Array(F), r = new Uint32Array(F); for (let i = 0; i < F; i++){ c[i] = Math.cos(2 * Math.PI * i / F); s[i] = Math.sin(2 * Math.PI * i / F); }
  for (let i = 1, j = 0; i < F; i++){ let b = F >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; r[i] = j; } return tab = { c, s, r }; }
// F = 2^15: one step by two, then seven by four
function fft(re, im, back){ const { c, s, r } = tables(), sg = back ? 1 : -1; for (let i = 0; i < F; i++){ const j = r[i]; if (i < j){ let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let i = 0; i < F; i += 2){ const xr = re[i + 1], xi = im[i + 1]; re[i + 1] = re[i] - xr; im[i + 1] = im[i] - xi; re[i] += xr; im[i] += xi; }
  for (let h = 2; h < F; h <<= 2){ const st = F / (4 * h); for (let k = 0; k < h; k++){ const v = k * st, ar = c[2 * v], ai = sg * s[2 * v], br = c[v], bi = sg * s[v];
    for (let i = k; i < F; i += 4 * h){ const p = i + h, q = p + h, w = q + h, pr = re[p] * ar - im[p] * ai, pi = re[p] * ai + im[p] * ar, wr = re[w] * ar - im[w] * ai, wi = re[w] * ai + im[w] * ar, er = re[q] + wr, ei = im[q] + wi, fr = re[q] - wr, fi = im[q] - wi, gr = er * br - ei * bi, gi = er * bi + ei * br, hr = -sg * (fr * bi + fi * br), hi = sg * (fr * br - fi * bi), xr = re[i] + pr, xi = im[i] + pi, yr = re[i] - pr, yi = im[i] - pi;
      re[i] = xr + gr; im[i] = xi + gi; re[q] = xr - gr; im[q] = xi - gi; re[p] = yr + hr; im[p] = yi + hi; re[w] = yr - hr; im[w] = yi - hi; } } } }

// the song, got ready once: two stretches of it in each transform
async function song(mono, sr){ t0 = performance.now(); const s = await thin(mono, sr), B = []; for (let o = -W; o < s.length; o += F){ const re = new Float32Array(F), im = new Float32Array(F); for (let i = 0; i < F; i++){ const a = o + i; if (a >= 0 && a < s.length) re[i] = s[a]; if (a + W >= 0 && a + W < s.length) im[i] = s[a + W]; } fft(re, im); B.push({ o, re, im }); await air(); }
  return { s, e: loud(s), B }; }
// how well a piece of the video (w samples from a on) fits each moment of the song, from W before its start on. 1: the same sound, 0: nothing in common
async function fit(G, y, a, w, Ey){ const N = G.s.length, re = new Float32Array(F), im = new Float32Array(F), xr = new Float32Array(F), xi = new Float32Array(F), c = new Float32Array(N + W), low = .05 * w * G.e[N] / N; re.set(y.subarray(a, a + w)); fft(re, im);
  for (const b of G.B){ for (let i = 0; i < F; i++){ xr[i] = b.re[i] * re[i] + b.im[i] * im[i]; xi[i] = b.im[i] * re[i] - b.re[i] * im[i]; } fft(xr, xi, true);
    for (const [o, x] of [[b.o, xr], [b.o + W, xi]]) for (let k = Math.max(0, -W - o); k < W && o + k < N; k++){ const l = o + k, E = G.e[Math.min(N, Math.max(0, l + w))] - G.e[Math.max(0, l)]; if (E > low) c[l + W] = x[k] / F / Math.sqrt(E * Ey); } await air(); }
  return c; }
// the highest of the w values from each place on
function widest(c, w){ const o = c.slice(); let h = 1; for (; 2 * h <= w; h *= 2) for (let i = 0, e = o.length - h; i < e; i++) if (o[i + h] > o[i]) o[i] = o[i + h]; if (h < w) for (let i = 0, d = w - h, e = o.length - d; i < e; i++) if (o[i + d] > o[i]) o[i] = o[i + d]; return o; }
// the four pieces from a on, put back together
async function place(G, y, a){ const C = []; for (let j = 0; j < PIECES; j++){ const p = a + j * W, w = Math.min(W, y.s.length - p); if (w < W / 6) break; const Ey = y.e[p + w] - y.e[p]; if (Ey > 0) C.push({ d: j * W, c: await fit(G, y.s, p, w, Ey) }); } if (!C.length) return { z: 0, out: [] };
  // l: the moment of the song at the start of the first piece (the video can start before the song). all(l, q): how well the pieces fit there together, when the player runs q times too fast
  const lo = -PIECES * W, n = G.s.length - lo, mid = (C[0].d + C[C.length - 1].d) / 2, at = (c, i) => i >= 0 && i < c.length ? c[i] : 0, all = (l, q) => { let v = 0; for (const { d, c } of C) v += at(c, l + d + W + Math.round((d - mid) * q)); return v / C.length; };
  // first look: each piece can be a little early or late
  const sum = new Float32Array(n); for (const { d, c } of C){ const r = Math.ceil(Math.abs(d - mid) * DRIFT), m = widest(c, 2 * r + 1), k = lo + d + W - r; for (let i = Math.max(0, -k), e = Math.min(n, m.length - k); i < e; i++) if (m[i + k] > 0) sum[i] += m[i + k]; await air(); }
  let m = 0; for (let i = 0; i < n; i += 5) m += all(i + lo, 0) ** 2; const sd = Math.sqrt(m / Math.ceil(n / 5)) || 1, out = [];
  // then the speed is looked for, at each of the best places (a loop has many that look the same)
  const tops = [], kept = []; for (let i = 0; i < n; i += NEAR){ let b = i; for (let j = i + 1, e = Math.min(n, i + NEAR); j < e; j++) if (sum[j] > sum[b]) b = j; if (sum[b] > 0) tops.push(b); } tops.sort((p, q) => sum[q] - sum[p]);
  for (const b of tops){ if (kept.length > 39) break; if (kept.some(k => Math.abs(k - b) < NEAR)) continue; kept.push(b); let top = { fit: 0 }; for (let s = -STEPS; s <= STEPS; s++) for (let i = b - 4; i <= b + 4; i++){ const x = all(i + lo, s / STEPS * DRIFT); if (x > top.fit) top = { fit: x, l: i + lo }; } if (top.fit > 4 * sd) out.push({ at: (top.l - a) / R, fit: top.fit }); }
  out.sort((p, q) => q.fit - p.fit); return { z: out.length ? out[0].fit / sd : 0, out }; }
/* mono, sr: the sound of the video. Gives { sure, z, cands, cs }: the places of the song where it can start (seconds, the best one first), and how well each one fits.
   Its loudest 12 seconds are tried first, then others: the song may only be heard in a part of the video. z: how far the best place stands out. In my tests the right song
   gives 25 to 115, and another song 5 to 14, even when both are made of the same drums at the same speed */
async function find(G, mono, sr){ t0 = performance.now(); const s = await thin(mono, sr), y = { s, e: loud(s) }, w = Math.min(PIECES * W, s.length), all = []; if (w < R * .8) return { sure: false, z: 0, cands: [], cs: [] };
  for (let a = 0; ; a += Math.round(R / 2)){ const i = Math.min(a, s.length - w); all.push({ a: i, e: y.e[i + w] - y.e[i] }); if (i === s.length - w) break; } all.sort((p, q) => q.e - p.e);
  const seen = []; let best = { z: 0, out: [] }; for (const p of all){ if (seen.length > 5) break; if (!(p.e > 0) || seen.some(a => Math.abs(a - p.a) < w * .7)) continue; seen.push(p.a); const r = await place(G, y, p.a); if (r.z > best.z) best = r; if (best.z >= SURE) break; }
  return { sure: best.z >= SURE, z: best.z, cands: best.out.map(x => x.at), cs: best.out.map(x => x.fit) }; }

/* How late the song is heard while a take is filmed, from the moment the page plays it to the moment the microphone gives it back: the loudspeaker of the phone (10 to 80 ms), a
   Bluetooth speaker (150 to 300 ms, which an iPhone does not say). The rapper follows what is heard, so the lips are late by as much.
   shots: [{ x, sr, p }], short pieces of what the microphone hears, p: where the page was in the song at the end of each one. Null when the song is not heard for sure (headphones):
   the two halves of the pieces must say the same thing on their own */
async function late(mono, sr, shots, most = .45){
  t0 = performance.now(); const EARLY = .03, L = Math.round((most + EARLY) * R), re = [new Float32Array(F), new Float32Array(F)], im = [new Float32Array(F), new Float32Array(F)]; let n = 0;
  for (const { x, sr: xs, p } of shots){ const y = await thin(x, xs), i0 = Math.floor((p - x.length / xs - most) * sr), m = new Float32Array(Math.ceil((x.length / xs + most + EARLY) * sr) + 80); let e = 0;
    for (let i = Math.max(0, -i0), z = Math.min(m.length, mono.length - i0); i < z; i++) m[i] = mono[i0 + i];
    const s = await thin(m, sr); for (const v of y) e += v * v; if (y.length < R / 4 || !(e > 1e-9) || !s.some(v => Math.abs(v) > 1e-4)) continue;
    // both sounds in one transform. Only the place of each frequency counts, not its strength: a held note or a heavy bass says little about the moment
    const a = new Float32Array(F), b = new Float32Array(F), G = re[n & 1], H = im[n & 1]; for (let i = 0; i < y.length; i++) a[i] = y[i] * (.5 - .5 * Math.cos(2 * Math.PI * (i + .5) / y.length)); b.set(s.subarray(0, F)); fft(a, b); n++;
    for (let i = 1; i < F; i++){ const j = F - i, yr = (a[i] + a[j]) / 2, yi = (b[i] - b[j]) / 2, qr = (b[i] + b[j]) / 2, qi = (a[j] - a[i]) / 2, cr = qr * yr + qi * yi, ci = qi * yr - qr * yi, w = Math.sqrt(cr * cr + ci * ci); if (w > 0){ G[i] += cr / w; H[i] += ci / w; } } await air(); }
  if (n < 4) return null; const S0 = new Float32Array(F), S1 = new Float32Array(F), c = [0, 1].map(h => { S0.set(re[h]); S1.set(im[h]); fft(S0, S1, true); return Float32Array.from({ length: L }, (_, k) => Math.abs(S0[k])); });
  const all = c[0].map((v, k) => v + c[1][k]), top = q => { let b = 0; for (let k = 1; k < L; k++) if (q[k] > q[b]) b = k; return b; }, b = top(all), near = q => Math.abs(top(q) - b) <= .004 * R;
  let m = 0, d = 0, u = 0; for (let k = 0; k < L; k++) if (Math.abs(k - b) > .01 * R){ m += all[k]; d += all[k] ** 2; u++; } m /= u; const z = (all[b] - m) / Math.sqrt(Math.max(1e-12, d / u - m * m));
  return { lag: most - b / R, z, sure: z > 9 && near(c[0]) && near(c[1]) }; }
return { song, find, late, SURE };
})();

/* importer.js */
/* The songs and the videos already on the phone. The owner, 29/12: « j'ai mis un son à moi, j'ai importé des vidéos […] ils me disent impossible, il y a un problème »,
   with playbacks that have nothing wrong. The page used to wait for its own player to say that a picture was ready, and an iPhone only says so once the video plays:
   after 9 seconds, a good video was turned down. The file is now read directly, through its index, as the app does (src/app.js, addVideo and takeAudio): its length,
   its sound, one of its pictures, whatever its size. The page's own player is the second way, and a video is only turned down when neither can show it. */
window.Importer = (() => {
'use strict';
const E = window.Engine, WHOLE = 150e6, W = 180, H = 240, wait = ms => new Promise(r => setTimeout(r, ms)), note = (what, e) => console.warn(what, e && (e.message || e.name));

// a sound track with nothing in it (a video whose sound was cut) is the same as no sound at all
const silent = m => { for (let i = 0; i < m.length; i += 7) if (Math.abs(m[i]) > .003) return false; return true; };
/* the sound of a file: its sound track alone, whatever its size; the whole file only if that fails and it holds in memory. null: there is none, or it cannot be read here.
   wait: how long after the pictures it starts */
async function sound(f){ let r = null, s = null;
  try { r = await E.withTimeout(E.readMp4Indexed(f), 60000, 'index'); if (r && r.at && r.aS.length) s = await E.withTimeout(E.trackAudio(r), 90000, 'sound track'); } catch(e){ note('sound track', e); }
  if (!s && f.size <= WHOLE) try { const b = await E.withTimeout(E.decode(await f.arrayBuffer()), 60000, 'whole file'); s = { mono: E.toMono(b), sr: b.sampleRate }; } catch(e){ note('whole file', e); }
  if (!s && !(r && r.at) && f.size <= WHOLE) try { const q = await E.readMp4(f, { audio: true }); if (q && q.at && q.aS.length) s = await E.withTimeout(E.trackAudio(q), 90000, 'sound track'); } catch(e){ note('sound track, whole file', e); }
  if (s && r && r.at && r.info){ const on = Lecteur.start(r.at, r.info.timescale); s.wait = on ? on.wait : 0; } return s && s.mono.length && !silent(s.mono) ? s : null; }
// a song, or the song heard in a video: as the page plays it
async function song(f){ if (f.size <= WHOLE) try { return await E.decode(await f.arrayBuffer()); } catch(e){ note('song', e); }
  const s = await sound(f); if (!s) throw new Error('no sound'); const b = new AudioBuffer({ length: s.mono.length, numberOfChannels: 1, sampleRate: s.sr }); b.copyToChannel(s.mono, 0); return b; }

const small = draw => { const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d')); return c.toDataURL('image/jpeg', .8); };
/* its pictures, read from the file as the montage will read them: the small one shown in the strip is the proof that it works */
async function pictures(url, f){ const sp = await Lecteur.open(url, f); if (!sp) return null; const rd = new Lecteur.Reader(sp);
  try { const p = await E.withTimeout(rd.frameAt(Math.min(1, sp.end / 2)), 20000, 'picture'); if (!p) throw new Error('no picture'); return { dur: sp.end + 1 / sp.fps, thumb: small(g => Lecteur.paint(g, p, W, H, sp, false)) }; }
  catch(e){ note('pictures', e); Lecteur.forget(url); return null; } finally { rd.close(); } }
/* the page's own player, for a file that cannot be read picture by picture here. Knowing its size is enough: an iPhone gives no picture before it plays */
async function player(url){ const v = document.createElement('video'), on = (k, ms) => new Promise(r => { v.addEventListener(k, () => r(true), { once: true }); v.addEventListener('error', () => r(false), { once: true }); setTimeout(() => r(false), ms); });
  v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(v);
  try { const known = on('loadedmetadata', 8000); v.src = url; v.load(); await known; if (!v.videoWidth) return null; const dur = isFinite(v.duration) ? v.duration : 0; let thumb = '';
    if (v.readyState < 2){ const seen = on('loadeddata', 2500); v.play().catch(() => {}); await seen; v.pause(); }
    if (dur > 1){ const there = on('seeked', 1500); v.currentTime = Math.min(1, dur / 2); await there; }
    if (v.readyState > 1) try { thumb = small(g => Lecteur.paint(g, v, W, H, { w: v.videoWidth, h: v.videoHeight, rot: 0 }, false)); } catch(e){ note('thumbnail', e); }
    return { dur, thumb }; } finally { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } }

/* where the video starts in the song: its waves say it (caler.js), or else its rhythm. When both are unsure, a place they agree on is the right one.
   same: from how close to the best one another place of the song is just as good */
async function spot(song, s){ let w = null; try { w = await Caler.find(await (song.waves = song.waves || Caler.song(song.mono, song.sr)), s.mono, s.sr); } catch(e){ song.waves = null; note('waves', e); }
  if (w && w.sure) return { off: w.cands[0], conf: w.z, cands: w.cands, cs: w.cs, same: .985, found: true };
  if (song.an.ready) await song.an.ready(); const al = await E.soft(E.alignSteps(song.an, await E.soft(E.analyseSteps(s.mono, s.sr)))); if (w && w.z > 9 && al.cands && al.cands.some((c, i) => al.cs[i] > .9 * al.cs[0] && Math.abs(c - w.cands[0]) < .04)) return { off: w.cands[0], conf: w.z, cands: w.cands, cs: w.cs, same: .985, found: true };
  return { off: al.offset, conf: al.conf, cands: al.cands, cs: al.cs, same: .97, found: al.band == null ? al.conf > 6 : al.band >= E.BAND_SAME || al.conf > 6 && al.cands.length < 2 }; }
/* one video: { url, dur, thumb, off (where it starts in the song), conf, odd }. odd: '' its place is sure, 'sound' the song is not heard in it, 'none' it has no sound:
   it then starts with the part (free). Thrown with why: 'open' the file cannot be opened, 'pic' nothing here can show its pictures, 'short' less than a second */
async function take(f, song){ const url = URL.createObjectURL(f), no = why => { URL.revokeObjectURL(url); Lecteur.forget(url); throw Object.assign(new Error(why), { why }); };
  if (!f.size || !await f.slice(0, 64).arrayBuffer().then(() => true, e => { note('file', e); return false; })) no('open');
  const p = await pictures(url, f) || await player(url).catch(e => { note('player', e); return null; }); if (!p) no('pic');
  const s = await sound(f), k = { url, name: f.name || '', thumb: p.thumb || small(g => { g.fillStyle = '#0e3f8f'; g.fillRect(0, 0, W, H); }), dur: p.dur || (s ? s.mono.length / s.sr : 0), off: 0, conf: 0, odd: 'none', mir: false, ready: Promise.resolve() }; if (k.dur < 1) no('short');
  if (s){ await wait(0); const q = await spot(song, s), d = s.wait || 0; k.conf = q.conf; k.off = q.off - d; k.cands = (q.cands || []).map(c => c - d); k.cs = q.cs; k.same = q.same; k.odd = q.found ? '' : 'sound'; }
  k.free = !!k.odd; return k; }
/* a loop, or a chorus sung twice: several places of the song look as good for a video. It goes where the other ones are */
function agree(takes){ const set = takes.filter(k => !k.loop && !k.free); for (const k of set){ if (!k.cands || k.cands.length < 2) continue; const meet = o => set.reduce((a, q) => q === k ? a : a + Math.max(0, Math.min(o + k.dur, q.off + q.dur) - Math.max(o, q.off)), 0); let b = 0; k.cands.forEach((c, i) => { if (k.cs[i] >= k.same * k.cs[0] && meet(c) > meet(k.cands[b]) + .5) b = i; }); k.off = k.cands[b]; } }
return { take, song, agree };
})();

/* garde.js */
/* « Mes snippets »: the videos made here stay in this browser (nothing is sent), found again at the next visit. The last ones also keep what they were made of (the song,
   the takes, the edit), so that the edit can be changed later. The edit under way is kept the same way (draft): a phone often drops a page left for Photos, Instagram or a
   payment. A file used by several of them is kept once. Some phones refuse to keep a file object: its bytes then. Whatever cannot be kept is simply not there */
window.Garde = (() => {
'use strict';
const MAX = 12, ALL = 60, SRC = 3, HEAVY = 500e6, BYTES = 160e6; let db = null, line = Promise.resolve();
const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('stalak-v2', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'id' }); q.result.createObjectStore('file'); };
  q.onsuccess = () => { const d = q.result; d.onversionchange = () => { d.close(); db = null; }; d.onclose = () => { db = null; }; ok(d); }; q.onerror = q.onblocked = () => no(q.error || new Error('blocked')); }).catch(e => { db = null; throw e; }));
const tx = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(['meta', 'file'], mode); let r = null; t.oncomplete = () => ok(r ? r.result : undefined); t.onabort = t.onerror = () => no(t.error || new Error('not kept')); r = f(t.objectStore('meta'), t.objectStore('file')) || null; }); };
// one thing at a time, in the order it was asked
const job = f => { const r = line.then(f); line = r.catch(() => {}); return r; };
const list = async () => ((await tx('readonly', m => m.getAll())) || []).sort((a, b) => b.at - a.at), get = id => tx('readonly', m => m.get(id));
const files = m => [m.out, ...(m.from ? [m.from.song.key, ...m.from.takes.map(k => k.key)] : [])].filter(Boolean);
// the videos made at once (m.pack) count for one, or a pack of 30 would push all the others out. Those cut from the same song and the same takes share their files: the edit stays open for all of them
const firsts = (l, by, n) => { const s = new Set(); return l.filter(m => { const k = by(m); if (!s.has(k) && s.size >= n) return false; s.add(k); return true; }); }, made = m => m.from ? files({ from: m.from }).join() || m.id : m.id;
// the limits, then the files that nothing uses any more
async function tidy(){ const l = await list(), kept = l.filter(m => !m.draft), stay = firsts(kept, m => m.pack || m.id, MAX).slice(0, ALL), gone = [...kept.filter(m => !stay.includes(m)), ...l.filter(m => m.draft).slice(1)]; if (gone.length) await tx('readwrite', s => { gone.forEach(m => s.delete(m.id)); });
  const w = stay.filter(m => m.src), open = firsts(w, made, SRC); for (const m of w) if (!open.includes(m)) await light(m); const used = new Set((await list()).flatMap(files)), old = ((await tx('readonly', (s, f) => f.getAllKeys())) || []).filter(k => !used.has(k)); if (old.length) await tx('readwrite', (s, f) => { old.forEach(k => f.delete(k)); }); }
const light = m => tx('readwrite', s => { s.put(Object.assign(m, { src: false, from: null })); });
// room is made by letting go of the oldest: what they were made of first, then (only for a video that is saved) the videos themselves
async function room(draft){ const l = (await list()).filter(m => !m.draft), old = l.filter(m => m.src).pop(); if (old) await light(old); else if (!draft && l.length > 1) await tx('readwrite', s => { s.delete(l[l.length - 1].id); }); else return false; await tidy(); return true; }
const full = e => /quota/i.test((e && e.name || '') + (e && e.message || ''));
async function put(f, draft){ for (let i = 0; ; i++){ try { await tx('readwrite', f); return; } catch(e){ if (i > 6 || !full(e) || !(await room(draft))) throw e; } } }
// a file has one name here for as long as the page knows it
const names = new WeakMap(); let n = 0;
async function file(b, draft){ let k = names.get(b); if (k && await tx('readonly', (s, f) => f.count(k))) return k; if (!k) k = 'f' + Date.now().toString(36) + (++n).toString(36) + Math.random().toString(36).slice(2, 6);
  try { await put((s, f) => { f.put(b, k); }, draft); } catch(e){ if (full(e) || b.size > BYTES) throw e; const u = await b.arrayBuffer(); await put((s, f) => { f.put(u, k); }, draft); } names.set(b, k); return k; }
async function read(k, type){ const b = k && await tx('readonly', (s, f) => f.get(k)); if (!b) return null; const r = b instanceof Blob && b.type === type ? b : new Blob([b], { type }); await r.slice(0, 16).arrayBuffer(); names.set(r, k); return r; }
/* meta: { id, at, name, file, dur, fmt, wm, poster (an image as text), edit, draft }. blob: the video, or nothing yet. src(): what it is made of, { song: { name, blob, demo }, takes: [{ …, blob }] }, or null.
   A draft is there once it is whole; a saved video is there at once, then what it is made of. Gives what is kept, or null */
const keep = (meta, blob, src) => job(async () => { try { const m = Object.assign({}, meta, { src: false, from: null, out: null }), dr = !!m.draft; if (blob){ m.out = await file(blob, dr); m.type = blob.type || 'video/mp4'; m.size = blob.size; }
    if (!dr) await put(s => { s.put(m); }); const w = src && src(), l = w && [w.song, ...w.takes];
    if (w && l.every(k => k.blob || k.demo) && l.reduce((a, k) => a + (k.blob ? k.blob.size : 0), 0) < HEAVY) try { const f = []; for (const k of l){ const c = Object.assign({}, k, { key: k.blob ? await file(k.blob, dr) : null, type: k.blob ? k.blob.type : '' }); delete c.blob; f.push(c); } m.from = { song: f[0], takes: f.slice(1) }; m.src = true; } catch(e){ if (dr) throw e; }
    if (dr && !m.src) return null; await put(s => { s.put(m); }, dr); await tidy(); return m; } catch(e){ console.warn('not kept', e && (e.name + ' ' + e.message)); return null; } });
const video = async id => { const m = await get(id); return m ? read(m.out, m.type || 'video/mp4') : null; };
const source = async id => { const m = await get(id); if (!m || !m.from) return null; const back = async o => { const c = Object.assign({}, o); if (o.key){ c.blob = await read(o.key, o.type); if (!c.blob) throw new Error('file gone'); } return c; }, song = await back(m.from.song), takes = []; for (const k of m.from.takes) takes.push(await back(k)); return { song, takes }; };
return { list: () => list().catch(() => []), get: id => get(id).catch(() => null), keep, video, source, drop: id => job(async () => { await tx('readwrite', s => { s.delete(id); }); await tidy(); }).catch(() => {}) };
})();

/* nuage.js */
/* The online saving of the V2 (Creator Plus). Nothing to press: each video of « Mes snippets », what it is made of and the edit under way go to the account by themselves, and are found again on
   another device. One online project for each song (the routes and the space are those of the V1: functions/_lib/cloud.js): its files once each, then a small list of the snippets made with them.
   It reads « Mes snippets » as it is kept in this browser (garde.js) and never touches it. It stops while a take is filmed or a video is made, and goes on afterwards from the parts already sent */
window.Nuage = (() => {
'use strict';
const APP = 'stalak-v2', PRE = 'v2', MAXF = 60, MAXB = 225e3, STILL = 12e3;
let A = null, uid = '', held = false, running = false, ctl = null, tells = [], st = { k: 'off', q: 0 }, sent = {}, dev = '', fails = 0, after = 0, seen = null, seenAt = 0, asking = null; const states = new Map(), prints = new WeakMap();
const say = (k, q) => { if (st.k === k && st.q === (q || 0)) return; st = { k, q: q || 0 }; tells.forEach(f => f(st)); };
const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} } }, note = () => LS.set('stalak:v2cloud:' + uid, sent);
const rnd = () => Math.random().toString(36).slice(2, 8), stop = () => Object.assign(new Error('aborted'), { code: 'aborted' }), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
// the same content has the same name on every device: its size, its first and its last 64 KB
async function print(b){ let k = prints.get(b); if (k) return k; const K = 65536, p = [new TextEncoder().encode(b.size + '|'), await b.slice(0, K).arrayBuffer(), await b.slice(Math.max(K, b.size - K)).arrayBuffer()]; k = 'c' + hex(await crypto.subtle.digest('SHA-256', await new Blob(p).arrayBuffer())).slice(0, 39); prints.set(b, k); return k; }

/* ---- the list of a project: { app, v, song, thumbs: { file: picture }, snips: [{ id, at, name, file, dur, fmt, wm, pack, draft, dev, poster, edit, out, song, takes }] } ---- */
const refs = s => [s.out && s.out.f, s.song && s.song.f, ...(s.takes || []).map(k => k.f)].filter(Boolean), files = d => [...new Set(d.snips.flatMap(refs))], weigh = d => new Blob([JSON.stringify(d)]).size;
async function read(id){ try { const r = await A.projects.get(id), d = r.state; if (!d || d.app !== APP) return null; states.set(id, d); return d; } catch(e){ if (e && (e.code === 'not_found' || e.status === 404)) return null; throw e; } }
// always on the list as it is online at this moment: another device may have changed it
async function change(id, name, f){ const old = await read(id), d = old || { app: APP, v: 1, thumbs: {}, snips: [] }; if (f(d) === false) return true; d.snips.sort((a, b) => b.at - a.at); { const u = new Set(files(d)); for (const k of Object.keys(d.thumbs)) if (!u.has(k)) delete d.thumbs[k]; }
  if (!d.snips.length){ if (old) await A.projects.remove(id); states.delete(id); return true; } if (files(d).length > MAXF || weigh(d) > MAXB) return false; await A.projects.save(id, old ? null : name, d, files(d)); states.set(id, d); return true; }
const small = async (src, w) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * im.naturalHeight / im.naturalWidth); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .66); };

/* ---- one snippet goes up: the video first (it is what is wanted on the other phone), then the song and the takes ---- */
const need = m => m.draft ? 'd' + m.at : m.src ? 's' : 'v', done = m => { const s = sent[m.id]; return !!s && (s.k === need(m) || !m.draft && (s.k === 's' || s.gone)); };
async function push(m){
  ctl = new AbortController(); const signal = ctl.signal, ok = () => { if (signal.aborted || held || !A) throw stop(); }, api = A;
  const v = m.out ? await Garde.video(m.id).catch(() => null) : null, w = m.src ? await Garde.source(m.id).catch(() => null) : null; if (!v && !w){ if (await Garde.get(m.id)) sent[m.id] = { k: need(m), p: null }; note(); return; }
  const l = []; if (v) l.push({ b: v, n: m.file || 'stalak.mp4', t: 'video/mp4', out: 1 }); if (w){ if (w.song.blob) l.push({ b: w.song.blob, n: w.song.name || 'song', t: 'audio/mpeg' }); w.takes.forEach((k, i) => l.push({ b: k.blob, n: k.name || 'take' + (i + 1), t: 'video/mp4' })); }
  for (const x of l){ x.f = await print(x.b); ok(); } const at = b => (l.find(x => x.b === b) || {}).f, total = l.reduce((a, x) => a + x.b.size, 0); let gone = 0;
  const was = sent[m.id], song = w ? (w.song.blob ? at(w.song.blob) : 'demo') : '', base = PRE + (song ? song.slice(0, 24) : 'alone');
  const snip = { id: m.id, at: m.at, name: m.name, file: m.file, dur: m.dur, fmt: m.fmt, wm: !!m.wm, pack: m.pack, draft: !!m.draft, end: !!m.end, dev, edit: m.edit, poster: m.poster ? await small(m.poster, m.pack ? 112 : 176).catch(() => '') : '' };
  const put = async (id, whole) => change(id, m.name, d => { d.snips = d.snips.filter(s => s.id !== m.id && !(m.draft && s.draft && s.dev === dev)); const s = Object.assign({}, snip, { out: v ? { f: at(v), type: v.type, size: v.size } : null });
    if (whole && w){ s.song = { name: w.song.name, demo: !!w.song.demo, f: w.song.blob ? at(w.song.blob) : null, type: w.song.type || '', size: w.song.blob ? w.song.blob.size : 0 };
      s.takes = w.takes.map(k => { const c = Object.assign({}, k, { f: at(k.blob), size: k.blob.size }); for (const q of ['blob', 'key', 'thumb']) delete c[q]; if (k.thumb && /^data:/.test(k.thumb)) d.thumbs[c.f] = k.thumb; return c; }); } d.snips.push(s); });
  const up = async (id, x) => { ok(); const n = /\.\w{2,4}$/.test(x.n) ? x.n : x.n + (x.t === 'audio/mpeg' ? '.mp3' : '.mp4'), ty = x.b.type && /^(audio|video)\//.test(x.b.type) ? x.b.type : x.t, F = new File([x.b], n, { type: ty });
    await api.files.upload(id, F, x.f, { signal, onProgress: q => say('up', (gone + q) / total) }); ok(); gone += x.b.size; };
  // a project that is full (its files, its list): the next one, with a letter
  for (const z of ['', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']){ const id = base + z, d = await read(id); ok(); const mine = d && d.snips.some(s => s.id === m.id), all = d ? new Set([...files(d), ...l.map(x => x.f)]) : null;
    if (d && !mine && (all.size > MAXF || weigh(d) + JSON.stringify(snip).length > MAXB - 4e3)) continue; gone = 0; say('up', 0);
    for (const x of l) if (x.out) await up(id, x); if (v && w && !m.draft && l.length > 1 && !mine){ if (!await put(id, false)) continue; sent[m.id] = { k: 'v', p: id }; note(); }
    for (const x of l) if (!x.out) await up(id, x); if (!await put(id, true)) continue; if (was && was.p && was.p !== id) await change(was.p, '', d => { d.snips = d.snips.filter(s => s.id !== m.id); });
    sent[m.id] = { k: need(m), p: id }; note(); seen = null; return; }
  sent[m.id] = { k: need(m), p: null }; note(); }

const WAITS = [5e3, 15e3, 45e3, 12e4, 3e5];
async function tick(){ if (!A || running || held || Date.now() < after) return; if (navigator.onLine === false) return say('net'); running = true;
  try { for (;;){ const l = (await Garde.list()).filter(m => !done(m) && (!m.draft || Date.now() - m.at > STILL)); if (!l.length || !A){ if (A) say('ok'); break; } if (held) break; await push(l[0]); fails = 0; } }
  catch(e){ const c = e && e.code; if (c === 'aborted' || held || !A) say(A ? 'wait' : 'off'); else { fails++; console.warn('online', c || e && e.message); after = Date.now() + (c === 'quota_exceeded' || c === 'too_many_projects' ? 6e5 : WAITS[Math.min(fails, WAITS.length) - 1]); say(c === 'quota_exceeded' || c === 'too_many_projects' ? 'full' : c === 'pro_required' || c === 'not_logged_in' ? 'off' : navigator.onLine === false || !c || c === 'network' || c === 'http_0' ? 'net' : 'late'); } }
  finally { running = false; ctl = null; } }
addEventListener('online', () => { after = 0; tick(); }); setInterval(tick, 4000);

/* ---- what is online: the snippets, and the projects saved with the previous version (old: true). Read again at most once a minute ---- */
const LAST = 80;
async function list(force){ if (!A) return []; if (seen && !force && Date.now() - seenAt < 6e4) return seen; if (asking) return asking; const me = A;
  asking = (async () => { const r = await A.projects.listAll(), out = [], l = r.projects.slice(0, LAST); let i = 0; const one = async () => { while (i < l.length && A === me){ const p = l[i++], t = Date.parse(p.updatedAt);
      if (!p.id.startsWith(PRE)){ out.push({ old: true, id: p.id, p: p.id, at: t, name: p.name, cover: p.coverUrl }); continue; }
      const c = states.get(p.id), d = c && c.read === p.updatedAt ? c : await read(p.id).catch(() => null); if (!d) continue; Object.defineProperty(d, 'read', { value: p.updatedAt, configurable: true }); d.snips.forEach(s => out.push(Object.assign({}, s, { p: p.id, old: false, src: !!(s.takes && s.takes.length) }))); } };
    await Promise.all([one(), one(), one(), one()]); if (A !== me) return []; seen = out.sort((a, b) => b.at - a.at); seenAt = Date.now(); return seen; })().finally(() => { asking = null; });
  return asking; }
const down = (p, f, o, on) => A.files.download(p, { id: f.f || f.id, name: o.name || 'stalak', type: f.type || o.type, size: f.size }, { onProgress: on });
const kept = (b, f) => { prints.set(b, f); return b; };
async function video(s, on){ return s.out ? kept(await down(s.p, s.out, { name: s.file, type: 'video/mp4' }, q => on(q / s.out.size)), s.out.f) : null; }
// what a snippet is made of, as garde.js gives it
async function source(s, on){ const d = states.get(s.p) || await read(s.p) || { thumbs: {} }, l = [s.song, ...s.takes], total = l.reduce((a, k) => a + (k.size || 0), 0), had = new Map(); let gone = 0; const one = async (k, ty) => { if (!k.f) return null; if (had.has(k.f)) return had.get(k.f); const b = kept(await down(s.p, k, { name: k.name, type: ty }, q => on((gone + q) / total)), k.f); gone += k.size; had.set(k.f, b); return b; };
  const song = Object.assign({}, s.song, { blob: await one(s.song, 'audio/mpeg') }), takes = []; for (const k of s.takes) takes.push(Object.assign({ thumb: d.thumbs[k.f] || '' }, k, { blob: await one(k, 'video/mp4') })); return { song, takes }; }
// a project of the previous version: its song, its takes, its words
async function old(p, on){ const r = await A.projects.get(p), d = r.state; if (!d || d.app !== 'stalak' || !d.song || !Array.isArray(d.takes)) throw new Error('bad project'); const by = new Map(r.files.map(f => [f.id, f])), l = [d.song.file, ...d.takes.filter(k => k.kind === 'video' && !k.broll).map(k => k.file)].filter((f, i, a) => f && by.has(f.id) && a.findIndex(q => q && q.id === f.id) === i), total = l.reduce((a, f) => a + by.get(f.id).size, 0), got = []; let gone = 0;
  for (const f of l){ got.push(await down(p, { f: f.id, type: f.type || by.get(f.id).type, size: by.get(f.id).size }, { name: f.name }, q => on((gone + q) / total))); gone += by.get(f.id).size; } const own = d.song.file && by.has(d.song.file.id);
  return { name: d.song.name, demo: !!d.song.demo, song: own ? got[0] : null, takes: own ? got.slice(1) : got, lyrics: d.lyrics && d.lyrics.lines && d.lyrics.lines.length && d.lyrics.mode !== 'none' ? d.lyrics : null }; }
// taken off by the person: from everywhere
async function drop(id, p, whole){ const q = p || sent[id] && sent[id].p; if (sent[id] || !whole) sent[id] = { k: 's', p: null, gone: 1 }; note(); if (!A || !q) return; if (whole) await A.projects.remove(q); else await change(q, '', d => { const n = d.snips.length; d.snips = d.snips.filter(s => s.id !== id); return d.snips.length !== n; }); if (seen) seen = seen.filter(s => s.id !== id); }

return { get on(){ return !!A; }, get state(){ return st; }, tell: f => { tells.push(f); f(st); }, list, video, source, old, drop,
  // who: { id, projects, files } once a Creator Plus account is there, or null
  me(who){ if ((who ? who.id : '') === uid && !!who === !!A) return; if (ctl) ctl.abort(); A = who || null; uid = who ? who.id : ''; seen = null; states.clear(); fails = after = 0; if (!A) return say('off'); sent = LS.get('stalak:v2cloud:' + uid) || {}; dev = LS.get('stalak:v2dev') || ''; if (!dev) LS.set('stalak:v2dev', dev = rnd() + rnd()); say('wait'); setTimeout(tick, 1500); },
  hold(on){ if (held === on) return; held = on; if (on && ctl) ctl.abort(); }, soon(){ tick(); } };
})();

/* sortie.js */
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

/* retour.js */
/* « back »: the swipe of an iPhone, the button of an Android, the arrow of a browser. The V2 is one page whose screens follow one another: without this, back left the site or loaded it again,
   with an edit in hand (found on 29/12, the first evening).
   Each step inside the app is a step of the browser's history. Back takes off what is on top, one screen each time. On the home with nothing open it leaves, as on any site.
   A step is laid while the person is touching the page, never by itself: Safari and Chrome jump over the ones a page lays alone, and back would leave the site.
   The pages of the V1 (the account, the help) lay their own steps and close themselves when these are taken off: they are left alone. */
const Retour = (() => {
  const H = history, push = H.pushState.bind(H), swap = H.replaceState.bind(H), theirs = s => 'apD' in s || 'hp' in s || 'm2s' in s;
  let on = H.state || {}, at = on.v2 | 0, before = H.length - at - 1, app = null, due = false, hand = -1e9;   // on: the step we are on, at: its place, before: how many pages this tab saw before this one
  // every step knows its place, the V1's too
  const lay = H.pushState = (s, t, u) => { const x = Object.assign({}, s, { v2: at + 1 }); push(x, t, u); on = x; at++; before = H.length - at - 1; };
  H.replaceState = (s, t, u) => { const x = Object.assign({}, s, { v2: at }); swap(x, t, u); on = x; };
  if (on.v2 == null) H.replaceState(on, '');
  const touched = () => { const a = navigator.userActivation; return !!a && a.isActive || performance.now() - hand < 1000; };
  // the screen has changed: as many steps as there are screens to go back through. One too many is not a harm: each « back » takes off one screen, whatever the steps
  // by « lay » and not by H.pushState: what counts the pages of the site (Cloudflare, Google) puts itself on H.pushState, and a screen is not a page
  function step(){ if (due || !app) return; due = true; queueMicrotask(() => { due = false; if (!touched() || app.under()) return; try { for (const n = app.deep(); at < n;) lay(null, '', location.pathname + location.search); } catch(e){ console.warn('step', e); } }); }
  // nothing is open, the person leaves: the steps still under this one are jumped over. No page before this one: the first step, where the phone closes the tab
  function out(){ const n = before > 0 ? at + 1 : at; if (n) H.go(-n); }
  for (const k of ['click', 'keydown']){ document.addEventListener(k, () => { hand = performance.now(); }, true); document.addEventListener(k, step); }
  addEventListener('popstate', e => { const was = at, from = on; on = e.state || {};
    if (on.v2 == null){ at = was + 1; return H.replaceState(on, ''); }   // a link to a place of this same page: a step laid by the browser
    at = on.v2; if (at >= was || theirs(from) || !app) return;
    if (app.deep() < 1) return out(); app.up(e); step(); });
  return { set(o){ app = o; }, step, get at(){ return at; }, get before(){ return before; } };
})();

/* nuit.js */
/* ---------- the night around the cassette: « La nuit qui danse », chosen by the owner on 30/12 (« le décor est un peu trop simple là ») ----------
   His drawing (made with ChatGPT), taken apart so that it lives: the moon and the hills are cut from it (lune.webp, monts.webp), the bars and the stars are drawn here at the same places
   and in the same colours. The bars go up and down by themselves, on a slow beat. Drawn on the canvas of the snow, behind the flakes (app.js, snowRun) */
V2.night = (() => {
  const app = V2.root.getElementById('app'), q = s => V2.root.querySelector(s), INK = '#0a0d14';
  const pic = s => { const i = new Image(); i.decoding = 'async'; i.src = s; return i; }; let moon, hills;
  // each bar in the drawing (941 wide): left, right, top, bottom (from the highest one), colour
  const B = [[2,31,128,338,'#81c9fd'],[42,68,170,354,'#aedfff'],[78,101,214,375,'#87cefe'],[111,133,246,392,'#92d2ff'],[144,166,226,377,'#9bd7fd'],[176,201,181,351,'#aedfff'],[212,240,120,324,'#addefe'],[251,282,61,299,'#acdefe'],[294,328,7,316,'#abddfe'],[340,372,67,348,'#79c8fe'],[383,411,136,382,'#9dd7fd'],[422,448,203,410,'#addefe'],[459,484,264,439,'#8cd0fd'],[494,517,316,464,'#b1dffe'],[528,551,353,471,'#9ed7fd'],[562,586,333,456,'#92d2fe'],[597,625,286,435,'#afdfff'],[636,667,235,409,'#aedfff'],[679,712,191,382,'#a5dafe'],[723,758,162,362,'#a4dafe'],[769,801,207,384,'#82cbfd'],[811,837,263,410,'#aedfff'],[848,871,305,435,'#afdfff'],[882,903,331,444,'#8bcffb'],[913,935,304,423,'#92d2fd']], TALL = 478;
  // the stars: x (0 to 1), y (0 to 1, from the top to the title), size; 4 branches or a dot, yellow or white
  const ST = [[.225,.15,22,4],[.633,.39,30,4],[.26,.92,17,4],[.74,.93,18,4],[.257,.09,4.6],[.053,.26,4.6],[.156,.42,5.4],[.444,.26,4.8],[.55,.54,4.4],[.692,.08,4.6],[.962,.5,4.6],[.917,.61,4.6],[.042,.93,4.6],[.95,.95,4.6],[.42,.97,4.6],[.512,.14,8,0,1],[.84,.97,7,0,1]];
  let up = 0, mu = 0, M = null, key = '', since = 0;   // how much the bars and the moon are there: 0 while the cookie card holds their place
  return (g, w, h, t, dt, calm) => {
    if (!moon){ moon = pic('/img/v2/lune.d808277884.webp'); hills = pic('/img/v2/monts.8c60809cf1.webp'); }
    const u = Math.max(Math.min(w / 390, h / 614), w / 470), song = app.classList.contains('k7'), k0 = app.dataset.p + app.dataset.s + w + '.' + h + V2.host.className;
    // where things are: asked at each picture while the screen settles, 4 times a second after
    if (k0 !== key){ key = k0; since = t; } if (!M || t - since < .9 || t - M.t > .25){ const a = q('#tL').getBoundingClientRect(), o = V2.host.getBoundingClientRect(), c = q('#cas'), n = c.offsetHeight; M = { t, y0: a.top - o.top, right: a.right - o.left, tall: a.height, title: q('#tSong').offsetTop, foot: n ? c.offsetTop + n : 0 }; }
    const y0 = M.y0, low = M.title - 9 * u, foot = (M.foot || h - 178 * u) - 27 * u, sky = !V2.host.classList.contains('ckw'), free = song && sky, ease = calm ? 1 : Math.min(1, dt * 5);
    up += ((free ? 1 : 0) - up) * ease; mu += ((sky ? 1 : 0) - mu) * ease; if (up < .01) up = 0;
    // the hills, on each side of the cassette, their feet in the snow
    if (song && hills.naturalWidth){ const k = u * 390 / 941, y = foot - 146 * k; g.globalAlpha = 1; g.drawImage(hills, 0, 0, 266, 150, 0, y, 266 * k, 150 * k); g.drawImage(hills, 668, 0, 273, 150, w - 273 * k, y, 273 * k, 150 * k); }
    // the stars, each at its own pace
    for (let i = 0; i < ST.length; i++){ const [x, y, s, b, gold] = ST[i], X = x * w, Y = Math.max(8, low * y), r = b ? s * u * .22 : s * u * .4, z = calm ? 1 : .5 + .5 * Math.sin(t * (.9 + i % 5 * .23) + i * 1.9); g.fillStyle = gold ? '#ffd23f' : '#fff'; g.globalAlpha = .45 + .55 * z; g.beginPath();
      if (b){ const R = r * 2.1 * (.82 + .18 * z), n = R * .16; g.moveTo(X, Y - R); g.quadraticCurveTo(X + n, Y - n, X + R, Y); g.quadraticCurveTo(X + n, Y + n, X, Y + R); g.quadraticCurveTo(X - n, Y + n, X - R, Y); g.quadraticCurveTo(X - n, Y - n, X, Y - R); } else g.arc(X, Y, r, 0, 7); g.fill(); }
    // the moon, in the corner: as big as the room allows
    const mr = Math.min(.1125 * w, low * .17, 64 * u), mx = w - mr - 20 * u, my = y0 + mr + Math.max(0, (low - y0) * .04); if (moon.naturalWidth && mr > 8){ g.globalAlpha = mu; g.drawImage(moon, mx - mr, my - mr, mr * 2, mr * 2); }
    if (!up || low < 40) return void (g.globalAlpha = 1); g.globalAlpha = up;
    // the bars: between the top of the screen and the title, never over the arrow nor the moon
    const kx = w / 941, H = Math.min(TALL * kx, low - 10), top = low - H, ax = M.right + 7, ay = y0 + M.tall + 8, edge = Math.max(3.2, 6.6 * kx), beat = (t * 1.55) % 1, hit = Math.exp(-beat * 4.2), turn = Math.floor(t * 1.55), got = app.dataset.p === 'got' ? 1.18 : 1;
    g.lineCap = 'round';
    for (let i = 0; i < B.length; i++){ const [x1, x2, a, b, c] = B[i], x = (x1 + x2) / 2 * kx, r = (x2 - x1) / 2 * kx; let ya = top + a / TALL * H, yb = top + b / TALL * H; const mid = (ya + yb) / 2;
      const live = calm ? 1 : (.66 + .2 * Math.sin(t * 2.1 + i * .62) * Math.sin(t * .83 + i * .37 + 1) + .3 * hit * (.45 + .55 * Math.abs(Math.sin(i * 2.4 + turn * 1.7)))) * got, half = (yb - ya) / 2 * Math.min(1, live) * (.25 + .75 * up), drift = calm ? 0 : Math.sin(t * .9 + i * .45) * 4 * u * Math.min(1, H / 160);
      ya = Math.max(mid - half + drift, edge + 4); yb = Math.min(mid + half + drift, low - edge); if (x - r - edge < ax) ya = Math.max(ya, ay + edge); { const dx = Math.max(0, Math.abs(x - mx) - r); if (dx < mr + 6) ya = Math.max(ya, my + Math.sqrt((mr + 6) ** 2 - dx * dx) + edge); }
      if (yb - ya < r * 2) continue; g.beginPath(); g.moveTo(x, ya + r); g.lineTo(x, yb - r); g.lineWidth = 2 * (r + edge); g.strokeStyle = INK; g.stroke(); g.lineWidth = 2 * r; g.strokeStyle = c; g.stroke(); }
    g.globalAlpha = 1;
  };
})();

/* app.js */
/* Stalak V2 (29/12/2026, « ca sera la v2 »): the camera is the home screen. Its look is the mock-up the owner approved (site_src/maquette/).
   This page listens to the song, films, places the takes, cuts on the beat and shows the edit (engine.js, montage.js, lecteur.js…). What comes after is the app's own,
   loaded behind it (chargeur.js, porte.js): the export, the filters, the lyrics, the watermark, the account, the payment, TikTok. D: the door to it, null until it is there */
(() => { 'use strict';
const V2 = window.V2, CFG = window.STALAK_V2, RT = V2.root, host = V2.host, $ = (q, r) => (r || RT).querySelector(q), $$ = (q, r) => [...(r || RT).querySelectorAll(q)];
const app = $('#app'), dock = $('#dock'), ex = $('#ex'), cam = $('#cam'), pv = $('#pv'), rec = $('#rec');
const E = window.Engine, RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const QS = new URLSearchParams(location.search), TEST = /^(localhost|127\.0\.0\.1|\[::1\])$|^[\w-]+\.stalak-site\.pages\.dev$/.test(location.hostname);   // TEST: ?m=demo and ?s=<screen> work, never on stalak.app
const EX = '/demo/example/', abs = u => new URL(u, document.baseURI).href;
// The test address sends a video whole or not at all (no partial downloads): read straight from it, a video cannot jump, and Safari may refuse to start it.
// So every example video is downloaded first and played from memory.
const mem = {}, whole = u => mem[u] || (mem[u] = fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => { delete mem[u]; return u; }));
const takeUrl = i => EX + 'take' + i + '.mp4';

/* ================= words ================= */
const T = {
fr: {
  home: ['Filme-toi sur ton son.', 'On te fait le montage.', ''], ask: ['Touche « Autoriser »', '', 'Tes vidéos restent sur ton téléphone.'],
  live: ['Choisis ton son,', 'et filme.', ''], ready: ['Ton son passe 3 fois.', 'Rappe dessus.', ''], ready2: ['Prise {n}.', 'Rappe-la en entier.', ''],
  foot: '4,7/5 · Gratuit · Sans inscription', footReady: 'Un seul appui : 3 prises à la suite', footLive: 'Tes vidéos restent sur ton téléphone', footBetween: 'Ça repart tout seul', footPause: 'Touche le bouton rouge quand tu es prêt', footRec: 'Ça s’arrête tout seul', footR2: 'Un seul appui : encore 2 prises', footR3: 'Un seul appui : la dernière prise',
  take: 'Prise {n} sur 3', left: '{s} s', ready0: 'Dans {s} s',
  film: 'Filmer', filmN: 'Prise {n}', now: 'Prise {n}', stop: 'Arrêter',
  gallery: 'J’ai déjà\nfilmé', how: 'Comment\nça marche', go: 'Filmer ma 1re prise', have: 'J’ai déjà filmé', howS: 'Comment ça marche', youF: 'Tu filmes', song: 'Mon son', redo: 'Refaire', pause: 'Pause',
  res: 'Ton snippet', resN: 'Voir avec {n}',
  tCam: 'La caméra s’est coupée. Appuie pour refaire cette prise.', tSnd: 'Le son s’est coupé. Appuie pour refaire cette prise.', tip2: 'Bien ! Prise 2 : viens plus près.', tip3: 'La dernière : tourne\u2060-\u2060toi, change de décor.', tipR: 'On refait la prise {n}. Prêt ?', tShort: 'C’était trop court. On la refait ?', tipW: 'C’est dans la boîte ! Je monte ton snippet.', tipB: 'Touche une prise pour la refaire.', see: 'Voir mon snippet', all: 'Refaire les 3 prises', aTake: 'Refaire la prise {n}', filmT: 'Filmer la prise {n}',
  hwT: 'Comment ça marche', hw1: 'Choisis ton son', hw1s: 'Un fichier, ou le son d’une vidéo.', hw2: 'Rappe-le 3 fois', hw2s: 'Il passe, tu rappes face à la caméra. Change d’endroit à chaque fois.', hw3: 'On fait le montage', hw3s: 'Les coupes tombent pile sur le beat. Tu n’as plus qu’à poster.', hwGo: 'C’est parti',
  k7T: 'Mets ton son dedans.', k7C: 'Change de son.', k7D: 'À ton tour.', k7L: 'TON SON', k7G: 'Choisir mon son', k7V: 'Mon son est dans une vidéo', k7Vs: 'BandLab, galerie, enregistrement d’écran', sg4: 'Tu ne trouves pas ton son ?', sfP: 'Ton son doit d’abord aller dans Fichiers.', sfGo: 'Ouvrir Fichiers',
  sfwa: ['Dans la conversation, appuie longtemps sur ton son.', 'Touche « Partager », puis « Enregistrer dans Fichiers ».', 'Reviens ici et touche « Ouvrir Fichiers » : ton son est dans « Récents ».'],
  sfwa2: ['Dans la conversation, touche ton son pour le télécharger.', 'Reviens ici et touche « Ouvrir mes fichiers » : cherche-le dans « Audio » ou « Téléchargements ».'],
  sfbl: ['Dans BandLab, ouvre ton son dans ta bibliothèque.', 'Touche la flèche, « Télécharger », puis choisis la vidéo.', 'Reviens ici et touche « Ouvrir mes vidéos ».'],
  sfre: ['Lance l’enregistrement d’écran de ton téléphone.', 'Joue ton son dans l’appli, puis arrête l’enregistrement.', 'Reviens ici et touche « Ouvrir mes vidéos ».'], sfPv: 'Une vidéo suffit : on prend juste le son.', sfGv: 'Ouvrir mes vidéos', sfRe: 'Autre appli', ltGo: 'Pas maintenant ? Garde le lien', ltOk: 'Lien copié. Colle-le dans tes notes.',
  sfad: ['Accepte le son reçu par AirDrop : il va dans « Téléchargements », dans Fichiers.', 'Reviens ici et touche « Ouvrir Fichiers ».'],
  sfP2: 'Il doit d’abord être dans ton téléphone.', sfGo2: 'Ouvrir mes fichiers',
  wBeat: 'Je trouve le beat…', wTakes: 'Je cale tes prises sur le son…', wTake: 'Vidéo {i} sur {n} : je la cale sur ton son…', wTake1: 'Je cale ta vidéo sur ton son…',
  svPl0: '{y}\u00a0par\u00a0an,\u00a0ou\u00a0{m}\u00a0par\u00a0mois. Annulable\u00a0à\u00a0tout\u00a0moment.',
  wdT: 'Paroles', wd1: 'Paroles automatiques', wd1s: 'Stalak écoute et les écrit pour toi', wd2: 'Je les écris', wd2s: 'Gratuit', wd0: 'Sans paroles', wdH: 'Colle tes paroles', wdP: 'Celles de ce passage, une phrase par ligne.', wdGo: 'Les poser sur la vidéo', wdBusy: 'J’écoute ta voix…', wdE: 'Tes paroles', wdEp: 'Corrige un mot, avance ou retarde une phrase.', wdN: 'En coller d’autres', wdK: 'C’est bon', aEarly: 'Plus tôt', aLate: 'Plus tard',
  tWdOk: 'Tes paroles sont posées', tWdEven: 'Je n’entends pas bien ta voix : je les ai réparties. Décale-les si besoin.', tWdNo: 'Je n’ai pas réussi à les écrire. Colle-les, je les pose sur ta voix.',
  lkT: 'Filtre', fxT: 'Effets', fxP: 'Touche un effet pour le poser. Sur la frise, glisse‑le ou tire son bord pour l’allonger.', fx1: 'Clignote', fx2: 'Rejoue', fx3: '1, 2, 3', fx4: 'Ralenti', tFxFace: 'Pour cet effet, il faut voir ton visage en entier.', tFxNo: 'Pas la place pour cet effet avec ces coupes. Essaie de remixer.', fmT: 'Format',
  nvT: 'Je n’arrive pas à lire cette vidéo', nvTn: 'Je n’arrive pas à lire ces vidéos', nvopen: '« {n} » ne s’ouvre pas. Si elle est dans iCloud, télécharge-la d’abord.', nvpic: '« {n} » : ses images ne se lisent pas ici. Enregistre-la en MP4 et réessaie.', nvshort: '« {n} » dure moins d’une seconde.', nvGo: 'Choisir une autre vidéo', nvFilm: 'Me filmer maintenant',
  aVid: 'cette vidéo', oneT: 'Il m’en faut au moins une autre', oneP: 'Ta 1re vidéo est prête. Avec 2 ou 3 vidéos, le montage peut changer de plan sur le beat.',
  tBad: '{x} vidéos laissées de côté : je n’arrive pas à les lire.', tOdd: 'Je ne reconnais pas ton son dans « {n} » : tes lèvres n’y seront pas calées.', tMute: '« {n} » n’a pas de son : tes lèvres n’y seront pas calées.', tOdds: 'Je ne reconnais pas ton son dans {x} vidéos : tes lèvres n’y seront pas calées.', tFar: '« {n} » montre un autre moment du son : elle n’est pas dans ce montage.', tMax: '5 vidéos maximum : j’ai pris les premières.', tMoved: 'J’ai pris le moment du son où l’on te voit.',
  dnT: 'La caméra est bloquée', dnP: 'Pas grave : ton snippet marche aussi avec des vidéos déjà filmées.', dnGo: 'Choisir mes vidéos', dnRe: 'Réessayer la caméra', dnHow: 'Pour la rallumer : réglages du site dans ton navigateur, puis Caméra et Micro sur « Autoriser ».',
  inT: 'Filme dans ton navigateur', in1: 'Touche ••• en haut à droite', in2: 'Choisis « Ouvrir dans le navigateur »',
  ouT: 'Ouvre Stalak dans ton navigateur', ouP: '{n} ne laisse pas enregistrer une vidéo. Ton navigateur, si.', ouGo: 'Ouvrir mon navigateur', ouNo: 'Continuer ici quand même', ouA: 'Cette appli', tOut: 'J’ouvre ton navigateur…', tStuck: '{n} bloque l’enregistrement. Ouvre stalak.app dans ton navigateur.',
  bdT: 'Je coupe sur ton beat', flip: 'Retourner', tRemix: 'Remixer', tWords: 'Paroles', tLook: 'Filtres', n_chaleur: 'Chaleur', n_code: 'Code', n_nuit: 'Nuit', n_clones: 'Clones', n_eclat: 'Éclats', n_glace: 'Glace', n_feu: 'Feu', n_vide: 'Rouge', n_reperage: 'Repérage', n_fantome: 'Fantôme', n_paillettes: 'Paillettes', n_etoiles: 'Étoiles', n_negatif: 'Négatif', n_relief: 'Depth map', n_billets: 'Billets', n_entrees: '1 par 1', n_cale: 'Visage calé', n_panneaux: 'Panneaux', n_miroir: 'Miroir', n_papier: 'Papier', n_tele: 'Vieille télé', n_saccade: 'Saccade', n_coule: 'Coule', n_flash: 'Flash relief', n_bave: 'Bave', n_cadre: 'Mains', tFxHand: 'Pour cet effet, il faut voir tes deux mains dans une vidéo.', tFxClean: 'Pour cet effet, il ne faut rien devant toi (volant, table…).', tFxLoad: 'Je prépare l’effet, une seule fois…', tFxKo: 'Cet effet n’a pas pu se charger. Réessaie.', tFxOut: '{n} laisse sa place : c’est plein.', n_clin: 'Clignotement', n_replay: 'Replay', n_pile: 'Plan répété', n_glisse: 'Ralenti', n_lent: 'Ralenti', tFx: 'Effets', tFormat: 'Format', tCuts: 'Coupes', pace: { pose: 'Posées', normal: 'Normales', nerveux: 'Nerveuses' },
  save: 'Enregistrer ma vidéo', saveO: 'Enregistrer',
  mkT: 'Ta vidéo se prépare', mkP: 'Reste sur cette page, ça va vite.', mkX: 'Annuler', mkS: 'J’arrête…', doT: 'Ta vidéo est prête', ofT: 'Poste-la', ofTb: 'sans filigrane', ofA: 'Gratuit', ofP: '7 jours de Pro compris', ofP0: 'dès {e} par mois', ofS: 'Enregistrer gratuitement', ofSs: 'avec le filigrane', ofSsfx: 'avec le filigrane, sans les effets', ofSslk: 'avec le filigrane, sans le filtre', ofSsal: 'avec le filigrane, sans effet ni filtre',
  pyL: 'Payer au mois ou à l’année', pyP: 'Choisir la formule', pyX: 'Fermer', pyM: 'Mensuel', pyY: 'Annuel', pyBest: 'Le plus choisi', pyCr: 'Packs de 5 à 30 vidéos · tout Pro', pyPr: 'Sans filigrane · filtres · effets', pyPm: '{p}/mois', py12: '12 mois • {p}', pyBm: 'facturé au mois',
  pyFy: '{p}\u00a0par\u00a0an. Annulable\u00a0à\u00a0tout\u00a0moment\u00a0en\u00a0ligne.', pyFm: '{p}\u00a0par\u00a0mois. Annulable\u00a0à\u00a0tout\u00a0moment\u00a0en\u00a0ligne.', pyGoP: 'Prendre Pro', pyGoC: 'Prendre Creator Plus', pyNo: 'Garder la version gratuite', pyAll: 'Voir toutes les formules', peGo: 'Ouverture du paiement…', peOk: 'Paiement reçu, un instant…',
  // the paywall: the films, then the title that goes with each, then the ones of what was touched
  pf: { wm: 'Sans filigrane', fx: 'Effets', ly: 'Paroles', lk: 'Filtres', pk: '5 à 30 vidéos', cl: 'Sauvegarde', bg: 'Tes badges' },
  pw: { wm: 'Poste-la *sans filigrane*', fx: 'Des effets *sur le beat*', ly: 'Tes paroles *automatiques*', lk: 'Change *d’ambiance*', pk: 'Poste *tout le mois*', cl: 'Retrouve *tes projets*', bg: 'Choisis *ton badge*', pro: 'Fais décoller *ton son*', ofx: 'Garde *tes effets*', olook: 'Garde *ce filtre*', owords: 'Tes paroles *mot par mot*' },
  ofE: 'et', ofEb: 'avec les effets', edGo: 'La version Pro pour {p}', edGo0: 'Avoir la version Pro', okT: 'C’est enregistré !', okP: 'Ton snippet est sur ton téléphone. Poste-le.', okPd: 'Ton snippet est dans tes téléchargements. Poste-le.', okS: 'Partager', nxT: 'On en fait un deuxième ?', nxP: 'Ton son est déjà là. Choisis la suite.', nx1: 'D’autres coupes', nx2: 'Un autre passage', nx3: '5 à 30 vidéos d’un coup', okE: 'Voir mes snippets', tryT: 'Tu essaies les effets Pro', tryL: 'Tu essaies un filtre Pro', tryG: 'Garder pour {p}', tryG0: 'Passer Pro',
  aNw: 'Retirer le filigrane', aEdit: 'Retour au montage',
  apT: 'Mets Stalak sur ton téléphone', apP: 'Il s’ouvre en un appui, comme une appli.', apL: 'Plus tard', apGo: 'Ajouter Stalak', apD: 'C’est fait !', apDp: 'Stalak est avec tes applis.', apI: 'Ouvre d’abord Stalak dans ton navigateur', apIp: 'Ensuite, reviens ici : « Mon compte ».', apN: 'Tes snippets déjà faits restent dans ton navigateur.',
  apS: 'Partager', apH: 'Sur l’écran d’accueil', apHa: 'Ajouter à l’écran d’accueil', apA: 'Ajouter', apO: 'Ouvrir dans le navigateur',
  ap: { i27: [['lines', 'Touche les trois traits', 'en bas, à gauche de l’adresse'], ['share', 'Touche « Partager »', 'puis « Afficher plus »'], ['add', 'Touche « Sur l’écran d’accueil »'], ['', 'Touche « Ajouter »']], i26: [['dots', 'Touche les trois points', 'en bas, à droite de l’adresse'], ['share', 'Touche « Partager »', 'puis « Afficher plus »'], ['add', 'Touche « Sur l’écran d’accueil »'], ['', 'Touche « Ajouter »']],
    i18: [['share', 'Touche « Partager »', 'en bas de l’écran, au milieu'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']], pad: [['share', 'Touche « Partager »', 'en haut, à droite'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']], cr: [['share', 'Touche « Partager »', 'à côté de l’adresse'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']],
    and: [['more', 'Touche les trois points', 'en haut, à droite'], ['add', 'Touche « Ajouter à l’écran d’accueil »'], ['', 'Touche « Installer »']], in: [['dots', 'Touche les trois points', 'en haut, à droite'], ['go', 'Touche « Ouvrir dans le navigateur »']] },
  lbT: 'Mes snippets', lbA: 'Mon compte', lbC: 'Compte', lbGo: 'Filmer un nouveau snippet', lbGo1: 'Filmer mon 1er snippet', lbN: 'Nouveau', lbNx: '\nTon prochain\nsnippet', lbN1: '\nTon premier\nsnippet', lbTod: 'Aujourd’hui', lbYes: 'Hier', lbS: '{s} s', snE: 'Modifier le montage', acF: 'Ta formule', acP: 'Passer Pro', acPm: 'Gérer', acL: 'Me connecter', acLm: 'Mon compte Stalak', acX: 'Installer sur mon téléphone', acO: 'L’ancienne version', acOs: 'Coupes à la main, rythme au tap', acA: 'À propos de Stalak', acW: 'Nous écrire', acG: 'Langue', acGn: 'Français',
  tNet: 'Pas de connexion pour l’instant. Réessaie dans un moment.', xMem: 'Pas assez de mémoire ici pour une vidéo aussi longue. Choisis un passage plus court.', xHid: 'Tu as quitté Stalak pendant l’export. Relance-le et reste sur la page.', xOff: 'L’export n’a pas marché. Réessaie, et si ça recommence, écris-nous depuis « Mon compte ».',
  tKeepE: 'Ton montage est gardé dans «\u00a0Mes\u00a0snippets\u00a0»', tKeepN: 'Tes prises sont gardées', tKeep1: 'Ta prise est gardée',
  tPaid: 'C’est payé ! Je refais ta vidéo sans filigrane.', tSub: 'Tu es abonné : je refais ta vidéo sans filigrane.', bkT: 'Je retrouve ta vidéo…', bkQ: 'On reprend ton montage ?', bkP: '« {n} », avec tes {x} vidéos. Rien n’est perdu.', bkY: 'Reprendre', bkN: 'Non, je recommence', lbD: 'À finir', tPaid2: 'C’est payé ! Plus de filigrane, et les effets sont à toi.', tPaidN: 'C’est payé ! Je prépare tes vidéos.', tPaidW: 'Ton paiement est bien passé. Ton abonnement arrive d’ici quelques minutes, ne paie pas une deuxième fois.', tPost: 'Ouvre {n} et choisis ta vidéo : elle est dans tes téléchargements.', tPostS: 'ton application', tOpen: 'Je rouvre ton montage…', tGone: 'Ce montage n’est plus sur cet appareil.',
  tBdg: 'Badge', bgT: 'Ton badge', bgC: '{n} sur {t}', bg0: 'Aucun', bgN: 'Aucun badge : ta vidéo est à toi, sans rien dessus.', bgOn: '{n}, en haut à gauche de tes vidéos.', bgLk: '{n}, {r} : pas encore gagné.', bgHow: 'Un export sur trois fait tomber un badge.', bgR: 'Voir les chances', bgFr: 'Avec Pro, tu choisis ton badge, ou aucun, et tu gardes ceux que tu gagnes.', bgGo: 'Choisir mon badge', bgX: 'Fermer', bgNo: 'Ce badge n’arrive pas. Réessaie dans un moment.', drK: 'Badge gagné !', drF: 'Badge tombé !', drS: '{n}, {r}', drFs: '{n}, {r}. Garde-le avec Pro', bgA: 'Badge {n}, {r}', bgAl: 'pas encore gagné',
  paT: 'Filme une fois, poste tout le mois', paP: 'Le même passage, monté autrement à chaque fois.', pa5: 'une semaine', pa10: 'dix jours', pa30: 'un mois', paV: 'vidéos', paM: 'environ {m} min', paN: 'Pas maintenant', paC: 'Plusieurs vidéos d’un coup', paCs: '5, 10 ou 30 montages différents', pkL: 'Vidéo {i} sur {n}, encore {m} min environ. Reste sur cette page.', pkSo: 'Enregistrer {a} à {b}', pkSn: '{b} sur {n} enregistrées. Touche encore pour la suite.',
  wsT: 'Le style', wsW: 'Le texte', wsA: 'Apparition', wsline: 'Phrase', wsword: 'Mot par mot', wskara: 'Karaoké', wsC: 'Couleur', wsF: 'Écriture', wsS: 'mes paroles', wsX: 'la nuit danse', ofSswd: 'avec le filigrane, sans le mot par mot', ofSsmx: 'avec le filigrane, sans tes options Pro', tryW: 'Tu essaies les paroles Pro',
  clOk: 'Sauvegardé en ligne', clUp: 'Sauvegarde en ligne, {p}', clWait: 'La sauvegarde en ligne reprend bientôt', clNet: 'Hors ligne, la sauvegarde reprendra seule', clFull: 'Ton espace en ligne est plein', clGet: 'Je récupère ta vidéo… {p}', clOpen: 'Je récupère ton montage… {p}', clNo: 'Je n’arrive pas à la récupérer. Réessaie dans un moment.', clOld: 'Refaire le montage', clOldT: 'Tes prises et ton son sont là. Les coupes sont refaites.', clIn: 'En ligne', dlB: 'Supprimer cette vidéo', dlQ: 'Supprimer ?', dlOk: 'Vidéo supprimée', dlNo: 'Pas supprimée en ligne. Réessaie avec une connexion.',
  pkT: 'Tes {n} vidéos se préparent', pkD: 'Tes {n} vidéos sont prêtes', pkS: 'Toutes différentes, sur le même passage', pkP: 'Vidéo {i} sur {n}. Reste sur cette page.', pkMin: 'Il faut au moins deux vidéos de toi pour faire des montages différents.', pkA: 'Enregistrer les {n}', pkZ: 'Je les range dans un dossier…', pkOk: 'C’est bon, tes {n} vidéos sont sur ton téléphone', pkOkd: 'Tes {n} vidéos sont dans tes téléchargements, dans un dossier compressé.', frGo: 'Français',
  aDuo: 'Comparer la version gratuite et la version Pro', tProLook: 'Filtre Pro : à essayer ici, à exporter avec l’abonnement', tFxOn: 'Regarde, c’est là', tFxRoom: 'Plus de place : raccourcis ou enlève un effet.', tFxBig: 'Ton appareil n’a pas assez de mémoire pour cet effet.', tFxNext: 'Pas plus long ici : la place est prise.', tFxStay: 'Avec ces coupes, il n’a pas d’autre place.', fxB1: '1 temps', fxBn: '{n} temps', fxMv: '{n} : flèches pour déplacer, Maj et flèches pour la durée', wHint: 'Passage déjà choisi. Glisse pour changer.', wAll: 'Ton son dure {s} s : il est pris en entier', tLen: 'Ton son dure {s} s', tSong: 'Je n’arrive pas à lire ce fichier. Essaie un MP3.', tRemixed: 'Nouveau montage', tDemo: 'Mode exemple : ces prises sont celles de 99Sayso',
  aSound: 'Son de l’exemple', aRec: 'Filmer', aStop: 'J’ai fini cette prise', aHold: 'Attendre', aPlay: 'Lecture ou pause', aWin: 'Passage du son', aBack: 'Retour à la caméra', aRet: 'Retour', aSnip: 'Revoir {n}', aMenu: 'Mes snippets et mon compte', aClose: 'Fermer',
  words: ['tes', 'paroles', 'sur', 'le beat']
},
en: {
  home: ['Rap your song on camera.', 'We do the edit.', ''], ask: ['Tap “Allow”', '', 'Your videos stay on your phone.'],
  live: ['Pick your song,', 'then film.', ''], ready: ['Song plays 3 times.', 'Rap along.', ''], ready2: ['Take {n}.', 'Rap it all the way.', ''],
  foot: '4.7/5 · Free · No signup', footReady: 'One tap: 3 takes in a row', footLive: 'Your videos stay on your phone', footBetween: 'It starts again by itself', footPause: 'Tap the red button when you’re ready', footRec: 'It stops by itself', footR2: 'One tap: 2 more takes', footR3: 'One tap: the last take',
  take: 'Take {n} of 3', left: '{s}s', ready0: 'In {s}s',
  film: 'Film', filmN: 'Take {n}', now: 'Take {n}', stop: 'Stop',
  gallery: 'I already\nfilmed', how: 'How it\nworks', go: 'Film my first take', have: 'I already filmed', howS: 'How it works', youF: 'You film', song: 'My song', redo: 'Redo', pause: 'Pause',
  res: 'Your snippet', resN: 'See with {n}',
  tCam: 'The camera stopped. Tap to film this take again.', tSnd: 'The sound stopped. Tap to film this take again.', tip2: 'Nice! Take 2: come closer.', tip3: 'Last one: turn around, new background.', tipR: 'Let’s redo take {n}. Ready?', tShort: 'That was too short. Film it again?', tipW: 'That’s a wrap! Editing your snippet.', tipB: 'Tap a take to film it again.', see: 'See my snippet', all: 'Film all 3 again', aTake: 'Film take {n} again', filmT: 'Film take {n}',
  hwT: 'How it works', hw1: 'Pick your song', hw1s: 'A file, or the sound of a video.', hw2: 'Rap it 3 times', hw2s: 'It plays, you rap to the camera. Switch spots each time.', hw3: 'We edit the video', hw3s: 'Every cut lands on the beat. All you do is post.', hwGo: 'Let’s go',
  k7T: 'Drop your song in.', k7C: 'Change your song.', k7D: 'Your turn.', k7L: 'YOUR SONG', k7G: 'Choose my song', k7V: 'My song is in a video', k7Vs: 'BandLab, camera roll, screen recording', sg4: 'Can’t find your song?', sfP: 'Your song first has to go to Files.', sfGo: 'Open Files',
  sfwa: ['In the chat, press and hold your song.', 'Tap “Share”, then “Save to Files”.', 'Come back here and tap “Open Files”: your song is in “Recents”.'],
  sfwa2: ['In the chat, tap your song to download it.', 'Come back here and tap “Open my files”: look in “Audio” or “Downloads”.'],
  sfbl: ['In BandLab, open your song in your Library.', 'Tap the arrow, “Download”, then “Download as Video”.', 'Come back here and tap “Open my videos”.'],
  sfre: ['Start your phone’s screen recording.', 'Play your song in the app, then stop recording.', 'Come back here and tap “Open my videos”.'], sfPv: 'A video is enough: we just take the sound.', sfGv: 'Open my videos', sfRe: 'Other app', ltGo: 'Not now? Keep the link', ltOk: 'Link copied. Paste it in your notes.',
  sfad: ['Accept the song sent by AirDrop: it goes to “Downloads”, in Files.', 'Come back here and tap “Open Files”.'],
  sfP2: 'It first has to be on your phone.', sfGo2: 'Open my files',
  wBeat: 'Finding the beat…', wTakes: 'Syncing your takes to the song…', wTake: 'Video {i} of {n}: syncing it to your song…', wTake1: 'Syncing your video to your song…',
  svPl0: '{y}\u00a0a\u00a0year,\u00a0or\u00a0{m}\u00a0a\u00a0month. Cancel\u00a0anytime.',
  wdT: 'Lyrics', wd1: 'Auto lyrics', wd1s: 'Stalak listens and writes them for you', wd2: 'I’ll type them', wd2s: 'Free', wd0: 'No lyrics', wdH: 'Paste your lyrics', wdP: 'The ones of this part, one line at a time.', wdGo: 'Put them on the video', wdBusy: 'Listening to your voice…', wdE: 'Your lyrics', wdEp: 'Fix a word, or move a line earlier or later.', wdN: 'Paste other ones', wdK: 'Done', aEarly: 'Earlier', aLate: 'Later',
  tWdOk: 'Your lyrics are on', tWdEven: 'I can’t hear your voice well: I spread them out. Move them if needed.', tWdNo: 'I couldn’t write them. Paste them and I’ll sync them to your voice.',
  lkT: 'Filter', fxT: 'Effects', fxP: 'Tap an effect to add it. On the strip, slide it or pull its edge to make it longer.', fx1: 'Blink', fx2: 'Replay', fx3: '1, 2, 3', fx4: 'Slow-mo', tFxFace: 'This one needs your whole face in the shot.', tFxNo: 'No room for this effect in this part. Try a remix.', fmT: 'Format',
  nvT: 'I can’t read this video', nvTn: 'I can’t read these videos', nvopen: '“{n}” won’t open. If it’s in iCloud, download it first.', nvpic: '“{n}”: its pictures can’t be read here. Save it as an MP4 and try again.', nvshort: '“{n}” is under a second long.', nvGo: 'Pick another video', nvFilm: 'Film myself now',
  aVid: 'this video', oneT: 'I need at least one more', oneP: 'Your 1st video is ready. With 2 or 3 videos, the edit can cut on the beat.',
  tBad: '{x} videos left out: I can’t read them.', tOdd: 'I can’t hear your song in “{n}”: your lips won’t be in sync there.', tMute: '“{n}” has no sound: your lips won’t be in sync there.', tOdds: 'I can’t hear your song in {x} videos: your lips won’t be in sync there.', tFar: '“{n}” shows another moment of the song: it isn’t in this edit.', tMax: '5 videos at most: I took the first ones.', tMoved: 'I picked the moment of the song where we see you.',
  dnT: 'Your camera is blocked', dnP: 'No problem: your snippet also works with videos you already filmed.', dnGo: 'Pick my videos', dnRe: 'Try the camera again', dnHow: 'To turn it back on: site settings in your browser, then Camera and Microphone on “Allow”.',
  inT: 'Film in your browser', in1: 'Tap ••• at the top right', in2: 'Choose “Open in browser”',
  ouT: 'Open Stalak in your browser', ouP: '{n} won’t let you save a video. Your browser will.', ouGo: 'Open my browser', ouNo: 'Stay here anyway', ouA: 'This app', tOut: 'Opening your browser…', tStuck: '{n} blocks saving. Open stalak.app in your browser.',
  bdT: 'Cutting on your beat', flip: 'Flip', tRemix: 'Remix', tWords: 'Lyrics', tLook: 'Filters', n_chaleur: 'Heat', n_code: 'Code', n_nuit: 'Night', n_clones: 'Clones', n_eclat: 'Burst', n_glace: 'Ice', n_feu: 'Fire', n_vide: 'Red', n_reperage: 'Tracking', n_fantome: 'Ghost', n_paillettes: 'Glitter', n_etoiles: 'Stars', n_negatif: 'Negative', n_relief: 'Depth map', n_billets: 'Cash rain', n_entrees: 'One by one', n_cale: 'Face lock', n_panneaux: 'Panels', n_miroir: 'Mirror', n_papier: 'Paper', n_tele: 'Old TV', n_saccade: 'Jerk', n_coule: 'Drip', n_flash: 'Depth flash', n_bave: 'Datamosh', n_cadre: 'Hands', tFxHand: 'This one needs both your hands in a video.', tFxClean: 'This one needs nothing in front of you (wheel, table…).', tFxLoad: 'Getting this effect ready, just once…', tFxKo: 'This effect could not load. Try again.', tFxOut: '{n} makes room: it’s full.', n_clin: 'Blink', n_replay: 'Replay', n_pile: 'Repeated shot', n_glisse: 'Slow motion', n_lent: 'Slow motion', tFx: 'Effects', tFormat: 'Format', tCuts: 'Cuts', pace: { pose: 'Chill', normal: 'Normal', nerveux: 'Fast' },
  save: 'Save my video', saveO: 'Save',
  mkT: 'Getting your video ready', mkP: 'Stay on this page, it’s quick.', mkX: 'Cancel', mkS: 'Stopping…', doT: 'Your video is ready', ofT: 'Post it', ofTb: 'without the watermark', ofA: 'Free', ofP: '7 days of Pro included', ofP0: 'from {e} a month', ofS: 'Save for free', ofSs: 'with the watermark', ofSsfx: 'with the watermark, no effects', ofSslk: 'with the watermark, no filter', ofSsal: 'with the watermark, no effects or filter',
  pyL: 'Pay monthly or yearly', pyP: 'Choose the plan', pyX: 'Close', pyM: 'Monthly', pyY: 'Yearly', pyBest: 'Most popular', pyCr: 'Packs of 5 to 30 videos · all of Pro', pyPr: 'No watermark · filters · effects', pyPm: '{p}/mo', py12: '12 mo • {p}', pyBm: 'billed monthly',
  pyFy: '{p}\u00a0a\u00a0year. Cancel\u00a0anytime\u00a0online.', pyFm: '{p}\u00a0a\u00a0month. Cancel\u00a0anytime\u00a0online.', pyGoP: 'Get Pro', pyGoC: 'Get Creator Plus', pyNo: 'Keep the free version', pyAll: 'View all plans', peGo: 'Opening the payment…', peOk: 'Payment received, one moment…',
  pf: { wm: 'No watermark', fx: 'Effects', ly: 'Lyrics', lk: 'Filters', pk: '5 to 30 videos', cl: 'Saved online', bg: 'Your badges' },
  pw: { wm: 'Lose *the watermark*', fx: 'Effects *on the beat*', ly: 'Get *automatic lyrics*', lk: 'Change *the mood*', pk: 'Post *all month*', cl: 'Your projects *anywhere*', bg: 'Pick *your badge*', pro: 'Make *your song* take off', ofx: 'Keep *your effects*', olook: 'Keep *this filter*', owords: 'Lyrics *word by word*' },
  ofE: 'and', ofEb: 'with the effects', edGo: 'The Pro version for {p}', edGo0: 'Get the Pro version', okT: 'It’s saved!', okP: 'Your snippet is on your phone. Post it.', okPd: 'Your snippet is in your downloads. Post it.', okS: 'Share', nxT: 'Make a second one?', nxP: 'Your song is ready. Pick what’s next.', nx1: 'Other cuts', nx2: 'Another part', nx3: '5 to 30 videos at once', okE: 'See my snippets', tryT: 'You’re trying the Pro effects', tryL: 'You’re trying a Pro filter', tryG: 'Keep for {p}', tryG0: 'Go Pro',
  aNw: 'Remove the watermark', aEdit: 'Back to the edit',
  apT: 'Put Stalak on your phone', apP: 'It opens in one tap, like an app.', apL: 'Later', apGo: 'Add Stalak', apD: 'Done!', apDp: 'Stalak is with your apps.', apI: 'First, open Stalak in your browser', apIp: 'Then come back here: “My account”.', apN: 'The snippets you already made stay in your browser.',
  apS: 'Share', apH: 'Add to Home Screen', apHa: 'Add to Home screen', apA: 'Add', apO: 'Open in browser',
  ap: { i27: [['lines', 'Tap the three lines', 'at the bottom, left of the address'], ['share', 'Tap “Share”', 'then “View More”'], ['add', 'Tap “Add to Home Screen”'], ['', 'Tap “Add”']], i26: [['dots', 'Tap the three dots', 'at the bottom, right of the address'], ['share', 'Tap “Share”', 'then “View More”'], ['add', 'Tap “Add to Home Screen”'], ['', 'Tap “Add”']],
    i18: [['share', 'Tap “Share”', 'at the bottom, in the middle'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']], pad: [['share', 'Tap “Share”', 'at the top right'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']], cr: [['share', 'Tap “Share”', 'next to the address'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']],
    and: [['more', 'Tap the three dots', 'at the top right'], ['add', 'Tap “Add to Home screen”'], ['', 'Tap “Install”']], in: [['dots', 'Tap the three dots', 'at the top right'], ['go', 'Tap “Open in browser”']] },
  lbT: 'My snippets', lbA: 'My account', lbC: 'Account', lbGo: 'Film a new snippet', lbGo1: 'Film my first snippet', lbN: 'New', lbNx: '\nYour next\nsnippet', lbN1: '\nYour first\nsnippet', lbTod: 'Today', lbYes: 'Yesterday', lbS: '{s}s', snE: 'Change the edit', acF: 'Your plan', acP: 'Go Pro', acPm: 'Manage', acL: 'Log in', acLm: 'My Stalak account', acX: 'Install on my phone', acO: 'The previous version', acOs: 'Cuts by hand, tapped tempo', acA: 'About Stalak', acW: 'Contact us', acG: 'Language', acGn: 'English',
  tNet: 'No connection right now. Try again in a moment.', xMem: 'Not enough memory here for a video this long. Pick a shorter part.', xHid: 'You left Stalak while the video was being made. Start it again and stay on the page.', xOff: 'The export didn’t work. Try again, and if it keeps failing, contact us from “My account”.',
  tKeepE: 'Your edit is kept in “My\u00a0snippets”', tKeepN: 'Your takes are kept', tKeep1: 'Your take is kept',
  tPaid: 'Paid! I’m making your video again, no watermark.', tSub: 'You’re on a plan: I’m making your video again, no watermark.', bkT: 'Getting your video back…', bkQ: 'Pick up your edit?', bkP: '“{n}”, with your {x} videos. Nothing is lost.', bkY: 'Pick it up', bkN: 'No, start over', lbD: 'Unfinished', tPaid2: 'Paid! No more watermark, and the effects are yours.', tPaidN: 'Paid! I’m making your videos.', tPaidW: 'Your payment went through. Your plan starts within a few minutes, don’t pay again.', tPost: 'Open {n} and pick your video: it’s in your downloads.', tPostS: 'your app', tOpen: 'Opening your edit…', tGone: 'This edit is no longer on this device.',
  tBdg: 'Badge', bgT: 'Your badge', bgC: '{n} of {t}', bg0: 'None', bgN: 'No badge: your video is all yours, nothing on it.', bgOn: '{n}, at the top left of your videos.', bgLk: '{n}, {r}: not won yet.', bgHow: 'One export in three drops a badge.', bgR: 'See the odds', bgFr: 'With Pro, you pick your badge, or none, and you keep the ones you win.', bgGo: 'Pick my badge', bgX: 'Close', bgNo: 'This badge won’t load. Try again in a moment.', drK: 'You won a badge!', drF: 'A badge dropped!', drS: '{n}, {r}', drFs: '{n}, {r}. Keep it with Pro', bgA: '{n} badge, {r}', bgAl: 'not won yet',
  paT: 'Film once, post all month', paP: 'The same part, cut a different way every time.', pa5: 'one week', pa10: 'ten days', pa30: 'one month', paV: 'videos', paM: 'about {m} min', paN: 'Not now', paC: 'Several videos at once', paCs: '5, 10 or 30 different edits', pkL: 'Video {i} of {n}, about {m} min left. Stay on this page.', pkSo: 'Save {a} to {b}', pkSn: '{b} of {n} saved. Tap again for the next ones.',
  wsT: 'Style', wsW: 'Words', wsA: 'How they show up', wsline: 'Full line', wsword: 'Word by word', wskara: 'Karaoke', wsC: 'Color', wsF: 'Font', wsS: 'my lyrics', wsX: 'late night dance', ofSswd: 'with the watermark, no word by word', ofSsmx: 'with the watermark, without your Pro picks', tryW: 'You’re trying Pro lyrics',
  clOk: 'Saved online', clUp: 'Saving online, {p}', clWait: 'Online saving picks up again soon', clNet: 'Offline, saving will pick up on its own', clFull: 'Your online space is full', clGet: 'Getting your video… {p}', clOpen: 'Getting your edit… {p}', clNo: 'Couldn’t get it. Try again in a moment.', clOld: 'Make the edit again', clOldT: 'Your takes and your song are here. The cuts are new.', clIn: 'Online', dlB: 'Delete this video', dlQ: 'Delete it?', dlOk: 'Video deleted', dlNo: 'Not deleted online. Try again with a connection.',
  pkT: 'Getting your {n} videos ready', pkD: 'Your {n} videos are ready', pkS: 'All different, on the same part', pkP: 'Video {i} of {n}. Stay on this page.', pkMin: 'You need at least two videos of you to make different edits.', pkA: 'Save all {n}', pkZ: 'Putting them in a folder…', pkOk: 'Done, your {n} videos are on your phone', pkOkd: 'Your {n} videos are in your downloads, in one zip file.', frGo: 'Français',
  aDuo: 'Compare the free version and the Pro one', tProLook: 'Pro filter: try it here, export it with a subscription', tFxOn: 'Watch, here it is', tFxRoom: 'No room left: shorten or remove an effect.', tFxBig: 'Your device does not have enough memory for this effect.', tFxNext: 'No longer here: the room is taken.', tFxStay: 'With these cuts, it has no other place.', fxB1: '1 beat', fxBn: '{n} beats', fxMv: '{n}: arrows to move it, Shift and arrows for its length', wHint: 'Part already picked. Slide to change it.', wAll: 'Your song is {s}s long: we use all of it', tLen: 'Your song is {s}s long', tSong: 'I can’t read this file. Try an MP3.', tRemixed: 'New edit', tDemo: 'Example mode: these takes are 99Sayso’s',
  aSound: 'Example sound', aRec: 'Film', aStop: 'I’m done with this take', aHold: 'Wait', aPlay: 'Play or pause', aWin: 'Part of the song', aBack: 'Back to the camera', aRet: 'Back', aSnip: 'Watch {n}', aMenu: 'My snippets and account', aClose: 'Close',
  words: ['your', 'lyrics', 'on', 'the beat']
} };
for (const l of ['fr', 'en']) T[l].foot = T[l].foot.replace(/^[\d.,]+/, CFG.note.split('/')[0].replace(/[.,]/, l === 'fr' ? ',' : '.'));   // the real mean of the reviews (build_site.py)
for (const k in T.fr){ const f = v => typeof v === 'string' ? v.replace(/« /g, '«\u00a0').replace(/ (»|\?|!|:|€|%|·)/g, '\u00a0$1') : Array.isArray(v) ? v.map(f) : v; T.fr[k] = f(T.fr[k]); }
const FMTS = [['9:16', 34, 60, ''], ['4:5', 44, 55, ''], ['1:1', 48, 48, '']];

const S = { s: 'home', mode: TEST && QS.get('m') === 'demo' ? 'demo' : 'real', lang: CFG.lang, sub: false, wall: null, tier: 'pro', per: 'year', run: 0, stream: null, facing: 'user', song: null, len: 15, a: 0, b: 0,
  takes: [], pend: [], timer: 3, fmt: '9:16', look: 'none', words: false, fx: new Set(), fxId: 0, put: [], seed: 7, edit: null, plan2: null, held: null, at: 0, pace: 'normal', plan: [], pan: null, made: [], beta: 0, paused: false };
if (!T[S.lang]) S.lang = 'fr';
const t = (k, o) => { let s = T[S.lang][k]; if (s == null) s = k; if (o) for (const n in o) s = s.replace('{' + n + '}', o[n]); return s; };
const fmtS = s => t('left', { s: Math.max(0, Math.ceil(s - .05)) });

/* ================= painting ================= */
function words(){
  document.documentElement.lang = host.lang = S.lang; { const h = $('#ttl'); if ((h.dataset.l || CFG.lang) !== S.lang) h.innerHTML = title(); h.dataset.l = S.lang; }
  $$('[data-t]').forEach(e => { if (!PRICED[e.dataset.t]) e.textContent = t(e.dataset.t); });
  $('#tmr').textContent = S.timer + ' s';
  $('.win').setAttribute('aria-label', t('aWin')); $('#card').setAttribute('aria-label', t('aPlay')); $('#tapv').setAttribute('aria-label', t('aSound')); $('#tL').setAttribute('aria-label', t('aMenu')); $('.duo').setAttribute('aria-label', t('aDuo'));
  $$('.rb.x').forEach(b => b.setAttribute('aria-label', t('aClose'))); $$('.lh .rb').forEach(b => b.setAttribute('aria-label', t('aRet'))); $('.snv').setAttribute('aria-label', t('aPlay')); $$('[data-al]').forEach(e => e.setAttribute('aria-label', t(e.dataset.al)));
  buildLists(); me(); prices(); tape(); paint(true);
}
// the title of the first screen: its words come one after the other, the last one is underlined
function title(){ let i = 0; const [a, b] = T[S.lang].home.map(x => x.split(' ')), w = l => l.map((x, j) => `<s style="--i:${i++}">${x}${l === b && j === b.length - 1 ? '<i><svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M2 5.500C24 2.200 52 1.600 78 3.200c14 .8 27 1.200 40-.6"/></svg></i>' : ''}</s>`).join(' '); return `<p>${w(a)}</p><p>${w(b)}</p>`; }
// the other language: nothing is lost, the page takes its address (the choice is the one of the V1, and is kept)
function speak(l){ if (l === S.lang) return; S.lang = l; try { localStorage.setItem('stalak:lang', JSON.stringify(l)); } catch(e){} if (D) D.lang(l); const q = new URLSearchParams(location.search); q.delete('lang'); history.replaceState(history.state, '', (l === 'fr' ? '/fr/' : '/') + (q.toString() ? '?' + q : '') + location.hash); sayK = ''; words(); }
function buildLists(){
  const fm = $('.fmts'); fm.innerHTML = '';
  for (const [id, w, h] of FMTS){ const b = document.createElement('button'); b.type = 'button'; b.dataset.fmt = id; b.className = id === S.fmt ? 'on' : ''; const i = document.createElement('i'); i.style.cssText = `width:${w}px;height:${h}px`; const s = document.createElement('small'); b.append(i, id, s); fm.append(b); }
  const pc = $('.paces'); pc.innerHTML = ''; for (const [id, sh] of [['pose', [4, 3, 4]], ['normal', [3, 1.5, 1.5, 3, 1.5]], ['nerveux', [1.5, 1, 1, 2, 1, .8, 1.5, 1, 1]]]){ const b = document.createElement('button'); b.type = 'button'; b.dataset.pace = id; b.className = id === S.pace ? 'on' : ''; const i = document.createElement('i'); sh.forEach((w, k) => { const u = document.createElement('u'); u.style.cssText = `flex:${w} 0 0;background:var(--t${k % 3 + 1})`; i.append(u); }); b.append(i, T[S.lang].pace[id]); pc.append(b); }
  $$('.eq').forEach(e => { if (!e.children.length) for (let i = 0; i < 19; i++){ const b = document.createElement('i'); b.style.animationDelay = -(i * 137 % 900) + 'ms'; b.style.animationDuration = 560 + (i * 211 % 520) + 'ms'; e.append(b); } });
}
let sayK = '';
function say(k, o){
  const box = $('#say'), id = k + JSON.stringify(o || 0) + S.lang; if (id === sayK) return; const first = !sayK; sayK = id;
  const put = () => { const v = T[S.lang][k] || ['', '', '']; ['a', 'b', 'c'].forEach((c, i) => { $('.' + c, box).textContent = (v[i] || '').replace('{n}', o && o.n); }); box.dataset.k = k; box.classList.remove('off'); };
  if (first) return put(); box.classList.add('off'); setTimeout(() => { if (sayK === id) put(); }, 170);
}
function chip(txt){ const c = $('#chip'); if (!txt) return c.classList.add('off'); const s = $('span', c); if (s.textContent !== txt) s.textContent = txt; c.classList.remove('off'); }
function side(el, icon, color, txt, act, ok){ const i = $('.ic', el), u = $('use', el), h = '#i-' + icon; if (u.getAttribute('href') !== h) u.setAttribute('href', h); i.style.setProperty('--c', color); i.classList.toggle('ok', !!ok); const s = $('span', el); if (s.textContent !== txt) s.textContent = txt; el.dataset.a = act; }
function slots(cur){ const free = S.s === 'wrap' || S.s === 'between';
  $$('.slot').forEach((e, i) => { const k = S.takes[i]; e.style.setProperty('--th', k ? `url("${abs(k.thumb)}")` : 'none'); e.classList.toggle('on', !!k); e.classList.toggle('cur', i === cur); e.disabled = !free; e.setAttribute('aria-label', t(k ? 'aTake' : 'filmT', { n: i + 1 })); });
  const r = $('.res'), n = S.takes.length; r.classList.toggle('on', S.s === 'between' && S.paused && n >= 2); $('b', r).textContent = t('resN', { n });
}
// the three takes, along the top of the screen: yellow once filmed, red while it films
function bars(q){ const on = ['count', 'rec', 'between', 'wrap'].includes(S.s); $('#prog').classList.toggle('on', on && !(S.s === 'wrap' && !S.auto)); if (!on) return; $$('#prog i').forEach((e, i) => { const now = i === S.cur && S.s !== 'wrap', x = now ? (S.s === 'rec' ? q || 0 : 0) : S.takes[i] ? 1 : 0; e.classList.toggle('now', now); e.style.setProperty('--q', x.toFixed(4)); }); }
function paint(){
  const s = S.s, n = S.takes.length + 1;
  if (T[S.lang][s]) say(s === 'ready' && n > 1 && n < 4 ? 'ready2' : s, { n });
  $('#foot span:last-child').textContent = t({ ready: ['footReady', 'footR2', 'footR3'][n - 1] || 'footReady', live: 'footLive', ask: 'footLive', rec: 'footRec', between: S.paused ? 'footPause' : 'footBetween' }[s] || 'foot');
  // hld: it waits, and the red button of the start is back. re: what comes is a take filmed again
  app.classList.toggle('hld', s === 'between' && S.paused); app.classList.toggle('re', s === 'between' && !!S.re);
  if (s === 'between'){ side($('#bL'), 'redo', '#ffb9d6', t('redo'), 'redo'); side($('#bR'), 'pause', '#a9d3ff', t('pause'), 'pause'); }
  else { side($('#bL'), 'gallery', '#a9d3ff', t('gallery'), 'gallery'); if (s === 'home') side($('#bR'), 'help', '#fff', t('how'), 'how'); else side($('#bR'), 'note', '#d9c2ff', S.song ? S.song.name : t('song'), 'song', !!S.song); }
  { const k = { n: Math.min(3, S.cur + 1) }; $('#recL').textContent = s === 'between' && !S.paused ? t('now', k) : t('film');
    rec.setAttribute('aria-label', s === 'between' ? t('filmT', k) : t(s === 'rec' ? 'aStop' : s === 'count' ? 'aHold' : 'aRec')); }
  slots(s === 'between' ? S.cur : s === 'live' ? S.takes.length : -1); bars();
  if (!['rec', 'count'].includes(s)) chip('');
  const tl = $('#tL span'); tl.textContent = S.made.length ? t('lbT') : 'Stalak'; app.classList.toggle('has', !!S.made.length); { const q = /^(song|find|got)$/.test(S.pan), o = q || /^(ask|count|rec|between)$/.test(s); $('#tL').dataset.a = s === 'pv' ? (S.pan ? 'unpan' : 'back') : q ? 'unpan' : o ? 'out' : 'menu'; $('#tL').setAttribute('aria-label', t(s === 'pv' ? 'aBack' : o ? 'aRet' : 'aMenu')); } $('#nw').setAttribute('aria-label', t('aNw')); $('.bkk').setAttribute('aria-label', t('aEdit'));
}
function go(s){ const k = app.classList.contains('k7'); if (k && s === 'ready') stow(); S.s = s; app.dataset.s = s; closePan(true); if (k && !/^(ask|ready)$/.test(s)) app.classList.remove('k7', 'got'); paint(); if (s === 'home') startEx(); else homeEnd(); snowRun(); Retour.step(); }
function openPan(k){
  $$('.pan').forEach(p => p.classList.toggle('on', p.dataset.p === k)); const p = $(`.pan[data-p=${k}]`);
  S.pan = app.dataset.p = k; tape(k); rise(p); app.classList.add('open'); fitPv(); if (k === 'fx'){ fits(); styRow(); }
  $$('video', p).forEach(v => { if (v.src) return v.play().catch(() => {}); whole(v.dataset.src).then(u => { v.src = u; if (S.pan === k) v.play().catch(() => {}); }); }); $$('.eq', p).forEach(e => e.classList.add('auto')); paint(); snowRun(); Retour.step();
}
function closePan(quiet){ if (!S.pan) return; if (!quiet && app.classList.contains('k7')) S.s === 'ready' ? stow() : app.classList.remove('k7', 'got'); $$(`.pan[data-p=${S.pan}] video`).forEach(v => v.pause()); S.pan = null; delete app.dataset.p; app.classList.remove('open'); fitPv(); $$('.pan').forEach(p => p.classList.remove('on')); if (!quiet) paint(); }
const fitPan = () => { const p = S.pan && $(`.pan[data-p=${S.pan}]`); if (p) rise(p); };
/* the cassette (the question of the song). It is there while the song is asked for (song), explained (find), listened to (got), and while the camera is asked for just after; and under the videos of
   someone who has already filmed (wait), as long as the camera is not on. A song already in: its name is on it, and the reels turn */
const K7 = $('#k7'), cas = $('#cas'), short = (n, m) => n.length > m ? n.slice(0, m - 1).trim() + '…' : n;
// the snow comes up by the height of the panel: the cassette with it (a little higher: its icicles do not touch the words), smaller if the room is short
function rise(p){ const h = p.offsetHeight, q = $('.pan[data-p=song]').offsetHeight, up = /^(song|got)$/.test(p.dataset.p) ? 0 : h - q + q * .16, room = app.clientHeight - h - $('#top').offsetTop - 52, k = cas.offsetHeight; dock.style.setProperty('--ph', h + 'px'); K7.style.setProperty('--kl', -up + 'px'); K7.style.setProperty('--ks', up && k ? clamp(room / k, 0, 1).toFixed(3) : 1); K7.classList.toggle('no', !!up && room < k * .5); }
function tape(k){ if (k){ const on = /^(song|find|got)$/.test(k) || k === 'wait' && S.s === 'live' && !app.classList.contains('cam'); if (on && !app.classList.contains('k7')){ S.k7t = performance.now(); app.classList.remove('kf'); }
    app.classList.toggle('k7', on); app.classList.toggle('got', on && (k === 'got' || !!S.song)); if (on && k !== 'got') S.k7n = S.song ? S.song.name : ''; }
  const x = $('#tSong'), l = $('.lab', cas), h = t(S.pan === 'got' ? 'k7D' : S.song ? 'k7C' : 'k7T'), n = S.k7n ? short(S.k7n, 20) : t('k7L'); if (x.textContent !== h) x.textContent = h; if (l.textContent !== n) l.textContent = n;
  const g = $('#go'); if (S.pan === 'song') g.setAttribute('aria-label', t('k7G')); else g.removeAttribute('aria-label'); }
// the camera is there: the cassette goes and sits in the button of the song, under the thumb
function stow(){ const a = cas.getBoundingClientRect(), i = $('#bR .ic'), b = i.getBoundingClientRect(), z = app.getBoundingClientRect().width / app.clientWidth || 1, y = new DOMMatrix(getComputedStyle($('.row')).transform).m42;
  if (a.width){ const c = new DOMMatrix(getComputedStyle(cas).transform); K7.style.setProperty('--fx', ((b.left + b.width / 2 - a.left - a.width / 2) / z + c.m41).toFixed(1) + 'px'); K7.style.setProperty('--fy', ((b.top + b.height / 2 - a.top - a.height / 2) / z + c.m42 - y).toFixed(1) + 'px'); }
  app.classList.remove('k7', 'got'); app.classList.add('kf'); clearTimeout(stow.t); stow.t = setTimeout(() => app.classList.remove('kf'), 1100); }
let toastT; function toast(m, ms){ const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2600); }
function page(id){ if (S.wall) unwall(true); dropOff(); setTimeout(dropSay, 900); if (id !== 'pOk') okStop(); $$('.page').forEach(p => { p.classList.toggle('on', p.id === id); p.classList.remove('pre'); }); app.classList.toggle('paged', !!id); if (S.s === 'home' && HF.vid) id ? ex.pause() : homePlay(); snowRun(); paint(); Retour.step(); }

/* ================= the example on arrival ================= */
let exRaf = 0; const scr = $('#scr'), sg = scr.getContext('2d', { alpha: false });
// The finished video fills the screen. Under it, the same video as a strip of film lying on a floe: the clip on the screen is in colour, in a yellow frame that jumps to the next one at each cut.
// N pictures, 30 a second: three bars of the song. cut: [first picture, the one after the last, take]; take 0: the short pictures of the effect, just before the drop. The last clip goes on after the loop
const HM = { g: $('#hv').getContext('2d'), N: 263, i: 0, p: 0, cut: [[-32, 33, 1], [33, 44, 2], [44, 56, 2], [56, 122, 2], [122, 144, 1], [144, 165, 2], [165, 198, 3], [198, 214, 2], [214, 231, 0], [231, 296, 1]], drop: 214 };
function homeShow(pic, i){ HM.g.drawImage(pic, 0, 0, 720, 1088); HM.i = i; }   // i: which picture it is

// the grain of the paper, on the video and on the sea
{ const c = document.createElement('canvas'), n = c.width = c.height = 220, g = c.getContext('2d'), D = g.createImageData(n, n), u = D.data; for (let i = 0; i < u.length; i += 4){ const v = Math.random() + Math.random() + Math.random() - 1.5; u[i] = u[i + 1] = u[i + 2] = v > 0 ? 255 : 0; u[i + 3] = Math.abs(v) * 30; } g.putImageData(D, 0, 0); host.style.setProperty('--grain', `url(${c.toDataURL()}) 0 0/147px`); }

/* the strip. It is measured in the units of the drawing (390 wide): 2.5 for a picture, 64 high, and it lies along a curve */
const SF = { c: $('#hf'), g: null, on: false, m: $('.m1 img'), Z: 2.5, q: 3, seg: [], d: Math.min(3, devicePixelRatio || 1), n: 0, ms: 0 };   // d: how finely it is drawn
// where the film is, `a` units after the middle of the screen (following the curve), `d` under its middle line
const node = (() => { const y = x => 369 - .045 * (x - 195) + 10 * Math.sin((x + 40) * .0169159), k = x => 1 + .06 * Math.sin((x - 60) * .0161107), T = [];
  for (const w of [1, -1]) for (let x = 195, s = 0, n = 0; n <= 132;){ const m = y(x + .5) - y(x - .5); if (s >= n * 2){ T[132 + w * n] = [x, y(x), Math.atan(m), k(x)]; n++; } x += w * .25; s += .25 * Math.hypot(1, m) / k(x); }
  return a => { const t = clamp(a / 2 + 132, 0, 263.99), i = t | 0, f = t - i, A = T[i], B = T[i + 1]; return A.map((v, j) => v + (B[j] - v) * f); }; })();
const onFilm = (a, d) => { const [x, y, r, k] = node(a); return [x - Math.sin(r) * d * k, y + Math.cos(r) * d * k]; };
const along = (P, a, b, d) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / 6)); for (let i = 0; i <= n; i++) P.lineTo(...onFilm(a + (b - a) * i / n, d)); };
function filmSet(){ for (let a0 = -250; a0 < 250; a0 += 10){ const [x, y, r, k] = node(a0 + 5), c = Math.cos(r) * k, n = Math.sin(r) * k; SF.seg.push([a0, c, n, -n, c, x, y]); }
  SF.edge = new Path2D(); along(SF.edge, -262, 262, -32); along(SF.edge, 262, -262, 32); SF.edge.closePath(); SF.g = SF.c.getContext('2d'); filmSize(); filmDraw(); }
async function filmLoad(){ const im = V2.bande || Object.assign(new Image(), { src: '/img/v2/bande.1004d2de56.webp' }); await im.decode(); const w = im.naturalWidth, h = im.naturalHeight, mk = () => { const c = document.createElement('canvas'); c.width = w + 60; c.height = h; return c; };
  const a = mk(), b = mk(), g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); g.drawImage(im, w, 0); SF.q = w / (HM.N * SF.Z);
  // the takes that are not on the screen are printed in the blues of the ice
  const D = g.getImageData(0, 0, w + 60, h), u = D.data, P = [0, .1, .42, .74, 1], Q = [[6, 7, 10], [7, 20, 58], [26, 92, 205], [180, 226, 252], [250, 252, 255]], L = Array.from({ length: 256 }, (_, i) => { const l = clamp((i / 255 - .46) * 1.35 + .46, .03, .95); let j = 0; while (l > P[j + 1]) j++; const f = (l - P[j]) / (P[j + 1] - P[j]); return Q[j].map((v, c) => .15 * l * 255 + .85 * (v + (Q[j + 1][c] - v) * f)); });
  for (let i = 0; i < u.length; i += 4){ const l = L[(u[i] * 77 + u[i + 1] * 151 + u[i + 2] * 28) >> 8]; u[i] = l[0]; u[i + 1] = l[1]; u[i + 2] = l[2]; } b.getContext('2d').putImageData(D, 0, 0); SF.col = a; SF.blue = b; filmDraw(); }
function filmSize(){ if (!SF.g) return; const w = SF.c.clientWidth; SF.on = w > 0; if (!w) return; SF.c.width = Math.round(w * SF.d); SF.c.height = Math.round(w * SF.d * 112 / 470); SF.s = SF.c.width / 470;
  const h = SF.lum = SF.g.createLinearGradient(-40, 0, 430, 0); for (let i = 0; i <= 32; i++){ const x = -40 + 470 * i / 32, l = -.55 * Math.tan(node((x - 195) * 1.03)[2]) + .1 * Math.sin(x / 26); h.addColorStop(i / 32, l < 0 ? `rgba(0,0,0,${-l})` : `rgba(255,255,255,${l * .5})`); } }   // the light on the wave
// a slow phone draws it a little less finely
function filmPace(ms){ SF.ms += Math.min(ms, 200); if (++SF.n < 40) return; if (SF.ms > 40 * 25 && SF.d > 1){ SF.d = Math.max(1, SF.d - .75); filmSize(); } SF.n = SF.ms = 0; }
function filmDraw(){ if (!SF.on || app.classList.contains('open')) return; const { g, s, q, Z } = SF, { N, p, i } = HM, px = p * Z, L = N * Z, set = (a, b, c, d, x, y) => g.setTransform(a * s, b * s, c * s, d * s, (x + 40) * s, (y - 317) * s);
  const c = HM.cut.find(c => i >= c[0] && i < c[1]) || HM.cut[0]; let o = c[0] - p; if (o > N / 2) o -= N; else if (o < -N * .7) o += N; const a0 = o * Z, a1 = a0 + (c[1] - c[0]) * Z;
  g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SF.c.width, SF.c.height); if (!SF.col){ set(1, 0, 0, 1, 0, 0); g.fillStyle = '#06070a'; return g.fill(SF.edge); }
  const put = (im, k, u, v) => g.drawImage(im, ((px + u) % L + L) % L * q, 0, (v - u) * q, 192, u - k - 5, -32.4, v - u, 64.8);
  for (const [k, ...m] of SF.seg){ set(...m); const u = Math.max(k, a0), v = Math.min(k + 11.6, a1); if (u > k || v < k + 11.6) put(SF.blue, k, k, k + 11.6); if (v > u) put(SF.col, k, u, v); }
  // its frame, and the name of the take stuck on the edge of the film
  set(1, 0, 0, 1, 0, 0); const l = Math.max(a0, -258), r = Math.min(a1, 258); if (r > l){ g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'miter'; g.beginPath(); along(g, l, r, -22.6); along(g, r, l, 22.4); g.closePath(); g.stroke();
    if (c[2]){ const w = t('filmN', { n: c[2] }); g.font = '850 11.5px "DM Sans",sans-serif'; const tw = g.measureText(w).width; g.beginPath(); along(g, l - 1.5, l + tw + 8, -31.4); along(g, l + tw + 9.5, l - 1.5, -18.8); g.closePath(); g.fill();
      const [x, y, z, k] = node(l + 3.6 + tw / 2); set(Math.cos(z) * k, Math.sin(z) * k, -Math.sin(z) * k, Math.cos(z) * k, x, y); g.fillStyle = '#0a0d14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, 0, -24.7); } }
  set(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fill(SF.edge); g.globalCompositeOperation = 'source-atop'; g.fillStyle = SF.lum; g.fillRect(-40, 317, 470, 112);
  if (!RM){ const b = (p - 11.83) / 21.917; SF.m.style.transform = `translateY(${(1.35 + 1.35 * Math.cos(b * 2 * Math.PI)).toFixed(2)}%) rotate(${(1.3 * Math.cos(b * Math.PI)).toFixed(2)}deg)`; } }   // the head goes with the beat: the cuts do too

// The page decodes this film itself and paints it, the way the app's export reads the videos. A <video> has to be let play: an iPhone saving its battery
// refuses it until a tap, and an iPhone holding a film in memory does not say that it is ready before it plays (bugs.webkit.org 270772).
// Painting is never refused, and it starts with the first pictures received, long before the whole film is there.
// none: this browser cannot do it, a <video> is used. vid: the <video> is what is shown (none, or the sound is on)
const HF = { b: null, n: 0, x: null, ok: false, dec: null, q: [], fed: 0, t: 0, top: -1, last: 0, at: 0, bad: 0, seen: false, try: false, none: !(window.VideoDecoder && window.EncodedVideoChunk), vid: false, p: -1 }, num = f => Math.round(f.timestamp * 3e-5);
async function homeLoad(){ const r = await (V2.homeV || fetch('/img/v2/accueil.9544c5401a.mp4')).finally(() => { V2.homeV = null; }); if (!r.ok) throw new Error('home ' + r.status); const rd = r.body && r.body.getReader && r.body.getReader(); HF.n = 0;
  if (!rd){ HF.b = new Uint8Array(await r.arrayBuffer()); HF.n = HF.b.length; }
  else { HF.b = new Uint8Array(+r.headers.get('content-length') || 3.4e6); for (;;){ const { done, value: v } = await rd.read(); if (done) break; if (HF.n + v.length > HF.b.length){ const o = HF.b; HF.b = new Uint8Array((HF.n + v.length) * 2); HF.b.set(o.subarray(0, HF.n)); } HF.b.set(v, HF.n); HF.n += v.length; } }
  ex.loop = !RM; ex.src = URL.createObjectURL(new Blob([HF.b.subarray(0, HF.n)], { type: 'video/mp4' })); if (HF.vid) homePlay(); }
// where every picture is in the film: this index is written first in the file
function homeIndex(){ const u = HF.b, n = HF.n; if (!u || n < 16) return null; const d = new DataView(u.buffer), w = p => d.getUint32(p);
  const box = (a, z, k) => { for (let e; a + 8 <= z; a = e){ e = a + w(a); if (String.fromCharCode(u[a + 4], u[a + 5], u[a + 6], u[a + 7]) === k) return e <= n ? [a + 8, e] : null; if (e <= a) return null; } return null; };
  let b = box(0, n, 'moov'); if (!b) return null; for (const k of ['trak', 'mdia', 'minf', 'stbl']) b = box(...b, k);
  const [sd, sz, sc, co, ss] = ['stsd', 'stsz', 'stsc', 'stco', 'stss'].map(k => box(...b, k)[0]), av = box(sd + 94, sd + 8 + w(sd + 8), 'avcC'), key = new Set(), s = []; for (let i = 0; i < w(ss + 4); i++) key.add(w(ss + 8 + 4 * i) - 1);
  for (let c = 0, r = 0; c < w(co + 4); c++){ while (r + 1 < w(sc + 4) && w(sc + 8 + 12 * (r + 1)) <= c + 1) r++; let p = w(co + 8 + 4 * c); for (let j = w(sc + 12 + 12 * r); j--;){ const z = w(sz + 12 + 4 * s.length); s.push({ p, z, k: key.has(s.length) }); p += z; } }
  return { s, cfg: { codec: 'avc1.' + [1, 2, 3].map(i => u[av[0] + i].toString(16).padStart(2, '0')).join(''), codedWidth: 720, codedHeight: 1088, description: u.slice(...av) } }; }
function homeShut(){ const d = HF.dec; HF.dec = null; if (d && d.state !== 'closed') try { d.close(); } catch(e){} HF.q.forEach(f => f.close()); HF.q = []; }
function homeOpen(now){ HF.fed = HF.t = 0; HF.top = -1; HF.at = now; const d = HF.dec = new VideoDecoder({ output(f){ if (HF.dec !== d) return f.close(); HF.q.push(f); HF.top = num(f); }, error(){ if (HF.dec === d) homeBad(); } }); d.configure(HF.x.cfg); }
// a decoder can be taken back by the phone: another one is opened. After three, the <video>
function homeBad(){ homeShut(); HF.at = performance.now(); if (++HF.bad > 2) HF.none = HF.vid = true; if (HF.vid || !HF.seen) homePlay(); }
function homeTick(now){ exRaf = requestAnimationFrame(homeTick); filmPace(now - HF.last); let st = clamp((now - HF.last) * .03, 0, 4); HF.last = now; if (app.classList.contains('paged')){ HF.at = now; return; }
  if (HF.vid){ if (ex.paused || ex.readyState < 2 || ex.seeking) return; const p = ex.pic == null ? ex.currentTime : ex.pic; if (p !== HF.p && Math.abs(p - ex.currentTime) < .3){ HF.p = p; homeShow(ex, Math.floor(p * 30 + .3) % HM.N); }
    const d = ((ex.currentTime * 30 - HM.p) % HM.N + HM.N * 1.5) % HM.N - HM.N / 2; HM.p = (HM.p + (Math.abs(d) > 5 ? d : st + (d - st) * .12) + HM.N) % HM.N; return filmDraw(); }
  if (!HF.x){ if (!(HF.x = homeIndex())) return; VideoDecoder.isConfigSupported(HF.x.cfg).then(r => r.supported, () => false).then(ok => { HF.ok = ok; if (!ok){ HF.none = HF.vid = true; homePlay(); } }); }
  if (!HF.ok) return; if (!HF.dec){ if (HF.bad && now - HF.at < 250 * HF.bad) return; homeOpen(now); } const { s } = HF.x, N = s.length; let f = null, dry = false;
  try { for (let n = 0; n < 12 && HF.dec.decodeQueueSize + HF.q.length < 8; n++){ const c = s[HF.fed % N]; if (c.p + c.z > HF.n){ dry = true; break; } HF.dec.decode(new EncodedVideoChunk({ type: c.k ? 'key' : 'delta', timestamp: Math.round(HF.fed / 3e-5), data: HF.b.subarray(c.p, c.p + c.z) })); HF.fed++; }
    // the clock counts pictures, in even steps, and waits for one that is late instead of jumping over it
    const r = st > .9 ? Math.round(st) : 1 / Math.round(1 / st); if (Math.abs(st - r) < r * .2) st = r; HF.t = Math.min(HF.t + st, HF.top + .99); while (HF.q.length && num(HF.q[0]) <= HF.t){ if (f) f.close(); f = HF.q.shift(); }
    HM.p = HF.t % N; if (f){ const i = num(f); HF.seen = true; HF.at = now; homeShow(f, i % N); f.close(); if (RM && i >= N){ HM.p = 0; homeEnd(); } } filmDraw(); if (f) return;   // less motion asked for: once round, then still
  } catch(e){ if (f) f.close(); return homeBad(); }
  if (dry) HF.at = now; else if (now - HF.at > 1500){   // a busy phone can be slow to give the first picture: the <video> is tried meanwhile, and whichever moves first is shown
    if (!HF.seen && !HF.try && ex.src){ HF.try = true; homePlay(); } if (HF.seen || now - HF.at > 6000) homeBad(); } }
// a <video> refused until a tap: its first picture (home.jpg) stays there meanwhile
function homePlay(){ if (S.s !== 'home' || !ex.src || document.hidden) return; ex.play().then(() => { if (HF.vid) return; if (S.s !== 'home' || HF.seen) return ex.pause(); HF.none = HF.vid = true; homeShut(); }, () => {}); }
function homeEnd(){ cancelAnimationFrame(exRaf); homeShut(); ex.pause(); }
function startEx(){ homeEnd(); ex.muted = true; HF.vid = HF.none; HF.last = HF.at = performance.now(); HM.g.clearRect(0, 0, 720, 1088); HM.i = HM.p = 0; filmDraw(); if (HF.vid) homePlay(); exRaf = requestAnimationFrame(homeTick); }

/* ================= snow ================= */
const beside = () => Math.random() < .86 ? (Math.random() * .29 + (Math.random() < .5 ? 0 : .71)) : Math.random();   // on the home, beside the face
const snows = [$('#snow'), $('#hsn'), ...$$('.snowc')].map(c => ({ c, f: Array.from({ length: 34 }, () => { const z = Math.random() ** 2.2; if (c.id === 'hsn'){ const r = [1.2, 1.2, 1.2, 1.7, 1.7, 1.7, 2.3, 2.3, 3][Math.random() * 9 | 0]; return [beside(), Math.random(), r, .012 + r * .024, Math.random() * 6]; } return [Math.random(), Math.random(), 1.2 + Math.random() * 2.4, .03 + Math.random() * .05, Math.random() * 6]; }) }));
let snowOn = 0;
function snowRun(){ const vis = s => S.wall ? false : s.c.id === 'snow' ? !app.classList.contains('paged') && (['build', 'pv', 'ask', 'wrap'].includes(S.s) || app.classList.contains('k7') || S.s === 'live' && !app.classList.contains('cam')) : s.c.id === 'hsn' ? S.s === 'home' && !app.classList.contains('paged') : s.c.parentElement.classList.contains('on'); if (snowOn || !snows.some(vis)) return; snowOn = 1; let l = performance.now();
  const f = n => { const dt = Math.min(.05, (n - l) / 1000); l = n; let any = 0; for (const s of snows){ if (!vis(s)) continue; any = 1; const c = s.c, d = Math.min(2, devicePixelRatio || 1), ask = !(n - s.t < 400), w = ask ? s.w = c.clientWidth : s.w, h = ask ? s.h = c.clientHeight : s.h; if (ask) s.t = n; if (c.width !== Math.round(w * d)){ c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); if (c.id === 'snow' && (app.classList.contains('k7') || S.s === 'live')) V2.night(g, w, h, n / 1000, dt, RM); g.fillStyle = 'rgba(255,255,255,.9)';
      for (const p of s.f){ if (!RM){ p[1] += p[3] * dt * 1.5; p[4] += dt; if (p[1] > 1.02){ p[1] = -.02; p[0] = c.id === 'hsn' ? beside() : Math.random(); } } g.globalAlpha = c.id === 'hsn' ? .95 : .35 + p[2] / 6; g.beginPath(); g.arc(p[0] * w + Math.sin(p[4]) * 9, p[1] * h, p[2], 0, 7); g.fill(); } }
    if (any && !RM) requestAnimationFrame(f); else snowOn = 0; }; requestAnimationFrame(f); }

/* ================= sound ================= */
let ac, master; const actx = () => { if (!ac){ ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); } if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; };
const awake = async () => { actx(); for (let i = 0; i < 12 && ac.state !== 'running'; i++){ ac.resume().catch(() => {}); await wait(100); } };
let cur = null;
function stopSong(fade){ const c = cur; cur = null; if (!c) return; const n = ac.currentTime; c.g.gain.cancelScheduledValues(n); c.g.gain.setValueAtTime(c.g.gain.value, n); c.g.gain.linearRampToValueAtTime(0, n + (fade || .08)); setTimeout(() => { try { c.src.stop(); c.g.disconnect(); } catch(e){} }, (fade || .08) * 1000 + 60); }
// plays the song from `from`; with loop, goes round [a,b]. pos() = where the song is right now
function playSong(from, o = {}){ stopSong(); const c = actx(), src = c.createBufferSource(), g = c.createGain(); src.buffer = S.song.buf; const at = c.currentTime + (o.delay || .06), d = Math.max(0, -from), st = Math.max(0, from);
  if (o.loop){ src.loop = true; src.loopStart = S.a; src.loopEnd = Math.min(S.b, S.song.dur); } g.gain.setValueAtTime(0, at + d); g.gain.linearRampToValueAtTime(o.gain == null ? 1 : o.gain, at + d + .04); src.connect(g); g.connect(master); src.start(at + d, st);
  if (c.state !== 'running') awake(); const h = { src, g, t0: at, from, loop: !!o.loop, a: S.a, b: Math.min(S.b, S.song.dur), pos(late){ const p = from + (c.currentTime - (late || 0) - at); return h.loop && p > h.a ? h.a + (p - h.a) % (h.b - h.a) : p; }, raw(){ const o = clamp(c.outputLatency || 0, 0, .4); h.lag = h.lag == null ? o : h.lag + (o - h.lag) * .05; return from - S.a + c.currentTime - h.lag - at; }, round(){ const p = from + (c.currentTime - at); return p < h.a ? 0 : Math.floor((p - h.a) / (h.b - h.a)); } }; cur = h; return h; }
const audioCam = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'auto' : 'playback'; } catch(e){} };

// the example song is 8 bars long: it goes round 6 times, to be as long as a real song
const LOOP = 32 * .38217, NEVA = { beat: .38217, bpm: 157, round: 6 };
function rounds(buf, n){ const sr = buf.sampleRate, one = Math.min(buf.length, Math.round(LOOP * sr)), end = Math.round(.004 * sr), out = actx().createBuffer(buf.numberOfChannels, Math.round(LOOP * n * sr), sr);
  for (let c = 0; c < buf.numberOfChannels; c++){ const d = buf.getChannelData(c).slice(0, one), o = out.getChannelData(c); for (let i = 1; i <= end; i++) d[one - i] *= i / end; for (let i = 0; i < n; i++) o.set(i < n - 1 ? d : d.subarray(0, Math.min(one, o.length - Math.round(i * LOOP * sr))), Math.round(i * LOOP * sr)); } return out; }
// stop: something else was asked while it was read (another song, the way back). It is not kept, and null is returned
async function loadSong(ab, name, known, stop){
  let buf = ab.getChannelData ? ab : await E.decode(ab); if (known) buf = rounds(buf, known.round); const mono = await E.soft(E.monoSteps(buf)), an = await E.soft(E.analyseSteps(mono, buf.sampleRate, true)); let bt, bpm, down, raw = null;
  if (known){ const n = Math.floor(buf.duration / known.beat) + 1; bt = Array.from({ length: n }, (_, i) => i * known.beat); down = 0; bpm = known.bpm; }
  else ({ beats: bt, down, bpm, raw = null } = await E.soft(E.beatSteps(an.on, buf.duration)));
  if (stop && stop()) return null;
  const beat = known ? known.beat : 60 / bpm, song = { buf, mono, sr: buf.sampleRate, an, dur: buf.duration, beats: bt, beat, bar: beat * 4, bpm, name, down, raw, demo: !!known, file: null, downs: bt.filter((_, i) => i >= down && (i - down) % 4 === 0) };
  if (!song.downs.length) song.downs = [0]; S.song = song; S.takes = []; S.len = 15; WV.used = false; bestPart(); drawWave(); beatVar(); return song;
}
const beatVar = () => { const b = S.song.beat; host.style.setProperty('--beat', (b > .45 ? b * 2 : b * 4).toFixed(3) + 's'); };
const nBars = len => clamp(Math.round(len / S.song.bar), 1, Math.max(1, Math.floor((S.song.dur - S.song.downs[0] + .06) / S.song.bar)));
// where a take starts in the song. free: nothing in its sound says so, it starts with the part
const offOf = (k, a = S.a) => k.free ? a : k.off;
// how many videos have a picture during each bar of a part, and which ones are seen in it
function seenIn(a, n){ const bar = S.song.bar, near = Math.max(.06, bar * .035), who = new Set(), bars = new Array(n).fill(0); S.takes.forEach((k, j) => { for (let i = 0; i < n; i++){ const x = a + i * bar - offOf(k, a); if (k.loop || x >= -near && x + bar <= k.dur + near){ bars[i]++; who.add(j); } } }); return { bars, who, whole: bars.every(Boolean) }; }
/* the part with the most energy, always starting on a bar. With videos already there, it is where they are: every bar has a picture, as many videos as possible are seen,
   two at least, and the part is shorter when they are */
function bestPart(){ const g = S.song, r = g.an.rms, nb = nBars(S.len), ps = new Float64Array(r.length + 1); for (let i = 0; i < r.length; i++) ps[i + 1] = ps[i] + r[i];
  const force = (d, L) => { const i0 = Math.round(d * E.FPS), i1 = Math.min(r.length, Math.round((d + L) * E.FPS)), p0 = Math.max(0, i0 - Math.round(g.bar * E.FPS)); let v = (ps[i1] - ps[i0]) / Math.max(1, i1 - i0); if (i0 > p0) v += .35 * Math.max(0, (ps[Math.min(r.length, i0 + i0 - p0)] - 2 * ps[i0] + ps[p0]) / (i0 - p0)); return v; };
  const best = (n, need) => { let bs = -1, ba = null; for (const d of g.downs){ if (d + n * g.bar > g.dur + .06) break; let v = force(d, n * g.bar); if (need){ const q = seenIn(d, n); if (!q.whole || q.who.size < need) continue; v += q.who.size * 10 + q.bars.reduce((a, b) => a + b, 0) / n * 3; } if (v > bs + 1e-4){ bs = v; ba = d; } } return ba; };
  let n = nb, a = null; for (let need = Math.min(2, S.takes.length); need > 0 && a == null; need--) for (n = nb; n > 0 && a == null; n--) if ((a = best(n, need)) != null) break;
  if (a == null){ n = nb; a = best(nb, 0); if (a == null) a = g.downs[0]; } S.a = a; S.b = Math.min(g.dur, a + n * g.bar); }

/* the part of the song: the yellow frame stays in the middle, the song slides under the finger.
   at: the moment of the song on the left edge of the frame; k: pixels for one second; amp: one bar of the drawing every 5 pixels */
const WV = { c: $('#wave'), el: $('.wave'), amp: [], k: 1, w: 0, h: 0, d: 1, fw: 0, at: 0, drag: null, ani: 0, raf: 0, used: false };
const mmss = s => Math.floor((s + .02) / 60) + ':' + String(Math.floor((s + .02) % 60)).padStart(2, '0');
const slack = () => Math.max(0, S.song.dur - (S.b - S.a));
// the nearest bar the part can start on
function onBar(a, L){ const g = S.song; let best = g.downs[0]; for (const d of g.downs){ if (d + L > g.dur + .06) break; if (Math.abs(d - a) < Math.abs(best - a)) best = d; } return best; }
function drawWave(){ const g = S.song; if (!g) return; const { c, el } = WV, w = WV.w = el.clientWidth || app.clientWidth - 32, h = WV.h = el.clientHeight || 46, d = WV.d = Math.min(3, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(h * d);
  WV.fw = Math.round(w * .62); WV.k = WV.fw / (S.b - S.a); WV.at = S.a; el.style.setProperty('--fw', WV.fw + 'px');
  const r = g.an.rms, dt = 5 / WV.k, n = Math.ceil(g.dur / dt); WV.amp = Array.from({ length: n }, (_, i) => { let m = 0; for (let k = Math.floor(i * dt * E.FPS), e = Math.max(k + 1, Math.floor((i + 1) * dt * E.FPS)); k < e && k < r.length; k++) m = Math.max(m, r[k]); return m; });
  $$('.lens button').forEach(b => { const l = +b.dataset.len; b.classList.toggle('on', l === S.len); b.setAttribute('aria-pressed', l === S.len); if (l) b.setAttribute('aria-disabled', l > 15 && g.dur < l * .8); }); label(); paintWave(); }
function label(a){ const e = $('.wl'), s = a == null ? S.a : a, move = slack() > S.song.bar * .5, hint = move && !WV.used, x = !move ? t('wAll', { s: Math.round(S.song.dur) }) : hint ? t('wHint') : mmss(s) + '  –  ' + mmss(s + S.b - S.a); if (e.textContent !== x) e.textContent = x; e.classList.toggle('hint', hint); WV.el.classList.toggle('hint', hint); WV.el.classList.toggle('all', !move);
  WV.el.setAttribute('aria-valuemin', 0); WV.el.setAttribute('aria-valuemax', Math.round(slack())); WV.el.setAttribute('aria-valuenow', Math.round(s)); WV.el.setAttribute('aria-valuetext', mmss(s) + ' – ' + mmss(s + S.b - S.a)); }
function paintWave(){ const { c, d, w, h, k, fw, amp } = WV, g = c.getContext('2d'), x0 = (w - fw) / 2, x1 = x0 + fw, o = x0 - WV.at * k, now = cur && cur.loop && !WV.drag ? cur.pos() : -1; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  for (let j = Math.max(0, Math.floor(-o / 5) - 1); j < amp.length; j++){ const X = o + j * 5 + 1; if (X > w) break; const s = WV.at + (X + 1.5 - x0) / k, bh = Math.max(3, amp[j] * (h - 16)); g.fillStyle = X + 2 < x0 || X + 1 > x1 ? '#b3c7e1' : s <= now ? '#0a0d14' : '#1f6fd6'; g.beginPath(); if (g.roundRect) g.roundRect(X, (h - bh) / 2, 3, bh, 1.5); else g.rect(X, (h - bh) / 2, 3, bh); g.fill(); }
  if (now >= WV.at){ g.fillStyle = '#ff3d46'; g.fillRect(clamp(x0 + (now - WV.at) * k, x0 + 3, x1 - 5), 3, 2.5, h - 6); } }
// the wave goes to its place, and the song starts from there at once
function slideTo(a){ const L = S.b - S.a, from = WV.at, t0 = performance.now(), ms = clamp(180 + Math.abs(a - from) * WV.k * .7, 180, 420); S.a = a; S.b = Math.min(S.song.dur, a + L); cancelAnimationFrame(WV.ani); label();
  if (RM){ WV.at = a; paintWave(); } else { const f = n => { const q = Math.min(1, (n - t0) / ms); WV.at = a + (from - a) * Math.pow(1 - q, 3); if (q < 1) WV.ani = requestAnimationFrame(f); if (!cur) paintWave(); }; WV.ani = requestAnimationFrame(f); } loopReady(); }
function setLen(l){ const g = S.song; if (l > 15 && g.dur < l * .8) return toast(t('tLen', { s: Math.round(g.dur) })); S.len = l; const L = nBars(l) * g.bar; S.a = onBar(S.a, L); S.b = Math.min(g.dur, S.a + L); drawWave(); loopReady(); }
{ const el = WV.el; let v = 0, lx = 0, lt = 0;
  el.addEventListener('pointerdown', e => { if (!S.song || S.s !== 'ready') return; const r = el.getBoundingClientRect(); cancelAnimationFrame(WV.ani); WV.drag = { x: e.clientX, a: WV.at, z: el.clientWidth / r.width, l: r.left, moved: false }; v = 0; lx = e.clientX; lt = e.timeStamp; try { el.setPointerCapture(e.pointerId); } catch(x){} });
  el.addEventListener('pointermove', e => { const D = WV.drag; if (!D) return; const dx = (e.clientX - D.x) * D.z; if (!D.moved){ if (Math.abs(dx) < 4) return; D.moved = true; el.classList.add('held'); stopSong(.12); }
    const m = slack(), a = D.a - dx / WV.k; WV.at = a < 0 ? a * .3 : a > m ? m + (a - m) * .3 : a; const dt = Math.max(1, e.timeStamp - lt); v += ((lx - e.clientX) * D.z / WV.k / dt - v) * .4; lx = e.clientX; lt = e.timeStamp; if (m > S.song.bar * .5) WV.used = true; label(onBar(WV.at, S.b - S.a)); paintWave(); });
  const up = e => { const D = WV.drag; if (!D) return; WV.drag = null; el.classList.remove('held'); const L = S.b - S.a; if (D.moved){ if (e.timeStamp - lt > 90) v = 0; return slideTo(onBar(clamp(WV.at + v * 260, 0, slack()), L)); }
    const x = (e.clientX - D.l) * D.z - WV.w / 2; if (e.type === 'pointerup' && Math.abs(x) > WV.fw / 2 && slack() > S.song.bar * .5){ WV.used = true; slideTo(onBar(clamp(S.a + x / WV.k, 0, slack()), L)); } };   // a tap beside the frame: the song comes there
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: 8, PageUp: -8 }[e.key]; if (!k || !S.song || S.s !== 'ready') return; e.preventDefault(); WV.used = true; slideTo(onBar(clamp(S.a + k * S.song.bar, 0, slack()), S.b - S.a)); }); }
function loopReady(){ if (S.s !== 'ready' || document.hidden) return; const h = playSong(S.a, { loop: true, gain: .8 }); cancelAnimationFrame(WV.raf); const f = () => { if (cur !== h) return; if (!WV.drag) paintWave(); WV.raf = requestAnimationFrame(f); }; f(); }

/* ================= camera ================= */
const inApp = () => /Instagram|FBAN|FBAV|musical_ly|TikTok|Snapchat|Line\//i.test(navigator.userAgent);
async function openStream(){ const v = { facingMode: S.facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, a = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  let err; for (const c of [{ video: v, audio: a }, { video: { facingMode: S.facing }, audio: true }, { video: true, audio: true }]){ try { return await navigator.mediaDevices.getUserMedia(c); } catch(e){ err = e; if (/NotAllowed|Security/.test(e.name)) throw e; } } throw err; }
/* The microphone, listened to while a take is filmed: how late the song is heard is measured there (caler.js, late). One ear for each camera opened */
let ear = null; function deaf(){ if (ear) for (const x of [ear.n, ear.a, ear.z]) try { x.disconnect(); } catch(e){} ear = null; }
function listen(){ if (ear && ear.s === S.stream) return ear; deaf(); try { if (!S.stream.getAudioTracks().length) return null; const n = ac.createMediaStreamSource(S.stream), a = ac.createAnalyser(), z = ac.createGain(); a.fftSize = 32768; z.gain.value = 0; n.connect(a); a.connect(z); z.connect(ac.destination); ear = { s: S.stream, n, a, z, lag: null }; } catch(e){ console.warn('ear', e); } return ear; }
function closeStream(){ deaf(); if (S.stream) S.stream.getTracks().forEach(k => k.stop()); S.stream = null; }
/* The camera taken by a call or by another app, unplugged, or closed by the phone while the page was away: what it had begun is dropped, never kept with a black or frozen picture, and it is
   opened again. The takes already filmed stay */
const dead = () => !!S.stream && S.stream.getTracks().some(k => k.readyState === 'ended');
function lost(why){ const on = S.s === 'rec' || S.s === 'count'; if (dead()){ closeStream(); app.classList.remove('cam'); } if (on){ hold(); if (!document.hidden) toast(t(why || 'tCam'), 4500); }
  if (!document.hidden && !S.stream && ['ready', 'between', 'rec', 'count'].includes(S.s)) camOn().catch(() => {}); }
async function camOn(){ if (S.mode !== 'demo' && dead()) closeStream(); if (S.mode === 'demo'){ app.dataset.cam = 'back'; camDemo(S.takes.length); return; } audioCam(true); if (!S.stream){ const p = S.soon; S.stream = await (p ? p.catch(e => { if (/NotAllowed|Security/.test(e.name)) throw e; return openStream(); }).finally(() => { S.soon = null; }) : openStream()); const st = S.stream; st.getTracks().forEach(k => k.addEventListener('ended', () => { if (S.stream === st) lost(); })); } app.dataset.cam = S.facing === 'user' ? 'front' : 'back'; camK = 0; cam.removeAttribute('src'); cam.srcObject = S.stream; cam.loop = false; await cam.play().catch(() => {}); app.classList.add('cam'); }
const DEMO = [3, 2, 1]; let camK = 0;
function camDemo(i){ const k = DEMO[Math.min(2, i)]; cam.srcObject = null; cam.muted = true; cam.loop = true; app.classList.add('cam'); DEMO.forEach(j => whole(takeUrl(j)));
  if (camK === k){ cam.play().catch(() => {}); return; } camK = k; whole(takeUrl(k)).then(u => { if (camK !== k) return; cam.src = u; cam.play().catch(() => {}); }); }
function camOff(){ app.classList.remove('cam'); setTimeout(() => { if (!app.classList.contains('cam')){ cam.pause(); closeStream(); audioCam(false); } }, 420); }
/* the button of the home. The song first, then the camera: the order of the V1. The V2 opened the camera first, and the first night most people let it open, then left on the question of the
   song without touching anything (30/12: 49 % went from the button to a song, against 79 % in the V1) */
function begin(){ if (S.song) return askCam(); if (S.s !== 'live') go('live'); openPan('song'); }
/* The song is in: the phone is asked for its camera at once, while the page looks for the beat (S.soon). It has already said yes: no screen to say « Autoriser », the camera is there */
function early(){ if (S.stream || S.soon || S.pend.length || S.mode === 'demo' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return; audioCam(true); const p = S.soon = openStream(); p.catch(() => {}); }
function noCam(){ const p = S.soon; S.soon = null; if (p) p.then(s => { if (S.stream !== s) s.getTracks().forEach(k => k.stop()); if (!S.stream) audioCam(false); }, () => {}); }   // the song could not be read, or they left: it is given back
async function askCam(){ actx(); if (S.s === 'home' && S.song && S.takes.length > 2) return wrap(); if (S.stream){ if (S.mode !== 'demo') app.classList.add('cam'); return camLive(); }
  if (S.mode === 'demo'){ go('ask'); await wait(320); if (S.s === 'ask'){ camOn(); camLive(); } return; }
  const run = ++S.run, here = S.soon && await Promise.race([S.soon.then(() => 1, () => 0), wait(60)]) === 1; if (run !== S.run) return noCam(); if (!here) go('ask');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return camNo();
  try { await camOn(); count('take_cam_open'); if (run !== S.run){ if (S.s === 'home') camOff(); return; } camLive(); } catch(e){ if (run === S.run) camNo(); } }
function camNo(){ count('take_cam_denied'); go('live'); openPan(inApp() ? 'insta' : 'denied'); }
function camLive(){ if (S.song){ go('ready'); loopReady(); } else { go('live'); openPan('song'); } }

/* ================= song ================= */
async function useSong(get, name, known, file){ S.k7n = name; openPan('got'); actx(); stopSong(.2); const t0 = performance.now(), me = useSong.on = {}, gone = () => useSong.on !== me || S.pan !== 'got', hold = ms => wait(Math.max(30, ms - (performance.now() - t0)));
  try { let ab = await get(); if (!ab.getChannelData) ab = await E.decode(ab); await hold(480); if (gone()) return;   // 480 ms: its name has written itself on the cassette
    early(); await wait(30); if (!await loadSong(ab, name, known, gone)) return noCam(); S.song.file = file || null; S.words = false; count('step_song'); }
  catch(e){ console.warn('song', e); noCam(); if (file) count('song_ko'); if (gone()) return; toast(t('tSong')); return openPan('song'); }
  await hold(1000); if (gone()) return noCam(); if (S.pend.length) return takeFiles(); afterSong(); }
function afterSong(){ if (S.mode === 'demo' || S.stream){ go('ready'); loopReady(); camOn().catch(() => {}); } else if (S.takes.length >= 2) build(); else askCam(); }
// « Tu ne trouves pas ton son ? »: on an iPhone the song has to go to Files first (one way per app); on an Android it only has to be in the phone. On a computer the link is not there
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, DROID = /Android/.test(navigator.userAgent);
/* 30/12, seen on Clarity: most of those who opened Files had their song in BandLab, went there and never came back. BandLab gives a video of the song (« Download as Video »), and any app that
   plays it can be recorded on the screen: both land with the videos of the phone, no Files needed. So BandLab comes first, and its button opens the videos */
function finder(k){ const vid = k === 'bl' || k === 're', l = t(k === 'wa' && !IOS ? 'sfwa2' : 'sf' + k); $('#sfP').textContent = t(vid ? 'sfPv' : IOS ? 'sfP' : 'sfP2'); $('#sfGo').textContent = t(vid ? 'sfGv' : IOS ? 'sfGo' : 'sfGo2'); $('#sfGo').dataset.a = vid ? 'song-video' : 'song-file';
  $$('[data-find]').forEach(b => { const on = b.dataset.find === k; b.hidden = b.dataset.find === 'ad' && !IOS; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $$('[data-p=find] .stp li').forEach((e, i) => { e.hidden = !l[i]; $('span', e).textContent = l[i] || ''; }); }
/* « Pas maintenant ? »: the page opened inside Instagram is lost as soon as it is closed. The link goes where they want (their messages, their notes) */
async function keepLink(){ count('song_later'); const url = location.origin + (S.lang === 'fr' ? '/fr/' : '/') + '?ref=later'; if (navigator.share) try { return await navigator.share({ title: 'Stalak', url }); } catch(e){ if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast(t('ltOk'), 3500); } catch(e){ toast(url.split('//')[1], 9000); } }
/* The browser that an Android app opens inside itself (Instagram, Facebook, TikTok…) has no share sheet and lets no video made in a page be saved: whatever is made there stays there (30/12, the first
   night: someone paid there, touched « Save » and « Share » five times, and had to do it all again in Chrome). So the button of the home opens the phone's own browser, on the same visit, before
   anything is made. An app that keeps the link for itself, or TikTok: a panel shows the two taps to do. On an iPhone these browsers can save: nothing changes there */
const UA = navigator.userAgent, STUCK = DROID && (inApp() || /FB_IAB|Barcelona|Bytedance|trill_|Telegram/i.test(UA)) && !navigator.canShare;
const APP = [[/Barcelona/, 'Threads'], [/Instagram/i, 'Instagram'], [/musical_ly|TikTok|Bytedance|trill_/i, 'TikTok'], [/Snapchat/i, 'Snapchat'], [/MESSENGER|Orca/, 'Messenger'], [/FBA[NV]|FB_IAB/, 'Facebook'], [/Line\//, 'LINE'], [/Telegram/i, 'Telegram']].find(a => a[0].test(UA)), appN = () => APP ? APP[1] : t('ouA');
V2.leave = u => { location.href = u; };
function outLink(){ const q = new URLSearchParams(location.search); q.delete('fbclid'); if (!q.get('ref') && !q.get('utm_source')){ let r = null; try { r = sessionStorage.getItem('stalak:ref'); } catch(e){} q.set('ref', r && r !== 'other' ? r : APP ? APP[1].toLowerCase() : 'app'); }
  q.set('go', V2.vid); return 'intent://' + location.host + location.pathname + '?' + q + '#Intent;scheme=https;end'; }
function outside(){ const tk = !!APP && APP[1] === 'TikTok'; count('home_out'); $('#ouP').textContent = t('ouP', { n: appN() }); $('[data-a=out-go]').hidden = tk; if (tk) return openPan('out'); toast(t('tOut'), 1900); let left = false; const f = () => { left = left || document.hidden; }; document.addEventListener('visibilitychange', f);
  setTimeout(() => { document.removeEventListener('visibilitychange', f); if (!left && S.s === 'home' && !S.pan && !pageOn()) openPan('out'); }, 1700); V2.leave(outLink()); }
const enter = () => STUCK && !S.stay && !V2.on ? outside() : begin();
// the name shown for a song: its file's. The number a phone gives to a file (« inbound4829… », « AUD-2025… ») says nothing to anybody
const songName = f => { const n = f.name.replace(/\.[^.]+$/, '').trim(); return !n || /^(inbound|msf|document|primary|raw|audio)[\W_]*\d{4,}$/i.test(n) || /^(AUD|PTT)-\d{8}-WA\d+/i.test(n) || /^WhatsApp (Audio|Ptt|Video)/i.test(n) || /^[\d\s_.:()-]{8,}$/.test(n) || /^[0-9a-f-]{16,}$/i.test(n) ? t('song') : n.slice(0, 24); };
const demoSong = () => useSong(() => fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), 'neva die', NEVA);

/* ================= filming ================= */
const MIME = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4;codecs=vp9,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
const buzz = x => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(x); } catch(e){} };
const ring = p => rec.style.setProperty('--p', clamp(p * 100, 0, 100).toFixed(2));
function shot(v, mir){ const c = document.createElement('canvas'); c.width = 180; c.height = 240; const g = c.getContext('2d'), vw = v.videoWidth, vh = v.videoHeight; if (!vw) return '/img/v2/t1.981338554c.jpg'; const k = Math.max(180 / vw, 240 / vh), w = 180 / k, h = 240 / k; if (mir){ g.translate(180, 0); g.scale(-1, 1); } try { g.drawImage(v, (vw - w) / 2, (vh - h) * .22, w, h, 0, 0, 180, 240); return c.toDataURL('image/jpeg', .8); } catch(e){ return '/img/v2/t1.981338554c.jpg'; } }
/* one tap films the three takes, one after the other, and the edit starts by itself. A tap never loses anything:
   during a take it says « this one is done », between two takes it goes at once, at the end it goes to the edit.
   i: this take is filmed again, and the old one is only let go of once the new one is there. how: 'hold' = it waits for a tap, 'redo' = filmed again, 'short' = it was cut too early */
async function session(i, how){ const run = ++S.run; S.only = i == null ? null : i; if (S.only == null && S.takes.length > 2) return wrap();
  for (;;){ const n = S.only == null ? S.takes.length : S.only; if (how != null && !await between(run, n, how)) return;
    const r = await oneTake(run, n); if (run !== S.run || !r) return;
    // cut as soon as it had begun: nothing starts again by itself, the red button is waited for (30/12: seen on Clarity, the 3, 2, 1 came back over and over, and the person left)
    if (r === 'again'){ if (!S.takes.length){ outTake(); toast(t('tShort'), 4000); return; } how = 'short'; continue; }
    if (S.takes.length > 2) break; S.only = null; how = ''; }   // a take filmed again between two others: on with the missing ones
  wrap(run); }
// they are all there. After filming, the edit starts by itself; coming back from the edit, nothing starts alone
async function wrap(run){ S.auto = run != null; app.classList.toggle('auto', S.auto); $('#mas img').src = S.auto ? '/img/v2/m-bravo.24f0284f37.webp' : '/img/v2/m-pointe.67e29aab3f.webp'; $('#mas .bub').textContent = t(S.auto ? 'tipW' : 'tipB'); go('wrap'); if (S.auto){ await wait(2100); if (run === S.run && S.s === 'wrap') build(); } }
// not ready yet: it waits, the takes already filmed are kept
function hold(){ $('#cd').innerHTML = ''; if (S.takes.length) return session(S.only, 'hold'); outTake(); }
// out of the filming, by the arrow or « back »: the takes stay, and the red button goes on with the missing ones
function outTake(){ S.run++; S.only = null; stopSong(.15); $('#cd').innerHTML = ''; if (S.takes.length > 2) return wrap(); go('ready'); setTimeout(loopReady, 260); if (S.mode === 'demo') camDemo(S.takes.length); }
async function oneTake(run, n){ const demo = S.mode === 'demo', g = S.song; S.cur = n; S.cut = false; stopSong(); go('count'); ring(0); chip(t('take', { n: n + 1 }));
  if (demo) camDemo(n); else if (!S.stream || dead()) try { await camOn(); } catch(e){ camNo(); return false; }
  const cd = $('#cd'), show = (x, ms, go_) => { cd.innerHTML = ''; const b = document.createElement('b'); b.textContent = x; if (go_) b.className = 'go'; b.style.setProperty('--cd', ms + 'ms'); cd.append(b); };
  for (let i = S.timer; i > 3; i--){ show(i, 1000); await wait(1000); if (run !== S.run) return false; }
  if (!demo) count('step_passage');
  // the 3-2-1 falls on the beat, and the song already plays under it
  let u = g.beat; while (u < .62) u *= 2; const lead = 3 * u, L = S.b - S.a; let mr = null, ch = [], recAt = 0, on = 0, bad = false; const hear = demo ? null : listen(), shots = [];
  if (!demo){ const mime = MIME.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); mr = new MediaRecorder(S.stream, Object.assign({ videoBitsPerSecond: 8e6, audioBitsPerSecond: 192000, videoKeyFrameIntervalDuration: 1000 }, mime ? { mimeType: mime } : {})); mr.ondataavailable = e => e.data && e.data.size && ch.push(e.data); mr.onerror = () => { bad = true; }; const st = new Promise(r => { mr.onstart = () => { on = performance.now() - recAt; r(); }; setTimeout(r, 900); }); recAt = performance.now(); try { mr.start(1000); } catch(e){ console.warn('recorder', e); closeStream(); lost(); return false; } await st; }
  const drop = () => { cd.innerHTML = ''; if (mr && mr.state !== 'inactive') try { mr.stop(); } catch(e){} }; await awake(); if (run !== S.run){ drop(); return false; }
  const h = playSong(S.a - lead, { delay: .12 }), abort = () => { drop(); if (cur === h) stopSong(.15); return false; }; let last = 4, ask = lead - .9; const offs = [];
  // eight short pieces of what the microphone hears, over the whole take
  let lp = -9, lt = performance.now(); const broken = () => { if (demo) return false; const now = performance.now(), p = h.pos(); if (p !== lp){ lp = p; lt = now; } const why = mr.state === 'inactive' || bad ? 'tCam' : now - lt > 450 && !document.hidden ? 'tSnd' : ''; if (!why) return false; if (why === 'tSnd') awake(); drop(); lost(why); return true; };
  const step = Math.max(.72, (lead + L - .9) / 8), heed = () => { if (!hear || shots.length > 7 || !hear.a.getFloatTimeDomainData || h.pos() < S.a - ask) return; const x = new Float32Array(hear.a.fftSize); hear.a.getFloatTimeDomainData(x); shots.push({ x, sr: ac.sampleRate, p: h.pos() }); ask -= step; };
  while (true){ if (run !== S.run || broken()) return abort(); const p = h.pos() - S.a; offs.push(h.pos() - (performance.now() - recAt) / 1000); heed(); if (p >= -.02) break; const k = clamp(Math.ceil(-p / u), 1, 3); if (k !== last){ last = k; show(k, u * 1000); } await new Promise(r => requestAnimationFrame(r)); }
  cd.innerHTML = ''; go('rec'); buzz(18);
  if (demo){ cam.loop = false; cam.currentTime = DEMO[n] === 1 ? 0 : (S.a + LOOP) % LOOP; cam.play().catch(() => {}); }
  // example mode: takes are shortened, so nobody has to wait
  const real = demo ? Math.min(L, n < 2 ? 3.057 : 2.75) : Math.min(L, g.dur - S.a); let thumb = null, q = 0;
  while (true){ if (run !== S.run || broken()) return abort(); const p = h.pos() - S.a; q = clamp(p / real, 0, 1); ring(q); bars(q); chip(t('take', { n: n + 1 }) + ' · ' + fmtS(L * (1 - q))); if (!thumb && q > .45) thumb = shot(cam, !demo && S.facing === 'user'); if (q >= 1 || S.cut) break; offs.push(h.pos() - (performance.now() - recAt) / 1000); heed(); await new Promise(r => requestAnimationFrame(r)); }
  // stopped by a tap: long enough, it is kept as it is; too short, the same take starts again
  const lat = (ac.outputLatency || ac.baseLatency || 0); if (S.cut && q < .4 && L * q < 5){ abort(); return 'again'; } stopSong(.35); thumb = thumb || shot(cam, !demo && S.facing === 'user');
  const k = demo ? demoTake(DEMO[n]) : { thumb, mir: S.facing === 'user', off: S.a, dur: L };
  if (!demo){ if (!S.cut) await wait(140); const end = new Promise(r => { mr.onstop = r; setTimeout(r, 2500); }); mr.stop(); k.dur = (performance.now() - recAt) / 1000; offs.sort((a, b) => a - b); const c = { at: offs[offs.length >> 1], lat, on: on / 1000, len: k.dur, shots, hear }; k.off = placed(c, null); k.ready = end.then(() => finish(k, new File(ch, 'take.' + (/mp4/.test(mr.mimeType) ? 'mp4' : 'webm'), { type: mr.mimeType.split(';')[0] }), c)); }
  S.takes[n] = k; k.own = !demo; count(n > 1 ? 'step_take3' : 'step_take1'); buzz([14, 50, 14]); fly(k.thumb, n); return true; }
/* Where a take starts in the song: what the rapper HEARD when the camera took its first picture. at: where the page was in the song when the recorder was started, len: until it was stopped.
   - its first picture is the first one to come after that. Safari only takes them from its « start » event on (on), and gives each its true time. The others say « start » once a first picture
     is through, .042 s after it came (the same on a Mac and on a slow computer), except the very first time, when their encoder has to wake up: then its length says more
   - that picture was seen by the camera a little before it got here (CAM), and the song was heard a little after the page played it: measured by the microphone (lag, less the time the
     microphone itself takes, MIC), or else what the browser says (lat) */
const CAM = .05, MIC = .03, WEBKIT = IOS || /Safari/.test(UA) && !/Chrom|Android/.test(UA);
function placed(c, r){ const p = 1 / clamp(r && r.fps || 30, 15, 60), end = r ? c.len - r.dur : 0; let first;
  if (WEBKIT){ const lo = Math.max(c.on, end), hi = r ? Math.min(c.on + p, end + p) : c.on + p; first = hi > lo ? (lo + hi) / 2 : c.on + p / 2; }
  else first = clamp(Math.min(c.on - .042, Math.max(p, r ? end - .012 : 0)), 0, .15);
  return c.at + first - CAM - (c.lag == null ? c.lat : c.lag - MIC); }
// what the app does after a take: right duration, then its place in the song
async function finish(k, file, c){ k.bad = file.size < 2000; let blob = file, r = null; try { r = await E.remuxTake(file); if (r){ blob = new Blob([r.buf], { type: 'video/mp4' }); k.dur = r.dur; } } catch(e){} k.url = URL.createObjectURL(blob); k.file = blob; k.name = 'take';
  const g = S.song; try { const q = c.shots.length > 3 ? await Caler.late(g.mono, g.sr, c.shots) : null; c.shots.length = 0; if (q && q.sure) c.lag = q.lag; k.ear = q; } catch(e){ console.warn('ear', e); }
  // the song was not heard this time: the way it is listened to does not change from one take to the next
  if (c.lag != null && c.hear) c.hear.lag = c.lag; else if (c.hear && c.hear.lag != null) c.lag = c.hear.lag; const est = k.off = placed(c, r); k.lag = c.lag;
  // the microphone could not be listened to here: the sound of the take itself says when the place is far from the right one (a recorder puts its sound within a tenth of a second of its pictures, no better)
  if (c.lag == null) try { const buf = await E.decode(await file.arrayBuffer()); await wait(20); const m = E.toMono(buf), i0 = Math.max(0, Math.floor((est - 1.2) * g.sr)), i1 = Math.min(g.mono.length, Math.ceil((est + k.dur + 1.2) * g.sr)), al = E.align(E.analyse(g.mono.slice(i0, i1), g.sr), E.analyse(m, buf.sampleRate)),
    o = (al.cands || [al.offset]).map(o => o + i0 / g.sr).sort((a, b) => Math.abs(a - est) - Math.abs(b - est))[0]; k.conf = al.conf; if (al.conf > 6 && Math.abs(o - est) > .12 && Math.abs(o - est) < .5) k.off = o; } catch(e){ console.warn('align', e); } }
function fly(url, i){ const r = app.getBoundingClientRect(), z = app.clientWidth / r.width, sl = $$('.slot')[i]; if (RM || !sl) return; const W = app.clientWidth, H = app.clientHeight, w = Math.min(W * .62, H * .42), h = w * 58 / 45, x = (W - w) / 2, y = H * .16; const f = document.createElement('div'); f.className = 'fly'; f.style.cssText = `width:${w}px;height:${h}px;background-image:url("${url}")`; app.append(f);
  requestAnimationFrame(() => { const q = sl.getBoundingClientRect(), dy = parseFloat(getComputedStyle(dock).getPropertyValue('--x') || 0); const X = (q.left - r.left) * z, Y = (q.top - r.top) * z + dy, k = q.width * z / w; const an = f.animate([{ transform: `translate(${x}px,${y}px) scale(.94)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: .2 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.645,.045,.355,1)' }, { transform: `translate(${X}px,${Y}px) scale(${k})`, opacity: 1 }], { duration: 860, easing: 'cubic-bezier(.165,.84,.44,1)', fill: 'forwards' }); const e = $$('.slot')[i]; e.style.visibility = 'hidden'; an.onfinish = () => { e.style.visibility = ''; f.remove(); }; }); }
// between two takes: one sentence, five seconds, and it goes again. how: 'hold' and 'short' wait for a tap. true: it is still this session's turn
async function between(run, n, how){ const short = how === 'short', redo = S.only != null; S.cur = n; S.paused = short || how === 'hold'; S.re = short || redo; $('#mas img').src = S.re || n < 2 ? '/img/v2/m-pouce.4aa524d6ee.webp' : '/img/v2/m-bravo.24f0284f37.webp'; $('#mas .bub').textContent = short ? t('tShort') : redo ? t('tipR', { n: n + 1 }) : t(n === 1 ? 'tip2' : 'tip3'); go('between'); if (S.mode === 'demo') setTimeout(() => { if (run === S.run) camDemo(n); }, 700);
  S.now = false; let left = 5, l = performance.now(); const num = $('.num');
  while (left > 0 && !S.now){ if (run !== S.run) return false; const p = performance.now(); if (!S.paused) left -= (p - l) / 1000; l = p; ring(1 - left / 5); const x = String(Math.ceil(left) || 1); if (num.textContent !== x) num.textContent = x; await new Promise(r => requestAnimationFrame(r)); } return run === S.run; }

/* ================= videos already on the phone (importer.js reads them) ================= */
const nick = n => { const x = (n || '').replace(/\.[^.]+$/, ''); return x.length > 20 ? x.slice(0, 18) + '…' : x || t('aVid'); };
async function takeFiles(){ if (!S.song) return openPan('song'); const all = S.pend.splice(0), list = all.slice(0, Math.max(0, 5 - S.takes.length)), bad = [], say = x => { $('#tWait').textContent = x; }, news = []; say(t(all[0] === 'demo' ? 'wTakes' : 'wTake1')); openPan('wait'); await wait(60);
  if (all[0] === 'demo'){ await wait(1200); demoTakes(); }
  else for (let i = 0; i < list.length; i++){ if (list.length > 1) say(t('wTake', { i: i + 1, n: list.length })); try { const k = await Importer.take(list[i], S.song); k.file = list[i]; S.takes.push(k); } catch(e){ console.warn('video', e); bad.push([nick(list[i].name), e.why || 'pic']); } await wait(0); }
  const n = S.takes.length, real = all[0] !== 'demo'; if (n && real){ const mine = WV.used && [S.a, S.b]; Importer.agree(S.takes); bestPart();
    // the part he chose himself stays, as long as the videos show it
    if (mine){ const q = seenIn(mine[0], Math.max(1, Math.round((mine[1] - mine[0]) / S.song.bar))); if (q.whole && q.who.size >= Math.min(2, n)) [S.a, S.b] = mine; else if (Math.abs(S.a - mine[0]) > .1) news.push(t('tMoved')); } }
  else if (n) bestPart(); drawWave();
  if (real){ const odd = S.takes.filter(k => k.odd), who = n && seenIn(S.a, Math.max(1, Math.round((S.b - S.a) / S.song.bar))).who, far = S.takes.filter((k, i) => !k.free && !who.has(i));
    if (odd.length) news.unshift(odd.length > 1 ? t('tOdds', { x: odd.length }) : t(odd[0].odd === 'none' ? 'tMute' : 'tOdd', { n: nick(odd[0].name) })); if (far.length && n > 1) news.unshift(t('tFar', { n: nick(far[0].name) })); if (all.length > list.length) news.push(t('tMax'));
    if (bad.length && n) news.unshift(bad.length > 1 ? t('tBad', { x: bad.length }) : t('nv' + bad[0][1], { n: bad[0][0] })); }
  if (real && n) ['step_passage', 'take_import', 'step_take1'].forEach(x => count(x)); if (real && n > 2) count('step_take3'); tell(news); if (n >= 2) return build(); if (!n) return noVideo(t(bad.length > 1 ? 'nvTn' : 'nvT'), bad.slice(0, 3).map(([x, why]) => t('nv' + why, { n: x })).join(' ')); if (S.stream || S.mode === 'demo'){ go('ready'); loopReady(); } else noVideo(t('oneT'), t('oneP')); }
// nothing to show yet: what happened, and the two ways to go on
function noVideo(h, p){ $('#nvT').textContent = h; $('#nvP').textContent = p; if (S.s !== 'live') go('live'); openPan('novid'); }
// what there is to say about the videos, one thing at a time
async function tell(l){ for (const x of l.slice(0, 3)){ toast(x, 4400); await wait(4700); } }
function demoTake(i){ const k = { n: i, off: 0, dur: i === 1 ? 2.87 : 12.23, loop: LOOP, thumb: ['', '/img/v2/t1.981338554c.jpg', '/img/v2/t2.0c3df1d87e.jpg', '/img/v2/t3.3f8e64d25a.jpg'][i], mir: false }; k.ready = whole(takeUrl(i)).then(async u => { k.url = u; k.file = k.file || await (await fetch(u)).blob(); }); return k; }
const demoTakes = () => { S.takes = DEMO.map(demoTake); };

/* ================= the edit ================= */
// where a take is, in its own file, at a moment of the song
const inTake = (T_, s) => T_.loop ? ((s - T_.off) % T_.loop + T_.loop) % T_.loop : s - offOf(T_);
// the effects of the panel, and what they are made of in the edit. Blink and 1, 2, 3 are gone: the owner sorted them out on 30/12, 21:11 (montage.js still knows how to do them)
const KIND = { replay: ['replay'], slow: ['glisse', 'lent'] }, BASE = Object.keys(KIND), TL = $$('.tl'), isSt = k => Montage.STYLES.includes(k); for (const k of Montage.STYLES) KIND[k] = [k];
let OLD = false, faceRows = null;   // OLD: a take cannot be read picture by picture here, its <video> is used instead
const DONE = BASE.flatMap(k => KIND[k]), canDo = () => OLD ? [] : window.Ralenti && Ralenti.warm(Lecteur.W, Lecteur.H) ? DONE : DONE.filter(k => !Montage.SPEED[k]);
const styleDo = () => !OLD && !!window.Styles && Styles.warm(Lecteur.W, Lecteur.H) && Styles.ok();
const forFilm = T_ => ({ id: T_.url, sp: T_.sp, mir: T_.mir, at: p => clamp(inTake(T_, S.a + p), 0, Math.max(0, T_.dur - .02)) });
// a third of the frame, as a part of the height of a picture that fills a phone's screen: a repeated shot must hold the whole face in it
const third = () => { const [w, h] = S.fmt.split(':').map(Number); return h / w * 9 / 16 / 3; };
const rowsOf = T_ => (T_.n ? faceRows && faceRows[T_.n] : Lecteur.Faces.rows.get(T_.url)) || [];
/* The cuts are worked out once, with the place of every effect in them: turning an effect on or off never moves a cut, and the free snippet and the Pro one
   have the same cuts. S.edit: everything, S.plan: the shots, S.plan2: the shots with the effects chosen (all of them while none is: it is what the offers show) */
function makePlan(){ const g = S.song, r = E.rng(S.seed), P = E.PACES[S.pace], L = S.b - S.a, nb = Math.max(1, Math.round(L / g.bar)), shots = [], can = canDo();
  for (let i = 0; i < nb; i++){ const p = E.pickW(r, i % 4 === 3 ? P.last : P.bar); if (p.length === 1 && shots.length && shots[shots.length - 1] === 4 && g.bar < 1.7 && r() < P.hold) shots[shots.length - 1] = 8; else shots.push(...p); }
  const loops = S.takes.some(T_ => T_.loop), R = S.a % LOOP, marks = []; if (loops) for (let m = LOOP - R; m < L; m += LOOP) marks.push(m);
  const has = (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + .06), y = inTake(T_, S.a + b - .06); return x >= 0 && y <= T_.dur && Math.abs(y - x - (b - a - .12)) < .01; };
  const face = (k, a, b) => { if (OLD) return null; const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3); return Montage.faceIn(rowsOf(T_), x, x + b - a, third()); };
  // is a face seen all along a moment of a take? undefined: nobody has looked yet
  const seen = (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3), R = rowsOf(T_), l = []; for (let i = Math.floor(x / .2); i <= Math.ceil((x + b - a) / .2) && i * .2 <= T_.dur; i++) l.push(R[Math.max(0, i)]); return l.some(f => f === undefined) ? undefined : l.filter(f => f && f[4] >= .45).length >= l.length * .7 || null; };
  const see = what => (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3), R = Lecteur.Faces.saw[what].get(T_.url) || [], l = []; for (let i = Math.floor(x / .2); i <= Math.ceil((x + b - a) / .2) && i * .2 <= T_.dur; i++) l.push(R[Math.max(0, i)]); return l.includes(undefined) ? undefined : l.slice(1).includes(0) ? null : l.filter(Boolean).length >= l.length * (what === 'clean' ? 1 : .8) || null; };
  S.edit = Montage.plan({ beat: g.beat, L, one: loops ? -R : 0, shots, marks, seed: S.seed, want: new Set(can), n: S.takes.length, has, face, seen, hands: see('hands'), clean: see('clean') }); S.edit.can = can; S.edit.sty = styleDo(); S.fit = {}; S.plan = S.edit.cuts; dress(); }
function dress(){ if (!S.edit) return; S.plan2 = Montage.dress(S.edit, S.fx.size ? [...S.fx].flatMap(k => KIND[k]).filter(k => S.edit.can.includes(k) || S.edit.sty && isSt(k)) : S.edit.can, putNow()); strip(); }
/* S.put: the effects placed by hand, [{ type, a, b, mine, sig }]. As soon as one is moved, the others stay where they are too (mine: false), as long as the cuts are the same */
const sigOf = () => S.edit.cuts.map(c => c.k + ':' + c.a.toFixed(2)).join(), putNow = () => { if (!S.put.length) return S.put; const g = sigOf(); return S.put.filter(p => p.mine || p.sig === g); };
// a repeated shot is only kept once its face has been looked at, in the take itself: this takes one or two tenths of a second
const look = e => { const T_ = S.takes[e.k], x = inTake(T_, S.a + e.w0 + 1e-3); const z = [forFilm(T_), x, x + e.t - e.w0]; return e.need === 'hands' || e.need === 'clean' ? Lecteur.Faces.check(e.need, ...z) : Lecteur.Faces.find(...z); };
async function settle(run){ for (let i = 0; i < 40 && S.plan2 && S.plan2.wait; i++){ await look(S.plan2.fx.find(e => e.wait)); if (run !== S.run || !S.edit) return; dress(); } }
/* which effects have a place in these cuts: looked at when their panel opens, so that one that cannot be done is grey before anybody touches it.
   S.fit: the first place of each, null when it has none */
async function fits(){ const P = S.edit, F = S.fit; if (!P || OLD) return; for (const k of BASE){ if (k in F || !KIND[k].some(x => P.can.includes(x))) continue; let l = []; for (let i = 0; i < 12; i++){ l = Montage.dress(P, KIND[k].filter(x => P.can.includes(x))).fx.filter(e => KIND[k].includes(e.type)); const e = l.find(e => e.wait); if (!e) break; await look(e); if (P !== S.edit) return; } F[k] = l[0] || null; } fxBtns(); }
// how high the face is on the picture shown now, or in this take
const faceY = (k, p) => { const T_ = S.takes[k], R = T_ ? rowsOf(T_) : [], f = R[Math.round(inTake(T_, S.a + p) / .2)] || R.find(Boolean); return f ? f[1] + f[3] / 2 : .3; };
// the timeline: one colour for each take, and in yellow the places of the effects that are on
function strip(){ if (HD){ HD.old = true; return; } const L = S.edit.L; for (const tl of TL){ tl.innerHTML = ''; for (const c of S.plan){ const s = document.createElement('s'); s.className = 't' + c.k; s.style.flex = (c.b - c.a) + ' 0 0'; tl.append(s); }
    if (S.fx.size) for (const e of blocks()){ const b = document.createElement('b'), n = t('n_' + e.type); b.e = e; b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', t('fxMv', { n })); setB(b, e.a, e.b); if (isSt(e.type)) b.append(document.createElement('i')); const o = was1x.get(e.type); if (o && Math.abs(o - e.a) < .01) b.classList.add('still'); tl.append(b); }
    tl.append(tl.u = document.createElement('u')); tl.wide = Math.max(0, tl.clientWidth - 6); } was1x = new Map(S.fx.size ? blocks().map(e => [e.type, e.a]) : []); }
let HD = null, was1x = new Map(); const setB = (b, x, y) => { const L = S.edit.L; b.style.left = (x / L * 100).toFixed(2) + '%'; b.style.width = ((y - x) / L * 100).toFixed(2) + '%'; };
// the effects as they are on the strip: a look that goes over a cut is one block. fix: its line in S.put, when it has one
const blocks = () => { const m = new Map(); for (const e of S.plan2.fx){ if (e.wait && !e.fix) continue; const k = e.fix || e, o = m.get(k); if (e.fix && e.style) m.set(k, { type: e.type, a: e.fix.a, b: Math.min(e.fix.b, S.edit.L), fix: e.fix }); else if (!o) m.set(k, { type: e.type, a: e.w0, b: e.t, fix: e.fix }); } return [...m.values()]; };
/* an effect is slid along the strip, or its end is pulled: it jumps from beat to beat, only where it fits, and the others do not move. Nothing is worked out before the finger is lifted */
const near1 = (l, f, x) => l.reduce((p, q) => p === null || Math.abs(f(q) - x) < Math.abs(f(p) - x) ? q : p, null), howLong = e => { const n = Math.max(1, Math.round((e.b - e.a) / (2 * S.edit.u))); return t(n > 1 ? 'fxBn' : 'fxB1', { n }); };
function slideFx(tl){
  // what is under the finger: the end of an effect, even a very short one with another right after it, or the effect itself
  const under = e => { const at = e.target.closest('b'), x = e.clientX; if (!at) return [null]; const l = $$('b', tl).filter(b => b.e).map(b => { const r = b.getBoundingClientRect(); return { b, l: r.left, r: r.right, d: Math.abs(x - r.right), can: !!b.querySelector('i') }; }), on = l.find(o => x >= o.l && x <= o.r), k = l.filter(o => o.can && (x > o.r ? !on || o.d < 5 : o.d < Math.min(9, (o.r - o.l) * .32))).sort((p, q) => p.d - q.d)[0]; return k && k.d < 24 ? [k.b, true] : [on ? on.b : at, false]; };
  const end = ok => { const h = HD; if (!h || h.tl !== tl) return; HD = null; tl.done = performance.now(); h.tip.remove(); h.b.classList.remove('held'); if (!h.moved){ if (h.old) strip(); else if (ok){ h.tip.textContent = t('n_' + h.e.type); h.b.append(h.tip); setTimeout(() => h.tip.remove(), 1500); } return ok ? show1(h.e) : 0; } if (ok && (h.a !== h.e.a || h.z !== h.e.b)) return move1(h.e, h.a, h.z); if (ok && !h.can.some(q => h.pull ? Math.abs(q - h.e.b) > .05 : Math.abs(q.a - h.e.a) > .05)) toast(t(h.pull ? 'tFxNext' : 'tFxStay'), 2600); strip(); };
  tl.addEventListener('pointerdown', e => { const [b, pull] = under(e); if (!b || !b.e || HD || S.s !== 'pv') return; e.stopPropagation(); const all = blocks(), me = b.e, rest = all.filter(o => o !== me && !(o.type === me.type && o.a === me.a)).map(o => ({ type: o.type, style: isSt(o.type), w0: o.a, t: o.b }));
    const tip = document.createElement('em'); HD = { tl, b, e: me, x: e.clientX, id: e.pointerId, pull, a: me.a, z: me.b, moved: false, tip, sec: S.edit.L / tl.getBoundingClientRect().width, can: pull ? Montage.ends(S.edit, me, rest) : Montage.places(S.edit, me, rest) }; try { tl.setPointerCapture(e.pointerId); } catch(x){} });
  tl.addEventListener('pointermove', e => { const h = HD; if (!h || h.tl !== tl || e.pointerId !== h.id) return; const d = e.clientX - h.x; if (!h.moved){ if (Math.abs(d) < 5) return; h.moved = true; h.b.classList.add('held'); h.b.append(h.tip); } const s = d * h.sec;
    if (h.pull){ const z = near1([...h.can, h.e.b], q => q, h.e.b + s); h.z = z; } else { const p = near1([...h.can, h.e], q => q.a, h.e.a + s); h.a = p.a; h.z = p.b; } setB(h.b, h.a, h.z); h.tip.textContent = h.pull ? howLong({ a: h.a, b: h.z }) : t('n_' + h.e.type); });
  tl.addEventListener('pointerup', () => end(true)); for (const k of ['pointercancel', 'lostpointercapture']) tl.addEventListener(k, () => end(false)); tl.addEventListener('touchmove', e => { if (HD && e.cancelable) e.preventDefault(); }, { passive: false });
  tl.addEventListener('keydown', e => { const b = e.target.closest('b'), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !b.e) return; if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); return show1(b.e); } if (!d) return; e.preventDefault(); e.stopPropagation(); const me = b.e, rest = blocks().filter(o => !(o.type === me.type && o.a === me.a)).map(o => ({ type: o.type, style: isSt(o.type), w0: o.a, t: o.b }));
    if (e.shiftKey){ const l = Montage.ends(S.edit, me, rest).filter(z => (z - me.b) * d > .05), z = near1(l, q => q, me.b); if (z) move1(me, me.a, z); } else { const p = near1(Montage.places(S.edit, me, rest).filter(q => (q.a - me.a) * d > .05), q => q.a, me.a); if (p) move1(me, p.a, p.b); } }); }
// every effect stays where it is now: one more, or one that is moved, does not send the others elsewhere (nor have them worked out again)
const held = f => { const sig = sigOf(); return blocks().map(o => f && f(o) || o.fix || { type: o.type, a: o.a, b: o.b, mine: false, sig }); };
const show1 = e => { const b = S.song.beat; playPv(Math.max(0, Math.floor((e.a - 1) / b + .02) * b)); };
// what the effect needs at its new place is found out, then it is played there. When it cannot be there (no hands to be seen, no face…), it goes back
async function move1(e, a, b){ const old = S.put, run = S.run, id = ++S.fxId, sig = sigOf(), me = { type: e.type, a, b, mine: true, sig }; S.fxUser = true; S.put = held(o => o.type === e.type && o.a === e.a ? me : null); dress();
  const slowOne = setTimeout(() => { if (run === S.run && id === S.fxId) toast(t('tFxLoad'), 15000); }, 900), late = () => run !== S.run || id !== S.fxId, back = m => { S.put = old; dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); toast(t(m), 2600); };
  try { if (OLD) return show1(me); await settle(run); if (late()) return; if (!S.plan2.fx.some(x => x.fix === me)) return back(needs1(e.type));
    const far = ['relief', 'flash', 'cadre'].includes(e.type), ok = await Promise.race([Lecteur.slows(S.takes.map(forFilm), Object.assign({}, S.plan2, { fx: S.plan2.fx.filter(x => x.fix === me) }), () => !late()), wait(far ? 45000 : 5000)]); if (late()) return; if (far && !(ok && Lecteur.shown(S.takes.map(forFilm), S.plan2, e.type))) return back('tFxKo'); } finally { clearTimeout(slowOne); if (!late() && $('#toast').textContent === t('tFxLoad')) $('#toast').classList.remove('on'); }
  if (S.s === 'pv') show1(me); }
const needs1 = k => k === 'cadre' ? 'tFxHand' : k === 'entrees' || k === 'panneaux' ? 'tFxClean' : k === 'cale' || k === 'eclat' ? 'tFxFace' : 'tFxNo';
// opens the takes, works out the edit, and gets its first pictures ready
async function prepare(run){ await Promise.all(S.takes.map(k => k.ready)); if (run !== S.run) return;
  // a recorder that gave nothing: that take is filmed again, the others stay
  if (S.takes.some(k => k.bad)){ S.takes = S.takes.filter(k => !k.bad); S.run++; toast(t('tCam'), 4500); return askCam(); }
  if (S.takes.some(k => k.n) && !faceRows) faceRows = await fetch('/img/v2/visages.f409b2171c.json').then(r => r.json()).catch(() => ({}));
  { const g = S.song, e = Math.max(...S.takes.map(k => k.loop ? S.b : Math.min(S.b, offOf(k) + k.dur))); if (e < S.b - .25) S.b = S.a + Math.max(1, Math.floor((e - S.a) / g.bar + .03)) * g.bar;
    // the part was moved to a moment nobody was filmed on: back to where the videos are
    if (!seenIn(S.a, Math.max(1, Math.round((S.b - S.a) / g.bar))).whole){ const a = S.a; bestPart(); if (Math.abs(S.a - a) > .1){ drawWave(); toast(t('tMoved'), 4000); } } }
  const sps = await Promise.all(S.takes.map(k => Lecteur.open(k.url))); if (run !== S.run) return; S.takes.forEach((k, i) => { k.sp = sps[i]; }); OLD = sps.some(x => !x); if (OLD) await loadVideos(); if (run !== S.run) return;
  makePlan(); if (S.sub && !S.fxUser) allFx(); fxBtns(); tune(); if (!OLD){ await settle(run); if (run === S.run) await cue(0); } }
const allFx = () => { S.fx = new Set(BASE.filter(k => KIND[k].some(x => S.edit.can.includes(x)))); dress(); };
async function build(same){ const run = ++S.run; stopSong(.2); go('build'); $$('#jug i').forEach((e, i) => { const k = S.takes[i % S.takes.length]; e.style.backgroundImage = `url("${k.thumb}")`; }); const bar = $('#bld .bar i'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth; bar.style.transition = 'transform 2100ms cubic-bezier(.3,.6,.4,1)'; bar.style.transform = 'scaleX(.92)';
  camOff(); if (same !== true) S.seed = 7; await Promise.all([wait(2100), prepare(run)]); if (run !== S.run) return; bar.style.transition = 'transform 220ms linear'; bar.style.transform = 'scaleX(1)'; await wait(240); if (run !== S.run) return; preview(); if (same === true && !dr) drS = drSig(); }

/* Playing the edit: one clock, the song. The pictures are ready before their turn (lecteur.js): here, one is only shown */
let pvRaf = 0, ph = null, ck = 0, ckT = 0, pvId = 0, asked = null, seen = null; const [endB, endA] = $$('.duo canvas').map(c => c.getContext('2d', { alpha: false })), onEnd = () => $('#pDone').classList.contains('on');
const pro = () => S.fx.size > 0;
// gets the pictures of a place of the part ready; the ones on screen go on meanwhile
// a subscriber's end screen plays the very video that was made: the edit is not made again picture by picture beside it (31/12: on an iPhone it missed pictures there)
const madeFilm = () => S.sub && made && made.film && (onEnd() || isOn('pOk')) ? made.film : null, right = f => !!f.pr.P.made === !!madeFilm();
function cue(at){ const w = madeFilm(), P = w ? w.P : S.plan2; if (asked && asked.at === at && asked.P === P) return asked.film; asked = { at, P, film: Lecteur.cue(w ? w.takes : S.takes.map(forFilm), P, at) }; return asked.film; }
function preview(){ go('pv'); count('step_preview'); app.classList.remove('paused'); setLook(); setFmt(); app.classList.toggle('words', S.words); trial(); playPv(0, undefined, true, S.quiet); }
// opening: the screen has just come. Its first drawing can take a moment: the first picture is shown, and the song starts once it is really on screen
const painted = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
async function playPv(at = 0, gain, opening, still){ const id = ++pvId; audioCam(false); actx(); let from = at;
  if (OLD) vids.forEach(v => { v.dr = null; v.play().catch(() => {}); });
  else { const f = Lecteur.film, held = !ph && f && f.alive && S.held === at && right(f); if (!held){ const n = await cue(at); asked = null; if (id !== pvId || !n) return; Lecteur.show(n); } S.held = null; if (opening){ const s = Lecteur.film.see(from); if (s){ Two.s = s; Two.p = from; showPv(true); offers(performance.now(), true); } await painted(); if (id !== pvId) return; } }
  if (still){ if (OLD){ Two.s = oldSee(from); Two.p = from; showPv(true); vids.forEach(v => v.pause()); } S.at = S.held = from; app.classList.add('paused'); return; }
  ph = playSong(S.a + from, { loop: true, gain }); ph.x0 = from; ck = from; ckT = 0; app.classList.remove('paused'); cancelAnimationFrame(pvRaf); pvRaf = requestAnimationFrame(tickPv); }
function pausePv(){ pvId++; if (!ph) return; const L = S.b - S.a; S.at = ((ck % L) + L) % L; if (!OLD && Lecteur.film){ Lecteur.film.hold(ck); S.held = S.at; } ph = null; stopSong(); if (OLD) vids.forEach(v => v.pause()); cancelAnimationFrame(pvRaf); app.classList.add('paused'); }
if (window.Lecteur) Lecteur.onfail = async (e, was) => { if (was){ if (made) made.film = null; asked = null; if (S.edit && !document.hidden) playPv(ph ? clamp(ck % (S.b - S.a), 0, S.b - S.a) : S.at || 0); return; } if (OLD || !S.edit) return; OLD = true; const run = S.run, on = !!ph; Lecteur.close(); await loadVideos(); if (run !== S.run) return; makePlan(); fxBtns(); if (on) playPv(clamp(ck % (S.b - S.a), 0, S.b - S.a)); };
/* the place in the part, the turns of the song included. The song's own clock goes forward by small steps on some phones: the pictures follow it smoothly */
function clock(ts){ const raw = Math.max(ph.x0, ph.raw()), dt = ckT ? Math.min(.25, (ts - ckT) / 1000) : 0; ckT = ts; const d = raw - ck - dt; ck = !dt || Math.abs(d) > .12 ? raw : Math.max(ck, ck + dt + d * .08); return ck; }
/* the movement before the detail: on a device that does not keep up (pictures missed, or a hole of more than 45 ms, several times in a second and a half), the video on the screen is
   made a little smaller, twice at most, and the lights of the end screen stand still. The video that is saved is not concerned. 33 ms between two pictures is normal: a phone saving its battery */
const PC = { w: 576, at: 0, n: 0, bad: 0, was: 0 };
function pace(ts){ const d = ts - PC.at, L = Lecteur.stat, m = L.late + L.skip, late = m > PC.was; PC.at = ts; PC.was = m; if (OLD || PC.w <= 360 || d > 400) return; if (d > 45 || late) PC.bad++;
  if (++PC.n < 60) return; if (PC.bad > 7){ PC.w = PC.w > 500 ? 432 : 360; app.classList.add('calm'); if (onEnd()) endSize(); else fitPv(); } PC.n = PC.bad = 0; }
function tickPv(ts){ if (!ph || S.s !== 'pv') return; pvRaf = requestAnimationFrame(tickPv); pace(ts); const L = S.b - S.a, x = clock(ts), p = x % L, s = OLD ? oldSee(p) : Lecteur.film.see(x); if (!s) return; Two.p = p; const fresh = OLD || Two.s !== s; Two.s = s; showPv(); offers(ts, fresh); if (onEnd()) return;
  for (const l of TL) if (l.u && (l.dataset.in !== 'fx' || S.pan === 'fx')) l.u.style.transform = `translateX(${p / L * l.wide}px)`; }
// the picture of the montage's screen: drawn when it changes, not at every refresh
function showPv(force){ const s = Two.s, q = pro(); if (!s || s.made || S.wall || onEnd() || !force && !OLD && seen && seen.s === s && seen.q === q) return; seen = { s, q }; Lecteur.draw(sg, scr.width, scr.height, s, q); if (D){ D.look(S.look); D.words.style(wsNow(true)); D.over(sg, S.a + Two.p, false); } mark(); }
// the watermark over the preview: the same, at the same place and at the same moments as in the video that is saved. Its cross goes with it
let mk0 = ''; function mark(){ const m = D && !madeFilm() ? D.markAt(S.a + Two.p) : null, k = m ? [m.src.slice(-40), m.x, m.y, m.w].join() : ''; if (k === mk0) return; mk0 = k; app.classList.toggle('mk', !!m); if (!m) return; const e = $('#wm'); if (e.src !== m.src) e.src = m.src; if (!S.sub) Offer.badge(m.src);
  for (const [k, v] of [['--mx', m.x], ['--my', m.y], ['--mw', m.w], ['--mh', m.h]]) app.style.setProperty(k, v.toFixed(5)); app.classList.toggle('mt', m.y < .5); }
function remix(){ S.seed += 13; makePlan(); toast(t('tRemixed'), 1200); replan(0); }
// the edit has changed: from the start, or from a place of the part
async function replan(at){ const run = S.run; if (!OLD) await settle(run); if (run === S.run && S.s === 'pv') playPv(at); }
/* an effect is turned on: its first place is played at once, one or two beats before it. Turned off, nothing stops: the next pictures simply come without it */
async function setFx(k){ S.fxUser = true; const on = !S.fx.has(k), run = S.run, id = ++S.fxId, no = () => toast(t(needs1(k)), 2600); if (on && window.Styles && Styles.tooBig(k)) return toast(t('tFxBig'), 4000); if (on && S.fit && S.fit[k] === null) return no(); if (S.fx.size && S.plan2 && !S.plan2.wait) S.put = held(); on ? S.fx.add(k) : S.fx.delete(k); S.put = S.put.filter(p => !KIND[k].includes(p.type)); fxBtns(); trial(); dress(); if (!on || OLD){ if (!OLD && Lecteur.film) Lecteur.film.change(S.plan2); if (!ph) showPv(true); if (on) playPv(0); return; }
  // the first time, some of them have something to fetch: said when it is long
  const slowOne = setTimeout(() => { if (run === S.run && id === S.fxId) toast(t('tFxLoad'), 15000); }, 900), quiet = () => clearTimeout(slowOne);
  await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); let e = S.plan2.fx.find(e => KIND[k].includes(e.type)), gone = [];
  // no room among those that stay where they are: only the ones that were really moved by hand do
  if (!e && S.put.some(p => !p.mine)){ S.put = S.put.filter(p => p.mine); dress(); await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); e = S.plan2.fx.find(e => KIND[k].includes(e.type)); }
  // only a few moments suit some styles (the person well cut out, two hands…): the one already there gives its place, or is put back when that does not help
  if (!e && Montage.NEEDS[k]){ gone = [...S.fx].filter(x => x !== k && Montage.NEEDS[x] && !S.put.some(p => p.type === x)); if (gone.length){ const all = [...S.fx]; for (const x of gone) S.fx.delete(x); dress(); await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); e = S.plan2.fx.find(e => KIND[k].includes(e.type)); if (!e){ gone = []; S.fx = new Set(all); } } }
  if (!e){ S.fx.delete(k); if (S.put.length) return fxBtns(), trial(), dress(), Lecteur.film && Lecteur.film.change(S.plan2), quiet(), toast(t('tFxRoom'), 3200); S.fit[k] = null; fxBtns(); trial(); dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); return (quiet(), no()); }
  // more styles than places: the one chosen first gives its own
  { const on = new Set(S.plan2.fx.map(e => e.type)), l = [...S.fx].filter(x => isSt(x) && !on.has(x)); for (const x of l) S.fx.delete(x); l.push(...gone); if (l.length) fxBtns(); const far = ['relief', 'flash', 'cadre'].includes(k); let ok = [];
    if (Montage.SPEED[e.type] || e.style) ok = await Promise.race([Lecteur.slows(S.takes.map(forFilm), Object.assign({}, S.plan2, { fx: [e] }), () => run === S.run && id === S.fxId), wait(far ? 45000 : 3000)]); quiet(); if (run !== S.run || id !== S.fxId) return;
    // what it needs could not be fetched: said, and turned off
    if (far && !(ok && Lecteur.shown(S.takes.map(forFilm), S.plan2, k))){ S.fx.delete(k); fxBtns(); trial(); dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); return toast(t('tFxKo'), 2600); }
    toast(l.length ? t('tFxOut', { n: l.map(x => t('n_' + x)).join(', ') }) : t('tFxOn'), l.length ? 2600 : 1800); }
  if (run !== S.run || id !== S.fxId || S.s !== 'pv') return; const b = S.song.beat; playPv(Math.max(0, Math.floor((e.w0 - 1) / b + .02) * b)); }
/* the buttons of the styles: each look on the person's own video, one picture, drawn once the panel is up. The plain picture is there first. The paywall asks for a few (first): the others wait for the panel */
let sty0 = '', styAll = false, styGo = null; async function styRow(first){ const P = S.edit; if (!P || !P.sty) return; const c = P.cuts.find(c => c.b - c.a > .5) || P.cuts[0], T_ = S.takes[c.k], F = forFilm(T_), a = Math.max(0, F.at(c.a + .1)), k = [T_.url, a.toFixed(2), +!!T_.mir].join('|'); if (!first) styAll = true; if (k === sty0){ const f = !first && styGo; if (f){ styGo = null; f(); } return; } sty0 = k; styAll = !first; styGo = null; const on = () => sty0 === k && S.edit;
  const im = new Image(), put = (id, x, y, w, h) => { const g = fxT[id].getContext('2d'); g.drawImage(im.big || im, x, y, w, h, 0, 0, 156, 208); }; im.onload = () => { const w = im.naturalWidth, z = w * 4 / 3; if (on()) for (const id of Montage.STYLES) put(id, 0, Math.max(0, (im.naturalHeight - z) * .2), w, z); }; im.src = T_.thumb;
  await wait(380); if (!on()) return; const key = await Lecteur.look1(F, a, on); if (!key || !on()) return; const rd = new Lecteur.Reader(T_.sp), b = document.createElement('canvas'); b.width = 288; b.height = 512; let f = null; try { f = await rd.frameAt(Math.min(a + .3, T_.sp.end)); if (f) Lecteur.paint(b.getContext('2d', { alpha: false }), f, 288, 512, F.sp, F.mir); } catch(e){} rd.close(); if (!f) return;
  const y = clamp((faceY(c.k, c.a) - .42) * 512, 0, 512 - 384), todo = new Set(Montage.STYLES), big = new Set(loud()), run = async l => { for (const id of l){ if (!on()) return; if (!todo.delete(id)) continue; const s = Styles.at(key, id, b, .3, .4, 288, 512, true, 2.2); if (s){ fxT[id].getContext('2d').drawImage(s, 0, y, 288, 384, 0, 0, 156, 208); fxT[id].ok = k; /* the paywall shows it upright, whole */ if (big.has(id)){ const u = fxT[id].tall || (fxT[id].tall = Object.assign(document.createElement('canvas'), { width: 216, height: 384 })); u.fy = faceY(c.k, c.a); u.getContext('2d').drawImage(s, 0, 0, 216, 384); } } await new Promise(r => setTimeout(r, 24)); } }; if (!styAll){ styGo = () => run(Montage.STYLES); return run(first); } return run(Montage.STYLES); }
// a Pro thing is on: a strip above the button says so, and what it costs to keep it
let was1 = false; const trial = () => { const on = !S.sub && (S.fx.size > 0 || proLook(S.look) || wsPro()); if (on) $('#try [data-t]').textContent = t(S.fx.size ? 'tryT' : proLook(S.look) ? 'tryL' : 'tryW'); if (app.classList.toggle('trial', on) !== was1){ was1 = on; if (on) prices(); fitPv(); } };
function setLook(){ $$('.looks button').forEach(b => { const on = b.dataset.look === S.look; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); trial(); if (Two.s) showPv(true); }
/* the row of filters: the app's own, each one drawn on the person's video. A few at a time, so that the preview stays smooth */
let lk0 = ''; function lookRow(){ const box = $('.looks'), th = S.takes[1] || S.takes[0], k = [looks.length, S.lang, th && th.thumb.length, th && th.url].join(); if (k === lk0) return; lk0 = k; box.textContent = '';
  const im = new Image(), l = [...looks].sort((a, b) => b.free - a.free).map(f => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'); b.type = 'button'; b.dataset.look = f.id; c.width = 108; c.height = 144; n.textContent = f.name; b.append(c, n); if (!f.free) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" class="crw"><use href="#i-crown"/></svg>'); box.append(b); return [f, c]; });
  im.onload = () => { const w = im.naturalWidth, h = im.naturalHeight, z = Math.max(108 / w, 144 / h); for (const [, c] of l) c.getContext('2d').drawImage(im, (108 - w * z) / 2, (144 - h * z) * .3, w * z, h * z);   // the picture first, everywhere: then one filter at a time, once the panel is up, or the snippet that plays above would stop
    let i = 0; const go_ = () => { if (k !== lk0) return; const e = performance.now() + 5; do { const [f, c] = l[i++]; D.thumb(c, f.id, S.a); } while (i < l.length && performance.now() < e); if (i < l.length) requestAnimationFrame(go_); }; setTimeout(go_, 340); }; im.src = abs(th ? th.thumb : '/img/v2/t2.0c3df1d87e.jpg'); setLook(); }
// the snippet is always shown whole: it takes the room left above the snow, and shrinks when a panel rises
function fitPv(){ if (S.s !== 'pv' && S.s !== 'build') return; const W = app.clientWidth, H = app.clientHeight, st = parseFloat(getComputedStyle(app).getPropertyValue('--stp')) || 0, [rw, rh] = S.fmt.split(':').map(Number), top = 12 + st, av = H - 137 - 34 - top - 5, w = Math.floor(Math.min(W - 14 - 86, av * rw / rh)), h = Math.floor(w * rh / rw); let x = 14, y = top + Math.max(0, Math.round((av - h) * .42)), k = 1; if (y < 62 && W - 86 - w >= 72) x = 72 + (W - 86 - w - 72) / 2; app.classList.toggle('over', y < 62 && x < 62);
  if (S.pan){ const a2 = H - $(`.pan[data-p=${S.pan}]`).offsetHeight - 36 - top - 6; k = clamp(Math.min(a2 / h, (W - 148) / w), .2, 1); x = Math.round((W - w * k) / 2); y = top + Math.max(0, Math.round((a2 - h * k) / 2)); }
  else if (app.classList.contains('trial')){ const a3 = av - 51; k = Math.min(1, a3 / h); x += (w - w * k) / 2; y = top + Math.max(0, Math.round((a3 - h * k) * .42)); }
  app.style.setProperty('--lab', Math.round(y + h * k) + 'px'); app.style.setProperty('--labx', Math.round(x + w * k / 2) + 'px'); app.style.setProperty('--labw', Math.round(2 * Math.min(x + w * k / 2, W - x - w * k / 2) - 20) + 'px');
  for (const { style: c } of [$('#card'), $('#nw')]){ c.setProperty('--cw', w + 'px'); c.setProperty('--ch', h + 'px'); c.setProperty('--cx', x + 'px'); c.setProperty('--cy', y + 'px'); c.setProperty('--ck', k.toFixed(4)); } const ch = Math.round(PC.w * rh / rw); if (scr.width !== PC.w || scr.height !== ch){ scr.width = PC.w; scr.height = ch; showPv(true); } }
function setFmt(){ if (D) D.size(FMT[S.fmt]); fitPv(); $$('.fmts button').forEach(b => b.classList.toggle('on', b.dataset.fmt === S.fmt)); if (S.edit){ dress(); if (!OLD && Lecteur.film) Lecteur.film.change(S.plan2); } }

/* The other way, for a take that cannot be read picture by picture (a file this phone does not decode, an old phone): one <video> for each take, under the page.
   What they show is copied. A take keeps to the song by itself; it is only helped when it has really drifted, by a small steady change of speed */
const mkv = () => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; pv.append(v); fresh(v); return v; }, pool = []; let vids = [], air = -1, airAt = 0;
async function loadVideos(){ air = -1; while (pool.length < S.takes.length) pool.push(mkv()); pool.forEach((v, i) => { v.pause(); v.pic = v.dr = null; v.playbackRate = 1; if (v.src && i >= S.takes.length){ v.removeAttribute('src'); v.load(); } }); vids = S.takes.map((k, i) => { pool[i].src = k.url; return pool[i]; });
  await Promise.all(vids.map((v, i) => new Promise(r => { const f = () => { v.onloadedmetadata = null; v.currentTime = start(i); v.onseeked = r; }; v.onloadedmetadata = f; v.onerror = r; setTimeout(r, 2500); }))); }
const start = i => clamp(inTake(S.takes[i], S.a), 0, Math.max(0, S.takes[i].dur - .1));
function fresh(v){ if (!v.requestVideoFrameCallback) return; const f = (n, m) => { v.pic = m.mediaTime; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
function follow(v, want){ const d = v.currentTime - want; if (Math.abs(d) > .3){ if (!v.seeking){ v.currentTime = want + .04; v.dr = null; if (v.playbackRate !== 1) v.playbackRate = 1; } return; }
  v.dr = v.dr == null ? d : v.dr + (d - v.dr) * .1; const r = v.playbackRate; if (r === 1){ if (Math.abs(v.dr) > .025) v.playbackRate = v.dr > 0 ? .95 : 1.05; } else if (Math.abs(v.dr) < .005 || (v.dr > 0) === (r > 1)) v.playbackRate = 1; }
const was = { a: null, b: null }, copy = (k, v, mir) => { const c = was[k] = was[k] || Lecteur.canvas(); if (v && v.readyState > 1 && v.videoWidth) Lecteur.paint(c.g, v, c.width, c.height, { w: v.videoWidth, h: v.videoHeight, rot: 0 }, mir); return c; };
function oldSee(p){ const L = S.b - S.a, P = S.plan2, o = Montage.at(P, p), last = o.i === P.cuts.length - 1, c = P.cuts[o.i];
  vids.forEach((v, k) => { const T_ = S.takes[k], at = inTake(T_, S.a + p);
    if (last && k !== c.k && p > c.a + .06){ if (L - p < .045){ if (v.paused) v.play().catch(() => {}); return; } if (!v.paused) v.pause(); if (Math.abs(v.currentTime - start(k)) > .02 && !v.seeking) v.currentTime = start(k); v.dr = null; return; }   // waiting at its start for the next round
    if (at < 0 || at >= T_.dur - .03){ if (!v.paused) v.pause(); const w = clamp(at, 0, Math.max(0, T_.dur - .05)); if (Math.abs(v.currentTime - w) > .08 && !v.seeking) v.currentTime = w; return; }
    if (v.paused) v.play().catch(() => {}); follow(v, at + .025); });
  let k = o.k; const now = performance.now(); if (k !== air){ const v = vids[k], x = inTake(S.takes[k], S.a + p), late = v && (v.seeking || v.readyState < 2 || (v.pic != null && Math.abs(v.pic - x) > .15 && x < S.takes[k].dur - .1)); if (late && vids[air] && now - airAt < 260) k = air; else { air = k; airAt = now; } } else airAt = now;
  const s = { m: -1, p, k, a: copy('a', vids[k], S.takes[k].mir), b: null, o: null, n: 0, fy: 0, w: 0 }; if (o.fx && o.fx.k != null) s.b = copy('b', vids[o.fx.k], S.takes[o.fx.k].mir); return s; }

/* ================= what is behind this page: the export, the account and the payment of the app (porte.js) ================= */
let D = null, looks = [], later = []; const door = () => D ? Promise.resolve(D) : V2.core().then(x => { if (!D){ D = x; wired(); } return D; });
const can = f => !!D && D.can(f), proLook = id => { const l = looks.find(l => l.id === id); return !!l && !l.free; }, FMT = { '9:16': '916', '4:5': '45', '1:1': '11', '16:9': '169' };
// the steps, counted with the names of the V1 (never for the example song)
const count = (n, x) => { if (S.quiet || S.song && S.song.demo || S.mode === 'demo') return; D ? D.step(n, x) : later.push([n, x]); };
function wired(){ looks = D.looks(); if (S.lang !== CFG.lang) D.lang(S.lang); D.hear({ unsaved: () => S.takes.some(k => k.own) && S.kept !== S.takes && !(dr && drS === drSig()), thanks: welcome, back, where, gallery: showLib, paying, badges: () => { badges(); return true; }, drop, lang: () => speak(D.lang()) }); D.change(sync); window.addEventListener('stalak:purchase', e => { if (S.bought || e.detail && e.detail.upgrade) return; S.bought = S.edit && !S.song.demo ? 1 : 2; if (S.bought === 1) D.ev('paid_proj'); }); later.splice(0).forEach(a => D.step(...a)); tune(); if (S.words) D.words.put(S.lyr); sync(); if (S.s === 'pv' && Two.s) showPv(true); if (S.pan === 'look'){ lookRow(); fitPan(); } for (const ms of [2500, 7000]) setTimeout(prices, ms); }
// what the help is told of this screen (never a name nor a word of the song)
const where = () => '- Écran sous l’aide : ' + ({ home: 'l’accueil', ask: 'la caméra est demandée', live: 'la caméra, sans son', ready: 'la caméra, avant une prise', count: 'le compte à rebours', rec: 'une prise en cours', between: 'entre deux prises', wrap: 'les prises sont faites', build: 'le montage se fait', pv: 'le montage' }[S.s] || S.s)
  + '\n- Son : ' + (S.song ? 'choisi' + (S.song.demo ? ' (exemple)' : '') : 'pas encore') + ' · prises : ' + S.takes.length + ' · vidéos dans Mes snippets : ' + S.made.length + ' · format : ' + S.fmt + ' · effets : ' + (S.fx.size || 'aucun') + '\n- Dernier message à l’écran : ' + ($('#toast').textContent || 'aucun') + '\n';
// signed in, paid, stopped: the page follows
function sync(){ if (!D) return; const was = S.sub; S.sub = D.can('nowm'); if (S.sub && !was) busy(''); app.classList.toggle('sub', S.sub); me(); prices(); cloudMe(); if (was === S.sub) return; if (S.sub && S.edit && S.s === 'pv') return paid(); if (S.sub && S.wall) unwall(true); trial(); mk0 = '-'; if (Two.s && S.s === 'pv') showPv(true); }
/* paid, or signed in with a plan, while a snippet is there: it loses its watermark and has the effects it was shown with. From the end screen, a video that has the watermark
   is made again by itself (23/12) */
function paid(){ const w = S.wall, b = S.bought, end = made && (onEnd() || isOn('pOk')); if (w) unwall(true); mk0 = '-'; if (!S.fx.size && (b || !S.fxUser)) allFx(); fxBtns(); if (isOn('pMake')) return trial();
  // what was asked for is done at once: the videos of the pack, the words written from the voice, the badge to choose
  if (w && w.n && can('pack' + w.n)){ toast(t('tPaidN'), 4000); return packIt(w.n); } if (end && !made.wm) return onEnd() && done();
  closePan(true); trial(); if (end || b && !D.toThank) toast(t(!end ? 'tPaid2' : b ? 'tPaid' : 'tSub'), 5000); if (end){ if (b === 1) D.ev('paid_proj_auto'); return exportIt(); } paint(); if (w && w.why === 'lyrics') put1(true); else replan(0); if (w && w.why === 'badge') badges(); D.thanks(); }
// the page « Bienvenue » (compte.js) asks if it can come: not over the payment, a take, nor a video that is being made. True: it asks again a little later. The song waits for it, and starts again after it (back)
function welcome(){ if (S.wall || buyOn || isOn('pMake') || /^(count|rec|between|build)$/.test(S.s)) return true; S.hi = !!ph; pausePv(); if (!S.hi) stopSong(.2); if (onEnd()) S.at = 0; if (okV.src) okV.pause(); return false; }
// the V1 is asked for its gallery (the account page): it is « Mes snippets »
function showLib(){ if (isOn('pLib') || isOn('pMake') || !/^(home|live|ready|pv)$/.test(S.s)) return; if (isOn('pAcc')){ S.accD = false; hang(); page('pLib'); cloudSay(); netList(); } else if (!pageOn()) ACT.menu(); }
// a page of the app has been closed: the music comes back
function back(){ if (buyOn === 'peGo') return; const hi = S.hi; S.hi = false; if (S.wall) return S.edit && S.s === 'pv' && !ph ? playPv(S.at || 0) : exRun(); if (onEnd() || hi && S.s === 'pv' && !ph && !pageOn()) playPv(S.at || 0); else if (hi && isOn('pOk') && okV.src) okV.play().catch(() => {}); else if (S.s === 'ready' && !app.classList.contains('paged')) loopReady(); }
const plans = async (why, from) => { pausePv(); stopSong(.2); try { (await door()).plans(why, from); } catch(e){ toast(t('tNet')); } };
/* the 1 euro week (30/12: no longer offered, OFFER1_OFFER in wrangler.toml; without it the buttons say « Passer Pro », with Pro's real prices under them, and open the plans). Its amount and its legal line come from the payment service, or nothing is written (24/11: never a guessed amount next to a payment button). */
const PRICED = { edGo: 1, tryG: 1, ofP: 1, svPl: 1 }, deal = () => D && D.offer(),
  proP = k => D ? t(k, { m: D.price('pro', 'month'), y: D.price('pro', 'year'), e: D.price('pro', 'ym') }) : '';
let ofS = ''; function offered(open){ if (open) ofS = ''; const w = !D || S.sub || S.quiet ? '' : S.wall ? 'ask' : onEnd() ? 'done' : ''; if (w && w !== ofS && D.offer()){ ofS = w; D.offerEv('shown', w); } }
function prices(){ offered(); const d = deal(); $$('[data-t]').forEach(e => { const k = e.dataset.t; if (!PRICED[k]) return; const x = k === 'svPl' ? (d ? d.fine : proP('svPl0')) : k === 'ofP' ? (d ? t(k) : proP('ofP0')) : d ? t(k, { p: d.today }) : t(k + '0'); if (e.textContent !== x) e.textContent = x; e.hidden = !x; }); pw(); }
/* ================= the paywall: the concert hall =================
   31/12, the owner: « garde celui qu'on avait avant, animé, avec la foule », made his own by what is touched, with the pluses of the plans to be seen. It is « Salle », of the previous version (src/mobile4.js): the
   hall, the mascot, the title on the crowd, two offers, one button. One only, for the whole app. A tap opens it, never the page by itself, and it comes over the screen: closed, that screen is as it was, song and all.
   why: what was touched. It gives the title, the first film and the plan (Creator Plus for the packs). The payment opens from here, at the price that is shown: before, the button opened the plans page, which showed
   another one (9 went there, 2 opened the payment). [the film, the word of the plans page for it, the V1's counter] */
const WHY = { pro: ['wm', '', 'menu'], mark: ['wm', 'nowm', 'wm'], done: ['wm', 'nowm', 'wm'], fx: ['fx', 'fx', 'fx'], look: ['lk', 'filters', 'filters'], lyrics: ['ly', 'lyrics', 'lyrics'], words: ['ly', 'lyrics', 'lyrics'], badge: ['bg', 'nowm', 'wm'], pack: ['pk', 'pack10', 'pack'] };
// the reviews of the site, word for word (site_src/avis.json): a sentence of each, and the films it goes with
const AVIS = [['Mavrik', 0, 4.5, 'wm lk', 'Les filtres premium et l’absence de watermark font toute la différence.', 'The premium filters and no watermark make all the difference.'], ['Tayz', 0, 4.4, 'fx', 'Les effets premium de Pro sont vraiment cool.', 'Pro’s premium effects are really cool.'], ['Yanis.wav', 0, 4.6, 'ly', 'J’ai pris Pro pour la transcription automatique des paroles.', 'I got Pro for the automatic lyrics transcription.'],
  ['Lil Senn', 0, 4.5, 'ly', 'Le mode mot par mot et le karaoké donnent beaucoup plus de dynamisme aux extraits.', 'Word-by-word and karaoke modes give the snippets way more energy.'], ['bloody', 1, 5, 'pk', 'J’ai pris Creator Plus et les packs de vidéos c’est une dinguerie.', 'I got Creator Plus and the video packs are insane.'], ['Zedoff', 1, 4.9, 'pk', 'Tu peux faire 5, 10 ou 30 vidéos avec des montages différents.', 'You can make 5, 10 or 30 videos with different edits.'],
  ['K-Melo', 1, 4.9, 'pk', 'Les packs de 5 à 30 vidéos permettent de préparer du contenu pour plusieurs jours.', 'The packs of 5 to 30 videos let me prep content for several days.'], ['Djo93', 1, 4.7, 'cl', 'Je peux retrouver mes projets sur mes différents appareils.', 'I can get my projects back on all my devices.']];
const pay = $('#pPay'), felt = () => { let u = S.song ? S.song.beat : .75; while (u < .6) u *= 2; return u; }, txt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
let buyOn = '', buyT = 0, rvT = 0, exR = 0; const busy = k => { buyOn = k; clearTimeout(buyT); if (k === 'peGo') buyT = setTimeout(() => busy(''), 30000); pw(); };
const pwPics = () => $$('[data-pw]', pay).forEach(i => { if (!i.src) i.src = i.dataset.pw; });
function wall(why, n){ if (D && D.paid) return plans(n ? 'pack' + n : WHY[why][1], 'menu'); if (S.wall || S.sub) return; const w = S.wall = { why, n, k: WHY[why][0], on: !!ph, f: RT.activeElement, t0: performance.now(), l: [], fx: ['again'], ys: {} };
  S.tier = why === 'pack' ? 'creator' : 'pro'; S.per = 'year'; dropOff(); $('#toast').classList.remove('on'); if (okV.src) okV.pause(); pwPics(); lights(); pay.classList.remove('two'); pay.classList.add('on'); app.classList.add('walled'); $('.sc', pay).scrollTop = 0; plan(); w.in = [...app.children].filter(e => e !== pay && e.id !== 'toast' && !e.inert); w.in.forEach(e => { e.inert = true; });
  count('pw_shown_' + why); offered(); pay.focus({ preventScroll: true }); snowRun(); Retour.step(); door().then(() => { if (S.wall === w) prices(); }, () => {});
  if (S.edit && S.s === 'pv'){ if (!ph) playPv(S.at || 0, undefined, true); /* the real effects, on this video (one picture of each), once it is there */ if (S.edit.sty && !app.classList.contains('calm')) setTimeout(() => { if (S.wall === w && !buyOn) styRow(loud().slice(0, 6)); }, 1000); } else exRun(); }
// quiet: something else comes instead (paid, another page)
function unwall(quiet){ const w = S.wall; if (!w) return; S.wall = null; clearInterval(rvT); cancelAnimationFrame(exR); pay.classList.remove('on'); app.classList.remove('walled'); w.in.forEach(e => { e.inert = false; }); if (buyOn === 'peGo') busy(''); DUO.of = [null, null]; seen = null; if (isOn('pOk') && okV.src) okV.play().catch(() => {}); if (quiet !== true){ if (ph && !w.on) pausePv(); if (S.s === 'home') ex.pause(); if (w.f && w.f.focus) w.f.focus({ preventScroll: true }); }
  if (Two.s && S.s === 'pv'){ if (onEnd()) sides(); else if (!pageOn()) showPv(true); } snowRun(); Retour.step(); }
// the effects that are striking in small, the ones of this edit first
const loud = () => [...new Set([...[...S.fx].filter(k => isSt(k)), 'clones', 'negatif', 'tele', 'billets', 'miroir', 'entrees', 'etoiles', 'nuit', 'panneaux', 'eclat'])].filter(k => fxT[k]);
/* the plan that is chosen: its four films, what was touched first. Another one: other films, and the reviews of those who have it */
function plan(){ const w = S.wall, cr = S.tier === 'creator', a = WHY[w.why][0], l = [...new Set([...(cr ? ['pk', 'cl'] : []), ...(a === 'pk' ? [] : [a]), 'wm', 'fx', 'ly', 'lk'])].slice(0, 4), u = $('.fs', pay), r = $('.rv', pay); w.k = w.k0 = l[0]; u.textContent = r.textContent = '';
  w.l = l.map((k, i) => { const e = document.createElement('li'); e.style.setProperty('--k', i); e.innerHTML = `<button type="button" data-film="${k}"><i><canvas></canvas></i><span></span></button>`; $('span', e).textContent = T[S.lang].pf[k]; u.append(e); return { k, c: $('canvas', e) }; }); pwSize();
  if (l.includes('bg') && D && !w.bd) w.bd = D.allBadges().all.map(b => ({ col: b.col, im: Object.assign(new Image(), { src: b.src }) }));
  w.lk = [...new Set([...(proLook(S.look) ? [S.look] : []), 'golden', 'mono', 'y2k', 'vhs'])].slice(0, 4);
  const m = x => (x[3].includes(w.k) ? 0 : 2) + (x[1] === +cr ? 0 : 1); for (const [n, c, s, , fr, en] of [...AVIS].sort((x, y) => m(x) - m(y)).slice(0, 6)){ const e = document.createElement('li'), p = document.createElement('p'), i = document.createElement('i'), q = document.createElement('q'); i.textContent = '★★★★★'; i.style.setProperty('--n', s * 20 + '%'); i.setAttribute('role', 'img'); i.setAttribute('aria-label', s + '/5'); p.append(i, n + ' · ' + (c ? 'Creator Plus' : 'Pro')); q.textContent = S.lang === 'fr' ? fr : en; e.append(p, q); r.append(e); }
  r.scrollLeft = 0; $('.dts', pay).innerHTML = '<i></i>'.repeat(r.children.length); dots(); clearInterval(rvT); if (!RM) rvT = setInterval(() => rvGo(1), 5200); pw(); }
const pwSize = () => { const z = Math.min(2, devicePixelRatio || 1); for (const f of S.wall.l){ const b = f.c.parentElement; f.c.width = Math.round(b.clientWidth * z); f.c.height = Math.round(b.clientHeight * z); } };
addEventListener('resize', () => { if (S.wall){ pwSize(); pwFit(); } });
// the title, the prices, what is chosen
function pwFit(){ const h = $('#pwT'), s = h.firstElementChild; h.style.fontSize = ''; const k = s.offsetWidth / h.clientWidth; if (k > 1) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) / k - .2).toFixed(1) + 'px'; }
function pw(){ const w = S.wall; if (!w) return; const y = S.per === 'year', x = T[S.lang].pw, cr = S.tier === 'creator', at = (l, k) => $$(l, pay).forEach(b => { const on = k(b); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }), h = $('#pwT>span'), s = w.k === w.k0 && !cr && (x[w.why === 'pro' ? 'pro' : 'o' + w.why]) || x[w.k];
  if (h.dataset.x !== s){ h.dataset.x = s; h.textContent = ''; s.split('*').forEach((q, i) => { if (!q) return; if (i % 2){ const b = document.createElement('b'); b.textContent = q; h.append(b); } else h.append(q); }); pwFit(); }
  $$('[data-film]', pay).forEach(b => b.setAttribute('aria-pressed', b.dataset.film === w.k)); at('[data-per]', b => b.dataset.per === S.per); at('[data-tier]', b => b.dataset.tier === S.tier); const off = D ? D.price(S.tier, 'off') : 0; txt($('.per em', pay), off > 0 ? '\u2212' + off + (S.lang === 'fr' ? '\u00a0%' : '%') : '');
  $$('[data-tier]', pay).forEach(b => { const p = b.dataset.tier, [m, l] = $('strong', b).children; txt(m, D ? t('pyPm', { p: D.price(p, y ? 'ym' : 'month') }) : ''); txt(l, !D ? '' : y ? t('py12', { p: D.price(p, 'year') }) : t('pyBm')); });
  txt($('.fine', pay), D ? t(y ? 'pyFy' : 'pyFm', { p: D.price(S.tier, S.per) }) : ''); const g = $('[data-a=pay]', pay); txt(g.firstElementChild, t(buyOn || (cr ? 'pyGoC' : 'pyGoP'))); g.classList.toggle('busy', !!buyOn); }
const pick = { film: k => { S.wall.k = k; }, per: k => { S.per = k; if (D) D.ev('pw_int_' + k); }, tier: k => { S.tier = k; pay.classList.add('two'); plan(); } }, now1 = { film: () => S.wall.k, per: () => S.per, tier: () => S.tier };
function pick1(k, v){ if (buyOn || !S.wall || now1[k]() === v) return; pick[k](v); pw(); }
for (const k of ['per', 'tier']) pay.addEventListener('keydown', e => { const b = e.target.closest('[data-' + k + ']'); if (!b || !/^Arrow/.test(e.key)) return; e.preventDefault(); const o = $$('[data-' + k + ']', pay).find(x => x !== b); pick1(k, o.dataset[k]); o.focus(); });
pay.addEventListener('keydown', e => { if (e.key === 'Escape' && S.wall) unwall(); });
// the reviews go by themselves until a finger takes them
const rvAt = () => { const r = $('.rv', pay), c = r.firstElementChild; return c ? Math.min(r.children.length - 1, Math.round(r.scrollLeft / (c.offsetWidth + 10))) : 0; }, dots = () => { const n = rvAt(); [...$('.dts', pay).children].forEach((d, i) => d.classList.toggle('on', i === n)); };
function rvGo(d){ const r = $('.rv', pay), c = r.children[(rvAt() + d) % r.children.length]; if (c && !document.hidden) r.scrollTo({ left: c.offsetLeft - 16, behavior: 'smooth' }); }
$('.rv', pay).addEventListener('scroll', dots, { passive: true }); $('.rv', pay).addEventListener('pointerdown', () => clearInterval(rvT), { passive: true });
// the phones that flash in the crowd, and one shower of confetti when it opens
function lights(){ const h = $('.ph', pay), R = Math.random, add = (c, o) => { const e = document.createElement('i'); e.className = c; for (const k in o) e.style.setProperty(k, o[k]); h.insertBefore(e, $('.fd', h)); }; $$('.fsh,.cf', h).forEach(e => e.remove()); if (RM) return;
  [[14, 72], [28, 84], [47, 78], [63, 88], [79, 74], [90, 86], [36, 92]].forEach(([x, y], i) => add('fsh', { left: x + '%', top: y + '%', '--e': (4.200 + R() * 3).toFixed(2) + 's', '--w': (.5 + i * .37 + R() * .3).toFixed(2) + 's' }));
  for (let i = 0; i < 26; i++) add('cf', { left: (R() * 100).toFixed(1) + '%', background: ['#ffd23f', '#fff', '#9cc6f5', '#ff5fa2', '#4a93ea'][i % 5], '--r': Math.round(R() * 360) + 'deg', '--x': Math.round((R() - .5) * 80) + 'px', '--e': (1.800 + R() * 1.200).toFixed(2) + 's', '--w': (.3 + R() * .8).toFixed(2) + 's' }); setTimeout(() => $$('.cf', h).forEach(e => e.remove()), 3600); }
/* its films, for each new picture. im: what is on screen, x: where the song is, in seconds, k: the take. The crowd and the mascot are put on the beat of the song when it starts */
function reel(im, now, x, k){ const w = S.wall, u = felt(), g = S.edit; if (!w || !w.l.length) return; if (w.ph !== ph){ w.ph = ph; pay.style.setProperty('--ph', (-(x % (4 * u))).toFixed(3) + 's'); }
  if (g && k != null && w.ys[k] === undefined){ const l = rowsOf(S.takes[k]).filter(Boolean).map(f => f[1] + f[3] / 2).sort((a, b) => a - b); w.ys[k] = l.length ? l[l.length >> 1] : 0; }
  if (g && w.fk !== sty0 + w.fxn){ const l = loud().filter(id => fxT[id].ok && fxT[id].ok === sty0).slice(0, 6); if (l.length !== w.fxn){ w.fxn = l.length; w.fx = [...(S.fx.has('replay') || !l.length ? ['again'] : []), ...l.map(id => fxT[id].tall || fxT[id])]; } if (l.length === 6) w.fk = sty0 + 6; }
  Offer.films(w.l, im, { t: now / 1000, u, b: x / u, fy: w.ys[k], words: S.words && D && D.words.some() || T[S.lang].words, looks: w.lk, look: (c, id, t) => { if (D) D.thumb(c, id, t); }, fx: w.fx, badges: w.bd || [] }); }
// opened with no video of their own (« Ton compte », from the home): the one of the home
function exRun(){ cancelAnimationFrame(exR); const w = S.wall; if (!w) return; ex.muted = true; if (ex.src) ex.play().catch(() => {}); const still = exRun.im || (exRun.im = Object.assign(new Image(), { src: '/img/v2/home.a3d20b8291.jpg' })); let at = 0; const f = ts => { if (S.wall !== w || ph) return; exR = requestAnimationFrame(f); if (ts - at < 31) return; at = ts; const im = ex.readyState > 1 ? ex : still.naturalWidth ? still : null; if (im) reel(im, ts, (ts - w.t0) / 1000); }; exR = requestAnimationFrame(f); }
/* the payment, at once and over this page (porte.js, v2Pay): signed out, the sign-in comes first, and the payment opens after it. Closed without paying: the films and the song again */
async function buy(){ const w = S.wall; if (!w || buyOn) return; pausePv(); busy('peGo'); try { await door(); } catch(e){ busy(''); back(); return toast(t('tNet')); } if (S.wall !== w) return; count('pw_go_' + w.why); D.pay(S.tier, S.per, WHY[w.why][2]); }
function paying(k, m){ if (k === 'wait'){ pausePv(); return busy('peGo'); } busy(''); if (k === 'ko'){ toast(m, 6000); return back(); } if (k !== 'open') return;
  // the payment window is there: what comes next is said when it closes
  const run = S.run, i = setInterval(() => { if (D.checkout) return; clearInterval(i); if (S.sub || run !== S.run) return; if (S.bought){ busy('peOk'); soon(0); } back(); }, 400); }
// paid, and the plan is not there yet: the button does not come back (nobody pays twice), and the account is asked again for five minutes
function soon(n){ buyT = setTimeout(() => { if (S.sub || !buyOn) return; if (n === 3) toast(t('tPaidW'), 9000); D.me().catch(() => {}); if (n < 30) soon(n + 1); }, 10000); }

// « Mon compte »
function me(){ const u = D && D.user, p = !!D && D.paid; $('#pAcc [data-a=clip]').hidden = !(D && D.old); $('.who b').textContent = p ? D.t('pl.n.' + D.plan()) : t('ofA'); $('.who button').textContent = t(p ? 'acPm' : 'acP'); $('#acL').textContent = t(u ? 'acLm' : 'acL'); }

/* ================= the real video: the app's export, with the edit of this page (sortie.js) ================= */
const tune = () => { if (!D || !S.song) return; const g = S.song; D.song({ buf: g.buf, name: g.name, an: g.an, beats: g.beats, down: g.down, bpm: g.bpm, raw: g.raw, demo: g.demo }); D.part(S.a, S.b); D.size(FMT[S.fmt]); };
function feed(){ tune(); D.takes(S.takes.map(k => ({ id: k.url, file: k.file, url: k.url, name: k.name, dur: k.dur, off: k.loop ? S.a : offOf(k), mir: k.mir, back: k.sp && k.sp.back ? k.sp.back / 1e6 : 0 }))); D.look(S.sub || !proLook(S.look) ? S.look : 'none'); D.words.style(wsNow(S.sub)); }
const film1 = () => Sortie.film({ P: S.plan2, F: S.takes.map(forFilm), L: S.b - S.a, a: S.a, fx: S.sub && S.fx.size > 0, frame: [9, 16] });
/* « Cancel » on the page of the export: said at once, and kept until the export has really stopped. Before 30/12 a tap made while it was getting ready was lost, and nothing showed that it had been heard
   (Clarity, the first night: 10 taps) */
const off = () => !!S.off, stopping = on => { S.off = on; $('#pMake .lnk').style.visibility = on ? 'hidden' : ''; };
let made = null; const pct = q => { $('#pMake .bar i').style.transform = `scaleX(${q})`; $('#pMake .pct').textContent = Math.round(q * 100) + (S.lang === 'fr' ? '\u00a0%' : '%'); };
async function exportIt(again){ const run = ++S.run; pausePv(); app.classList.remove('paused'); $('#pDone').classList.add('pre'); stopping(false); making(t('mkT')); pct(0); page('pMake'); made = null; const xT = performance.now(); let r, f = null;
  try { await door(); if (run !== S.run) return; feed(); asked = null; S.held = null; f = film1(); await Lecteur.away(f.keys()); if (run !== S.run) return; const p0 = S.plan2.fx.some(e => e.style) && S.sub ? .12 : 0; if (p0){ const see = setInterval(() => { if (S.off || run !== S.run) f.stop(); }, 150); try { await f.prepare(q => { if (run === S.run && !S.off) pct(q * p0); }); } finally { clearInterval(see); } if (run !== S.run) return; } r = S.off ? { ok: false, cat: 'cancel' } : await D.run({ list: [f], on: q => { if (run === S.run && !S.off) pct(p0 + q * (1 - p0)); }, off }); }
  catch(e){ console.warn('export', e); r = { ok: false, cat: D ? 'other' : 'net' }; } finally { if (f) f.stop(); }
  if (run !== S.run) return; if (!r.ok){ page(''); preview(); if (r.cat !== 'cancel') toast(t({ memory: 'xMem', refused: 'xMem', hidden: 'xHid', net: 'tNet' }[r.cat] || 'xOff'), 7000); return; }
  pct(1); pace1 = (performance.now() - xT) / 1000 / (S.b - S.a); made = { blob: r.blob, name: r.name, wm: r.wm }; if (r.wm && S.sub && again !== true) return exportIt(true); if (S.bought === 1 && !r.wm){ S.bought = 2; D.ev('paid_proj_clean'); } await openMade(); if (run !== S.run) return; done(); draft(true); if (S.sub) D.thanks(); }
// the video that was made, ready to be played on the end screen. Not readable here: the edit is played, as in the montage
async function openMade(){ const m = made; if (!m || !S.sub || m.wm || OLD) return; const sp = await Promise.race([Lecteur.once(m.blob).catch(() => null), wait(4000)]); if (sp && Math.abs(sp.end - (S.b - S.a)) < .5) m.film = Lecteur.whole(sp, S.b - S.a, S.fmt.split(':').map(Number)); }
// the two versions of the snippet at this moment, as the player has them: a, the free one, b, the Pro one
const Two = { s: null, p: 0, x: 0, bar: null, free: 0 }, okG = $('.okt canvas').getContext('2d'), phG = $$('.crd canvas').map(c => c.getContext('2d')), fxT = {}; $$('[data-fx]').forEach(b => { fxT[b.dataset.fx] = $('canvas', b); });
const DUO = { e: $('#pDone'), d: $('.duo'), cv: $('.cv'), in: $('.cv canvas'), bn: $('.duo>.bn'), gl: $('.gl'), a: $('.wA'), b: $('.wB'), of: [null, null], lit: false, n: 0, now: -1 };
// the bar goes to x: layers that move and nothing else (no picture drawn, no style worked out again for the rest of the page)
function setX(x){ if (x === Two.x) return; Two.x = x; const v = x * 100, o = DUO, n = Math.round(v); o.cv.style.transform = `translateX(${(-v).toFixed(2)}%)`; o.in.style.transform = `translateX(${v.toFixed(2)}%)`; o.bn.style.transform = `translateX(${(100 - v).toFixed(2)}%)`;
  o.gl.style.opacity = x.toFixed(2); o.a.style.opacity = clamp(3.4 - 4 * x, 0, 1).toFixed(2); o.b.style.opacity = clamp(4 * x - .6, 0, 1).toFixed(2); if (o.lit !== x > .5) o.e.classList.toggle('lit', o.lit = x > .5); if (n !== o.now) o.d.setAttribute('aria-valuenow', o.now = n); }
// everything that shows an offer is drawn here, once for each new picture
function offers(now, fresh){ const { s, p } = Two; if (!s) return; if (S.wall){ if (fresh) reel(s.a, now, ck, s.k); return; } if (S.pan === 'fx' && fresh) Offer.fxs(fxT, now / 1000, S.song ? S.song.beat : .5, s);
  if (fresh) shelf();
  if (!onEnd()) return; const x = Two.x; if (Two.bar && now > Two.free){ const z = Two.bar(p); if (Two.free && Math.abs(z - x) > .02) setX(x + (z - x) * .16); else { Two.free = 0; setX(z); } } sides(); if (!fresh) return; if (++DUO.n % 3 === 1) phG.forEach(g => { const c = (Two.x > .5 ? endB : endA).canvas, w = g.canvas.width, h = g.canvas.height, iw = c.width, z = iw * h / w; g.drawImage(c, 0, c.height * .06, iw, z, 0, 0, w, h); });
  const e = S.plan2 && S.plan2.fx.find(e => !e.wait && p >= e.w0 - .02 && p < e.t + (e.type === 'clin' || e.type === 'replay' ? .55 : .3)), k = $('.stk'), on = !!e && Two.x > .9; if (on !== k.classList.contains('on')){ if (on){ k.textContent = t('n_' + e.type); k.classList.toggle('l', !!(Two.k = !Two.k)); } k.classList.toggle('on', on); } }
/* the snippet at this moment as it is saved for free (its cuts, its watermark, no Pro filter), or as a subscriber saves it (the effects, the filter that is on, no watermark) */
const lay = [0, 1].map(() => document.createElement('canvas'));
function face(g, w, h, s, p, p1){ if (s.made) return Lecteur.draw(g, w, h, s, false); Lecteur.draw(g, w, h, s, p1); if (D){ D.look(p1 || !proLook(S.look) ? S.look : 'none'); D.words.style(wsNow(p1)); D.over(g, S.a + p, !p1); } else if (!p1) Offer.mark(g, w, h); }
function version(p1, w, h, s, p){ const c = lay[+p1]; if (c.width !== w || c.height !== h){ c.width = w; c.height = h; } face(c.getContext('2d', { alpha: false }), w, h, s, p, p1); return c; }
// the end screen: each version on its own canvas, once for each picture, and only when it can be seen
function sides(){ const { s, p, x } = Two, one = (g, k) => { if (DUO.of[k] === s) return; DUO.of[k] = s; face(g, g.canvas.width, g.canvas.height, s, p, !!k); }; if (!s) return; if (x > 0) one(endB, 1); if (x < 1) one(endA, 0); }
// the video that has just been made plays on the end screen, with its song: free on one side of the bar, Pro on the other. A subscriber's is there alone
function endSize(){ const [w, h] = S.fmt.split(':').map(Number); for (const g of [endA, endB]){ g.canvas.width = PC.w; g.canvas.height = Math.round(PC.w * h / w); } DUO.of = [null, null]; sides(); }
function done(){ const [w, h] = S.fmt.split(':').map(Number), fx = !!(S.plan2 && S.plan2.fx.length), lk = proLook(S.look); endSize(); $('.duo').style.setProperty('--ar', (w / h).toFixed(4)); $('#pDone').style.setProperty('--ar', (w / h).toFixed(4)); $('#pDone [data-k=fx]').hidden = !fx; const s = $('#pDone [data-t^=ofSs]'); s.dataset.t = wsPro() ? fx || lk ? 'ofSsmx' : 'ofSswd' : fx && lk ? 'ofSsal' : fx ? 'ofSsfx' : lk ? 'ofSslk' : 'ofSs'; s.textContent = t(s.dataset.t); { const b = $('#pDone [data-a=keep]'); b.firstElementChild.textContent = t(S.sub ? 'saveO' : 'ofS'); b.classList.toggle('y', S.sub); } prices();
  Two.bar = S.plan2 && !S.sub ? Offer.path(S.plan2) : null; Two.x = -1; setX(+S.sub); Two.free = 0; page('pDone'); offered(true); playPv(0, undefined, true, S.quiet); }
const freeDraw = g => { const c = g.canvas; if (Two.s) g.drawImage(version(S.sub, c.width, c.height, Two.s, Two.p), 0, 0); };
const isOn = id => $('#' + id).classList.contains('on'), sized = (c, m) => { const [w, h] = m.fmt.split(':').map(Number); c.height = Math.round(c.width * h / w); return c; };
const fade = v => { const n = ac.currentTime, g = ph.g.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + .3); }, hush = () => fade(0);
/* the video goes to the phone: its own share sheet (« Enregistrer la vidéo » is in it), or the downloads. The sheet closed without choosing: nothing has moved */
const HAND = matchMedia('(pointer:coarse)').matches, asFile = m => m.file || (m.file = new File([m.blob], m.name, { type: m.blob.type || 'video/mp4' })), shares = f => { try { return HAND && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch(e){ return false; } };
function down(f){ const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
// true: it is gone somewhere, null: the sheet was closed, false: this phone has no sheet for it
async function sheet(f){ if (!shares(f)) return false; try { await navigator.share({ files: [f], title: 'Stalak' }); return true; } catch(e){ if (e && e.name === 'AbortError') return null; console.warn('share', e); return false; } }
async function saveIt(){ if (!made || saveIt.on) return; saveIt.on = true; try { const f = asFile(made), g = await sheet(f); if (g === null) return; if (!g) down(f); if (!g && STUCK) return toast(t('tStuck', { n: appN() }), 9000); saved(); $('#pOk .okp').textContent = t(g ? 'okP' : 'okPd'); } finally { saveIt.on = false; } }
// TikTok: straight from the page for the plans that have it (7/12). Everything else: the share sheet, or the file already in the downloads of a computer
async function post(e){ const m = isOn('pSn') ? S.see : S.made[0], tk = e.classList.contains('tk'); if (!m || !m.blob) return; if (tk && can('tiktok') && D.user && D.ttk){ D.use(m.blob, m.name, m.wm); pausePv(); if (D.tiktok()) return; }
  const f = asFile(m), g = await sheet(f); if (g === false && STUCK) return toast(t('tStuck', { n: appN() }), 9000); if (g === false){ if (isOn('pSn') || !m.fresh) down(f); toast(t('tPost', { n: tk ? 'TikTok' : e.classList.contains('ig') ? 'Instagram' : t('tPostS') }), 5000); } }
// saved: it joins the others. This page says where it is, how to post it, and what the next one can be
// the player stops there: under this page it went on making every picture of the edit for nothing, and a phone got hot (31/12). The video that has just been saved plays by itself instead
const okV = $('.okt video'); okV.onplaying = () => okV.classList.add('on');
function okStop(){ if (!okV.src) return; okV.classList.remove('on'); okV.pause(); okV.removeAttribute('src'); okV.load(); }
function okPlay(m){ if (!m.blob || RM) return; okV.muted = true; okV.src = m.at0 = m.at0 || URL.createObjectURL(m.blob); okV.play().catch(() => {}); }
function saved(){ if (isOn('pOk')) return; count('nx_shown'); told(); S.kept = S.takes; const m = S.mine = snap(), c = document.createElement('canvas'); c.width = 432; Object.assign(m, made || {}, { film: null, fresh: true, at: Date.now() }); m.g = sized(c, m).getContext('2d'); S.made.unshift(m); sized(okG.canvas, m); page('pOk'); freeDraw(okG); freeDraw(m.g); pausePv(); app.classList.remove('paused'); okPlay(m); hold1(m); }
/* it stays in this browser for the next visit, with what it is made of when there is room (garde.js) */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), editOf = m => { const e = { fx: m.fx, lyr: m.lyr, used: m.used, fxUser: !!S.fxUser }; for (const q of KEEP) if (q !== 'song') e[q] = m[q]; return e; };
const srcOf = m => S.mode === 'demo' || !m.song.demo && !m.song.file ? null : { song: { name: m.song.name, demo: m.song.demo, blob: m.song.demo ? null : m.song.file }, takes: m.takes.map(k => ({ name: k.name, thumb: k.thumb, dur: k.dur, off: k.off, mir: k.mir, own: !!k.own, free: !!k.free, odd: k.odd || '', blob: k.file })) };
const card = (m, from) => { try { const c = document.createElement('canvas'), [w, h] = m.fmt.split(':').map(Number); c.width = 216; c.height = Math.round(216 * h / w); from ? c.getContext('2d').drawImage(from, 0, 0, c.width, c.height) : freeDraw(c.getContext('2d')); return c.toDataURL('image/jpeg', .8); } catch(e){ return m.takes[0].thumb; } };
const kept1 = (m, o) => Garde.keep(Object.assign({ id: m.id, at: m.at, name: m.song.name, file: m.name, dur: m.b - m.a, fmt: m.fmt, wm: !!m.wm, pack: m.pack, edit: editOf(m) }, o), m.blob, () => srcOf(m));
async function hold1(m){ if (!m.blob) return; m.id = dr || uid(); dr = null; tab(null); await kept1(m, { poster: card(m, m.g.canvas) }); Nuage.soon(); }
/* the edit under way is kept too, a few seconds after each change and when the page is left: a phone often drops a page that is behind another app. In the same tab, the end screen then comes back
   by itself with its video (23/12), an edit asks first (30/10). Later it hangs on the line, « À finir » */
const TAB = 'stalak:v2', tab = v => { try { if (v === undefined) return (sessionStorage.getItem(TAB) || '').split('|'); v ? sessionStorage.setItem(TAB, v) : sessionStorage.removeItem(TAB); } catch(e){} return ['']; };
let dr = null, drS = '', drW = '', drOn = false; const drSig = () => JSON.stringify([editOf(snap()), S.takes.map(k => [k.url, k.off]), onEnd() && made ? made.name : 0]);
async function draft(now){ if (drOn || S.mode === 'demo' || S.s !== 'pv' || !S.edit || !Two.s || S.mine || isOn('pMake') || isOn('pOk') || !S.takes.every(k => k.file)) return; const k = drSig(); if (k === drS) return; if (k !== drW && !now){ drW = k; return; }
  drOn = true; drS = k; const m = snap(), end = onEnd() && !!made, id = m.id = dr = dr || uid(); if (end) Object.assign(m, made, { film: null }); m.at = Date.now();
  try { const x = await kept1(m, { draft: true, end, poster: card(m) }); if (dr !== id) return; if (x){ tab(id + '|0' + (end ? '|e' : '')); S.made = S.made.filter(q => !q.draft); S.dr = x; } } finally { drOn = false; } }
setInterval(draft, 2500); for (const [w, k] of [[document, 'visibilitychange'], [window, 'pagehide']]) w.addEventListener(k, () => { if (k === 'pagehide' || document.hidden) draft(true); });
// left for another one: it is on the line at once
function park(){ if (dr && S.dr && S.dr.id === dr) S.made.unshift(past(S.dr)); dr = S.dr = null; drS = drW = ''; tab(null); }
// the ones of the past visits: their picture hangs on the line, the video itself is read when it is opened
const past = x => { const c = document.createElement('canvas'), m = { id: x.id, at: x.at, old: true, draft: !!x.draft, end: !!x.end, src: x.src, name: x.file, wm: x.wm, fmt: x.fmt, a: 0, b: x.dur, song: { name: x.name }, edit: x.edit, pack: x.pack }; c.width = 216; m.g = sized(c, m).getContext('2d'); const im = new Image(); im.onload = () => m.g.drawImage(im, 0, 0, c.width, c.height); im.src = x.poster; return m; };

/* the edit x comes back as it was, with its video when the end screen was there */
async function resume(x){ $('#pMake h2').textContent = t('bkT'); app.classList.add('bk'); page('pMake'); const n = +tab()[1] || 0, e = x.end ? '|e' : ''; tab(x.id + '|' + (n + 1) + e);
  // the plan first: a subscriber does not see the offer go by
  const plan = x.end && Promise.race([door().then(d => d.me()).catch(() => {}), wait(5000)]); if (!await undo(x)) return false; const run = S.run; go('pv'); setLook(); setFmt(); await prepare(run); await plan; if (run !== S.run) return true; dr = x.id; S.dr = x; const v = x.end && await Garde.video(x.id).catch(() => null);
  actx(); if (ac.state !== 'running') await wait(200); if (run !== S.run) return true; app.classList.remove('bk'); if (v) made = { blob: v, name: x.file, wm: x.wm }; if (v) await openMade(); if (run !== S.run) return true; if (v && S.sub && x.wm){ toast(t('tSub'), 5000); exportIt(); return true; }
  // no sound without a touch: the first picture waits for it
  S.quiet = true; if (v) done(); else { page(''); preview(); } S.quiet = false; if (ac.state === 'running') playPv(0); else addEventListener('click', () => { if (run === S.run && !ph && S.s === 'pv' && !S.pan && (onEnd() || !app.classList.contains('paged'))) playPv(0); }, { capture: true, once: true });
  drS = drSig(); setTimeout(() => { if (dr === x.id) tab(x.id + '|0' + (onEnd() ? '|e' : '')); }, 8000); return true; }
const back1 = x => resume(x).catch(e => { console.warn('resume', e); return false; }).then(k => { app.classList.remove('bk'); if (k) return; tab(null); page(''); go('home'); toast(t('tGone')); });

/* ================= « Mes snippets »: the videos hang on a line, and nothing else is there (corde.css) =================
   Everything a snippet is made of is kept with it, so that it can be played again, and its edit changed. S.mine: the one the player holds, S.see: the one shown big,
   S.came: the screen the page was opened from, as it was (none after a save: what comes next is the yellow button) */
const KEEP = ['song', 'len', 'a', 'b', 'seed', 'pace', 'fmt', 'look', 'words', 'lst', 'put'], snG = $('.snv canvas').getContext('2d');
const snap = () => { const m = { takes: [...S.takes], fx: [...S.fx], used: WV.used, lyr: D && S.words ? D.words.keep() : null }; for (const k of KEEP) m[k] = S[k]; return m; };
// the player is given what a snippet is made of, or what was there before one was opened
function put(m){ const run = ++S.run; pausePv(); app.classList.remove('paused'); Lecteur.close(); for (const k of KEEP) S[k] = m[k]; S.takes = [...m.takes]; S.put = S.put || []; S.fx = new Set([...m.fx].filter(k => KIND[k])); S.edit = S.plan2 = Two.s = S.mine = S.held = seen = null; S.at = 0; S.lyr = m.lyr; fxBtns(); if (S.song){ beatVar(); WV.used = m.used; drawWave(); if (D){ tune(); D.words.put(m.lyr); } } return run; }
async function load(m){ if (S.stream || app.classList.contains('cam')) camOff(); const run = put(m); if (S.s !== 'pv') go('pv'); setLook(); setFmt(); await prepare(run); if (run !== S.run) return false; S.mine = m; return true; }
// a new picture is there: it goes on the screen that shows the snippet
function shelf(){ if (isOn('pOk')) return freeDraw(okG); if (!S.mine) return; if (isOn('pLib')) freeDraw(S.mine.g); else if (isOn('pSn') && S.see === S.mine) freeDraw(snG); }
// where something is on the page. A video goes from one screen to the next by itself: one sees where it went
const spot = e => { const a = app.getBoundingClientRect(), r = e.getBoundingClientRect(), z = app.clientWidth / a.width; return { x: ((r.left + r.right) / 2 - a.left) * z, y: (r.top - a.top) * z, w: e.offsetWidth }; };
function travel(e, a, ms){ if (RM || app.classList.contains('still') || !e || !a || !a.w) return; const b = spot(e); if (b.w) e.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w})` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,1.120,.4,1)' }); }

const PEG = k => `<svg class="pg ${k}" viewBox="0 0 18 42"><path d="M3.500 2.500h11l1.500 17-2.200 3 1.700 17h-4.500L9 29.500 7 39.500H2.500l1.700-17-2.200-3z" fill="#ffc36b" stroke="#0a0d14" stroke-width="2.800"/><path d="M4 18.500h10" stroke="#0a0d14" stroke-width="3.200"/></svg>`;
// the line. What is past its two ends is seen on a wide window only
const LINE = '<svg viewBox="-45 0 480 70" aria-hidden="true">' + ['#0a0d14" stroke-width="9.500', '#f6eedd" stroke-width="4.600', '#c2a67c" stroke-dasharray="2.500 9" stroke-width="4.600'].map(c => `<path d="M-525 -5.900Q-285 55.600 -45 -1.200Q195 55.600 435 -5.900Q675 55.600 915 -1.200" stroke="${c}"/>`).join('') + '</svg>';
function hung(m, i, solo){ const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = 'ce' + (i % 2 ? ' r' : ''); b.style.setProperty('--i', i); s.className = 'hg' + (m && m.fmt !== '9:16' ? ' w' : ''); s.innerHTML = PEG('p1') + PEG('p2'); b.append(s);
  if (!m){ const n = document.createElement('span'); n.className = 'nx0'; n.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg>'; n.append(t(solo ? 'lbN1' : 'lbNx').trim()); s.prepend(n); b.dataset.a = 'lib-film'; return b; }
  const name = document.createElement('b'), when = document.createElement('small'); name.textContent = m.song.name; when.textContent = day(m.at) + ' · ' + (m.net && m.net.old ? t('clIn') : t('lbS', { s: Math.round(m.b - m.a) })); s.prepend(m.g.canvas); if (m.fresh || m.draft){ const e = document.createElement('em'); e.textContent = t(m.draft ? 'lbD' : 'lbN'); s.append(e); } b.append(name, when); b.m = m; b.dataset.a = 'snip'; b.setAttribute('aria-label', t('aSnip', { n: m.song.name })); return b; }
// two on each line, the last one first. The place of the next one closes the line when it is alone on it
function hang(){ const L = $('.cor'), p = $('#pLib'), y = L.scrollTop, l = [...S.made], n = l.length, solo = !n; if (n % 2 || solo) l.push(null); L.textContent = ''; p.classList.toggle('two', n === 2); p.classList.toggle('many', n > 2); p.classList.toggle('bk', !!S.came); p.classList.toggle('pk', !!S.pack); $('.gob span').textContent = S.pack ? S.pack.length > LOT && HAND ? t('pkSo', { a: (S.pack.at0 || 0) + 1, b: Math.min(S.pack.length, (S.pack.at0 || 0) + LOT) }) : t('pkA', { n: S.pack.length }) : t(solo ? 'lbGo1' : 'lbGo');
  for (let i = 0; i < l.length; i += 2){ const r = document.createElement('div'); r.className = 'ln' + (i % 4 ? ' b' : '') + (solo ? ' solo' : ''); r.innerHTML = LINE; l.slice(i, i + 2).forEach((m, j) => r.append(hung(m, i + j, solo))); L.append(r); } L.scrollTop = y; }
const day = at => { const d = new Date(at || Date.now()), k = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return k < 1 ? t('lbTod') : k < 2 ? t('lbYes') : d.toLocaleDateString(S.lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: S.lang === 'fr' ? 'long' : 'short' }); };
const told = () => { S.pack = null; S.made.forEach(m => { m.fresh = false; }); };   // « Nouveau » is for the last one, and until the page is left
const place = m => { const b = $$('.cor .ce').find(b => b.m === m); return b && $('.hg', b); };
function lib(came, from){ cloudSay(); netList(); S.came = came; S.accD = false; hang(); $('.cor').scrollTop = 0; page('pLib'); if (from) travel(place(S.mine), from, 620); if (S.mine){ freeDraw(S.mine.g); behind(); } }
// on the line, the snippet moves without its sound; on a phone it stays still: making its pictures there costs too much for what is seen of it
function behind(){ if (HAND){ pausePv(); app.classList.remove('paused'); } else ph ? hush() : playPv(S.at || 0, 0); }
// a tap on a video: it comes forward, with its song
async function snip(m, e){ if (m.draft) return reopen(m); delAsk(false); $('#pSn').classList.toggle('old', !!(m.net && m.net.old)); { const b = $('#pSn [data-a=sn-edit] span'); b.dataset.t = m.net && m.net.old ? 'clOld' : 'snE'; b.textContent = t(b.dataset.t); } const from = spot(e); S.see = m; m.fresh = false; sized(snG.canvas, m); snG.drawImage(m.g.canvas, 0, 0, snG.canvas.width, snG.canvas.height); const [w, h] = m.fmt.split(':'); $('.snv').style.setProperty('--ar', (w / h).toFixed(4)); $('#pSn h2').textContent = m.song.name; $('#pSn .lh p').textContent = day(m.at) + ' · ' + (m.net && m.net.old ? t('clIn') : t('lbS', { s: Math.round(m.b - m.a) })); actx(); page('pSn'); travel($('.snv>span'), from, 440);
  $('#pSn [data-a=sn-edit]').hidden = !!m.old && !m.src; if (m.old) return watch(m); if (S.mine === m) return ph ? fade(1) : playPv(S.at || 0); if (await load(m)) playPv(0, isOn('pLib') ? 0 : 1); }
// a video of a past visit: the file itself plays
const old1 = $('.snv video'); async function watch(m){ pausePv(); if (m.net && m.net.old) return; try { m.blob = m.blob || (m.net ? await Nuage.video(m.net, getting('clGet', m)).catch(noNet) : await Garde.video(m.id)); if (m.net){ if (!m.blob) return; if (S.see === m) $('#toast').classList.remove('on'); } } catch(e){} if (S.see !== m || !isOn('pSn')) return; if (!m.blob) return toast(t('tGone')); m.at0 = m.at0 || URL.createObjectURL(m.blob); old1.src = m.at0; $('.snv').classList.add('v'); old1.play().catch(() => {}); }
const unwatch = () => { if (!$('.snv').classList.contains('v')) return; $('.snv').classList.remove('v'); old1.pause(); old1.removeAttribute('src'); old1.load(); };
// its edit is opened again, with its song and its takes
// what a snippet is made of is read again, and given to the player. null: something else has been asked meanwhile
async function undo(m){ const w = m.net ? await Nuage.source(m.net, getting('clOpen', m)).catch(noNet) : await Garde.source(m.id).catch(e => console.warn('source', e)); if (!w) return m.net ? null : false; const run = ++S.run, e = m.edit;
  try { await loadSong(w.song.demo ? await fetch(EX + 'song.mp3').then(r => r.arrayBuffer()) : await Importer.song(new File([w.song.blob], w.song.name, { type: w.song.type })), w.song.name, w.song.demo ? NEVA : null, () => run !== S.run); } catch(x){ console.warn('reopen', x); return false; } if (run !== S.run) return null;
  S.song.file = w.song.demo ? null : w.song.blob; put(Object.assign({}, e, { song: S.song, takes: w.takes.map(k => { const c = Object.assign({ url: URL.createObjectURL(k.blob), file: k.blob, ready: Promise.resolve() }, k); delete c.blob; return c; }), fx: e.fx || [] })); S.words = !!e.words; S.fxUser = !!e.fxUser; return true; }
async function reopen(m){ if (m.net && m.net.old) return netOld(m); unwatch(); toast(t('tOpen'), 6000); const k = await undo(m); if (k === false) return toast(t('tGone')); if (!k) return; park(); if (m.draft){ dr = m.id; S.made = S.made.filter(q => q !== m); } page(''); $('#toast').classList.remove('on'); build(true); }
function unsee(){ delAsk(false); if (S.see && S.see.net) $('#toast').classList.remove('on'); const m = S.see, from = spot($('.snv>span')); unwatch(); app.classList.remove('paused'); if (S.mine === m) freeDraw(m.g); hang(); page('pLib'); travel(place(m), from, 480); if (S.mine) behind(); }
// out of the page, by its arrow: the screen it was opened from is still there, or comes back as it was if a snippet has been played
async function leave(){ const c = S.came; if (!S.accD) told(); page(''); if (!c || S.s === c.s) return loopReady(); put(c.st); if (c.s === 'wrap') return wrap(); if (c.s === 'home' || !S.song || S.mode !== 'demo' && !c.live) return go('home'); go('ready'); await camOn().catch(() => {}); loopReady(); }
function clean(){ park(); pausePv(); app.classList.remove('paused', 'trial'); Lecteur.close(); S.mine = null; $('#toast').classList.remove('on'); S.takes = []; S.edit = S.plan2 = Two.s = null; S.put = []; S.fx.clear(); S.look = 'none'; words1(false); S.fxUser = false; made = null; $('#wdA').value = ''; fxBtns(); page(''); }
async function again(){ clean(); if (S.song){ if (S.mode === 'demo' || S.stream){ go('ready'); await camOn().catch(() => {}); loopReady(); } else askCam(); } else go('home'); }
// « Filmer un nouveau snippet »: from the very start, the cassette with no song in it (30/12, the owner: the song of the snippet before was still there). « Un autre passage » keeps the song (again)
function anew(){ clean(); stopSong(.2); S.song = S.came = null; S.pend = []; if (S.stream || app.classList.contains('cam')) camOff(); go('home'); enter(); }
const fxBtns = () => $$('[data-fx]').forEach(b => { b.setAttribute('aria-pressed', S.fx.has(b.dataset.fx)); b.setAttribute('aria-disabled', !!S.fit && S.fit[b.dataset.fx] === null); b.hidden = !!S.edit && !(isSt(b.dataset.fx) ? S.edit.sty : KIND[b.dataset.fx].some(k => S.edit.can.includes(k))); });

/* ================= the mock-up's own controls ================= */
function reset(){ S.run++; pvId++; stopSong(); ph = null; cancelAnimationFrame(pvRaf); Lecteur.close(); S.edit = S.plan2 = Two.s = S.mine = null; $('#cd').innerHTML = ''; page(''); closeStream(); app.classList.remove('cam', 'paused', 'trial'); S.takes = []; S.song = null; S.pend = []; S.look = 'none'; S.fmt = '9:16'; S.words = false; S.put = []; S.fx.clear(); S.timer = 3; fxBtns(); $('#tmr').textContent = '3 s'; }
async function jump(k){ reset(); S.mode = 'demo'; if (k === 'home') return go('home'); if (k === 'ask') return askCam(); if (k === 'denied' || k === 'insta'){ go('live'); return openPan(k); } if (k === 'song'){ camDemo(0); go('live'); return openPan('song'); } if (k === 'lib' && S.made.length){ go('home'); return ACT.menu(); }
  const run = S.run; await loadSong(await fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), 'neva die', NEVA, () => run !== S.run); if (run !== S.run) return; actx();
  if (k === 'ready'){ camDemo(0); go('ready'); return loopReady(); } if (k === 'rec'){ camDemo(0); return session(); } if (k === 'between'){ demoTakes(); S.takes.length = 1; return session(null, ''); }
  demoTakes(); if (k === 'build') return build(); S.seed = 7; if (k === 'fx') S.fx = new Set(['replay', 'slow']); await prepare(run); if (run !== S.run) return; if (k === 'pv') return preview(); if (k === 'fx'){ fxBtns(); preview(); return openPan('fx'); } if (k === 'mark'){ preview(); return wall('mark'); } go('pv'); setLook(); setFmt(); if (k === 'done') return done(); await playPv(0, 0, true); saved(); if (k === 'lib') lib(null); }

/* ================= Stalak on the phone's home screen (30/12, « un truc ultra simple ») =================
   offered once, after the first video is saved, then from « Mon compte ». Android's Chrome does it by itself, from one button (V2.bip, kept by entree.js). An iPhone leaves it to the person:
   the small phone shows each tap in turn, and the arrow points at Safari's own button. APW: which browser this is */
const ALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, APPABLE = !ALONE && (IOS || DROID);
const appSeen = v => { try { if (!v) return localStorage.getItem('stalak:app'); localStorage.setItem('stalak:app', v); } catch(e){} return 'x'; };
const appWay = () => APP || inApp() ? 'in' : DROID ? (V2.bip ? 'go' : 'and') : !/iP(hone|od)/.test(UA) ? 'pad' : /CriOS|FxiOS|EdgiOS|OPT\//.test(UA) ? 'cr' : (v => v > 26 ? 'i27' : v > 25 ? 'i26' : 'i18')(+(UA.match(/Version\/(\d+)/) || [])[1] || 0);
let apI = 0, apT = 0;
function appDraw(done){ const P = $('#pApp'), w = done ? 'ok' : appWay(), L = t('ap')[w] || [], tel = $('.tel', P), K = { i27: 'bar mnu sht adc hom', i26: 'bar mnu sht adc hom', i18: 'bar sht adc hom', pad: 'top sht adc hom', cr: 'top sht adc hom', and: 'top sht adc hom', in: 'top sht' }[w];
  P.dataset.w = w; $('h2', P).textContent = t(done ? 'apD' : w === 'in' ? 'apI' : 'apT'); $('.okp', P).textContent = t(done ? 'apDp' : w === 'in' ? 'apIp' : 'apP'); $('.btn', P).hidden = !(w === 'go' || done); $('.btn', P).textContent = done && S.apF === 'acc' ? 'OK' : t(done ? 'okE' : 'apGo'); $('.fine', P).hidden = !/^(i|cr|pad)/.test(w) || w === 'in';
  $('.rb', P).hidden = S.apF !== 'acc' || done; $('.lnk', P).hidden = S.apF === 'acc' || done; $('.top use', P).setAttribute('href', w === 'and' ? '#i-more' : w === 'in' ? '#i-dots' : '#i-share');
  $('.mnu span', P).textContent = t('apS'); $('.sht span', P).textContent = t(w === 'in' ? 'apO' : w === 'and' ? 'apHa' : 'apH'); $('.sht use', P).setAttribute('href', w === 'in' ? '#i-go' : '#i-add'); $('.adc b', P).textContent = t('apA');
  $('.ist', P).hidden = !L.length; $('.ist', P).innerHTML = L.map(([i, a, b]) => '<li><i class="ic">' + (i ? '<svg viewBox="0 0 24 24"' + (/dots|more/.test(i) ? ' class="d"' : '') + '><use href="#i-' + i + '"/></svg>' : '<img src="/img/v2/logo.d17dbd33ff.webp" alt="">') + '</i><span>' + a + (b ? '<small>' + b + '</small>' : '') + '</span></li>').join('');
  clearInterval(apT); const k = (K || 'hom').split(' '), li = $$('.ist li', P); let n = -1; const turn = () => { if (!isOn('pApp')) return clearInterval(apT); n = (n + 1) % k.length; tel.dataset.k = k[n]; li.forEach((e, q) => e.classList.toggle('on', q === n)); P.classList.toggle('one', !n && k.length > 1); };
  if (k.length < 2 || RM){ tel.dataset.k = 'hom'; P.classList.toggle('one', RM && k.length > 1); if (!RM) apT = setInterval(() => { tel.dataset.k = ''; void tel.offsetWidth; tel.dataset.k = 'hom'; }, 3600); return; } setTimeout(turn, 60); apT = setInterval(turn, 2100); }
function appShow(from){ S.apF = from; appSeen() || appSeen('vu'); count('app_shown'); page('pApp'); appDraw(); }
function appOut(){ clearInterval(apT); if (S.apF === 'acc'){ me(); page('pAcc'); } else lib(null); }
const appOffer = () => { if (!APPABLE || S.mode === 'demo' || appSeen() || appWay() === 'in') return false; appShow('ok'); return true; };
function appIn(){ if (appSeen() === 'ok') return; appSeen('ok'); count('app_ok'); if (isOn('pApp')) appDraw(true); }
$('[data-a=acc-app]').hidden = !APPABLE; V2.onapp = appIn; if (V2.inst) appIn(); if (ALONE) count('app_in');

const ACT = {
  'bk-yes'(){ const x = S.dr; actx(); closePan(true); S.made = S.made.filter(m => !m.draft); back1(x); }, 'bk-no'(){ S.dr = null; tab(null); closePan(); },
  menu(){ $('#toast').classList.remove('on'); if (S.s === 'ready') stopSong(.25); lib({ s: S.s, st: snap(), live: !!S.stream }); }, back(){ pausePv(); app.classList.remove('paused'); if (S.takes.length > 2) return wrap(); if (S.mode === 'demo' || S.stream){ go('ready'); camOn().then(loopReady).catch(() => {}); } else askCam(); }, all(){ S.takes = []; if (S.mode === 'demo' || S.stream) session(); else askCam(); }, out(){ if (S.s === 'ask') return goHome(); count('take_back'); outTake(); }, async take(e){ const i = $$('.slot').indexOf(e);
    // between two takes: a filmed one is filmed again, an empty one is filmed now
    if (S.s === 'between'){ if (S.takes[i] && i !== S.cur) return session(i, 'redo'); if (S.only == null || i === S.cur){ S.now = true; S.paused = false; return; } return session(); }
    if (S.mode !== 'demo' && !S.stream) try { await camOn(); } catch(x){ return camNo(); } session(i, 'redo'); },
  pro(){ wall('pro'); }, plans(){ plans('', 'menu'); }, unwall, pay: buy,
  song(){ if (S.s === 'home'){ actx(); go('live'); } openPan('song'); }, 'song-file'(){ actx(); count('home_src_files'); if (S.mode === 'demo') demoSong(); else $('#fSong').click(); }, 'song-video'(){ actx(); count('home_src_gallery'); if (S.mode === 'demo') demoSong(); else $('#fSongV').click(); }, 
  later: keepLink, how(){ openPan('how'); }, start(){ if (S.pan === 'song') return performance.now() - S.k7t > 420 && ACT['song-file'](); actx(); count('home_song'); closePan(true); enter(); }, 'out-go'(){ closePan(true); outside(); }, 'out-no'(){ S.stay = true; closePan(true); begin(); },
  gallery(){ actx(); if (S.mode === 'demo'){ S.pend = ['demo']; if (S.song) takeFiles(); else { if (S.s === 'home') go('live'); openPan('song'); } } else $('#fTakes').click(); }, retry(){ closePan(true); askCam(); },
  redo(){ session(S.only == null ? S.takes.length - 1 : S.only, 'redo'); }, pause(){ S.paused = true; paint(); }, build(){ if (S.takes.length >= 2) build(); },
  async flip(){ if (S.mode === 'demo') return toast(t('tDemo')); S.facing = S.facing === 'user' ? 'environment' : 'user'; app.classList.remove('cam'); await wait(200); closeStream(); try { await camOn(); } catch(e){ S.facing = 'user'; camOn().catch(() => {}); } }, timer(e){ S.timer = S.timer === 3 ? 10 : 3; $('#tmr').textContent = S.timer + ' s'; e.classList.toggle('act', S.timer === 10); },
  remix, unpan: outPan, 'pan-cuts'(){ buildLists(); openPan('cuts'); }, 'pan-words'(){ count('step_lyrics'); if (S.words){ wsDraw(); openPan('wstyle'); } else openPan('words'); }, 'pan-look'(){ lookRow(); openPan('look'); door().catch(() => toast(t('tNet'))); }, 'pan-fx'(){ openPan('fx'); }, 'pan-format'(){ openPan('format'); }, 'pan-badge'(){ badges(); }, 'badge-pro'(){ wall('badge'); },
  'ws-text'(){ lines(); openPan('lines'); }, 'ws-style'(){ wsDraw(); openPan('wstyle'); },
  'words-auto'(){ put1(true); }, 'words-type'(){ openPan('paste'); if (!HAND) $('#wdA').focus({ preventScroll: true }); }, 'words-put'(){ put1(false); }, 'words-off'(){ words1(false); trial(); closePan(); },
  save(){ exportIt(); }, stop(){ if (S.off) return; stopping(true); making(t('mkS'), '\u00a0'); if (D) D.cancel(); }, 'pan-mark'(b){ wall(b && b.id === 'try' ? S.fx.size ? 'fx' : proLook(S.look) ? 'look' : 'words' : 'mark'); }, buy(){ wall('done'); }, keep: saveIt, 'done-back'(){ page(''); playPv(0); }, again, pack: packPan, 'sn-del': delIt,
  clip(){ location.href = CFG.old; },
  post, 'nx-cuts'(){ count('nx_cut'); S.mine = null; page(''); remix(); }, 'nx-part'(){ count('nx_part'); again(); }, 'ok-end'(){ appOffer() || lib(null, spot(okG.canvas)); },
  'acc-app'(){ appShow('acc'); }, 'app-back': appOut, async 'app-go'(){ const e = V2.bip; if ($('#pApp').dataset.w === 'ok' || !e) return appOut(); count('app_go'); V2.bip = null; try { e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') return appIn(); } catch(x){} if (isOn('pApp')) appDraw(appSeen() === 'ok'); },
  'lib-back': leave, 'lib-film'(e){ if (S.pack && e.classList.contains('gob')) return savePack(); const c = S.came; told(); if (!c || c.s === 'pv' || c.s === 'home' || !c.st.takes.length) return anew(); leave(); }, snip(e){ snip(e.m, $('.hg', e)); }, 'sn-back': unsee, 'sn-play'(){ if (S.see.old) return old1.paused ? (app.classList.remove('paused'), old1.play().catch(() => {})) : (old1.pause(), app.classList.add('paused')); if (S.mine === S.see) ph ? pausePv() : playPv(S.at || 0); },
  'sn-edit'(){ if (S.see.old) return reopen(S.see); page(''); const go_ = S.mine === S.see; S.mine = null; drS = drSig(); if (go_){ showPv(true); ph && right(Lecteur.film || { pr: { P: {} } }) ? fade(1) : playPv(S.at || 0); } },
  // accD: the account opened by its own button, from the home or the camera. Its arrow goes back there, and not to « Mes snippets »
  acc0(){ $('#toast').classList.remove('on'); if (S.s === 'ready') stopSong(.25); S.came = { s: S.s, st: snap(), live: !!S.stream }; S.accD = true; me(); page('pAcc'); }, acc(){ S.accD = false; me(); page('pAcc'); }, 'acc-log'(){ door().then(() => D.account(), () => toast(t('tNet'))); }, 'acc-help'(){ door().then(() => D.help(), () => toast(t('tNet'))); }, 'acc-about'(){ V2.about(); Retour.step(); }, 'acc-back'(){ if (S.accD) return leave(); hang(); page('pLib'); }, 'acc-how'(e){ e.setAttribute('aria-expanded', e.getAttribute('aria-expanded') !== 'true'); },
  lang(){ speak(S.lang === 'fr' ? 'en' : 'fr'); }
};
/* ================= « back » (retour.js) =================
   how many screens there are under this one, and what « back » does on it: what its arrow or its cross does, and nothing is ever lost on the way */
const LEVEL = { home: 0, live: 1, ask: 1, ready: 1, build: 3, pv: 3 }, level = s => s in LEVEL ? LEVEL[s] : 2;   // the others are the takes: 2
const pageOn = () => { const p = app.classList.contains('paged') && $('.page.on'); return p ? p.id : ''; };
const deep = () => { const id = pageOn(), n = { pLib: 1, pAcc: 2, pSn: 2, pApp: S.apF === 'acc' ? 3 : 0 }[id]; return (n ? (S.came ? level(S.came.s) : 0) + n - (S.accD && id !== 'pLib' && id !== 'pSn' ? 1 : 0) : level(S.s) + (id ? 1 : 0)) + (S.pan ? 1 : 0) + (S.wall ? 1 : 0) + (V2.about.on() ? 1 : 0); };
// the home again. The edit under way hangs on the line, « À finir »; the takes that have no edit yet wait for the button
function goHome(){ S.run++; stopSong(.2); $('#cd').innerHTML = ''; const e = !!dr; if (e || S.mine || pageOn()){ clean(); S.song = null; } if (S.stream || app.classList.contains('cam')) camOff(); go('home'); if (e || S.takes.length) toast(t(e ? 'tKeepE' : S.takes.length > 1 ? 'tKeepN' : 'tKeep1'), 4000); }
const outLib = () => { S.came ? leave() : goHome(); };
function upOne(e){
  // an iPhone has already slid the screen away under the finger: it is not moved a second time
  if (e.hasUAVisualTransition === undefined ? /iP(hone|ad|od)/.test(navigator.userAgent) : e.hasUAVisualTransition){ app.classList.add('still'); requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('still'))); }
  const q = s => { const x = document.querySelector(s); return x && !x.hidden ? x : null; }, tk = q('.ttk-layer'), id = pageOn(), s = S.s;
  if (D && D.checkout || q('#proThx') || q('#acctPage')) return;   // a payment, its thanks: they have their own way out
  if (tk) return tk._busy ? null : $('.ttk-x', tk).click(); if (q('#helpPanel')) return $('#helpClose', document).click(); if (V2.about.on()) return V2.about.off(); if (S.wall) return unwall();
  if (S.pan && id && id !== 'pMake') return outPan();
  if (id) return id === 'pMake' ? null : id === 'pLib' ? outLib() : ACT[{ pDone: 'done-back', pOk: 'ok-end', pSn: 'sn-back', pAcc: 'acc-back', pApp: 'app-back' }[id]]();
  if (S.pan) return /denied|novid|insta/.test(S.pan) ? goHome() : outPan();
  if (s === 'build') return; if (s === 'pv') return S.takes.length > 2 || S.stream || S.mode === 'demo' ? ACT.back() : goHome();
  if (/^(count|rec|between)$/.test(s)) return outTake();   // as the arrow of the filming does
  goHome();
}
Retour.set({ deep, up: upOne, under: () => host.inert && !V2.about.on() });   // under: a page of the V1 is over this one
V2.home = () => { if (pageOn()) outLib(); };
// what is dragged sideways is not a « back » for an iPhone
for (const e of [WV.el, $('.duo')]) e.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });

/* ================= the words: the app's own (they are laid on the voice by listening to it, or written from it), corrected here ================= */
/* how the words look: { anim: line, word or kara, color, font }. It goes with the snippet (S.lst). The size and the place are always the same ones, which never cover the face.
   Word by word and karaoke are Pro: anybody tries them on their own video, and the free side shows the whole line, as its export does */
const WS0 = { anim: 'line', color: '#ffffff', font: 'tiktok' }, WSC = ['#ffffff', '#ffe14d', '#ff4d8d', '#4dd2ff', '#7cff6b'], WSF = [['tiktok', '800 19px "TikTok Sans","DM Sans",sans-serif'], ['impact', '400 20px Anton,Impact,sans-serif'], ['serif', '700 19px "Playfair Display",serif'], ['type', '700 18px "Courier Prime",monospace'], ['script', '400 18px Pacifico,cursive']];
const wsNow = p1 => { const w = Object.assign({}, WS0, S.lst); if (!p1) w.anim = 'line'; return w; }, wsPro = () => !!S.words && !!S.lst && S.lst.anim !== 'line' && S.lst.anim !== undefined;
function wsDraw(){ const w = wsNow(true), box = $('[data-p=wstyle]'); $$('.wsa i', box).forEach(i => t('wsX').split(' ').forEach((x, k) => { const u = i.querySelectorAll('u')[k]; u.textContent = u.dataset.w = x; })); $$('[data-anim]', box).forEach(b => { const on = b.dataset.anim === w.anim; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const c = $('.wsc', box), f = $('.wsf', box); if (!c.children.length){ for (const x of WSC){ const b = document.createElement('button'); b.type = 'button'; b.dataset.wc = x; b.style.setProperty('--c', x); b.setAttribute('aria-label', t('wsC') + ' ' + (c.children.length + 1)); c.append(b); } for (const [k, css] of WSF){ const b = document.createElement('button'); b.type = 'button'; b.dataset.wf = k; b.style.font = css; f.append(b); } }
  $$('button', c).forEach(b => { b.setAttribute('aria-pressed', b.dataset.wc === w.color); }); $$('button', f).forEach(b => { b.textContent = t('wsS'); b.setAttribute('aria-pressed', b.dataset.wf === w.font); }); }
async function wsSet(o){ S.lst = Object.assign({}, WS0, S.lst, o); wsDraw(); trial(); if (o.font && document.fonts) await document.fonts.load(WSF.find(f => f[0] === o.font)[1], 'Aé').catch(() => {}); if (Two.s) showPv(true); if (!ph) playPv(S.at || 0); }
function words1(on){ S.words = on; if (!on && D) D.words.none(); if (Two.s) showPv(true); }
let wdOn = false; async function put1(auto){ const text = $('#wdA').value.trim(); if (wdOn || !auto && !text) return; if (auto && D && !can('lyrics')) return wall('lyrics'); wdOn = true; const at = S.at, run = S.run; pausePv(); $('#tWait').textContent = t('wdBusy'); openPan('wait'); let k = 'fail';
  try { await door(); if (auto && !can('lyrics')){ wdOn = false; openPan('words'); return wall('lyrics'); } feed(); await wait(60); k = auto ? await D.words.ed().lyAuto() : await D.words.ed().lyPaste(text); } catch(e){ console.warn('words', e); k = D ? 'fail' : 'net'; }
  wdOn = false; if (run !== S.run || S.s !== 'pv') return; app.classList.remove('paused');
  if (k === 'net' || k === 'busy'){ toast(t('tNet')); openPan('words'); } else if (k !== 'ok' && auto){ D.words.none(); toast(t('tWdNo'), 5000); openPan('paste'); }
  else { if (k !== 'ok') D.words.even(text); toast(t(k === 'ok' ? 'tWdOk' : 'tWdEven'), k === 'ok' ? 2000 : 6000); words1(true); trial(); wsDraw(); openPan('wstyle'); } playPv(at || 0); }
function lines(){ const ol = $('.lys'); ol.textContent = ''; if (!D) return; D.words.lines.forEach((l, i) => { if (l.t == null || l.t >= S.b || l.t < S.a - .5) return; const li = document.createElement('li'), q = document.createElement('input'), mv = (k, d) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', t(k)); b.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (d < 0 ? 'back' : 'next') + '"/></svg>'; b.addEventListener('click', () => { D.words.shift(i, d); if (Two.s && !ph) showPv(true); }); return b; };
  q.value = l.text; q.setAttribute('aria-label', l.text); q.autocomplete = 'off'; q.enterKeyHint = 'done'; q.addEventListener('input', () => { D.words.set(i, q.value); if (Two.s && !ph) showPv(true); }); q.addEventListener('focus', () => { pausePv(); playPv(clamp(l.t - S.a + .3, 0, S.b - S.a - .1), 0, true); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); li.append(mv('aEarly', -.15), q, mv('aLate', .15)); ol.append(li); }); }

/* ================= 5, 10 or 30 videos at once: the same part, cut as many ways. They hang on the line of « Mes snippets » ================= */
// the page shown while videos are made: its title, its line
const making = (h, l) => { $('#pMake h2').textContent = h; $('#pMake .pp').textContent = l || t('mkP'); };
// how long an export takes here, for each second of video: known once one has been made
let pace1 = 0; const mins = (n, x) => Math.max(1, Math.round(n * x / 60));
async function packPan(){ try { await door(); } catch(e){ return toast(t('tNet')); } if (S.takes.length < 2) return toast(t('pkMin'), 6000); const f = $('.fan'); f.textContent = ''; for (let i = 0; i < 5; i++){ const e = document.createElement('i'); e.style.setProperty('--k', i - 2); e.style.backgroundImage = `url("${abs(S.takes[i % S.takes.length].thumb)}")`; f.append(e); }
  $$('[data-pk]').forEach(b => { const n = +b.dataset.pk, m = $('em', b); m.textContent = pace1 ? t('paM', { m: mins(n, pace1 * (S.b - S.a)) }) : ''; m.hidden = !pace1; }); $('[data-p=pack] .cr').hidden = can('pack5'); openPan('pack'); count('pack_shown'); }
// n edits that do not look alike (the owner, 7/12): at least 3 beats out of 10 show another take than in each of the others and in the one already made, and the pace changes. By small pieces: thirty of them would hold the page still
async function variety(n, go_ = () => true){ const s0 = S.seed, p0 = S.pace, all = [p0, ...Object.keys(E.PACES).filter(p => p !== p0)], beat = S.song.beat, L = S.b - S.a, sig = () => Array.from({ length: Math.max(1, Math.round(L / beat)) }, (_, i) => (S.edit.cuts.find(c => (i + .5) * beat < c.b) || {}).k), far = (a, b) => a.filter((k, i) => k !== b[i]).length / a.length;
  const seen = [], out = []; if (S.edit) seen.push(sig()); let seed = s0, t0 = performance.now(); for (let i = 0; i < n; i++){ let best = null; for (let q = 0; q < 25; q++){ if (performance.now() - t0 > 12){ await wait(0); if (!go_()) return null; t0 = performance.now(); } S.pace = all[(i + 1) % all.length]; S.seed = seed += 13; makePlan(); const g = sig(), d = seen.length ? Math.min(...seen.map(o => far(g, o))) : 1; if (!best || d > best.d) best = { d, g, seed: S.seed, pace: S.pace }; if (d >= .3) break; }
    if (best.d > 0){ seen.push(best.g); out.push(best); } } S.seed = s0; S.pace = p0; return out; }   // (never twice the same one: a very short part may give fewer)
async function packIt(n = 10){ try { await door(); } catch(e){ return toast(t('tNet')); } if (!can('pack' + n)) return wall('pack', n); if (S.takes.length < 2) return toast(t('pkMin'), 6000);
  const run = ++S.run, s0 = S.seed, p0 = S.pace, id = uid(); closePan(true); pausePv(); S.mine = null; app.classList.remove('paused'); stopping(false); making(t('pkT', { n })); pct(0); page('pMake'); const l = [], plan = await variety(n, () => run === S.run); if (run !== S.run || !plan) return; n = plan.length; let r = null; const T0 = performance.now();
  for (let i = 0; i < n; i++){ if (S.off){ r = { ok: false, cat: 'cancel' }; break; } S.seed = plan[i].seed; S.pace = plan[i].pace; makePlan(); if (!S.fxUser) allFx(); await settle(run); if (run !== S.run) return; feed(); const f = film1(); await Lecteur.away(f.keys()); if (run !== S.run) return; if (!S.off) making(t('pkT', { n }), i ? t('pkL', { i: i + 1, n, m: mins(n - i, (performance.now() - T0) / 1000 / i) }) : t('pkP', { i: 1, n }));
    const m = snap(), c = document.createElement('canvas'), draw = f.draw, cu = f.cuts[(i * 5 + 2) % f.cuts.length], pic = Math.max(1, Math.round(((cu.a + cu.b) / 2 - S.a) * 30)); c.width = 216; m.g = sized(c, m).getContext('2d'); m.pack = id;
    f.draw = async (q, o) => { await draw(q, o); if (q === pic){ m.g.drawImage(o.g.canvas, 0, 0, c.width, c.height); D.over(m.g, S.a + q / 30, false); } };   // its picture on the line: the middle of one of its shots, never the same one
    try { if (S.plan2.fx.some(e => e.style)){ const see = setInterval(() => { if (S.off || run !== S.run) f.stop(); }, 150); try { await f.prepare(() => {}); } finally { clearInterval(see); } if (run !== S.run) return; } r = S.off ? { ok: false, cat: 'cancel' } : await D.run({ list: [f], quiet: i > 0, on: q => { if (run === S.run && !S.off) pct((i + q) / n); }, off }); } catch(e){ r = { ok: false, cat: 'other' }; } finally { f.stop(); } if (run !== S.run) return; if (!r.ok) break;
    Object.assign(m, { blob: r.blob, name: r.name.replace(/(\.\w+)$/, '-' + (i + 1) + '$1'), wm: r.wm, fresh: true, at: Date.now() + i }); l.push(m); S.made.unshift(m); await hold1(m); if (HAND) m.blob = await Garde.video(m.id).catch(() => null) || m.blob; }   // on a phone: read from its storage, not kept in memory
  if (l.length) pace1 = (performance.now() - T0) / 1000 / l.length / (S.b - S.a); S.seed = s0; S.pace = p0; S.kept = S.takes; makePlan(); fxBtns(); if (!l.length){ page(''); preview(); if (r.cat !== 'cancel') toast(t('xOff'), 7000); return; } S.pack = l.length > 1 ? l : null; lib(null); toast(S.pack ? t('pkD', { n: l.length }) + '. ' + t('pkS') + '.' : t('doT'), 5000); }
/* all of them at once: the share sheet of a phone (« Enregistrer 10 vidéos »), ten by ten (thirty in one go is more than some phones take), one compressed folder on a computer */
const LOT = 10; async function savePack(){ const l = S.pack; if (!l || savePack.on) return; savePack.on = true; const at = l.at0 || 0, n = l.length; try { const all = l.map((m, i) => new File([m.blob], 'stalak-' + String(i + 1).padStart(2, '0') + '.mp4', { type: m.blob.type || 'video/mp4' })), F = all.slice(at, at + LOT); let g = false; if (HAND && navigator.canShare && navigator.canShare({ files: F })) try { await navigator.share({ files: F }); g = true; } catch(e){ if (e && e.name === 'AbortError') return; console.warn('share', e); }
    if (g && at + LOT < n){ l.at0 = at + LOT; hang(); return toast(t('pkSn', { b: l.at0, n }), 5000); }
    if (!g){ toast(t('pkZ'), 20000); down(new File([await D.zip(all.slice(at).map(f => ({ name: f.name, blob: f })))], 'stalak-' + (n - at) + '-videos.zip', { type: 'application/zip' })); } S.pack = null; hang(); toast(t(g ? 'pkOk' : 'pkOkd', { n: g ? n : n - at }), 4000); } catch(e){ console.warn('pack', e); toast(t('xOff'), 6000); } finally { savePack.on = false; } }

/* ================= the badges =================
   the whole collection, the ones not won yet in shadow. A subscriber puts one on the videos, or none; the choice is the account's app's (stalak:badge), kept on this device.
   Everyone can look; without a subscription a tap says what Pro brings. An export that wins one says it in a card at the top, once the video is there */
let bgSee = null;
async function badges(){ try { await door(); } catch(e){ return toast(t('tNet')); } bgSee = null; bgDraw(); openPan('badge'); }
function bgDraw(){ const box = $('.bgs'), l = D.badge.all(), mine = D.badge.mine(), sub = S.sub, see = bgSee || mine; if (box.children.length !== l.length + 1){ box.textContent = ''; for (const x of [{ id: 'none' }, ...l]){ const b = document.createElement('button'); b.type = 'button'; b.dataset.bg = x.id; if (x.src){ const i = new Image(); i.alt = ''; i.src = x.src; b.append(i); } else b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M6.200 6.200l11.600 11.600"/></svg>'; box.append(b); } }
  [...box.children].forEach((b, i) => { const x = l[i - 1]; b.setAttribute('aria-pressed', sub && b.dataset.bg === mine); b.classList.toggle('see', b.dataset.bg === bgSee); b.classList.toggle('no', !!x && !x.own); b.classList.toggle('new', !!x && x.id === S.drop); if (x) b.style.setProperty('--c', x.col); b.setAttribute('aria-label', x ? t('bgA', { n: x.name, r: x.rar }) + (x.own ? '' : ', ' + t('bgAl')) : t('bg0')); });
  $('.bgn').textContent = t('bgC', { n: l.filter(x => x.own).length, t: l.length }); $('.bgn').hidden = !sub; const x = l.find(x => x.id === see); $('.bgw').textContent = !sub ? t('bgFr') : !x ? t('bgN') : x.own ? t('bgOn', { n: x.name }) : t('bgLk', { n: x.name, r: x.rar.toLowerCase() }) + ' ' + t('bgHow'); $('.bgy').hidden = sub; $('.bgr').href = S.lang === 'fr' ? '/fr/taux-de-drop' : '/drop-rates'; if (S.pan === 'badge') fitPan(); }
async function bgSet(id){ if (!S.sub) return wall('badge'); const x = D.badge.all().find(x => x.id === id); if (x && !x.own){ bgSee = id; return bgDraw(); } bgSee = null; D.badge.set(id); S.drop = null; bgDraw(); if (x && !await D.badge.ready(id)) return toast(t('bgNo'), 4000); mk0 = '-'; mark(); }
// won: { id, name, rar, col, src, kept, free }. It waits for the video to be saved (or the pack to hang on its line): the video first
let dropped = null; function drop(d){ dropped = d && (d.kept ? d.isNew : d.free) ? d : null; if (dropped && dropped.kept) S.drop = d.id; dropSay(); }
function dropSay(){ const e = $('#drp'), d = dropped; if (!d || !isOn('pOk') && !(isOn('pLib') && S.pack)) return; dropped = null; $('img', e).src = d.src; e.style.setProperty('--c', d.col); $('b', e).textContent = t(d.kept ? 'drK' : 'drF'); $('span', e).textContent = t(d.kept ? 'drS' : 'drFs', { n: d.name, r: d.rar.toLowerCase() }); e.classList.add('on'); clearTimeout(dropSay.t); dropSay.t = setTimeout(dropOff, 9000); }
function dropOff(){ clearTimeout(dropSay.t); $('#drp').classList.remove('on'); }
$('#drp').addEventListener('click', () => { dropOff(); badges(); });

/* ================= online (nuage.js) =================
   the ones of the account that are not in this browser hang on the line with the others (m.net), and what is made here goes up by itself. Nothing of it without Creator Plus */
let cloudS = { k: 'off', q: 0 }; const pcs = q => Math.floor(q * 100) + (S.lang === 'fr' ? '\u00a0%' : '%'), quiet = () => /^(count|rec|between|build)$/.test(S.s) || isOn('pMake') || app.classList.contains('bk');
setInterval(() => Nuage.hold(quiet()), 400);
function cloudSay(){ const e = $('#cld'), k = { ok: 'clOk', up: 'clUp', wait: 'clWait', late: 'clWait', net: 'clNet', full: 'clFull' }[cloudS.k]; e.classList.toggle('on', !!k); e.dataset.k = cloudS.k; if (k) $('span', e).textContent = t(k, { p: pcs(cloudS.q) }); }
Nuage.tell(s => { cloudS = s; cloudSay(); });
function cloudMe(){ const w = D && S.mode === 'real' ? D.cloud() : null, was = Nuage.on; Nuage.me(w); if (was && !Nuage.on){ S.made = S.made.filter(m => !m.net); if (isOn('pLib')) hang(); paint(); } netList(); }
async function netList(force){ if (!Nuage.on) return; let l; try { l = await Nuage.list(force); } catch(e){ return console.warn('online', e && (e.code || e.message)); } if (!Nuage.on) return; const here = new Map(S.made.filter(m => m.net).map(m => [m.id, m])), mine = new Set([...S.made.filter(m => !m.net).map(m => m.id), dr].filter(Boolean)), was = here.size;
  const n = l.filter(x => !mine.has(x.id)).map(x => { const h = here.get(x.id); if (h){ h.net = x; return h; } const m = past({ id: x.id, at: x.at, name: x.name || 'Stalak', file: x.file, wm: x.wm, dur: x.dur || 0, fmt: x.fmt || '9:16', edit: x.edit, src: x.old || x.src, draft: x.draft, poster: x.old ? x.cover || '/img/v2/home.a3d20b8291.jpg' : x.poster }); m.net = x; m.pack = x.pack; return m; });
  if (!n.length && !was) return; S.made = [...S.made.filter(m => !m.net), ...n].sort((a, b) => !!b.fresh - !!a.fresh || b.at - a.at); if (isOn('pLib')) hang(); paint(); }
// its progress is on the page itself, over the picture
const getting = (k, m) => { let n = -1; return q => { const v = Math.floor(q * 100); if (v === n || S.see !== m && !m.draft) return; n = v; toast(t(k, { p: pcs(Math.min(1, q)) }), 20000); }; };
const noNet = e => { console.warn('online', e && (e.code || e.message)); toast(t('clNo'), 5000); return null; };
async function netOld(m){ if (netOld.on) return; netOld.on = true; try { const w = await Nuage.old(m.net.p, getting('clOpen', m)); if (S.see !== m) return; unwatch(); clean(); stopSong(.2); S.song = S.came = null; S.takes = []; S.pend = w.takes; if (S.stream || app.classList.contains('cam')) camOff(); $('#toast').classList.remove('on'); go('live');
    if (w.demo) await useSong(() => fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), w.name, NEVA, null); else if (w.song) await useSong(() => Importer.song(w.song), w.name, null, w.song); else return openPan('song'); for (let i = 0; i < 600 && S.s !== 'pv'; i++){ await wait(200); if (!/^(live|build|pv)$/.test(S.s)) return; }
    if (S.s !== 'pv') return; toast(t('clOldT'), 5000); if (w.lyrics && D){ tune(); D.words.put({ mode: 'paste', lines: w.lyrics.lines }); const s = w.lyrics.style || {}; S.lst = { anim: /^(word|kara)$/.test(s.anim) ? s.anim : 'line', color: WSC.includes(s.color) ? s.color : '#ffffff', font: WSF.some(f => f[0] === s.font) ? s.font : 'tiktok' }; words1(true); trial(); } } catch(e){ noNet(e); } finally { netOld.on = false; } }
// two taps, and it is gone from here and from the account
let delT = 0; function delAsk(on){ const b = $('#pSn [data-a=sn-del]'); clearTimeout(delT); b.classList.toggle('ask', on); $('span', b).textContent = on ? t('dlQ') : ''; b.setAttribute('aria-label', t(on ? 'dlQ' : 'dlB')); if (on) delT = setTimeout(() => delAsk(false), 4000); }
async function delIt(){ const b = $('#pSn [data-a=sn-del]'), m = S.see; if (!b.classList.contains('ask')) return delAsk(true); delAsk(false); if (Nuage.on || m.net) try { await Nuage.drop(m.id, m.net && m.net.p, !!(m.net && m.net.old)); } catch(e){ console.warn('online', e && e.code); return toast(t('dlNo'), 5000); } if (!m.net) await Garde.drop(m.id); if (S.see !== m) return; if (S.mine === m){ pausePv(); S.mine = null; }
  S.made = S.made.filter(q => q !== m); if (S.pack){ S.pack = S.pack.filter(q => q !== m); if (S.pack.length < 2) S.pack = null; } unwatch(); hang(); page('pLib'); paint(); toast(t('dlOk'), 2200); }
rec.addEventListener('click', () => { actx(); const s = S.s; if (s === 'rec'){ S.cut = true; return; } if (s === 'count') return hold(); if (s === 'between'){ S.now = true; S.paused = false; return; } if (s === 'wrap') return build(); if (s === 'home') return enter(); if (s === 'ask') return askCam(); if (!S.song) return openPan('song'); if (s === 'live' && !S.stream && S.mode !== 'demo') return askCam(); session(); });
$('#phone').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b === rec) return; const d = b.dataset;
  if (d.len) return setLen(+d.len);
  if (d.look){ S.look = d.look; setLook(); if (!S.sub && proLook(d.look)) toast(t('tProLook')); return; } if (d.fmt){ S.fmt = d.fmt; setFmt(); return; }
  if (d.fx) return setFx(d.fx);
  if (d.bg) return bgSet(d.bg); if (d.anim) return wsSet({ anim: d.anim }); if (d.wc) return wsSet({ color: d.wc }); if (d.wf) return wsSet({ font: d.wf }); if (d.pk) return packIt(+d.pk); if (d.film) return pick1('film', d.film); if (d.per) return pick1('per', d.per); if (d.tier) return pick1('tier', d.tier);
  if (d.pace){ S.pace = d.pace; $$('.paces button').forEach(x => x.classList.toggle('on', x === b)); makePlan(); replan(0); return; }
  if (d.a && ACT[d.a]) ACT[d.a](b); });
// no sound button: a tap on the example turns its song on, another turns it off
function homeSound(){ if (!ex.src) return; if (HF.vid && !ex.paused && !ex.muted){ ex.muted = true; return; } ex.muted = false; HF.p = -1; ex.currentTime = HM.drop / 30 + .001; ex.play().then(() => { if (S.s !== 'home') return ex.pause(); HF.vid = true; homeShut(); cancelAnimationFrame(exRaf); homeTick(performance.now()); }, () => { ex.muted = true; }); }
// out of a panel: a tap beside it, the arrow, « back ». The question of the song is a whole screen: a tap beside the cassette does nothing (30/12: it went back to the home, and many tapped there)
function outPan(){ const p = S.pan; if (!p || p === 'wait') return; if (p === 'find') return openPan('song'); if (p === 'got'){ useSong.on = null; noCam(); return openPan('song'); }
  const need = p === 'song' && !S.song; if (need) count('song_back'); closePan(); if (need && S.s === 'live' && !S.stream && S.mode !== 'demo') go('home'); }
$('#tapv').addEventListener('click', () => { if (S.pan) return /^(song|got)$/.test(S.pan) ? null : outPan(); if (S.s === 'home') homeSound(); });
$('#card').addEventListener('click', () => { if (S.pan) return outPan(); ph && ac && ac.state === 'running' ? pausePv() : playPv(S.at || 0); });   // the sound held by the phone (a call, a page that came back by itself): the tap starts it, it does not pause
$('#uTime .tl').addEventListener('click', e => { if (!e.target.closest('b') && !(performance.now() - e.currentTarget.done < 400)) ACT['pan-cuts'](); }); for (const l of TL) slideFx(l);
{ const d = $('.duo'); let on = false, r; const at = e => { Two.free = Infinity; setX(clamp(1 - (e.clientX - r.left) / r.width, 0, 1)); sides(); }, off = () => { if (on){ on = false; Two.free = performance.now() + 2200; } };
  // a subscriber has one video there and no bar: a finger on it used to bring the free one back over it, out of step (31/12). It only starts a sound that the phone had stopped
  d.addEventListener('pointerdown', e => { if (S.sub) return; on = true; r = d.getBoundingClientRect(); try { d.setPointerCapture(e.pointerId); } catch(x){} at(e); }); d.addEventListener('pointermove', e => { if (on) at(e); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(k, off);
  d.addEventListener('pointerup', () => { if (S.sub && !(ph && ac && ac.state === 'running')) playPv(S.at || 0); });
  d.addEventListener('keydown', e => { if (S.sub) return; const s = { ArrowLeft: .1, ArrowRight: -.1 }[e.key]; if (!s) return; e.preventDefault(); Two.free = performance.now() + 4000; setX(clamp(Math.round((Two.x + s) * 10) / 10, 0, 1)); sides(); }); }
// « Mon fichier »: on an iPhone or an iPad the page's own list opens Files at once (never "audio/mp4" in it either, its kind is a video one there). The other devices take any sound
if (!IOS) $('#fSong').accept = 'audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg';
for (const i of ['#fSong', '#fSongV']) $(i).addEventListener('cancel', () => { count('home_pick_none'); if ((IOS || DROID) && !S.song && S.pan === 'song'){ finder('bl'); openPan('find'); } });   // back from the files or the videos without a song: where it hides
$$('[data-find]').forEach(b => b.addEventListener('click', () => { count('home_src_msg'); finder(b.dataset.find); fitPan(); }));
$('#fSong').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) useSong(() => Importer.song(f), songName(f), null, f); });
$('#fSongV').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) useSong(() => Importer.song(f), t('song'), null, f); });
$('#fTakes').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; if (!f.length) return; S.pend = f; if (S.s === 'home') go('live'); takeFiles(); });
document.addEventListener('visibilitychange', () => { if (document.hidden){ if (S.s === 'pv' && ph) pausePv(); if (S.s === 'rec' || S.s === 'count') hold(); else if (S.s === 'between' && !S.paused) ACT.pause(); if (cur) stopSong(); if (S.s === 'home') homeEnd(); } else { if (S.s === 'home') startEx(); if (S.s === 'ready' && !app.classList.contains('paged')) loopReady(); if (onEnd()) playPv(0, 0); else if (isOn('pOk') || isOn('pLib') && S.mine) playPv(S.at || 0, 0); if (S.stream) dead() ? lost() : cam.play().catch(() => {}); } });
const zoom = () => host.style.setProperty('--z', Math.min(1, (innerHeight - 40) / 836).toFixed(4)); zoom();
addEventListener('resize', () => { zoom(); filmSize(); filmDraw(); if (S.song) drawWave(); fitPan(); if (S.s === 'pv') setFmt(); });
if (TEST) window.MQ = { wall, unwall, variety, packIt, savePack, netList, get D(){ return D; }, get made(){ return made; }, exportIt, film1, ACT, S, HF, jump, go, page, done, saved, T, Two, PC, offers, setX, setFx, setFmt, openPan, pausePv, playPv, pos: () => ck, old: () => OLD };
addEventListener('pageshow', e => { if (e.persisted && S.s === 'home') startEx(); });
// an iPhone saving its battery lets a <video> play only once a tap has touched that very player: the first tap does it for all of them, the montage's too
addEventListener('click', () => { $$('video').forEach(v => { if (!v.src && !v.srcObject) v.load(); }); if ((HF.vid || !HF.seen) && ex.paused) homePlay(); }, { capture: true, once: true });
// the app is there: its filters, its prices and the plan of the person join this page
V2.ready = () => { door().catch(e => console.warn('door', e)); };
// a French phone on the English home: nobody is sent anywhere on a guess (01/11), a small link says that the other language exists
if (S.lang === 'en' && /^fr\b/i.test((navigator.languages || [])[0] || navigator.language || '')){ let k = null; try { k = localStorage.getItem('stalak:lang'); } catch(e){} $('#frl').hidden = !!k; }
words(); fresh(ex); const home0 = () => { homeLoad().catch(() => wait(1500).then(homeLoad)).catch(() => {}); };
{ const [id, n, e] = tab(), by = V2.back === 1 && S.mode === 'real'; if (!by){ app.classList.remove('bk'); page(''); go('home'); count('home_view'); home0(); }
  Garde.list().then(l => { const x = id && S.mode === 'real' && l.find(m => m.id === id && m.draft && m.src && Date.now() - m.at < 6 * 36e5); S.made.push(...l.filter(m => m !== x).map(past)); if (!x) tab(null);
    if (by && x && +n < 2) return back1(x).then(home0); if (by){ app.classList.remove('bk'); page(''); go('home'); count('home_view'); home0(); } if (!x) return l.length && paint(); S.made.unshift(past(x)); paint(); if (+n > 1 || S.s !== 'home' || S.pan || app.classList.contains('paged')) return;
    S.dr = x; $('#bkP').textContent = t('bkP', { n: x.name, x: x.from.takes.length }); openPan('back'); }); }
filmSet(); const pel = filmLoad().catch(() => {}), up = () => requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('cold')));
Promise.all($$('#raft img').map(i => i.decode().catch(() => {}))).then(() => Promise.race([pel, wait(250)])).then(up); pel.then(() => $$('img[data-src]').forEach(i => { i.src = i.dataset.src; }));
if (document.fonts) document.fonts.load('850 11.5px "DM Sans"').then(filmDraw, () => {});
if (V2.got) V2.ready();
if (/^#(galerie|gallery)$/i.test(location.hash) && V2.back !== 1){ history.replaceState(history.state, '', location.pathname + location.search); setTimeout(() => { if (S.s === 'home' && !S.pan) ACT.menu(); }, 600); }
// gone before the app was there to count: the visit is counted all the same, as the app does it
addEventListener('pagehide', () => { if (D || TEST || !later.length) return; for (const [name] of later.splice(0)) try { fetch('/api/event', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, vid: V2.vid, av: CFG.v }) }); } catch(e){} });
$('#go').removeEventListener('click', V2.early);
if (TEST && QS.get('s')) jump(QS.get('s'));
else if ((V2.tapped || V2.on) && V2.back !== 1){ if (V2.on) count('home_in'); ACT.start(); }   // touched before the script was there, or in the browser of an app (« outside »)
else if (V2.tapAcc && V2.back !== 1) ACT.acc0();
// a camera already allowed on a past visit: straight to it, no question asked
else if (S.mode === 'real' && navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'camera' }).then(p => { if (p.state === 'granted' && S.s === 'home') S.granted = true; }).catch(() => {});
})();

/* cookies.js */
/* the cookie notice (src/consent.js: the same words and the same two buttons as on every page of the site). On a computer it stands beside the phone (dehors.css).
   On a phone it never comes over the first page, over a button, nor while filming or editing: it is a card in the free part of a calm page, out of sight the rest of the time. First in the sky
   above the cassette, from the first tap (30/12, the owner: early, the recordings of Clarity need it): the cassette makes itself smaller to leave the room, and grows back once answered. Not
   answered there: again on « Ta vidéo se prépare ». « Gérer les cookies » (data-ck) was tapped: at its usual place, at once */
(() => {
  const h = document.documentElement, app = V2.root.getElementById('app'), K7 = V2.root.getElementById('k7'), wide = matchMedia('(min-width:1000px) and (min-height:560px)');
  const box = () => document.querySelector('body>.st-cc'), at = s => V2.root.querySelector(s).getBoundingClientRect(), page = () => V2.root.querySelector('.page.on');
  const calm = () => { if (V2.host.inert || app.classList.contains('bk')) return ''; const p = page(); return p ? (p.id === 'pMake' ? 'make' : '') : app.dataset.p === 'song' ? 'song' : ''; };
  const show = on => { h.classList.toggle('v2cc', on); V2.host.classList.toggle('ck', on); }; let t = 0;
  // the free part: from the back arrow to the title over the cassette (--kc: how much smaller the cassette is, from its foot; the title comes down with it), or the place of the mascot
  function room(k){
    const n = box().offsetHeight + 4; if (k === 'make'){ const y0 = at('#tL').top, y1 = at('#pMake h2').top - 16; return y1 - y0 < n ? null : (y0 + y1 - n) / 2; }
    const y0 = at('#tL').bottom + 8, c = V2.root.getElementById('cas').offsetHeight, lack = n + 12 - (K7.getBoundingClientRect().top + V2.root.getElementById('tSong').offsetTop - y0), q = c ? 1 - Math.max(0, lack) / c : 0;
    if (q < .45){ K7.style.removeProperty('--kc'); return null; } K7.style.setProperty('--kc', q.toFixed(3)); return y0;
  }
  function put(){ const k = calm(), y = box() && k && !wide.matches ? room(k) : null; if (y == null) return show(false); box().style.setProperty('--cct', Math.round(y) + 'px'); show(true); }
  function look(){ clearTimeout(t); const b = box(), k = b && !wide.matches ? calm() : ''; const y = k === 'song' ? room(k) : K7.style.removeProperty('--kc') && null; V2.host.classList.toggle('ckw', k === 'song' && y != null);   // at once, so that the cassette comes at the right size
    if (!b){ h.classList.remove('v2ck'); return show(false); } if (!k) show(false); else t = setTimeout(put, 520); }   // 520 ms: the page is in place
  window.__stalakCcNow = 1;   // it is this file that waits for the right moment
  new MutationObserver(look).observe(document.body, { childList: true });
  { const o = new MutationObserver(look); o.observe(app, { attributes: true, attributeFilter: ['class', 'data-p', 'data-s'] }); o.observe(V2.host, { attributes: true, attributeFilter: ['inert'] }); }
  addEventListener('resize', look); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ck]')){ h.classList.add('v2ck'); setTimeout(look, 1500); } }, true);
})();

/* compte.js */
/* ---------- the pages of the account over the V2: what the sheet compte.css cannot do alone ----------
   The mascot who holds up a pass above « Crée ton compte », and the e-mail kept folded under Google: one tap for most people, the fields for the others.
   Then (31/12, the owner: « refaire les pages quand on prend l'abonnement et la configuration du compte ») that pass is the person's own: it comes down with their photo and
   their plan when they subscribe (V2.merci, called by ptOpen: porte.py), and it is the head of « Ton compte ». Every field and button of the V1 keeps its id and its work: they are moved, not rewritten. */
(() => {
  const $ = s => document.querySelector(s);
  function dress() {
    const box = $('#apLogin'), card = box && box.querySelector('.ap-auth'), form = $('#apStepForm'), soc = $('#apSocial'); if (!card || !form || !soc || box.querySelector('.v2m')) return;
    const m = new Image(560, 637); m.className = 'v2m'; m.alt = ''; m.decoding = 'async'; m.src = '/img/v2/m-passe.3db873eae7.webp'; card.before(m);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'linkbtn v2mail'; soc.after(b);
    const say = () => { b.textContent = document.documentElement.lang === 'en' ? 'Use my e-mail instead' : 'Plutôt avec mon e-mail'; }; say(); new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', () => { form.classList.add('v2open'); const f = [...form.querySelectorAll('form')].find(x => !x.hidden), i = f && f.querySelector('input'); if (i) i.focus(); });
    // folded again each time the page is opened anew, unless an address is already there
    new MutationObserver(() => { if ($('#acctPage').hidden && !$('#apInMail').value && !$('#apUpMail').value) form.classList.remove('v2open'); }).observe($('#acctPage'), { attributes: true, attributeFilter: ['hidden'] });
  }
  /* ---------- the pass ---------- */
  const fr = () => document.documentElement.lang !== 'en', el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ICO = { nowm: '<path d="M4 7h10a3 3 0 0 1 3 3v7M7 4v10a3 3 0 0 0 3 3h10"/><path d="M4 20 20 4"/>', fx: '<path d="M13 2 5 13.500h6L10 22l9-12.500h-6.500z"/>', look: '<circle cx="9" cy="9" r="5.500"/><circle cx="15" cy="15" r="5.500"/>', words: '<path d="M4 6h16M4 12h11M4 18h7"/><path d="m16 17 2 2 3.500-4"/>',
    ten: '<rect x="8" y="3" width="12" height="15" rx="2.500"/><path d="M4 7v11.500A2.500 2.500 0 0 0 6.500 21H15"/><path d="m12.500 8 4 2.500-4 2.500z"/>', human: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/><path d="M8.500 10.500h7"/>',
    cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.500-9 6 6 0 0 1 11.500 1.200 4 4 0 0 1-.500 7.800z"/>', star: '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>', mail: '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="m4 7.500 8 6 8-6"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', pen: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="m14 6.500 3.500 3.500"/>' };
  const ico = (k, c) => { const i = el('i', 'v2i'); i.setAttribute('aria-hidden', 'true'); if (c) i.style.setProperty('--c', c); i.innerHTML = '<svg viewBox="0 0 24 24">' + ICO[k] + '</svg>'; return i; };
  const planName = p => p === 'free' ? (fr() ? 'Gratuit' : 'Free') : p === 'creator' ? 'Creator Plus' : 'Pro';
  const long = n => [...n].length > 14 ? ' long' : '';

  /* ---------- « Bienvenue » : a plan has just been taken ---------- */
  // only what the V2 really does (what the closed version had is not promised here): [icon, colour, title, line]
  const GOT = {
    pro: { fr: [['nowm', '#a8efc4', 'Plus de filigrane', 'Ou un de tes badges, si tu veux.'], ['fx', '#ffe58a', 'Tous les effets', 'Posés tout seuls, sur le rythme.'], ['look', '#d9c2ff', 'Tous les filtres', 'À essayer sur ton montage.'], ['words', '#ffb9b9', 'Paroles mot par mot', 'Écrites toutes seules, avec le karaoké.']],
      en: [['nowm', '#a8efc4', 'No more watermark', 'Or one of your badges, if you like.'], ['fx', '#ffe58a', 'Every effect', 'Added for you, on the beat.'], ['look', '#d9c2ff', 'Every filter', 'Try them on your edit.'], ['words', '#ffb9b9', 'Word-by-word lyrics', 'Written for you, with karaoke.']] },
    creator: { fr: [['ten', '#bfe3ff', '5 à 30 vidéos d’un coup', 'Toutes différentes, avec tes prises.'], ['cloud', '#cfe0ff', 'Sauvegarde en ligne', 'Tes vidéos sur tous tes appareils.'], ['nowm', '#a8efc4', 'Plus de filigrane', 'Ou un de tes badges, si tu veux.'], ['fx', '#ffe58a', 'Tous les effets et filtres', 'Posés sur le rythme.'], ['words', '#ffb9b9', 'Paroles mot par mot', 'Écrites toutes seules, avec le karaoké.'], ['human', '#d9c2ff', 'Parler à un humain', 'Une réponse sous 24 h.']],
      en: [['ten', '#bfe3ff', '5 to 30 videos at once', 'All different, from your takes.'], ['cloud', '#cfe0ff', 'Online saving', 'Your videos on all your devices.'], ['nowm', '#a8efc4', 'No more watermark', 'Or one of your badges, if you like.'], ['fx', '#ffe58a', 'Every effect and filter', 'Added on the beat.'], ['words', '#ffb9b9', 'Word-by-word lyrics', 'Written for you, with karaoke.'], ['human', '#d9c2ff', 'Talk to a human', 'An answer within 24 hours.']] } };
  V2.merci = o => { const box = $('#proThx'), F = fr(), p = o.plan === 'creator' ? 'creator' : 'pro', old = box.querySelector('.v2pro'); if (old) old.remove(); $('#ptHello').hidden = $('#ptCard').hidden = true;
    const w = el('div', 'v2pro'), hang = el('div', 'pz'), b = el('div', 'v2bd up'), av = el('span', 'ap-av'); o.av(av); b.append(el('i', 'sl'), el('small', 'st', 'STALAK'), av, el('b', 'nm' + long(o.name), o.name), el('span', 'pl ' + p, planName(p))); hang.append(el('i', 'ln'), b);
    const h = el('h2', '', (F ? 'Bienvenue dans ' : 'Welcome to ') + planName(p)); h.id = 'v2ptT'; box.setAttribute('aria-labelledby', 'v2ptT');
    const l = el('ul'); GOT[p][F ? 'fr' : 'en'].forEach(([k, c, t1, t2], i) => { const li = el('li'), s = el('span'); li.style.setProperty('--i', i); s.append(el('b', '', t1), el('small', '', t2)); li.append(ico(k, c), s); l.append(li); });
    // from the home the button films at once; anywhere else the person goes back to what they were doing
    const home = V2.root.getElementById('app').dataset.s === 'home' && !V2.root.querySelector('.page.on') && $('#acctPage').hidden, go = el('button', 'btn primary', home ? (F ? 'Filmer mon snippet' : 'Film my snippet') : F ? 'C’est parti' : 'Let’s go'); go.type = 'button';
    go.addEventListener('click', () => { o.close(); if (home) V2.root.getElementById('go').click(); }); const f = el('div', 'v2go'); f.append(go); w.append(hang, h, l, f); box.append(w); box.scrollTop = 0; };

  /* ---------- « Ton compte » : the pass, then one list ---------- */
  function account() {
    const box = $('#apAccount'), f = $('#apNameF'), av = box && box.querySelector('.ap-avwrap'); if (!av || box.querySelector('.v2bd')) return;
    const D = window.StalakV2, prof = av.closest('.ap-card'), sec = $('#apMailV').closest('.ap-card'), sub = $('#apSub').closest('.ap-card');
    const b = el('div', 'v2bd'), tx = el('div', 'tx'), nm = el('b', 'nm'), pl = el('span', 'pl'), ed = el('button', 'ed'); ed.type = 'button'; ed.append(ico('pen')); ed.setAttribute('aria-expanded', 'false'); ed.setAttribute('aria-controls', 'apNameF');
    tx.append(el('small', 'st', 'STALAK'), nm, pl); b.append(el('i', 'sl'), av, tx, ed); prof.before(b); prof.classList.add('v2name'); prof.hidden = true;
    const open = on => { prof.hidden = !on; ed.setAttribute('aria-expanded', String(on)); if (on) $('#apName').focus({ preventScroll: true }); };
    ed.addEventListener('click', () => open(prof.hidden));
    // the plan is the first line of the list
    const row = el('div', 'ap-line v2sub'), k = sub.querySelector('h3'), v = el('span', 'ap-v'), go = $('#apSubGo'); k.className = 'ap-k'; go.className = 'btn'; row.append(ico('star', '#ffe58a'), k, v, go); sec.querySelector('h3').after(row); sub.classList.add('v2off'); sec.classList.add('v2rows');
    $('#apMailV').parentNode.prepend(ico('mail', '#bfe3ff')); $('#apPwV').parentNode.prepend(ico('lock', '#d9c2ff')); $('#apLinked').prepend(ico('link', '#a8efc4'));
    box.querySelector('.ap-galcard').classList.add('v2off'); box.querySelector('.langsw').closest('.ap-card').classList.add('v2off');   // the language is one page before, in « Mon compte »; the projects online: porte.py
    // the badges (31/12, the owner: « faut que tu le remettes »): all of them, the won ones in colour; the choice itself opens in the V2 (D.badges)
    const bc = el('div', 'ap-card v2bdg'), bh = el('h3'), bn = el('span', 'n'), bl = el('ul'), bp = el('p'), bb = el('button', 'btn'); bb.type = 'button'; bc.append(bh, bn, bb, bl, bp); sec.after(bc); bb.addEventListener('click', () => D.badges());
    const badges = () => { const F = fr(), { cur, all } = D.allBadges(), n = all.filter(x => x.own).length, on = all.find(x => x.id === cur), w = all.filter(x => x.until && !x.own).sort((x, y) => x.until - y.until)[0]; bc.hidden = !all.length;
      bh.textContent = F ? 'Tes badges' : 'Your badges'; bn.textContent = n + (F ? ' sur ' : ' of ') + all.length; bb.textContent = F ? 'Choisir' : 'Choose'; bb.hidden = !D.paid || !D.badges;
      bl.replaceChildren(...all.map(x => { const li = el('li', (x.own ? 'own' : x.until ? 'wait' : '') + (x === on ? ' cur' : '')), im = new Image(); im.loading = 'lazy'; im.alt = x.name + ', ' + x.rar + (x.own ? '' : F ? ', pas encore gagné' : ', not won yet'); im.src = x.src; li.style.setProperty('--c', x.col); li.append(im); return li; }));
      const h = w ? Math.max(1, Math.round((w.until - Date.now()) / 36e5)) : 0;
      bp.textContent = D.paid ? (on ? (F ? 'Sur tes vidéos : ' : 'On your videos: ') + on.name : F ? 'Sur tes vidéos : aucun' : 'On your videos: none') + (F ? '. Les autres se gagnent en exportant.' : '. Win the others by exporting.')
        : w ? (F ? '« ' + w.name + ' » t’attend encore ' + h + ' h : passe Pro pour le garder.' : '“' + w.name + '” waits ' + h + ' more h: go Pro to keep it.') : F ? 'Un export sur trois en fait tomber un. Avec Pro, tu les gardes.' : 'One export in three drops one. With Pro, you keep them.'; };
    let name = null; const draw = () => { if (D.user) badges(); const u = D.user, p = D.plan(); if (!u) return; const n = u.displayName || u.email.split('@')[0]; if (name !== null && name !== n) open(false); name = n;
      nm.textContent = n; nm.className = 'nm' + long(n); pl.textContent = planName(p); pl.className = 'pl ' + p; box.classList.toggle('free', !D.paid); box.classList.toggle('nopw', !u.hasPassword); ed.setAttribute('aria-label', fr() ? 'Changer mon pseudo ou ma photo' : 'Change my name or photo');
      // « Stalak Pro · renouvellement le 26 janvier · » : the pass already says the plan
      let x = $('#apSubT').textContent.replace(/\s*·\s*$/, ''); const y = x.replace(/^Stalak [^·]+·\s*/, ''); x = y || x; v.textContent = x.charAt(0).toUpperCase() + x.slice(1); };
    D.change(draw); new MutationObserver(draw).observe($('#apSubT'), { childList: true, characterData: true, subtree: true }); f.addEventListener('submit', () => { setTimeout(draw, 700); }); new MutationObserver(() => { if (box.hidden) open(false); else draw(); }).observe(box, { attributes: true, attributeFilter: ['hidden'] }); draw();
  }
  const all = () => { dress(); account(); }, was = V2.ready; V2.ready = () => { if (was) was(); all(); }; if (V2.got) all();
})();

/* nuage-essai.js */
/* Only in the page of a branch's test address (STALAK_ABONNE=1, fabrique.py), with ?abonne: nobody can sign in there, so the online space is made up in this browser (nothing leaves it) */
if (/^(localhost|127\.0\.0\.1)$|^claude-[\w-]+\.stalak-site\.pages\.dev$/.test(location.hostname) && /[?&]abonne\b/.test(location.search)) (() => {
let db; const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('stalak-nuage-essai', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
const tx = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); }, get = k => tx('readonly', s => s.get(k)), put = (k, v) => tx('readwrite', s => s.put(v, k)), del = k => tx('readwrite', s => s.delete(k)), wait = ms => new Promise(r => setTimeout(r, ms)), copy = o => JSON.parse(JSON.stringify(o));
const all = async () => { const k = (await tx('readonly', s => s.getAllKeys())).filter(k => k.startsWith('p:')); return Promise.all(k.map(get)); };
const faux = { id: 'essai',
  projects: { listAll: async () => ({ projects: (await all()).map(p => ({ id: p.id, name: p.name, updatedAt: p.at, coverUrl: null })).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) }), get: async id => { const p = await get('p:' + id); if (!p) throw Object.assign(new Error('x'), { code: 'not_found' }); return { id, name: p.name, state: copy(p.state), files: [], updatedAt: p.at }; },
    save: async (id, name, state) => { const o = await get('p:' + id); await put('p:' + id, { id, name: name || o && o.name || '', state: copy(state), at: new Date().toISOString() }); return { ok: true }; }, remove: id => del('p:' + id) },
  files: { upload: async (p, f, id, o) => { if (!await get('f:' + p + id)){ for (let i = 1; i < 8; i++){ await wait(160); if (o.signal && o.signal.aborted) throw Object.assign(new Error('aborted'), { code: 'aborted' }); o.onProgress(f.size * i / 8); } await put('f:' + p + id, await f.arrayBuffer()); } o.onProgress(f.size); },
    download: async (p, f, o) => { for (let i = 1; i < 6; i++){ await wait(120); o.onProgress(f.size * i / 6); } const b = await get('f:' + p + f.id); if (!b) throw new Error('gone'); return new File([b], f.name, { type: f.type }); } } };
const me = Nuage.me; Nuage.me = who => me(who || faux);
})();
