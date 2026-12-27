// Les accessoires des vidéos « questions rap », en code : le trône et la table du roi, le miroir en glace, les mains en costume,
// le chèque du label et sa porte, les disques, les bonshommes de neige, le calendrier. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, neon, put, rbox, cyl, pile } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, or, orClair, net, peint, lettreMat } from './objets.js';

const TAU = Math.PI * 2, encre = '#0a0d14'; let n = 0;
const uni = c => new THREE.MeshBasicMaterial({ color: c });
export const toile = (w, h, dessin) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); dessin(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.x = x; return t; };
// Un rectangle aux coins ronds, avec l'image étirée dessus (u, v de 0 à 1).
function rond(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
export function plaque(w, h, r, tex, n = 10) { const g = new THREE.ShapeGeometry(rond(w, h, r), n), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + .5, P.getY(i) / h + .5); return new THREE.Mesh(g, tex.isMaterial ? tex : new THREE.MeshBasicMaterial({ map: tex })); }

/* ---------- le roi : trône de glace, table, chandelier ---------- */
function cristal(L, r, coul) { // un cristal à six faces, pointe vers le haut
  const p = [[.001, 0], [r * .82, 0], [r, L * .72], [.001, L]].map(([a, b]) => new THREE.Vector2(a, b)), g = new THREE.LatheGeometry(p, 6).toNonIndexed(); g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, c = new Float32Array(P.count * 3), A = new THREE.Color('#ffffff'), B = new THREE.Color(coul), D = new THREE.Color('#1c5fc4'), q = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const l = N.getX(i) * -.55 + N.getY(i) * .5 + N.getZ(i) * .55; q.copy(B); l > .35 ? q.lerp(A, .62) : l < -.05 && q.lerp(D, .45); q.toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export function trone() {
  const g = new THREE.Group(), C = ['#7cc0ff', '#a5d6ff', '#5aa6f4'];
  for (let i = -5; i <= 5; i++) { const a = i * .235, L = 8.6 - Math.abs(i) * .38 + (i % 2 ? -1.5 : 0); const m = net(put(g, cristal(L, .98 - (i % 2 ? .16 : 0), C[(i + 5) % 3]), lettreMat, [Math.sin(a) * 1.2, 6.2, -1.5 - (i % 2 ? .5 : 0)], { piece: 'cri' + n++ }), 1); m.rotation.z = -a; }
  put(g, rbox(7.2, 8.4, 1, .5), toon(0x4b8ad6), [0, 5, -1.1], { piece: 'dossier' }); put(g, rbox(6.1, 7.3, .5, .5), toon(0x1f4fb0), [0, 5.1, -.7], { piece: 'coussin' });
  for (const s of [-1, 1]) { put(g, rbox(1.3, 4.6, 3.4, .35), toon(0x7dbdf4), [s * 3.9, 2.3, .4], { piece: 'bras' + s }); put(g, pile(.95, .5, 1.8, 3 + s, .1), toon(0xf6fbff), [s * 3.9, 4.55, .4], { piece: 'brasn' + s }); }
  return g;
}
export function chandelier() {
  const g = new THREE.Group(), id = 'chand' + n++, o = or(), P = [[.001, 0], [.62, 0], [.66, .1], [.3, .22], [.13, .5], [.2, .75], [.1, 1], [.1, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)); g.flammes = [];
  net(put(g, new THREE.LatheGeometry(P, 32), o, [0, 0, 0], { piece: id }), .8);
  for (const [x, y] of [[-1, 2.75], [0, 3.15], [1, 2.75]]) {
    if (x) net(put(g, sausage([V(0, 1.6, 0), V(x * .55, 1.55, 0), V(x, 2.0, 0), V(x, 2.6, 0)], .09, .09, 20, 10), o, [0, 0, 0], { piece: id }), .8);
    net(put(g, cyl(.3, .2, .16, 24), o, [x, y - .1, 0], { piece: id }), .8); net(put(g, cyl(.17, .17, .95, 20), uni(0xfff7e4), [x, y + .45, 0], { piece: id + 'c' + x }), .8);
    const f = flamme(.62); f.position.set(x, y + .95, 0); g.add(f); g.flammes.push(f);
  } return g;
}
export function flamme(h = 1) { const g = new THREE.Group(), p = k => [[.001, 0], [.2, .1], [.27, .28], [.2, .55], [.07, .85], [.001, 1]].map(([a, b]) => new THREE.Vector2(a * h * k, b * h * k)); net(put(g, new THREE.LatheGeometry(p(1), 24), neon(0xff9a1f, 1.35), [0, 0, 0], { ombre: false, piece: 'fl' + n++ }), .5); put(g, new THREE.LatheGeometry(p(.58), 20), neon(0xfff0a0, 1.7), [0, .04 * h, h * .14], { ombre: false, trait: false }); return g; }
// La table : une nappe bleu nuit à franges d'or, posée devant le roi. Dessus à la hauteur h.
export function table({ w = 15, d = 4.4, h = 3.5 } = {}) {
  const g = new THREE.Group(), N = 220, S = new THREE.Shape(), z = u => d / 2 + .24 * Math.sin(u * 30) + .1 * Math.sin(u * 71 + 1);
  put(g, rbox(w, .42, d + .2, .16), toon(0x173a86), [0, h - .2, 0], { piece: 'table' });
  const P = [], I = []; for (let i = 0; i <= N; i++) { const u = i / N, x = (u - .5) * w; for (const [y, k] of [[h - .12, 0], [h * .55, .75], [0, 1]]) P.push(x, y, d / 2 + .06 + (z(u) - d / 2 + .3) * k); } for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); e.computeVertexNormals(); const m = put(g, e, toon(0x1f4fb0).clone(), [0, 0, 0], { piece: 'nappe' }); m.material.side = THREE.DoubleSide;
  net(put(g, rbox(w + .1, .3, .2, .1), or(), [0, h - .34, d / 2 + .16], { piece: 'galon' }), .8); for (let i = 0; i < 36; i++) net(put(g, ball(V(0, 0, 0), .15, 1, 1.35, 1, 12), i % 2 ? orClair() : or(), [(i + .5) / 36 * w - w / 2, h - .66, d / 2 + .24], { piece: 'frange' + i }), .5);
  g.dessus = h; return g;
}

