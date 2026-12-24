// « Forty minutes », vidéo explicative n° 1. film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { boite, union, melange, contour, dessine } from '../../tools/mascotte3d/forme.js';
import { clamp, lerp, inv, doux, sortie, entree, elan, suite, etape, applique } from '../../tools/mascotte3d/jeu.js';

const W = 1080, H = 1920, TAU = Math.PI * 2;
const C = { encre: '#0a0d14', bleu: '#1f6fd6', nuit: '#0e3f8f', glace: '#d6ecff', blanc: '#ffffff', jaune: '#ffd23f', rose: '#ff7eb6', ciel: '#5fd0ff', rouge: '#ff4a61', vert: '#22d98b' };
const COUL = [C.jaune, C.rose, C.ciel]; // une couleur par prise, comme sur l'écran de l'igloo
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export async function creerFilm({ T, onde, base = '' }) {
  const gl = toile(W, H), sc = await creerScene(gl, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }); sc.taille(W, H);
  const cal = toile(W, H), x = cal.getContext('2d'), tex = new THREE.CanvasTexture(cal); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const fin = toile(W, H), y = fin.getContext('2d', { willReadFrequently: false });

  /* ---------- repères de temps : début de chaque mot ---------- */
  const w = (l, i) => T.lignes[l].mots[i][1], fMot = (l, i) => T.lignes[l].mots[i][2], TC = T.tc, FIN = T.fin, TEMPS = T.mesure / 4, SON = 8 * T.mesure;
  const tB = w(2, 0) - .14, tB2 = w(2, 7) - .16, tC = w(3, 0) - .16, tD = w(4, 0) - .16, tE = w(5, 0) - .16, tF = TC, tG = TC + 4 * T.mesure, tH = w(7, 0) - .12;
  const plans = [['A', -9, tB, 1], ['B', tB, tB2, -1], ['M', tB2, tC, 1], ['C', tC, tD, -1], ['D', tD, tE, 1], ['E', tE, tF, -1], ['F', tF, tG, 1], ['G', tG, tH, -1]];
  const musique = t => (((t - TC) % SON) + SON) % SON; // où en est la chanson
  const voix = t => { const f = clamp(t * 30, 0, T.voix.length - 1), i = Math.floor(f); return lerp(T.voix[i], T.voix[Math.min(i + 1, T.voix.length - 1)], f - i); };
  const pouls = t => Math.exp(-(((t - TC) % TEMPS) + TEMPS) % TEMPS * 9); // 1 sur chaque temps, puis retombe

  /* ---------- images des prises ---------- */
  const cache = new Map(); let manque = [];
  const im = (d, k) => { const u = `${base}frames/${d}/${String(k + 1).padStart(4, '0')}.jpg`; const v = cache.get(u); if (!v) { manque.push(u); return null; } return v; };
  const charge = async () => { const l = [...new Set(manque)]; manque = []; await Promise.all(l.map(async u => cache.set(u, await createImageBitmap(await (await fetch(u)).blob())))); if (cache.size > 260) for (const k of [...cache.keys()].slice(0, cache.size - 200)) { cache.get(k)?.close?.(); cache.delete(k); } return l.length; };
  const prise = (n, s) => { if (n === 0) { const p = 85, k = Math.floor(s * 30) % (2 * p); return im('t1', clamp(k < p ? k : 2 * p - k, 0, 85)); } return im('t' + (n + 1), clamp(Math.floor(s * 30), 0, 366)); };
  const montage = s => im('ed', clamp(Math.floor(s * 30 + .56), 0, 196));
  const logo = await createImageBitmap(await (await fetch(base + 'logo.png')).blob());
  await Promise.all(['Lilita One', 'DM Sans'].map(f => document.fonts.load(`800 80px "${f}"`)));

  /* ---------- outils de dessin ---------- */
  const place = (c, i, X, Y, L, Ht, cy = .5) => { if (!i) return; const s = Math.max(L / i.width, Ht / i.height), a = L / s, b = Ht / s; c.drawImage(i, (i.width - a) / 2, (i.height - b) * cy, a, b, X, Y, L, Ht); };
  const rond = (c, X, Y, L, Ht, r) => { c.beginPath(); c.roundRect(X, Y, L, Ht, r); };
  const ondes = (c, X, Y, L, Ht, s0, duree, n, coul, trait = 0) => { // la vraie onde de la chanson
    const e = L / n; for (let i = 0; i < n; i++) { const s = (((s0 + i / n * duree) % SON) + SON) % SON, k = Math.floor(s * 100), a = Math.max(onde[k] ?? 0, onde[k + 1] ?? 0, onde[k + 2] ?? 0), h = 10 + (Ht - 10) * a ** 1.5; c.fillStyle = typeof coul === 'function' ? coul(i / n) : coul; rond(c, X + i * e + e * .16, Y - h / 2, e * .68, h, e * .3); c.fill(); if (trait) { c.lineWidth = trait; c.strokeStyle = C.encre; c.stroke(); } }
  };
  function texte(c, s, X, Y, corps, { coul = C.blanc, trait = .19, ombre = .075, police = 'Lilita One', ech = 1, rot = 0, alpha = 1, aligne = 'center' } = {}) {
    if (alpha <= 0 || ech <= 0) return; c.save(); c.translate(X, Y); c.rotate(rot); c.scale(ech, ech); c.globalAlpha = alpha; c.font = `800 ${corps}px "${police}"`; c.textAlign = aligne; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (trait) { c.strokeStyle = c.fillStyle = C.encre; c.lineWidth = corps * trait; c.strokeText(s, 0, 0); if (ombre) { c.strokeText(s, 0, corps * ombre); c.fillText(s, 0, corps * ombre); } } c.fillStyle = coul; c.fillText(s, 0, 0); c.restore();
  }
  const glace = c => { const g = c.createLinearGradient(0, 380, 0, 900); g.addColorStop(0, '#f2faff'); g.addColorStop(.5, '#bfe2ff'); g.addColorStop(1, '#86c2f7'); return g; };
  const reflets = (c, t, X = 540, a = .5) => { c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; const d = ((t * 210) % 1500) - 750; for (const [o, l] of [[0, 52], [86, 20]]) { c.beginPath(); c.moveTo(X + d + o, 300); c.lineTo(X + d + o + l, 300); c.lineTo(X + d + o + l - 230, 1100); c.lineTo(X + d + o - 230, 1100); c.fill(); } c.restore(); };
  const levres = (c, X, Y, o, k = 1) => { // des lèvres de dessin animé, ouvertes de 0 à 1
    c.save(); c.translate(X, Y); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = C.encre; const h = 5 + 30 * o;
    c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-34, -20 - h, -14, -30 - h, 0, -17 - h); c.bezierCurveTo(14, -30 - h, 34, -20 - h, 50, 0); c.bezierCurveTo(30, 26 + h, -30, 26 + h, -50, 0); c.closePath(); c.fillStyle = '#ff5c97'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-16, -h, 16, -h, 34, 0); c.bezierCurveTo(16, h * 1.15, -16, h * 1.15, -34, 0); c.closePath(); c.fillStyle = '#2a0d18'; c.fill(); if (o > .15) { c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-24, -h, 48, h * .5); c.restore(); } c.lineWidth = 6; c.stroke(); c.restore();
  };

  /* ---------- la forme : ce qu'elle est à chaque moment ---------- */
  const YB = 632; // hauteur du bloc de glace
  // 1. L'horloge. L'aiguille arrive sur midi pile quand la voix dit « forty », puis avance de 40 minutes.
  const t40 = w(1, 2), aig = t => t < t40 ? TAU * 1.9 * (t - t40) : TAU * (2 / 3) * sortie(inv(t, t40, t40 + .75)) + .05 * Math.sin(t * 60) * Math.exp(-(t - t40 - .5) * 3) * (t > t40 + .5 ? 1 : 0);
  const horloge = { f: t => boite(540, 610, 460 + 14 * pouls(t), 460 + 14 * pouls(t), 240), face: () => C.blanc, tranche: C.bleu, dedans(c, t) {
    c.save(); c.translate(540, 610); const s = t < t40 ? 0 : TAU * (2 / 3) * sortie(inv(t, t40, t40 + .75));
    c.fillStyle = '#eaf5ff'; c.fillRect(-300, -300, 600, 600); if (s > 0) { c.fillStyle = C.jaune; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 300, -Math.PI / 2, -Math.PI / 2 + s); c.fill(); }
    c.lineWidth = 40; c.strokeStyle = C.bleu; c.beginPath(); c.arc(0, 0, 226, 0, 7); c.stroke(); c.lineCap = 'round'; c.strokeStyle = C.encre;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = i % 3 ? 9 : 17; c.beginPath(); c.moveTo(Math.sin(a) * 186, -Math.cos(a) * 186); c.lineTo(Math.sin(a) * (i % 3 ? 170 : 154), -Math.cos(a) * (i % 3 ? 170 : 154)); c.stroke(); }
    const main = (a, l, e, al = 1) => { c.globalAlpha = al; c.lineWidth = e; c.beginPath(); c.moveTo(-Math.sin(a) * 24, Math.cos(a) * 24); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); };
    const v = aig(t) - aig(t - 1 / 30); for (let k = 5; k > 0; k--) if (v > .15) main(aig(t) - v * k * .28, 142, 20, .1); main(aig(t) / 12 + .9, 88, 25); main(aig(t), 142, 20); c.globalAlpha = 1; c.fillStyle = C.rouge; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); c.lineWidth = 9; c.stroke(); c.restore();
  } };
  // 2. Le bloc de glace : on cale, on cherche le temps, on coupe, raté, on recommence.
  const cale = w(2, 0), tMain = w(2, 4), cut = w(2, 7), rate = w(2, 8), encore = w(2, 10), coupes = [encore + .3, encore + .62];
  const decale = t => { const l = [[-9, 170], [cale + .12, -95], [cale + .42, 62], [cale + .68, -34], [cale + .9, 14]]; let v = 170; for (const [a, b] of l) v = lerp(v, b, sortie(inv(t, a, a + .2))); return v; };
  const ecart = t => { const o = (a, d) => sortie(inv(t, a, a + .09)) * (1 - doux(inv(t, a + d, a + d + .12))); let e = sortie(inv(t, cut, cut + .1)) * (1 - doux(inv(t, encore, encore + .18))); for (const c of coupes) e = Math.max(e, .7 * o(c, .13)); return e; };
  const morceaux = t => { const e = ecart(t), d = decale(t), r = sortie(inv(t, rate, rate + .12)) * (1 - doux(inv(t, encore, encore + .18))), tr = t > rate && t < encore ? 5 * Math.sin(t * 75) * Math.exp(-(t - rate) * 5) : 0; return [{ x: 540 - 205 + d - 34 * e + tr, y: YB - 6 * e - 14 * r, a: -.045 * e - .03 * r }, { x: 540 + 205 + d + 34 * e + tr, y: YB + 6 * e + 44 * r, a: .05 * e + .07 * r }]; };
  const fil = [0, 26, 52, 78, 104, 130];
  const bloc = { f: t => { const [a, b] = morceaux(t), e = ecart(t), L = lerp(430, 410, Math.min(1, e * 3)); const k = Math.max(0, 1 - e * 6) * 30; return union(k, boite(a.x, a.y, L, 290, 44, a.a), boite(b.x, b.y, L, 290, 44, b.a), ...[-160, -60, 95].map((o, i) => boite(a.x + o, a.y + 150, 34, 70 + 26 * (i % 2), 17, a.a)), ...[-120, 10, 140].map((o, i) => boite(b.x + o, b.y + 150, 34, 64 + 30 * ((i + 1) % 2), 17, b.a))); }, face: glace, tranche: '#4d97e8', dedans(c, t) {
    morceaux(t).forEach((m, j) => { c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.beginPath(); c.rect(j ? -205 : -600, -400, 805, 800); c.clip(); c.translate(j ? -205 : 205, 0);
      fil.forEach((k, i) => { const X = -378 + i * 128; c.save(); rond(c, X, -122, 116, 142, 12); c.clip(); place(c, im('t2', k), X, -122, 116, 142, .2); c.fillStyle = 'rgba(160,212,255,.22)'; c.fillRect(X, -122, 116, 142); c.restore(); });
      c.fillStyle = C.encre; ondes(c, -380, 76, 768, 86, 1.2, 3.2, 48, C.nuit); c.restore(); });
    const r = inv(t, rate, rate + .1) * (1 - inv(t, encore, encore + .1)); if (r) { c.fillStyle = `rgba(255,74,97,${.34 * r})`; c.fillRect(0, 300, W, 700); } fissures(c, t);
  }, reflet: (c, t) => reflets(c, t) };
  const traits = (() => { const r = rng(8), l = []; for (let i = 0; i < 9; i++) { let X = 0, Y = -120 + r() * 240, a = (i % 2 ? 0 : Math.PI) + (r() - .5) * 1.1; const p = [[X, Y]]; for (let k = 0; k < 5; k++) { a += (r() - .5) * 1.2; X += Math.cos(a) * (34 + r() * 40); Y += Math.sin(a) * (30 + r() * 30); p.push([X, Y]); } l.push(p); } return l; })();
  function fissures(c, t) { const e = sortie(inv(t, rate - .02, rate + .16)) * (1 - inv(t, encore + .1, encore + .22)); if (e <= 0) return; const m = morceaux(t); c.save(); c.lineJoin = c.lineCap = 'round'; for (const [ep, co] of [[13, C.encre], [5, '#fff']]) traits.forEach((p, i) => { const g = m[i % 2 ? 1 : 0]; c.save(); c.translate(g.x + (i % 2 ? -205 : 205), g.y); c.lineWidth = ep; c.strokeStyle = co; c.beginPath(); const n = 1 + e * (p.length - 1); p.forEach(([X, Y], k) => { if (k > n) return; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); c.restore(); }); c.restore(); }
  // 3. Le bloc fond, puis trois téléphones sortent de la flaque.
  const fonte = w(3, 0) - .1, sort = [w(3, 2), w(3, 2) + .17, w(3, 2) + .34], PX = [262, 540, 818], PY = 632, PL = 252, PH = 448;
  const hop = (t, i) => { const m = [w(3, 8), w(3, 10), w(3, 11)][i]; return -26 * Math.sin(Math.PI * inv(t, m, m + .26)); };
  const flaque = { f: t => { const e = doux(inv(t, fonte, fonte + .55)), g = i => 60 + 190 * entree(inv(t, fonte + .08 * i, fonte + .5 + .05 * i)) * (1 - doux(inv(t, fonte + .5, fonte + .8))); return union(60, boite(540, lerp(YB, 760, e), lerp(800, 560 + 20 * Math.sin(t * 9), e), lerp(280, 120, e), 60), ...[-300, -190, -70, 60, 170, 290].map((o, i) => boite(540 + o * lerp(1, .72, e), lerp(YB, 760, e) + 60 + g(i) * .4, 46, g(i) * (i % 2 ? 1 : .7), 23))); }, face: glace, tranche: '#4d97e8', dedans() {}, reflet: (c, t) => reflets(c, t) };
  const telR = (t, i) => { const e = elan(inv(t, sort[i], sort[i] + .34)), h = Math.max(1, PH * e); return { x: PX[i], y: PY + PH / 2 - h / 2 + hop(t, i), l: PL * (.5 + .5 * e), h, e }; };
  const tels = { f: t => { const p = 1 - doux(inv(t, sort[2], sort[2] + .3)); const l = sort.map((s, i) => { if (t < s) return null; const r = telR(t, i); return boite(r.x, r.y, r.l, r.h, 40); }).filter(Boolean); if (p > 0) l.push(boite(540, 860 - 50 * p, 700 * p, 110 * p, 55 * p)); return union(70 * p, ...l); }, face: () => C.encre, tranche: '#2a4f9e', dedans(c, t) {
    const p = 1 - inv(t, sort[0], sort[2] + .3); if (p > 0) { c.fillStyle = glace(c); c.fillRect(0, 300, W, 800); }
    sort.forEach((s, i) => { if (t < s) return; const r = telR(t, i), X = r.x - PL / 2, Y = r.y + r.h / 2 - PH; c.save(); rond(c, r.x - r.l / 2, r.y - r.h / 2, r.l, r.h, 40); c.clip(); c.fillStyle = COUL[i]; c.fillRect(X, Y, PL, PH); rond(c, X + 13, Y + 13, PL - 26, PH - 26, 28); c.clip(); place(c, prise(i, musique(t)), X + 13, Y + 13, PL - 26, PH - 26); c.restore(); });
  } };
  // La même onde traverse les trois téléphones.
  function ruban(c, t) { const a = w(3, 4) - .08, e = doux(inv(t, a, a + .55)), s = 1 - inv(t, tD - .12, tD + .02); if (e <= 0 || s <= 0) return; const n = 46, X0 = 96, L = 888; c.save(); c.globalAlpha = s; c.beginPath(); c.rect(0, 0, X0 + (L + 40) * e, H); c.clip(); const b = pouls(t) * 14; c.lineJoin = 'round'; ondes(c, X0, 790, L, 118 + b, musique(t) - .9, 1.8, n, C.jaune, 9); ondes(c, X0, 790, L, 118 + b, musique(t) - .9, 1.8, n, C.jaune); c.restore(); }
  // 4. Trois ondes décalées, qui se collent.
  const colle = w(4, 7), BL = 730, BH = 124, DEC = [92, -78, 46], ec = [w(4, 2), w(4, 4), w(4, 5)];
  const serre = t => entree(inv(t, colle - .13, colle + .07)), choc = t => t < colle + .07 ? 0 : Math.exp(-(t - colle - .07) * 9) * Math.sin((t - colle - .07) * 34);
  const barre = (t, i) => { const e = serre(t), g = lerp(26, 0, e), q = Math.sin(Math.PI * inv(t, ec[i], ec[i] + .34)); return { x: 540 + DEC[i] * (1 - e) + 16 * (1 - e) * Math.sin(t * 5 + i * 2), y: 640 + (i - 1) * (BH + g) + choc(t) * 9 * (i - 1), h: BH + 12 * q, l: BL + 22 * q, q }; };
  const barres = { f: t => { const e = serre(t); return union(18 * e, ...[0, 1, 2].map(i => { const b = barre(t, i); return boite(b.x, b.y, b.l, b.h + e * 6, lerp(42, 30, e)); })); }, face: () => C.blanc, tranche: C.nuit, dedans(c, t) {
    [0, 1, 2].forEach(i => { const b = barre(t, i), e = serre(t), s0 = musique(t) - (1 - e) * DEC[i] / BL * 2.4 * 2; c.fillStyle = COUL[i]; c.fillRect(b.x - 420, b.y - BH / 2 - 8, 840, BH + 16);
      if (b.q > 0) { c.fillStyle = `rgba(255,255,255,${.55 * b.q})`; c.fillRect(b.x - 420, b.y - BH / 2 - 8, 840, BH + 16); }
      const X = b.x - BL / 2 + 16; c.save(); rond(c, X, b.y - 49, 98, 98, 24); c.clip(); place(c, prise(i, ((s0 % SON) + SON) % SON), X, b.y - 49, 98, 98, .12); c.restore(); c.lineWidth = 8; c.strokeStyle = C.encre; rond(c, X, b.y - 49, 98, 98, 24); c.stroke();
      ondes(c, X + 118, b.y, 452, 92, s0 - .6, 2.4, 34, C.encre); levres(c, b.x + BL / 2 - 74, b.y, bouche(s0, t), .98 + .2 * Math.sin(Math.PI * inv(t, w(4, 10), w(4, 10) + .3))); });
    c.fillStyle = C.encre; const e = serre(t); if (e > .9) for (const k of [-.5, .5]) c.fillRect(0, 640 + k * BH - 4, W, 8);
    const f = t < colle + .07 ? 0 : Math.exp(-(t - colle - .07) * 7); if (f > .02) { c.fillStyle = `rgba(255,255,255,${.85 * f})`; c.fillRect(0, 300, W, 800); }
  } };
  const bouche = s => { const k = Math.floor((((s % SON) + SON) % SON) * 100); let m = 0; for (let i = 0; i < 7; i++) m += (onde[k + i] ?? 0) / 7; return clamp((m - .18) * 1.75 + .25 * Math.sin(s * 21), 0, 1); };
  // 5. Une seule barre de montage, avec l'image au-dessus : elle change à chaque coup.
  const coups = (() => { const l = []; for (let k = 40; k > 0; k--) { const s = TC - k * TEMPS; if (s > tE + .5 && k % 2 === 0) l.push(s); } return l; })(), nCoup = t => coups.filter(s => t >= s - .001).length, ordre = [1, 0, 2, 1, 2, 0, 1, 2, 0, 1];
  const EY = 566, EL = 316, EH = 430, BY = 838;
  const tape = t => { const n = nCoup(t); return n ? Math.exp(-(t - coups[n - 1]) * 10) : 0; };
  const editeur = { f: t => { const q = tape(t); return union(34, boite(540, EY - 4 * q, EL + 16 * q, EH + 12 * q, 42), boite(540, BY, 800, 118, 40)); }, face: () => '#132a52', tranche: '#091634', dedans(c, t) {
    c.fillStyle = '#132a52'; c.fillRect(0, 300, W, 800); const n = nCoup(t), p = ordre[n % ordre.length], q = tape(t);
    c.save(); rond(c, 540 - EL / 2 + 16, EY - EH / 2 + 16, EL - 32, EH - 32, 28); c.clip(); place(c, prise(p, musique(t)), 540 - 142, EY - 252, 284, 504, .5); c.fillStyle = `rgba(255,255,255,${.5 * q})`; c.fillRect(300, 300, 480, 600); c.restore(); c.lineWidth = 12; c.strokeStyle = COUL[p]; rond(c, 540 - EL / 2 + 16, EY - EH / 2 + 16, EL - 32, EH - 32, 28); c.stroke();
    const v = 205, X = s => 540 + (s - t) * v, bords = [tE - 3, ...coups, FIN]; c.save(); rond(c, 540 - 382, BY - 42, 764, 84, 24); c.clip(); bords.slice(0, -1).forEach((s, i) => { const a = X(s) + 4, b = Math.min(X(bords[i + 1]) - 4, 1100); if (b < 100) return; c.fillStyle = COUL[ordre[i % ordre.length]]; rond(c, a, BY - 42, b - a, 84, 14); c.fill(); }); ondes(c, 158, BY, 764, 62, musique(t) - 382 / v, 764 / v, 56, 'rgba(10,13,20,.78)'); c.restore();
    c.fillStyle = '#fff'; c.strokeStyle = C.encre; c.lineWidth = 6; rond(c, 540 - 7, BY - 56, 14, 112, 7); c.fill(); c.stroke();
  } };
  // 6. La comparaison : les deux vidéos en entier, avec leurs compteurs.
  const KL = 396, KV = 704, KH = 150, KX = [286, 742], KY = 246;
  const cartes = { f: () => union(0, ...KX.map(X => boite(X, KY + (KV + KH) / 2, KL, KV + KH, 44))), face: () => C.blanc, tranche: '#0a2b66', dedans(c, t) {
    const s = clamp(t - TC, 0, 6.2); KX.forEach((X, i) => { const co = i ? C.vert : C.rouge; c.fillStyle = C.blanc; c.fillRect(X - 260, KY - 20, 520, 1000); place(c, i ? montage(s) : prise(1, s), X - KL / 2, KY, KL, KV); c.fillStyle = C.encre; c.fillRect(X - KL / 2, KY + KV, KL, 8);
      const cy = KY + KV + 8 + (KH - 8) / 2; if (i) { const n = 22, g = inv(s, 0, 6.1), X0 = X - KL / 2, Y = u => KY + KV + KH - 14 - 112 * (.06 + .94 * u ** 1.9) * g ** .55; c.beginPath(); c.moveTo(X0, KY + KV + KH + 40); for (let k = 0; k <= n; k++) c.lineTo(X0 + KL * k / n * Math.min(1, .25 + g), Y(k / n)); c.lineTo(X0 + KL * Math.min(1, .25 + g), KY + KV + KH + 40); c.closePath(); c.fillStyle = 'rgba(34,217,139,.28)'; c.fill(); c.lineWidth = 9; c.strokeStyle = C.vert; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= n; k++) c.lineTo(X0 + KL * k / n * Math.min(1, .25 + g), Y(k / n)); c.stroke(); }
      const v = i ? Math.floor(64 * (Math.exp(s * 1.09) - 1)) : Math.min(300, Math.floor(300 * sortie(inv(s, 0, 1.5)))); c.save(); c.translate(X - 150, cy); oeil(c, co); c.restore(); texte(c, v.toLocaleString('en-US'), X + 32, cy + 2, 76, { coul: co, trait: .17, ombre: 0 }); });
  } };
  const oeil = (c, co) => { c.lineWidth = 9; c.strokeStyle = C.encre; c.fillStyle = co; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, -42, 34, 0); c.quadraticCurveTo(0, 42, -34, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = C.encre; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); };
  // 7. Le logo, puis l'horloge revient.
  const app = { f: t => boite(540, 650, 410 + 12 * pouls(t), 410 + 12 * pouls(t), 104), face: () => '#0b63dc', tranche: C.nuit, dedans(c) { c.drawImage(logo, 540 - 226, 650 - 226, 452, 452); }, reflet: (c, t) => reflets(c, t * 1.4 + 1, 540, .28) };

  const etats = [[-9, 0, horloge], [tB - .1, .42, bloc], [fonte, .3, flaque], [sort[0], .16, tels], [tD - .08, .46, barres], [tE - .1, .42, editeur], [TC - .34, .44, cartes], [tG - .16, .46, app], [tH + .02, .44, horloge]];
  function forme(t) {
    const tour = t > tH ? t - FIN : t; // l'horloge de la fin est celle du début
    let i = 0; while (i + 1 < etats.length && t >= etats[i + 1][0]) i++; const [t0, d, B] = etats[i], e = i ? doux(inv(t, t0, t0 + d)) : 1, A = i ? etats[i - 1][2] : null, h = b => b === horloge ? tour : t;
    const f = e < 1 ? melange(A.f(h(A)), B.f(h(B)), e) : B.f(h(B)), p = contour(f, [0, 170, W, 1180], 8), D = e < .5 && A ? A : B, bal = .012 * Math.sin(t * 1.7);
    x.save(); x.translate(540, 640); x.rotate(D === cartes ? 0 : bal); x.translate(-540, -640 + (D === cartes ? 0 : 7 * Math.sin(t * 2.3)));
    avant(x, t);
    dessine(x, p, { face: D.face(x), tranche: D.tranche, dedans: c => { if (e < 1 && A) { A.dedans(c, h(A)); c.save(); c.globalAlpha = doux(inv(e, .3, .75)); c.fillStyle = B.face(c); c.fillRect(0, 100, W, 1200); B.dedans(c, h(B)); c.restore(); } else B.dedans(c, h(B)); }, reflet: c => D.reflet?.(c, t) });
    apres(x, t); x.restore();
  }
  const eclats = (() => { const r = rng(21); return [...Array(16)].map(() => ({ a: -Math.PI / 2 + (r() - .5) * 2.6, v: 340 + r() * 520, q: 9 + r() * 17, w: (r() - .5) * 16, y: (r() - .5) * 220, c: r() > .4 ? '#eaf6ff' : '#9fd0ff' })); })();
  function morcelle(c, t, t0, X, Y, k = 1) { const s = t - t0; if (s < 0 || s > .8) return; c.save(); c.lineWidth = 7; c.strokeStyle = C.encre; c.lineJoin = 'round'; eclats.forEach(p => { c.save(); c.translate(X + Math.cos(p.a) * p.v * s * k, Y + p.y + Math.sin(p.a) * p.v * s * k + 1500 * s * s); c.rotate(p.w * s); const q = p.q * (1 - s * .9); c.beginPath(); c.moveTo(-q, -q * .6); c.lineTo(q * .9, -q); c.lineTo(q * .6, q); c.lineTo(-q * .7, q * .7); c.closePath(); c.fillStyle = p.c; c.fill(); c.stroke(); c.restore(); }); c.restore(); }
  function avant(c, t) { // derrière la forme
    const f = t < colle + .07 ? 0 : 1 - inv(t, colle + .07, colle + .5); if (f > 0) { c.save(); c.translate(540, 640); c.globalAlpha = f; c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 300 + 330 * sortie(1 - f), l = 60 * f; c.lineWidth = 16 * f; c.beginPath(); c.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * .78); c.lineTo(Math.cos(a) * (r + l) * 1.25, Math.sin(a) * (r + l) * .78); c.stroke(); } c.restore(); }
  }
  function apres(c, t) { // devant la forme
    const g = inv(t, cale, cale + .15) * (1 - inv(t, tMain - .1, tMain)); if (g > 0) { c.save(); c.globalAlpha = g; c.setLineDash([26, 20]); c.lineCap = 'round'; for (const [e, co] of [[20, C.encre], [10, C.jaune]]) { c.lineWidth = e; c.strokeStyle = co; for (const X of [146, 934]) { c.beginPath(); c.moveTo(X, YB - 205); c.lineTo(X, YB + 215); c.stroke(); } } c.restore(); }
    const te = inv(t, tMain - .08, tMain) * (1 - inv(t, encore + 1, encore + 1.1)); if (te > 0) { // la tête de lecture cherche le temps
      const X = 540 + 14 + lerp(-330, 0, (() => { const u = inv(t, tMain, cut - .06); return clamp(1.18 * doux(clamp(u * 1.35)) - .18 * doux(inv(u, .72, 1)), 0, 1.2); })()); c.save(); c.globalAlpha = te; c.fillStyle = C.jaune; c.strokeStyle = C.encre; c.lineWidth = 9; c.lineJoin = 'round'; const Y = -46 * sortie(inv(t, cut - .22, cut - .08)) + 60 * sortie(inv(t, cut - .03, cut + .05)) * (t < rate + .3 ? 1 : 1 - inv(t, rate + .3, rate + .5)); rond(c, X - 8, YB - 195 + Y, 16, 380, 8); c.fill(); c.stroke(); c.beginPath(); c.moveTo(X - 36, YB - 222 + Y); c.lineTo(X + 36, YB - 222 + Y); c.lineTo(X, YB - 168 + Y); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    morcelle(c, t, cut, 554, YB); morcelle(c, t, coupes[0], 554, YB, .6); morcelle(c, t, coupes[1], 554, YB, .6); morcelle(c, t, colle + .06, 540, 640, 1.15);
    if (t >= cut - .02 && t < cut + .16) { const s = inv(t, cut - .02, cut + .1); c.save(); c.globalAlpha = 1 - inv(t, cut + .06, cut + .16); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 26 * (1 - s) + 4; c.beginPath(); c.moveTo(690, 380); c.lineTo(lerp(690, 420, s), lerp(380, 900, s)); c.stroke(); c.restore(); }
    ruban(c, t);
  }

  /* ---------- la mascotte et la caméra, plan par plan ---------- */
  const base0 = { A: { lieu: 'iglooStudio', fov: 56, az: -.2, el: .03, X: 555, pied: 1532, tete: 690, s: .82, m: [.6, 3.4] }, B: { lieu: 'iglooStudio', fov: 50, az: .3, el: -.02, X: 520, pied: 1512, tete: 888, s: .82, m: [-.4, 1.2] }, M: { lieu: 'iglooStudio', fov: 46, az: -.34, el: .1, X: 500, pied: 1512, tete: 890, s: .82, m: [2.6, 1.6] }, C: { lieu: 'banquise:libre', fov: 48, az: .16, el: .03, X: 540, pied: 1512, tete: 912, s: .82, m: [0, 2] }, D: { lieu: 'montagne:nuit', fov: 46, az: -.12, el: .06, X: 540, pied: 1515, tete: 930, s: .82, m: [0, 2] }, E: { lieu: 'iglooStudio', fov: 48, az: .42, el: .14, X: 540, pied: 1515, tete: 948, s: .82, m: [.2, .8] }, F: { lieu: 'banquise:libre', fov: 40, az: 0, el: .1, X: 540, pied: 1512, tete: 1112, s: .82, m: [0, 2] }, G: { lieu: 'iglooStudio', fov: 46, az: .1, el: .05, X: 540, pied: 1515, tete: 915, s: .82, m: [.2, 1.6] } };
  function camera(n, t, a, b, sens) {
    const c = { ...base0[n] }, u = inv(t, a, b), bob = Math.sin(t * 1.1) * .012;
    const der = { A: [.16, 0, 0, 0], B: [-.2, .05, 0, 24], M: [.24, .03, 0, 30], C: [-.3, .03, 0, 26], D: [.24, .05, 0, 26], E: [-.26, -.05, 0, 20], F: [.22, .07, 0, 0], G: [-.2, .02, 0, 30] }[n];
    c.az += der[0] * (u - .5) + bob; c.el += der[1] * (u - .5) + .5 * bob; c.pied += 0; c.tete -= der[3] * doux(u);
    c.az += -sens * .62 * (1 - sortie(inv(t, a, a + .42))) * (a > 0 ? 1 : 0) + sens * .5 * entree(inv(t, b - .13, b)) * (n === 'A' && t < 0 ? 0 : 1);
    return c;
  }
  const geste = {
    A: t => suite(t, [[-9, ['taquin', { x: -.5 }]], [-.42, 'souffle', .26], [-.05, 'crie', .13], [w(1, 0) + .02, 'accuse', .2], [w(1, 2) - .04, 'large', .2], [w(1, 4), ['mime', { x: -.6 }], .24], [w(1, 5), ['accuse', { x: .5 }], .22], [w(1, 7), 'crie', .2]]),
    B: t => suite(t, [[-9, ['mime', { x: .9, ry: .2 }]], [w(2, 0) + .02, ['mime', { x: .3, ry: .25, lean: .1 }], .2], [w(2, 2), ['mime', { x: -.5, ry: .1, lean: -.1 }], .24], [w(2, 4) - .05, ['cherche', { x: -.8, ry: -.1 }], .24], [w(2, 6), ['cherche', { x: -.2, turn: -.25, lean: .05 }], .3]]),
    M: t => suite(t, [[-9, 'hache'], [cut - .04, 'coupe', .1], [rate - .02, 'tete', .16], [encore - .02, 'marre', .24], [coupes[0] - .05, 'hache', .08], [coupes[0] + .02, 'coupe', .08], [coupes[1] - .1, 'hache', .08], [coupes[1], 'marre', .16]]),
    C: t => suite(t, [[-9, ['large', { x: -5.2, ry: .5, lean: -.16 }]], [tC, ['large', { x: 0, ry: .1, lean: .1 }], .5], [w(3, 2) - .05, ['montreG', { x: 1.1, ry: -.1 }], .22], [sort[2], ['montre', { x: -1, ry: .1 }], .26], [w(3, 4) - .04, ['unique', { x: -.2 }], .22], [w(3, 6) - .04, ['montre', { x: -1.1 }], .24], [w(3, 9), ['montreG', { x: 1.1 }], .24], [w(3, 11) - .02, ['large', { x: 0 }], .24]]),
    D: t => suite(t, [[-9, ['oreille', { x: 1.2, ry: -.2 }]], [w(4, 2) - .05, ['oreille', { x: .4, lean: .22 }], .22], [w(4, 4), ['oreille', { x: -.4, lean: .1 }], .24], [w(4, 6) - .08, ['ecarte', { x: 0, ry: 0 }], .24], [colle - .1, ['serre', { x: 0 }], .17], [w(4, 9), ['large', { x: 0 }], .24], [w(4, 10) - .06, ['levres', { x: 0 }], .22]]),
    E: t => { const n = nCoup(t), l = [[-9, 'mainsO'], [w(5, 2), ['mainsO', { x: -.4 }], .24]]; coups.forEach((s, i) => { l.push([s - .2, ['mainsO', { x: i % 2 ? .7 : -.7 }], .15], [s - .045, ['mainsF', { x: i % 2 ? .7 : -.7 }], .05]); }); return suite(t, l); },
    F: t => { const l = [[-9, 'large']]; for (let k = 0; k < 16; k++) l.push([TC + k * TEMPS - .06, [k % 2 ? 'danseA' : 'danseB', { x: [0, 1.5, 0, -1.5][Math.floor(k / 2) % 4], ry: (k % 2 ? 1 : -1) * .22 }], .26]); return suite(t, l); },
    G: t => suite(t, [[-9, ['large', { x: 0 }]], [w(6, 0) - .05, ['offre', { x: -.5 }], .24], [w(6, 2) - .06, ['montre', { x: 0 }], .24], [w(6, 4), ['large', { x: 0, tilt: .08 }], .24]]),
  };
  const PARLE = { slant: [.24, .12], open: 1, look: 'cote', mouth: 'talk' }, DROIT = { slant: [.18, .18], open: 1, look: 'nez', mouth: 'talk' }, FACHE = { slant: [.42, .42], open: .95, look: 'nez', mouth: 'talk' }, ROND = { open: 1, round: 1, mouth: 'talk' }, CLIN = { slant: [.36, 0], open: 1, look: 'nez', wink: 1, mouth: 'talk' }, RIT = { laugh: 1, mouth: 'talk' }, TRISTE = { slant: [-.08, -.08], open: .92, look: 'nez', mouth: 'talk' };
  const mine = {
    A: t => etape(t, [[-9, 'malicieux'], [-.04, 'crie'], [w(1, 4), FACHE], [w(1, 5), 'crie']]), B: t => etape(t, [[-9, PARLE], [w(2, 4), DROIT]]), M: t => etape(t, [[-9, FACHE], [cut - .02, 'crie'], [rate, ROND], [encore, FACHE]]),
    C: t => etape(t, [[-9, PARLE], [w(3, 2), DROIT], [w(3, 4), CLIN], [w(3, 6), PARLE], [w(3, 11), RIT]]), D: t => etape(t, [[-9, PARLE], [w(4, 6), DROIT], [colle, 'crie'], [w(4, 9), RIT], [w(4, 10), CLIN]]), E: t => etape(t, [[-9, PARLE], [w(5, 7), RIT]]),
    F: t => etape(t, [[-9, 'rire'], [TC + T.mesure, 'malicieux'], [TC + 2 * T.mesure, 'clin'], [TC + 3 * T.mesure, 'rire']]), G: t => etape(t, [[-9, RIT], [w(6, 2), PARLE], [fMot(6, 4), 'malicieux']]),
  };
  const cligne = t => { for (const s of CLINS) if (t > s && t < s + .15) return Math.sin(Math.PI * (t - s) / .15); return 0; }, CLINS = (() => { const r = rng(5), l = []; let s = 1.7; while (s < FIN - .6) { l.push(s); s += 1.6 + r() * 1.9; } return l; })();
  function scene3d(t) {
    const boucle = t >= tH; let n, a, b, sens; const tt = boucle ? t - FIN : t;
    if (boucle) [n, a, b, sens] = ['A', tH - FIN, tB, 1]; else [n, a, b, sens] = plans.find(p => t >= p[1] && t < p[2]);
    let k = camera(n, tt, a, b, sens); if (boucle) { const e = doux(inv(tt, -.5, 0)), g = { ...base0.A, az: .35, tete: 905, pied: 1515 }; k = { ...k }; const ki = camera('A', 0, a, b, sens); for (const q of ['az', 'el', 'tete', 'pied', 'X', 'fov']) k[q] = lerp(g[q] ?? ki[q], ki[q], e); const v = 1 - sortie(inv(t, tH, tH + .42)); k.az -= .6 * v; }
    const p = geste[n](tt), v = voix(t), Hm = 11.45 * k.s, d = Hm * Math.cos(k.el) / ((k.pied - k.tete) / H * 2 * Math.tan(k.fov * Math.PI / 360)), sol = SOL[k.lieu], M = [k.m[0], sol + Hm / 2, k.m[1]];
    const sec = n === 'A' && tt >= 0 ? Math.exp(-tt * 5) * 11 * Math.sin(tt * 55) + (t > w(1, 7) ? Math.exp(-(t - w(1, 7)) * 6) * 8 * Math.sin((t - w(1, 7)) * 55) : 0) : t > cut && t < cut + .5 ? Math.exp(-(t - cut) * 9) * 12 * Math.sin((t - cut) * 60) : t > colle && t < colle + .6 ? Math.exp(-(t - colle - .06) * 9) * 12 * Math.sin((t - colle) * 60) : 0;
    const cam = { pos: [M[0] + d * Math.sin(k.az) * Math.cos(k.el), M[1] + d * Math.sin(k.el), M[2] + d * Math.cos(k.az) * Math.cos(k.el)], vise: M, fov: k.fov, roulis: .015 * Math.sin(t * .9) * (n === 'A' ? 1.6 : 1), decale: [(540 - k.X) / W, (960 - (k.pied + k.tete) / 2 + sec) / H] };
    const saut = (() => { // petits sauts : à chaque déplacement, et sur chaque coup de la comparaison
      if (n === 'A' && tt > -.09) return 1.15 * Math.sin(Math.PI * inv(tt, -.09, .3)) + .5 * Math.sin(Math.PI * inv(tt, w(1, 7) - .06, w(1, 7) + .2)); if (n === 'F') return .55 * Math.abs(Math.sin(Math.PI * (t - TC) / TEMPS)); if (n === 'C') return .7 * (Math.sin(Math.PI * inv(t, w(3, 2) - .05, w(3, 2) + .2)) + Math.sin(Math.PI * inv(t, sort[2], sort[2] + .26)) + Math.sin(Math.PI * inv(t, w(3, 6) - .04, w(3, 6) + .22)) + Math.sin(Math.PI * inv(t, w(3, 9), w(3, 9) + .24)));
      if (n === 'E') return .5 * coups.reduce((q, s) => q + Math.sin(Math.PI * inv(t, s - .2, s - .02)), 0); if (n === 'G') return .7 * Math.sin(Math.PI * inv(t, w(6, 4), w(6, 4) + .28)); if (n === 'D') return .6 * Math.sin(Math.PI * inv(t, w(4, 9), w(4, 9) + .26)); return 0;
    })();
    p.nod += -.07 * v + .02 * Math.sin(t * 3.1); p.squash += -.02 * v + .012 * Math.sin(t * 4.2) + .03 * pouls(t) * (n === 'F' || n === 'E' ? 1.4 : .5); p.lean += .02 * Math.sin(t * 2.1); p.tilt += .025 * Math.sin(t * 1.9 + 1); p.right[1] += .05 * Math.sin(t * 5.3) + .12 * v; p.left[1] += .05 * Math.sin(t * 5.3 + 2) + .12 * v;
    const dir = Math.atan2(cam.pos[0] - M[0], cam.pos[2] - M[2]) * .8; // toujours un peu tournée vers nous
    sc.plan({ lieu: k.lieu, cam, m: { x: k.m[0] + p.x * Math.cos(dir), y: saut, z: k.m[1] - p.x * Math.sin(dir), ry: dir + p.ry, s: k.s }, t: 20 + t, calque: tex, regle: m => { applique(m, p); m.sway(t, 1.3 + 2.2 * v + (n === 'F' ? 2 : 0)); m.face(mine[n](tt), clamp(v * 1.05), cligne(t)); } });
  }
  const SOL = { 'iglooStudio': .2, 'banquise:libre': 0, 'montagne:nuit': .2 }; for (const l in SOL) SOL[l] = sc.lieu(l).sol;

  /* ---------- les mots, au moment où la voix les dit ---------- */
  const J = C.jaune, B = C.blanc, titres = [ // [fin, taille, lignes de mots [texte, début, couleur]]
    [w(1, 2) - .04, 250, [[['HEY!', -.1, J]]], 292], [tB - .02, 150, [[['40 MINUTES', w(1, 2), J]], [['FOR A', w(1, 5), B], ['15-SECOND', w(1, 6), B]], [['SNIPPET?!', w(1, 7), B]]], 0, [150, 92, 92]],
    [w(2, 4) - .06, 122, [[['LINE', w(2, 0), B], ['UP', w(2, 1), B]], [['THE', w(2, 2), B], ['TAKE.', w(2, 3), J]]]], [w(2, 7) - .04, 122, [[['FIND', w(2, 4), B], ['THE', w(2, 5), B]], [['BEAT.', w(2, 6), J]]]], [rate - .04, 230, [[['CUT.', cut, J]]], 285], [encore - .04, 150, [[['MISSED', w(2, 8), C.rouge], ['IT?', w(2, 9), C.rouge]]], 285], [tC, 150, [[['START', w(2, 10), B], ['OVER.', w(2, 11), B]]], 285],
    [w(3, 2) - .04, 160, [[['BUT', w(3, 0), B], ['LOOK.', w(3, 1), B]]], 285], [w(3, 4) - .04, 150, [[['THREE', w(3, 2), J], ['TAKES…', w(3, 3), B]]], 285], [w(3, 6) - .04, 160, [[['ONE', w(3, 4), J], ['SONG.', w(3, 5), B]]], 285], [tD, 118, [[['SAME', w(3, 6), J], ['SONG', w(3, 7), J]], [['IN', w(3, 8), B], ['ALL', w(3, 9), B], ['OF', w(3, 10), B], ['THEM.', w(3, 11), B]]]],
    [w(4, 6) - .04, 112, [[['SO', w(4, 0), B], ['STALAK', w(4, 1), J], ['LISTENS', w(4, 2), B]], [['TO', w(4, 3), B], ['EVERY', w(4, 4), B], ['TAKE,', w(4, 5), B]]]], [w(4, 10) - .04, 118, [[['AND', w(4, 6), B], ['SNAPS', w(4, 7), J], ['THEM', w(4, 8), B]], [['TOGETHER.', w(4, 9), B]]]], [tE, 160, [[['LIPS', w(4, 10), C.rose], ['IN', w(4, 11), B], ['SYNC.', w(4, 12), B]]], 285],
    [w(5, 7) - .04, 112, [[['THEN', w(5, 0), B], ['IT', w(5, 1), B], ['JUMPS', w(5, 2), J]], [['FROM', w(5, 3), B], ['TAKE', w(5, 4), B], ['TO', w(5, 5), B], ['TAKE,', w(5, 6), B]]]], [TC - .1, 124, [[['RIGHT', w(5, 7), B], ['ON', w(5, 8), B]], [['THE', w(5, 9), B], ['BEAT.', w(5, 10), J]]]],
    [w(6, 2) - .05, 190, [[["IT'S", w(6, 0), B], ['FREE.', w(6, 1), J]]], 285], [tH, 182, [[['STALAK', w(6, 2), B, 'STALAK'], ['.APP', w(6, 3), J]]], 285], [FIN - .12, 132, [[['SO', w(7, 0), B], ['TELL', w(7, 1), B], ['ME', w(7, 2), B]], [['AGAIN…', w(7, 3), B]]]],
  ];
  function mots(c, t) {
    if (t > FIN - .1) t -= FIN; let d = -1; for (const [f, taille, lignes, cy, tailles] of titres) { if (!(t >= d && t < f)) { d = f; continue; }
      const n = lignes.length, tl = lignes.map((_, i) => tailles?.[i] ?? taille), larg = lignes.map((l, i) => { c.font = `800 ${tl[i]}px "Lilita One"`; const e = l.some(m => m[3]) ? 0 : tl[i] * .26; return { e, l: l.map(m => c.measureText(m[0]).width), get tot() { return this.l.reduce((a, b) => a + b, 0) + e * (l.length - 1); } }; }), k = Math.min(1, 860 / Math.max(...larg.map(q => q.tot)));
      const ht = tl.map(s => s * 1.06 * k), tot = ht.reduce((a, b) => a + b, 0); let Y = (cy || 282) - tot / 2; const s1 = 1 - inv(t, f - .07, f) * (f > FIN - 1 ? 1 : 0);
      lignes.forEach((l, i) => { let X = 540 - larg[i].tot * k / 2; l.forEach((m, j) => { const L = larg[i].l[j] * k, e = inv(t, m[1] - .02, m[1] + .15); if (t >= m[1] - .02) texte(c, m[0], X + L / 2, Y + ht[i] / 2, tl[i] * k, { coul: m[2], ech: (.55 + .45 * elan(e)) * s1, rot: (1 - sortie(e)) * (j % 2 ? .1 : -.1) - .012 }); X += L + larg[i].e * k; }); Y += ht[i]; });
      break; }
  }
  const pastille = (c, s, X, Y, t, a, b, fond = C.blanc, coul = C.encre, corps = 44) => { const e = elan(inv(t, a, a + .22)) * (1 - inv(t, b - .1, b)); if (e <= 0 || t < a || t >= b) return; c.save(); c.translate(X, Y); c.scale(e, e); c.font = `800 ${corps}px "DM Sans"`; const L = c.measureText(s).width + corps * 1.3, h = corps * 1.75; c.lineWidth = 9; c.strokeStyle = C.encre; c.fillStyle = C.encre; rond(c, -L / 2, -h / 2 + 9, L, h, h / 2); c.fill(); c.stroke(); c.fillStyle = fond; rond(c, -L / 2, -h / 2, L, h, h / 2); c.fill(); c.stroke(); c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 3); c.restore(); };
  function petits(c, t) {
    pastille(c, 'Play your song while you film', 540, 884, t, w(4, 2), tE - .02);
    pastille(c, 'Free · small watermark', 540, 398, t, w(6, 3), tH);
    const e = elan(inv(t, TC - .02, TC + .22)) * (1 - inv(t, tG - .12, tG - .02)); if (e > 0 && t > TC - .02 && t < tG) { texte(c, 'RAW TAKE', KX[0], 200, 62, { coul: C.rouge, ech: e }); texte(c, 'STALAK EDIT', KX[1], 200, 62, { coul: C.vert, ech: e }); }
  }

  /* ---------- une image ---------- */
  async function brut(t) { let n = 0; do { x.clearRect(0, 0, W, H); forme(t); } while (await charge() && n++ < 4); tex.needsUpdate = true; scene3d(t); }
  const bouge = [tB, tB2, tC, tD, tE, tF, tG, tH, 0, FIN]; // là où la caméra file : flou de mouvement
  async function image(t, { flou = true } = {}) {
    const pr = bouge.find(s => t > s - .14 && t < s + .15), n = flou && pr != null ? 4 : 1; y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1;
    for (let i = 0; i < n; i++) { let s = t + (n > 1 ? (i / (n - 1) - .5) * .02 : 0); if (n > 1 && pr !== 0 && pr !== FIN) s = t < pr ? Math.min(s, pr - .0005) : Math.max(s, pr + .0005); await brut(clamp(s, 0, FIN - .0001)); y.globalAlpha = 1 / (i + 1); y.drawImage(gl, 0, 0); }
    y.globalAlpha = 1; mots(y, t); petits(y, t); return fin;
  }
  const sons = [['cri', 0], ['tic', 0, t40], ['ding', t40 + .5], ['vent', tB], ['cale', cale + .12], ['cale', cale + .42], ['cale', cale + .68], ['cale', cale + .9], ['vent', tB2], ['glace', cut], ['rate', rate], ['colle', encore + .16], ['glace2', coupes[0]], ['glace2', coupes[1]], ['vent', tC], ['fonte', fonte], ...sort.map(s => ['pop', s]), ['onde', w(3, 4) - .08], ...[w(3, 8), w(3, 10), w(3, 11)].map(s => ['bulle', s]), ['vent', tD], ...ec.map(s => ['bip', s]), ['clac', colle + .07], ['bisou', w(4, 10)], ['vent', tE], ...coups.map(s => ['tape', s]), ['monte', TC - .5], ['vent', tG], ['logo', tG + .28], ['pop', w(6, 3)], ['vent', tH], ['tic', tH + .25, FIN]];
  return { image, duree: FIN, sons, reperes: { tB, tB2, tC, tD, tE, tF, tG, tH, cut, colle, coups } };
}
