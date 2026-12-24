// L'argent d'une chanson et tout ce qui le prend, en code : billets, compteur de glace, dollar de glace qui se casse, gâteau de billets,
// sèche-cheveux des impôts, tampons, tiroir-caisse, facture qui se déroule, gros bouton « play ». Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, neon, put, rbox, cyl, pile } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, or, orClair, argent, net, piece } from './objets.js';
import { toile, plaque as feuille } from './accessoires.js';

const TAU = Math.PI * 2, plat = c => new THREE.MeshBasicMaterial({ color: c }), DEUX = m => { const q = m.clone(); q.side = THREE.DoubleSide; return q; }; let n = 0;
export const VERT = { clair: 0x8fe0a6, moyen: 0x34b266, fonce: 0x1b7c43, creme: 0xfff3c9 };
const lisse = pts => new THREE.CatmullRomCurve3(pts.map(([a, b]) => V(a, b, 0))).getPoints(60).map(p => new THREE.Vector2(Math.max(.001, p.x), p.y));

/* ---------- les billets ---------- */
let texBillet; const dessinBillet = () => texBillet ??= toile(512, 232, (x, W, H) => {
  x.fillStyle = '#8fe0a6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1b7c43'; x.lineWidth = 15; x.beginPath(); x.roundRect(26, 26, W - 52, H - 52, 16); x.stroke();
  x.fillStyle = '#d3f8dc'; x.beginPath(); x.ellipse(W / 2, H / 2, 92, 80, 0, 0, 7); x.fill(); x.lineWidth = 9; x.stroke(); for (const X of [92, W - 92]) { x.fillStyle = '#34b266'; x.beginPath(); x.arc(X, H / 2, 30, 0, 7); x.fill(); }
  x.fillStyle = '#0c5c31'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 142px "Lilita One"'; x.fillText('$', W / 2, H / 2 + 8);
});
const geoBillet = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 10, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .1 * w * Math.sin(P.getX(i) / w * 5) * .5); g.computeVertexNormals(); return g; };
/** N billets qui volent. regle(i) rend { x, y, z, rx, ry, rz, ech } (ech 0 : caché). */
export function billets(N, { w = 2.2, h = 1, fin = .7 } = {}) {
  const m = new THREE.InstancedMesh(geoBillet(w, h), DEUX(new THREE.MeshBasicMaterial({ map: dessinBillet() })), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), g = new THREE.Group(), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = true; m.userData.piece = 'billets' + n++; m.userData.fin = fin; m.userData.plein = true; for (let i = 0; i < N; i++) m.setColorAt(i, c.setScalar([1, .88, .95, .8][i % 4])); g.add(m); g.N = N;
  g.regle = f => { for (let i = 0; i < N; i++) { const o = f(i) || { ech: 0 }; P.set(o.x || 0, o.y || 0, o.z || 0); Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')); S.setScalar(o.ech ?? 1 ? o.ech ?? 1 : 1e-5); m.setMatrixAt(i, M.compose(P, Q, S)); } m.instanceMatrix.needsUpdate = true; return g; }; g.regle(() => ({ ech: 0 })); return g;
}
/** Une montagne de billets posée sur y = 0 : un cœur vert, des billets couchés dessus. */
export function tas({ r = 4.6, h = 4.4, N = 190, graine = 1 } = {}) {
  const g = new THREE.Group(), id = 'tas' + n++; put(g, pile(r * .93, h * .93, r * .93, graine, .1), toon(VERT.fonce), [0, 0, 0], { piece: id }); const b = billets(N, { fin: .62 }), a = rng(graine * 31); g.add(b); g.billets = b;
  const L = Array.from({ length: N }, (_, i) => { const u = Math.sqrt((i + .5) / N), t = i * 2.39996, X = Math.cos(t) * u * r, Z = Math.sin(t) * u * r, Y = h * Math.sqrt(Math.max(0, 1 - u * u)); return { x: X * (1 + .06 * a()), z: Z * (1 + .06 * a()), y: Math.max(.1, Y) + .12, ry: Math.atan2(X, Z) + (a() - .5) * 1.6, rx: -Math.PI / 2 + Math.min(1.15, Math.asin(Math.min(1, u)) * .95) + (a() - .5) * .5, rz: (a() - .5) * .8 }; });
  b.regle(i => L[i]); g.r = r; g.haut = h; return g;
}
/** Un gros sac d'argent, fermé par une corde. Posé sur y = 0. */
export function sac(font, texte = '$', { r = 1.9, coul = 0xc98a4b } = {}) {
  const g = new THREE.Group(), id = 'sac' + n++, p = lisse([[.02, 0], [.72, .02], [1.02, .38], [1.04, .85], [.82, 1.35], [.42, 1.68], [.3, 1.8]].map(([a, b]) => [a * r, b * r])), geo = new THREE.LatheGeometry(p, 48), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / r, a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + .05 * Math.max(0, y - 1) * Math.sin(a * 9) * 2 + .025 * Math.sin(a * 3 + 1); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } geo.computeVertexNormals();
  put(g, geo, toon(coul), [0, 0, 0], { piece: id }); const col = new THREE.TorusGeometry(r * .3, r * .085, 12, 30); put(g, col, toon(0xf0cf94), [0, r * 1.78, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'c' });
  const ouv = new THREE.LatheGeometry(lisse([[.28, 0], [.4, .16], [.62, .42], [.6, .46], [.3, .2]].map(([a, b]) => [a * r, b * r])), 40), Q = ouv.attributes.position; for (let i = 0; i < Q.count; i++) { const a = Math.atan2(Q.getZ(i), Q.getX(i)); Q.setY(i, Q.getY(i) + r * .07 * Math.sin(a * 5) * Q.getY(i) / r * 3); } ouv.computeVertexNormals(); put(g, ouv, DEUX(toon(coul)), [0, r * 1.8, 0], { piece: id });
  const t = mot(font, texte, { corps: Math.min(r * 1.15, r * 2.5 / Math.max(1, texte.length * .62)), teinte: 'vert', prof: .12, fin: .8 }); t.position.set(0, r * .78 - t.children[0].children[0].geometry.boundingBox?.max?.y * .5 || r * .42, r * 1.09); g.add(t); g.texte = t; g.noeud = V(0, r * 1.78, 0); return g;
}

/* ---------- le tableau de glace du compteur ---------- */
// Un bloc de glace creusé, de la neige dessus, des glaçons dessous. pieds : leur hauteur. Centré ; les chiffres se posent devant (z = g.devant).
export function tableau({ w = 14, h = 4.4, ep = 1.4, pieds = 6, graine = 4 } = {}) {
  const g = new THREE.Group(), id = 'tab' + n++, r = rng(graine), T = [0x7dbdf4, 0x8cc6fa, 0x6baaf0];
  for (const s of [-1, 1]) { put(g, rbox(1.5, pieds, 1.2, .28), toon(0x5a9be4), [s * w * .33, -h / 2 - pieds / 2 + .3, -.15], { piece: id + 'p' + s }); put(g, pile(1.7, .9, 1.4, graine + s, .1), toon(0xf8fcff), [s * w * .33, -h / 2 - pieds + .25, .1], { piece: id + 'pn' + s }); }
  const N = Math.round(w / 1.9); for (let i = 0; i < N; i++) for (const s of [-1, 1]) put(g, rbox(w / N * .985, .95, ep * (1 + .12 * r()), .2), toon(T[Math.floor(r() * 3)]), [(i + .5) / N * w - w / 2, s * (h / 2 - .45), 0], { piece: `${id}b${i}${s}` });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) put(g, rbox(.95, (h - 1.7) / 2 * .97, ep * (1 + .12 * r()), .2), toon(T[(i + (s > 0 ? 1 : 0)) % 3]), [s * (w / 2 - .45), (i - .5) * (h - 1.7) / 2, 0], { piece: `${id}c${i}${s}` });
  put(g, rbox(w - 1.4, h - 1.5, ep * .55, .1), toon(0x0f2a63), [0, 0, 0], { piece: id + 'f' });
  for (let i = 0; i < 6; i++) { const X = ((i + .5) / 6 - .5) * w * .98; put(g, pile(w / 6 * .68, .55 + .45 * r(), ep * .8, i + 3, .1), toon(0xf8fcff), [X, h / 2 - .02, 0], { piece: id + 'n' }); }
  for (let i = 0; i < 9; i++) { const X = ((i + .5) / 9 - .5) * (w - 1), L = .5 + 1.0 * r(); put(g, new THREE.ConeGeometry(.2 + L * .05, L, 12), toon(0xd6ecff), [X, -h / 2 - L / 2 + .05, ep * .3], { rot: [Math.PI, 0, 0], piece: id + 'g' + i }); }
  g.devant = ep * .55 / 2 + .12; g.larg = w; g.haut = h; return g;
}

