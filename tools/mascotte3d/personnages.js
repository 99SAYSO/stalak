// Les personnages inventés des vidéos « questions rap », en code, dans le style de la mascotte (gros traits noirs, aplats) :
//   lilPuddle   : bonhomme de neige rappeur ; il gonfle quand il se croit riche, perd ses boules une à une, puis finit en flaque
//   misterTwenty: son manager, un pingouin en costume vert billet, qui prend toujours 20 %
//   patron      : le patron du label, un morse en manteau de fourrure
// Chacun se pose comme la mascotte (mêmes angles : pose(p), donc suite() et applique() de jeu.js marchent) et change de tête avec
// visage(nom, parle, cligne). 1 unité = la même que la mascotte (11,45 de haut) ; pieds à y = 0, regard vers +z. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, rbox, cyl } from './decors.js';
import { merge, ball, sausage, fur, lathe } from './mascotte.js';
import { mot, or, orClair, chaine } from './objets.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14'; let numero = 0;
export const TEINTE = { violet: 0x8a4dff, violetF: 0x5b27c4, neige: 0xffffff, bois: 0x7a4a2c, carotte: 0xff8a1f, billet: 0x1f9d55, billetF: 0x14713b, plume: 0x23263a, bec: 0xffa01f, cuir: 0xb57a5e, cuirC: 0xe0b096, vison: 0x8c1f3f, visonC: 0xb23358, ivoire: 0xfff6df };
export const plat = c => new THREE.MeshBasicMaterial({ color: c });
// Une pièce de personnage : un trait autour, plus épais dehors. Même nom de pièce = pas de trait entre les deux ; 0 = jamais de trait.
export function atelier() {
  const id = `perso${++numero}-`; let auto = 0;
  return (parent, geo, mat, piece, fin = 1, plein) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); if (piece === 0) m.userData.sansTrait = true; else m.userData.piece = id + (piece ?? auto++); m.userData.perso = true; m.userData.fin = fin; if (plein) m.userData.plein = true; return m; };
}
export const noeud = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/* ---------- le visage, peint sur l'avant de la tête ---------- */
// L'avant d'une boule (z > 0) porte le dessin, l'arrière reste uni. dessin(ctx, …) : y vers le haut, 1 = une unité, centre de la tête en (0, 0).
export function tetePeinte(ajoute, parent, [rx, ry, rz], mat, piece, S = 1024) {
  const K = 2.16 * Math.max(rx, ry), c = Object.assign(document.createElement('canvas'), { width: S, height: S }), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const demi = s => { const g = new THREE.SphereGeometry(1, 72, 36, 0, TAU, 0, Math.PI / 2); g.rotateX(s * Math.PI / 2); g.scale(rx, ry, rz); const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / K + .5, P.getY(i) / K + .5); return g; };
  const devant = mat.clone(); devant.map = t; devant.color.set(0xffffff); if (devant.emissiveIntensity) devant.emissiveMap = t;
  const m = [ajoute(parent, demi(1), devant, piece), ajoute(parent, demi(-1), mat, piece)];
  return { m, peint(f) { const u = S / K; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#' + mat.color.getHexString(); x.fillRect(0, 0, S, S); x.setTransform(u, 0, 0, -u, S / 2, S / 2); x.lineCap = x.lineJoin = 'round'; f(x); t.needsUpdate = true; } };
}
export const trace = (x, w, c, ...p) => { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
// Un œil : blanc, pupille, paupière penchée. haut / bas : part fermée par le haut et par le bas (0 à 1). pente : positive = sourcil fâché.
export function oeil(x, cx, cy, rx, ry, { haut = 0, bas = 0, pente = 0, px = 0, py = 0, rp = .5, cote = 1, paupiere = '#a9d4fb', trait = .12, cligne = 0, blanc = '#ffffff' } = {}) {
  const h = Math.min(1, haut + (1 - haut) * cligne), forme = () => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); }, yH = cy + ry - 2 * ry * h, yB = cy - ry + 2 * ry * bas, d = Math.tan(pente) * rx * cote;
  x.save(); forme(); x.fillStyle = blanc; x.fill(); x.clip();
  if (h < .97) { x.fillStyle = ENCRE; x.beginPath(); x.ellipse(cx + px * rx, cy + py * ry, rx * rp, ry * rp * 1.06, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + px * rx + rx * rp * .34, cy + py * ry + ry * rp * .42, rx * rp * .33, ry * rp * .33, 0, 0, TAU); x.fill(); }
  if (h > 0) { x.fillStyle = paupiere; x.beginPath(); x.moveTo(cx - rx * 1.2, yH + d * 1.2); x.lineTo(cx + rx * 1.2, yH - d * 1.2); x.lineTo(cx + rx * 1.2, cy + ry * 1.3); x.lineTo(cx - rx * 1.2, cy + ry * 1.3); x.fill(); trace(x, trait * 1.15, ENCRE, [cx - rx * 1.2, yH + d * 1.2], [cx + rx * 1.2, yH - d * 1.2]); }
  if (bas > 0) { x.fillStyle = paupiere; x.fillRect(cx - rx * 1.2, cy - ry * 1.3, rx * 2.4, yB - cy + ry * 1.3); trace(x, trait, ENCRE, [cx - rx * 1.2, yB], [cx + rx * 1.2, yB]); }
  x.restore(); x.lineWidth = trait; x.strokeStyle = ENCRE; forme(); x.stroke();
}
// Une bouche : 'dents' (sourire plein de dents en or), 'ouverte', 'o', 'triste', 'grince', 'moue', 'sourire'.
export function bouche(x, quoi, parle, { x: cx = 0, y: cy = 0, w = .62, h = .34, dents = '#ffd23f', langue = '#f0609f', trait = .12 } = {}) {
  const sourire = (H, haut) => { const p = () => { x.beginPath(); x.moveTo(cx - w, cy + .06); x.quadraticCurveTo(cx, cy - .1, cx + w, cy + .1); x.bezierCurveTo(cx + w * .98, cy - H * .75, cx + w * .5, cy - H, cx, cy - H); x.bezierCurveTo(cx - w * .55, cy - H, cx - w * .98, cy - H * .7, cx - w, cy + .06); x.closePath(); }; p(); x.fillStyle = '#1b1220'; x.fill(); x.save(); p(); x.clip(); if (langue) { x.fillStyle = langue; x.beginPath(); x.ellipse(cx, cy - H * 1.06, w * .58, H * .46, 0, 0, TAU); x.fill(); }
    if (dents) { x.fillStyle = dents; x.fillRect(cx - w, cy - haut, w * 2, haut + .3); x.lineWidth = trait * .5; x.strokeStyle = ENCRE; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * w * .34, cy + .2); x.lineTo(cx + i * w * .33, cy - haut); x.stroke(); } x.beginPath(); x.moveTo(cx - w, cy - haut); x.lineTo(cx + w, cy - haut); x.stroke(); }
    x.restore(); x.lineWidth = trait; x.strokeStyle = ENCRE; p(); x.stroke(); };
  x.strokeStyle = ENCRE; x.lineWidth = trait;
  switch (quoi) {
    case 'dents': sourire(h * (.95 + .5 * parle), h * .62); trace(x, trait, ENCRE, [cx + w - .06, cy + .2], [cx + w + .1, cy + .06]); break;
    case 'ouverte': sourire(h * (1.1 + .9 * parle), h * .42); break;
    case 'o': x.beginPath(); x.ellipse(cx, cy - .08, w * (.34 + .1 * parle), h * (.72 + .4 * parle), 0, 0, TAU); x.fillStyle = '#1b1220'; x.fill(); x.stroke(); break;
    case 'triste': x.beginPath(); x.moveTo(cx - w * .6, cy - .16); x.bezierCurveTo(cx - w * .25, cy + .16, cx + w * .2, cy + .12, cx + w * .6, cy - .2); x.stroke(); break;
    case 'grince': { const W = w * .86, H = h * .62; x.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, X = cx - W + 2 * W * u, Y = cy + .02 + .05 * Math.sin(u * 19); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } for (let i = 24; i >= 0; i--) { const u = i / 24; x.lineTo(cx - W + 2 * W * u, cy - H + .05 * Math.sin(u * 19)); } x.closePath(); x.fillStyle = dents || '#fff'; x.fill(); x.stroke(); x.lineWidth = trait * .6; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * W * .36, cy + .03); x.lineTo(cx + i * W * .36, cy - H); x.stroke(); } break; }
    case 'moue': x.beginPath(); x.moveTo(cx - w * .5, cy); x.quadraticCurveTo(cx, cy - .1, cx + w * .5, cy + .04); x.stroke(); break;
    default: x.beginPath(); x.moveTo(cx - w, cy + .02); x.bezierCurveTo(cx - w * .4, cy - .26, cx + w * .4, cy - .26, cx + w, cy + .1); x.stroke(); trace(x, trait, ENCRE, [cx + w - .08, cy + .18], [cx + w + .08, cy + .04]);
  }
}

