// Vidéo n° 2, « How much does a gold record pay? ». film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-b.json donne le début de chaque mot. Un seul fil : l'argent passe de main en main, et Lil Puddle fond avec lui.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { lamp, toon, put, telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';

export { W, H };
export const IPS = 30, IMAGES = 1476, BATTEMENTS = 128;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 15, mot: 'beat,' } }), { sc, font, cam, x, FIN, TP, w, parle, cligne, cles, secousse, secousses, surEcran, px, calme, pose, relief, compteur, claque, scintilles, main, porte, mine, atteint, texte, source, bandeau, plan } = o;
  const IG = sc.lieu('iglooStudio').sol, M = () => sc.mascotte('dessin');

  /* ---------- l'accroche : la question en énorme, la mascotte croque le disque d'or ---------- */
  // [mot, jaune ?, bord gauche, bord droit (en pixels), milieu en y, numéro du mot dans la voix]
  const QUESTION = [['HOW MUCH DOES A', 0, 96, 984, 206, 0], ['GOLD', 1, 62, 440, 372, 4], ['RECORD', 1, 474, 1018, 372, 5], ['PAY?', 1, 262, 818, 590, 6]];
  const SU1 = { x: .2, z: 3.2, s: .82, sol: IG, ry: -.06 }, CA1 = { fov: 50, az: -.1, el: .05, X: 540, tete: 770, h: 1330, roulis: .02 };
  const CORPS1 = { bend: .08, nod: -.06, tilt: .06 }, DISQUE1 = { r: 2.15 }, DEVANT1 = V(0, -DISQUE1.r * 1.02 - .34, .3);
  const ALLONGE1 = 1.25, place1 = p => { const m = M(); for (const s of [-1, 1]) m.arms[s].sh.scale.set(1, ALLONGE1, 1); applique(m, suite(0, [[-9, ['repos', { ...CORPS1, ...p }]]])); m.root.position.set(SU1.x, IG, SU1.z); m.root.rotation.set(0, SU1.ry, 0); m.root.scale.setScalar(SU1.s); };
  // Le disque devant la bouche : son bord du haut entre dedans.
  const bouche = m => m.head.localToWorld(V(0, 1.42, 2.1));
  place1({}); M().root.updateMatrixWorld(true); const B1 = bouche(M()), CD1 = B1.clone().add(DEVANT1), tenu = s => atteint(M(), s, CD1.clone().add(V(s * (DISQUE1.r + .04), -.1, .16)), [1.2, 1.1, -.9, 0, .6], place1, -.5), BRAS1 = { right: tenu(-1), left: tenu(1) };
  plan('iglooStudio', 0, TP[1], g => {
    const l = QUESTION.map(([s, j], i) => { const m = calme(relief(s, { teinte: j ? 'jaune' : 'blanc', neige: true, graine: i + 2, fin: i ? 1.5 : 1.05 })); g.add(m); return m; }), d = Q.disqueOr(font, DISQUE1), pieces = Array.from({ length: 12 }, () => { const p = calme(O.piece(font, { r: 1, dos: true })); g.add(p); return p; }), tm = QUESTION.map(q => w(1, q[5])); g.add(d);
    return t => ({ vue: cles(t, SU1, [[0, CA1], [0, { h: 1430, tete: 758, az: .08, roulis: -.02 }, TP[1]]]), m: SU1, allonge: ALLONGE1,
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...CORPS1, ...BRAS1 }]]])); m.sway(t + 22, 2); m.face({ slant: [.3, .3], open: 1, look: 'nez', mouth: 'big' }, .6, cligne(t)); },
      avant: m => { const D = cam.position.distanceTo(V(SU1.x, IG + 5, SU1.z)) + 1.4;
        QUESTION.forEach(([, , x0, x1, Y], n) => { const X = (x0 + x1) / 2, h = (x1 - x0) / l[n].larg; const u = t - tm[n], b = u > 0 ? [.08, .12, .12, .2][n] * Math.exp(-u * 7) * Math.cos(u * 15) : 0; surEcran(l[n], X, Y, D, h * (1 + b), { rz: .012 * Math.sin(t * 2.2 + n * 2), ry: .05 * Math.sin(t * 1.7 + n), rx: -.06 }); });
        d.position.copy(bouche(m)).add(DEVANT1); d.rotation.set(-.16, SU1.ry, .04 * Math.sin(t * 3));
        pieces.forEach((p, i) => { const r = rng(i + 3), dev = i < 3, X = dev ? [90, 1000, 950][i] : 40 + r() * 1000, v0 = dev ? 1500 : 620 + r() * 380, Y = ((r() * 2500 + t * v0) % 2500 + 2500) % 2500 - 260, z = dev && Y > 865 ? 5 : dev ? D + 2.5 : D + 6 + r() * 9; surEcran(p, X, Y, z, dev ? 105 : 40 + r() * 26, { rx: t * (3 + r() * 3) + r() * 6, ry: r() * 6 + t * 2, rz: r() * 6 }); }); } });
  });

  /* ---------- 2. Crac : c'est du chocolat, et c'est vide. « $0 », puis l'étiquette de prix ---------- */
  plan('iglooStudio', TP[1], TP[2], g => {
    const d = Q.disqueOr(font, { ...DISQUE1, bouchees: [{ a: Math.PI / 2 + .06, k: 1.02 }] }), zero = calme(relief('$0', { teinte: 'rouge', neige: true, fin: 1.7 })), tag = O.etiquette(font, '-$$$', { corps: 1, teinte: 'rouge' }), mi = Array.from({ length: 26 }, (_, i) => calme(Q.miette(i))), tZ = w(2, 0), tC = w(2, 3); g.add(d, zero, tag, ...mi);
    return t => ({ vue: cles(t, SU1, [[TP[1], { ...CA1, h: 1430, tete: 758, az: .08, roulis: -.02 }], [TP[1], { h: 1290, tete: 800, az: -.05, roulis: .01 }, .5, sortie], [tC - .1, { h: 1380, tete: 770, az: .06 }, .9]]), secousse: secousses(t, [TP[1], 22], [tZ + .06, 30], [tC, 20]), m: SU1, allonge: ALLONGE1,
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...CORPS1, ...BRAS1, nod: .1 }]], [TP[1], ['repos', { ...CORPS1, ...BRAS1, nod: -.1, bend: 0, tilt: -.05 }], .16], [tC - .1, ['repos', { ...CORPS1, ...BRAS1, nod: .02, tilt: .1 }], .2]])); m.sway(t + 22, 2); mine(m, t < tC - .1 ? 'surpris' : 'neutre', t); },
      avant: m => {
        d.position.copy(bouche(m)).add(DEVANT1).add(V(0, -.55 * sortie(inv(t, TP[1], TP[1] + .22)), .12)); d.rotation.set(-.16, SU1.ry + .05 * Math.sin(t * 4), -.06 + .04 * Math.sin(t * 3));
        const z = claque(t, tZ + .06), D = cam.position.distanceTo(V(SU1.x, IG + 5, SU1.z)) + 1.4; surEcran(zero, 540, 420, D, 440 * z, { rz: -.05 + .02 * Math.sin(t * 5), rx: -.06, ry: .06 * Math.sin(t * 3) });
        const y = claque(t, tC + .02), k = t - tC; tag.visible = t > tC - .14; surEcran(tag, 640, 655, D - 2.2, 128 * y, { rz: -.13 + .16 * Math.sin(k * 8) * Math.exp(-Math.max(0, k) * 2.4), rx: -.05 }); // l'étiquette se pend au « $0 »
        const B = d.localToWorld(V(.1, DISQUE1.r * .8, .4)); mi.forEach((q, i) => { const h = rng(i * 5 + 9), u = t - TP[1] - h() * .05, a = (i % 2 ? .1 : Math.PI - .1) + (i % 2 ? 1 : -1) * h() * .75, v = 6 + h() * 8; q.visible = u > 0 && u < 1.5; q.position.copy(B).add(V(Math.cos(a) * v * u, Math.sin(a) * v * u - 13 * u * u, (1 + h() * 3) * u)); q.rotation.set(u * 9 + i, u * 7, u * 5); q.scale.setScalar(1.05); });
      }, dessus: () => {} });
  });

  const image = (t, opt = {}) => o.image(t, { ...opt, dessus: () => {} });
  console.log('mains : ' + [BRAS1.right, BRAS1.left].map(a => a.map(v => v.toFixed(2)).join(' ') + ' reste ' + a.reste.toFixed(2)).join(' | '));
  return { image, sc, px, duree: FIN, plans: o.plans, mots: o.mots, reste: [BRAS1.right.reste, BRAS1.left.reste] };
}
