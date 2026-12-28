// Vidéo « R.I.P. BandLab », version 2 (28/12/2026) : une enquête en trois indices. Qui est dans le cercueil, et qui l'a tué ?
// La voix commande tout : temps-s.json donne le début de chaque mot.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as R from '../../tools/mascotte3d/objets-enterrement.js';
import { loupe } from '../../tools/mascotte3d/objets-argent.js';

export { W, H };
export const IPS = 30, IMAGES = 860, BATTEMENTS = 74;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 7, mot: 'beat…' } }), { sc, font, x, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p } = se;
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne'), MN = sol('montagne:nuit'), FO = sol('foire'), CLAC = 44 * TEMPS;
  const repos = r => suite(0, [[-9, ['repos', r]]]), DOIGT = { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08 };

  /* ---------- la cérémonie : le cercueil, les bougies, les invités en noir (puis en couleurs) ---------- */
  const flammes = A.toile(200, 390, (c, L, Hh) => { c.fillStyle = '#0b1a44'; c.fillRect(0, 0, L, Hh); c.fillStyle = '#ff9a1f'; c.beginPath(); c.ellipse(L / 2, 190, 52, 100, 0, 0, TAU); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(L / 2, 220, 26, 56, 0, 0, TAU); c.fill(); });
  const N = 24, noirs = A.foule(N, flammes, { bonnets: [0x1a1d2b, 0x2a2f45], echarpes: [0x1a1d2b, 0x2a2f45] }), gais = A.foule(N, flammes), CE = R.cercueil(font), li = R.livre(font), bo = [-1, 1].map(() => R.bougie(2.2)), SO = Array.from({ length: 7 }, (_, i) => R.son(i)), ZC = 1.6; devant(li); devant(CE);
  const PL = Array.from({ length: N }, (_, i) => { const h = rng(i * 17 + 5); if (i < 8) { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); return { x: s * (6.6 + (r % 2) * 1.9), z: 3.2 - r * 1.8, ry: -s * .7, h: h() }; } const j = i - 8, l = Math.floor(j / 8); return { x: ((j % 8) - 3.5 + (l % 2) * .5) * 2.7, z: -4.4 - l * 2.4, ry: 0, h: h() }; });
  // gai : les bonnets de couleur ; bras, saut : de 0 à 1 ; recule : l'écart au cercueil ; sol : la hauteur du sol.
  const invites = (g, t, { sol = BL, gai = false, bras = () => .75, saut = .1, recule = 0, dz = 0 } = {}) => { const f = gai ? gais : noirs; for (const q of [noirs, gais]) { q.visible = q === f; } if (f.parent !== g) g.add(f); f.regle(i => { const r = PL[i], s = Math.abs(Math.sin(t / TEMPS * Math.PI / (gai ? 1 : 2) + (gai ? 0 : r.h * 2))); return { x: r.x * (1 + .3 * recule), y: sol + saut * s, z: r.z - 2 * recule + dz, ry: r.ry, penche: (gai ? .22 : .04) * Math.sin(t / TEMPS * Math.PI + (gai ? (i % 2) * Math.PI : r.h * 6)), ech: 1.05, bras: bras(i, r), bras2: gai ? .4 + .6 * s : .1 }; }); };
  const place = (g, t, { sol = BL, x: X = 0, k = 0, lu = 0, saute = 0, rz = 0, y = 0, bougies = true } = {}) => { if (CE.parent !== g) g.add(CE); CE.visible = true; CE.position.set(X, sol + y, ZC); CE.rotation.set(0, 0, rz); CE.scale.setScalar(1); CE.ouvre(k, saute).lueur(lu, t); bo.forEach((b, i) => { if (b.parent !== g) g.add(b); b.visible = bougies; b.position.set(X + (i ? 1 : -1) * 4.5, sol, ZC + 3.1); b.vacille(t + i); }); };
  const lit = (m, g, dy = 0) => { if (li.parent !== g) g.add(li); m.root.updateMatrixWorld(true); const a = m.arms[-1].hand.localToWorld(V(0, -.5, 0)), b = m.arms[1].hand.localToWorld(V(0, -.5, 0)); li.visible = true; li.position.copy(a.add(b).multiplyScalar(.5)); li.position.y += .05 + dy; li.position.z += .3; li.rotation.set(-.25, 0, 0); li.scale.setScalar(.82); };
  const LIRE = { right: [.62, 1.2, -.75, 0, .75], left: [.62, 1.2, -.75, 0, .75], nod: .1 }, SM = { x: 0, z: -2.0, s: .9, sol: BL + .7 };

  const indice = (lieu, de, a, n, tn, c1, c2) => plan(lieu, de, a, g => {
    const S = sol(lieu), m = devant(calme(relief(String(n), { teinte: n === 3 ? 'rouge' : 'jaune', neige: true, graine: n, fin: 2.2, prof: .5 }))), tt = titre(g, 'CLUE', 'blanc'), et = etoiles(g, 8, 1); g.add(m); lampe(g);
    return t => ({ vide: true, calque: rayons(t, c1, c2, 640, 1000), vignette: .14, m: { x: -2.9, z: .6, s: .8, sol: S, ry: .4 }, secousse: secousses(t, [de + .06, 34], [tn, 84]), vue: cles(t, {}, [[de, pt([0, S + 5, 0], 80, 1040, { az: .06 })], [de, pt([0, S + 5, 0], 90, 1040, { az: -.02 }), .8, sortie]]),
      regle: m2 => { applique(m2, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tn - .08, { left: [2.6, .5, .3, 0, .1, 1], right: [1.5, .7, .2, 0, .1], turn: .25, nod: -.06 }, .1)])); mine(m2, 'crie', t); },
      avant: () => { m.visible = t > tn - .12; if (m.visible) surEcran(m, 735, 1010, 12.2, 760 * tape(t, tn, .11, 2.3), { rz: -.06 + .02 * Math.sin(t * 6), ry: -.18 + .14 * Math.sin(t * 3) }); tt(t, de + .05, { Y: 350, larg: 700 }); et(t, [[-1.4, S + 8.6, 4], [4.4, S + 8.6, 4], [-.6, S + 2.6, 4], [4.6, S + 2.6, 4]], t > tn); }, dessus: () => flash(t, tn, .6, .08) });
  });

  /* ---------- 1. « R.I.P. BANDLAB », un mot à la fois ---------- */
  const QUESTION = [['R.I.P.', 'jaune', 540, 250, 760], ['BANDLAB', 'blanc', 540, 500, 960]], T1 = [w(1, 0) + .04, w(1, 1), 9], GROS = {};
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Yy, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = T1[i + 1] - .13, z = b ? doux(inv(t, part, part + .14)) : 1, [L0, Y0] = b ?? [L, Yy]; surEcran(m, lerp(540, X, z), lerp(Y0, Yy, z), lerp(10, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const CA1 = pt([0, BL + 1.85, ZC], 70, 1250, { az: .06, el: .09, roulis: -.006 });
  plan('banquise:libre', 0, TP[1], g => {
    const mots = motParMot(g); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => ({ vide: true, calque: voile(.5, 820), m: SM, secousse: secousses(t, [T1[0], 40], [T1[1], 74]), vue: cles(t, {}, [[0, CA1], [0, pt([0, BL + 1.85, ZC], 76, 1255, { az: -.02, el: .08, roulis: .004 }), T1[1] - .05], [T1[1] - .04, pt([0, BL + 1.85, ZC], 86, 1255, { az: .02, el: .07 }), .14, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', LIRE]], p(T1[1] - .05, { ...LIRE, nod: .26, bend: .06 }, .12)])); m.sway(t + 22, 1.6); mine(m, 'triste', t); lit(m, g); }, avant: () => { invites(g, t); place(g, t); mots(t); }, dessus: () => flash(t, T1[1], .4, .07) });
  });

  /* ---------- 2. Attends… le cercueil bouge : c'est pas BandLab dedans ---------- */
  const T2B = w(2, 2) - .05, tremble = (t, a) => .3 * Math.abs(Math.sin((t - a) * 21)) * (Math.sin((t - a) * 5) > -.3 ? 1 : 0);
  plan('banquise:libre', TP[1], T2B, g => {
    const n = titre(g, 'WAIT!', 'rouge'); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => ({ vide: true, calque: voile(.4, 760), m: { ...SM, z: -2.6 }, secousse: secousses(t, [TP[1] + .03, 50], [w(2, 1), 34]), vue: cles(t, {}, [[TP[1], pt([0, BL + 1.85, ZC], 78, 1215, { az: -.14, el: .09 })], [TP[1], pt([0, BL + 1.85, ZC], 90, 1215, { az: .02, el: .08 }), .6]]),
      regle: m => { applique(m, repos({ right: [2.2, .5, .3, 0, .1], left: [2.2, .5, .3, 0, .1], nod: .12, bend: -.06 })); mine(m, 'surpris', t); }, avant: () => { invites(g, t, { recule: .7 * sortie(inv(t, TP[1], TP[1] + .3)), bras: () => .3 }); place(g, t, { saute: tremble(t, TP[1]), rz: .02 * Math.sin(t * 44) }); n(t, w(2, 1), { Y: 330, larg: 760 }); } });
  });
  plan('montagne:nuit', T2B, TP[2], g => {
    const n = nom(g, ['NOT', 'BANDLAB'], ['rouge', 'blanc'], 960), qs = [0, 1, 2].map(i => { const m = devant(calme(relief('?', { teinte: ['jaune', 'rouge', 'jaune'][i], neige: true, graine: i, fin: 1.5 }))); g.add(m); return m; }), tN = w(2, 3); lampe(g, 90, 0xf2fbff, [0, 9, 10]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1b2f66', '#122350', 540, 1100), vignette: .3, secousse: secousses(t, [tN, 50], [w(2, 4), 50]), vue: cles(t, {}, [[T2B, pt([0, MN + 1.85, ZC], 74, 1180, { az: .14, el: .1 })], [T2B, pt([0, MN + 2.0, ZC], 94, 1180, { az: -.05, el: .08 }), 1.6]]),
      avant: () => { place(g, t, { sol: MN, saute: 1.6 * tremble(t, T2B), k: .05 * Math.abs(Math.sin(t * 17)), lu: .5, rz: .025 * Math.sin(t * 40) }); n(t, [tN, w(2, 4)], 350, 12.5); qs.forEach((m, i) => { const a = w(2, 5) + i * .16; m.visible = t > a - .08; if (m.visible) surEcran(m, [260, 540, 820][i], [760, 700, 760][i] + 14 * Math.sin(t * 6 + i), 10, 210 * tape(t, a, .08, 1.9), { rz: .16 * Math.sin(t * 7 + i * 2) }); }); } });
  });

  /* ---------- 3. Trois indices. Le dernier est dans ta poche ---------- */
  const T3B = w(3, 2) - .05, tPo = w(3, 7), LO = devant(loupe({ r: 1.7 }));
  plan('banquise:libre', TP[2], T3B, g => {
    const n = nom(g, ['3', 'CLUES'], ['jaune', 'blanc'], 900); g.add(LO); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .14, m: { x: 0, z: 1, s: .95, sol: BL }, secousse: secousses(t, [TP[2] + .06, 40], [w(3, 1), 34]), vue: cles(t, {}, [[TP[2], pt([0, BL + 6.6, 0], 104, 1030, { az: .08 })], [TP[2], pt([0, BL + 6.7, 0], 122, 1040, { az: -.03 }), .8, sortie]]),
      regle: m => { applique(m, repos({ right: [1.75, .7, .9, 0, .75], left: [.7, .3, 1.4, 0, .2], tilt: .1, nod: .02 })); mine(m, 'malicieux', t); }, avant: m => { if (LO.parent !== g) g.add(LO); m.root.updateMatrixWorld(true); const h = m.head.localToWorld(V(-.75, -.1, 3.1)); LO.visible = true; LO.position.set(h.x + .12 * Math.sin(t * 5), h.y + 1.25, h.z + .4); LO.rotation.set(0, 0, 1.35 + .05 * Math.sin(t * 5)); LO.scale.setScalar(.8); n(t, [TP[2] + .04, w(3, 1)], 330, 11.8); } });
  });
  // Trois cases, un « ? » dans chacune : la dernière, rouge, reste ouverte jusqu'à la fin.
  const cases = g => { const l = [0, 1, 2].map(i => { const b = new THREE.Group(), c = D.caseACocher(1.4); b.add(c); const k = relief('?', { teinte: i === 2 ? 'rouge' : 'jaune', fin: 1.3, prof: .16 }); k.scale.setScalar(1.05); k.position.z = .2; b.add(k); devant(calme(b)); g.add(b); return b; });
    return (t, t0, { Y = 590, k = 150, D: dd = 11.6, ecart = 300, gros = 0 } = {}) => l.forEach((b, i) => { b.visible = t > t0 + .07 * i - .1; if (!b.visible) return; const e = i === 2 ? 1 + .5 * gros + .08 * pouls(t) : 1 - .25 * gros; surEcran(b, 540 + (i - 1) * ecart, Y, i === 2 ? dd - .4 : dd, k * e * tape(t, t0 + .07 * i, .1, 1.7), { rz: .03 * Math.sin(t * 4 + i) + (i === 2 ? .08 * Math.sin(t * 19) : 0), ry: .1 * Math.sin(t * 2.6 + i) }); }); };
  plan('montagne', T3B, TP[3], g => {
    const ca = cases(g), n = titre(g, 'YOUR POCKET', 'rouge'); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 960), vignette: .14, m: { x: 0, z: 0, s: .95, sol: MG }, secousse: secousses(t, [T3B + .04, 24], [tPo, 84]), vue: cles(t, {}, [[T3B, pt([0, MG + 5.4, 0], 82, 1180, { az: -.1 })], [T3B, pt([0, MG + 5.6, 0], 90, 1180, { az: .03 }), tPo - T3B - .12], [tPo - .1, pt([0, MG + 6, 0], 116, 1230, { az: 0 }), .12, entree]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.4, .4, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: -.06 }]], p(tPo - .1, DOIGT, .12)])); m.sway(t + 22, 1.4); mine(m, t < tPo ? 'malicieux' : 'crie', t); }, avant: () => { ca(t, T3B + .06, { Y: 420, gros: doux(inv(t, w(3, 3) - .06, w(3, 3) + .1)), k: t > tPo - .1 ? .01 : 150 }); n(t, tPo, { Y: 360, larg: 980, D: 10.8 }); }, dessus: () => flash(t, tPo, .4, .07) });
  });

  /* ---------- 4. Un : BandLab est vivant, il envoie juste des factures ---------- */
  const T4B = w(4, 2) - .05, T4C = w(4, 4) - .05, factures = Array.from({ length: 9 }, () => { const k = B.ticket([['$14.99', '', '#e0202f'], ['/ MONTH', '']], { w: 5.2, pas: 1.5, titre: 'BANDLAB' }); devant(k); k.sort(1); return k; });
  indice('montagne', TP[3], T4B, 1, w(4, 1), '#ffb81c', '#ff9500');
  plan('montagne:nuit', T4B, T4C, g => {
    const to = R.tombe([['BANDLAB', 180, '#1f6fd6', .45]], { w: 6.8, h: 8 }), ma = A.main(font, '', { cote: 1, manche: 0x1f6fd6, L: 9 }), pf = bouffeeD(g, 14), n = titre(g, 'ALIVE!', 'vert'), tA = w(4, 3), bras = new THREE.Group(); devant(to); devant(ma); ma.rotation.z = Math.PI / 2; bras.add(ma); g.add(to, bras); lampe(g, 80, 0xfff0dc, [0, 12, 12]);
    return t => { const u = elan(inv(t, tA - .1, tA + .16)); return { vide: true, seul: true, m: {}, calque: t < tA ? voile(.45, 760) : rayons(t, '#1fae5c', '#14823f', 540, 1000), secousse: secousses(t, [tA, 90]), vue: cles(t, {}, [[T4B, pt([0, MN + 5, 0], 80, 1080, { az: -.12, el: .05 })], [tA - .05, pt([0, MN + 5.2, 0], 96, 1080, { az: .05, el: .04 }), .16, sortie], [tA + .12, pt([0, MN + 5.2, 0], 102, 1080, { az: .02, el: .04 }), .5]]),
      avant: () => { to.position.set(-2.0, MN, -2.4); to.rotation.z = t > tA ? -.1 : .015 * Math.sin(t * 34); bras.visible = u > .01; bras.position.set(2.6, MN - 3.4 + 8.2 * u, 1.6); bras.rotation.z = .14 * Math.sin(t * 13) * u; pf(t, tA - .02, [2.6, MN + .6, 3], 1.1, .45); n(t, tA, { Y: 395, larg: 760 }); }, dessus: () => flash(t, tA, .4, .07) }; };
  });
  plan('banquise:libre', T4C, TP[4], g => {
    const n = titre(g, 'BILLS!', 'jaune'), tB = w(4, 8); g.add(...factures); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, secousse: secousses(t, [T4C + .1, 34], [w(4, 7), 26], [tB, 50]), vue: cles(t, {}, [[T4C, pt([0, BL + 4.6, 0], 78, 1080, { az: .1 })], [T4C, pt([0, BL + 4.6, 0], 92, 1080, { az: -.04 }), 1.4]]),
      avant: () => { joue(g, LP, { x: 0, y: BL, z: 0, s: .9, rz: .05 * Math.sin(t * 13) }, repos({ right: [2.2, .8, .3, 0, .2], left: [2.2, .8, .3, 0, .2], nod: -.14 }), 'panique', .6 * Math.abs(Math.sin(t * 14)), 0);
        factures.forEach((k, i) => { if (k.parent !== g) g.add(k); const a = T4C + .04 + i * .13, u = inv(t, a - .3, a), v = Math.max(0, t - a), [X, Y, z] = [[270, 900, .1], [830, 960, -.14], [250, 1330, -.08], [820, 1360, .12], [540, 1420, .03], [150, 1120, .18], [930, 1180, -.2], [420, 1180, -.1], [690, 1200, .08]][i]; k.visible = u > 0; if (u > 0) surEcran(k, X, lerp(-500, Y, u * u) - 170, 10.6 - i * .16, 56, { rz: z + .08 * Math.sin(v * 24) * Math.exp(-v * 6) }); }); n(t, tB, { Y: 395, larg: 740, D: 8.8 }); } });
  });

  /* ---------- 5. Deux : écoute… quelque chose bouge là-dedans ---------- */
  const T5B = w(5, 2) - .05, T5C = w(5, 3) - .05, tMo = w(5, 4);
  indice('banquise:libre', TP[4], T5B, 2, w(5, 1), '#19b5c9', '#1290a5');
  plan('montagne:nuit', T5B, T5C, g => {
    const n = titre(g, 'SHH…'.replace('…', '...'), 'blanc'); lampe(g, 70, 0xdcefff, [0, 10, 10]);
    return t => ({ vide: true, calque: voile(.6, 900), vignette: .35, halo: .8, m: { x: -1.2, z: -1.0, s: .92, sol: MN, ry: .1 }, secousse: [0, 0], vue: cles(t, {}, [[T5B, pt([0, MN + 3.4, ZC], 92, 1120, { az: .1, el: .06 })], [T5B, pt([0, MN + 3.4, ZC], 108, 1120, { az: 0, el: .06 }), .55, doux]]),
      regle: m => { applique(m, repos({ right: [1.2, .7, .8, 0, .3], left: [2.0, .5, 1.6, 0, .4, 1], bend: .3, nod: .22, tilt: .34 })); mine(m, 'malicieux', t); }, avant: () => { place(g, t, { sol: MN, bougies: false }); n(t, T5B + .06, { Y: 375, larg: 480 }); } });
  });
  plan('banquise:libre', T5C, TP[5], g => {
    const n = nom(g, ['KNOCK', 'KNOCK'], ['jaune', 'rouge'], 980), et = etoiles(g, 8, .8), COUPS = [T5C + .1, tMo - .02, tMo + .24, tMo + .5]; lampe(g, 90, 0xf2fbff, [0, 9, 10]);
    return t => { const y = COUPS.reduce((a, c) => a + (t > c ? Math.exp(-(t - c) * 7) * Math.abs(Math.sin((t - c) * 13)) : 0), 0); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 1100), vignette: .16, secousse: secousses(t, ...COUPS.map((c, i) => [c, i ? 60 : 34])), vue: cles(t, {}, [[T5C, pt([0, BL + 2.4, ZC], 78, 1140, { az: -.12, el: .1 })], [T5C, pt([0, BL + 2.6, ZC], 98, 1140, { az: .05, el: .08 }), 1.3]]),
      avant: () => { place(g, t, { saute: 1.5 * y, y: .35 * y, rz: .05 * y * Math.sin(t * 40), lu: .5 * Math.min(1, y), k: .06 * y, bougies: false }); n(t, [COUPS[1], COUPS[2]], 385, 12); et(t, [[-4, BL + 5.6, 4], [4, BL + 5.6, 4], [-4.2, BL + 1.4, 5], [4.2, BL + 1.4, 5]], t > COUPS[1]); } }; };
  });

  /* ---------- 6. Des sons. Cent douze, tous avec la tête de Puddle ---------- */
  const T6B = w(6, 2) - .05, T6C = w(6, 6) - .05, tSo = w(6, 1), ta = R.tasSons(112), etages = new THREE.Group(); etages.add(ta);
  const dansLaBoite = (g, t, S, nb = 3, mi = 'dort') => SO.slice(0, nb).forEach((s, i) => { if (s.parent !== g) g.add(s); s.visible = true; s.position.set((i - 1) * 2.7 - .1, S + .95 + .06 * Math.sin(t * 3 + i), ZC - .2 - .1 * (i % 2)); s.rotation.set(-.16, 0, [.1, -.05, -.1][i] + .03 * Math.sin(t * 2.5 + i * 2)); s.scale.setScalar(.98); s.mine(mi).pose({ membres: false }); });
  plan('banquise:libre', TP[5], T6B, g => {
    const n = titre(g, 'SONGS?!', 'jaune'), pf = bouffeeD(g, 12); lampe(g, 90, 0xbfe6ff, [0, 9, 12]);
    return t => { const k = elan(inv(t, TP[5], tSo)); return { vide: true, calque: rayons(t, '#1fa8e8', '#1277c4', 540, 1100), vignette: .12, m: { x: 0, z: -2.0, s: .98, sol: BL + .4 }, secousse: secousses(t, [tSo, 84]), vue: cles(t, {}, [[TP[5], pt([0, BL + 1.85, ZC], 80, 1190, { az: .1, el: .16 })], [tSo - .06, pt([0, BL + 2.6, ZC], 100, 1130, { az: -.02, el: .2 }), .16, sortie], [tSo + .1, pt([0, BL + 2.6, ZC], 108, 1130, { az: .02, el: .2 }), .6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.75, 1.0, .1, 0, .1], left: [.75, 1.0, .1, 0, .1], nod: .3, bend: .3 }]], p(TP[5] + .06, { right: [2.4, .5, .3, 0, .1], left: [2.4, .5, .3, 0, .1], nod: .16 }, .16)])); mine(m, 'surpris', t); }, avant: () => { place(g, t, { k, lu: k, bougies: false }); dansLaBoite(g, t, BL); n(t, tSo, { Y: 390, larg: 800 }); }, dessus: () => flash(t, tSo, .5, .08) }; };
  });
  plan('foire', T6B, T6C, g => {
    const af = affiche(g, '000', 'SONGS'), tE = w(6, 5); lampe(g, 50, 0xfff0dc, [0, 12, 15]);
    return t => { const k = 112 * doux(inv(t, T6B - .1, tE + .12)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff5c8a', '#e0306a', 540, 1000), vignette: .12, secousse: secousses(t, [tE + .12, 70]), vue: cles(t, {}, [[T6B, pt([0, FO, 0], 66, 1370, { az: -.12, el: .03 })], [T6B, pt([0, FO, 0], 75, 1390, { az: .04, el: .03 }), 1.1]]),
      avant: () => { if (etages.parent !== g) g.add(etages); etages.visible = true; etages.position.set(0, FO, 0); ta.montre(k, t); af(t, Math.max(1, Math.round(k)), { Y: 345, larg: 380, t0: T6B + .04, tl: T6B + .1, sous: .5, coups: [tE + .12] }); } }; };
  });
  plan('montagne', T6C, TP[6], g => {
    const n = nom(g, ["PUDDLE'S", 'FACE!'], ['jaune', 'blanc'], 980), tF = w(6, 11), t0 = w(6, 10); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 1000), vignette: .12, secousse: secousses(t, [T6C + .04, 24], [t0, 40], [tF, 50]), vue: cles(t, {}, [[T6C, pt([0, MG + 3.6, 1], 74, 1130, { az: .1, el: .05 })], [t0 - .08, pt([0, MG + 3.6, 1], 88, 1150, { az: -.02, el: .05 }), .18, sortie], [tF, pt([0, MG + 3.6, 1], 96, 1160, { az: .02, el: .05 }), .5]]),
      avant: () => { joue(g, LP, { x: 0, y: MG, z: -.6, s: .92 }, suite(t, [[-9, ['repos', { right: [1.25, .6, 1.2, 0, .3], left: [.7, .3, 1.4, 0, .2], turn: -.3 * Math.sin((t - T6C) * 8) }]], p(t0 - .05, { right: [2.4, .5, .3, 0, .1], left: [2.4, .5, .3, 0, .1], nod: -.1 }, .12)]), t < t0 ? 'surpris' : 'panique', .4 * Math.abs(Math.sin(t * 13)), 0); SO.slice(0, 4).forEach((s, i) => { if (s.parent !== g) g.add(s); const a = T6C + .02 + i * .13, u = elan(inv(t, a - .1, a + .14)); s.visible = u > .05; const sd = i % 2 ? 1 : -1, r = i < 2 ? 0 : 1; s.position.set(sd * (2.7 + r * .7), MG + (r ? 4.5 : 0), 1.6 - r * 2.2); s.rotation.set(0, -sd * .18, .05 * Math.sin(t * 9 + i)); s.scale.setScalar(.92 * Math.max(.05, u)); s.mine(t < t0 ? 'entrouvre' : 'ouvre').pose({ bras: [.8 + .3 * Math.sin(t * 11 + i), .8 - .3 * Math.sin(t * 11 + i)], membres: true }); }); n(t, [t0, tF], 385, 11.6); } });
  });

  /* ---------- 7. On peut en sauver un ? Trois prises, stalak.app ; il est vivant ---------- */
  const T7 = [w(7, 3) + .16, w(7, 3) + .44, w(7, 3) + .72, w(7, 6) - .03], T7C = w(7, 14) - .04;
  plan('banquise:libre', TP[6], T7[0], g => {
    const n = titre(g, 'SAVE ONE?', 'jaune'), te = [0, 1].map(() => { const e = U.ecranBatterie(); e.peint(100, true); const q = devant(U.telGlace(e, { coque: 0x14161f })); g.add(q); return q; }), ec = Array.from({ length: 6 }, () => { const e = devant(calme(O.eclat(1, 0xfff3b0))); g.add(e); return e; }), tZ = w(7, 3); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => ({ vide: true, calque: rayons(t, '#ffd23f', '#ffb000', 540, 1000), vignette: .12, m: { ...SM, s: .94 }, secousse: secousses(t, [TP[6] + .02, 30], [tZ, 70]), vue: cles(t, {}, [[TP[6], pt([0, BL + 6, 0], 80, 1050, { az: .06, el: .08 })], [tZ - .08, pt([0, BL + 5.7, 0], 90, 1050, { az: -.02, el: .08 }), .1, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.7, 1.0, .6, 0, .7], left: [1.7, 1.0, .6, 0, .7], nod: -.1, bend: -.1 }]], p(tZ - .12, { right: [.75, 1.0, .1, 0, .3], left: [.75, 1.0, .1, 0, .3], nod: .24, bend: .26 }, .1)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: m => { place(g, t, { k: 1, lu: 1, bougies: false, y: t > tZ ? .5 * Math.abs(Math.sin((t - tZ) * 16)) * Math.exp(-(t - tZ) * 5) : 0 }); te.forEach((q, i) => { enMain(m, i ? 1 : -1, q, { k: -.8, s: .4, rz: (i ? -1 : 1) * .2, dy: .4, dz: .6 }); }); ec.forEach((e, i) => { const u = (t - tZ) / .32, a = i / 6 * TAU + .4; e.visible = u > .05 && u < .9; if (e.visible) surEcran(e, 540 + Math.cos(a) * (200 + 330 * u), 1080 + Math.sin(a) * (120 + 240 * u), 9, 120 * Math.sin(u * Math.PI)); }); n(t, TP[6] + .06, { Y: 350, larg: 920, k0: 1.5 }); } });
  });
  se.troisPrises(T7, ['foire', 'montagne', 'banquise:libre']);
  se.montage(T7[3], T7C, { clac: CLAC, nom: w(7, 6), neufs: [2, 4] });
  plan('banquise:libre', T7C, TP[7], g => {
    const tA = w(7, 15), n1 = titre(g, "IT'S", 'blanc'), n = titre(g, 'ALIVE!', 'vert'), et = etoiles(g, 8, 1); lampe(g, 90, 0xbfe6ff, [0, 8, 11]);
    return t => { const u = elan(inv(t, tA - .12, tA + .14)); return { vide: true, seul: true, m: {}, calque: t < tA ? voile(.5, 760) : rayons(t, '#2fc76a', '#169048', 540, 1000), secousse: secousses(t, [T7C + .02, 24], [tA, 66]), vue: cles(t, {}, [[T7C, pt([0, BL + 5, ZC], 108, 1080, { az: -.05, el: .1 })], [tA - .1, pt([0, BL + 5.2, ZC], 122, 1040, { az: .03, el: .08 }), .16, sortie], [tA + .1, pt([0, BL + 5.2, ZC], 130, 1040, { az: 0, el: .08 }), .7]]),
      avant: () => { place(g, t, { k: 1, lu: 1, bougies: false }); const s = SO[0]; if (s.parent !== g) g.add(s); s.visible = true; s.position.set(0, BL + .5 + 1.5 * u, ZC - .1); s.rotation.set(0, 0, .03 * Math.sin(t * 24) * (t < tA ? 1 : 0)); s.scale.setScalar(1.15); s.mine(t < T7C + .16 ? 'dort' : t < tA ? 'entrouvre' : 'ouvre').pose({ membres: t >= tA - .06, bras: [1.0 * u, 1.0 * u], saute: t > tA ? .5 * Math.abs(Math.sin((t - tA) * 11)) : 0 }); n1(t, T7C + .02, { Y: 235, larg: 300 }); n(t, tA, { Y: 430, larg: 780 }); et(t, [[-3.4, BL + 8, 4], [3.4, BL + 8, 4], [-3.4, BL + 5, 5], [3.4, BL + 5, 5]], t > tA); } }; };
  });


  /* ---------- 8. Alors qui a tué les autres ? Le tueur ne le sait même pas ---------- */
  const T8B = w(8, 5) - .05, T8C = w(8, 9) - .05, T8D = w(8, 14) - .05;
  plan('banquise:libre', TP[7], T8B, g => {
    const n1 = titre(g, 'WHO KILLED', 'blanc'), n2 = titre(g, 'THE REST?', 'rouge', { graine: 6 }); lampe(g, 90, 0xdcefff, [0, 11, 8]);
    return t => ({ vide: true, calque: voile(.6, 900), halo: .8, vignette: .35, m: { ...SM, z: -1.4 }, secousse: secousses(t, [w(8, 2), 40], [w(8, 4), 80]), vue: cles(t, {}, [[TP[7], pt([0, BL + 2.6, ZC], 74, 1160, { az: -.2, el: .09 })], [TP[7], pt([0, BL + 2.9, ZC], 88, 1160, { az: .04, el: .08 }), 1.1]]),
      regle: m => { applique(m, repos({ right: [1.75, .7, .9, 0, .75], left: [.7, .3, 1.4, 0, .2], tilt: .1, turn: .4 * Math.sin((t - TP[7]) * 5), nod: .06 })); mine(m, 'malicieux', t); }, avant: m => { invites(g, t, { recule: .35, bras: () => .2 }); place(g, t, { k: 1, lu: .5, bougies: false }); dansLaBoite(g, t, BL); if (LO.parent !== g) g.add(LO); m.root.updateMatrixWorld(true); const h = m.head.localToWorld(V(-.75, -.1, 3.1)); LO.visible = true; LO.position.set(h.x, h.y + 1.1, h.z + .4); LO.rotation.set(0, 0, 1.35); LO.scale.setScalar(.76); n1(t, w(8, 2), { Y: 300, larg: 860 }); n2(t, w(8, 4), { Y: 475, larg: 860 }); } });
  });
  plan('montagne', T8B, T8C, g => {
    const n0 = titre(g, 'YOU KNOW...', 'blanc', { graine: 4 }), n = titre(g, 'CRAZY PART?', 'jaune'), tC = w(8, 8); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff5fa8', '#ff8a3d', 540, 960), vignette: .14, m: { x: 0, z: 0, s: .95, sol: MG }, secousse: secousses(t, [T8B + .04, 24], [tC, 60]), vue: cles(t, {}, [[T8B, pt([0, MG + 6.2, 0], 98, 1080, { az: .14 })], [tC - .1, pt([0, MG + 6.7, 0], 142, 1140, { az: -.02 }), .14, sortie], [tC + .06, pt([0, MG + 6.7, 0], 150, 1140, { az: 0 }), .6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.0, .5, 1.6, 0, .4], left: [.7, .3, 1.4, 0, .2], tilt: .16, turn: .2 }]], p(tC - .1, { right: [1.9, 1.0, .2, 0, .1], left: [1.9, 1.0, .2, 0, .1], nod: .04 }, .12)])); m.sway(t + 22, 1.4); mine(m, t < tC ? 'malicieux' : 'crie', t); }, avant: () => { n0(t, w(8, 5), { Y: 345, larg: 820, D: 10.8, t1: tC - .14 }); n(t, tC, { Y: 345, larg: 980, D: 10.6 }); } });
  });
  plan('montagne:nuit', T8C, T8D, g => {
    const n = titre(g, 'KILLER?', 'rouge'), n2 = titre(g, 'NO IDEA!', 'blanc'), tK = w(8, 13), do2 = [-1, 1].map(s => { const m = devant(A.main(font, "", { cote: -s, manche: 0x1f6fd6, L: 11 })); g.add(m); return m; }); lampe(g, 70, 0xfff0dc, [0, 12, 12]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#3a0a18', '#1c0510', 540, 1000), vignette: .35, secousse: secousses(t, [w(8, 10), 50], [tK, 50]), vue: cles(t, {}, [[T8C, pt([0, MN + 4.8, 0], 82, 1080, { az: -.08 })], [T8C, pt([0, MN + 4.8, 0], 98, 1080, { az: .03 }), 1.4]]),
      avant: () => { joue(g, LP, { x: 0, y: MN, z: 0, s: .9 }, suite(t, [[-9, ['repos', { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75], turn: .3 * Math.sin(t * 9) }]], p(tK - .06, { right: [1.2, 1.0, 1.2, 0, 1.0], left: [1.2, 1.0, 1.2, 0, 1.0], tilt: .14, nod: -.08 }, .12)]), t < w(8, 10) ? 'cool' : 'surpris', .3, 0); do2.forEach((m, i) => { const s = i ? 1 : -1, u = elan(inv(t, w(8, 10) - .1, w(8, 10) + .14)); m.visible = u > .03; surEcran(m, 540 + s * (lerp(1100, 335, u) + 12 * Math.sin(t * 15)), 1010 + 90 * i, 11, 84, { rz: s * -.05 }); }); n(t, w(8, 10), { Y: 340, larg: 780, t1: tK - .12 }); n2(t, tK, { Y: 340, larg: 860 }); } });
  });
  indice('iglooStudio', T8D, TP[8], 3, w(8, 15), '#2a1650', '#1a0c36');

  /* ---------- 9. Regarde ton téléphone : il y en a combien, dedans ? ---------- */
  const ecranSons = U.ecranVif((c, L, Hh, t = 0) => { const F = c.createLinearGradient(0, 0, 0, Hh); F.addColorStop(0, '#23306b'); F.addColorStop(1, '#0c1230'); c.fillStyle = F; c.fillRect(0, 0, L, Hh); const C2 = ['#ff4fb4', '#35a7ff', '#ffb81c', '#8a4dff', '#2fc76a', '#ff5c6a'], d = (t * 900) % (104 * 6); for (let i = -1; i < 16; i++) { const y = i * 104 - (d % 104), j = i + Math.floor(d / 104); c.fillStyle = C2[((j % 6) + 6) % 6]; c.strokeStyle = '#0a0d14'; c.lineWidth = 7; c.beginPath(); c.roundRect(20, y, L - 40, 88, 22); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(52, y + 22); c.lineTo(52, y + 66); c.lineTo(88, y + 44); c.fill(); for (let q = 0; q < 14; q++) { const h = 14 + 40 * Math.abs(Math.sin(q * 1.9 + j * 2.3)); c.fillRect(112 + q * 20, y + 44 - h / 2, 11, h); } } });
  plan('montagne:nuit', TP[8], TP[9], g => {
    const te = devant(U.telGlace(ecranSons, { coque: 0x14161f })), n1 = titre(g, 'YOUR PHONE', 'jaune'), n2 = titre(g, 'HOW MANY?', 'rouge'), tP = w(9, 2), tH = w(9, 4); g.add(te); lampe(g, 60, 0xdcefff, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#1b2f66', '#0c1430', 540, 1000), vignette: .35, secousse: t < tP ? [0, 0] : secousses(t, [tP, 60], [tH, 50]), vue: cles(t, {}, [[TP[8], pt([0, MN + 5, 0], 84, 1090, { az: -.12 })], [tP - .05, pt([0, MN + 5, 0], 100, 1090, { az: .03 }), .16, sortie], [tH, pt([0, MN + 5, 0], 116, 1100, { az: 0 }), .8]]),
      avant: () => { ecranSons.peint(Math.max(0, t - tP) * (t > tH ? 1.6 : 1)); const u = elan(inv(t, TP[8] - .05, TP[8] + .2)); te.position.set(0, MN + 4.9 - 8 * (1 - u), 0); te.rotation.set(0, .1 * Math.sin(t * 4), .03 * Math.sin(t * 38)); te.scale.setScalar(.96); n1(t, tP, { Y: 340, larg: 920, t1: tH - .14 }); n2(t, tH, { Y: 340, larg: 900 }); }, dessus: () => flash(t, tP, .4, .07) });
  });

  /* ---------- 10. C'était TOI. À qui le tour ? Un autre cercueil arrive ---------- */
  const T10B = w(10, 4) - .06, tY = w(10, 3);
  plan('banquise:libre', TP[9], T10B, g => {
    const n0 = titre(g, 'IT WAS...', 'blanc'), n = titre(g, 'YOU', 'rouge'); lampe(g);
    return t => { const la = t > tY - .1; return { vide: true, calque: rayons(t, la ? '#ff4a57' : '#1b2f66', la ? '#c8172a' : '#122350', 540, 1000), vignette: la ? .14 : .4, m: { x: 0, z: 0, s: .95, sol: BL }, secousse: secousses(t, [w(10, 1), 20], [tY, 100]), vue: cles(t, {}, [[TP[9], pt([0, BL + 6.2, 0], 92, 1060, { az: .14 })], [TP[9], pt([0, BL + 6.4, 0], 108, 1060, { az: .02 }), tY - TP[9] - .12], [tY - .1, pt([0, BL + 6.6, 0], 148, 1130, { az: 0 }), .12, entree]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [.95, -.15, -1.3, 0, .35], nod: .1 }]], p(tY - .12, DOIGT, .12)])); m.sway(t + 22, 1.2); mine(m, la ? 'crie' : 'malicieux', t); }, avant: () => { n0(t, w(10, 1), { Y: 340, larg: 780, D: 11, t1: tY - .16 }); n(t, tY, { Y: 365, larg: 740, D: 10.6 }); }, dessus: () => flash(t, tY, .6, .09) }; };
  });
  plan('banquise:libre', T10B, FIN, g => {
    const n = titre(g, 'NEXT?', 'jaune'), tN = w(10, 6); lampe(g, 90, 0xfff0dc, [0, 11, 8]);
    return t => { const u = t - FIN, e = sortie(inv(t, T10B, T10B + .6)), X = lerp(15, 0, e); return { horloge: u, vide: true, calque: voile(.5, 820), m: SM, secousse: secousses(t, [T10B + .55, 24 * inv(u, 0, -.12)]), vue: cles(t, {}, [[T10B, pt([0, BL + 1.85, ZC], 66, 1225, { az: -.12, el: .07 })], [T10B + .1, CA1, FIN - T10B - .16, doux]]),
      regle: m => { applique(m, repos(LIRE)); m.sway(u + 22, 1.6); mine(m, 'triste', u); lit(m, g); }, avant: () => { invites(g, u); place(g, u, { x: X, y: .22 * Math.abs(Math.sin(t * 12)) * (1 - e) }); bo.forEach((b, i) => { b.position.x = (i ? 1 : -1) * 4.5; }); n(t, tN - .08, { Y: 330, larg: 640, t1: FIN - .15 }); } }; };
  });

  /* ---------- les sous-titres, le rappel des indices, l'image ---------- */
  const SOUS = sousTitres({ 1: '~R.I.P.|~BandLab.', 2: "~But wait…|that's not|~BandLab|in the casket.", 3: "~THREE clues.|The last one's|~in your|~POCKET.", 4: "~Clue ONE.|~BandLab's alive.|It just starts|sending|~bills.", 5: "~Clue TWO.|~Listen…|something's|MOVING in there.", 6: "~It's SONGS.|A hundred|and twelve.|And they all have|~Puddle's face.", 7: "~Can we|~save ONE?|Three takes.|stalak dot app|cuts them|on the beat…|~It's ALIVE!", 8: "~So who killed|~the rest?|~You know|~what's CRAZY?|The killer|doesn't even|~KNOW.|~Clue THREE…", 9: '~Check your PHONE.|~How many|~are in there?', 10: "~Yeah.|~It was YOU.|~Okay… who's next?" },
    ['last', 'sending', 'MOVING', 'hundred', 'twelve.', 'all', 'ONE?', 'takes.', 'stalak.app', 'beat…', 'killer', 'casket.']);
  const RAPPEL = [[1, T4B, TP[4]], [2, T5B, T7[0]]];
  const image = (t, { nu = false, miniature = false } = {}) => { li.visible = false; CE.position.z = ZC; return o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { RAPPEL.forEach(([n, a, b]) => bandeau(`CLUE ${n} OF 3`, inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < T7C ? 1 : 0)); SOUS(t); } }); };
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
