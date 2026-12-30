// Le monde de Goosebumps (film-12, reel 1 du nouvel an, version 2 du 30/12 au soir) : ce qu'il a demandé, « la vraie cover et la tête de Travis Scott ».
// La pochette n'est PAS la vraie (elle est protégée) : c'est un hommage redessiné ici, de grandes ailes noires dans une lumière orange. La tête, elle, est une vraie photo
// sous licence libre (photos/LISEZMOI.md), seulement découpée. Tout ce monde est orange et noir ; quand Travis Scott est éjecté, il redevient bleu Stalak.
import * as THREE from 'three';
import { W, H, C, TAU, clamp, lerp, inv, hasard } from './commun.js';
import { put, rbox, toon, cyl } from '../../tools/mascotte3d/decors.js';
import { toile, plaque } from '../../tools/mascotte3d/accessoires.js';

/* ---------- le ciel orange ---------- */
const nuage = (x, X, Y, s, ronds, c1, c2) => {                           // un nuage de dessin animé : le trait autour de l'ensemble, une couleur, une ombre à plat
  x.save(); x.translate(X, Y); x.scale(s, s); const trace = d => { x.beginPath(); for (const [a, b, r] of ronds) { x.moveTo(a + r + d, b); x.arc(a, b, r + d, 0, TAU); } };
  x.fillStyle = C.encre; trace(6.5); x.fill(); x.fillStyle = c1; trace(0); x.fill(); x.save(); trace(0); x.clip(); x.fillStyle = c2; x.beginPath(); for (const [a, b, r] of ronds) { x.moveTo(a + r, b + r * .42); x.arc(a + r * .1, b + r * .5, r * .96, 0, TAU); } x.fill(); x.restore(); x.restore();
};
const BANC = n => { const l = []; for (let i = 0; i < 9; i++) l.push([-620 + i * 155 + 46 * hasard(i + n), 30 - 62 * hasard(i + n + 20), 92 + 58 * hasard(i + n + 40)]); return l; }, BANC1 = BANC(3), BANC2 = BANC(31);
// un corbeau qui vole ; f : -1 ailes en bas, 1 ailes en haut
export const corbeau = (x, X, Y, e, f, sens = 1, coul = '#160a0b') => {
  x.save(); x.translate(X, Y); x.scale(e * sens, e); x.fillStyle = coul;
  const aile = (dx, k) => { const h = 74 * f * k; x.beginPath(); x.moveTo(20 + dx, -6); x.bezierCurveTo(16 + dx, -20 - h * .5, 4 + dx, -20 - h * .95, -14 + dx, -14 - h * 1.12); for (const [a, b] of [[-15, .98], [-27, 1.0], [-25, .84], [-37, .8], [-32, .64], [-42, .54], [-33, .4], [-38, .24]]) x.lineTo(a + dx, -10 - h * b); x.quadraticCurveTo(-22 + dx, 4 - h * .1, -16 + dx, 6); x.closePath(); x.fill(); };
  aile(9, .86); x.beginPath(); x.moveTo(52, -3); x.lineTo(38, -10); x.bezierCurveTo(30, -17, 20, -13, 12, -9); x.lineTo(-30, -4); x.lineTo(-58, -11); x.lineTo(-53, -3); x.lineTo(-60, 3); x.lineTo(-50, 5); x.lineTo(-54, 12); x.lineTo(-26, 9); x.bezierCurveTo(-4, 15, 20, 12, 34, 3); x.closePath(); x.fill(); aile(-3, 1); x.restore();
};
// b : le coup du beat, n : la hauteur des barres de son (0 à 1) ; barres : la liste de film-12
export function cielOrange(x, t, { b = 0, n = 1, barres, SX = 800, SY = 640, jet = -1 }) {
  let q = x.createLinearGradient(0, 0, 0, 1080); q.addColorStop(0, '#1a0706'); q.addColorStop(.38, '#6d1c0e'); q.addColorStop(.7, '#dd5a14'); q.addColorStop(1, '#ffb63c'); x.globalAlpha = 1; x.fillStyle = q; x.fillRect(0, 0, W, H);
  // de longs rayons qui tournent tout doucement autour du soleil
  x.save(); x.translate(SX, SY); x.rotate(t * .05); x.fillStyle = 'rgba(255,206,104,.13)'; x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; x.moveTo(0, 0); x.arc(0, 0, 1500, a, a + TAU / 28); x.closePath(); } x.fill(); x.restore();
  q = x.createRadialGradient(SX, SY, 200, SX, SY, 640); q.addColorStop(0, `rgba(255,214,110,${.62 + .2 * b})`); q.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = q; x.fillRect(0, 0, W, 1300);
  const R = 268 * (1 + .025 * b); x.beginPath(); x.arc(SX, SY, R, 0, TAU); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.arc(SX, SY, R - 8, 0, TAU); q = x.createLinearGradient(0, SY - R, 0, SY + R); q.addColorStop(0, '#fff0a8'); q.addColorStop(.55, '#ffd04a'); q.addColorStop(1, '#ff9427'); x.fillStyle = q; x.fill();
  // les corbeaux : ils traversent le ciel, les grands devant
  for (let i = 0; i < 9; i++) { const s = i % 3 ? -1 : 1, v = 62 + 60 * hasard(i + 12), L = W + 320, X = ((hasard(i + 3) * L + s * t * v) % L + L) % L - 160, Y = 150 + 420 * hasard(i + 44) + 16 * Math.sin(t * 1.4 + i * 2), e = .5 + .95 * hasard(i + 70) ** 2; corbeau(x, X, Y, e, Math.sin(t * (9.5 - 3 * e) + i * 1.9), s); }
  if (jet > 0) for (let i = 0; i < 16; i++) { const A = -Math.PI * (.02 + .96 * (i + .5 * hasard(i + 4)) / 16), d = 160 + 1150 * (1 - Math.exp(-2.4 * jet)) * (.75 + .5 * hasard(i + 8)); corbeau(x, SX + Math.cos(A) * d, SY + Math.sin(A) * d * .92, (.5 + 1.5 * clamp(jet * 1.8)) * (.8 + .5 * hasard(i + 15)), Math.sin(jet * 26 + i * 1.3), Math.cos(A) < 0 ? -1 : 1); }
  if (barres) { const k = W / 941, C2 = ['#ffd35c', '#ffb02e', '#ff8a1f', '#ffc247', '#ff9d2e']; x.lineCap = 'round'; barres.forEach(([x1, x2, a], i) => { const X = (x1 + x2) / 2 * k, r = (x2 - x1) / 2 * k * 1.06, haut = 1 - (a - 7) / 420, vit = .5 + .22 * Math.sin(t * 2.1 + i * .62) * Math.sin(t * .83 + i * .37 + 1) + .42 * b * (.45 + .55 * Math.abs(Math.sin(i * 2.4))), Y = 976 - (90 + 420 * haut * vit) * n; x.beginPath(); x.moveTo(X, Y + r); x.lineTo(X, 1100); x.lineWidth = 2 * r + 13; x.strokeStyle = C.encre; x.stroke(); x.lineWidth = 2 * r; x.strokeStyle = C2[i % 5]; x.stroke(); }); }
  nuage(x, 540 + 26 * Math.sin(t * .31), 968, 1, BANC1, '#b23d14', '#8e2b10'); nuage(x, 520 + 34 * Math.sin(t * .23 + 2), 1056, 1.1, BANC2, '#6a1d10', '#4b120c'); x.fillStyle = '#4b120c'; x.fillRect(0, 1130, W, H - 1130);
  // les braises montent
  for (let i = 0; i < 34; i++) { const v = 90 + 130 * hasard(i + 5), Y = 1100 - ((hasard(i) * 1150 + t * v) % 1150 + 1150) % 1150, X = hasard(i + 50) * W + 34 * Math.sin(t * (.9 + hasard(i + 9)) + i); x.globalAlpha = (.35 + .6 * hasard(i + 80)) * clamp(Y / 260); x.fillStyle = i % 3 ? '#ffd35c' : '#ff7a1f'; x.beginPath(); x.arc(X, Y, 2.4 + 4.4 * hasard(i + 20), 0, TAU); x.fill(); } x.globalAlpha = 1;
}

