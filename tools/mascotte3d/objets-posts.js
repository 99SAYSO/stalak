// Les objets de « Why did this kid post ONE song 470 times? », en code : le mur de 470 téléphones, les sièges de glace, le chapeau de cow-boy,
// l'interrupteur, la flèche rouge, les cadres des mèmes, la marche « #1 », l'avalanche, la boule qui s'ouvre. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, toon, neon, put, rbox, cyl, pile } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, net, or, orClair } from './objets.js';
import { toile, plaque } from './accessoires.js';

const TAU = Math.PI * 2, encre = '#0a0d14'; let n = 0;
const uni = c => new THREE.MeshBasicMaterial({ color: c });
const range = g => { if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; }; // merge() veut des triangles numérotés
const boite = (w, h, d, r, x = 0, y = 0, z = 0) => range(new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z)); // peu de facettes : pour les objets posés par centaines

/* ---------- la note : deux croches, le même dessin partout ---------- */
function croches(x, X, Y, k, coul) {
  x.save(); x.translate(X, Y); x.scale(k, k); x.fillStyle = x.strokeStyle = coul; x.lineCap = 'round';
  for (const [a, b] of [[-.34, .42], [.34, .29]]) { x.beginPath(); x.ellipse(a, b, .27, .2, -.32, 0, TAU); x.fill(); x.lineWidth = .125; x.beginPath(); x.moveTo(a + .2, b - .06); x.lineTo(a + .2, b - .84); x.stroke(); }
  x.beginPath(); x.moveTo(-.2, -.58); x.lineTo(.6, -.72); x.lineTo(.6, -.48); x.lineTo(-.2, -.34); x.closePath(); x.fill(); x.restore();
}
// La même note en relief, centrée, face vers +z, 1 unité = un peu plus que sa hauteur.
export function note(r = 1, mat = or()) {
  const g = new THREE.Group(), b = range(new THREE.BoxGeometry(.76, .24, .26)); b.applyMatrix4(new THREE.Matrix4().makeShear(.18, 0, 0, 0, 0, 0)); b.translate(.17, .5, 0);
  const tete = x => ball(V(x, -.42 + (x > 0 ? .13 : 0), 0), .26, 1.22, .92, .8, 26), tige = x => sausage([V(x, -.38 + (x > 0 ? .13 : 0), 0), V(x, .46 + (x > 0 ? .13 : 0), 0)], .075, .075, 6, 14);
  net(put(g, merge([tete(-.34), tete(.34), tige(-.1), tige(.55), b]).translate(-.08, 0, 0).scale(r, r, r), mat, [0, 0, 0], { piece: 'croche' + n++ }), 1.1); return g;
}

