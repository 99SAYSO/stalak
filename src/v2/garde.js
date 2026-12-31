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