/* ---------- les grandes ailes noires ---------- */
const formePlume = (L, l) => { const s = new THREE.Shape(); s.moveTo(0, .1); s.bezierCurveTo(l * .75, -L * .12, l * .86, -L * .58, l * .42, -L * .9); s.quadraticCurveTo(l * .2, -L * 1.02, -l * .06, -L * .98); s.bezierCurveTo(-l * .56, -L * .78, -l * .6, -L * .24, 0, .1); return s; };
export const plume = (L, l, ep = .07) => { const g = new THREE.ExtrudeGeometry(formePlume(L, l), { depth: ep, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 1, curveSegments: 9 }); g.computeVertexNormals(); return g; };
// une matière de plume : la tige claire, les barbes, le bord plus clair (pour les plumes vues de près)
export function matierePlume(c1, c2, c3) {
  const m = toon(0xffffff).clone(); m.map = toile(256, 768, (x, L, h) => { const q = x.createLinearGradient(0, 0, L, 0); q.addColorStop(0, c2); q.addColorStop(.3, c1); q.addColorStop(.52, c1); q.addColorStop(1, c2); x.fillStyle = q; x.fillRect(0, 0, L, h); x.lineCap = 'round'; x.strokeStyle = c3; x.globalAlpha = .55; x.lineWidth = 3.2; for (let i = 0; i < 20; i++) { const y = 20 + i * 40; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(128 + s * 60, y + 34, 128 + s * 124, y + 96); x.stroke(); } } x.globalAlpha = 1; x.lineWidth = 11; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, h - 60); x.stroke(); }); return m;
}
export const plumeDeco = (L, l, ep) => { const geo = plume(L, l, ep), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, clamp(P.getX(i) / (1.6 * l) + .46), clamp(1 + P.getY(i) / L)); return geo; };
// ouvre(o) : 0 repliées le long du dos, 1 grandes ouvertes ; bat : un petit coup d'aile ; leve : toute l'aile monte
export function ailes(parent, id = 'a') {
  const g = new THREE.Group(); parent.add(g); const l = []; const N1 = 9, N2 = 7, M1 = toon(0x2a2531), M2 = toon(0x3d3647), M3 = toon(0x50475d);
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * .75, 2.35, -1.25); g.add(w);
    const rang = (n, mat, L0, L1, larg, z, nom, k0) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), q = new THREE.Group(), geo = plume(lerp(L0, L1, Math.sin((.18 + .82 * u) * Math.PI * .56)), larg); if (s < 0) { geo.scale(-1, 1, 1); const I = geo.index, P = geo.attributes; if (!I) for (const k in P) { const A = P[k].array, m = P[k].itemSize; for (let v = 0; v < A.length; v += 3 * m) for (let c = 0; c < m; c++) { const h = A[v + m + c]; A[v + m + c] = A[v + 2 * m + c]; A[v + 2 * m + c] = h; } } geo.computeVertexNormals(); } put(q, geo, mat, [0, 0, 0], { piece: `${id}${nom}${s}${i}`, ombre: false }).userData.fin = .62; w.add(q); l.push({ q, s, u, z: z - i * .035, k0 }); } };
    rang(N1, M1, 3.0, 5.0, .92, 0, 'p', 0); rang(N2, M2, 1.9, 2.9, .78, .26, 'm', .06); rang(6, M3, 1.1, 1.6, .62, .5, 'c', .1); }
  return { g, ouvre(o, bat = 0, leve = 0) { for (const { q, s, u, z, k0 } of l) { q.parent.rotation.z = s * leve; const b = o + bat * .1, X = lerp(.25, 2.75, u ** .85) * lerp(.42, 1, o), Y = lerp(-.1, 1.75, Math.sin(u * Math.PI * .55)) * lerp(.5, 1, o) + bat * .22 * u; q.position.set(s * X, Y, z); q.rotation.z = s * lerp(lerp(.05, .32, u), lerp(.1 + k0, 1.98 - k0, u ** .9), b); } } };
}