/* ---------- un dollar de glace, cassé pile à 77 % ---------- */
export function dollarGlace(font, { w = 9.6, h = 4.9, part = .77, ep = 1.0 } = {}) {
  const X = -w / 2 + w * part, zig = [[.0, -.5], [.32, -.34], [-.3, -.17], [.34, .02], [-.26, .2], [.28, .36], [0, .5]].map(([a, b]) => [X + a, b * h]), q = .6, L = -w / 2, R = w / 2, B = -h / 2, H = h / 2;
  const gauche = () => { const s = new THREE.Shape(); s.moveTo(L + q, B); zig.forEach(p => s.lineTo(...p)); s.lineTo(L + q, H); s.quadraticCurveTo(L, H, L, H - q); s.lineTo(L, B + q); s.quadraticCurveTo(L, B, L + q, B); return s; }, droite = () => { const s = new THREE.Shape(); s.moveTo(R - q, H); [...zig].reverse().forEach(p => s.lineTo(...p)); s.lineTo(R - q, B); s.quadraticCurveTo(R, B, R, B + q); s.lineTo(R, H - q); s.quadraticCurveTo(R, H, R - q, H); return s; };
  const g = new THREE.Group(), id = 'dg' + n++, glace = toon(0x8fd0ff, 0x3f9bf0, .18), clair = toon(0xd2eeff, 0x9ad6ff, .2);
  const morceau = (forme, k, cx, textes) => { const m = new THREE.Group(), i = new THREE.Group(); m.add(i); g.add(m); i.position.x = -cx; m.position.x = cx; m.x0 = cx; const e = new THREE.ExtrudeGeometry(forme, { depth: ep, bevelEnabled: true, bevelSize: .09, bevelThickness: .1, bevelSegments: 2 }); e.translate(0, 0, -ep / 2); net(put(i, e, glace, [0, 0, 0], { piece: id + k }), 1.25); m.textes = textes.map(([s, corps, coul]) => { const t = mot(font, s, { corps, teinte: coul, prof: .1, fin: .95 }); t.position.set(cx, -corps * .36, ep / 2 + .32); i.add(t); return t; }); return [m, i]; };
  const [a, ia] = morceau(gauche(), 'g', (L + X) / 2, [['$1', 3.6, 'vert'], ['77¢', 2.7, 'jaune']]), [b, ib] = morceau(droite(), 'd', (X + R) / 2 + .02, [['23¢', .98, 'jaune']]);
  // le dessus est plus clair, avec deux grands reflets, comme un vrai glaçon
  const dalle = (parent, x0, x1, k) => { const s = put(parent, rbox(x1 - x0, h - .8, .12, .3), clair, [(x0 + x1) / 2, 0, ep / 2 + .1], { piece: id + k + 'c' }); net(s, .45); }; dalle(ia, L + .4, X - .5, 'g'); dalle(ib, X + .46, R - .3, 'd');
  for (const [x, l] of [[L + 1.1, .36], [L + 1.75, .16]]) { const m = put(ia, rbox(l, h * .62, .04, .1), plat(0xffffff), [x, .1, ep / 2 + .18], { trait: false, ombre: false }); m.rotation.z = -.32; }
  g.gauche = a; g.droite = b; g.larg = w; g.haut = h;
  /** k : 0 = entier, 1 = séparé (les morceaux s'écartent). */
  g.casse = (k, dit = k > 0) => { a.position.set(a.x0 - .7 * k, .1 * k, 0); a.rotation.z = .06 * k; b.position.set(b.x0 + 1.0 * k, -.1 * k, .2 * k); b.rotation.z = -.16 * k; a.textes[0].visible = !dit; a.textes[1].visible = dit; b.textes[0].visible = dit; return g; }; return g.casse(0);
}