/* ---------- le mur de téléphones : tous la même boule de neige, tous la même note ---------- */
export const FONDS = [0x2f7df0, 0x8a4dff, 0xff5c8a, 0xffb81c, 0x22b573, 0xff7a2f, 0x19b5c9, 0xf0304a];
/** N téléphones en rangées de col ; la dernière rangée, en haut, garde le reste. regle(f) : f(i, colonne, rangée) rend { x, y, z, rx, ry, rz, ech, lum (0 éteint, 1 allumé), boule }. */
export function murTelephones({ N = 470, col = 20, pasX = 1.16, pasY = 2.1 } = {}) {
  const g = new THREE.Group(), lig = Math.ceil(N / col), noir = new THREE.Color(0x0b1326), c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V();
  const T = toile(160, 160, x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(80, 80, 78, 0, TAU); x.fill(); x.save(); x.clip(); x.fillStyle = '#d3e7fb'; x.beginPath(); x.arc(94, 100, 80, 0, TAU); x.arc(66, 62, 80, 0, TAU, true); x.fill('evenodd'); x.restore(); croches(x, 74, 84, 62, '#1f6fd6'); });
  const ajoute = (geo, mat, piece, fin, plein = true) => { const m = new THREE.InstancedMesh(geo, mat, N); Object.assign(m.userData, { piece, fin, plein }); m.frustumCulled = false; g.add(m); return m; };
  const rect = (w, h, r, z) => plaque(w, h, r, uni(0xffffff), 4).geometry.translate(0, 0, z), corps = ajoute(boite(1, 1.9, .24, .11), toon(0x14161f), 'mt', .5, false), fond = ajoute(rect(.88, 1.76, .1, .124), uni(0xffffff), 'mt', .3), boule = ajoute(new THREE.CircleGeometry(.35, 26).translate(0, .06, .15), new THREE.MeshBasicMaterial({ map: T, transparent: false, alphaTest: .5 }), 'mtb', .34);
  g.place = i => { const l = Math.floor(i / col), k = l === lig - 1 ? N - (lig - 1) * col : col, q = i % col; return [(q - (k - 1) / 2) * pasX, (l + .5) * pasY, q, l]; };
  g.regle = f => {
    for (let i = 0; i < N; i++) { const [x, y, q, l] = g.place(i), o = f(i, q, l) || {}, L = o.lum ?? 1; P.set(x + (o.x || 0), y + (o.y || 0), o.z || 0); Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)); S.setScalar(Math.max(1e-5, o.ech ?? 1)); M.compose(P, Q, S); corps.setMatrixAt(i, M); fond.setMatrixAt(i, M); S.setScalar(L > .4 ? Math.max(1e-5, (o.ech ?? 1)) : 1e-5); boule.setMatrixAt(i, M.compose(P, Q, S)); c.set(FONDS[(i * 5 + l * 3) % FONDS.length]).lerp(noir, 1 - L); fond.setColorAt(i, c); }
    for (const m of [corps, fond, boule]) m.instanceMatrix.needsUpdate = true; fond.instanceColor.needsUpdate = true; return g;
  };
  g.N = N; g.larg = col * pasX; g.haut = lig * pasY; return g.regle(() => ({}));
}

/* ---------- la salle : des rangées de sièges en glace ---------- */
export function sieges(places) {
  const N = places.length, g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), P = V();
  const ajoute = (geo, mat, piece, fin) => { const m = new THREE.InstancedMesh(geo, mat, N); Object.assign(m.userData, { piece, fin }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const l = [ajoute(merge([boite(2.0, 2.1, .42, .2, 0, 1.95, -.72), boite(.34, .9, 1.7, .15, -1.06, 1.05, 0), boite(.34, .9, 1.7, .15, 1.06, 1.05, 0), boite(1.7, .9, 1.4, .15, 0, .4, -.05)]), toon(0x9fd0fb), 'sg', .62), ajoute(merge([boite(1.66, .4, 1.5, .18, 0, 1.0, .08), boite(1.5, 1.5, .2, .1, 0, 2.05, -.44)]), toon(0x2f6fd0), 'sgc', .5)];
  g.regle = f => { places.forEach((p, i) => { const o = f?.(i) || {}; P.set(p.x, p.y + (o.y || 0), p.z); Q.setFromEuler(E.set(o.rx || 0, p.ry || 0, 0, 'YXZ')); S.setScalar(Math.max(1e-5, (p.k ?? 1) * (o.ech ?? 1))); M.compose(P, Q, S); for (const m of l) m.setMatrixAt(i, M); }); for (const m of l) m.instanceMatrix.needsUpdate = true; return g; };
  g.N = N; return g.regle();
}
/** Des places en arc de cercle, tournées vers le centre (0, zc). rangs : leur nombre ; r0 : rayon du premier ; dr : l'écart ; angle : la demi-ouverture ; monte : la hauteur d'une marche ; allee : la demi-largeur du passage du milieu. */
export function rangees({ rangs = 10, r0 = 13, dr = 3.1, pas = 2.75, angle = .75, zc = 6, monte = .8, allee = 0 } = {}) {
  const l = []; for (let r = 0; r < rangs; r++) { const R = r0 + r * dr, k = Math.floor(2 * angle * R / pas); for (let i = 0; i < k; i++) { const a = ((i + .5) / k * 2 - 1) * angle, x = Math.sin(a) * R; if (Math.abs(x) < allee) continue; l.push({ x, y: monte * r, z: zc - Math.cos(a) * R, ry: -a, r, i }); } } return l;
}
/** Les gradins : une marche de neige par rangée, avec les mêmes réglages que rangees(). bas : sous le sol ; fond : la dernière marche se prolonge derrière. */
export function gradins({ rangs = 10, r0 = 13, dr = 3.1, angle = .75, zc = 6, monte = .8, bas = 2.5, fond = 3 } = {}) {
  const g = new THREE.Group(), id = 'gra' + n++, A = angle * 1.06, N = 44;
  for (let r = 0; r < rangs; r++) { const a = r0 + (r - .5) * dr, b = r0 + (r + .5) * dr + (r === rangs - 1 ? fond : .4), s = new THREE.Shape(); for (let i = 0; i <= N; i++) { const t = -A + 2 * A * i / N; i ? s.lineTo(Math.sin(t) * a, Math.cos(t) * a) : s.moveTo(Math.sin(t) * a, Math.cos(t) * a); } for (let i = N; i >= 0; i--) { const t = -A + 2 * A * i / N; s.lineTo(Math.sin(t) * b, Math.cos(t) * b); } s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: bas + monte * r, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }); e.rotateX(-Math.PI / 2); net(put(g, e, toon(r % 2 ? 0xe3f0fd : 0xf6faff), [0, -bas, zc], { piece: id + r }), .8); }
  return g;
}

