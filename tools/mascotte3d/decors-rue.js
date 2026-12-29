// La rue de New York en glace, la nuit, sous la neige : une avenue qui s'éloigne entre deux rangées d'immeubles, la grande tour au fond,
// un lampadaire et la plaque de rue. L'auto se gare en travers, en x = 0, z = 0, roues en y = 0. Mêmes règles que decors.js : aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, neon, put, rbox, cyl, pile, lamp, sky, relief, flakes, light, pine } from './decors.js';

const FENETRE = { cadre: rbox(1.36, 1.9, .24, .1), vitre: rbox(.98, 1.5, .3, .05), appui: rbox(1.62, .34, .5, .16) };
// Beaucoup de fois la même pièce, posée à des endroits donnés : un seul objet à dessiner, un trait autour de chacune.
const nuee = (parent, geo, mat, pts, piece, { trait = true, fin } = {}) => { if (!pts.length) return null; const m = new THREE.InstancedMesh(geo, mat, pts.length), M = new THREE.Matrix4(); pts.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(...p))); m.frustumCulled = false; m.userData.piece = piece; if (fin) m.userData.fin = fin; if (!trait) m.userData.sansTrait = true; parent.add(m); return m; };
const chaude = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc763).multiplyScalar(1.02) }), eteinte = toon(0x1c4488);