/* ---------- le gâteau de billets ---------- */
export function gateau(font, { r = 2.8, part = .2, vers = -Math.PI * .36 } = {}) {
  const g = new THREE.Group(), id = 'gat' + n++, A = part * TAU, a0 = vers - A / 2, bas = .34, sect = (R, a, b) => { const s = new THREE.Shape(), N = Math.ceil((b - a) * 16); s.moveTo(0, 0); for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N; s.lineTo(Math.cos(t) * R, Math.sin(t) * R); } s.closePath(); return s; };
  const etage = (parent, a, b, R, y0, y1, mat, k, fin = .8) => { const e = new THREE.ExtrudeGeometry(sect(R, a, b), { depth: y1 - y0, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return net(put(parent, e, mat, [0, y0, 0], { piece: id + k }), fin); };
  const faire = (a, b, k) => { const m = new THREE.Group(); g.add(m); etage(m, a, b, r, bas, bas + .62, toon(VERT.moyen), k + 1); etage(m, a, b, r * .985, bas + .62, bas + .84, toon(VERT.creme), k + 2, .6); etage(m, a, b, r, bas + .84, bas + 1.46, toon(VERT.moyen), k + 3); etage(m, a, b, r * 1.03, bas + 1.46, bas + 1.78, toon(0xbdf3cb), k + 4);
    const N = Math.max(1, Math.round((b - a) / TAU * 15)); for (let i = 0; i < N; i++) { const t = a + (b - a) * (i + .5) / N; put(m, merge([ball(V(0, 0, 0), .42, 1, .62, 1, 20), ball(V(0, .26, 0), .27, 1, .7, 1, 16), ball(V(0, .46, 0), .13, 1, 1, 1, 12)]), toon(VERT.creme), [Math.cos(t) * r * .8, bas + 1.94, -Math.sin(t) * r * .8], { piece: `${id}${k}r${i}` }); } return m; };
  g.part = faire(a0, a0 + A, 'p'); g.reste = faire(a0 + A, a0 + TAU, 'r'); g.dir = V(Math.cos(vers), 0, -Math.sin(vers));
  const s = piece(font, { r: .85 }); s.position.set(-g.dir.x * .5, bas + 1.78 + .8, -g.dir.z * .5); s.rotation.x = -.12; g.reste.add(s);
  put(g, new THREE.LatheGeometry(lisse([[.02, 0], [r * .7, 0], [r * 1.12, .1], [r * 1.24, .3], [r * 1.2, .34], [r * 1.0, .26], [.02, .26]]), 60), toon(0xffffff), [0, 0, 0], { piece: id + 'a' }); const o = new THREE.TorusGeometry(r * 1.225, .07, 8, 70); o.rotateX(Math.PI / 2); net(put(g, o, or(), [0, .32, 0], { piece: id + 'o' }), .4); g.haut = bas + 1.78; return g;
}
// La pelle à gâteau : le bout pointe vers -x, le manche vers +x.
export function pelle() { const g = new THREE.Group(), id = 'pel' + n++, s = new THREE.Shape(); s.moveTo(-2.6, 0); s.quadraticCurveTo(-1.6, .62, 0, .74); s.lineTo(0, -.74); s.quadraticCurveTo(-1.6, -.62, -2.6, 0); const e = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }); e.rotateX(-Math.PI / 2); net(put(g, e, argent(), [0, 0, 0], { piece: id }), .9); net(put(g, sausage([V(-.1, .05, 0), V(.6, .5, 0), V(1.3, .62, 0)], .13, .13, 16, 10), argent(), [0, 0, 0], { piece: id }), .9); put(g, sausage([V(1.2, .62, 0), V(2.1, .74, 0), V(3.3, .72, 0)], .24, .3, 20, 14), toon(0x2b2436), [0, 0, 0], { piece: id + 'm' }); return g; }

