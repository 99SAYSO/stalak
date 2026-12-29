// Les objets des vidéos « questions rap », en code : lettres en relief, or (chaîne, dollar, couronne, montre, pièces),
// étiquette, chèque, disque, bonshommes de neige. Comme pour les décors : aucun hasard, aucune horloge.
// userData.fin : épaisseur du trait ; userData.plein : le trait reste dehors, la pièce garde toute sa couleur.
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { V, rng, toon, neon, put, rbox, cyl, lamp } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';

const C = c => new THREE.Color(c), net = (m, fin = 1) => { m.userData.plein = true; m.userData.fin = fin; return m; };
const doux = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let n = 0;

/* ---------- les matières qui brillent : une boule peinte, lue selon l'angle ---------- */
const boules = {};
function boulePeinte(nom, dessin) {
  if (boules[nom]) return boules[nom];
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.filter = 'blur(1.6px)'; dessin(x, S);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return boules[nom] = new THREE.MeshMatcapMaterial({ matcap: t });
}
const metal = (nom, [bord, ombre, moyen, clair, eclat, retour]) => boulePeinte(nom, (x, S) => {
  const r = S / 2, disque = (X, Y, q, col) => { x.fillStyle = col; x.beginPath(); x.arc(r + X * r, r + Y * r, q * r, 0, 7); x.fill(); };
  x.fillStyle = bord; x.fillRect(0, 0, S, S); disque(0, 0, .97, ombre); disque(-.1, -.16, .84, moyen); disque(-.2, -.3, .56, clair);
  x.strokeStyle = retour; x.lineWidth = r * .1; x.beginPath(); x.arc(r, r, r * .84, .35, 1.35); x.stroke();
  x.fillStyle = eclat; x.beginPath(); x.ellipse(r * .68, r * .5, r * .27, r * .15, -.62, 0, 7); x.fill(); disque(-.02, -.68, .055, eclat);
});
export const or = () => metal('or', ['#c96a00', '#ee9500', '#ffb81c', '#ffd53f', '#fffbe0', '#ffc94d']);
export const orClair = () => metal('orclair', ['#e79a00', '#ffc233', '#ffdc5e', '#fff0a0', '#ffffff', '#ffe27a']);
export const argent = () => metal('argent', ['#5d7fb8', '#8fb3e0', '#bcd9f6', '#e4f3ff', '#ffffff', '#cfe8ff']);
export const rouge = () => metal('rouge', ['#8e0f1f', '#c81d31', '#f03a4c', '#ff6a78', '#ffe1e4', '#ff7a86']);

/* ---------- les lettres : gros relief, biseau clair en haut, tranche foncée, neige posée dessus ---------- */
export const police = async url => new Font(await (await fetch(url)).json());
// Une couleur de mot = [haut de la face, bas de la face, biseau clair, biseau foncé, tranche]
export const TEINTES = {
  blanc: ['#ffffff', '#dbeeff', '#ffffff', '#9cc8f6', '#1f6fd6'],
  jaune: ['#ffe45c', '#ffb917', '#fff7bd', '#f08a00', '#d06a00'],
  bleu: ['#5fb0ff', '#1f6fd6', '#bfe2ff', '#0e3f8f', '#0b2f70'],
  rouge: ['#ff6b74', '#e0202f', '#ffc0c2', '#a30d1f', '#7d0918'],
  vert: ['#8af0a8', '#24b85a', '#e0ffe8', '#0f7d3c', '#0a5c2c'],
  encre: ['#2a3040', '#12151f', '#5b6680', '#05070c', '#05070c'],
};
const lettreMat = new THREE.MeshBasicMaterial({ vertexColors: true });
function peint(geo, [haut, bas, clair, fonce, cote], h, k = 1) {
  const P = geo.attributes.position, N = geo.attributes.normal, col = new Float32Array(P.count * 3), c = C(0), [H, B, L, F, T] = [haut, bas, clair, fonce, cote].map(C);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i) / h, nz = N.getZ(i), ny = N.getY(i), nx = N.getX(i); c.copy(B).lerp(H, y);
    if (nz < .15) c.copy(T).multiplyScalar(.86 + .3 * Math.max(0, ny)); else if (nz < .97) { const l = ny * .8 - nx * .45; c.lerp(l > 0 ? L : F, Math.min(1, Math.abs(l) * 1.7)); }
    c.multiplyScalar(k).toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