/* ---------- le chapeau de cow-boy : posé sur une boule de rayon 1 ---------- */
export function chapeau({ r = 1, coul = 0xc07a3c, fonce = 0x4a2718 } = {}) {
  const g = new THREE.Group(), id = 'chap' + n++, prof = [[.01, 1.16], [.3, 1.2], [.58, 1.14], [.76, .98], [.85, .7], [.9, .4], [.95, .1], [1.05, .0], [1.4, -.03], [1.78, .0], [1.88, .05], [1.9, .0], [1.84, -.08], [1.4, -.14], [.98, -.12], [.9, -.1]].map(([a, b]) => new THREE.Vector2(a, b));
  const geo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(70), 90), P = geo.attributes.position, pas = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const R = Math.hypot(x, z) || 1e-6, c2 = (x / R) ** 2, h = pas(.55, 1.15, y);
    if (R > .96) { const u = Math.max(0, (R - .96) / .94); y += u ** 1.5 * (.86 * c2 ** 1.4 - .2 * (1 - c2)); x *= 1 - .1 * u * c2; z *= 1 + .1 * u * (1 - c2); } // le bord remonte sur les côtés et plonge devant
    else { y -= .34 * h * Math.exp(-((x / .24) ** 2)) * pas(1.0, .5, R / .9 * .9); x *= 1 - .2 * h * pas(-.2, .8, z); } // le creux du dessus, pincé vers l'avant
    P.setXYZ(i, x * r, y * r, z * r); }
  geo.computeVertexNormals(); const m = net(put(g, geo, toon(coul).clone(), [0, 0, 0], { piece: id }), 1.2); m.material.side = THREE.DoubleSide;
  const b = new THREE.CylinderGeometry(.905 * r, .965 * r, .26 * r, 64, 1, true); net(put(g, b, toon(fonce), [0, .2 * r, 0], { piece: id + 'b' }), .7);
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * TAU / 10, q = (i % 2 ? .13 : .29) * r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath();
  net(put(g, new THREE.ExtrudeGeometry(s, { depth: .07 * r, bevelEnabled: true, bevelSize: .03 * r, bevelThickness: .03 * r, bevelSegments: 1 }), orClair(), [0, .24 * r, .97 * r], { piece: id + 'e' }), .7); return g;
}

