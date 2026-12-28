// Vidéo « The $0 setup to blow up in 2027 », version 3 (28/12/2026) : le titre arrive un mot à la fois, le setup est donné en 4 étapes, aucune source à l'écran (elles sont dans la légende).
// La voix commande tout : temps-p.json donne le début de chaque mot. Un seul fil : le ticket à $0 et sa ligne cachée, découverte à la fin.
import { creerOutils, W, H, C, V, rng, O, suite, applique, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargePhotos } from './photos.js';
import { put, toon } from '../../tools/mascotte3d/decors.js';
import * as THREE from 'three';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-ticket.js';

export { W, H };
export const IPS = 30, IMAGES = 1247, BATTEMENTS = 108;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 9, mot: 'beat.' } }), { sc, font, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, enMain, lampe, pt, p } = se;
  const PH = await chargePhotos(base, ['steve-lacy', 'kendrick-lamar']);
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne'), MN = sol('montagne:nuit'), RM = sol('rue:matin');
  const tel = (tx, k = {}) => devant(U.telGlace(tx, k));
  const C_STEVE = 'Photo: Moyopoyo, CC BY-SA 4.0', C_KEN = 'Photo: Kenny Sun, CC BY 2.0';
  const fixe = v => cles(0, {}, [[0, v]]); // une caméra qui ne bouge pas : c'est l'objet qui grossit
  // Une ligne du ticket claque sur l'image : « APP  $0 ».
  const ligne = (g, a, b = '$0', coul) => { const q = devant(calme(U.bande(a, b, coul))); g.add(q); return (t, t0, { Y = 350, larg = 880, t1 = 1e9, D = 12.5 } = {}) => { const f = entree(inv(t, t1, t1 + .14)); q.visible = t > t0 - .1 && f < 1; if (q.visible) surEcran(q, 540, Y - 600 * f, D, larg / q.w * tape(t, t0, .1, 1.28), { rz: -.025 + .01 * Math.sin(t * 5), ry: .06 * Math.sin(t * 2.4), rx: -.05 }); }; };
  // Une vraie photo posée sur l'image : (t, { X, Y, larg, D, rz }). masque : la pastille « ? » sur le visage, 1 en place, 0 partie.
  const photo = (g, qui, { visage } = {}) => {
    const q = calme(PH[qui]()); g.add(q); let pa = null;
    if (visage) { pa = devant(new THREE.Group()); const [x, y] = q.place(visage[0], visage[1]), d = put(pa, new THREE.CircleGeometry(1, 48), toon(0xffd23f, 0xffb01c), [0, 0, 0], { piece: 'pastille', ombre: false }); d.userData.perso = true; d.userData.fin = 1.5; const m = devant(calme(relief('?', { teinte: 'rouge', fin: 1.4, prof: .12 }))); m.scale.setScalar(1.35); m.position.set(0, 0, .12); pa.add(m); calme(pa); q.add(pa); pa.userData = { x, y, r: visage[2] / 1588 }; }
    return (t, { X = 540, Y = 960, larg = 900, D = 13, rz = 0, ry = 0, masque = 1, vu = true } = {}) => { q.visible = vu; if (!vu) return q; surEcran(q, X, Y, D, larg, { rz: rz + .008 * Math.sin(t * 3.1), ry: ry + .03 * Math.sin(t * 1.9) }); if (pa) { const { x, y, r } = pa.userData, e = 1 - masque; pa.visible = masque > .02; pa.position.set(x + .5 * e, y + .9 * e - 1.2 * e * e, .06 + .1 * e); pa.rotation.z = .08 * Math.sin(t * 5) - 3 * e; pa.scale.setScalar(r * (1 + .05 * pouls(t))); } return q; };
  };
  const VISAGE = [672, 440, 372];
  // Une grosse croix rouge claque sur ce qui est faux.
  const croix = g => { const m = devant(calme(relief('X', { teinte: 'rouge', fin: 1.8, prof: .3 }))); g.add(m); return (t, t0, { X = 540, Y = 900, h = 700, D = 11 } = {}) => { m.visible = t > t0 - .1; if (m.visible) surEcran(m, X, Y, D, h * tape(t, t0, .1, 1.9), { rz: .06 * Math.sin(t * 6), ry: .08 * Math.sin(t * 3) }); }; };

  // La caisse et la photo de l'enquête reviennent dans plusieurs scènes : on les repose en entier à chaque image.
  const CA = U.caisse(font), ca = (g, { x: X = 0, y = 0, z = 0, ry = 0, s = 1 }, { ouvre = 0, appuie = 0, saute = 0, rz = 0, ecran = '$0', coul } = {}) => { if (CA.parent !== g) g.add(CA); CA.visible = true; CA.position.set(X, y, z); CA.rotation.set(0, ry, 0); CA.scale.setScalar(s); return CA.ouvre(ouvre).appuie(appuie).saute(saute, rz).montre(ecran, coul); };
  const BRAS = { doigt: { right: [2.5, .4, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2] }, croises: { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75] }, ouverts: { right: [1.5, .7, .2, 0, .1], left: [1.5, .7, .2, 0, .1] } };

  /* ---------- 1. La question en énorme ; la mascotte claque la touche « $0 » ---------- */
  // Un mot à la fois : il tombe en énorme au milieu, puis file à sa place dès que le suivant arrive. L'image 0 n'a aucun titre, la dernière non plus : la boucle ne se voit pas.
  const QUESTION = [['THE', 'blanc', 196, 222, 240], ['$0', 'jaune', 445, 222, 226], ['SETUP', 'blanc', 795, 222, 410], ['TO', 'blanc', 205, 404, 190], ['BLOW', 'jaune', 505, 404, 370], ['UP', 'jaune', 830, 404, 230], ['IN', 'blanc', 330, 580, 170], ['2027', 'jaune', 635, 580, 400]], T1 = [.12, w(1, 1) + .1, w(1, 2), w(1, 3), w(1, 4), w(1, 5), w(1, 6), w(1, 7) + .06];
  const GROS = { 1: [640, 620], 4: [900, 690], 7: [960, 760] }; // les mots forts passent d'abord en plein milieu : largeur, hauteur
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Y, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = i === 7 ? T1[7] + .42 : T1[i + 1] - .1, z = b ? doux(inv(t, part, part + .16)) : 1, [L0, Y0] = b ?? [L, Y]; surEcran(m, lerp(540, X, z), lerp(Y0, Y, z), lerp(11, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const S1 = { x: -3.0, z: 1.0, s: .86, sol: IG, ry: .3 }, H1 = { x: 3.0, y: IG, z: .3, s: .98, ry: -.2 }, CA1 = pt([-.6, IG + 5.4, 0], 104, 1090, { az: .16, el: .03, roulis: -.02 }), t$ = w(1, 1) + .1;
  const HAUT = { left: [2.35, .7, .2, 0, .1], right: [.7, .3, 1.4, 0, .2], turn: .2, nod: -.06 }, BAS = { left: [1.0, 1.35, -.1, 0, .1], right: [.7, .3, 1.4, 0, .2], turn: .25, nod: .1, lean: -.08 };
  const caisse1 = (g, t) => { const v = Math.max(0, t - t$), k = t > t$ - .02 ? 1 : 0; return ca(g, H1, { appuie: k * (v < .3 ? 1 : Math.max(0, 1 - (v - .3) * 6)), ouvre: k * elan(inv(v, .02, .2)) * .8, saute: k * .35 * Math.abs(Math.sin(v * 16)) * Math.exp(-v * 7), rz: k * .05 * Math.sin(v * 30) * Math.exp(-v * 6), ecran: '$0' }); };
  const pluie = (g, n = 20) => { const l = Array.from({ length: n }, () => { const c = devant(calme(O.piece(font, { r: .8, dos: true }))); g.add(c); return c; }); return (t, t0, X, Y) => l.forEach((c, i) => { const h = rng(i * 11 + 3), a = -Math.PI / 2 + (h() - .5) * 2.5, v = 900 + 900 * h(), u = t - t0 - .12 * h(); c.visible = u > 0 && u < 1.1; if (c.visible) surEcran(c, X + Math.cos(a) * v * u, Y + Math.sin(a) * v * u + 1500 * u * u, 10.4 + h(), 70 + 60 * h(), { ry: t * (5 + 5 * h()) + i, rz: h() - .5 }); }); };
  plan('iglooStudio', 0, TP[1], g => {
    const mots = motParMot(g), et = etoiles(g, 6, .9), pi = pluie(g), pf = bouffee(g, 18), [, tD, tS, , tB, tU, , tA] = T1; lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    const c = ([x0, y0, k, Y, o]) => pt([x0, IG + y0, 0], k, Y, o);
    return t => { const gonfle = inv(t, tB - .1, tU), saute = t > tU; return { vide: true, calque: voile(.5, 860), m: { ...S1, z: 1.0 }, vue: cles(t, {}, [[0, CA1], [0, c([-.9, 5.4, 112, 1090, { az: .12, el: .03, roulis: -.03 }]), tD - .02], [tD, c([.6, 4.6, 84, 1240, { az: -.06, el: .05, roulis: .02 }])], [tD, c([.4, 4.6, 78, 1240, { az: 0, el: .05, roulis: 0 }]), tB - .12 - tD], [tB - .1, c([2.6, 4.2, 108, 1300, { az: -.3, el: .06, roulis: .03 }])], [tB - .1, c([2.8, 4.2, 124, 1310, { az: -.22, el: .05, roulis: .01 }]), tU - tB + .08], [tU, c([0, 4.6, 74, 1260, { az: .1, el: .06, roulis: -.03 }])], [tU, c([0, 4.6, 86, 1270, { az: -.04, el: .05, roulis: 0 }]), TP[1] - tU]]),
      secousse: gonfle > 0 && !saute ? [16 * gonfle * Math.sin(t * 83), 16 * gonfle * Math.cos(t * 71)] : secousses(t, [tD, 70], [tS, 26], [tU, 90], [tA, 60]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', HAUT]], p(tD - .09, BAS, .09), p(tB - .12, { left: [2.3, -.1, .7, 0, .4], right: [2.3, -.1, .7, 0, .4], nod: .1, turn: .3, lean: -.1 }, .1), p(tU - .02, { left: [2.6, .5, .3, 0, .1], right: [2.6, .5, .3, 0, .1], nod: -.14 }, .1)])); m.sway(t + 22, 2); mine(m, gonfle > 0 && !saute ? 'panique' : 'crie', t); },
      avant: () => { const v = Math.max(0, t - tD), a = t > tD - .02 ? 1 : 0, vu = Math.max(0, t - tU), e = 1 + .22 * gonfle * (saute ? Math.exp(-vu * 8) : 1);
        ca(g, { ...H1, s: H1.s * e, y: IG + (saute ? 2.6 * Math.sin(Math.PI * Math.min(1, vu / .42)) : 0) }, { appuie: a * (v < .3 ? 1 : Math.max(0, 1 - (v - .3) * 6)), ouvre: Math.max(a * elan(inv(v, .02, .2)) * .8 * (1 - inv(t, tB - .2, tB - .1)), saute ? elan(inv(vu, 0, .12)) : 0), saute: a * .35 * Math.abs(Math.sin(v * 16)) * Math.exp(-v * 7), rz: gonfle > 0 && !saute ? .07 * gonfle * Math.sin(t * 60) : .14 * Math.sin(vu * 20) * Math.exp(-vu * 5) * (saute ? 1 : 0), ecran: '$0' });
        mots(t); pi(t, tU, 800, 1180); pf(t, tU, [2.6, IG + 3.6, 2.6], 1.2, .5); et(t, [[.6, IG + 6.6, 3.4], [5.9, IG + 6.9, 3.4], [.4, IG + 2.6, 4], [6.1, IG + 3, 4]], t > tD + .05 && t < tB - .1 || t > tA); }, dessus: () => { flash(t, tD, .55, .07); flash(t, tU, .85, .1); } }; };
  });

  /* ---------- 2. Attention : une chose de cette liste va te coûter ---------- */
  const T2B = w(2, 2) - .06, LISTE = [['PHONE', '$0', '#1f6fd6'], ['APP', '$0', '#1f6fd6'], ['VIDEO', '$0', '#1f6fd6'], ['POST', '$$$', '#e0202f']];
  plan('banquise:libre', TP[1], T2B, g => {
    const n = titre(g, 'BUT…', 'rouge'); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .14, m: { x: 0, z: 1, s: .95, sol: BL }, secousse: secousses(t, [TP[1] + .06, 34]), vue: cles(t, {}, [[TP[1], pt([0, BL + 6.6, 0], 104, 1010, { az: .06 })], [TP[1], pt([0, BL + 6.7, 0], 118, 1020, { az: -.03 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .4, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], tilt: .1, nod: .06 }]]])); m.arms[-1].sh.rotation.z += .12 * Math.sin(t * 22); mine(m, 'malicieux', t); }, avant: () => n(t, TP[1] + .08, { Y: 330, larg: 620 }) });
  });
  plan('iglooStudio', T2B, TP[2], g => {
    const tk = devant(calme(K.ticketCache(font, LISTE))), n = nom(g, ['ONE', 'THING'], ['jaune', 'blanc'], 900), tC = w(2, 9); g.add(tk); lampe(g);
    return t => { const z = doux(inv(t, w(2, 6), tC)), kk = lerp(118, 152, z); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), vignette: .12, secousse: secousses(t, [w(2, 2), 30], [w(2, 3), 22], [tC, 52]), vue: fixe(pt([0, IG + 5, 0], 80, 1000)),
      avant: () => { tk.roule(lerp(.1, 1, sortie(inv(t, T2B, w(2, 4))))); const f = t > tC ? .5 + .5 * Math.sin((t - tC) * 20) : 0; tk.allume(t > tC ? .55 + .45 * f : .5 * Math.max(0, Math.sin(t * 9)) * z); tk.tremble(t, z + (t > tC ? 1 : 0)); surEcran(tk, 540, lerp(560, 1010 + tk.y * kk, z), 12.4, kk * (1 + .05 * Math.exp(-Math.max(0, t - tC) * 9) * (t > tC ? 1 : 0)), { rz: .02 * Math.sin(t * 4), rx: -.04 }); n(t, [w(2, 2), w(2, 3)], 330, 11.6, w(2, 6) + .1); } }; };
  });

  /* ---------- 3. Ce gamin, sans studio, sans ordinateur, sans micro : deux milliards d'écoutes ---------- */
  const RIEN = [w(3, 4), w(3, 6), w(3, 8)].map(v => v - .05), T3B = w(3, 10) - .05;
  plan('montagne', TP[2], RIEN[0], g => {
    const f = photo(g, 'steve-lacy', { visage: VISAGE }), n = nom(g, ['WHO', 'IS', 'THIS?'], ['blanc', 'blanc', 'jaune'], 940); lampe(g);
    return t => { const u = sortie(inv(t, TP[2] - .04, TP[2] + .16)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .12, secousse: secousses(t, [TP[2] + .1, 40]), vue: fixe(pt([0, MG + 5, 0], 80, 1000)), avant: () => { f(t, { Y: lerp(2300, 1010, u), larg: 1060 * (1 + .07 * inv(t, TP[2], RIEN[0])), D: 14 }); n(t, [TP[2] + .06, TP[2] + .12, TP[2] + .18], 330, 12); }, dessus: () => source(C_STEVE, 1512) }; };
  });
  const COULEURS = [['#8a4dff', '#6a2fe0'], ['#19b5c9', '#1290a5'], ['#ff5c8a', '#e23a6c']], OBJETS = [() => [B.boutique(font, { texte: 'STUDIO' }), 50, 1190, 0], () => [K.portable(), 118, 1080, -.35], () => [U.microOr(1), 150, 790, .3]];
  RIEN.forEach((de, i) => plan('montagne', de, RIEN[i + 1] ?? T3B, g => {
    const [q, k, Y, ry] = OBJETS[i](), cr = croix(g), f = photo(g, 'steve-lacy', { visage: VISAGE }), n = titre(g, ['NO STUDIO', 'NO LAPTOP', 'NO MIC'][i], 'blanc'), tX = w(3, 5 + 2 * i) + .06; devant(calme(q)); g.add(q); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, ...COULEURS[i], 540, 900), vignette: .12, secousse: secousses(t, [de + .04, 20], [tX, 50]), vue: fixe(pt([0, MG + 5, 0], 80, 1000)),
      avant: () => { const v = Math.max(0, t - tX), s = elan(inv(t, de - .02, de + .16)); surEcran(q, 540, Y, 15, k * lerp(.55, 1, s) * (1 - .08 * Math.exp(-v * 9) * (t > tX ? 1 : 0)), { ry: ry + .16 * Math.sin(t * 3), rx: i === 1 ? .12 : 0, rz: t > tX ? .05 * Math.sin(v * 30) * Math.exp(-v * 7) : 0 }); cr(t, tX, { Y: [960, 900, 960][i], h: 500, D: 12 }); f(t, { X: 850, Y: 1290, larg: 430, D: 11, rz: -.05 }); n(t, de + .06, { Y: 345, larg: [900, 900, 700][i] }); }, dessus: () => source(C_STEVE, 1512) });
  }));
  plan('montagne:nuit', T3B, TP[3], g => {
    const af = affiche(g, '0,000,000,000', 'STREAMS'), f = photo(g, 'steve-lacy', { visage: VISAGE }), t2 = w(3, 14), tB = w(3, 15), tS = w(3, 16), et = etoiles(g, 9, 1), pi = Array.from({ length: 22 }, () => { const c = devant(calme(O.piece(font, { r: .8, dos: true }))); g.add(c); return c; }); lampe(g, 60, 0xffe0c0, [0, 11, 13]);
    return t => { const n = 2e9 * sortie(inv(t, T3B, tB + .06)) ** 1.6, av = t < tB; return { vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 900), vignette: .14, secousse: av ? [6 * Math.sin(t * 71), 6 * Math.cos(t * 63)] : secousses(t, [tB, 80], [tS, 30]), vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { af(t, n, { Y: 330, larg: 1000, t0: T3B + .04, tl: tS, sous: 1.05, coups: [t2, tB] }); f(t, { Y: 1090, larg: lerp(760, 900, sortie(inv(t, T3B, tB))) * (1 + .03 * pouls(t) + (av ? 0 : .12 * Math.exp(-(t - tB) * 8))), D: 13.6 });
        pi.forEach((c, i) => { const h = rng(i * 7 + 5), a = tB - .1 + h() * .7, u = (t - a) / 1.0, s = i % 2 ? 1 : -1; c.visible = u > 0 && u < 1; if (c.visible) surEcran(c, 540 + s * (250 + 260 * h()), 480 + 1500 * u * u, 11 + h(), 62 + 20 * h(), { ry: t * (4 + 4 * h()) + i, rz: .3 * s }); }); et(t, [[-3.4, MN + 9, 4], [3.4, MN + 9, 4], [-3.6, MN + 3, 4], [3.6, MN + 3, 4]], !av); }, dessus: () => { flash(t, tB, .6, .08); source('“Dark Red” on Spotify · ' + C_STEVE, 1512); } }; };
  });

  /* ---------- 4. Il a enregistré sur quoi ? Un énorme téléphone tombe sur le comptoir ---------- */
  const dr = U.ecranMicro();
  plan('iglooStudio', TP[3], TP[4], g => {
    const co = U.comptoir({ w: 8.6, h: 3.2 }), ph = tel(dr), tT = w(4, 6), n1 = nom(g, ['ON', 'WHAT?!'], ['blanc', 'jaune'], 800), n2 = titre(g, 'THIS!', 'rouge'), et = etoiles(g, 8, .9), pf = bouffee(g, 18), om = put(g, new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x0a1a3a, transparent: true, opacity: .4, depthWrite: false }), [0, 0, 0], { trait: false, ombre: false }); om.rotation.x = -Math.PI / 2; g.add(co, ph); co.position.set(.6, IG, .2); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const ch = inv(t, tT - .3, tT), v = Math.max(0, t - tT), y = lerp(20, 7.9, ch * ch), bas = Math.max(4.55, 7.9 - 26 * v * v), at = inv(t, TP[3], tT); return { vide: true, calque: voile(.5, 800), m: { x: -3.9, z: 1.8, s: .8, sol: IG, ry: .4 }, secousse: t < tT ? [3 * at * Math.sin(t * 60), 3 * at * Math.cos(t * 53)] : secousses(t, [tT, 90]), vue: cles(t, {}, [[TP[3], pt([0, IG + 5.2, 0], 76, 1060, { az: -.08, el: .05 })], [tT - .1, pt([0, IG + 5.2, 0], 86, 1060, { az: .02, el: .05 }), 1.2], [tT, pt([.2, IG + 5.2, 0], 90, 1030, { az: .04, el: .04 }), .35, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.5, .7, .2, 0, .1], left: [1.5, .7, .2, 0, .1], turn: .2 }]], p(w(4, 4), { right: [.95, -.15, -1.3, 0, .35], left: [1.9, .8, .2, 0, .1], nod: -.2, turn: .25 }, .2), p(tT + .02, { right: [2.5, .3, .3, 0, .1], left: [2.5, .3, .3, 0, .1], nod: -.05, turn: .25 }, .1)])); mine(m, t < tT ? 'parle' : 'surpris', t); },
      avant: () => { co.casse(t - tT); dr.peint(t); ph.position.set(.6, IG + (t < tT ? y : bas), .9); ph.rotation.set(0, -.12, t < tT ? .12 * (1 - ch) : .05 * Math.sin(v * 26) * Math.exp(-v * 5)); ph.scale.setScalar(1.0); ph.visible = ch > .02; const e = lerp(1.2, 4.2, at); om.visible = t < tT; om.position.set(.6, IG + 3.32, .6); om.scale.set(e, e * .5, 1); n1(t, [TP[3] + .06, TP[3] + .16], 366, 12.6, tT - .16); n2(t, tT, { Y: 360, larg: 600, D: 12.4 }); pf(t, tT, [.6, IG + 2.4, 3.4], 1.15, .45); et(t, [[-2.6, IG + 9, 4], [4.2, IG + 8.6, 4], [4.4, IG + 3, 4]], t > tT + .05); }, dessus: () => flash(t, tT, .5, .07) }; };
  });

  /* ---------- 5. C'est Steve Lacy, et il a chanté direct dedans ---------- */
  const T5B = w(5, 3) - .06;
  plan('montagne:nuit', TP[4], T5B, g => {
    const f = photo(g, 'steve-lacy', { visage: VISAGE }), n = nom(g, ['STEVE', 'LACY'], ['blanc', 'jaune'], 940), tN = w(5, 1), et = etoiles(g, 8, 1); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1fae5c', '#14823f', 540, 900), vignette: .12, secousse: secousses(t, [tN, 50], [w(5, 2), 34]), vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { f(t, { Y: 1010, larg: 1080 * (1 + .08 * inv(t, TP[4], T5B) + (t > tN ? .08 * Math.exp(-(t - tN) * 9) : 0)), D: 14, masque: 1 - inv(t, tN - .08, tN + .34) }); n(t, [tN, w(5, 2)], 326, 12); et(t, [[-3.6, MN + 8, 4], [3.6, MN + 8, 4], [-3.6, MN + 3, 4], [3.6, MN + 3, 4]], t > tN); }, dessus: () => { flash(t, tN, .5, .07); source(C_STEVE, 1512); } });
  });
  plan('montagne:nuit', T5B, TP[5], g => {
    const f = photo(g, 'steve-lacy'), ph = tel(dr), li = ligne(g, 'MIC'), no = Array.from({ length: 9 }, () => { const b = devant(calme(O.bouleNote(.8))); g.add(b); return b; }); calme(ph); g.add(ph); lampe(g);
    return t => { const u = elan(inv(t, T5B, T5B + .22)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), vignette: .12, secousse: secousses(t, [T5B + .1, 26], [w(5, 5), 24]), vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { dr.peint(t, 1.3); f(t, { X: 330, Y: 1020, larg: 840, D: 14, ry: .12 }); surEcran(ph, lerp(1500, 800, u), 1040, 12.6, 92 * (1 + .05 * pouls(t)), { rz: -.08 + .02 * Math.sin(t * 9), ry: -.3 }); li(t, T5B + .12, { Y: 372, larg: 780 }); no.forEach((b, i) => { const h = rng(i * 13 + 2), v = ((t - T5B) * 1.3 + i / 9) % 1; b.visible = t > T5B + .1 && v > .1 && v < .9; if (b.visible) surEcran(b, lerp(430, 760, v) + 40 * Math.sin(v * 7 + i), 830 + 260 * h() - 160 * Math.sin(v * Math.PI), 11.8, 52 * Math.sin(v * Math.PI) ** .5, { rz: .4 * Math.sin(v * 7 + i) }); }); }, dessus: () => source('Guitar: small adapter · ' + C_STEVE, 1512) }; };
  });

  /* ---------- 6. Il a payé une appli de fou, non ? Même pas : GarageBand ---------- */
  const T6B = w(6, 9) - .06, cher = K.ecranCher();
  plan('banquise:libre', TP[5], T6B, g => {
    const ph = tel(cher, { coque: 0xffc93a }), cr = croix(g), n1 = titre(g, 'HE PAID?', 'jaune'), n2 = titre(g, 'NOPE!', 'rouge'), tN = w(6, 8), pi = Array.from({ length: 12 }, () => { const c = devant(calme(O.piece(font, { r: .8, dos: true }))); g.add(c); return c; }); g.add(ph); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: t < tN ? rayons(t, '#8a4dff', '#5b1fb8', 540, 900) : rayons(t, '#ff4a57', '#c8172a', 540, 900), vignette: .12, secousse: secousses(t, [TP[5] + .06, 22], [w(6, 5), 24], [tN, 74]), vue: cles(t, {}, [[TP[5], pt([.2, BL + 5, 0], 84, 1040, { az: .08 })], [TP[5], pt([.2, BL + 5, 0], 98, 1040, { az: -.03 }), 1.9]]),
      avant: () => { joue(g, LP, { x: -2.9, y: BL, z: 1.6, s: .86, ry: .45 }, suite(t, [[-9, ['repos', { right: [1.1, .8, .2, 0, .4], left: [1.9, .9, .2, 0, .1, 1], turn: .15 }]], p(w(6, 5), { right: [2.3, .5, .2, 0, .1], left: [2.3, .5, .2, 0, .1], nod: -.1 }, .16), p(tN, { right: [1.4, .9, .3, 0, .9], left: [1.4, .9, .3, 0, .9] }, .1)]), t < w(6, 5) ? 'cool' : t < tN ? 'surpris' : 'panique', t < tN ? .7 * Math.abs(Math.sin(t * 15)) : .8, 0);
        ph.position.set(2.1, BL + 5 + .15 * Math.sin(t * 4), .6); ph.rotation.set(0, -.25 + .06 * Math.sin(t * 3), .05); ph.scale.setScalar(.98); n1(t, TP[5] + .1, { Y: 350, larg: 800, t1: tN - .16 }); n2(t, tN, { Y: 360, larg: 640 }); cr(t, tN, { X: 720, Y: 1010, h: 720, D: 11.5 }); pi.forEach((c, i) => { const h = rng(i * 5 + 3), u = ((t - TP[5]) * .8 + i / 12) % 1; c.visible = t < tN && t > w(6, 2) && u > .05 && u < .95; if (c.visible) surEcran(c, 520 + 520 * h() + 30 * Math.sin(u * 9), 460 + 1100 * u, 11 + h(), 46 * Math.sin(u * Math.PI) ** .4, { ry: t * 6 + i, rz: .2 }); }); }, dessus: () => { flash(t, tN, .4, .06); source('example', 1512, t < tN ? 1 : 0); } });
  });
  plan('montagne', T6B, TP[6], g => {
    const tx = U.ecranPistes(), ph = tel(tx, { coque: 0x14161f }), li = ligne(g, 'APP'), n = titre(g, 'GARAGEBAND', 'blanc'), tF = w(6, 10), et = etoiles(g, 8, .9); g.add(ph); lampe(g);
    return t => { const u = elan(inv(t, T6B - .05, T6B + .2)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff9500', '#ff7a1a', 540, 900), vignette: .12, secousse: secousses(t, [w(6, 9), 28], [tF, 46]), vue: cles(t, {}, [[T6B, pt([0, MG + 5, 0], 90, 960, { az: .1 })], [T6B, pt([0, MG + 5, 0], 102, 960, { az: -.04 }), 1.3]]),
      avant: () => { tx.peint(t, Math.min(6, Math.max(0, (t - T6B) * 8))); ph.position.set(0, MG + 4.5, 0); ph.rotation.set(0, 1.4 * (1 - u) + .1 * Math.sin(t * 3), .04 * Math.sin(t * 2.6)); ph.scale.setScalar(.98 * (.6 + .4 * u) * (1 + .04 * pouls(t))); n(t, w(6, 9), { Y: 350, larg: 920, t1: tF - .16 }); li(t, tF, { Y: 372, larg: 820 }); et(t, [[-3.6, MG + 9, 4], [3.6, MG + 9, 4], [-3.6, MG + 2, 4], [3.6, MG + 2, 4]], t > tF); }, dessus: () => source('GarageBand: iPhone, iPad and Mac', 1512) }; };
  });

  /* ---------- 7. Un beat fait au téléphone, face aux pros ? Va dire ça à Kendrick ---------- */
  const T7B = w(7, 10) - .06, T7C = w(7, 14) - .05, pist = U.ecranPistes('MY BEAT');
  plan('banquise:libre', TP[6], T7B, g => {
    const ph = tel(pist, { coque: 0x14161f }), pr = titre(g, 'PROS', 'jaune', { graine: 5, fin: 2 }), tP = w(7, 9), pf = bouffee(g, 16), n0 = titre(g, 'OKAY, BUT…', 'blanc'), n = titre(g, 'A PHONE BEAT?', 'jaune'); g.add(ph); lampe(g);
    return t => { const z = doux(inv(t, w(7, 1) - .1, w(7, 3))), ch = inv(t, tP - .24, tP), v = Math.max(0, t - tP); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), vignette: .12, secousse: secousses(t, [TP[6] + .05, 20], [w(7, 3), 20], [tP, 84]), vue: cles(t, {}, [[TP[6], pt([-1.6, BL + 6.0, 0], 128, 980, { az: .08 })], [w(7, 1) - .1, pt([0, BL + 5, 0], 88, 1040, { az: 0 }), .5]]),
      avant: () => { pist.peint(t, 6); joue(g, LP, { x: -2.4, y: BL, z: 1.4, s: .9, ry: .3 }, suite(t, [[-9, ['repos', { ...BRAS.croises, tilt: .1, nod: .05 }]], p(w(7, 3) - .06, { right: BRAS.croises.right, left: [1.4, .7, .4, 0, .1, 1], turn: .25, tilt: -.1 }, .16), p(tP + .02, { right: [1.4, .9, .3, 0, .9], left: [1.4, .9, .3, 0, .9] }, .1)]), t < tP ? 'cool' : 'surpris', .6 * Math.abs(Math.sin(t * 15)), 0);
        const e = t > tP ? Math.min(1, v * 14) : 0; ph.position.set(2.3, BL + lerp(2.35, .5, e), 1.4); ph.rotation.set(0, -.3, .06 * Math.sin(t * 9) * (1 - e)); ph.scale.set(.5 * (1 + .5 * e), .5 * (1 - .8 * e), .5); ph.visible = z > .2; n0(t, TP[6] + .06, { Y: 340, larg: 820, t1: w(7, 3) - .2 }); n(t, w(7, 3), { Y: 340, larg: 940, t1: tP - .2 }); const m = pr(t, tP, { X: 720, Y: 1130, larg: 640, D: 21, k0: 1 }); if (m.visible || ch > 0) { m.visible = ch > 0; surEcran(m, 730, lerp(-300, 1290, ch * ch), 21, 640 / m.larg, { rz: t > tP ? .04 * Math.sin(v * 30) * Math.exp(-v * 6) : .06 }); } pf(t, tP, [2.3, BL + .8, 3.6], 1.5, .45); } }; };
  });
  plan('montagne:nuit', T7B, T7C, g => {
    const f = photo(g, 'kendrick-lamar'), n0 = titre(g, 'TELL THAT TO', 'blanc'), n = titre(g, 'KENDRICK', 'jaune'), tK = w(7, 13), et = etoiles(g, 9, 1); lampe(g);
    return t => { const u = sortie(inv(t, T7B, T7B + .24)), av = t < tK; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .16, secousse: av ? [5 * Math.sin(t * 66), 5 * Math.cos(t * 59)] : secousses(t, [tK, 80]), vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { f(t, { Y: lerp(2500, 1215, u), larg: 850 * (1 + .1 * inv(t, T7B, T7C) + (av ? 0 : .1 * Math.exp(-(t - tK) * 8))), D: 14 }); n0(t, w(7, 10), { Y: 350, larg: 860, D: 12, t1: tK - .18 }); n(t, tK, { Y: 350, larg: 900, D: 12 }); et(t, [[-3.8, MN + 8, 4], [3.8, MN + 8, 4], [-3.8, MN + 3, 4], [3.8, MN + 3, 4]], !av); }, dessus: () => { flash(t, tK, .55, .07); source(C_KEN, 1512); } }; };
  });
  plan('montagne:nuit', T7C, TP[7], g => {
    const f = photo(g, 'kendrick-lamar'), ph = tel(pist, { coque: 0x14161f }), n = nom(g, ['ON HIS', 'ALBUM'], ['blanc', 'jaune'], 940), tA = w(7, 19); calme(ph); g.add(ph); lampe(g);
    return t => { const u = elan(inv(t, T7C, T7C + .22)), z = t > tA ? Math.exp(-(t - tA) * 8) : 0; return { vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 900), vignette: .16, secousse: secousses(t, [T7C + .1, 24], [w(7, 16), 22], [tA, 56]), vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { pist.peint(t, 6); f(t, { X: 340, Y: 1330, larg: 1010 * (1 + .05 * inv(t, T7C, TP[7])), D: 14, ry: .1 }); surEcran(ph, lerp(1500, 810, u), 990, 12.6, 88 * (1 + .05 * pouls(t) + .12 * z), { rz: .07, ry: -.28 }); n(t, [w(7, 17), tA], 345, 12); }, dessus: () => { flash(t, tA, .5, .07); source('“PRIDE.”, 2017 · ' + C_KEN, 1512); } }; };
  });

  /* ---------- 8. Alors pourquoi ça ne marche pas pour toi ? Personne n'a vu ton son ---------- */
  const T8B = w(8, 7) - .06;
  plan('banquise:libre', TP[7], T8B, g => {
    const n = nom(g, ['WHY', 'NOT', 'YOU?'], ['blanc', 'blanc', 'jaune'], 960), tY = w(8, 6), gant = devant(calme(relief('YOU', { teinte: 'jaune' }))); gant.visible = false; lampe(g);
    return t => { const z = entree(inv(t, tY - .16, tY)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), vignette: .14, m: { x: 0, z: 1, s: .95, sol: BL, ry: 0 }, secousse: secousses(t, [w(8, 1), 16], [tY, 66]), vue: cles(t, {}, [[TP[7], pt([0, BL + 5.4, 0], 88, 1040, { az: .12 })], [TP[7], pt([0, BL + 5.6, 0], 98, 1040, { az: .02 }), tY - TP[7] - .16], [tY - .14, pt([0, BL + 6.6, 0], 146, 1010, { az: 0 }), .16, entree]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.ouverts, tilt: .12 }]], p(w(8, 2), { ...BRAS.ouverts, tilt: -.12, nod: .04 }, .2), p(tY - .14, { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08, lean: 0 }, .14)])); m.sway(t + 22, 1.5 * (1 - z)); mine(m, t < tY ? 'parle' : 'crie', t); }, avant: () => n(t, [TP[7] + .05, w(8, 2), tY], 330, 12) }; };
  });
  plan('montagne:nuit', T8B, TP[8], g => {
    const so = U.ecranTitre([['YOUR SONG', 610, '#fff', 92], ['FINAL MIX', 720, '#ffb0b6', 60]]), ph = tel(so, { coque: 0x14161f }), af = affiche(g, '0', 'VIEWS', 'rouge'), li = ligne(g, 'YOUR SONG', 'DONE'), tS = w(8, 12), et = etoiles(g, 6, .9); g.add(ph); lampe(g, 60, 0xffd0d0, [0, 11, 13]);
    return t => { const z = t > tS; return { vide: true, calque: voile(.6, 900), halo: .7, m: { x: -2.9, z: .4, s: .74, sol: MN, ry: .4 }, secousse: secousses(t, [T8B + .06, 22], [w(8, 11), 18], [tS, 64]), vue: cles(t, {}, [[T8B, pt([0, MN + 5, 0], 82, 1040, { az: .08 })], [T8B, pt([0, MN + 5, 0], 94, 1040, { az: -.03 }), 1.7]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [1.6, .9, .3, 0, .1, 1], turn: .25 }]], p(tS, { ...BRAS.ouverts, turn: .1, tilt: .12 }, .14)])); m.sway(t + 22, 1.4); mine(m, z ? 'triste' : 'parle', t); },
      avant: () => { ph.position.set(1.9, MN + 4.7, 0); ph.rotation.set(0, -.16 + .07 * Math.sin(t * 3), .03 * Math.sin(t * 5)); ph.scale.setScalar(.96 * (z ? 1 - .05 * Math.exp(-(t - tS) * 8) : 1 + .06 * pouls(t))); li(t, T8B + .1, { Y: 372, larg: 860, t1: w(8, 11) - .18 }); af(t, 0, { Y: 350, larg: 205, t0: w(8, 11), tl: tS, sous: .56, coups: [tS] }); et(t, [[-.6, MN + 9, 4], [4.4, MN + 8.8, 4], [4.6, MN + 3, 4]], !z); } }; };
  });

  /* ---------- 9. Filme-toi trois fois ; stalak.app ---------- */
  const T9 = [TP[8], w(9, 1) - .02, w(9, 2) + .02, w(9, 4) - .05], CLAC = 78 * TEMPS;
  se.troisPrises(T9, ['montagne', 'foire', 'banquise:libre']); se.montage(T9[3], TP[9], { clac: CLAC, nom: w(9, 4), neufs: [1.5, 3] });

  /* ---------- 10. Téléphone, appli, vidéo : zéro. Alors, c'est quoi la ligne cachée ? ---------- */
  const T10B = w(10, 6) - .06;
  plan('iglooStudio', TP[9], T10B, g => {
    const L = ['PHONE', 'APP', 'VIDEO'].map(s => ligne(g, s)), tL = [1, 3, 5].map(i => w(10, i)), reste = ligne(g, '? ? ?', '$$$', '#e0202f'), n = titre(g, 'TOTAL SO FAR', 'blanc'); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const d = tL.filter(a => t >= a).at(-1) ?? -9, v = t - d; return { vide: true, calque: rayons(t, '#1fae5c', '#14823f', 540, 900), vignette: .12, m: { ...S1, x: -2.9, s: .74 }, secousse: secousses(t, ...tL.map((a, i) => [a, 34 + 10 * i])), vue: cles(t, {}, [[TP[9], pt([0, IG + 4.5, 0], 76, 1385, { az: .03, el: .05 })], [TP[9], pt([0, IG + 4.5, 0], 82, 1385, { az: -.03, el: .05 }), 3]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', HAUT]], ...tL.flatMap(a => [p(a - .08, BAS, .08), p(a + .22, HAUT, .2)])])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: () => { ca(g, { ...H1, s: .84 }, { appuie: v < .2 ? 1 : 0, ouvre: v < 9 ? elan(inv(v, .02, .16)) * .8 * (1 - inv(v, .3, .5)) : 0, saute: .3 * Math.abs(Math.sin(v * 16)) * Math.exp(-v * 7) * (v < 9 ? 1 : 0), ecran: '$0' }); n(t, TP[9] + .06, { Y: 270, larg: 760 }); L.forEach((l, i) => l(t, tL[i] - .3 * (i === 0 ? 1 : 1), { Y: 446 + 160 * i, larg: 594, D: 12.5 - i * .1 })); reste(t, TP[9] + .04, { Y: 446 + 160 * 3, larg: 594 * (1 + .05 * Math.abs(Math.sin((t - TP[9]) * 6.5))), D: 12.7 }); } }; };
  });
  plan('iglooStudio', T10B, TP[10], g => {
    const tk = devant(calme(K.ticketCache(font, LISTE))), n = nom(g, ['THE', 'ONE', 'THING?'], ['blanc', 'jaune', 'blanc'], 960), tO = w(10, 9); g.add(tk); lampe(g);
    return t => { const z = inv(t, T10B, TP[10]), k = lerp(122, 154, z * z), b = Math.max(0, Math.sin(t * 13)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#2a1650', '#1a0c36', 540, 960), vignette: .5, secousse: [9 * z * Math.sin(t * 73), 9 * z * Math.cos(t * 61)], vue: fixe(pt([0, IG + 5, 0], 80, 1000)), avant: () => { tk.roule(1).allume(.25 + .75 * b); tk.tremble(t, .6 + 2 * z); surEcran(tk, 540, 880 + tk.y * k, 12.4, k, { rz: .015 * Math.sin(t * 4), rx: -.04 }); n(t, [w(10, 8), tO, w(10, 10)], 1240, 11); } }; };
  });

  /* ---------- 11. Appuyer sur POST, quand tu as peur que tout le monde s'en fiche ---------- */
  const T11B = w(11, 2) - .06;
  plan('iglooStudio', TP[10], T11B, g => {
    const tk = devant(calme(K.ticketCache(font, LISTE))), n = nom(g, ['HITTING', 'POST'], ['blanc', 'rouge'], 960), tR = w(11, 0) + .04, tP = w(11, 1), pf = bouffeeD(g, 14); g.add(tk); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 960), vignette: .2, secousse: secousses(t, [tR, 60], [tP, 60]), vue: fixe(pt([0, IG + 5, 0], 80, 1000)), avant: () => { const k = 154 * (1 + .08 * Math.exp(-Math.max(0, t - tP) * 9) * (t > tP ? 1 : 0)); tk.roule(1).allume(1); tk.tremble(t, 1); tk.arrache(inv(t, tR, tR + .42)); surEcran(tk, 540, 880 + tk.y * k, 12.4, k, { rz: .015 * Math.sin(t * 4), rx: -.04 }); n(t, [tR, tP], 1240, 11.6); pf(t, tR, [0, IG + 5, 6], .9, .4); }, dessus: () => flash(t, tR, .6, .08) });
  });
  const post = K.boutonPost(font), leBouton = (g, X, y, z, s, k = 0, ry = 0) => { if (post.parent !== g) g.add(post); post.visible = true; post.position.set(X, y, z); post.rotation.set(0, ry, 0); post.scale.setScalar(s); return post.appuie(k); };
  plan('montagne:nuit', T11B, TP[11], g => {
    const n = nom(g, ['NOBODY', 'CARES?'], ['blanc', 'jaune'], 960); lampe(g, 70, 0xffd9c0, [0, 11, 13]);
    return t => ({ vide: true, seul: true, m: {}, halo: .7, calque: voile(.6, 800), vignette: .4, secousse: secousses(t, [w(11, 4), 20], [w(11, 6), 26]), vue: cles(t, {}, [[T11B, pt([0, MN + 5, 0], 84, 1030, { az: .1, el: .08 })], [T11B, pt([.4, MN + 4.8, 0], 106, 1010, { az: -.04, el: .06 }), 1.8]]),
      avant: () => { const s = Math.sin(t * 41), b = Math.sin(t * 5); joue(g, LP, { x: -2.3, y: MN, z: .4, s: .92, ry: .55, rz: .006 * s }, suite(0, [[-9, ['repos', { right: [.95, .9, .2, 0, .9], left: [1.2 + .09 * b + .03 * s, .5, .9 + .03 * s, 0, .5, 1], turn: .15, nod: .12, tilt: .03 * s }]]]), 'panique', .35 + .3 * Math.abs(Math.sin(t * 13)), 0); leBouton(g, 2.3, MN, 1.4, .74, 0, -.12); n(t, [w(11, 5), w(11, 6)], 330, 12); } });
  });

  /* ---------- 12. Steve Lacy l'a payé. À ton tour. Encore une fois ---------- */
  const T12B = w(12, 4) - .05, T12C = w(12, 6) - .05;
  plan('montagne', TP[11], T12B, g => {
    const f = photo(g, 'steve-lacy'), n = nom(g, ['STEVE', 'LACY'], ['blanc', 'jaune'], 900), tP = w(12, 2), li = ligne(g, 'HITTING POST', 'PAID', '#1f9a4a'); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1fae5c', '#14823f', 540, 900), vignette: .12, secousse: secousses(t, [TP[11] + .06, 26], [tP, 66]), vue: fixe(pt([0, MG + 5, 0], 80, 1000)), avant: () => { f(t, { Y: 1010, larg: 1060 * (1 + .07 * inv(t, TP[11], T12B)), D: 14 }); n(t, [w(12, 0) + .03, w(12, 1)], 340, 12, tP - .16); li(t, tP, { Y: 366, larg: 960 }); }, dessus: () => { flash(t, tP, .4, .06); source(C_STEVE, 1512); } });
  });
  plan('banquise:libre', T12B, T12C, g => {
    const n = nom(g, ['YOUR', 'TURN'], ['blanc', 'jaune'], 900), tT = w(12, 5), et = etoiles(g, 8, .9); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), vignette: .12, secousse: secousses(t, [tT, 70]), vue: cles(t, {}, [[T12B, pt([.2, BL + 5, 0], 92, 1030, { az: -.06, el: .06 })], [T12B, pt([.2, BL + 5, 0], 104, 1030, { az: .03, el: .06 }), .6]]),
      avant: () => { const k = inv(t, tT - .08, tT); joue(g, LP, { x: lerp(-2.4, -1.5, inv(t, T12B, tT)), y: BL + 2.2 * Math.sin(Math.PI * inv(t, T12B, tT + .02)) * .5, z: .8, s: .92, ry: .5 }, suite(t, [[-9, ['repos', { right: [2.4, .4, .3, 0, .1], left: [2.6, .3, .3, 0, .1] }]], p(tT - .1, { right: [2.3, .4, .3, 0, .1], left: [1.15, .6, .9, 0, .1], lean: -.12, turn: .1 }, .1)]), t < tT ? 'surpris' : 'cool', .8, 0); leBouton(g, 2.3, BL, 1.4, .8, k, -.12); n(t, [w(12, 4), tT], 330, 12); et(t, [[-1, BL + 8, 4], [5, BL + 7, 4], [5.2, BL + 3, 4]], t > tT); }, dessus: () => flash(t, tT, .6, .08) });
  });
  plan('iglooStudio', T12C, FIN, g => {
    const tQ = FIN - .5, n = nom(g, ['ONE', 'MORE', 'TIME'], ['blanc', 'jaune', 'blanc'], 940); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN; return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [T12C + .06, 30 * inv(u, 0, -.12)]), vue: cles(t, {}, [[T12C, pt([0, IG + 4.5, 0], 66, 1160, { az: -.12, el: .07 })], [T12C, CA1, FIN - T12C - .05, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', BAS]], p(tQ - .1, HAUT, .3)])); m.sway(u + 22, 2); mine(m, 'crie', t < tQ ? t : u); },
      avant: () => { ca(g, H1, { ouvre: .8 * (1 - entree(inv(t, T12C + .1, tQ))) }); n(t, [w(12, 6) + .02, w(12, 7) - .1, w(12, 7) + .02], 392, 12, tQ - .22); } }; };
  });

  /* ---------- la ligne cachée rappelée en haut, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~The zero-dollar setup|~to blow up|~in twenty twenty-seven.', 2: 'But careful.|~ONE thing|on this list|is gonna|cost you.', 3: 'Look|at this kid.|~No studio.|~No laptop.|~No mic.|And one song did|TWO BILLION|streams.', 4: 'So what did he|record on?|~THIS.', 5: "~That's Steve Lacy.|He sang|right into it.", 6: 'So he paid for|some crazy app,|right?|~Nope.|~GarageBand.|Free.', 7: "~Okay,|but a phone beat|can't hang|with the pros…|~Tell that to|~KENDRICK.|He put one|on his ALBUM.", 8: "So why isn't it|working|~for YOU?|You got|the song.|Nobody's|SEEN it.", 9: 'Film yourself|three times.|stalak dot app|cuts it|on the beat.', 10: "Phone, zero.|App, zero.|Video, zero.|So what's|~the ONE thing|that costs you?", 11: "~Hitting POST…|when you're scared|~nobody cares.", 12: '~Steve Lacy|paid it.|~Your turn.|~So, one more time…' },
    ['careful.', 'cost', 'kid.', 'BILLION', 'streams.', 'record', 'sang', 'it.', 'crazy', 'app,', 'GarageBand.', 'Free.', 'phone', 'pros…', 'ALBUM.', 'song.', 'SEEN', 'three', 'times.', 'stalak.app', 'beat.', 'zero.', 'ONE', 'costs', 'scared', 'paid']);
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('THE $0 SETUP: 1 HIDDEN COST', inv(t, TP[2] + .05, TP[2] + .3) * (1 - inv(t, T9[0] - .2, T9[0] - .02))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[9] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