// Le contour d'une lettre, allégé (points inutiles enlevés) puis décalé d'un cheveu : le découpage en triangles se trompe
// quand des points sont parfaitement alignés, ou quand un petit arrondi est rétréci.
function allege(l, tol) {
  const p = l.filter((q, i) => { const r = l[(i + 1) % l.length]; return Math.hypot(q.x - r.x, q.y - r.y) > 1e-7; }), N = p.length, garde = new Uint8Array(N);
  let a = 0, b = 0; p.forEach((q, i) => { if (q.x < p[a].x) a = i; if (q.x > p[b].x) b = i; });
  const coupe = (i, j) => { let m = tol, k = -1; const A = p[i % N], B = p[j % N], L = Math.hypot(B.x - A.x, B.y - A.y) || 1e-9; for (let q = i + 1; q < j; q++) { const P = p[q % N], d = Math.abs((B.x - A.x) * (A.y - P.y) - (A.x - P.x) * (B.y - A.y)) / L; if (d > m) { m = d; k = q; } } if (k >= 0) { garde[k % N] = 1; coupe(i, k); coupe(k, j); } };
  garde[a] = garde[b] = 1; coupe(a, b < a ? b + N : b); coupe(b, a < b ? a + N : a); return p.filter((_, i) => garde[i]);
}
function contour(s, corps) { let i = 0; const f = l => allege(l, corps * .0012).map(q => { i++; return new THREE.Vector2(q.x + corps * 2e-5 * Math.sin(i * 12.9898), q.y + corps * 2e-5 * Math.sin(i * 78.233)); }), o = new THREE.Shape(f(s.getPoints(12))); for (const h of s.holes) o.holes.push(new THREE.Path(f(h.getPoints(12)))); return o; }
// Un mot = un groupe, une lettre = une pièce. corps : hauteur du corps des lettres. Le groupe est centré en x, posé sur y = 0.
// Sa règle du 29/12 : le trait noir des écritures est bien plus fin que celui des personnages, pour rester ultra lisible.
// Il est compté en part de la hauteur des lettres (voir encre.js) : le même à toutes les tailles et à toutes les distances.
export const TRAIT_MOTS = .055;
export function mot(font, texte, { corps = 2, teinte = 'blanc', prof = .26, neige = false, graine = 1, fin = 1.35, serre = .02 } = {}) {
  const g = new THREE.Group(), k = corps / font.data.resolution, r = rng(graine * 97 + texte.length), t = Array.isArray(teinte) ? teinte : TEINTES[teinte]; let X = 0; g.lettres = [];
  for (const c of texte) {
    const G = font.data.glyphs[c]; if (c === ' ') { X += corps * .24; continue; }
    const l = new THREE.Group(), w = G.ha * k, formes = font.generateShapes(c, corps), id = 'lettre' + n++;
    const geo = new THREE.ExtrudeGeometry(formes.map(s => contour(s, corps)), { depth: prof * corps, bevelEnabled: true, bevelSize: .027 * corps, bevelThickness: .034 * corps, bevelSegments: 1 });
    geo.translate(-w / 2, 0, -prof * corps); net(put(l, peint(geo, t, corps), lettreMat, [0, 0, 0], { piece: id }), fin).userData.mot = corps * TRAIT_MOTS;
    if (neige) for (const s of formes) for (const run of dessus(s.getPoints(14), corps)) { const q = calotte(run.map(([x, y]) => [x - w / 2, y]), corps, r, prof); if (q) net(put(l, q, lettreMat, [0, 0, 0], { piece: id }), fin).userData.mot = corps * TRAIT_MOTS; }
    l.position.x = X + w / 2; l.userData.w = w; g.add(l); g.lettres.push(l); X += w + corps * serre;
  }
  g.children.forEach(l => { l.position.x -= X / 2; }); g.userData.larg = X; return g;
}
// Les bords du dessus d'une lettre : suites de points dont le côté regarde vers le haut.
function dessus(pts, corps) {
  const P = pts.map(p => [p.x, p.y]), N = P.length, aire = P.reduce((a, [x, y], i) => a + x * P[(i + 1) % N][1] - P[(i + 1) % N][0] * y, 0), S = aire > 0 ? 1 : -1, runs = []; let cur = null;
  const haut = Math.max(...P.map(p => p[1])), fin = () => { if (cur && Math.abs(cur.at(-1)[0] - cur[0][0]) > corps * .12) runs.push(cur); cur = null; };
  const d0 = P.reduce((b, p, i) => p[1] < P[b][1] ? i : b, 0); // on part d'un point du bas, pour ne pas couper une suite en deux
  for (let j = 0; j < N; j++) { const a = P[(d0 + j) % N], b = P[(d0 + j + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1e-6) continue; const ny = -S * dx / L; if (ny > .5 && (a[1] + b[1]) / 2 > haut - corps * .3) { cur ??= [a]; cur.push(b); } else fin(); }
  fin(); return runs;
}
// La neige posée sur un bord : un paquet bombé au-dessus, des coulures arrondies de longueurs différentes en dessous.
function calotte(run, corps, r, prof) {
  if (run[0][0] > run.at(-1)[0]) run = run.slice().reverse();
  const x0 = run[0][0] - corps * .035, x1 = run.at(-1)[0] + corps * .035, L = x1 - x0; if (L < corps * .14) return null;
  const Y = x => { const q = Math.min(run.at(-1)[0], Math.max(run[0][0], x)); for (let i = 1; i < run.length; i++) if (q <= run[i][0] + 1e-9) { const [a, b] = [run[i - 1], run[i]], d = b[0] - a[0]; return d < 1e-9 ? b[1] : a[1] + (b[1] - a[1]) * (q - a[0]) / d; } return run.at(-1)[1]; };
  const G = Math.max(1, Math.round(L / corps * 5.2)), g = Array.from({ length: G }, (_, i) => ({ x: x0 + L * (i + .5) / G, w: L / G * .5, h: corps * (i % 2 ? .05 + .04 * r() : .12 + .13 * r()) }));
  const M = 44, haut = [], bas = [];
  for (let i = 0; i <= M; i++) { const u = i / M, x = x0 + L * u, b = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 6)); haut.push([x, Y(x) + corps * (.012 + .075 * b * (1 + .16 * Math.sin(u * L / corps * 11 + G)))]); let d = .02 * corps; for (const q of g) { const s = (x - q.x) / q.w; if (Math.abs(s) < 1) d = Math.max(d, q.h * Math.sqrt(1 - s * s)); } bas.push([x, Y(x) - d * Math.min(1, b * 1.4)]); }
  const s = new THREE.Shape([...haut, ...bas.reverse()].map(([x, y]) => new THREE.Vector2(x, y))), e = corps * .03;
  const geo = new THREE.ExtrudeGeometry(s, { depth: prof * corps, bevelEnabled: true, bevelSize: e * .5, bevelOffset: -e * .2, bevelThickness: e, bevelSegments: 2 }); geo.translate(0, 0, -prof * corps + corps * .02);
  const P = geo.attributes.position, N = geo.attributes.normal, col = new Float32Array(P.count * 3), A = C('#ffffff'), B = C('#bcdcfb'), c = C(0); for (let i = 0; i < P.count; i++) { const ny = N.getY(i), nz = N.getZ(i); c.copy(A).lerp(B, nz > .97 ? doux(.0, .16 * corps, Y(P.getX(i)) - P.getY(i)) * .55 : doux(.1, -.7, ny)); c.toArray(col, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}

/* ---------- la chaîne en or ---------- */
// Des maillons qui suivent n'importe quelle courbe. suit(points, face) : face = vers où regarde le plat de la chaîne.
export function chaine({ maillons = 24, gros = .2, long = .43, etire = 1.3, mat = or() } = {}) {
  const g = new THREE.Group(), geo = new THREE.TorusGeometry(long, gros, 16, 34), id = 'ch' + n++; geo.scale(etire, 1, 1); geo.computeVertexNormals(); g.maillons = [];
  for (let i = 0; i < maillons; i++) { const l = new THREE.Group(), m = net(put(l, geo, mat, [0, 0, 0], { piece: `${id}-${i}` }), .8); m.rotation.x = i % 2 ? .72 : -.72; g.add(l); g.maillons.push(l); }
  const M = new THREE.Matrix4(), X = V(), Y = V(), Z = V();
  // nb : combien de maillons servent (les autres sont cachés), pour garder la même maille quand la courbe change de longueur
  g.suit = (courbe, face = V(0, .12, 1), a = 0, b = 1, nb = Math.min(g.maillons.length, Math.max(2, Math.round(courbe.getLength() * (b - a) / g.pas)))) => {
    g.nb = nb; g.maillons.forEach((l, i) => { l.visible = i < nb; if (i >= nb) return; const u = a + (b - a) * (i + .5) / nb; courbe.getPointAt(u, l.position); courbe.getTangentAt(u, X); Z.copy(typeof face === 'function' ? face(l.position, u) : face); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); l.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); l.scale.setScalar(1); });
  };
  g.pas = (long * etire * 2 - gros * 2) * .93; // longueur prise par un maillon
  return g;
}
// Le médaillon : une grosse pièce épaisse avec le dollar en relief. Accroché par le haut (y = 0).
export function medaillon(font, { r = 1.25, signe = '$', mat = or() } = {}) {
  const g = new THREE.Group(), id = 'med' + n++; net(put(g, new THREE.TorusGeometry(r * .2, r * .085, 12, 26), mat, [0, -r * .1, 0], { rot: [0, Math.PI / 2 - .5, 0], piece: id + 'a' }), .8);
  const d = piece(font, { r, signe, mat }); d.position.y = -r * 1.22; g.add(d); g.disque = d; return g;
}
// Une pièce d'or, face vers +z. dos : le dollar est aussi gravé derrière (pièces qui tournent).
export function piece(font, { r = 1, signe = '$', mat = or(), ep = .3, dos } = {}) {
  const g = new THREE.Group(), id = 'pi' + n++, e = r * ep, pr = [[0, -e / 2], [r * .93, -e / 2], [r, -e * .3], [r, e * .3], [r * .93, e / 2], [r * .8, e / 2], [r * .76, e * .32], [0, e * .32]].map(([a, b]) => new THREE.Vector2(a, b)), geo = new THREE.LatheGeometry(pr, 56).toNonIndexed(); geo.computeVertexNormals(); geo.rotateX(Math.PI / 2);
  net(put(g, geo, mat, [0, 0, 0], { piece: id }), 1.15);
  net(put(g, new THREE.TorusGeometry(r * .765, r * .028, 8, 60), new THREE.MeshBasicMaterial({ color: 0xc96a00 }), [0, 0, e * .36], { piece: id }), 1.15);
  if (signe) { const s = mot(font, signe, { corps: r * 1.42, teinte: ['#fff6c8', '#ffd84f', '#ffffff', '#f09a10', '#c26400'], prof: .1, fin: .6 }); s.position.set(0, -r * .52, e * .32 + r * .15); g.add(s); g.signe = s;
    if (dos) { const q = new THREE.Group(); q.rotation.y = Math.PI; g.add(q); q.add(s.clone()); net(put(q, new THREE.TorusGeometry(r * .765, r * .028, 8, 60), new THREE.MeshBasicMaterial({ color: 0xc96a00 }), [0, 0, e * .5], { piece: id }), 1.15); } }
  return g;
}
export function couronne({ r = 1.25, h = 1.35 } = {}) {
  const g = new THREE.Group(), id = 'cour' + n++, N = 160, P = [], idx = [], pic = a => { const u = ((a / (Math.PI * 2) * 6) % 1 + 1) % 1, t = 1 - Math.abs(u - .5) * 2; return h * (.42 + .58 * t ** 1.15); };
  for (const [q, s] of [[r, 1], [r - .16, -1]]) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, H = pic(a), e = 1 + .16 * H / h; P.push(Math.sin(a) * q, 0, Math.cos(a) * q, Math.sin(a) * q * e, H, Math.cos(a) * q * e); }
  const W = (N + 1) * 2; for (let i = 0; i < N; i++) { const a = i * 2, b = W + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, b, b + 1, b + 2, b + 1, b + 3, b + 2, a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); }
  let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(idx); geo = geo.toNonIndexed(); geo.computeVertexNormals(); const m = net(put(g, geo, or().clone(), [0, 0, 0], { piece: id }), 1.1); m.material.side = THREE.DoubleSide;
  net(put(g, new THREE.TorusGeometry(r * 1.02, .15, 12, 64), or(), [0, .1, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'b' }), .8);
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2, e = 1.16; net(put(g, new THREE.SphereGeometry(.2, 20, 14), orClair(), [Math.sin(a) * r * e, h + .1, Math.cos(a) * r * e], { piece: id + 'p' + i }), .8); net(put(g, new THREE.OctahedronGeometry(.24, 1), [rouge(), argent()][i % 2], [Math.sin(a) * (r + .08), h * .44, Math.cos(a) * (r + .08)], { piece: id + 'g' + i }), .6); }
  return g;
}
// La montre : posée à plat, cadran vers +z, bracelet dans l'axe y.
export function montre({ r = .62 } = {}) {
  const g = new THREE.Group(), id = 'mon' + n++, o = or();
  net(put(g, new THREE.TorusGeometry(r, r * .2, 14, 44), o, [0, 0, 0], { piece: id }), .8); put(g, new THREE.CircleGeometry(r * .92, 40), new THREE.MeshBasicMaterial({ color: 0xf6fbff }), [0, 0, r * .06], { piece: id + 'c', ombre: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; put(g, new THREE.PlaneGeometry(r * .07, r * (i % 3 ? .12 : .22)), new THREE.MeshBasicMaterial({ color: 0x0a0d14 }), [Math.sin(a) * r * .72, Math.cos(a) * r * .72, r * .08], { rot: [0, 0, -a], trait: false, ombre: false }); }
  const aig = (L, l, a, c) => { const q = new THREE.Group(); q.position.z = r * .1; q.rotation.z = a; g.add(q); put(q, new THREE.PlaneGeometry(l, L), new THREE.MeshBasicMaterial({ color: c }), [0, L / 2 - l, 0], { trait: false, ombre: false }); return q; }; g.aiguilles = [aig(r * .42, r * .11, 1.0, 0x0a0d14), aig(r * .62, r * .085, -.9, 0x0a0d14)];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (i + .5) * .46; net(put(g, rbox(r * (1.15 - i * .05), r * .42, r * .26, r * .1), i % 2 ? orClair() : o, [0, s * (r * 1.12 + Math.sin(a) * r * .95 - r * .12), -(1 - Math.cos(a)) * r * 1.25], { rot: [s * a, 0, 0], piece: `${id}b${s}${i}` }), .6); }
  net(put(g, cyl(r * .11, r * .11, r * .2, 14), o, [r * 1.25, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'k' }), .6); return g;
}
export function lingot({ L = 1.9, l = .85, h = .55 } = {}) {
  const s = new THREE.Shape([[-L / 2, 0], [L / 2, 0], [L / 2 - .16, h], [-L / 2 + .16, h]].map(p => new THREE.Vector2(...p))), e = new THREE.ExtrudeGeometry(s, { depth: l - .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); e.translate(0, .05, -l / 2 + .05); const g = new THREE.Group(); net(put(g, e, or(), [0, 0, 0], { piece: 'ling' + n++ }), .8); return g;
}
export function pile_pieces(q, { r = .55, e = .17, seed = 1 } = {}) { const g = new THREE.Group(), a = rng(seed); for (let i = 0; i < q; i++) net(put(g, cyl(r, r, e, 32), i % 2 ? orClair() : or(), [(a() - .5) * r * .3, e * (i + .5), (a() - .5) * r * .3], { piece: 'pp' + n++ }), .6); return g; }
export function coupe({ h = 2.2 } = {}) { // un grand verre en or
  const g = new THREE.Group(), k = h / 2.2, p = [[.001, 0], [.62, 0], [.66, .09], [.3, .2], [.12, .36], [.1, .85], [.22, 1.0], [.55, 1.2], [.7, 1.6], [.72, 2.2], [.62, 2.2], [.58, 1.65], [.001, 1.3]].map(([a, b]) => new THREE.Vector2(a * k, b * k)); const m = net(put(g, new THREE.LatheGeometry(p, 44), or(), [0, 0, 0], { piece: 'coupe' + n++ }), 1); m.material = or().clone(); m.material.side = THREE.DoubleSide; return g;
}

/* ---------- l'étiquette « BORROWED » ---------- */
export function etiquette(font, texte, { corps = 1, teinte = 'rouge', fond = '#fff7e0', bord = '#f0d9a0', marge = .42 } = {}) {
  const g = new THREE.Group(), m = mot(font, texte, { corps, teinte, prof: .1, fin: .7 }), w = m.userData.larg + corps * marge * 2 + corps * .75, h = corps * 1.62, c = h * .36, id = 'eti' + n++;
  const s = new THREE.Shape(), X = -w / 2, Y = -h / 2, q = h * .13; s.moveTo(X + c, Y); s.lineTo(w / 2 - q, Y); s.quadraticCurveTo(w / 2, Y, w / 2, Y + q); s.lineTo(w / 2, -Y - q); s.quadraticCurveTo(w / 2, -Y, w / 2 - q, -Y); s.lineTo(X + c, -Y); s.lineTo(X, -Y - c); s.lineTo(X, Y + c); s.closePath();
  const t = new THREE.Path(); t.absarc(X + corps * .5, 0, corps * .15, 0, 7, true); s.holes.push(t);
  const e = new THREE.ExtrudeGeometry(s, { depth: corps * .16, bevelEnabled: true, bevelSize: corps * .03, bevelThickness: corps * .03, bevelSegments: 1, curveSegments: 20 }); net(put(g, peint(e, [fond, bord, '#ffffff', '#d9b878', '#c79a55'], h), lettreMat, [0, 0, 0], { piece: id }), 1.3);
  net(put(g, new THREE.TorusGeometry(corps * .21, corps * .055, 10, 30), or(), [X + corps * .5, 0, corps * .2], { piece: id + 'o' }), .7);
  m.position.set(corps * .3, -corps * .36, corps * .3); g.add(m); g.trou = V(X + corps * .5, 0, corps * .1); g.larg = w; g.haut = h; return g;
}

/* ---------- la chanson, le disque ---------- */
export function bouleNote(r = 1.15) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(r, 64, 44), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), k = 1 + .018 * Math.sin(v.x * 5 / r + 1) * Math.sin(v.y * 6 / r) + .014 * Math.sin(v.z * 7 / r + v.x * 3 / r); P.setXYZ(i, v.x * k, v.y * k, v.z * k); } geo.computeVertexNormals();
  net(put(g, geo, toon(0xffffff, 0xcfe6ff, .16), [0, 0, 0], { piece: 'boulenote' }), 1.2);
  const tete = x => ball(V(x, -.42 + (x > 0 ? .13 : 0), 0), .23, 1.22, .92, .62, 24), tige = x => sausage([V(x, -.38 + (x > 0 ? .13 : 0), 0), V(x, .42 + (x > 0 ? .13 : 0), 0)], .062, .062, 6, 12);
  const b = new THREE.BoxGeometry(.72, .2, .13); b.applyMatrix4(new THREE.Matrix4().makeShear(.18, 0, 0, 0, 0, 0)); b.translate(.17, .46, 0); const note = merge([tete(-.34), tete(.34), tige(-.14), tige(.5), b]);
  const Q = note.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), q = Math.sqrt(Math.max(.01, 1.15 * 1.15 - x * x - y * y)); Q.setZ(i, q + .02 + z * .8); } note.computeVertexNormals(); const N = new THREE.Group(); N.scale.setScalar(r / 1.15); g.add(N); net(put(N, note, toon(0x1f6fd6, 0x1f6fd6, .3), [0, 0, 0], { piece: 'note', ombre: false }), .8); return g;
}

/* ---------- petits riens ---------- */
// Une étoile de brillance à quatre branches, face vers +z.
export function eclat(r = .5, col = 0xffffff) { const s = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), q = r / (Math.abs(c) ** (2 / 3) + Math.abs(d) ** (2 / 3)) ** 1.5; i ? s.lineTo(c * q, d * q) : s.moveTo(c * q, d * q); } const g = new THREE.Group(); net(put(g, new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), neon(col, 1.2), [0, 0, 0], { ombre: false, piece: 'eclat' + n++ }), .55); return g; }
// Des morceaux de glace qui volent.
export function glacon(q, seed) { const o = new THREE.IcosahedronGeometry(q, 0), P = o.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * (1 + .3 * Math.sin(P.getY(i) * 9 + seed)), P.getY(i) * 1.15, P.getZ(i)); o.computeVertexNormals(); const g = new THREE.Group(); net(put(g, o, toon([0xbfe2ff, 0x8cc6fa, 0xf4f9ff][seed % 3]), [0, 0, 0], { piece: 'gl' + seed + '-' + n++ }), .6); return g; }
export { lamp, rbox, net, peint, lettreMat };