/* ---------- l'interrupteur : un poteau de glace, un gros levier ---------- */
export function interrupteur(font, { h = 4.6 } = {}) {
  const g = new THREE.Group(), id = 'int' + n++, q = new THREE.Group(); q.position.y = h + 2.2; g.add(q);
  put(g, rbox(1.5, h + .4, 1.1, .25), toon(0x6baaf0), [0, h / 2, -.2], { piece: id + 'p' }); put(g, pile(1.9, .9, 1.5, 5, .1), toon(0xf8fcff), [0, -.1, 0], { piece: id + 'n' });
  put(q, rbox(3.5, 4.9, .7, .5), toon(0xf8fcff), [0, 0, 0], { piece: id }); put(q, rbox(1.15, 2.3, .2, .3), toon(0x14161f), [0, 0, .34], { piece: id + 'f' });
  const on = mot(font, 'ON', { corps: .82, teinte: 'vert', prof: .1, fin: .7 }), off = mot(font, 'OFF', { corps: .82, teinte: 'rouge', prof: .1, fin: .7 }); on.position.set(0, 1.42, .46); off.position.set(0, -2.02, .46); q.add(on, off);
  const l = new THREE.Group(); l.position.z = .3; q.add(l); net(put(l, cyl(.2, .26, 1.7, 22), toon(0xc9d6e8), [0, 0, .85], { rot: [Math.PI / 2, 0, 0], piece: id + 'm' }), .8); net(put(l, new THREE.SphereGeometry(.52, 30, 22), toon(0xf0304a), [0, 0, 1.75], { piece: id + 'b' }), 1);
  /** k : 1 = allumé (levier en haut), 0 = éteint. */
  g.mets = k => { l.rotation.x = .62 - 1.24 * k; return g; }; g.levier = l; g.bout = V(0, 0, 1.75); return g.mets(1);
}

/* ---------- la courbe des vues : une flèche rouge qui suit des points ---------- */
export function fleche({ r = .24, coul = 0xf0304a } = {}) {
  const g = new THREE.Group(), id = 'fl' + n++, mat = toon(coul, coul, .25), tube = net(put(g, new THREE.BufferGeometry(), mat, [0, 0, 0], { piece: id }), 1), c = new THREE.ConeGeometry(r * 2.7, r * 4.4, 30); c.translate(0, r * 1.6, 0); const bout = net(put(g, c, mat, [0, 0, 0], { piece: id }), 1), haut = V(0, 1, 0);
  /** points : la ligne brisée ; k : la part déjà tracée (0 à 1). */
  g.trace = (points, k = 1) => { const L = [0]; for (let i = 1; i < points.length; i++) L.push(L[i - 1] + points[i].distanceTo(points[i - 1])); const D = Math.max(.05, L.at(-1) * k), l = [points[0].clone()]; for (let i = 1; i < points.length; i++) { if (L[i] >= D) { l.push(points[i - 1].clone().lerp(points[i], (D - L[i - 1]) / (L[i] - L[i - 1]))); break; } l.push(points[i].clone()); }
    const fin = l.at(-1), dir = fin.clone().sub(l.at(-2)).normalize(); tube.geometry.dispose(); const morceaux = []; for (let i = 1; i < l.length; i++) { const d = l[i].clone().sub(l[i - 1]), q = new THREE.CylinderGeometry(r, r, Math.max(.01, d.length()), 18); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(haut, d.normalize())); const m = l[i].clone().add(l[i - 1]).multiplyScalar(.5); q.translate(m.x, m.y, m.z); morceaux.push(q, ball(l[i - 1], r, 1, 1, 1, 16)); } tube.geometry = merge(morceaux); bout.position.copy(fin); bout.quaternion.setFromUnitVectors(haut, dir); g.visible = k > .02; return g; };
  return g;
}

