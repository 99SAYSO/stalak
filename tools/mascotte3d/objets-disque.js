// Les objets de la vidéo « How much does a gold record pay? », en code : le disque d'or en chocolat (entier ou croqué, creux dedans),
// sa plaque au mur, ses miettes. Comme partout ici : aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, put, rbox, cyl } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, or, orClair, argent, net } from './objets.js';

const TAU = Math.PI * 2, CHOCO = { clair: 0xa9683a, moyen: 0x7d4424, fonce: 0x5c2f18 }, plat = c => new THREE.MeshBasicMaterial({ color: c }); let n = 0;

/* ---------- le disque d'or en chocolat ---------- */
// Une bouchée = des coups de dents en arc de cercle, à cheval sur le bord. a : où sur le disque ; k : sa taille.
const dents = (R, { a, k = .86 }, plus = 0) => { const M = [Math.cos(a) * R * 1.04, Math.sin(a) * R * 1.04], q = R * .4 * k, l = [[...M, q + plus]]; for (const d of [-1.15, -.58, 0, .58, 1.15]) l.push([M[0] + Math.cos(a + Math.PI + d) * q, M[1] + Math.sin(a + Math.PI + d) * q, R * .145 * k + plus]); return l; };
// Le bord du disque vu de son centre, une fois les bouchées enlevées.
const bord = (R, cercles) => a => { const c = Math.cos(a), s = Math.sin(a); let r = R; for (const [x, y, q] of cercles) { const b = x * c + y * s, d = q * q - (x * x + y * y - b * b); if (d > 0 && b > 0) r = Math.min(r, Math.max(R * .05, b - Math.sqrt(d))); } return r; };
const forme = (f, N = 540) => { const s = new THREE.Shape(); for (let i = 0; i < N; i++) { const a = i / N * TAU, r = f(a); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
const plaquee = (f, z0, z1, N) => { const g = new THREE.ExtrudeGeometry(forme(f, N), { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); return g; };
// Les morceaux de cercle de rayon q encore entiers : [[début, fin], …] en angles.
function arcs(q, f, marge, N = 360) { const ok = i => f(i / N * TAU) > q + marge, l = []; let d = null; const k0 = Array.from({ length: N }, (_, i) => i).find(i => !ok(i)); if (k0 == null) return [[0, TAU]]; for (let j = 0; j <= N; j++) { const i = k0 + j; if (ok(i % N) && j < N) d ??= i; else if (d != null) { l.push([d / N * TAU, (i - 1) / N * TAU]); d = null; } } return l; }
const arcTube = (q, [a, b], r, z) => { const m = Math.max(6, Math.ceil((b - a) * 16)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: m + 1 }, (_, i) => V(Math.cos(a + (b - a) * i / m) * q, Math.sin(a + (b - a) * i / m) * q, z))), m * 2, r, 6); return g; };
// La tranche arrondie, seulement là où le disque est entier.
function tranche(R, e, f) { const pr = [[.965, -.5], [1.0, -.36], [1.012, 0], [1.0, .36], [.965, .5]], P = [], I = []; for (const [a, b] of arcs(R * .98, f, 0)) { const m = Math.ceil((b - a) * 40), o = P.length / 3; for (let i = 0; i <= m; i++) for (const [k, z] of pr) { const t = a + (b - a) * i / m; P.push(Math.cos(t) * R * k, Math.sin(t) * R * k, z * e); } for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) { const p = o + i * 5 + j; I.push(p, p + 5, p + 1, p + 1, p + 5, p + 6); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** Face vers +z, centré. r : rayon ; bouchees : [{ a, k }, …] ; ep : épaisseur ; texte : écrit sur l'étiquette du milieu (2 mots). */
export function disqueOr(font, { r = 2.4, bouchees = [], ep = .26, texte = ['GOLD', 'RECORD'], coul = 0x8a4dff, metal = or, sillon = 0xc97a00, reflet = 0xfff0a8 } = {}) {
  const g = new THREE.Group(), id = 'do' + n++, e = r * ep, t = e * .24, mords = plus => bouchees.flatMap(b => dents(r, b, plus)), dech = a => r * (.02 + .03 * Math.abs(Math.sin(a * 17)));
  const fc = bord(r * .97, mords(0)), fd = bord(r * .97, mords(-r * .13)), brut = bord(r * .985, mords(r * .085)), ff = a => { const q = brut(a); return q < r * .98 ? q - dech(a) : q; }, choc = toon(CHOCO.clair), feuille = metal().clone(); feuille.side = THREE.DoubleSide;
  const P = (geo, mat, piece, fin = 1, plein = true) => { const m = put(g, geo, mat, [0, 0, 0], { piece: id + piece }); m.userData.fin = fin; if (plein) m.userData.plein = true; return m; }, L = (geo, mat) => put(g, geo, mat, [0, 0, 0], { trait: false, ombre: false });
  // la coque arrière (moins croquée : on voit l'intérieur vide), la coque avant, la feuille d'or par-dessus
  P(plaquee(fd, -e / 2, -e / 2 + t), toon(CHOCO.fonce), 'arr', .8, false); P(plaquee(fd, -e / 2 - .02 * r, -e / 2), feuille, 'feuilleD', 1);
  P(plaquee(fc, e / 2 - t * 1.5, e / 2), choc, 'av', .6, false); P(plaquee(ff, e / 2, e / 2 + .02 * r), feuille, 'feuille', 1); P(tranche(r, e, a => Math.min(ff(a), fd(a)) < r * .96 ? 0 : r), feuille, 'feuille', 1);
  const z = e / 2 + .024 * r; for (const q of [.95, .86, .77, .68, .59, .5]) for (const A of arcs(r * q, ff, r * .035)) L(arcTube(r * q, A, r * (q > .9 ? .013 : .0075), z), plat(sillon));
  for (const a0 of [.62, .62 + Math.PI]) { const N = 14, s = new THREE.Shape(), R1 = a => Math.max(r * .47, Math.min(r * .925, ff(a) - r * .05)); for (let i = 0; i <= N; i++) { const a = a0 + .34 * i / N; i ? s.lineTo(Math.cos(a) * R1(a), Math.sin(a) * R1(a)) : s.moveTo(Math.cos(a) * R1(a), Math.sin(a) * R1(a)); } for (let i = N; i >= 0; i--) { const a = a0 + .34 * i / N; s.lineTo(Math.cos(a) * r * .46, Math.sin(a) * r * .46); } const q = new THREE.ShapeGeometry(s); q.translate(0, 0, z + .016 * r); L(q, plat(reflet)); }
  // l'étiquette du milieu, avec son trou
  const et = P(cyl(r * .4, r * .4, r * .05, 60), toon(coul, coul, .25), 'etiq', .8); et.rotation.x = Math.PI / 2; et.position.z = z; const zt = z + r * .03; L(new THREE.RingGeometry(r * .345, r * .365, 60).translate(0, 0, zt), plat(0xffffff)); const tr = P(new THREE.CircleGeometry(r * .055, 30).translate(0, 0, zt + .002), plat(0x0a0d14), 'trou', .4); tr.castShadow = false;
  texte.forEach((s, i) => { const m = mot(font, s, { corps: r * .17, teinte: 'jaune', prof: .08, fin: .42 }), k = Math.min(1, r * .56 / m.userData.larg); m.scale.setScalar(k); m.position.set(0, (i ? -.115 - .17 * .72 * k : .115) * r, zt + r * .02); g.add(m); });
  // les lambeaux de papier doré autour de la bouchée, argentés dedans
  bouchees.forEach((b, i) => { for (let j = 0; j < 4; j++) { const a = b.a + (j - 1.5) * .24 * (b.k ?? 1), q = ff(a); if (q > r * .97) continue; const h = r * (.15 + .04 * ((j * 7) % 3)), l = r * .11, s = new THREE.Shape([[-l, 0], [l, 0], [l * .3, h], [-l * .2, h * .92]].map(p => new THREE.Vector2(...p))), geo = new THREE.ExtrudeGeometry(s, { depth: .012 * r, bevelEnabled: false }), p = P(geo, argent(), `lam${i}-${j}`, .7), w = new THREE.Group(); g.remove(p); w.add(p); g.add(w); p.rotation.x = 1.85 + .3 * (j % 2); w.position.set(Math.cos(a) * q, Math.sin(a) * q, e / 2 + .02 * r); w.rotation.z = a - Math.PI / 2 + (j % 2 ? .12 : -.1); } });
  g.r = r; g.ep = e; return g;
}
// Des miettes de chocolat et de papier doré.
export function miette(i) { const g = new THREE.Group(), h = rng(i * 17 + 3), q = .13 + .16 * h(), geo = new THREE.DodecahedronGeometry(q, 0), P = geo.attributes.position; for (let j = 0; j < P.count; j++) P.setXYZ(j, P.getX(j) * (1 + .3 * Math.sin(P.getY(j) * 19 + i)), P.getY(j), P.getZ(j) * .7); geo.computeVertexNormals(); net(put(g, geo, i % 4 === 3 ? or() : toon([CHOCO.moyen, CHOCO.fonce, CHOCO.clair][i % 3]), [0, 0, 0], { piece: 'mi' + n++ }), .6); return g; }

/* ---------- la plaque au mur : le disque sous verre, dans son cadre ---------- */
export function plaque(font, { nom = 'LIL PUDDLE', lignes = ['75,000,000 STREAMS'], w = 7.2, h = 8.6, disque = {} } = {}) {
  const g = new THREE.Group(), id = 'pl' + n++, P = (geo, mat, [x, y, z], piece, fin = 1) => { const m = put(g, geo, mat, [x, y, z], { piece: id + piece }); m.userData.fin = fin; return m; };
  P(rbox(w, h, .55, .16), toon(0x1d2030), [0, 0, 0], 'cadre', 1.2); P(rbox(w - .8, h - .8, .2, .08), or(), [0, 0, .22], 'filet', .6); P(rbox(w - 1.05, h - 1.05, .2, .06), toon(0x2a4f9e), [0, 0, .27], 'fond', .5);
  const d = disqueOr(font, { r: w * .355, ...disque }); d.position.set(0, h * .1, .75); g.add(d); g.disque = d;
  P(rbox(w * .72, h * .185, .16, .08), or(), [0, -h * .355, .42], 'carton', .7); const ecrit = (s, corps, y, teinte = 'encre') => { const m = mot(font, s, { corps, teinte, prof: .05, fin: .12 }), k = Math.min(1, w * .64 / m.userData.larg); m.scale.setScalar(k); m.position.set(0, y, .54); g.add(m); return m; };
  ecrit(nom, h * .068, -h * .345); lignes.forEach((s, i) => ecrit(s, h * .042, -h * .418 - i * h * .05)); g.larg = w; g.haut = h; return g;
}
