// Vidéo A, « Are rappers actually rich? ». film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-a.json donne le début de chaque mot. La vidéo boucle : la dernière image rejoint la première.
import * as THREE from 'three';
import { creerScene, EXPR } from '../../tools/mascotte3d/scene.js';
import { suite, etape, applique, clamp, lerp, inv, doux, sortie, entree, elan } from '../../tools/mascotte3d/jeu.js';
import { V, lamp, toon, neon, put, pile, telephone, rng } from '../../tools/mascotte3d/decors.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as A from '../../tools/mascotte3d/accessoires.js';

export const W = 1080, H = 1920, IPS = 30, IMAGES = 1330, FIN = IMAGES / IPS;
const TAU = Math.PI * 2, C = { encre: '#0a0d14', blanc: '#ffffff', jaune: '#ffd23f', rouge: '#ff4a57', vert: '#58e08a', bleu: '#1f6fd6' };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export async function creerFilm({ base = '', T, q = 1 }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, { weight: '100 1000' }); await F.load(); document.fonts.add(F); }
  const gl = toile(W, H), sc = await creerScene(gl, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'); sc.taille(W * q, H * q);
  const fin = toile(W, H), x = fin.getContext('2d'), cam = sc.cam;

  /* ---------- le temps ---------- */
  // Un blanc musical est ajouté après « on the beat » : la chanson s'ouvre et le vrai montage joue seul. Le film dure 116 temps pile.
  const iBeat = T.mots.findIndex(m => m[0] === 'beat,'), tPause = T.mots[iBeat][2] - .02, PAUSE = FIN - T.duree;
  const film = v => v > tPause ? v + PAUSE : v, mots = T.mots.map(([mot, a, b, plan]) => ({ mot, a: film(a), b: film(b), plan })), TP = T.plans.map(film), TEMPS = FIN / 116;
  const w = (plan, i) => mots.filter(m => m.plan === plan)[i].a; // début du mot i du plan
  const voix = t => { const v = t < tPause ? t : t < tPause + PAUSE ? -1 : t - PAUSE, f = v * 30; if (f < 0 || f > T.bouche.length - 2) return 0; const i = Math.floor(f); return lerp(T.bouche[i], T.bouche[i + 1], f - i); };
  const parle = t => Math.max(0, voix(t) * (.72 + .28 * Math.sin(t * 41)) - .06), cligne = t => { const u = (t * .37 + .2) % 1; return u < .03 ? Math.sin(u / .03 * Math.PI) : 0; };
  const temps = t => Math.floor(t / TEMPS), pouls = t => Math.exp(-(t % TEMPS) * 9);

  /* ---------- la caméra se règle à l'image ---------- */
  // Une vue : le point visé, sa place à l'image (X, Y) et la distance. Deux façons de la donner, en pixels :
  //   la mascotte entière { x, y, z, s, tete (haut), h (hauteur), X (milieu) } ; ou un point du décor { viser: [x, y, z], ppu (pixels par unité), X, Y }.
  const HM = 11.45;
  function vue({ viser, ppu, x: mx = 0, y = 0, z = 0, s = .85, sol = 0, fov = 40, az = 0, el = 0, X = 540, Y = 900, tete = 400, h = 1250, roulis = 0 }) {
    const f = 2 * Math.tan(fov * Math.PI / 360), Hm = HM * s; if (viser) return { x: viser[0], y: viser[1], z: viser[2], d: H / (ppu * f), X, Y, fov, az, el, roulis };
    return { x: mx, y: sol + y + Hm / 2, z, d: Hm * Math.cos(el) / (h / H * f), X, Y: tete + h / 2, fov, az, el, roulis };
  }
  const camera = v => ({ pos: [v.x + v.d * Math.sin(v.az) * Math.cos(v.el), v.y + v.d * Math.sin(v.el), v.z + v.d * Math.cos(v.az) * Math.cos(v.el)], vise: [v.x, v.y, v.z], fov: v.fov, roulis: v.roulis, decale: [(540 - v.X) / W, (960 - v.Y) / H] });
  // cles(t, réglages communs, [[temps, réglages, durée, courbe], …]) : la distance varie de façon régulière à l'œil (en logarithme)
  function cles(t, base, l) {
    let r = { ...base, ...l[0][1] }, c = vue(r);
    for (let i = 1; i < l.length; i++) { const [a, v, d = .4, e = doux] = l[i]; if (t <= a) break; r = { ...r, viser: null, ...v }; const n = vue(r), u = e(clamp((t - a) / d)); for (const k in n) c[k] = k === 'd' ? Math.exp(lerp(Math.log(c.d), Math.log(n.d), u)) : lerp(c[k], n[k], u); } return c;
  }
  // Où se trouve un point de la mascotte dans le décor, pour une place et une pose données.
  const ou = (q, po, f) => { const m = sc.mascotte('dessin'); applique(m, suite(0, [[-9, po]])); m.root.position.set(q.x ?? 0, (q.sol ?? 0) + (q.y ?? 0), q.z ?? 0); m.root.rotation.set(0, q.ry ?? 0, 0); m.root.scale.setScalar(q.s ?? 1); m.root.updateMatrixWorld(true); return f(m).toArray(); };
  const secousse = (t, t0, a = 26, v = 62) => t < t0 ? [0, 0] : [a * Math.sin((t - t0) * v) * Math.exp(-(t - t0) * 9), a * .8 * Math.cos((t - t0) * v * 1.13) * Math.exp(-(t - t0) * 9)];
  // Un objet posé sur l'image, face à nous : centre (X, Y) en pixels, à la distance D, à l'échelle « pixels par unité ».
  const pixel = D => 2 * D * Math.tan(cam.fov * Math.PI / 360) / H, dec = [0, 0], tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const point = (X, Y, D) => { const e = pixel(D); return V((X + dec[0] * W - 540) * e, (960 - Y - dec[1] * H) * e, -D).applyMatrix4(cam.matrixWorld); };
  function surEcran(o, X, Y, D, ppu, { rx = 0, ry = 0, rz = 0, ex = 1, ey = 1 } = {}) { const k = ppu * pixel(D); o.position.copy(point(X, Y, D)); o.quaternion.copy(cam.quaternion).multiply(tmpQ.setFromEuler(tmpE.set(rx, ry, rz))); o.scale.set(k * ex, k * ey, k); o.visible = ppu > .01; return o; }
  const px = v => { const p = v.clone().project(cam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };

  /* ---------- objets partagés ---------- */
  // Un mot en relief, centré sur son milieu, 1 unité = hauteur d'une capitale.
  const CAP = .974, relief = (s, o = {}) => { const g = new THREE.Group(), m = O.mot(font, s, { corps: 1 / CAP, ...o }); m.position.y = -.5; g.add(m); g.larg = m.userData.larg; g.lettres = m.lettres; return g; };
  // Un compteur en relief : chaque case garde ses dix chiffres prêts, on montre le bon.
  function compteur(modele, o = {}) {
    const g = new THREE.Group(), cases = []; let X = 0;
    for (const c of modele) { const chiffre = c === '0', l = {}, pas = chiffre ? .92 : c === ',' ? .4 : c === '-' ? .6 : .86; for (const k of chiffre ? '0123456789' : c) { const m = O.mot(font, k, { corps: 1 / CAP, ...o }); m.position.set(X + pas / 2, -.5, 0); g.add(m); l[k] = m; } cases.push({ l, chiffre, pas, x: X }); X += pas; }
    g.children.forEach(m => { m.position.x -= X / 2; }); g.larg = X;
    g.montre = n => { const s = String(Math.round(Math.abs(n))).padStart(cases.filter(c => c.chiffre).length, '0'); let k = s.length; for (let i = cases.length - 1; i >= 0; i--) { const { l, chiffre } = cases[i]; if (chiffre) { k--; for (const d in l) l[d].visible = k >= 0 && d === s[k]; } else for (const d in l) l[d].visible = true; } return g; };
    return g;
  }
  // La chaîne au cou. bas : où pend le médaillon (repère du corps), sinon sur le ventre ; garde : ce qu'il reste de maillons (1 à 0) ; pend : avec le médaillon.
  function collier({ maillons = 26, gros = .2, long = .4, r = 1.3 } = {}) {
    const c = O.chaine({ maillons, gros, long }), med = O.medaillon(font, { r }), g = new THREE.Group(); g.add(c, med);
    return { g, c, med, pose(m, { bas, incline = 0, penche = 0, face, garde = 1, pend = true } = {}) {
      porte(m.body, g); const e = gros + .1, B = (a, b, k = e) => m.onBody(a, b, k), b = bas || B(0, .62, e + .05).add(V(Math.sin(incline) * .9, 0, 0)), cote = s => { const h = B(s * 1.2, 2.25), p = [V(s * .95, 2.75, .1), h]; if (bas) p.push(h.clone().lerp(b, .5).add(V(s * .1, -.5, .15)), b.clone().add(V(s * .22, .12, 0))); else p.push(B(s * 1.12, 1.55), B(s * .78, 1.0), b.clone().add(V(s * .2, .06, 0))); return p; };
      c.suit(new THREE.CatmullRomCurve3([...cote(-1), ...cote(1).reverse()], false, 'centripetal'), face || ((p, u) => V(p.x * .5, .1, 1).normalize())); c.maillons.forEach((l, i) => { const u = (i + .5) / c.nb; if (u > garde / 2 && u < 1 - garde / 2) l.visible = false; }); med.visible = pend; med.position.copy(b).add(V(0, .05, .12)); med.rotation.set(penche, 0, incline * .7); return b;
    } };
  }
  const main = (m, cote, k = -.5) => m.arms[cote].hand.localToWorld(V(0, k, 0));

  /* ---------- les plans ---------- */
  const plans = [], S = nom => sc.lieu(nom).S;
  const plan = (lieu, de, a, monte) => { const g = new THREE.Group(); g.visible = false; plans.push({ lieu, de, a, g, monte, f: null }); };
  const porte = (parent, o) => { o.userData.porte = true; if (o.parent !== parent) parent.add(o); return o; }; // un objet porté par la mascotte (rendu au changement de plan)
  const mine = (m, nom, t, o = {}) => { const v = parle(t), e = { ...(EXPR[nom] || EXPR.fier), ...o }; if (v > .03 && !e.laugh) e.mouth = nom === 'triste' ? (v > .45 ? 'o' : 'sad') : nom === 'surpris' ? 'o' : 'talk'; m.face(e, e.laugh ? .35 + v * .65 : v, cligne(t)); };
  const calme = o => { o.traverse(q => { q.castShadow = q.receiveShadow = false; }); return o; }; // un objet posé sur l'image ne fait pas d'ombre au décor
  const pose = (g, q, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.setScalar(k); if (g && q.parent !== g) g.add(q); return q; };
  const monde = (m, x, y, k = 0) => m.body.localToWorld(m.onBody(x, y, k)); // un point de la parka, dans le décor
  const claque = (t, t0, d = .16) => { const u = inv(t, t0 - d, t0); return u < 1 ? lerp(3.4, 1, u * u) : 1 - .1 * Math.exp(-(t - t0) * 16) * Math.cos((t - t0) * 40); }; // une étiquette qui claque : elle arrive de l'objectif

  // 1. La question remplit l'écran. La mascotte tend un énorme dollar en or vers nous.
  const Q = [['ARE', 0, 232, 224, 102, 0], ['RAPPERS', 0, 680, 224, 102, 1], ['ACTUALLY', 1, 540, 396, 140, 2], ['RICH?', 1, 540, 620, 212, 3]], TW = [0, 1, 2, 3].map(i => w(1, i));
  const IG = sc.lieu('iglooStudio').sol, SUJET1 = { x: .3, z: 3.2, s: .82, sol: IG, ry: -.1 }, CADRE1 = { fov: 52, az: -.12, el: -.05, X: 625, tete: 768, h: 1500, roulis: .02 };
  const POSE1 = ['repos', { right: [1.62, .95, .62, 0, .35], left: [.95, -.15, -1.3, 0, .35], bend: .06, nod: -.1, lean: -.05, tilt: .06, turn: -.06 }];
  const accroche = g => ({ l: Q.map(([s, j], i) => { const m = calme(relief(s, { teinte: j ? 'jaune' : 'blanc', neige: true, graine: i + 2, fin: 1.5 })); g.add(m); return m; }), col: collier({ gros: .21, long: .42, r: 1.45 }), pieces: Array.from({ length: 12 }, () => { const p = calme(O.piece(font, { r: 1, dos: true })); g.add(p); return p; }) });
  // t : temps depuis le premier mot de la question (négatif juste avant la boucle). arrive(n) : place du mot n, de 0 (hors champ) à 1.
  function poseAccroche(o, t, m, { arrive = () => 1, avance = 0 } = {}) {
    const D = cam.position.distanceTo(V(SUJET1.x, IG + 5, SUJET1.z)) + 1.2;
    Q.forEach(([, , X, Y, H1, i], n) => { const u = t - TW[i], b = u > 0 ? .15 * Math.exp(-u * 8) * Math.cos(u * 15) : 0, a = arrive(n); surEcran(o.l[n], X, Y - 1100 * (1 - a), D, H1 * (1 + b), { rz: .012 * Math.sin(t * 2.2 + n * 2), ry: .05 * Math.sin(t * 1.7 + n), rx: -.06 }); });
    // la main serre la chaîne ; le médaillon pend dessous, tourné vers nous, et avance vers l'objectif sur « rich? »
    const h = main(m, -1, -.5), v = cam.position.clone().sub(h).normalize(), u = Math.max(0, t), bal = .2 * Math.cos(t * 4.4) * Math.exp(-u * .5), p = h.clone().addScaledVector(v, .62 + avance).add(V(0, -.42, 0));
    o.col.pose(m, { bas: m.body.worldToLocal(h.clone().addScaledVector(v, .1)) }); o.col.med.position.copy(m.body.worldToLocal(p.clone()));
    o.col.med.quaternion.copy(m.body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(cam.quaternion)).multiply(tmpQ.setFromEuler(tmpE.set(.06, .22 + bal * 1.3, bal * .45)));
    o.pieces.forEach((q, i) => { const r = rng(i + 3), dev = i < 3, X = dev ? [110, 985, 935][i] : 40 + r() * 1000, v0 = dev ? 1500 : 620 + r() * 380, Y = ((r() * 2500 + t * v0) % 2500 + 2500) % 2500 - 260, z = dev ? 5 : D + 6 + r() * 9; surEcran(q, X, Y, z, dev ? 105 : 40 + r() * 26, { rx: t * (3 + r() * 3) + r() * 6, ry: r() * 6 + t * 2, rz: r() * 6 }); });
  }
  plan('iglooStudio', 0, TP[1], g => {
    const o = accroche(g), pm = ou(SUJET1, POSE1, m => main(m, -1, -.5)); pm[1] -= 1.75; pm[2] += 1.6;
    return t => ({ vue: cles(t, SUJET1, [[0, CADRE1], [0, { h: 1590, tete: 758 }, 1.35], [TP[1] - .22, { viser: pm, ppu: 1500, X: 540, Y: 900 }, .22, entree]]), m: SUJET1, regle: m => { applique(m, suite(t, [[-9, POSE1]])); m.sway(t + 22, 2); mine(m, 'fier', t); }, avant: m => poseAccroche(o, t, m, { avance: 1.1 * inv(t, 1.0, 1.35) }) });
  });

  // 2 et 3. Le roi à sa table en or… puis « BORROWED » : tout l'or repart, il ne reste que la dette.
  const ROI = { x: 0, y: .75, z: .1, s: .85, sol: IG }, POSE_ROI = { right: [1.12, .62, .1, 0, 1.45], left: [1.12, .62, .1, 0, 1.45], bend: -.06, nod: -.12 };
  plan('iglooStudio', TP[1], TP[3], g => {
    const T = IG + 3.5, or = [], ch = [-5.4, 5.4].map(x => pose(g, A.chandelier(), x, T, 2.6, 0, 0, 0, 1.15)), couronne = O.couronne({ r: 1.35, h: 1.5 }), montre = O.montre({ r: .5 }), coupe = O.coupe(), col = collier({ r: 1.0 }), lampe = lamp(g, 0xffc46b, 70, [0, 9, 7], 26);
    pose(g, A.trone(), 0, IG, -2.2); pose(g, A.table(), 0, IG, 3.4); const met = (q, ...a) => { pose(g, q, ...a); q.b = q.position.clone(); q.r = q.rotation.clone(); or.push(q); };
    met(O.pile_pieces(9), -3.5, T, 4.3); met(O.pile_pieces(12, { seed: 3 }), 4.3, T, 4.1); met(O.pile_pieces(5, { seed: 2 }), -2.7, T, 4.9); met(O.lingot(), 2.95, T + .58, 4.7, 0, .05); met(O.pile_pieces(6, { seed: 4 }), 5.1, T, 4.9); met(O.piece(font, { r: .75 }), -4.5, T + .75, 4.8, -.12, .3); met(O.lingot(), 2.6, T, 4.9, 0, .25); met(O.lingot(), 3.3, T, 4.5, 0, -.2); met(O.piece(font, { r: .55 }), -1.6, T + .16, 5.2, -Math.PI / 2 + .02, 0, .4); met(O.pile_pieces(3, { seed: 6 }), 1.5, T, 5.1);
    const tag = O.etiquette(font, 'BORROWED', { corps: 1 }), dette = calme(compteur('-$0,000,000', { teinte: 'rouge', fin: 1.6 })); g.add(tag, dette);
    const tC = w(2, 9), tM = w(2, 10), tL = w(2, 11), tR = w(2, 14), tB = w(3, 2), tH = w(3, 3), t7 = w(3, 5), tD = w(3, 9), M2 = [POSE_ROI, { left: [1.0, .95, .0, .3, 1.35] }], pMed = ou(ROI, [POSE_ROI], m => monde(m, 0, 1.0, .6)), pMon = ou(ROI, M2, m => m.arms[1].wr.localToWorld(V(0, -.1, .4)));
    return t => {
      const large = { fov: 36, az: .05, el: .04, X: 540, tete: 470, h: 1120 }, k = cles(t, ROI, [[TP[1], { ...large, viser: [pMed[0], pMed[1] - 1, pMed[2]], ppu: 760, Y: 900 }], [TP[1], large, .5, sortie], [TP[1] + .45, { az: -.03, h: 1180, tete: 455 }, 1.15], [tC - .24, { viser: pMed, ppu: 265, Y: 830 }, .2, sortie], [tM - .12, { viser: pMon, ppu: 520, Y: 860 }, .2, sortie], [tL - .1, { ...large, az: .02 }, .24, sortie], [tL + .15, { h: 1190, tete: 450 }, 1.1], [TP[2], { viser: [0, pMed[1] + .5, 1], ppu: 215, Y: 900 }, .35], [tH + .05, { ...large, tete: 640, h: 940, az: 0 }, .35], [t7 + .3, { h: 985, tete: 655 }, 1.6]]);
      return { vide: true, vue: k, secousse: [0, 1].map(i => secousse(t, tB, 34)[i] + secousse(t, tD, 26)[i]), m: ROI,
        regle: m => { applique(m, suite(t, [[-9, [POSE_ROI]], [tM - .25, M2, .2], [tL - .1, [POSE_ROI], .2], [tR - .2, [POSE_ROI, { nod: -.2, bend: -.1 }], .15], [TP[2], ['ecarte', { nod: .22 }], .2], [tB, ['ecarte', { nod: 0 }], .1], [tH + .1, ['souffle', { squash: .1, nod: .1 }], .3], [tD, ['souffle', { squash: .2, nod: .26 }], .12]])); m.sway(t + 22, 1); mine(m, t < TP[2] ? 'fier' : t < tH + .1 ? 'surpris' : 'triste', t); },
        avant: m => {
          ch.forEach((c, i) => c.flammes.forEach((f, j) => { f.scale.set(1, 1 + .14 * Math.sin(t * 17 + i * 3 + j * 2), 1); f.rotation.z = .08 * Math.sin(t * 11 + j + i * 2); })); lampe.intensity = lerp(70, 18, inv(t, tH, tH + .3)); col.pose(m);
          porte(m.arms[1].wr, montre); montre.position.set(0, -.12, .5); montre.scale.setScalar(1.25); montre.visible = t < tH; porte(m.arms[-1].hand, coupe); coupe.position.set(0, -1.5, .1); coupe.rotation.set(Math.PI + .25, 0, .1); coupe.visible = false;
          porte(m.head, couronne); couronne.position.set(0, 5.35 + 7 * (1 - sortie(inv(t, tR - .22, tR + .04))) + 14 * entree(inv(t, tH - .1, tH + .3)), .1); couronne.rotation.set(-.1, 0, .06); couronne.visible = t > tR - .3 && t < tH + .3;
          or.forEach((q, i) => { const u = inv(t, tH - .12 + i * .045, tH + .2 + i * .045), s = q.b.x < 0 ? -1 : 1; q.visible = u < 1; q.position.copy(q.b).add(V(s * 13 * entree(u), 5 * entree(u) + .5 * Math.sin(u * 3.1), 1.5 * u)); q.rotation.set(q.r.x + u * 2, q.r.y, q.r.z - s * u * 1.6); });
          porte(m.body, tag); const z = claque(t, tB); tag.visible = t > tB - .16; tag.position.copy(m.onBody(0, .95, 1.0)).add(V(0, 0, (z - 1) * 3)); tag.scale.setScalar(.58 * z); tag.rotation.set(-.04, 0, -.1 + .09 * Math.sin((t - tB) * 7) * Math.exp(-(t - tB) * 1.4));
          const a = sortie(inv(t, t7 - .12, t7 + .1)), n = 7e6 * doux(inv(t, t7, tD)); dette.montre(t < tD ? n + (t > t7 + .05 ? (n * 7919) % 99999 : 0) : 7e6); surEcran(dette, 540, 400 - 500 * (1 - a), 9, 113 * (1 + .14 * Math.exp(-Math.max(0, t - tD) * 9) * (t > tD ? 1 : 0)), { rx: -.08, rz: -.02 }); dette.visible = t > t7 - .12; },
        dessus: () => { source('Drake, “Take Care” album cover (2011)', 1512, inv(t, w(2, 4) - .1, w(2, 4)) * (1 - inv(t, tC - .3, tC - .2))); source('Drake, livestream, Dec. 16, 2026', 1512, inv(t, t7 - .1, t7 + .05)); } }; };
  });

  // 4. Le miroir de glace : elle s'admire, des mains lui volent sa chaîne, maillon par maillon.
  const BA = sc.lieu('banquise:libre').sol;
  plan('banquise:libre', TP[3], TP[4], g => {
    const SU = { x: 0, z: 0, s: .8, sol: BA }, col = collier({ r: 1.0 }), ver = pose(g, A.verre({ a: 3.95, b: 6.7 }), 0, BA + 5.6, 3.0), mains = [1, -1].map(cote => A.main(font, '', { cote })), noms = ['MANAGEMENT', 'LABELS'].map(s => calme(O.etiquette(font, s, { corps: 1, teinte: 'encre', fond: '#ffd23f', bord: '#e0a400' }))), butin = mains.map((_, i) => i ? O.chaine({ maillons: 3 }) : O.medaillon(font, { r: 1.0 })), chute = O.chaine({ maillons: 2 }); pose(g, A.miroir({ a: 3.95, b: 6.7 }), 0, BA + 5.6, 2.9); g.add(...mains, ...noms, ...butin, chute); lamp(g, 0xbfe2ff, 40, [0, 9, 9], 22);
    const vols = [[w(4, 1) + .12, 0], [w(4, 2) + .12, 1], [w(4, 3) + .15, 0], [w(4, 4) + .2, 1], [w(4, 6) + .1, 0], [w(4, 8) + .1, 1], [w(4, 10) + .15, 0], [w(4, 11) + .2, 1]], tF = w(4, 14);
    return t => { const fait = vols.filter(([a]) => t >= a).length, garde = Math.max(0, 1 - fait / vols.length * 1.02);
      return { vue: cles(t, SU, [[TP[3], { fov: 38, el: .03, X: 540, tete: 640, h: 760 }], [TP[3] + .05, { tete: 500, h: 1090 }, .5], [TP[3] + .5, { h: 1170, tete: 480 }, TP[4] - TP[3] - .5, x => x]]), m: SU, regle: m => { applique(m, suite(t, [[-9, 'taquin'], [w(4, 1) - .1, ['taquin', { lean: -.08, tilt: -.14, turn: .12 }], .35], [w(4, 4), ['taquin', { lean: .06, tilt: .1, turn: -.1, nod: -.12 }], .4], [w(4, 7), ['taquin', { lean: -.06, tilt: -.12, nod: -.1 }], .35], [tF - .1, ['taquin', { nod: .34, tilt: 0, lean: 0 }], .2]])); m.sway(t + 22, 1.5); mine(m, t > w(4, 9) && t < tF - .15 ? 'clin' : t > tF - .1 ? 'surpris' : 'fier', t); },
        avant: m => { ver.material.uniforms.k.value = (t * .33 + .1) % 1; col.pose(m, { garde, pend: fait < 1 });
          mains.forEach((M, i) => { const s = i ? 1 : -1, L = vols.filter(v => v[1] === i), v = L.find(([a]) => t < a + .3) || L.at(-1), a = v[0], n = vols.indexOf(v), inn = sortie(inv(t, a - .2, a)), out = entree(inv(t, a + .03, a + .3)), g1 = 1 - n / vols.length, but = n ? monde(m, s * lerp(.35, 1.15, 1 - g1), lerp(.7, 2.1, 1 - g1), .5) : monde(m, .1, -.35, .6), loin = V(s * 8, but.y + .4, 3.2);
            M.position.copy(loin.clone().lerp(but, inn).lerp(loin, out)); M.rotation.set(0, i ? .12 : -.12, s * -.03 + .02 * Math.sin(t * 9)); M.scale.setScalar(.72); const B = butin[i]; B.visible = t > a && out < 1 && (i || n === 0); if (i) { B.suit(new THREE.LineCurve3(V(0, .4, 0), V(.1, -1.3, 0)), V(0, 0, 1), 0, 1, 3); B.position.copy(M.position); B.scale.setScalar(.8); } else { B.position.copy(M.position).add(V(0, .1, 0)); B.scale.setScalar(.8); }
            const [px0, py0] = px(M.position), vu = inv(t, L[0][0] - .2, L[0][0] - .02); surEcran(noms[i], (i ? 868 : 262) + s * 620 * (1 - sortie(vu)) + (px0 - (i ? 700 : 380)) * .12, Math.min(1300, py0 + 150), 9, i ? 50 : 42, { rz: s * -.05 + .03 * Math.sin(t * 6 + i) }); });
          const f = t - tF; chute.visible = f > -.1; chute.suit(new THREE.LineCurve3(V(-.35, 0, 0), V(.35, 0, 0)), V(0, 0, 1), 0, 1, 2); const p0 = monde(m, 0, 1.4, .6); chute.position.set(p0.x, Math.max(BA + .3, p0.y - 16 * Math.max(0, f) ** 2), p0.z + .6 * Math.max(0, f)); chute.rotation.z = 4 * Math.max(0, f); chute.scale.setScalar(.8); } }; };
  });

  // 5. Le gros chèque du label : pas un cadeau, une avance. La corde le ramène à la porte du label, note après note.
  const PORTE = [7.6, BA, -9], froisse = (r, seed = 3) => { const o = new THREE.IcosahedronGeometry(r, 3), P = o.attributes.position, c = new Float32Array(P.count * 3), k = ['#f3fff5', '#bdeccb', '#8fd6a8', '#17864a'].map(q => new THREE.Color(q)); for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), n = Math.sin(v.x * 7 / r + seed) * Math.sin(v.y * 6 / r + 2) * Math.sin(v.z * 8 / r); v.multiplyScalar(1 + .22 * n + .1 * Math.sin(v.y * 13 / r + v.x * 9 / r)); P.setXYZ(i, v.x, v.y, v.z); } const q = o.toNonIndexed(); q.computeVertexNormals(); const N = q.attributes.normal, Q = q.attributes.position, col = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i += 3) { const l = N.getX(i) * -.5 + N.getY(i) * .6 + N.getZ(i) * .5, t = k[l > .55 ? 0 : l > .1 ? 1 : 2]; for (let j = 0; j < 3; j++) t.toArray(col, (i + j) * 3); } q.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(q, O.lettreMat); m.castShadow = true; m.userData.piece = 'boulepapier'; const g = new THREE.Group(); g.add(m); return g; };
  plan('banquise:libre', TP[4], TP[5], g => {
    const SU = { x: -1.7, z: 1.4, s: .8, sol: BA }, chq = A.cheque(), noeud = A.noeud(.78), ruban = [[.5, 3.86, 0], [7.56, .5, 1]].map(([a, b, i]) => O.net(put(chq, O.rbox(a, b, .1, .05), toon(0xf0304a), [0, 0, .1 + i * .02], { piece: 'ruban' + i }), .9)), tampon = relief('ADVANCE', { teinte: 'rouge', prof: .1, fin: 1.3 }), door = pose(g, A.porte(font), ...PORTE, 0, -.42, 0, .8), notes = Array.from({ length: 7 }, (_, i) => { const n = calme(A.note([0x1f6fd6, 0xffd23f, 0xff7eb6, 0x22b573][i % 4], .8)); g.add(n); return n; }), boule = froisse(1.3); g.add(chq, boule); noeud.position.z = .35; chq.add(noeud, tampon); lamp(g, 0xffd58a, 34, [6, 8, -4], 16); let brin;
    const tK = w(5, 4), tG = w(5, 7), tA = w(5, 10), tT = w(5, 11), tp = [w(5, 14), w(5, 17), w(5, 18)], tire = t => tp.reduce((s, a) => s + sortie(inv(t, a - .06, a + .28)), 0);
    return t => { const d = tire(t), S1 = { ...SU, x: SU.x + d * .55, z: SU.z - d * .7 }, lache = inv(t, tp[2] + .06, TP[5]);
      return { vue: cles(t, SU, [[TP[4], { fov: 38, el: .03, X: 540, tete: 480, h: 1170 }], [TP[4], { viser: [SU.x, BA + 4.6, 3.6], ppu: 118, X: 540, Y: 1000 }, .4], [tK + .2, { ppu: 132, viser: [SU.x, BA + 4.4, 3.6], X: 540, Y: 980 }, .9], [tT - .12, { viser: [1.6, BA + 5.2, 0], ppu: 66, X: 540, Y: 850, az: -.12, el: .05 }, .4], [tT + .3, { ppu: 70 , viser: [1.8, BA + 5.2, 0], X: 540, Y: 850 }, 1.6]]), secousse: [0, 1].map(i => secousse(t, tA, 30)[i] + tp.reduce((s, a) => s + secousse(t, a, 12)[i], 0)), m: { ...S1, rz: 0 },
        regle: m => { applique(m, suite(t, [[-9, ['taquin', { nod: .34 }]], [TP[4], 'crie', .25], [tK, ['offre', { nod: -.1 }], .2], [tG, ['ecarte', { nod: .05 }], .1], [tT, ['serre', { bend: -.12, nod: .1 }], .2], [tp[0] - .06, ['serre', { bend: .22, nod: -.1 }], .12], [tp[0] + .22, ['serre', { bend: -.1 }], .2], [tp[1] - .06, ['serre', { bend: .22, nod: -.1 }], .12], [tp[1] + .1, ['serre', { bend: 0 }], .1], [tp[2] - .06, ['crie', { bend: .3 }], .14]])); m.sway(t + 22, 1.5); mine(m, t < tG ? 'rire' : t < tT ? 'surpris' : 'crie', t); },
        avant: m => {
          const pop = elan(inv(t, TP[4] + .12, tK)), c0 = V(S1.x + .1, BA + 4.3 + .12 * Math.sin(t * 5), S1.z + 2.5), fond = V(PORTE[0] - .3, BA + 4, PORTE[2] + 1); chq.position.copy(c0).lerp(fond, entree(lache)); chq.scale.setScalar(Math.max(.001, .84 * pop * (1 - .75 * lache))); chq.rotation.set(-.05, .1 - 1.2 * lache, -.05 + .05 * Math.sin(t * 7) * (t > tT ? 1 : .3) - 3 * lache); chq.visible = lache < .45; boule.position.copy(chq.position); boule.visible = lache >= .45; boule.scale.setScalar(.9 * (1 - .3 * lache)); boule.rotation.set(t * 9, t * 7, 0);
          const e = inv(t, tG - .04, tG + .45), B = sortie(e); ruban.forEach((q, i) => { q.visible = e < 1; q.position.set(i ? B * 7 : -B * 3, i ? -B * 3 : B * 5, .1 + B * 3); q.rotation.set(B * 3, 0, B * (i ? 2 : -3)); }); noeud.visible = e < 1; noeud.morceaux.forEach((q, i) => { const a = i * 1.1 + .4; q.position.set(Math.cos(a) * B * 5, Math.sin(a) * B * 5, B * 4); q.rotation.set(B * 4, B * 3, B * 5 * (i % 2 ? 1 : -1)); });
          const z = claque(t, tA); tampon.visible = t > tA - .16; tampon.position.set(0, -.1, .35 + (z - 1) * 3); tampon.scale.setScalar(1.12 * z); tampon.rotation.z = .13;
          if (brin) { brin.geometry.dispose(); g.remove(brin); brin = null; } const r0 = inv(t, tT - .1, tT + .15); door.battants.forEach((b, i) => { b.rotation.y = (i ? 1 : -1) * lerp(.05, 1.95, sortie(inv(t, tT - .3, tT + .1))); });
          if (r0 > 0 && lache < .45) { const a = chq.localToWorld(V(3.6, .1, .1)), b = fond, mil = a.clone().lerp(b, .5).add(V(0, -1.6 * (1 - .8 * clamp(tp.reduce((s, q) => s + Math.exp(-(((t - q - .06) / .12) ** 2)), 0))), 0)), f = a.clone().lerp(b, r0); brin = A.corde([a, a.clone().lerp(mil, .6 + .4 * r0), f.clone().lerp(mil, .5 * (1 - r0)), f]); g.add(brin); }
          notes.forEach((n, i) => { const u = inv(t, tp[0] - .1 + i * .16, tp[0] + .45 + i * .16); n.visible = u > 0 && u < 1; const p = c0.clone().lerp(fond, doux(u)).add(V(0, 1.6 * Math.sin(u * 3.14) + (i % 2) * .7, 1)); n.position.copy(p); n.rotation.set(0, Math.sin(t * 6 + i) * .5, .3 * Math.sin(t * 8 + i)); n.scale.setScalar(1.1 * Math.min(1, u * 6) * (1 - .6 * u)); }); } }; };
  });

  /* ---------- les sous-titres ---------- */
  const DECOUPE = { 2: 'Look at Drake|on the|Take Care cover.|Gold chain.|Rolex.|Looks like|a king.', 3: 'The jewelry?|Borrowed.|He was|seven million|dollars in debt.', 4: "How?|Management,|labels,|people taking|his bread…|and he didn't|even notice.|He said it|himself.", 5: "And that|big label check?|Not a gift.|It's an|advance.|They take it|back from|your songs first.", 6: 'So who|really gets paid?|Nipsey Hussle.', 7: 'His mixtape|was free online.|But he sold|a thousand copies|at a hundred|bucks each.|A hundred|thousand dollars…|in about a day.', 8: "He didn't need|millions of streams.|He needed|real fans.", 9: 'And fans|come from|seeing you.|Again|and again.', 10: 'So I film|my song|three times,|stalak dot app|cuts it|on the beat,|and I post|a new one|every day.', 11: "So who's rich?|The ones with|real fans.|The rest are|just borrowing|the chain.", 12: 'So next time|somebody|asks you…' };
  const FORTS = new Set(['chain.', 'Rolex.', 'king.', 'Borrowed.', 'million', 'debt.', 'Management,', 'labels,', 'notice.', 'gift.', 'advance.', 'first.', 'paid?', 'Nipsey', 'Hussle.', 'free', 'thousand', 'hundred', 'millions', 'streams.', 'real', 'fans.', 'seeing', 'again.', 'three', 'stalak.app', 'beat,', 'every', 'rich?', 'borrowing']);
  const lignes = []; for (const p in DECOUPE) { const l = mots.filter(m => m.plan === +p); let i = 0; for (const s of DECOUPE[p].split('|')) { const k = s.split(' ').length, q = l.slice(i, i + k); if (q.map(m => m.mot).join(' ') !== s) throw new Error('sous-titre : ' + s); i += k; lignes.push({ a: q[0].a, mots: s.startsWith('stalak') ? [{ mot: 'stalak.app', a: q[0].a, b: q[2].b }] : q }); } if (i !== l.length) throw new Error('sous-titres du plan ' + p); }
  lignes.forEach((l, i) => { l.b = Math.min(lignes[i + 1]?.a ?? FIN, l.mots.at(-1).b + .5); });
  function texte(s, X, Y, corps, { coul = C.blanc, trait = .2, ombre = .07, police = 'Lilita One', gras = 400, ech = 1, rot = 0, alpha = 1, aligne = 'center' } = {}) {
    if (alpha <= 0 || ech <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); x.globalAlpha = alpha; x.font = `${gras} ${corps}px "${police}"`; x.textAlign = aligne; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = C.encre; x.fillStyle = C.encre;
    if (trait) { x.lineWidth = corps * trait; x.strokeText(s, 0, 0); if (ombre) { x.strokeText(s, 0, corps * ombre); x.fillText(s, 0, corps * ombre); } } x.fillStyle = coul; x.fillText(s, 0, 0); x.restore();
  }
  function sousTitres(t) {
    const l = lignes.find(o => t >= o.a - 1e-4 && t < o.b); if (!l) return; const corps = 96; x.font = `400 ${corps}px "Lilita One"`; const e = x.measureText(' ').width * 1.05, L = l.mots.map(m => x.measureText(m.mot).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1), k = Math.min(1, 850 / tot); let X = 510 - tot * k / 2;
    l.mots.forEach((m, i) => { const larg = L[i] * k; if (t >= m.a - 1e-4) { const u = t - m.a, z = 1 + .22 * Math.exp(-u * 16); texte(m.mot, X + larg / 2, 1424, corps * k, { coul: FORTS.has(m.mot) ? C.jaune : C.blanc, ech: z }); } X += larg + e * k; });
  }
  function bandeau(t) { // la question reste en petit, tout en haut, jusqu'à la réponse
    const a = inv(t, TP[1] + .05, TP[1] + .3) * (1 - inv(t, w(11, 0) - .1, w(11, 0) + .1)); if (a <= 0) return; const Y = lerp(120, 196, sortie(a)); x.save(); x.globalAlpha = Math.min(1, a * 2); x.font = '400 42px "Lilita One"'; const s = 'ARE RAPPERS ACTUALLY RICH?', L = x.measureText(s).width + 64; x.beginPath(); x.roundRect(540 - L / 2, Y - 35, L, 72, 36); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.roundRect(540 - L / 2 + 6, Y - 29, L - 12, 60, 30); x.fillStyle = C.bleu; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 3); x.restore();
  }
  const source = (s, Y, a = 1) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = '700 31px "DM Sans"'; const L = x.measureText(s).width + 44; x.beginPath(); x.roundRect(540 - L / 2, Y - 26, L, 52, 26); x.fillStyle = 'rgba(10,13,20,.82)'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 2); x.restore(); };

  /* ---------- une image ---------- */
  let actif = null;
  function image(t0, { nu = false } = {}) {
    const t = ((t0 % FIN) + FIN) % FIN, p = plans.find(p => t >= p.de && t < p.a) || plans[0], S0 = S(p.lieu); if (!p.f) { S0.add(p.g); p.f = p.monte(p.g) || (() => ({})); }
    const M = sc.mascotte('dessin'); if (actif !== p) { if (actif) actif.g.visible = false; const l = []; M.root.traverse(o => { if (o.userData.porte) l.push(o); }); l.forEach(o => o.removeFromParent()); } p.g.visible = true; actif = p;
    const r = p.f(t), v = { ...r.vue }, l = sc.lieu(p.lieu); if (r.secousse) { v.X += r.secousse[0]; v.Y += r.secousse[1]; } const c = camera(v); dec[0] = c.decale[0]; dec[1] = c.decale[1]; l.g?.meubles?.forEach(o => { o.visible = !r.vide; });
    sc.plan({ lieu: p.lieu, cam: c, m: r.m, regle: r.regle, avant: r.avant, t: t + 22, halo: r.halo ?? .45, vignette: r.vignette ?? .25 });
    x.imageSmoothingQuality = 'high'; x.drawImage(gl, 0, 0, W, H); if (!nu) { r.dessus?.(x); bandeau(t); sousTitres(t); } return fin;
  }
  return { image, sc, px, duree: FIN, plans, mots, lignes };
}