/* ---------- le sèche-cheveux des impôts ---------- */
// L'air sort vers -x. bouche : le milieu du bout. Le nom est écrit sur le côté, face à +z.
export function secheCheveux(font, texte = 'TAXES', coul = 0xf0304a) {
  const g = new THREE.Group(), id = 'sc' + n++, axe = (pts, N = 56) => { const e = new THREE.LatheGeometry(lisse(pts), N); e.rotateZ(Math.PI / 2); return e; }, rg = toon(coul), noir = toon(0x23263a);
  put(g, axe([[.02, -2.7], [1.3, -2.6], [2.15, -1.9], [2.5, -.6], [2.45, .7], [2.05, 2.0], [1.62, 3.1], [1.55, 3.7]]), DEUX(rg), [0, 0, 0], { piece: id }); const b = put(g, axe([[1.5, 3.4], [1.86, 3.5], [1.78, 4.2], [1.6, 5.4], [1.4, 5.45], [1.42, 4.6]]), DEUX(noir), [0, 0, 0], { piece: id + 'b' }); b.userData.fin = .9;
  const an = new THREE.TorusGeometry(1.72, .14, 12, 50); an.rotateY(Math.PI / 2); net(put(g, an, orClair(), [-3.5, 0, 0], { piece: id + 'a' }), .6); g.braise = put(g, new THREE.CircleGeometry(1.44, 40), neon(0xff7a1f, 1.5), [-5.0, 0, 0], { rot: [0, -Math.PI / 2, 0], ombre: false, piece: id + 'f' });
  for (const [x, k] of [[2.05, 2.02], [2.42, 1.45]]) { const t = new THREE.TorusGeometry(k, .1, 10, 50); t.rotateY(Math.PI / 2); net(put(g, t, noir, [x, 0, 0], { piece: id + 'g' + k }), .5); } // les grilles, derrière
  const m = new THREE.Group(); m.position.set(.3, -2.0, 0); m.rotation.z = -.16; g.add(m); put(m, rbox(1.75, 5.2, 1.6, .7), rg, [0, -2.2, 0], { piece: id + 'm' }); put(m, rbox(.7, 1.5, .3, .15), noir, [-.2, -1.7, .82], { piece: id + 'i' }); net(put(m, rbox(.5, .55, .3, .12), or(), [-.2, -1.35, .98], { piece: id + 'i2' }), .6); put(m, sausage([V(0, -4.7, 0), V(.1, -5.6, .1), V(.9, -6.4, .1), V(2.4, -6.3, .2), V(4, -5.2, .2), V(6.5, -4.6, 0)], .2, .2, 40, 12), noir, [0, 0, 0], { piece: id + 'c' });
  const t = mot(font, texte, { corps: 1.62, teinte: 'blanc', prof: .14, fin: .9 }); t.position.set(-.1, -.6, 2.52); g.add(t); g.texte = t; g.bouche = V(-5.45, 0, 0); return g;
}
/** L'air chaud : des rubans qui filent de A vers B. souffle(A, B, t, force 0 à 1, largeur). */
export function vent(N = 6, couls = [0xffd23f, 0xff9a1f, 0xff6a3c]) {
  const g = new THREE.Group(), l = Array.from({ length: N }, (_, i) => net(put(g, new THREE.BufferGeometry(), neon(couls[i % couls.length], 1.12), [0, 0, 0], { ombre: false, piece: 'vent' + n++ }), .7));
  g.souffle = (A, B, t, k = 1, large = 2.6) => { const D = B.clone().sub(A), c = V(0, 1, 0).addScaledVector(D, -D.y / D.lengthSq()).normalize(); l.forEach((m, i) => { const u = (t * 1.7 + i * .618) % 1, L = .34, a = Math.max(0, u * (1 + L) - L), b = Math.min(1, u * (1 + L)); m.visible = k > .02 && b - a > .06; if (!m.visible) return; const v = ((i * .37) % 1 - .5) * large, P = Array.from({ length: 9 }, (_, j) => { const s = lerp(a, b, j / 8); return A.clone().addScaledVector(D, s).addScaledVector(c, v * (.45 + .75 * s) + .3 * Math.sin(s * 11 - t * 13 + i * 2)).add(V(0, 0, .5 * Math.sin(i * 2.4) * (.4 + s))); }); m.geometry.dispose(); m.geometry = sausage(P, .05 + .03 * k, .26 * k, 26, 10); }); }; return g;
}
const lerp = (a, b, u) => a + (b - a) * u;

