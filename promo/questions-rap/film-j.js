// Vidéo « The $0 setup to blow up in 2027 » (reels BandLab, n° 2). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-j.json donne le début de chaque mot. Un seul fil : le ticket de caisse, avec $0 à chaque ligne.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';

export { W, H };
export const IPS = 30, IMAGES = 1016, BATTEMENTS = 88;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'beat.' } }), { sc, font, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, enMain, lampe, pt, p } = se;
  const IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MG = sc.lieu('montagne').sol, MN = sc.lieu('montagne:nuit').sol, RU = sc.lieu('rue:vide').sol, RM = sc.lieu('rue:matin').sol;
  const tel = (tx, k = {}) => devant(U.telGlace(tx, k));
  // Une ligne du ticket claque en haut de l'image : « STUDIO  $0 ».
  const ligne = (g, a, b = '$0', coul) => { const q = devant(calme(U.bande(a, b, coul))); g.add(q); return (t, t0, { Y = 350, larg = 880, t1 = 1e9 } = {}) => { const f = entree(inv(t, t1, t1 + .14)); q.visible = t > t0 - .1 && f < 1; if (q.visible) surEcran(q, 540, Y - 600 * f, 12.5, larg / q.w * tape(t, t0, .1, 1.28), { rz: -.025 + .01 * Math.sin(t * 5), ry: .06 * Math.sin(t * 2.4), rx: -.05 }); }; };

  // La caisse est partagée par plusieurs scènes : on la repose en entier à chaque image.
  const CA = U.caisse(font), ca = (g, { x: X = 0, y = 0, z = 0, ry = 0, s = 1 }, { ouvre = 0, appuie = 0, saute = 0, rz = 0, ecran = '$0', coul } = {}) => { if (CA.parent !== g) g.add(CA); CA.visible = true; CA.position.set(X, y, z); CA.rotation.set(0, ry, 0); CA.scale.setScalar(s); return CA.ouvre(ouvre).appuie(appuie).saute(saute, rz).montre(ecran, coul); };

  /* ---------- 1. La question en énorme ; la mascotte claque la touche « $0 » ---------- */
  const QUESTION = [['THE $0 SETUP', 1, 80, 1000, 212, w(1, 0)], ['TO BLOW UP', 0, 130, 950, 392, w(1, 3)], ['IN 2027', 0, 250, 830, 560, w(1, 6)]];
  const S1 = { x: -3.0, z: 1.0, s: .86, sol: IG, ry: .3 }, H1 = { x: 3.0, y: IG, z: .3, s: .98, ry: -.2 }, CA1 = pt([0, IG + 4.5, 0], 75, 1180, { az: .03, el: .05, roulis: -.006 }), t$ = w(1, 1) + .12;
  const HAUT = { left: [2.35, .7, .2, 0, .1], right: [.7, .3, 1.4, 0, .2], turn: .2, nod: -.06 }, BAS = { left: [1.0, 1.35, -.1, 0, .1], right: [.7, .3, 1.4, 0, .2], turn: .25, nod: .1, lean: -.08 };
  const caisse1 = (g, t, u) => { const v = Math.max(0, u - t$), k = u > t$ - .02 ? 1 : 0; return ca(g, H1, { appuie: k * (v < .3 ? 1 : Math.max(0, 1 - (v - .3) * 6)), ouvre: k * elan(inv(v, .02, .2)) * .8 * (1 - inv(u, TP[1] + 5, TP[1] + 6)), saute: k * .35 * Math.abs(Math.sin(v * 16)) * Math.exp(-v * 7), rz: k * .05 * Math.sin(v * 30) * Math.exp(-v * 6), ecran: '$0' }); };
  plan('iglooStudio', 0, TP[1], g => {
    const qz = question(g, QUESTION), et = etoiles(g, 6, .9); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.5, 860), m: S1, vue: cles(t, {}, [[0, CA1], [0, pt([0, IG + 4.5, 0], 78, 1180, { az: -.02, el: .05, roulis: .01 }), w(1, 3) - .01], [w(1, 3), pt([0, IG + 4.5, 0], 80, 1180, { az: -.34, el: .1, roulis: .012 })], [w(1, 3), pt([0, IG + 4.5, 0], 84, 1180, { az: -.24, el: .08, roulis: -.008 }), TP[1] - w(1, 3)]]), secousse: secousses(t, [t$, 44], [w(1, 4), 18], [w(1, 7), 22]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', HAUT]], p(t$ - .09, BAS, .09), p(w(1, 3), { left: [1.5, .7, .2, 0, .1], right: [2.2, .5, .6, 0, .3, 1], nod: -.1, tilt: .06 }, .18), p(w(1, 6), { left: [1.5, .7, .2, 0, .1], right: [2.6, .3, .3, 0, .1], nod: -.12, tilt: -.05 }, .16)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { caisse1(g, t, t); qz(t, 14, { mini: miniature }); et(t, [[.6, IG + 6.6, 3.4], [5.9, IG + 6.9, 3.4], [.4, IG + 2.6, 4], [6.1, IG + 3, 4]], t > t$ + .05 && t < t$ + 1.4); } });
  });

  /* ---------- 2. Ton studio ? Il est déjà dans ta main ---------- */
  plan('banquise:libre', TP[1], TP[2], g => {
    const tx = U.ecranMicro(), ph = tel(tx), li = ligne(g, 'STUDIO'), tH = w(2, 6), et = etoiles(g, 7, .9); g.add(ph); lampe(g);
    return t => { const k = elan(inv(t, w(2, 2) - .1, w(2, 3) + .1)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 800), vignette: .12, m: { x: -1.2, z: 1, s: .84, sol: BL, ry: .1 }, secousse: secousses(t, [w(2, 1), 16], [tH, 36]), vue: cles(t, {}, [[TP[1], pt([.2, BL + 5, 0], 84, 1030, { az: .1 })], [TP[1], pt([.2, BL + 5, 0], 93, 1040, { az: -.03 }), 1.6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [1.0, .9, .3, 0, .6], tilt: .12, nod: -.05 }]], p(w(2, 2) - .06, { right: [.95, -.15, -1.3, 0, .35], left: [2.0, .8, .1, 0, .1], tilt: -.08, turn: .25 }, .2)])); m.sway(t + 22, 1.6); mine(m, t < w(2, 2) ? 'malicieux' : 'crie', t); },
      avant: m => { tx.peint(t); enMain(m, 1, ph, { k: -1.0, s: lerp(.35, .62, k) * (1 + .1 * Math.exp(-Math.max(0, t - tH) * 9) * (t > tH ? 1 : 0)), rz: -.1 + .03 * Math.sin(t * 5), ry: -.12, dx: .5, dy: 1.6 * k, dz: .5 }); li(t, tH); et(t, [[.6, BL + 11, 4], [5, BL + 10.6, 4], [5.2, BL + 6, 4]], t > w(2, 3)); } }; };
  });

  /* ---------- 3. Steve Lacy, « Dark Red », sur un iPhone, à dix-huit ans ---------- */
  const T3B = w(3, 8) - .06, dr = U.ecranTitre([['DARK RED', 600, '#fff', 100], ['2017', 710, '#ffb0b6', 76]]);
  plan('montagne:nuit', TP[2], T3B, g => {
    const n = nom(g, ['STEVE', 'LACY'], ['blanc', 'jaune'], 940), ph = tel(dr), co = Array.from({ length: 12 }, (_, i) => { const c = tr.coeur(1, 'j' + i); g.add(devant(c)); return c; }), tI = w(3, 7), n2 = titre(g, 'IPHONE', 'rouge'); g.add(ph); lampe(g, 60, 0xffd0d0, [0, 11, 13]);
    return t => { const b = pouls(t), u = elan(inv(t, TP[2] + .12, w(3, 1) + .3)); return { vide: true, seul: true, m: {}, halo: .7, calque: voile(.55, 760), secousse: secousses(t, [w(3, 0) + .05, 24], [w(3, 1), 30], [w(3, 3), 26], [tI, 36]), vue: cles(t, {}, [[TP[2], pt([0, MN + 5, 0], 82, 1010, { az: .12 })], [TP[2], pt([0, MN + 5, 0], 90, 1010, { az: -.06 }), 2.2]]),
      avant: () => { n(t, [TP[2] + .04, w(3, 1)], 360, 13, tI - .24); n2(t, tI, { Y: 360, larg: 760 }); ph.position.set(0, lerp(-5, MN + 5.0, u), 1); ph.rotation.set(0, .25 * Math.sin(t * 2.2) + 6.3 * (1 - u), .04 * Math.sin(t * 3)); ph.scale.setScalar(1.0 * (1 + .09 * b)); ph.visible = u > .02;
        co.forEach((c, i) => { const h = rng(i * 9 + 4), a = w(3, 3) + .1 + i * .13, v = (t - a) / 1.0, s = i % 2 ? 1 : -1; c.visible = v > .1 && v < .88; if (c.visible) surEcran(c, 540 + s * (270 + 190 * h()) + 26 * Math.sin(v * 8), 1250 - 620 * v, 11, 50 * Math.sin(v * Math.PI) ** .4, { rz: .3 * Math.sin(v * 9 + i) }); }); }, dessus: () => source('“Dark Red”, released in 2017', 1512, inv(t, w(3, 3), w(3, 3) + .12)) }; };
  });
  plan('foire', T3B, TP[3], g => {
    const FO = sc.lieu('foire').sol, ga = U.gateau(font), t18 = w(3, 10), n = titre(g, 'YEARS OLD', 'blanc'), pf = bouffee(g, 14, 0xffd23f), et = etoiles(g, 7, .9); g.add(ga); lampe(g);
    return t => { const ch = inv(t, t18 - .3, t18), y = 12 * (1 - ch * ch), e = t > t18 ? Math.exp(-(t - t18) * 7) : 0; return { vide: true, calque: voile(.35, 700), m: { x: -3.5, z: .6, s: .82, sol: FO, ry: .35 }, secousse: secousses(t, [t18, 46], [w(3, 13), 18]), vue: cles(t, {}, [[T3B, pt([.1, FO + 5, 0], 78, 1040, { az: -.08 })], [T3B, pt([.1, FO + 5, 0], 83, 1040, { az: .05 }), 1.5]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.6, .8, .2, 0, .1], right: [.95, -.15, -1.3, 0, .35], turn: .2 }]], p(t18 - .05, { right: [2.4, .4, .3, 0, .1], left: [2.4, .4, .3, 0, .1], nod: -.1 }, .14)])); m.sway(t + 22, 2); mine(m, t < t18 ? 'parle' : 'surpris', t); },
      avant: () => { ga.position.set(2.4, FO + y, 0); ga.rotation.set(0, -.2 + .04 * Math.sin(t * 3), 0); ga.scale.set(.92 * (1 + .12 * e), .92 * (1 - .16 * e), .92 * (1 + .12 * e)); ga.flammes.forEach((f, i) => f.scale.set(1 + .1 * Math.sin(t * 23 + i), 1 + .16 * Math.sin(t * 19 + i * 2), 1)); pf(t, t18, [2.4, FO + .8, 3.6], 1.2, .45); n(t, t18 + .22, { Y: 372, larg: 820 }); et(t, [[-.4, FO + 8.6, 4], [5.4, FO + 8.4, 4], [5.6, FO + 3.6, 4]], t > t18); } }; };
  });

  /* ---------- 4. L'appli ? GarageBand, gratuite. Le micro ? Il chantait dans le téléphone ---------- */
  const T4B = w(4, 4) - .05;
  plan('montagne', TP[3], T4B, g => {
    const tx = U.ecranPistes(), ph = tel(tx, { coque: 0x14161f }), li = ligne(g, 'APP', 'FREE'), tF = w(4, 3), et = etoiles(g, 8, .9); g.add(ph); lampe(g);
    return t => { const u = elan(inv(t, TP[3] - .05, TP[3] + .25)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff9500', '#ff7a1a', 540, 900), vignette: .12, secousse: secousses(t, [w(4, 2), 26], [tF, 40]), vue: cles(t, {}, [[TP[3], pt([0, MG + 5, 0], 90, 960, { az: .1 })], [TP[3], pt([0, MG + 5, 0], 100, 960, { az: -.04 }), 1.5]]),
      avant: () => { tx.peint(t, clamp((t - w(4, 1)) * 6.4, 0, 6)); ph.position.set(0, MG + 4.6, 0); ph.rotation.set(0, 1.4 * (1 - u) + .1 * Math.sin(t * 3), .04 * Math.sin(t * 2.6)); ph.scale.setScalar(.98 * (.6 + .4 * u) * (1 + .04 * pouls(t))); li(t, tF, { Y: 350 }); et(t, [[-3.6, MG + 9, 4], [3.6, MG + 9, 4], [-3.6, MG + 2, 4], [3.6, MG + 2, 4]], t > tF); } }; };
  });
  plan('iglooStudio', T4B, TP[4], g => {
    const tx = U.ecranMicro(), ph = tel(tx), li = ligne(g, 'MIC'), tP = w(4, 11), PL = { x: 0, z: 1, s: .9, sol: IG, ry: .1 }, no = Array.from({ length: 8 }, () => { const b = devant(O.bouleNote(.8)); g.add(b); return b; }); g.add(ph); lampe(g);
    // la main droite amène le téléphone devant la bouche
    const M = sc.mascotte('dessin'), corps = { nod: -.06 }, met = r => { applique(M, suite(0, [[-9, ['repos', { ...corps, ...r }]]])); M.root.position.set(PL.x, IG, PL.z); M.root.rotation.set(0, PL.ry, 0); M.root.scale.setScalar(PL.s); };
    met({}); M.root.updateMatrixWorld(true); const cible = M.head.localToWorld(V(-1.5, .2, 3.0)).toArray(), bras = o.atteint(M, -1, cible, [.9, 1.2, .8, 0, .9], met, -.7);
    return t => { const b = Math.abs(Math.sin(t / TEMPS * Math.PI)); return { vide: true, calque: voile(.42, 740), m: { ...PL, y: .25 * b }, secousse: secousses(t, [w(4, 5), 20], [tP, 40]), vue: cles(t, {}, [[T4B, pt([0, IG + 5.4, 0], 88, 1040, { az: -.12 })], [T4B, pt([0, IG + 5.8, 0], 98, 1010, { az: .05 }), 1.8]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { ...corps, right: bras, left: [1.7 + .5 * b, .6, .3, 0, .2], tilt: .06 * Math.sin(t * 8) }]]])); m.sway(t + 22, 2); mine(m, t < w(4, 6) ? 'malicieux' : 'crie', t, t < w(4, 6) ? {} : { mouth: 'shout' }); },
      avant: m => { tx.peint(t, 1.2); enMain(m, -1, ph, { k: -.8, s: .3, rz: -.35, ry: .5, rx: -.2, dy: .7, dz: .3 }); li(t, tP); no.forEach((q, i) => { const h = rng(i * 13 + 2), u = ((t - w(4, 6)) * .9 + i / 8) % 1; q.visible = t > w(4, 6) && u > .1 && u < .9; if (!q.visible) return; q.position.set((h() > .5 ? 1 : -1) * (2.6 + 2.6 * h()), IG + 3 + 6 * u, 3 - 3 * h()); q.rotation.z = .4 * Math.sin(u * 7 + i); q.scale.setScalar(Math.sin(u * Math.PI) ** .5); }); } }; };
  });

  /* ---------- 5. La cabine ? Ton placard : les manteaux tuent l'écho ---------- */
  plan('iglooStudio', TP[4], TP[5], g => {
    const pen = D.penderie({ w: 13.5, h: 10.6 }), li = ligne(g, 'BOOTH'), tC = w(5, 3), tE = w(5, 8), ec = [0, 1, 2].map(i => { const m = devant(calme(o.relief('ECHO', { teinte: ['jaune', 'blanc', 'bleu'][i], neige: false, graine: 3, fin: 1.4 }))); g.add(m); return m; }), Z0 = pen.manteaux.map(m => m.position.x), pf = bouffeeD(g, 12); g.add(pen); pen.position.set(0, IG, -1.6); lampe(g, 80, 0xffd9a0, [0, 11, 10]);
    return t => { const u = sortie(inv(t, TP[4], tC + .02)), f = doux(inv(t, tC, tC + .3)), tM = w(5, 6), k = entree(inv(t, tM - .1, tE)); return { vide: true, seul: true, m: {}, calque: null, secousse: secousses(t, [tC + .1, 34], [tM, 22], [tE, 44]), vue: cles(t, {}, [[TP[4], pt([0, IG + 5.4, 0], 74, 1040, { az: .08 })], [TP[4], pt([0, IG + 5.4, 0], 84, 1040, { az: -.03 }), 1.3]]),
      avant: () => { joue(g, LP, { x: lerp(-9, 0, u), y: IG + .5 * Math.abs(Math.sin(t * 13)) * (1 - u), z: lerp(1.8, -.3, doux(inv(t, tC - .3, tC))), s: .86, ry: .3 * (1 - u) }, suite(t, [[-9, ['repos', { right: [1.2, .8, .3, 0, .4], left: [1.2, .8, .3, 0, .4] }]], p(tC, { right: [.3, .9, -.4, 0, .5], left: [.3, .9, -.4, 0, .5], nod: .04 }, .2)]), t < tC ? 'surpris' : 'cool', .4, t < tC ? 0 : cligne(t));
        pen.manteaux.forEach((m, i) => { const c = Math.sign(Z0[i] || 1), d = Math.abs(Z0[i]); m.position.x = Z0[i] + (d < 4.5 ? c * lerp(2.1, -.12 * d, f) : 0) + .1 * Math.sin(t * 6 + i) * f; m.position.z = -.1 + 2.0 * f * (d < 4.5 ? 1 : 0); m.rotation.z = .1 * Math.sin(t * 9 + i) * Math.exp(-Math.max(0, t - tC - .2) * 4) * f; });
        li(t, tC + .12, { t1: w(5, 4) - .1 }); ec.forEach((m, i) => { const a = w(5, 4) + i * .1; m.visible = t > a && t < tE + .02; if (m.visible) surEcran(m, 540, lerp([330, 500, 626][i], 760, k), 13 - i * .4, [650, 480, 350][i] / m.larg * lerp(1, .5, k) * tape(t, a + .08, .08, 1.5), { rz: .05 * Math.sin(t * 24 + i) * (1 - k), ry: 0 }); }); pf(t, tE, [0, IG + 7.6, 5], 1.1, .5); } }; };
  });

  /* ---------- 6. L'équipe vidéo ? Toi, trois fois ; stalak.app ---------- */
  const T6 = [w(6, 3) - .04, w(6, 4) - .04, w(6, 5) - .02, w(6, 6) - .05];
  plan('rue:matin', TP[5], T6[0], g => {
    const li = ligne(g, 'VIDEO CREW'), ph = tel(se.portrait('#1f6fd6'), { coque: 0x14161f }), tV = w(6, 2); g.add(ph); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), vignette: .12, secousse: secousses(t, [tV, 36]), vue: cles(t, {}, [[TP[5], pt([.2, RM + 5, 0], 84, 1040, { az: .06 })], [TP[5], pt([.2, RM + 5, 0], 92, 1040, { az: -.03 }), .8, sortie]]),
      avant: () => { joue(g, LP, { x: -.9, y: RM, z: 1, s: .92, ry: .25 }, suite(t, [[-9, ['repos', { right: [1.0, .6, -.2, 0, .3], left: [1.5, .9, .2, 0, .3], tilt: .1 }]], p(tV - .1, { right: [1.4, .7, .2, 0, .3], left: [2.1, .8, .1, 0, .1], tilt: -.08 }, .16)]), 'cool', .5, 0); enMain(LP, 1, ph, { k: -1, s: .4, ry: -.5, rz: -.12, dx: .4, dy: 1.1 }); li(t, tV, { larg: 940 }); } });
  });
  se.troisPrises(T6, ['montagne', 'foire', 'banquise:libre']);
  const CLAC = 47 * TEMPS; se.montage(T6[3], TP[6], { clac: CLAC, nom: w(6, 6) });

  /* ---------- 7. Puddle veut d'abord le micro à deux mille dollars : le comptoir s'écroule ---------- */
  const T7B = w(7, 3) - .06, OR = U.microOr(1), micOr = (g, x, y, z, s, rz = 0, ry = 0) => { if (OR.parent !== g) g.add(OR); OR.visible = true; OR.position.set(x, y, z); OR.rotation.set(0, ry, rz); OR.scale.setScalar(s); return OR; };
  plan('banquise:libre', TP[6], T7B, g => {
    const n = nom(g, ['LIL', 'PUDDLE'], ['blanc', 'jaune'], 930); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.42, 740), secousse: secousses(t, [TP[6] + .06, 24]), vue: cles(t, {}, [[TP[6], pt([0, BL + 4.9, 0], 88, 1040, { az: .1 })], [TP[6], pt([0, BL + 4.9, 0], 98, 1040, { az: -.02 }), .7, sortie]]),
      avant: () => { joue(g, LP, { x: 0, y: BL, z: 1, s: .95 }, suite(t, [[-9, ['repos', { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75], nod: .05 }]], p(w(7, 2) - .05, { right: [.95, .9, .1, 0, .75], left: [2.1, .6, .2, 0, .1, 1], turn: -.2, tilt: .1 }, .16)]), 'cool', .5, 0); n(t, [TP[6] + .02, TP[6] + .1], 366, 13); } });
  });
  plan('iglooStudio', T7B, TP[7], g => {
    const co = U.comptoir({ w: 8.6, h: 3.2 }), tM = w(7, 8), prix = affiche(g, '$0,000', 'ONE MIC', 'jaune'), nah = titre(g, 'NAH!', 'rouge'), et = etoiles(g, 8, .9), pf = bouffee(g, 18), t2 = w(7, 7); g.add(co); co.position.set(0, IG, .2); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const ch = inv(t, tM - .42, tM), y = lerp(17, 3.2 + 1.7, ch * ch), v = Math.max(0, t - tM), bas = Math.max(1.8, 4.9 - 14 * v * v); return { vide: true, seul: true, m: {}, calque: voile(.42, 740), secousse: secousses(t, [w(7, 3), 24], [tM, 76]), vue: cles(t, {}, [[T7B, pt([0, IG + 5.2, 0], 78, 1060, { az: -.08, el: .04 })], [T7B, pt([0, IG + 5.2, 0], 82, 1060, { az: .03, el: .04 }), 1.6]]),
      avant: () => { co.casse(t - tM); joue(g, LP, { x: -3.6, y: IG, z: 2.0, s: .84, ry: .35 }, suite(t, [[-9, ['repos', { right: [.95, .9, .1, 0, .75], left: [2.0, .7, .5, 0, .2, 1], turn: .1 }]], p(w(7, 5), { right: [2.3, .5, .2, 0, .1], left: [2.3, .5, .2, 0, .1], nod: -.18 }, .18), p(tM + .02, { right: [1.4, .9, .3, 0, .9], left: [1.4, .9, .3, 0, .9], nod: 0 }, .1)]), t < tM ? 'fache' : 'surpris', t < tM ? .6 * Math.abs(Math.sin(t * 15)) : .8, 0);
        micOr(g, 1.4, IG + (t < tM ? y : bas), .6, 2.15, t < tM ? 0 : -.5 * inv(v, 0, .3), 0); nah(t, w(7, 3), { Y: 366, larg: 520, t1: w(7, 5) - .1 }); prix(t, 2000, { Y: 350, larg: 640, t0: t2 + .12, tl: tM + .1 }); et(t, [[-.6, IG + 9, 4], [3.6, IG + 8.6, 4], [3.8, IG + 4, 4]], t > t2 + .3); pf(t, tM, [1.2, IG + 1.2, 3.4], 1.7, .5); }, dessus: () => { flash(t, tM, .45, .07); source('example', 1512, inv(t, t2, t2 + .12)); } }; };
  });

  /* ---------- 8. Silence. Le petit téléphone : plus de deux milliards d'écoutes ---------- */
  const T8B = w(8, 5) - .06;
  plan('banquise:libre', TP[7], T8B, g => {
    const ph = tel(dr), n = nom(g, ['ON A', 'PHONE?!'], ['blanc', 'jaune'], 940), tP = w(8, 4); g.add(ph); lampe(g);
    return t => { const k = doux(inv(t, w(8, 2) - .12, tP)); return { vide: true, calque: voile(.6, 1400), m: { x: -1.6, z: .6, s: .86, sol: BL, ry: .15 }, secousse: secousses(t, [tP, 36]), vue: cles(t, {}, [[TP[7], pt([0, BL + 5.6, 0], 84, 1040, { az: .02 })], [w(8, 2), pt([.2, BL + 5.4, 0], 92, 1040, { az: -.05 }), .6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [.95, -.15, -1.3, 0, .35] }]], p(w(8, 1), { right: [.95, -.15, -1.3, 0, .35], left: [.95, -.15, -1.3, 0, .35], tilt: .16 }, .2), p(w(8, 2) - .06, { right: [.95, -.15, -1.3, 0, .35], left: [1.75, 1.0, .1, 0, .1], tilt: .06, turn: .15 }, .24)])); mine(m, t < w(8, 2) ? 'neutre' : 'surpris', t); },
      avant: m => { enMain(m, 1, ph, { k: -1, s: lerp(.3, .55, k), ry: Math.PI * (1 - k) - .1, rz: -.05, dx: .5, dy: 1.6 * k, dz: .5 }); ph.visible = k > .02; n(t, [w(8, 2), tP], 366, 13); } }; };
  });
  plan('montagne:nuit', T8B, TP[8], g => {
    const af = affiche(g, '0,000,000,000', 'STREAMS'), ph = tel(dr), tB = w(8, 7), tS = w(8, 8), et = etoiles(g, 9, 1), R = tr.rangs(24, 6, -3, 2.6, 3.0), pi = R.map((r, i) => { const q = devant(O.piece(font, { r: .8, dos: true })); g.add(q); return q; }); g.add(ph); lampe(g, 60, 0xffe0c0, [0, 11, 13]);
    return t => { const n = 2e9 * sortie(inv(t, T8B, tB + .06)) ** 1.6, f = t < tB; return { vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 900), vignette: .14, secousse: f ? [7 * Math.sin(t * 71), 7 * Math.cos(t * 63)] : secousses(t, [tB, 80], [tS, 30]), vue: cles(t, {}, [[T8B, pt([0, MN + 5, 0], 74, 1040, { az: .08 })], [tB - .1, pt([0, MN + 5, 0], 94, 1040, { az: -.02 }), .16, sortie], [tB + .1, pt([0, MN + 5, 0], 100, 1040, { az: .03 }), 1.2]]),
      avant: () => { af(t, n, { Y: 340, larg: 1000, t0: T8B + .04, tl: tS, sous: 1.15, coups: [tB] }); ph.position.set(0, MN + 4.9, 0); ph.rotation.set(0, .14 * Math.sin(t * 3), .03 * Math.sin(t * 5)); ph.scale.setScalar(.88 * (1 + .06 * pouls(t) + .2 * Math.exp(-Math.max(0, t - tB) * 8) * (f ? 0 : 1)));
        pi.forEach((q, i) => { const h = rng(i * 7 + 5), a = tB + h() * .7, u = (t - a) / 1.1, s = h() > .5 ? 1 : -1; q.visible = u > 0 && u < 1; if (!q.visible) return; q.position.set(s * (2.6 + 2.6 * h()), MN + 8.4 - 11 * u, 2 - 3 * h()); q.rotation.set(0, t * (4 + 4 * h()) + i, .3 * s); }); et(t, [[-3.4, MN + 9, 4], [3.4, MN + 9, 4], [-3.6, MN + 3, 4], [3.6, MN + 3, 4]], t > tB); }, dessus: () => { flash(t, tB, .6, .08); source('“Dark Red” on Spotify', 1512, inv(t, tB, tB + .12)); } }; };
  });

  /* ---------- 9. Le ticket continue : « PRIDE. », le beat pour Kendrick Lamar ---------- */
  const T9B = w(9, 8) - .06;
  plan('rue:vide', TP[8], T9B, g => {
    const tk = devant(calme(B.ticket([['STUDIO', '$0', '#1f6fd6'], ['APP', '$0', '#1f6fd6'], ['MIC', '$0', '#1f6fd6'], ['BOOTH', '$0', '#1f6fd6'], ['“PRIDE.”', '$0', '#e0202f']], { w: 6.6, pas: 1.12, marge: .5 }))), n = nom(g, ['KENDRICK', 'LAMAR'], ['blanc', 'jaune'], 960), tK = w(9, 6), tB = w(9, 4), et = etoiles(g, 7, .9); g.add(tk); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const k = lerp(.12, 1, doux(inv(t, TP[8], tB + .05))); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1fae5c', '#14823f', 540, 860), vignette: .12, secousse: secousses(t, [tB, 34], [tK, 26], [w(9, 7), 32]), vue: cles(t, {}, [[TP[8], pt([0, RU + 5, 0], 88, 990, { az: .08 })], [TP[8], pt([0, RU + 5, 0], 94, 990, { az: -.03 }), 1.6]]),
      avant: () => { ca(g, { x: 0, y: RU + 6.3 - 3.1, z: -2.4, s: .8 }, { saute: .08 * Math.abs(Math.sin(t * 40)) * (t < tB ? 1 : 0), ecran: '$0' }); CA.visible = false; surEcran(tk, 540, 500, 13, 132, { rz: .015 * Math.sin(t * 4), rx: -.04 }); tk.roule(k); n(t, [tK, w(9, 7)], 366, 12); et(t, [[-3.6, RU + 8, 4], [3.6, RU + 8, 4], [-3.6, RU + 2, 4], [3.6, RU + 2.4, 4]], t > tK); }, dessus: () => source('“PRIDE.” by Kendrick Lamar, 2017', 1512, inv(t, tK, tK + .12)) }; };
  });
  plan('montagne', T9B, TP[9], g => {
    const tx = U.ecranPistes('MY BEAT'), ph = tel(tx, { coque: 0x14161f }), tP = w(9, 12), n = nom(g, ['ON HIS', 'PHONE!'], ['blanc', 'jaune'], 930); g.add(ph); lampe(g);
    return t => { const b = Math.abs(Math.sin(t / TEMPS * Math.PI)); return { vide: true, calque: voile(.42, 740), m: { x: -1.3, z: 1, s: .86, sol: MG, y: .4 * b }, secousse: secousses(t, [T9B, 20], [tP, 34]), vue: cles(t, {}, [[T9B, pt([.2, MG + 5, 0], 82, 1050, { az: .1 })], [T9B, pt([.2, MG + 5, 0], 90, 1050, { az: -.04 }), 1.3]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { right: [1.2 + .5 * b, .6, .4, 0, .3], left: [2.05, .8, .1, 0, .1], lean: .08 * Math.sin(t / TEMPS * Math.PI) }]]])); m.sway(t + 22, 2.4); mine(m, 'crie', t); }, avant: m => { tx.peint(t, 6); enMain(m, 1, ph, { k: -1, s: .6, rz: -.08, ry: -.12, dx: .5, dy: 1.6, dz: .5 }); n(t, [w(9, 10), tP], 366, 13); } }; };
  });

  /* ---------- 10. Le total : $0. Alors c'est quoi ton excuse ? Quatre pour cent de batterie ? ---------- */
  const T10B = w(10, 4) - .06, bat = U.ecranBatterie();
  plan('iglooStudio', TP[9], T10B, g => {
    const li = ligne(g, 'TOTAL', '$0', '#e0202f'), tE = w(10, 3); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.42, 740), secousse: secousses(t, [TP[9] + .1, 44], [tE, 26]), vue: cles(t, {}, [[TP[9], pt([0, IG + 5, 0], 80, 1040, { az: -.08 })], [TP[9], pt([0, IG + 5, 0], 88, 1040, { az: .03 }), 1.0]]),
      avant: () => { joue(g, LP, { x: -1.7, y: IG, z: 1.4, s: .9, ry: .25 }, suite(t, [[-9, ['repos', { right: [.6, .9, .2, 0, .8], left: [1.3, 1.0, .1, 0, .2], nod: .16, tilt: .1 }]], p(tE, { right: [1.0, .5, -.2, 0, .1], left: [1.4, .9, .1, 0, .2], nod: .2, tilt: -.1 }, .16)]), 'triste', .25, cligne(t)); micOr(g, 2.6, IG + 3.6, .8, 1.9, -.12 + .03 * Math.sin(t * 5)); li(t, TP[9] + .1, { Y: 350, larg: 920 }); } });
  });
  plan('banquise:libre', T10B, TP[10], g => {
    const ph = tel(bat, { coque: 0x14161f }), n = titre(g, '4%', 'rouge'), tB = w(10, 6); g.add(ph); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 940), vignette: .12, secousse: secousses(t, [T10B + .05, 34], [tB, 26]), vue: cles(t, {}, [[T10B, pt([0, BL + 5, 0], 86, 1000, { az: .1 })], [T10B, pt([0, BL + 5, 0], 96, 1000, { az: -.03 }), 1.0]]),
      avant: () => { bat.peint(4, false, Math.sin(t * 18) > -.3 ? 1 : .25); ph.position.set(1.6, BL + 5.1, .6); ph.rotation.set(0, -.18, .04 + .03 * Math.sin(t * 34)); ph.scale.setScalar(1.02); joue(g, LP, { x: -2.9, y: BL, z: 1.6, s: .84, ry: .5 }, suite(t, [[-9, ['repos', { right: [1.4, .9, .3, 0, .9], left: [1.8, .9, .1, 0, .1], turn: .2 }]]]), 'panique', .5, 0); n(t, T10B + .06, { Y: 330, larg: 400 }); } });
  });

  /* ---------- 11. Branche-le : la caisse se referme et la question revient ---------- */
  plan('iglooStudio', TP[10], FIN, g => {
    const qz = question(g, QUESTION), ph = tel(bat, { coque: 0x14161f }), pr = devant(calme(U.prise())), tI = w(11, 2), tQ = FIN - .5, arr = [tQ, tQ + .13, tQ + .26], et = etoiles(g, 7, .9); calme(ph); g.add(ph, pr); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, s = entree(inv(t, tQ - .22, tQ + .12)), b = inv(t, tI - .2, tI), c = t >= tI; return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [tI, 40 * inv(u, 0, -.12)]), vue: cles(t, {}, [[TP[10], pt([0, IG + 4.5, 0], 72, 1160, { az: -.05, el: .05 })], [TP[10], CA1, FIN - TP[10] - .1, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', BAS]], p(tI, HAUT, .3)])); m.sway(u + 22, 2); mine(m, 'crie', t < tQ ? t : u); },
      avant: () => { ca(g, H1, { ouvre: .8 * (1 - entree(inv(t, tQ - .1, tQ + .12))) }); bat.peint(c ? lerp(4, 100, doux(inv(t, tI, tI + .5))) : 4, c); const X = 540 + 40 * Math.sin(t * 3), Y = 760 - 1500 * s, k = 118 * tape(t, tI, .06, 1.02); ph.visible = s < 1; pr.visible = s < 1; if (s < 1) { surEcran(ph, X, Y, 12, k, { rz: .03 * Math.sin(t * 6) }); surEcran(pr, X, Y + 4.45 * k + lerp(520, -14, elan(b)), 11.6, 118, {}); } et(t, [[-2.6, IG + 9.6, 5], [2.6, IG + 9.4, 5], [-2.6, IG + 4, 5], [2.6, IG + 4, 5]], c && s < .2); qz(u, 14, { arrive: n => t > arr[n] - .16 ? elan(inv(t, arr[n] - .16, arr[n])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~The zero-dollar setup|~to blow up|~in twenty twenty-seven.', 2: "Your studio?|It's already|in your hand.", 3: '~Steve Lacy|made “Dark Red”|on an iPhone.|He was eighteen|when it dropped.', 4: 'The app?|GarageBand. Free.|The mic?|He sang right|into the phone.', 5: 'The booth?|Your closet.|The coats|kill the echo.', 6: 'The video crew?|You, three times.|stalak dot app|cuts it|on the beat.', 7: '~But Puddle|goes:|~“Nah,|I need the|two-thousand-dollar|mic first.”', 8: 'Dark Red?|~On a PHONE?|Over two BILLION|streams.', 9: 'And he made|a beat for|~Kendrick Lamar.|Same way.|~On his phone!', 10: "So what's|your excuse?|Four percent|battery?", 11: "Plug it in.|'Cause you're|holding…" },
    ['studio?', 'hand.', 'Red”', 'iPhone.', 'eighteen', 'app?', 'GarageBand.', 'mic?', 'phone.', 'booth?', 'closet.', 'coats', 'echo.', 'crew?', 'three', 'times.', 'stalak.app', 'beat.', 'goes:', 'two-thousand-dollar', 'Red?', 'BILLION', 'beat', 'Same', 'way.', 'excuse?', 'percent', 'Plug', 'in.', 'holding…']);
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('THE $0 SETUP TO BLOW UP IN 2027', inv(t, TP[1] + .05, TP[1] + .3) * (1 - inv(t, T6[0] - .2, T6[0] - .02))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[6] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
