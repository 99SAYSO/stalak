// Vidéo « Why did this kid post ONE song 470 times? ». film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-e.json donne le début de chaque mot. Un seul fil : la boule de neige avec la note dedans, qui est la chanson.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { lamp, toon, put, pile, telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as B from '../../tools/mascotte3d/objets-posts.js';

export { W, H };
export const IPS = 30, IMAGES = 1200, BATTEMENTS = 104;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'time.' } }), { sc, font, cam, x, FIN, TP, TEMPS, w, parle, cligne, temps, pouls, rebond, cles, secousse, secousses, surEcran, px, calme, pose, relief, compteur, claque, scintilles, main, porte, mine, ou, atteint, texte, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, ouLP, poing, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, tempete, question, signature, passageStalak } = tr;
  const M = () => sc.mascotte('dessin'), IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MG = sc.lieu('montagne').sol, MN = sc.lieu('montagne:nuit').sol, solN = (x, z) => sc.lieu('montagne:nuit').g.H(x, z);

  /* ---------- l'accroche : la question en énorme, la mascotte et sa boule devant le mur de 470 téléphones ---------- */
  const QUESTION = [['WHY DID THIS KID POST', 0, 84, 996, 206, w(1, 0)], ['ONE SONG', 1, 100, 980, 368, w(1, 5)], ['470 TIMES?', 1, 70, 1010, 580, w(1, 7)]];
  const SU1 = { x: 0, z: 9, s: .85, sol: MN, ry: -.05 }, CA1 = { fov: 50, az: .05, el: -.02, X: 590, tete: 800, h: 930, roulis: -.012 }, BRAS1 = { right: [1.72, .3, .62, 0, .35], left: [.95, -.15, -1.3, 0, .35], lean: .05, tilt: .06, nod: -.05 };
  let mur; const leMur = g => { if (!mur) { mur = B.murTelephones({ N: 470, col: 24 }); mur.position.set(0, MN + .2, -23); } if (mur.parent !== g) g.add(mur); return mur; };
  // L'allumage du mur : k de 0 (éteint) à 1 (allumé), en vague depuis le bas ; coup : le temps d'un sursaut de tout le mur.
  const allume = (m, t, k, coups = []) => m.regle((i, c, l) => { const h = rng(i * 7 + 3), a = h(), vague = l / 20 * .55 + Math.abs(c - 11.5) / 12 * .25 + a * .2, lum = clamp((k * 1.3 - vague) / .16), s = coups.reduce((n, t0) => { const u = t - t0 - Math.hypot(c - 11.5, (l - 4) * 1.4) * .009; return n + (u > 0 ? .34 * Math.exp(-u * 7) * Math.sin(Math.min(1, u * 9) * 1.57) : 0); }, 0); return { lum, z: 2.2 * s, ech: 1 + .3 * s, rz: .05 * Math.sin(t * 2.6 + a * 9) * lum, ry: .16 * Math.sin(t * 1.7 + c * .5 + l * .3) }; });
  const boule1 = O.bouleNote(1.25), laBoule = g => { if (boule1.parent !== g) g.add(boule1); return boule1; };
  const paume = (m, cote = -1, k = -1.5) => { m.root.updateMatrixWorld(true); return main(m, cote, k); };
  const poseAccroche = (g, qz, t, m, { arrive, mini, boule = 1 } = {}) => { const D = cam.position.distanceTo(V(SU1.x, MN + 5, SU1.z)) + 1.2; qz(t, D, { arrive, mini }); if (boule) { const b = laBoule(g); b.position.copy(paume(m)); b.rotation.set(0, .12 * Math.sin(t * 2.4), .08 * Math.sin(t * 3)); b.scale.setScalar(1 + .05 * pouls(((t % FIN) + FIN) % FIN)); } };
  const mine1 = (m, t) => mine(m, 'surpris', t);
  plan('montagne:nuit', 0, TP[1], g => {
    const qz = question(g, QUESTION); lamp(g, 0xfff0dc, 60, [-4, 9, 20], 26);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.62, 900), m: SU1, vue: miniature ? cles(t, SU1, [[0, { ...CA1, h: 860, tete: 820 }]]) : cles(t, SU1, [[0, CA1], [0, { h: 1010, tete: 770, az: -.05, roulis: .012 }, TP[1]]]), secousse: secousses(t, [w(1, 5), 14], [w(1, 7), 26], [w(1, 10), 18]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', BRAS1]]])); m.sway(t + 22, 2); mine1(m, t); }, avant: m => { allume(leMur(g), t, 1, [w(1, 5), w(1, 7), w(1, 8), w(1, 10), w(1, 11)]); poseAccroche(g, qz, t, m, { mini: miniature }); } });
  });

  /* ---------- 2. Le mur s'éteint : derrière, des rangées de sièges, tous vides. Et la chanson n'était même pas sortie ---------- */
  const SALLE = { rangs: 13, r0: 15, dr: 3.3, pas: 2.9, angle: .5, zc: 7, monte: 1.25 };
  let salle; const laSalle = g => { if (!salle) { const l = B.rangees(SALLE), s = new THREE.Group(), si = B.sieges(l); s.add(B.gradins(SALLE), si); s.position.set(0, MN + .1, 0); salle = { g: s, si, l }; } if (salle.g.parent !== g) g.add(salle.g); return salle; };
  plan('montagne:nuit', TP[1], w(2, 1) - .06, g => {
    lamp(g, 0xfff0dc, 60, [-4, 9, 20], 26);
    return t => ({ vide: true, m: SU1, vue: cles(t, SU1, [[TP[1], { ...CA1, h: 1010, tete: 770, az: -.05, roulis: .012 }], [TP[1], { h: 1090, tete: 640 }, .4, sortie]]), regle: m => { applique(m, suite(t, [[-9, ['repos', BRAS1]], [TP[1], ['ecarte', { nod: -.02, tilt: .16 }], .2]])); m.sway(t + 22, 2); mine(m, 'neutre', t); },
      avant: m => { allume(leMur(g), t, 1 - 1.25 * inv(t, TP[1] - .02, TP[1] + .34)); laBoule(g).position.copy(paume(m)); } });
  });
  plan('montagne:nuit', w(2, 1) - .06, TP[2], g => {
    const tE = w(2, 4), S2 = { x: 0, z: 1.6, s: .8, sol: MN, ry: 0 }, tag = O.etiquette(font, 'NOT OUT YET', { corps: 1, teinte: 'rouge' }), roule = put(g, new THREE.SphereGeometry(1.2, 40, 30), toon(0xffffff, 0xcfe6ff, .14), [0, 0, 0], { piece: 'roule' }); g.add(tag); lamp(g, 0xfff0dc, 60, [3, 10, 14], 26); lamp(g, 0x7fc4ff, 60, [0, 16, -14], 40);
    return t => { const T0 = w(2, 1) - .06, u = inv(t, T0, tE + .1);
      return { vide: true, m: S2, secousse: secousses(t, [tE + .3, 16]), vue: cles(t, S2, [[T0, { viser: [0, MN + 7.6, -8], ppu: 42, X: 540, Y: 800, fov: 48, az: -.12, el: .04 }], [T0, { viser: [0, MN + 7.6, -8], ppu: 47, X: 540, Y: 800, fov: 48, az: .05, el: .06 }, tE - T0], [tE - .05, { tete: 560, h: 1150, X: 650, az: .08, el: .0 }, .22, sortie], [tE + .2, { tete: 540, h: 1200, X: 650, az: .0 }, 1.2]]),
        regle: m => { applique(m, suite(t, [[-9, ['ecarte', { nod: -.1, turn: .3 }]], [T0 + .3, ['ecarte', { nod: -.1, turn: -.35 }], .3], [tE - .08, ['repos', BRAS1], .2]])); m.sway(t + 22, 2); mine(m, t < tE ? 'triste' : 'surpris', t); },
        avant: m => { laSalle(g).si.regle(); const b = laBoule(g), P = paume(m); b.position.copy(P); b.scale.setScalar(1.05); roule.visible = u > 0 && u < 1; roule.position.set(lerp(9, -9, u), MN + 1.2 + 1.1 * Math.abs(Math.sin(u * 9)), 5.2); roule.rotation.z = u * 12; const y = claque(t, tE + .3), k = t - tE - .3; tag.visible = k > -.14; tag.position.set(P.x + 1.0, P.y - 1.95, P.z + 1.5); tag.rotation.set(0, 0, -.1 + .2 * Math.sin(k * 8) * Math.exp(-Math.max(0, k) * 2.4)); tag.scale.setScalar(.56 * Math.min(1.5, y)); },
        dessus: () => source('470 posts before release day, counted by Channing Mitzell', 1512, inv(t, T0 + .1, T0 + .25)) }; };
  });

  /* ---------- 8. Lil Puddle, la main sur l'interrupteur ; un chapeau de cow-boy tombe sur la boule ---------- */
  plan('iglooStudio', TP[7], TP[8], g => {
    const tQ = w(8, 4), tN = w(8, 5), tL = w(8, 6), CH = tN + .02, sw = B.interrupteur(font, { h: 2.6 }), cha = B.chapeau({ r: 1.62 }), n8 = nom(g, ['LIL', 'NAS', 'X'], 'jaune', 900), PB = V(-1.95, IG + 2.2, 2.4), pf = bouffee(g, 14), et = etoiles(g, 6, .7); g.add(sw, cha); pose(null, sw, 4.0, IG, .2, 0, -.32, 0, 1); put(g, pile(2.7, 2.5, 2.1, 4, .08), toon(0xf7fbff), [PB.x, IG - .1, PB.z - .3], { piece: 'socle8' }); lamp(g, 0xfff0dc, 34, [0, 10, 11], 26);
    const S8 = { x: 2.2, z: 2.6, s: .8 };
    return t => { const bas = inv(t, tQ - .02, tQ + .16) * (1 - inv(t, tN - .02, tN + .1)), chu = inv(t, CH - .26, CH), apres = t > CH, u = t - CH;
      return { vide: true, seul: true, m: { x: 0, z: 0 }, secousse: secousses(t, [tQ, 14], [CH, 34], [tL, 18], [w(8, 7), 18], [w(8, 8), 24]), vue: cles(t, {}, [[TP[7], { viser: [2.6, IG + 5.2, 1], ppu: 122, X: 540, Y: 860, fov: 42, az: .16, el: .04 }], [TP[7], { viser: [2.6, IG + 5.2, 1], ppu: 132, X: 540, Y: 860, fov: 42, az: .02, el: .04 }, tQ - TP[7]], [tN - .24, { viser: [.1, IG + 4.4, 1.6], ppu: 104, X: 540, Y: 900, fov: 42, az: 0, el: .05 }, .22, sortie], [CH + .1, { viser: [.1, IG + 4.0, 1.6], ppu: 122, X: 540, Y: 960, fov: 42, az: -.06, el: .05 }, 1.2]]),
        avant: () => { const b = laBoule(g), ec = apres ? .14 * Math.exp(-u * 9) * Math.cos(u * 26) : 0; b.position.copy(PB); b.position.y += 1.5 - ec * 1.4; b.rotation.set(0, .16, 0); b.scale.set(1.3 * (1 + ec), 1.3 * (1 - ec), 1.3 * (1 + ec)); cha.visible = chu > 0; cha.position.set(PB.x, b.position.y + 1.3 * (1 - ec) + 11 * (1 - chu * chu), PB.z); cha.rotation.set(-.1 + .5 * (1 - chu), .2, .5 * (1 - chu) - .07); sw.mets(1 - bas); pf(t, CH, [PB.x, b.position.y + 1.4, PB.z + 1], .8, .36);
          joue(g, LP, { x: S8.x, y: IG, z: S8.z, s: S8.s, ry: lerp(.55, -.35, doux(inv(t, tN - .1, tN + .14))) }, suite(t, [[-9, ['repos', { left: [2.3, .2, .2, 0, .1], nod: .05 }]], [tQ - .06, ['repos', { left: [1.3, .5, .2, 0, .3], bend: .1 }], .14], [tN - .06, ['repos', { right: [1.2, .8, .9, 0, .8], left: [1.2, .8, .9, 0, .8], nod: -.1 }], .14]]), t < tN - .06 ? 'triste' : 'surpris', .5, cligne(t, .3));
          n8(t, [tL, w(8, 7), w(8, 8)], 330, 15); et(t, [[PB.x - 2.2, b.position.y + 2.6, 4], [PB.x + 2.2, b.position.y + 2.2, 4], [PB.x - 2.4, b.position.y - .4, 4]], apres); },
        dessus: () => { if (bas > 0) { x.fillStyle = `rgba(6,12,34,${.72 * bas})`; x.fillRect(0, 0, W, H); } } }; };
  });

  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots };
}