/* ---------- les tampons ---------- */
// Un gros tampon à manche en bois, son mot sur le devant. Le caoutchouc est en y = 0 : on pose l'objet là où il frappe.
export function tampon(font, texte, coul = 0xe0202f) {
  const g = new THREE.Group(), id = 'tam' + n++, w = 4.6; put(g, rbox(w, .4, 2.3, .1), toon(coul), [0, .2, 0], { piece: id }); put(g, rbox(w + .3, 1.15, 2.6, .3), toon(0x2b2436), [0, .95, 0], { piece: id + 'b' }); net(put(g, rbox(w + .34, .16, 2.64, .06), or(), [0, .5, 0], { piece: id + 'l' }), .5);
  put(g, new THREE.LatheGeometry(lisse([[.95, 1.45], [.98, 1.62], [.55, 1.95], [.44, 2.6], [.72, 3.3], [1.02, 3.95], [.86, 4.6], [.35, 4.95], [.02, 5.0]]), 44), toon(0xd08a4a), [0, 0, 0], { piece: id + 'm' }); put(g, sausage([V(-.45, 3.5, .8), V(-.5, 4.1, .78)], .09, .09, 8, 8), plat(0xffe3bd), [0, 0, 0], { trait: false, ombre: false });
  const t = mot(font, texte, { corps: .98, teinte: 'blanc', prof: .1, fin: .7 }), k = Math.min(1, 4.1 / t.userData.larg); t.scale.setScalar(k); t.position.set(0, .95 - .36 * k, 1.38); g.add(t); return g;
}
// L'empreinte rouge du tampon, un peu usée. Une feuille transparente, face vers +z.
export function empreinte(texte, { w = 5, h = 2.1, coul = '#e0202f', graine = 1 } = {}) {
  const S = 1000, t = toile(S, Math.round(S * h / w), (x, W, H) => { x.strokeStyle = x.fillStyle = coul; x.lineWidth = 26; x.beginPath(); x.roundRect(30, 30, W - 60, H - 60, 60); x.stroke(); x.lineWidth = 9; x.beginPath(); x.roundRect(62, 62, W - 124, H - 124, 36); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; let c = H * .66; x.font = `400 ${c}px "Lilita One"`; const L = x.measureText(texte).width; if (L > W - 190) c *= (W - 190) / L; x.font = `400 ${c}px "Lilita One"`; x.fillText(texte, W / 2, H / 2 + c * .05); x.globalCompositeOperation = 'destination-out'; const r = rng(graine * 7 + 1); for (let i = 0; i < 260; i++) { x.globalAlpha = .55 + .45 * r(); x.beginPath(); x.arc(r() * W, r() * H, 2 + 7 * r() ** 3, 0, 7); x.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide })); m.userData.sansTrait = true; m.renderOrder = 4; return m;
}

