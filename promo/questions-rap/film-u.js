// Vidéo « He made a hit in 15 minutes », version 2 (28/12/2026) : un cadeau fermé du début à la fin, quelle surprise est arrivée avec son diplôme ?
// La voix commande tout : temps-u.json donne le début de chaque mot. Le cadeau ne s'ouvre que dans les 5 dernières secondes.
// Le joueur : une vraie photo libre (photos/LISEZMOI.md), seulement découpée. Personne de réel n'est dessiné, sa musique ne passe pas.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargePhotos } from './photos.js';
import { put, rbox, toon } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as P from '../../tools/mascotte3d/objets-telephone.js';
import * as C from '../../tools/mascotte3d/objets-chrono.js';

export { W, H };
export const IPS = 30, IMAGES = 952, BATTEMENTS = 83;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'beat.' } }), { sc, font, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p } = se, PH = await chargePhotos(base, ['travis-kelce']);
  const sol = l => sc.lieu(l).sol, MG = sol('montagne'), IG = sol('iglooStudio'), FO = sol('foire'), BL = sol('banquise:libre'), MN = sol('montagne:nuit'), CLAC = 42 * TEMPS;
  const appli = P.ecranAppli(), tel = devant(U.telGlace(appli, { coque: 0x14161f })), ch = devant(C.chrono()), lit = D.lit(), toq = C.toque(4.3), plat = () => devant(Q.disqueOr(font, { r: 3.2, metal: O.argent, sillon: 0x6f93c4, reflet: 0xffffff, texte: ['SOAK', 'CITY'], coul: 0x1f6fd6 }));
  const met = (g, b, pos, rot = [0, 0, 0], s = 1) => { if (b.parent !== g) g.add(b); b.visible = s > .03; b.position.set(...pos); b.rotation.set(...rot); b.scale.setScalar(Math.max(.01, s)); return b; }, coiffe = (m, k) => { if (toq.parent !== m.head) m.head.add(toq); toq.visible = k; toq.position.set(0, 4.35, -.2); toq.rotation.set(-.1, 0, -.06); };
  const photo = (g, qui) => { const q = calme(PH[qui]()); g.add(q); return (t, { X = 540, Y = 960, larg = 900, D: dd = 13, rz = 0, ry = 0 } = {}) => { q.visible = true; surEcran(q, X, Y, dd, larg, { rz: rz + .008 * Math.sin(t * 3.1), ry: ry + .03 * Math.sin(t * 1.9) }); return q; }; };

  // Le cadeau : fermé, avec un « ? » rouge dessus, jusqu'à la remise des diplômes. ouvre 0 à 1 : le couvercle saute.
  const CA = new THREE.Group(), couv = new THREE.Group(), bleu = toon(0x1f6fd6, 0x1f6fd6, .12), or = toon(0xffc93a, 0xff9a1a, .2);
  put(CA, rbox(5, 4, 5, .25), bleu, [0, 2, 0], { piece: 'cad' }); put(CA, rbox(1, 4.06, 5.1, .1), or, [0, 2, 0], { piece: 'cadr', ombre: false }); put(couv, rbox(5.6, 1.2, 5.6, .25), toon(0x3f8fe0, 0x3f8fe0, .12), [0, .6, 0], { piece: 'cadc' }); put(couv, rbox(1.06, 1.26, 5.7, .1), or, [0, .6, 0], { piece: 'cadd', ombre: false });
  for (const s of [-1, 1]) put(couv, new THREE.TorusGeometry(.85, .34, 16, 36), or, [s * .95, 1.95, 0], { rot: [0, 0, s * .5], piece: 'cadn' + s }).scale.set(1.15, .8, 1); put(couv, new THREE.SphereGeometry(.5, 24, 16), or, [0, 1.55, .1], { piece: 'cadb' });
  const qc = calme(relief('?', { teinte: 'rouge', neige: true, fin: 1.4, prof: .3 })); CA.add(couv); CA.traverse(m => { if (m.isMesh) m.userData.perso = true; }); CA.add(qc); devant(CA);
  const cadeau = (g, t, pos, { s = 1, ry = -.3, rz = 0, ouvre = 0, saut = 1 } = {}) => { met(g, CA, pos, [0, ry, rz], s); couv.position.set(5.5 * ouvre, 4 + 9 * ouvre - 7 * ouvre * ouvre + .16 * saut * Math.max(0, Math.sin(t * 17)), 0); couv.rotation.set(0, 0, -2.4 * ouvre + .04 * saut * Math.sin(t * 23)); couv.visible = ouvre < 1; qc.visible = ouvre < .02; qc.position.set(0, 2.05, 2.85); qc.scale.setScalar(3.0 * (1 + .06 * pouls(t))); qc.rotation.set(0, .2 * Math.sin(t * 3), .06 * Math.sin(t * 5)); return CA; };

  /* ---------- 1. Le chronomètre part de 15:00 ; les mots tombent un par un ---------- */
  const QUESTION = [['HE', 'blanc', 175, 215, 200], ['MADE', 'blanc', 465, 215, 320], ['A HIT', 'jaune', 835, 215, 360], ['IN', 'blanc', 330, 372, 150], ['15', 'jaune', 610, 372, 250], ['MINUTES', 'jaune', 540, 545, 800]], T1 = [w(1, 0) + .04, w(1, 1), w(1, 2), w(1, 4), w(1, 5), w(1, 6)], GROS = {};
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Y, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = T1[i + 1] - .13, z = b ? doux(inv(t, part, part + .16)) : 1, [L0, Y0] = b ?? [L, Y]; surEcran(m, lerp(540, X, z), lerp(Y0, Y, z), lerp(10, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const S1 = { x: -2.5, z: 0, s: .84, sol: IG, ry: .3 }, CA1 = pt([0, IG + 1, 0], 80, 1430, { az: .05, el: .07, roulis: -.006 }), PC = [2.15, IG + 3.55, 1.0];
  const TIENT = { right: [1.5, .7, .4, 0, .5], left: [1.75, .75, .35, 0, .15], turn: .18, nod: .04 };
  const auMur = (g, t, min = 15) => { ch.regle(min); return met(g, ch, PC, [0, -.16, .03 * Math.sin(t / TEMPS * Math.PI)], .84 * (1 + .03 * pouls(t < 0 ? t + FIN : t))); };
  plan('iglooStudio', 0, TP[1], g => {
    const mots = motParMot(g), et = etoiles(g, 5, .7), t6 = w(1, 6); lampe(g, 60, 0xfff0dc, [0, 11, 13]);
    return t => ({ vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [T1[2], 24], [T1[4], 44], [t6, 70]), vue: cles(t, {}, [[0, CA1], [0, pt([0, IG + 1, 0], 84, 1435, { az: -.03, el: .06, roulis: .008 }), t6], [t6 - .05, pt([0, IG + 1, 0], 90, 1445, { az: .02, el: .06 }), .14, sortie]]),
      regle: m => { coiffe(m, false); applique(m, suite(t, [[-9, ['repos', TIENT]], p(T1[2], { ...TIENT, right: [2.2, .6, .4, 0, .2], tilt: .07 }, .2), p(t6 - .05, { right: [2.4, .5, .5, 0, .2], left: [2.4, .5, .5, 0, .2], nod: -.1 }, .14)])); m.sway(t + 22, 2); mine(m, t < t6 ? 'malicieux' : 'surpris', t); }, avant: () => { auMur(g, t, 15 - 2.4 * doux(inv(t, .9, TP[1]))); mots(t); et(t, [[-.3, IG + 7, 3], [4.4, IG + 7, 3], [4.6, IG + 1.6, 3.2]], t > t6); }, dessus: () => flash(t, t6, .4, .07) });
  });

  /* ---------- 2. Son diplôme… et un cadeau fermé ---------- */
  const T2B = w(2, 5) - .05, di = devant(C.diplome());
  plan('montagne', TP[1], T2B, g => {
    const n = nom(g, ['HIS', 'DIPLOMA'], ['blanc', 'jaune'], 940), tD = w(2, 4); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, m: { x: -.7, z: 0, s: .86, sol: MG }, secousse: secousses(t, [TP[1] + .05, 26], [tD, 44]), vue: cles(t, {}, [[TP[1], pt([0, MG + 4.6, 0], 84, 1130, { az: .08 })], [TP[1], pt([0, MG + 4.6, 0], 96, 1130, { az: -.02 }), 1.0]]),
      regle: m => { coiffe(m, true); applique(m, suite(t, [[-9, ['repos', { right: [1.4, .9, .6, 0, .7], left: [1.9, 1.0, .1, 0, .1], turn: .15 }]]])); m.sway(t + 22, 2); mine(m, 'malicieux', t); }, avant: m => { if (di.parent !== g) g.add(di); di.visible = true; enMain(m, 1, di, { k: -1, s: .62, rz: .5 + .1 * Math.sin(t * 8), dx: .1, dy: .5, dz: .8 }); n(t, [w(2, 1), tD], 330, 11.6); } });
  });
  plan('foire', T2B, TP[2], g => {
    const tS = w(2, 8), n = titre(g, 'A SURPRISE?', 'rouge'), pf = bouffeeD(g, 14), et = etoiles(g, 9, 1); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = inv(t, T2B, tS), v = Math.max(0, t - tS); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff7a1a', 540, 1050), vignette: .12, secousse: secousses(t, [tS, 92]), vue: cles(t, {}, [[T2B, pt([0, FO + 3.6, 0], 76, 1130, { az: .06 })], [tS - .03, pt([0, FO + 3.6, 0], 108, 1130, { az: -.03 }), .14, sortie]]),
      avant: () => { cadeau(g, t, [0, FO + 11 * (1 - u * u), 0], { s: 1.15 * (1 + .15 * Math.exp(-v * 8) * (u >= 1 ? 1 : 0)), rz: .4 * (1 - u) + (u >= 1 ? .03 * Math.sin(t * 28) : 0), saut: u >= 1 ? 1 : 0 }); pf(t, tS, [0, FO + .6, 3], 1.5, .45); n(t, tS, { Y: 350, larg: 940 }); et(t, [[-4, FO + 8, 4], [4, FO + 8, 4], [-4.2, FO + 2.6, 4], [4.2, FO + 2.6, 4]], u >= 1); }, dessus: () => flash(t, tS, .5, .08) }; };
  });

  /* ---------- 3. Sa chambre, pas de texte, il y va ---------- */
  const T3B = w(3, 1) - .05, T3C = w(3, 4) - .05, T3D = w(3, 6) - .05;
  plan('banquise:libre', TP[2], T3B, g => {
    const n = titre(g, '310BABII', 'jaune'), et = etoiles(g, 9, 1); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ff5c8a', '#e0306a', 540, 960), vignette: .12, m: { x: 0, z: 0, s: .84, sol: BL }, secousse: secousses(t, [TP[2] + .08, 74]), vue: cles(t, {}, [[TP[2], pt([0, BL + 4.4, 0], 82, 1130, { az: .06 })], [TP[2], pt([0, BL + 4.4, 0], 96, 1130, { az: -.03 }), .9, sortie]]),
      regle: m => { coiffe(m, false); applique(m, suite(t, [[-9, ['repos', { right: [2.6, .4, .3, 0, .1, 1], left: [2.6, .4, .3, 0, .1, 1], nod: -.1 }]]])); mine(m, 'crie', t); }, avant: () => { n(t, TP[2] + .08, { Y: 380, larg: 980 }); et(t, [[-3.9, BL + 9, 4], [3.9, BL + 9, 4], [-4, BL + 3, 4], [4, BL + 3, 4]], t > TP[2] + .1); }, dessus: () => flash(t, TP[2] + .08, .4, .07) });
  });
  plan('iglooStudio', T3B, T3C, g => {
    const n = titre(g, 'HIS BEDROOM', 'blanc'), tB = w(3, 3); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 1.8, y: .3, s: .84, sol: IG + .4 }, secousse: secousses(t, [T3B + .08, 26], [tB, 34]), vue: cles(t, {}, [[T3B, pt([0, IG + 5, 0], 74, 1100, { az: -.12, el: .06 })], [T3B, pt([0, IG + 5, 0], 86, 1100, { az: .03, el: .05 }), .8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .9, 0, .6], left: [1.4, .7, .9, 0, .6], tilt: .1 }]]])); m.sway(t + 22, 2); mine(m, 'malicieux', t); }, avant: () => { met(g, lit, [0, IG, -1.6], [0, .1, 0], .92); n(t, tB - .1, { Y: 370, larg: 900 }); } });
  });
  plan('montagne:nuit', T3C, T3D, g => {
    const tL = w(3, 5), n = nom(g, ['NO', 'LYRICS'], ['rouge', 'blanc'], 880), fe = Array.from({ length: 7 }, () => { const f = devant(A.page(font, '', { w: 2.6, h: 3.2 })); g.add(f); return f; }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .12, m: { x: 0, z: 0, s: .84, sol: MN }, secousse: secousses(t, [tL, 44]), vue: cles(t, {}, [[T3C, pt([0, MN + 4.6, 0], 84, 1130, { az: .08 })], [T3C, pt([0, MN + 4.6, 0], 94, 1130, { az: -.03 }), .7]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .5, .4, 0, .1], left: [2.5, .5, .4, 0, .1], nod: -.1 }]]])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { fe.forEach((f, i) => { const h = rng(i * 9 + 2), v = (t - T3C + .05 - i * .03) / .8; f.visible = v > 0 && v < 1; if (f.visible) surEcran(f, 540 + (i % 2 ? 1 : -1) * (270 + 260 * h()) * (.8 + v * .5), 1100 - 700 * v + 300 * v * v, 11, 62, { rz: v * 5 * (h() - .5), ry: v * 3 }); }); n(t, [w(3, 4), tL], 385, 11.6); } });
  });
  plan('iglooStudio', T3D, TP[3], g => {
    const tG = w(3, 11), n = titre(g, 'JUST GOES!', 'vert'), no = Array.from({ length: 7 }, () => { const b = devant(O.bouleNote(.9)); g.add(b); return b; }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#22b573', '#168a55', 540, 960), vignette: .12, m: { x: -.9, z: 0, s: .84, sol: IG }, secousse: secousses(t, [w(3, 8), 30], [tG, 64]), vue: cles(t, {}, [[T3D, pt([0, IG + 4.6, 0], 82, 1130, { az: -.08 })], [tG - .05, pt([0, IG + 4.6, 0], 100, 1130, { az: .03 }), .16, sortie]]),
      regle: m => { const b = Math.sin(t / TEMPS * Math.PI); applique(m, suite(0, [[-9, ['repos', { right: [1.6 + .4 * b, .8, .5, 0, .3], left: [1.7, 1.1, .1, 0, .1], tilt: .08 * b }]]])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { appli.peint(t); if (tel.parent !== g) g.add(tel); tel.visible = true; enMain(m, 1, tel, { k: -1, s: .5, ry: -.15, rz: -.05, dx: .5, dy: 1.2, dz: .5 }); no.forEach((b, i) => { const v = ((t - T3D) * 1.1 + i / 7) % 1, s = i % 2 ? 1 : -1; b.visible = t > w(3, 8) && v > .12 && v < .9; if (b.visible) { b.position.set(s * (2.4 + 2.4 * v), IG + 4 + 4.6 * v + (i % 3) * .4, 1.8); b.rotation.z = .4 * Math.sin(v * 7 + i); b.scale.setScalar(Math.sin(v * Math.PI) ** .5); } }); n(t, tG - .1, { Y: 390, larg: 880 }); }, dessus: () => flash(t, tG, .35, .06) });
  });

  /* ---------- 4. 00:00 ; « Soak City » est fini ; donc ça explose, non ? ---------- */
  const T4B = w(4, 2) - .05, T4C = w(4, 6) - .05;
  plan('foire', TP[3], T4B, g => {
    const n = nom(g, ['15', 'MINUTES'], ['jaune', 'blanc'], 940), tL = w(4, 1) + .1; lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const f = t > tL; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, secousse: f ? [16 * Math.sin(t * 90) * Math.exp(-(t - tL) * 3), 10 * Math.cos(t * 80) * Math.exp(-(t - tL) * 3)] : secousses(t, [TP[3] + .05, 26]), vue: cles(t, {}, [[TP[3], pt([0, FO + 5, 0], 88, 1090, { az: .06 })], [TP[3], pt([0, FO + 5, 0], 108, 1090, { az: -.02 }), .8]]),
      avant: () => { ch.regle(8 * (1 - inv(t, TP[3], tL))); met(g, ch, [0, FO + 4.7, 0], [0, .1 * Math.sin(t * 3), f ? .12 * Math.sin(t * 60) : .04 * Math.sin(t * 16)], 1.05); n(t, [TP[3] + .03, w(4, 1)], 385, 11.8); } }; };
  });
  plan('banquise:libre', T4B, T4C, g => {
    const n = titre(g, 'SOAK CITY', 'jaune'), n2 = titre(g, 'DONE!', 'vert'), tS = w(4, 2), tD = w(4, 5), et = etoiles(g, 7, 1); lampe(g, 75, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1050), vignette: .12, secousse: secousses(t, [tS + .04, 40], [tD, 60]), vue: cles(t, {}, [[T4B, pt([0, BL + 5, 0], 80, 1150, { az: -.08 })], [T4B, pt([0, BL + 5, 0], 94, 1150, { az: .03 }), 1.2]]),
      avant: () => { appli.peint(t); met(g, tel, [0, BL + 4.7 + .12 * Math.sin(t * 8), 0], [0, .14 * Math.sin(t * 3), .03 * Math.sin(t * 6)], .84 * (1 + .05 * pouls(t))); n(t, tS, { Y: 370, larg: 900 }); n2(t, tD, { Y: 525, larg: 440 }); et(t, [[-4, BL + 8, 3], [4, BL + 8, 3], [-4, BL + 2.6, 3], [4, BL + 2.6, 3]], t > tD); } });
  });
  plan('montagne', T4C, TP[4], g => {
    const n = nom(g, ['BLOWS UP,', 'RIGHT?'], ['jaune', 'blanc'], 960), tU = w(4, 8), tR = w(4, 10); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const k = inv(t, T4C, tR); return { vide: true, calque: rayons(t, '#ffb81c', '#ff7a1a', 540, 1000), vignette: .12, m: { x: -1.6, z: 0, s: .8, sol: MG, ry: .3 }, secousse: [6 * k * Math.sin(t * 71), 5 * k * Math.cos(t * 63)], vue: cles(t, {}, [[T4C, pt([0, MG + 4.6, 0], 82, 1130, { az: .08 })], [T4C, pt([0, MG + 4.6, 0], 98, 1130, { az: -.03 }), 1.2]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.5, .7, 1.2, 0, .3], left: [1.5, .7, 1.2, 0, .3], turn: .3 }]], p(tU - .05, { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1], turn: .25 }, .14)])); m.sway(t + 22, 1.5); mine(m, 'ravi', t); }, avant: () => { appli.peint(t); met(g, tel, [2.4, MG + 4.2, .6], [0, -.2, .07 * k * Math.sin(t * 47)], .62 * (1 + .25 * k)); n(t, [tU, tR], 385, 11.2); } }; };
  });

  /* ---------- 5. Pas encore : la partie que TU sautes ---------- */
  const T5B = w(5, 2) - .05, carte = new THREE.Group(), qs = relief('?', { teinte: 'rouge', fin: 1.3, prof: .16 }); carte.add(D.caseACocher(1.4), qs); qs.position.z = .2; qs.scale.setScalar(1.05); devant(calme(carte));
  plan('montagne:nuit', TP[4], T5B, g => {
    const n = nom(g, ['NOT', 'YET'], ['rouge', 'blanc'], 800); lampe(g, 46, 0xcfe0ff, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#122350', '#0c1838', 540, 1000), vignette: .4, m: { x: 0, z: 0, s: .86, sol: MN }, secousse: secousses(t, [w(5, 0), 40], [w(5, 1), 50]), vue: cles(t, {}, [[TP[4], pt([0, MN + 4.6, 0], 92, 1130, { az: .02 })], [TP[4], pt([0, MN + 4.6, 0], 86, 1130, { az: -.02 }), .7]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [2.4, .4, .3, 0, .1, 1], tilt: .06 }]]])); m.head.rotation.y += .22 * Math.sin((t - TP[4]) * 14); mine(m, 'malicieux', t); }, avant: () => n(t, [w(5, 0) + .02, w(5, 1)], 385, 11.6) });
  });
  plan('banquise:libre', T5B, TP[5], g => {
    const tP = w(5, 8), tY = w(5, 9), n = titre(g, 'THE PART...', 'blanc'), n2 = nom(g, ['YOU', 'SKIP!'], ['rouge', 'jaune'], 860); g.add(carte); lampe(g, 75, 0xfff0dc, [0, 11, 9]);
    return t => { const y = t > tY - .1; return { vide: true, calque: rayons(t, y ? '#ff4a57' : '#1f8bff', y ? '#c8172a' : '#0f5fd0', 540, 1000), vignette: .12, m: { x: -2.0, z: 1, s: .84, sol: BL, ry: .2 }, secousse: secousses(t, [tP, 30], [tY, 80]), vue: cles(t, {}, [[T5B, pt([0, BL + 4.6, 0], 78, 1130, { az: -.06 })], [tY - .08, pt([0, BL + 4.6, 0], 94, 1130, { az: .02 }), .16, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tY - .1, { right: [1.25, 1.5, .05, 0, .05, 1], left: [.7, .3, 1.4, 0, .2], nod: .04 }, .12)])); m.sway(t + 22, 1.5); mine(m, 'crie', t); }, avant: () => { surEcran(carte, 780, 960, 11.6, 210 * tape(t, T5B + .06, .1, 1.5) * (1 + .05 * pouls(t)), { rz: .08 * Math.sin(t * 19), ry: -.15 + .1 * Math.sin(t * 3) }); carte.visible = true; n(t, w(5, 6), { Y: 385, larg: 820, D: 11.4, t1: tY - .15 }); n2(t, [tY, w(5, 10)], 385, 11.4); }, dessus: () => flash(t, tY, .4, .07) }; };
  });

  /* ---------- 6. Le snippet : trois prises, stalak.app ---------- */
  const T7 = [w(6, 2) - .06, w(6, 2) + .16, w(6, 3) + .06, w(6, 4) - .03];
  plan('foire', TP[5], T7[0], g => {
    const n = titre(g, 'THE SNIPPET', 'jaune'), tS = w(6, 1), et = etoiles(g, 9, 1); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ff9500', '#ff7a1a', 540, 960), vignette: .12, m: { x: 0, z: 1, s: .9, sol: FO }, secousse: secousses(t, [tS, 80]), vue: cles(t, {}, [[TP[5], pt([0, FO + 4.8, 0], 82, 1130, { az: .05 })], [tS - .05, pt([0, FO + 4.8, 0], 100, 1130, { az: -.02 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .4, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: -.06 }]]])); mine(m, 'crie', t); }, avant: () => { n(t, tS, { Y: 370, larg: 960, D: 11 }); et(t, [[-4, FO + 8, 4], [4, FO + 8, 4], [-4, FO + 2.6, 4], [4, FO + 2.6, 4]], t > tS); } });
  });
  se.troisPrises(T7, ['montagne', 'foire', 'banquise:libre']);
  se.montage(T7[3], TP[6], { clac: CLAC, nom: w(6, 4), neufs: [2, 4] });

  /* ---------- 7. Ses camarades en font une danse ---------- */
  const T7B = w(7, 8) - .05, fo = A.foule(20, null, {}); fo.children.forEach(c => { if (/tel|ecran/.test(c.userData.piece)) c.visible = false; });
  const danse = (g, t, s0, nb, haut = 0) => { if (fo.parent !== g) g.add(fo); fo.visible = true; const b = t / TEMPS * Math.PI, s = Math.sin(b), v = Math.abs(Math.sin(b)); fo.regle(i => { const l = Math.floor(i / 5), c = i % 5 - 2, on = i < nb; return { x: (c + (l % 2) * .5 - (l % 2 ? .25 : 0)) * 2.35 + .35 * s, y: on ? s0 + .5 * v + haut * l : -99, z: 2.2 - l * 2.5, ry: .3 * s, penche: .13 * s, ech: .84, bras: .5 + .5 * s, bras2: .5 - .5 * s, vague: .3 * s, ecrase: .05 * (1 - v) }; }); };
  plan('foire', TP[6], T7B, g => {
    const tD = w(7, 7), n0 = titre(g, 'HIS CLASS...', 'blanc'), n = nom(g, ['A', 'DANCE!'], ['blanc', 'jaune'], 720); lampe(g, 70, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [w(7, 2), 24], [tD, 60]), vue: cles(t, {}, [[TP[6], pt([0, FO + 4.2, 0], 74, 1130, { az: -.14, el: .12 })], [TP[6], pt([0, FO + 4.2, 0], 88, 1130, { az: .06, el: .1 }), 2.1]]),
      avant: () => { danse(g, t, FO, Math.round(lerp(4, 20, inv(t, TP[6], tD))), .5); n0(t, w(7, 2), { Y: 385, larg: 860, D: 11.6, t1: w(7, 6) - .14 }); n(t, [w(7, 6), tD], 385, 11.6); } });
  });
  plan('banquise:libre', T7B, TP[7], g => {
    const af = affiche(g, '000,000', 'VIDEOS', 'jaune'), tT = w(7, 10), tV = w(7, 11), et = etoiles(g, 9, 1); lampe(g, 75, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [tT + .2, 80], [tV, 34]), vue: cles(t, {}, [[T7B, pt([0, BL + 4.2, 0], 92, 1160, { az: .1, el: .12 })], [T7B, pt([0, BL + 4.2, 0], 74, 1160, { az: -.05, el: .13 }), 1.3]]),
      avant: () => { danse(g, t, BL, 20, .5); af(t, 3e5 * doux(inv(t, T7B, tT + .2)), { Y: 365, larg: 860, t0: T7B + .05, tl: tV, sous: .9, coups: [tT + .2] }); et(t, [[-4.6, BL + 9, 3], [4.6, BL + 9, 3], [-4.8, BL + 6, 3], [4.8, BL + 6, 3]], t > tT + .2); } });
  });

  /* ---------- 8. Qui la fait dans la zone d'en-but ? Un casque, et un « ? » ---------- */
  const cq = C.casqueFoot(2.3), st = C.stade(font), qk = devant(calme(relief('?', { teinte: 'jaune', neige: true, fin: 1.6, prof: .3 }))); put(cq, new THREE.SphereGeometry(2.42, 40, 30), toon(0x14161f), [0, -.15, 0], { piece: 'ombre' }); cq.traverse(m => { if (m.isMesh) m.userData.perso = true; });
  plan('montagne', TP[7], TP[8], g => {
    const n = titre(g, 'GUESS WHO...', 'blanc'), n2 = nom(g, ['END', 'ZONE?!'], ['blanc', 'rouge'], 880), tE = w(8, 6), tZ = w(8, 7); g.add(st); lampe(g, 50, 0xfff0dc, [0, 12, 14]);
    return t => { const b = Math.sin(t / TEMPS * Math.PI); return { vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [TP[7] + .1, 40], [tE, 60], [tZ, 40]), vue: cles(t, {}, [[TP[7], pt([0, MG + 4.2, 0], 70, 1130, { az: .12, el: .12 })], [TP[7], pt([0, MG + 4.2, 0], 92, 1130, { az: -.03, el: .1 }), 1.6]]),
      avant: () => { st.position.set(0, MG, 0); const u = elan(inv(t, TP[7] - .05, TP[7] + .22)); met(g, devant(cq), [.9 * b, MG + 3.1 + 9 * (1 - u) + .6 * Math.abs(b), 2.4], [0, .5 * b, .14 * b], 1.15); if (qk.parent !== g) g.add(qk); qk.visible = true; qk.position.set(.9 * b, MG + 3.0 + 9 * (1 - u) + .6 * Math.abs(b), 6.0); qk.rotation.set(0, .3 * b, .08 * Math.sin(t * 9)); qk.scale.setScalar(2.4 * (1 + .1 * pouls(t))); n(t, w(8, 1), { Y: 385, larg: 860, D: 11.4, t1: tE - .15 }); n2(t, [tE, tZ], 385, 11.4); } }; };
  });

  /* ---------- 9. Lui, en vrai ---------- */
  plan('banquise:libre', TP[8], TP[9], g => {
    const f = photo(g, 'travis-kelce'), n = nom(g, ['TRAVIS', 'KELCE'], ['blanc', 'jaune'], 960), tK = w(9, 1), et = etoiles(g, 9, 1); lampe(g);
    return t => { const u = elan(inv(t, TP[8] - .04, TP[8] + .16)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 1000), vignette: .12, secousse: secousses(t, [TP[8] + .1, 60], [tK, 84]), vue: cles(t, {}, [[0, pt([0, BL + 5, 0], 80, 1000)]]),
      avant: () => { f(t, { X: 540, Y: lerp(2300, 1110, u) + 14 * Math.abs(Math.sin(t / TEMPS * Math.PI)), larg: 860 * (1 + .1 * inv(t, TP[8], TP[9]) + (t > tK ? .07 * Math.exp(-(t - tK) * 8) : 0)), rz: .03 * Math.sin((t - TP[8]) * 4) }); n(t, [w(9, 0) + .03, tK], 310, 11); et(t, [[-4.0, BL + 9.3, 4], [4.0, BL + 9.3, 4], [-4.2, BL + 4, 4], [4.2, BL + 4, 4]], t > tK); }, dessus: () => flash(t, tK, .5, .08) }; };
  });

  /* ---------- 10. La remise des diplômes : le cadeau s'ouvre ---------- */
  const T10B = w(10, 5) - .05, T10C = w(10, 7) - .05, pD = plat();
  const eleves = A.foule(12, null, { dos: true }), classe = (g, t, s0, u = .2) => { if (eleves.parent !== g) g.add(eleves); eleves.visible = true; eleves.children.forEach(c => { if (/tel|ecran/.test(c.userData.piece)) c.visible = false; }); eleves.regle(i => { const l = Math.floor(i / 6), h = rng(i * 7 + 2)(); return { x: ((i % 6) - 2.5 + (l % 2) * .5) * 2.0, y: s0 - 1.2 - l * .5 + .3 * u * Math.abs(Math.sin(t / TEMPS * Math.PI + h * 2)), z: 4.2 + l * 1.7, ry: Math.PI, ech: .74, bras: .2 + .8 * u, bras2: .2 + .8 * u }; }); };
  plan('montagne', TP[9], T10B, g => {
    const n0 = titre(g, 'SO...', 'blanc'), n = titre(g, 'GRADUATION', 'jaune'), tG = w(10, 1); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 0, s: .86, sol: MG }, secousse: secousses(t, [tG, 50], [w(10, 2), 24]), vue: cles(t, {}, [[TP[9], pt([0, MG + 4.6, 0], 76, 1100, { az: -.1, el: .06 })], [TP[9], pt([0, MG + 4.6, 0], 88, 1100, { az: .03, el: .06 }), 1.1]]),
      regle: m => { coiffe(m, true); applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .8, 0, .4], left: [1.4, .7, .8, 0, .4] }]], p(tG, { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1], tilt: .08 }, .16)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { classe(g, t, MG, t > tG ? .7 : .1); n0(t, TP[9] + .04, { Y: 385, larg: 400, t1: tG - .14 }); n(t, tG, { Y: 385, larg: 900, D: 11.4 }); } });
  });
  plan('montagne', T10B, T10C, g => {
    const tD = w(10, 6), n = titre(g, 'HIS DIPLOMA...', 'blanc'); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, m: { x: -.7, z: 0, s: .86, sol: MG }, secousse: secousses(t, [tD, 36]), vue: cles(t, {}, [[T10B, pt([0, MG + 4.6, 0], 86, 1130, { az: .08 })], [T10B, pt([0, MG + 4.6, 0], 96, 1130, { az: -.02 }), .8]]),
      regle: m => { coiffe(m, true); applique(m, suite(t, [[-9, ['repos', { right: [1.4, .9, .6, 0, .7], left: [1.9, 1.0, .1, 0, .1], turn: .15 }]]])); m.sway(t + 22, 2); mine(m, 'malicieux', t); }, avant: m => { if (di.parent !== g) g.add(di); di.visible = true; enMain(m, 1, di, { k: -1, s: .62, rz: .5 + .1 * Math.sin(t * 8), dx: .1, dy: .5, dz: .8 }); n(t, tD, { Y: 385, larg: 900, D: 11.4 }); } });
  });
  plan('foire', T10C, TP[10], g => {
    const tP = w(10, 9), n0 = titre(g, 'AND...', 'blanc'), n = titre(g, 'PLATINUM!', 'jaune'), et = etoiles(g, 9, 1.1), pf = bouffeeD(g, 14); g.add(pD); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const f = t >= tP - .04, v = inv(t, tP - .04, tP + .75), k = elan(inv(t, tP - .04, tP + .2)), a = inv(t, T10C, tP); return { vide: true, seul: true, m: {}, calque: rayons(t, f ? '#8a4dff' : '#ffb81c', f ? '#5f2bd6' : '#ff7a1a', 540, 1000), vignette: .14, secousse: f ? secousses(t, [tP, 100], [w(10, 10), 34]) : [9 * a * Math.sin(t * 71), 8 * a * Math.cos(t * 63)], vue: cles(t, {}, [[T10C, pt([0, FO + 4.6, 0], 80, 1100, { az: .05 })], [tP - .04, pt([0, FO + 4.6, 0], 100, 1100, { az: 0 }), .14, sortie]]),
      avant: () => { cadeau(g, t, [0, FO - 1.2 * k, 0], { s: 1.0 + .08 * a, ry: -.3 + .1 * Math.sin(t * 30) * a * (f ? 0 : 1), ouvre: v, saut: f ? 0 : 1 + 2 * a }); met(g, pD, [0, FO + lerp(1.5, 6.6, k), 2.2], [0, .22 * Math.sin(t * 4), 0], f ? .92 * k * (1 + .2 * Math.exp(-(t - tP) * 7)) : 0); pf(t, tP, [0, FO + 4, 3], 1.4, .35); n0(t, T10C + .05, { Y: 385, larg: 460, t1: tP - .14 }); n(t, tP, { Y: 330, larg: 940, D: 11 }); et(t, [[-4, FO + 9, 4], [4, FO + 9, 4], [-4.2, FO + 1.6, 4], [4.2, FO + 1.6, 4]], f); }, dessus: () => flash(t, tP, .7, .09) }; };
  });

  /* ---------- 11. Et toi, depuis combien de temps ? Le chronomètre repart ---------- */
  const T11B = w(11, 2) - .05, T11C = w(11, 8) - .06;
  plan('banquise:libre', TP[10], T11B, g => {
    const n = nom(g, ['15', 'MINUTES'], ['jaune', 'blanc'], 940); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 1000), vignette: .12, secousse: secousses(t, [TP[10] + .04, 40], [w(11, 1), 40]), vue: cles(t, {}, [[TP[10], pt([0, BL + 5, 0], 84, 1100, { az: .06 })], [TP[10], pt([0, BL + 5, 0], 100, 1100, { az: -.02 }), 1.0]]),
      avant: () => { ch.regle(15 * inv(t, TP[10], w(11, 1))); met(g, ch, [0, BL + 4.7, 0], [0, .1 * Math.sin(t * 3), .04 * Math.sin(t * 16)], 1.05); n(t, [TP[10] + .03, w(11, 1)], 385, 11.8); } });
  });
  plan('montagne', T11B, T11C, g => {
    const tY = w(11, 7), n = titre(g, 'HOW LONG?', 'rouge'), n2 = titre(g, 'YOURS?', 'jaune', { graine: 5 }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#22b573', '#168a55', 540, 960), vignette: .12, m: { x: 0, z: 1, s: .92, sol: MG }, secousse: secousses(t, [w(11, 3), 40], [tY, 74]), vue: cles(t, {}, [[T11B, pt([0, MG + 5, 0], 84, 1100, { az: -.05 })], [tY - .05, pt([0, MG + 5.4, 0], 106, 1060, { az: .02 }), .14, sortie]]),
      regle: m => { coiffe(m, false); applique(m, suite(t, [[-9, ['repos', { right: [1.25, 1.5, .05, 0, .05, 1], left: [.7, .3, 1.4, 0, .2], nod: .04 }]]])); m.sway(t + 22, 1.5); mine(m, 'crie', t); }, avant: () => { n(t, w(11, 3) - .06, { Y: 330, larg: 860, D: 10.4, t1: tY - .14 }); n2(t, tY, { Y: 320, larg: 720, D: 10.4 }); } });
  });
  plan('iglooStudio', T11C, FIN, g => {
    const n = nom(g, ['I', 'SAID...'], ['blanc', 'jaune'], 760); lampe(g, 60, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, k = doux(inv(t, T11C, FIN - .35)); return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [T11C + .06, 24 * inv(u, 0, -.2)]), vue: cles(t, {}, [[T11C, pt([.2, IG + 1, 0], 88, 1420, { az: -.08, el: .06 })], [T11C + .1, CA1, FIN - T11C - .16, doux]]),
      regle: m => { coiffe(m, false); applique(m, suite(0, [[-9, ['repos', TIENT]]])); m.sway(u + 22, 2); mine(m, 'malicieux', u); }, avant: () => { auMur(g, u, 15 * k); n(t, [w(11, 8), w(11, 9)], 330, 12, FIN - .3); } }; };
  });

  /* ---------- les sous-titres, la question ouverte, l'image ---------- */
  const SOUS = sousTitres({ 1: '~He made|~a hit|~in fifteen|~MINUTES.', 2: '~And his|~high school|~diploma|came with|~a SURPRISE.', 3: '~310babii.|~In his|~bedroom.|~No lyrics.|He opens|BandLab|~and just|~GOES.', 4: '~Fifteen minutes,|~“Soak City”|~is done.|~So it|~blows up, right?', 5: '~Not yet.|He still has|to do|~the part|~YOU skip.', 6: '~The SNIPPET.|Three takes,|stalak dot app|cuts yours|on the beat.', 7: 'His?|~His classmates|turn it into|~a DANCE.|Three hundred|~thousand videos.', 8: '~Then|~guess who|hits it|in the|~END ZONE.', 9: '~Travis KELCE.', 10: '~So,|~graduation day.|~He gets|~his diploma…|~and a|~PLATINUM plaque.', 11: '~Fifteen minutes.|~How long|you been|~on YOURS?|~I said…' },
    ['came', 'BandLab', 'still', 'takes,', 'stalak.app', 'beat.', 'His?', 'turn', 'hundred', 'hits', 'been']);
  const RAPPEL = [[TP[2], T7[0] - .3], [TP[6], w(10, 7) - .1]];
  const image = (t, { nu = false, miniature = false } = {}) => { toq.visible = false; ch.visible = false; return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { RAPPEL.forEach(([a, b]) => bandeau("WHAT'S THE SURPRISE?", inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[6] ? 1 : 0)); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