/* ---------- un bras articulé, comme celui de la mascotte ---------- */
// p : [écart, avant, coude, torsion, avant-bras vers l'avant]
export function plieBras(A, s, a) { A.sh.rotation.set(-a[1], 0, s * a[0], 'ZXY'); A.el.rotation.set(-(a[4] ?? .2), 0, s * a[2]); A.wr.rotation.set(0, a[3] ?? 0, 0); }
export const REPOS = [.52, .05, .12, 0, .2];

/* ---------- Lil Puddle ---------- */
// Une goutte d'eau en or et en pierre bleue : son médaillon, et le signe de sa casquette.
export function goutte(r = 1, coul = 0x3b9cff) {
  const g = new THREE.Group(), pose = atelier(), forme = k => { const s = new THREE.Shape(); s.moveTo(0, 1.7 * k); s.bezierCurveTo(.2 * k, 1.15 * k, k, .55 * k, k, -.1 * k); s.absarc(0, -.1 * k, k, 0, Math.PI, true); s.bezierCurveTo(-k, .55 * k, -.2 * k, 1.15 * k, 0, 1.7 * k); return s; };
  const relief = (k, d, b) => new THREE.ExtrudeGeometry(forme(k), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 24 });
  pose(g, relief(r * .92, r * .26, r * .09), or(), 'a', .8, true); const c = pose(g, relief(r * .62, r * .1, r * .06), toon(coul, coul, .35), 'b', .55, true); c.position.z = r * .34;
  const e = pose(g, ball(V(0, 0, 0), r * .16, .8, 1.5, .3, 14), plat(0xffffff), 0); e.position.set(-r * .28, r * .02, r * .56); e.rotation.z = -.35; return g;
}
// La casquette : calotte à six pans, bandeau, visière plate sur le côté. Posée sur y = 0, r = rayon de la tête à cet endroit.
export function casquette({ r = 1.72, coul = TEINTE.violet, fonce = TEINTE.violetF } = {}) {
  const g = new THREE.Group(), pose = atelier(), tissu = toon(coul), ombre = toon(fonce), H = r * .84;
  const cal = new THREE.SphereGeometry(1, 60, 24, 0, TAU, 0, Math.PI / 2), P = cal.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + .05 * Math.sin(Math.min(1, y * 1.15) * Math.PI); P.setXYZ(i, P.getX(i) * r * k, y ** .86 * H, P.getZ(i) * r * k); } cal.computeVertexNormals(); pose(g, cal, tissu, 'calotte');
  const pan = a => Array.from({ length: 15 }, (_, i) => { const q = i / 14 * Math.PI / 2, y = Math.cos(q), k = 1 + .05 * Math.sin(Math.min(1, y * 1.15) * Math.PI), d = Math.sin(q) * r * k * 1.006; return V(Math.sin(a) * d, y ** .86 * H * 1.006, Math.cos(a) * d); });
  for (let i = 0; i < 6; i++) pose(g, sausage(pan((i + .5) / 6 * TAU), .032, .032, 24, 6), plat(0x0a0d14), 0);
  pose(g, ball(V(0, H, 0), .2, 1, .6, 1, 16), ombre, 'bouton', .5); const b = new THREE.TorusGeometry(r * 1.005, .13, 10, 60); b.rotateX(Math.PI / 2); b.scale(1, 1.5, 1); b.translate(0, .06, 0); pose(g, b, ombre, 'bandeau', .7);
  // la visière : large, plate, à peine courbée, avec sa pastille dorée
  const s = new THREE.Shape(), L = r * .98, D = r * 1.12; s.moveTo(-L, 0); s.bezierCurveTo(-L * 1.02, D * .72, -L * .62, D * 1.02, 0, D * 1.04); s.bezierCurveTo(L * .62, D * 1.02, L * 1.02, D * .72, L, 0); s.quadraticCurveTo(0, r * .5, -L, 0);
  const v = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 26 }); v.rotateX(Math.PI / 2); v.translate(0, .1, r * .42); const Q = v.attributes.position; for (let i = 0; i < Q.count; i++) Q.setY(i, Q.getY(i) - .13 * (Q.getX(i) / L) ** 2 - .05 * Math.max(0, Q.getZ(i) - r) ** 1.5); v.computeVertexNormals(); g.visiere = pose(g, v, ombre, 'visiere');
  const past = pose(g, cyl(.24, .24, .05, 28), orClair(), 'pastille', .45, true); past.position.set(r * .42, .09, r * 1.18); past.rotation.set(.06, 0, -.03);
  const e = goutte(.37); e.position.set(0, H * .32, r * 1.0); e.rotation.x = -.26; g.add(e); g.embleme = e; return g;
}
export function lunettes(font, signe = '$') {
  const g = new THREE.Group(), pose = atelier(); g.verres = [];
  for (const s of [-1, 1]) { const l = noeud(g, s * .63, 0, 0); l.rotation.y = s * .2; pose(l, rbox(1.2, .98, .2, .3), or(), 'monture', .8, true); const n = pose(l, rbox(.98, .76, .2, .24), plat(0x12141d), 'verre' + s, .6); n.position.z = .07; if (signe) { const m = mot(font, signe, { corps: .66, teinte: 'jaune', prof: .06, fin: .45 }); m.position.set(-s * .03, -.25, .22); l.add(m); } const e = pose(l, sausage([V(-.32, .22, 0), V(-.14, .24, 0)], .05, .05, 6, 8), plat(0xffffff), 0); e.position.z = .19; const b = pose(l, rbox(.12, .2, 1.9, .06), or(), 'branche' + s, .6, true); b.position.set(s * .52, .12, -.95); b.rotation.y = -s * .16; g.verres.push(l); }
  pose(g, sausage([V(-.16, .1, .04), V(0, .18, .08), V(.16, .1, .04)], .08, .08, 10, 10), or(), 'monture', .8, true); return g;
}
export function carotte(L = 1.7, r = .34) {
  const g = new THREE.Group(), pose = atelier(), c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.02, .02, L * .45), V(.1, -.06, L)]), geo = sausage(c.getPoints(6), r, r * .2, 30, 20), m = pose(g, geo, toon(TEINTE.carotte), 'nez', .8);
  for (const [u, a] of [[.22, .5], [.42, 3.4], [.6, 1.2]]) { const q = c.getPoint(u), R = r * (1 - .8 * u) * 1.02, arc = Array.from({ length: 7 }, (_, i) => { const b = a + i / 6 * 1.5; return V(q.x + Math.cos(b) * R, q.y + Math.sin(b) * R, q.z); }); pose(g, sausage(arc, .03, .03, 10, 6), plat(0xb54d00), 0); } g.nez = m; return g;
}
// Un œil en volume, pour la flaque : la paupière tourne (ouvre : 0 fermé, 1 grand ouvert).
function oeilRond(ajoute, parent, r, s) {
  const g = noeud(parent); ajoute(g, ball(V(0, 0, 0), r, 1, 1, 1, 32), plat(0xffffff), 'oeil' + s, .85); const p = noeud(g); ajoute(p, ball(V(0, 0, r * .74), r * .46, 1, 1.08, .62, 24), plat(0x0a0d14), 0); ajoute(p, ball(V(r * .16, r * .2, r * 1.0), r * .14, 1, 1, .5, 12), plat(0xffffff), 0);
  const l = noeud(g), d = new THREE.SphereGeometry(r * 1.07, 32, 16, 0, TAU, 0, Math.PI / 2); ajoute(l, d, toon(0xa9d4fb), 'oeil' + s, .85).material.side = THREE.DoubleSide; const b = new THREE.TorusGeometry(r * 1.06, .055, 8, 40); b.rotateX(Math.PI / 2); ajoute(l, b, plat(0x0a0d14), 0);
  return { g, regarde(x, y) { p.rotation.set(-y, x, 0); }, ouvre(k) { l.rotation.x = 1.25 - 2.05 * k; } };
}