/* ---------- la feuille à remplir, la loupe, la coche ---------- */
export function formulaire({ w = 6.4, h = 8.2 } = {}) {
  const g = new THREE.Group(), id = 'form' + n++, t = toile(720, Math.round(720 * h / w), (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f6fd6'; x.fillRect(0, 0, W, 170); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 92px "Lilita One"'; x.fillText('GOLD RECORD', W / 2, 62); x.font = '400 56px "Lilita One"'; x.fillText('REQUEST FORM', W / 2, 130); x.textAlign = 'left'; x.fillStyle = '#0a0d14'; x.font = '400 46px "Lilita One"'; [['ARTIST:', 'LIL PUDDLE'], ['SONG:', '1'], ['STREAMS:', '75,000,000']].forEach(([a, b], i) => { const Y = 250 + i * 96; x.fillStyle = '#5b6680'; x.fillText(a, 54, Y); x.fillStyle = '#0a0d14'; x.fillText(b, 290, Y); x.fillStyle = '#b8c8de'; x.fillRect(280, Y + 32, W - 340, 6); }); x.fillStyle = '#d7e3f2'; for (let i = 0; i < 4; i++) x.fillRect(54, H - 330 + i * 62, W - 108 - (i % 2) * 150, 20); });
  net(put(g, rbox(w + .06, h + .06, .16, .07), plat(0xffffff), [0, 0, -.09], { piece: id }), 1.2); const f = feuille(w, h, .16, t); f.userData.piece = id; net(f, 1.2); g.add(f); g.larg = w; g.haut = h; return g;
}
export function loupe({ r = 1.9 } = {}) {
  const g = new THREE.Group(), id = 'lou' + n++; net(put(g, new THREE.TorusGeometry(r, r * .13, 16, 60), or(), [0, 0, 0], { piece: id }), .9); const v = put(g, new THREE.CircleGeometry(r * .93, 48), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: .3, depthWrite: false }), [0, 0, -.02], { trait: false, ombre: false }); v.renderOrder = 6;
  for (const [a, b, q] of [[2.0, 2.75, .74], [1.72, 1.86, .74]]) { const arc = Array.from({ length: 9 }, (_, i) => { const t = a + (b - a) * i / 8; return V(Math.cos(t) * r * q, Math.sin(t) * r * q, .05); }); put(g, sausage(arc, r * .05, r * .05, 20, 8), plat(0xffffff), [0, 0, 0], { trait: false, ombre: false }); }
  const m = new THREE.Group(); m.rotation.z = -Math.PI * .75; g.add(m); net(put(m, cyl(r * .1, r * .1, r * .4, 20), or(), [0, r * 1.25, 0], { piece: id + 'v' }), .7); put(m, sausage([V(0, r * 1.4, 0), V(0, r * 2.4, 0)], r * .17, r * .2, 10, 18), toon(0x2b2436), [0, 0, 0], { piece: id + 'm' }); g.r = r; return g;
}
export function coche(r = 1, coul = 0x2fc76a) { const s = new THREE.Shape([[-1, .05], [-.62, .42], [-.2, 0], [.68, .98], [1.05, .6], [-.2, -.78]].map(([a, b]) => new THREE.Vector2(a * r, b * r))), e = new THREE.ExtrudeGeometry(s, { depth: .3 * r, bevelEnabled: true, bevelSize: .07 * r, bevelThickness: .07 * r, bevelSegments: 2 }), g = new THREE.Group(); net(put(g, e, toon(coul, coul, .2), [0, 0, 0], { piece: 'coche' + n++ }), 1.1); return g; }

