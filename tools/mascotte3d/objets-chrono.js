// Les objets du reel « He made a hit in 15 minutes », en code : le chronomètre, le gros bouton de Lil Puddle, les toiles d'araignée,
// le terrain de football américain, le casque, le ballon, la toque de diplômé, l'oreiller. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, rng } from './decors.js';
import { toile } from './accessoires.js';
import { mot, net, or, argent } from './objets.js';
import { noeud } from './personnages.js';
import { ball, sausage, merge } from './mascotte.js';
import { ecranVif } from './objets-setup.js';
import { perso } from './objets-bandlab.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2, uni = c => new THREE.MeshBasicMaterial({ color: c });

/* ---------- le chronomètre ---------- */
// Centré, face vers +z, rayon r. regle(min) : les minutes restantes (15 à 0) ; aiguille à part : g.aiguille.
export function chrono({ r = 3.2 } = {}) {
  const g = new THREE.Group(), id = 'chr' + n++, noir = toon(0x14161f), S = 760, tx = toile(S, S, () => {}), x = tx.x; let vu = null;
  put(g, cyl(r, r, 1.5, 64), toon(0x8cc6fb, 0x3f8fe0, .12), [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id });
  for (const s of [-1, 1]) net(put(g, new THREE.TorusGeometry(r * .97, .34, 18, 72), or(), [0, 0, s * .7], { piece: id + 'b' + s }), 1.3);
  const face = put(g, new THREE.CircleGeometry(r * .9, 64), new THREE.MeshBasicMaterial({ map: tx }), [0, 0, .78], { piece: id + 'f', ombre: false }); face.userData.fin = .5;
  put(g, cyl(.5, .5, .8, 24), noir, [0, r + .6, 0], { piece: id + 'c' }); put(g, cyl(.85, .85, .62, 28), toon(0xe0202f), [0, r + 1.2, 0], { piece: id + 'd' });
  for (const s of [-1, 1]) { const q = noeud(g); q.rotation.z = -s * .72; put(q, cyl(.24, .24, .7, 16), noir, [0, r + .5, 0], { piece: id + 'e' + s }); put(q, cyl(.48, .48, .42, 22), or(), [0, r + .95, 0], { piece: id + 'g' + s }); }
  for (const [a, b, k] of [[-.9, .45, .9], [.2, .3, 1.1], [1.05, .1, .7]]) put(g, ball(V(0, 0, 0), k * .62, 1.3, .55, .9, 18), toon(0xffffff, 0xcfe6ff, .12), [a * r * .75, r * (1 - .28 * a * a) + b * .2, .2], { piece: id + 'n' });
  const ai = noeud(g, 0, r * .22, .95); put(ai, rbox(.2, r * .5, .16, .07), toon(0xe0202f), [0, r * .2, 0], { piece: id + 'a', ombre: false }); put(ai, cyl(.26, .26, .24, 20), noir, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'a', ombre: false }); g.aiguille = ai;
  g.regle = min => {
    const s = Math.max(0, Math.round(min * 60)), T = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; ai.rotation.z = min / 15 * TAU; if (T === vu) return g; vu = T;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S); const c = S / 2, cy = c - S * .122;
    x.fillStyle = s ? '#ffd23f' : '#ff8a94'; x.beginPath(); x.moveTo(c, cy); x.arc(c, cy, S * .3, -Math.PI / 2 - min / 15 * TAU, -Math.PI / 2); x.closePath(); x.fill();
    for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; x.strokeStyle = ENCRE; x.lineWidth = i % 5 ? 9 : 17; x.beginPath(); x.moveTo(c + Math.sin(a) * S * .27, cy - Math.cos(a) * S * .27); x.lineTo(c + Math.sin(a) * S * .325, cy - Math.cos(a) * S * .325); x.stroke(); }
    x.fillStyle = ENCRE; x.beginPath(); x.roundRect(c - 230, S * .635, 460, 168, 34); x.fill(); x.fillStyle = s ? '#ffd23f' : '#ff5c6a'; x.font = '400 156px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T, c, S * .635 + 92); tx.needsUpdate = true; return g;
  };
  g.r = r; perso(g); return g.regle(15);
}

