// Vidéo « What happened to Triller? ». film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-f.json donne le début de chaque mot. Un seul fil : un match de boxe en trois rounds, du premier K.O. au K.O. suivant.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { lamp, toon, put, pile, telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as R from '../../tools/mascotte3d/objets-ring.js';
import * as N from '../../tools/mascotte3d/personnages-ring.js';

export { W, H };
export const IPS = 30, IMAGES = 1350, BATTEMENTS = 117;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 7, mot: 'today.' } }), { sc, font, cam, x, FIN, TP, TEMPS, w, parle, cligne, temps, pouls, rebond, cles, secousse, secousses, surEcran, px, calme, pose, relief, compteur, claque, scintilles, main, porte, mine, ou, atteint, texte, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, ouLP, poing, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, tempete, question, signature, passageStalak } = tr;
  const M = () => sc.mascotte('dessin'), IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MG = sc.lieu('montagne').sol, MN = sc.lieu('montagne:nuit').sol;
  const BX = N.boxeur(font), CEINTURES = ['SNOOP DOGG', 'LIL WAYNE', 'KENDRICK LAMAR'].map(s => N.ceinture(font, s)); CEINTURES.forEach((c, i) => BX.met(c, i));
  const boxe = (g, pl, po, mi, v = 0, clin = 0, etat = {}) => joue(g, BX, pl, po, mi, v, clin, { use: 0, peignoir: false, ceintures: 0, ...etat });

  /* ---------- le ring, dans l'igloo ---------- */
  let leRing; const ring = g => { if (!leRing) { leRing = R.ring(); leRing.position.set(0, IG, -1.2); } if (leRing.parent !== g) g.add(leRing); return leRing; };
  const TAPIS = IG + 1.54;

  /* ---------- l'accroche : le glaçon tombe, la question remplit l'écran, la mascotte compte ---------- */
  const QUESTION = [['WHAT HAPPENED TO', 0, 90, 990, 216, w(1, 0)], ['TRILLER?', 1, 60, 1020, 420, w(1, 3)]];
  const KO = { x: 1.0, y: TAPIS + 2.2, z: 1.2, s: .8, rz: 1.5, ry: -.05 }, SU1 = { x: -3.4, z: 3.2, s: .72, sol: TAPIS, ry: .35 }, CA1 = { viser: [0, TAPIS + 3.0, 0], ppu: 92, X: 540, Y: 1080, fov: 46, az: .04, el: .1 };
  plan('iglooStudio', 0, TP[1], g => {
    const qz = question(g, QUESTION); lamp(g, 0xfff0dc, 60, [0, 13, 9], 26);
    return t => ({ vide: true, calque: voile(.35, 760), m: SU1, vue: cles(t, {}, [[0, CA1], [0, { ...CA1, ppu: 98 }, TP[1]]]),
      regle: m => { applique(m, suite(t, [[-9, ['unique', { bend: .22, nod: .1 }]]])); m.sway(t + 22, 2); mine(m, 'surpris', t); },
      avant: () => { ring(g); qz(t, 21); boxe(g, KO, ['repos', { right: [1.5, .2, .3, 0, .2], left: [1.4, .3, .2, 0, .2] }], 'ko', 0, 0, { use: 1 }); } });
  });
  plan('iglooStudio', TP[7], TP[8], g => {
    lamp(g, 0xfff0dc, 60, [0, 13, 9], 26); const S8 = { x: 0, z: .6, s: .92 };
    return t => ({ vide: true, seul: true, m: { x: 0, z: 0 }, vue: cles(t, {}, [[TP[7], { viser: [0, TAPIS + 4.4, .6], ppu: 122, X: 540, Y: 900, fov: 42, az: .1, el: .05 }]]), avant: () => { ring(g); boxe(g, { ...S8, y: TAPIS }, ['crie', { right: [2.3, .5, .4, 0, .2], left: [2.3, .5, .4, 0, .2], bend: 0 }], 'champion', .7, 0, { ceintures: 3 }); } });
  });
  plan('montagne:nuit', TP[8], TP[9], g => {
    lamp(g, 0xfff0dc, 60, [0, 13, 9], 26);
    return t => ({ vide: true, seul: true, m: { x: 0, z: 0 }, vue: cles(t, {}, [[TP[8], { viser: [0, MN + 5, 0], ppu: 120, X: 540, Y: 900, fov: 42, az: .1, el: .02 }]]), avant: () => { boxe(g, { x: 0, y: MN, z: 0, s: .95 }, ['ecarte'], 'fier', .5, 0, { peignoir: true }); } });
  });
  const T1 = N.tonton(font, { chapeau: 'paille', tablier: 0xe0202f, gants: 0xe0202f }), T2 = N.tonton(font, { chapeau: 'bob', tablier: 0x1f6fd6, gants: 0x1f6fd6, texte: 'CHEF', barbe: true, poil: 0xe6ebf3 });
  plan('montagne', TP[9], TP[10], g => {
    const bb = R.barbecue(); g.add(bb); bb.position.set(0, MG, 1.4); lamp(g, 0xfff0dc, 60, [0, 13, 9], 26);
    return t => ({ vide: true, seul: true, m: { x: 0, z: 0 }, vue: cles(t, {}, [[TP[9], { viser: [0, MG + 4.4, 0], ppu: 82, X: 540, Y: 960, fov: 44, az: 0, el: .06 }]]), avant: () => { bb.brule(t); const G = { right: [1.0, 1.2, -.2, 0, 1.5], left: [1.0, 1.2, -.2, 0, 1.5] };
      joue(g, T1, { x: -3.5, y: MG, z: .4, s: .8, ry: .75 }, ['repos', { ...G, right: [.8, 1.5, 0, 0, .3], bend: .12 }], 'furax', .4); joue(g, T2, { x: 3.5, y: MG, z: .4, s: .8, ry: -.75 }, ['repos', { ...G, bend: -.12 }], 'mal', .4); } });
  });

  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots };
}