// Une façade : cols × rangs fenêtres sur un mur de largeur L ; part : la part de fenêtres allumées.
function facade(g, id, { x, z, ry = 0, L, y0 = 2.6, rangs = 6, cols = 3, pas = 3.1, seed = 1, part = .45, fin = .6 }) {
  const q = new THREE.Group(), r = rng(seed * 31 + 7), P = [], A = [], B = []; q.position.set(x, 0, z); q.rotation.y = ry; g.add(q);
  for (let j = 0; j < rangs; j++) for (let i = 0; i < cols; i++) { const p = [(i - (cols - 1) / 2) * L / cols, y0 + j * pas, 0]; P.push(p); (r() < part ? A : B).push([p[0], p[1], .06]); }
  nuee(q, FENETRE.cadre, toon(0xcfe4fb), P, id + 'c', { fin }); nuee(q, FENETRE.vitre, chaude, A, id + 'a', { fin: fin * .7 }); nuee(q, FENETRE.vitre, eteinte, B, id + 'e', { fin: fin * .7 }); nuee(q, FENETRE.appui, toon(0xf6fbff), P.map(([a, b]) => [a, b - 1.0, .12]), id + 'n', { fin }); return q;
}
// Un immeuble de glace : le corps, la corniche, la neige du toit, les fenêtres du côté de l'avenue (vers = 1 ou -1) et de face.
function immeuble(g, { x0, x1, z0, z1, h, coul, seed, vers, face = false, part = .45 }) {
  const id = 'imm' + seed, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rangs = Math.floor((h - 2) / 3.1);
  put(g, rbox(w, h, d, .3), toon(coul), [cx, h / 2, cz], { piece: id }); put(g, rbox(w + .7, .9, d + .5, .3), toon(0x9cc6f5), [cx, h - .1, cz], { piece: id + 'k' }); put(g, rbox(w + .9, .8, d + .7, .4), toon(0xf8fcff), [cx, h + .5, cz], { piece: id + 'n' });
  facade(g, id + 'v', { x: vers > 0 ? x1 : x0, z: cz, ry: vers * Math.PI / 2, L: d - .6, cols: Math.max(2, Math.round(d / 2.7)), rangs, seed, part }); if (face) facade(g, id + 'f', { x: cx, z: z1, L: w - .6, cols: Math.max(2, Math.round(w / 2.7)), rangs, seed: seed + 50, part });
}
// Le château d'eau des toits de New York.
function citerne(g, x, y, z, k = 1) { const q = new THREE.Group(); q.position.set(x, y, z); q.scale.setScalar(k); g.add(q); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(q, cyl(.12, .12, 2.2, 8), toon(0x2a2f45), [a * .95, 1.1, b * .95], { piece: 'cit' + x + 'p' }); put(q, cyl(1.5, 1.6, 2.6, 26), toon(0x9a6a48), [0, 3.4, 0], { piece: 'cit' + x }); put(q, new THREE.ConeGeometry(1.85, 1.3, 26), toon(0xf8fcff), [0, 5.3, 0], { piece: 'cit' + x + 't' }); }
/** La plaque de rue verte sur son poteau, un peu de neige dessus. */
export function plaqueRue(texte, { w = 4.2, h = 1.12, haut = 7.4 } = {}) {
  const g = new THREE.Group(), id = 'plq' + texte; put(g, cyl(.13, .16, haut + .9, 16), toon(0x2a2f45), [0, (haut + .9) / 2, 0], { piece: id + 'p' }); const c = document.createElement('canvas'); c.width = 840; c.height = Math.round(840 * h / w); const x = c.getContext('2d');
  x.fillStyle = '#0f8a4c'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.beginPath(); x.roundRect(18, 18, c.width - 36, c.height - 36, 26); x.stroke(); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${c.height * .68}px "Lilita One"`; x.fillText(texte, c.width / 2, c.height * .54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const q = new THREE.Group(); q.position.set(0, haut, .2); g.add(q); g.plaque = q; put(q, rbox(w + .14, h + .14, .2, .12), toon(0x0f8a4c), [0, 0, -.02], { piece: id }); put(q, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), [0, 0, .1], { piece: id, ombre: false });
  put(q, rbox(w + .3, .34, .5, .17), toon(0xf8fcff), [0, h / 2 + .16, 0], { piece: id + 'n' }); return g;
}
function lampadaire(g, x, z, vers = 1, h = 11.5) {
  const id = 'lpd' + x, c = new THREE.CatmullRomCurve3([V(x, 0, z), V(x, h * .5, z), V(x, h - 1, z), V(x + vers * .7, h + .55, z), V(x + vers * 2.1, h + .5, z), V(x + vers * 2.75, h - .3, z)]); put(g, new THREE.TubeGeometry(c, 60, .15, 12), toon(0x2a2f45), [0, 0, 0], { piece: id }); put(g, cyl(.32, .5, 1.5, 18), toon(0x2a2f45), [x, .7, z], { piece: id + 'b' });
  const X = x + vers * 2.75, Y = h - .5; put(g, new THREE.ConeGeometry(.85, .8, 26), toon(0x2a2f45), [X, Y, z], { piece: id + 'c' }); put(g, new THREE.SphereGeometry(.52, 24, 18), neon(0xffe2a0, 1.7), [X, Y - .42, z], { ombre: false, piece: id + 'l' });
  const co = new THREE.ConeGeometry(4.6, Y - .4, 40, 1, true); const m = new THREE.Mesh(co, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float y; void main(){ y = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(1., .82, .5, .16 * y * y); }' })); m.position.set(X, (Y - .4) / 2, z); m.userData.sansTrait = true; g.add(m); lamp(g, 0xffcf87, 70, [X, Y - 1.2, z + 1], 20); return m;
}

/** Options : vide (sans la plaque ni le lampadaire), matin (le lever du jour). */
export function rue({ vide, matin } = {}) {
  const g = new THREE.Group(), an = []; g.fond = new THREE.Color(matin ? 0xf2a7a0 : 0x0d2f6e); g.brume = new THREE.Fog(matin ? 0xf5b9b4 : 0x3568bd, 40, matin ? 150 : 190); g.sol = 0;
  light(g, matin ? { key: 0xffe2bf, ki: 1.7, pos: [8, 13, 13], hs: 0xffe0ea, hg: 0x7f9be0, hi: 1.5, span: 16 } : { key: 0xd3e2ff, ki: 1.35, pos: [-7, 16, 13], hs: 0xaccaff, hg: 0x2a5cb0, hi: 1.35, span: 16 }); const s = matin ? sky(0x3f6fd8, 0xf79fb4, 0xffd995, { clouds: 1 }) : sky(0x061643, 0x123f95, 0x4ea2ee, { stars: 1.1, aurora: 1.0 }); g.add(s); an.push(s.anime);
  // Le sol : la neige de la chaussée, les traces de pneus, les trottoirs le long de l'avenue
  const H = (x, z) => (.1 * Math.sin(x * .55 + 1) * Math.cos(z * .5) + .05 * Math.sin(x * 1.7 - z * 1.1)) * Math.min(1, Math.max(0, (Math.abs(z - 2) - 7) / 4)); g.H = H; /* plat là où passent les roues */ put(g, relief(120, 150, H, 130), toon(0xe9f4ff), [0, -.06, -45], { piece: 'chaussee' });
  for (const z of [3.6, 5.2]) put(g, rbox(120, .08, .5, .04), toon(0xa9cbf3), [0, .04, z], { trait: false, ombre: false }); for (const x of [-1.5, .4]) put(g, rbox(.55, .08, 90, .04), toon(0xa9cbf3), [x, .04, -52], { piece: 'tracev' + x, ombre: false }).userData.fin = .3;
  const B = 4.3; for (const v of [-1, 1]) { put(g, rbox(1.7, .5, 92, .16), toon(0xf6fbff), [v * (B - .75), .16, -52], { piece: 'trot' + v }); put(g, rbox(.34, .56, 92, .1), toon(0x8cc0f6), [v * (B - 1.68), .13, -52], { piece: 'bord' + v }); put(g, rbox(40, .5, 1.8, .16), toon(0xf6fbff), [v * (B + 19.1), .16, -5.2], { piece: 'trot' + v }); }
  // Les immeubles, de chaque côté de l'avenue
  const G = [[-6, -15, 17, 0x5f97e6, .5], [-15.2, -25, 23, 0x4a7fd2, .42], [-25.2, -37, 15, 0x6ea6ee, .5], [-37.2, -52, 27, 0x4478cc, .4], [-52.2, -72, 19, 0x5a90e0, .45]], D = [[-6, -16, 21, 0x4f86da, .45], [-16.2, -27, 14, 0x6ea6ee, .55], [-27.2, -39, 25, 0x4a7fd2, .4], [-39.2, -55, 18, 0x5f97e6, .45], [-55.2, -74, 24, 0x4478cc, .4]];
  G.forEach(([a, b, h, c, p], i) => immeuble(g, { x0: -B - 11, x1: -B, z0: b, z1: a, h, coul: c, seed: 3 + i, vers: 1, face: i === 0, part: p })); D.forEach(([a, b, h, c, p], i) => immeuble(g, { x0: B, x1: B + 11, z0: b, z1: a, h, coul: c, seed: 13 + i, vers: -1, face: i === 0, part: p }));
  citerne(g, -B - 2.6, 23.9, -19, 1.1); citerne(g, B + 2.4, 14.9, -20.5, 1); citerne(g, B + 2.6, 25.9, -32, 1.2);
  // La grande tour au fond : trois étages qui rétrécissent, une flèche
  const T = new THREE.Group(); T.position.set(.4, 0, -118); g.add(T); [[17, 26, 0], [12.5, 15, 26], [8.4, 9, 41], [4.2, 5, 50]].forEach(([w, h, y], i) => { put(T, rbox(w, h, w * .8, .5), toon([0x3f74c8, 0x4a80d4, 0x568ce0, 0x6a9ff0][i]), [0, y + h / 2, 0], { piece: 'tour' + i, ombre: false }); put(T, rbox(w + .9, .9, w * .8 + .9, .4), toon(0xeaf5ff), [0, y + h, 0], { piece: 'tourn' + i, ombre: false }); const pts = [], r = rng(i + 70); for (let a = -w / 2 + 1.3; a < w / 2 - .8; a += 1.75) for (let b = y + 1.6; b < y + h - 1.2; b += 2.5) if (r() < .55) pts.push([a, b, w * .4 + .06]); nuee(T, rbox(.75, 1.3, .1, .05), chaude, pts, 'tourf' + i, { trait: false }); }); put(T, cyl(.14, .95, 13, 14), toon(0xcfe4fb), [0, 61, 0], { piece: 'tourfl', ombre: false });
  // La bouche d'incendie, les tas de neige du trottoir
  const b = new THREE.Group(); b.position.set(-3.2, .4, -3.4); g.add(b); const ro = toon(0xe0303f); put(b, cyl(.38, .42, 1.25, 20), ro, [0, .62, 0], { piece: 'inc' }); put(b, new THREE.SphereGeometry(.42, 22, 14, 0, 7, 0, 1.6), ro, [0, 1.25, 0], { piece: 'inc' }); put(b, cyl(.16, .16, 1.1, 14), ro, [0, .85, 0], { rot: [0, 0, 1.571], piece: 'incb' }); put(b, pile(.5, .35, .5, 3, .1), toon(0xf8fcff), [0, 1.55, 0], { piece: 'incn' }); b.visible = !vide;
  [[-5.4, 1.25, -3.2, 2.0], [5.6, 1.05, -3.4, 1.9], [-3.1, .8, -8.4, 1.0], [3.2, .9, -10, 1.0]].forEach(([x, h, z, q], i) => put(g, pile(q, h, q * .7, i + 3), toon(0xf8fcff), [x, -.05, z], { piece: 'tasr' + i }));
  if (!vide) { lampadaire(g, -4.75, -2.9, 1); const p = plaqueRue('NEW YORK', { w: 2.75, h: .8, haut: 8.5 }); p.position.set(3.72, 0, -2.6); g.add(p); g.plaque = p; }
  const f = flakes(300, [30, 26, 30], 12, .13); f.position.set(0, 0, -3); g.add(f); an.push(f.anime);
  g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}

/* ---------- le club de Houston, la nuit ---------- */
// Un palmier de cartoon, un peu de neige sur les palmes.
export function palmier(parent, x, z, h = 9, seed = 1) {
  const g = new THREE.Group(), id = 'palm' + seed + x; g.position.set(x, 0, z); parent.add(g); const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.25, h * .35, 0), V(-.1, h * .7, 0), V(.35, h, 0)]); put(g, new THREE.TubeGeometry(c, 30, .42, 14), toon(0x8a5a3a), [0, 0, 0], { piece: id });
  for (let i = 1; i < 7; i++) { const p = c.getPoint(i / 7); put(g, new THREE.TorusGeometry(.46, .1, 8, 22), toon(0x6d4329), [p.x, p.y, p.z], { rot: [Math.PI / 2, 0, 0], piece: id + 'a' + i, ombre: false }).userData.fin = .35; } const T = c.getPoint(1);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + seed, L = 3.6 + .5 * Math.sin(i * 2.3), q = new THREE.Group(); q.position.copy(T); q.rotation.y = a; g.add(q); const s = new THREE.Shape(); s.moveTo(0, .16); s.quadraticCurveTo(L * .45, .95, L, 0); s.quadraticCurveTo(L * .45, -.95, 0, -.16); const e = new THREE.ShapeGeometry(s, 14); e.rotateX(-Math.PI / 2); const P = e.attributes.position; for (let k = 0; k < P.count; k++) { const u = P.getX(k) / L; P.setY(k, 1.25 * Math.sin(u * 2.1) - 2.3 * u * u - .35 * Math.abs(P.getZ(k))); } e.computeVertexNormals();
    const m = toon(i % 2 ? 0x2fae6a : 0x239257).clone(); m.side = THREE.DoubleSide; put(q, e, m, [0, 0, 0], { piece: id + 'f' + i }); const n = e.clone(), Q = n.attributes.position; for (let k = 0; k < Q.count; k++) { Q.setY(k, Q.getY(k) + .06); Q.setZ(k, Q.getZ(k) * .5); Q.setX(k, .5 + Q.getX(k) * .72); } const b = toon(0xf8fcff).clone(); b.side = THREE.DoubleSide; put(q, n, b, [0, .02, 0], { trait: false, ombre: false }); } return g;
}
// Une pile d'enceintes : les membranes battent (bat(k), de 0 à 1).
export function enceintes(parent, x, z, n = 2, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const c = []; for (let i = 0; i < n; i++) { const id = 'enc' + x + i; put(g, rbox(3.5, 4.3, 2.4, .25), toon(0x1c2140), [0, 2.15 + i * 4.36, 0], { piece: id }); for (const [y, r] of [[1.35, 1.12], [3.25, .58]]) { put(g, cyl(r * 1.14, r * 1.14, .2, 34), toon(0x5fd0ff, 0x5fd0ff, .4), [0, y + i * 4.36, 1.22], { rot: [Math.PI / 2, 0, 0], piece: id + 'c' + y, ombre: false }); const m = put(g, new THREE.SphereGeometry(r, 28, 14, 0, 7, 0, Math.PI / 2), toon(0x3a4478), [0, y + i * 4.36, 1.3], { rot: [Math.PI / 2, 0, 0], piece: id + 'm' + y, ombre: false }); m.scale.set(1, .3, 1); c.push(m); } }
  put(g, pile(1.9, .7, 1.3, 5, .1), toon(0xf8fcff), [0, 4.36 * n - .05, 0], { piece: 'encn' + x }); g.bat = k => { c.forEach(m => m.scale.set(1, .3 + .55 * k, 1)); }; return g;
}
export function club() {
  const g = new THREE.Group(), an = []; g.fond = new THREE.Color(0x1a0a4a); g.brume = new THREE.Fog(0x8a3fd0, 46, 190); g.sol = 0; g.H = () => 0;
  light(g, { key: 0xeadcff, ki: 1.3, pos: [-7, 16, 13], hs: 0xc9b0ff, hg: 0x5a35a8, hi: 1.35, span: 17 }); const s = sky(0x0a0430, 0x3a1480, 0xe04fa8, { stars: 1.1 }); g.add(s); an.push(s.anime);
  put(g, relief(120, 60, (x, z) => .08 * Math.sin(x * .6 + 1) * Math.cos(z * .5), 80), toon(0xeee6ff), [0, -.06, 0], { piece: 'solclub' });
  // La façade : un grand mur de glace violette, des blocs plus clairs, la corniche et sa neige
  const Z = -5; put(g, rbox(54, 14, 3, .4), toon(0x5a49cf), [0, 7, Z - 1.5], { piece: 'mur' }); const r = rng(8), cl = [], fo = []; for (let j = 0; j < 7; j++) for (let i = -9; i <= 9; i++) { const x = i * 2.9 + (j % 2 ? 1.45 : 0); if (Math.abs(x) < 6.4 && j < 6) continue; const a = r(); if (a > .72) cl.push([x, 1.1 + j * 1.95, Z + .02]); else if (a < .2) fo.push([x, 1.1 + j * 1.95, Z + .02]); }
  nuee(g, rbox(2.6, 1.65, .12, .2), toon(0x7565e6), cl, 'blocs', { fin: .3 }); nuee(g, rbox(2.6, 1.65, .12, .2), toon(0x4738b4), fo, 'blocsf', { fin: .3 }); put(g, rbox(55, 1.0, 4, .3), toon(0x8a78f2), [0, 14.1, Z - 1.3], { piece: 'corn' }); put(g, rbox(55.4, .9, 4.4, .44), toon(0xfaf6ff), [0, 14.95, Z - 1.3], { piece: 'cornn' });
  // La porte : un cadre de néon rose, deux battants avec un hublot, la lumière du dedans
  const w = 7.4, h = 9.2, neonR = neon(0xff4fb4, 1.5); put(g, rbox(w + 2.2, h + 1.1, 1.2, .3), toon(0x241a5c), [0, (h + 1.1) / 2, Z + .3], { piece: 'cadre' }); for (const v of [-1, 1]) put(g, cyl(.17, .17, h + .2, 14), neonR, [v * (w / 2 + .45), (h + .2) / 2, Z + 1.05], { piece: 'neo', ombre: false }).userData.fin = .6; put(g, cyl(.17, .17, w + 1.2, 14), neonR, [0, h + .35, Z + 1.05], { rot: [0, 0, Math.PI / 2], piece: 'neo', ombre: false }).userData.fin = .6;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const k = c.getContext('2d'), f = k.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, '#5b1fb8'); f.addColorStop(.55, '#ff4fb4'); f.addColorStop(1, '#ffd27a'); k.fillStyle = f; k.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; put(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), [0, h / 2, Z + .92], { piece: 'dedans', ombre: false });
  g.battants = [-1, 1].map(v => { const b = new THREE.Group(); b.position.set(v * w / 2, 0, Z + 1.1); g.add(b); put(b, rbox(w / 2 - .06, h - .2, .34, .12), toon(0x33278a), [-v * w / 4, h / 2, 0], { piece: 'bat' + v }); put(b, cyl(1.02, 1.02, .42, 32), toon(0xffd23f), [-v * w / 4, h * .66, 0], { rot: [Math.PI / 2, 0, 0], piece: 'hub' + v }); put(b, cyl(.78, .78, .5, 32), neon(0xffb0e0, 1.05), [-v * w / 4, h * .66, 0], { rot: [Math.PI / 2, 0, 0], piece: 'hubv' + v, ombre: false }); put(b, rbox(.24, 2.0, .5, .1), toon(0xffd23f), [-v * (w / 2 - .55), h * .36, .2], { piece: 'poi' + v }); return b; });
  /** k : 0, la porte est fermée ; 1, grande ouverte vers nous. */
  g.ouvre = q => { g.battants.forEach((b, i) => { b.rotation.y = (i ? 1 : -1) * 1.75 * q; }); return g; };
  // L'auvent, le tapis rouge, les poteaux dorés et leur corde
  put(g, rbox(w + 4.2, .7, 3.6, .25), toon(0x241a5c), [0, h + 1.5, Z + 1.7], { piece: 'auv' }); put(g, rbox(w + 4.3, .2, 3.7, .1), neonR, [0, h + 1.2, Z + 1.7], { piece: 'auvn', ombre: false }).userData.fin = .5; put(g, pile(w * .74, .6, 1.8, 4, .08), toon(0xfaf6ff), [0, h + 1.82, Z + 1.7], { piece: 'auvs' });
  put(g, rbox(5.6, .14, 16, .06), toon(0xf0304a), [0, .06, 4.2], { piece: 'tapis', ombre: false }); for (const v of [-1, 1]) { const P = [-2.2, 1.6, 5.4].map(z => V(v * 3.9, 0, z)); P.forEach((p, i) => { put(g, cyl(.13, .16, 2.7, 14), toon(0xffc93a), [p.x, 1.35, p.z], { piece: 'pot' + v + i }); put(g, new THREE.SphereGeometry(.28, 18, 14), toon(0xffe27a), [p.x, 2.82, p.z], { piece: 'pob' + v + i }); put(g, cyl(.6, .7, .24, 24), toon(0xffc93a), [p.x, .14, p.z], { piece: 'poc' + v + i }); }); for (let i = 0; i < 2; i++) { const q = new THREE.CatmullRomCurve3([V(P[i].x, 2.45, P[i].z), V(P[i].x, 1.65, (P[i].z + P[i + 1].z) / 2), V(P[i].x, 2.45, P[i + 1].z)]); put(g, new THREE.TubeGeometry(q, 24, .15, 10), toon(0xd81f4a), [0, 0, 0], { piece: 'cor' + v + i }); } }
  // Les enceintes, les palmiers, les fenêtres où danse un égaliseur
  g.sono = [-1, 1].map(v => enceintes(g, v * 8.3, Z + 1.7, 2, -v * .18)); [[-13.6, -1.6, 10.5, 1], [13.8, -1.8, 9.6, 3], [-21, -1.2, 9.4, 5], [21.4, -1.0, 10.8, 7]].forEach(([x, z, q, sd]) => palmier(g, x, z, q, sd));
  g.barres = []; for (const X of [-17, 17]) { put(g, rbox(6.4, 5.2, .4, .3), toon(0x241a5c), [X, 6.4, Z + .1], { piece: 'fen' + X }); put(g, rbox(5.8, 4.6, .4, .2), neon(0x8a4dff, .8), [X, 6.4, Z + .16], { piece: 'fenv' + X, ombre: false }); for (let i = 0; i < 6; i++) { const b = put(g, rbox(.62, 1, .3, .1), neon([0xff4fb4, 0xffd23f, 0x5fd0ff][i % 3], 1.15), [X - 2.2 + i * .88, 4.4, Z + .45], { piece: 'bar' + X + i, ombre: false }); b.userData.fin = .4; g.barres.push(b); } }
  /** Le club bat : k, la force du temps (0 à 1). */
  g.bat = (t, q) => { g.sono.forEach(o => o.bat(q)); g.barres.forEach((b, i) => { const L = .7 + 3.2 * Math.abs(Math.sin(t * 6.1 + i * 1.7) * Math.sin(t * 3.7 + i * .9)) * (.55 + .45 * q); b.scale.y = L; b.position.y = 4.3 + L / 2; }); };
  const n = flakes(260, [34, 24, 22], 14, .12); n.position.set(0, 0, 2); g.add(n); an.push(n.anime); g.anime = (t, px) => { an.forEach(a => a(t, px)); }; return g;
}

/* ---------- la fête foraine de glace, au coucher du soleil ---------- */
const raye = (a, b, n) => { const c = document.createElement('canvas'); c.width = 512; c.height = 8; const k = c.getContext('2d'); for (let i = 0; i < n; i++) { k.fillStyle = i % 2 ? b : a; k.fillRect(i * 512 / n, 0, 512 / n + 1, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function chapiteau(parent, x, z, s, c1, c2, seed) {
  const g = new THREE.Group(), id = 'chap' + seed, m = toon(0xffffff).clone(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); m.map = raye(c1, c2, 16); put(g, new THREE.CylinderGeometry(4, 4.3, 4, 48, 1, true), m, [0, 2, 0], { piece: id }); put(g, new THREE.ConeGeometry(5, 4.4, 48, 1, true), m, [0, 6.1, 0], { piece: id + 't' });
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 6.283; put(g, new THREE.SphereGeometry(.62, 14, 10), toon(i % 2 ? new THREE.Color(c1).getHex() : 0xffffff), [Math.cos(a) * 4.85, 3.86, Math.sin(a) * 4.85], { piece: id + 'f' + i, ombre: false }).userData.fin = .4; } put(g, cyl(.09, .09, 1.8, 8), toon(0x2a2f45), [0, 9, 0], { piece: id + 'm' }); const f = put(g, new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.6, -.45), new THREE.Vector2(0, -.95)])), new THREE.MeshBasicMaterial({ color: 0xffd23f, side: THREE.DoubleSide }), [0, 9.85, 0], { piece: id + 'd', ombre: false }); f.userData.fin = .5;
  put(g, pile(2.4, 1.2, 2.4, seed, .1), toon(0xfdf6ff), [0, 6.9, 0], { piece: id + 'n' }); return g;
}
export function foire() {
  const g = new THREE.Group(), an = []; g.fond = new THREE.Color(0x2a1470); g.brume = new THREE.Fog(0xf07fc0, 60, 260); g.sol = 0;
  light(g, { key: 0xffe6d8, ki: 1.45, pos: [-8, 17, 14], hs: 0xd8b8ff, hg: 0x8a4fc0, hi: 1.4, span: 20 }); const s = sky(0x150a55, 0x5a28b0, 0xff86b0, { stars: 1.0 }); g.add(s); an.push(s.anime);
  put(g, relief(420, 110, (x, z) => (z < -14 ? 1.6 * Math.sin(x * .07 + 2) * Math.min(1, (-14 - z) / 14) : 0) + .1 * Math.sin(x * .5) * Math.cos(z * .4), 170), toon(0xf4eaff), [0, -.06, -20], { piece: 'solfoire' });
  // La grande roue : deux cercles, des rayons, des nacelles qui restent droites
  const roue = (x, z, R, seed) => { const q = new THREE.Group(), w = new THREE.Group(), id = 'roue' + seed, na = []; q.position.set(x, R + 3.4, z); g.add(q); q.add(w); for (const e of [-1, 1]) { put(w, new THREE.TorusGeometry(R, .34, 12, 80), toon(0xffffff), [0, 0, e * 1.1], { piece: id + 'c' }); put(w, new THREE.TorusGeometry(R * .62, .2, 10, 64), toon(0xffd23f), [0, 0, e * 1.1], { piece: id + 'd' }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put(w, cyl(.16, .16, R * 2, 8), toon(0xbfe0ff), [0, 0, 0], { rot: [0, 0, a / 2], piece: id + 'r', ombre: false }); const n = new THREE.Group(); n.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); w.add(n); put(n, rbox(2.6, 1.9, 2.4, .5), toon([0xff4fb4, 0xffd23f, 0x5fd0ff, 0x58e08a][i % 4]), [0, -1.5, 0], { piece: id + 'n' + i }); put(n, rbox(3, .4, 2.8, .2), toon(0xffffff), [0, -.3, 0], { piece: id + 'o' + i }); na.push(n); }
    put(w, cyl(1.3, 1.3, 3, 28), toon(0xff4fb4), [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'm' }); for (const v of [-1, 1]) put(q, rbox(.9, R + 5, .9, .2), toon(0xe4f3ff), [v * R * .28, -(R + 3.4) / 2, -1.9], { rot: [0, 0, v * .3], piece: id + 'p' + v }); an.push(t => { w.rotation.z = t * .22 * (seed % 2 ? 1 : -1); na.forEach(n => { n.rotation.z = -w.rotation.z; }); }); };
  roue(-6, -40, 15, 1); roue(78, -46, 17, 2); roue(150, -42, 14, 3);
  [[14, -27, 1.5, '#f0304a', '#fff', 1], [27, -33, 1.9, '#1f6fd6', '#fff', 2], [-24, -28, 1.7, '#8a4dff', '#fff', 3], [48, -26, 1.4, '#22b573', '#fff', 4], [60, -34, 1.9, '#f0304a', '#fff', 5], [100, -28, 1.6, '#ff8a1f', '#fff', 6], [118, -34, 1.9, '#1f6fd6', '#fff', 7], [-42, -34, 1.9, '#ff4fb4', '#fff', 8]].forEach(([x, z, k, a, b, sd]) => chapiteau(g, x, z, k, a, b, sd));
  // Les guirlandes d'ampoules, d'un mât à l'autre
  const am = [], fil = toon(0x2a2f45); for (let i = 0; i < 12; i++) { const X = -48 + i * 17, c = new THREE.CatmullRomCurve3([V(X, 12.5, -16), V(X + 8.5, 8.6, -16), V(X + 17, 12.5, -16)]); put(g, new THREE.TubeGeometry(c, 30, .07, 6), fil, [0, 0, 0], { piece: 'fil', ombre: false }).userData.fin = .3; put(g, cyl(.16, .2, 13, 10), fil, [X, 6.3, -16], { piece: 'mat' + i }); for (let k = 1; k < 10; k++) { const p = c.getPoint(k / 10); am.push([p.x, p.y - .3, p.z, (i * 9 + k) % 4]); } }
  [0xffd23f, 0xff4fb4, 0x5fd0ff, 0x58e08a].forEach((c, q) => nuee(g, new THREE.SphereGeometry(.34, 14, 10), neon(c, 1.5), am.filter(p => p[3] === q).map(p => p.slice(0, 3)), 'amp' + q, { fin: .5 }));
  const n = flakes(300, [44, 32, 26], 18, .13); n.position.set(0, 0, 4); g.add(n); g.neige = n; an.push(n.anime); g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}

/* ---------- la station-service, la nuit ---------- */
export function station() {
  const g = new THREE.Group(), an = []; g.fond = new THREE.Color(0x0a1a52); g.brume = new THREE.Fog(0x2f62b8, 50, 200); g.sol = 0;
  light(g, { key: 0xe2ecff, ki: 1.35, pos: [-7, 16, 13], hs: 0xb4d0ff, hg: 0x2f5cae, hi: 1.35, span: 18 }); const s = sky(0x050f3a, 0x123f95, 0xff8a5c, { stars: 1.2 }); g.add(s); an.push(s.anime);
  put(g, relief(160, 90, (x, z) => (z < -12 ? .9 * Math.sin(x * .12 + 1) * Math.min(1, (-12 - z) / 12) : 0) + .08 * Math.sin(x * .6) * Math.cos(z * .5), 120), toon(0xe9f3ff), [0, -.06, -14], { piece: 'solsta' });
  put(g, rbox(22, .5, 7, .2), toon(0x8cc0f6), [0, .2, -3.4], { piece: 'ilot' }); put(g, rbox(21, .3, 6.2, .15), toon(0xf6fbff), [0, .48, -3.4], { piece: 'ilotn' });
  // Le toit sur ses poteaux, bordé de néon
  for (const v of [-1, 1]) put(g, rbox(.9, 14.4, .9, .2), toon(0xe4f3ff), [v * 9.4, 7.2, -4.6], { piece: 'pot' + v }); put(g, rbox(27, 1.9, 12, .4), toon(0xf0304a), [0, 15.2, -3.4], { piece: 'toit' }); put(g, rbox(27.2, .28, 12.2, .12), neon(0xffe27a, 1.5), [0, 14.5, -3.4], { piece: 'toitn', ombre: false }).userData.fin = .5; put(g, rbox(27.6, .3, 12.4, .15), toon(0xffffff), [0, 15.7, -3.4], { piece: 'toitb', ombre: false }).userData.fin = .5; put(g, pile(13.9, 1.3, 6.2, 4, .05), toon(0xf8fcff), [0, 16.0, -3.4], { piece: 'toits' });
  for (const X of [-7, 0, 7]) put(g, rbox(3, .2, 1.4, .1), neon(0xfff4c8, 1.6), [X, 14.2, -2.4], { piece: 'spot' + X, ombre: false }).userData.fin = .4;
  // La boutique au fond, ses vitres allumées ; des sapins
  put(g, rbox(24, 8, 6, .3), toon(0x3f74c8), [2, 4, -19], { piece: 'bout' }); put(g, rbox(25, 1.0, 7, .3), toon(0xf8fcff), [2, 8.4, -19], { piece: 'boutn' }); for (let i = 0; i < 5; i++) put(g, rbox(3.7, 4.4, .3, .2), neon(0xffd98a, .98), [-6.8 + i * 4.4, 3.6, -15.9], { piece: 'vit' + i, ombre: false }).userData.fin = .6;
  const n = flakes(260, [34, 26, 24], 21, .12); n.position.set(0, 0, 3); g.add(n); an.push(n.anime); g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}

/* ---------- la mer, vue d'en haut : la carte flotte dessus ---------- */
export function mer() {
  const g = new THREE.Group(), an = []; g.fond = new THREE.Color(0x1f77e0); g.brume = new THREE.Fog(0x8cc8ff, 70, 230); g.sol = 0;
  light(g, { key: 0xffffff, ki: 1.7, pos: [-8, 18, 9], hs: 0xffffff, hg: 0x5fa4f0, hi: 1.6, span: 18 }); const s = sky(0x1f77e0, 0x5cb0f7, 0xcfeaff, { clouds: 1 }); g.add(s); an.push(s.anime);
  put(g, new THREE.PlaneGeometry(260, 200), toon(0x2272dc), [0, -.34, -30], { rot: [-Math.PI / 2, 0, 0], piece: 'eau' }); const r = rng(5), v = [];
  // Des vaguelettes claires, qui avancent doucement
  const geo = new THREE.TorusGeometry(.8, .085, 6, 14, Math.PI * .8); geo.rotateX(-Math.PI / 2); geo.rotateY(.3); for (let i = 0; i < 190; i++) v.push([(r() - .5) * 76, -.3, 14 - r() * 66]); const m = nuee(g, geo, toon(0x8cc6ff, 0x8cc6ff, .3), v, 'vague', { trait: false }), M = new THREE.Matrix4(); an.push(t => { v.forEach(([x, y, z], i) => m.setMatrixAt(i, M.makeTranslation(x + .7 * Math.sin(t * .9 + i), y, z))); m.instanceMatrix.needsUpdate = true; });
  // Quelques glaçons
  [[-12, 9, 1.8], [12.5, 8.6, 1.5], [13.6, -9.5, 2.0], [-7, 11.2, 1.1], [16.4, 2.4, 1.3]].forEach(([x, z, q], i) => { put(g, pile(q, .7, q * .8, i + 2, .12), toon(0xf6fbff), [x, -.3, z], { piece: 'gla' + i }); put(g, cyl(q * 1.05, q * .95, .35, 9), toon(0x9fd0fb), [x, -.28, z], { piece: 'glab' + i }); });
  g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}

/* ---------- l'intérieur d'une voiture garée sous la neige, vu du tableau de bord ---------- */
// La mascotte est assise à l'avant (x = 0, z = 0, pieds en y = 0). Grand toit vitré, banquette et lunette derrière elle.
export function habitacle() {
  const E = 1.9; // la largeur en plus, pour qu'un invité tienne à côté de la mascotte
  const g = new THREE.Group(), an = [], R = 13, Z = -10.5; g.fond = new THREE.Color(0x123f95); g.sol = 0; g.H = () => 0;
  light(g, { key: 0xfff1df, ki: 1.55, pos: [-5, 15, 16], hs: 0xc4dcff, hg: 0x35589c, hi: 1.45, span: 14 });
  const s = sky(0x0b2a6e, 0x2a6fcb, 0xffb58c, { stars: .9, clouds: 0 }); g.add(s); an.push(s.anime);
  const cuir = toon(0x23407e), clair = toon(0x34589f), creme = toon(0xdcebfd), noir = toon(0x18264a), glace = toon(0x7fb3ee), neige = toon(0xf8fcff);
  // Dehors : la neige au sol, de grands sapins
  put(g, relief(240, 120, (x, z) => 1.2 * Math.sin(x * .09 + 1) * Math.cos(z * .07), 60), neige, [0, -1.5, -72], { piece: 'solv', ombre: false });
  [[-15, -30, 5.6, 1], [-7.5, -38, 7, 2], [8, -36, 6.6, 3], [15.5, -29, 5.4, 4], [-23, -40, 7, 5], [24, -42, 7.2, 6], [1, -52, 7.6, 7]].forEach(([x, z, k, i]) => pine(g, x, -2, z, k, i));
  const f = flakes(420, [40, 34, 26], 9, .13); f.position.set(0, 0, -25); g.add(f); an.push(f.anime); // il ne neige que dehors
  // La caisse : montants, longerons du toit, traverses
  for (const v of [-1, 1]) {
    put(g, rbox(1.7, 1.1, 21, .4), creme, [v * (6.15 + E), R, -.5], { piece: 'long' + v }); put(g, rbox(1.0, .3, 20, .14), clair, [v * (5.45 + E), R - .5, -.5], { piece: 'longb' + v, ombre: false });
    put(g, rbox(1.3, 7.4, 21, .4), cuir, [v * (6.9 + E), 3.4, -.5], { piece: 'porte' + v }); put(g, rbox(.9, .7, 20.6, .3), clair, [v * (6.5 + E), 7.2, -.5], { piece: 'rebord' + v }); put(g, rbox(.5, 1.3, 5, .25), noir, [v * (6.1 + E), 5.2, -4.5], { piece: 'poig' + v });
    put(g, rbox(.9, 6.4, 1.3, .3), creme, [v * (6.7 + E), 10, -3.4], { piece: 'mont' + v }); put(g, rbox(1.9, 6.8, 1.2, .4), creme, [v * (6.2 + E), 10, Z + .2], { rot: [0, 0, v * .16], piece: 'monta' + v });
  }
  put(g, rbox(13 + 2 * E, .9, 1.7, .35), cuir, [0, R + .1, -4.2], { piece: 'trav' }); put(g, rbox(13.4 + 2 * E, 1.2, 1.4, .4), cuir, [0, R - .1, Z + .3], { piece: 'travb' });
  // Pas de plafonnier visible : derrière un titre, il se lisait comme un tiret (« 1X-A DAY »)
  lamp(g, 0xffd9a0, 26, [0, R - 2, -4], 16);
  put(g, pile(6, 1.0, 1.4, 6, .1), neige, [0, 7.4, Z - 1.6], { piece: 'neil', ombre: false }); put(g, pile(5.4, .8, 1.2, 8, .1), neige, [0, R + .4, Z - .2], { piece: 'neib', ombre: false });
  // La plage arrière et la banquette
  put(g, rbox(13 + 2 * E, .7, 2.6, .3), clair, [0, 7.0, Z + .5], { piece: 'plage' });
  for (const x of [-4.05, 0, 4.05]) { const w = x ? 4.1 + E : 3.8, X = x + Math.sign(x) * E / 2; put(g, rbox(w, 7.4, 1.9, .7), cuir, [X, 3.6, Z + 2.6], { piece: 'doss' + x }); for (const d of [-1, 0, 1]) put(g, rbox(.12, 5.4, .3, .05), clair, [X + d * (x ? 1.5 : 1.05), 3.8, Z + 3.5], { trait: false, ombre: false }); put(g, rbox(w + .1, 1.7, 5, .6), cuir, [X, .6, Z + 5], { piece: 'ass' + x }); }
  for (const x of [-4.05 - E / 2, 4.05 + E / 2]) { for (const d of [-.55, .55]) put(g, cyl(.1, .1, 1, 10), glace, [x + d, 7.5, Z + 2.5], { piece: 'tige' + x }); put(g, rbox(2.7, 1.65, 1.1, .5), cuir, [x, 8.6, Z + 2.5], { piece: 'app' + x }); }
  // Le plancher ; le siège avant, sous la mascotte et derrière elle
  put(g, rbox(13.4 + 2 * E, .6, 40, .1), noir, [0, -.5, 9], { piece: 'planch' });
  // Deux tapis rayés devant les sièges : le bas de l'image n'est pas vide, et rien n'y est à lire
  for (const v of [-1, 1]) { put(g, rbox(7.2, .3, 9.4, .14), cuir, [v * 4.1, -.1, 9.6], { piece: 'tapis' + v, ombre: false }); for (let i = 0; i < 6; i++) put(g, rbox(5.8, .12, .5, .06), clair, [v * 4.1, .08, 6.3 + i * 1.3], { trait: false, ombre: false }); }
   put(g, rbox(6.6, 2.3, 5.6, 1.1), noir, [0, 1.5, .6], { piece: 'coussin' }); put(g, rbox(.14, .2, 4.6, .06), clair, [0, 2.62, .8], { trait: false, ombre: false });
  put(g, rbox(6.3, 8.4, 1.7, .9), noir, [0, 4, -3.0], { piece: 'siege' }); for (const v of [-1, 1]) put(g, rbox(1.1, 7.6, 2.3, .5), clair, [v * 2.9, 3.9, -2.7], { piece: 'joue' + v });
  g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}