const MINES_NEIGE = {
  cool: { oeil: { haut: .46, pente: .06, px: .16, py: -.2 }, bouche: 'dents' },
  parle: { oeil: { haut: .38, pente: .06, px: .1, py: -.16 }, bouche: 'ouverte' },
  riche: { oeil: { haut: .3, px: 0, py: 0 }, bouche: 'ouverte', grand: 1.18 },
  surpris: { oeil: { haut: 0, px: 0, py: 0, rp: .36 }, bouche: 'o' },
  panique: { oeil: { haut: 0, px: 0, py: .02, rp: .24 }, bouche: 'grince' },
  triste: { oeil: { haut: .34, pente: -.36, px: 0, py: -.24 }, bouche: 'triste' },
  fache: { oeil: { haut: .3, pente: .42, px: 0, py: -.1 }, bouche: 'moue' },
};
export function lilPuddle(font) {
  const root = new THREE.Group(), pose = atelier(), neige = toon(TEINTE.neige, 0xbfdcff, .12).clone(), bois = toon(TEINTE.bois), gant = toon(TEINTE.violet), tout = noeud(root), R = { base: 2.2, torse: 1.62, tete: 1.78 }, F = { base: [1.06, .88, 1], torse: [1.05, .95, .98], tete: [1.05, .94, 1] };
  const boule = (sx, sy, sz, graine) => { const g = new THREE.SphereGeometry(1, 64, 44), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .016 * Math.sin(x * 4 + graine) * Math.sin(y * 5 + graine * 2) + .012 * Math.sin(z * 6 + x * 3 + graine); P.setXYZ(i, x * sx * k, y * sy * k, z * sz * k); } g.computeVertexNormals(); return g; };
  const base = noeud(tout), haut = noeud(tout), torse = noeud(haut), cou = noeud(haut), tete = noeud(cou); pose(base, boule(...F.base, 1), neige, 'base'); pose(torse, boule(...F.torse, 2), neige, 'torse');
  const crane = noeud(tete), peau = tetePeinte(pose, crane, F.tete, neige, 'tete'); crane.scale.setScalar(R.tete);
  for (const [y, x] of [[.36, 0], [-.12, .02]]) { const b = pose(base, ball(V(0, 0, 0), .1, 1, 1, .5, 16), plat(0x0a0d14), 0), z = Math.sqrt(1 - (y / F.base[1]) ** 2 - (x / F.base[0]) ** 2) * F.base[2]; b.position.set(x, y, z); }
  // les bras : deux branches, une moufle violette au bout
  const bras = {}, unBras = (parent, s) => {
    const sh = noeud(parent), up = 1.12, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -.95, 0), hand = noeud(wr, 0, -.2, 0);
    pose(sh, merge([sausage([V(0, .3, 0), V(s * .03, -.5, .03), V(0, -up, 0)], .23, .19, 14, 14), sausage([V(0, -.5, 0), V(s * .26, -.7, .05), V(s * .5, -1.0, .05)], .12, .09, 8, 10)]), bois, 'bois' + s, .36); pose(el, merge([ball(V(0, 0, 0), .22, 1, 1, 1, 14), sausage([V(0, 0, 0), V(-s * .03, -.5, 0), V(0, -.95, 0)], .19, .18, 12, 14)]), bois, 'bois' + s, .36);
    pose(wr, fur({ rx: .3, rz: .3, r: .23, n: 8, phase: .2 }), toon(0xfbf5e8), 'poignet' + s, .8); pose(hand, ball(V(0, -.44, 0), .62, 1, 1.04, .86, 30), gant, 'gant' + s); const thumb = noeud(hand, -s * .32, -.3, .26); pose(thumb, sausage([V(0, 0, 0), V(-s * .3, -.2, .14)], .23, .25, 8, 16), gant, 'pouce' + s, .75);
    const finger = noeud(hand, 0, -.76, 0); pose(finger, sausage([V(0, 0, 0), V(0, -.6, 0)], .24, .24, 8, 16), gant, 'doigt' + s, .8); finger.visible = false; return { sh, el, wr, hand, thumb, finger };
  };
  for (const s of [-1, 1]) bras[s] = unBras(haut, s);
  const nez = carotte(); tete.add(nez); const cap = casquette(); tete.add(cap); const lun = lunettes(font); tete.add(lun);
  const ch = chaine({ maillons: 40, gros: .19, long: .4 }), med = goutte(.8), or1 = noeud(haut); or1.add(ch, med); for (const o of [ch, med]) o.traverse(q => { if (q.isMesh && q.userData.piece) q.userData.perso = true; });
  // la flaque
  const flaque = noeud(root), mare = noeud(flaque), eau = toon(0x9ad2ff, 0x3f8fe0, .12), tache = (r, h, graine, sq = .74) => { const s = new THREE.Shape(), N = 90; for (let i = 0; i <= N; i++) { const a = i / N * TAU, d = r * (1 + .13 * Math.sin(a * 3 + graine) + .1 * Math.sin(a * 5 + graine * 2.1) + .05 * Math.sin(a * 8 + graine)); i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d * sq) : s.moveTo(Math.cos(a) * d, Math.sin(a) * d * sq); } const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .16, bevelThickness: .12, bevelSegments: 5 }); g.rotateX(-Math.PI / 2); g.translate(0, .12, 0); return g; };
  pose(mare, tache(3.5, .1, 1), eau, 'mare'); const clair = pose(mare, tache(2.75, .02, 1.3), toon(0xc9e9ff, 0x9ad2ff, .2), 0); clair.position.y = .1; for (const [x, z, r, g] of [[4.5, 1.3, .55, 2], [-4.6, .6, .42, 5], [-3.9, 2.4, .3, 3], [3.6, 2.7, .26, 4]]) { const o = pose(mare, tache(r, .04, g, .8), eau, 'mare' + x); o.position.set(x, 0, z); o.userData.fin = .4; }
  for (const [x, z, L, a] of [[-2.2, 1.25, .95, .35], [-1.5, 1.7, .3, .3], [2.35, -.9, .7, .3]]) { const e = pose(mare, sausage([V(-L / 2, 0, 0), V(0, 0, .06), V(L / 2, 0, 0)], .1, .1, 10, 8, .4), plat(0xffffff), 0); e.position.set(x, .4, z); e.rotation.y = a; }
  const yeux = [-1, 1].map(s => { const o = oeilRond(pose, flaque, .86, s); o.g.position.set(s * .93, .66, .1); return o; }), nezF = carotte(1.25, .3), capF = casquette(), chF = chaine({ maillons: 26, gros: .19, long: .4 }), medF = goutte(.8), brasF = unBras(flaque, 1), manche = pose(flaque, tache(.62, .05, 7, .8), eau, 'mare2'); flaque.add(nezF, capF, chF, medF);
  nezF.position.set(.0, .42, .85); nezF.rotation.set(-.3, .62, 0, 'YXZ'); capF.position.set(-2.05, .62, -1.35); capF.rotation.set(.1, .35, .3, 'YXZ'); const levre = pose(flaque, sausage([V(-.75, .36, 2.1), V(-.3, .36, 1.86), V(.25, .36, 1.88), V(.7, .36, 2.16)], .1, .1, 18, 10, .6), plat(0x0a0d14), 0); for (const o of [chF, medF]) o.traverse(q => { if (q.isMesh && q.userData.piece) q.userData.perso = true; });
  chF.suit(new THREE.CatmullRomCurve3([V(-2.35, .42, -.9), V(-2.75, .42, .0), V(-2.5, .42, 1.0), V(-1.7, .42, 1.75), V(-1.35, .42, 2.3)]), V(0, 1, .3)); medF.position.set(-2.0, .5, 2.7); medF.rotation.set(-.95, .1, .5); brasF.sh.position.set(3.0, .3, -.5); manche.position.set(3.0, .16, -.5);

  // etat : taille des trois boules (0 à 1), gonfle (0 à 1, il se croit riche), fonte (0 : entier, 1 : flaque), lunettes, casquette, collier.
  const E = { base: 1, torse: 1, tete: 1, gonfle: 0, fonte: 0, lunettes: false, casquette: true, collier: true }; let bosses = [];
  function etat(o = {}) {
    Object.assign(E, o); const g = E.gonfle, b = R.base * (1 + .78 * g) * E.base, t = R.torse * (1 + .95 * g) * E.torse, h = R.tete * (1 + .34 * g) * E.tete, mou = 1 + .3 * E.fonte;
    base.visible = b > .02; torse.visible = t > .02; base.scale.setScalar(Math.max(b, .001)); torse.scale.setScalar(Math.max(t, .001)); base.position.y = b * F.base[1] * .97; const yh = b > .02 ? b * (F.base[1] * .97 + .62) : 0; haut.position.y = yh;
    const yt = t * (b > .02 ? .62 : F.torse[1] * .97); torse.position.y = yt; cou.position.y = t > .02 ? yt + t * .72 : 0; const s = h / R.tete; tete.scale.set(s * mou, s * (1 - .25 * E.fonte), s * mou); tete.position.y = h * (t > .02 ? .74 : F.tete[1] * .95) - 3.4 * E.fonte ** 1.6; tout.visible = E.fonte < .98;
    const Y = torse.position.y, zt = (x, y, k) => { const q = 1 - (x / t / F.torse[0]) ** 2 - ((y - Y) / t / F.torse[1]) ** 2, p = 1 - (x / b / F.base[0]) ** 2 - ((y + yh - base.position.y) / b / F.base[1]) ** 2; return Math.max(q > 0 ? t * F.torse[2] * Math.sqrt(q) : 0, p > 0 ? b * F.base[2] * Math.sqrt(p) : 0) + k; };
    for (const s of [-1, 1]) { bras[s].sh.position.set(s * t * .93, Y + t * .3, 0); bras[s].sh.visible = t > .3; bras[s].sh.scale.setScalar(1 + .5 * g); }
    or1.visible = E.collier && t > .3; if (or1.visible) { const n = cou.position.y + .1, L = Math.min(1.15 * t, 1.9 + .8 * g), bas = Y - t * .72, cote = s => [V(s * t * .42, n + .12, -t * .3), V(s * t * .72, n - .05, zt(s * t * .72, n - t * .1, .2)), V(s * L * .74, Y + t * .1, zt(s * L * .74, Y + t * .1, .26)), V(s * L * .42, bas + t * .22, zt(s * L * .42, bas + t * .22, .28))]; const q = 1 + .42 * g, traine = b <= .02, zb = t * F.torse[2] + .75; or1.scale.setScalar(q); ch.suit(new THREE.CatmullRomCurve3([...cote(-1), traine ? V(0, .32, zb) : V(0, bas, zt(0, bas, .32)), ...cote(1).reverse()].map(p => p.divideScalar(q)), false, 'centripetal'), p => V(p.x * .55 * q / t, .12, 1).normalize()); if (traine) { med.position.set(.12, .3, zb + 1.3); med.rotation.set(-1.32, 0, .12); } else { med.position.set(0, bas - 1.35 * q, zt(0, bas - 1.0 * q, .26 * q)).divideScalar(q); med.rotation.set(-.14, 0, 0); } }
    nez.position.set(0, E.lunettes ? -.44 : -.26, R.tete * .9); nez.rotation.set(E.lunettes ? .12 : -.1, .62, 0, 'YXZ'); cap.visible = E.casquette; cap.position.set(0, R.tete * .47, -.08); cap.rotation.set(-.15, .5, -.1, 'YXZ'); lun.visible = E.lunettes; lun.position.set(0, R.tete * .12, R.tete * 1.04); lun.scale.setScalar(1.2);
    flaque.visible = E.fonte > .02; mare.scale.set(...[.25 + .75 * Math.min(1, E.fonte * 1.1)].flatMap(k => [k, 1, k])); for (const o of [...yeux.map(q => q.g), nezF, capF, chF, medF, brasF.sh, manche, levre]) o.visible = E.fonte >= .98; return api;
  }
  tete.userData.yeux = [0, .24, 1.7]; // le milieu des yeux, dans le repère de la tête
  const api = {
    root, tout, base, haut, torse, cou, head: tete, arms: bras, chaine: ch, medaillon: med, lunettes: lun, casquette: cap, nez, flaque, yeux, brasFlaque: brasF, etat, E,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES_NEIGE[nom] : nom, k = m.grand || 1;
      peau.peint(x => { x.scale(1 / R.tete, 1 / R.tete); if (!E.lunettes) for (const s of [-1, 1]) oeil(x, s * .57, .24, .5, .56, { ...m.oeil, cote: s, cligne, trait: .15 }); bouche(x, m.bouche, parle, { x: .08, y: -.74, w: .82 * k, h: .46 * k, trait: .15 }); });
      yeux.forEach((o, i) => { const q = m.oeil; o.ouvre((1 - (q.haut || 0) * .8) * (1 - cligne)); o.g.rotation.z = (i ? 1 : -1) * (q.pente || 0) * .5; o.regarde((q.px || 0) * .6, (q.py || 0) * .5 + .12); });
    },
    pose(p = {}) {
      const q = p.squash ?? 0; tout.scale.set(1 + q * .5, 1 - q, 1 + q * .5); haut.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? REPOS; plieBras(bras[s], s, a); bras[s].finger.visible = !!a[5]; bras[s].thumb.rotation.z = a[6] ?? 0; } plieBras(brasF, 1, p.brasFlaque ?? [2.5, .1, .45, 0, .1]);
    },
  };
  etat(); api.pose(); api.visage(); return api;
}