/* ---------- les cadres des mèmes : des dessins de western, faits ici ---------- */
const trace = (x, coul, l = 16) => { x.fillStyle = coul; x.strokeStyle = encre; x.lineWidth = l; x.lineJoin = x.lineCap = 'round'; };
const DESSINS = {
  cactus(x) { x.fillStyle = '#ffd98a'; x.fillRect(0, 0, 400, 400); x.fillStyle = '#ff9f4a'; x.beginPath(); x.arc(300, 110, 62, 0, TAU); x.fill(); trace(x, '#e8a24e'); x.fillRect(0, 320, 400, 80); trace(x, '#2fae62'); const p = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.stroke(); x.fill(); }; x.lineWidth = 30; p(78, 170, 52, 90, 26); p(270, 130, 52, 100, 26); p(78, 214, 110, 48, 24); p(212, 184, 110, 48, 24); p(158, 70, 84, 270, 42); x.fillRect(100, 218, 90, 40); x.fillRect(210, 188, 88, 40); trace(x, encre, 9); x.fillStyle = encre; x.beginPath(); x.roundRect(160, 128, 36, 26, 8); x.roundRect(204, 128, 36, 26, 8); x.fill(); x.fillRect(190, 132, 22, 8); x.beginPath(); x.arc(200, 172, 18, .2, 2.9); x.stroke(); },
  route(x) { const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, '#7a3fd0'); g.addColorStop(.6, '#ff5c8a'); g.addColorStop(1, '#ffc24a'); x.fillStyle = g; x.fillRect(0, 0, 400, 400); trace(x, '#fff0a0', 0); x.beginPath(); x.arc(200, 226, 74, 0, TAU); x.fill(); trace(x, '#b5652e', 12); x.beginPath(); x.moveTo(-10, 240); x.lineTo(410, 240); x.lineTo(410, 410); x.lineTo(-10, 410); x.closePath(); x.fill(); x.stroke(); trace(x, '#3a4258', 12); x.beginPath(); x.moveTo(178, 240); x.lineTo(222, 240); x.lineTo(350, 410); x.lineTo(50, 410); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffd23f'; for (const [y, w, h] of [[256, 6, 16], [290, 10, 26], [342, 16, 44]]) x.fillRect(200 - w / 2, y, w, h); },
  botte(x) { x.fillStyle = '#5fd0ff'; x.fillRect(0, 0, 400, 400); trace(x, '#a5562a', 18); x.beginPath(); x.moveTo(132, 62); x.quadraticCurveTo(190, 92, 250, 62); x.lineTo(244, 214); x.quadraticCurveTo(262, 244, 316, 256); x.quadraticCurveTo(356, 268, 350, 316); x.lineTo(196, 316); x.lineTo(188, 298); x.lineTo(180, 338); x.lineTo(126, 338); x.quadraticCurveTo(140, 220, 132, 62); x.closePath(); x.stroke(); x.fill(); trace(x, encre, 18); x.beginPath(); x.moveTo(190, 326); x.lineTo(352, 326); x.stroke(); x.strokeStyle = '#ffd98a'; x.lineWidth = 9; x.beginPath(); x.moveTo(160, 116); x.quadraticCurveTo(190, 176, 222, 116); x.moveTo(160, 152); x.quadraticCurveTo(190, 212, 222, 152); x.stroke(); x.fillStyle = '#ffd23f'; x.strokeStyle = encre; x.lineWidth = 8; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = i % 2 ? 18 : 34; x.lineTo(96 + Math.cos(a) * q, 276 + Math.sin(a) * q); } x.closePath(); x.stroke(); x.fill(); },
  fer(x) { x.fillStyle = '#ff7eb6'; x.fillRect(0, 0, 400, 400); x.lineCap = 'butt'; for (const [c, l] of [[encre, 98], ['#cdd9ea', 66]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(108, c === encre ? 346 : 330); x.lineTo(108, 190); x.arc(200, 180, 92, Math.PI, 0); x.lineTo(292, c === encre ? 346 : 330); x.stroke(); } x.fillStyle = encre; for (const [a, b] of [[108, 296], [108, 228], [122, 132], [178, 92], [232, 94], [280, 136], [292, 228], [292, 296]]) { x.beginPath(); x.arc(a, b, 12, 0, TAU); x.fill(); } },
};
export function cadre(quoi, { w = 3.6, coul = 0xffd23f } = {}) {
  const g = new THREE.Group(), id = 'cad' + n++; put(g, rbox(w * 1.18, w * 1.18, .5, .3), toon(coul), [0, 0, -.05], { piece: id }); const p = plaque(w, w, .25, toile(400, 400, DESSINS[quoi])); p.position.z = .22; p.userData.piece = id + 'i'; net(p, .7); g.add(p); return g;
}