/* ---------- le miroir en glace ---------- */
// Un ovale de blocs de glace, à hauteur de corps. a, b : demi-largeur et demi-hauteur du verre.
export function miroir({ a = 3.7, b = 6.4, blocs = 30, pied = true } = {}) {
  const g = new THREE.Group(), r = rng(5), T = [0x6baaf0, 0x8cc6fa, 0x5a9be4, 0xa9d6fd]; let L = 0; const p = []; for (let i = 0; i <= 720; i++) { const t = i / 720 * TAU, q = V(Math.sin(t) * (a + .52), Math.cos(t) * (b + .52), 0); if (i) L += q.distanceTo(p.at(-1).q); p.push({ q, L, t }); }
  for (let i = 0; i < blocs; i++) { const l = (i + .5) / blocs * L, k = p.find(o => o.L >= l), m = put(g, rbox(L / blocs * .97, 1.05 + .18 * (r() - .5), 1.15 + .3 * r(), .22), toon(T[Math.floor(r() * 4)]), [k.q.x, k.q.y, 0], { piece: 'mir' + i }); m.rotation.z = -Math.atan2(Math.sin(k.t) * (b + .52), Math.cos(k.t) * (a + .52)); }
  for (let i = -3; i <= 3; i++) { const t = i * .2, q = put(g, pile(1.0 + .2 * r(), .5 + .3 * r() + (i ? 0 : .3), .95, i + 9, .1), toon(0xf8fcff), [Math.sin(t) * (a + .95), Math.cos(t) * (b + .92), 0], { piece: 'mirneige' }); q.rotation.z = -t * .8; }
  for (let i = -4; i <= 4; i++) { const t = i * .17 + .04, h = .5 + .75 * r(); put(g, new THREE.ConeGeometry(.17, h, 12), toon(0xd6ecff), [Math.sin(t) * a, Math.cos(t) * b - h / 2 + .1, .25], { rot: [Math.PI, 0, 0], piece: 'mirglacon' + i }); }
  if (pied) for (const s of [-1, 1]) put(g, rbox(1.5, 1.9, 2.4, .3), toon(0x6baaf0), [s * a * .72, -b - .55, 0], { rot: [0, 0, s * .2], piece: 'mirpied' + s });
  g.a = a; g.b = b; return g;
}
// Le verre : une teinte froide sur les bords et deux grands reflets qui glissent (k de 0 à 1).
export function verre({ a = 3.7, b = 6.4 } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, f: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k, f; void main(){ float r = length(u); if (r > 1.) discard; float d = u.x * .55 + u.y - mix(-2.2, 2.2, k); float s = smoothstep(.0, .015, d) * smoothstep(.2, .185, d) + smoothstep(.27, .285, d) * smoothstep(.36, .345, d); gl_FragColor = vec4(mix(vec3(.62, .85, 1.), vec3(1.), s), f * max(s * .42, .02 + .22 * smoothstep(.74, 1., r))); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(a * 2, b * 2), m); o.userData.sansTrait = true; o.renderOrder = 5; return o;
}

