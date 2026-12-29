// Vidéo « BandLab's free studio is shutting down. And it's better that way. » (29/12/2026). La question ouverte : pourquoi c'est mieux ? Le compteur « OUT: 0 »
// reste à l'écran tant qu'aucun son n'est sorti ; les sons sont gelés dans des glaçons. La voix commande tout : temps-ferme.json.
import { creerOutils, W, H, TAU, THREE, V, C, rng, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { APPEL, creerSerie } from './serie-bandlab.js';
import { put, rbox, toon, telephone } from '../../tools/mascotte3d/decors.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as F from '../../tools/mascotte3d/objets-fermeture.js';
import * as G from '../../tools/mascotte3d/objets-glace.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';

export { W, H };
export const IPS = 30;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: T.appel.images, battements: T.appel.temps, pause: T.provisoire ? null : { plan: 12, mot: 'start.' } }), { sc, font, x, FIN, TP, TEMPS, TM, w, cles, secousses, surEcran, px, calme, mine, sousTitres, source, texte, plan, relief } = o;
  const tr = creerTroupe(o, base), { devant, etoiles, rayons, voile, bouffee, tape, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, pt, p } = se;
  const sol = l => sc.lieu(l).sol, BL = sol('banquise:libre'), IG = sol('iglooStudio'), MN = sol('montagne:nuit'), lieuB = 'banquise:libre';
  const ex = await Promise.all([8, 60, 134, 150, 168, 200, 214, 232, 250, 376, 392, 410, 428].map(async n => { const i = new Image(); i.src = `${base}exemple/f${String(n).padStart(4, '0')}.jpg`; await i.decode(); return i; }));
  const DOIGT = { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08 }, HAUT = { right: [2.6, .3, .3, 0, .1], left: [2.6, .3, .3, 0, .1], nod: -.12 }, HANCHES = { right: [.7, .3, 1.4, 0, .2], left: [.7, .3, 1.4, 0, .2] };

  // La place de chaque chose (demande du 29/12, 11 h 49, /spacing-reels.md) : titre de Y 225 à 412, yeux de la mascotte à 655, sous-titres à 1050, objet du bas de 1158 à 1480,
  // compteur à 1535 ; rien d'important hors de X 150 à 930.
  const OEIL = 8, yeux = (sol, ppu, { x = 0, y = 0, z = 0, s = .9, ...r } = {}) => pt([x, sol + y + OEIL * s, z], ppu, 655, r);
  // Des mots qui arrivent un par un avec la voix. rangs : une ou deux lignes de [mot, couleur, instant] ; la taille se règle seule pour rester dans la zone. t1 : ils repartent tous ensemble.
  const phrase = (g, rangs, t1 = 1e9, { D = 12, Y0 = 318, haut = rangs.length > 1 ? 82 : 128, larg = 730, e = .34 } = {}) => { const l = rangs.flatMap((r, j) => { const m = r.map(([q, c, t0], i) => ({ f: titre(g, q, c, { graine: i + 2 + j }), t0 })), tot = m.reduce((a, q) => a + q.f.larg, 0) + e * (m.length - 1), k = Math.min(haut, larg / tot); let X = 540 - tot * k / 2; return m.map(q => { const L = q.f.larg * k, o = { ...q, L, X: X + L / 2, Y: Y0 + (rangs.length > 1 ? (j - .5) * 98 : 0) }; X += L + e * k; return o; }); });
    return t => l.forEach(({ f, t0, L, X, Y }, i) => f(t, t0, { X, Y, larg: L, D: D + (i % 3) * .15, rz: i % 2 ? .012 : -.012, t1, k0: 1.16 })); };

  /* ---------- le compteur « OUT », la question qui reste ---------- */
  const T4 = w(4, 4), T5 = w(5, 2) - .03, sorti = t => { const l = [w(10, 1), w(10, 2), w(10, 3)]; return l.filter(v => t >= v).length; };
  const hud = t => { if (t < T5 || t >= TP[10]) return; const a = elan(inv(t, T5 - .02, T5 + .12)) * (1 - inv(t, TP[10] - .15, TP[10])), n = sorti(t), c = [w(10, 1), w(10, 2), w(10, 3)].reduce((s, v) => s + (t > v ? .22 * Math.exp(-(t - v) * 9) : 0), 1); if (a <= 0) return; x.save(); x.translate(540, 1535); x.scale(a * c * .9, a * c * .9); x.beginPath(); x.roundRect(-172, -58, 344, 116, 58); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.roundRect(-163, -49, 326, 98, 49); x.fillStyle = '#fff'; x.fill(); x.textBaseline = 'middle'; x.font = '400 76px "Lilita One"'; x.textAlign = 'left'; x.fillStyle = C.encre; x.fillText('OUT:', -124, 5); x.fillStyle = n ? '#1fa85a' : '#e0202f'; x.fillText(String(n), 74, 5); x.restore(); };

  /* ---------- 1. Le rideau de fer tombe derrière la mascotte ---------- */
  const tD = w(1, 5), tA = w(1, 6), tB = w(1, 8);
  plan(lieuB, 0, TP[1], g => {
    const r = F.rideau(font, { enseigne: '' }), pf = bouffeeD(g, 16); ta = F.tuileAppli('bandlab', { c: 4 }); devant(ta); g.add(r, ta); r.position.set(0, BL, -5); lampe(g, 40, 0xfff0dc, [-3, 12, 10]);
    const a = phrase(g, [[["BANDLAB'S", 'blanc', w(1, 0) + .04]], [['FREE', 'jaune', w(1, 1)], ['STUDIO', 'blanc', w(1, 2)]]], w(1, 3) - .16), a2 = phrase(g, [[['IS', 'blanc', w(1, 3)], ['SHUTTING', 'blanc', w(1, 4)]], [['DOWN', 'rouge', tD]]], tA - .1);
    const b = phrase(g, [[["IT'S", 'blanc', w(1, 7)], ['BETTER', 'jaune', tB]], [['THAT', 'blanc', w(1, 9)], ['WAY', 'blanc', w(1, 10)]]]);
    return t => { const k = entree(inv(t, tD - .34, tD)), ap = Math.max(0, t - tD), reb = ap > 0 ? .05 * Math.exp(-ap * 9) * Math.abs(Math.sin(ap * 17)) : 0; return { vide: true, calque: voile(.55, 900), vignette: .2, m: { x: 0, z: 0, s: .85, sol: BL }, vue: cles(t, {}, [[0, yeux(BL, 84, { s: .85, az: .08 })], [0, yeux(BL, 88, { s: .85, az: -.03 }), tA, sortie], [tB - .1, yeux(BL, 92, { s: .85 }), .35, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...HANCHES, turn: -.1 }]], p(tD - .04, { right: [1.9, .5, 1.3, 0, .4], left: [1.9, .5, 1.3, 0, .4], nod: .12, squash: .08 }, .1), p(tB - .1, { right: [1.45, .75, 0, 0, .3], left: [1.45, .75, 0, 0, .3], nod: -.12 }, .16)])); m.sway(t + 22, 1.6); mine(m, t < tD ? 'crie' : t < tA ? 'surpris' : 'rire', t); },
      avant: () => { r.tombe(.12 + .88 * k - reb); ta.casse(inv(t, tD - .02, tD + .2)); const pe = ap > 0 ? -.14 * (1 - Math.exp(-ap * 5) * Math.cos(ap * 9)) : 0; surEcran(ta, 540, 1318 + 6 * Math.sin(t * 2.6) + (ap > 0 ? 14 * sortie(inv(ap, 0, .3)) : 0), 9, 68, { rz: pe, ry: -.1 + .06 * Math.sin(t * 2) }); pf(t, tD, [0, BL + .7, -3.4], 1.15, .5); a(t); a2(t); b(t); }, dessus: () => flash(t, tD, .5, .08) }; };
  });

  /* ---------- 2. « C'est TOI qui fais tout faux » : le doigt vers nous ---------- */
  const tW = w(2, 5);
  plan(lieuB, TP[1], TP[2], g => {
    const a = phrase(g, [[["YOU'RE", 'blanc', w(2, 1)], ['DOING IT', 'blanc', w(2, 3)]], [['WRONG', 'rouge', tW]]]), b = phrase(g, [[['SINCE DAY ONE', 'jaune', w(2, 6)]]], 1e9, { D: 8, Y0: 1370, haut: 110, larg: 640 }); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 760), vignette: .14, m: { x: 0, z: 0, s: .95, sol: BL }, vue: cles(t, {}, [[TP[1], yeux(BL, 74, { s: .95, az: .22 })], [TP[1], yeux(BL, 80, { s: .95, az: .02 }), .6, sortie], [tW - .1, yeux(BL, 85, { s: .95 }), .35, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...HANCHES, turn: .5 }]], p(TP[1] + .02, { ...HANCHES, turn: .1 }, .25), p(w(2, 1) - .08, { right: [.62, 1.3, .1, 0, .05, 1], left: [.7, .3, 1.4, 0, .2], bend: .16, nod: -.1, lean: .04 }, .18)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); }, avant: () => { a(t); b(t); }, dessus: () => flash(t, tW, .4, .07) });
  });

  /* ---------- 3. Combien de sons ? Les glaçons s'empilent ---------- */
  const NG = 42, t100 = w(3, 5), t200 = w(3, 7), nb = t => t < t100 ? lerp(0, 60, sortie(inv(t, TP[2] + .1, t100))) : t < t200 ? lerp(60, 100, sortie(inv(t, t100, t100 + .4))) : lerp(100, 200, sortie(inv(t, t200, t200 + .55)));
  const mur = F.murGlacons(NG, { col: 6, c: 2.2, appli: 'bandlab' });
  plan(lieuB, TP[2], TP[3], g => {
    const c = affiche(g, '000', 'SONGS', 'jaune', 'blanc'), dv = devant(mur); g.add(dv); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const v = nb(t); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .14, m: { x: 0, z: 3.4, s: .85, sol: BL }, vue: cles(t, {}, [[TP[2], yeux(BL, 80, { s: .85, z: 3.4, az: .1 })], [TP[2], yeux(BL, 84, { s: .85, z: 3.4, az: -.05 }), 1.6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.1, 1.0, 1.2, 0, .6, 1], left: [.7, .3, 1.4, 0, .2], turn: .1 }]], p(t100, { ...HANCHES, turn: -.35, nod: -.2 }, .2), p(t200, { right: [1.9, .5, 1.3, 0, .4], left: [1.9, .5, 1.3, 0, .4], nod: -.2, turn: .2 }, .2)])); m.sway(t + 22, 1.6); mine(m, t < t200 ? 'crie' : 'surpris', t); },
      avant: () => { if (mur.parent !== g) g.add(mur); mur.position.set(0, BL - 6.6, -1.4); mur.montre(lerp(3, NG + 5, v / 200)); c(t, v, { Y: 292, larg: 300, D: 11, t0: TP[2] + .1, coups: [t100, t200] }); } }; };
  });

  /* ---------- 4. Tout s'arrête. « OUT: 0 » ---------- */
  plan(lieuB, TP[3], T5, g => {
    const a = phrase(g, [[['HOW MANY', 'blanc', w(4, 1)]], [['ARE', 'blanc', w(4, 3)], ['OUT?', 'rouge', T4]]], T4 + .5), z = devant(calme(relief('0', { teinte: 'rouge', neige: true, fin: 2.2, prof: .5 }))); g.add(z); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const u = doux(inv(t, T4 + .52, T5 - .02)), vu = t > T4 + .08 && u < 1; return { vide: true, calque: rayons(t * .2, '#17326e', '#102555', 540, 1000), vignette: .35, m: { x: 0, z: 3.4, s: .85, sol: BL }, vue: cles(t, {}, [[TP[3], yeux(BL, 84, { s: .85, z: 3.4, az: -.05 })], [TP[3], yeux(BL, 90, { s: .85, z: 3.4 }), 1.2, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...HANCHES, tilt: .16, nod: .06 }]], p(w(4, 1), DOIGT, .2)])); m.sway(t + 22, .8); mine(m, 'malicieux', t); },
      avant: () => { if (mur.parent !== g) g.add(mur); mur.position.set(0, BL - 6.6, -1.4); mur.montre(NG + 5); a(t); z.visible = vu; if (vu) surEcran(z, lerp(540, 606, u), lerp(1318, 1535, u), 9, lerp(310, 60, u) * tape(t, T4 + .18, .1, 1.8), { ry: .2 * Math.sin(t * 3) }); }, dessus: () => flash(t, T4 + .18, .4, .07) }; };
  });

  /* ---------- 5. La chose oubliée : un glaçon vide, un point d'interrogation ---------- */
  const vide = F.glaconSon(0, { vide: true, signe: '?', c: 5.4 }), tN = w(5, 7);
  plan(lieuB, T5, TP[5], g => {
    const a = phrase(g, [[['BIG ARTISTS', 'blanc', w(5, 5)]], [['NEVER', 'rouge', tN], ['FORGET', 'blanc', w(5, 8)]]]), et = etoiles(g, 6, .8); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#5b27c4', 640, 1000), vignette: .14, m: { x: 0, z: .4, s: .85, sol: BL }, vue: cles(t, {}, [[T5, yeux(BL, 82, { s: .85, az: .12 })], [T5, yeux(BL, 90, { s: .85, az: -.04 }), 2, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...HANCHES, turn: .4 }]], p(w(5, 2), { ...HANCHES, nod: .1, tilt: .08 }, .2), p(tN - .06, { ...HANCHES, right: [2.1, .6, .6, 0, .2, 1], turn: .05 }, .2)])); m.sway(t + 22, 1.4); mine(m, 'crie', t); },
      avant: () => { if (vide.parent !== g) g.add(vide); vide.fond(0); devant(vide); { const k = elan(inv(t, T5, T5 + .22)) * .6 + .4, ec = 48 * k; surEcran(vide, 540, 1318 + 8 * Math.sin(t * 3) + 2.7 * ec, 8.5, ec, { ry: -.12 + .1 * Math.sin(t * 2) }); } a(t); et(t, [[-4.2, BL + 8.6, 3], [4.2, BL + 8.2, 3], [4.3, BL + 3.6, 3]], t > w(5, 2)); } });
  });

  /* ---------- 6. La maison de disques gèle un son FINI ---------- */
  const tF = w(6, 5), tFi = w(6, 7);
  plan('montagne:nuit', TP[5], TP[6], g => {
    const d = devant(Q.disqueOr(font, { r: 2.45, texte: ['FINISHED', 'SONG'] })), gl = G.blocGlace({ w: 6.2, h: 6.4, d: 2.6 }), m = devant(A.main(font, 'LABEL', { cote: -1, corps: 1.25 })), a = phrase(g, [[['THE LABEL', 'blanc', w(6, 3)]], [['FROZE IT', 'jaune', tF]]]), pf = bouffeeD(g, 16); g.add(d, gl, m); lampe(g, 60, 0xffffff, [-2, 14, 12]);
    return t => { const k = inv(t, tF - .04, tF + .22), av = doux(inv(t, w(6, 3) - .1, tF)); return { vide: true, seul: true, m: {}, calque: rayons(t * (t < tF ? 1 : .25), t < tF ? '#ffb81c' : '#1b3f8f', t < tF ? '#ff9500' : '#12296b', 540, 1060), vignette: .22, vue: cles(t, {}, [[TP[5], pt([-.2, MN + 5.3, 0], 74, 725, { az: .12 })], [TP[5], pt([-.2, MN + 5.3, 0], 81, 725, { az: -.05 }), 2.4]]),
      avant: () => { d.position.set(-.9, MN + 5.45 + (t < tF ? .25 * Math.sin(t * 4) : 0), 0); d.rotation.set(0, t < tF ? .45 * Math.sin(t * 2.4) : -.12, 0); gl.visible = k > 0; gl.position.set(-.9, MN + 3.05, 0); gl.scale.set(.86, Math.max(.02, .76 * sortie(k)), .86); gl.luit?.(t); m.position.set(lerp(9, 1.7, av), MN + 7.0 + .12 * Math.sin(t * 3), 2.6); m.rotation.set(0, .1, -.12); m.scale.setScalar(1.05); pf(t, tF, [2.4, MN + 6, 3], 1.5, .5); a(t); }, dessus: () => flash(t, tF, .5, .08) }; };
  });

  /* ---------- 7. Le « ? » était un téléphone : pas de bruit, pas de sortie ---------- */
  const eBuzz = F.ecranBuzz(), telB = telephone(eBuzz, { w: 5.2, h: 9.2 }), tNo = w(7, 3);
  plan(lieuB, TP[6], TP[7], g => {
    const a = phrase(g, [[['NO BUZZ?', 'blanc', w(7, 0) + .03]], [['NO RELEASE', 'rouge', tNo]]]); ta = F.tuileAppli('tiktok', { c: 2.7 }); devant(telB); g.add(telB, ta); lampe(g);
    return t => { const u = elan(inv(t, TP[6], TP[6] + .24)); return { vide: true, calque: rayons(t, '#8a4dff', '#5b27c4', 640, 1000), vignette: .14, m: { x: -2.3, z: .4, s: .8, sol: BL, ry: .3 }, vue: cles(t, {}, [[TP[6], yeux(BL, 84, { s: .8, az: -.04 })], [TP[6], yeux(BL, 88, { s: .8, az: .06 }), 1.3, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.55, .8, .2, 0, .1, 1], right: [.7, .3, 1.4, 0, .2], turn: .3 }]], p(tNo - .06, { right: [1.3, 1.1, 1.0, 0, .2], left: [1.3, 1.1, 1.0, 0, .2], nod: .08 }, .16)])); m.sway(t + 22, 1.4); mine(m, 'crie', t); },
      avant: () => { if (telB.parent !== g) g.add(telB); eBuzz.peint(inv(t, TP[6] + .1, tNo), t); telB.position.set(2.15, BL + 4.4, 1.2); telB.rotation.set(0, -.2 + Math.PI * 2 * (1 - u), .03); telB.scale.setScalar(.25 + .5 * u); const v = elan(inv(t, w(7, 1) - .08, w(7, 1) + .14)); ta.visible = v > 0; ta.position.set(2.1, BL + 6.2 + .1 * Math.sin(t * 3), 2.4); ta.rotation.set(0, -.25, .04 - .06 * Math.sin(t * 2.4)); ta.scale.setScalar(Math.max(.01, .8 * v)); ta.casse(inv(t, tNo - .02, tNo + .15)); a(t); }, dessus: () => flash(t, TP[6] + .02, .35, .08) }; };
  });

  /* ---------- 8. UN snippet basique, enterré sous 100 000 sons ---------- */
  const eBas = F.ecranBasique(), telV = telephone(eBas, { w: 4.6, h: 8 }), ava = F.avalanche(280, { rx: 7.6, ry: 10.6, z0: 1.4 }), t1 = w(8, 1), tH = w(8, 4), tJ = w(8, 10);
  plan('montagne:nuit', TP[7], TP[8], g => {
    const a = phrase(g, [[['1 BASIC', 'blanc', t1]], [['SNIPPET?', 'jaune', w(8, 3)]]], tH - .2), b = phrase(g, [[['100,000', 'jaune', tH]], [['SONGS', 'blanc', w(8, 7)], ['A DAY', 'rouge', tJ]]], 1e9, { e: .6, D: 9 }); devant(telV); g.add(telV, ava); lampe(g, 60, 0xffffff, [0, 14, 13]);
    return t => { const k = inv(t, tH - .3, tJ + .1), s = inv(t, tH, tJ); return { vide: true, seul: true, m: {}, calque: rayons(t, '#2a4fb8', '#1c3a92', 540, 1000), vignette: .24, vue: cles(t, {}, [[TP[7], pt([0, MN + 5, 0], 88, 800, { az: .1 })], [tH - .1, pt([0, MN + 5, 0], 80, 870, { az: -.05 }), 1.3, doux]]),
      avant: () => { ava.visible = k > 0; ava.position.set(0, MN - 1, 0); ava.pleut(k); eBas.peint(ex[1], '12'); telV.position.set(0, MN + 4.9 - 1.6 * s, .4); telV.rotation.set(0, .3 * Math.sin(t * 2), -.1 * s); a(t); b(t); } }; };
  });

  /* ---------- 9. La mascotte sort de l'avalanche et mise tout ---------- */
  const t3 = w(9, 3), tBet = w(9, 7), tUp = w(9, 11);
  plan(lieuB, TP[8], TP[9], g => {
    const a = phrase(g, [[['DO THESE', 'blanc', w(9, 1)]], [['3 THINGS', 'jaune', t3]]], w(9, 5)), b = phrase(g, [[['I BET', 'blanc', tBet]], [['STREAMS UP', 'jaune', tUp]]]), table = A.table({ w: 11, h: 3.4 }), piles = [0, 1, 2, 3, 4].map(i => { const c = O.pile_pieces([3, 4, 6, 4, 3][i], { r: .78, e: .3, seed: i + 2 }); return c; }), mont = new THREE.Group(); piles.forEach((c, i) => { c.position.set((i - 2) * 1.6, 0, i % 2 ? .5 : -.1); mont.add(c); }); devant(table); devant(mont); g.add(table, mont); if (ava.parent !== g) g.add(ava); lampe(g);
    return t => { const u = elan(inv(t, tBet - .16, tBet + .14)), s = elan(inv(t, TP[8], TP[8] + .3)); return { vide: true, calque: rayons(t, '#1fa85a', '#128043', 540, 1000), vignette: .14, m: { x: 0, z: -1.6, s: .92, sol: BL, y: lerp(-3, 1.5, s) }, vue: cles(t, {}, [[TP[8], yeux(BL, 76, { s: .92, y: 1.5, z: -1.6, az: -.1, el: .05 })], [TP[8], yeux(BL, 80, { s: .92, y: 1.5, z: -1.6, az: .02, el: .06 }), 1.2, sortie], [tBet - .1, yeux(BL, 84, { s: .92, y: 1.5, z: -1.6, el: .08 }), .4, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', HAUT]], p(t3 - .1, { right: [2.3, .5, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2] }, .2), p(tBet - .2, { right: [.75, 1.3, .1, 0, .2], left: [.75, 1.3, .1, 0, .2], bend: .22, nod: -.14 }, .2)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: () => { if (ava.parent !== g) g.add(ava); ava.visible = t < w(9, 5); ava.position.set(0, BL - 5.2 * inv(t, TP[8], w(9, 5)), -2.6); ava.pleut(1); const v = t > w(9, 5) - .05; table.visible = mont.visible = v; table.position.set(0, BL - 3.9, 1.9); mont.position.set(0, BL - .48 + 1.5 * u, lerp(.9, 2.6, u)); a(t); b(t); }, dessus: () => flash(t, tBet + .05, .3, .07) }; };
  });

  /* ---------- 10. UN : trois glaçons fondent, trois sons sortent ---------- */
  const TR = [w(10, 1), w(10, 2), w(10, 3)], G3 = [1, 4, 2].map(i => F.glaconSon(i, { c: 3.7 })), tP = w(10, 6), tT = w(10, 11), BM = BL - .7, banc = devant(new THREE.Group());
  const EC = 3.25, EK = .78; { const m = put(banc, rbox(13.2, 2.5, 4.6, .4), toon(0xbfe6ff, 0x59b6ff, .15), [0, 1.25, 0], { piece: 'banc' }); O.net(m, 1.4); for (let i = 0; i < 7; i++) put(banc, new THREE.SphereGeometry(1, 20, 14), toon(0xffffff, 0xcfe6ff, .1), [(i - 3) * 2.05, 2.45, -1.9], { piece: 'bancn' }).scale.set(1.25, .4, .8); devant(banc); }
  const trois = (g, t, f) => G3.forEach((c, i) => { if (c.parent !== g) g.add(c); c.visible = true; c.brille(0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); f(c, i); });
  plan(lieuB, TP[9], TP[10], g => {
    const a = phrase(g, [[['STEP 1', 'jaune', w(10, 0) + .02]], [['3 SONGS', 'blanc', w(10, 1)]]], tP - .2), b = phrase(g, [[['3 POSTS', 'blanc', tP]], [['A DAY', 'jaune', w(10, 8)]]], w(10, 10) - .05), c = phrase(g, [[['TODAY', 'rouge', tT]]]), tt = [0, 1, 2].map(() => F.tuileAppli('tiktok', { c: 1.25 })); g.add(...tt); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 1000), vignette: .12, m: { x: 0, z: -2.4, s: .92, sol: BL, y: 2 }, vue: cles(t, {}, [[TP[9], yeux(BL, 76, { s: .92, y: 2, z: -2.4, az: .1, el: .05 })], [TP[9], yeux(BL, 79, { s: .92, y: 2, z: -2.4, az: -.05, el: .04 }), 3]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.35, .45, .25, 0, .15, 1], left: [.7, .3, 1.4, 0, .2] }]], p(TR[0] - .05, { right: [1.75, .3, .15, 0, .1], left: [1.75, .3, .15, 0, .1], nod: -.06 }, .2), p(tT - .08, HAUT, .16)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: () => { if (banc.parent !== g) g.add(banc); banc.position.set(0, BM - 2.5, .2); trois(g, t, (q, i) => { q.scale.setScalar(EK); q.position.set((i - 1) * EC, BM, .4); q.fond(doux(inv(t, TR[i] - .1, TR[i] + .5)), t); }); tt.forEach((q, i) => { const v = elan(inv(t, tP + i * .13, tP + .22 + i * .13)); q.visible = v > .3; q.position.set((i - 1) * EC + .75, BM + 3.75 + .08 * Math.sin(t * 3 + i * 2), 1.4); q.rotation.set(0, 0, .1 * Math.sin(t * 2.4 + i)); q.scale.setScalar(Math.max(.01, v)); }); a(t); b(t); c(t); }, dessus: () => flash(t, tT, .3, .07) });
  });

  /* ---------- 11. DEUX : un seul s'allume et grandit ---------- */
  const tO = w(11, 5), tAll = w(11, 8);
  plan(lieuB, TP[10], TP[11], g => {
    const a = phrase(g, [[['STEP 2', 'jaune', w(11, 0) + .02]], [['WAIT', 'blanc', w(11, 1)]]], w(11, 3) - .2), b = phrase(g, [[['1 STANDS OUT', 'jaune', w(11, 3)]]], w(11, 6) - .05), c = phrase(g, [[['GO', 'blanc', w(11, 7)], ['ALL IN', 'rouge', tAll]]]), et = etoiles(g, 9, 1); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const u = elan(inv(t, tO - .1, tO + .25)), v = doux(inv(t, tAll - .1, tAll + .4)), sombre = t > tO - .05; return { vide: true, calque: rayons(t, sombre ? '#1b2f8f' : '#ffb81c', sombre ? '#122066' : '#ff9500', 540, 1050), vignette: .16, m: { x: 0, z: -2.4, s: .92, sol: BL, y: 2 }, vue: cles(t, {}, [[TP[10], yeux(BL, 77, { s: .92, y: 2, z: -2.4, az: -.05, el: .04 })], [TP[10], yeux(BL, 81, { s: .92, y: 2, z: -2.4, az: .04, el: .04 }), 2.6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.1, 1.0, 1.2, 0, .6], left: [.7, .3, 1.4, 0, .2], tilt: .1 }]], p(tO - .08, { ...HANCHES, right: [2.1, .6, .6, 0, .2, 1] }, .2), p(tAll - .08, HAUT, .18)])); m.sway(t + 22, 1.6); mine(m, sombre ? 'rire' : 'neutre', t); },
      avant: () => { if (banc.parent !== g) g.add(banc); banc.position.set(0, BM - 2.5 - 9 * u, .2); trois(g, t, (q, i) => { q.fond(1, t); q.eau.visible = u < .05; const k = EK * (i === 1 ? 1 + .28 * u + .14 * v : 1); q.scale.setScalar(k); q.visible = i === 1 || u < .95; q.position.set((i - 1) * EC, BM - (i === 1 ? 0 : 9 * u), .4); }); a(t); b(t); c(t); et(t, [[-3.9, BL + 10.4, 4], [3.9, BL + 10, 4], [3.9, BL + 2.4, 4], [-3.9, BL + 2.2, 4]], t > tO); }, dessus: () => flash(t, tO, .45, .08) }; };
  });

  /* ---------- 12. Stalak : les coupes tombent sur la musique ---------- */
  const CLAC = T.rythme?.clac ?? w(12, 3); se.montage(TP[11], TP[12], { clac: CLAC, nom: w(12, 8), neufs: [2, 4, 6], coeurs: 1e9, departs: [222, 169, 196, 404], place: true });

  /* ---------- 13. La TROISIÈME : cachée dans le dos ---------- */
  const tHu = w(13, 6);
  plan(lieuB, TP[12], TP[13], g => {
    const n1 = phrase(g, [[['STEP 3', 'jaune', w(13, 1)]]], w(13, 3) - .16), a = phrase(g, [[['ONLY FOR THE', 'blanc', w(13, 3)]], [['HUNGRY', 'rouge', tHu]]]), c = F.panneauSecret(); g.add(c); lampe(g, 40, 0xfff0dc, [0, 11, 12]);
    return t => ({ vide: true, calque: rayons(t, '#3a0a18', '#220610', 540, 1100), vignette: .4, m: { x: 0, z: 1.4, s: .95, sol: BL, ry: -.1 }, vue: cles(t, {}, [[TP[12], yeux(BL, 76, { s: .95, z: 1.4, az: .14 })], [TP[12], yeux(BL, 84, { s: .95, z: 1.4, az: -.03 }), 2, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.5, -.7, .3, 0, .9], left: [.5, -.7, .3, 0, .9], lean: .06, tilt: .12 }]], p(w(13, 3), { right: [1.35, 1.0, 1.75, 0, 1.15, 1], left: [.5, -.7, .3, 0, .9], lean: -.06, tilt: -.1, bend: .1 }, .24)])); m.sway(t + 22, 1.4); mine(m, 'malicieux', t); },
      avant: () => { c.position.set(.2 + .25 * Math.sin(t * 2.4), BL + 5.6, -2.2); c.rotation.set(0, 0, -.1 + .03 * Math.sin(t * 3)); c.scale.setScalar(1); n1(t); a(t); }, dessus: () => flash(t, tHu, .35, .07) });
  });

  /* ---------- 14. Deux prises, UN clic, 30 snippets, le mois ---------- */
  const tCl = w(14, 2), t30 = w(14, 4), tMo = w(14, 8), eP = [F.ecranBasique, F.ecranBasique].map(() => A.toile(404, 720, () => {})), tels = eP.map(e => telephone(e, { w: 4.2, h: 7.2 }));
  eP.forEach((e, i) => { const im = ex[[2, 6][i]], k = e.x; k.drawImage(im, 0, 0, 404, 720); k.fillStyle = 'rgba(10,13,20,.8)'; k.beginPath(); k.roundRect(62, 590, 280, 88, 44); k.fill(); k.fillStyle = '#ff3b4a'; k.beginPath(); k.arc(108, 634, 19, 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = '400 56px "Lilita One"'; k.textBaseline = 'middle'; k.fillText(`TAKE ${i + 1}`, 144, 637); e.needsUpdate = true; });
  plan(lieuB, TP[13], TP[14], g => {
    const c = F.calendrier(), a = phrase(g, [[['2 TAKES', 'blanc', w(14, 0) + .03]]], tCl - .2), b = phrase(g, [[['1 CLICK', 'jaune', tCl]]], t30 - .2), d = phrase(g, [[['30', 'jaune', t30], ['SNIPPETS', 'blanc', w(14, 5)]]]), et = etoiles(g, 8, .9); tels.forEach(devant); g.add(c, ...tels); lampe(g, 40, 0xfff0dc, [0, 12, 14]);
    return t => { const u = doux(inv(t, tCl - .02, tCl + .26)), v = elan(inv(t, tCl + .14, tCl + .46)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, m: { x: 0, z: -1.6, s: .92, sol: BL }, vue: cles(t, {}, [[TP[13], yeux(BL, 78, { s: .92, z: -1.6, az: .08 })], [TP[13], yeux(BL, 82, { s: .92, z: -1.6, az: -.03 }), 2]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.75, .3, .15, 0, .1], left: [1.75, .3, .15, 0, .1] }]], p(tCl - .1, { right: [2.4, .5, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2] }, .14), p(tMo - .1, HAUT, .16)])); m.sway(t + 22, 1.6); mine(m, t < tMo ? 'crie' : 'rire', t); },
      avant: () => { tels.forEach((q, i) => { const s = i ? 1 : -1, e = elan(inv(t, TP[13] + .04 + i * .1, TP[13] + .26 + i * .1)); q.visible = u < 1 && e > .35; surEcran(q, 540 + s * lerp(150, 0, u), 1300 + 6 * Math.sin(t * 3 + i), 9, 48 * Math.max(.01, e * (1 - .8 * u)), { ry: -s * .16 + s * 3 * u, rz: -s * .05 }); }); c.visible = v > 0; surEcran(c, 540, 1262, 8, Math.max(.01, 45 * v), { ry: .08 * Math.sin(t * 2) }); c.plein(30 * inv(t, tCl + .4, tMo), ex, t); a(t); b(t); d(t); et(t, [[-4.2, BL + 8.4, 3], [4.2, BL + 8, 3]], t > tMo); }, dessus: () => { flash(t, tCl, .5, .08); source('30 at once: Creator Plus plan', 1572, inv(t, t30, t30 + .12)); } }; };
  });

  /* ---------- 15. « Comment SNIPPET » ---------- */
  se.appel(TP[14], 15, lieuB, { place: true });

  const SOUS = sousTitres({ 1: "~BandLab's|~free studio|~is shutting DOWN.|~And it's|~BETTER that way.", 2: "~Cause you've been|~doing it WRONG|~since day one.", 3: 'How many songs|on there?|A hundred?|TWO hundred?', 4: '~Cool.|~How many|~are OUT?', 5: 'You forgot|the one thing|~big artists|~NEVER forget.', 6: 'One star says|~the label froze|a FINISHED song|over it.', 7: '~No TikTok buzz?|~No release.', 8: '~But ONE basic|~snippet?|~A hundred thousand|~songs drop|~every DAY.', 9: '~So do these|~THREE things,|and I BET|your streams|go up.', 10: '~ONE.|Three songs|you already made,|~three posts a day.|~Starting TODAY.', 11: '~TWO.|Wait till one|~stands OUT.|~Then go all in|on it.', 12: 'With cuts that hit|right ON the song.|~stalak dot app,|~free to start.', 13: "~And THREE?|~That's only for|~the HUNGRY ones.", 14: '~Two takes.|~ONE click.|~Thirty snippets.|~Your whole|~MONTH.', 15: APPEL },
    ['hundred?', 'songs', 'star', 'FINISHED', 'BET', 'up.', 'ON', 'one', 'MONTH.', 'made,', 'thing'], { Y: 1050, X: 540, large: 740 });
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { hud(t); source('free to start', 1372, inv(t, w(12, 11), w(12, 11) + .12) * (t < TP[12] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