/* ---------- la marche « #1 » et ses dix-neuf traits, gravés un par un ---------- */
export function marche(font, { w = 8.6, h = 5.2, d = 4.6 } = {}) {
  const g = new THREE.Group(), id = 'mar' + n++; put(g, rbox(w, h, d, .4), toon(0x7dbdf4), [0, h / 2, 0], { piece: id }); put(g, rbox(w * .92, h * .82, .16, .3), toon(0xb8ddfc), [0, h / 2 - .1, d / 2], { piece: id + 'f' }); put(g, rbox(w * 1.04, .7, d * 1.06, .3), toon(0xf8fcff), [0, h, 0], { piece: id + 'n' });
  const m = mot(font, '#1', { corps: 2.5, teinte: 'jaune', prof: .16, fin: 1.2 }); m.position.set(-w * .28, h * .28, d / 2 + .5); g.add(m); g.un = m;
  const l = []; for (let i = 0; i < 19; i++) { const b = Math.floor(i / 5), k = i % 5, X = w * .02 + (b % 2) * 1.95, Y = h * .64 - Math.floor(b / 2) * 1.85, q = put(g, rbox(.17, k === 4 ? 1.9 : 1.35, .12, .06), toon(0x0e3f8f), [X + (k === 4 ? .55 : k * .36), Y, d / 2 + .16], { piece: `${id}t${i}`, ombre: false }); if (k === 4) q.rotation.z = -1.02; net(q, .3); l.push(q); }
  /** Combien de semaines sont gravées. */
  g.semaines = k => { l.forEach((q, i) => { q.visible = i < k; }); return g; }; g.haut = h + .35; return g.semaines(0);
}

/* ---------- l'avalanche : des boules par centaines, réglées une par une ---------- */
export function boules(N, { seg = 16, coul = 0xffffff, fin = .6 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, seg, Math.round(seg * .7)), toon(coul, 0xcfe6ff, .14), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), S = V(); Object.assign(m.userData, { piece: 'aval' + n++, fin }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  m.regle = f => { for (let i = 0; i < N; i++) { const o = f(i); P.set(o.x || 0, o.y || 0, o.z || 0); const e = Math.max(1e-5, o.ech ?? 1); S.set(e * (o.ex ?? 1), e * (o.ey ?? 1), e * (o.ez ?? 1)); m.setMatrixAt(i, M.compose(P, Q, S)); } m.instanceMatrix.needsUpdate = true; return m; }; return m;
}

/* ---------- la boule qui s'ouvre en deux : la note est dedans ---------- */
export function bouleOuverte(r = 1.6) {
  const g = new THREE.Group(), id = 'bo' + n++, moitie = s => { const q = new THREE.Group(), h = new THREE.SphereGeometry(r, 48, 34, 0, Math.PI); h.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); h.rotateY(Math.PI); net(put(q, h, toon(0xffffff, 0xcfe6ff, .16), [0, 0, 0], { piece: id + s }), 1.2); const d = put(q, new THREE.CircleGeometry(r * .985, 48), toon(0x8cc6fa, 0x5fb0ff, .2), [0, 0, 0], { rot: [0, -s * Math.PI / 2, 0], piece: id + 'd' + s }); net(d, 1.0); const e = put(q, new THREE.CircleGeometry(r * .62, 40), toon(0x3f8fe0, 0x1f6fd6, .3), [-s * .02, 0, 0], { rot: [0, -s * Math.PI / 2, 0], piece: id + 'e' + s }); net(e, .6); g.add(q); return q; }, a = moitie(-1), b = moitie(1), c = note(r * .78, orClair()); g.add(c);
  /** k : 0 = fermée, 1 = ouverte ; la note grandit au milieu. */
  g.ouvre = k => { a.position.set(-r * .82 * k, -.12 * r * k, 0); b.position.set(r * .82 * k, -.12 * r * k, 0); a.rotation.y = -.52 * k; b.rotation.y = .52 * k; a.rotation.z = .3 * k; b.rotation.z = -.3 * k; c.visible = k > .15; c.scale.setScalar(Math.max(.01, k)); c.position.set(0, .16 * r * k, r * .45 * k); return g; }; g.note = c; return g.ouvre(0);
}