/* ---------- les mains en costume ---------- */
// cote = 1 : le bras arrive de la gauche, la main vers la droite ; -1 : l'inverse. Le bout des doigts est en (0, 0, 0).
export function main(font, texte, { cote = 1, manche = 0x1c2333, L = 11, corps = 1.05, teinte = 'jaune' } = {}) {
  const g = new THREE.Group(), s = -cote, id = 'main' + n++, X = l => l.map(([x, y, z]) => V(x * -s, y, z)), gant = toon(0xffffff, 0xcfe0f5, .12); g.doigts = [];
  net(put(g, merge([ball(V(-1.35 * -s, .06, 0), .82, 1.12, .98, .72, 28), ball(V(-1.05 * -s, .35, .02), .62, 1.1, .9, .8, 24)]), gant, [0, 0, 0], { piece: id }), 1);
  const doigt = (p, r, q) => { const m = net(put(g, sausage(X(p), r, r * .94, 22, 14), gant, [0, 0, 0], { piece: id + q }), .8); g.doigts.push(m); return m; };
  doigt([[-1.15, .55, -.3], [-.85, 1.15, -.38], [-.42, 1.62, -.36], [-.02, 1.86, -.3]], .27, 'c'); doigt([[-1.0, .5, -.1], [-.52, 1.0, -.16], [.0, 1.3, -.14], [.42, 1.4, -.08]], .28, 'b');
  doigt([[-1.0, .4, .16], [-.4, .7, .24], [.16, .52, .26], [.2, .06, .2]], .29, 'a'); doigt([[-1.3, -.4, .4], [-.72, -.66, .46], [-.1, -.5, .4], [.1, -.14, .3]], .31, 'p');
  net(put(g, cyl(.98, 1.04, .62, 36), uni(0xffffff), [-2.2 * -s, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'm' }), 1); net(put(g, ball(V(0, 0, 0), .17, 1, 1, .7, 16), or(), [-2.2 * -s, -.3, .98], { piece: id + 'bo' }), .5);
  const m = sausage(X([[-2.55, 0, 0], [-4.5, .04, 0], [-L, .12, -.2]]), 1.18, 1.62, 30, 32); net(put(g, m, toon(manche), [0, 0, 0], { piece: id + 'ma' }), 1.1);
  if (texte) { const t = mot(font, texte, { corps, teinte, prof: .1, fin: .8 }); t.position.set((-2.95 - t.userData.larg / 2) * -s, -corps * .36, 1.5 + corps * .1); t.rotation.y = 0; g.add(t); g.texte = t; }
  return g;
}

