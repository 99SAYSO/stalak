// Vidéo « You have until January 22 to blow up » (reels BandLab, n° 1). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-i.json donne le début de chaque mot. Un seul fil : le réveil fâché qui poursuit Lil Puddle.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as L from '../../tools/mascotte3d/objets-auto.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';

export { W, H };
export const IPS = 30, IMAGES = 1085, BATTEMENTS = 94;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'beat.' } }), { sc, font, cam, x, FIN, TP, TEMPS, w, parle, cligne, rebond, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, colle, enMain, lampe, pt, p, auMicro, tientMicro, portrait } = se;
  const IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MG = sc.lieu('montagne').sol, MN = sc.lieu('montagne:nuit').sol, RU = sc.lieu('rue:vide').sol, RM = sc.lieu('rue:matin').sol;

  // Le réveil est partagé par toutes les scènes : on le repose en entier à chaque image.
  const HO = B.horloge(font), ho = (g, { x: X = 0, y = 0, z = 0, ry = 0, rz = 0, s = 1 }, po = {}, vis = {}, sonne = 0, t = 0) => { if (HO.parent !== g) g.add(HO); HO.visible = true; HO.position.set(X, y, z); HO.rotation.set(0, ry, rz); HO.scale.setScalar(s); HO.date.visible = true; HO.pose(po).mine(vis).sonne(sonne, t); return HO; };
  const HANCHES = [[-.75, -1.5], [-.75, -1.5]], COURT = [[.35, .9, .7], [.35, .9, .7]], tac = t => ({ h: -.6 + t * .22, m: .9 + t * 2.6 });

  /* ---------- 1. La question en énorme, la mascotte pointe le doigt, le réveil fâché à côté ---------- */
  const QUESTION = [['YOU HAVE UNTIL', 0, 130, 950, 204, w(1, 0)], ['JANUARY 22', 1, 70, 1010, 384, w(1, 3)], ['TO BLOW UP', 0, 150, 930, 576, w(1, 6)]];
  const S1 = { x: -3.2, z: 1.2, s: .86, sol: IG, ry: .16 }, H1 = { x: 3.35, y: IG, z: .2, s: .95, ry: -.22 }, CA1 = pt([0, IG + 4.6, 0], 73, 1180, { az: .03, el: .03, roulis: -.006 });
  const POINTE = { right: [.7, .3, 1.4, 0, .2], left: [1.62, .55, -.05, 0, .05, 1], turn: .12, tilt: -.04 };
  const base1 = (g, t, u) => ho(g, { ...H1, rz: .02 * Math.sin(u * 16) }, { bras: HANCHES }, { ...tac(u), bouche: 'grince', oeil: { px: -.35 } });
  plan('iglooStudio', 0, TP[1], g => {
    const qz = question(g, QUESTION); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.5, 860), m: S1, vue: cles(t, {}, [[0, CA1], [0, pt([0, IG + 4.6, 0], 78, 1180, { az: -.04, el: .03, roulis: .01 }), TP[1]]]), secousse: secousses(t, [w(1, 3), 22], [w(1, 6), 26]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', POINTE]], p(w(1, 5), { ...POINTE, nod: -.1, tilt: .08 }, .14), p(w(1, 7) + .1, POINTE, .14)])); m.sway(t + 22, 2.2); mine(m, 'crie', t); }, avant: () => { base1(g, t, t); qz(t, 14, { mini: miniature }); } });
  });

  /* ---------- 2. Le réveil tire la langue : c'est un ticket de caisse, 14,99 $ par mois ---------- */
  plan('banquise:libre', TP[1], TP[2], g => {
    const tk = devant(B.ticket([['RECORDING', '', '#1f6fd6'], ['$14.99', '', '#e0202f'], ['/ MONTH', '']], { w: 6.4, pas: 1.75, titre: 'AFTER JAN 22' })), tP = w(2, 5), tR = w(2, 7); g.add(tk); lampe(g);
    return t => { const k = doux(inv(t, w(2, 2) - .1, tP + .12)), cr = 1 + .1 * Math.exp(-Math.max(0, t - tP - .1) * 9) * (t > tP + .1 ? 1 : 0); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 700), vignette: .12, secousse: secousses(t, [TP[1], 22], [tP + .1, 40], [tR, 24]), vue: cles(t, {}, [[TP[1], pt([0, BL + 9.4, 0], 96, 690, { az: -.12 })], [TP[1], pt([0, BL + 9.4, 0], 88, 600, { az: .03 }), .5, sortie], [tP, pt([0, BL + 9.4, 0], 92, 590, { az: -.02 }), .2, sortie]]),
      avant: () => { ho(g, { y: BL + 4.2, z: 0, s: 1 }, { bras: [[-.2 + .2 * Math.sin(t * 9), 1.0], [-.2 - .2 * Math.sin(t * 9), 1.0]], penche: .04 * Math.sin(t * 7) }, { ...tac(t), bouche: 'ouverte', parle: .2 + .5 * k, oeil: { haut: .42, pente: .35, py: -.2 } }); HO.date.visible = k < .02; const m = HO.corps.localToWorld(V(0, -.72, 1.5)); tk.position.copy(m); tk.rotation.set(.04, 0, .025 * Math.sin(t * 6)); tk.scale.set(cr, cr, 1); tk.sort(k); }, dessus: () => source('BandLab Studio. Already paid in some regions.', 1512, inv(t, w(2, 2), w(2, 2) + .12)) }; };
  });

  /* ---------- 3. Lil Puddle l'entend, et le réveil se met à courir après lui : onze sons en une nuit ---------- */
  const T3B = w(3, 4) - .05;
  plan('iglooStudio', TP[2], T3B, g => {
    const n = nom(g, ['LIL', 'PUDDLE'], ['blanc', 'jaune'], 930); lampe(g);
    return t => { const u = elan(inv(t, w(3, 2) - .1, w(3, 2) + .2)); return { vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [w(3, 1), 18], [w(3, 2), 30]), vue: cles(t, {}, [[TP[2], pt([0, IG + 5.4, 1], 84, 1010, { az: .1 })], [TP[2], pt([0, IG + 5.4, 1], 92, 1010, { az: -.02 }), 1.0]]),
      avant: () => { joue(g, LP, { x: -1.6, y: IG, z: 2.2, s: .92, ry: .1 }, suite(t, [[-9, ['repos', { right: [.8, .9, .6, 0, .8], left: [.8, .9, .6, 0, .8], nod: .04 }]], p(w(3, 2) - .02, { right: [1.9, .7, .6, 0, .5], left: [1.9, .7, .6, 0, .5], turn: .35, nod: -.12 }, .1)]), t < w(3, 2) ? 'cool' : 'surpris', .4, 0); ho(g, { x: lerp(11, 3.0, u), y: IG, z: -1.6, s: 1.06, ry: -.3 }, { bras: [[.5, .9], [.5, .9]], penche: .1 }, { ...tac(t), parle: .6 }, u, t); n(t, [TP[2] - .1, w(3, 1)], 360, 13); } }; };
  });
  // La poursuite : ils descendent l'avenue vers nous, la caméra recule devant eux.
  const course = (g, t) => { const z = lerp(-34, -4, (t - T3B) / (TP[3] - T3B)); return { z, b: Math.abs(Math.sin(t * 11)), ph: t * 13 }; };
  plan('rue:vide', T3B, TP[3], g => {
    const t0 = w(3, 7), tO = w(3, 10), tN = w(3, 11), pas = (tO - t0 - .42) / 11, af = affiche(g, '00', 'SONGS'), n = nom(g, ['ONE', 'NIGHT'], ['blanc', 'jaune'], 860), so = Array.from({ length: 11 }, (_, i) => { const q = D.pochette(i, { w: 3, h: 1.0, d: 2.2 }); g.add(q); return q; }), PL = { x: -1.9, y: RU, z: 0, s: .9 }, bras = auMicro(g, PL, { left: [2.3, .5, .5, 0, .2] }); const lum = lampe(g, 110, 0xffe6cf, [0, 12, 12]);
    return t => { const c = course(g, t), nb = Math.min(11, Math.floor(clamp((t - t0) / pas, 0, 11)) + (t >= t0 ? 1 : 0)); lum.position.z = c.z + 12; const zc = c.z;
      return { vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: [4 * Math.sin(t * 37), 7 * c.b], vue: cles(t, {}, [[T3B, pt([0, RU + 5.2, zc], 76, 1010, { az: .04, el: .03 })], [T3B, pt([0, RU + 5.2, zc], 80, 1030, { az: -.1, el: .05 }), 1.6]].map(([a, v, ...r]) => [a, { ...v, viser: [0, RU + 5.2, zc] }, ...r])),
        avant: () => { joue(g, LP, { ...PL, y: RU + .9 * c.b, z: zc + 1, rz: .07 * Math.sin(t * 11) }, suite(0, [[-9, ['repos', { right: bras, left: [2.3 + .4 * Math.sin(t * 22), .5, .5, 0, .2], lean: 0, bend: .08 }]]]), { oeil: { haut: 0, rp: .26, px: .2 }, bouche: 'ouverte' }, .7 + .5 * Math.abs(Math.sin(t * 19)), 0, null, { squash: .06 * (1 - c.b) }); tientMicro(g, .9);
          ho(g, { x: 1.9, y: RU, z: zc - 4.4, s: 1.05, ry: -.08 }, { court: 1, phase: c.ph, bras: [[.3 + .25 * Math.sin(t * 13), .8, 1.0], [.3 - .25 * Math.sin(t * 13), .8, 1.0]] }, { ...tac(t * 4), bouche: 'grince', parle: .5 }, 1, t);
          so.forEach((q, i) => { const a = t0 + i * pas, u = (t - a) / .75, s = i % 2 ? 1 : -1, h = rng(i * 5 + 2); q.visible = u > .04 && u < 1; if (!q.visible) return; const P = course(g, a); q.position.set(-1 + s * (1 + 7.5 * u), RU + 7 + 7 * u - 13 * u * u, zc + 2.6 + 7 * u); q.rotation.set(u * 5, u * 4 * s, s * u * 3 + h()); q.scale.setScalar(.35 + .75 * Math.min(1, u * 3)); });
          af(t, nb, { X: 540, Y: 372, larg: 270, t0, tl: w(3, 8), sous: .52, coups: Array.from({ length: 11 }, (_, i) => t0 + i * pas), fin: tO - .3 }); n(t, [tO, tN], 372, 13); }, dessus: () => source('example', 1512, inv(t, t0, t0 + .12)) }; };
  });

  /* ---------- 4. Onze sons, zéro post ; et le voisin croit qu'il est dentiste ---------- */
  const T4B = w(4, 4) - .05, VO = B.voisin(font);
  plan('montagne', TP[3], T4B, g => {
    const pi = D.pileSons(font, 11, { colonnes: 3, graine: 4, h: .85 }), a1 = affiche(g, '00', 'SONGS'), a2 = affiche(g, '0', 'POSTS', 'rouge'), tZ = w(4, 2), pf = bouffee(g, 12); g.add(pi); pi.position.set(0, MG, .4); lampe(g);
    return t => { const k = doux(inv(t, tZ - .16, tZ - .02)), ch = inv(t, TP[3] - .05, TP[3] + .16); return { vide: true, seul: true, m: {}, calque: voile(.42, 740), secousse: secousses(t, [TP[3] + .14, 30], [tZ, 44]), vue: cles(t, {}, [[TP[3], pt([0, MG + 5.4, 0], 70, 1060, { az: -.12, el: .05 })], [TP[3], pt([0, MG + 5.4, 0], 77, 1060, { az: .05, el: .05 }), 2.0]]),
      avant: () => { joue(g, LP, { x: 0, y: MG + 3.4 + 9 * (1 - ch * ch), z: .4, s: .82, rz: .05 * Math.sin(t * 2.2) }, suite(t, [[-9, ['repos', { right: [2.4, .4, .3, 0, .1], left: [2.4, .4, .3, 0, .1] }]], p(TP[3] + .16, { right: [1.0, .5, -.2, 0, .1], left: [1.0, .5, -.2, 0, .1], nod: .22, tilt: .12 }, .2), p(tZ, { right: [.9, .6, .2, 0, .4], left: [.9, .6, .2, 0, .4], nod: -.05, tilt: -.1 }, .14)]), t < tZ ? { oeil: { haut: .72 }, bouche: 'moue' } : 'surpris', .1, t < tZ ? cligne(t) : 0, { fonte: .3 }, { squash: .22 * Math.exp(-Math.max(0, t - TP[3] - .16) * 9) * (t > TP[3] + .16 ? 1 : 0) });
        a1(t, 11, { X: lerp(540, 286, k), Y: 380, larg: lerp(330, 270, k), t0: TP[3] + .04, tl: w(4, 1), sous: .54 }); a2(t, 0, { X: 800, Y: 380, larg: 150, t0: tZ, tl: w(4, 3), sous: .78 }); pf(t, TP[3] + .15, [0, MG + 3.2, 3], 1.2, .45); }, dessus: () => source('example', 1512, inv(t, TP[3], TP[3] + .12)) }; };
  });
  const vo = (g, pl, po, mi, v = 0, cl = 0, { ts = false, bo = true } = {}) => { joue(g, VO, pl, po, mi, v, cl); VO.tshirt(ts).bonnet(bo); return VO; };
  plan('rue:matin', T4B, TP[4], g => {
    const tN = w(4, 6), tDt = w(4, 10), n = titre(g, 'DENTIST?!', 'jaune'), de = devant(calme(B.dent(1))), et = etoiles(g, 5, .8); g.add(de); lampe(g);
    return t => { const u = sortie(inv(t, T4B, tN + .1)), k = inv(t, tDt - .16, tDt); return { vide: true, seul: true, m: {}, calque: voile(.35, 700), secousse: secousses(t, [tDt, 42]), vue: cles(t, {}, [[T4B, pt([0, RM + 5, 0], 82, 1040, { az: .1 })], [T4B, pt([0, RM + 5, 0], 90, 1040, { az: -.04 }), 1.6]]),
      avant: () => { const ba = t < tDt - .15; vo(g, { x: lerp(-9, -2.7, u), y: RM + .35 * Math.abs(Math.sin(t * 12)) * (1 - u), z: 1.4, s: 1.02, ry: .42 }, suite(t, [[-9, ['repos', { right: [.6, .5, .3, 0, .4], left: [.6, .5, .3, 0, .4] }]], p(tN, { right: [2.0, .5, 1.6, 0, .4], left: [.7, .6, .3, 0, .4], nod: -.16, tilt: .1 }, .2), p(tDt - .1, { right: [.7, .6, .3, 0, .4], left: [1.5, 1.3, .9, 0, 1.0], nod: -.24, tilt: -.06 }, .14)]), ba ? { oeil: { haut: .62, px: .3 }, sourcils: [-.1, .1], leve: [0, 0], bec: .1 } : { oeil: { haut: .1, px: .4 }, sourcils: [-.2, .2], leve: [.15, .15], bec: 1 }, ba ? .9 * Math.sin(clamp((t - tN) / .7) * Math.PI) : .9, 0);
        joue(g, LP, { x: 3.0, y: RM, z: .2, s: .86, ry: -.4 }, suite(t, [[-9, ['repos', { right: [.8, .7, .5, 0, .7], left: [.8, .7, .5, 0, .7], turn: -.2 }]], p(tDt, { right: [1.4, .9, .3, 0, .9], left: [1.4, .9, .3, 0, .9], turn: 0, nod: -.05, tilt: .14 }, .12)]), t < tDt ? 'cool' : 'surpris', .3, t < tDt ? cligne(t) : 0); n(t, tDt, { Y: 376, larg: 880 }); de.visible = k > .4; if (de.visible) surEcran(de, 540, 690, 12.5, 62 * tape(t, tDt + .06, .1, 2.0), { rz: .12 * Math.sin(t * 6), ry: .3 * Math.sin(t * 4) }); et(t, [[-1.6, RM + 11, 4], [1.7, RM + 11, 4], [1.4, RM + 8.6, 4]], t > tDt + .1); } }; };
  });

  /* ---------- 5. La mascotte arrête le réveil net, le retourne : les sons sont à l'abri dans son dos ---------- */
  const T5B = w(5, 6) - .06;
  plan('iglooStudio', TP[4], T5B, g => {
    const n = titre(g, 'RELAX!', 'vert'), n2 = nom(g, ['RECORDING'], 'rouge', 960), tR = w(5, 5), pf = bouffee(g, 12); lampe(g);
    return t => { const st = inv(t, TP[4] - .05, TP[4] + .12), c = t < TP[4] + .12 ? 1 : 0; return { vide: true, calque: voile(.42, 740), m: { x: -3.1, z: 1.8, s: .84, sol: IG, ry: .5 }, secousse: secousses(t, [TP[4] + .1, 46], [tR, 30]), vue: cles(t, {}, [[TP[4], pt([.1, IG + 5, 0], 74, 1050, { az: -.06 })], [TP[4], pt([.1, IG + 5, 0], 78, 1050, { az: .03 }), 1.8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.45, 1.1, .05, 0, .05], right: [.7, .3, 1.4, 0, .2] }]], p(w(5, 2) - .06, { left: [1.45, 1.1, .05, 0, .05], right: [2.2, .7, .5, 0, .3, 1], turn: -.3 }, .16), p(tR - .06, { left: [1.45, 1.1, .05, 0, .05], right: [.7, .3, 1.4, 0, .2], turn: .15, nod: -.08 }, .14)])); m.sway(t + 22, 1.4); mine(m, t < w(5, 1) ? 'crie' : 'fier', t); },
      avant: () => { ho(g, { x: 3.0 + .5 * Math.exp(-Math.max(0, t - TP[4]) * 7) * Math.sin(t * 40) * (1 - c), y: IG, z: -.2, s: 1.02, ry: -.34, rz: (1 - c) * -.1 * Math.exp(-Math.max(0, t - TP[4] - .1) * 5) }, { court: c + .3 * (1 - c) * Math.exp(-(t - TP[4]) * 3), phase: t * 14, bras: c ? COURT : [[.9, .5], [.9, .5]] }, { h: -.6, m: 2.2, bouche: c ? 'grince' : 'o', parle: .6, oeil: c ? {} : { haut: 0, pente: 0, rp: .24, px: -.4 } }, c, t); n(t, TP[4] + .06, { Y: 376, larg: 740, t1: w(5, 2) - .1 }); n2(t, [tR], 366, 13); pf(t, TP[4] + .1, [2.2, IG + .6, 3], 1.1, .45); } }; };
  });
  plan('iglooStudio', T5B, TP[5], g => {
    const tS = w(5, 10), n = titre(g, 'SAFE', 'vert'), et = etoiles(g, 7, .9); lampe(g, 46, 0xfff0dc, [2, 11, 14]);
    return t => { const k = doux(inv(t, T5B + .04, w(5, 7) + .1)), a = -.2 + (Math.PI + .2) * k; return { vide: true, calque: rayons(t, '#1fae5c', '#14823f', 600, 960), vignette: .12, m: { x: -3.7, z: 1.4, s: .7, sol: IG, ry: .5 }, secousse: secousses(t, [w(5, 7) + .1, 20], [tS, 34]), vue: cles(t, {}, [[T5B, pt([-.3, IG + 5, 0], 78, 1010, { az: -.04 })], [w(5, 7), pt([-.35, IG + 5.2, 0], 81, 980, { az: .03 }), .5, sortie], [tS, pt([-.35, IG + 5.2, 0], 83, 980, { az: 0 }), .3, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.45, 1.1, .05, 0, .05], right: [.7, .3, 1.4, 0, .2] }]], p(T5B + .02, { left: [1.8, .7, .3, 0, .1], right: [.7, .3, 1.4, 0, .2], lean: -.1 }, .14), p(tS - .06, { left: [2.3, .5, .2, 0, .1], right: [.7, .3, 1.4, 0, .2], tilt: .1 }, .14)])); m.sway(t + 22, 1.4); mine(m, 'fier', t); },
      avant: () => { ho(g, { x: 1.75, y: IG, z: -.4, s: 1.02, ry: 0, rz: .02 * Math.sin(t * 5) }, { tourne: a, bras: [[.5, .5], [.5, .5]] }, { bouche: 'o', oeil: { haut: 0, pente: 0, rp: .24 } }); HO.sons.forEach((s, i) => { s.position.y = s.userData.y0 ??= s.position.y; s.position.y += .16 * Math.max(0, Math.sin(t * 9 - i * .7)) * (t > w(5, 7) ? 1 : 0); }); n(t, tS, { Y: 372, larg: 580 }); et(t, [[-2, IG + 9.4, 3], [5, IG + 9, 3], [5.2, IG + 4, 3], [-1.6, IG + 4, 3]], t > w(5, 7) + .1); }, dessus: () => source('“Your projects will remain saved in your Library.” BandLab', 1512, inv(t, w(5, 7), w(5, 7) + .12)) }; };
  });

  /* ---------- 6. Un seul son ; trois prises ; stalak.app ---------- */
  const T6 = [w(6, 3) - .04, w(6, 4) - .04, w(6, 5) - .02, w(6, 6) - .05];
  plan('banquise:libre', TP[5], T6[0], g => {
    const so = calme(devant(D.pochette(0, { w: 4.6, h: 1.5, d: 2.4 }))), n = nom(g, ['PICK', 'ONE'], ['blanc', 'jaune'], 860), et = etoiles(g, 8, .9), t1 = w(6, 2); g.add(so); lampe(g);
    return t => { const u = elan(inv(t, w(6, 1) - .1, t1)); return { vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .12, m: { x: 0, z: 1, s: .86, sol: BL }, secousse: secousses(t, [t1, 34]), vue: cles(t, {}, [[TP[5], pt([0, BL + 5, 0], 84, 1060, { az: .06 })], [TP[5], pt([0, BL + 5, 0], 92, 1060, { az: -.03 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.0, 1.0, .4, 0, .4], left: [1.0, 1.0, .4, 0, .4], nod: .1 }]], p(w(6, 1) - .04, { right: [2.7, .35, .45, 0, .1], left: [2.7, .35, .45, 0, .1], nod: -.08 }, .16)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: m => { m.root.updateMatrixWorld(true); so.position.set(0, lerp(BL + 4, BL + 10.4, u), 3.2); so.rotation.set(.1, .3 * Math.sin(t * 5), .06 * Math.sin(t * 7)); so.scale.setScalar(.8 + .3 * u); n(t, [w(6, 1), t1], 310, 12); et(t, [[-3.4, BL + 11.6, 4], [3.4, BL + 11.2, 4], [-3.6, BL + 8.8, 4], [3.6, BL + 8.6, 4]], t > t1 - .05); } }; };
  });
  se.troisPrises(T6, ['montagne', 'foire', 'mer']);
  const CLAC = 50 * TEMPS; se.montage(T6[3], TP[6], { clac: CLAC, nom: w(6, 6) });

  /* ---------- 7. Il poste. Demain ? Le même son, une nouvelle vidéo : les téléphones s'allument ---------- */
  const T7B = w(7, 3) - .06, ph = portrait('#8a4dff'), ph2 = portrait('#ff5c8a');
  const ecranPost = k => A.toile(448, 784, (c, L_, Hh) => { c.drawImage(ph.image, 0, 0, L_, Hh); c.fillStyle = k ? '#24b85a' : '#1f6fd6'; c.strokeStyle = '#0a0d14'; c.lineWidth = 14; c.beginPath(); c.roundRect(44, 610, L_ - 88, 124, 62); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '400 78px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k ? 'POSTED ✓' : 'POST', L_ / 2, 676, L_ - 140); });
  plan('montagne', TP[6], T7B, g => {
    const a = devant(telephone(ecranPost(0), { w: 5.2, h: 9.2 })), b = devant(telephone(ecranPost(1), { w: 5.2, h: 9.2 })), tC = w(7, 2) - .02, n = titre(g, 'POSTED', 'vert'), pf = bouffeeD(g, 10); g.add(a, b); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ff5fa8', '#ff8a3d', 640, 860), vignette: .12, secousse: secousses(t, [tC, 38]), vue: cles(t, {}, [[TP[6], pt([0, MG + 5, 0], 82, 1010, { az: .08 })], [TP[6], pt([0, MG + 5, 0], 90, 1010, { az: -.02 }), .6, sortie]]),
      avant: () => { const e = t < tC ? 0 : .06 * Math.exp(-(t - tC) * 12); a.visible = t < tC; b.visible = !a.visible; for (const q of [a, b]) { q.position.set(2.1, MG + 5.5, .2); q.rotation.set(0, -.2, .03); q.scale.setScalar(1 - e); } joue(g, LP, { x: -2.9, y: MG, z: 1.8, s: .9, ry: .5 }, suite(t, [[-9, ['repos', { right: [.8, .7, .5, 0, .7], left: [2.5, .7, .2, 0, .1] }]], p(tC - .08, { right: [.8, .7, .5, 0, .7], left: [1.25, 1.45, .05, 0, .05], lean: -.12 }, .08), p(tC + .14, { right: [2.5, .3, .2, 0, .1], left: [2.5, .3, .2, 0, .1], nod: -.1 }, .14)]), t < tC ? 'cool' : 'riche', .6, 0); n(t, tC + .02, { Y: 300, larg: 780 }); pf(t, tC, [1.4, MG + 2.4, 2.4], .7, .35); } });
  });
  plan('montagne:nuit', T7B, TP[7], g => {
    const N = 40, fo = A.foule(N, ph, { dos: false }), R = tr.rangs(N, 7, 0, 2.7, 2.7), tN = w(7, 6), n1 = titre(g, 'TOMORROW?', 'blanc'), n2 = nom(g, ['NEW', 'VIDEO'], ['jaune', 'blanc'], 900), pg = [2, 3, 4].map(i => { const q = devant(calme(A.page(font, 'DAY ' + i, { w: 4.6, h: 5.4, ecran: i % 2 ? ph2 : ph }))); g.add(q); return q; }), co = Array.from({ length: 12 }, (_, i) => { const c = tr.coeur(1, 'n' + i); g.add(c); return c; }); g.add(fo); lampe(g, 70, 0xe6dcff, [0, 15, 14]);
    return t => ({ vide: true, seul: true, m: {}, halo: .9, calque: voile(.5, 800), secousse: secousses(t, [w(7, 3), 20], [w(7, 4), 14], [tN, 30]), vue: cles(t, {}, [[T7B, pt([0, MN + 3.4, 0], 86, 1130, { az: -.1, el: .08 })], [T7B, pt([0, MN + 3.8, -4], 68, 1040, { az: .06, el: .16 }), 1.9, doux]]),
      avant: () => { fo.regle(i => { const r = R[i], a = T7B + .1 + 1.1 * (i / N) ** .7, k = elan(inv(t, a, a + .18)), s = Math.abs(Math.sin(t / TEMPS * Math.PI + r.k)); return { x: r.x, y: MN + .35 * s * k, z: r.z, ry: (r.q - .5) * .4, ech: 1, bras: .1 + .9 * k, bras2: k * r.q }; });
        n1(t, w(7, 3), { Y: 300, larg: 900, t1: w(7, 4) - .06 }); n2(t, [tN, w(7, 7)], 300, 13); pg.forEach((q, i) => { const a = w(7, 3) + .1 + i * .5, b = a + .5, u = inv(t, a - .1, a), v = inv(t, b, b + .2); q.visible = u > 0 && v < 1; if (q.visible) surEcran(q, 540 + 700 * v * (i % 2 ? 1 : -1), 640 - 200 * v, 12 - i * .1, 52 * lerp(1.5, 1, u), { rz: (i % 2 ? .06 : -.06) + v * 1.4 * (i % 2 ? -1 : 1) }); });
        co.forEach((c, i) => { const h = rng(i * 9 + 4), a = T7B + .5 + i * .1, u = (t - a) / 1.0; c.visible = u > .1 && u < .88; if (c.visible) surEcran(c, 120 + 840 * h() + 30 * Math.sin(u * 8), 1250 - 620 * u, 11, 46 * Math.sin(u * Math.PI) ** .4, { rz: .3 * Math.sin(u * 9 + i) }); }); } });
  });

  /* ---------- 8. Le 22 janvier sonne, le rideau de fer tombe ---------- */
  const T8B = w(8, 3) - .06, tV = w(8, 5) + .02;
  plan('banquise:libre', TP[7], T8B, g => {
    const n = nom(g, ['JANUARY', '22'], ['blanc', 'jaune'], 940); lampe(g);
    return t => { const f = inv(t, w(8, 1), w(8, 1) + .1); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 940), vignette: .12, secousse: [9 * f * Math.sin(t * 71), 9 * f * Math.cos(t * 63)], vue: cles(t, {}, [[TP[7], pt([0, BL + 5, 0], 90, 960, { az: .08 })], [TP[7], pt([0, BL + 5, 0], 97, 960, { az: -.03, roulis: .02 }), 1.2]]),
      avant: () => { ho(g, { y: BL, z: 0, s: 1, rz: .06 * f * Math.sin(t * 50) }, { bras: [[.8 + .3 * Math.sin(t * 40) * f, .5], [.8 - .3 * Math.sin(t * 40) * f, .5]], saute: .5 * f * Math.abs(Math.sin(t * 22)) }, { h: 0, m: 0, bouche: 'ouverte', parle: .6 + .4 * f, oeil: { haut: .1, pente: .5, rp: .3 } }, .3 + f, t); n(t, [w(8, 0), w(8, 1)], 300, 13); } }; };
  });
  plan('rue:vide', T8B, TP[8], g => {
    const bo = B.boutique(font), n = titre(g, 'LOCKED', 'rouge'), pf = bouffee(g, 16), tS = tV - .5; g.add(bo); bo.position.set(0, RU, -3); lampe(g, 70, 0xffe6cf, [0, 13, 14]);
    return t => { const k = t < tV ? .52 * inv(t, T8B, tV - .12) + .48 * entree(inv(t, tV - .14, tV)) : 1 - .035 * Math.exp(-(t - tV) * 9) * Math.abs(Math.sin((t - tV) * 26)), u = inv(t, tS, tV - .04); return { vide: true, seul: true, m: {}, calque: null, secousse: secousses(t, [tV, 70]), vue: cles(t, {}, [[T8B, pt([0, RU + 6, -2], 72, 940, { az: -.06 })], [tV - .06, pt([0, RU + 5.6, -2], 76, 960, { az: .02 }), .1, sortie]]),
      avant: () => { bo.ferme(k); const v = sortie(u); joue(g, LP, { x: lerp(-1.5, .6, v), y: RU + 2.0 * Math.sin(u * Math.PI), z: lerp(-5, 2.6, v), s: .8, rx: .5 * Math.sin(u * Math.PI), rz: .1 * Math.sin(u * 6) }, suite(t, [[-9, ['repos', { right: [1.3, .9, .3, 0, .4], left: [1.3, .9, .3, 0, .4] }]], p(tS, { right: [2.7, .5, .1, 0, .1], left: [2.7, .5, .1, 0, .1] }, .12), p(tV + .02, { right: [2.0, .5, 1.3, 0, .4], left: [2.0, .5, 1.3, 0, .4], nod: -.04 }, .1)]), 'surpris', .5, 0, null, { squash: .2 * Math.exp(-Math.max(0, t - tV) * 9) * (t > tV ? 1 : 0) }); n(t, tV + .02, { Y: 350, larg: 860 }); pf(t, tV, [0, RU + .4, -1.6], 1.6, .5); }, dessus: () => flash(t, tV, .5, .07) }; };
  });

  /* ---------- 9. Dehors, ils chantent son refrain. Même le voisin ---------- */
  const T9B = w(9, 8) - .06, notes = (g, N, t0) => { const l = Array.from({ length: N }, () => { const b = O.bouleNote(.8); g.add(b); return b; }); return (t, y0, z = 4) => l.forEach((b, i) => { const h = rng(i * 13 + 2), u = ((t - t0) * .8 + i / N) % 1; b.visible = t > t0 && u > .08 && u < .92; if (!b.visible) return; b.position.set((h() - .5) * 13, y0 + 1 + 7 * u, z - 5 * h()); b.rotation.z = .4 * Math.sin(u * 7 + i); b.scale.setScalar(1.0 * Math.sin(u * Math.PI) ** .5); }); };
  plan('banquise:libre', TP[8], T9B, g => {
    const N = 33, fo = A.foule(N, ph2, { dos: true }), ps = M.petiteScene(), no = notes(g, 9, w(9, 2)), n = nom(g, ['LA', 'LA', 'LA!'], ['jaune', 'blanc', 'jaune'], 900), Y = BL + ps.plancher, ZS = -4, R = Array.from({ length: N }, (_, i) => { const h = rng(i * 13 + 5), l = Math.floor(i / 6); return { x: ((i % 6) - 2.5 + (l % 2) * .5 + .2 * (h() - .5)) * 2.7, z: 2.6 + l * 2.6, h: h(), c: h() }; }), bras = auMicro(g, { x: 0, y: Y, z: ZS, s: .95 }, { left: [2.0, .6, .3, 0, .2] }); g.add(fo, ps); ps.position.set(0, BL, ZS); lampe(g, 50, 0xfff0dc, [0, 13, 12]);
    return t => { const b = Math.abs(Math.sin(t / TEMPS * Math.PI)), dt = inv(t, w(9, 2) - .1, w(9, 2) + .1); return { vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [TP[8], 14], [w(9, 3), 24]), vue: cles(t, {}, [[TP[8], pt([0, BL + 5.6, ZS], 82, 940, { az: .1, el: .06 })], [TP[8], pt([0, BL + 5.2, ZS], 66, 900, { az: -.04, el: .12 }), 1.3, doux]]),
      avant: () => { joue(g, LP, { x: 0, y: Y + .4 * b, z: ZS, s: .95, rz: .04 * Math.sin(t * 8) }, suite(0, [[-9, ['repos', { right: dt < .5 ? bras : [2.5, .3, .2, 0, .1], left: [2.0 + .4 * b, .6, .3, 0, .2] }]]]), dt < .5 ? 'surpris' : 'riche', .7, 0); if (dt < .5) tientMicro(g, .95); else se.micMain.visible = false;
        fo.regle(i => { const r = R[i], s = Math.abs(Math.sin(t / TEMPS * Math.PI + r.h * .6)); return { x: r.x, y: BL + .5 * s, z: ZS + 3 + r.z, ry: Math.PI + (r.c - .5) * .4, penche: .1 * Math.sin(t / TEMPS * Math.PI), ech: .95, bras: r.h > .4 ? .9 : .15, bras2: .95 }; }); no(t, BL + 3, ZS + 5); n(t, [w(9, 3), w(9, 5), w(9, 7)], 310, 12); } }; };
  });
  plan('banquise:libre', T9B, TP[9], g => {
    const no = notes(g, 6, T9B - 1), tN = w(9, 10), n = titre(g, 'NEIGHBOR!', 'jaune'); lampe(g, 60, 0xfff0dc, [0, 9, 15]);
    return t => { const b = Math.abs(Math.sin(t / TEMPS * Math.PI)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), vignette: .12, secousse: secousses(t, [T9B, 22], [tN, 24]), vue: cles(t, {}, [[T9B, pt([0, BL + 5.2, 0], 104, 930, { az: -.1 })], [T9B, pt([0, BL + 5.0, 0], 118, 930, { az: .03 }), .8, sortie]]),
      avant: () => { vo(g, { x: 0, y: BL + .5 * b, z: 0, s: 1, rz: .07 * Math.sin(t / TEMPS * Math.PI) }, suite(0, [[-9, ['repos', { right: [2.4 + .3 * b, .4, .4, 0, .2], left: [2.4 + .3 * b, .4, .4, 0, .2], nod: -.14 }]]]), { oeil: { haut: .55 }, sourcils: [-.3, -.3], leve: [.2, .2], bec: .8 }, .6 + .4 * Math.abs(Math.sin(t * 15)), 0, { ts: true }); no(t, BL + 2, 3.5); n(t, tN, { Y: 300, larg: 880 }); } }; };
  });

  /* ---------- 10. Onze sons d'un côté, un seul de l'autre : le petit fait tout basculer ---------- */
  plan('montagne', TP[9], TP[10], g => {
    const ba = B.balance({ h: 9, L: 4.1, bas: 5.0 }), pi = D.pileSons(font, 11, { colonnes: 1, graine: 7, h: .5 }), un = devant(O.bouleNote(1.25)), t1 = w(10, 7), tH = w(10, 10), nG = titre(g, '11', 'blanc'), nD = titre(g, '1', 'jaune'), n = nom(g, ['HEARD'], 'jaune', 780), et = etoiles(g, 7, .9), pf = bouffeeD(g, 12); g.add(ba, un); ba.plateaux[0].add(pi); pi.scale.setScalar(.92); ba.position.set(0, MG, 0); lampe(g);
    const Y0 = pi.sons.map(s => s.position.clone()), R0 = pi.sons.map(s => s.rotation.clone());
    return t => { const u = Math.max(0, t - t1), a = t < t1 ? -.26 - .02 * Math.sin(t * 4) : lerp(-.26, .3, 1 - Math.exp(-u * 9) * Math.cos(u * 13)); return { vide: true, seul: true, m: {}, calque: voile(.42, 700), secousse: secousses(t, [TP[9], 14], [t1, 52], [tH, 24]), vue: cles(t, {}, [[TP[9], pt([-.5, MG + 5.4, 0], 64, 1010, { az: -.12, el: .05 })], [TP[9], pt([-.4, MG + 5.4, 0], 69, 1010, { az: .0, el: .05 }), 1.6], [t1 - .08, pt([-.1, MG + 5.4, 0], 70, 1010, { az: .05, el: .04 }), .3, sortie]]),
      avant: () => { ba.penche(a); ba.updateMatrixWorld(true); const P = ba.plateaux[1].localToWorld(V(0, 1.2, 0)), c = inv(t, t1 - .34, t1); un.visible = t > t1 - .34; un.position.set(P.x, P.y + 9 * (1 - c * c) + (t > t1 ? .5 * Math.abs(Math.sin(u * 14)) * Math.exp(-u * 6) : 0), P.z); un.rotation.z = .1 * Math.sin(t * 5); un.scale.setScalar(1.15);
        pi.sons.forEach((s, i) => { const h = rng(i * 17 + 3), v = Math.max(0, u - .03 - (10 - i) * .012), k = Math.min(1, v * 40), vx = -(1 + 5 * h()) * (h() > .35 ? 1 : -.5), vy = 9 + 9 * h(), vz = 3 + 7 * h(); s.position.copy(Y0[i]); s.rotation.copy(R0[i]); if (k) { s.position.x += vx * v; s.position.y += vy * v - 13 * v * v; s.position.z += vz * v; s.rotation.x += v * 5 * (h() - .5); s.rotation.z += v * 7 * (h() - .5); } s.visible = v < 1.5; });
        nG(t, w(10, 3), { X: 236, Y: 300, larg: 230, t1: t1 - .1 }); nD(t, t1, { X: 540, Y: 330, larg: 150, t1: tH - .14 }); n(t, [tH], 330, 13); et(t, [[2.4, MG + 6, 4], [6.6, MG + 6.6, 4], [3.0, MG + 2.6, 4], [6.6, MG + 3.2, 4]], t > t1); pf(t, t1, [P.x, P.y - 1, 2.6], .9, .4); }, dessus: () => flash(t, t1, .45, .07) }; };
  });

  /* ---------- 11. Le pote au disque dur ; le réveil retombe et la question revient ---------- */
  plan('iglooStudio', TP[10], FIN, g => {
    const qz = question(g, QUESTION), po = L.dj(), dd = B.disqueDur(font, { nb: '200' }), pf = bouffee(g, 14), tT = w(11, 7) - .12, tS = w(11, 11) + .02, tC = FIN - .34, tQ = FIN - .62, arr = [tQ, tQ + .16, tQ + .32]; po.vinyle.visible = false; g.add(po); po.corps.add(dd); dd.position.set(0, 4.4, -2.1); dd.rotation.y = Math.PI; dd.scale.setScalar(.92); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, e = sortie(inv(t, TP[10] - .05, TP[10] + .75)), r = doux(inv(t, tT - .16, tT + .14)), s = entree(inv(t, tS, tS + .42)), X = lerp(12, 3.2, e) + 11 * s, pas = (e < 1 || s > 0) ? Math.abs(Math.sin(t * 13)) : .15 * Math.abs(Math.sin(t * 5)), ch = inv(t, tC - .3, tC);
      return { horloge: u, vide: true, calque: voile(.5 * inv(t, tQ - .15, tQ + .1), 860), m: S1, secousse: secousses(t, [tC, 34 * inv(u, 0, -.12)]), vue: cles(t, {}, [[TP[10], pt([0, IG + 4.8, 0], 78, 1080, { az: -.08, el: .03 })], [tT - .14, pt([.35, IG + 5.0, 0], 80, 1040, { az: .04, el: .03 }), .3, sortie], [tS, CA1, .5, doux]]),
        regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, .5, .4, 0, .4], left: [1.6, .9, .1, 0, .1], turn: .3 }]], p(w(11, 4), { right: [.7, .5, .4, 0, .4], left: [1.35, 1.0, .1, 0, .1], turn: .4, lean: -.08 }, .16), p(tT, { right: [2.2, .5, .9, 0, .6], left: [1.35, 1.0, .1, 0, .1], turn: .35, nod: -.12 }, .16), p(tS + .1, POINTE, .3)])); m.sway(u + 22, 2.2); mine(m, t < tT ? 'parle' : t < tS ? 'surpris' : 'crie', t < tQ ? t : u); },
        avant: () => { po.visible = s < 1; po.position.set(X, IG + .5 * pas, .6); po.rotation.set(0, -.5 + (Math.PI + .25) * r + s * -1.4, .06 * Math.sin(t * 13) * (e < 1 || s > 0 ? 1 : .3)); po.scale.setScalar(1.18);
          if (t > tC - .3) { const y = 15 * (1 - ch * ch); base1(g, t, u); HO.position.y = IG + y; } else if (HO.parent === g) HO.visible = false; pf(t, tC, [3.35, IG + .4, 3], 1.1, .34); qz(u, 14, { arrive: n => t > arr[n] - .16 ? elan(inv(t, arr[n] - .16, arr[n])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~You have until|~January twenty-second|~to blow up.', 2: 'After that,|BandLab|makes you pay|to record.', 3: '~Lil Puddle|hears that|and loses it.|Eleven songs…|~in ONE night!', 4: 'Eleven songs.|Zero posts.|His own neighbor|thinks he\'s|~a dentist.', 5: "~Relax!|The deadline's|~on the recording.|Your songs|aren't going|anywhere.", 6: '~So pick ONE.|Film three takes,|stalak dot app|cuts them|on the beat.', 7: 'He posts it.|~Tomorrow?|Same song,|~new video.', 8: '~January twenty-second|hits.|The studio|~locks.', 9: "And outside?|They're singing it|back to him.|Even the|~neighbor!", 10: "You don't need|eleven songs.|You need ONE|that people|~heard.", 11: 'So go find|your boy|with the hard drive|full of songs,|and tell him…' },
    ['that,', 'pay', 'record.', 'loses', 'Eleven', 'songs…', 'Zero', 'posts.', 'neighbor', "deadline's", 'songs', 'anywhere.', 'three', 'takes,', 'stalak.app', 'beat.', 'posts', 'Same', 'song,', 'hits.', 'studio', 'outside?', 'singing', 'neighbor!', 'eleven', 'songs.', 'ONE', 'hard', 'drive', 'songs,', 'him…']);
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('YOU HAVE UNTIL JANUARY 22 TO BLOW UP', inv(t, TP[1] + .05, TP[1] + .3) * (1 - inv(t, TP[5] - .2, TP[5] - .02))); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
