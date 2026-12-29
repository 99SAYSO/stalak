// Reel « Do NOT drop your song before you do these three things » (script et images validés le 29/12/2026).
// La voix commande tout : temps-v.json donne le début de chaque mot. Fil : la place au classement, cachée (#?) jusqu'à la fin. Caméra lente, aucune secousse.
import { creerOutils, W, H, C, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { telephone } from '../../tools/mascotte3d/decors.js';
import * as S from '../../tools/mascotte3d/objets-solde.js';
import { kodakBlack, travisScott } from '../../tools/mascotte3d/rappeurs.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as K from '../../tools/mascotte3d/objets-ticket.js';
import * as G from '../../tools/mascotte3d/objets-auto.js';

export { W, H };
export const IPS = 30, IMAGES = 1160, BATTEMENTS = 87;

const ENCRE = '#0a0d14';
const mot = (x, s, X, Y, k, c, max, al = 'center') => { x.font = `400 ${k}px "Lilita One"`; const l = x.measureText(s).width; if (l > max) x.font = `400 ${k * max / l}px "Lilita One"`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
const degrade = (x, L, H, a, b) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(1, b); x.fillStyle = G; x.fillRect(0, 0, L, H); };
// Les commentaires : ceux des amis d'abord, puis l'inconnu, en jaune, qui prend toute la place. k : 0 à 1, l'arrivée de l'inconnu ; n : lignes de son message déjà dites.
const ecranCommentaires = () => U.ecranVif((x, L, H, k, n) => { x.fillStyle = '#fff'; x.fillRect(0, 0, L, H); mot(x, 'COMMENTS', L / 2, 100, 56, ENCRE, 380); x.fillStyle = ENCRE; x.fillRect(0, 148, L, 6);
  const ami = (y, nom, s, c) => { x.fillStyle = c; x.beginPath(); x.arc(66, y + 34, 32, 0, 7); x.fill(); mot(x, nom, 114, y + 16, 34, '#7b8698', 300, 'left'); mot(x, s, 114, y + 60, 46, ENCRE, 310, 'left'); };
  ami(186, 'your bro', 'fire', '#8a4dff'); ami(lerp(296, 690, k), 'your mom', 'proud of you', '#22b573'); if (k <= .02) return;
  const h = 366 * k; x.save(); x.beginPath(); x.roundRect(14, 296, L - 28, h, 28); x.fillStyle = '#ffd23f'; x.fill(); x.lineWidth = 8; x.strokeStyle = ENCRE; x.stroke(); x.clip(); x.fillStyle = '#e0202f'; x.beginPath(); x.arc(66, 344, 30, 0, 7); x.fill(); mot(x, 'a stranger', 114, 344, 44, '#7a4b00', 300, 'left'); ["WHEN'S", 'THIS', 'DROPPING?'].forEach((s, i) => i < n && mot(x, s, L / 2, 428 + i * 82, 84, ENCRE, L - 70)); x.restore(); });
// Le son : une onde ; k : 0 toute l'onde, 1 seulement les 15 secondes du milieu. s : ce qui défile.
const ecranOnde = () => U.ecranVif((x, L, H, t, k, bas = '0:15') => { degrade(x, L, H, '#2b2f6b', '#10122b'); mot(x, 'YOUR SONG', L / 2, 96, 62, '#fff', 380); for (let i = 0; i < 17; i++) { const h = 60 + 190 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6 + 1)) * (.85 + .15 * Math.sin(t * 6 + i)), v = i > 5 && i < 11; x.globalAlpha = v ? 1 : lerp(1, .22, k); x.fillStyle = v && k > .5 ? '#ffd23f' : '#fff'; x.beginPath(); x.roundRect(24 + i * 24, 420 - h / 2, 16, h, 8); x.fill(); } x.globalAlpha = 1; const a = lerp(12, 158, k), l = lerp(L - 24, 134, k); x.lineWidth = 12; x.strokeStyle = '#ffd23f'; x.beginPath(); x.roundRect(a, 280, l, 280, 24); x.stroke(); mot(x, k > .5 ? bas : '3:12', L / 2, 200, 120, k > .5 ? '#ffd23f' : '#fff', 400); });
// La recherche : le son n'existe pas encore.
const ecranRien = () => U.ecranVif((x, L, H, t) => { degrade(x, L, H, '#23263a', '#0c0e18'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(28, 150, L - 56, 96, 48); x.fill(); mot(x, 'that beat???', 70, 200, 52, '#23263a', 330, 'left'); x.lineWidth = 22; x.strokeStyle = '#8fa0c4'; x.beginPath(); x.arc(L / 2 - 14, 356, 72, 0, 7); x.stroke(); x.lineCap = 'round'; x.beginPath(); x.moveTo(L / 2 + 40, 410); x.lineTo(L / 2 + 90, 460); x.stroke(); mot(x, '0', L / 2 - 14, 360, 96, '#ff5a68', 200); mot(x, 'RESULTS', L / 2, 530, 84, '#ff5a68', 380); });
const ecranVues = () => U.ecranVif((x, L, H) => { degrade(x, L, H, '#8a4dff', '#2a1460'); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(160, 100); x.lineTo(270, 165); x.lineTo(160, 230); x.fill(); mot(x, '12', L / 2, 350, 210, '#fff', 380); mot(x, 'VIEWS', L / 2, 510, 92, '#ffd23f', 380); });

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 8, mot: 'beat.' } }), { sc, font, FIN, TP, TEMPS, w, cligne, pouls, cles, surEcran, px, calme, mine, source, bandeau, sousTitres, relief, compteur } = o;
  // Les nattes bougent dans tous les plans : sans ce réglage, elles garderaient la position de la scène d'avant.
  // haut : de combien l'image monte, pour que les yeux tombent vers Y 655 (zones du 29/12 : titres 225 à 412, yeux 616 à 718, sous-titres 980 à 1120, rien sous 1600, X de 150 à 930).
  const plan = (lieu, a, b, f, haut = 0) => o.plan(lieu, a, b, g => { const h = f(g); return (t, k) => { const r = h(t, k), R = r.regle; r.vue.Y -= haut; if (R) r.regle = m => { m.sway(t + 22, 1.6); R(m); }; return r; }; });
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, tape, flash, prise, ecran } = tr, se = creerSerie(o, tr), { affiche, lampe, pt, p, portrait } = se;
  const badge = t => ETAPES.some(([, a, b]) => t >= a - .05 && t < b), YT = t => badge(t) ? 356 : 316;
  const titre = (g, s, c) => { const f = se.titre(g, s, c); return (t, t0, q = {}) => f(t, t0, { ...q, Y: YT(t), larg: Math.min(750, 80 * s.length, q.larg ?? 750) }); };
  const nom = (g, s, c, l) => { const f = tr.nom(g, s, c, Math.min(l, 750)); return (t, tm, Y, D, fin) => f(t, tm, Y < 350 ? YT(t) : Y, D, fin); };
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne');
  const fixe = v => cles(0, {}, [[0, v]]);
  // La ligne du classement : « US CHART  #? », puis « #2 » à la fin.
  const classement = (g, b = '#?', coul = '#e0202f') => { const q = devant(calme(U.bande('US CHART', b, coul))); g.add(q); return (t, t0, { X = 540, Y = 350, larg = 750, D = 11 } = {}) => { q.visible = t > t0 - .1; if (q.visible) surEcran(q, X, Y, D, larg / q.w * tape(t, t0, .12, 1.3), { rz: -.025, ry: .05 * Math.sin(t * 2.4), rx: -.05 }); }; };
  const TAG = { Y: 1405, larg: 520 };
  // Un titre dont les mots tombent un par un avec la voix : [mot, couleur, X, Y, largeur, instant, gros ?]. Les mots « gros » passent d'abord en plein milieu.
  const motParMot = (g, l) => { const M = l.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => M.forEach((m, i) => { const [, , X, Y, L, t0, gros] = l[i], fin = l[i + 1]?.[5] ?? t0 + .5, z = gros ? doux(inv(t, fin - .3, fin - .1)) : 1; m.visible = t > t0 - .1; if (m.visible) surEcran(m, lerp(540, X, z), lerp(gros?.[1] ?? Y, Y, z), lerp(11, 13, z), lerp(gros?.[0] ?? L, L, z) / m.larg * tape(t, t0, .1, 1.12), { rz: (i % 2 ? .025 : -.03) + .01 * Math.sin(t * 4 + i), ry: .05 * Math.sin(t * 2.2 + i), rx: -.06 }); }); };
  const BRAS = { croises: { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75] }, ouverts: { right: [1.5, .7, .2, 0, .1], left: [1.5, .7, .2, 0, .1] }, joie: { right: [2.6, .4, .3, 0, .1], left: [2.6, .4, .3, 0, .1] }, montre: { left: [1.5, .8, .3, 0, .1, 1], right: [.7, .3, 1.4, 0, .2] } };
  const tel = tx => devant(calme(telephone(tx, { w: 4.8, h: 8.9 })));
  const danse = (t, k = 0) => suite(t, Array.from({ length: 90 }, (_, i) => [i ? i * TEMPS - .06 : -9, (i + k) % 2 ? 'danseA' : 'danseB', .16]));
  // Le bouton POST, le même partout : enfoncé de 0 à 1.
  const BP = K.boutonPost(font), bouton = (g, X, y, z, s, k = 0, ry = 0) => { if (BP.parent !== g) g.add(BP); BP.visible = true; BP.position.set(X, y, z); BP.rotation.set(0, ry, 0); BP.scale.setScalar(s); return BP.appuie(k); };
  // « STEP 2 » : le chiffre tombe en énorme, la mascotte le crie.
  const etape = (lieu, de, a, n, tn, c1, c2) => plan(lieu, de, a, g => { const S0 = sol(lieu), m = devant(calme(relief(String(n), { teinte: n === 3 ? 'rouge' : 'jaune', neige: true, graine: n, fin: 2.2, prof: .5 }))), tt = titre(g, 'STEP', 'blanc'), et = etoiles(g, 8, 1); g.add(m); lampe(g);
    return t => ({ vide: true, calque: rayons(t, c1, c2, 640, 760), vignette: .14, m: { x: -2.9, z: .6, s: .8, sol: S0, ry: .4 }, vue: cles(t, {}, [[de, pt([0, S0 + 5, 0], 84, 1040, { az: .03 })], [de, pt([0, S0 + 5, 0], 90, 1040, { az: -.01 }), Math.max(.6, a - de)]]),
      regle: m2 => { applique(m2, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tn - .08, { left: [2.6, .5, .3, 0, .1, 1], right: [1.5, .7, .2, 0, .1], turn: .25, nod: -.06 }, .14)])); mine(m2, 'crie', t); },
      avant: () => { m.visible = t > tn - .1; if (m.visible) surEcran(m, 700, 800, 12.2, 620 * tape(t, tn, .11, 1.9), { rz: -.06 + .015 * Math.sin(t * 4), ry: -.18 + .12 * Math.sin(t * 3) }); tt(t, de + .05, { Y: 350, larg: 720 }); et(t, [[-1.4, S0 + 8.6, 4], [4.4, S0 + 8.6, 4], [-.6, S0 + 2.6, 4], [4.6, S0 + 2.6, 4]], t > tn); }, dessus: () => flash(t, tn, .4, .08) }); }, 255);

  // Kodak Black et Travis Scott en 3D, présents du début à la fin (sa règle du 29/12), sauf dans l'étape Stalak : rien ne doit faire croire qu'ils s'en servent.
  const KB = kodakBlack(), TS = travisScott(), rap = (g, p, t, place, po, mine, v = 0) => { joue(g, p, place, po, mine, v, cligne(t, p === KB ? .2 : .5)); p.sway(t, 1.6); };
  const FIER = { right: [.75, .5, 1.5, 0, .5], left: [.75, .5, 1.5, 0, .5] }, SALUT = { right: [2.3, .5, .4, 0, .2], left: [.7, .3, 1.4, 0, .2] };

  /* ---------- 1. Surtout, ne sors pas ton son : Kodak va appuyer sur POST, la mascotte l'arrête ---------- */
  const VUE1 = pt([.2, IG + 4.6, 0], 80, 1240, { az: .08, el: .05 }), M1 = { x: -2.7, z: 1.6, s: .84, sol: IG, ry: .35 };
  const STOP = { left: [1.5, .5, .9, 0, .1, 1], right: [2.4, .5, .3, 0, .1], turn: .3, nod: -.04 }, CALME = { left: [.8, .4, .6, 0, .2], right: [.8, .4, .6, 0, .2], turn: .3, nod: .02 };
  const kodak1 = (g, t, k) => rap(g, KB, t, { x: 3.5, y: IG, z: .6, s: .86, ry: -.45 }, suite(0, [[-9, ['repos', { right: [lerp(1.75, 1.2, k), .7, .9, 0, .2], left: [lerp(.8, 2.2, k), .5, .3, 0, .1], lean: lerp(.06, -.1, k), turn: -.2, nod: lerp(.1, -.04, k) }]]]), k > .4 ? 'surpris' : 'cool', k > .4 ? .5 : .1);
  plan('iglooStudio', 0, TP[1], g => {
    const m1 = motParMot(g, [['DO', 'blanc', 262, 262, 134, .1], ['NOT', 'rouge', 472, 262, 222, w(1, 1), [640, 400]], ['DROP', 'blanc', 755, 262, 280, w(1, 2)], ['YOUR', 'jaune', 357, 368, 300, w(1, 3)], ['SONG', 'jaune', 707, 368, 330, w(1, 4)], ['BEFORE', 'blanc', 308, 466, 285, w(1, 5)], ['3', 'rouge', 512, 466, 72, w(1, 9), [230, 400]], ['THINGS', 'blanc', 736, 466, 326, w(1, 10)]]); lampe(g, 9, 0xfff0dc, [-3, 11, 15]);
    return t => { const k = doux(inv(t, .18, .42)); return { vide: true, calque: voile(.55, 860), m: M1, vue: cles(t, {}, [[0, VUE1], [0, pt([.2, IG + 4.6, 0], 90, 1240, { az: -.03, el: .05 }), TP[1]]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', CALME]], p(.12, STOP, .22)])); m.sway(t + 22, 2); mine(m, 'crie', t); },
      avant: () => { bouton(g, 1.0, IG, 2.6, .56, 0, -.1); kodak1(g, t, k); m1(t); } }; };
  }, 330);

  /* ---------- 2. Trois choses, la dernière sous cadenas ---------- */
  const CAD = S.cadenas(font, { texte: 'STEP 3' }); devant(calme(CAD));
  const leCadenas = (g, X, Y, k, o = 0, r = 0) => { if (CAD.parent !== g) g.add(CAD); CAD.visible = k > 30; CAD.ouvre(o); if (CAD.visible) surEcran(CAD, X, Y, 12, k, { rz: r, ry: -.12 }); };
  plan('banquise:libre', TP[1], TP[2], g => {
    const n = nom(g, ["DON'T", 'SKIP'], ['blanc', 'jaune'], 940), chif = ['1', '2'].map((s, i) => { const m = devant(calme(relief(s, { teinte: i ? 'jaune' : 'blanc', neige: true, fin: 2, prof: .5 }))); g.add(m); return m; }), tC = TP[1] + .5, tL = w(2, 7); lampe(g);
    return t => { const z = doux(inv(t, tL - .1, tL + .25)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 700), vignette: .14, m: { x: -2.9, z: 1, s: .8, sol: BL, ry: .4 }, vue: cles(t, {}, [[TP[1], pt([0, BL + 5, 0], 77, 1090, { az: .03 })], [TP[1], pt([0, BL + 5, 0], 83, 1090, { az: -.02 }), TP[2] - TP[1]]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.ouverts, turn: .3 }]], p(tC, { ...BRAS.montre, turn: .35, nod: .04 }, .2)])); m.sway(t + 22, 1.6); mine(m, 'malicieux', t); },
      avant: () => { chif.forEach((m, i) => { const t0 = TP[1] + .12 + i * .2; m.visible = t > t0 - .1; if (m.visible) surEcran(m, [620, 840][i], 512, 13.3, 130 * tape(t, t0, .1, 1.8) * (1 - .12 * z), { rz: (i ? .04 : -.05) + .015 * Math.sin(t * 4 + i) }); }); const u = elan(inv(t, tC - .1, tC + .16)); leCadenas(g, 725, 815, lerp(52, 60, z) * u * (1 + .03 * pouls(t)), 0, .03 * Math.sin(t * 5)); n(t, [w(2, 4), w(2, 5)], 330, 12); } }; };
  }, 255);

  /* ---------- 3. Étape 1 : pas tout le son, 15 secondes ---------- */
  const T3B = w(3, 2) - .05, T3C = w(3, 6) - .05;
  etape('montagne', TP[2], T3B, 1, w(3, 1), '#ffb81c', '#ff9500');
  const onde = ecranOnde(), telOnde = tel(onde);
  plan('montagne', T3B, TP[3], g => {
    const a = titre(g, 'THE SONG', 'blanc'), b = titre(g, '15 SECONDS', 'jaune'), cr = devant(calme(relief('X', { teinte: 'rouge', fin: 1.8, prof: .3 }))), t15 = w(3, 7), tX = w(3, 3); g.add(cr); lampe(g);
    return t => { const k = doux(inv(t, T3C + .02, t15 + .12)); return { vide: true, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 700), vignette: .12, m: { x: -3.0, z: .8, s: .78, sol: MG, ry: .4 }, vue: cles(t, {}, [[T3B, pt([0, MG + 5, 0], 82, 1060)], [T3B, pt([0, MG + 5, 0], 91, 1060), TP[3] - T3B]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.ouverts, turn: .3 }]], p(T3C, { left: [1.5, .9, .3, 0, .1, 1], right: [.7, .3, 1.4, 0, .2], turn: .3 }, .2)])); m.sway(t + 22, 1.5); mine(m, t < T3C ? 'crie' : 'fier', t); },
      avant: () => { if (telOnde.parent !== g) g.add(telOnde); onde.peint(t, k); telOnde.visible = true; telOnde.position.set(1.8, MG + 4.7, 0); telOnde.rotation.set(0, -.18 + .05 * Math.sin(t * 2), .02 * Math.sin(t * 3)); telOnde.scale.setScalar(1);
        const v = 1 - inv(t, T3C - .05, T3C + .08); cr.visible = t > tX - .1 && v > .4; if (cr.visible) surEcran(cr, 730, 800, 10.5, 400 * tape(t, tX, .1, 1.8) * v); a(t, tX, { Y: 350, larg: 860, t1: t15 - .26 }); b(t, t15, { Y: 350, larg: 940 }); } }; };
  }, 255);

  /* ---------- 4. Cet extrait a explosé, sans une parole ---------- */
  const T4B = w(4, 4) - .04;
  plan('banquise:libre', TP[3], T4B, g => {
    const rap = U.ecranVif((x, L, H, t) => { degrade(x, L, H, '#e0202f', '#5a0a16'); x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.moveTo(150, 130); x.lineTo(320, 240); x.lineTo(150, 350); x.fill(); mot(x, 'THIS CLIP', L / 2, 460, 86, '#fff', 380); }), ph = tel(rap), t0 = w(4, 2); g.add(ph); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 700), vignette: .12, vue: fixe(pt([0, BL + 5, 0], 80, 1000)), avant: () => { rap.peint(t); const e = 1 + .16 * sortie(inv(t, t0 - .05, T4B)); surEcran(ph, 540, 820, 12.6, 88 * e * tape(t, TP[3] + .06, .1, 1.3), { rz: .04 * Math.sin(t * 4), ry: .2 * Math.sin(t * 2.4) }); } });
  });
  const danseurs = (g, t, S0) => rap(g, KB, t, { x: 2.7, y: S0 + .25 * pouls(t), z: 1, s: .88, ry: -.2 }, danse(t, 1), 'rire');
  plan('montagne', T4B, TP[4], g => {
    const a = titre(g, '0 WORDS', 'jaune'), c = classement(g); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 700), m: { x: -2.4, z: 1, s: .84, sol: MG, ry: .2 }, vue: cles(t, {}, [[T4B, pt([0, MG + 5, 0], 80, 1060)], [T4B, pt([0, MG + 5, 0], 86, 1060), TP[4] - T4B]]), regle: m => { applique(m, danse(t)); mine(m, 'rire', t); }, avant: () => { danseurs(g, t, MG); a(t, w(4, 5), { Y: 350, larg: 800 }); c(t, w(4, 7), TAG); } });
  }, 160);

  /* ---------- 5. Kodak Black et Travis Scott en 3D, qui dansent sur une prod ---------- */
  const T5B = w(5, 5) - .05;
  plan('montagne', TP[4], T5B, g => {
    const n1 = nom(g, ['KODAK', 'BLACK'], ['blanc', 'jaune'], 900), n2 = nom(g, ['TRAVIS', 'SCOTT'], ['blanc', 'jaune'], 900), c = classement(g), t2 = w(5, 3); lampe(g);
    return t => { const u = doux(inv(t, t2 - .22, t2 + .12)), a = elan(inv(t, TP[4] - .1, TP[4] + .2)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#e0202f', '#a8101f', 540, 700), vignette: .14, vue: cles(t, {}, [[TP[4], pt([0, MG + 5.4, 0], 74, 1060)], [TP[4], pt([0, MG + 5.4, 0], 78, 1060), T5B - TP[4]]]),
      avant: () => { rap(g, KB, t, { x: lerp(0, -3.1, u), y: MG + .12 * pouls(t), z: 1, s: lerp(1.0, .86, u) * lerp(.8, 1, a), ry: .15 * u }, suite(t, [[-9, ['repos', { ...FIER, tilt: .05 * Math.sin(t * 5) }]], p(w(5, 1), { ...SALUT, nod: -.05 }, .2), p(t2, { ...FIER, turn: .35 }, .25)]), t < t2 ? 'cool' : 'rire'); rap(g, TS, t, { x: lerp(11, 3.1, u), y: MG + .12 * pouls(t), z: 1, s: .86, ry: -.15 }, suite(t, [[-9, ['repos', { ...FIER }]], p(w(5, 4), { right: FIER.right, left: [2.3, .5, .4, 0, .2], nod: -.05 }, .2)]), 'cool'); TS.root.visible = u > 0; n1(t, [w(5, 0) + .04, w(5, 1)], 349, 12.4); n2(t, [t2, w(5, 4)], 466, 12.2); c(9, 0, TAG); } }; };
  }, 235);
  plan('foire', T5B, TP[5], g => {
    const n = nom(g, ['JUST', 'A BEAT'], ['blanc', 'jaune'], 940), c = classement(g), S0 = sol('foire'); lampe(g, 90, 0xfff0dc, [0, 11, 14]);
    return t => ({ vide: true, calque: voile(.45, 760), m: { x: 0, z: 2.4, s: .56, sol: S0, y: .2 * pouls(t) }, vue: cles(t, {}, [[T5B, pt([0, S0 + 5, 0], 82, 1060, { az: .08 })], [T5B, pt([0, S0 + 5, 0], 76, 1060, { az: -.04 }), TP[5] - T5B]]), regle: m => { applique(m, danse(t, 1)); mine(m, 'rire', t); }, avant: () => { rap(g, KB, t, { x: -3.4, y: S0 + .2 * pouls(t), z: 0, s: .86, ry: .2 }, danse(t), 'rire'); rap(g, TS, t, { x: 3.4, y: S0 + .2 * pouls(t), z: 0, s: .86, ry: -.2 }, danse(t, 1), 'cool'); n(t, [w(5, 5), w(5, 9)], 340, 12); c(9, 0, TAG); } });
  }, 240);

  /* ---------- 6. Dans leurs voitures ; et le son n'est même pas sorti ---------- */
  const T6B = w(6, 9) - .05;
  plan('montagne', TP[5], T6B, g => {
    const auto = G.voiture(font), n0 = titre(g, 'RIPPED IT', 'jaune'), n = nom(g, ['IN THEIR', 'CARS'], ['blanc', 'jaune'], 940), c = classement(g), notes = [0, 1, 2, 3].map(() => { const b = devant(calme(O.bouleNote(1))); g.add(b); return b; }); g.add(auto); auto.pancarte.visible = false; lampe(g);
    return t => { const X = lerp(-13, 0, sortie(inv(t, TP[5] - .15, TP[5] + 1.0))); return { vide: true, m: { x: 0, z: 0, s: .57, sol: MG }, vue: cles(t, {}, [[TP[5], pt([0, MG + 4.2, 0], 92, 1090, { az: .16, el: .06 })], [TP[5], pt([0, MG + 4.2, 0], 100, 1090, { az: .05, el: .06 }), T6B - TP[5]]]),
      regle: m => { applique(m, suite(t, [[-9, 'repos']])); m.head.rotation.z += .1 * Math.sin(t * Math.PI / TEMPS); mine(m, 'rire', t); },
      avant: m => { auto.position.set(X, MG + .1 * pouls(t), 0); auto.neige(0).feu(0, 0); auto.roule(X / 1.05); auto.monte(m); notes.forEach((b, i) => { const e = elan(inv(t, w(6, 4) + i * .12, w(6, 4) + .2 + i * .12)); b.visible = e > .5; if (b.visible) surEcran(b, [225, 835, 335, 735][i], [640, 610, 520, 500][i] - 16 * pouls(t), 11, [78, 86, 62, 66][i] * e, { rz: .15 * Math.sin(t * 4 + i) }); }); n0(t, w(6, 1), { Y: 345, larg: 860, t1: w(6, 7) - .16 }); n(t, [w(6, 7), w(6, 8)], 345, 12); c(9, 0, TAG); } }; };
  }, 265);
  plan('iglooStudio', T6B, TP[6], g => {
    const tx = ecranRien(), ph = tel(tx), n = nom(g, ['NOT OUT', 'YET'], ['blanc', 'rouge'], 940), c = classement(g); g.add(ph); lampe(g);
    return t => ({ vide: true, calque: voile(.5, 760), m: { x: -3.1, z: .8, s: .76, sol: IG, ry: .4 }, vue: cles(t, {}, [[T6B, pt([0, IG + 5, 0], 82, 1050, { az: -.04 })], [T6B, pt([0, IG + 5, 0], 90, 1050, { az: .03 }), TP[6] - T6B]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.montre, turn: .3 }]], p(w(6, 14) - .1, { ...BRAS.ouverts, turn: .15, tilt: .12 }, .2)])); m.sway(t + 22, 1.4); mine(m, 'surpris', t); }, avant: () => { tx.peint(t); ph.position.set(1.75, IG + 4.8, 0); ph.rotation.set(0, lerp(1.2, -.16, elan(inv(t, T6B - .05, T6B + .24))), .02 * Math.sin(t * 3)); n(t, [w(6, 12), w(6, 14)], 345, 12); c(9, 0, TAG); } });
  }, 265);

  /* ---------- 7. Un mois à attendre : les jours défilent, la neige monte ---------- */
  plan('banquise:libre', TP[6], TP[7], g => {
    const af = affiche(g, '00', 'DAYS', 'jaune'), c = classement(g), tM = w(7, 5); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#19b5c9', '#1290a5', 540, 700), vue: cles(t, {}, [[TP[6], pt([0, BL + 5, 0], 88, 1080)], [TP[6], pt([0, BL + 5, 0], 95, 1080), TP[7] - TP[6]]]), avant: () => { rap(g, KB, t, { x: 0, y: BL, z: 1, s: .78 }, suite(0, [[-9, ['repos', { ...BRAS.croises, tilt: .1 + .03 * Math.sin(t * 5) }]]]), 'fatigue'); af(t, 1 + 29 * inv(t, TP[6] + .1, tM), { Y: 338, larg: 190, D: 12.2, t0: TP[6] + .05, coups: [tM], sous: .55 }); c(9, 0, TAG); } });
  }, 240);

  /* ---------- 8. Toi, t'as pas Travis Scott. Étape 2 : trois prises, puis Stalak ---------- */
  const T8B = w(8, 5) - .05, T8C = w(8, 8) - .05, T8 = [T8C, w(8, 9) + .08, w(8, 10), w(8, 12) - .05], CLAC = 51 * TEMPS;
  plan('montagne', TP[7], T8B, g => {
    const n0 = titre(g, 'NO TRAVIS?', 'blanc'), tT = w(8, 3), tS = w(8, 4) + .02; lampe(g);
    return t => { const u = doux(inv(t, tS, tS + .3)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 700), m: { x: -2.3, z: 1, s: .84, sol: MG, ry: .3 }, vue: fixe(pt([0, MG + 5.2, 0], 88, 1060)), regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.montre, turn: .3 }]], p(tS, { ...BRAS.ouverts, tilt: .12, turn: .1 }, .2)])); m.sway(t + 22, 1.5); mine(m, t < tS ? 'malicieux' : 'parle', t); }, avant: () => { rap(g, TS, t, { x: lerp(2.9, 13, u), y: MG + .5 * Math.abs(Math.sin(u * 9)), z: .6, s: .86, ry: lerp(-.25, 1.3, u) }, suite(0, [[-9, ['repos', u > 0 ? { right: [.9, .9 * Math.sin(u * 14), .5, 0, .6], left: [.9, -.9 * Math.sin(u * 14), .5, 0, .6] } : FIER]]]), 'cool'); TS.root.visible = u < 1; n0(t, tT, { Y: 345, larg: 900, D: 10.5 }); } }; };
  }, 250);
  etape('banquise:libre', T8B, T8C, 2, w(8, 7), '#19b5c9', '#1290a5');
  se.troisPrises(T8, ['montagne', 'foire', 'banquise:libre'], true); se.montage(T8[3], TP[8], { clac: CLAC, nom: w(8, 12), neufs: [], coeurs: Infinity, z: true });

  /* ---------- 9. Poste. Nouveaux montages, reposte. Un flop ? Tant mieux ---------- */
  const T9B = w(9, 2) - .05, T9C = w(9, 7) - .05;
  plan('iglooStudio', TP[8], T9B, g => {
    const n = titre(g, 'POST IT', 'jaune'), tP = w(9, 0) + .06; lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.5, 700), vue: fixe(pt([0, IG + 4.6, 0], 92, 1090)), avant: () => { const k = inv(t, tP - .06, tP); joue(g, LP, { x: -2.2, y: IG, z: .8, s: .9, ry: .5 }, suite(t, [[-9, ['repos', { right: [2.4, .4, .3, 0, .1], left: [2.4, .3, .3, 0, .1] }]], p(tP - .08, { right: [2.3, .4, .3, 0, .1], left: [1.15, .6, .9, 0, .1], lean: -.12, turn: .1 }, .1)]), 'cool', .6, 0); bouton(g, 2.0, IG, 1.4, .8, k, -.12); n(t, tP, { Y: 345, larg: 860 }); } });
  }, 240);
  const PORT = [['#8a4dff', 'CUT 1'], ['#e0202f', 'CUT 2'], ['#1fae5c', 'CUT 3']];
  plan('banquise:libre', T9B, T9C, g => {
    const im = PORT.map(([c]) => portrait(c)), tels = PORT.map(([, s], i) => { const tx = U.ecranVif((x, L, H) => { x.drawImage(im[i].image, 0, 0, L, H); x.fillStyle = 'rgba(10,13,20,.85)'; x.beginPath(); x.roundRect(54, 690, L - 108, 104, 52); x.fill(); mot(x, s, L / 2, 744, 78, '#fff', 300); }); tx.peint(); const q = tel(tx); g.add(q); return q; }), a = titre(g, 'NEW CUTS', 'blanc'), b = titre(g, 'POST AGAIN', 'jaune'), t0 = [T9B + .04, w(9, 3), w(9, 6)]; lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 700), vignette: .12, vue: fixe(pt([0, BL + 5, 0], 80, 1000)), avant: () => { tels.forEach((q, i) => { const u = elan(inv(t, t0[i] - .08, t0[i] + .16)); q.visible = u > .4; if (q.visible) surEcran(q, [285, 540, 795][i], [800, 760, 800][i] + 10 * Math.sin(t * 4 + i), 12.6 - i * .15, 57 * u * (1 + .03 * pouls(t)), { rz: [.06, 0, -.06][i], ry: [.15, 0, -.15][i] }); }); a(t, w(9, 2), { Y: 345, larg: 900, t1: w(9, 4) - .26 }); b(t, w(9, 4), { Y: 345, larg: 940 }); } });
  });
  plan('montagne', T9C, TP[9], g => {
    const tx = ecranVues(), ph = tel(tx), a = titre(g, 'FLOPPED?', 'blanc'), b = titre(g, 'GOOD', 'jaune'), tG = w(9, 8); tx.peint(); g.add(ph); lampe(g);
    return t => ({ vide: true, calque: rayons(t, t < tG ? '#6b7690' : '#1fae5c', t < tG ? '#565f78' : '#14823f', 540, 700), vignette: .14, m: { x: -3.0, z: .8, s: .78, sol: MG, ry: .4 }, vue: fixe(pt([0, MG + 5, 0], 86, 1060)), regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.croises, turn: .3 }]], p(tG - .08, { ...BRAS.joie, turn: .15, nod: -.08 }, .16)])); mine(m, t < tG ? 'parle' : 'crie', t); }, avant: () => { ph.position.set(1.8, MG + 4.7, 0); ph.rotation.set(0, -.18, .03 * Math.sin(t * 3)); a(t, T9C + .06, { Y: 345, larg: 880, t1: tG - .26 }); b(t, tG, { Y: 345, larg: 640 }); } });
  }, 200);

  /* ---------- 10. Change le snippet, pas le son ; et l'étape 3 s'ouvre ---------- */
  const T10B = w(10, 6) - .05;
  plan('iglooStudio', TP[9], T10B, g => {
    const im = PORT.map(([c]) => portrait(c)), v = U.ecranVif((x, L, H, i) => { x.drawImage(im[i].image, 0, 0, L, H); x.fillStyle = 'rgba(10,13,20,.88)'; x.beginPath(); x.roundRect(34, 694, L - 68, 100, 50); x.fill(); mot(x, 'SAME SONG', L / 2, 746, 66, '#ffd23f', 340); }), ph = tel(v), n = nom(g, ['CHANGE', 'THE CLIP'], ['blanc', 'jaune'], 960), n2 = nom(g, ['NOT', 'THE SONG'], ['rouge', 'blanc'], 960), tN = w(10, 3); g.add(ph); lampe(g);
    return t => { const u = (t - TP[9]) / TEMPS, i = Math.floor(u) % 3, f = clamp((u % 1) * 2.4), tourne = t < tN ? 1 - sortie(f) : 0; return { vide: true, calque: voile(.5, 760), m: { x: -3.0, z: .8, s: .8, sol: IG, ry: .4 }, vue: cles(t, {}, [[TP[9], pt([0, IG + 5, 0], 84, 1060, { az: .03 })], [TP[9], pt([0, IG + 5, 0], 92, 1060, { az: -.02 }), T10B - TP[9]]]), regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.montre, turn: .3 }]]])); m.sway(t + 22, 1.5); mine(m, 'fier', t); }, avant: () => { v.peint(t < tN ? i : 2); ph.position.set(1.8, IG + 4.7, 0); ph.rotation.set(0, -.18 + 1.3 * tourne, .02 * Math.sin(t * 3)); n(t, [w(10, 0) + .03, w(10, 2)], 345, 12, tN - .26); n2(t, [tN, w(10, 5)], 345, 12); } }; };
  }, 220);
  plan('banquise:libre', T10B, TP[10], g => {
    const t3 = w(10, 8), n = nom(g, ['STEP', '3'], ['blanc', 'rouge'], 500), et = etoiles(g, 8, 1); lampe(g);
    return t => { const o = elan(inv(t, w(10, 9), w(10, 9) + .3)), z = doux(inv(t, T10B, w(10, 9))); return { vide: true, seul: true, m: {}, calque: rayons(t, '#2a1650', '#1a0c36', 540, 1000), vignette: .4, vue: fixe(pt([0, BL + 5, 0], 80, 1000)), avant: () => { leCadenas(g, 540, 835, lerp(58, 66, z), o, .03 * Math.sin(t * 6)); n(t, [w(10, 7), t3], 345, 11.6); et(t, [[-4, BL + 8, 4], [4, BL + 8, 4], [-4, BL + 2, 4], [4, BL + 2, 4]], o > .1); } }; };
  });

  /* ---------- 11. Un inconnu demande quand ça sort ---------- */
  plan('montagne', TP[10], TP[11], g => {
    const tx = ecranCommentaires(), ph = tel(tx), n = nom(g, ['A', 'STRANGER'], ['blanc', 'jaune'], 940), tK = w(11, 2), tQ = [3, 4, 5].map(i => w(11, i)); g.add(ph); lampe(g);
    return t => { const k = elan(inv(t, tK - .05, tK + .25)), z = doux(inv(t, tQ[0] - .1, tQ[0] + .35)); return { vide: true, calque: rayons(t, '#1fae5c', '#14823f', 540, 700), vignette: .12, m: { x: lerp(-3.0, -3.7, z), z: .6, s: .76, sol: MG, ry: .45 }, vue: fixe(pt([0, MG + 5, 0], 86, 1060)), regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.montre, turn: .35 }]], p(tQ[0], { ...BRAS.joie, turn: .3, nod: -.05 }, .2)])); m.sway(t + 22, 1.5); mine(m, 'surpris', t); },
      avant: () => { tx.peint(clamp(k), tQ.filter(v => t > v - .05).length); ph.position.set(lerp(1.6, 1.05, z), MG + lerp(4.8, 4.9, z), lerp(0, 1.6, z)); ph.rotation.set(0, -.14, .015 * Math.sin(t * 3)); ph.scale.setScalar(lerp(1, 1.12, z)); n(t, [w(11, 0), w(11, 1)], 345, 11); } }; };
  }, 200);

  /* ---------- 12. Là, tu le sors ---------- */
  plan('montagne', TP[11], TP[12], g => {
    const n = nom(g, ['NOW', 'DROP IT'], ['blanc', 'jaune'], 940), tD = w(12, 3), et = etoiles(g, 8, 1); lampe(g, 60, 0xffe0c0, [0, 11, 13]);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 700), vignette: .16, m: { x: -3.2, z: .8, s: .78, sol: MG, ry: .4 }, vue: cles(t, {}, [[TP[11], pt([0, MG + 4.8, 0], 80, 960)], [TP[11], pt([0, MG + 4.8, 0], 86, 960), TP[12] - TP[11]]]), regle: m => { applique(m, suite(t, [[-9, ['repos', { left: [2.5, .5, .4, 0, .1], right: [1.5, .7, .2, 0, .1], turn: .25 }]], p(tD - .12, { left: [1.15, .6, .9, 0, .1], right: [2.5, .4, .3, 0, .1], turn: .3, nod: .06 }, .12)])); mine(m, 'crie', t); },
      avant: () => { rap(g, KB, t, { x: 3.6, y: MG, z: .2, s: .84, ry: -.4 }, suite(0, [[-9, ['repos', t > tD ? BRAS.joie : BRAS.ouverts]]]), t > tD ? 'rire' : 'cool', .6); bouton(g, .5, MG, 2.4, .44, inv(t, tD - .06, tD)); n(t, [w(12, 1), tD], 345, 11.6); et(t, [[.2, MG + 9.4, 2], [-.1, MG + 5.6, 2]], t > tD); }, dessus: () => flash(t, tD, .45, .09) });
  }, 150);

  /* ---------- 13. La réponse : numéro 2 du pays ---------- */
  plan('montagne', TP[12], TP[13], g => {
    const c0 = classement(g), c1 = classement(g, '#2', '#1f9a4a'), num = devant(calme(relief('#2', { teinte: 'jaune', neige: true, fin: 2.2, prof: .5 }))), q = devant(calme(relief('#?', { teinte: 'blanc', neige: true, fin: 2.2, prof: .5 }))), t2 = w(13, 6), et = etoiles(g, 8, 1); g.add(num, q); lampe(g);
    return t => { const av = t < t2, c = av ? ['#e0202f', '#a8101f'] : ['#ffb81c', '#ff9500'], z = inv(t, TP[12], t2); const joie = av ? { ...FIER, tilt: .06 * Math.sin(t * 5) } : { ...BRAS.joie, nod: -.08 }, saut = av ? 0 : .5 * Math.abs(Math.sin((t - t2) * Math.PI / TEMPS)); return { vide: true, m: { x: 0, z: 2.4, s: .64, sol: MG, y: saut }, calque: rayons(t, ...c, 540, 700), vignette: .14, vue: cles(t, {}, [[TP[12], pt([0, MG + 5, 0], 74, 1130)], [TP[12], pt([0, MG + 5, 0], 78, 1130), TP[13] - TP[12]]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...BRAS.ouverts }]], p(t2 - .06, { ...BRAS.joie }, .12)])); mine(m, av ? 'surpris' : 'rire', t); },
      avant: () => { rap(g, KB, t, { x: -3.2, y: MG + saut * .7, z: 0, s: .84, ry: .15 }, suite(0, [[-9, ['repos', joie]]]), av ? 'cool' : 'rire'); rap(g, TS, t, { x: 3.2, y: MG + saut * .7, z: 0, s: .84, ry: -.15 }, suite(0, [[-9, ['repos', joie]]]), av ? 'cool' : 'rire'); q.visible = av; if (av) surEcran(q, 540, 335, 12, (270 + 30 * z) / q.larg * tape(t, TP[12] + .08, .1, 1.5), { rz: .04 * Math.sin(t * 6) }); num.visible = t > t2 - .04; if (num.visible) surEcran(num, 540, 345, 12, 330 / num.larg * tape(t, t2, .06, 1.6), { rz: -.04, ry: .1 * Math.sin(t * 3) }); c0(av ? 9 : -9, 0, TAG); c1(av ? -9 : t, t2, { ...TAG, larg: 640 }); et(t, [[-3.7, MG + 12.6, 2], [3.7, MG + 12.6, 2], [-3.9, MG + 10.6, 2], [3.9, MG + 10.6, 2]], !av); }, dessus: () => flash(t, t2, .5, .08) }; };
  }, 375);

  /* ---------- 14. « Comment SNIPPET and I'll send you the link » (sa règle du 29/12, la même fin dans tous les reels), puis la première image ---------- */
  plan('iglooStudio', TP[13], FIN, g => {
    const n = motParMot(g, [['COMMENT', 'blanc', 540, 246, 400, w(14, 0)], ['SNIPPET', 'jaune', 540, 356, 560, w(14, 1), [740, 420]], ["I'LL SEND YOU", 'blanc', 381, 466, 432, w(14, 3)], ['THE LINK', 'jaune', 768, 466, 290, w(14, 7)]]), tQ = FIN - .3; lampe(g, 9, 0xfff0dc, [-3, 11, 15]);
    return t => { const u = t - FIN; return { horloge: u, vide: true, calque: voile(.55, 860), m: M1, vue: cles(t, {}, [[TP[13], pt([.2, IG + 4.6, 0], 77, 1240, { az: -.05, el: .06 })], [TP[13], VUE1, FIN - TP[13] - .05, doux]]), regle: m => { applique(m, suite(t, [[-9, ['repos', CALME]], p(w(14, 1) - .1, { left: [1.5, .7, .2, 0, .1, 1], right: [2.5, .5, .3, 0, .1], turn: .25, nod: -.05 }, .16), p(FIN - .45, CALME, .3)])); m.sway(u + 22, 2); mine(m, 'crie', t < tQ ? t : u); }, avant: () => { bouton(g, 1.0, IG, 2.6, .56, 0, -.1); kodak1(g, u, 0); n(t > FIN - .1 ? -9 : t); } }; };
  }, 330);

  /* ---------- l'étape en cours, les sous-titres, l'image ---------- */
  const SOUS = sousTitres({ 1: '~Do NOT|~drop your song|before|you do|~these three|~things.', 2: "And whatever|you do,|~don't|~skip|the LAST one.", 3: "~Step ONE.|Don't drop|~the song.|Drop|~fifteen SECONDS|of it.", 4: '~This clip|blew up|with|~ZERO words|~on it.', 5: '~Kodak Black|~and Travis Scott,|~just|dancing to|~a beat.', 6: "People|~ripped it|and played it|~in their CARS.|But the song|~wasn't even out.", 7: 'They had|to wait|a MONTH.', 8: "You don't have|~Travis Scott.|~So|~step TWO.|Film yourself|three times.|~stalak dot app|cuts it|on the beat.", 9: '~Post it.|~New cuts,|~post it again.|~Flopped?|~GOOD.', 10: '~Change|~the snippet,|~not the song.|~Until|~step THREE|happens…', 11: "~a STRANGER|comments,|~'when's this|~dropping?'", 12: "THAT's|~when you drop it.", 13: 'That clip|with no words?|Number TWO|in the country.', 14: "~Comment|~SNIPPET,|~and I'll|~send you|~the LINK." },
    ['LAST', 'ripped', 'MONTH.', 'three', 'times.', 'stalak.app', 'beat.', 'happens…', 'comments,', 'THAT\'s', 'words?', 'TWO', 'blew', 'dancing'], { X: 540, Y: 1050, larg: 750 });
  const ETAPES = [[1, T3B, TP[7]], [2, TP[8], T10B], [3, TP[10], TP[12]]];
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { ETAPES.forEach(([n, a, b]) => bandeau(`STEP ${n} OF 3`, inv(t, a, a + .16) * (1 - inv(t, b - .16, b)), 246)); source('free to start', 1345, inv(t, CLAC + .1, CLAC + .22) * (t < TP[8] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
