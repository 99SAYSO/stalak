// Vidéo « I'm glad BandLab is charging », version 2 (28/12/2026) : trois raisons, et une seule question du début à la fin : pourquoi la dernière raison, c'est moi ?
// Les boules de neige lancées par la foule restent figées en l'air tant que la troisième raison n'est pas dite. La voix commande tout : temps-r.json.
import { creerOutils, W, H, TAU, THREE, V, rng, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { APPEL, creerSerie } from './serie-bandlab.js';
import { babii310 } from '../../tools/mascotte3d/rappeurs-bandlab.js';
import { put, rbox, toon } from '../../tools/mascotte3d/decors.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-colere.js';
import * as G from '../../tools/mascotte3d/objets-glace.js';
import * as P from '../../tools/mascotte3d/objets-telephone.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';
import * as Z from '../../tools/mascotte3d/objets-chrono.js';

export { W, H };
export const IPS = 30; // les images et les temps musicaux sont dans temps-r.json (appel.py)

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: T.appel.images, battements: T.appel.temps, pause: { plan: 7, mot: 'beat.' } }), { sc, font, x, FIN, TP, TEMPS, bt, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p, auMicro, tientMicro } = se;
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne'), MN = sol('montagne:nuit');
  const repos = r => suite(0, [[-9, ['repos', r]]]);

  /* ---------- la foule, l'estrade et le voisin à la boule géante : au début et à la fin ---------- */
  const ps = M.petiteScene(), ph = se.portrait('#ff5c8a'), N = 30, fo = A.foule(N, ph, { dos: true }), pu = K.pupitre({ h: 2.5 }), VO = B.voisin(font), geante = devant(new THREE.Group()), ZS = -4, Y = BL + ps.plancher;
  const neige = toon(0xffffff, 0xcfe6ff, .14); { const m = put(geante, new THREE.SphereGeometry(1.75, 36, 28), neige, [0, 0, 0], { piece: 'geante' }); m.userData.perso = true; m.userData.fin = 1.3; }
  const R = Array.from({ length: N }, (_, i) => { const h = rng(i * 13 + 5), l = Math.floor(i / 6); return { x: ((i % 6) - 2.5 + (l % 2) * .5 + .2 * (h() - .5)) * 2.7, z: 3.2 + l * 2.5, h: h(), c: h() }; });
  // tourne(i, r) : 0, le bonhomme regarde ailleurs ; 1, il regarde l'estrade.
  const assemblee = (g, t, { bras = () => .15, saut = .12, tourne = () => 1 } = {}) => { for (const q of [ps, fo, pu]) { if (q.parent !== g) g.add(q); q.visible = true; } ps.position.set(0, BL, ZS); pu.position.set(0, Y, ZS + 1.9); fo.regle(i => { const r = R[i], s = Math.abs(Math.sin(bt(t) * Math.PI + r.h * 2)), k = tourne(i, r); return { x: r.x, y: BL + saut * s + .9 * Math.sin(k * Math.PI), z: ZS + 3 + r.z, ry: Math.PI + (r.c - .5) * .4 + (1 - k) * (r.c > .5 ? 1 : -1) * 2.0, penche: .05 * Math.sin(t * 5 + r.h * 6), ech: .95, bras: bras(i, r), bras2: bras(i, r) * (.6 + .4 * r.c) }; }); };
  const PV = { x: 4.4, y: BL, z: ZS + 3.6, s: .8, ry: -.75 }, LEVE = { right: [2.75, .3, .25, 0, .1], left: [2.75, .3, .25, 0, .1], nod: -.12 }, FACHE = { oeil: { haut: .3, pente: .4, px: -.3 }, sourcils: [.3, .3], leve: [0, 0], bec: .8 };
  const voisin = (g, t, { jette = 0, pl = PV } = {}) => { if (geante.parent !== g) g.add(geante); joue(g, VO, { ...pl, rz: .03 * Math.sin(t * 12) }, repos(jette > 0 ? { ...LEVE, right: [1.4, 1.4, .1, 0, .1], left: [1.4, 1.4, .1, 0, .1], nod: .1 } : LEVE), FACHE, .5 + .4 * Math.abs(Math.sin(t * 14)), 0); VO.tshirt(false).bonnet(false); geante.visible = jette < 1; geante.position.set(pl.x - .1 + .06 * Math.sin(t * 9), pl.y + 9.4 * pl.s + 1.2, pl.z); geante.rotation.set(0, 0, 0); geante.scale.setScalar(1); };

  /* ---------- les boules figées : c'est la question ouverte de la vidéo ---------- */
  // Un anneau de boules arrêtées autour de sa tête ; la plus grosse à un doigt du nez. [x, y, z, rayon] autour du point donné.
  const FIGEES = [[-3.3, 2.2, 1.6, .62], [-2.5, -1.7, 2.4, .5], [-4.1, -.3, 1.2, .74], [-1.6, 3.7, 1.0, .5], [1.5, 3.9, .8, .6], [3.4, 2.4, 1.5, .56], [4.2, .2, 1.1, .72], [2.7, -1.9, 2.3, .52], [-3.0, -3.7, 1.8, .6], [3.4, -3.8, 1.7, .64], [.2, -3.4, 2.8, .46], [-4.7, 3.9, .2, .56], [4.8, 4.0, .2, .6]];
  const figees = g => { const l = FIGEES.map((_, i) => { const m = put(g, new THREE.SphereGeometry(1, 24, 20), neige, [0, 0, 0], { piece: 'fig' + i }); Object.assign(m.userData, { fin: 1, perso: true }); const tr3 = [0, 1, 2].map(j => { const q = put(g, new THREE.CylinderGeometry(.09, .09, 1, 8), toon(0xffffff, 0xffffff, .5), [0, 0, 0], { piece: 'trait' + i, ombre: false }); Object.assign(q.userData, { fin: 0, perso: true, sansTrait: true }); return q; }); return { m, tr3 }; });
    // t0 : l'arrivée ; part : le moment où elles repartent ; k : le tremblement.
    return (t, [cx, cy, cz], { t0 = -9, part = 1e9, k = 0 } = {}) => l.forEach(({ m, tr3 }, i) => { const [a, b, c, r] = FIGEES[i], u = sortie(inv(t, t0 - .02, t0 + .2 + i * .012)), v = Math.max(0, t - part - i * .02) / .16, e = lerp(3.2, 1, u), tx = k * .09 * Math.sin(t * 71 + i * 3), ty = k * .09 * Math.cos(t * 63 + i * 5); m.visible = u > 0 && v < 1; tr3.forEach(q => { q.visible = false; }); if (!m.visible) return; const z = 1 - v * .85; m.position.set(cx + a * e * z + tx, cy + b * e * z + ty, cz + c + (e - 1) * 6 * (1 - 0) - v); m.scale.setScalar(r);
      const X = m.position; tr3.forEach((q, j) => { const d = Math.hypot(a, b) || 1, nx = a / d, ny = b / d, s = r * .55 * (j - 1); q.visible = u > .9 && v === 0; q.position.set(X.x + nx * (r + .55 + .16 * (j === 1 ? 1 : 0)) - ny * s, X.y + ny * (r + .55 + .16 * (j === 1 ? 1 : 0)) + nx * s, X.z); q.rotation.set(0, 0, Math.atan2(-nx, ny)); q.scale.set(1, j === 1 ? .8 : .5, 1); }); }); };

  /* ---------- la fiche du gamin mystère : une ombre sans visage, un « ? » ---------- */
  const FW = 6, FH = 7.4, dessinFiche = () => A.toile(600, 740, (c, L, Hh) => { const F = c.createLinearGradient(0, 0, 0, Hh); F.addColorStop(0, '#35a7ff'); F.addColorStop(1, '#0e3f8f'); c.fillStyle = F; c.fillRect(0, 0, L, Hh); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 34; for (let i = -4; i < 9; i++) { c.beginPath(); c.moveTo(i * 120, 0); c.lineTo(i * 120 + 400, Hh); c.stroke(); } c.fillStyle = '#0a0d14'; c.beginPath(); c.ellipse(300, 300, 138, 168, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(40, Hh); c.quadraticCurveTo(50, 520, 230, 500); c.lineTo(370, 500); c.quadraticCurveTo(550, 520, 560, Hh); c.closePath(); c.fill(); });
  const fiche = () => { const g = new THREE.Group(), f = devant(calme(new THREE.Group())), b = put(f, rbox(FW + 1.1, FH + 1.1, .4, .3), toon(0xffffff), [0, 0, -.25], { piece: 'fiche' }), i = A.plaque(FW, FH, .25, dessinFiche()); b.userData.fin = 1.4; i.userData.piece = 'ficheI'; i.userData.fin = .3; i.position.z = .02; f.add(i); const qm = calme(relief('?', { teinte: 'rouge', neige: true, fin: 1.6, prof: .3 })); qm.scale.setScalar(2.7); qm.position.set(0, .75, .5); f.add(qm); devant(f); g.add(f); g.qm = qm; g.f = f; return g; };

  /* ---------- « REASON 2 » : le chiffre tombe en énorme ---------- */
  const raison = (lieu, de, a, n, tn, c1, c2) => plan(lieu, de, a, g => {
    const S = sol(lieu), m = devant(calme(relief(String(n), { teinte: n === 3 ? 'rouge' : 'jaune', neige: true, graine: n, fin: 2.2, prof: .5 }))), tt = titre(g, 'REASON', 'blanc'), et = etoiles(g, 8, 1); g.add(m); lampe(g);
    return t => ({ vide: true, calque: rayons(t, c1, c2, 640, 1000), vignette: .14, m: { x: -2.9, z: .6, s: .8, sol: S, ry: .4 }, secousse: secousses(t, [de + .06, 34], [tn, 84]), vue: cles(t, {}, [[de, pt([0, S + 5, 0], 80, 1040, { az: .06 })], [de, pt([0, S + 5, 0], 90, 1040, { az: -.02 }), .8, sortie]]),
      regle: m2 => { applique(m2, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tn - .08, { left: [2.6, .5, .3, 0, .1, 1], right: [1.5, .7, .2, 0, .1], turn: .25, nod: -.06 }, .1)])); mine(m2, 'crie', t); },
      avant: () => { m.visible = t > tn - .12; if (m.visible) surEcran(m, 735, 1010, 12.2, 760 * tape(t, tn, .11, 2.3), { rz: -.06 + .02 * Math.sin(t * 6), ry: -.18 + .14 * Math.sin(t * 3) }); tt(t, de + .05, { Y: 350, larg: 860 }); et(t, [[-1.4, S + 8.6, 4], [4.4, S + 8.6, 4], [-.6, S + 2.6, 4], [4.6, S + 2.6, 4]], t > tn); }, dessus: () => flash(t, tn, .6, .08) });
  });
  const croix = g => { const m = devant(calme(relief('X', { teinte: 'rouge', fin: 1.8, prof: .3 }))); g.add(m); return (t, t0, { X = 540, Y = 900, h = 700, D: d = 11 } = {}) => { m.visible = t > t0 - .1; if (m.visible) surEcran(m, X, Y, d, h * tape(t, t0, .1, 1.9), { rz: .06 * Math.sin(t * 6), ry: .08 * Math.sin(t * 3) }); }; };

  /* ---------- 1. Il est CONTENT : toute la foule se retourne ---------- */
  const QUESTION = [["I'M", 'blanc', 230, 215, 250], ['GLAD', 'jaune', 685, 215, 520], ['BANDLAB', 'blanc', 420, 400, 620], ['IS', 'blanc', 850, 400, 150], ['CHARGING', 'rouge', 540, 585, 900]], T1 = [w(1, 0) + .05, w(1, 1), w(1, 2), w(1, 3), w(1, 4)], GROS = { 1: [960, 560] };
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Yy, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = T1[i + 1] - .13, z = b ? doux(inv(t, part, part + .14)) : 1, [L0, Y0] = b ?? [L, Yy]; surEcran(m, lerp(540, X, z), lerp(Y0, Yy, z), lerp(10, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const S1 = { x: -.4, z: ZS + .3, s: .8, sol: Y, ry: .06 }, CA1 = pt([0, BL + 5.4, ZS], 74, 1140, { az: .05, el: .07, roulis: -.006 }), FIERE = { right: [1.5, .5, .6, 0, .3], left: [1.5, .5, .6, 0, .3], nod: -.08 };
  const ailleurs = t => (i, r) => elan(inv(t, w(1, 1) + .05 + .22 * r.h, w(1, 1) + .3 + .22 * r.h)), tL = TP[1] - .16;
  plan('banquise:libre', 0, TP[1], g => {
    const mots = motParMot(g), tirs = Array.from({ length: 14 }, (_, i) => { const h = rng(i * 31 + 7); return [tL - .16 + i * .02, .5, [(h() - .5) * 13, BL + 3, ZS + 7 + 4 * h()], [S1.x + (h() - .5) * 6, Y + 2 + 6.5 * h(), ZS + 2.6], .42 + .22 * h()]; }), bo = K.boules(g, tirs); lampe(g, 75, 0xfff0dc, [0, 10, 5]);
    return t => ({ vide: true, calque: voile(.5, 860), m: S1, vue: cles(t, {}, [[0, CA1], [0, pt([0, BL + 5.4, ZS], 78, 1140, { az: -.02, el: .07 }), T1[1]], [T1[1], pt([0, BL + 5.4, ZS], 86, 1150, { az: .02, el: .06 }), .16, sortie], [T1[4], pt([0, BL + 5.4, ZS], 80, 1160, { az: -.04, el: .08 }), .4, doux]]), secousse: secousses(t, [T1[0], 16], [T1[1], 64], [T1[2], 20], [T1[4], 60]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', FIERE]], p(T1[1] - .06, { right: [2.6, .3, .3, 0, .1], left: [2.6, .3, .3, 0, .1], nod: -.14, tilt: .06 }, .12), p(T1[4] - .06, { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .04 }, .14)])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { assemblee(g, t, { bras: (i, r) => t < T1[2] ? .15 : .15 + .85 * Math.abs(Math.sin(t * 11 + r.h * 6)) * inv(t, T1[2], T1[4]), saut: .12 + .6 * inv(t, T1[2], T1[4]), tourne: ailleurs(t) }); voisin(g, t, {}); bo(t); mots(t); }, dessus: () => flash(t, T1[1], .4, .07) });
  });

  /* ---------- 2. Les boules se figent : trois raisons, et la dernière, c'est TOI ---------- */
  const T2B = w(2, 2) - .05, tY = w(2, 7), DOIGT = { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08 }, STOP = { right: [1.75, .55, .9, 0, .25], left: [1.75, .55, .9, 0, .25], nod: -.05 };
  plan('banquise:libre', TP[1], T2B, g => {
    const n = nom(g, ['3', 'REASONS'], ['jaune', 'blanc'], 980), f = figees(g); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .14, m: { x: 0, z: 0, s: .9, sol: BL }, secousse: secousses(t, [TP[1] + .16, 46], [w(2, 1), 26]), vue: cles(t, {}, [[TP[1], pt([0, BL + 5.6, 0], 82, 1040, { az: .22 })], [TP[1], pt([0, BL + 5.6, 0], 92, 1040, { az: -.12 }), .8, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.1, 1.1, 1.0, 0, .9], left: [2.1, 1.1, 1.0, 0, .9], nod: .2 }]], p(TP[1] + .02, STOP, .1)])); mine(m, t < TP[1] + .14 ? 'surpris' : 'crie', t); }, avant: () => { f(t, [0, BL + 6, 1], { t0: TP[1] - .08 }); n(t, [TP[1] + .05, w(2, 1)], 330, 11.5); }, dessus: () => flash(t, TP[1] + .16, .45, .07) });
  });
  plan('banquise:libre', T2B, TP[2], g => {
    const n = titre(g, 'YOU', 'rouge'), l = nom(g, ['THE', 'LAST', 'ONE'], ['blanc', 'jaune', 'blanc'], 900), f = figees(g); lampe(g);
    return t => { const la = t > tY - .1; return { vide: true, calque: rayons(t, la ? '#ff4a57' : '#1b2f66', la ? '#c8172a' : '#122350', 540, 1000), vignette: la ? .14 : .4, m: { x: 0, z: 0, s: .95, sol: BL }, secousse: secousses(t, [T2B + .04, 20], [tY, 90]), vue: cles(t, {}, [[T2B, pt([0, BL + 6.4, 0], 92, 1020, { az: .16 })], [T2B, pt([0, BL + 6.6, 0], 106, 1020, { az: .02 }), tY - T2B - .14], [tY - .12, pt([0, BL + 6.6, 0], 140, 1080, { az: 0 }), .12, entree]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.0, .5, 1.6, 0, .4], left: [.7, .3, 1.4, 0, .2], tilt: .1 }]], p(tY - .12, DOIGT, .12)])); m.sway(t + 22, 1.2); mine(m, la ? 'crie' : 'malicieux', t); }, avant: () => { f(t, [0, BL + 6.3, 1], { k: .3 }); l(t, [w(2, 3), w(2, 4), w(2, 5)], 330, 11.5, tY - .22); n(t, tY, { Y: 360, larg: 720, D: 11 }); }, dessus: () => flash(t, tY, .5, .08) }; };
  });

  /* ---------- 3. Une : l'appli n'a jamais été le problème. Un gamin avait la même ---------- */
  const T3B = w(3, 2) - .05, T3C = w(3, 8) - .05, T3D = w(3, 14) - .05, appli = P.ecranAppli();
  raison('montagne', TP[2], T3B, 1, w(3, 1), '#ffb81c', '#ff9500');
  plan('banquise:libre', T3B, T3C, g => {
    const te = devant(U.telGlace(appli, { coque: 0x14161f })), n1 = titre(g, 'THE PROBLEM?', 'blanc'), n2 = titre(g, 'NOPE!', 'rouge', { graine: 6 }), cr = croix(g), tN = w(3, 5), tP = w(3, 7); g.add(te); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 960), vignette: .12, m: { x: -3.3, z: 1, s: .72, sol: BL, ry: .4 }, secousse: secousses(t, [w(3, 3), 24], [tN, 70]), vue: cles(t, {}, [[T3B, pt([0, BL + 4.8, 0], 82, 1060, { az: .1 })], [T3B, pt([0, BL + 4.8, 0], 94, 1060, { az: -.05 }), T3C - T3B]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.95, -.15, -1.3, 0, .35], left: [1.9, 1.0, .3, 0, .1, 1], turn: .3 }]], p(tN - .08, { right: [1.2, 1.0, 1.2, 0, 1.0], left: [1.2, 1.0, 1.2, 0, 1.0], tilt: .1 }, .12)])); mine(m, t < tN ? 'surpris' : 'crie', t); },
      avant: () => { appli.peint(t, 1); te.position.set(1.4, BL + 4.7, 0); te.rotation.set(0, -.18 + .06 * Math.sin(t * 3), .03 * Math.sin(t * 4)); te.scale.setScalar(.98); n1(t, w(3, 3), { Y: 340, larg: 960, t1: tN - .14 }); n2(t, tN, { Y: 372, larg: 680 }); cr(t, tN, { X: 680, Y: 1010, h: 620 }); }, dessus: () => flash(t, tN, .4, .06) });
  });
  plan('montagne:nuit', T3C, T3D, g => {
    const c = fiche(), te = devant(U.telGlace(appli, { coque: 0x14161f })), n = nom(g, ['SAME', 'APP'], ['jaune', 'blanc'], 860), tS = w(3, 12); g.add(c, te); lampe(g, 60, 0xdcefff, [0, 12, 14]);
    return t => { const u = elan(inv(t, T3C - .05, T3C + .2)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1b2f66', '#122350', 540, 960), vignette: .35, secousse: secousses(t, [T3C + .12, 34], [tS, 40]), vue: cles(t, {}, [[T3C, pt([0, MN + 5, 0], 84, 1000)], [T3C, pt([0, MN + 5, 0], 96, 1000), 1.2]]),
      avant: () => { surEcran(c, 400, lerp(1900, 1000, u), 13, 98, { rz: -.05 + .02 * Math.sin(t * 5), ry: .2 * Math.sin(t * 2.2) }); c.qm.scale.setScalar(2.7 * (1 + .1 * pouls(t))); c.qm.rotation.z = .1 * Math.sin(t * 15); appli.peint(t, 1); te.visible = t > tS - .1; if (te.visible) surEcran(te, 850, 1190, 11.5, 54 * tape(t, tS, .1, 2), { rz: .12 + .02 * Math.sin(t * 6), ry: -.2 }); n(t, [tS, tS + .14], 380, 12); } }; };
  });
  const plat = () => devant(Q.disqueOr(font, { r: 3.2, metal: O.argent, sillon: 0x6f93c4, reflet: 0xffffff, texte: ['PLATI', 'NUM'], coul: 0x1f6fd6 }));
  plan('montagne', T3D, TP[3], g => {
    const c = fiche(), d = plat(), n = titre(g, 'PLATINUM!', 'blanc'), et = etoiles(g, 9, 1), tP = w(3, 17); g.add(c, d); lampe(g);
    return t => { const u = inv(t, tP - .2, tP); return { vide: true, seul: true, m: {}, calque: rayons(t, t < tP ? '#1b2f66' : '#1f8bff', t < tP ? '#122350' : '#0f5fd0', 540, 1000), vignette: .2, secousse: secousses(t, [T3D + .04, 20], [tP, 90]), vue: cles(t, {}, [[T3D, pt([0, MG + 5, 0], 88, 1000, { az: .06 })], [tP, pt([0, MG + 5, 0], 100, 1000, { az: -.03 }), .2, sortie]]),
      avant: () => { surEcran(c, 330, 960, 13.4, 92, { rz: -.07 + .02 * Math.sin(t * 5) - .1 * Math.exp(-Math.max(0, t - tP) * 8) * (t > tP ? 1 : 0), ry: .15 }); d.visible = u > 0; if (u > 0) surEcran(d, lerp(980, 730, u), lerp(-300, 1090, u * u), 11.6, 96 * (1 + .12 * Math.exp(-Math.max(0, t - tP) * 9)), { rz: .5 * (1 - u) + .06 * Math.sin(t * 5), ry: .3 * Math.sin(t * 4) }); n(t, tP, { Y: 340, larg: 960 }); et(t, [[-.8, MG + 7.6, 4], [4.6, MG + 7.6, 4], [4.8, MG + 1.4, 4], [.2, MG + 1.2, 4]], t > tP); }, dessus: () => flash(t, tP, .6, .08) }; };
  });

  /* ---------- 4. 310babii. Pas de studio : sa chambre, quinze minutes ---------- */
  // Lui, en personnage (règle du 29/12), avec la mascotte à côté : du moment où on dit son nom jusqu'à la fin de son histoire.
  const BA = babii310(); BA.root.traverse(m => { if (m.isMesh) m.userData.perso = true; });
  const HAUT = { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1] }, REPOS = { right: [.5, .3, .3, 0, .3], left: [.5, .3, .3, 0, .3] }, HAUSSE = { right: [1.5, .7, 1.2, 0, .3], left: [1.5, .7, 1.2, 0, .3], tilt: .12 };
  const lui = (g, t, pl, po = REPOS, nom = 'cool', v = 0) => { joue(g, BA, pl, po, nom, v, cligne(t, .4)); BA.sway(t + 22); BA.root.updateMatrixWorld(true); return BA; };
  const ami = (t, pl, po, mi) => ({ m: { z: .8, s: .54, ry: .3, ...pl }, regle: m => { applique(m, repos(po)); m.sway(t + 22, 1.6); mine(m, mi, t); } });
  const T4B = w(4, 2) - .04, T4C = w(4, 5) - .05, T4D = w(4, 7) - .05, tNo = w(4, 1);
  plan('montagne:nuit', TP[3], T4B, g => {
    const c = fiche(), n = titre(g, '310BABII', 'jaune'), et = etoiles(g, 8, 1), pf = bouffeeD(g, 14); g.add(c); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const v = Math.max(0, t - tNo), z = inv(t, TP[3], tNo), la = t > tNo; return { vide: true, calque: rayons(t, la ? '#ffb81c' : '#1b2f66', la ? '#ff9500' : '#122350', 540, 1000), vignette: .16, m: { x: -3.0, z: .8, s: .58, sol: MN, ry: .3, y: la ? 1.1 * Math.abs(Math.sin(v * 8)) * Math.exp(-v * 2.4) : -30 }, secousse: la ? secousses(t, [tNo, 80]) : [5 * z * Math.sin(t * 70), 5 * z * Math.cos(t * 61)], vue: cles(t, {}, [[TP[3], pt([0, MN + 5, 0], 90, 1080)], [tNo, pt([0, MN + 5, 0], 98, 1110), .3, sortie]]),
      regle: m => { applique(m, repos({ right: [2.5, .5, .3, 0, .1], left: [2.5, .5, .3, 0, .1], nod: -.1 })); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { lui(g, t, { x: .9, y: MN + (la ? .5 * Math.abs(Math.sin(v * 7)) * Math.exp(-v * 1.6) : -30), z: .4, s: .92, ry: -.08 }, HAUT, 'dents'); c.visible = v < .5; if (c.visible) surEcran(c, 540 + 900 * v * 2, 1000 - 14 * z - 1500 * v + 900 * v * v, 12 - 2 * Math.min(1, v * 4), 118 * (1 + v), { rz: .03 * Math.sin(t * 5) + (la ? 9 * v : .05 * z * Math.sin(t * 44)), ry: 8 * v }); c.qm.scale.setScalar(2.7 * (1 + .25 * z)); n(t, tNo, { Y: 385, larg: 960, D: 10.5, rz: -.03 }); pf(t, tNo, [0, MN + 5.6, 4], 1.4, .5); et(t, [[-4, MN + 8.2, 4], [4, MN + 8.2, 4], [-4, MN + 1.6, 4], [4, MN + 1.6, 4]], la); }, dessus: () => flash(t, tNo, .7, .08) }; };
  });
  plan('foire', T4B, T4C, g => {
    const FO = sol('foire'), n = nom(g, ['BIG', 'STUDIO?'], ['blanc', 'blanc'], 960), pi = M.piedMicro(5.6), n2 = titre(g, 'NO!', 'rouge'), cr = croix(g), tN = w(4, 4), en = [-1, 1].map(s => { const e = devant(new THREE.Group()); for (const [y, r, c2] of [[1.8, 1.25, 0x2b2f45], [4.6, .8, 0x2b2f45]]) { put(e, new THREE.CylinderGeometry(r, r, .3, 32), toon(c2), [0, y, 1.5], { rot: [Math.PI / 2, 0, 0], piece: 'hp' + s + y }); put(e, new THREE.CylinderGeometry(r * .45, r * .45, .4, 24), toon(0xffd23f), [0, y, 1.55], { rot: [Math.PI / 2, 0, 0], piece: 'hpc' + s + y }); } put(e, rbox(3.4, 6.4, 2.8, .3), toon(0x3a2a6b), [0, 3.1, 0], { piece: 'enc' + s }); devant(e); g.add(e); return e; }); g.add(devant(pi)); lampe(g, 60, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, ...ami(t, { x: -3.5, sol: FO, s: .46, z: 2.4 }, HAUSSE, t < tN ? 'surpris' : 'rire'), calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .14, secousse: secousses(t, [w(4, 3), 24], [tN, 80]), vue: cles(t, {}, [[T4B, pt([0, FO + 4.2, 0], 84, 1080, { az: .16 })], [T4B, pt([0, FO + 4.2, 0], 94, 1080, { az: -.05 }), 1]]),
      avant: () => { const b = Math.abs(Math.sin(t * 9)); en.forEach((e, i) => { e.position.set((i ? 1 : -1) * 3.5, FO, -1); e.rotation.y = (i ? -1 : 1) * .25; e.scale.set(1, 1 + .03 * b, 1); }); pi.position.set(-.9, FO, .6); lui(g, t, { x: 1.2, y: FO, z: .6, s: .74, ry: -.1 }, { ...HAUSSE, turn: .3 * Math.sin((t - T4B) * 9) }, t < tN ? 'pense' : 'malicieux'); n(t, [w(4, 2), w(4, 3)], 340, 12.5); cr(t, tN, { X: 360, Y: 850, h: 420 }); n2(t, tN + .06, { X: 360, Y: 850, larg: 340, D: 9.6 }); }, dessus: () => flash(t, tN, .45, .07) });
  });
  const lit = D.lit(), chr = devant(Z.chrono());
  plan('iglooStudio', T4C, T4D, g => {
    const n = titre(g, 'HIS BEDROOM', 'jaune'), tB = w(4, 6), te = devant(U.telGlace(appli, { coque: 0x14161f })), ore = Z.oreiller(); g.add(lit, te, ore); lampe(g, 44, 0xffe0b0, [0, 11, 12]);
    return t => ({ vide: true, ...ami(t, { x: -2.9, sol: IG, s: .5, z: 2.6 }, HAUT, 'rire'), calque: null, secousse: secousses(t, [T4C + .04, 24], [tB, 44]), vue: cles(t, {}, [[T4C, pt([0, IG + 3.4, 0], 80, 1120, { az: .14, el: .1 })], [T4C, pt([0, IG + 3.4, 0], 92, 1120, { az: -.02, el: .08 }), .8]]),
      avant: () => { appli.peint(t, 1); lit.visible = true; lit.position.set(0, IG, -1.5); const b = Math.abs(Math.sin(bt(t) * Math.PI)); lui(g, t, { x: .9, y: IG + .3 * b, z: 2.2, s: .78, ry: -.1 }, { ...REPOS, left: [1.7, .4, .8, 0, .35], tilt: .06 * Math.sin(bt(t) * Math.PI) }, 'chante', .3 + .7 * Math.abs(Math.sin(t * 14))); enMain(BA, 1, te, { k: -1, s: .4, ry: -.12, rz: -.06, dx: .2, dy: 1.0, dz: .5 }); ore.position.set(-3.2, IG + 3.6, 1.2); ore.rotation.set(-.3, .3, .1); n(t, tB, { Y: 340, larg: 980 }); } });
  });
  plan('montagne', T4D, TP[4], g => {
    const n = nom(g, ['15', 'MINUTES'], ['jaune', 'blanc'], 960), tM = w(4, 8), et = etoiles(g, 8, 1); g.add(chr); lampe(g);
    return t => { const k = doux(inv(t, T4D, tM + .12)), v = Math.max(0, t - tM - .12); return { vide: true, ...ami(t, { x: -3.6, sol: MG, s: .48, z: 2.4 }, HAUSSE, 'surpris'), calque: rayons(t, '#1fae5c', '#14823f', 540, 1000), vignette: .12, secousse: secousses(t, [w(4, 7), 26], [tM + .12, 60]), vue: cles(t, {}, [[T4D, pt([0, MG + 5, 0], 84, 1000)], [T4D, pt([0, MG + 5, 0], 100, 1000), 1.2]]),
      avant: () => { if (chr.parent !== g) g.add(chr); chr.visible = true; chr.regle(15 * (1 - k)); lui(g, t, { x: 2.85, y: MG, z: .8, s: .76, ry: -.3 }, v > 0 ? HAUT : { ...REPOS, turn: -.35 }, v > 0 ? 'rire' : 'malicieux'); surEcran(chr, 450, 940, 13.4, 70 * (1 + .1 * Math.exp(-v * 9) * (v > 0 ? 1 : 0)), { rz: v > 0 ? .12 * Math.sin(v * 52) * Math.exp(-v * 4) : .03 * Math.sin(t * 30), ry: .1 * Math.sin(t * 3) }); n(t, [w(4, 7), tM], 340, 12.5); et(t, [[-4, MG + 7.6, 4], [4, MG + 7.6, 4], [-4, MG + 1.6, 4], [4, MG + 1.6, 4]], v > 0); }, dessus: () => flash(t, tM + .12, .35, .06) }; };
  });

  /* ---------- 5. Deux : quand c'est gratuit, plus tu commences, moins tu finis ---------- */
  const T5B = w(5, 2) - .05, T5C = w(5, 10) - .05, tS5 = w(5, 9), tF5 = w(5, 13);
  raison('banquise:libre', TP[4], T5B, 2, w(5, 1), '#19b5c9', '#1290a5');
  plan('montagne', T5B, T5C, g => {
    const n = titre(g, 'FREE', 'vert'), af = affiche(g, '00', 'STARTED', 'jaune'), t0 = w(5, 5), so = Array.from({ length: 34 }, (_, i) => { const q = devant(D.pochette(i, { w: 3, h: .85, d: 2.2 })); g.add(q); return q; }); lampe(g);
    return t => { const k = inv(t, t0, tS5 + .1), nb = Math.floor(1 + 46 * k * k); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff5fa8', '#ff8a3d', 540, 960), vignette: .12, secousse: secousses(t, [w(5, 4), 34], [tS5, 50]), vue: cles(t, {}, [[T5B, pt([0, MG + 5, 0], 78, 1080, { az: .12 })], [T5B, pt([0, MG + 5.4, 0], 88, 1080, { az: -.05 }), 1.9]]),
      avant: () => { const b = Math.abs(Math.sin(t * 12)); joue(g, LP, { x: 0, y: MG + .3 * b, z: 1.4, s: .84, rz: .05 * Math.sin(t * 12) }, repos({ right: [2.3 + .5 * Math.sin(t * 25), .6, .4, 0, .1], left: [2.3 - .5 * Math.sin(t * 25), .6, .4, 0, .1] }), 'riche', .7 * b, 0);
        so.forEach((q, i) => { const a = t0 - .1 + (tS5 - t0 + .2) * Math.sqrt(i / 34), h = rng(i * 7 + 3), col = i % 6, l = Math.floor(i / 6), u = inv(t, a - .16, a); q.visible = u > 0; if (!q.visible) return; const cote = col < 3 ? -1 : 1; q.position.set(cote * (2.6 + (col % 3) * 1.5) + .3 * (h() - .5), MG + .45 + l * .87 + 9 * (1 - u) ** 2, -.6 - (col % 3) * .8); q.rotation.set(0, .3 * (h() - .5), .05 * (h() - .5) + (1 - u) * 1.5); }); n(t, w(5, 4), { Y: 385, larg: 600, t1: t0 + .1 }); af(t, nb, { Y: 385, larg: 300, t0: t0 + .24, tl: t0 + .24, sous: .5, coups: [tS5] }); } }; };
  });
  plan('montagne:nuit', T5C, TP[5], g => {
    const af = affiche(g, '0', 'FINISHED', 'rouge'), n = titre(g, 'FINISHED', 'blanc'), t0 = w(5, 10); lampe(g, 60, 0xdcefff, [0, 12, 14]); const so = Array.from({ length: 5 }, (_, i) => { const q = devant(D.pochette(i + 2, { w: 4.2, h: 1.1, d: 2.6 })); g.add(q); return q; });
    return t => { const c = [0, 1, 2, 3].map(i => lerp(w(5, 11), tF5 + .02, i / 3)), nb = 5 - c.filter(v => t > v).length; return { vide: true, seul: true, m: {}, calque: rayons(t, '#1b2f66', '#122350', 540, 960), vignette: .35, secousse: secousses(t, ...c.map((v, i) => [v, i === 3 ? 60 : 24])), vue: cles(t, {}, [[T5C, pt([0, MN + 5, 0], 84, 1080, { az: -.1 })], [T5C, pt([0, MN + 5, 0], 98, 1080, { az: .04 }), 1.1]]),
      avant: () => { joue(g, LP, { x: -2.6, y: MN, z: 1, s: .84, ry: .4 }, repos({ right: [1.7, .7, .7, 0, .4], left: [2.2, .6, .3, 0, .3], nod: .02 }), 'panique', .5 * Math.abs(Math.sin(t * 14)), 0); so.forEach((q, i) => { const j = 4 - i, v = j < 4 ? Math.max(0, t - c[j]) : 0; q.visible = v < .7; q.position.set(2 + 6 * v * (i % 2 ? 1 : .4), MN + .6 + i * 1.12 + 10 * v - 14 * v * v, 1 + 4 * v); q.rotation.set(5 * v, .15 * Math.sin(i * 3), -7 * v); }); af(t, nb, { Y: 345, larg: 130, t0: t0 + .03, tl: 1e9, coups: c }); n(t, t0 + .1, { Y: 505, larg: 700 }); } }; };
  });

  /* ---------- 6. Combien de sons dans ton téléphone ? Combien sont SORTIS ? ---------- */
  const T6B = w(6, 6) - .05, tO = w(6, 10);
  const ecranSons = U.ecranVif((c, L, Hh, t = 0) => { const F = c.createLinearGradient(0, 0, 0, Hh); F.addColorStop(0, '#23306b'); F.addColorStop(1, '#0c1230'); c.fillStyle = F; c.fillRect(0, 0, L, Hh); const C2 = ['#ff4fb4', '#35a7ff', '#ffb81c', '#8a4dff', '#2fc76a', '#ff5c6a'], d = (t * 900) % (104 * 6); for (let i = -1; i < 16; i++) { const y = i * 104 - (d % 104), j = i + Math.floor(d / 104); c.fillStyle = C2[((j % 6) + 6) % 6]; c.strokeStyle = '#0a0d14'; c.lineWidth = 7; c.beginPath(); c.roundRect(20, y, L - 40, 88, 22); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(52, y + 22); c.lineTo(52, y + 66); c.lineTo(88, y + 44); c.fill(); for (let q = 0; q < 14; q++) { const h = 14 + 40 * Math.abs(Math.sin(q * 1.9 + j * 2.3)); c.fillRect(112 + q * 20, y + 44 - h / 2, 11, h); } } });
  plan('montagne', TP[5], T6B, g => {
    const te = devant(U.telGlace(ecranSons, { coque: 0x14161f })), n = nom(g, ['HOW', 'MANY?'], ['blanc', 'jaune'], 900), so = Array.from({ length: 26 }, (_, i) => { const q = devant(D.pochette(i, { w: 2.6, h: .8, d: 2 })); g.add(q); return q; }); g.add(te); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 1000), vignette: .12, secousse: [5 * Math.sin(t * 61), 5 * Math.cos(t * 53)], vue: cles(t, {}, [[TP[5], pt([0, MG + 5, 0], 90, 1060, { az: -.08 })], [TP[5], pt([0, MG + 5, 0], 112, 1060, { az: .05 }), 1.2]]),
      avant: () => { ecranSons.peint(t); te.position.set(0, MG + 4.9, 0); te.rotation.set(0, .12 * Math.sin(t * 4), .04 * Math.sin(t * 34)); te.scale.setScalar(.95); so.forEach((q, i) => { const h = rng(i * 11 + 4), a = TP[5] - .5 + i * .06, u = (t - a) / .9, th = h() * TAU; q.visible = u > .16 && u < 1; if (!q.visible) return; q.position.set(Math.cos(th) * 7.5 * u, MG + 5 + Math.sin(th) * 7.5 * u + 2 * u, 1.4 + 5 * u); q.rotation.set(5 * u, 4 * u + i, 3 * u); q.scale.setScalar(.4 + .7 * u); }); n(t, [TP[5] + .04, w(6, 1)], 340, 11.4); } });
  });
  plan('montagne:nuit', T6B, TP[6], g => {
    const z0 = devant(calme(relief('0', { teinte: 'rouge', neige: true, fin: 2.2, prof: .5 }))), n = titre(g, 'OUT?', 'blanc'), pf = bouffeeD(g, 14); g.add(z0); lampe(g, 60, 0xdcefff, [0, 12, 14]);
    return t => { const la = t > tO, z = inv(t, T6B, tO); return { vide: true, seul: true, m: {}, calque: rayons(t, la ? '#3a0a18' : '#0c1430', la ? '#1c0510' : '#080d20', 540, 960), vignette: .5, secousse: la ? secousses(t, [tO, 96]) : [2 * z * Math.sin(t * 50), 2 * z * Math.cos(t * 43)], vue: cles(t, {}, [[T6B, pt([-.1, MN + 4.4, 0], 112, 1080, { az: .06 })], [T6B, pt([0, MN + 4.6, 0], 96, 1300, { az: 0 }), tO - T6B, doux]]),
      avant: () => { joue(g, LP, { x: la ? -2.7 : 0, y: MN, z: 0, s: la ? .74 : .9, ry: la ? .35 : 0 }, repos(la ? { right: [2.3, .5, .3, 0, .1], left: [2.3, .5, .3, 0, .1], nod: -.1 } : { right: [1.25, .6, 1.2, 0, .3], left: [.7, .3, 1.4, 0, .2], turn: -.2 * Math.sin(t * 7), nod: .04 }), la ? 'panique' : { oeil: { haut: .1, px: .34 * Math.sin(t * 9), py: .05 }, bouche: 'grince' }, .3, 0); z0.visible = t > tO - .12; if (z0.visible) surEcran(z0, 640, 1010, 11.5, 900 * tape(t, tO, .1, 2.2), { rz: .05 + .02 * Math.sin(t * 6), ry: .16 * Math.sin(t * 3) }); n(t, w(6, 7), { Y: 365, larg: 520, D: 10.8 }); }, dessus: () => flash(t, tO, .7, .08) }; };
  });

  /* ---------- 7. En choisir UN. Trois prises ; stalak.app ---------- */
  const T7 = [w(7, 2) + .2, w(7, 3) + .07, w(7, 3) + .37, w(7, 5) - .03], CLAC = 57.969 * TEMPS;
  plan('banquise:libre', TP[6], T7[0], g => {
    const so = calme(devant(D.pochette(0, { w: 4.6, h: 1.5, d: 2.4 }))), n = nom(g, ['PICK', 'ONE'], ['blanc', 'jaune'], 880), et = etoiles(g, 8, .9), t1 = w(7, 2); g.add(so); lampe(g);
    return t => { const u = elan(inv(t, TP[6] + .05, t1)); return { vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .12, m: { x: 0, z: 1, s: .86, sol: BL }, secousse: secousses(t, [t1, 60]), vue: cles(t, {}, [[TP[6], pt([0, BL + 5, 0], 84, 1130, { az: .06 })], [TP[6], pt([0, BL + 5, 0], 92, 1160, { az: -.03 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.0, 1.0, .4, 0, .4], left: [1.0, 1.0, .4, 0, .4], nod: .1 }]], p(w(7, 1), { right: [2.7, .35, .45, 0, .1], left: [2.7, .35, .45, 0, .1], nod: -.08 }, .16)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: () => { so.position.set(0, lerp(BL + 4, BL + 10.4, u), 3.2); so.rotation.set(.1, .3 * Math.sin(t * 5), .06 * Math.sin(t * 7)); so.scale.setScalar(.8 + .35 * u); n(t, [w(7, 1), t1], 330, 12); et(t, [[-3.4, BL + 11.6, 4], [3.4, BL + 11.2, 4], [-3.6, BL + 8.8, 4], [3.6, BL + 8.6, 4]], t > t1 - .05); }, dessus: () => flash(t, t1, .4, .06) }; };
  });
  se.troisPrises(T7, ['montagne', 'foire', 'banquise:libre']); se.montage(T7[3], TP[7], { clac: CLAC, nom: w(7, 5), neufs: [2, 4] });

  /* ---------- 8. Les boules sont toujours là, et elles tremblent. La troisième parle de toi ---------- */
  const T8B = w(8, 5) - .05;
  plan('banquise:libre', TP[7], T8B, g => {
    const n = titre(g, 'ABOUT YOU', 'jaune'), f = figees(g); lampe(g);
    return t => { const z = inv(t, TP[7], T8B); return { vide: true, calque: rayons(t, '#1b2f66', '#122350', 540, 1000), vignette: .4, m: { x: 0, z: 0, s: .92, sol: BL }, secousse: [4 * z * Math.sin(t * 66), 4 * z * Math.cos(t * 57)], vue: cles(t, {}, [[TP[7], pt([0, BL + 5.8, 0], 84, 1040, { az: -.3, el: .04 })], [TP[7], pt([0, BL + 6.2, 0], 106, 1040, { az: .04, el: .02 }), T8B - TP[7], doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', STOP]], p(w(8, 3), { right: [2.0, .5, 1.6, 0, .4], left: [1.75, .55, .9, 0, .25], tilt: .12 }, .2)])); mine(m, 'malicieux', t); }, avant: () => { f(t, [0, BL + 6.2, 1], { k: .3 + 1.4 * z }); n(t, w(8, 4), { Y: 320, larg: 940, D: 11 }); } }; };
  });
  raison('iglooStudio', T8B, TP[8], 3, w(8, 6), '#2a1650', '#1a0c36');

  /* ---------- 9. Après le 22 janvier, tu n'as plus d'excuses ---------- */
  const T9B = w(9, 3) - .05, tE = w(9, 6);
  plan('montagne', TP[8], T9B, g => {
    const a = calme(G.jour(font, 'JAN', '22')), n = titre(g, 'AFTER', 'blanc'), t2 = w(9, 2) + .1; g.add(a); lampe(g);
    return t => { const v = Math.max(0, t - t2); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff9500', '#ff7a1a', 540, 960), vignette: .14, secousse: secousses(t, [TP[8] + .1, 24], [t2, 80]), vue: cles(t, {}, [[0, pt([0, MG + 5, 0], 80, 1000)]]), avant: () => { const k = lerp(118, 134, inv(t, TP[8], t2)) * (1 + .16 * Math.exp(-v * 9) * (v > 0 ? 1 : 0)) * tape(t, TP[8] + .08, .1, 1.5); surEcran(a, 540, 980 - 3.4 * k, 13, k, { rz: .03 * Math.sin(t * 5) + .05 * Math.sin(v * 34) * Math.exp(-v * 7) }); n(t, TP[8] + .05, { Y: 330, larg: 680, D: 11 }); }, dessus: () => flash(t, t2, .5, .07) }; };
  });
  plan('banquise:libre', T9B, TP[9], g => {
    const n1 = titre(g, 'OUT OF', 'blanc'), n2 = titre(g, 'EXCUSES', 'rouge', { graine: 6 }), f = figees(g); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .14, m: { x: 0, z: 0, s: .95, sol: BL }, secousse: secousses(t, [w(9, 4), 26], [tE, 90]), vue: cles(t, {}, [[T9B, pt([0, BL + 6.2, 0], 104, 1080, { az: .1 })], [tE - .1, pt([0, BL + 6.4, 0], 142, 1130, { az: 0 }), .14, entree]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.1, 1.0, 1.2, 0, .6, 1], left: [.7, .3, 1.4, 0, .2] }]], p(tE - .12, DOIGT, .12)])); m.sway(t + 22, 1.2); mine(m, 'crie', t); }, avant: () => { f(t, [0, BL + 6.4, 1], { k: 1.2 }); n1(t, w(9, 4), { Y: 285, larg: 640, D: 11 }); n2(t, tE, { Y: 465, larg: 960, D: 11 }); }, dessus: () => flash(t, tE, .5, .08) });
  });

  /* ---------- 10. Maintenant, tu peux la lancer : tout repart, blanc, et on est revenu au début ---------- */
  const T10B = TP[10] - .04, tTh = w(10, 4), tB10 = T10B - .02;
  plan('banquise:libre', TP[9], T10B, g => {
    const n = titre(g, 'NOW!', 'jaune'), f = figees(g), pf = bouffeeD(g, 18), tN = w(10, 1); if (geante.parent !== g) g.add(geante); lampe(g);
    return t => { const u = inv(t, tTh, tB10); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, m: { x: 0, z: 0, s: .92, sol: BL }, secousse: secousses(t, [tN, 40], [tTh + .1, 70]), vue: cles(t, {}, [[TP[9], pt([0, BL + 5.8, 0], 84, 1060, { az: .1 })], [TP[9], pt([0, BL + 5.8, 0], 98, 1060, { az: -.04 }), 1.1]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.4, .7, .3, 0, .6], left: [1.4, .7, .3, 0, .6], nod: .08 }]], p(tN, { right: [1.75, 1.5, .1, 0, .05], left: [1.75, 1.5, .1, 0, .05], nod: -.12 }, .14)])); mine(m, t < tTh ? 'fier' : 'surpris', t); },
      avant: () => { f(t, [0, BL + 6, 1], { k: t < tTh ? 1.5 : 0, part: tTh }); pf(t, tTh + .16, [0, BL + 5.6, 3.4], 1.7, .4); n(t, tN, { Y: 340, larg: 720, t1: tTh }); if (geante.parent !== g) g.add(geante); geante.visible = u > 0; if (u > 0) surEcran(geante, 540, lerp(1500, 940, u), 9, lerp(60, 640, u ** 2.4), { rz: 4 * u }); } }; };
  });
  /* ---------- la fin commune à toutes les vidéos : « Comment SNIPPET » ---------- */
  se.appel(T10B, 11);

  /* ---------- les sous-titres, le rappel des trois raisons, l'image ---------- */
  const SOUS = sousTitres({ 1: "~I'm GLAD|~BandLab is|~charging.", 2: '~THREE reasons.|~And the last one|~is YOU.', 3: "~Reason ONE.|The app was never|the problem.|This kid|~had the same one.|~He's got|~a PLATINUM plaque.", 4: "That's|~310babii.|~Big studio? No.|~His BEDROOM.|~Fifteen MINUTES.", 5: "~Reason TWO.|~When it's free,|the more songs|~you START…|~the fewer|~you FINISH.", 6: 'How many songs|on your phone?|~Now…|how many|~are OUT?', 7: '~So pick ONE.|Three takes,|stalak dot app|cuts them|on the beat.', 8: 'Now, the one|~about you.|~Reason THREE…', 9: "~After January|~twenty-second,|~you're out|~of EXCUSES.", 10: '~Okay.|~NOW|you can|throw it.', 11: APPEL },
    ['app', 'problem.', 'kid', 'more', 'fewer', 'songs', 'phone?', 'many', 'takes,', 'stalak.app', 'beat.', 'one', 'throw']);
  const RAPPEL = [[1, T3B, TP[4]], [2, T5B, TP[6]]];
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { RAPPEL.forEach(([n, a, b]) => bandeau(`REASON ${n} OF 3`, inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[7] ? 1 : 0)); if (t >= T10B - .1) { x.fillStyle = `rgba(255,255,255,${t < T10B ? inv(t, T10B - .1, T10B) : 1 - inv(t, T10B, T10B + .22)})`; x.fillRect(0, 0, W, H); } SOUS(t); } });
  return { image, mesure: o.mesure, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
