// Vidéo « Luh Tyler made his hit songs on his PHONE », version 2 (28/12/2026), son visage dès le hook (29/12) : comment un ado qui n'essaie même pas finit chez Atlantic ?
// La voix commande tout : temps-t.json donne le début de chaque mot. La porte d'Atlantic reste fermée jusqu'aux dernières secondes.
// Une vraie photo de l'artiste (licence libre, photos/LISEZMOI.md), seulement découpée ; jamais dessiné, sa musique ne passe pas.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { coche } from '../../tools/mascotte3d/objets-argent.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargePhotos } from './photos.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as P from '../../tools/mascotte3d/objets-telephone.js';
import * as R from '../../tools/mascotte3d/objets-enterrement.js';

export { W, H };
export const IPS = 30, IMAGES = 972, BATTEMENTS = 84;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 8, mot: 'beat.' } }), { sc, font, x, FIN, TP, TEMPS, bt, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p } = se, PH = await chargePhotos(base, ['luh-tyler']);
  const sol = l => sc.lieu(l).sol, MG = sol('montagne'), IG = sol('iglooStudio'), FO = sol('foire'), BL = sol('banquise:libre'), RU = sol('rue:vide'), RM = sol('rue:matin'), MN = sol('montagne:nuit'), MR = sol('mer'), CLAC = 55 * TEMPS;
  const appli = P.ecranAppli(), tel = devant(U.telGlace(appli, { coque: 0x14161f })), pose = (g, pos, rot, s) => { if (tel.parent !== g) g.add(tel); tel.visible = s > .02; tel.position.set(...pos); tel.rotation.set(...rot); tel.scale.setScalar(Math.max(.01, s)); return tel; };
  const DOIGT = { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08 }, HAUSSE = { right: [1.5, .7, 1.2, 0, .3], left: [1.5, .7, 1.2, 0, .3], tilt: .12 };
  const photo = (g, qui) => { const q = calme(PH[qui]()); g.add(q); return (t, { X = 540, Y = 960, larg = 900, D = 13, rz = 0, ry = 0, vu = true } = {}) => { q.visible = vu; if (vu) surEcran(q, X, Y, D, larg, { rz: rz + .008 * Math.sin(t * 3.1), ry: ry + .03 * Math.sin(t * 1.9) }); return q; }; };
  // La porte d'Atlantic : k = 0 fermée, 1 ouverte. Un « ? » rouge dessus tant qu'on ne sait pas.
  const porte = devant(A.porte(font, { texte: 'ATLANTIC' })), qm = devant(calme(relief('?', { teinte: 'rouge', neige: true, fin: 1.6, prof: .3 }))); porte.traverse(m => { if (m.isMesh) m.userData.perso = true; });
  const met = (g, t, { x: X = 0, y, z = -2.4, s = .82, k = 0, q = 1, rz = 0 }) => { if (porte.parent !== g) g.add(porte); if (qm.parent !== g) g.add(qm); porte.visible = true; porte.position.set(X, y, z); porte.rotation.set(0, 0, rz); porte.scale.setScalar(s); porte.battants.forEach((b, i) => { b.rotation.y = (i ? 1 : -1) * 1.95 * k; }); qm.visible = q > .02; qm.position.set(X, y + 3.3 * s, z + 1.2 * s); qm.rotation.set(0, .3 * Math.sin(t * 2.6), .07 * Math.sin(t * 5)); qm.scale.setScalar(Math.max(.01, 3.4 * s * q * (1 + .05 * pouls(t)))); };

  /* ---------- 1. Un téléphone minuscule dans la neige ---------- */
  const QUESTION = [['LUH', 'blanc', 262, 215, 330], ['TYLER', 'jaune', 690, 215, 480], ['MADE HIS', 'blanc', 300, 368, 420], ['HIT SONGS', 'blanc', 760, 368, 440], ['ON HIS', 'blanc', 260, 530, 340], ['PHONE', 'jaune', 710, 530, 510]], T1 = [w(1, 0) + .04, w(1, 1), w(1, 2), w(1, 4), w(1, 6), w(1, 8)], GROS = {};
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Y, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = T1[i + 1] - .13, z = b ? doux(inv(t, part, part + .16)) : 1, [L0, Y0] = b ?? [L, Y]; surEcran(m, lerp(540, X, z), lerp(Y0, Y, z), lerp(10, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const S1 = { x: -1.7, z: 0, s: .86, sol: MG, ry: .3 }, CA1 = pt([0, MG + 1, 0], 80, 1400, { az: .05, el: .07, roulis: -.006 }), P1 = [2.1, MG + 1.5, 2.0];
  const LOIN = { right: [1.5, .7, .4, 0, .5], left: [1.1, 1.2, -.1, 0, .2, 1], turn: .22, nod: .16 };
  const auSol = (g, t) => { appli.peint(t); pose(g, P1, [-.12, -.25, -.1 + .06 * Math.sin(t * 24) * Math.exp(-(((bt(t) % 2 + 2) % 2) * TEMPS * 5))], .4); };
  plan('montagne', 0, TP[1], g => {
    const mots = motParMot(g), et = etoiles(g, 5, .8), f = photo(g, 'luh-tyler'); lampe(g, 40, 0xfff0dc, [0, 11, 13]); const tP = w(1, 8), tN = w(1, 2) - .05;
    // Son vrai visage dès la première image, en grand pendant son nom ; puis il se range à droite, au-dessus du téléphone (demande du 29/12, 2 h 18).
    const lui = t => { const k = doux(inv(t, tN, tN + .2)); f(t, { X: lerp(540, 830, k), Y: lerp(1130, 905, k), D: 8.6, larg: lerp(900 * (1 + .05 * inv(t, 0, tN)) * (1 + .05 * Math.exp(-Math.abs(t - T1[1]) * 14)), 400 * (1 + .05 * pouls(t)), k), rz: lerp(-.03, .05, k) }); };
    return t => ({ vide: true, calque: voile(.5, 860), m: { ...S1, y: -9 * (1 - elan(inv(t, tN, tN + .22))) }, secousse: secousses(t, [T1[1], 34], [T1[3], 24], [tP, 74]), vue: cles(t, {}, [[0, CA1], [0, pt([0, MG + 1, 0], 86, 1420, { az: -.04, el: .06, roulis: .006 }), tP - .05], [tP - .04, pt([.5, MG + 1, 0], 92, 1440, { az: .02, el: .06 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', LOIN]], p(w(1, 3), { ...LOIN, right: [2.2, .6, .4, 0, .2], nod: .1, tilt: .08 }, .2), p(tP - .05, { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1], turn: .2, nod: -.06 }, .14)])); m.sway(t + 22, 2); mine(m, 'surpris', t); }, avant: () => { auSol(g, t); if (t < tN + .1) tel.visible = false; lui(t); mots(t); et(t, [[1.0, MG + 3.4, 3], [3.6, MG + 3.4, 3], [3.9, MG + 1.0, 3.2]], t > tP); }, dessus: () => flash(t, tP, .4, .07) });
  });

  /* ---------- 2. Lui : même pas en train d'essayer ---------- */
  plan('banquise:libre', TP[1], TP[2], g => {
    const f = photo(g, 'luh-tyler'), n = nom(g, ['NOT', 'TRYING'], ['rouge', 'blanc'], 940), n2 = titre(g, 'A RAPPER?', 'jaune'), tT = w(2, 4), tR = w(2, 8); lampe(g);
    return t => { const u = elan(inv(t, TP[1] - .04, TP[1] + .18)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff5c8a', '#e0306a', 540, 960), vignette: .12, secousse: secousses(t, [TP[1] + .1, 40], [tT, 50], [tR, 30]), vue: cles(t, {}, [[0, pt([0, BL + 5, 0], 80, 1000)]]),
      avant: () => { f(t, { X: 540, Y: lerp(2300, 1080, u) + 14 * Math.abs(Math.sin(bt(t) * Math.PI)), larg: 880 * (1 + .08 * inv(t, TP[1], TP[2]) + .06 * Math.exp(-Math.max(0, t - tT) * 8) * (t > tT ? 1 : 0)), rz: .03 * Math.sin((t - TP[1]) * 4) }); n(t, [w(2, 2), tT], 300, 11.4, tR - .16); n2(t, tR, { Y: 300, larg: 860, D: 11.4 }); } }; };
  });

  /* ---------- 3. Comment il finit chez Atlantic, à dix-sept ans ? La porte est fermée ---------- */
  plan('rue:matin', TP[2], TP[3], g => {
    const tA = w(3, 7), t7 = w(3, 9), n0 = titre(g, 'SO HOW?', 'blanc'), n2 = titre(g, 'AT 17?!', 'rouge'); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, calque: voile(.45, 800), m: { x: -2.9, z: 1.6, s: .66, sol: RM, ry: .35 }, secousse: secousses(t, [tA, 60], [t7, 84]), vue: cles(t, {}, [[TP[2], pt([0, RM + 4.6, 0], 78, 1200, { az: .12, el: .03 })], [tA - .06, pt([0, RM + 4.6, 0], 92, 1200, { az: -.03, el: .03 }), .16, sortie], [t7 - .06, pt([0, RM + 4.6, 0], 104, 1200, { az: .02, el: .03 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...HAUSSE, turn: .3 }]], p(tA - .06, { right: [.7, .4, 1.2, 0, .2], left: [1.9, .8, .3, 0, .1, 1], turn: .35 }, .14), p(t7 - .05, { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1], turn: .2 }, .14)])); m.sway(t + 22, 1.5); mine(m, t < tA ? 'malicieux' : 'surpris', t); }, avant: () => { met(g, t, { x: .7, y: RM, k: 0, rz: .012 * Math.sin(t * 40) * Math.exp(-Math.max(0, t - tA) * 5), q: elan(inv(t, tA + .05, tA + .25)) }); n0(t, w(3, 1), { Y: 330, larg: 720, t1: t7 - .16 }); n2(t, t7, { Y: 330, larg: 760 }); }, dessus: () => flash(t, t7, .4, .07) });
  });

  /* ---------- 4. Ses potes rappent tous sur une appli… cachée ---------- */
  const po = A.foule(2, null, {}), duo = (g, t, s0, { x: X = 2.5, z = 0, ech = 1.8, bras = () => 1 } = {}) => { if (po.parent !== g) g.add(po); po.visible = true; po.regle(i => { const s = i ? 1 : -1, b = Math.abs(Math.sin(bt(t) * Math.PI + i * 1.2)); return { x: s * X + .75, y: s0 + .4 * b, z, ry: -s * .3, penche: .07 * Math.sin(bt(t) * Math.PI + i * 2), ech, bras: bras(i), bras2: .3 + .6 * b }; }); };
  po.ecran.material = new THREE.MeshBasicMaterial({ map: appli });
  const cache = U.ecranTitre([['?', 330, '#ffd23f', 330], ['SECRET', 610, '#fff', 92], ['APP', 720, '#ffb0b6', 92]]), telQ = devant(U.telGlace(cache, { coque: 0xffc93a })), T4B = w(4, 6) - .05;
  plan('montagne:nuit', TP[3], T4B, g => {
    const n = nom(g, ['HIS', 'FRIENDS'], ['blanc', 'jaune'], 900), no = Array.from({ length: 6 }, () => { const b = devant(O.bouleNote(.85)); g.add(b); return b; }); lampe(g, 70, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 780), secousse: secousses(t, [w(4, 1), 34], [w(4, 3), 34]), vue: cles(t, {}, [[TP[3], pt([0, MN + 4.6, 0], 80, 1120, { az: -.12 })], [TP[3], pt([0, MN + 4.6, 0], 96, 1120, { az: .03 }), 1.4]]),
      avant: () => { duo(g, t, MN, { bras: () => .8 }); no.forEach((b, i) => { const h = rng(i * 13 + 2), k = ((t - TP[3]) * 1.1 + i / 6) % 1; b.visible = k > .12 && k < .88; if (b.visible) { b.position.set((h() - .5) * 8, MN + 5.8 + 3.2 * k, 1.5); b.rotation.z = .4 * Math.sin(k * 7 + i); b.scale.setScalar(Math.sin(k * Math.PI) ** .5); } }); n(t, [TP[3] + .04, w(4, 1)], 385, 12.5); } });
  });
  plan('foire', T4B, TP[4], g => {
    const n = nom(g, ['WHAT', 'APP?'], ['blanc', 'jaune'], 900), n2 = titre(g, 'TRY IT!', 'vert'), tT = w(4, 8), mu = [-1, 1].map(s => { const m = devant(A.main(font, '', { cote: s, manche: s < 0 ? 0xd8424f : 0x2f9e5b, L: 11 })); g.add(m); return m; }); g.add(telQ); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 960), vignette: .12, secousse: secousses(t, [T4B + .06, 40], [tT, 60]), vue: cles(t, {}, [[T4B, pt([0, FO + 5, 0], 82, 1090, { az: -.08 })], [tT - .05, pt([0, FO + 5, 0], 98, 1090, { az: .03 }), .16, sortie]]),
      avant: () => { const u = elan(inv(t, T4B - .02, T4B + .2)), k = elan(inv(t, tT - .1, tT + .1)); telQ.visible = true; surEcran(telQ, 540, lerp(2100, 1020, u), 11.6, 88 * (1 + .1 * k + .04 * pouls(t)), { rz: .05 * Math.sin(t * 11), ry: .2 * Math.sin(t * 2.6) }); mu.forEach((m, i) => { const s = i ? -1 : 1, v = elan(inv(t, T4B + .1, T4B + .3)); m.visible = v > .03; surEcran(m, 540 + s * lerp(1100, 400 - 26 * k, v), 1130 + 60 * i, 11, 78, { rz: s * .04 * Math.sin(t * 9) }); }); n(t, [T4B + .06, w(4, 7)], 385, 11.8, tT - .15); n2(t, tT, { Y: 395, larg: 720, D: 11.4 }); } });
  });

  /* ---------- 5. BandLab, gratuit ; un beat, juste pour rire ---------- */
  const T5B = w(5, 2) - .05, T5C = w(5, 8) - .05, eb = P.ecranBeat(), telB = devant(U.telGlace(eb, { coque: 0x14161f }));
  plan('montagne', TP[4], T5B, g => {
    const n = titre(g, 'BANDLAB', 'blanc'), n2 = titre(g, 'FREE!', 'vert', { graine: 6 }), tF = w(5, 1), et = etoiles(g, 8, .9); g.add(telQ); lampe(g);
    return t => { const u = inv(t, TP[4] - .04, TP[4] + .24), a = Math.PI * sortie(u), k = 1 + .3 * elan(inv(t, tF - .06, tF + .12)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff9500', '#ff7a1a', 540, 960), vignette: .12, secousse: secousses(t, [TP[4] + .12, 74], [tF, 54]), vue: cles(t, {}, [[TP[4], pt([0, MG + 5, 0], 86, 1060, { az: .08 })], [TP[4], pt([0, MG + 5, 0], 98, 1060, { az: -.03 }), 1.0]]),
      avant: () => { appli.peint(t); const f = a > Math.PI / 2; telQ.visible = !f; telQ.position.set(0, MG + 4.3, 0); telQ.rotation.set(0, a, 0); telQ.scale.setScalar(.8); pose(g, [0, MG + 4.3, 0], [0, a - Math.PI + (u >= 1 ? .12 * Math.sin(t * 3) : 0), .03 * Math.sin(t * 6)], f ? .8 * k * (1 + .04 * pouls(t)) : 0); n(t, TP[4] + .1, { Y: 385, larg: 860, D: 11.6 }); n2(t, tF, { X: 790, Y: 1330, larg: 420, D: 9.6, rz: .12 }); et(t, [[-3.9, MG + 8.6, 4], [3.9, MG + 8.6, 4], [-3.9, MG + 1.6, 4], [3.9, MG + 5, 4]], u >= 1); }, dessus: () => flash(t, TP[4] + .1, .4, .07) }; };
  });
  plan('foire', T5B, T5C, g => {
    const n = titre(g, 'ONE BEAT', 'rouge'), tB = w(5, 5), ma = devant(A.main(font, '', { cote: -1, manche: 0x1f6fd6, L: 12 })); g.add(telB, ma); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const k = elan(inv(t, w(5, 3) - .1, w(5, 3) + .14)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, secousse: secousses(t, [w(5, 3) + .1, 40], [tB, 40]), vue: cles(t, {}, [[T5B, pt([0, FO + 5, 0], 88, 1080, { az: -.08 })], [T5B, pt([0, FO + 5, 0], 102, 1080, { az: .04 }), 1.3]]),
      avant: () => { eb.peint(t); telB.position.set(-.3, FO + 4.6, 0); telB.rotation.set(0, .12 * Math.sin(t * 2.6), .03 * Math.sin(t * 5) - .06 * k); telB.scale.setScalar(.92 * (1 + .05 * pouls(t))); ma.position.set(lerp(11, 3.1, k), FO + 4.4, 1.2); ma.rotation.z = -.12; n(t, tB, { Y: 390, larg: 800, D: 11.8 }); } }; };
  });
  plan('mer', T5C, TP[5], g => {
    const n = nom(g, ['JUST', 'FOR', 'FUN'], ['blanc', 'blanc', 'jaune'], 900); lampe(g, 40, 0xfff0dc, [0, 12, 13]);
    return t => { const b = Math.sin((t - T5C) * 11); return { vide: true, calque: rayons(t, '#22c1d6', '#1290a5', 540, 960), vignette: .12, m: { x: 0, z: 1, y: .7 * Math.abs(b), s: .92, sol: MR }, secousse: secousses(t, [w(5, 10), 40]), vue: cles(t, {}, [[0, pt([0, MR + 5.2, 0], 94, 1110, { az: .03 })]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { right: [2.2 + .4 * b, .5, .3, 0, .1], left: [2.2 - .4 * b, .5, .3, 0, .1], tilt: .14 * b }]]])); m.sway(t + 22, 2); mine(m, 'rire', t); }, avant: () => n(t, [T5C + .03, w(5, 9), w(5, 10)], 385, 11.8) }; };
  });

  /* ---------- 6. Celui qui explose ? Un sample de série policière ---------- */
  const T6B = w(6, 6) - .05, si = P.sirene(); si.traverse(m => { if (m.isMesh) m.userData.perso = true; });
  plan('montagne:nuit', TP[5], T6B, g => {
    const n = titre(g, 'BLOWS UP?', 'jaune'), tU = w(6, 4), pf = bouffeeD(g, 16), et = etoiles(g, 9, 1); lampe(g, 70, 0xfff0dc, [0, 12, 13]);
    return t => { const v = Math.max(0, t - tU), k = t < tU ? 1 + .16 * inv(t, TP[5], tU) : 1 + .35 * Math.exp(-v * 5); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff7a1a', 540, 1000), vignette: .14, secousse: t < tU ? [5 * Math.sin(t * 71), 5 * Math.cos(t * 63)] : secousses(t, [tU, 90]), vue: cles(t, {}, [[TP[5], pt([0, MN + 5, 0], 80, 1060, { az: .06 })], [tU - .04, pt([0, MN + 5, 0], 98, 1060, { az: -.02 }), .14, sortie]]),
      avant: () => { appli.peint(t); pose(g, [0, MN + 4.4, 0], [0, .1 * Math.sin(t * 3), t < tU ? .05 * Math.sin(t * 46) : .03 * Math.sin(t * 6)], .82 * k); pf(t, tU, [0, MN + 4.6, 1.5], 1.6, .5); n(t, tU, { Y: 390, larg: 860, D: 11 }); et(t, [[-3.9, MN + 8.4, 4], [3.9, MN + 8.4, 4], [-4, MN + 2, 4], [4, MN + 2, 4]], t > tU + .1); }, dessus: () => flash(t, tU, .5, .08) }; };
  });
  plan('rue:vide', T6B, TP[6], g => {
    const n0 = titre(g, 'IT SAMPLES...', 'blanc'), n = titre(g, 'A COP SHOW?!', 'jaune', { graine: 5 }), tC = w(6, 9); lampe(g, 50, 0xffffff, [0, 12, 14]);
    return t => { const r = Math.sin(t * 13) > 0, a = t > tC - .06, u = elan(inv(t, tC - .1, tC + .1)); return { vide: true, calque: rayons(t, !a ? '#122350' : r ? '#2f6bff' : '#ff3b4a', !a ? '#0c1838' : r ? '#1c46b8' : '#b81226', 540, 1000), vignette: a ? .14 : .4, m: { x: 0, z: 0, s: .8, sol: RU }, secousse: secousses(t, [tC, 80]), vue: cles(t, {}, [[T6B, pt([0, RU + 4.6, 0], 82, 1080, { az: .08 })], [tC - .05, pt([0, RU + 4.8, 0], 98, 1090, { az: -.02 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.3, .6, 1.4, 0, .4], left: [.7, .3, 1.4, 0, .2], tilt: .14 }]], p(tC - .06, { right: [2.4, .3, .5, 0, .1], left: [2.4, .3, .5, 0, .1] }, .12)])); m.sway(t + 22, 1.5); mine(m, a ? 'surpris' : 'malicieux', t); m.root.updateMatrixWorld(true); }, avant: m => { if (si.parent !== g) g.add(si); const h = m.head.localToWorld(V(0, 4.1, 0)); si.visible = u > .03; si.tourne(t); si.position.set(h.x, h.y - .3, h.z); si.rotation.set(0, 0, 0); si.scale.setScalar(Math.max(.01, .5 * u)); n0(t, T6B + .05, { Y: 385, larg: 820, D: 11.6, t1: tC - .14 }); n(t, tC, { Y: 385, larg: 920, D: 10.6 }); } }; };
  });

  /* ---------- 7. « Law and Order, Part Two » : trente-trois millions ---------- */
  const T7B = w(7, 5) - .05, loi = P.ecranLoi(), tM = w(7, 6);
  const im = P.immeuble(), foule = A.foule(16, null, { dos: true }), gens = (g, t, s0, u, dz = 0) => { if (foule.parent !== g) g.add(foule); foule.visible = true; foule.regle(i => { const h = rng(i * 13 + 5), l = Math.floor(i / 8); return { x: ((i % 8) - 3.5 + (l % 2) * .5) * 1.7, y: s0 + .4 * u * Math.abs(Math.sin(bt(t) * Math.PI + h() * 2)), z: 3.4 + l * 1.7 + dz, ry: Math.PI + (h() - .5) * .4, ech: .68, bras: .3 + .7 * u, bras2: .2 + .8 * u * Math.abs(Math.sin(t * 9 + i)) }; }); };
  plan('rue:vide', TP[6], T7B, g => {
    const n = titre(g, 'LAW & ORDER', 'blanc'), n2 = titre(g, 'PT. 2', 'jaune', { graine: 6 }), t2 = w(7, 3), te = devant(U.telGlace(loi, { coque: 0x14161f })); g.add(te); lampe(g, 50, 0xffffff, [0, 12, 14]);
    return t => { const r = Math.sin(t * 13) > 0; if (si.parent !== g) g.add(si); return { vide: true, seul: true, m: {}, calque: rayons(t, r ? '#2f6bff' : '#ff3b4a', r ? '#1c46b8' : '#b81226', 540, 1000), vignette: .16, secousse: secousses(t, [TP[6] + .05, 50], [t2, 50]), vue: cles(t, {}, [[TP[6], pt([0, RU + 5, 0], 80, 1130, { az: -.1 })], [TP[6], pt([0, RU + 5, 0], 92, 1130, { az: .04 }), 1.4]]),
      avant: () => { loi.peint(t); si.visible = true; si.tourne(t); si.rotation.set(0, 0, 0); si.position.set(0, RU + 7.0 + .12 * Math.abs(Math.sin(t * 13)), .2); si.scale.setScalar(.6); te.position.set(0, RU + 3.3, .4); te.rotation.set(0, .14 * Math.sin(t * 3), .02 * Math.sin(t * 26)); te.scale.setScalar(.8 * (1 + .04 * pouls(t))); n(t, TP[6] + .04, { Y: 345, larg: 900, D: 11.4 }); n2(t, t2, { Y: 490, larg: 400, D: 11 }); } }; };
  });
  plan('rue:matin', T7B, TP[7], g => {
    const af = affiche(g, '00,000,000', 'VIEWS'), tV = w(7, 7), et = etoiles(g, 9, 1); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const k = doux(inv(t, T7B, tM + .2)), f = t < tM + .2; return { vide: true, seul: true, m: {}, calque: voile(.5, 800), secousse: f ? [7 * k * Math.sin(t * 71), 7 * k * Math.cos(t * 63)] : secousses(t, [tM + .2, 84], [tV, 40]), vue: cles(t, {}, [[T7B, pt([0, RM + 1, 0], 90, 1500, { az: -.08, el: .04 })], [T7B, pt([0, RM + 1, 0], 62, 1510, { az: .06, el: .045 }), tM + .2 - T7B], [tM + .3, pt([0, RM + 1, 0], 74, 1520, { az: .0, el: .045 }), 1.2]]),
      avant: () => { const s = .78 + .5 * k + (f ? 0 : .06 * Math.exp(-(t - tM - .2) * 8)); im.peint(.3 + .75 * k, t); if (im.parent !== g) g.add(im); im.visible = true; im.position.set(0, RM, -1); im.rotation.set(0, .1 * (1 - k), f ? .012 * Math.sin(t * 50) : 0); im.scale.setScalar(s); gens(g, t, RM, k); af(t, 33e6 * k ** 2.2, { Y: 360, larg: 900, t0: T7B + .05, tl: tV, sous: .9, coups: [tM + .2] }); et(t, [[-4.6, RM + 10, 3], [4.6, RM + 10, 3], [-4.8, RM + 5, 3], [4.8, RM + 5, 3]], !f); } }; };
  });

  /* ---------- 8. T'as le même téléphone : trois prises, stalak.app ---------- */
  const T7 = [w(8, 5) - .1, w(8, 5) + .16, w(8, 5) + .41, w(8, 7) - .03];
  plan('banquise:libre', TP[7], T7[0], g => {
    const tP = w(8, 3), n0 = titre(g, 'YOU GOT...', 'blanc'), n = titre(g, 'SAME PHONE!', 'vert', { graine: 5 }); lampe(g, 75, 0xfff0dc, [0, 11, 9]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, m: { x: -1.0, z: 1, s: .9, sol: BL }, secousse: secousses(t, [TP[7] + .05, 26], [tP, 60]), vue: cles(t, {}, [[TP[7], pt([0, BL + 5.2, 0], 86, 1080, { az: -.06 })], [tP - .1, pt([0, BL + 5.4, 0], 104, 1080, { az: .02 }), .16, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', DOIGT]], p(tP - .1, { right: [.95, -.15, -1.3, 0, .35], left: [1.7, 1.1, .1, 0, .1], nod: -.06 }, .14)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { appli.peint(t); if (tel.parent !== g) g.add(tel); enMain(m, 1, tel, { k: -1, s: .52, ry: -.12, rz: -.06, dx: .3, dy: 1.4, dz: .5 }); tel.visible = t > tP - .12; n0(t, TP[7] + .04, { Y: 345, larg: 760, t1: tP - .15 }); n(t, tP, { Y: 345, larg: 940 }); } });
  });
  se.troisPrises(T7, ['banquise:libre', 'foire', 'montagne']);
  se.montage(T7[3], TP[8], { clac: CLAC, nom: w(8, 7), neufs: [2, 4] });

  /* ---------- 9. Tous les labels le veulent. Il demande à qui ? À sa mère ---------- */
  const MO = [0, 1, 2].map(() => N.patron(font, { plaque: 'LABEL' })), MA = R.mamie(), T9B = w(9, 6) - .05, T9C = w(9, 11) - .05;
  plan('rue:matin', TP[8], T9B, g => {
    const n = nom(g, ['ALL', 'LABELS'], ['rouge', 'jaune'], 900), tL = w(9, 3), ct = Array.from({ length: 10 }, () => { const q = devant(calme(A.cheque({ w: 2.2, h: 1.3 }))); g.add(q); return q; }); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 960), vignette: .12, secousse: secousses(t, [TP[8] + .06, 40], [tL, 50]), vue: cles(t, {}, [[TP[8], pt([0, RM + 4.6, 0], 74, 1110, { az: .1 })], [TP[8], pt([0, RM + 4.6, 0], 88, 1110, { az: -.03 }), 1.2]]),
      avant: () => { MO.forEach((m, i) => { const a = TP[8] - .1 + i * .14, u = elan(inv(t, a, a + .22)), b = Math.sin(t * 11 + i * 2); joue(g, m, { x: [0, -3.3, 3.3][i], y: RM + .3 * Math.abs(b), z: lerp(-14, [1.4, -.6, -.6][i], u), s: .6, ry: [0, .3, -.3][i], rz: .05 * b }, { right: [2.2 + .3 * b, .6, .3, 0, .1], left: [2.2 - .3 * b, .6, .3, 0, .1] }, i ? 'fache' : 'rire', .5 + .4 * Math.abs(b), 0); });
        ct.forEach((q, i) => { const h = rng(i * 11 + 4), v = (t - tL - i * .05) / 1.1; q.visible = v > 0 && v < 1; if (q.visible) surEcran(q, 540 + (h() - .5) * 900 * (.4 + v), 900 - 700 * v + 900 * v * v, 9, 62, { rz: v * 5 * (h() - .5), ry: v * 4 }); }); n(t, [w(9, 1), tL], 385, 12); } });
  });
  plan('montagne:nuit', T9B, T9C, g => {
    const f = photo(g, 'luh-tyler'), tA = w(9, 10), n = nom(g, ['ASKS', 'WHO?'], ['blanc', 'rouge'], 900), qs = [0, 1, 2].map(i => { const m = devant(calme(relief('?', { teinte: ['jaune', 'rouge', 'jaune'][i], neige: true, graine: i, fin: 1.5 }))); g.add(m); return m; }); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1b2f66', '#122350', 540, 1000), vignette: .35, secousse: secousses(t, [T9B + .08, 34], [tA, 40]), vue: cles(t, {}, [[0, pt([0, MN + 5, 0], 80, 1000)]]),
      avant: () => { const u = elan(inv(t, T9B - .03, T9B + .18)); f(t, { X: 540, Y: lerp(2300, 1140, u), larg: 700 * (1 + .1 * inv(t, T9B, T9C)), rz: .03 * Math.sin(t * 5) }); qs.forEach((m, i) => { const a = T9B + .16 + i * .13; m.visible = t > a - .08; if (m.visible) surEcran(m, [150, 930, 960][i], [820, 680, 1180][i] + 14 * Math.sin(t * 6 + i), 10, 190 * tape(t, a, .08, 1.9), { rz: .16 * Math.sin(t * 7 + i * 2) }); }); n(t, [w(9, 7), tA], 385, 11.6); } });
  });
  // Sa mère : une maman bonhomme de neige, jamais une vraie personne.
  const maman = (g, t, { x: X = 0, y, z = 1.6, s = 1.5, ry = 0 }, c = Math.sin(t * 9)) => { if (MA.parent !== g) g.add(MA); MA.visible = true; MA.position.set(X, y, z); MA.rotation.set(0, ry, 0); MA.scale.setScalar(s); return MA.pose({ bras: [.9 + .4 * c, .9 - .4 * c], penche: .1 * c, saute: .3 * Math.abs(c), tete: -.1 * c, canne: .2 * c }); };
  MA.traverse(m => { if (m.isMesh) m.userData.perso = true; }); devant(MA);
  plan('foire', T9C, TP[9], g => {
    const tM2 = w(9, 12), n = nom(g, ['HIS', 'MOM!'], ['blanc', 'jaune'], 860), et = etoiles(g, 9, 1), pf = bouffeeD(g, 14); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ff5fa8', '#e0308a', 540, 960), vignette: .12, secousse: secousses(t, [tM2, 90]), vue: cles(t, {}, [[T9C, pt([0, FO + 4, 0], 84, 1080, { az: .06 })], [tM2 - .05, pt([0, FO + 4, 0], 104, 1100, { az: -.02 }), .14, sortie]]),
      avant: () => { const u = elan(inv(t, tM2 - .12, tM2 + .08)); maman(g, t, { y: FO - .6 + 9 * (1 - u), s: 1.2 }); pf(t, tM2 + .02, [0, FO + .8, 3], 1.3, .45); n(t, [T9C + .04, tM2], 385, 11.6); et(t, [[-3.7, FO + 8, 4], [3.7, FO + 8, 4], [-3.9, FO + 3, 4], [3.9, FO + 3, 4]], t > tM2); }, dessus: () => flash(t, tM2, .4, .07) });
  });

  /* ---------- 10. « Va avec celui-là »… après CHAQUE rendez-vous ---------- */
  const T10B = w(10, 6) - .05, fl = devant(calme(coche(.62)));
  plan('rue:matin', TP[9], T10B, g => {
    const n = nom(g, ['THAT', 'ONE!'], ['blanc', 'vert'], 860), tT = w(10, 4); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#22b573', '#168a55', 540, 960), vignette: .12, secousse: secousses(t, [tT, 60]), vue: cles(t, {}, [[TP[9], pt([0, RM + 4.4, 0], 76, 1130, { az: -.08 })], [tT - .05, pt([0, RM + 4.4, 0], 92, 1130, { az: .02 }), .16, sortie]]),
      avant: () => { maman(g, t, { x: -2.5, y: RM, z: 2.0, s: 1.15, ry: .5 }, t < tT ? Math.sin(t * 6) : 1); const v = t > tT; joue(g, MO[0], { x: 2.0, y: RM + (v ? .6 * Math.abs(Math.sin((t - tT) * 11)) : 0), z: 0, s: .72, ry: -.2 }, v ? { right: [2.4, .5, .3, 0, .1], left: [2.4, .5, .3, 0, .1] } : 'repos', v ? 'rire' : 'fache', .5, 0); if (fl.parent !== g) g.add(fl); fl.visible = t > tT - .1; surEcran(fl, 760, 610 + 26 * Math.sin(t * 14), 10.5, 150 * tape(t, tT, .1, 1.8)); n(t, [tT, w(10, 5)], 385, 11.8); } });
  });
  plan('foire', T10B, TP[10], g => {
    const n = titre(g, 'EVERY MEETING!', 'rouge'), tE = w(10, 7), PAS = [T10B, tE, tE + .28, w(10, 8), w(10, 8) + .22]; lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const j = PAS.filter(a => t > a).length - 1; return { vide: true, seul: true, m: {}, calque: rayons(t, ['#1f8bff', '#ff5c8a', '#ffb81c', '#8a4dff', '#22b573'][Math.max(0, j)], ['#0f5fd0', '#e0306a', '#ff9500', '#5f2bd6', '#168a55'][Math.max(0, j)], 540, 960), vignette: .12, secousse: secousses(t, ...PAS.map(a => [a + .03, 40])), vue: cles(t, {}, [[T10B, pt([0, FO + 4.4, 0], 80, 1130, { az: .06 })], [T10B, pt([0, FO + 4.4, 0], 92, 1130, { az: -.02 }), 1.1]]),
      avant: () => { const a = PAS[Math.max(0, j)], i = [1, 0, 2, 1, 2][Math.max(0, j)], X = [-3.0, 0, 3.0]; MO.forEach((m, k) => { const l = [1, 0, 2].indexOf(k), on = k === i; joue(g, m, { x: X[l], y: FO + (on ? .7 * Math.abs(Math.sin((t - a) * 11)) : 0), z: 0, s: .56, ry: 0 }, on ? { right: [2.4, .5, .3, 0, .1], left: [2.4, .5, .3, 0, .1] } : 'repos', on ? 'rire' : 'fache', .5, 0); }); maman(g, t, { x: .4 * X[[1, 0, 2].indexOf(i)], y: FO, z: 4.2, s: .8 }, Math.sin((t - a) * 14)); if (fl.parent !== g) g.add(fl); fl.visible = true; surEcran(fl, [235, 540, 845][[1, 0, 2].indexOf(i)], 620 + 20 * Math.sin(t * 14), 10.5, 130 * tape(t, a, .08, 1.7)); n(t, tE, { Y: 385, larg: 940, D: 10.6 }); } }; };
  });

  /* ---------- 11. Il choisit Atlantic : la porte s'ouvre enfin ; derrière, le petit téléphone ---------- */
  const T11B = w(11, 3) - .05, T11C = w(11, 4) - .06;
  plan('rue:matin', TP[10], T11B, g => {
    const tA = w(11, 2), n = titre(g, 'IT OPENS!', 'jaune'), et = etoiles(g, 9, 1), pf = bouffeeD(g, 14); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const k = elan(inv(t, tA - .06, tA + .24)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff7a1a', 540, 960), vignette: .12, secousse: t < tA ? [6 * Math.sin(t * 71), 5 * Math.cos(t * 63)] : secousses(t, [tA, 90]), vue: cles(t, {}, [[TP[10], pt([0, RM + 4.6, 0], 78, 1130, { az: .08, el: .03 })], [tA - .05, pt([0, RM + 4.6, 0], 100, 1130, { az: 0, el: .03 }), .16, sortie], [tA + .15, pt([0, RM + 4.6, 0], 112, 1130, { az: 0, el: .03 }), .6]]),
      avant: () => { met(g, t, { y: RM, k, q: 1 - inv(t, tA - .06, tA + .06), rz: t < tA ? .012 * Math.sin(t * 50) : 0 }); pf(t, tA, [0, RM + 4, 1], 1.4, .45); n(t, tA, { Y: 320, larg: 940 }); et(t, [[-3.9, RM + 9, 4], [3.9, RM + 9, 4], [-4, RM + 3, 4], [4, RM + 3, 4]], t > tA); }, dessus: () => flash(t, tA, .5, .08) }; };
  });
  plan('banquise:libre', T11B, T11C, g => {
    const f = photo(g, 'luh-tyler'), n = titre(g, '17', 'jaune'), n2 = titre(g, 'SIGNED', 'vert', { graine: 6 }), t7 = w(11, 3), et = etoiles(g, 9, 1); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .12, secousse: secousses(t, [t7, 60], [t7 + 2 * TEMPS / 2, 44]), vue: cles(t, {}, [[0, pt([0, BL + 5, 0], 80, 1000)]]),
      avant: () => { f(t, { X: 540, Y: 1100 + 16 * Math.abs(Math.sin(bt(t) * Math.PI)), larg: 900 * (1 + .08 * inv(t, T11B, T11C)) * tape(t, T11B + .06, .1, 1.3), rz: .03 * Math.sin(t * 4) }); n(t, t7, { X: 250, Y: 300, larg: 300, D: 11 }); n2(t, t7 + .3, { X: 690, Y: 300, larg: 560, D: 11 }); et(t, [[-3.9, BL + 9.5, 4], [3.9, BL + 9.5, 4], [-4.2, BL + 5, 4], [4.2, BL + 5, 4]], t > t7); } });
  });
  plan('montagne', T11C, FIN, g => {
    const n = nom(g, ['IT', 'ALL', 'STARTED'], ['blanc', 'blanc', 'jaune'], 940), pf = bouffeeD(g, 9), tO = T11C + .42; lampe(g, 40, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, k = inv(t, T11C, tO); return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [tO, 26 * inv(u, 0, -.15)]), vue: cles(t, {}, [[T11C, pt([0, MG + 1, 0], 90, 1405, { az: -.1, el: .05 })], [T11C + .1, CA1, FIN - T11C - .16, doux]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', LOIN]]])); m.sway(u + 22, 2); mine(m, 'surpris', u); }, avant: () => { auSol(g, u); if (k < 1) { tel.position.y += 9 * (1 - k * k); tel.rotation.z += TAU * (1 - k); } pf(t, tO, [P1[0], P1[1] - .9, P1[2] + .4], .5, .35); n(t, [w(11, 5), w(11, 6), w(11, 7)], 330, 12, FIN - .3); } }; };
  });

  /* ---------- les sous-titres, la question ouverte, l'image ---------- */
  const SOUS = sousTitres({ 1: '~Luh Tyler|~made his|~hit songs|~on his PHONE.', 2: "~And he wasn't|~even TRYING|~to be|~a rapper.", 3: '~So how|does he end up|~on ATLANTIC…|~at seventeen?', 4: '~His friends|all rap|on this|~one app.|~“Try it.”', 5: '~BandLab.|~Free.|He grabs|~a beat|off YouTube,|~just for fun.', 6: '~But the one|~that blows up?|~It samples a|~COP SHOW.', 7: '~“Law and Order,|~Part Two.”|THIRTY-THREE|~million views.', 8: '~You got the|~same phone.|Three takes,|stalak dot app|cuts them|on the beat.', 9: '~Now all the labels|want him.|~So who|~does he ask?|~His MOM.', 10: 'She says|~“go with|~that one”…|~after EVERY meeting.', 11: '~He picks|~Atlantic.|~Seventeen.|~And it all started|when…' },
    ['end', 'rap', 'grabs', 'YouTube,', 'THIRTY-THREE', 'takes,', 'stalak.app', 'beat.', 'him.', 'says']);
  const RAPPEL = [[TP[3], T7[0] - .3], [TP[8], TP[10]]];
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { RAPPEL.forEach(([a, b]) => bandeau('ATLANTIC AT 17... HOW?', inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[8] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
