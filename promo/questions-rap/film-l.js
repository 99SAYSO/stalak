// Vidéo « R.I.P. BandLab » (reels BandLab, n° 4). film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-l.json donne le début de chaque mot. Un seul fil : un cercueil de glace, et ce qu'on trouve dedans.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-colere.js';
import * as R from '../../tools/mascotte3d/objets-enterrement.js';

export { W, H };
export const IPS = 30, IMAGES = 1002, BATTEMENTS = 87;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 7, mot: 'beat…' } }), { sc, font, x, FIN, TP, TEMPS, w, cligne, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, question } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p, auMicro, tientMicro } = se;
  const IG = sc.lieu('iglooStudio').sol, BL = sc.lieu('banquise:libre').sol, MN = sc.lieu('montagne:nuit').sol, FO = sc.lieu('foire').sol, CLAC = 44 * TEMPS;

  /* ---------- la cérémonie : le cercueil, les bougies, les invités en noir (puis en couleurs) ---------- */
  const flammes = A.toile(200, 390, (c, L, Hh) => { c.fillStyle = '#0b1a44'; c.fillRect(0, 0, L, Hh); c.fillStyle = '#ff9a1f'; c.beginPath(); c.ellipse(L / 2, 190, 52, 100, 0, 0, TAU); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(L / 2, 220, 26, 56, 0, 0, TAU); c.fill(); });
  const N = 24, noirs = A.foule(N, flammes, { bonnets: [0x1a1d2b, 0x2a2f45], echarpes: [0x1a1d2b, 0x2a2f45] }), gais = A.foule(N, flammes), CE = R.cercueil(font), li = R.livre(font), bo = [-1, 1].map(() => R.bougie(2.2)), SO = Array.from({ length: 7 }, (_, i) => R.son(i)), MA = R.mamie(), ZC = 1.6; devant(li); devant(CE);
  const PL = Array.from({ length: N }, (_, i) => { const h = rng(i * 17 + 5); if (i < 8) { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); return { x: s * (6.6 + (r % 2) * 1.9), z: 3.2 - r * 1.8, ry: -s * .7, h: h() }; } const j = i - 8, l = Math.floor(j / 8); return { x: ((j % 8) - 3.5 + (l % 2) * .5) * 2.7, z: -4.4 - l * 2.4, ry: 0, h: h() }; });
  // gai : les bonnets de couleur ; bras, saut : de 0 à 1 ; recule : l'écart au cercueil ; sol : la hauteur du sol.
  const invites = (g, t, { sol = BL, gai = false, bras = () => .75, saut = .1, recule = 0, dz = 0 } = {}) => { const f = gai ? gais : noirs; for (const q of [noirs, gais]) { q.visible = q === f; } if (f.parent !== g) g.add(f); f.regle(i => { const r = PL[i], s = Math.abs(Math.sin(t / TEMPS * Math.PI / (gai ? 1 : 2) + (gai ? 0 : r.h * 2))); return { x: r.x * (1 + .3 * recule), y: sol + saut * s, z: r.z - 2 * recule + dz, ry: r.ry, penche: (gai ? .22 : .04) * Math.sin(t / TEMPS * Math.PI + (gai ? (i % 2) * Math.PI : r.h * 6)), ech: 1.05, bras: bras(i, r), bras2: gai ? .4 + .6 * s : .1 }; }); };
  const place = (g, t, { sol = BL, x: X = 0, k = 0, lu = 0, saute = 0, rz = 0, y = 0, bougies = true } = {}) => { if (CE.parent !== g) g.add(CE); CE.visible = true; CE.position.set(X, sol + y, ZC); CE.rotation.set(0, 0, rz); CE.scale.setScalar(1); CE.ouvre(k, saute).lueur(lu, t); bo.forEach((b, i) => { if (b.parent !== g) g.add(b); b.visible = bougies; b.position.set(X + (i ? 1 : -1) * 4.5, sol, ZC + 3.1); b.vacille(t + i); }); };
  const lit = (m, g, dy = 0) => { if (li.parent !== g) g.add(li); m.root.updateMatrixWorld(true); const a = m.arms[-1].hand.localToWorld(V(0, -.5, 0)), b = m.arms[1].hand.localToWorld(V(0, -.5, 0)); li.visible = true; li.position.copy(a.add(b).multiplyScalar(.5)); li.position.y += .05 + dy; li.position.z += .3; li.rotation.set(-.25, 0, 0); li.scale.setScalar(.82); };
  const LIRE = { right: [.62, 1.2, -.75, 0, .75], left: [.62, 1.2, -.75, 0, .75], nod: .1 }, SM = { x: 0, z: -2.0, s: .9, sol: BL + .7 };

  /* ---------- 1. « R.I.P. BANDLAB » ; 2. adieu au studio gratuit ---------- */
  const QUESTION = [['R.I.P.', 1, 235, 845, 222, w(1, 0)], ['BANDLAB', 0, 100, 980, 480, w(1, 1)]], CA1 = pt([0, BL + 1.85, ZC], 70, 1250, { az: .06, el: .09, roulis: -.006 }), T2B = w(2, 4) - .04;
  plan('banquise:libre', 0, T2B, g => {
    const qz = question(g, QUESTION); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return (t, { miniature } = {}) => ({ vide: true, calque: voile(.5, 820), m: SM, secousse: secousses(t, [w(1, 1), 46]), vue: cles(t, {}, [[0, CA1], [0, pt([0, BL + 1.85, ZC], 74, 1255, { az: -.02, el: .08, roulis: .004 }), TP[1]], [TP[1], pt([0, BL + 1.85, ZC], 82, 1225, { az: -.2, el: .07 }), .01], [TP[1] + .02, pt([0, BL + 1.85, ZC], 90, 1225, { az: -.08, el: .07 }), 1.4]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', LIRE]], p(w(1, 1) - .05, { ...LIRE, nod: .26, bend: .06 }, .12), p(TP[1], { ...LIRE, nod: -.04, turn: .16 }, .18), p(w(2, 2), { ...LIRE, nod: .12, turn: -.14 }, .3)])); m.sway(t + 22, 1.6); mine(m, 'triste', t); lit(m, g); },
      avant: () => { invites(g, t); place(g, t); if (t < TP[1] + .2) { qz(t, 14, { mini: miniature, arrive: () => t < TP[1] - .02 ? 1 : 0 }); } else qz(t, 14, { arrive: () => 0 }); } });
  });
  plan('montagne:nuit', T2B, TP[2], g => {
    const to = R.tombe([['FREE', 190, '#1f6fd6', .3], ['STUDIO', 190, '#1f6fd6', .49], ['until Jan 22, 2027', 84, '#0a0d14', .68]], { w: 7.4, h: 9 }), n = titre(g, 'GOODBYE', 'jaune'), tT = w(2, 7), fl = [-1, 1].map(() => { const b = R.bougie(2.4); g.add(b); return b; }), pf = bouffeeD(g, 12); devant(to); g.add(to); lampe(g, 80, 0xfff0dc, [0, 12, 11]);
    return t => { const u = inv(t, T2B - .06, T2B + .2), y = 12 * (1 - u) ** 2; return { vide: true, seul: true, m: {}, calque: voile(.5, 760), secousse: secousses(t, [T2B + .2, 60], [tT, 26], [w(2, 8), 34]), vue: cles(t, {}, [[T2B, pt([0, MN + 4.6, 0], 84, 1050, { az: .16, el: .05 })], [T2B, pt([0, MN + 4.6, 0], 97, 1050, { az: -.04, el: .05 }), 1.3]]),
      avant: () => { to.position.set(0, MN + y, 0); to.rotation.z = .03 * Math.sin((t - T2B - .2) * 30) * Math.exp(-Math.max(0, t - T2B - .2) * 7); fl.forEach((b, i) => { b.position.set((i ? 1 : -1) * 4.7, MN, 1.4); b.vacille(t + i); }); pf(t, T2B + .2, [0, MN + .6, 2], 1.1, .45); n(t, w(2, 4) + .1, { Y: 340, larg: 860 }); }, dessus: () => source('Already paid in some regions', 1512, inv(t, tT, tT + .12)) }; };
  });

  /* ---------- 3. Lil Puddle dit quelques mots, il fond ; 4. une calculatrice ?! ---------- */
  const pu = K.pupitre({ w: 5, h: 3.0 }), T4B = w(4, 8) - .06;
  plan('banquise:libre', TP[2], TP[3], g => {
    const n = nom(g, ['LIL', 'PUDDLE'], ['blanc', 'jaune'], 930), n2 = titre(g, 'A FEW WORDS', 'blanc'), la = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 14), O.net ? new THREE.MeshBasicMaterial({ color: 0x4fc3ff }) : null); m.userData.perso = true; m.userData.piece = 'larme'; m.userData.fin = .7; g.add(m); return m; }), tW = w(3, 7); g.add(pu); devant(pu); lampe(g, 85, 0xfff0dc, [0, 11, 9]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [w(3, 1), 26], [w(3, 8), 26]), vue: cles(t, {}, [[TP[2], pt([0, BL + 5.8, 0], 84, 1040, { az: -.12, el: .05 })], [TP[2], pt([0, BL + 5.8, 0], 99, 1040, { az: .05, el: .05 }), 2.0]]),
      avant: () => { pu.position.set(0, BL, 2.2); invites(g, t, { dz: -1 }); const f = .16 + .22 * inv(t, TP[2], TP[3]); joue(g, LP, { x: 0, y: BL + 1.2, z: -.6, s: .98, rz: .05 * Math.sin(t * 9) }, suite(t, [[-9, ['repos', { right: [1.2, 1.0, .4, 0, .9], left: [1.2, 1.0, .4, 0, .9], nod: .12 }]], p(tW, { right: [1.1, 1.2, .6, 0, 1.6], left: [1.9, .7, .3, 0, .2], nod: -.14, tilt: .12 }, .2)]), 'triste', .4 + .5 * Math.abs(Math.sin(t * 11)), 0, { fonte: f * .5 });
        LP.root.updateMatrixWorld(true); la.forEach((m, i) => { const s = i % 2 ? 1 : -1, u = ((t - TP[2]) * 1.9 + i / 8) % 1; m.visible = u > .12; m.position.copy(LP.head.localToWorld(V(s * (.8 + 3.4 * u), .5 + 3.2 * u - 6.0 * u * u, 1.8))); m.scale.set(1, 1.35, 1).multiplyScalar(.7 + .7 * Math.sin(u * Math.PI)); }); n(t, [TP[2] + .02, w(3, 1)], 350, 13, tW - .2); n2(t, tW, { Y: 350, larg: 900 }); } });
  });
  plan('foire', TP[3], T4B, g => {
    const n = nom(g, ['RECORD', 'ON', 'WHAT?!'], ['blanc', 'blanc', 'rouge'], 960), tN = w(4, 7); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 940), vignette: .12, secousse: secousses(t, [w(4, 3), 22], [w(4, 5), 26], [tN, 56]), vue: cles(t, {}, [[TP[3], pt([0, FO + 5.4, 0], 80, 1080, { az: .12 })], [TP[3], pt([0, FO + 5.4, 0], 88, 1080, { az: -.02 }), 1.4], [tN - .06, pt([0, FO + 6.6, 0], 112, 1100, { az: 0 }), .14, sortie]]),
      avant: () => { joue(g, LP, { x: 0, y: FO, z: 1, s: .98, rz: .05 * Math.sin(t * 10) }, suite(t, [[-9, ['repos', { right: [1.3, .8, .4, 0, .5], left: [1.3, .8, .4, 0, .5], tilt: -.12 }]], p(w(4, 3), { right: [2.3, .6, .3, 0, .2], left: [1.2, .8, .3, 0, .5], tilt: .12 }, .16), p(tN - .06, { right: [2.5, .5, .5, 0, .2], left: [2.5, .5, .5, 0, .2], nod: -.18 }, .12)]), t < tN ? 'triste' : 'panique', .5 + .4 * Math.abs(Math.sin(t * 13)), 0); n(t, [w(4, 5), w(4, 6), tN], 350, 13); } });
  });
  plan('iglooStudio', T4B, TP[4], g => {
    const ca = M.calculatrice(font), n = titre(g, 'CALCULATOR?!', 'jaune'), tC = w(4, 9), F = ['8', '0', '8', '×', '8', '0', '8'], S = ['', '8', '80', '808', '808×', '808×8', '808×80', '808×808'], no = Array.from({ length: 5 }, () => { const b = devant(O.bouleNote(.85)); g.add(b); return b; }); devant(ca); g.add(ca); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const k = clamp(Math.floor((t - T4B - .08) / .15), -1, 6), v = (t - T4B - .08) / .15 - k; return { vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 640, 940), vignette: .12, secousse: secousses(t, [T4B + .04, 30], [tC, 44]), vue: cles(t, {}, [[T4B, pt([0, IG + 5.4, 0], 80, 1080, { az: -.1 })], [T4B, pt([0, IG + 5.4, 0], 90, 1080, { az: .05 }), 1.1]]),
      avant: () => { ca.position.set(2.2, IG + 5.2, -.4); ca.rotation.set(0, -.3, .05 + .02 * Math.sin(t * 20)); ca.scale.setScalar(.86 * elan(inv(t, T4B - .12, T4B + .1))); ca.ecrit(S[clamp(k + 1, 0, 7)]).appuie(k >= 0 ? { [F[k]]: Math.max(0, 1 - v) } : {}); joue(g, LP, { x: -2.9, y: IG, z: 1.6, s: .84, ry: .75, rz: .06 * Math.sin(t * 15) }, { right: [1.0, 1.0, .4, 0, .8], left: [1.5 + .3 * Math.abs(Math.sin(t * 21)), 1.3, .2, 0, .1, 1], nod: .06, bend: .08 }, 'riche', .5 + .5 * Math.abs(Math.sin(t * 19)), 0);
        no.forEach((b, i) => { const h = rng(i * 13 + 2), q = ((t - T4B) * 1.2 + i / 5) % 1; b.visible = t > T4B + .2 && q > .12 && q < .88; if (b.visible) { b.position.set(-1.6 + (h() - .5) * 5, IG + 7.6 + 3 * q, 3); b.rotation.z = .4 * Math.sin(q * 7 + i); b.scale.setScalar(Math.sin(q * Math.PI) ** .5); } }); n(t, tC, { Y: 340, larg: 950 }); } }; };
  });

  /* ---------- 5. On ouvre le cercueil ; c'est pas BandLab dedans ---------- */
  const T5B = w(5, 5) - .05;
  plan('banquise:libre', TP[4], T5B, g => {
    const tO = w(5, 2), tC = w(5, 4), n = titre(g, 'OPEN IT!', 'rouge'); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => { const k = elan(inv(t, tC - .1, tC + .22)), s = t < tC ? .16 * Math.abs(Math.sin(t * 34)) * inv(t, TP[4], TP[4] + .1) : 0; return { vide: true, calque: voile(.35, 720), m: { ...SM, x: 0 }, secousse: secousses(t, [TP[4] + .05, 26], [tO, 26], [tC, 60]), vue: cles(t, {}, [[TP[4], pt([0, BL + 1.85, ZC], 78, 1205, { az: -.12, el: .1 })], [TP[4], pt([0, BL + 1.85, ZC], 82, 1200, { az: .02, el: .1 }), 1.5]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.5, .9, .5, 0, .7], left: [1.5, .9, .5, 0, .7], nod: .1, bend: -.05 }]], p(tO - .05, { right: [.75, 1.0, .1, 0, .1], left: [.75, 1.0, .1, 0, .1], nod: .3, bend: .3 }, .2), p(tC - .08, { right: [2.2, .5, .3, 0, .1], left: [2.2, .5, .3, 0, .1], nod: .1, bend: -.05 }, .16)])); m.sway(t + 22, 1.6); mine(m, 'surpris', t); },
      avant: () => { invites(g, t, { recule: .6 * sortie(inv(t, TP[4] + .05, TP[4] + .4)), bras: () => .3 }); place(g, t, { k, lu: k, saute: s, rz: .012 * Math.sin(t * 40) * (t < tC ? 1 : 0) }); n(t, tO, { Y: 350, larg: 780 }); } }; };
  });
  plan('montagne:nuit', T5B, TP[5], g => {
    const tN = w(5, 7), n = nom(g, ['NOT', 'BANDLAB'], ['rouge', 'blanc'], 960), et = etoiles(g, 8, 1); lampe(g, 90, 0xf2fbff, [0, 9, 10]);
    return t => ({ vide: true, calque: rayons(t, '#1fa8e8', '#1277c4', 540, 1100), vignette: .12, m: { x: 0, z: -2.0, s: .98, sol: MN + .4 }, secousse: secousses(t, [tN, 34], [w(5, 8), 40]), vue: cles(t, {}, [[T5B, pt([0, MN + 1.85, ZC], 76, 1210, { az: .08, el: .06 })], [T5B, pt([0, MN + 1.85, ZC], 82, 1205, { az: -.03, el: .06 }), 1.4]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.0, .9, .4, 0, .3], left: [1.0, .9, .4, 0, .3], nod: .28, bend: .16 }]], p(tN, { right: [1.75, 1.2, 1.1, 0, .9], left: [1.0, .9, .4, 0, .3], nod: .12, turn: .1, bend: .06 }, .16)])); m.sway(t + 22, 1.6); mine(m, 'surpris', t); }, avant: () => { place(g, t, { sol: MN, k: 1, lu: 1, bougies: false }); n(t, [tN, w(5, 8)], 350, 13); et(t, [[-3.4, MN + 6, 4], [3.4, MN + 6, 4], [-2, MN + 4.4, 5], [2.2, MN + 4.6, 5]]); } });
  });

  /* ---------- 6. Ses sons : cent douze, jamais sortis ---------- */
  const T6B = w(6, 3) - .05, ta = R.tasSons(112), etages = new THREE.Group(); etages.add(ta);
  plan('iglooStudio', TP[5], T6B, g => {
    const n = nom(g, ['HIS', 'SONGS'], ['blanc', 'jaune'], 900), tS = w(6, 2); lampe(g, 80, 0xbfe6ff, [0, 9, 12]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: secousses(t, [TP[5] + .04, 20], [tS, 34]), vue: cles(t, {}, [[TP[5], pt([0, IG + 3.6, ZC], 92, 1060, { az: .12, el: .24 })], [TP[5], pt([0, IG + 3.6, ZC], 104, 1060, { az: -.02, el: .2 }), 1.2]]),
      avant: () => { place(g, t, { sol: IG, k: 1, lu: .5, bougies: false }); SO.slice(0, 3).forEach((s, i) => { if (s.parent !== g) g.add(s); s.visible = true; s.position.set((i - 1) * 2.7 - .1, IG + .4 + .06 * Math.sin(t * 3 + i), ZC - .2 - .1 * (i % 2)); s.rotation.set(-.16, 0, [.1, -.05, -.1][i] + .03 * Math.sin(t * 2.5 + i * 2)); s.scale.setScalar(.98); s.mine('dort').pose({ membres: false }); }); n(t, [w(6, 1), tS], 350, 13); } });
  });
  plan('foire', T6B, TP[6], g => {
    const af = affiche(g, '000', 'SONGS'), tE = w(6, 6), tD = w(6, 8), n = titre(g, 'NEVER DROPPED!', 'rouge'), zz = Array.from({ length: 5 }, (_, i) => { const m = devant(calme(o.relief('Z', { teinte: 'blanc', graine: i, fin: 1.2 }))); g.add(m); return m; }); lampe(g, 50, 0xfff0dc, [0, 12, 15]);
    return t => { const k = 112 * doux(inv(t, T6B - .15, tE + .25)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff5c8a', '#e0306a', 540, 1000), vignette: .12, secousse: secousses(t, [tE + .25, 50], [tD, 46]), vue: cles(t, {}, [[T6B, pt([0, FO, 0], 68, 1370, { az: -.1, el: .03 })], [T6B, pt([0, FO, 0], 73, 1380, { az: .04, el: .03 }), 2.0]]),
      avant: () => { if (etages.parent !== g) g.add(etages); etages.visible = true; etages.position.set(0, FO, 0); ta.montre(k, t); af(t, Math.max(1, Math.round(k)), { Y: 345, larg: 360, t0: T6B + .04, tl: tE + .2, sous: .55, coups: [tE + .25], fin: w(6, 7) - .3 }); n(t, w(6, 7), { Y: 345, larg: 900, k0: 1.4 });
        zz.forEach((m, i) => { const u = ((t - T6B) * .7 + i / 5) % 1; m.visible = u > .12 && u < .9; if (m.visible) surEcran(m, 250 + i * 145 + 26 * Math.sin(u * 8), 700 - 170 * u, 11, 40 + 46 * u, { rz: .2 * Math.sin(u * 7 + i) }); }); }, dessus: () => source('example', 1512, inv(t, T6B, T6B + .12)) }; };
  });

  /* ---------- 7. DÉGAGEZ ! Trois prises, stalak.app ; il est vivant ---------- */
  const T7 = [w(7, 1) - .06, w(7, 1) + .18, w(7, 2) + .18, w(7, 3) + .02], T7C = w(7, 11) - .06;
  plan('banquise:libre', TP[6], T7[0], g => {
    const n = titre(g, 'CLEAR!', 'jaune'), te = [0, 1].map(() => { const e = U.ecranBatterie(); e.peint(100, true); const q = devant(U.telGlace(e, { coque: 0x14161f })); g.add(q); return q; }), ec = Array.from({ length: 6 }, () => { const e = devant(calme(O.eclat(1, 0xfff3b0))); g.add(e); return e; }), tZ = TP[6] + .2; lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => ({ vide: true, calque: rayons(t, '#ffd23f', '#ffb000', 540, 1000), vignette: .12, m: { ...SM, s: .94 }, secousse: secousses(t, [TP[6] + .02, 30], [tZ, 70]), vue: cles(t, {}, [[TP[6], pt([0, BL + 6, 0], 80, 1050, { az: .06, el: .08 })], [tZ - .08, pt([0, BL + 5.7, 0], 90, 1050, { az: -.02, el: .08 }), .1, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.7, 1.0, .6, 0, .7], left: [1.7, 1.0, .6, 0, .7], nod: -.1, bend: -.1 }]], p(tZ - .12, { right: [.75, 1.0, .1, 0, .3], left: [.75, 1.0, .1, 0, .3], nod: .24, bend: .26 }, .1)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: m => { place(g, t, { k: 1, lu: 1, bougies: false, y: t > tZ ? .5 * Math.abs(Math.sin((t - tZ) * 16)) * Math.exp(-(t - tZ) * 5) : 0 }); te.forEach((q, i) => { enMain(m, i ? 1 : -1, q, { k: -.8, s: .4, rz: (i ? -1 : 1) * .2, dy: .4, dz: .6 }); }); ec.forEach((e, i) => { const u = (t - tZ) / .32, a = i / 6 * TAU + .4; e.visible = u > .05 && u < .9; if (e.visible) surEcran(e, 540 + Math.cos(a) * (200 + 330 * u), 1080 + Math.sin(a) * (120 + 240 * u), 9, 120 * Math.sin(u * Math.PI)); }); n(t, TP[6] + .06, { Y: 350, larg: 800, k0: 1.5 }); } });
  });
  se.troisPrises(T7, ['foire', 'montagne', 'banquise:libre']);
  se.montage(T7[3], T7C, { clac: CLAC, nom: w(7, 3) + .02 });
  plan('banquise:libre', T7C, TP[7], g => {
    const tA = w(7, 12), n1 = titre(g, "IT'S", 'blanc'), n = titre(g, 'ALIVE!', 'vert'), et = etoiles(g, 8, 1); lampe(g, 90, 0xbfe6ff, [0, 8, 11]);
    return t => { const u = elan(inv(t, tA - .12, tA + .14)); return { vide: true, seul: true, m: {}, calque: t < tA ? voile(.5, 760) : rayons(t, '#2fc76a', '#169048', 540, 1000), secousse: secousses(t, [T7C + .02, 24], [tA, 66]), vue: cles(t, {}, [[T7C, pt([0, BL + 5, ZC], 108, 1080, { az: -.05, el: .1 })], [tA - .1, pt([0, BL + 5.2, ZC], 122, 1040, { az: .03, el: .08 }), .16, sortie], [tA + .1, pt([0, BL + 5.2, ZC], 130, 1040, { az: 0, el: .08 }), .7]]),
      avant: () => { place(g, t, { k: 1, lu: 1, bougies: false }); const s = SO[0]; if (s.parent !== g) g.add(s); s.visible = true; s.position.set(0, BL + .5 + 1.5 * u, ZC - .1); s.rotation.set(0, 0, .03 * Math.sin(t * 24) * (t < tA ? 1 : 0)); s.scale.setScalar(1.15); s.mine(t < T7C + .16 ? 'dort' : t < tA ? 'entrouvre' : 'ouvre').pose({ membres: t >= tA - .06, bras: [1.0 * u, 1.0 * u], saute: t > tA ? .5 * Math.abs(Math.sin((t - tA) * 11)) : 0 }); n1(t, T7C + .02, { Y: 235, larg: 300 }); n(t, tA, { Y: 430, larg: 780 }); et(t, [[-3.4, BL + 8, 4], [3.4, BL + 8, 4], [-3.4, BL + 5, 5], [3.4, BL + 5, 5]], t > tA); } }; };
  });

  /* ---------- 8. Le lendemain, un autre se lève, puis un autre ; 9. mamie danse ---------- */
  const danse = (s, g, t, X, Y, Z, k, i) => { const b = t / TEMPS * Math.PI, c = Math.sin(b + i * Math.PI); if (s.parent !== g) g.add(s); s.visible = true; s.position.set(X, Y, Z); s.rotation.set(0, .22 * c, 0); s.scale.setScalar(k); s.mine('rit').pose({ bras: [.2 + 1.0 * Math.max(0, c), .2 + 1.0 * Math.max(0, -c)], jambes: [Math.max(0, c), Math.max(0, -c)], penche: .13 * c, saute: .55 * Math.abs(Math.sin(b)) }); };
  const T8B = w(8, 6) - .05;
  plan('montagne', TP[7], T8B, g => {
    const MG = sc.lieu('montagne').sol, tU = w(8, 5), n = titre(g, 'DAY 1', 'jaune'), n2 = titre(g, 'DAY 2', 'jaune'); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = inv(t, tU - .28, tU + .1), d = w(8, 1) + .1; return { vide: true, seul: true, m: {}, calque: voile(.4, 720), secousse: secousses(t, [d, 26], [tU + .1, 44]), vue: cles(t, {}, [[TP[7], pt([0, MG + 1, 1], 78, 1330, { az: .12, el: .06 })], [TP[7], pt([0, MG + 1, 1], 86, 1330, { az: -.04, el: .06 }), 1.8]]),
      avant: () => { place(g, t, { sol: MG, k: 1, lu: .8, bougies: false }); CE.position.set(0, MG + .9, -2.6); danse(SO[0], g, t, -2.7, MG, 3.2, 1.0, 0); const s = SO[1]; if (t > tU + .1) danse(s, g, t, 2.5, MG, 3.2, 1.0, 1); else { if (s.parent !== g) g.add(s); s.visible = u > 0; s.position.set(lerp(.4, 2.6, u), MG + 1.5 * (1 - u) + 5.5 * 4 * u * (1 - u) * .8, lerp(-1, 3.2, u)); s.rotation.set(0, 0, -1.2 * Math.sin(u * Math.PI)); s.scale.setScalar(.92); s.mine('ouvre').pose({ bras: [1, 1] }); } n(t, TP[7] + .02, { Y: 350, larg: 620, t1: d - .14 }); n2(t, d, { Y: 350, larg: 620 }); } }; };
  });
  const fete = (g, t, sol, nb, X0 = 0) => { for (let i = 0; i < nb; i++) danse(SO[i], g, t, X0 + (i - (nb - 1) / 2) * 3.4, sol, 2.6, .92, i); };
  plan('foire', T8B, TP[8], g => {
    const t3 = w(8, 7), n = titre(g, '3 IN 3 DAYS', 'jaune'), co = Array.from({ length: 16 }, (_, i) => { const e = devant(calme(O.eclat(1, [0xffd23f, 0xff7eb6, 0x7fe0ff, 0x9cf27a][i % 4]))); g.add(e); return e; }); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { return { vide: true, seul: true, m: {}, calque: voile(.35, 720), secousse: secousses(t, [t3, 46]), vue: cles(t, {}, [[T8B, pt([0, FO + 1, 0], 78, 1300, { az: -.1, el: .04 })], [T8B, pt([0, FO + 1, 0], 90, 1300, { az: .05, el: .04 }), 1.1]]),
      avant: () => { invites(g, t, { sol: FO, gai: t > t3, bras: () => t > t3 ? 1 : .5, saut: t > t3 ? .7 : .1 }); fete(g, t, FO, t < t3 - .1 ? 2 : 3); co.forEach((e, i) => { const h = rng(i * 9 + 1), u = (t - t3 - h() * .2) / .9; e.visible = u > .04 && u < .95; if (e.visible) surEcran(e, 540 + (h() - .5) * 1000, 820 - 300 * Math.sin(u * 2.2) + 260 * h(), 10, 70 * Math.sin(u * Math.PI), { rz: u * 5 }); }); n(t, t3, { Y: 350, larg: 900 }); } }; };
  });
  plan('station', TP[8], TP[9], g => {
    const CL = sc.lieu('station').sol, tD = w(9, 2), tW = w(9, 3), tE = w(9, 5), n0 = titre(g, 'GRANDMA!', 'jaune'), n = nom(g, ['WORST', 'FUNERAL'], ['rouge', 'blanc'], 960), n2 = titre(g, 'EVER!', 'jaune'); g.add(MA); lampe(g, 90, 0xfff0dc, [0, 11, 12]);
    return t => { const b = t / TEMPS * Math.PI, c = Math.sin(b), sp = doux(inv(t, tD - .1, tD + .45)) * TAU; return { vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: secousses(t, [w(9, 1), 24], [tW, 30], [tE, 56]), vue: cles(t, {}, [[TP[8], pt([0, CL + 4.6, 1], 104, 1080, { az: .1, el: .04 })], [tW - .1, pt([0, CL + 4.8, 1], 80, 1080, { az: -.05, el: .06 }), .25, sortie], [tW + .2, pt([0, CL + 4.8, 1], 88, 1080, { az: .03, el: .06 }), 1.2]]),
      avant: () => { invites(g, t, { sol: CL, gai: true, bras: () => 1, saut: .8, dz: -1 }); danse(SO[2], g, t, -4.0, CL, .6, .8, 0); danse(SO[3], g, t, 4.0, CL, .6, .8, 1); MA.visible = true; MA.position.set(0, CL, 3); MA.rotation.y = sp; MA.scale.setScalar(1.18); MA.pose({ bras: [.9 + .4 * c, .9 - .4 * c], penche: .18 * c, saute: .6 * Math.abs(c), tete: -.12 * c, canne: .3 * c }); n0(t, w(9, 1), { Y: 350, larg: 860, t1: tW - .16 }); n(t, [tW, w(9, 4)], 300, 13); n2(t, tE, { Y: 480, larg: 560 }); } }; };
  });

  /* ---------- 10. Et BandLab ? Même pas mort : une main tend la facture ---------- */
  plan('montagne:nuit', TP[9], TP[10], g => {
    const to = R.tombe([['BANDLAB', 180, '#1f6fd6', .42], ['2015 - …', 100, '#0a0d14', .62]].slice(0, 1), { w: 6.2, h: 7.4 }), ma = A.main(font, '', { cote: 1, manche: 0x1f6fd6, L: 9 }), tk = B.ticket([['$14.99', '', '#e0202f'], ['/ MONTH', '']], { w: 5.2, pas: 1.5, titre: 'BANDLAB' }), pf = bouffeeD(g, 14), tN = w(10, 2), tM = w(10, 4), tB = w(10, 8), n = nom(g, ['NOT', 'DEAD!'], ['rouge', 'blanc'], 900), bras = new THREE.Group(); devant(to); devant(ma); devant(tk); tk.sort(1); ma.rotation.z = Math.PI / 2; bras.add(ma); g.add(to, bras, tk); lampe(g, 80, 0xfff0dc, [0, 12, 12]);
    return t => { const u = elan(inv(t, tM - .1, tM + .18)), v = elan(inv(t, tB - .12, tB + .2)); return { vide: true, seul: true, m: {}, calque: voile(.45, 760), secousse: secousses(t, [w(10, 1), 24], [tM, 60], [tB, 40]), vue: cles(t, {}, [[TP[9], pt([0, MN + 5, 0], 80, 1080, { az: -.12, el: .05 })], [TP[9], pt([0, MN + 5, 0], 88, 1080, { az: 0, el: .05 }), 1.1], [tM - .05, pt([0, MN + 5.4, 0], 96, 1080, { az: .05, el: .04 }), .2, sortie]]),
      avant: () => { to.position.set(-2.2, MN, -2.4); to.rotation.z = t > tM ? -.09 : .012 * Math.sin(t * 30) * inv(t, tN, tM); bras.visible = u > .01; bras.position.set(3.0, MN - 3.4 + 8.0 * u, 1.6); bras.rotation.z = .1 * Math.sin(t * 7) * u; pf(t, tM - .04, [3.0, MN + .6, 3], 1.1, .45); tk.visible = v > .02; bras.updateMatrixWorld(true); const h = ma.localToWorld(V(0, 0, 0)); tk.position.set(h.x - 1.9, h.y + 4.3, h.z - .4); tk.rotation.z = .1 * Math.sin(t * 7); tk.scale.setScalar(Math.max(.01, .92 * v)); n(t, [tN, tM], 350, 13, tB - .16); }, dessus: () => source('BandLab Studio, from Jan 22. Already paid in some regions.', 1512, inv(t, tB, tB + .12)) }; };
  });

  /* ---------- 11. Un son ne meurt que si personne ne l'entend ---------- */
  plan('iglooStudio', TP[10], TP[11], g => {
    const n = nom(g, ['NOBODY', 'HEARS', 'IT'], ['jaune', 'blanc', 'blanc'], 960), tD = w(11, 3); lampe(g, 26, 0x9fd0ff, [0, 9, 10]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.75, 1700), secousse: [0, 0], vue: cles(t, {}, [[TP[10], pt([0, IG + 1.85, ZC], 92, 1200, { az: .14, el: .16 })], [TP[10], pt([0, IG + 1.85, ZC], 106, 1190, { az: -.02, el: .12 }), 2.7]]),
      avant: () => { place(g, t, { sol: IG, k: 1 - .32 * doux(inv(t, w(11, 4), TP[11])), lu: .35 * (1 - inv(t, tD, TP[11])), bougies: false }); const s = SO[5]; if (s.parent !== g) g.add(s); s.visible = true; s.position.set(0, IG + .7, ZC - .1); s.rotation.set(-.08, 0, .05 * Math.sin(t * 1.6)); s.scale.setScalar(1.1); s.mine(t < tD + .1 || (t > w(11, 5) && t < w(11, 5) + .3) ? 'entrouvre' : 'dort').pose({ membres: false }); n(t, [w(11, 5), w(11, 6), w(11, 7)], 350, 13); } });
  });

  /* ---------- 12. Un autre cercueil arrive, la mascotte rouvre son livre ---------- */
  plan('banquise:libre', TP[11], FIN, g => {
    const qz = question(g, QUESTION), n = titre(g, 'NEXT!', 'rouge'), tQ = FIN - .42, arr = [tQ, tQ + .16], tN = w(12, 2); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => { const u = t - FIN, e = sortie(inv(t, TP[11] + .1, TP[11] + 1.25)), X = lerp(15, 0, e); return { horloge: u, vide: true, calque: voile(.5, 820), m: SM, secousse: secousses(t, [tN, 24 * inv(u, 0, -.12)]), vue: cles(t, {}, [[TP[11], pt([0, BL + 1.85, ZC], 78, 1225, { az: -.12, el: .07 })], [TP[11] + .7, CA1, 1.1, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.5, .1, .1, 0, .2], left: [.5, .1, .1, 0, .2], turn: .35, nod: .05 }]], p(w(12, 1), { ...LIRE, turn: .4, nod: 0 }, .3), p(w(12, 4), LIRE, .35)])); m.sway(u + 22, 1.6); mine(m, 'triste', t < tQ ? t : u); if (t > w(12, 1) - .05) lit(m, g); else { if (li.parent !== g) g.add(li); li.visible = false; } },
      avant: () => { invites(g, u); place(g, u, { x: X, y: .22 * Math.abs(Math.sin(t * 12)) * (1 - e) * (e > 0 ? 1 : 0) }); bo.forEach((b, i) => { b.position.x = (i ? 1 : -1) * 4.5; }); n(t, tN, { Y: 350, larg: 620, t1: tQ - .2 }); qz(u, 14, { arrive: k => t > arr[k] - .16 ? elan(inv(t, arr[k] - .16, arr[k])) : 0 }); } }; };
  });

  /* ---------- la question en petit, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~R.I.P.|~BandLab.', 2: "We're here|to say|~goodbye…|to the free studio.", 3: '~Lil Puddle|would like to say|~a few words.', 4: '“What am I|supposed to|~record on now?|~A CALCULATOR?!”', 5: "Then we open|the casket.|And it's|~not BandLab|in there.", 6: "~It's his songs.|A hundred|and twelve.|~Never dropped!", 7: "~CLEAR!|Three takes,|stalak dot app|cuts it|on the beat…|~it's ALIVE!", 8: 'Next day,|another one|gets up.|Then another one.', 9: "~Now grandma's|dancing.|~Worst funeral|~EVER.", 10: 'And BandLab?|~Not even dead!|It just sends you|a bill.', 11: 'A song|only dies|when nobody|hears it.', 12: "Okay… who's next?|Everybody,|one more time…" },
    ['say', 'free', 'studio.', 'supposed', 'casket.', 'hundred', 'twelve.', 'takes,', 'stalak.app', 'beat…', 'another', 'dancing.', 'BandLab?', 'bill.', 'song', 'dies', 'nobody', 'next?', 'Everybody,']);
  const image = (t, { nu = false, miniature = false } = {}) => { li.visible = false; CE.position.z = ZC; return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { bandeau('R.I.P. BANDLAB', inv(t, TP[1] + .02, TP[1] + .25) * (1 - inv(t, T7[0] - .2, T7[0] - .02))); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