/* ---------- le tiroir-caisse ---------- */
// Il sort vers +z : sort(k), k de 0 (fermé, la face en z = 0) à 1 (grand ouvert).
export function tiroir(font, { w = 6.6, h = 1.9, d = 4.4, texte = 'PAY' } = {}) {
  const g = new THREE.Group(), id = 'tir' + n++, m = new THREE.Group(), acier = toon(0x3d4a75), noir = toon(0x1a2140); g.add(m);
  put(m, rbox(w - .3, .25, d, .08), noir, [0, -h / 2 + .2, -d / 2], { piece: id + 'f' }); for (const s of [-1, 1]) put(m, rbox(.28, h * .72, d, .08), acier, [s * (w / 2 - .28), -.12, -d / 2], { piece: id + 'c' + s }); put(m, rbox(w - .4, h * .72, .25, .08), acier, [0, -.12, -d + .15], { piece: id + 'd' }); for (const x of [-1, 0, 1]) put(m, rbox(.14, h * .5, d - .4, .05), acier, [x * w * .24, -.2, -d / 2], { piece: id + 's' + x });
  put(m, rbox(w + .3, h + .25, .5, .22), toon(0x2a4f9e), [0, 0, 0], { piece: id + 'a' }); net(put(m, rbox(w - .25, h - .3, .12, .1), or(), [0, 0, .26], { piece: id + 'l' }), .5); put(m, rbox(w - .5, h - .55, .12, .08), toon(0x173a86), [0, 0, .32], { piece: id + 'l2' });
  const t = mot(font, texte, { corps: 1.35, teinte: 'jaune', prof: .1, fin: .85 }); t.position.set(0, -.48, .5); m.add(t); g.texte = t; const a = rng(8); g.pieces = []; for (let i = 0; i < 14; i++) { const p = net(put(m, cyl(.42, .42, .15, 28), i % 2 ? or() : orClair(), [(i % 4 - 1.5) * w * .23 + (a() - .5) * .3, -.35 + .16 * Math.floor(i / 4) + .1 * a(), -.7 - a() * (d - 1.6)], { piece: id + 'p' + i }), .6); p.rotation.set((a() - .5) * .7, 0, (a() - .5) * .7); g.pieces.push(p); }
  g.sort = k => { m.position.z = d * .86 * k; return g; }; g.larg = w; return g.sort(0);
}

/* ---------- le gros bouton « play » ---------- */
export function boutonPlay({ r = 2.4 } = {}) {
  const g = new THREE.Group(), id = 'play' + n++, tour = pts => { const e = new THREE.LatheGeometry(lisse(pts), 72); e.rotateX(Math.PI / 2); return e; }; put(g, tour([[.02, -.5], [r * 1.1, -.5], [r * 1.2, -.3], [r * 1.2, .1], [r * 1.12, .32], [r * 1.02, .34]]), DEUX(toon(0x23263a)), [0, 0, 0], { piece: id }); const an = new THREE.TorusGeometry(r * 1.1, r * .035, 10, 70); net(put(g, an, or(), [0, 0, .36], { piece: id + 'o' }), .5);
  const m = new THREE.Group(); g.add(m); net(put(m, tour([[r * 1.0, -.2], [r * 1.0, .55], [r * .92, .84], [r * .6, .98], [.02, 1.02]]), toon(0xff3b4a, 0xff3b4a, .22), [0, 0, 0], { piece: id + 'r' }), 1.2); { const e = Array.from({ length: 10 }, (_, i) => { const t = 1.9 + i / 9 * .75; return V(Math.cos(t) * r * .8, Math.sin(t) * r * .8, .93); }); put(m, sausage(e, r * .035, r * .035, 20, 8), plat(0xffd5d8), [0, 0, 0], { trait: false, ombre: false }); }
  const s = new THREE.Shape(), q = r * .5, c = [[-q * .72, q], [q * 1.08, 0], [-q * .72, -q]], arr = .2; c.forEach((p, i) => { const a = c[(i + 2) % 3], b = c[(i + 1) % 3], A = [p[0] + (a[0] - p[0]) * arr, p[1] + (a[1] - p[1]) * arr], B = [p[0] + (b[0] - p[0]) * arr, p[1] + (b[1] - p[1]) * arr]; i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(...p, ...B); }); const e = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 12 }); net(put(m, e, toon(0xffffff), [0, 0, .98], { piece: id + 't' }), 1.1);
  g.presse = k => { m.position.z = -.62 * k; return g; }; g.r = r; return g;
}

