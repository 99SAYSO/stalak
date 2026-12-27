// Vidéo A, « Are rappers actually rich? ». film.image(t) dessine l'image du temps t (en secondes) : même temps, même image.
// La voix commande tout : temps-a.json donne le début de chaque mot. La vidéo boucle : la dernière image rejoint la première.
import * as THREE from 'three';
import { creerScene, EXPR } from '../../tools/mascotte3d/scene.js';
import { P, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from '../../tools/mascotte3d/jeu.js';
import { V, lamp, toon, put, telephone, rng } from '../../tools/mascotte3d/decors.js';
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
  function surEcran(o, X, Y, D, ppu, { rx = 0, ry = 0, rz = 0, ex = 1, ey = 1 } = {}) { const k = ppu * pixel(D); o.position.copy(point(X, Y, D)); o.quaternion.copy(cam.quaternion).multiply(tmpQ.setFromEuler(tmpE.set(rx, ry, rz))); o.scale.set(k * ex, k * ey, k); if (!(ppu > .01)) o.visible = false; return o; }
  const px = v => { const p = v.clone().project(cam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };

  /* ---------- objets partagés ---------- */
  // Un mot en relief, centré sur son milieu, 1 unité = hauteur d'une capitale.
  const CAP = .974, relief = (s, o = {}) => { const g = new THREE.Group(), m = O.mot(font, s, { corps: 1 / CAP, ...o }); m.position.y = -.5; g.add(m); g.larg = m.userData.larg; g.lettres = m.lettres; return g; };
  // Un compteur en relief : chaque case garde ses dix chiffres prêts, on montre le bon.
  function compteur(modele, o = {}) {
    const g = new THREE.Group(), cases = []; let X = 0;
    for (const c of modele) { const chiffre = c === '0', l = {}, pas = chiffre ? .92 : c === ',' ? .4 : c === '-' ? .6 : .86; for (const k of chiffre ? '0123456789' : c) { const m = O.mot(font, k, { corps: 1 / CAP, ...o }); m.position.set(X + pas / 2, -.5, 0); g.add(m); l[k] = m; } cases.push({ l, chiffre, pas, x: X }); X += pas; }
    g.children.forEach(m => { m.position.x -= X / 2; }); g.larg = X;
    const n0 = cases.filter(c => c.chiffre).length;
    // Jamais de zéros devant : on les cache, le signe se colle au premier chiffre et le tout reste centré.
    g.montre = n => { const s = String(Math.round(Math.abs(n))).padStart(n0, '0'), debut = Math.min(s.search(/[1-9]/) + 1 || n0, n0) - 1; let k = -1, cache = 0; const vus = cases.map(({ chiffre, pas, l }) => { if (chiffre) k++; const vu = chiffre ? k >= debut : l[','] ? k >= debut : true; if (!vu) cache += pas; return vu && (chiffre ? s[k] : true); }); cases.forEach(({ l, chiffre, pas, x }, i) => { const signe = !chiffre && !l[','], X0 = x + pas / 2 - X / 2 + (signe ? cache : -cache) / 2; for (const d in l) { l[d].visible = chiffre ? d === vus[i] : !!vus[i]; l[d].position.x = X0; } }); return g; };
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
  const auPoignet = (m, o, cote) => { // une montre : cadran vers nous, bracelet autour du poignet
    const w = m.arms[cote].wr, p = w.localToWorld(V(0, -.05, 0)), ax = p.clone().sub(w.localToWorld(V(0, .3, 0))).normalize(), z = cam.position.clone().sub(p); z.addScaledVector(ax, -z.dot(ax)).normalize(); const y = z.clone().cross(ax), M = new THREE.Matrix4().makeBasis(ax, y, z);
    o.quaternion.copy(w.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(M))); o.position.copy(w.worldToLocal(p.addScaledVector(z, 1.0 * m.root.scale.x))); o.scale.setScalar(1.75);
  };
  const mine = (m, nom, t, o = {}) => { const v = parle(t), e = { ...(EXPR[nom] || EXPR.fier), ...o }; if (v > .03 && !e.laugh) e.mouth = nom === 'triste' ? (v > .45 ? 'o' : 'sad') : nom === 'surpris' ? 'o' : 'talk'; m.face(e, e.laugh ? .35 + v * .65 : v, cligne(t)); };
  // Des éclats de lumière qui s'allument tour à tour sur des points du décor, toujours face à nous.
  const scintilles = (g, n, r = .5) => { const l = Array.from({ length: n }, () => { const e = calme(O.eclat(r, 0xfff3b0)); e.children[0].userData.fin = .5; g.add(e); return e; }); return (t, pts, actif = true) => l.forEach((e, i) => { const u = t * 1.25 + i / n, k = u % 1, p = pts[(i * 3 + Math.floor(u) * 5) % pts.length]; e.visible = actif && k < .5 && Math.sin(k * TAU) > .3; if (!e.visible) return; e.position.set(...p); e.position.addScaledVector(cam.position.clone().sub(e.position).normalize(), .8); e.quaternion.copy(cam.quaternion); e.scale.setScalar(Math.max(.001, Math.sin(k * TAU))); }); };
  const calme = o => { o.traverse(q => { q.castShadow = q.receiveShadow = false; }); return o; }; // un objet posé sur l'image ne fait pas d'ombre au décor
  const pose = (g, q, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.setScalar(k); if (g && q.parent !== g) g.add(q); return q; };
  const monde = (m, x, y, k = 0) => m.body.localToWorld(m.onBody(x, y, k)); // un point de la parka, dans le décor
  const claque = (t, t0, d = .16) => { const u = inv(t, t0 - d, t0); return u < 1 ? lerp(3.4, 1, u * u) : 1 - .1 * Math.exp(-(t - t0) * 16) * Math.cos((t - t0) * 40); }; // une étiquette qui claque : elle arrive de l'objectif

  // 1. La question remplit l'écran. La mascotte tend un énorme dollar en or vers nous.
  const Q = [['ARE', 0, 232, 224, 102, 0], ['RAPPERS', 0, 680, 224, 102, 1], ['ACTUALLY', 1, 540, 396, 140, 2], ['RICH?', 1, 540, 620, 212, 3]], TW = [0, 1, 2, 3].map(i => w(1, i));
  const IG = sc.lieu('iglooStudio').sol, SUJET1 = { x: .3, z: 3.2, s: .82, sol: IG, ry: -.1 }, CADRE1 = { fov: 52, az: -.12, el: -.05, X: 625, tete: 768, h: 1500, roulis: .02 };
  const POSE1 = ['repos', { right: [2.42, .72, .35, 0, .2], left: [.95, -.15, -1.3, 0, .35], bend: .06, nod: -.1, lean: -.05, tilt: .06, turn: -.06 }];
  const accroche = g => ({ l: Q.map(([s, j], i) => { const m = calme(relief(s, { teinte: j ? 'jaune' : 'blanc', neige: true, graine: i + 2, fin: 1.5 })); g.add(m); return m; }), col: collier({ gros: .21, long: .42, r: 1.45 }), pieces: Array.from({ length: 12 }, () => { const p = calme(O.piece(font, { r: 1, dos: true })); g.add(p); return p; }) });
  let mini = false; // la miniature : la même scène, un peu plus petite et plus basse, pour tenir dans la case 3:4 des profils (de 240 à 1680)
  // t : temps depuis le premier mot de la question (négatif juste avant la boucle). arrive(n) : place du mot n, de 0 (hors champ) à 1.
  function poseAccroche(o, t, m, { arrive = () => 1, avance = 0 } = {}) {
    const D = cam.position.distanceTo(V(SUJET1.x, IG + 5, SUJET1.z)) + 1.2;
    Q.forEach(([, , X, Y, H1, i], n) => { const u = t - TW[i], b = u > 0 ? [.1, .1, .12, .24][n] * Math.exp(-u * 7) * Math.cos(u * 15) : 0, a = arrive(n), e = mini ? .84 : 1; surEcran(o.l[n], 540 + (X - 540) * e, Y * e + (mini ? 158 : 0) - 1100 * (1 - a), D, H1 * (1 + b) * e, { rz: .012 * Math.sin(t * 2.2 + n * 2), ry: .05 * Math.sin(t * 1.7 + n), rx: -.06 }); });
    // la main serre la chaîne ; le médaillon pend dessous, tourné vers nous, et avance vers l'objectif sur « rich? »
    const h = main(m, -1, -.5), v = cam.position.clone().sub(h).normalize(), u = Math.max(0, t), bal = .2 * Math.cos(t * 4.4) * Math.exp(-u * .5), p = h.clone().addScaledVector(v, .62 + avance).add(V(0, -.42, 0));
    o.col.pose(m, { bas: m.body.worldToLocal(h.clone().addScaledVector(v, .1)) }); o.col.med.position.copy(m.body.worldToLocal(p.clone()));
    o.col.med.quaternion.copy(m.body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(cam.quaternion)).multiply(tmpQ.setFromEuler(tmpE.set(.06, .22 + bal * 1.3, bal * .45)));
    // les pièces passent toujours derrière les lettres de la question
    o.pieces.forEach((q, i) => { const r = rng(i + 3), dev = i < 3, X = dev ? [110, 985, 935][i] : 40 + r() * 1000, v0 = dev ? 1500 : 620 + r() * 380, Y = ((r() * 2500 + t * v0) % 2500 + 2500) % 2500 - 260, z = dev && Y > 865 ? 5 : dev ? D + 2.5 : D + 6 + r() * 9; surEcran(q, X, Y, z, dev ? 105 : 40 + r() * 26, { rx: t * (3 + r() * 3) + r() * 6, ry: r() * 6 + t * 2, rz: r() * 6 }); });
  }
  const P1 = POSE1[1], POSE1B = ['repos', { ...P1, nod: .05, tilt: -.13, turn: .1, lean: .05 }], POSE1C = ['repos', { ...P1, right: [2.5, .62, .25, 0, .2], nod: -.24, tilt: .1, squash: .07, bend: .16 }];
  plan('iglooStudio', 0, TP[1], g => {
    const o = accroche(g), pm = ou(SUJET1, POSE1, m => main(m, -1, -.5)); pm[1] -= 1.75; pm[2] += 1.6;
    return t => ({ vue: mini ? cles(t, SUJET1, [[0, { ...CADRE1, h: 1190, tete: 774, X: 596 }]]) : cles(t, SUJET1, [[0, CADRE1], [0, { h: 1640, tete: 752, az: .1, roulis: -.025 }, 1.35], [TP[1] - .22, { viser: pm, ppu: 1500, X: 540, Y: 900 }, .22, entree]]), m: SUJET1, regle: m => { applique(m, suite(t, [[-9, POSE1], [TW[2] - .1, POSE1B, .18], [TW[3] - .1, POSE1C, .16]])); m.sway(t + 22, 2); mine(m, 'fier', t); }, avant: m => poseAccroche(o, t, m, { avance: 1.1 * inv(t, 1.0, 1.35) }) });
  });

  // 2 et 3. Le roi à sa table en or… puis « BORROWED » : tout l'or repart, il ne reste que la dette.
  const ROI = { x: 0, y: .75, z: .1, s: .85, sol: IG }, POSE_ROI = { right: [1.12, .62, .1, 0, 1.45], left: [1.12, .62, .1, 0, 1.45], bend: -.06, nod: -.12 };
  plan('iglooStudio', TP[1], TP[3], g => {
    const T = IG + 3.5, or = [], ch = [-5.4, 5.4].map(x => pose(g, A.chandelier(), x, T, 2.6, 0, 0, 0, 1.15)), couronne = O.couronne({ r: 1.35, h: 1.5 }), montre = O.montre({ r: .5 }), col = collier({ r: 1.0 }), lampe = lamp(g, 0xffc46b, 70, [0, 9, 7], 26), brille = scintilles(g, 7, .42), eclair = scintilles(g, 2, .5);
    pose(g, A.trone(), 0, IG, -2.2); pose(g, A.table(), 0, IG, 3.4); const met = (q, ...a) => { pose(g, q, ...a); q.b = q.position.clone(); q.r = q.rotation.clone(); or.push(q); };
    met(O.pile_pieces(9), -3.5, T, 4.3); met(O.pile_pieces(12, { seed: 3 }), 4.3, T, 4.1); met(O.pile_pieces(5, { seed: 2 }), -2.7, T, 4.9); met(O.lingot(), 2.95, T + .58, 4.7, 0, .05); met(O.pile_pieces(6, { seed: 4 }), 5.1, T, 4.9); met(O.piece(font, { r: .75 }), -4.5, T + .75, 4.8, -.12, .3); met(O.lingot(), 2.6, T, 4.9, 0, .25); met(O.lingot(), 3.3, T, 4.5, 0, -.2); met(O.piece(font, { r: .55 }), -1.6, T + .16, 5.2, -Math.PI / 2 + .02, 0, .4); met(O.pile_pieces(3, { seed: 6 }), 1.5, T, 5.1);
    const tag = O.etiquette(font, 'BORROWED', { corps: 1 }), dette = calme(compteur('-$0,000,000', { teinte: 'rouge', fin: 1.6 })); g.add(tag, dette);
    const tC = w(2, 9), tM = w(2, 10), tL = w(2, 11), tR = w(2, 14), tB = w(3, 2), tH = w(3, 3), t7 = w(3, 5), tD = w(3, 9), M2 = [POSE_ROI, { left: [1.28, .5, 1.35, 0, .2] }], pMed = ou(ROI, [POSE_ROI], m => monde(m, 0, 1.0, .6)), pMon = ou(ROI, M2, m => m.arms[1].wr.localToWorld(V(0, -.05, 0)).add(V(0, 0, .85)));
    return t => {
      const large = { fov: 36, az: .05, el: .04, X: 540, tete: 470, h: 1120 }, k = cles(t, ROI, [[TP[1], { ...large, viser: [pMed[0], pMed[1] - 1, pMed[2]], ppu: 760, Y: 900 }], [TP[1], { ...large, az: .32 }, .5, sortie], [TP[1] + .42, { az: -.2, h: 1200, tete: 450 }, 1.2], [tC - .24, { viser: pMed, ppu: 265, Y: 830, az: .1 }, .2, sortie], [tM - .12, { viser: pMon, ppu: 318, Y: 860, az: .16, roulis: .05 }, .2, sortie], [tM + .1, { viser: pMon, ppu: 372, Y: 860, az: -.04, roulis: -.05 }, .6], [tL - .1, { ...large, az: -.24 }, .24, sortie], [tL + .15, { h: 1210, tete: 450, az: .14 }, 1.1], [TP[2], { viser: [0, pMed[1] + .5, 1], ppu: 215, Y: 900 }, .35], [tH + .05, { ...large, tete: 612, h: 920, az: -.1 }, .35], [tH + .4, { h: 975, tete: 618, az: .13 }, 1.9]]);
      return { vide: true, vue: k, secousse: [0, 1].map(i => secousse(t, tB, 34)[i] + secousse(t, tD, 26)[i]), m: ROI,
        regle: m => { applique(m, suite(t, [[-9, [POSE_ROI]], [tM - .25, M2, .2], [tL - .1, [POSE_ROI], .2], [tR - .2, [POSE_ROI, { nod: -.2, bend: -.1 }], .15], [TP[2], ['ecarte', { nod: .22 }], .2], [tB, ['ecarte', { nod: 0 }], .1], [tH + .1, ['souffle', { squash: .1, nod: .1 }], .3], [tD, ['souffle', { squash: .2, nod: .26 }], .12]])); m.sway(t + 22, 1); mine(m, t < TP[2] ? 'fier' : t < tH + .1 ? 'surpris' : 'triste', t); },
        avant: m => {
          ch.forEach((c, i) => c.flammes.forEach((f, j) => { f.scale.set(1, 1 + .14 * Math.sin(t * 17 + i * 3 + j * 2), 1); f.rotation.z = .08 * Math.sin(t * 11 + j + i * 2); })); lampe.intensity = lerp(70, 18, inv(t, tH, tH + .3)); col.pose(m);
          porte(m.arms[1].wr, montre); auPoignet(m, montre, 1); montre.visible = t < tH; 
          porte(m.head, couronne); couronne.position.set(0, 5.35 + 7 * (1 - sortie(inv(t, tR - .22, tR + .04))) + 14 * entree(inv(t, tH - .1, tH + .3)), .1); couronne.rotation.set(-.1, 0, .06); couronne.visible = t > tR - .3 && t < tH + .3;
          or.forEach((q, i) => { const u = inv(t, tH - .12 + i * .045, tH + .2 + i * .045), s = q.b.x < 0 ? -1 : 1; q.visible = u < 1; q.position.copy(q.b).add(V(s * 13 * entree(u), 5 * entree(u) + .5 * Math.sin(u * 3.1), 1.5 * u)); q.rotation.set(q.r.x + u * 2, q.r.y, q.r.z - s * u * 1.6); });
          brille(t, or.map(q => [q.b.x, q.b.y + .7, q.b.z]).concat([pMed]), t < tB - .1 && !(t > tM - .1 && t < tL)); eclair(t, [[pMon[0] + .42, pMon[1] + .5, pMon[2]], [pMon[0] - .5, pMon[1] - .42, pMon[2]]], t > tM && t < tL - .05);
          porte(m.body, tag); const z = claque(t, tB); tag.visible = t > tB - .16; tag.position.copy(m.onBody(0, .95, 1.0)).add(V(0, 0, (z - 1) * 3)); tag.scale.setScalar(.58 * z); tag.rotation.set(-.04, 0, -.1 + .09 * Math.sin((t - tB) * 7) * Math.exp(-(t - tB) * 1.4));
          const a = elan(inv(t, t7 - .1, t7 + .14)), n = 7e6 * doux(inv(t, t7, tD)); dette.montre(t < tD ? Math.min(6999999, n + (t > t7 + .05 ? (n * 7919) % 99999 : 0)) : 7e6); surEcran(dette, 540, 372, 9, 104 * Math.max(.02, a) * (1 + .08 * Math.exp(-Math.max(0, t - tD) * 9) * (t > tD ? 1 : 0)), { rx: -.08, rz: -.02 }); dette.visible = a > .02; },
        dessus: () => { source('Drake, “Take Care” album cover (2011)', 1512, inv(t, w(2, 4) - .1, w(2, 4)) * (1 - inv(t, tC - .3, tC - .2))); source('Drake, livestream, Dec. 16, 2026', 1512, inv(t, t7 - .1, t7 + .05)); } }; };
  });

  // 4. Le miroir de glace : elle s'admire, des mains lui volent sa chaîne, maillon par maillon.
  const BA = sc.lieu('banquise:libre').sol;
  plan('banquise:libre', TP[3], TP[4], g => {
    const SU = { x: 0, z: 0, s: .8, sol: BA }, col = collier({ r: 1.0 }), ver = pose(g, A.verre({ a: 3.95, b: 6.7 }), 0, BA + 5.6, 3.0), mains = [1, -1].map(cote => A.main(font, '', { cote })), noms = ['MANAGEMENT', 'LABELS'].map(s => calme(O.etiquette(font, s, { corps: 1, teinte: 'encre' }))), ecrit = noms.forEach(o => { let id; o.traverse(q => { const p = String(q.userData.piece); if (/^eti\d+$/.test(p)) id = p; }); o.traverse(q => { if (String(q.userData.piece).startsWith('lettre')) q.userData.piece = id; }); }), butin = mains.map((_, i) => i ? O.chaine({ maillons: 3 }) : O.medaillon(font, { r: 1.0 })), chute = O.chaine({ maillons: 2 }); pose(g, A.miroir({ a: 3.95, b: 6.7 }), 0, BA + 5.6, 2.9); g.add(...mains, ...noms, ...butin, chute); lamp(g, 0xfff0dc, 95, [-2, 9, 10], 26);
    const cou = ou(SU, ['taquin'], m => monde(m, 0, 3.0, .5));
    const vols = [[w(4, 1) + .12, 0], [w(4, 2) + .12, 1], [w(4, 3) + .15, 0], [w(4, 4) + .2, 1], [w(4, 6) + .1, 0], [w(4, 8) + .1, 1], [w(4, 10) + .15, 0], [w(4, 11) + .2, 1]], tF = w(4, 14);
    return t => { const fait = vols.filter(([a]) => t >= a).length, garde = Math.max(0, 1 - fait / vols.length * 1.02);
      return { vue: cles(t, SU, [[TP[3], { fov: 38, el: .03, X: 540, tete: 640, h: 760 }], [TP[3] + .05, { tete: 500, h: 1090 }, .5], [TP[3] + .5, { h: 1170, tete: 480, az: .1 }, w(4, 7) - TP[3] - .6, x => x], [w(4, 7) - .08, { viser: cou, ppu: 178, X: 462, Y: 950, az: .05 }, .24, sortie], [w(4, 8), { viser: cou, ppu: 194, X: 452, Y: 985, az: -.12 }, 1.0], [w(4, 12) - .1, { tete: 440, h: 1210, az: 0, X: 540 }, .28, sortie], [w(4, 12) + .2, { tete: 400, h: 1240 }, .7]]), m: SU, regle: m => { applique(m, suite(t, [[-9, 'taquin'], [w(4, 1) - .1, ['taquin', { lean: -.08, tilt: -.14, turn: .12 }], .35], [w(4, 4), ['taquin', { lean: .06, tilt: .1, turn: -.1, nod: -.12 }], .4], [w(4, 7), ['taquin', { lean: -.06, tilt: -.12, nod: -.1 }], .35], [tF - .1, ['taquin', { nod: .34, tilt: 0, lean: 0 }], .2]])); m.sway(t + 22, 1.5); mine(m, t > w(4, 9) && t < tF - .15 ? 'clin' : t > tF - .1 ? 'surpris' : 'fier', t); },
        avant: m => { ver.material.uniforms.k.value = (t * .33 + .1) % 1; col.pose(m, { garde, pend: fait < 1 });
          mains.forEach((M, i) => { const s = i ? 1 : -1, L = vols.filter(v => v[1] === i), v = L.find(([a]) => t < a + .3) || L.at(-1), a = v[0], n = vols.indexOf(v), inn = sortie(inv(t, a - .2, a)), out = entree(inv(t, a + .03, a + .3)), g1 = 1 - n / vols.length, but = n ? monde(m, s * lerp(.35, 1.15, 1 - g1), lerp(.7, 2.1, 1 - g1), .5) : monde(m, .1, -.35, .6), loin = V(s * 8, but.y + .4, 3.2);
            M.position.copy(loin.clone().lerp(but, inn).lerp(loin, out)); M.rotation.set(0, i ? .12 : -.12, s * -.03 + .02 * Math.sin(t * 9)); M.scale.setScalar(.72); const B = butin[i]; B.visible = t > a && out < 1 && (i || n === 0); if (i) { B.suit(new THREE.LineCurve3(V(0, .4, 0), V(.1, -1.3, 0)), V(0, 0, 1), 0, 1, 3); B.position.copy(M.position); B.scale.setScalar(.8); } else { B.position.copy(M.position).add(V(0, .1, 0)); B.scale.setScalar(.8); }
            const [px0, py0] = px(M.position), vu = inv(t, L[0][0] - .2, L[0][0] - .02); surEcran(noms[i], (i ? 770 : 385) + s * 760 * (1 - sortie(vu) + entree(inv(t, w(4, 7) + i * .08 - .1, w(4, 7) + i * .08 + .25))) + clamp((px0 - (i ? 700 : 380)) * .12, -12, 24), i ? 1292 : 1142, 16.5, i ? 74 : 66, { rz: s * -.05 + .03 * Math.sin(t * 6 + i) }); });
          const f = t - tF; chute.visible = f > -.1; chute.suit(new THREE.LineCurve3(V(-.35, 0, 0), V(.35, 0, 0)), V(0, 0, 1), 0, 1, 2); const p0 = monde(m, 0, 1.4, .6); chute.position.set(p0.x, Math.max(BA + .3, p0.y - 16 * Math.max(0, f) ** 2), p0.z + .6 * Math.max(0, f)); chute.rotation.z = 4 * Math.max(0, f); chute.scale.setScalar(.8); } }; };
  });

  // 5. Le gros chèque du label : pas un cadeau, une avance. La corde le ramène à la porte du label, note après note.
  const PORTE = [6.2, BA, -9], froisse = (r, seed = 3) => {
    const o = new THREE.IcosahedronGeometry(r, 3), P = o.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), n = Math.sin(v.x * 7 / r + seed) * Math.sin(v.y * 6 / r + 2) * Math.sin(v.z * 8 / r); v.multiplyScalar(1 + .22 * n + .1 * Math.sin(v.y * 13 / r + v.x * 9 / r)); P.setXYZ(i, v.x, v.y, v.z); }
    const f = A.cheque().face.material.map.image, c = toile(f.width, f.height), k = c.getContext('2d'); k.drawImage(f, 0, 0); k.translate(f.width / 2, f.height / 2); k.rotate(-.13); k.font = '400 330px "Lilita One"'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 44; k.lineJoin = 'round'; k.strokeStyle = C.encre; k.strokeText('ADVANCE', 0, 0); k.fillStyle = '#ee3a47'; k.fillText('ADVANCE', 0, 0); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping;
    const q = o.index ? o.toNonIndexed() : o; q.computeVertexNormals(); const N = q.attributes.normal, Q = q.attributes.position, U = q.attributes.uv, h = rng(seed * 11), col = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i += 3) { const l = N.getX(i) * -.5 + N.getY(i) * .6 + N.getZ(i) * .5, s = l > .55 ? 1 : l > .1 ? .86 : .66, du = (h() - .5) * .1, dv = (h() - .5) * .16; for (let j = 0; j < 3; j++) { col.fill(s, (i + j) * 3, (i + j) * 3 + 3); U.setXY(i + j, .5 + Q.getX(i + j) / r * .36 + du + Q.getZ(i + j) / r * .1, .5 + Q.getY(i + j) / r * .5 + dv); } } q.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: tx, vertexColors: true })); m.castShadow = true; m.userData.piece = 'boulepapier'; const g = new THREE.Group(); g.add(m); return g; };
  plan('banquise:libre', TP[4], TP[5], g => {
    const SU = { x: -1.7, z: 1.4, s: .8, sol: BA }, chq = A.cheque(), noeud = A.noeud(.78), ruban = [[.5, 3.86, 0], [7.56, .5, 1]].map(([a, b, i]) => O.net(put(chq, O.rbox(a, b, .1, .05), toon(0xf0304a), [0, 0, .1 + i * .02], { piece: 'ruban' + i }), .9)), tampon = relief('ADVANCE', { teinte: 'rouge', prof: .1, fin: 1.3 }), door = pose(g, A.porte(font), ...PORTE, 0, -.42, 0, .8), notes = Array.from({ length: 7 }, (_, i) => { const n = calme(A.note([0x1f6fd6, 0xffd23f, 0xff7eb6, 0x22b573][i % 4], .8)); g.add(n); return n; }), boule = froisse(1.3); g.add(chq, boule); noeud.position.z = .35; chq.add(noeud, tampon); lamp(g, 0xffd58a, 34, [5, 8, -4], 16); lamp(g, 0xfff0dc, 95, [-3, 9, 10], 26); let brin;
    const tK = w(5, 4), tG = w(5, 7), tA = w(5, 10), tT = w(5, 11), tp = [w(5, 14), w(5, 17), w(5, 18)], tire = t => tp.reduce((s, a) => s + sortie(inv(t, a - .06, a + .28)), 0);
    return t => { const d = tire(t), ph = doux(inv(t, tT - .15, tT + .18)), S1 = { ...SU, x: SU.x - 1.9 * ph + d * .5, z: SU.z - d * .5, ry: .95 * ph }, lache = inv(t, tp[2] + .06, TP[5]);
      return { vue: cles(t, SU, [[TP[4], { fov: 38, el: .03, X: 540, tete: 480, h: 1170 }], [TP[4], { viser: [SU.x, BA + 4.6, 3.6], ppu: 118, X: 540, Y: 980, az: -.24 }, .4], [tK - .1, { ppu: 134, viser: [SU.x, BA + 4.4, 3.6], X: 540, Y: 975, az: .16 }, .95], [tG - .05, { ppu: 126, viser: [SU.x, BA + 4.5, 3.6], X: 540, Y: 985, az: -.06 }, .2, sortie], [tA + .02, { ppu: 142, viser: [SU.x, BA + 4.4, 3.6], X: 540, Y: 975, az: .05 }, .55], [tT - .12, { viser: [.55, BA + 5.2, 0], ppu: 71.5, X: 540, Y: 900, el: .05, az: 0 }, .4], [tT + .3, { ppu: 77, viser: [.95, BA + 5.2, 0], X: 540, Y: 900 }, 1.6]]), secousse: [0, 1].map(i => secousse(t, tA, 30)[i] + tp.reduce((s, a) => s + secousse(t, a, 12)[i], 0)), m: { ...S1, rz: 0 },
        regle: m => { applique(m, suite(t, [[-9, ['taquin', { nod: .34 }]], [TP[4], 'crie', .25], [tK, ['offre', { nod: -.1 }], .2], [tG, ['ecarte', { nod: .05 }], .1], [tT - .12, ['serre', { bend: -.2, nod: .1 }], .25], [tp[0] - .06, ['serre', { bend: .22, nod: -.1 }], .12], [tp[0] + .22, ['serre', { bend: -.24 }], .2], [tp[1] - .06, ['serre', { bend: .22, nod: -.1 }], .12], [tp[1] + .1, ['serre', { bend: -.1 }], .1], [tp[2] - .06, ['crie', { bend: .3 }], .14]])); m.sway(t + 22, 1.5); mine(m, t < tG ? 'rire' : t < tT ? 'surpris' : 'crie', t); },
        avant: m => {
          const pop = elan(inv(t, TP[4] + .12, tK)), mm = main(m, 1).add(main(m, -1)).multiplyScalar(.5), c0 = V(S1.x + .1, BA + 3.35 + .12 * Math.sin(t * 5), S1.z + 2.6).lerp(mm.add(V(2.75, .15, .5)), ph), fond = V(PORTE[0] - .3, BA + 4, PORTE[2] + 1); chq.position.copy(c0).lerp(fond, entree(lache)); chq.scale.setScalar(Math.max(.001, .84 * pop * (1 - .75 * lache))); chq.rotation.set(-.05, .1 - 1.2 * lache, -.05 + .05 * Math.sin(t * 7) * (t > tT ? 1 : .3) - 3 * lache); chq.visible = lache < .45; boule.position.copy(chq.position); boule.visible = lache >= .45; boule.scale.setScalar(.9 * (1 - .3 * lache)); boule.rotation.set(t * 9, t * 7, 0);
          const e = inv(t, tG - .04, tG + .45), B = sortie(e); ruban.forEach((q, i) => { q.visible = e < 1; q.position.set(i ? B * 7 : -B * 3, i ? -B * 3 : B * 5, .1 + B * 3); q.rotation.set(B * 3, 0, B * (i ? 2 : -3)); }); noeud.visible = e < 1; noeud.morceaux.forEach((q, i) => { const a = i * 1.1 + .4; q.position.set(Math.cos(a) * B * 5, Math.sin(a) * B * 5, B * 4); q.rotation.set(B * 4, B * 3, B * 5 * (i % 2 ? 1 : -1)); });
          const z = claque(t, tA); tampon.visible = t > tA - .16; tampon.position.set(0, -.1, .35 + (z - 1) * 3); tampon.scale.setScalar(1.12 * z); tampon.rotation.z = .13;
          if (brin) { brin.geometry.dispose(); g.remove(brin); brin = null; } const r0 = inv(t, tT - .1, tT + .15); door.battants.forEach((b, i) => { b.rotation.y = (i ? 1 : -1) * lerp(.05, 1.95, sortie(inv(t, tT - .3, tT + .1))); });
          if (r0 > 0 && lache < .45) { const a = chq.localToWorld(V(3.6, .1, .1)), b = fond, mil = a.clone().lerp(b, .5).add(V(0, -1.6 * (1 - .8 * clamp(tp.reduce((s, q) => s + Math.exp(-(((t - q - .06) / .12) ** 2)), 0))), 0)), f = a.clone().lerp(b, r0); brin = A.corde([a, a.clone().lerp(mil, .6 + .4 * r0), f.clone().lerp(mil, .5 * (1 - r0)), f]); g.add(brin); }
          notes.forEach((n, i) => { const u = inv(t, tp[0] - .1 + i * .16, tp[0] + .45 + i * .16); n.visible = u > 0 && u < 1; const p = c0.clone().lerp(fond, doux(u)).add(V(0, 1.6 * Math.sin(u * 3.14) + (i % 2) * .7, 1)); n.position.copy(p); n.rotation.set(0, Math.sin(t * 6 + i) * .5, .3 * Math.sin(t * 8 + i)); n.scale.setScalar(1.1 * Math.min(1, u * 6) * (1 - .6 * u)); }); } }; };
  });

  // 6 et 7 (début). La montagne au soleil : le chèque froissé s'ouvre en CD.
  const MO = sc.lieu('montagne').sol, tMur = w(7, 5) - .06, VERT = 0x22b573;
  const PORTE_CD = ['serre', { right: [.42, .98, -.42, 0, .62], left: [.42, .98, -.42, 0, .62], bend: 0, squash: 0, nod: -.04 }];
  plan('montagne', TP[5], tMur, g => {
    const SU = { x: 0, z: 1.5, s: .82, sol: MO }, cd = A.disque(1.75, 'cd'), boule = froisse(1.25), nom = ['NIPSEY', 'HUSSLE'].map(s => calme(relief(s, { teinte: 'jaune', fin: 1.5 }))), free = O.etiquette(font, 'FREE', { corps: 1.1, teinte: 'vert' }), ecl = Array.from({ length: 7 }, () => { const e = O.eclat(.62, 0xfff3b0); e.children[0].userData.fin = .5; g.add(e); return e; }); g.add(cd, boule, ...nom, free);
    const tP = w(6, 4) + .12, tN = [w(6, 5), w(6, 6)], tF = w(7, 3), C = [0, MO + 3.35, 4.1];
    return t => { ciel('montagne', 0);
      return { vide: true, vue: cles(t, SU, [[TP[5], { fov: 38, el: .02, X: 540, tete: 560, h: 1060, az: -.2 }], [TP[5], { tete: 600, h: 1030, az: .16 }, 1.3], [tN[0] - .1, { h: 1050, tete: 610, az: 0 }, .9], [TP[6] - .1, { viser: C, ppu: 148, X: 540, Y: 985 }, .45], [TP[6] + .4, { viser: C, ppu: 156, X: 540, Y: 990 }, .8], [tMur - .2, { viser: C, ppu: 190, X: 540, Y: 930 }, .2, entree]]), secousse: [0, 1].map(i => secousse(t, tN[0], 18)[i] + secousse(t, tF, 26)[i]), m: SU,
        regle: m => { applique(m, suite(t, [[-9, 'mainsO'], [TP[5] + .28, PORTE_CD, .12], [w(6, 1), [PORTE_CD[0], { ...PORTE_CD[1], tilt: .14, nod: .06 }], .25], [tP - .1, [PORTE_CD[0], { ...PORTE_CD[1], squash: .08, nod: .1 }], .1], [tP, [PORTE_CD[0], { ...PORTE_CD[1], nod: -.14, tilt: -.05 }], .16]])); m.sway(t + 22, 1.3); mine(m, t < tP - .1 ? 'neutre' : t < tN[0] + .1 ? 'surpris' : 'fier', t); },
        avant: () => { const u = inv(t, TP[5], TP[5] + .34), o = inv(t, tP - .06, tP + .14); boule.visible = o < 1; boule.position.set(lerp(6, 0, u), C[1] + (1 - u) * 6 + 3 * Math.sin(u * 3.1), C[2]); boule.rotation.set(2 + 1.2 * (t - TP[5]) + 5 * (1 - u), 2.1 * (t - TP[5]) + 6 * (1 - u), 0); boule.scale.setScalar(Math.max(.001, (1 + .16 * Math.sin(t * 34) * inv(t, tP - .35, tP - .06)) * (1 - o)));
          cd.visible = o > 0; cd.position.set(...C); cd.scale.setScalar(Math.max(.001, elan(o))); cd.rotation.set(-.06, .32 * Math.sin((t - tP) * 2.2) + 7 * (1 - sortie(inv(t, tP - .05, tP + .55))), .06 * Math.sin(t * 2)); cd.children.forEach((q, i) => { if (i) q.rotation.z = (i > 1 ? 1 : -1) * t * 1.6; });
          ecl.forEach((e, i) => { const k = (t * .9 + i / 7) % 1, a = i * 2.4 + Math.floor(t * .9 + i / 7), r = 1.5 + .7 * ((i * 37) % 10) / 10; e.visible = t > tP && Math.sin(k * 3.14) > .3; e.position.set(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, C[2] + 1); e.scale.setScalar(Math.max(.001, Math.sin(k * 3.14))); });
          const sort = entree(inv(t, TP[6] - .12, TP[6] + .16)); nom.forEach((n, i) => { const z = claque(t, tN[i]); n.visible = t > tN[i] - .16 && sort < 1; surEcran(n, 540, [345, 515][i] - 700 * sort, 10, 142 * z, { rx: -.07, rz: (i ? .02 : -.025) }); });
          const z = claque(t, tF); free.visible = t > tF - .16; surEcran(free, 560, 1130, 8, 128 * z, { rz: -.1 + .05 * Math.sin((t - tF) * 8) * Math.exp(-(t - tF) * 2) }); } }; };
  });
  // Le ciel de la montagne passe du jour (0) à la nuit (1).
  const JOUR = {}; function ciel(nom, n, soleil) {
    const l = sc.lieu(nom), c = JOUR[nom] ??= (() => { const o = { lum: [], pics: [] }; l.g.traverse(q => { if (q.material?.uniforms?.au) o.ciel = q.material.uniforms; if (q.isDirectionalLight || q.isHemisphereLight) o.lum.push([q, q.intensity, q.color.clone(), q.groundColor?.clone()]); if (q.userData.piece?.startsWith?.('pic')) o.pics.push(q.material); }); o.de = [o.ciel.a.value.clone(), o.ciel.b.value.clone(), o.ciel.c.value.clone()]; o.brume = l.S.fog.color.clone(); o.sun = o.ciel.sun.value.clone(); return o; })(), N = [0x061643, 0x123f95, 0x4ea2ee].map(k => new THREE.Color(k)), mix = (a, b) => a.clone().lerp(b, n);
    ['a', 'b', 'c'].forEach((k, i) => c.ciel[k].value.copy(mix(c.de[i], N[i]))); c.ciel.st.value = 1.1 * n; c.ciel.au.value = 1.4 * n; c.ciel.cl.value = 1 - n; c.ciel.sun.value.copy(soleil || c.sun).normalize();
    c.lum.forEach(([q, i, k, s]) => { q.intensity = i * lerp(1, .72, n); q.color.copy(mix(k, new THREE.Color(q.isHemisphereLight ? 0x9ec8ff : 0xd3e4ff))); if (s) q.groundColor.copy(mix(s, new THREE.Color(0x2a5cb0))); }); c.pics.forEach(m => m.color.copy(mix(new THREE.Color(1, 1, 1), new THREE.Color(.5, .62, .86)))); l.S.fog.color.copy(mix(c.brume, new THREE.Color(0x2c63b4)));
  }

  const soleil = () => { const o = new THREE.Group(); put(o, new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f }), [0, 0, 0], { piece: 'soleil', ombre: false }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, m = put(o, new THREE.ConeGeometry(.24, .62, 20), new THREE.MeshBasicMaterial({ color: 0xffa51f }), [Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0], { piece: 'rayon' + i, ombre: false }); m.rotation.z = a - Math.PI / 2; } return o; };
  const lune = () => { const o = new THREE.Group(); put(o, new THREE.SphereGeometry(1.05, 40, 28), new THREE.MeshBasicMaterial({ color: 0xf2f8ff }), [0, 0, 0], { piece: 'lune', ombre: false }); for (const [x, y, r] of [[-.35, .3, .24], [.4, -.05, .17], [-.1, -.45, .2], [.25, .55, .12]]) O.net(put(o, new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0xc4dcf6 }), [x, y, 1.06], { piece: 'cratere' + x, ombre: false }), .5); return o; };
  // 7. Mille CD (25 sur 40, le compte est juste), cent dollars pièce… et la journée passe derrière.
  const MUR = { col: 25, lig: 40, pas: .3, r: .134 }, CM = [0, MO + 6.7, -2.5], VUE_MUR = { viser: CM, ppu: 94, X: 540, Y: 1010, fov: 40, az: 0, el: 0 };
  const mur = g => { const M = pose(g, A.mur(MUR), ...CM); M.children.forEach(q => { q.userData.fin = .24; q.castShadow = false; }); return M; }, hasard = i => rng(i * 7 + 1)();
  plan('montagne', tMur, TP[7], g => {
    const SU = { x: 1.95, z: 2.5, s: .66, sol: MO, ry: -.12 }, M = mur(g), cd = calme(A.disque(1, 'cd')), n1 = calme(compteur('0,000', { teinte: 'blanc', fin: 1.6 })), n2 = calme(compteur('$000,000', { teinte: 'jaune', fin: 1.6 })), prix = calme(O.etiquette(font, '$100', { corps: 1.2, teinte: 'vert' })), astres = [soleil(), lune()]; g.add(cd, n1, n2, prix, ...astres);
    const tT = w(7, 9), tH = w(7, 13), tA = w(7, 16), tD = w(7, 19), tJ = w(7, 20);
    return t => { const j = inv(t, tJ - .1, TP[7]); ciel('montagne', doux(inv(j, .42, .8)), j > 0 ? V(0, -1, 0) : null);
      return { vide: true, vue: cles(t, SU, [[tMur, { ...VUE_MUR, ppu: 470 }], [tMur, VUE_MUR, tT - tMur - .05, doux], [tT - .05, { ...VUE_MUR, ppu: 97, az: .3 }, 1.05], [tH - .1, { ...VUE_MUR, ppu: 97, az: .03 }, .24, sortie], [tH + .2, { ...VUE_MUR, ppu: 101, az: .1 }, .8], [tA - .02, { ...VUE_MUR, ppu: 97, az: .3 }, .95], [tD - .06, { ...VUE_MUR, ppu: 99, az: 0 }, .2, sortie], [tJ - .16, { ...VUE_MUR, ppu: 80, Y: 1050 }, .5]]), secousse: [0, 1].map(i => secousse(t, tT, 16)[i] + secousse(t, tH, 28)[i] + secousse(t, tD, 26)[i]), m: { ...SU, y: -7 * (1 - elan(inv(t, tT - .3, tT + .02))) },
        regle: m => { applique(m, suite(t, [[-9, 'montre'], [tH - .1, 'montreG', .2], [tA - .1, 'cherche', .2], [tD - .08, 'crie', .14], [tJ, 'danseA', .2], [tJ + .4, 'danseB', .2]])); m.sway(t + 22, 1.5); mine(m, t < tD ? 'malicieux' : 'rire', t); },
        avant: () => {
          M.regle((i, c, l) => { const a = tA + .02 + l / 40 * .62 + hasard(i) * .1, u = inv(t, a, a + .22), e = .5 + .5 * Math.sin(t * 2 + c * .5 + l * .3); return { quoi: u > .5 ? 'or' : 'cd', tour: u < 1 ? Math.PI * u + (u > .5 ? Math.PI : 0) : 0, rz: u ? 0 : t * .6 + i, ech: 1 + .35 * Math.sin(u * 3.14) + (u ? 0 : .05 * e) }; });
          astres.forEach((o, i) => { const k = i ? inv(j, .4, 1.15) : inv(j, 0, .6); o.visible = k > 0 && k < 1; surEcran(o, lerp(-150, 1230, k), 1000 - 520 * Math.sin(k * 3.14), 36, 100, { rz: i ? 0 : t * 1.5 }); });
          const u = inv(t, tMur, tMur + .3), c = px(M.localToWorld(V(0, .15, 0))), v0 = cam.position.z - CM[2], v = pixel(v0); cd.visible = u < 1; cd.traverse(q => { if (q.isMesh) q.userData.fin = .75 * (.24 * 7 / v0 / .75) ** doux(u); }); surEcran(cd, lerp(540, c[0], doux(u)), lerp(930, c[1], doux(u)), 7, Math.exp(lerp(Math.log(330), Math.log(MUR.r / v), doux(u))), { rz: t });
          const a1 = sortie(inv(t, tMur + .25, tMur + .45)), b1 = entree(inv(t, tA - .16, tA)); n1.visible = a1 > 0 && b1 < 1; n1.montre(1000 * doux(inv(t, tMur + .3, tT))); surEcran(n1, 540, 338, 10, 150 * Math.max(.02, elan(inv(t, tMur + .25, tMur + .47)) * (1 - b1)) * (t > tT ? 1 + .16 * Math.exp(-(t - tT) * 9) : 1), { rx: -.08 });
          const a2 = elan(inv(t, tA - .04, tA + .18)); n2.visible = a2 > .02; n2.montre(t < tD ? 1e5 * doux(inv(t, tA, tD)) * .999 : 1e5); surEcran(n2, 540, 338, 10, 132 * Math.max(.02, a2) * (t > tD ? 1 + .1 * Math.exp(-(t - tD) * 8) : 1), { rx: -.08, rz: -.02 });
          const z = claque(t, tH), f = entree(inv(t, tA + .05, tA + .3)); prix.visible = t > tH - .16 && f < .95; surEcran(prix, 540, lerp(760, 345, f), f > 0 ? 11 : 9, 150 * z * lerp(1, .42, f), { rz: -.09 * (1 - f) + .05 * Math.sin((t - tH) * 8) * Math.exp(-(t - tH) * 2) }); },
        dessus: () => source('Crenshaw, 2013 · Jay-Z’s label bought 100 of them', 1512, inv(t, w(7, 6), w(7, 6) + .15)) }; };
  });

  // 8. Les millions de lectures fondent, les vrais fans sortent de la neige.
  const sol8 = (x, z) => sc.lieu('montagne:nuit').g.H(x, z), rangs = (n, large, z0, dz, dx) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / large), c = i % large, h = rng(i * 13 + 5); return { x: (c - (large - 1) / 2) * dx + (r % 2 ? dx * .5 : 0) + (h() - .5) * .7, z: z0 - r * dz + (h() - .5) * .6, k: h(), q: h() }; });
  let ports; const portraits = () => ports ??= ['danseA', 'danseB'].map((p, i) => { sc.taille(288, 562); sc.image({ lieu: 'fond', pose: { ...suite(0, [[-9, p]]), y: 0 }, visage: 'rire', parle: .8, fond: [0xffd23f, 0xff7eb6][i], zoom: 1.12, vise: [0, 6.2, 0] }); const c = toile(288, 562); c.getContext('2d').drawImage(gl, 0, 0); sc.taille(W * q, H * q); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; });
  const rebond = (t, k, h = 1) => { const u = ((t / TEMPS + k * .3) % 2 + 2) % 2 / 2; return h * 4 * u * (1 - u); };
  plan('montagne:nuit', TP[7], TP[8], g => {
    const SU = { x: 0, z: 3.2, s: .82, sol: sol8(0, 3.2) }, M = mur(g), R = rangs(60, 8, 8.6, 2.5, 2.75).filter(o => Math.abs(o.x) > 2.1 || Math.abs(o.z - 3.2) > 1.9), F = A.foule(R.length, portraits()[0]); g.add(F); lamp(g, 0xfff0dc, 110, [-2, 10, 14], 28);
    const tM = w(8, 3), tS = w(8, 5), tR = w(8, 8), tF = w(8, 9), sors = o => tR - .42 + o.k * .34, S0 = sol8(0, 0);
    return t => ({ vide: true, vue: cles(t, SU, [[TP[7], { ...VUE_MUR, ppu: 80, Y: 1050 }], [TP[7] + .05, { ...VUE_MUR, ppu: 250, Y: 960 }, .5], [tS + .06, { viser: [0, S0 + 4.6, 1], ppu: 88, X: 540, Y: 1060, el: .2 }, .75], [tR, { viser: [0, S0 + 4.8, 2], ppu: 99, X: 540, Y: 1070, el: .16 }, .9]]), secousse: secousse(t, tF, 18), m: { ...SU, y: -11 * (1 - elan(inv(t, tR - .3, tR + .02))) + (t > tF ? rebond(t, 0, 1.6) : 0) },
      regle: m => { applique(m, suite(t, [[-9, 'large'], [tR - .3, 'crie', .14]])); m.sway(t + 22, 2); mine(m, t < tF - .1 ? 'fier' : 'rire', t); },
      avant: () => {
        M.children.forEach(q => { q.userData.fin = .24 * (1 - inv(t, tS - .14, tS + .08)); }); // plus de trait quand elles fondent : des gouttes rouges, pas des tirets noirs
        M.regle((i, c, l) => { const h = hasard(i), a = TP[7] + .08 + (40 - l) / 40 * .38 + h * .08, u = inv(t, a, a + .2), f = Math.max(0, t - (tS - .12 + h * .3 + l / 40 * .22)); return { quoi: u > .5 ? 'play' : 'or', tour: u < 1 ? Math.PI * u + (u > .5 ? Math.PI : 0) : 0, y: -9 * f * f - .4 * f, ex: 1 - .42 * Math.min(1, f * 5), ey: 1 + .9 * Math.min(1, f * 4), ech: f > 1.15 ? 0 : 1 + .3 * Math.sin(u * 3.14) + .34 * Math.exp(-((((t - w(8, 2)) * 15 - Math.hypot(c - 12, l - 20)) / 1.7) ** 2)) }; });
        F.regle(i => { const o = R[i], u = elan(inv(t, sors(o), sors(o) + .3)); return { x: o.x, z: o.z, y: sol8(o.x, o.z) - .1 - 5.4 * (1 - u), saut: t > sors(o) + .3 ? rebond(t, o.k, .9) : 0, ry: (o.x > 0 ? -1 : 1) * .12 * o.q, penche: .08 * Math.sin(t * 6 + o.k * 9), bras: 1, bras2: .9, ech: .82 }; }); } });
  });

  // 9. Le concert vu depuis la foule : la mascotte sur chaque téléphone, encore et encore ; puis on plonge dans un écran.
  plan('montagne:nuit', TP[8], TP[9], g => {
    const zS = -8, yS = sol8(0, zS) + 1.9, SU = { x: 0, z: zS, s: 1, sol: yS }, N = 47, R = rangs(N, 8, 9.5, 2.55, 2.75), F = A.foule(N, portraits()[0], { dos: true }); g.add(F); 
    put(g, O.rbox(14, 2.6, 6.6, .4), toon(0x6baaf0), [0, yS - 1.3, zS]); put(g, O.rbox(14.3, .5, 6.9, .22), toon(0xf6fbff), [0, yS - .12, zS]); lamp(g, 0xfff0dc, 60, [0, 12, zS + 10], 26); lamp(g, 0xff7ec8, 40, [-8, 8, zS + 2], 16); lamp(g, 0x5fd0ff, 40, [8, 8, zS + 2], 16);
    const rais = [-1, 1].flatMap(s => [0, 1].map(i => { const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 24, 32, 1, true), new THREE.MeshBasicMaterial({ color: [0xffd23f, 0xff7eb6, 0x5fd0ff, 0xffffff][i * 2 + (s > 0 ? 1 : 0)], transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); c.geometry.translate(0, -12, 0); c.userData.sansTrait = true; const p = new THREE.Group(); p.add(c); p.position.set(s * (4 + i * 5), 24, zS - 3); g.add(p); p.s = s; p.i = i; return p; }));
    const tV = w(9, 4), tA = [w(9, 6), w(9, 8)], cible = 4, m4 = new THREE.Matrix4();
    return t => {
      const b = temps(t); F.ecran.material.map = portraits()[b % 2]; F.regle(i => { const o = R[i]; return { x: o.x, z: o.z, y: sol8(o.x, o.z) - .1, saut: i === cible ? 0 : rebond(t, o.k, .75), ry: Math.PI + o.x * .03, penche: .07 * Math.sin(t * 5 + o.k * 9), bras: 1, bras2: i % 3 ? .2 : .95, ech: i !== cible && t > TP[9] - .045 ? 1e-4 : .86 }; }); // pendant le plongeon, plus personne devant l'écran visé
      F.ecran.getMatrixAt(cible, m4); const e = V(0, 2.2, .06).applyMatrix4(m4).toArray(), large = { viser: [0, yS + 3.6, zS], ppu: 62, X: 540, Y: 860, fov: 44, az: 0, el: .1 };
      return { vide: true, vue: cles(t, SU, [[TP[8], { ...large, ppu: 50, el: .34, az: -.16 }], [TP[8], large, 1.0, sortie], [tV - .08, { ...large, ppu: 82, Y: 900 }, .22, sortie], [tA[0] - .06, { ...large, ppu: 104, Y: 930, az: .1 }, .2, sortie], [tA[1] - .06, { ...large, ppu: 124, Y: 950, az: -.06 }, .2, sortie], [TP[9] - .28, { viser: e, ppu: 1100, X: 540, Y: 960, az: 0, el: .05 }, .25, entree]]), m: { ...SU, y: rebond(t, 0, 1.0) },
        regle: m => { applique(m, suite(t, Array.from({ length: 12 }, (_, i) => [i ? temps(TP[8]) * TEMPS + i * TEMPS - .06 : -9, i % 2 ? 'danseA' : 'danseB', .16]))); m.sway(t + 22, 3); mine(m, 'rire', t); }, avant: () => { rais.forEach(p => { p.rotation.z = p.s * (.22 + .16 * Math.sin(t * 2.4 + p.i * 2)); }); } }; };
  });

  // 10. Trois prises, un « clac », le vrai montage calé sur le rythme, puis une vidéo par jour.
  const vues = {}, attente = []; const clip = i => { const n = String(Math.max(0, Math.min(380, Math.round(i)))).padStart(4, '0'), im = vues[n] ??= (() => { const o = new Image(); o.src = `${base}flexx/f${n}.jpg`; attente.push(o.decode()); return o; })(); return im.complete && im.naturalWidth ? im : null; };
  // Les 3 vraies prises de Flexx : première image et nombre d'images. De loin, de près, veste ouverte.
  const PRISES = [[124, 94], [221, 158], [74, 46]], prise = (k, t) => { const [a, n] = PRISES[k], i = Math.floor(Math.max(0, t) * 30) % (2 * n - 2); return clip(a + (i < n ? i : 2 * n - 2 - i)); };
  const ecran = (w0 = 404, h0 = 720) => { const c = toile(w0, h0), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const k = c.getContext('2d'); tx.peint = (im, plus) => { if (im) { const s = Math.max(w0 / im.width, h0 / im.height), a = w0 / s, b = h0 / s; k.drawImage(im, (im.width - a) / 2, (im.height - b) * .35, a, b, 0, 0, w0, h0); } plus?.(k); tx.needsUpdate = true; }; return tx; };
  const logo = new Image(); logo.src = base + 'marque/logo-mascotte-plat-S.png'; attente.push(logo.decode());
  plan('iglooStudio', TP[9], TP[10], g => {
    const SU = { x: 0, z: 1.2, s: .85, sol: IG }, tx = [0, 1, 2].map(() => ecran()), tels = tx.map(e => calme(telephone(e, { w: 3.6, h: 6.07 }))), gx = ecran(), grand = calme(telephone(gx, { w: 3.6, h: 6.07 })), pt = [0, 1, 2].map(() => ecran(368, 335)), pages = Array.from({ length: 9 }, (_, i) => calme(A.page(font, `DAY ${i + 1}`, { ecran: pt[i % 3] }))), ecl = Array.from({ length: 8 }, () => { const e = calme(O.eclat(1, 0xfff3b0)); e.children[0].userData.fin = .5; g.add(e); return e; }); g.add(...tels, grand, ...pages); lamp(g, 0xfff0dc, 90, [0, 10, 12], 26);
    const tF = [TP[9], w(10, 2) + .1, w(10, 4) + .02], tL = w(10, 7), CLAC = 93 * TEMPS, tP = [w(10, 17), w(10, 19), w(10, 21)], fin = w(10, 15) - .02;
    const montage = t => { const b = Math.max(0, Math.floor((t - CLAC) / TEMPS + 1e-4)); return prise([1, 0, 2, 1, 2, 0][b % 6], t - CLAC + b * .31 + .4); }; // une prise différente à chaque temps, comme le mode rapide de l'app
    return t => { const c = entree(inv(t, CLAC - .2, CLAC)), apres = t >= CLAC, dan = temps(t) % 2;
      return { vide: true, vue: cles(t, SU, [[TP[9], { fov: 38, el: .02, X: 540, tete: 890, h: 1150 }], [CLAC - .2, { tete: 790, h: 760, X: 262 }, .22, entree], [fin, { X: 540, tete: 905, h: 1060 }, .3, sortie]]), secousse: secousse(t, CLAC, 30), m: { ...SU, y: apres && t < fin ? rebond(t, 0, .8) : 0 },
        regle: m => { applique(m, suite(t, [[-9, 'large'], [tL - .1, 'crie', .16], [CLAC - .05, 'danseA', .12], ...[1, 2, 3, 4, 5].map(i => [CLAC + i * TEMPS - .06, i % 2 ? 'danseB' : 'danseA', .14]), [fin, 'large', .2], [tP[0] - .1, 'montre', .2], [tP[1] - .1, 'unique', .2], [tP[2] - .1, 'montreG', .2]])); m.sway(t + 22, 2); mine(m, apres && t < fin ? 'rire' : 'fier', t); },
        avant: () => {
          tels.forEach((o, i) => { const u = i ? elan(inv(t, tF[i] - .1, tF[i] + .14)) : 1, plein = i ? 1 : sortie(inv(t, tF[0], tF[0] + .46)), saut = 1 + .1 * Math.exp(-Math.max(0, t - w(10, 5)) * 9) * (t > w(10, 5) ? 1 : 0); o.visible = t > tF[i] - .1 && !apres; if (!o.visible) return; tx[i].peint(prise(i, t - tF[i]), k => { if (plein < .72) return; k.fillStyle = 'rgba(10,13,20,.8)'; k.beginPath(); k.roundRect(72, 598, 260, 82, 41); k.fill(); k.fillStyle = '#ff3b4a'; k.beginPath(); k.arc(116, 639, 18 * (Math.sin(t * 9) > -.3 ? 1 : .6), 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = '400 52px "Lilita One"'; k.textBaseline = 'middle'; k.fillText(`TAKE ${i + 1}`, 150, 642); }); surEcran(o, lerp(lerp(540, [188, 540, 892][i], plein), 620, c), lerp(lerp(960, [660, 640, 660][i], plein), 830, c), plein < 1 ? 7 : 12 - i * .3, plein < 1 ? Math.exp(lerp(Math.log(365), Math.log(92), plein)) : lerp(92, 150, c) * u * saut, { rz: [.05, 0, -.05][i] * (1 - c) + .015 * Math.sin(t * 3 + i), ry: [.16, 0, -.16][i] * (1 - c) }); });
          const f = sortie(inv(t, fin, fin + .3)); grand.visible = apres && f < 1; if (grand.visible) { gx.peint(montage(t)); surEcran(grand, lerp(620, 188, f), lerp(850, 560, f), 11, lerp(172, 60, f) * (1 + .055 * pouls(t) + .1 * Math.exp(-(t - CLAC) * 10)), { ry: -.1 + .05 * Math.sin(t * 2.4), rz: .02 * (temps(t) % 2 ? 1 : -1) * (1 - f) }); }
          ecl.forEach((e, i) => { const a = i / 8 * TAU + .3, u = inv(t, CLAC, CLAC + .4); e.visible = u > .06 && u < .88; surEcran(e, 620 + Math.cos(a) * (330 + 330 * sortie(u)), 830 + Math.sin(a) * (480 + 260 * sortie(u)), 9, 90 * Math.sin(u * 3.14)); });
          // DAY 1, 2, 3 tombent un par un sur les mots, puis les pages se tournent toutes seules : 4, 5, 6, puis 7, 8, 9.
          pages.forEach((o, n) => { const i = n % 3, tour = Math.floor(n / 3), t1 = tour ? tP[2] + .1 + tour * .17 + i * .03 : tP[i], t2 = tour < 2 ? tP[2] + .1 + (tour + 1) * .17 + i * .03 : 99, u = elan(inv(t, t1 - .12, t1 + .12)); o.visible = t > t1 - (tour ? 0 : .12) && t < t2 + .1; if (!o.visible) return; pt[i].peint(prise([1, 0, 2][(i + tour) % 3], t - CLAC + i)); surEcran(o, [196, 540, 884][i], [330, 300, 330][i] - (tour ? 0 : 260 * (1 - u)), 11 - i * .2 - tour * .7, 77 * (1 + .08 * Math.exp(-Math.max(0, t - t1) * 9)), { rx: tour ? -1.5 * (1 - sortie(inv(t, t1, t1 + .12))) : 0, rz: [.05, 0, -.05][i] + .02 * Math.sin(t * 4 + i) }); }); },
        dessus: () => { const u = elan(inv(t, tL - .08, tL + .14)) * (1 - inv(t, fin - .1, fin)); if (u > 0) { x.save(); x.translate(540, 262); x.scale(u, u); x.font = '400 118px "Lilita One"'; const L = x.measureText('stalak.app').width; if (logo.naturalWidth) x.drawImage(logo, -(L + 170) / 2, -78, 156, 156 * logo.naturalHeight / logo.naturalWidth); x.restore(); texte('stalak.app', 540 + 85 * u, 266, 118, { ech: u }); }
          const b = t - CLAC; if (b > -.02 && b < .1) { x.fillStyle = `rgba(255,255,255,${.85 * (1 - clamp(b / .1))})`; x.fillRect(0, 0, W, H); } } }; };
  });

  const confettis = (g, n, [x0, x1], [y0, y1], [z0, z1]) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .17, .03), new THREE.MeshBasicMaterial(), n), r = rng(77), l = Array.from({ length: n }, (_, i) => (m.setColorAt(i, new THREE.Color([0xffd23f, 0xff4a57, 0x5fd0ff, 0xffffff, 0x58e08a, 0xff7eb6][i % 6])), [r(), r(), r(), r()])), o = new THREE.Object3D(); m.frustumCulled = false; m.userData.sansTrait = true; g.add(m); return t => { l.forEach(([a, b, c, d], i) => { const h = y1 - y0, y = y1 - ((b * h + t * (2.6 + 1.6 * d)) % h); o.position.set(lerp(x0, x1, a) + .5 * Math.sin(t * 2 + d * 9), y, lerp(z0, z1, c)); o.rotation.set(t * (3 + 4 * d) + a * 9, t * 2 + c * 9, d * 6); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; };
  // 11. Portée par ses vrais fans ; puis la chaîne revient, avec son étiquette, et elle la cache dans son dos.
  plan('montagne:nuit', TP[10], TP[11], g => {
    const SU = { x: 0, z: 2.4, s: .8, sol: sol8(0, 2.4) }, N = 40, R = rangs(N, 8, 5.2, 2.5, 2.5), F = A.foule(N, portraits()[1]), col = collier({ r: 1.0 }), tag = O.etiquette(font, 'BORROWED', { corps: 1 }); g.add(F, tag); lamp(g, 0xfff0dc, 130, [-2, 13, 15], 30); lamp(g, 0xff7ec8, 50, [9, 9, 6], 20);
    const tR = w(11, 2), tV = w(11, 6), tX = w(11, 8), tB = w(11, 12), tC = w(11, 14), fete = confettis(g, 90, [-9, 9], [SU.sol, SU.sol + 17], [-6, 8]);
    return t => { const haut = 3.5, y = haut + rebond(t, 0, .9), gros = t > tX - .1, S1 = { ...SU, y };
      return { vide: true, vue: cles(t, { ...SU, y: haut + .4 }, [[TP[10], { fov: 40, el: .1, az: -.1, X: 540, tete: 520, h: 860 }], [TP[10], { tete: 400, h: 900, az: .05 }, 1.9], [tX - .14, { tete: 262, h: 1340, az: 0, el: .02 }, .24, sortie], [tX + .1, { tete: 240, h: 1420 }, 1.6]]), secousse: secousse(t, tB, 26), m: { ...S1, rz: .05 * Math.sin(t * 5) },
        regle: m => { applique(m, suite(t, [[-9, 'large'], [tR - .1, 'crie', .14], [tV - .1, 'danseA', .14], [tV + .3, 'danseB', .16], [tX - .1, ['ecarte', { nod: .05 }], .2], [tB, ['ecarte', { nod: .24 }], .1], [tC - .02, ['taquin', { nod: -.04, tilt: .2 }], .16]])); m.sway(t + 22, 2.4); mine(m, t < tX ? 'rire' : t < tB - .1 ? 'fier' : t < tC ? 'surpris' : 'clin', t); },
        avant: m => { fete(t); F.regle(i => { const o = R[i]; return { x: o.x, z: o.z, y: sol8(o.x, o.z) - .1, saut: rebond(t, o.k, .7), ry: (o.x > 0 ? -1 : 1) * .1 * o.q, penche: .07 * Math.sin(t * 6 + o.k * 9), bras: 1, bras2: 1, ech: .8 }; });
          const a = inv(t, tB - .24, tB - .02), cache = entree(inv(t, tC, tC + .2)); col.pose(m); col.g.visible = a > 0 && cache < 1; col.g.position.set(cache * 3.2, 9 * (1 - a * a) - cache * 1.2, -cache * 5); col.g.rotation.set(0, cache * 1.5, 0); const z = claque(t, tB + .1); porte(m.body, tag); tag.visible = t > tB - .06 && cache < 1; tag.position.copy(m.onBody(0, .85, 1.0)).add(V(cache * 3.4, -cache, (z - 1) * 3 - cache * 5)); tag.scale.setScalar(.58 * z); tag.rotation.set(-.04, cache * 1.4, .08 + .08 * Math.sin((t - tB) * 7) * Math.exp(-(t - tB) * 1.4)); } }; };
  });

  // 12. Elle plonge vers l'objectif, la question revient : la dernière image est la première.
  plan('iglooStudio', TP[11], FIN, g => {
    const o = accroche(g), arr = [-1.02, -.84, -.62, -.36];
    return t0 => { const t = t0 - FIN, u = inv(t, -1.1, -.35);
      return { vue: cles(t, SUJET1, [[-1.5, { ...CADRE1, h: 640, tete: 980, X: 540, az: .12 }], [-1.485, CADRE1, 1.45, x => doux(doux(x))]]), secousse: [0, 1].map(i => arr.reduce((s, a) => s + secousse(t, a + .02, 9)[i] * inv(t, 0, -.1), 0)), m: { ...SUJET1, y: 1.1 * Math.sin(inv(t, -1.45, -1.1) * 3.14) }, regle: m => { applique(m, suite(t, [[-9, ['taquin', { nod: -.04, tilt: .2 }]], [-1.15, POSE1, .5, elan]])); m.sway(t + 22, 2); mine(m, 'fier', t0); }, avant: m => { poseAccroche(o, t, m, { arrive: n => elan(inv(t, arr[n] - .2, arr[n])) }); o.col.g.visible = t > -1.12; } }; };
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
    const l = lignes.find(o => t >= o.a - 1e-4 && t < o.b); if (!l) return; const corps = 96; x.font = `400 ${corps}px "Lilita One"`; const e = x.measureText(' ').width * 1.75, L = l.mots.map(m => x.measureText(m.mot).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1), k = Math.min(1, 850 / tot); let X = 510 - tot * k / 2;
    l.mots.forEach((m, i) => { const larg = L[i] * k; if (t >= m.a - 1e-4) { const u = t - m.a, z = 1 + .22 * Math.exp(-u * 16); texte(m.mot, X + larg / 2, 1424, corps * k, { coul: FORTS.has(m.mot) ? C.jaune : C.blanc, ech: z }); } X += larg + e * k; });
  }
  function bandeau(t) { // la question reste en petit, tout en haut, jusqu'à la solution
    const a = inv(t, TP[1] + .05, TP[1] + .3) * (1 - inv(t, TP[9] - .12, TP[9])); if (a <= 0) return; const Y = lerp(120, 196, sortie(a)); x.save(); x.globalAlpha = Math.min(1, a * 2); x.font = '400 42px "Lilita One"'; const s = 'ARE RAPPERS ACTUALLY RICH?', L = x.measureText(s).width + 64; x.beginPath(); x.roundRect(540 - L / 2, Y - 35, L, 72, 36); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.roundRect(540 - L / 2 + 6, Y - 29, L - 12, 60, 30); x.fillStyle = C.bleu; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 3); x.restore();
  }
  const source = (s, Y, a = 1) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = '700 31px "DM Sans"'; const L = x.measureText(s).width + 44; x.beginPath(); x.roundRect(540 - L / 2, Y - 26, L, 52, 26); x.fillStyle = 'rgba(10,13,20,.82)'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 2); x.restore(); };

  /* ---------- une image ---------- */
  let actif = null;
  function image(t0, { nu = false, miniature = false } = {}) {
    mini = miniature;
    const t = ((t0 % FIN) + FIN) % FIN, p = plans.find(p => t >= p.de && t < p.a) || plans[0], S0 = S(p.lieu), M = sc.mascotte('dessin');
    if (actif !== p) { if (actif) actif.g.visible = false; const l = []; M.root.traverse(o => { if (o.userData.porte) l.push(o); }); l.forEach(o => o.removeFromParent()); } if (!p.f) { S0.add(p.g); p.f = p.monte(p.g) || (() => ({})); } p.g.visible = true; actif = p;
    const r = p.f(t), v = { ...r.vue }, l = sc.lieu(p.lieu); if (r.secousse) { v.X += r.secousse[0]; v.Y += r.secousse[1]; } const c = camera(v); dec[0] = c.decale[0]; dec[1] = c.decale[1]; l.g?.meubles?.forEach(o => { o.visible = !r.vide; });
    sc.plan({ lieu: p.lieu, cam: c, m: r.m, regle: r.regle, avant: r.avant, t: t + 22, halo: r.halo ?? .45, vignette: r.vignette ?? .25 });
    x.imageSmoothingQuality = 'high'; x.drawImage(gl, 0, 0, W, H); if (!nu) { r.dessus?.(x); bandeau(t); sousTitres(t); } return fin;
  }
  // Les images de la vidéo de Flexx se chargent à la demande : attend() rend vrai s'il faut redessiner.
  const attend = async () => { if (!attente.length) return false; await Promise.all(attente.splice(0)); return true; };
  return { image, attend, sc, px, duree: FIN, plans, mots, lignes };
}
