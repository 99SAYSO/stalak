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
return { song, find, SURE };
})();
