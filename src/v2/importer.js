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
