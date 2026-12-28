// Les objets du reel « R.I.P. BandLab », en code : le cercueil de glace, la pierre tombale, la bougie, le livre, les sons vivants et leur tas, mamie.
// Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, rng } from './decors.js';
import { mot, net, or } from './objets.js';
import { noeud } from './personnages.js';
import { ball, sausage, merge } from './mascotte.js';
import { toile, plaque, flamme } from './accessoires.js';
import { poly } from './objets-auto.js';
import { canne } from './objets-manager.js';
import { perso } from './objets-bandlab.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2, uni = c => new THREE.MeshBasicMaterial({ color: c });
const couche = (pts, h, b = .12) => { const e = new THREE.ExtrudeGeometry(poly(pts, .35), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 14 }); e.translate(0, 0, b); e.rotateX(-Math.PI / 2); return e; };

/* ---------- le cercueil ---------- */
// Posé sur y = 0, la tête à gauche, le grand côté vers +z ; 9,6 de long, le bord à la hauteur g.bord. ouvre(k) : le couvercle bascule vers l'arrière ;
// lueur(k) : la lumière bleue du dedans.
const FORME = [[-4.8, -1.35], [-2.5, -2.15], [4.8, -1.3], [4.8, 1.3], [-2.5, 2.15], [-4.8, 1.35]];
export function cercueil(font, texte = 'BANDLAB', { coul = 0x6fb4f5, h = 2.3, pieds = .7 } = {}) {
  const g = new THREE.Group(), id = 'cer' + n++, c = toon(coul, 0x3f8fe0, .1), haut = pieds + h; g.bord = haut;
  for (const x of [-3, 3]) net(put(g, rbox(1.2, pieds + .1, 3.2, .2), toon(0xffffff, 0xcfe6ff, .1), [x, pieds / 2, 0], { piece: id + 'p' + x }), 1);
  net(put(g, couche(FORME, h), c, [0, pieds, 0], { piece: id }), 1.4); const dans = put(g, couche(FORME.map(([x, y]) => [x * .92, y * .84]), .1, .02), uni(0x0b1a44), [0, haut - .06, 0], { piece: id + 'd', ombre: false }); g.dans = dans;
  const face = noeud(g, .75, pieds + h / 2, 1.92); face.rotation.y = .116; const m = mot(font, texte, { corps: 1.2, teinte: 'blanc', prof: .12, fin: .8 }); m.scale.setScalar(Math.min(1, 5.6 / m.userData.larg)); m.position.y = -.52 * m.scale.y; face.add(m);
  const char = noeud(g, 0, haut + .02, -1.7), cv = noeud(char, 0, 0, 1.7); net(put(cv, couche(FORME.map(([x, y]) => [x * 1.03, y * 1.08]), .55), toon(0x9fd0ff, 0x6fb4f5, .1), [0, 0, 0], { piece: id + 'c' }), 1.4);
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 1.42; put(cv, ball(V(0, 0, 0), .95, 1.1, .42, 1.25 - .06 * i, 20), toon(0xffffff, 0xcfe6ff, .12), [x, .62, 0], { piece: id + 'n' }); }
  const lu = noeud(g, 0, haut, -4.9), cone = Array.from({ length: 5 }, (_, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + .3 * (i % 2), 9), new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide })); q.position.set((i - 2) * 1.7, 4.5, -.3 + .1 * i); q.rotation.z = -(i - 2) * .12; q.userData.sansTrait = true; lu.add(q); return q; });
  g.ouvre = (k, saute = 0) => { char.rotation.x = -1.95 * k; char.position.y = haut + .02 + saute; return g; }; g.lueur = (k, t = 0) => { lu.visible = k > .01; dans.material.color.set(0x0b1a44).lerp(new THREE.Color(0x46d0ff), k); cone.forEach((q, i) => { q.material.opacity = k * (.24 + .12 * Math.sin(t * 5 + i * 1.7)); q.scale.y = .4 + .6 * k; q.position.y = 4.5 * q.scale.y; }); return g; }; g.ouvre(0); return g.lueur(0);
}

