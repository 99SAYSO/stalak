// Vidéo « He made a hit in 15 minutes » (reels BandLab, n° 6). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-n.json donne le début de chaque mot. Un seul fil : un chronomètre de 15 minutes, qui devient un disque de platine.
// L'artiste et le joueur sont cités, jamais dessinés ni imités, et sa musique ne passe pas.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-colere.js';
import * as P from '../../tools/mascotte3d/objets-telephone.js';
import * as C from '../../tools/mascotte3d/objets-chrono.js';

export { W, H };
export const IPS = 30, IMAGES = 1074, BATTEMENTS = 93;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 7, mot: 'beat.' } }), { sc, font, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, nom, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p } = se;
  const sol = l => sc.lieu(l).sol, MG = sol('montagne'), IG = sol('iglooStudio'), FO = sol('foire'), BL = sol('banquise:libre'), MN = sol('montagne:nuit'), CLAC = 53 * TEMPS;
  const appli = P.ecranAppli(), snip = C.ecranSnippet(), tel = devant(U.telGlace(appli, { coque: 0x14161f })), telS = devant(U.telGlace(snip, { coque: 0x14161f })), ch = devant(C.chrono()), lit = D.lit(), toq = C.toque(4.3), plat = () => devant(Q.disqueOr(font, { r: 3.2, metal: O.argent, sillon: 0x6f93c4, reflet: 0xffffff, texte: ['SOAK', 'CITY'], coul: 0x1f6fd6 }));
  const met = (g, b, pos, rot = [0, 0, 0], s = 1) => { if (b.parent !== g) g.add(b); b.visible = s > .03; b.position.set(...pos); b.rotation.set(...rot); b.scale.setScalar(Math.max(.01, s)); return b; }, coiffe = (m, k) => { if (toq.parent !== m.head) m.head.add(toq); toq.visible = k; toq.position.set(0, 4.35, -.2); toq.rotation.set(-.1, 0, -.06); };

  /* ---------- 1. Le chronomètre part de 15:00 ---------- */
  const QUESTION = [['HE MADE A HIT', 1, 104, 980, 206, w(1, 0)], ['IN 15', 0, 120, 620, 372, w(1, 4)], ['MINUTES', 0, 120, 960, 538, w(1, 6)]];
  const S1 = { x: -2.5, z: 0, s: .84, sol: IG, ry: .3 }, CA1 = pt([0, IG + 1, 0], 80, 1390, { az: .05, el: .07, roulis: -.006 }), PC = [2.15, IG + 3.55, 1.0];
  const TIENT = { right: [1.5, .7, .4, 0, .5], left: [1.75, .75, .35, 0, .15], turn: .18, nod: .04 };
  const auMur = (g, t, min = 15, saute = 0) => { ch.regle(min); return met(g, ch, [PC[0], PC[1] + saute, PC[2]], [0, -.16, .03 * Math.sin(t / TEMPS * Math.PI)], .84 * (1 + .03 * pouls(t < 0 ? t + FIN : t))); };
  plan('iglooStudio', 0, TP[1], g => {
    const qz = question(g, QUESTION), et = etoiles(g, 5, .7), t6 = w(1, 6); lampe(g, 60, 0xfff0dc, [0, 11, 13]);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [w(1, 3), 22], [w(1, 5), 26], [t6, 40]), vue: cles(t, {}, [[0, CA1], [0, pt([0, IG + 1, 0], 84, 1390, { az: -.03, el: .06, roulis: .008 }), t6], [t6 - .05, pt([0, IG + 1, 0], 87, 1400, { az: .02, el: .06 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', TIENT]], p(w(1, 3), { ...TIENT, right: [2.2, .6, .4, 0, .2], tilt: .07 }, .2), p(t6 - .05, { right: [2.4, .5, .5, 0, .2], left: [2.4, .5, .5, 0, .2], nod: -.1 }, .14)])); m.sway(t + 22, 2); mine(m, t < t6 ? 'malicieux' : 'surpris', t); }, avant: () => { auMur(g, t, 15 - 2.4 * doux(inv(t, .9, TP[1]))); qz(t, 14, { mini: miniature }); et(t, [[-.3, IG + 7, 3], [4.4, IG + 7, 3], [4.6, IG + 1.6, 3.2]]); } });
  });

  /* ---------- 2. Juin 2023, sa chambre, encore au lycée ---------- */
  const T2B = w(2, 3) - .06, T2C = w(2, 7) - .05, cah = Array.from({ length: 5 }, (_, i) => P.cahier(i));
  plan('montagne:nuit', TP[1], T2B, g => {
    const pg = devant(calme(A.page(font, 'JUNE', { w: 6.4, h: 7.2 }))), j = devant(calme(o.relief('2023', { teinte: 'rouge', fin: 1.2 }))), tJ = w(2, 0), t3 = w(2, 2); pg.add(j); j.position.set(0, -4.6, .25); j.scale.setScalar(2.0); g.add(pg); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = elan(inv(t, tJ - .06, tJ + .16)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .12, secousse: secousses(t, [tJ + .1, 34], [t3, 44]), vue: cles(t, {}, [[TP[1], pt([0, MN + 5, 0], 84, 980, { az: .1 })], [TP[1], pt([0, MN + 5, 0], 98, 980, { az: -.03 }), 1.4]]),
      avant: () => { pg.position.set(0, MN + 8.6, 0); pg.rotation.set(0, .12 * Math.sin(t * 3), .1 * Math.sin((t - tJ) * 13) * Math.exp(-Math.max(0, t - tJ) * 3.5)); pg.scale.setScalar(Math.max(.01, u)); j.visible = t > t3 - .12; j.scale.setScalar(2.0 * (1 + 1.2 * (1 - inv(t, t3 - .12, t3)))); } }; };
  });
  plan('iglooStudio', T2B, T2C, g => {
    const n = titre(g, '310BABII', 'jaune'), tB = w(2, 6); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 1.8, y: .3, s: .84, sol: IG + .4 }, secousse: secousses(t, [T2B + .08, 36], [tB, 26]), vue: cles(t, {}, [[T2B, pt([0, IG + 5, 0], 74, 1060, { az: -.12, el: .06 })], [T2B, pt([0, IG + 5, 0], 86, 1060, { az: .03, el: .05 }), 1.7]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .9, 0, .6], left: [1.4, .7, .9, 0, .6], tilt: .1 }]], p(tB, { right: [2.0, .8, .4, 0, .2], left: [1.4, .7, .9, 0, .6], tilt: -.1 }, .2)])); m.sway(t + 22, 2); mine(m, 'malicieux', t); }, avant: () => { met(g, lit, [0, IG, -1.6], [0, .1, 0], .92); n(t, T2B + .1, { Y: 350, larg: 860 }); }, dessus: () => source('Inglewood, California, June 2023', 1512, inv(t, T2B, T2B + .12)) });
  });
  plan('foire', T2C, TP[2], g => {
    const cs = K.casiers(font), n = nom(g, ['HIGH', 'SCHOOL'], ['blanc', 'jaune'], 900); g.add(cs); cs.position.set(0, FO, -2); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 1, s: .84, sol: FO }, secousse: secousses(t, [w(2, 9), 26], [w(2, 10), 34]), vue: cles(t, {}, [[T2C, pt([0, FO + 5, 0], 76, 1060, { az: .1 })], [T2C, pt([0, FO + 5, 0], 87, 1060, { az: -.03 }), .8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.2, .8, .6, 0, .3], left: [1.4, .9, .6, 0, .9], tilt: .08 }]]])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { cs.ouvre(1, 3); cah.slice(0, 3).forEach((c, i) => met(g, c, [-3.3, FO + .4 + i * .62, 2], [0, [.2, -.15, .1][i], 0], .62)); n(t, [w(2, 9), w(2, 10)], 345, 13); } });
  });

  /* ---------- 3. BandLab, son téléphone, pas de texte, il y va ---------- */
  const T3B = w(3, 6) - .05, T3C = w(3, 8) - .05;
  plan('foire', TP[2], T3B, g => {
    const n = titre(g, 'ON HIS PHONE', 'blanc'), tO = w(3, 1), tP = w(3, 5); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const k = elan(inv(t, tO - .15, tO + .1)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, secousse: secousses(t, [tO + .05, 40], [w(3, 2), 30], [tP, 30]), vue: cles(t, {}, [[TP[2], pt([0, FO + 5, 0], 84, 1060, { az: -.08 })], [TP[2], pt([0, FO + 5, 0], 98, 1060, { az: .04 }), 1.5]]),
      avant: () => { appli.peint(t); met(g, tel, [-.9, FO + 4.8, 0], [0, .16 + .1 * Math.sin(t * 2.6), .03 * Math.sin(t * 5)], .9 * k * (1 + .05 * pouls(t))); ch.regle(lerp(12.6, 8, inv(t, TP[2], T3B))); met(g, ch, [3.0, FO + 2.6, 2.2], [0, -.2, .1 * Math.sin(t * 9)], .42); n(t, tP, { Y: 345, larg: 920 }); } }; };
  });
  plan('montagne:nuit', T3B, T3C, g => {
    const tL = w(3, 7), n = titre(g, 'NO LYRICS', 'rouge'), fe = Array.from({ length: 7 }, (_, i) => { const f = devant(A.page(font, '', { w: 2.6, h: 3.2 })); g.add(f); return f; }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 0, s: .88, sol: MN }, secousse: secousses(t, [tL, 44]), vue: cles(t, {}, [[T3B, pt([0, MN + 5.2, 0], 82, 1060, { az: .08 })], [T3B, pt([0, MN + 5.2, 0], 92, 1060, { az: -.03 }), .8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.6, .7, .6, 0, .2], left: [1.6, .7, .6, 0, .2] }]], p(tL - .04, { right: [2.5, .5, .4, 0, .1], left: [2.5, .5, .4, 0, .1], nod: -.1 }, .12)])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { fe.forEach((f, i) => { const h = rng(i * 9 + 2), v = (t - tL + .1 - i * .03) / .9; f.visible = v > 0 && v < 1; if (f.visible) surEcran(f, 540 + (h() - .5) * 1000 * (.75 + v * .6), 1050 - 900 * v + 300 * v * v, 11, 58, { rz: v * 5 * (h() - .5), ry: v * 3 }); }); n(t, tL, { Y: 350, larg: 860 }); } });
  });
  plan('iglooStudio', T3C, TP[3], g => {
    const tG = w(3, 10), n = titre(g, 'JUST GOES!', 'vert'), no = Array.from({ length: 7 }, () => { const b = devant(O.bouleNote(.9)); g.add(b); return b; }); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: rayons(t, '#22b573', '#168a55', 540, 960), vignette: .12, m: { x: -.9, z: 0, s: .9, sol: IG }, secousse: secousses(t, [tG, 50]), vue: cles(t, {}, [[T3C, pt([0, IG + 5.2, 0], 82, 1050, { az: -.08 })], [T3C, pt([0, IG + 5.2, 0], 95, 1050, { az: .03 }), 1.0]]),
      regle: m => { const b = Math.sin(t / TEMPS * Math.PI); applique(m, suite(0, [[-9, ['repos', { right: [1.6 + .4 * b, .8, .5, 0, .3], left: [1.7, 1.1, .1, 0, .1], tilt: .08 * b }]]])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { appli.peint(t); if (tel.parent !== g) g.add(tel); tel.visible = true; enMain(m, 1, tel, { k: -1, s: .46, ry: -.15, rz: -.05, dx: .5, dy: 1.2, dz: .5 }); no.forEach((b, i) => { const v = ((t - T3C) * 1.1 + i / 7) % 1, s = i % 2 ? 1 : -1; b.visible = v > .12 && v < .9; if (b.visible) { b.position.set(s * (2.4 + 2.4 * v), IG + 4 + 5.4 * v + (i % 3) * .4, 1.8); b.rotation.z = .4 * Math.sin(v * 7 + i); b.scale.setScalar(Math.sin(v * Math.PI) ** .5); } }); n(t, tG, { Y: 345, larg: 880 }); } });
  });

  /* ---------- 4. DING : « Soak City » est fini ; il saute partout ---------- */
  const T4B = w(4, 3) - .05, T4C = w(4, 7) - .06;
  plan('foire', TP[3], T4B, g => {
    const n = nom(g, ['15', 'MINUTES', 'LATER'], ['jaune', 'blanc', 'blanc'], 960), tL = w(4, 2); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const f = t > tL; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, secousse: f ? [16 * Math.sin(t * 90) * Math.exp(-(t - tL) * 3), 10 * Math.cos(t * 80) * Math.exp(-(t - tL) * 3)] : secousses(t, [TP[3] + .05, 26]), vue: cles(t, {}, [[TP[3], pt([0, FO + 5, 0], 88, 1040, { az: .06 })], [TP[3], pt([0, FO + 5, 0], 112, 1040, { az: -.02 }), 1.1]]),
      avant: () => { ch.regle(8 * (1 - inv(t, TP[3], tL))); met(g, ch, [0, FO + 4.7, 0], [0, .1 * Math.sin(t * 3), f ? .12 * Math.sin(t * 60) : .04 * Math.sin(t * 16)], 1.12); n(t, [TP[3] + .03, w(4, 1), tL], 345, 13); }, dessus: () => source('15 to 20 minutes, he says', 1512, inv(t, TP[3], TP[3] + .12)) }; };
  });
  plan('banquise:libre', T4B, T4C, g => {
    const n = titre(g, 'SOAK CITY', 'jaune'), n2 = titre(g, 'DONE!', 'vert'), tS = w(4, 3), tD = w(4, 6), et = etoiles(g, 7, 1); lampe(g, 75, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: secousses(t, [tS + .04, 40], [tD, 54]), vue: cles(t, {}, [[T4B, pt([0, BL + 5, 0], 84, 1060, { az: -.08 })], [T4B, pt([0, BL + 5, 0], 98, 1060, { az: .03 }), 1.3]]),
      avant: () => { appli.peint(t); met(g, tel, [0, BL + 4.7 + .12 * Math.sin(t * 8), 0], [0, .14 * Math.sin(t * 3), .03 * Math.sin(t * 6)], .94 * (1 + .05 * pouls(t))); n(t, tS, { Y: 335, larg: 900 }); n2(t, tD, { Y: 478, larg: 460 }); et(t, [[-4, BL + 9, 3], [4, BL + 9, 3], [-4, BL + 2.6, 3], [4, BL + 2.6, 3]], t > tD); } });
  });
  plan('iglooStudio', T4C, TP[4], g => {
    const or1 = C.oreiller(), pl = Array.from({ length: 16 }, (_, i) => { const q = devant(C.plume(i)); g.add(q); return q; }), tJ = w(4, 8); g.add(devant(or1)); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const b = Math.abs(Math.sin((t - T4C) / TEMPS * Math.PI)), e = 1 - b; return { vide: true, calque: voile(.35, 700), m: { x: 0, z: -1.2, y: 1.9 + 2.0 * b, s: .78, sol: IG, sy: 1 }, secousse: secousses(t, [T4C + TEMPS, 24], [T4C + 2 * TEMPS, 24], [T4C + 3 * TEMPS, 24]), vue: cles(t, {}, [[T4C, pt([0, IG + 5, 0], 70, 1080, { az: -.12, el: .08 })], [T4C, pt([0, IG + 5, 0], 80, 1080, { az: .05, el: .07 }), 1.4]]),
      regle: m => { const s = Math.sin((t - T4C) * 11); applique(m, suite(0, [[-9, ['repos', { right: [2.3 + .3 * s, .5, .3, 0, .1], left: [2.3 - .3 * s, .5, .3, 0, .1], tilt: .1 * s }]]])); m.sway(t + 22, 2); mine(m, 'rire', t); },
      avant: () => { met(g, lit, [0, IG - .12 * e, -1.4], [0, .1, .02 * Math.sin(t * 16) * e], .92); const v = inv(t, tJ - .1, tJ + 1.1); or1.visible = v < 1; or1.position.set(lerp(3, 4.6, v), IG + 4 + 9 * v - 8 * v * v, 1); or1.rotation.set(0, v * 3, v * 5); or1.scale.setScalar(.8); pl.forEach((q, i) => { const h = rng(i * 13 + 6), k = (t - tJ + .1 - h() * .3) / 1.5; q.visible = k > .16 && k < 1; if (q.visible) { const a = h() * TAU; surEcran(q, 540 + Math.cos(a) * 520 * sortie(k) + 30 * Math.sin(k * 9 + i), 760 + Math.sin(a) * 420 * sortie(k) + 260 * k * k, 11, 120, { rz: k * 5 + i }); } }); } }; };
  });

  /* ---------- 5. Lil Puddle, six mois sur la caisse claire ---------- */
  const re = C.reglage(font), ar = [C.araignee({ r: 4.4, cote: 1 }), C.araignee({ r: 4.4, cote: -1 })];
  plan('iglooStudio', TP[4], TP[5], g => {
    const t6 = w(5, 3), n = nom(g, ['6', 'MONTHS'], ['rouge', 'rouge'], 820); g.add(re, devant(ar[0]), devant(ar[1])); lampe(g, 46, 0xcfe0ff, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.5, 760), secousse: secousses(t, [t6, 40], [w(5, 4), 30]), vue: cles(t, {}, [[TP[4], pt([0, IG + 4.6, 0], 76, 1070, { az: .1 })], [TP[4], pt([0, IG + 4.6, 0], 90, 1070, { az: -.03 }), 2.2]]),
      avant: () => { re.position.set(1.9, IG, 0); re.rotation.y = -.12; re.scale.setScalar(.92); re.tourne(.5 * Math.sin(t * 3)); ar.forEach((q, i) => surEcran(q, i ? 1060 : 20, 660, 12, 74)); joue(g, LP, { x: -2.5, y: IG, z: .6, s: .74, ry: .4, rz: .02 * Math.sin(t * 3) }, suite(t, [[-9, ['repos', { right: [.7, .4, .1, 0, .3], left: [1.5, 1.0, 1.0, 0, .3], nod: .14, turn: .3 }]], p(w(5, 7) - .1, { right: [1.4, 1.2, 1.2, 0, 1.1], left: [1.5, 1.0, 1.0, 0, .3], nod: .02, turn: .2 }, .2)]), t < t6 ? 'cool' : 'triste', .3, cligne(t)); n(t, [t6, w(5, 4)], 350, 13); }, dessus: () => source('example', 1512, inv(t, TP[4], TP[4] + .12)) });
  });

  /* ---------- 6. Lui, il poste un snippet ---------- */
  plan('montagne', TP[5], TP[6], g => {
    const tP = w(6, 4), n = titre(g, 'HE POSTS!', 'vert'), ma = devant(A.main(font, '', { cote: -1, manche: 0x1f6fd6, L: 12 })), et = etoiles(g, 7, 1); g.add(ma); lampe(g, 50, 0xfff0dc, [0, 12, 14]);
    return t => { const k = elan(inv(t, tP - .16, tP + .02)), po = t > tP + .04; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 960), vignette: .12, secousse: secousses(t, [TP[5] + .06, 26], [tP + .04, 54]), vue: cles(t, {}, [[TP[5], pt([0, MG + 5, 0], 84, 1050, { az: -.06 })], [tP, pt([0, MG + 5, 0], 100, 1050, { az: .03 }), .3, sortie]]),
      avant: () => { snip.peint(t, po ? 1 : 0); met(g, telS, [-.3, MG + 4.8, 0], [0, .1 * Math.sin(t * 3), .03 * Math.sin(t * 6)], .96 * (po ? 1 + .14 * Math.exp(-(t - tP) * 7) : 1)); ma.position.set(lerp(11, 3.6, k), MG + 2.0, 1.4); ma.rotation.z = -.1; n(t, tP + .04, { Y: 345, larg: 860 }); et(t, [[-4, MG + 8.6, 3], [4, MG + 8.6, 3], [-4, MG + 2.6, 3], [4, MG + 1, 3]], po); } }; };
  });

  /* ---------- 7. La partie que tu sautes : trois prises, stalak.app ---------- */
  const T7 = [w(7, 5) - .04, w(7, 5) + .2, w(7, 6) + .1, w(7, 7) - .02];
  plan('banquise:libre', TP[6], T7[0], g => {
    const tS = w(7, 4), n = nom(g, ['YOU SKIP', 'THIS!'], ['blanc', 'jaune'], 960); lampe(g, 75, 0xfff0dc, [0, 11, 9]);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, m: { x: -1.2, z: 1, s: .9, sol: BL }, secousse: secousses(t, [w(7, 0), 40], [tS, 48]), vue: cles(t, {}, [[TP[6], pt([0, BL + 5.2, 0], 84, 1050, { az: -.06 })], [tS - .1, pt([0, BL + 5.4, 0], 98, 1050, { az: .02 }), .16, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.25, 1.5, .05, 0, .05, 1], left: [1.7, 1.1, .1, 0, .1], nod: .04 }]], p(tS - .1, { right: [2.4, .6, .5, 0, .2], left: [1.7, 1.1, .1, 0, .1], nod: -.06 }, .14)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { snip.peint(t, 1); if (telS.parent !== g) g.add(telS); telS.visible = true; enMain(m, 1, telS, { k: -1, s: .52, ry: -.12, rz: -.06, dx: .5, dy: 1.4, dz: .5 }); n(t, [w(7, 2), tS], 345, 13); } });
  });
  se.troisPrises(T7, ['montagne', 'foire', 'banquise:libre']);
  se.montage(T7[3], TP[7], { clac: CLAC, nom: w(7, 7) + .02 });

  /* ---------- 8. Ses camarades inventent une danse ---------- */
  const T8B = w(8, 6) - .05, fo = A.foule(20, null, {}); fo.children.forEach(c => { if (/tel|ecran/.test(c.userData.piece)) c.visible = false; });
  const danse = (g, t, s0, nb, haut = 0) => { if (fo.parent !== g) g.add(fo); fo.visible = true; const b = t / TEMPS * Math.PI, s = Math.sin(b), v = Math.abs(Math.sin(b)); fo.regle(i => { const l = Math.floor(i / 5), c = i % 5 - 2, on = i < nb; return { x: (c + (l % 2) * .5 - (l % 2 ? .25 : 0)) * 2.35 + .35 * s, y: on ? s0 + .5 * v + haut * l : -99, z: 2.2 - l * 2.5, ry: .3 * s, penche: .13 * s, ech: .84, bras: .5 + .5 * s, bras2: .5 - .5 * s, vague: .3 * s, ecrase: .05 * (1 - v) }; }); };
  plan('foire', TP[7], T8B, g => {
    const tD = w(8, 5), n = nom(g, ['A', 'DANCE!'], ['blanc', 'jaune'], 720); lampe(g, 70, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [w(8, 1), 24], [tD, 44]), vue: cles(t, {}, [[TP[7], pt([0, FO + 4.2, 0], 76, 1060, { az: -.14, el: .12 })], [TP[7], pt([0, FO + 4.2, 0], 86, 1060, { az: .06, el: .1 }), 1.5]]),
      avant: () => { danse(g, t, FO, 20, .5); n(t, [w(8, 4), tD], 345, 13); }, dessus: () => source('His classmates started it (XXL)', 1512, inv(t, TP[7], TP[7] + .12)) });
  });
  plan('banquise:libre', T8B, TP[8], g => {
    const af = affiche(g, '000,000', 'VIDEOS', 'jaune'), tT = w(8, 8), tV = w(8, 9), et = etoiles(g, 9, 1); lampe(g, 75, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [tT + .3, 60], [tV, 34]), vue: cles(t, {}, [[T8B, pt([0, BL + 4.2, 0], 88, 1080, { az: .1, el: .12 })], [T8B, pt([0, BL + 4.2, 0], 72, 1080, { az: -.05, el: .13 }), 1.6]]),
      avant: () => { danse(g, t, BL, 20, .5); af(t, 3e5 * doux(inv(t, T8B, tT + .3)), { Y: 330, larg: 900, t0: T8B + .05, tl: tV, sous: .9, coups: [tT + .3] }); et(t, [[-4.6, BL + 10, 3], [4.6, BL + 10, 3], [-4.8, BL + 6, 3], [4.8, BL + 6, 3]], t > tT + .3); }, dessus: () => source('304,000 TikToks (XXL)', 1512, inv(t, tT, tT + .12)) });
  });

  /* ---------- 9. Travis Kelce la fait dans la zone d'en-but ---------- */
  const PI = B.voisin(font), cq = C.casqueFoot(1.95), st = C.stade(font), ba = devant(C.ballon()), T9B = w(9, 5) - .05; PI.tshirt(false).bonnet(false); PI.head.add(cq); cq.position.set(0, 1.35, 0);
  plan('montagne', TP[8], T9B, g => {
    const tK = w(9, 2), n = nom(g, ['TRAVIS', 'KELCE'], ['blanc', 'rouge'], 960), t1 = w(9, 1); g.add(st); lampe(g, 50, 0xfff0dc, [0, 12, 14]);
    return t => { const k = inv(t, TP[8], tK + .1); return { vide: true, seul: true, m: {}, calque: voile(.35, 700), secousse: secousses(t, [t1, 30], [tK, 48]), vue: cles(t, {}, [[TP[8], pt([0, MG + 4.6, 0], 70, 1070, { az: .14, el: .12 })], [TP[8], pt([0, MG + 4.6, 0], 86, 1070, { az: -.03, el: .1 }), 1.4]]),
      avant: () => { st.position.set(0, MG, 0); joue(g, PI, { x: lerp(-7, 0, sortie(k)), y: MG + .5 * Math.abs(Math.sin(t * 12)) * (1 - k * .6), z: 1.4, s: .86, ry: .5 * (1 - k) }, { right: [1.3, .9, .5, 0, .7], left: [2.2, .6, .4, 0, .2], lean: .1 * (1 - k) }, 'parle', .4 + .4 * Math.abs(Math.sin(t * 8)), 0); met(g, ba, [lerp(-7, 0, sortie(k)) - 2.0, MG + 4.2 + .4 * Math.abs(Math.sin(t * 12)), 2.8], [0, .3, .5], .8); n(t, [t1, tK], 345, 13); } }; };
  });
  plan('montagne', T9B, TP[9], g => {
    const tE = w(9, 7), tZ = w(9, 8), n = titre(g, 'TOUCHDOWN!', 'jaune'), et = etoiles(g, 9, 1), pf = bouffeeD(g, 12); g.add(st); lampe(g, 50, 0xfff0dc, [0, 12, 14]);
    return t => { const u = t - tE, b = Math.sin(t / TEMPS * Math.PI), v = inv(t, tE - .2, tE); return { vide: true, seul: true, m: {}, calque: voile(.35, 700), secousse: secousses(t, [tE, 90], [tE + TEMPS, 40], [tE + 2 * TEMPS, 40]), vue: cles(t, {}, [[T9B, pt([0, MG + 4.6, 0], 74, 1080, { az: -.1, el: .12 })], [tE - .05, pt([0, MG + 4.6, 0], 88, 1080, { az: .04, el: .1 }), .16, sortie]]),
      avant: () => { st.position.set(0, MG, 0); joue(g, PI, { x: .5 * b * (u > 0 ? 1 : 0), y: MG + (u < 0 ? 0 : .7 * Math.abs(b)), z: 1.4, s: .86, rz: u > 0 ? .13 * b : 0, ry: u > 0 ? .3 * b : 0 }, u < 0 ? { right: [2.6, .4, .3, 0, .1], left: [2.4, .5, .3, 0, .1] } : { right: [1.6 + .9 * b, .7, .4, 0, .3], left: [1.6 - .9 * b, .7, .4, 0, .3], tilt: -.1 * b }, 'ravi', .6, 0); const c = clamp(u / .5); met(g, ba, u < 0 ? [-2.0, MG + lerp(8.2, 1, v * v), 2.8] : [-2.4 - 1.6 * c, MG + .7 + 4 * c * (1 - c) * 2.2, 2.8], [0, .3, u < 0 ? .5 : 6 * c + .5], .8); pf(t, tE, [-2.2, MG + .8, 3], 1.0, .45); n(t, tZ, { Y: 350, larg: 960 }); et(t, [[-4.4, MG + 9.5, 3], [4.4, MG + 9.5, 3], [-4.6, MG + 5, 3], [4.6, MG + 5, 3]], t > tE); } }; };
  });

  /* ---------- 10 et 11. La remise des diplômes : un disque de platine ---------- */
  const ps = K.pupitre(), di = devant(C.diplome()), T10B = w(10, 6) - .05, toqs = Array.from({ length: 12 }, () => devant(C.toque(1.9)));
  const eleves = A.foule(12, null, { dos: true }), classe = (g, t, s0, u = .2) => { if (eleves.parent !== g) g.add(eleves); eleves.visible = true; eleves.children.forEach(c => { if (/tel|ecran/.test(c.userData.piece)) c.visible = false; }); eleves.regle(i => { const l = Math.floor(i / 6), h = rng(i * 7 + 2)(); return { x: ((i % 6) - 2.5 + (l % 2) * .5) * 2.0, y: s0 - 1.2 - l * .5 + .3 * u * Math.abs(Math.sin(t / TEMPS * Math.PI + h * 2)), z: 4.2 + l * 1.7, ry: Math.PI, ech: .74, bras: .2 + .8 * u, bras2: .2 + .8 * u }; }); };
  plan('montagne', TP[9], T10B, g => {
    const n = nom(g, ['1', 'YEAR', 'LATER'], ['jaune', 'blanc', 'blanc'], 920), n2 = titre(g, 'GRADUATION', 'jaune'), tG = w(10, 4); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: voile(.4, 740), m: { x: 0, z: 0, s: .92, sol: MG }, secousse: secousses(t, [w(10, 1), 24], [tG, 44]), vue: cles(t, {}, [[TP[9], pt([0, MG + 5, 0], 74, 1010, { az: -.1, el: .06 })], [TP[9], pt([0, MG + 5, 0], 84, 1010, { az: .03, el: .06 }), 1.7]]),
      regle: m => { coiffe(m, true); applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .8, 0, .4], left: [1.4, .7, .8, 0, .4] }]], p(tG, { right: [2.4, .5, .4, 0, .1], left: [1.4, .7, .8, 0, .4], tilt: .08 }, .16)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { classe(g, t, MG, t > tG ? .7 : .1); n(t < tG - .12 ? t : -1, [TP[9] + .03, w(10, 1), w(10, 2)], 345, 13); n2(t, tG, { Y: 345, larg: 940 }); }, dessus: () => source('His graduation, June 2024 (Complex)', 1512, inv(t, tG, tG + .12)) });
  });
  plan('montagne', T10B, TP[10], g => {
    const tD = w(10, 11), n = titre(g, 'HIS DIPLOMA…', 'blanc'); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, m: { x: -.7, z: 0, s: .92, sol: MG }, secousse: secousses(t, [tD, 30]), vue: cles(t, {}, [[T10B, pt([0, MG + 5, 0], 84, 1050, { az: .08 })], [T10B, pt([0, MG + 5, 0], 96, 1050, { az: -.02 }), 1.3]]),
      regle: m => { coiffe(m, true); applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .8, 0, .4], left: [1.4, .7, .8, 0, .4], nod: -.05 }]], p(tD - .1, { right: [1.4, .9, .6, 0, .7], left: [1.9, 1.0, .1, 0, .1], turn: .15 }, .16)])); m.sway(t + 22, 2); mine(m, 'malicieux', t); }, avant: m => { if (di.parent !== g) g.add(di); di.visible = t > tD - .14; enMain(m, 1, di, { k: -1, s: .62, rz: .5 + .1 * Math.sin(t * 8), dx: .1, dy: .5, dz: .8 }); n(t, tD, { Y: 345, larg: 900 }); } });
  });
  const pD = plat();
  plan('montagne', TP[10], TP[11], g => {
    const tP = w(11, 3), n = titre(g, 'PLATINUM!', 'blanc'), et = etoiles(g, 9, 1.1), pf = bouffeeD(g, 14); g.add(pD, ...toqs); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const k = inv(t, TP[10], tP), f = t >= tP, a = TAU * 3 * k * k; return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .14, secousse: secousses(t, [tP, 90]), vue: cles(t, {}, [[TP[10], pt([0, MG + 5, 0], 82, 1040, { az: .05 })], [tP - .04, pt([0, MG + 5, 0], 102, 1040, { az: 0 }), .14, sortie]]),
      avant: () => { ch.regle(15 * (1 - k)); met(g, ch, [0, MG + 4.7, 0], [0, a, 0], f ? 0 : 1.1); met(g, pD, [0, MG + 4.8, 0], [0, .22 * Math.sin(t * 4), 0], f ? 1.06 * (1 + .2 * Math.exp(-(t - tP) * 7)) : 0); toqs.forEach((q, i) => { const h = rng(i * 11 + 4), v = (t - tP - .02 * i) / 1.25, x = 540 + (i - 5.5) * 100 + (h() - .5) * 80; q.visible = f && v > 0 && v < 1; if (q.visible) surEcran(q, x, 1750 - 2100 * v * (1.45 - v) * (.75 + .25 * h()), 10, 56, { rz: v * 7 * (h() - .5), rx: .4 }); }); pf(t, tP, [0, MG + 5, 1], 1.4, .35); n(t, tP, { Y: 345, larg: 900 }); et(t, [[-4, MG + 9, 3], [4, MG + 9, 3], [-4.2, MG + 1.6, 3], [4.2, MG + 1.6, 3]], f); }, dessus: () => source('“Soak City (Do It)”, certified Platinum', 1512, inv(t, tP, tP + .12)) }; };
  });

  /* ---------- 12. « Lâche cette caisse claire ! » ; le chronomètre revient à 15:00 ---------- */
  const T12B = w(12, 5) - .12;
  plan('iglooStudio', TP[11], T12B, g => {
    const tL = w(12, 1), n = nom(g, ['LEAVE', 'IT', 'ALONE!'], ['blanc', 'blanc', 'rouge'], 960); g.add(re, devant(ar[0]), devant(ar[1])); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [TP[11] + .05, 44], [tL, 34], [w(12, 4), 40]), vue: cles(t, {}, [[TP[11], pt([0, IG + 4.6, 0], 84, 1070, { az: -.08 })], [TP[11], pt([0, IG + 4.6, 0], 92, 1070, { az: .03 }), 1.4]]),
      avant: () => { re.position.set(1.9, IG, 0); re.rotation.y = -.12; re.scale.setScalar(.92); re.tourne(t < tL ? .4 * Math.sin(t * 3) : .2); const k = elan(inv(t, w(12, 2), w(12, 3) + .1)); ar.forEach((q, i) => { surEcran(q, i ? 1060 : 20, 660, 12, 74); }); joue(g, LP, { x: -2.5 - .3 * k, y: IG + .5 * k * Math.abs(Math.sin(t * 9)) * (1 - k), z: .6, s: .74, ry: .4 - .6 * k }, k < .5 ? { right: [.7, .4, .1, 0, .3], left: [1.5, 1.0, 1.0, 0, .3], turn: .2 } : { right: [2.3, .5, .3, 0, .1], left: [2.3, .5, .3, 0, .1], nod: -.08 }, 'surpris', .5, 0); n(t, [tL, w(12, 2), w(12, 4)], 350, 13); } });
  });
  plan('iglooStudio', T12B, FIN, g => {
    const qz = question(g, QUESTION), tQ = FIN - .5, arr = [tQ, tQ + .15, tQ + .3]; lampe(g, 60, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, k = doux(inv(t, T12B + .25, FIN - .35)); return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [T12B + .06, 24 * inv(u, 0, -.2)]), vue: cles(t, {}, [[T12B, pt([.2, IG + 1, 0], 88, 1380, { az: -.08, el: .06 })], [T12B + .2, CA1, FIN - T12B - .32, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...TIENT, right: [1.25, 1.2, .1, 0, .1, 1] }]], p(FIN - .5, TIENT, .3)])); m.sway(u + 22, 2); mine(m, t < FIN - .4 ? 'parle' : 'malicieux', t < FIN - .4 ? t : u); },
      avant: () => { auMur(g, u, 15 * k); qz(u, 14, { arrive: i => t > arr[i] - .16 ? elan(inv(t, arr[i] - .16, arr[i])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~He made|~a hit|~in fifteen|~MINUTES?!', 2: "June,|twenty twenty-three.|310babii's|in his bedroom.|~Still in|~high school.", 3: 'He opens|BandLab|on his phone.|~No lyrics.|He just|~goes!', 4: "~Fifteen minutes|~later,|“Soak City”|is done.|He's jumping|around|his room.", 5: "Puddle would've|spent|six months|on the snare.", 6: 'But the kid?|He posts|a snippet.', 7: "THAT's the part|you skip!|Three takes,|stalak dot app|cuts them|on the beat.", 8: 'His classmates|make up|a dance.|~Three hundred|~thousand|~videos!', 9: 'Then|~Travis Kelce|does it…|in the|END ZONE.', 10: "~One year|~later,|it's|~graduation day.|He goes up|for his|diploma…", 11: '…and gets|a PLATINUM|plaque.', 12: 'Puddle!|~Leave the|snare|~alone.|Did you|~hear me?' },
    ['June,', "310babii's", 'bedroom.', 'BandLab', 'phone.', '“Soak', 'City”', 'done.', 'jumping', 'six', 'months', 'snare.', 'posts', 'snippet.', 'skip!', 'takes,', 'stalak.app', 'beat.', 'dance.', 'END', 'ZONE.', 'diploma…', 'PLATINUM', 'Puddle!', 'snare']);
  const image = (t, { nu = false, miniature = false } = {}) => { toq.visible = false; ch.visible = false; return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('HE MADE A HIT IN 15 MINUTES', inv(t, TP[1] + .02, TP[1] + .25) * (1 - inv(t, T7[0] - .2, T7[0] - .02))); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