/* ---------- Mister Twenty, le manager ---------- */
export const interpole = (prof, y) => { for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y >= y0 && y <= y1) { const u = (y - y0) / (y1 - y0 || 1); return r0 + (r1 - r0) * u; } } return 0; };
export const adoucit = (prof, n = 60) => new THREE.CatmullRomCurve3(prof.map(([a, b]) => V(a, b, 0))).getPoints(n).map(p => [Math.max(.001, p.x), p.y]);
// Une veste posée sur un corps tourné : rayon(y), ouverte devant (demi-angle ouvre(y)).
export function veste(rayon, ouvre, y0, y1, sz, n = 34, m = 72) { const P = [], I = []; for (let j = 0; j <= n; j++) { const y = y0 + (y1 - y0) * j / n, a = ouvre(y), r = rayon(y); for (let i = 0; i <= m; i++) { const b = a + (TAU - 2 * a) * i / m; P.push(Math.sin(b) * r, y, Math.cos(b) * r * sz); } } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// Le badge et la mallette « 20 % ».
// Ces lettres font partie du personnage : sur sa carte de présentation, le fond de couleur ne passe pas devant.
const auPerso = m => m.traverse(q => { if (q.isMesh) q.userData.perso = true; });
export function badge(font, texte = '20%', r = .7) {
  const g = new THREE.Group(), pose = atelier(), d = pose(g, cyl(r, r, r * .3, 44), or(), 'badge', .8, true); d.rotation.x = Math.PI / 2; const f = pose(g, cyl(r * .82, r * .82, r * .1, 44), toon(0xfff3c4, 0xffe28a, .3), 'fond', .45, true); f.rotation.x = Math.PI / 2; f.position.z = r * .14;
  const m = mot(font, texte, { corps: r * .82, teinte: 'encre', prof: .06, fin: .1 }); m.position.set(0, -r * .3, r * .25); m.scale.x = Math.min(1, 1.5 * r / m.userData.larg); auPerso(m); g.add(m); return g;
}
export function mallette(font, texte = '20%') {
  const g = new THREE.Group(), pose = atelier(), cuir = toon(0x2b2436); pose(g, rbox(3.1, 2.1, .8, .22), cuir, 'boite'); pose(g, rbox(3.14, .16, .84, .06), or(), 'joint', .5, true).position.y = .42;
  for (const x of [-1, 1]) { for (const y of [-1, 1]) pose(g, rbox(.55, .55, .9, .16), or(), `coin${x}${y}`, .6, true).position.set(x * 1.3, y * .8, 0); pose(g, rbox(.34, .42, .16, .08), or(), 'serrure' + x, .5, true).position.set(x * .75, .42, .45); }
  pose(g, sausage([V(-.6, 1.05, 0), V(-.55, 1.5, 0), V(0, 1.6, 0), V(.55, 1.5, 0), V(.6, 1.05, 0)], .13, .13, 30, 12), cuir, 'poignee', .8); const m = mot(font, texte, { corps: 1.0, teinte: 'jaune', prof: .1, fin: .8 }); m.position.set(0, -.78, .5); auPerso(m); g.add(m); g.poignee = V(0, 1.55, 0); return g;
}
const MINES_PINGOUIN = {
  ruse: { oeil: { haut: .44, bas: .1, px: .22, py: -.1 }, sourcils: [.05, .34], leve: [0, .16], bec: .12 },
  parle: { oeil: { haut: .3, bas: .06, px: .14, py: -.06 }, sourcils: [.1, .3], leve: [.05, .16], bec: .3 },
  ravi: { oeil: { haut: .0, bas: .42, px: 0, py: .1 }, sourcils: [-.2, -.2], leve: [.16, .16], bec: .6 },
  surpris: { oeil: { rp: .34 }, sourcils: [-.15, -.15], leve: [.24, .24], bec: .55 },
  fache: { oeil: { haut: .34, pente: .36, py: -.1 }, sourcils: [.5, .5], leve: [-.12, -.12], bec: .1 },
};
export function misterTwenty(font) {
  const root = new THREE.Group(), pose = atelier(), noir = toon(TEINTE.plume), blanc = toon(0xffffff), vert = toon(TEINTE.billet), vertF = toon(TEINTE.billetF), orange = toon(TEINTE.bec), corps = noeud(root, 0, .55, 0);
  // pattes palmées
  const pattes = {}; for (const s of [-1, 1]) { const p = pattes[s] = noeud(root, s * .98, .24, .5); p.rotation.y = s * .22; const g = merge([ball(V(0, .04, 0), .66, 1.05, .62, 1.15, 28), ...[-.5, 0, .5].map(a => sausage([V(Math.sin(a) * .2, 0, .1), V(Math.sin(a) * .85, -.02, .1 + Math.cos(a) * .75), V(Math.sin(a) * 1.35, -.04, .1 + Math.cos(a) * 1.3)], .3, .31, 16, 16, .72))]); pose(p, g, orange, 'patte' + s); }
  // corps blanc, dos et queue noirs, chemise, veste
  const prof = [[.02, -.2], [1.25, -.16], [1.98, .35], [2.3, 1.25], [2.24, 2.25], [1.9, 3.4], [1.5, 4.3], [1.12, 5.0], [.02, 5.2]], SZ = .92, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), blanc, 'ventre'); pose(corps, veste(y => R(y) + .05, () => 1.15, -.1, 1.6, SZ), noir, 'dos').material = Object.assign(noir.clone(), { side: THREE.DoubleSide }); pose(corps, (() => { const c = new THREE.ConeGeometry(.62, 1.5, 24); c.scale(1, 1, .5); c.rotateX(-2.1); c.translate(0, .25, -2.2); return c; })(), noir, 'dos');
  const BT = 1.9, ouvre = y => y > BT ? .05 + .82 * Math.min(1, (y - BT) / 2.75) ** 1.12 : .05 + .62 * ((BT - y) / 1.4) ** 1.6, jac = vert.clone(); jac.side = THREE.DoubleSide; pose(corps, veste(y => R(y) + .17, ouvre, .55, 4.78, SZ), jac, 'veste');
  for (let i = 0; i < 30; i++) { const b = .22 + (TAU - .44) * (i + .5) / 30, d = Math.min(b, TAU - b), L = []; for (let y = .62; y <= 4.7; y += .17) if (d > ouvre(y) + (y > BT + .1 ? .32 : .08)) { const r = R(y) + .182; L.push(V(Math.sin(b) * r, y, Math.cos(b) * r * SZ)); } if (L.length > 3) pose(corps, sausage(L, .022, .022, 26, 5), toon(0x7fdba2), 0); } // rayures fines
  // revers, bouton, col, cravate
  const bord = (s, y, k = .22, d = 0) => { const a = ouvre(y) + d, r = R(y) + k; return V(s * Math.sin(a) * r, y, Math.cos(a) * r * SZ); };
  for (const s of [-1, 1]) { const N = 16, P = [], I = []; for (let i = 0; i <= N; i++) { const u = i / N, y = BT + .1 + 2.75 * u, lar = .52 * Math.sin(Math.min(1, u * 1.35 + .06) * Math.PI * .62) * (u > .78 ? 1 - (u - .78) * 1.6 : 1); for (const [d, k] of [[-.02, .2], [lar / R(y), .3]]) { const q = bord(s, y, k, d); P.push(q.x, q.y, q.z); } } for (let i = 0; i < N; i++) { const a = i * 2; s > 0 ? I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = pose(corps, g, vertF.clone(), 'revers' + s, .8); m.material.side = THREE.DoubleSide; }
  const bt = pose(corps, cyl(.17, .17, .1, 24), or(), 'bouton', .55, true); bt.position.copy(sur(0, BT - .05, .24)); bt.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) pose(corps, (() => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(s * .82, .28); f.lineTo(s * .66, -.42); f.closePath(); const g = new THREE.ExtrudeGeometry(f, { depth: .1, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }); g.rotateX(-.35); g.translate(0, 4.72, 1.18); return g; })(), blanc, 'col' + s, .7);
  const cravate = noeud(corps, 0, 4.52, 1.38); cravate.rotation.x = -.3; { const f = new THREE.Shape([[-.2, -.18], [.2, -.18], [.4, -1.75], [0, -2.2], [-.4, -1.75]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(f, { depth: .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); pose(cravate, g, toon(0xffd23f), 'cravate', .75); pose(cravate, (() => { const k = new THREE.ExtrudeGeometry(new THREE.Shape([[-.3, .18], [.3, .18], [.2, -.22], [-.2, -.22]].map(p => new THREE.Vector2(...p))), { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); return k; })(), toon(0xffc31a), 'noeud', .75); }
  const bad = badge(font); { const p = sur(-1.4, 3.0, .3); bad.position.copy(p); bad.rotation.set(-.2, -.62, -.06); corps.add(bad); } // sur sa droite : la mallette cache l'autre côté
  // bras
  const bras = {}; for (const s of [-1, 1]) { const sh = noeud(corps, s * 1.38, 4.1, 0), up = 1.15, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -.85, 0), hand = noeud(wr, 0, -.2, 0); pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .64, .6, 12, 24), vert, 'manche' + s); pose(el, sausage([V(0, 0, 0), V(0, -.55, 0)], .6, .64, 8, 24), vert, 'manche' + s); pose(wr, cyl(.56, .6, .34, 30), blanc, 'manchette' + s, .8);
    pose(hand, merge([ball(V(0, -.36, 0), .56, 1, 1.05, .74, 28), ...[-.3, 0, .3].map(x => sausage([V(x * .8, -.5, 0), V(x * 1.1, -.85, .02), V(x * 1.15, -1.08, .06)], .23, .19, 10, 12, .85))]), noir, 'main' + s); const thumb = noeud(hand, -s * .34, -.2, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .3, -.24, .14)], .2, .19, 8, 14), noir, 'pouce' + s, .7); bras[s] = { sh, el, wr, hand, thumb }; }
  // tête : visage peint, bec en volume, mèche gominée
  const cou = noeud(corps, 0, 4.85, 0), tete = noeud(cou), RT = 2.0, crane = noeud(tete, 0, 1.5, .05), FT = [1.04, .97, 1], peau = tetePeinte(pose, crane, FT, noir, 'tete'); crane.scale.setScalar(RT);
  const haut = noeud(crane, 0, -.2, .93), bas = noeud(crane, 0, -.3, .88), bec = (L, r, f) => { const g = sausage([V(0, 0, -.1), V(0, .03, L * .45), V(.02, -.05, L)], r, r * .2, 26, 20, 1); g.scale(1.25, f, 1); return g; }; pose(haut, bec(.78, .24, .82), orange, 'becH', .85); pose(bas, bec(.52, .19, .6), toon(0xf08410), 'becB', .85);
  for (const [a, b, c, q] of [[-.1, .3, .62, .2], [.12, .22, .74, .22], [.3, .02, .6, .18], [-.28, .1, .5, .16]]) pose(crane, sausage([V(a * .5, .84, b), V(a * .7 - .06, .98 + c * .28, b + .12), V(a * 1.2 + .1, 1.0 + c * .5, b - .12), V(a * 1.6 + .34, .98 + c * .42, b - .42)], q * .72, q * .3, 22, 14), noir, 'meche' + a, .8);
  let sac = null; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  tete.userData.yeux = [0, 1.78, 2];
  const api = {
    root, corps, cou, head: tete, arms: bras, pattes, badge: bad, bec: bas,
    // Il porte un objet par sa poignée (o.poignee) : l'objet pend toujours droit, quel que soit le bras. cote : -1 sa droite, 1 sa gauche.
    porte(o, cote = 1, taille = .62) { sac = { o, cote }; o.scale.setScalar(taille); bras[cote].hand.add(o); api.pose(); return o; },
    visage(nom = 'ruse', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES_PINGOUIN[nom] : nom;
      peau.peint(x => { x.fillStyle = '#ffffff'; x.beginPath(); for (const s of [-1, 1]) { x.ellipse(s * .36, .18, .43, .56, s * -.12, 0, TAU); x.closePath(); } x.ellipse(0, -.42, .68, .46, 0, 0, TAU); x.fill(); x.lineWidth = .07; x.strokeStyle = ENCRE;
        for (const s of [-1, 1]) { oeil(x, s * .33, .14, .235, .29, { ...m.oeil, cote: s, cligne, trait: .068, paupiere: '#c9d3ea' }); const i = s > 0 ? 1 : 0, p = m.sourcils[i], y = .56 + m.leve[i] * .5; trace(x, .1, ENCRE, [s * .33 - .2, y + s * Math.tan(p) * .2 * -1], [s * .33 + .2, y + s * Math.tan(p) * .2]); } });
      const o = (m.bec || 0) * .35 + parle * .5; bas.rotation.x = .12 + o; haut.rotation.x = -.05 - o * .22;
    },
    pose(p = {}) { const q = p.squash ?? 0; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0); for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? REPOS; plieBras(bras[s], s, a); bras[s].thumb.rotation.z = a[6] ?? 0; const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; pattes[s].rotation.set(l[2] ?? 0, s * .22, 0); pattes[s].position.set(s * .98, .24 + (l[3] ?? 0), .5 + (l[0] ?? 0)); }
      if (sac) { const { o, cote } = sac, h = bras[cote].hand; root.updateMatrixWorld(true); h.getWorldQuaternion(q1).invert(); root.getWorldQuaternion(q2); o.quaternion.copy(q1).multiply(q2).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, cote * -.35, cote * .04))); o.position.set(0, -.72, .05).sub(o.poignee.clone().multiplyScalar(o.scale.x).applyQuaternion(o.quaternion)); } },
  };
  api.pose(); api.visage(); return api;
}