/* ---------- la pierre tombale ---------- */
// lignes : [[texte, corps en pixels, couleur, milieu en y (0 à 1)], …]. Posée sur y = 0, face vers +z.
export function tombe(lignes, { w = 6.4, h = 8, d = 1.4, coul = 0xa9c6ea } = {}) {
  const g = new THREE.Group(), id = 'tom' + n++, s = new THREE.Shape(), a = w / 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h - a * .8); s.bezierCurveTo(a, h + .3, -a, h + .3, -a, h - a * .8); s.closePath();
  const e = new THREE.ExtrudeGeometry(s, { depth: d - .3, bevelEnabled: true, bevelSize: .15, bevelThickness: .15, bevelSegments: 3, curveSegments: 30 }); e.translate(0, 0, -d / 2 + .15); net(put(g, e, toon(coul, 0x6f93c8, .1), [0, 0, 0], { piece: id }), 1.5);
  const W = 800, H = Math.round(W * h / w), t = toile(W, H, x => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const [q, c, col, y] of lignes) { x.font = `400 ${c}px "Lilita One"`; const l = x.measureText(q).width; if (l > W * .84) x.font = `400 ${c * W * .84 / l}px "Lilita One"`; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(q, W / 2, y * H + 6); x.fillStyle = col; x.fillText(q, W / 2, y * H); } });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.set(0, h / 2, d / 2 + .03); p.userData.sansTrait = true; g.add(p);
  for (let i = 0; i < 5; i++) put(g, ball(V(0, 0, 0), .95, 1.2, .5, 1.1, 20), toon(0xffffff, 0xcfe6ff, .12), [(i - 2) * w * .17, h - .04 - Math.abs(i - 2) ** 2 * .32, 0], { piece: id + 'n' });
  net(put(g, ball(V(0, 0, 0), 1, w * .72, .7, 2, 26), toon(0xffffff, 0xcfe6ff, .1), [0, .1, .3], { piece: id + 's' }), 1); return g;
}

/* ---------- la bougie, le livre ---------- */
export function bougie(h = 1.8) { const g = new THREE.Group(), id = 'bou' + n++, f = flamme(1.15); put(g, cyl(.34, .38, h, 24), toon(0xfff3d6), [0, h / 2, 0], { piece: id }); put(g, ball(V(0, 0, 0), .4, 1, .4, 1, 16), toon(0xffffff), [0, h, 0], { piece: id }); f.position.y = h + .05; g.add(f); g.vacille = t => { f.scale.set(1 + .1 * Math.sin(t * 19), 1 + .14 * Math.sin(t * 13 + 1), 1); return g; }; return g; }
// Un gros livre noir ouvert, la couverture vers +z (on voit « R.I.P. »), les pages vers celle qui lit.
export function livre(font) { const g = new THREE.Group(), id = 'liv' + n++; for (const s of [-1, 1]) { const q = noeud(g); q.rotation.y = -s * .3; net(put(q, rbox(2.3, 3.1, .22, .1), toon(0x1a1d2b), [s * 1.15, 0, 0], { piece: id + s }), 1.1); put(q, rbox(2.1, 2.85, .4, .08), toon(0xfff7e0), [s * 1.1, .02, -.25], { piece: id + 'p' + s }); put(q, rbox(1.8, .1, .1, .04), or(), [s * 1.15, 1.25, .12], { piece: id + 'o' + s }); put(q, rbox(1.8, .1, .1, .04), or(), [s * 1.15, -1.25, .12], { piece: id + 'o' + s }); } const m = mot(font, 'R.I.P.', { corps: .85, teinte: 'jaune', prof: .1, fin: .6 }); m.position.set(0, -.3, .62); g.add(m); return perso(g); }