/* ---------- le chèque, le nœud, la porte du label ---------- */
export function cheque({ w = 7.4, h = 3.7 } = {}) {
  const g = new THREE.Group(), id = 'chq' + n++, W = 1480, H = 740;
  const tex = toile(W, H, x => {
    const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#f3fff5'); f.addColorStop(1, '#bdeccb'); x.fillStyle = f; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(20,130,70,.16)'; x.lineWidth = 5; for (let i = 0; i < 26; i++) { x.beginPath(); for (let k = 0; k <= 60; k++) { const X = k / 60 * W, Y = i * 32 - 30 + 20 * Math.sin(k * .42 + i * .8); k ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
    x.strokeStyle = '#17864a'; x.lineWidth = 12; x.beginPath(); x.roundRect(28, 28, W - 56, H - 56, 34); x.stroke(); x.lineWidth = 4; x.beginPath(); x.roundRect(48, 48, W - 96, H - 96, 24); x.stroke();
    x.fillStyle = '#0c5c31'; x.textBaseline = 'middle'; x.font = '800 92px "Lilita One"'; x.fillText('LABEL CHECK', 92, 128);
    x.fillStyle = '#fff'; x.strokeStyle = '#17864a'; x.lineWidth = 8; x.beginPath(); x.roundRect(W - 430, 76, 340, 112, 16); x.fill(); x.stroke(); x.fillStyle = '#0c5c31'; x.textAlign = 'center'; x.font = '800 92px "Lilita One"'; x.fillText('$$$$$', W - 260, 138); x.textAlign = 'left';
    x.font = '800 54px "DM Sans"'; x.fillText('PAY TO:', 92, 630); x.font = '800 78px "Lilita One"'; x.fillText('YOU', 330, 626); x.fillRect(320, 668, 420, 6); x.fillRect(W - 560, 668, 460, 6);
    x.strokeStyle = '#123a8c'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(W - 520, 640); x.bezierCurveTo(W - 470, 540, W - 440, 700, W - 400, 610); x.bezierCurveTo(W - 370, 550, W - 350, 690, W - 300, 620); x.bezierCurveTo(W - 260, 570, W - 230, 670, W - 130, 600); x.stroke();
  });
  const e = new THREE.ExtrudeGeometry(rond(w, h, .28), { depth: .12, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }); e.translate(0, 0, -.15); net(put(g, e, uni(0x8fd6a8), [0, 0, 0], { piece: id }), 1.3);
  const f = plaque(w - .02, h - .02, .27, tex); f.position.z = .02; f.userData.piece = id; g.add(f); net(f, 1.3); g.face = f; g.larg = w; g.haut = h; return g;
}
export function noeud(r = 1.2, coul = 0xf0304a) {
  const g = new THREE.Group(), id = 'noeud' + n++, m = toon(coul), pli = toon(0xb81530); g.morceaux = [];
  const add = (geo, mat, q, fin = 1) => { const o = new THREE.Group(); net(put(o, geo, mat, [0, 0, 0], { piece: id + q }), fin); g.add(o); g.morceaux.push(o); return o; };
  for (const s of [-1, 1]) {
    const boucle = sausage([V(0, 0, 0), V(s * .8, .8, .15), V(s * 1.65, .95, .2), V(s * 2.05, .3, .15), V(s * 1.7, -.38, .1), V(s * .7, -.28, .05), V(0, 0, 0)].map(p => p.multiplyScalar(r)), .42 * r, .42 * r, 48, 18, .85); add(boucle, m, 'b' + s);
    add(ball(V(s * 1.2 * r, .27 * r, .06 * r), .56 * r, 1.25, .8, .5, 24), pli, 'd' + s, .7);
    add(sausage([V(0, -.1, 0), V(s * .5, -.75, .1), V(s * .95, -1.5, .05), V(s * 1.0, -2.0, .1)].map(p => p.multiplyScalar(r)), .24 * r, .34 * r, 24, 14, .5), m, 'q' + s);
  }
  add(ball(V(0, 0, .22 * r), .44 * r, 1.05, 1, .85, 26), m, 'n'); return g;
}
export function porte(font, { w = 7, h = 10.5, texte = 'LABEL' } = {}) {
  const g = new THREE.Group(), id = 'porte' + n++, nuit = toon(0x232b45), acier = toon(0x3d4a75);
  for (const s of [-1, 1]) { put(g, rbox(1.3, h, 1.6, .2), nuit, [s * (w / 2 + .3), h / 2, 0], { piece: id }); for (let i = 0; i < 6; i++) net(put(g, ball(V(0, 0, 0), .16, 1, 1, .6, 14), or(), [s * (w / 2 + .3), 1 + i * (h - 1.6) / 5, .82], { piece: id + 'r' + s + i }), .4); }
  put(g, rbox(w + 1.9, 1.3, 1.7, .2), nuit, [0, h - .3, 0], { piece: id });
  const fond = toile(64, 256, (x, W, H) => { const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#3a0713'); f.addColorStop(.55, '#a3142a'); f.addColorStop(1, '#ff7a3c'); x.fillStyle = f; x.fillRect(0, 0, W, H); }); const q = plaque(w - .5, h - .9, .05, fond); q.position.set(0, (h - .9) / 2, -.55); q.userData.piece = id + 'f'; g.add(q);
  // deux battants de coffre-fort, ouverts vers nous
  g.battants = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * (w / 2 - .32), 0, .5); g.add(b); put(b, rbox(w / 2 - .4, h - 1.4, .5, .15), acier, [-s * (w / 4 - .2), (h - 1.3) / 2, 0], { piece: id + 'v' + s }); for (const y of [.25, .75]) net(put(b, rbox(w / 2 - 1.1, .28, .2, .1), or(), [-s * (w / 4 - .2), (h - 1.4) * y, .3], { piece: id + 'l' + s + y }), .6); b.rotation.y = s * 1.95; return b; });
  const p = new THREE.Group(); p.position.set(0, h + 1.35, .2); g.add(p); put(p, rbox(w + 2.2, 2.7, .7, .35), toon(0x101526), [0, 0, 0], { piece: id + 'p' }); g.enseigne = p;
  const t = mot(font, texte, { corps: 1.9, teinte: 'jaune', prof: .14, fin: 1 }); t.position.set(0, -.68, .62); p.add(t);
  g.ampoules = []; const N = 26; for (let i = 0; i < N; i++) { const u = i / N * 2 * (w + 2.2 + 2.7 - 1), W = w + 2.2 - .5, H = 2.7 - .5; let x, y; if (u < W) { x = -W / 2 + u; y = H / 2; } else if (u < W + H) { x = W / 2; y = H / 2 - (u - W); } else if (u < 2 * W + H) { x = W / 2 - (u - W - H); y = -H / 2; } else { x = -W / 2; y = -H / 2 + (u - 2 * W - H); } g.ampoules.push(put(p, new THREE.SphereGeometry(.13, 12, 10), neon(i % 2 ? 0xffd23f : 0xff7eb6, 1.6), [x, y, .42], { trait: false, ombre: false })); }
  put(g, pile(w * .62, .8, 1.1, 4, .1), toon(0xf8fcff), [0, h + 2.62, .1], { piece: id + 'n' }); return g;
}
// Une corde tressée qui suit des points.
export function corde(points, r = .16) {
  const c = new THREE.CatmullRomCurve3(points), L = c.getLength(), seg = Math.max(20, Math.round(L * 5)), g = new THREE.TubeGeometry(c, seg, r, 10), P = g.attributes.position, col = new Float32Array(P.count * 3), A = new THREE.Color('#f0cf94'), B = new THREE.Color('#b9854a'), q = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const s = Math.floor(i / 11) / seg * L, a = (i % 11) / 10 * TAU; q.copy(Math.sin(a + s * 7) > .1 ? A : B); q.toArray(col, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, lettreMat); m.userData.piece = 'corde' + n++; m.castShadow = true; return net(m, .8);
}
let geoNote; export function note(coul = 0x1f6fd6, r = 1) {
  if (!geoNote) { const b = new THREE.BoxGeometry(1.02, .26, .26); b.applyMatrix4(new THREE.Matrix4().makeShear(.2, 0, 0, 0, 0, 0)); b.translate(.18, .96, 0); geoNote = merge([ball(V(-.36, -.72, 0), .34, 1.2, .9, .8, 22), ball(V(.52, -.54, 0), .34, 1.2, .9, .8, 22), sausage([V(-.06, -.68, 0), V(-.06, .9, 0)], .09, .09, 6, 12), sausage([V(.82, -.5, 0), V(.82, 1.06, 0)], .09, .09, 6, 12), (() => { const q = b.clone(); q.translate(.2, 0, 0); return q; })()]); }
  const g = new THREE.Group(); net(put(g, geoNote, toon(coul, coul, .35), [0, 0, 0], { piece: 'note' + n++ }), .9); g.scale.setScalar(r); return g;
}