// les mêmes, à plat (pour la petite pochette du téléphone) : X, Y le milieu des épaules, k pixels par unité
export function ailesPlat(x, X, Y, k, o = 1) {
  x.save(); x.translate(X, Y); x.scale(k, k); x.lineJoin = 'round'; x.strokeStyle = C.encre; x.lineWidth = .2;
  for (const s of [-1, 1]) for (const [n, L0, L1, l, c, k0] of [[9, 3.0, 5.0, .92, '#2a2531', 0], [7, 1.9, 2.9, .78, '#3d3647', .06], [6, 1.1, 1.6, .62, '#50475d', .1]]) for (let i = n - 1; i >= 0; i--) {
    const u = i / (n - 1), L = lerp(L0, L1, Math.sin((.18 + .82 * u) * Math.PI * .56)), a = s * lerp(lerp(.05, .32, u), lerp(.1 + k0, 1.98 - k0, u ** .9), o);
    x.save(); x.translate(s * (.75 + lerp(.25, 2.75, u ** .85) * lerp(.42, 1, o)), -lerp(-.1, 1.75, Math.sin(u * Math.PI * .55)) * lerp(.5, 1, o)); x.rotate(-a); x.scale(s, 1); x.beginPath(); x.moveTo(0, -.1); x.bezierCurveTo(l * .75, L * .12, l * .86, L * .58, l * .42, L * .9); x.quadraticCurveTo(l * .2, L * 1.02, -l * .06, L * .98); x.bezierCurveTo(-l * .56, L * .78, -l * .6, L * .24, 0, -.1); x.closePath(); x.stroke(); x.fillStyle = c; x.fill(); x.restore();
  } x.restore();
}

