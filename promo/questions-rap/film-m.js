// Vidéo « Luh Tyler made his hit songs on his phone » (reels BandLab, n° 5). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-m.json donne le début de chaque mot. Un seul fil : un téléphone minuscule, qui grandit jusqu'à devenir un immeuble.
// L'artiste est cité, jamais dessiné ni imité, et sa musique ne passe pas.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-colere.js';
import * as P from '../../tools/mascotte3d/objets-telephone.js';
import * as D from '../../tools/mascotte3d/decors.js';
import { palmier } from '../../tools/mascotte3d/decors-rue.js';

export { W, H };
export const IPS = 30, IMAGES = 1002, BATTEMENTS = 87;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'beat.' } }), { sc, font, x, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, question, poing } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p, portrait } = se;
  const sol = l => sc.lieu(l).sol, MG = sol('montagne'), IG = sol('iglooStudio'), FO = sol('foire'), BL = sol('banquise:libre'), RU = sol('rue:vide'), RM = sol('rue:matin'), MN = sol('montagne:nuit'), MR = sol('mer'), CLAC = 44 * TEMPS;
  const appli = P.ecranAppli(), tel = devant(U.telGlace(appli, { coque: 0x14161f })), pose = (g, pos, rot, s) => { if (tel.parent !== g) g.add(tel); tel.visible = s > .02; tel.position.set(...pos); tel.rotation.set(...rot); tel.scale.setScalar(Math.max(.01, s)); return tel; };

  /* ---------- 1. Un téléphone minuscule dans la neige : ses hits, là-dessus ? ---------- */
  const QUESTION = [['LUH TYLER MADE', 1, 80, 1000, 206, w(1, 0)], ['HIS HIT SONGS', 0, 110, 970, 372, w(1, 3)], ['ON HIS PHONE', 0, 110, 970, 538, w(1, 6)]];
  const S1 = { x: -1.6, z: 0, s: .86, sol: MG, ry: .3 }, CA1 = pt([0, MG + 1, 0], 76, 1390, { az: .05, el: .07, roulis: -.006 }), T1 = [2.7, MG + 1.35, 2.0], T1B = w(1, 6) - .06;
  const LOIN = { right: [1.5, .7, .4, 0, .5], left: [1.1, 1.2, -.1, 0, .2, 1], turn: .22, nod: .16 };
  const auSol = (g, t, saute = 0) => { appli.peint(t); pose(g, [T1[0], T1[1] + saute, T1[2]], [-.12, -.25, -.1 + .05 * Math.sin(t * 24) * Math.exp(-((t % (TEMPS * 2)) * 5))], .29); };
  plan('montagne', 0, T1B, g => {
    const qz = question(g, QUESTION), et = etoiles(g, 5, .7); lampe(g, 40, 0xfff0dc, [0, 11, 13]);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [w(1, 3), 20], [w(1, 5), 24]), vue: cles(t, {}, [[0, CA1], [0, pt([0, MG + 1, 0], 82, 1390, { az: -.04, el: .06, roulis: .008 }), T1B]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', LOIN]], p(w(1, 2), { ...LOIN, right: [2.2, .6, .4, 0, .2], nod: .1, tilt: .08 }, .2), p(w(1, 4), { ...LOIN, right: [1.9, .9, 1.0, 0, .9], nod: .18, tilt: -.06 }, .2)])); m.sway(t + 22, 2); mine(m, 'surpris', t); }, avant: () => { auSol(g, t); qz(t, 14, { mini: miniature }); et(t, [[2.0, MG + 3, 3], [3.6, MG + 2.8, 3], [3.7, MG + 1.2, 3.2]]); } });
  });
  plan('montagne', T1B, TP[1], g => {
    const tP = w(1, 8), n = titre(g, 'ON HIS PHONE?!', 'jaune'); lampe(g, 40, 0xfff0dc, [0, 12, 13]);
    return t => { const k = elan(inv(t, T1B - .1, tP)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, m: { x: -1.9, z: 0, s: .9, sol: MG, ry: .15 }, secousse: secousses(t, [tP, 56]), vue: cles(t, {}, [[T1B, pt([0, MG + 5.4, 0], 84, 1040, { az: .06 })], [tP - .05, pt([0, MG + 5.4, 0], 97, 1040, { az: -.02 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.2, .9, .6, 0, .9], left: [1.0, 1.0, .1, 0, .2], nod: .1 }]], p(tP - .1, { right: [2.4, .5, .5, 0, .2], left: [1.65, 1.05, .1, 0, .1], nod: -.12 }, .14)])); m.sway(t + 22, 2); mine(m, 'surpris', t); }, avant: m => { appli.peint(t); if (tel.parent !== g) g.add(tel); enMain(m, 1, tel, { k: -1, s: lerp(.3, .62, k), ry: -.12, rz: -.05, dx: .5, dy: 1.7 * k, dz: .5 }); n(t, w(1, 6), { Y: 350, larg: 940 }); } }; };
  });

  /* ---------- 2. 2022, un ado de Tallahassee qui essaie de finir l'école ---------- */
  const T2B = w(2, 5) - .05, T2C = w(2, 7) - .05, cah = Array.from({ length: 6 }, (_, i) => P.cahier(i)), bu = P.bureau();
  plan('foire', TP[1], T2B, g => {
    const cs = K.casiers(font), n = titre(g, '2022', 'jaune'), n2 = titre(g, 'A TEENAGER', 'blanc'), tO = w(2, 1), tT = w(2, 3); g.add(cs); cs.position.set(0, FO, -2); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [TP[1] + .05, 40], [tO + .1, 26], [tT, 26]), vue: cles(t, {}, [[TP[1], pt([0, FO + 5, 0], 72, 1000, { az: .12 })], [TP[1], pt([0, FO + 5, 0], 84, 1000, { az: -.04 }), 1.7]]),
      avant: () => { cs.ouvre(elan(inv(t, tO - .1, tO + .25)), 2); cah.slice(0, 4).forEach((c, i) => { if (c.parent !== g) g.add(c); const u = inv(t, tO + .12 + i * .07, tO + .42 + i * .07); c.visible = u > 0; c.position.set(lerp(0, [-.3, .2, -.1, .1][i], u), FO + lerp(3.4 + i, .5 + i * .9, u * u), lerp(-1.2, .4, sortie(u))); c.rotation.set(0, [.2, -.15, .1, -.2][i], .5 * Math.sin(u * Math.PI)); c.scale.setScalar(.9); }); n(t, TP[1] + .04, { Y: 355, larg: 600, t1: tT - .14 }); n2(t, tT, { Y: 350, larg: 900 }); } });
  });
  const sable = g => { const d = new THREE.SphereGeometry(1, 48, 24); d.scale(9.5, .55, 5.5); g.add(new THREE.Mesh(d, D.toon(0xffdf9a, 0xe8b765, .1))); g.children[g.children.length - 1].position.set(0, MR - .42, .5); };
  plan('mer', T2B, T2C, g => {
    const n = titre(g, 'TALLAHASSEE', 'vert'), n2 = titre(g, 'FLORIDA', 'blanc'), tF = w(2, 6), pa = [palmier(g, -4.6, -1, 9, 1), palmier(g, 4.8, -2.4, 10.5, 2)]; pa.forEach(q => { q.position.y = MR; }); sable(g); lampe(g, 40, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.3, 720), m: { x: 0, z: 1, s: .9, sol: MR }, secousse: secousses(t, [tF, 34]), vue: cles(t, {}, [[T2B, pt([0, MR + 5, 0], 78, 1070, { az: -.1 })], [T2B, pt([0, MR + 5, 0], 88, 1070, { az: .04 }), 1.0]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.3, .5, .3, 0, .1], left: [2.3, .5, .3, 0, .1], tilt: .08 }]], p(tF, { right: [1.6, .9, .3, 0, .2], left: [2.6, .3, .3, 0, .1], tilt: -.08 }, .16)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { pa.forEach((q, i) => { q.rotation.z = .04 * Math.sin(t * 2.4 + i); }); n(t, T2B + .06, { Y: 320, larg: 960 }); n2(t, tF + .3, { Y: 470, larg: 520 }); }, dessus: () => source('Tallahassee, Florida, 2022', 1512, inv(t, T2B, T2B + .12)) });
  });
  const ecole = (g, t, t0, nb = 6) => { if (bu.parent !== g) g.add(bu); bu.visible = true; cah.forEach((c, i) => { if (c.parent !== g) g.add(c); const u = inv(t, t0 + i * .1, t0 + i * .1 + .22); c.visible = i < nb && u > 0; }); };
  plan('iglooStudio', T2C, TP[2], g => {
    const n = nom(g, ['FINISH', 'SCHOOL'], ['blanc', 'jaune'], 940), t9 = w(2, 9), tS = w(2, 10); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: -1.4, s: .9, sol: IG }, secousse: secousses(t, ...cah.map((_, i) => [T2C + .22 + i * .1, 14])), vue: cles(t, {}, [[T2C, pt([0, IG + 5.2, 0], 82, 1080, { az: .1, el: .05 })], [T2C, pt([0, IG + 5.2, 0], 92, 1080, { az: -.03, el: .05 }), 1.0]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.2, .8, .6, 0, .3], left: [2.2, .8, .6, 0, .3], nod: -.05 }]], p(tS, { right: [1.7, 1.2, 1.2, 0, 1.0], left: [1.7, 1.2, 1.2, 0, 1.0], nod: .1 }, .16)])); m.sway(t + 22, 2); mine(m, 'surpris', t); },
      avant: () => { ecole(g, t, T2C); bu.position.set(0, IG, 1.4); bu.rotation.set(0, 0, 0); cah.forEach((c, i) => { const u = inv(t, T2C + i * .1, T2C + i * .1 + .22), s = i % 2 ? 1 : -1; c.position.set(s * 2.0 + .1 * Math.sin(i * 3), IG + bu.h + .42 + Math.floor(i / 2) * .88 + 9 * (1 - u * u), 1.5); c.rotation.set(0, .16 * Math.sin(i * 2.1), 0); c.scale.setScalar(.84); }); n(t, [t9, tS], 350, 13); } });
  });

  /* ---------- 3. Ses potes rappent sur une appli ; ils lui disent : essaie ---------- */
  const po = A.foule(2, null, {}), T3B = w(3, 7) - .05, duo = (g, t, s0, { x: X = 2.5, z = 0, ech = 1.8, bras = () => 1 } = {}) => { if (po.parent !== g) g.add(po); po.visible = true; po.regle(i => { const s = i ? 1 : -1, b = Math.abs(Math.sin(t / TEMPS * Math.PI + i * 1.2)); return { x: s * X + .75, y: s0 + .4 * b, z, ry: -s * .3, penche: .07 * Math.sin(t / TEMPS * Math.PI + i * 2), ech, bras: bras(i), bras2: .3 + .6 * b }; }); };
  po.ecran.material = new THREE.MeshBasicMaterial({ map: appli });
  plan('montagne:nuit', TP[2], T3B, g => {
    const n = nom(g, ['HIS', 'FRIENDS'], ['blanc', 'jaune'], 900), tB = w(3, 6), no = Array.from({ length: 6 }, () => { const b = devant(O.bouleNote(.85)); g.add(b); return b; }); lampe(g, 70, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 740), secousse: secousses(t, [w(3, 1), 26], [tB, 34]), vue: cles(t, {}, [[TP[2], pt([0, MN + 4.6, 0], 80, 1080, { az: -.12 })], [TP[2], pt([0, MN + 4.6, 0], 92, 1080, { az: .02 }), 1.2], [tB - .1, pt([0, MN + 6.2, 0], 104, 1060, { az: .05 }), .2, sortie]]),
      avant: () => { appli.peint(t); duo(g, t, MN); no.forEach((b, i) => { const h = rng(i * 13 + 2), k = ((t - TP[2]) * .9 + i / 6) % 1; b.visible = k > .12 && k < .88; if (b.visible) { b.position.set((h() - .5) * 8, MN + 7.4 + 3.6 * k, 1.5); b.rotation.z = .4 * Math.sin(k * 7 + i); b.scale.setScalar(Math.sin(k * Math.PI) ** .5); } }); n(t, [TP[2] + .04, w(3, 1)], 350, 13); } });
  });
  plan('montagne:nuit', T3B, TP[3], g => {
    const tT = w(3, 10), n = nom(g, ['TRY', 'IT!'], ['jaune', 'jaune'], 760); lampe(g, 70, 0xfff0dc, [0, 12, 13]);
    return t => { const k = elan(inv(t, tT - .16, tT + .06)); return { vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [T3B + .04, 20], [tT, 56]), vue: cles(t, {}, [[T3B, pt([0, MN + 4.8, 0], 84, 1100, { az: .1 })], [T3B, pt([0, MN + 4.8, 0], 90, 1100, { az: 0 }), .9]]),
      avant: () => { appli.peint(t); duo(g, t, MN, { bras: () => .2, x: 3.3 }); if (tel.parent !== g) g.add(tel); tel.visible = true; surEcran(tel, 540 + 8 * Math.sin(t * 30) * (1 - k), lerp(1010, 960, k), lerp(16, 10, k), lerp(46, 92, k), { rz: .05 * Math.sin(t * 6), ry: .12 * Math.sin(t * 3) }); n(t, [tT, w(3, 11)], 372, 13); } }; };
  });

  /* ---------- 4. Un beat, un micro, un bouton rouge ---------- */
  const T4B = w(4, 7) - .05, eb = P.ecranBeat(), telB = devant(U.telGlace(eb, { coque: 0x14161f }));
  plan('foire', TP[3], T4B, g => {
    const n = titre(g, 'FREE BEAT', 'rouge'), tG = w(4, 2), tB = w(4, 4), ma = devant(A.main(font, '', { cote: -1, manche: 0x1f6fd6, L: 12 })); g.add(telB, ma); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const k = elan(inv(t, tG - .1, tG + .16)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, secousse: secousses(t, [tG + .1, 40], [tB, 30]), vue: cles(t, {}, [[TP[3], pt([0, FO + 5, 0], 88, 1060, { az: -.08 })], [TP[3], pt([0, FO + 5, 0], 100, 1060, { az: .04 }), 1.4]]),
      avant: () => { eb.peint(t); telB.position.set(-.3 + .5 * k * Math.sin(t * 20) * .1, FO + 4.8, 0); telB.rotation.set(0, .12 * Math.sin(t * 2.6), .03 * Math.sin(t * 5) - .06 * k); telB.scale.setScalar(.96 * (1 + .05 * pouls(t))); ma.position.set(lerp(11, 3.1, k), FO + 4.6, 1.2); ma.rotation.z = -.12; n(t, tB, { Y: 340, larg: 860 }); }, dessus: () => source('Free beats found on YouTube', 1512, inv(t, tB, tB + .12)) }; };
  });
  plan('iglooStudio', T4B, TP[4], g => {
    const IH = IG + 5, n = titre(g, 'INTO HIS PHONE', 'jaune'), tI = w(4, 9), tP = w(4, 11), no = Array.from({ length: 6 }, () => { const b = devant(O.bouleNote(.9)); g.add(b); return b; }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .12, secousse: secousses(t, [T4B + .05, 34], [tI, 30], [tP, 40]), vue: cles(t, {}, [[T4B, pt([0, IH + 5, 0], 88, 1060, { az: .1 })], [T4B, pt([0, IH + 5, 0], 104, 1060, { az: -.03 }), 1.3]]),
      avant: () => { appli.peint(t); pose(g, [0, IH + 4.8 + .1 * Math.sin(t * 8), 0], [0, .14 * Math.sin(t * 2.6), .04 * Math.sin(t * 6)], .96 * (1 + .07 * pouls(t))); no.forEach((b, i) => { const k = ((t - T4B) * 1.3 + i / 6) % 1, a = i / 6 * TAU + .5; b.visible = k > .1 && k < .86; if (b.visible) { const r = lerp(7, 2.2, k); b.position.set(Math.cos(a) * r * .8, IH + 5.2 + Math.sin(a) * r * .72, 1.6); b.scale.setScalar(1.1 * (1 - k * .5)); b.rotation.z = Math.sin(k * 5 + i) * .3; } }); n(t, tI, { Y: 330, larg: 940 }); } });
  });

  /* ---------- 5. Même pas pour être rappeur, juste pour rire ; derrière, le téléphone grandit ---------- */
  const T5B = w(5, 8) - .05;
  plan('iglooStudio', TP[4], T5B, g => {
    const tN = w(5, 1), tR = w(5, 7), n = titre(g, 'NOT A RAPPER?!', 'rouge'), t1 = w(5, 3), t2 = w(5, 5); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const k = .34 + .2 * elan(inv(t, t1 - .06, t1 + .1)) + .22 * elan(inv(t, t2 - .06, t2 + .1)) + .28 * elan(inv(t, tR - .06, tR + .1)); return { vide: true, calque: voile(.4, 740), m: { x: -1.7, z: -.6, s: .84, sol: IG, ry: .18 }, secousse: secousses(t, [t1, 24], [t2, 28], [tR, 44]), vue: cles(t, {}, [[TP[4], pt([0, IG + 5.0, 0], 80, 1080, { az: -.1, el: .04 })], [TP[4], pt([0, IG + 5.0, 0], 88, 1080, { az: .02, el: .04 }), 1.7]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.35, .6, 1.1, 0, .4], left: [1.35, .6, 1.1, 0, .4], tilt: .14 }]], p(t1, { right: [1.5, .5, 1.2, 0, .3], left: [1.5, .5, 1.2, 0, .3], tilt: -.14 }, .2), p(tR - .05, { right: [2.4, .4, .4, 0, .1], left: [2.4, .4, .4, 0, .1], turn: .2, nod: -.08 }, .16)])); m.sway(t + 22, 2); mine(m, t < tR ? 'neutre' : 'surpris', t); },
      avant: () => { appli.peint(t); pose(g, [2.6, IG + 4.55 * k + .1, -2.0], [0, -.18, .02 * Math.sin(t * 30)], k); n(t, tR, { Y: 345, larg: 940 }); ecole(g, t, -9, 4); bu.position.set(-1.7, IG, 1.7); bu.scale.setScalar(.7); cah.forEach((c, i) => { c.position.set(-2.9 + .1 * Math.sin(i * 3), IG + 2.6 + .3 + i * .56, 1.8); c.rotation.set(0, .16 * Math.sin(i * 2.1), 0); c.scale.setScalar(.55); }); } }; };
  });
  plan('mer', T5B, TP[5], g => {
    const tF = w(5, 11), n = nom(g, ['JUST', 'FOR', 'FUN'], ['blanc', 'blanc', 'jaune'], 930), et = etoiles(g, 7, 1); lampe(g, 40, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 960), vignette: .12, m: { x: 0, z: 1, y: .8 * Math.abs(Math.sin((t - T5B) * 9)), s: .88, sol: MR }, secousse: secousses(t, [tF, 44]), vue: cles(t, {}, [[T5B, pt([0, MR + 5.2, 0], 84, 1060, { az: .08 })], [T5B, pt([0, MR + 5.2, 0], 94, 1060, { az: -.03 }), .9]]),
      regle: m => { const b = Math.sin((t - T5B) * 9); applique(m, suite(0, [[-9, ['repos', { right: [2.2 + .4 * b, .5, .3, 0, .1], left: [2.2 - .4 * b, .5, .3, 0, .1], tilt: .14 * b }]]])); m.sway(t + 22, 2); mine(m, 'rire', t); }, avant: () => { n(t, [w(5, 9), w(5, 10), tF], 345, 13); et(t, [[-3.6, MR + 9, 4], [3.6, MR + 9, 4], [-3.8, MR + 4, 4], [3.8, MR + 4, 4]], t > tF); } });
  });

  /* ---------- 6. Toi aussi t'as un téléphone : trois prises, stalak.app ---------- */
  const T7 = [w(6, 5) - .04, w(6, 6) + .08, w(6, 7) - .02, w(6, 8) - .02];
  plan('banquise:libre', TP[5], T7[0], g => {
    const tY = w(6, 0), tP = w(6, 3), n = titre(g, 'YOUR PHONE!', 'vert'); lampe(g, 75, 0xfff0dc, [0, 11, 9]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, m: { x: -1.2, z: 1, s: .9, sol: BL }, secousse: secousses(t, [tP, 44]), vue: cles(t, {}, [[TP[5], pt([0, BL + 5.2, 0], 84, 1050, { az: -.06 })], [tP - .1, pt([0, BL + 5.4, 0], 98, 1050, { az: .02 }), .16, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.25, 1.5, .05, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], nod: .04 }]], p(tP - .1, { right: [1.25, 1.5, .05, 0, .05, 1], left: [1.7, 1.1, .1, 0, .1], nod: -.06 }, .14)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { appli.peint(t); if (tel.parent !== g) g.add(tel); enMain(m, 1, tel, { k: -1, s: .52, ry: -.12, rz: -.06, dx: .5, dy: 1.4, dz: .5 }); tel.visible = t > tP - .12; n(t, tP, { Y: 345, larg: 920 }); void tY; } });
  });
  se.troisPrises(T7, ['banquise:libre', 'foire', 'montagne']);
  se.montage(T7[3], TP[6], { clac: CLAC, nom: w(6, 8) + .02 });

  /* ---------- 7. Lui ? En novembre, « Law & Order Pt. 2 » ---------- */
  const T7B = w(7, 5) - .06, si = P.sirene(), loi = P.ecranLoi();
  plan('rue:vide', TP[6], T7B, g => {
    const n = titre(g, 'HIM?', 'blanc'), n2 = titre(g, 'NOVEMBER', 'jaune'), tN = w(7, 2), pg = devant(calme(A.page(font, 'NOV', { w: 5, h: 5.8 }))), j = devant(calme(o.relief('2022', { teinte: 'rouge', fin: 1.2 }))); pg.add(j); j.position.set(0, -3.7, .25); j.scale.setScalar(1.5); g.add(pg); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, calque: voile(.45, 740), m: { x: -1.7, z: .4, s: .88, sol: RU, ry: .12 }, secousse: secousses(t, [TP[6] + .05, 30], [tN, 44]), vue: cles(t, {}, [[TP[6], pt([0, RU + 5, 0], 78, 1070, { az: .1 })], [TP[6], pt([0, RU + 5, 0], 89, 1070, { az: -.03 }), 1.6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.3, .6, 1.2, 0, .3], left: [1.3, .6, 1.2, 0, .3], tilt: .12, nod: -.05 }]], p(w(7, 1), { right: [.95, -.15, -1.3, 0, .35], left: [2.0, .8, .75, 0, .2, 1], tilt: -.05 }, .2), p(tN, { right: [.95, -.15, -1.3, 0, .35], left: [1.5, .8, .2, 0, .1], turn: .2 }, .16)])); m.sway(t + 22, 2); mine(m, 'malicieux', t); },
      avant: () => { const u = elan(inv(t, tN - .14, tN + .1)); pg.visible = u > .05; pg.position.set(2.5, RU + 9.2, 1); pg.rotation.set(0, -.2, .1 * Math.sin((t - tN) * 14) * Math.exp(-Math.max(0, t - tN) * 4)); pg.scale.setScalar(Math.max(.01, .92 * u)); n(t, TP[6] + .06, { Y: 350, larg: 560, t1: tN - .16 }); n2(t, tN, { Y: 335, larg: 860 }); } });
  });
  plan('rue:vide', T7B, TP[7], g => {
    const n = titre(g, 'LAW & ORDER', 'blanc'), n2 = titre(g, 'PT. 2', 'jaune'), t2 = w(7, 8), te = devant(U.telGlace(loi, { coque: 0x14161f })); g.add(te, si); devant(si); lampe(g, 50, 0xffffff, [0, 12, 14]);
    return t => { const r = Math.sin(t * 13) > 0; return { vide: true, seul: true, m: {}, calque: rayons(t, r ? '#2f6bff' : '#ff3b4a', r ? '#1c46b8' : '#b81226', 540, 1000), vignette: .16, secousse: secousses(t, [T7B + .05, 50], [t2, 44]), vue: cles(t, {}, [[T7B, pt([0, RU + 5, 0], 80, 1080, { az: -.1 })], [T7B, pt([0, RU + 5, 0], 90, 1080, { az: .04 }), 1.4]]),
      avant: () => { loi.peint(t); si.tourne(t); si.position.set(0, RU + 7.4 + .12 * Math.abs(Math.sin(t * 13)), .2); si.scale.setScalar(.66); te.position.set(0, RU + 3.5, .4); te.rotation.set(0, .14 * Math.sin(t * 3), .02 * Math.sin(t * 26)); te.scale.setScalar(.84 * (1 + .04 * pouls(t))); n(t, T7B + .06, { Y: 305, larg: 900 }); n2(t, t2, { Y: 478, larg: 420 }); }, dessus: () => source('“Law & Order Pt. 2”, Nov. 2022', 1512, inv(t, T7B, T7B + .12)) }; };
  });

  /* ---------- 8. Un an après : trente-trois millions de vues, le téléphone devient un immeuble ---------- */
  const im = P.immeuble(), foule = A.foule(16, null, { dos: true }), T8B = w(8, 3) - .05, tM = w(8, 6), gens = (g, t, s0, u, dz = 0) => { if (foule.parent !== g) g.add(foule); foule.visible = true; foule.regle(i => { const h = rng(i * 13 + 5), l = Math.floor(i / 8); return { x: ((i % 8) - 3.5 + (l % 2) * .5) * 1.7, y: s0 + .4 * u * Math.abs(Math.sin(t / TEMPS * Math.PI + h() * 2)), z: 3.4 + l * 1.7 + dz, ry: Math.PI + (h() - .5) * .4, ech: .68, bras: .3 + .7 * u, bras2: .2 + .8 * u * Math.abs(Math.sin(t * 9 + i)) }; }); };
  plan('rue:matin', TP[7], T8B, g => {
    const n = nom(g, ['1', 'YEAR', 'LATER'], ['jaune', 'blanc', 'blanc'], 930); g.add(im); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 740), secousse: secousses(t, [w(8, 1), 26], [w(8, 2), 30]), vue: cles(t, {}, [[TP[7], pt([0, RM + 1, 0], 80, 1330, { az: .1, el: .05 })], [TP[7], pt([0, RM + 1, 0], 92, 1330, { az: 0, el: .05 }), .9]]),
      avant: () => { im.peint(.3, t); im.visible = true; im.position.set(0, RM, -1); im.rotation.set(0, .1, 0); im.scale.setScalar(.78 + .08 * Math.sin(t * 26) * Math.exp(-(t - TP[7]) * 4)); gens(g, t, RM, .2); n(t, [TP[7] + .03, w(8, 1), w(8, 2)], 345, 13); } });
  });
  plan('rue:matin', T8B, TP[8], g => {
    const af = affiche(g, '00,000,000', 'VIEWS'), tV = w(8, 8), et = etoiles(g, 9, 1); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const k = doux(inv(t, T8B, tM + .1)), f = t < tM + .1; return { vide: true, seul: true, m: {}, calque: voile(.5, 760), secousse: f ? [6 * k * Math.sin(t * 71), 6 * k * Math.cos(t * 63)] : secousses(t, [tM + .1, 80], [w(8, 7), 26], [tV, 34]), vue: cles(t, {}, [[T8B, pt([0, RM + 1, 0], 90, 1360, { az: -.08, el: .04 })], [T8B, pt([0, RM + 1, 0], 64, 1380, { az: .06, el: .045 }), tM + .1 - T8B], [tM + .3, pt([0, RM + 1, 0], 70, 1380, { az: .0, el: .045 }), 1.4]]),
      avant: () => { const s = .78 + .57 * k + (f ? 0 : .06 * Math.exp(-(t - tM - .1) * 8)); im.peint(.3 + .75 * k, t); if (im.parent !== g) g.add(im); im.visible = true; im.position.set(0, RM, -1); im.rotation.set(0, .1 * (1 - k), f ? .012 * Math.sin(t * 50) : 0); im.scale.setScalar(s); gens(g, t, RM, k); af(t, 33e6 * k ** 2.2, { Y: 330, larg: 940, t0: T8B + .05, tl: tV, sous: .9, coups: [tM + .1] }); et(t, [[-4.6, RM + 10, 3], [4.6, RM + 10, 3], [-4.8, RM + 5, 3], [4.8, RM + 5, 3]], !f); }, dessus: () => source('Music video, one year later (NME)', 1512, inv(t, tM, tM + .12)) }; };
  });

  /* ---------- 9. Les labels se battent ; à dix-sept ans, il signe chez Atlantic ---------- */
  const MO = ['LABEL', 'LABEL'].map(s => N.patron(font, { plaque: s })), T9B = w(9, 5) - .05, T9C = w(9, 7) - .05;
  const morse = (g, i, pl, po, mi, v = 0) => { joue(g, MO[i], pl, po, mi, v, 0); return MO[i]; };
  plan('rue:matin', TP[8], T9B, g => {
    const tF = w(9, 2), n = nom(g, ['LABELS', 'FIGHTING'], ['blanc', 'rouge'], 960), pf = bouffeeD(g, 12), pf2 = bouffeeD(g, 12), pf3 = bouffeeD(g, 12), ct = Array.from({ length: 10 }, (_, i) => { const q = devant(calme(A.cheque({ w: 2.2, h: 1.3 }))); g.add(q); return q; }), co = [tF, tF + .36, tF + .74]; lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const c = Math.max(0, t - tF), e = Math.sin(c * 17), u = inv(t, TP[8], tF); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff7a2f', '#e0501a', 540, 960), vignette: .12, secousse: secousses(t, ...co.map(v => [v, 50])), vue: cles(t, {}, [[TP[8], pt([0, RM + 4.6, 0], 76, 1080, { az: .08 })], [tF, pt([0, RM + 4.6, 0], 88, 1080, { az: -.03 }), .3, sortie]]),
      avant: () => { [-1, 1].forEach((s, i) => { const a = t < tF ? 0 : .5 + .5 * Math.sin(c * 17 + i * Math.PI); morse(g, i, { x: s * lerp(4.4, 2.75 - .5 * a, u), y: RM, z: 1, s: .68, ry: -s * 1.0, rz: -s * .12 * a }, { right: s < 0 ? [1.0, 1.2 + .5 * a, .2, 0, .4 * (1 - a)] : [.8, .8, .3, 0, .9], left: s > 0 ? [1.0, 1.2 + .5 * a, .2, 0, .4 * (1 - a)] : [.8, .8, .3, 0, .9], lean: -s * .1 * a }, 'fache', .5 + .5 * Math.abs(e)); }); [pf, pf2, pf3].forEach((f, i) => f(t, co[i], [(i - 1) * .9, RM + 5.6 + (i % 2) * 1.4, 3.4], .9, .36));
        ct.forEach((q, i) => { const h = rng(i * 11 + 4), v = (t - tF - i * .08) / 1.1; q.visible = v > 0 && v < 1; if (q.visible) surEcran(q, 540 + (h() - .5) * 900 * (.3 + v), 900 - 700 * v + 900 * v * v, 9, 62, { rz: v * 5 * (h() - .5), ry: v * 4 }); }); n(t, [TP[8] + .04, tF], 345, 13); } }; };
  });
  plan('foire', T9B, T9C, g => {
    const af = affiche(g, '00', 'YEARS OLD', 'jaune'), t17 = w(9, 6), et = etoiles(g, 7, 1); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ff5c8a', '#e0306a', 540, 960), vignette: .12, m: { x: 0, z: 1, s: .86, sol: FO }, secousse: secousses(t, [t17 + .12, 60]), vue: cles(t, {}, [[T9B, pt([0, FO + 4.6, 0], 80, 1110, { az: -.08 })], [T9B, pt([0, FO + 4.6, 0], 90, 1110, { az: .03 }), .8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.4, 1.2, .8, 0, .8], left: [1.4, 1.2, .8, 0, .8] }]], p(t17 + .06, { right: [2.4, .7, .7, 0, .5], left: [2.4, .7, .7, 0, .5], nod: -.12 }, .12)])); m.sway(t + 22, 2); mine(m, 'surpris', t); }, avant: () => { af(t, 17, { Y: 350, larg: 330, t0: t17 + .08, tl: t17 + .34, sous: .5, coups: [t17 + .12] }); et(t, [[-3.6, FO + 9, 4], [3.6, FO + 9, 4], [-3.8, FO + 4, 4], [3.8, FO + 4, 4]], t > t17); } });
  });
  plan('rue:matin', T9C, TP[9], g => {
    const tA = w(9, 9), n = titre(g, 'ATLANTIC', 'jaune'), po2 = A.porte(font, { texte: 'RECORDS' }); g.add(po2); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: secousses(t, [tA, 56], [w(9, 10), 30]), vue: cles(t, {}, [[T9C, pt([0, RM + 4.6, 0], 76, 1100, { az: .1, el: .03 })], [T9C, pt([0, RM + 4.6, 0], 88, 1100, { az: -.03, el: .03 }), 1.2]]),
      avant: () => { po2.position.set(0, RM, -2.4); po2.scale.setScalar(.82); morse(g, 0, { x: -3.6, y: RM, z: 1.2, s: .5, ry: .5 }, { right: [2.2, .8, .4, 0, .2], left: [2.2, .8, .4, 0, .2], tilt: .1 }, 'fache', .4); morse(g, 1, { x: 3.4, y: RM + .3 * Math.abs(Math.sin(t * 9)), z: 1.2, s: .5, ry: -.4 }, { right: [1.7, 1.0, .3, 0, .2], left: [2.3, .5, .3, 0, .1] }, 'rire', .6); appli.peint(t); pose(g, [0, RM + 2.9, 1.4], [0, .16 * Math.sin(t * 3), 0], .56 * (1 + .06 * pouls(t))); n(t, tA, { Y: 350, larg: 940 }); } });
  });

  /* ---------- 10. Lil Puddle attend toujours un vrai studio ---------- */
  const bt = B.boutique(font, { texte: 'STUDIO' });
  plan('rue:vide', TP[9], TP[10], g => {
    const tW = w(10, 3), tR = w(10, 6), n = titre(g, 'STILL WAITING…', 'blanc'), n2 = titre(g, 'REAL STUDIO', 'rouge'), ti = devant(calme(U.bande('1 HOUR', '$100', '#e0202f', { w: 6.2, h: 1.9 }))); g.add(bt, ti); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [tW, 24], [tR, 40]), vue: cles(t, {}, [[TP[9], pt([0, RU + 5, 0], 70, 1080, { az: -.12, el: .03 })], [TP[9], pt([0, RU + 4.8, 0], 84, 1080, { az: .02, el: .03 }), 2.2]]),
      avant: () => { bt.ferme(1); bt.position.set(0, RU, -4); bt.scale.setScalar(.95); ti.position.set(-2.1, RU + 5.6, -.4); ti.rotation.z = -.05 + .02 * Math.sin(t * 4); ti.scale.setScalar(.72); joue(g, LP, { x: 1.9, y: RU, z: 1.2, s: .74, rz: .03 * Math.sin(t * 2) }, suite(t, [[-9, ['repos', { right: [.7, .4, .1, 0, .3], left: [1.4, 1.2, 1.2, 0, 1.1], nod: .1, tilt: .12 }]], p(tR, { right: [2.3, .5, .3, 0, .1], left: [2.3, .5, .3, 0, .1], nod: -.1 }, .16)]), t < tR ? 'triste' : 'fache', .4 * Math.abs(Math.sin(t * 9)) * (t > tR ? 1 : .2), cligne(t)); n(t, tW, { Y: 345, larg: 930, t1: tR - .16 }); n2(t, tR, { Y: 345, larg: 920 }); }, dessus: () => source('example', 1512, inv(t, TP[9], TP[9] + .12)) });
  });

  /* ---------- 11. « Encore une fois, écoute bien » : le petit téléphone retombe dans la neige ---------- */
  plan('montagne', TP[10], FIN, g => {
    const qz = question(g, QUESTION), tO = w(11, 2), n = titre(g, 'ONE MORE TIME', 'blanc'), tQ = FIN - .46, arr = [tQ, tQ + .13, tQ + .26], pf = bouffeeD(g, 9); lampe(g, 40, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, k = inv(t, tO + .25, tO + .62), e = doux(inv(t, tO + .3, tO + .9)); return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [tO + .62, 20 * inv(u, 0, -.15)]), vue: cles(t, {}, [[TP[10], pt([.3, MG + 1, 0], 86, 1380, { az: -.1, el: .05 })], [tO + .3, CA1, 1.0, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.25, 1.2, .1, 0, .1, 1], left: [1.7, .9, .1, 0, .2], turn: .5, nod: -.02 }]], p(tO + .3, LOIN, .3)])); m.sway(u + 22, 2); mine(m, t < tO + .4 ? 'parle' : 'surpris', t < tQ ? t : u); },
      avant: m => { if (e < 1) joue(g, LP, { x: lerp(3.9, 11, e), y: MG + .4 * Math.abs(Math.sin(t * 14)) * (e > 0 ? 1 : 0), z: -.6, s: .7, ry: -.5 }, { right: [1.4, 1.0, .4, 0, .6], left: [1.4, 1.0, .4, 0, .6], nod: -.05 }, 'surpris', .3, 0); else LP.root.visible = false;
        if (k <= 0) { appli.peint(t); if (tel.parent !== g) g.add(tel); enMain(m, 1, tel, { k: -1, s: .29, ry: -.1, dx: .1, dy: 1.7, dz: .4 }); } else { const h = poing(m, 1, -1), a = V(h.x + .1, h.y + 1.7, h.z + .4); auSol(g, u); if (k < 1) { tel.position.lerpVectors(a, V(...T1), k); tel.position.y += 2.2 * 4 * k * (1 - k) * .6; tel.rotation.z = -.1 - TAU * (1 - k); } } pf(t, tO + .62, [T1[0], T1[1] - .8, T1[2] + .4], .5, .35); n(t, tO, { Y: 350, larg: 880, t1: tQ - .2 }); qz(u, 14, { arrive: i => t > arr[i] - .16 ? elan(inv(t, arr[i] - .16, arr[i])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~Luh Tyler|~made his|~hit songs…|~on his PHONE?!', 2: "~Twenty twenty-two.|He's a teenager|in Tallahassee,|trying to|~finish school.", 3: '~His friends|rap on this app,|BandLab.|They tell him:|~try it.', 4: 'So he grabs|a beat|off YouTube,|and raps|~into his phone.', 5: "He's not even|trying to be|~a rapper!|~It's just for fun.", 6: 'You got|a phone too.|Film three takes,|stalak dot app|cuts them|on the beat.', 7: '~Him?|~That November,|he drops|~“Law and Order,|~Part Two.”', 8: "~A year later,|the video's at|THIRTY-THREE|~million views.", 9: "~Labels are fighting|over him.|~At seventeen,|he's with|~Atlantic Records.", 10: "And Puddle's|~still waiting|for a|~REAL studio.", 11: 'So Puddle,|~one more time,|listen…' },
    ['teenager', 'Tallahassee,', 'app,', 'BandLab.', 'beat', 'YouTube,', 'raps', 'trying', 'phone', 'takes,', 'stalak.app', 'beat.', 'drops', 'THIRTY-THREE', 'him.', "Puddle's", 'Puddle,', 'listen…']);
  const image = (t, { nu = false, miniature = false } = {}) => { bu.scale.setScalar(1); return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('LUH TYLER MADE HIS HIT SONGS ON HIS PHONE', inv(t, TP[1] + .02, TP[1] + .25) * (1 - inv(t, T7[0] - .2, T7[0] - .02))); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
