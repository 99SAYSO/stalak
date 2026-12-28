// Le bloc de glace qui enferme un personnage, et la page de calendrier. En code, tout se règle avec le temps donné.
import * as THREE from 'three';
import { put, rbox, toon, V } from './decors.js';
import { toile, page } from './accessoires.js';
import { net } from './objets.js';
import { ball } from './mascotte.js';
import { perso } from './objets-bandlab.js';

let n = 0;
// Posé sur y = 0. Les arêtes sont pleines, les faces laissent voir dedans. luit(t) : le reflet glisse sur la glace.
export function blocGlace({ w = 6.3, h = 9.2, d = 4.6 } = {}) {
  const g = new THREE.Group(), id = 'glb' + n++, arete = toon(0xe6f6ff, 0x9fd4ff, .25), e = .44;
  // le fond et les côtés sont pleins (vus de l'intérieur) : le bloc garde sa couleur devant n'importe quel décor
  const plein = c => new THREE.MeshBasicMaterial({ color: c });
  put(g, new THREE.PlaneGeometry(w, h), plein(0x6dbcf7), [0, h / 2, -d / 2], { ombre: false, piece: id + 'f' }).userData.fin = .3;
  for (const s of [-1, 1]) put(g, new THREE.PlaneGeometry(d, h), plein(0x8fd0ff), [s * w / 2, h / 2, 0], { rot: [0, -s * Math.PI / 2, 0], ombre: false, piece: id + 'g' + s }).userData.fin = .3;
  put(g, new THREE.PlaneGeometry(w, d), plein(0xa9ddff), [0, .02, 0], { rot: [-Math.PI / 2, 0, 0], ombre: false, piece: id + 'h' }).userData.fin = .3;
  put(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .3, depthWrite: false }), [0, h / 2, d / 2], { trait: false, ombre: false }).renderOrder = 6;
  for (const x of [-1, 1]) for (const z of [-1, 1]) net(put(g, rbox(e, h, e, .1), arete, [x * w / 2, h / 2, z * d / 2], { piece: id }), 1.1);
  for (const y of [0, h]) { for (const z of [-1, 1]) net(put(g, rbox(w + e, e, e, .1), arete, [0, y, z * d / 2], { piece: id }), 1.1); for (const x of [-1, 1]) net(put(g, rbox(e, e, d, .1), arete, [x * w / 2, y, 0], { piece: id }), 1.1); }
  // la neige dessus, et des glaçons qui pendent
  for (let i = 0; i < 7; i++) put(g, ball(V(0, 0, 0), 1, 1.05, .62, 1.2, 20), toon(0xffffff, 0xcfe6ff, .1), [(i - 3) * w / 6.6, h + .3, d / 2 - (i % 2 ? .9 : .5)], { piece: id + 'n' });
  for (let i = 0; i < 6; i++) { const l = [1.3, .7, 1.7, .9, 1.4, .8][i]; net(put(g, new THREE.ConeGeometry(.24, l, 10), arete, [(i - 2.5) * w / 6.2, h - .1 - l / 2, d / 2 + .1], { rot: [Math.PI, 0, 0], piece: id + 'c' + i }), .8); }
  // deux grands reflets de biais
  const refl = [[0, .75], [1.25, .34]].map(([x, l]) => { const s = new THREE.Shape(); s.moveTo(-l / 2 - 1, -2.4); s.lineTo(l / 2 - 1, -2.4); s.lineTo(l / 2 + 1, 2.4); s.lineTo(-l / 2 + 1, 2.4); const m = put(g, new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }), [x, h * .5, d / 2 + .03], { trait: false, ombre: false }); m.renderOrder = 7; m.userData.x0 = x; return m; });
  g.luit = t => { const u = (t * .45) % 1; refl.forEach(m => { m.position.x = m.userData.x0 - w * .28 + u * w * .32; m.material.opacity = .5 * Math.sin(u * Math.PI); }); return g; };
  Object.assign(g, { w, h, d }); return perso(g).luit(.6);
}

// Une page de calendrier : le mois dans le bandeau, le jour en énorme.
export const jour = (font, mois, nb, coul = '#0a0d14') => perso(page(font, mois, { w: 6, h: 7, ecran: toile(620, 560, (x, L, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, L, H); x.fillStyle = coul; x.font = '400 470px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nb, L / 2, H / 2 + 26, L - 40); }) }));
