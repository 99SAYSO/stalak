// Reel « Do NOT drop your song before you do these three things » (29/12/2026). BROUILLON : seulement les images clés à valider avec le script.
// temps-v.json contient des minutages estimés, à remplacer par ceux de la voix (temps.py) une fois le script validé. Fil : la place au classement, cachée (#?) jusqu'à la fin.
import { creerOutils, W, H, C, V, O, suite, applique, lerp, inv, doux, sortie } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargePhotos } from './photos.js';
import { telephone } from '../../tools/mascotte3d/decors.js';
import * as S from '../../tools/mascotte3d/objets-solde.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-ticket.js';
import * as G from '../../tools/mascotte3d/objets-auto.js';

export { W, H };
export const IPS = 30, IMAGES = 1140, BATTEMENTS = 86;

const ENCRE = '#0a0d14';
// Un écran de commentaires : [nom, texte, couleur de l'avatar, fort ?].
const ecranCommentaires = l => U.ecranVif((x, L, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, L, H); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = ENCRE; x.font = '400 54px "Lilita One"'; x.fillText('COMMENTS', L / 2, 100); x.fillRect(0, 148, L, 6); x.textAlign = 'left'; let y = 186; for (const [nom, lignes, c, fort] of l) { const h = 74 + lignes.length * (fort ? 66 : 50); if (fort) { x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(14, y - 14, L - 28, h + 14, 26); x.fill(); x.lineWidth = 7; x.strokeStyle = ENCRE; x.stroke(); } x.fillStyle = c; x.beginPath(); x.arc(66, y + 34, 32, 0, 7); x.fill(); x.fillStyle = fort ? '#7a4b00' : '#7b8698'; x.font = '400 34px "Lilita One"'; x.fillText(nom, 114, y + 18); x.fillStyle = ENCRE; x.font = `400 ${fort ? 56 : 44}px "Lilita One"`; lignes.forEach((s, i) => x.fillText(s, 114, y + (fort ? 72 : 66) + i * (fort ? 62 : 50))); y += h + 34; } });

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS }), { sc, font, FIN, TP, TEMPS, w, pouls, cles, surEcran, px, calme, mine, source, bandeau, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, lampe, pt, p } = se;
  const PH = await chargePhotos(base, ['kodak-black', 'travis-scott']);
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne'), MN = sol('montagne:nuit');
  const fixe = v => cles(0, {}, [[0, v]]);
  const photo = (g, qui) => { const q = calme(PH[qui]()); g.add(q); return (t, { X = 540, Y = 960, larg = 900, D = 14, rz = 0, vu = true } = {}) => { q.visible = vu; if (vu) surEcran(q, X, Y, D, larg, { rz: rz + .006 * Math.sin(t * 2.4), ry: .03 * Math.sin(t * 1.9) }); }; };
  // La ligne du classement : « US CHART  #? », puis « #2 » à la fin.
  const classement = (g, b = '#?', coul = '#e0202f') => { const q = devant(calme(U.bande('US CHART', b, coul))); g.add(q); return (t, t0, { X = 540, Y = 350, larg = 880, D = 11 } = {}) => { q.visible = t > t0 - .1; if (q.visible) surEcran(q, X, Y, D, larg / q.w * tape(t, t0, .12, 1.3), { rz: -.025, ry: .05 * Math.sin(t * 2.4), rx: -.05 }); }; };
  // Un titre dont les mots tombent un par un avec la voix : [mot, couleur, X, Y, largeur, instant].
  const motParMot = (g, l) => { const M = l.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => M.forEach((m, i) => { const [, , X, Y, L, t0] = l[i]; m.visible = t > t0 - .1; if (m.visible) surEcran(m, X, Y, 13, L / m.larg * tape(t, t0, .1, 2), { rz: (i % 2 ? .025 : -.03) + .01 * Math.sin(t * 4 + i), ry: .05 * Math.sin(t * 2.2 + i), rx: -.06 }); }); };

  /* ---------- 1. Surtout, ne sors pas ton son : Lil Puddle va appuyer sur DROP, la mascotte l'arrête ---------- */
  plan('iglooStudio', 0, TP[1], g => {
    const m1 = motParMot(g, [['DO', 'blanc', 160, 236, 180, w(1, 0) + .1], ['NOT', 'rouge', 470, 236, 330, w(1, 1)], ['DROP', 'blanc', 845, 236, 350, w(1, 2)], ['YOUR', 'jaune', 300, 420, 400, w(1, 3)], ['SONG', 'jaune', 755, 420, 440, w(1, 4)], ['BEFORE', 'blanc', 235, 590, 350, w(1, 5)], ['3', 'rouge', 490, 590, 90, w(1, 9)], ['THINGS', 'blanc', 780, 590, 400, w(1, 10)]]);
    const b = K.boutonPost(font); g.add(b); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => ({ vide: true, calque: voile(.55, 860), m: { x: -2.7, z: 1.6, s: .84, sol: IG, ry: .35 }, vue: cles(t, {}, [[0, pt([.2, IG + 4.6, 0], 82, 1240, { az: .08, el: .05 })], [0, pt([.2, IG + 4.6, 0], 90, 1240, { az: -.02, el: .05 }), TP[1]]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.5, .5, .9, 0, .1, 1], right: [2.4, .5, .3, 0, .1], turn: .3, nod: -.04 }]]])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { b.position.set(1.0, IG, 2.6); b.scale.setScalar(.56); b.rotation.y = -.1; joue(g, LP, { x: 3.7, y: IG, z: .6, s: .82, ry: -.45 }, suite(0, [[-9, ['repos', { right: [1.3, .7, .9, 0, .2], left: [2.2, .5, .3, 0, .1], lean: -.1, turn: -.2 }]]]), 'surpris', .6, 0); m1(t); } });
  });

  /* ---------- 2. Trois étapes, la dernière sous cadenas ---------- */
  plan('banquise:libre', TP[1], TP[2], g => {
    const n = nom(g, ["DON'T", 'SKIP'], ['blanc', 'jaune'], 940), un = devant(calme(relief('1', { teinte: 'blanc', neige: true, fin: 2, prof: .5 }))), deux = devant(calme(relief('2', { teinte: 'jaune', neige: true, fin: 2, prof: .5 }))), ca = devant(calme(S.cadenas(font, { texte: 'STEP 3' }))); g.add(un, deux, ca); lampe(g);
    return t => { const z = doux(inv(t, w(2, 5), w(2, 8))); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), vignette: .14, m: { x: -2.9, z: 1, s: .8, sol: BL, ry: .4 }, vue: fixe(pt([0, BL + 5, 0], 80, 1090)),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.5, .8, .3, 0, .1, 1], right: [.7, .3, 1.4, 0, .2], turn: .35, nod: .04 }]]])); m.sway(t + 22, 1.6); mine(m, 'malicieux', t); },
      avant: () => { surEcran(un, 590, 610, 13.4, 230, { rz: -.05 }); surEcran(deux, 860, 610, 13.2, 230, { rz: .04 }); surEcran(ca, 745, 1190, 12, lerp(76, 92, z) * (1 + .03 * pouls(t)), { rz: .03 * Math.sin(t * 5), ry: -.12 }); n(t, [w(2, 4), w(2, 5)], 330, 12); } }; };
  });

  /* ---------- 3. Étape 1 : seulement 15 secondes du son ---------- */
  plan('montagne', TP[2], TP[3], g => {
    const tx = U.ecranVif((x, L, H, t) => { const G0 = x.createLinearGradient(0, 0, 0, H); G0.addColorStop(0, '#2b2f6b'); G0.addColorStop(1, '#10122b'); x.fillStyle = G0; x.fillRect(0, 0, L, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '400 66px "Lilita One"'; x.fillText('YOUR SONG', L / 2, 130); for (let i = 0; i < 17; i++) { const h = 60 + 200 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6 + 1)), v = i > 5 && i < 11; x.fillStyle = v ? '#ffd23f' : 'rgba(255,255,255,.25)'; x.beginPath(); x.roundRect(24 + i * 24, 400 - h / 2, 16, h, 8); x.fill(); } x.lineWidth = 12; x.strokeStyle = '#ffd23f'; x.beginPath(); x.roundRect(158, 250, 134, 300, 24); x.stroke(); x.fillStyle = '#ffd23f'; x.font = '400 150px "Lilita One"'; x.fillText('0:15', L / 2, 690); });
    const ph = devant(calme(telephone(tx, { w: 4.8, h: 8.9 }))), a = titre(g, '15 SECONDS', 'jaune'); g.add(ph); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .12, m: { x: -3.0, z: .8, s: .78, sol: MG, ry: .4 }, vue: cles(t, {}, [[TP[2], pt([0, MG + 5, 0], 82, 1060)], [TP[2], pt([0, MG + 5, 0], 90, 1060), 2.5]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.5, .9, .3, 0, .1, 1], right: [.7, .3, 1.4, 0, .2], turn: .3 }]]])); mine(m, 'fier', t); }, avant: () => { tx.peint(t); ph.position.set(1.8, MG + 4.7, 0); ph.rotation.set(0, -.18, .03 * Math.sin(t * 3)); a(t, w(3, 7), { Y: 350, larg: 940 }); } });
  });

  /* ---------- 4 et 5. Zéro parole, et qui dansait dessus ---------- */
  plan('montagne:nuit', TP[3], TP[4], g => {
    const a = titre(g, '0 WORDS', 'jaune'), c = classement(g); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), m: { x: -2.4, z: 1, s: .84, sol: MN, ry: .2 }, vue: fixe(pt([0, MN + 5, 0], 84, 1060)), regle: m => { applique(m, suite(t, [[-9, t * 2 % 2 < 1 ? 'danseA' : 'danseB']])); mine(m, 'rire', t); },
      avant: () => { joue(g, LP, { x: 2.4, y: MN, z: 1, s: .86, ry: -.2 }, t * 2 % 2 < 1 ? 'danseB' : 'danseA', 'cool', .3, 0); a(t, w(4, 5), { Y: 350, larg: 800 }); c(t, TP[3] + .1, { Y: 1540, larg: 640 }); } });
  });
  plan('montagne:nuit', TP[4], TP[5], g => {
    const k = photo(g, 'kodak-black'), s = photo(g, 'travis-scott'), n1 = nom(g, ['KODAK', 'BLACK'], ['blanc', 'jaune'], 900), n2 = nom(g, ['TRAVIS', 'SCOTT'], ['blanc', 'jaune'], 900), c = classement(g), t2 = w(5, 3); lampe(g);
    return t => { const u = sortie(inv(t, t2 - .1, t2 + .2)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 900), vignette: .14, vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { k(t, { X: lerp(540, 290, u), Y: 1190, larg: lerp(1060, 800, u), D: 14.4, rz: -.03 }); s(t, { X: lerp(1700, 770, u), Y: 1230, larg: 900, D: 13.8, rz: .03, vu: u > 0 }); n1(t, [w(5, 0), w(5, 1)], 335, 12.4); n2(t, [t2, w(5, 4)], 500, 12.2); c(t, TP[4], { Y: 1540, larg: 640 }); } }; };
  });

  /* ---------- 6. Dans leurs voitures, et le son n'existe même pas ---------- */
  plan('montagne', TP[5], TP[6], g => {
    const auto = G.voiture(font), n = nom(g, ['NOT OUT', 'YET'], ['blanc', 'rouge'], 940), c = classement(g), notes = [0, 1, 2, 3].map(i => { const b = devant(calme(O.bouleNote(1))); g.add(b); return b; }); g.add(auto); auto.pancarte.visible = false; lampe(g);
    return t => ({ vide: true, m: { x: 0, z: 0, s: .57, sol: MG }, vue: cles(t, {}, [[TP[5], pt([0, MG + 4.2, 0], 92, 1090, { az: .2, el: .06 })], [TP[5], pt([0, MG + 4.2, 0], 100, 1090, { az: .08, el: .06 }), 3]]),
      regle: m => { applique(m, suite(t, [[-9, 'repos']])); mine(m, 'rire', t); },
      avant: m => { auto.position.set(0, MG + .12 * pouls(t), 0); auto.neige(0).feu(0, 0); auto.monte(m); notes.forEach((b, i) => surEcran(b, [190, 890, 330, 780][i], [830, 800, 650, 610][i] - 14 * pouls(t), 11, [78, 86, 62, 66][i], { rz: .15 * Math.sin(t * 4 + i) })); n(t, [w(6, 10), w(6, 14)], 350, 12); c(t, TP[5], { Y: 1540, larg: 640 }); } });
  });

  /* ---------- 7. Un mois à attendre ---------- */
  plan('banquise:libre', TP[6], TP[7], g => {
    const n = nom(g, ['1', 'MONTH'], ['jaune', 'blanc'], 860), c = classement(g); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#19b5c9', '#1290a5', 540, 900), vue: fixe(pt([0, BL + 5, 0], 96, 1030)), avant: () => { joue(g, LP, { x: 0, y: BL, z: 1, s: 1 }, suite(0, [[-9, ['repos', { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75], tilt: .12 }]]]), 'cool', .3, 0); n(t, [w(7, 4), w(7, 5)], 350, 12); c(t, TP[6], { Y: 1540, larg: 640 }); } });
  });

  /* ---------- 8. Étape 2 : trois prises, puis Stalak ---------- */
  const T8 = [w(8, 5) - .05, w(8, 10), w(8, 11), w(8, 12) + .2], T8E = T8[3], CLAC = w(8, 15);
  plan('montagne', TP[7], T8[0], g => { const n = nom(g, ['NO TRAVIS?'], ['blanc'], 900); lampe(g); return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 900), m: { x: 0, z: 1, s: .95, sol: MG }, vue: fixe(pt([0, MG + 5.4, 0], 96, 1040)), regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.5, .7, .2, 0, .1], left: [1.5, .7, .2, 0, .1], tilt: .12 }]]])); mine(m, 'parle', t); }, avant: () => n(t, [w(8, 3)], 330, 12) }); });
  se.troisPrises([T8[0], T8[1], T8[2], T8E], ['montagne', 'foire', 'banquise:libre']); se.montage(T8E, TP[8], { clac: CLAC, nom: w(8, 12) + .1, neufs: [1.5, 3] });

  /* ---------- 9 et 10. Poste, recoupe, reposte ---------- */
  plan('iglooStudio', TP[8], TP[10], g => {
    const b = K.boutonPost(font), n = nom(g, ['CHANGE', 'THE CLIP'], ['blanc', 'jaune'], 960); g.add(b); lampe(g);
    return t => ({ vide: true, calque: voile(.55, 700), m: { x: -2.3, z: .8, s: .86, sol: IG, ry: .35 }, vue: fixe(pt([0, IG + 5, 0], 90, 1050)), regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [1.3, .7, .9, 0, .2], right: [2.4, .4, .3, 0, .1], turn: .25 }]]])); mine(m, 'fier', t); }, avant: () => { b.position.set(2.2, IG, 1.6); b.scale.setScalar(.8); n(t, [TP[9], w(10, 2)], 330, 12); } });
  });

  /* ---------- 11 et 12. Étape 3 : un inconnu demande quand ça sort ---------- */
  plan('banquise:libre', TP[10], TP[12], g => {
    const tx = ecranCommentaires([['bro', ['fire'], '#8a4dff'], ['stranger', ["WHEN'S", 'THIS', 'DROPPING?'], '#e0202f', 1], ['stranger 2', ['need this now'], '#22b573']]), ph = devant(calme(telephone(tx, { w: 5.2, h: 9.6 }))), n = nom(g, ['A', 'STRANGER'], ['blanc', 'jaune'], 940); g.add(ph); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#1fae5c', '#14823f', 540, 900), vignette: .12, m: { x: -3.2, z: .6, s: .74, sol: BL, ry: .45 }, vue: fixe(pt([0, BL + 5, 0], 90, 1060)), regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .3, .3, 0, .1], left: [2.5, .3, .3, 0, .1], turn: .3, nod: -.05 }]]])); mine(m, 'surpris', t); },
      avant: () => { tx.peint(t); ph.position.set(1.55, BL + 5.0, 0); ph.rotation.set(0, -.14, .02 * Math.sin(t * 3)); n(t, [w(11, 0), w(11, 1)], 340, 12); } });
  });

  /* ---------- 13. La réponse : numéro 2 du pays ---------- */
  plan('montagne:nuit', TP[12], TP[13], g => {
    const k = photo(g, 'kodak-black'), s = photo(g, 'travis-scott'), c0 = classement(g), c1 = classement(g, '#2', '#1f9a4a'), num = devant(calme(relief('#2', { teinte: 'jaune', neige: true, fin: 2.2, prof: .5 }))), t2 = w(13, 6), et = etoiles(g, 8, 1); g.add(num); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .14, vue: fixe(pt([0, MN + 5, 0], 80, 1000)),
      avant: () => { k(t, { X: 280, Y: 1300, larg: 860, D: 14.6, rz: -.03 }); s(t, { X: 780, Y: 1320, larg: 960, D: 14, rz: .03 }); num.visible = t > t2 - .1; if (num.visible) surEcran(num, 540, 480, 12, 560 / num.larg * tape(t, t2, .11, 2), { rz: -.04, ry: .1 * Math.sin(t * 3) }); if (t < t2) c0(t, TP[12], { Y: 1540 }); else { c0(-9, 0); c1(t, t2, { Y: 1540 }); } et(t, [[-3.6, MN + 9, 4], [3.6, MN + 9, 4]], t > t2); }, dessus: () => flash(t, t2, .5, .07) });
  });
  /* ---------- 14. On recommence ---------- */
  plan('iglooStudio', TP[13], FIN, g => { const n = nom(g, ['ONE', 'MORE', 'TIME'], ['blanc', 'jaune', 'blanc'], 940); lampe(g); return t => ({ vide: true, m: { x: -2.7, z: 1.6, s: .84, sol: IG, ry: .35 }, vue: fixe(pt([.2, IG + 4.6, 0], 82, 1240, { az: .08, el: .05 })), regle: m => { applique(m, suite(t, [[-9, 'repos']])); mine(m, 'crie', t); }, avant: () => n(t, [w(14, 1), w(14, 2), w(14, 3)], 392, 12) }); });

  const ETAPES = [[1, TP[2], TP[7]], [2, TP[8], TP[10]], [3, TP[10], TP[12]]];
  const image = (t, { nu = false } = {}) => o.image(t, { nu, dessus: t => { ETAPES.forEach(([n, a, b]) => t >= a && t < b && bandeau(`STEP ${n} OF 3`, inv(t, a, a + .16))); source('free to start', 1512, t > CLAC && t < TP[8] ? 1 : 0); } });
  const clef = { titre: TP[1] - .05, cadenas: TP[2] - .1, quinze: TP[3] - .05, zero: TP[4] - .05, duo: TP[5] - .05, auto: TP[6] - .05, stalak: Math.max(CLAC + .35, TP[8] - .35), inconnu: TP[12] - .1, reponse: TP[13] - .05 };
  console.log('CLEFS ' + JSON.stringify(clef)); return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, clef };
}
