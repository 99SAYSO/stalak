// Les objets du reel « I'm glad BandLab is charging », en code : le pupitre, la pluie de boules de neige, le casier de lycée, la liste des versions.
// Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, rng } from './decors.js';
import { mot, net, or, argent } from './objets.js';
import { noeud } from './personnages.js';
import { ball } from './mascotte.js';
import { micro } from './objets-manager.js';
import { perso } from './objets-bandlab.js';
import { ecranVif } from './objets-setup.js';

let n = 0;

// Un pupitre de glace, un petit micro dessus. Posé sur y = 0, le devant vers +z.
export function pupitre({ w = 4.4, h = 4.2 } = {}) {
  const g = new THREE.Group(), id = 'pup' + n++; net(put(g, rbox(w * .82, h, 1.7, .22), toon(0x1f6fd6), [0, h / 2, 0], { piece: id }), 1.2); put(g, rbox(w * .6, h * .62, .2, .12), toon(0xbfe0ff, 0x8fc4ff, .1), [0, h * .48, .86], { piece: id + 'p' });
  net(put(g, rbox(w, .5, 2.3, .2), toon(0xffffff, 0xcfe6ff, .1), [0, h + .1, 0], { piece: id + 'h' }), 1.1); const s = micro(.5); put(g, cyl(.07, .07, 1.0, 10), argent(), [1.5, h + .8, .2], { piece: id + 't' }); s.position.set(1.5, h + 1.5, .2); g.add(s); g.h = h; return perso(g);
}

// Des boules de neige lancées de la foule. Rend (t) ; tirs : [[départ, durée, de [x, y, z], vers [x, y, z], rayon], …]. Chacune éclate à l'arrivée.
export function boules(g, tirs) {
  const blanc = toon(0xffffff, 0xcfe6ff, .14), l = tirs.map((q, i) => { const m = put(g, new THREE.SphereGeometry(1, 22, 18), blanc, [0, 0, 0], { piece: 'bdn' + n + '-' + i }), e = Array.from({ length: 6 }, (_, j) => put(g, new THREE.SphereGeometry(1, 14, 12), blanc, [0, 0, 0], { piece: 'bde' + n + '-' + i + '-' + j, ombre: false })); for (const o of [m, ...e]) { o.userData.fin = .9; o.userData.perso = true; } return { m, e }; }); n++;
  return t => l.forEach(({ m, e }, i) => { const [t0, d, a, b, r] = tirs[i], u = (t - t0) / d, v = (t - t0 - d) / .34; m.visible = u > 0 && u < 1; if (m.visible) { m.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 3.4 * 4 * u * (1 - u) * .5, a[2] + (b[2] - a[2]) * u); m.scale.setScalar(r); }
    e.forEach((q, j) => { q.visible = v > 0 && v < 1; if (!q.visible) return; const h = rng(i * 17 + j * 5 + 2), x = j / 6 * Math.PI * 2 + h(), R = r * (.5 + 2.4 * v), k = r * (.75 + .3 * h()) * (1 - v) ** .7; q.position.set(b[0] + Math.cos(x) * R, b[1] + Math.sin(x) * R - 3 * v * v, b[2] + .5 + h()); q.scale.setScalar(Math.max(.001, k)); if (k < .22) q.visible = false; }); });
}

// Un casier de lycée : une rangée de portes en métal, celle du milieu s'ouvre. Posé sur y = 0. ouvre(k).
export function casiers(font, { nb = 5, h = 10, l = 2.7, coul = 0x2f9bff } = {}) {
  const g = new THREE.Group(), id = 'csr' + n++, c = [toon(coul), toon(0x1f6fd6)], W = nb * l; put(g, rbox(W + .3, h + .4, 2.4, .12), toon(0x173a86), [0, h / 2, -1.4], { piece: id });
  g.portes = Array.from({ length: nb }, (_, i) => { const p = noeud(g, (i - nb / 2) * l + .08, 0, 0); net(put(p, rbox(l - .16, h - .3, .3, .1), c[i % 2], [l / 2 - .08, h / 2, 0], { piece: id + 'p' + i }), 1); for (let j = 0; j < 4; j++) put(p, rbox(l * .5, .14, .1, .05), toon(0x0e3f8f), [l / 2 - .08, h - 1.3 - j * .38, .17], { piece: id + 'f' + i, ombre: false }).userData.fin = .4; put(p, rbox(.24, .9, .3, .08), argent(), [l - .5, h * .48, .25], { piece: id + 'q' + i }); return p; });
  for (let i = 0; i < 7; i++) put(g, ball(V(0, 0, 0), 1, 1.35, .5, 1.3, 20), toon(0xffffff, 0xcfe6ff, .1), [(i - 3) * W / 6.6, h + .35, -1.2], { piece: id + 'n' }); g.ouvre = (k, i = 2) => { g.portes[i].rotation.y = -1.9 * k; return g; }; g.larg = W; return g;
}

// L'écran des versions : la liste défile jusqu'à la version k (1 à 52).
export const ecranVersions = () => ecranVif((x, L, H, k = 1) => { x.fillStyle = '#eef6ff'; x.fillRect(0, 0, L, H); const pas = 104, bas = 700; for (let i = Math.max(1, Math.floor(k) - 7); i <= Math.min(52, Math.ceil(k)); i++) { const y = bas - (k - i) * pas; if (y > H + 60) continue; const f = i === 52; x.fillStyle = f ? '#ffd23f' : i % 2 ? '#ffffff' : '#d6ecff'; x.strokeStyle = '#0a0d14'; x.lineWidth = 6; x.beginPath(); x.roundRect(20, y - 44, L - 40, 88, 20); x.fill(); x.stroke(); x.fillStyle = '#0a0d14'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = '400 52px "Lilita One"'; const s = f ? 'intro_FINAL_v52' : 'intro_v' + i, w = x.measureText(s).width; if (w > L - 90) x.font = `400 ${52 * (L - 90) / w}px "Lilita One"`; x.fillText(s, 44, y + 3); } x.fillStyle = '#1f6fd6'; x.fillRect(0, 0, L, 130); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '400 66px "Lilita One"'; x.fillText('MY SONGS', L / 2, 84); });