/* ---------- l'écran du snippet ---------- */
export const ecranSnippet = () => ecranVif((x, L, H, t = 0, k = 1) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#35a7ff'); G.addColorStop(1, '#0e3f8f'); x.fillStyle = G; x.fillRect(0, 0, L, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '400 88px "Lilita One"'; x.fillText('SNIPPET', L / 2, 130); for (let i = 0; i < 11; i++) { const q = 200 * (.25 + .75 * Math.abs(Math.sin(t * 7 + i * 1.7))); x.fillStyle = ['#ffd23f', '#ffffff'][i % 2]; x.beginPath(); x.roundRect(48 + i * 34, 350 - q / 2, 21, q, 8); x.fill(); } x.fillStyle = k > .5 ? '#22d06a' : '#ffffff'; x.beginPath(); x.roundRect(60, 590, L - 120, 130, 40); x.fill(); x.fillStyle = k > .5 ? '#fff' : '#1f6fd6'; x.font = '400 84px "Lilita One"'; x.fillText(k > .5 ? 'POSTED' : 'POST', L / 2, 660); });

/* ---------- le bouton de Lil Puddle ---------- */
// Une console posée sur y = 0, un énorme bouton « SNARE ». tourne(a).
export function reglage(font) {
  const g = new THREE.Group(), id = 'reg' + n++; net(put(g, rbox(6.2, 5.0, 2.2, .3), toon(0x2b2f45), [0, 2.5, 0], { piece: id }), 1.3); put(g, rbox(6.6, .5, 2.6, .2), toon(0x8a5a3a), [0, .25, 0], { piece: id + 's' });
  const m = mot(font, 'SNARE', { corps: 1.0, teinte: 'jaune', prof: .12, fin: .7 }); m.scale.setScalar(Math.min(1, 4.4 / m.userData.larg)); m.position.set(0, 3.95, 1.2); g.add(m);
  for (let i = 0; i <= 10; i++) { const a = -2.3 + 4.6 * i / 10; put(g, ball(V(0, 0, 0), .13, 1, 1, .5, 10), uni(i < 6 ? 0x35e07a : 0xff5c6a), [Math.sin(a) * 1.85, 2.15 + Math.cos(a) * 1.55, 1.14], { trait: false, ombre: false }); }
  const b = noeud(g, 0, 2.1, 1.2); net(put(b, cyl(1.2, 1.35, .9, 40), toon(0xff5c8a), [0, 0, .35], { rot: [Math.PI / 2, 0, 0], piece: id + 'b' }), 1.1); put(b, rbox(.26, .95, .2, .08), toon(0xffffff), [0, .6, .85], { piece: id + 'i', ombre: false }); g.tourne = a => { b.rotation.z = a; return g; }; return perso(g);
}
// Une toile d'araignée dans un coin : quart de cercle de rayon r, coin en (0, 0), vers +x et -y. cote -1 : vers -x.
export function araignee({ r = 3.4, cote = 1 } = {}) {
  const g = new THREE.Group(), L = [], pt = (i, k) => { const a = -i / 4 * Math.PI / 2; return V(cote * Math.cos(a) * r * k, Math.sin(a) * r * k, 0); };
  for (let i = 0; i <= 4; i++) L.push(sausage([V(0, 0, 0), pt(i, 1)], .035, .03, 4, 6)); for (const k of [.3, .52, .74, .94]) for (let i = 0; i < 4; i++) { const a = pt(i, k), b = pt(i + 1, k), m = a.clone().add(b).multiplyScalar(.46); L.push(sausage([a, m, b], .03, .03, 6, 6)); }
  put(g, merge(L), uni(0xffffff), [0, 0, 0], { trait: false, ombre: false }); return perso(g);
}

/* ---------- le stade ---------- */
// Un terrain de glace verte, la zone d'en-but bleue au fond, les poteaux jaunes. y = 0 : le sol.
export function stade(font) {
  const g = new THREE.Group(), id = 'sta' + n++, U = 30, tx = toile(1020, 1500, (x, L, H) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#3ecb74' : '#2fb765'; x.fillRect(0, i * H / 12, L, H / 12 + 1); } const Y = z => (z + 19) * U; x.fillStyle = '#1f6fd6'; x.fillRect(0, Y(-4.5), L, 9.5 * U); x.fillStyle = '#fff'; for (const z of [-4.5, 5]) x.fillRect(0, Y(z) - 6, L, 12); for (const z of [8, 13]) for (let k = 0; k < 26; k++) x.fillRect(L * k / 26, Y(z), 16, 40); x.font = '400 80px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('END', L / 2 - 3.9 * U, Y(-.6)); x.fillText('ZONE', L / 2 + 4.3 * U, Y(-.6)); });
  const s = put(g, new THREE.PlaneGeometry(34, 50), new THREE.MeshBasicMaterial({ map: tx }), [0, .06, 6], { rot: [-Math.PI / 2, 0, 0], trait: false, ombre: false }); s.userData.sansTrait = true;
  const j = toon(0xffd23f), P = noeud(g, 0, 0, -9); for (const [a, b] of [[[0, 0], [0, 4.4]], [[-4.6, 4.4], [4.6, 4.4]], [[-4.6, 4.4], [-4.6, 13]], [[4.6, 4.4], [4.6, 13]]]) net(put(P, sausage([V(...a, 0), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), V(...b, 0)], .3, .3, 8, 14), j, [0, 0, 0], { piece: id + 'p' }), 1); void font; return g;
}
export function ballon() { const g = new THREE.Group(), id = 'bal' + n++; net(put(g, ball(V(0, 0, 0), 1, 1.55, 1, 1, 28), toon(0x9b4a22), [0, 0, 0], { piece: id }), .9); put(g, rbox(.95, .12, .1, .04), uni(0xffffff), [0, .1, 1.0], { trait: false, ombre: false }); for (let i = 0; i < 4; i++) put(g, rbox(.1, .4, .1, .04), uni(0xffffff), [(i - 1.5) * .26, .1, 1.02], { trait: false, ombre: false }); for (const s of [-1, 1]) put(g, new THREE.TorusGeometry(.6, .07, 8, 28), toon(0xffffff), [s * 1.12, 0, 0], { rot: [0, Math.PI / 2, 0], piece: id }); return perso(g); }
// Un casque de football pour une tête de rayon r, milieu en (0, 0, 0), face ouverte vers +z.
export function casqueFoot(r = 2) {
  const g = new THREE.Group(), id = 'caf' + n++, geo = new THREE.SphereGeometry(r * 1.16, 44, 26, 0, TAU, 0, Math.PI * .5); const m = toon(0xe0202f).clone(); m.side = THREE.DoubleSide; const c = net(put(g, geo, m, [0, 0, 0], { piece: id }), 1.3); c.rotation.x = -.34; const b = put(g, new THREE.TorusGeometry(r * .7, .13, 10, 30, Math.PI), toon(0xffffff), [0, 0, 0], { piece: id + 'l' }); b.geometry = b.geometry.clone().scale(.3, 1.66, 1); b.rotation.set(-.34, 0, 0); b.visible = false;
  put(g, sausage([V(0, r * .5, r * 1.06), V(0, r * 1.0, r * .62), V(0, r * 1.17, 0), V(0, r * .92, -r * .72)], .22, .22, 20, 12), toon(0xffffff), [0, 0, 0], { piece: id + 'r', ombre: false });
  for (const y of [-.62, -.95]) put(g, sausage([V(-r * 1.08, r * y * .72, r * .2), V(-r * .72, r * y, r * 1.12), V(0, r * y, r * 1.42), V(r * .72, r * y, r * 1.12), V(r * 1.08, r * y * .72, r * .2)], .1, .1, 24, 10), argent(), [0, 0, 0], { piece: id + 'g', ombre: false }); return perso(g);
}

/* ---------- la toque de diplômé ---------- */
// Posée sur une tête : dessous de la calotte en y = 0, largeur l.
export function toque(l = 3) { const g = new THREE.Group(), id = 'toq' + n++, noir = toon(0x1a2350); put(g, cyl(l * .36, l * .4, l * .3, 36), noir, [0, l * .15, 0], { piece: id + 'c' }); net(put(g, rbox(l, l * .07, l, .05), noir, [0, l * .33, 0], { rot: [0, Math.PI / 4, 0], piece: id }), 1.1); put(g, ball(V(0, 0, 0), l * .055), or(), [0, l * .4, 0], { piece: id + 'b' }); put(g, sausage([V(0, l * .39, 0), V(l * .4, l * .4, l * .22), V(l * .56, l * .3, l * .3), V(l * .56, l * .02, l * .32)], l * .022, l * .022, 16, 8), or(), [0, 0, 0], { piece: id + 'f' }); put(g, cyl(l * .035, l * .075, l * .2, 12), or(), [l * .56, -l * .06, l * .32], { piece: id + 'g' }); return perso(g); }
export function diplome() { const g = new THREE.Group(), id = 'dip' + n++; put(g, cyl(.5, .5, 3.4, 28), toon(0xfff3d6), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id }); put(g, cyl(.56, .56, .5, 28), toon(0xe0202f), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'r' }); return perso(g); }
export function oreiller() { const g = new THREE.Group(), id = 'ore' + n++; net(put(g, rbox(3.4, 2.1, .9, .42), toon(0xffffff, 0xcfe6ff, .1), [0, 0, 0], { piece: id }), 1.1); return perso(g); }
export function plume(i) { const g = new THREE.Group(), h = rng(i * 7 + 1)(); put(g, ball(V(0, 0, 0),   .34, .85, 1.3 + h * .4, .3, 12), toon([0xffffff, 0xd6ecff][i % 2]), [0, 0, 0], { piece: 'plu' + n++ }).userData.fin = .4; return perso(g); }
export { ENCRE };