/* ---------- la pochette (hommage) et la vraie photo ---------- */
// Le décor de la pochette : la lumière orange dans la fumée ; les ailes sont celles de la 3D, prises en photo une fois.
export const fondPochette = (x, c) => {
  let q = x.createRadialGradient(c / 2, c * .46, c * .04, c / 2, c * .46, c * .74); q.addColorStop(0, '#ffe08a'); q.addColorStop(.22, '#ff9f2f'); q.addColorStop(.52, '#a5330f'); q.addColorStop(1, '#170505'); x.fillStyle = q; x.fillRect(0, 0, c, c); x.save(); x.scale(c / 1080, c / 1080);
  for (const [X, Y, s, f, d] of [[150, 190, 1.0, .7, 1], [905, 150, .8, -.3, -1], [820, 300, .55, .9, -1], [250, 330, .6, .1, 1]]) corbeau(x, X, Y, s, f, d, '#190807'); x.restore();
};
export async function photo(base, nom, coupeY) {                          // une vraie photo découpée comme un autocollant ; coupeY : où le buste s'arrête, en pixels de la photo
  const d = await (await fetch(`${base}ici/photos/${nom}.json`)).json(), im = new Image(); im.src = `${base}ici/photos/${nom}.jpg`; await im.decode(); const yc = coupeY ?? d.h, pts = []; for (let i = 0; i < d.bord.length; i += 2) pts.push([d.bord[i], Math.min(yc, d.bord[i + 1])]);
  const tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.needsUpdate = true;
  const s = new THREE.Shape(); pts.forEach(([X, Y], i) => s[i ? 'lineTo' : 'moveTo']((X - d.l / 2) / d.l, (yc - Y) / d.l)); const geo = new THREE.ShapeGeometry(s), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) + .5, 1 - (yc - P.getY(i) * d.l) / d.h);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); Object.assign(m.userData, { piece: 'photo-' + nom, perso: true, fin: .8 });
  const plat = (x, X, Y, l) => { const k = l / d.l; x.save(); x.translate(X - l / 2, Y - yc * k); x.scale(k, k); x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = C.encre; x.stroke(); x.clip(); x.drawImage(im, 0, 0, d.l, d.h); x.restore(); };
  return { mesh: m, plat, l: d.l, h: yc };                                // mesh : 1 de large, posé sur son bas ; plat : la même, dessinée à plat (X au milieu, Y en bas)
}

/* ---------- le siège éjectable ---------- */
export function ressort(parent) {                                         // un plateau rayé sur un gros ressort ; place(y) : la hauteur du plateau
  const g = new THREE.Group(); parent.add(g); const T = 5, R = .95, B = 2.7, pts = Array.from({ length: 90 }, (_, i) => { const u = i / 89; return new THREE.Vector3(Math.cos(u * TAU * T) * R, u, Math.sin(u * TAU * T) * R); });
  const coil = put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, .17, 9), toon(0xdfe8f5), [0, 0, 0], { piece: 'spire' }), plat = new THREE.Group(); g.add(plat);
  const bande = toile(1024, 64, (x, L, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, L, h); x.fillStyle = '#14161f'; for (let i = -1; i < 22; i++) { x.beginPath(); x.moveTo(i * 48, h); x.lineTo(i * 48 + 24, h); x.lineTo(i * 48 + 48, 0); x.lineTo(i * 48 + 24, 0); x.fill(); } });
  put(plat, cyl(B, B, .34, 48), [new THREE.MeshBasicMaterial({ map: bande }), toon(0x3a4152), toon(0x14161f)], [0, .17, 0], { piece: 'plateau' });
  return { g, plat, place(y, bas = -3) { plat.position.y = y; coil.position.y = bas; coil.scale.y = Math.max(.05, y - bas); } };
}
export { put, rbox, toon, toile, plaque, inv };
