// Vidéo « I'm glad BandLab is charging » (reels BandLab, n° 3). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-k.json donne le début de chaque mot. Un seul fil : la foule bombarde la mascotte de boules de neige, puis l'écoute.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as L from '../../tools/mascotte3d/objets-auto.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-colere.js';

export { W, H };
export const IPS = 30, IMAGES = 1039, BATTEMENTS = 90;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 7, mot: 'post.' } }), { sc, font, x, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, colle, enMain, lampe, pt, p, auMicro, tientMicro, portrait } = se;
  const IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MG = sc.lieu('montagne').sol, RM = sc.lieu('rue:matin').sol, RU = sc.lieu('rue:vide').sol;
  const tel = tx => devant(U.telGlace(tx, { coque: 0x14161f }));

  /* ---------- la scène, la foule et le voisin à la boule géante : au début, au dixième plan et à la fin ---------- */
  const ps = M.petiteScene(), ph = portrait('#ff5c8a'), N = 30, fo = A.foule(N, ph, { dos: true }), pu = K.pupitre({ h: 2.5 }), VO = B.voisin(font), geante = devant(new THREE.Group()), ZS = -4, Y = BL + ps.plancher; { const m = new THREE.Mesh(new THREE.SphereGeometry(1.75, 36, 28), D.pochette(0).children[0].material.clone()); m.material.color.set(0xffffff); m.material.emissive?.set(0xbfdcff); if (m.material.emissiveIntensity !== undefined) m.material.emissiveIntensity = .14; m.userData.perso = true; m.userData.piece = 'geante'; m.userData.fin = 1.3; m.castShadow = true; geante.add(m); }
  const R = Array.from({ length: N }, (_, i) => { const h = rng(i * 13 + 5), l = Math.floor(i / 6); return { x: ((i % 6) - 2.5 + (l % 2) * .5 + .2 * (h() - .5)) * 2.7, z: 3.2 + l * 2.5, h: h(), c: h() }; });
  // bras(i, r) : les bras de chaque bonhomme, de 0 à 1 ; saut : la hauteur de ses sauts.
  const assemblee = (g, t, { bras = () => .15, saut = .12 } = {}) => { for (const q of [ps, fo, pu]) { if (q.parent !== g) g.add(q); q.visible = true; } ps.position.set(0, BL, ZS); pu.position.set(0, Y, ZS + 1.9); fo.regle(i => { const r = R[i], s = Math.abs(Math.sin(t / TEMPS * Math.PI + r.h * 2)); return { x: r.x, y: BL + saut * s, z: ZS + 3 + r.z, ry: Math.PI + (r.c - .5) * .4, penche: .05 * Math.sin(t * 5 + r.h * 6), ech: .95, bras: bras(i, r), bras2: bras(i, r) * (.6 + .4 * r.c) }; }); };
  const vo = (g, pl, po, mi, v = 0) => { joue(g, VO, pl, po, mi, v, 0); VO.tshirt(false).bonnet(false); return VO; };
  const PV = { x: 4.4, y: BL, z: ZS + 3.6, s: .8, ry: -.75 }, LEVE = { right: [2.75, .3, .25, 0, .1], left: [2.75, .3, .25, 0, .1], nod: -.12 }, FACHE = { oeil: { haut: .3, pente: .4, px: -.3 }, sourcils: [.3, .3], leve: [0, 0], bec: .8 };
  const voisin = (g, t, { jette = 0, pl = PV } = {}) => { if (geante.parent !== g) g.add(geante); vo(g, { ...pl, rz: .03 * Math.sin(t * 12) }, jette > 0 ? { ...LEVE, right: [1.4, 1.4, .1, 0, .1], left: [1.4, 1.4, .1, 0, .1], nod: .1 } : LEVE, FACHE, .5 + .4 * Math.abs(Math.sin(t * 14))); geante.visible = jette < 1; geante.position.set(pl.x - .1 + .06 * Math.sin(t * 9), pl.y + 9.4 * pl.s + 1.2, pl.z); geante.scale.setScalar(1); };

  /* ---------- 1. La phrase en énorme, seule devant la foule ---------- */
  const QUESTION = [["I'M GLAD", 1, 180, 900, 204, w(1, 0)], ['BANDLAB IS', 0, 150, 930, 380, w(1, 2)], ['CHARGING', 0, 140, 940, 548, w(1, 4)]];
  const S1 = { x: -.4, z: ZS + .3, s: .8, sol: Y, ry: .06 }, CA1 = pt([0, BL + 5.4, ZS], 74, 1080, { az: .05, el: .07, roulis: -.006 }), FIERE = { right: [1.5, .5, .6, 0, .3], left: [1.5, .5, .6, 0, .3], nod: -.08 };
  const T2B = w(2, 2) - .05, tTir = TP[1] - .22;
  plan('banquise:libre', 0, T2B, g => {
    const qz = question(g, QUESTION), wh = titre(g, 'WHOA!', 'jaune'), pf = bouffeeD(g, 18), tirs = Array.from({ length: 16 }, (_, i) => { const h = rng(i * 31 + 7); return [TP[1] - .3 + i * .07, .34, [(h() - .5) * 13, BL + 3, ZS + 7 + 4 * h()], [S1.x + (h() - .5) * 6, Y + 2 + 6.5 * h(), ZS + 2.6], .42 + .22 * h()]; }), bo = K.boules(g, tirs); lampe(g, 75, 0xfff0dc, [0, 10, 5]);
    return (t, { miniature } = {}) => { const j = inv(t, tTir, TP[1] + .02); return { vide: true, calque: voile(.5, 860), m: S1, vue: cles(t, {}, [[0, CA1], [0, pt([0, BL + 5.4, ZS], 78, 1080, { az: -.02, el: .07 }), TP[1]]]), secousse: secousses(t, [w(1, 1), 30], [w(1, 4), 22], [TP[1] + .02, 60], [w(2, 1), 34]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', FIERE]], p(w(1, 1) - .04, { right: [2.5, .3, .3, 0, .1], left: [1.5, .5, .6, 0, .3], nod: -.14, tilt: .06 }, .14), p(TP[1] - .02, { right: [2.1, 1.1, 1.0, 0, .9], left: [2.1, 1.1, 1.0, 0, .9], nod: .2, bend: .12 }, .1)])); m.sway(t + 22, 2); mine(m, t < TP[1] ? 'crie' : 'surpris', t); },
      avant: () => { assemblee(g, t, { bras: (i, r) => t < 1.2 ? .15 : .15 + .85 * Math.abs(Math.sin(t * 9 + r.h * 6)), saut: .12 + .5 * inv(t, 1.2, 1.7) }); voisin(g, t, { jette: j }); if (j > 0 && j < 1) { geante.visible = true; surEcran(geante, lerp(880, 540, j), lerp(760, 330, j) - 180 * Math.sin(j * Math.PI), 12, lerp(78, 150, j), { rz: 5 * j }); }
        qz(t, 14, { mini: miniature, arrive: n => t < TP[1] + .02 + n * .03 ? 1 : 0 }); pf(t, TP[1] + .02, o.point(540, 360, 11).toArray(), .75, .5); wh(t, w(2, 1), { Y: 400, larg: 800 }); bo(t); } }; };
  });

  /* ---------- 2. « Posez les boules de neige, laissez-moi expliquer » ---------- */
  plan('banquise:libre', T2B, TP[2], g => {
    const tE = w(2, 6), tirs = Array.from({ length: 20 }, (_, i) => { const h = rng(i * 23 + 3); return [T2B - .1 + i * .075, .32, [(h() - .5) * 12, BL + 4, ZS + 11], [(h() - .5) * 6.4, Y + 1.4 + 7 * h(), ZS + 3.2], .45 + .25 * h()]; }), bo = K.boules(g, tirs), n = nom(g, ['LET ME', 'EXPLAIN!'], ['blanc', 'jaune'], 940), sp = Array.from({ length: 4 }, (_, i) => { const m = devant(calme(new THREE.Group())); for (const [a, r] of [[0, 0], ...Array.from({ length: 7 }, (_, j) => [j / 7 * TAU, 1])]) { const h = rng(i * 7 + a * 3 + 1), q = new THREE.Mesh(new THREE.SphereGeometry(r ? .34 + .2 * h() : .95, 18, 14), geante.children[0].material); q.position.set(Math.cos(a) * r * (.85 + .5 * h()), Math.sin(a) * r * (.85 + .5 * h()), 0); q.scale.z = .3; q.userData.perso = true; q.userData.piece = 'spl' + i; m.add(q); } g.add(m); return m; }); lampe(g, 75, 0xfff0dc, [0, 10, 5]);
    return t => { const c = doux(inv(t, tE - .12, tE + .12)); return { vide: true, calque: voile(.42, 760), m: { ...S1, x: 0, s: .84 }, secousse: secousses(t, [T2B + .1, 26], [w(2, 4), 34], [w(2, 5), 26], [tE + .04, 24]), vue: cles(t, {}, [[T2B, pt([0, BL + 5.8, ZS], 92, 1000, { az: -.1, el: .05 })], [T2B, pt([0, BL + 5.9, ZS], 99, 1000, { az: .05, el: .05 }), 2.2]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.1, 1.1, 1.0, 0, .9], left: [2.1, 1.1, 1.0, 0, .9], nod: .24, bend: .2, squash: .1 }]], p(tE - .1, { right: [1.75, .7, .3, 0, .2], left: [1.75, .7, .3, 0, .2], nod: -.08 }, .16)])); m.sway(t + 22, 2); mine(m, t < tE ? 'surpris' : 'crie', t); },
      avant: m => { m.root.position.y -= 1.0 * (1 - c); assemblee(g, t, { bras: (i, r) => t < tE ? .15 + .85 * Math.abs(Math.sin(t * 9 + r.h * 6)) : .8 * (1 - c * r.h), saut: .5 * (1 - c) }); bo(t); n(t, [tE, w(2, 8)], 366, 13);
        sp.forEach((q, i) => { const a = T2B + .16 + i * .3, u = (t - a) / 1.0; q.visible = u > 0 && u < 1; if (q.visible) surEcran(q, [230, 850, 170, 900][i], [620, 500, 860, 900][i] + 260 * u * u, 9, 120 * tape(t, a + .06, .06, 1.6) * (1 - .4 * entree(u)), { rz: i }); }); } }; };
  });

  /* ---------- 3. Lil Puddle, un studio gratuit, deux ans ---------- */
  const T3B = w(3, 6) - .05, pen = D.penderie({ w: 13.5, h: 11 });
  plan('iglooStudio', TP[2], T3B, g => {
    const n = nom(g, ['LIL', 'PUDDLE'], ['blanc', 'jaune'], 930), n2 = titre(g, 'FREE STUDIO', 'vert'), tF = w(3, 4), PL = { x: 0, y: IG, z: .4, s: .9 }, bras = auMicro(g, PL, { left: [1.6, .7, .4, 0, .3] }); lampe(g, 80, 0xffd9a0, [0, 11, 11]);
    return t => ({ vide: true, seul: true, m: {}, calque: null, secousse: secousses(t, [w(3, 0) + .05, 22], [w(3, 1), 28], [tF, 34]), vue: cles(t, {}, [[TP[2], pt([0, IG + 5.4, 0], 78, 1060, { az: .1 })], [TP[2], pt([0, IG + 5.4, 0], 88, 1060, { az: -.04 }), 1.6]]),
      avant: () => { if (pen.parent !== g) g.add(pen); pen.position.set(0, IG, -2.4); joue(g, LP, { ...PL, rz: .04 * Math.sin(t * 8) }, suite(0, [[-9, ['repos', { right: bras, left: [1.6 + .4 * Math.abs(Math.sin(t * 8)), .7, .4, 0, .3] }]]]), { oeil: { haut: .4 }, bouche: 'ouverte' }, .4 + .6 * Math.abs(Math.sin(t * 17)), 0); tientMicro(g); n(t, [TP[2] + .03, w(3, 1)], 350, 13, tF - .2); n2(t, tF, { Y: 350, larg: 930 }); } });
  });
  plan('montagne', T3B, TP[3], g => {
    const af = affiche(g, '0', 'YEARS', 'jaune'), pg = ['DAY 1', 'DAY 200', 'DAY 400', 'DAY 600', 'DAY 730'].map(s => { const q = devant(calme(A.page(font, s, { w: 4.6, h: 5.4, ecran: ph }))); g.add(q); return q; }), tK = w(3, 9), q1 = titre(g, '?', 'rouge'), t2 = w(3, 7); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [t2, 36], [w(3, 12), 26]), vue: cles(t, {}, [[T3B, pt([0, MG + 5, 0], 80, 1080, { az: -.1 })], [T3B, pt([0, MG + 5, 0], 90, 1080, { az: .04 }), 1.6]]),
      avant: () => { joue(g, LP, { x: 0, y: MG, z: 0, s: .9 }, suite(t, [[-9, ['repos', { right: [1.2, .6, .2, 0, .4], left: [1.2, .6, .2, 0, .4] }]], p(tK, { right: [.95, .9, .1, 0, .75], left: [2.3, .5, .2, 0, .1, 1], nod: -.1, tilt: .1 }, .16)]), t < tK ? 'parle' : 'cool', .4, cligne(t)); af(t, clamp(1 + Math.floor((t - T3B) / .18), 1, 2), { Y: 365, larg: 215, t0: T3B + .04, tl: w(3, 8), sous: .8, coups: [t2], fin: tK - .1 }); q1(t, w(3, 12), { X: 540, Y: 350, larg: 150 });
        pg.forEach((c, i) => { const a = T3B - .02 + i * .17, u = inv(t, a - .08, a), v = inv(t, a + .1, a + .42); c.visible = u > 0 && v < 1; if (c.visible) surEcran(c, 850 + 120 * v, 800 - 900 * v + 700 * v * v, 11 - i * .1, 54, { rz: .1 + 1.8 * v, rx: -1.2 * v }); }); }, dessus: () => source('example', 1512, inv(t, T3B, T3B + .12)) });
  });

  /* ---------- 4. Cinquante-deux versions… de la même intro ---------- */
  plan('banquise:libre', TP[3], TP[4], g => {
    const tx = K.ecranVersions(), te = tel(tx), af = affiche(g, '00', 'VERSIONS'), t52 = w(4, 1), tI = w(4, 5), n = titre(g, 'SAME INTRO', 'rouge'); g.add(te); lampe(g);
    return t => { const k = 1 + 51 * doux(inv(t, TP[3] - .1, t52 + .3)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 940), vignette: .12, secousse: secousses(t, [t52 + .25, 40], [tI, 46]), vue: cles(t, {}, [[TP[3], pt([0, BL + 5, 0], 84, 1000, { az: .1 })], [TP[3], pt([0, BL + 5, 0], 93, 1000, { az: -.04 }), 1.8]]),
      avant: () => { tx.peint(k); te.position.set(1.5, BL + 4.7, 0); te.rotation.set(0, -.2, .04 + .012 * Math.sin(t * 40) * (k < 52 ? 1 : 0)); te.scale.setScalar(1.0 * (1 + .1 * Math.exp(-Math.max(0, t - t52 - .25) * 8) * (t > t52 + .25 ? 1 : 0))); joue(g, LP, { x: -2.9, y: BL, z: 1.6, s: .82, ry: .5 }, suite(t, [[-9, ['repos', { right: [.8, .7, .5, 0, .7], left: [1.6 + .25 * Math.sin(t * 24) * (k < 52 ? 1 : 0), 1.1, .1, 0, .1], turn: .2 }]], p(t52 + .3, { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75], nod: -.1, tilt: .1 }, .18)]), k < 52 ? 'panique' : 'riche', .5, 0);
        af(t, Math.round(k), { Y: 340, larg: 330, t0: TP[3] + .04, tl: t52 + .1, sous: .5, coups: [t52 + .25], fin: tI - .2 }); n(t, tI, { Y: 360, larg: 930 }); }, dessus: () => source('example', 1512, inv(t, TP[3], TP[3] + .12)) }; };
  });

  /* ---------- 5. « Pas encore prêt. » Tu disais déjà ça en troisième ---------- */
  const T5B = w(5, 4) - .05, ba = M.barbe(), pose5 = { right: [.5, -.5, -.6, 0, .2], left: [2.2, .5, .3, 0, .1, 1], nod: -.04 };
  plan('iglooStudio', TP[4], T5B, g => {
    const n = nom(g, ['NOT', 'READY'], ['rouge', 'blanc'], 900), tR = w(5, 2), pf = bouffee(g, 10); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.42, 740), secousse: secousses(t, [w(5, 1), 24], [tR, 28]), vue: cles(t, {}, [[TP[4], pt([0, IG + 5.4, 0], 92, 1040, { az: .1 })], [TP[4], pt([0, IG + 5.4, 0], 101, 1040, { az: -.03 }), .9]]),
      avant: () => { joue(g, LP, { x: 0, y: IG, z: .6, s: .96, rz: .03 * Math.sin(t * 6) }, pose5, 'fache', .6 * Math.abs(Math.sin(t * 13)), 0); if (ba.parent !== LP.head) LP.head.add(ba); ba.visible = true; ba.position.set(0, -1.5, .9); ba.scale.setScalar(.8); ba.pousse?.(doux(inv(t, TP[4], T5B - .1))); n(t, [w(5, 1), tR], 356, 13); } });
  });
  plan('foire', T5B, TP[5], g => {
    const FO = sc.lieu('foire').sol, cs = K.casiers(font), n = nom(g, ['9TH', 'GRADE'], ['jaune', 'blanc'], 900), t9 = w(5, 9), bu = devant(new THREE.Group()), ti = U.bande('NOT READY', 'YET', '#e0202f'); g.add(cs, bu); devant(calme(ti)); bu.add(ti); cs.position.set(0, FO, -2); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => { const u = elan(inv(t, T5B, T5B + .3)); return { vide: true, m: { x: 2.8, z: 1.8, s: .84, sol: FO, ry: -.4 }, calque: voile(.35, 640), secousse: secousses(t, [t9, 34], [w(5, 10), 34]), vue: cles(t, {}, [[T5B, pt([0, FO + 5.2, 0], 76, 1060, { az: -.1 })], [T5B, pt([0, FO + 5.2, 0], 84, 1060, { az: .04 }), 1.8]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.6, .9, .1, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], nod: -.05 }]], p(t9, { right: [2.4, .4, .3, 0, .1], left: [2.4, .4, .3, 0, .1], nod: -.14 }, .14)])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { cs.ouvre(elan(inv(t, T5B - .05, T5B + .25)), 1); joue(g, LP, { x: -2.9, y: FO, z: 1.2, s: .62 * (.7 + .3 * u), ry: .3 }, pose5, 'cool', .3 * Math.abs(Math.sin(t * 11)), cligne(t)); surEcran(bu, 330, 640, 11, 66 * tape(t, T5B + .32, .1, 1.4), { rz: -.05 }); bu.visible = t > T5B + .22; n(t, [t9, w(5, 10)], 356, 13); } }; };
  });

  /* ---------- 6. Gratuit, tu finis jamais. Un prix dessus ? Fini vendredi ---------- */
  const T6B = w(6, 6) - .05, T6C = w(6, 11) - .05;
  plan('iglooStudio', TP[5], T6B, g => {
    const li = D.lit(), n = nom(g, ['NEVER', 'FINISH'], ['rouge', 'blanc'], 920), zz = Array.from({ length: 4 }, (_, i) => { const m = devant(calme(o.relief('Z', { teinte: 'blanc', graine: i, fin: 1.2 }))); g.add(m); return m; }); g.add(li); li.position.set(0, IG, -2); lampe(g, 40, 0xffe0b0, [0, 11, 12]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [w(6, 4), 24], [w(6, 5), 28]), vue: cles(t, {}, [[TP[5], pt([0, IG + 4.6, 0], 82, 1100, { az: .08, el: .06 })], [TP[5], pt([0, IG + 4.6, 0], 91, 1100, { az: -.05, el: .06 }), 1.8]]),
      avant: () => { const b = Math.sin(t * 2.6); joue(g, LP, { x: 0, y: IG + 2.2, z: 1.2, s: .78 * (1 + .012 * b), rz: .1 + .03 * b }, { right: [.6, .4, .1, 0, .5], left: [.6, .4, .1, 0, .5], nod: .16 + .05 * b, tilt: .2 }, { oeil: { haut: .95 }, bouche: 'o' }, .15 + .15 * b, 1); zz.forEach((m, i) => { const u = ((t - TP[5]) * .8 + i / 4) % 1; m.visible = u > .1 && u < .92; if (m.visible) surEcran(m, 700 + 200 * u + 26 * Math.sin(u * 8), 900 - 330 * u, 11, 40 + 70 * u, { rz: .2 * Math.sin(u * 7 + i) }); }); n(t, [w(6, 4), w(6, 5)], 356, 13); } });
  });
  plan('iglooStudio', T6B, T6C, g => {
    const li = D.lit(), tk = devant(calme(B.ticket([['$14.99', '', '#e0202f'], ['/ MONTH', '']], { w: 6.0, pas: 1.6, titre: 'BANDLAB' }))), tP = w(6, 8), pf = bouffeeD(g, 14); g.add(li, tk); li.position.set(0, IG, -2); tk.sort(1); lampe(g, 40, 0xffe0b0, [0, 11, 12]);
    return t => { const v = Math.max(0, t - tP), y = t > tP ? 3.2 * Math.abs(Math.sin(v * 7)) * Math.exp(-v * 2) : 0; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 900), vignette: .12, secousse: secousses(t, [tP, 66]), vue: cles(t, {}, [[T6B, pt([0, IG + 4.6, 0], 86, 1160, { az: -.05, el: .05 })], [T6B, pt([0, IG + 4.6, 0], 90, 1160, { az: .04, el: .05 }), .8]]),
      avant: () => { joue(g, LP, { x: 0, y: IG + 1.2 + y * .5, z: 1.2, s: .78 }, t < tP ? { right: [.6, .4, .1, 0, .5], left: [.6, .4, .1, 0, .5], nod: .16, tilt: .2 } : { right: [2.5, .4, .2, 0, .1], left: [2.5, .4, .2, 0, .1], nod: -.12 }, t < tP ? { oeil: { haut: .95 }, bouche: 'o' } : 'panique', .5, 0); const u = inv(t, tP - .22, tP); tk.visible = t > tP - .22; if (tk.visible) surEcran(tk, 540, lerp(-520, 262, u * u) + 18 * Math.sin(v * 24) * Math.exp(-v * 6), 12, 86, { rz: .05 * Math.sin(v * 9) * Math.exp(-v * 2) }); pf(t, tP, o.point(540, 720, 11).toArray(), 1.0, .4); }, dessus: () => source('BandLab Studio, from Jan 22. Already paid in some regions.', 1512, inv(t, tP, tP + .12)) }; };
  });
  const ecranFini = k => A.toile(448, 832, (c, L_, Hh) => { c.fillStyle = k ? '#0f7d3c' : '#23306b'; c.fillRect(0, 0, L_, Hh); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 92px "Lilita One"'; c.fillText(k ? 'DONE' : 'INTRO', L_ / 2, 210); c.fillStyle = k ? '#58e08a' : '#ffd23f'; c.strokeStyle = '#0a0d14'; c.lineWidth = 14; c.beginPath(); if (k) c.arc(L_ / 2, 470, 140, 0, TAU); else c.roundRect(50, 390, L_ - 100, 170, 60); c.fill(); c.stroke(); if (k) { c.strokeStyle = '#0a0d14'; c.lineWidth = 40; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(160, 476); c.lineTo(208, 526); c.lineTo(292, 414); c.stroke(); } else { c.fillStyle = '#0a0d14'; c.fillText('SAVE', L_ / 2, 482); } });
  plan('montagne', T6C, TP[6], g => {
    const a = tel(ecranFini(0)), b = tel(ecranFini(1)), tC = w(6, 11) + .1, n = titre(g, 'FRIDAY!', 'vert'), et = etoiles(g, 7, .9); g.add(a, b); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1fae5c', '#14823f', 640, 900), vignette: .12, secousse: secousses(t, [tC, 38], [w(6, 13), 32]), vue: cles(t, {}, [[T6C, pt([0, MG + 5, 0], 84, 1040, { az: .08 })], [T6C, pt([0, MG + 5, 0], 92, 1040, { az: -.03 }), .8, sortie]]),
      avant: () => { a.visible = t < tC; b.visible = !a.visible; for (const q of [a, b]) { q.position.set(1.8, MG + 5, .2); q.rotation.set(0, -.2, .03); q.scale.setScalar(.98 * (1 - (t < tC ? 0 : .07 * Math.exp(-(t - tC) * 12)))); } joue(g, LP, { x: -2.8, y: MG, z: 1.8, s: .86, ry: .5 }, suite(t, [[-9, ['repos', { right: [.8, .7, .5, 0, .7], left: [2.5, .7, .2, 0, .1] }]], p(tC - .08, { right: [.8, .7, .5, 0, .7], left: [1.25, 1.45, .05, 0, .05], lean: -.12 }, .08), p(tC + .16, { right: [2.4, .3, .2, 0, .1], left: [2.4, .3, .2, 0, .1], nod: -.1 }, .14)]), t < tC ? 'panique' : 'riche', .6, 0); n(t, w(6, 13), { Y: 350, larg: 780 }); et(t, [[-.8, MG + 9, 4], [4.6, MG + 9, 4], [4.8, MG + 2, 4]], t > tC); } });
  });

  /* ---------- 7. Fini, ça veut dire SORTI : trois prises, stalak.app ---------- */
  const T7 = [w(7, 3) + .24, w(7, 4) + .11, w(7, 5) + .1, w(7, 6) + .02];
  plan('rue:vide', TP[6], T7[0], g => {
    const tO = w(7, 3), n = titre(g, 'OUT!', 'jaune'), et = etoiles(g, 7, .9); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 940), vignette: .12, m: { x: 0, z: 1, s: .88, sol: RU }, secousse: secousses(t, [tO, 44]), vue: cles(t, {}, [[TP[6], pt([0, RU + 5, 0], 86, 1060, { az: .06 })], [tO - .1, pt([0, RU + 5, 0], 96, 1060, { az: -.03 }), .12, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [2.0, .8, .75, 0, .2, 1], tilt: .08 }]], p(tO - .08, { right: [2.6, .3, .2, 0, .1], left: [2.6, .3, .2, 0, .1], nod: -.14 }, .1)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { n(t, tO, { Y: 350, larg: 620, k0: 1.6 }); et(t, [[-3.6, RU + 9, 4], [3.6, RU + 9, 4], [-3.8, RU + 5, 4], [3.8, RU + 5, 4]], t > tO); } });
  });
  se.troisPrises(T7, ['montagne', 'foire', 'banquise:libre']);
  const CLAC = 51 * TEMPS; se.montage(T7[3], TP[7], { clac: CLAC, nom: w(7, 6) });

  /* ---------- 8. Un inconnu l'entend, s'arrête, et se retourne ---------- */
  const T8B = w(8, 6) - .06;
  const DJ = L.dj(), dj = (g, pl) => { if (DJ.parent !== g) g.add(DJ); DJ.visible = true; if (DJ.vinyle) DJ.vinyle.visible = false; DJ.position.set(pl.x, pl.y, pl.z); DJ.rotation.set(0, pl.ry ?? 0, pl.rz ?? 0); DJ.scale.setScalar(pl.s ?? 1.2); };
  plan('rue:matin', TP[7], T8B, g => {
    const tA = w(8, 5), n = titre(g, 'STOP!', 'rouge'), no = Array.from({ length: 5 }, () => { const b = devant(O.bouleNote(.8)); g.add(b); return b; }); lampe(g);
    return t => { const u = inv(t, TP[7] - .1, tA), m = t < tA ? 1 : 0; return { vide: true, seul: true, m: {}, calque: voile(.35, 700), secousse: secousses(t, [tA, 34]), vue: cles(t, {}, [[TP[7], pt([0, RM + 4.6, 0], 78, 1060, { az: .06 })], [tA, pt([0, RM + 4.8, 0], 100, 1040, { az: -.03 }), .3, sortie]]),
      avant: () => { dj(g, { x: lerp(-8, .2, u), y: RM + .45 * Math.abs(Math.sin(t * 11)) * m, z: 1, ry: 1.25, rz: .06 * Math.sin(t * 11) * m, s: 1.35 }); no.forEach((b, i) => { const h = rng(i * 13 + 2), k = ((t - TP[7]) * .9 + i / 5) % 1; b.visible = t > w(8, 2) && k > .1 && k < .9; if (!b.visible) return; b.position.set(DJ.position.x + (h() - .3) * 4, RM + 6 + 4 * k, 2); b.rotation.z = .4 * Math.sin(k * 7 + i); b.scale.setScalar(Math.sin(k * Math.PI) ** .5); }); n(t, tA, { Y: 350, larg: 620 }); } }; };
  });
  plan('rue:matin', T8B, TP[8], g => {
    const tR = w(8, 8), n1 = titre(g, 'RUN THAT', 'blanc'), n2 = titre(g, 'BACK!', 'jaune'); lampe(g);
    return t => { const k = doux(inv(t, T8B + .05, tR - .02)); return { vide: true, seul: true, m: {}, calque: t < tR ? voile(.5, 1200) : rayons(t, '#ff5fa8', '#ff8a3d', 540, 900), secousse: secousses(t, [tR, 52], [w(8, 10), 34]), vue: cles(t, {}, [[T8B, pt([0, RM + 5, 0], 104, 1060, { az: -.04 })], [tR - .12, pt([0, RM + 5, 0], 120, 1080, { az: .02 }), .14, sortie], [tR + .1, pt([0, RM + 5, 0], 126, 1080, { az: 0 }), .9]]),
      avant: () => { dj(g, { x: 0, y: RM + (t > tR ? .3 * Math.abs(Math.sin(t / TEMPS * Math.PI)) : 0), z: 1, ry: lerp(1.25, 0, k), rz: 0, s: 1.35 }); devant(DJ); n1(t, tR, { Y: 270, larg: 900 }); n2(t, w(8, 10), { Y: 440, larg: 620 }); } }; };
  });

  /* ---------- 9. Il fond de joie, les cinquante-deux versions s'envolent ---------- */
  plan('montagne', TP[8], TP[9], g => {
    const tT = w(9, 8), n = titre(g, 'THAT!', 'jaune'), so = Array.from({ length: 26 }, (_, i) => { const q = D.pochette(i, { w: 2.6, h: .8, d: 2 }); g.add(q); return q; }), co = Array.from({ length: 12 }, (_, i) => { const c = devant(tr.coeur(1, 'k' + i)); g.add(c); return c; }); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.35, 700), secousse: secousses(t, [TP[8] + .05, 24], [tT, 40]), vue: cles(t, {}, [[TP[8], pt([0, MG + 5, 0], 80, 1060, { az: -.1 })], [TP[8], pt([0, MG + 5, 0], 92, 1060, { az: .03 }), 1.8]]),
      avant: () => { const k = doux(inv(t, TP[8], tT + .1)); joue(g, LP, { x: 0, y: MG, z: 1.6, s: .92, rz: .06 * Math.sin(t * 5) }, suite(t, [[-9, ['repos', { right: [1.0, 1.0, .4, 0, .9], left: [1.0, 1.0, .4, 0, .9], nod: -.06, tilt: .14 }]], p(tT, { right: [2.4, .4, .2, 0, .1], left: [2.4, .4, .2, 0, .1], nod: -.12 }, .16)]), 'riche', .7, 0, { fonte: .34 * k });
        so.forEach((q, i) => { const h = rng(i * 11 + 3), a = TP[8] - .5 + i * .07, u = (t - a) / 1.5; q.visible = u > .02 && u < 1; if (!q.visible) return; q.position.set((h() - .5) * 13 + 2 * Math.sin(u * 5 + i), MG + 1 + 14 * u, -3 - 4 * h()); q.rotation.set(u * 4, u * 5 + i, .5 * Math.sin(u * 6)); q.scale.setScalar(.9); });
        co.forEach((c, i) => { const h = rng(i * 9 + 4), a = TP[8] + .1 + i * .12, u = (t - a) / 1.0, s = i % 2 ? 1 : -1; c.visible = u > .1 && u < .88; if (c.visible) surEcran(c, 540 + s * (260 + 200 * h()), 1200 - 620 * u, 11, 48 * Math.sin(u * Math.PI) ** .4, { rz: .3 * Math.sin(u * 9 + i) }); }); n(t, tT, { Y: 350, larg: 660 }); } });
  });

  /* ---------- 10. Non, je suis pas content que tu payes : quinze dollars, ça fait mal ---------- */
  const T10B = w(10, 8) - .05;
  plan('banquise:libre', TP[9], T10B, g => {
    const tN = w(10, 3), n = titre(g, 'NOT GLAD', 'rouge'), seule = K.boules(g, [[w(10, 6), .5, [2.4, BL + 5, ZS + 6], [2.4, BL + 1, ZS + 5.4], .5]]); lampe(g, 75, 0xfff0dc, [0, 10, 5]);
    return t => ({ vide: true, calque: voile(.45, 760), m: { ...S1, x: 0, s: .84 }, secousse: secousses(t, [tN, 28]), vue: cles(t, {}, [[TP[9], pt([0, BL + 5.8, ZS], 84, 1020, { az: .1, el: .06 })], [TP[9], pt([0, BL + 5.9, ZS], 94, 1020, { az: -.02, el: .05 }), 1.9]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.1, .8, .1, 0, .9], left: [1.1, .8, .1, 0, .9], nod: .04 }]], p(w(10, 1) - .04, { right: [1.1, .8, .1, 0, .9], left: [1.1, .8, .1, 0, .9], turn: .25 }, .12), p(tN, { right: [1.2, 1.0, 1.2, 0, 1.0], left: [1.1, .8, .1, 0, .9], turn: -.1, tilt: .1 }, .18)])); m.sway(t + 22, 1.6); mine(m, 'triste', t); },
      avant: () => { assemblee(g, t, { bras: (i, r) => .8 * (1 - doux(inv(t, TP[9] + r.h * 1.1, TP[9] + r.h * 1.1 + .35))) + .05, saut: 0 }); seule(t); n(t, tN, { Y: 356, larg: 860 }); } });
  });
  plan('iglooStudio', T10B, TP[10], g => {
    const af = affiche(g, '$00', 'X', 'jaune'), nh = titre(g, 'HURTS!', 'rouge'), tF = w(10, 8), tH = w(10, 10), mi = [0, 1, 2].map(() => { const q = M.mite(1.3); g.add(devant(q)); return q; }), po = [-1, 1].map(s => { const q = devant(M.poche(1.5)); g.add(q); q.scale.x = s; return q; }); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 940), vignette: .12, m: { x: 0, z: 1, s: .88, sol: IG }, secousse: secousses(t, [tF, 34], [tH, 34]), vue: cles(t, {}, [[T10B, pt([0, IG + 4.8, 0], 84, 1080, { az: -.06 })], [T10B, pt([0, IG + 4.8, 0], 92, 1080, { az: .03 }), 1.2]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { right: [.85, .3, -.5, 0, .2], left: [.85, .3, -.5, 0, .2], nod: .05, tilt: .06 * Math.sin(t * 6) }]]])); mine(m, 'triste', t); },
      avant: m => { m.root.updateMatrixWorld(true); po.forEach((q, i) => { const s = i ? 1 : -1, P = m.body.localToWorld(V(s * 1.75, -1.0, .6)); q.position.copy(P); q.rotation.set(0, 0, s * .1 * Math.sin(t * 5)); q.scale.set(s * 1.4, 1.4, 1.4); }); mi.forEach((q, i) => { const u = t - T10B - i * .18; q.visible = u > 0; q.vole?.(t + i); q.position.set([-4.1, 4.2, -4.3][i] + .5 * Math.sin(u * 5 + i), IG + [2.6, 2.6, -.2][i] + 3.2 * Math.max(0, u), 3); }); af(t, 15, { Y: 295, larg: 360, t0: tF, tl: 1e9, coups: [tH] }); nh(t, tH, { Y: 480, larg: 430 }); }, dessus: () => source('$14.99 / month', 1512, inv(t, tF, tF + .12)) });
  });

  /* ---------- 11. Je suis content que t'aies plus d'excuses ---------- */
  plan('montagne:nuit', TP[10], TP[11], g => {
    const MN = sc.lieu('montagne:nuit').sol, n = titre(g, 'NO MORE', 'blanc'), n2 = titre(g, 'EXCUSES', 'jaune'), tO = w(11, 3), tE = w(11, 5); lampe(g, 50, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, calque: voile(.6, 1500), m: { x: 0, z: 1, s: .92, sol: MN }, secousse: secousses(t, [tO, 22], [tE, 48]), vue: cles(t, {}, [[TP[10], pt([0, MN + 6, 0], 92, 1000, { az: .08 })], [TP[10], pt([0, MN + 7, 0], 116, 1000, { az: 0 }), 1.3, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [.95, -.15, -1.3, 0, .35], nod: .06 }]], p(w(11, 2), { right: [.7, 1.25, .0, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], bend: .16, nod: -.1 }, .18)])); mine(m, 'malicieux', t); }, avant: () => { n(t, tO, { Y: 260, larg: 620 }); n2(t, tE, { Y: 410, larg: 860 }); } });
  });

  /* ---------- 12. Un retardataire arrive avec une boule géante, et la phrase revient ---------- */
  plan('banquise:libre', TP[11], FIN, g => {
    const qz = question(g, QUESTION), n = nom(g, ['YOU SAID', 'WHAT?!'], ['blanc', 'rouge'], 940), tQ = FIN - .52, arr = [tQ, tQ + .15, tQ + .3], tV = w(12, 2); lampe(g, 75, 0xfff0dc, [0, 10, 5]);
    return t => { const u = t - FIN, e = sortie(inv(t, TP[11] + .05, TP[11] + .75)), m = e < 1 ? 1 : 0; return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [TP[11] + .75, 26 * inv(u, 0, -.12)]), vue: cles(t, {}, [[TP[11], pt([1.0, BL + 5.4, ZS], 84, 1080, { az: -.06, el: .07 })], [tV + .5, CA1, .8, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .3, 0, .6], left: [1.4, .7, .3, 0, .6], turn: .3 }]], p(w(12, 5) + .1, FIERE, .3)])); m.sway(u + 22, 2); mine(m, t < w(12, 6) ? 'surpris' : 'crie', t < tQ ? t : u); },
      avant: () => { const c = Math.max(0, 1 - inv(t, tQ - .4, FIN - .05)); assemblee(g, u, { bras: (i, r) => .15 + .8 * c * Math.abs(Math.sin(t * 13 + r.h * 6)), saut: .12 + .3 * c }); voisin(g, u, { pl: { ...PV, x: lerp(12, PV.x, e), y: PV.y + .5 * Math.abs(Math.sin(t * 13)) * m } }); n(t, [tV - .1, tV + .2], 356, 12.5, tQ - .22); qz(u, 14, { arrive: k => t > arr[k] - .16 ? elan(inv(t, arr[k] - .16, arr[k])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: "~I'm GLAD|~BandLab is|~charging.", 2: '~Whoa, whoa!|Put the|snowballs down.|~Let me explain!', 3: '~Lil Puddle|had a free studio|for two years.|Know what|he made?', 4: 'Fifty-two versions…|of the same|~INTRO.', 5: "“It's not|ready yet.”|Bro, you|said that|~in ninth grade!", 6: "When it's free,|~you never finish.|Put a price|on it?|Done by|~Friday.", 7: 'And done|means|~OUT.|Three takes,|stalak dot app|cuts it|on the beat,|post.', 8: 'One stranger|hears it.|~He stops.|He goes…|~“run that back.”', 9: 'Two years|in the closet|never got him|~THAT.', 10: "So no,|I'm not glad|you gotta pay.|Fifteen bucks|~hurts!", 11: "I'm glad|you're out|of excuses.", 12: 'Oh, this guy|just got here.|I said…' },
    ['snowballs', 'free', 'studio', 'two', 'years.', 'made?', 'versions…', 'same', 'ready', 'Bro,', 'free,', 'price', 'Done', 'done', 'takes,', 'stalak.app', 'beat,', 'post.', 'stranger', 'closet', 'never', 'not', 'pay.', 'Fifteen', 'bucks', 'glad', 'excuses.', 'guy', 'said…']);
  const image = (t, { nu = false, miniature = false } = {}) => { ba.visible = false; return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau("I'M GLAD BANDLAB IS CHARGING", inv(t, TP[1] + .1, TP[1] + .35) * (1 - inv(t, T7[0] - .2, T7[0] - .02))); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
