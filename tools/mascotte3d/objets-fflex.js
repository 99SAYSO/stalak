// Les objets du reel « Why two F's? » : feuille d'érable, drapeau du Canada, les deux F, trônes au sommet, vieille radio, micro à main, lumières de scène.
import * as THREE from 'three';
import { V, rng, toon, put, rbox, cyl, pile, pine } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, net, or } from './objets.js';
import { toile, trone } from './accessoires.js';

let n = 0;
/* ---------- la feuille d'érable (contour du drapeau, 11 pointes), hauteur 2 autour de (0, 0) ---------- */
const DEMI = [[-90, 2030], [-45, 1167], [-156, 1069], [-1015, 1220], [-899, 900], [-919, 827], [-1860, 65], [-1648, -34], [-1614, -113], [-1800, -685], [-1258, -570], [-1185, -608], [-1080, -855], [-657, -401], [-546, -458], [-750, -1510], [-423, -1321], [-332, -1348], [0, -2000]];
const FEUILLE = [...DEMI, ...DEMI.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x / 2015, -y / 2015]);
export function feuille(r = 1, coul = 0xe0202f, prof = .16) {
  const s = new THREE.Shape(FEUILLE.map(([x, y]) => new THREE.Vector2(x * r, y * r))), g = new THREE.Group();
  net(put(g, new THREE.ExtrudeGeometry(s, { depth: prof * r, bevelEnabled: true, bevelSize: .03 * r, bevelThickness: .03 * r, bevelSegments: 1 }), toon(coul), [0, 0, -prof * r / 2], { piece: 'erable' + n++ }), .9); return g;
}
/* ---------- le drapeau : il flotte ; deroule (0 à 1) le fait tomber depuis sa barre ---------- */
export function drapeau({ w = 17, h = 8.5 } = {}) {
  const g = new THREE.Group(), id = 'drap' + n++, tx = toile(1600, 800, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e0202f'; x.fillRect(0, 0, W / 4, H); x.fillRect(W * .75, 0, W / 4, H); x.beginPath(); FEUILLE.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](W / 2 + a * 330, H / 2 - b * 330)); x.closePath(); x.fill(); });
  const m = toon(0xffffff).clone(); m.map = tx; m.side = THREE.DoubleSide; const geo = new THREE.PlaneGeometry(w, h, 48, 24), P = geo.attributes.position, b = P.array.slice(); net(put(g, geo, m, [0, 0, 0], { piece: id }), 1.4);
  put(g, cyl(.16, .16, w + 1.6, 16), or(), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'b' });
  g.flotte = (t, d = 1) => { for (let i = 0; i < P.count; i++) { const x = b[i * 3], y = (h / 2 - b[i * 3 + 1]) / h; P.setXYZ(i, x + .12 * y * Math.sin(t * 3 + y * 3), -y * h * d, y * (.55 * Math.sin(x * .75 - t * 5) + .25 * Math.sin(x * 1.7 - t * 7)) + (1 - d) * 1.2 * Math.sin(y * 18)); } P.needsUpdate = true; geo.computeVertexNormals(); };
  return g;
}
/* ---------- un F géant ; visage(ouvert, bouche) lui donne deux yeux et une bouche (pour bâiller) ---------- */
export function grandF(font, teinte, { corps = 13, visage = false } = {}) {
  const g = new THREE.Group(), l = mot(font, 'F', { corps, teinte, prof: 1.6 / 13 * 1.4, fin: 1.5 }); g.add(l); g.larg = l.userData.larg;
  if (visage) {
    const v = new THREE.Group(), noir = new THREE.MeshBasicMaterial({ color: 0x0a0d14 }), rose = new THREE.MeshBasicMaterial({ color: 0xf0609f }), P = { trait: false, ombre: false }; v.position.set(-corps * .1, corps * .56, .62); g.add(v);
    const yeux = [-1, 1].map(s => put(v, sausage([V(-.55, .06, 0), V(0, -.2, 0), V(.55, .06, 0)], .13, .13, 16, 8), noir, [s * 1.15, .9, 0], P)), bouche = new THREE.Group(); v.add(bouche); bouche.position.set(0, -.75, 0);
    put(bouche, new THREE.CircleGeometry(.95, 36), noir, [0, 0, 0], P); const langue = put(bouche, new THREE.CircleGeometry(.5, 30), rose, [0, -.36, .02], P); langue.scale.y = .8;
    g.baille = k => { bouche.scale.set(.35 + .5 * k, .08 + 1.1 * k, 1); yeux.forEach(y => { y.scale.y = 1 + .8 * k; }); };
  } return g;
}
/* ---------- le sommet : un pic de neige à plat en haut (y = 0), des nuages autour ---------- */
export function sommet({ r = 9 } = {}) {
  const g = new THREE.Group(), id = 'som' + n++, prof = [[.01, .35], [r * .6, .3], [r, -.1], [r * 1.08, -1.2], [r * 1.35, -5], [r * 1.9, -12], [r * 2.7, -22]].map(([a, b]) => new THREE.Vector2(a, b)), geo = new THREE.LatheGeometry(prof, 72), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i), k = 1 + (y < -.8 ? .07 * Math.sin(a * 9 + y) + .05 * Math.sin(a * 17) : 0); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } geo.computeVertexNormals(); const m = toon(0xf4f9ff).clone(); m.side = THREE.DoubleSide; put(g, geo, m, [0, 0, 0], { piece: id });
  g.nuages = Array.from({ length: 9 }, (_, i) => { const h = rng(i * 9 + 4), a = i / 9 * Math.PI * 2 + h(), q = new THREE.Group(), R = r * 2 + h() * 7; for (let j = 0; j < 4; j++) put(q, new THREE.SphereGeometry(1.5 + 1.3 * h(), 22, 16), toon(0xffffff, 0xcfe6ff, .2), [(j - 1.5) * 2.1, h() * .9, h()], { piece: id + 'n' + i, ombre: false }); q.position.set(Math.cos(a) * R, -7 - 4 * h(), Math.sin(a) * R * .8 - 4); q.x0 = q.position.x; g.add(q); return q; });
  return g;
}
// Un trône avec son assise et, au besoin, une plaque à son nom. Assise à y = 2.9 (échelle 1).
export function troneNom(font, nom) {
  const g = new THREE.Group(), id = 'tn' + n++; g.add(trone()); put(g, rbox(6.4, 1.3, 4, .4), toon(0x1f4fb0), [0, 2.2, .8], { piece: id }); put(g, rbox(6.6, 1.8, 3.8, .3), toon(0x4b8ad6), [0, .9, .7], { piece: id + 's' });
  if (nom) { const p = new THREE.Group(); net(put(p, rbox(7.4, 2.7, .5, .3), or(), [0, 0, 0], { piece: id + 'p' }), 1.1); net(put(p, rbox(6.8, 2.1, .56, .2), toon(0x0e1c3f), [0, 0, .06], { piece: id + 'q' }), .6); const m = mot(font, nom, { corps: 1.9, teinte: 'jaune', prof: .12, fin: 1 }); m.position.set(0, -.68, .52); m.scale.setScalar(Math.min(1, 6 / m.userData.larg)); g.add(p); p.add(m); p.position.set(0, 6.1, .1); g.plaque = p; } return g;
}
/* ---------- la vieille radio de la maison ---------- */
export function radio() {
  const g = new THREE.Group(), id = 'rad' + n++, bois = toon(0xa8622f), creme = toon(0xffe9bd), noir = toon(0x2a1c18);
  put(g, rbox(9, 5.8, 3, .8), bois, [0, 3.2, 0], { piece: id }); put(g, rbox(8.2, 5, .3, .5), toon(0x7a4220), [0, 3.2, 1.45], { piece: id + 'f' }); for (const s of [-1, 1]) put(g, rbox(1, .5, 2, .15), noir, [s * 3, .2, 0], { piece: id + 'p' + s });
  g.hp = new THREE.Group(); g.hp.position.set(-1.9, 3.1, 1.65); g.add(g.hp); net(put(g.hp, cyl(1.95, 1.95, .3, 44), creme, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'h' }), 1); for (let i = 0; i < 5; i++) put(g.hp, rbox(3.2 - Math.abs(i - 2) * .55, .22, .14, .08), noir, [0, (i - 2) * .58, .2], { piece: id + 'l' + i, trait: false });
  g.cadran = put(g, rbox(3.3, 1.7, .25, .2), toon(0xffd97a, 0xffb040, .5), [2.15, 4.35, 1.65], { piece: id + 'c' }); g.aiguille = put(g, rbox(.13, 1.3, .1, .04), toon(0xe0202f), [2.15, 4.35, 1.85], { trait: false }); for (const s of [0, 1]) net(put(g, cyl(.52, .6, .45, 30), or(), [1.35 + s * 1.65, 2.2, 1.75], { rot: [Math.PI / 2, 0, 0], piece: id + 'b' + s }), .8);
  put(g, sausage([V(3.6, 6, -.6), V(4.6, 8.4, -.8), V(5.5, 10.6, -1)], .09, .07, 12, 8), toon(0xc9d6e8), [0, 0, 0], { piece: id + 'a' }); put(g, new THREE.SphereGeometry(.26, 16, 12), or(), [5.5, 10.6, -1], { piece: id + 'a' });
  g.joue = (t, k = 1) => { g.hp.scale.setScalar(1 + .06 * k * Math.abs(Math.sin(t * 7.33))); g.aiguille.position.x = 2.15 + .9 * Math.sin(t * .8); }; return g;
}
// Le micro à main de fflex : il pointe vers +z.
export function microMain() { const g = new THREE.Group(), id = 'mm' + n++; put(g, new THREE.CylinderGeometry(.24, .17, 1.5, 24).rotateX(Math.PI / 2), toon(0x14161f), [0, 0, .2], { piece: id + 'm' }); put(g, new THREE.SphereGeometry(.42, 28, 20), toon(0xc9d0dd), [0, 0, 1.15], { piece: id + 'g' }); put(g, new THREE.CylinderGeometry(.34, .34, .14, 24).rotateX(Math.PI / 2), toon(0xffd23f), [0, 0, .9], { piece: id + 'b' }); return g; }
/* ---------- lumières de scène : un cône qui part de (0, 0, 0) vers le bas ---------- */
export function rayon(r, h, coul, o = .2) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 40, 1, true).translate(0, -h / 2, 0), new THREE.MeshBasicMaterial({ color: coul, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); c.userData.sansTrait = true; const g = new THREE.Group(); g.add(c); g.force = k => { c.material.opacity = o * k; }; return g; }
// Une scène : le plancher, son bord éclairé et une banderole.
export function podium({ w = 19, h = 2.6, d = 9 } = {}) { const g = new THREE.Group(), id = 'pod' + n++; put(g, rbox(w, h, d, .3), toon(0x1a2140), [0, h / 2, 0], { piece: id }); put(g, rbox(w + .4, .5, d + .4, .2), toon(0x1f6fd6), [0, h, 0], { piece: id + 'b' }); g.lampes = Array.from({ length: 9 }, (_, i) => put(g, new THREE.SphereGeometry(.34, 18, 14), new THREE.MeshBasicMaterial({ color: 0xffe08a }), [(i - 4) * (w / 9.4), h * .45, d / 2 + .1], { piece: id + 'l' + i })); return g; }
export function sapin(s = 2, graine = 3) { const g = new THREE.Group(); pine(g, 0, 0, 0, s, graine); return g; }