/* ---------- le canon à boules de neige : la gueule regarde vers +z ---------- */
export function canon() {
  const g = new THREE.Group(), id = 'can' + n++, fut = new THREE.Group(), bois = toon(0xa8672f), fer = toon(0x1f6fd6, 0x7fc4ff, .16); fut.position.y = 2.5; g.add(fut);
  const p = [[.001, -2.5], [.6, -2.46], [.72, -2.15], [1.45, -2.0], [1.66, -1.2], [1.6, .2], [1.4, 1.7], [1.78, 1.8], [1.82, 2.35], [1.35, 2.42], [1.24, 2.3]].map(([a, b]) => new THREE.Vector2(a, b)), t = new THREE.LatheGeometry(p, 48); t.rotateX(Math.PI / 2); net(put(fut, t, fer, [0, 0, 0], { piece: id }), 1.2);
  for (const [z, r] of [[-1.25, 1.68], [.25, 1.6]]) net(put(fut, new THREE.TorusGeometry(r, .16, 12, 48), or(), [0, 0, z], { piece: id + 'o' + z }), .8); net(put(fut, new THREE.CircleGeometry(1.3, 40), uni(0x070b18), [0, 0, 2.25], { piece: id + 'g', ombre: false }), 1);
  put(fut, pile(1.35, .5, 1.5, 7, .1), toon(0xffffff), [0, 1.42, -.6], { piece: id + 'n' }); put(g, rbox(2.5, 1.1, 3.6, .25), bois, [0, 1.15, -.8], { piece: id + 'a' });
  for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.set(s * 2.05, 1.55, -.3); g.add(r); net(put(r, new THREE.TorusGeometry(1.35, .24, 12, 40), bois, [0, 0, 0], { rot: [0, Math.PI / 2, 0], piece: id + 'r' + s }), .9); for (let i = 0; i < 4; i++) put(r, rbox(.2, 2.6, .2, .06), bois, [0, 0, 0], { rot: [i * Math.PI / 4, 0, 0], piece: id + 'r' + s }); net(put(r, cyl(.38, .38, .6, 20), or(), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'm' + s }), .7); }
  g.fut = fut; g.bouche = V(0, 0, 2.6); return g;
}

/* ---------- le masque de nuit d'un bonhomme de la foule : posé dans son repère à lui ---------- */
export function masqueNuit(coul = 0x1f6fd6) {
  const g = new THREE.Group(), id = 'msq' + n++, z = x => .04 + .98 * Math.sqrt(Math.max(0, 1 - (x / 1.06) ** 2)) + .06; net(put(g, sausage([-.96, -.6, -.2, .2, .6, .96].map(x => V(x, 2.92, z(x))), .34, .34, 26, 16, 1), toon(coul), [0, 0, 0], { piece: id }), .9);
  for (const s of [-1, 1]) net(put(g, sausage([-.2, -.1, 0, .1, .2].map(d => V(s * .37 + d, 2.92 - .09 * Math.cos(d * 7.8), z(s * .37 + d) + .34)), .045, .045, 12, 8), uni(0xffffff), [0, 0, 0], { piece: id + 'c' + s, ombre: false }), .5); return g;
}