/* ---------- les sons vivants ---------- */
const TONS = [0x1f6fd6, 0xff5c8a, 0xffb81c, 0x22b573, 0x8a4dff, 0xff7a2f, 0x19b5c9];
// La tête de Lil Puddle sur une pochette. etat : 'dort', 'entrouvre', 'ouvre', 'rit'.
const visageSon = (x, L, H, etat, fond, titre) => {
  x.fillStyle = fond; x.fillRect(0, 0, L, H); x.lineWidth = L * .035; x.strokeStyle = ENCRE; x.lineCap = x.lineJoin = 'round'; const X = L / 2, Y = H * .47, R = L * .34;
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#7a3cf0'; x.beginPath(); x.ellipse(X, Y - R * .42, R * 1.04, R * .74, 0, Math.PI, TAU); x.lineTo(X + R * 1.45, Y - R * .42); x.lineTo(X + R * 1.45, Y - R * .2); x.lineTo(X - R * 1.04, Y - R * .2); x.closePath(); x.fill(); x.stroke();
  for (const s of [-1, 1]) { const a = X + s * R * .4, b = Y + R * .12; if (etat === 'dort' || etat === 'rit') { x.beginPath(); x.arc(a, b + (etat === 'dort' ? -R * .06 : R * .1), R * .2, etat === 'dort' ? .15 : Math.PI + .15, etat === 'dort' ? Math.PI - .15 : TAU - .15); x.stroke(); } else { const k = etat === 'ouvre' ? 1 : .42; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a, b, R * .24, R * .28 * k, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = ENCRE; x.beginPath(); x.ellipse(a, b, R * .11, R * .13 * k, 0, 0, TAU); x.fill(); } }
  x.fillStyle = '#ff8a1f'; x.beginPath(); x.moveTo(X - R * .1, Y + R * .3); x.lineTo(X + R * .5, Y + R * .42); x.lineTo(X - R * .06, Y + R * .52); x.closePath(); x.fill(); x.stroke(); x.beginPath(); if (etat === 'rit' || etat === 'ouvre') { x.fillStyle = '#1b1220'; x.ellipse(X - R * .06, Y + R * .7, R * .26, R * .17, 0, 0, TAU); x.fill(); x.stroke(); } else { x.moveTo(X - R * .2, Y + R * .72); x.lineTo(X + R * .1, Y + R * .7); x.stroke(); }
  if (titre) { x.fillStyle = '#fff'; x.strokeStyle = ENCRE; x.lineWidth = L * .045; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${L * .16}px "Lilita One"`; x.strokeText(titre, X, H * .9); x.fillText(titre, X, H * .9); }
};
const TITRES = ['HOOK 1', 'DEMO 7', 'IDEA 12', 'FINAL 3', 'BEAT 40', 'INTRO', 'NO TITLE'];
// Une pochette avec des bras et des jambes. Pieds à y = 0, regard vers +z. pose({ bras: [droit, gauche], jambes: [droite, gauche], penche, saute }) ; mine(etat).
export function son(i) {
  const g = new THREE.Group(), id = 'son' + n++, corps = noeud(g, 0, 3.0, 0), c = TONS[i % 7], noir = toon(0x1a1d2b), fond = '#' + new THREE.Color(c).getHexString(), tx = {}, w = 3.3, h = 3.9;
  net(put(corps, rbox(w, h, .8, .3), toon(c), [0, 0, 0], { piece: id }), 1.4); const f = put(corps, new THREE.PlaneGeometry(w - .5, h - .5), uni(0xffffff), [0, 0, .415], { piece: id, ombre: false });
  const fait = e => tx[e] ??= toile(420, Math.round(420 * (h - .5) / (w - .5)), (x, L, H) => visageSon(x, L, H, e, fond, TITRES[i % 7]));
  const J = [-1, 1].map(s => { const q = noeud(g, s * .8, 1.25, 0); put(q, sausage([V(0, .1, 0), V(0, -.95, 0)], .17, .16, 8, 12), noir, [0, 0, 0], { piece: id + 'j' + s }); put(q, ball(V(0, -1.05, .2), .42, 1, .6, 1.4, 20), toon(0xffffff), [0, 0, 0], { piece: id + 'q' + s }); return q; });
  const B = [-1, 1].map(s => { const q = noeud(corps, s * w / 2, .1, .1); put(q, sausage([V(0, 0, 0), V(s * .8, 0, .1), V(s * 1.5, 0, .1)], .16, .15, 10, 12), noir, [0, 0, 0], { piece: id + 'b' + s }); put(q, ball(V(s * 1.7, 0, .1), .4, 1, 1, .8, 18), toon(0xffffff), [0, 0, 0], { piece: id + 'g' + s }); return q; });
  g.mine = e => { f.material.map = fait(e); f.material.needsUpdate = true; return g; }; g.pose = ({ bras = [-.6, -.6], jambes = [0, 0], penche = 0, saute = 0, membres = true } = {}) => { corps.position.y = 3 + saute; corps.rotation.z = penche; B.forEach((q, j) => { q.visible = membres; q.rotation.z = (j ? 1 : -1) * bras[j]; }); J.forEach((q, j) => { q.visible = membres; q.position.y = 1.25 + saute; q.rotation.set(-jambes[j] * .5, 0, (j ? 1 : -1) * Math.abs(jambes[j]) * .4); }); return g; }; perso(g); g.mine('dort'); return g.pose();
}
// Un tas de N sons endormis, en rangs serrés. montre(k) : combien sont sortis (de 0 à N), dans l'ordre. Milieu du bas en (0, 0, 0).
export function tasSons(N = 112, { col = 12, pas = [1.02, 1.12], k = .92 } = {}) {
  const g = new THREE.Group(), id = 'tas' + n++, lots = TONS.map((c, j) => { const nb = Math.ceil((N - j) / 7), corps = new THREE.InstancedMesh(rbox(1.0, 1.18, .3, .1), toon(c), nb), t = toile(210, 252, (x, L, H) => visageSon(x, L, H, 'dort', '#' + new THREE.Color(c).getHexString())), face = new THREE.InstancedMesh(new THREE.PlaneGeometry(.88, 1.06), new THREE.MeshBasicMaterial({ map: t }), nb); corps.userData.piece = id + j; face.userData.piece = id + j; corps.userData.fin = .7; for (const m of [corps, face]) { m.frustumCulled = false; m.userData.perso = true; g.add(m); } return { corps, face }; });
  const M = new THREE.Matrix4(), P = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V();
  g.montre = (vu, t = 0) => { for (let i = 0; i < N; i++) { const h = rng(i * 13 + 4), r = Math.floor(i / col), c = i % col, u = Math.max(0, Math.min(1, vu - i)), e = u <= 0 ? .0001 : k * (.6 + .4 * u), o = .03 * Math.sin(t * 3 + i * .9); P.set((c - (col - 1) / 2 + (r % 2 ? .3 : -.2)) * pas[0], (r + .55) * pas[1] + (1 - u) * 1.2, (h() - .5) * .5 - r * .06); Q.setFromEuler(E.set(0, (h() - .5) * .3, (h() - .5) * .22 + o)); S.setScalar(e); M.compose(P, Q, S); lots[i % 7].corps.setMatrixAt(Math.floor(i / 7), M); P.z += .165 * e; M.compose(P, Q, S); lots[i % 7].face.setMatrixAt(Math.floor(i / 7), M); } lots.forEach(l => { l.corps.instanceMatrix.needsUpdate = l.face.instanceMatrix.needsUpdate = true; }); return g; };
  g.haut = Math.ceil(N / col) * pas[1]; return g.montre(N);
}

/* ---------- mamie ---------- */
// Une vieille bonne femme de neige : chignon, lunettes rondes, châle violet, canne. Pieds à y = 0. pose({ bras: [droit, gauche], penche, saute, tete }).
export function mamie() {
  const g = new THREE.Group(), id = 'mam' + n++, c = noeud(g), nei = toon(0xffffff, 0xcfe0ff, .1), gris = toon(0x9fb2d6), noir = toon(0x1a1d2b), ros = toon(0xd45cff);
  put(c, ball(V(0, 0, 0), 1.75, 1.06, .92, 1, 34), nei, [0, 1.55, 0], { piece: id + 'a' }); put(c, ball(V(0, 0, 0), 1.35, 1.05, .95, 1, 32), nei, [0, 3.75, 0], { piece: id + 'b' });
  net(put(c, (() => { const l = new THREE.LatheGeometry([[.7, 4.75], [1.2, 4.5], [1.62, 3.9], [1.9, 3.1]].map(p => new THREE.Vector2(...p)), 40); return l; })(), Object.assign(ros.clone(), { side: THREE.DoubleSide }), [0, 0, 0], { piece: id + 'c' }), 1.1); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; put(c, ball(V(0, 0, 0), .24, 1, 1, 1, 12), toon(0xffd23f), [Math.cos(a) * 1.9, 3.05, Math.sin(a) * 1.9], { piece: id + 'f' }); }
  const t = noeud(c, 0, 5.3, 0); put(t, ball(V(0, 0, 0), 1.3, 1.08, .98, 1, 34), nei, [0, .35, 0], { piece: id + 't' }); put(t, ball(V(0, 0, 0), 1.36, 1.08, .95, .98, 30), gris, [0, .62, -.28], { piece: id + 'h' }); put(t, ball(V(0, 0, 0), .72, 1, .9, 1, 24), gris, [0, 1.95, -.2], { piece: id + 'k' });
  for (const s of [-1, 1]) { put(t, new THREE.TorusGeometry(.42, .075, 12, 30), uni(0xffc21f), [s * .5, .42, 1.3], { trait: false, ombre: false }); put(t, sausage([V(s * .26, .4, 1.24), V(s * .48, .54, 1.26), V(s * .7, .4, 1.24)], .07, .07, 10, 8), noir, [0, 0, 0], { trait: false, ombre: false }); put(t, ball(V(0, 0, 0), .2, 1, .7, .3, 12), uni(0xff9fc0), [s * .84, .02, 1.02], { trait: false, ombre: false }); }
  put(t, new THREE.ConeGeometry(.2, .9, 18), toon(0xff8a1f), [0, .16, 1.6], { rot: [Math.PI / 2, 0, 0], piece: id + 'nez' }); put(t, sausage([V(-.4, -.24, 1.16), V(0, -.42, 1.24), V(.4, -.24, 1.16)], .08, .08, 12, 8), noir, [0, 0, 0], { trait: false, ombre: false });
  const B = [-1, 1].map(s => { const q = noeud(c, s * 1.2, 4.1, .1); put(q, merge([sausage([V(0, 0, 0), V(s * 1.0, .1, .1), V(s * 1.9, .3, .2)], .14, .11, 12, 10), ...[-.5, .1, .6].map(a => sausage([V(s * 1.85, .28, .2), V(s * 2.3, .4 + a * .6, .24)], .09, .07, 6, 8))]), toon(0x7a4a2c), [0, 0, 0], { piece: id + 'r' + s }); return q; });
  const ca = canne(3.4); ca.position.set(-1.95, .3, .2); B[0].add(ca); g.canne = ca; perso(g);
  g.pose = ({ bras = [0, 0], penche = 0, saute = 0, tete = 0, canne: a = 0 } = {}) => { c.position.y = saute; c.rotation.z = penche; t.rotation.z = tete; B.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * bras[i]; }); ca.rotation.z = a; return g; }; return g.pose();
}
