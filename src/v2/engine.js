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