/* ---------- le patron du label ---------- */
// Un rang de fourrure ouvert devant : des boules de la gauche à la droite en passant par le dos (a0 : demi-ouverture).
function rang({ rx, rz, r, n, y, a0 = 0, squash = .9, soft = .5 }) {
  return merge(Array.from({ length: n }, (_, i) => { const a = a0 + (TAU - 2 * a0) * (i + .5) / n, c = V(Math.sin(a) * rx, y, Math.cos(a) * rz), g = ball(c, r * (1 + .07 * Math.sin(i * 2.4 + y)), 1, squash, 1, 20), P = g.attributes.position, N = g.attributes.normal; for (let j = 0; j < P.count; j++) { const p = V(P.getX(j), P.getY(j), P.getZ(j)), b = Math.atan2(p.x / rx, p.z / rz), t = p.sub(V(Math.sin(b) * rx, y, Math.cos(b) * rz)).normalize(), s = V(N.getX(j), N.getY(j), N.getZ(j)).lerp(t, soft).normalize(); N.setXYZ(j, s.x, s.y, s.z); } return g; }));
}
const MINES_MORSE = {
  sur: { oeil: { haut: .5, px: .1, py: -.18 }, sourcils: [.22, .3], gueule: 0 },
  parle: { oeil: { haut: .36, px: 0, py: -.1 }, sourcils: [.2, .2], gueule: .25 },
  rire: { oeil: { haut: 0, bas: .5, py: .12 }, sourcils: [-.12, -.12], gueule: 1 },
  gourmand: { oeil: { haut: .12, bas: .12, rp: .5, py: -.2 }, sourcils: [-.18, .24], gueule: .55 },
  fache: { oeil: { haut: .34, pente: .4, py: -.1 }, sourcils: [.5, .5], gueule: .1 },
};
export function patron(font, { plaque = 'LABEL' } = {}) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(TEINTE.cuir), clair = toon(TEINTE.cuirC), poil = toon(TEINTE.vison), poilC = toon(TEINTE.visonC), noir = plat(0x0a0d14), corps = noeud(root);
  // ventre en chemise noire, manteau en cinq rangs de fourrure
  const prof = [[.02, .05], [2.9, .08], [3.5, .7], [3.65, 1.9], [3.45, 3.3], [2.95, 4.7], [2.3, 5.8], [1.6, 6.5], [.02, 6.8]], SZ = .92, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), toon(0x2a2438), 'ventre'); for (const y of [1.3, 2.3]) { const b = pose(corps, cyl(.16, .16, .1, 24), or(), 'bout' + y, .5, true); b.position.copy(sur(0, y, .06)); b.rotation.x = Math.PI / 2; }
  [[3.85, .75, 1.02, 15, .62], [3.8, 2.05, 1.0, 15, .56], [3.55, 3.3, .96, 14, .52], [3.1, 4.5, .92, 13, .54], [2.55, 5.55, .86, 11, .6]].forEach(([q, y, r, n, a], i) => pose(corps, rang({ rx: q, rz: q * SZ, r, n, y, a0: a }), i % 2 ? poilC : poil, 'rang' + i));
  // pieds palmés
  for (const s of [-1, 1]) { const p = noeud(corps, s * 1.5, .3, 3.5); p.rotation.y = s * .25; pose(p, merge([ball(V(0, .05, -.2), .85, 1, .55, 1.1, 24), ...[-.45, 0, .45].map(a => sausage([V(Math.sin(a) * .3, 0, 0), V(Math.sin(a) * 1.5, -.02, Math.cos(a) * 1.05)], .36, .34, 10, 16, .7))]), peauM, 'pied' + s); }
  // bras : manches en fourrure, grosses mains, bagues
  const bras = {}; for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 2.65, 5.1, .2), up = 1.75, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.25, 0), hand = noeud(wr, 0, -.35, 0), anneau = (y, q = .68, r = .56) => { const g = fur({ rx: q, rz: q, r, n: 9, phase: y }); g.translate(0, y, 0); return g; };
    pose(sh, merge([anneau(.1), anneau(-1.35)]), poil, 'm1' + s); pose(sh, anneau(-.62), poilC, 'm2' + s); pose(el, anneau(-.25), poilC, 'm3' + s); pose(el, anneau(-.95, .66, .52), poil, 'm4' + s); pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .8, .8, 8, 20), poil, 'm1' + s); pose(el, sausage([V(0, 0, 0), V(0, -1.2, 0)], .8, .7, 8, 20), poil, 'm4' + s);
    pose(hand, merge([ball(V(0, -.5, 0), .86, 1, 1, .8, 30), ...[-.46, 0, .46].map(x => sausage([V(x * .95, -.75, 0), V(x * 1.15, -1.3, .05), V(x * 1.15, -1.62, .12)], .34, .3, 12, 16))]), peauM, 'main' + s); const thumb = noeud(hand, -s * .55, -.3, .3); pose(thumb, sausage([V(0, 0, 0), V(-s * .42, -.35, .2)], .32, .32, 8, 16), peauM, 'pouce' + s, .8);
    [[-.5, 0xf0304a], [.0, 0x3b9cff], [.5, 0x22b573]].forEach(([x, c], i) => { const a = pose(hand, new THREE.TorusGeometry(.35, .1, 10, 28), or(), 'bague' + s + i, .5, true); a.position.set(x * 1.1, -1.12, .03); a.rotation.x = Math.PI / 2; const g = pose(hand, new THREE.OctahedronGeometry(.2, 1), toon(c, c, .3), 'gemme' + s + i, .45, true); g.position.set(x * 1.1, -1.12, .45); }); bras[s] = { sh, el, wr, hand, thumb };
  }
  // col, tête, museau, défenses
  const cou = noeud(corps, 0, 6.2, .1), tete = noeud(cou), RT = 2.45, FT = [1.12, .96, .98], crane = noeud(tete, 0, 1.75, 0), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT); pose(cou, rang({ rx: 2.5, rz: 2.15, r: .92, n: 13, y: -.1, a0: .42 }), poilC, 'col');
  const groin = noeud(tete, 0, 1.2, 1.85); for (const s of [-1, 1]) pose(groin, ball(V(s * .82, -.1, .2), 1.08, 1.02, .86, .92, 36), clair, 'joue' + s); pose(groin, ball(V(0, .62, .95), .5, 1.25, .78, .8, 26), toon(0x3a2430), 'nez', .8); { const e = pose(groin, ball(V(-.2, .8, 1.26), .12, 1.5, .7, .5, 10), plat(0xffffff), 0); e.rotation.z = .1; }
  for (const s of [-1, 1]) { for (const [x, y] of [[.72, .12], [1.08, -.1], [.78, -.36], [1.22, -.46]]) { const q = 1 - ((x - .82) / 1.1) ** 2 - ((y + .1) / .93) ** 2; pose(groin, ball(V(s * x, y, .2 + .99 * Math.sqrt(Math.max(.05, q))), .075, 1, 1, .6, 8), noir, 0); }
    for (const [y, a] of [[.05, .16], [-.22, -.06], [-.5, -.3]]) pose(groin, sausage([V(s * 1.5, y, .75), V(s * 2.05, y + a * .5, .9), V(s * 2.55, y + a * 1.5 - .06, .82)], .055, .03, 16, 8), noir, 0);
    const d = [V(s * .62, -.7, .75), V(s * .72, -1.7, 1.02), V(s * .82, -2.75, .86)], c = new THREE.CatmullRomCurve3(d); pose(groin, sausage(d, .37, .16, 26, 18), toon(TEINTE.ivoire), 'dent' + s, .9); const bout = Array.from({ length: 8 }, (_, i) => c.getPoint(.62 + .38 * i / 7)); pose(groin, sausage(bout, .27, .19, 18, 18), or(), 'or' + s, .7, true); }
  const machoire = noeud(tete, 0, .95, 1.1); pose(machoire, ball(V(0, -.42, .72), .95, 1, .5, 1, 28), peauM, 'machoire'); const gorge = pose(tete, ball(V(0, .62, 1.62), .82, 1, .62, .8, 24), plat(0x1b1220), 'gorge', .6);
  const sourcils = [-1, 1].map(s => { const g = noeud(crane, s * .38, .42, .84); pose(g, sausage([V(-.2, -.02, 0), V(0, .05, .05), V(.2, -.02, 0)], .075, .065, 16, 12), toon(0x3a2430), 'sourcil' + s, .8); return g; });
  for (const [x, h, p] of [[-.16, .34, -.25], [0, .42, .05], [.16, .34, .3]]) pose(crane, sausage([V(x * .6, .9, 0), V(x, .95 + h * .6, .02), V(x + p * .7, .95 + h, .05)], .032, .02, 16, 8), noir, 0);
  // la chaîne et sa plaque
  const ch = chaine({ maillons: 30, gros: .2, long: .42 }), pl = noeud(corps); corps.add(ch); ch.traverse(q => { if (q.isMesh) q.userData.perso = true; }); { const B = (x, y) => sur(x, y, .4), cote = s => [V(s * 1.5, 6.15, .5), B(s * 1.55, 5.3), B(s * 1.15, 4.3), B(s * .62, 3.62)]; ch.suit(new THREE.CatmullRomCurve3([...cote(-1), B(0, 3.42), ...cote(1).reverse()], false, 'centripetal'), p => V(p.x * .4, .15, 1).normalize()); }
  const m = mot(font, plaque, { corps: 1.05, teinte: 'rouge', prof: .1, fin: .55 }), L = m.userData.larg + .75; pose(pl, rbox(L, 1.5, .4, .22), or(), 'plaque', .9, true); pose(pl, rbox(L - .3, 1.2, .1, .14), toon(0xfff3c4, 0xffe28a, .3), 'fondplaque', .45, true).position.z = .2; m.position.set(0, -.38, .34); pl.add(m); pl.position.copy(sur(0, 2.75, .55)); pl.rotation.x = -.02;
  tete.userData.yeux = [0, 2.35, 2.2];
  const api = {
    root, corps, cou, head: tete, arms: bras, plaque: pl, machoire,
    visage(nom = 'sur', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES_MORSE[nom] : nom;
      peau.peint(x => { for (const s of [-1, 1]) { oeil(x, s * .37, .2, .155, .185, { ...m.oeil, cote: s, cligne, trait: .052, paupiere: '#9a6248' }); x.lineWidth = .035; x.strokeStyle = '#7c4a36'; x.beginPath(); x.ellipse(s * .37, .1, .2, .17, 0, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); } for (const y of [.62, .73]) { x.lineWidth = .035; x.strokeStyle = '#8f5b45'; x.beginPath(); x.moveTo(-.22, y); x.quadraticCurveTo(0, y + .05, .22, y); x.stroke(); } });
      sourcils.forEach((g, i) => { const p = m.sourcils[i]; g.rotation.z = (i ? 1 : -1) * p; g.position.y = .45 - Math.max(0, p) * .1 + Math.max(0, -p) * .35; }); const o = (m.gueule || 0) * .45 + parle * .45; machoire.rotation.x = o; gorge.visible = o > .06;
    },
    pose(p = {}) { const q = p.squash ?? 0; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0); for (const s of [-1, 1]) { plieBras(bras[s], s, (s < 0 ? p.right : p.left) ?? REPOS); bras[s].thumb.rotation.z = ((s < 0 ? p.right : p.left) ?? REPOS)[6] ?? 0; } },
  };
  api.pose(); api.visage(); return api;
}
