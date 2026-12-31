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
