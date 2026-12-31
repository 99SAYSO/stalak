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
