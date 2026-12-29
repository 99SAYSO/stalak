/* « Mes snippets »: the videos made here stay in this browser (nothing is sent), found again at the next visit. The last ones also keep what they were made of (the song,
   the takes, the edit), so that the edit can be changed later. Kept as plain bytes: some phones refuse to keep a file object. Whatever cannot be kept is simply not there */
window.Garde = (() => {
'use strict';
const MAX = 12, SRC = 3, HEAVY = 160e6; let db = null;
const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('stalak-v2', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'id' }); q.result.createObjectStore('file'); };
  q.onsuccess = () => { const d = q.result; d.onversionchange = () => { d.close(); db = null; }; d.onclose = () => { db = null; }; ok(d); }; q.onerror = q.onblocked = () => no(q.error || new Error('blocked')); }).catch(e => { db = null; throw e; }));
const tx = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(['meta', 'file'], mode); let r = null; t.oncomplete = () => ok(r ? r.result : undefined); t.onabort = t.onerror = () => no(t.error || new Error('not kept')); r = f(t.objectStore('meta'), t.objectStore('file')) || null; }); };
const list = async () => ((await tx('readonly', m => m.getAll())) || []).sort((a, b) => b.at - a.at);
const drop = id => tx('readwrite', (m, f) => { m.delete(id); f.delete(id); f.delete(id + ':src'); });
const lighten = async id => { const m = (await list()).find(x => x.id === id); await tx('readwrite', (s, f) => { f.delete(id + ':src'); if (m){ m.src = false; s.put(m); } }); };
// room is made by letting go of the oldest: what they were made of first, then the videos themselves
async function room(){ const l = await list(), old = l.filter(x => x.src).pop(); if (old){ await lighten(old.id); return true; } if (l.length > 1){ await drop(l[l.length - 1].id); return true; } return false; }
async function put(f){ for (let i = 0; ; i++){ try { await tx('readwrite', f); return true; } catch(e){ if (i > 6 || !/quota/i.test((e && e.name || '') + (e && e.message || '')) || !(await room())) throw e; } } }
/* meta: { id, at, name, dur, fmt, wm, poster (an image as text), edit }. src(): what it is made of, { song: { name, type, blob }, takes: [{ …, blob }] }, or null */
async function keep(meta, blob, src){
  try { const data = await blob.arrayBuffer(), m = Object.assign({}, meta, { type: blob.type || 'video/mp4', size: data.byteLength, src: false }); await put((s, f) => { s.put(m); f.put(data, m.id); });
    const w = src && src(); if (w && w.song && w.song.blob && w.takes.every(k => k.blob) && w.takes.reduce((n, k) => n + k.blob.size, w.song.blob.size) < HEAVY){
      const raw = async o => { const c = Object.assign({}, o, { data: await o.blob.arrayBuffer(), type: o.blob.type }); delete c.blob; return c; }, song = await raw(w.song), takes = []; for (const k of w.takes) takes.push(await raw(k));
      await put((s, f) => { f.put({ song, takes }, m.id + ':src'); s.put(Object.assign(m, { src: true })); }); }
    const l = await list(); for (const x of l.slice(MAX)) await drop(x.id); for (const x of l.slice(0, MAX).filter(x => x.src).slice(SRC)) await lighten(x.id); return m; }
  catch(e){ console.warn('not kept', e && (e.name + ' ' + e.message)); return null; } }
const video = async (id, type) => { const b = await tx('readonly', (m, f) => f.get(id)); return b ? new Blob([b], { type: type || 'video/mp4' }) : null; };
const source = async id => { const w = await tx('readonly', (m, f) => f.get(id + ':src')); if (!w) return null; const back = o => { const c = Object.assign({}, o, { blob: new Blob([o.data], { type: o.type }) }); delete c.data; return c; }; return { song: back(w.song), takes: w.takes.map(back) }; };
return { list: () => list().catch(() => []), keep, video, source, drop: id => drop(id).catch(() => {}) };
})();