/* ---------- les disques ---------- */
const faces = {};
function faceDisque(quoi) {
  return faces[quoi] ??= toile(512, 512, (x, S) => {
    const r = S / 2; x.save(); x.beginPath(); x.arc(r, r, r, 0, 7); x.clip();
    if (quoi === 'cd') {
      const c = x.createConicGradient(.6, r, r); ['#f4fbff', '#b9dcff', '#ffd9ef', '#fff6c9', '#c9fff0', '#a8d2ff', '#eef8ff', '#ffffff', '#bfe0ff', '#ffe0f2', '#fffbd9', '#d6fff4', '#9ccbff', '#f4fbff'].forEach((k, i, l) => c.addColorStop(i / (l.length - 1), k)); x.fillStyle = c; x.fillRect(0, 0, S, S);
      x.strokeStyle = 'rgba(31,111,214,.28)'; x.lineWidth = 5; x.beginPath(); x.arc(r, r, r * .93, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(r, r, r * .66, 0, 7); x.stroke();
      x.fillStyle = '#1f6fd6'; x.beginPath(); x.arc(r, r, r * .42, 0, 7); x.fill(); x.fillStyle = '#e4f3ff'; x.beginPath(); x.arc(r, r, r * .27, 0, 7); x.fill(); x.strokeStyle = encre; x.lineWidth = 7; x.beginPath(); x.arc(r, r, r * .27, 0, 7); x.stroke(); x.fillStyle = '#173a86'; x.beginPath(); x.arc(r, r, r * .12, 0, 7); x.fill(); x.stroke();
    } else if (quoi === 'or') {
      const f = x.createLinearGradient(0, 0, S, S); f.addColorStop(0, '#fff0a0'); f.addColorStop(.45, '#ffcf33'); f.addColorStop(1, '#f39a00'); x.fillStyle = f; x.fillRect(0, 0, S, S); x.strokeStyle = '#d97f00'; x.lineWidth = 20; x.beginPath(); x.arc(r, r, r * .8, 0, 7); x.stroke(); x.fillStyle = '#c96a00'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${S * .66}px "Lilita One"`; x.fillText('$', r, r + S * .02);
    } else {
      const f = x.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#ff6b74'); f.addColorStop(1, '#d8172b'); x.fillStyle = f; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.lineWidth = 44; x.beginPath(); x.moveTo(r * .78, r * .62); x.lineTo(r * 1.46, r); x.lineTo(r * .78, r * 1.38); x.closePath(); x.fill(); x.stroke();
    } x.restore();
  });
}
const COTE = { cd: 0x9fc8f5, or: 0xd98a00, play: 0xa30d1f };
export function disque(r = 1.5, quoi = 'cd', ep = .1) { const g = new THREE.Group(), id = 'cd' + n++; net(put(g, new THREE.CylinderGeometry(r, r, r * ep, 56, 1, true), uni(COTE[quoi]), [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id }), 1.1); for (const s of [1, -1]) { const m = net(put(g, new THREE.CircleGeometry(r, 56), new THREE.MeshBasicMaterial({ map: faceDisque(quoi) }), [0, 0, s * r * ep / 2], { ombre: false, piece: id }), 1.1); if (s < 0) m.rotation.y = Math.PI; } return g; }
// Un mur de disques : col × lig exemplaires. regle(i, c, l) rend { quoi, tour (rotation), z, x, y, ech } pour chacun.
export function mur({ col = 25, lig = 40, pas = 1, r = .44 } = {}) {
  const g = new THREE.Group(), N = col * lig, fo = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V();
  const geo = (() => { const a = new THREE.CylinderGeometry(r, r, r * .16, 30, 1, false); a.rotateX(Math.PI / 2); const U = a.attributes.uv, p = a.attributes.position, nn = a.attributes.normal; for (let i = 0; i < p.count; i++) if (Math.abs(nn.getZ(i)) > .5) U.setXY(i, p.getX(i) / r / 2 * Math.sign(nn.getZ(i)) + .5, p.getY(i) / r / 2 + .5); else U.setXY(i, .02 + .0 * i, .5); return a; })();
  for (const quoi of ['cd', 'or', 'play']) { const f = new THREE.InstancedMesh(geo, [uni(COTE[quoi]), new THREE.MeshBasicMaterial({ map: faceDisque(quoi) }), new THREE.MeshBasicMaterial({ map: faceDisque(quoi) })], N); f.userData.piece = 'mur'; f.userData.plein = true; f.userData.fin = .8; f.frustumCulled = false; g.add(f); fo[quoi] = f; }
  g.regle = f => { for (let i = 0; i < N; i++) { const c = i % col, l = Math.floor(i / col), o = f(i, c, l) || {}; for (const quoi in fo) { P.set((c - (col - 1) / 2) * pas + (o.x || 0), (l - (lig - 1) / 2) * pas + (o.y || 0), o.z || 0); Q.setFromEuler(E.set(o.rx || 0, o.tour || 0, o.rz || 0)); S.setScalar(quoi === (o.quoi || 'cd') ? (o.ech ?? 1) || 1e-5 : 1e-5); S.x *= o.ex ?? 1; S.y *= o.ey ?? 1; fo[quoi].setMatrixAt(i, M.compose(P, Q, S)); } } for (const quoi in fo) fo[quoi].instanceMatrix.needsUpdate = true; };
  g.larg = col * pas; g.haut = lig * pas; g.regle(() => ({})); return g;
}

/* ---------- les bonshommes de neige ---------- */
// Une foule : bonnet, écharpe, moufles, sourire et téléphone allumé (dos : l'écran est tourné vers le bonhomme ; cri : sourcils froncés et bouche grande ouverte). regle(i) rend { x, y, z, ry, ech, saut, bras (0 à 1), penche, ecrase }.
const BONNETS = [0x1f6fd6, 0xffd23f, 0xff7eb6, 0xf0304a, 0x22b573, 0x8a5bff, 0xff8a1f, 0xffffff], ECHARPES = [0xf0304a, 0x1f6fd6, 0xffd23f, 0x8a5bff, 0xff8a1f, 0x22b573, 0xff7eb6, 0x0e3f8f];
export function foule(N, ecranTex, { dos, cri } = {}) {
  const g = new THREE.Group(), L = [], corps = [], teteY = 3.0, neige = toon(0xffffff, 0xbfdcff, .12), noir = uni(0x0a0d14);
  const ajoute = (geo, mat, { piece, fin = .75, couleurs, bras = 0, sansTrait, noirNet, ombre = true } = {}) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = ombre; m.receiveShadow = ombre; m.frustumCulled = false; m.userData.piece = 'bn' + piece; m.userData.fin = fin; if (sansTrait) m.userData.sansTrait = true; if (noirNet) { m.userData.perso = true; m.userData.fin = 0; } if (couleurs) { for (let i = 0; i < N; i++) m.setColorAt(i, new THREE.Color(couleurs[(i * 5 + (i >> 2)) % couleurs.length])); } m.bras = bras; g.add(m); L.push(m); return m; };
  const blanc = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: neige.gradientMap });
  ajoute(merge([ball(V(0, 1.02, 0), 1.2, 1.06, .92, 1, 28), ball(V(0, .2, 0), 1.02, 1.15, .4, 1.1, 24)]), neige, { piece: 'corps' }); ajoute(ball(V(0, teteY - .22, .04), .98, 1.04, .94, .98, 28), neige, { piece: 'tete' });
  const face = (x, y, r = .98) => { const q = Math.sqrt(Math.max(0, 1 - (x / 1.02) ** 2 - ((y - teteY + .22) / .92) ** 2)); return V(x, y, .04 + q * .96 + r * 0); };
  ajoute(merge([...[-1, 1].map(s => { const p = face(s * .36, teteY - .06); return ball(p, .15, .82, 1.25, .5, 14); }), ...(cri ? [ball(face(0, teteY - .66), .3, 1, 1.05, .4, 18), ...[-1, 1].map(s => sausage([.64, .4, .16].map((x, i) => { const p = face(s * x, teteY + [.3, .22, .1][i]); p.z += .03; return p; }), .07, .07, 10, 8))] : [sausage([-.44, -.24, 0, .24, .44].map((x, i) => { const p = face(x, teteY - .5 - [.0, .15, .2, .15, .0][i]); p.z += .015; return p; }), .055, .055, 18, 8)])]), noir, { piece: 'yeux', noirNet: true, ombre: false });
  ajoute(merge([...[-1, 1].map(s => { const p = face(s * .36 + .05, teteY + .01); p.z += .06; return ball(p, .05, 1, 1, .5, 8); })]), uni(0xffffff), { piece: 'eclat', noirNet: true, ombre: false });
  ajoute(merge([...[-1, 1].map(s => { const p = face(s * .62, teteY - .34); return ball(p, .15, 1, .7, .25, 12); })]), uni(0xff9fc0), { piece: 'joues', noirNet: true, ombre: false });
  ajoute((() => { const c = new THREE.ConeGeometry(.15, .72, 16); c.rotateX(Math.PI / 2 - .06); const p = face(0, teteY - .26); c.translate(0, p.y, p.z + .3); return c; })(), toon(0xff8a1f), { piece: 'nez', fin: .5 });
  ajoute(merge([.62, 1.05, 1.45].map(y => ball(V(0, y, 1.13 - Math.abs(y - 1.0) * .2), .1, 1, 1, .5, 12))), noir, { piece: 'boutons', noirNet: true, ombre: false });
  // bonnet : calotte, revers, pompon
  ajoute((() => { const s = new THREE.SphereGeometry(1, 30, 16, 0, TAU, 0, Math.PI / 2), P = s.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + .035 * Math.sin(a * 14); P.setXYZ(i, P.getX(i) * 1.02 * k, P.getY(i) * .95, P.getZ(i) * .98 * k); } s.computeVertexNormals(); s.rotateX(-.16); s.translate(0, teteY + .26, -.04); return s; })(), blanc, { piece: 'bonnet', couleurs: BONNETS });
  ajoute((() => { const t = new THREE.TorusGeometry(.97, .2, 12, 40); t.rotateX(Math.PI / 2 - .16); t.scale(1.03, 1.15, 1); t.translate(0, teteY + .27, -.02); return t; })(), blanc, { piece: 'revers', couleurs: ECHARPES }); ajoute(ball(V(0, teteY + 1.32, -.22), .34, 1, 1, 1, 18), toon(0xffffff), { piece: 'pompon' });
  // écharpe : un anneau et un pan qui tombe
  ajoute(merge([(() => { const t = new THREE.TorusGeometry(.82, .24, 12, 36); t.rotateX(Math.PI / 2 + .1); t.translate(0, teteY - 1.02, .02); return t; })(), sausage([V(.42, teteY - 1.05, .82), V(.55, teteY - 1.45, 1.05), V(.6, teteY - 1.95, 1.16)], .2, .25, 12, 12, .6)]), blanc, { piece: 'echarpe', couleurs: ECHARPES });
  // bras : une branche et une moufle ; le droit tient le téléphone, le gauche accompagne
  const epaule = [V(-1.0, 1.55, .1), V(1.0, 1.55, .1)], branche = sausage([V(0, 0, 0), V(0, .55, .05), V(0, 1.15, 0)], .1, .09, 10, 10);
  for (const [k, s] of [[0, -1], [1, 1]]) { ajoute(branche, toon(0x7a4a2c), { piece: 'bras' + s, bras: s, fin: .55 }); ajoute(merge([ball(V(0, 1.38, 0), .34, 1, 1.05, .85, 18), ball(V(-s * .3, 1.28, .08), .16, 1, 1, 1, 12)]), blanc, { piece: 'moufle' + s, bras: s, couleurs: BONNETS }); }
  const tel = new THREE.Group(); ajoute((() => { const b = rbox(1.02, 1.86, .18, .16).toNonIndexed ? rbox(1.02, 1.86, .18, .16) : null; b.translate(0, 2.2, .16); return b; })(), toon(0x14161f), { piece: 'tel', bras: -1 });
  g.ecran = ajoute((() => { const p = plaque(.86, 1.68, .12, uni(0xffffff), 5).geometry; if (dos) p.rotateY(Math.PI); p.translate(0, 2.2, dos ? .058 : .262); return p; })(), ecranTex ? new THREE.MeshBasicMaterial({ map: ecranTex }) : neon(0xbfe6ff, 1.5), { piece: 'ecran', bras: -1, fin: .5, ombre: false });
  const M = new THREE.Matrix4(), B = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), X = new THREE.Matrix4();
  g.regle = f => { for (let i = 0; i < N; i++) { const o = f(i), k = o.ech ?? 1, e = o.ecrase ?? 0; P.set(o.x, o.y + (o.saut ?? 0), o.z); Q.setFromEuler(E.set(o.rx ?? 0, o.ry ?? 0, o.penche ?? 0, 'YXZ')); S.set(k * (1 + e * .45), k * (1 - e), k * (1 + e * .45)); M.compose(P, Q, S); for (const m of L) { if (!m.bras) { m.setMatrixAt(i, M); continue; } const s = m.bras, a = s < 0 ? (o.bras ?? 1) : (o.bras2 ?? .55), z = -s * THREE.MathUtils.lerp(2.1, .14, a), q = epaule[s < 0 ? 0 : 1]; B.makeRotationFromEuler(E.set(.12, s < 0 ? -.1 : 0, s < 0 ? THREE.MathUtils.lerp(2.2, .2, a) + (o.vague ?? 0) : THREE.MathUtils.lerp(-2.2, -.5, a), 'XYZ')); B.setPosition(q); m.setMatrixAt(i, X.multiplyMatrices(M, B)); } } for (const m of L) m.instanceMatrix.needsUpdate = true; };
  g.N = N; g.regle(i => ({ x: (i % 5) * 3.2 - 6.4, y: 0, z: -Math.floor(i / 5) * 3 })); return g;
}

/* ---------- le calendrier ---------- */
export function page(font, texte, { w = 4.6, h = 5.4, ecran } = {}) { // une page : bandeau rouge, « DAY 1 », et la vidéo du jour
  const g = new THREE.Group(), id = 'page' + n++, e = new THREE.ExtrudeGeometry(rond(w, h, .3), { depth: .1, bevelEnabled: false }); e.translate(0, -h / 2, -.1); net(put(g, e, uni(0xffffff), [0, 0, 0], { piece: id }), 1.2);
  const b = new THREE.ExtrudeGeometry(rond(w, h * .3, .3), { depth: .08, bevelEnabled: false }); net(put(g, b, uni(0xe0202f), [0, -h * .15, .02], { piece: id + 'b' }), .8); const t = mot(font, texte, { corps: h * .17, teinte: 'blanc', prof: .08, fin: .6 }); t.position.set(0, -h * .15 - h * .062, .2); g.add(t);
  for (const x of [-w * .3, w * .3]) net(put(g, new THREE.TorusGeometry(.26, .08, 10, 24), toon(0xc9d6e8), [x, .05, 0], { rot: [0, Math.PI / 2, 0], piece: id + 'a' + x }), .6);
  if (ecran) { const q = plaque(w * .8, h * .62, .2, ecran); q.position.set(0, -h * .655, .06); q.userData.piece = id + 'e'; net(q, .9); g.add(q); g.ecran = q; } return g;
}
