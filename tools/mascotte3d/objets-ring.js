// Les objets du match de « What happened to Triller? », en code : le ring, le barbecue, la civière, la pancarte, la cloche, la valise. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { V, rng, toon, neon, put, rbox, cyl, pile } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, net, or, orClair } from './objets.js';

const TAU = Math.PI * 2; let n = 0;

/* ---------- le ring : une estrade, un tapis, quatre poteaux, trois cordes ---------- */
// w, d : le tapis ; h : la hauteur de l'estrade. Les cordes de devant sont basses ou absentes, pour ne rien cacher. g.dessus : la hauteur du tapis.
export function ring({ w = 13.6, d = 9.6, h = 1.3, avant = false, haut = 4.6 } = {}) {
  const g = new THREE.Group(), id = 'ring' + n++; put(g, rbox(w + 1.2, h, d + 1.2, .2), toon(0x17409a), [0, h / 2 - .1, 0], { piece: id }); const N = Math.round(w / 1.7); for (let i = 0; i < N; i++) put(g, rbox((w + 1.2) / N * .98, h * .82, .16, .1), toon(i % 2 ? 0x1f6fd6 : 0xf4f9ff), [((i + .5) / N - .5) * (w + 1.2), h / 2 - .1, d / 2 + .62], { piece: id + 'j' + i });
  net(put(g, rbox(w + 1.3, .34, d + 1.3, .14), toon(0xf7fbff), [0, h, 0], { piece: id + 't' }), 1); net(put(g, rbox(w - .6, .1, d - .6, .05), toon(0xdcebfb), [0, h + .16, 0], { piece: id + 'u' }), .5); net(put(g, cyl(2.5, 2.5, .08, 60), toon(0x2b84ee), [0, h + .22, 0], { piece: id + 'c' }), .5); net(put(g, cyl(2.05, 2.05, .1, 60), toon(0xdcebfb), [0, h + .225, 0], { piece: id + 'd' }), .4);
  const X = w / 2 - .1, Z = d / 2 - .1, Y = h + .15, cos = [0xf0304a, 0xf0304a, 0x1f6fd6, 0x1f6fd6];
  [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].forEach(([a, b], i) => { if (!avant && i > 1) return; put(g, cyl(.3, .34, haut + .5, 24), toon(0xc9d6e8), [a, Y + haut / 2 + .1, b], { piece: id + 'p' + i }); net(put(g, new THREE.SphereGeometry(.42, 24, 18), orClair(), [a, Y + haut + .45, b], { piece: id + 'b' + i }), .8); for (const y of [.34, .62, .9]) put(g, rbox(.62, .98, .62, .24), toon(cos[i]), [a - Math.sign(a) * .32, Y + haut * y, b - Math.sign(b) * .32], { piece: `${id}m${i}${y}` }); });
  const corde = (A, B, c, k) => { const m = A.clone().add(B).multiplyScalar(.5); m.y -= .14; net(put(g, sausage([A, m, B], .13, .13, 30, 12), toon(c), [0, 0, 0], { piece: id + 'r' + k }), .75); }; [[.34, 0x1f6fd6], [.62, 0xffffff], [.9, 0xf0304a]].forEach(([y, c], i) => { const q = Y + haut * y; corde(V(-X, q, -Z), V(X, q, -Z), c, 'a' + i); for (const s of [-1, 1]) corde(V(s * X, q, -Z), V(s * X, q - (avant ? 0 : haut * y * .55), avant ? Z : Z + .4), c, 'c' + s + i); if (avant) corde(V(-X, q, Z), V(X, q, Z), c, 'd' + i); });
  g.dessus = h + .24; g.bord = [X, Z]; return g;
}

/* ---------- le barbecue : une demi-boule rouge sur trois pieds, une grille, des saucisses, des flammes ---------- */
export function barbecue({ r = 1.9, h = 3.5 } = {}) {
  const g = new THREE.Group(), id = 'bbq' + n++; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; net(put(g, sausage([V(Math.cos(a) * r * .55, h - .7, Math.sin(a) * r * .55), V(Math.cos(a) * r * .95, 0, Math.sin(a) * r * .95)], .13, .13, 8, 12), toon(0xc9d6e8), [0, 0, 0], { piece: id + 'p' + i }), .7); }
  const b = new THREE.SphereGeometry(r, 44, 24, 0, TAU, Math.PI / 2, Math.PI / 2); b.scale(1, .82, 1); net(put(g, b, toon(0xe0202f), [0, h, 0], { piece: id }), 1.1); net(put(g, new THREE.TorusGeometry(r, .14, 12, 60), toon(0x9c1220), [0, h, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'b' }), .8); put(g, new THREE.CircleGeometry(r * .97, 44), toon(0xff7a2f, 0xff5a1f, .8), [0, h - .06, 0], { rot: [-Math.PI / 2, 0, 0], trait: false, ombre: false });
  for (let i = -3; i <= 3; i++) { const x = i * r * .26, L = Math.sqrt(1 - (x / r) ** 2) * r * .97; net(put(g, sausage([V(x, h + .08, -L), V(x, h + .08, L)], .06, .06, 4, 8), toon(0x2b2b31), [0, 0, 0], { piece: id + 'g' }), .35); }
  g.saucisses = [[-.95, .25, .3], [-.2, -.2, -.25], [.62, .28, .2], [1.1, -.55, -.3]].map(([x, z, a], i) => { const m = net(put(g, sausage([V(-.62, 0, 0), V(-.2, .1, 0), V(.25, .09, 0), V(.66, -.02, 0)], .24, .24, 18, 16), toon(i % 2 ? 0xc4542a : 0xd9683a), [x * r / 1.9, h + .32, z * r / 1.9], { piece: id + 's' + i }), .8); m.rotation.y = a + .5; return m; });
  g.flammes = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, f = new THREE.Group(), p = k => [[.001, 0], [.26, .12], [.34, .36], [.24, .7], [.08, 1.08], [.001, 1.3]].map(([c, d]) => new THREE.Vector2(c * k, d * k)); net(put(f, new THREE.LatheGeometry(p(1), 16), toon(0xff7a1f, 0xff5a00, .8), [0, 0, 0], { piece: id + 'f' + i, ombre: false }), .6); const c = put(f, new THREE.LatheGeometry(p(.55), 14), toon(0xffe04a, 0xffd21f, .9), [0, .04, .16], { trait: false, ombre: false }); f.position.set(Math.cos(a) * r * .72, h + .1, Math.sin(a) * r * .72); g.add(f); return f; });
  /** t : le temps ; k : la force du feu. */
  g.brule = (t, k = 1) => { g.flammes.forEach((f, i) => { const u = k * (.75 + .35 * Math.sin(t * 11 + i * 2.1) + .2 * Math.sin(t * 17 + i)); f.scale.set(.8 + .2 * u, Math.max(.05, u), .8 + .2 * u); f.rotation.z = .14 * Math.sin(t * 9 + i * 1.7); f.visible = u > .12; }); return g; }; g.haut = h; return g.brule(0);
}