/* ---------- la facture qui se déroule ---------- */
// Elle part de (0, 0, 0), pend jusqu'au sol (hauteur H), puis file vers +z. deroule(L, H, t) : L = longueur déroulée.
export function facture({ w = 3.7, total = 22, lignes = ['FORM', 'STREAM CHECK', 'FRAME'] } = {}) {
  const g = new THREE.Group(), id = 'fac' + n++, PX = 150, W = Math.round(w * PX), T = toile(W, Math.round(total * PX * .62), (x, W, H) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; x.fillStyle = '#e0202f'; x.fillRect(0, 0, W, 150); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '400 128px "Lilita One"'; x.fillText('BILL', W / 2, 82); let Y = 225; x.font = '400 42px "Lilita One"';
    for (let k = 0; Y < H - 40; k++) { const s = lignes[k % lignes.length]; if (k && k % lignes.length === 0) { x.fillStyle = '#e0202f'; x.textAlign = 'center'; x.font = '400 88px "Lilita One"'; x.fillText('YOU PAY', W / 2, Y + 20); x.font = '400 42px "Lilita One"'; Y += 130; } x.fillStyle = '#0a0d14'; x.textAlign = 'left'; x.fillText(s, 34, Y); x.textAlign = 'right'; x.fillStyle = '#e0202f'; x.fillText('$$$', W - 34, Y); x.fillStyle = '#c3d2e6'; x.fillRect(34, Y + 40, W - 68, 5); Y += 96; } });
  const N = 90, geo = new THREE.PlaneGeometry(1, 1, 1, N), m = net(put(g, geo, DEUX(new THREE.MeshBasicMaterial({ map: T })), [0, 0, 0], { piece: id }), 1.2), rou = put(g, cyl(1, 1, w * 1.0, 40), toon(0xf2f6fb), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'r' }); m.frustumCulled = false; const R = .9;
  g.deroule = (L, H, t = 0) => { const P = geo.attributes.position, U = geo.attributes.uv, q = Math.PI / 2 * R, d = H - R, rr = Math.sqrt(Math.max(0, total - L) * .055 / Math.PI + .05), pt = s => s < d ? [-s, .16 * Math.sin(s * 1.1 - t * 5) * Math.min(1, s / 2) * Math.max(0, 1 - s / d)] : s < d + q ? [-d - R * Math.sin((s - d) / R), R * (1 - Math.cos((s - d) / R))] : [-H + .05, R + s - d - q];
    for (let i = 0; i <= N; i++) { const s = L * i / N, [y, z] = pt(s); for (let j = 0; j < 2; j++) { const k = i * 2 + j; P.setXYZ(k, (j - .5) * w, y, z); U.setXY(k, j, 1 - s / total); } } P.needsUpdate = U.needsUpdate = true; geo.computeVertexNormals(); const [y, z] = pt(L), sol = L > d + q; rou.position.set(0, sol ? -H + rr : y, z + (sol ? 0 : rr * .9)); rou.scale.set(rr, 1, rr); rou.rotation.set(L / rr * .5, 0, Math.PI / 2); rou.visible = L < total - .2; return g; };
  g.larg = w; return g.deroule(4, 6);
}

/* ---------- le nuage de rêve ---------- */
export function nuage({ r = 3 } = {}) { const g = new THREE.Group(), id = 'nua' + n++; net(put(g, merge([[0, 0, 1], [-.72, -.1, .74], [.74, -.06, .76], [-.36, .46, .7], [.4, .44, .72], [-.34, -.46, .62], [.36, -.46, .64], [-1.12, .08, .44], [1.14, .06, .44]].map(([x, y, k]) => ball(V(x * r, y * r, 0), k * r * .62, 1, 1, .34, 28))), toon(0xffffff, 0xcfe6ff, .16), [0, 0, 0], { piece: id }), 1.2); g.r = r; return g; }
