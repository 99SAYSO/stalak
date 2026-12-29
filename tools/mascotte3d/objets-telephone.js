// Les objets du reel « Luh Tyler made his hit songs on his phone », en code : le téléphone qui devient un immeuble, la sirène de glace, les cahiers,
// le bureau d'école, les écrans. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, rng, telephone } from './decors.js';
import { net, or } from './objets.js';
import { noeud } from './personnages.js';
import { ball } from './mascotte.js';
import { ecranVif } from './objets-setup.js';
import { perso } from './objets-bandlab.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2;
const fond = (x, L, H, a, b) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(1, b); x.fillStyle = G; x.fillRect(0, 0, L, H); };
const texte = (x, s, X, Y, c, corps, larg = 400) => { x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${corps}px "Lilita One"`; const l = x.measureText(s).width; if (l > larg) x.font = `400 ${corps * larg / l}px "Lilita One"`; x.fillText(s, X, Y); };
const bouton = (x, X, Y, r, c) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r * .78, 0, TAU); x.fill(); };
const onde = (x, L, Y, h, t, c, nb = 13) => { for (let i = 0; i < nb; i++) { const q = h * (.25 + .75 * Math.abs(Math.sin(t * 7 + i * 1.7) * Math.sin(i * .9 + 1))); x.fillStyle = c[i % c.length]; x.beginPath(); x.roundRect(36 + i * (L - 72) / nb, Y - q / 2, (L - 72) / nb * .62, q, 8); x.fill(); } };

/* ---------- les écrans ---------- */
// Une appli d'enregistrement, son nom écrit, sans logo.
export const ecranAppli = (nom = 'BandLab') => ecranVif((x, L, H, t = 0, rec = 1) => { fond(x, L, H, '#2b2f45', '#10131f'); texte(x, nom, L / 2, 130, '#fff', 92, L - 50); onde(x, L, 370, 260, t, ['#ff4fb4', '#35a7ff', '#ffd23f']); bouton(x, L / 2, 660, 84, rec && Math.sin(t * 9) > -.5 ? '#ff3b4a' : '#a51828'); });
// Un beat trouvé sur une appli de vidéos : juste un triangle et « FREE BEAT ».
export const ecranBeat = () => ecranVif((x, L, H, t = 0) => { fond(x, L, H, '#ffffff', '#dbe9fb'); x.fillStyle = '#23263a'; x.beginPath(); x.roundRect(24, 150, L - 48, 270, 26); x.fill(); onde(x, L, 285, 190, t, ['#ff5c8a', '#ffb81c']); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(L / 2, 285, 70, 0, TAU); x.fill(); x.fillStyle = '#e0202f'; x.beginPath(); x.moveTo(L / 2 - 24, 245); x.lineTo(L / 2 + 44, 285); x.lineTo(L / 2 - 24, 325); x.closePath(); x.fill(); texte(x, 'FREE BEAT', L / 2, 500, ENCRE, 80, L - 60); x.fillStyle = '#b9cbe4'; for (let i = 0; i < 3; i++) { x.beginPath(); x.roundRect(40, 580 + i * 62, (L - 80) * [1, .8, .55][i], 34, 17); x.fill(); } });
// Le titre du son.
export const ecranLoi = () => ecranVif((x, L, H, t = 0) => { fond(x, L, H, Math.sin(t * 12) > 0 ? '#1c4fd8' : '#c8172a', '#0c1230'); texte(x, 'LAW &', L / 2, 200, '#fff', 130, L - 50); texte(x, 'ORDER', L / 2, 330, '#fff', 130, L - 50); texte(x, 'PT. 2', L / 2, 480, '#ffd23f', 130, L - 80); onde(x, L, 660, 170, t, ['#fff', '#7fe0ff', '#ff8a9a']); });

/* ---------- le téléphone-immeuble ---------- */
// Un téléphone posé debout sur y = 0 ; k (0 à 1) : les fenêtres s'allument étage par étage. 4,8 de large, 8,9 de haut ; echelle de g pour grandir.
export function immeuble() {
  const g = new THREE.Group(), id = 'imm' + n++, tx = ecranVif((x, L, H, k = 1, t = 0) => { fond(x, L, H, '#1f6fd6', '#0b1f55'); for (let l = 0; l < 9; l++) for (let c = 0; c < 5; c++) { const h = rng(l * 7 + c * 3 + 2)(), a = (8 - l) / 9 < k && h > .12; x.fillStyle = a ? (Math.sin(t * 3 + h * 40) > -.92 ? ['#ffe27a', '#fff3c4', '#ffd23f'][(l + c) % 3] : '#8a6a2a') : '#0a1a45'; x.beginPath(); x.roundRect(34 + c * 78, 56 + l * 74, 62, 52, 9); x.fill(); } x.fillStyle = '#0a1a45'; x.fillRect(0, 728, L, 104); }), p = telephone(tx, { w: 4.8, h: 8.9, coque: 0x14161f }); p.position.y = 4.55; g.add(p); g.peint = tx.peint;
  for (const [x, y, r] of [[-1.9, 9.0, .8], [-.8, 9.15, .75], [.5, 9.1, .8], [1.7, 9.0, .85]]) put(g, ball(V(0, 0, 0), r, 1.25, .6, .9, 20), toon(0xffffff, 0xcfe6ff, .12), [x, y, 0], { piece: id + 'n' });
  put(g, rbox(1.9, 1.5, .4, .16), toon(0x9b4a22), [0, .75, .55], { piece: id + 'p' }); put(g, ball(V(0, 0, 0), .11), or(), [.6, .75, .8], { piece: id + 'q' }); put(g, rbox(2.7, .3, 1.0, .1), toon(0xe0202f), [0, 1.72, .7], { piece: id + 'a' }); put(g, rbox(5.8, .4, 2.6, .18), toon(0xffffff, 0xcfe6ff, .1), [0, .1, .2], { piece: id + 's' }); return perso(g);
}

/* ---------- la sirène ---------- */
// Un gyrophare rouge et bleu dans un bloc de glace. Posée sur y = 0. tourne(t).
export function sirene() {
  const g = new THREE.Group(), id = 'sir' + n++; net(put(g, rbox(7.4, 1.0, 2.6, .3), toon(0x9fd0ff, 0x6fb4f5, .1), [0, .5, 0], { piece: id }), 1.4); put(g, rbox(1.3, 1.3, 1.9, .3), toon(0xffffff), [0, 1.5, 0], { piece: id + 'm' });
  const L = [[-1, 0xff3040], [1, 0x2f7bff]].map(([s, c]) => { const q = noeud(g, s * 2.05, 1.0, 0), m = new THREE.MeshBasicMaterial({ color: c }), d = new THREE.SphereGeometry(1, 34, 18, 0, TAU, 0, Math.PI / 2); d.scale(1.35, 1.75, 1.05); net(put(q, d, m, [0, 0, 0], { piece: id + 'd' + s, ombre: false }), 1.4); put(q, ball(V(0, 0, 0), .3, .5, 1.5, .4, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-.5, 1.0, .85], { trait: false, ombre: false }); const f = Array.from({ length: 2 }, (_, i) => { const e = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide })); e.geometry = e.geometry.clone().translate(0, -5.5, 0); e.userData.sansTrait = true; e.position.y = .8; q.add(e); return e; }); return { m, c: new THREE.Color(c), f, s }; });
  for (let i = 0; i < 4; i++) put(g, ball(V(0, 0, 0), .55, 1.3, .5, .8, 18), toon(0xffffff, 0xcfe6ff, .12), [(i - 1.5) * 2.2, 1.02, 1.1], { piece: id + 'n' });
  perso(g); g.tourne = t => { L.forEach(({ m, c, f, s }, i) => { const a = Math.sin(t * 13 + i * Math.PI) > 0 ? 1 : .35; m.color.copy(c).multiplyScalar(a); f.forEach((e, j) => { e.visible = a > .5; e.rotation.z = s * (1.0 + .5 * Math.sin(t * 6 + j * 2.4)) + Math.PI * 0; e.material.opacity = .26; }); }); return g; }; return g.tourne(0);
}

/* ---------- l'école ---------- */
const MAT = [['MATH', 0xe0202f], ['HISTORY', 0x1f6fd6], ['ENGLISH', 0x22b573], ['SCIENCE', 0xffb81c], ['ART', 0x8a4dff], ['HOMEWORK', 0xff5c8a]];
export function cahier(i) { const g = new THREE.Group(), id = 'cah' + n++, [s, c] = MAT[i % 6]; net(put(g, rbox(4.4, .85, 3.2, .12), toon(c), [0, 0, 0], { piece: id }), 1.1); put(g, rbox(4.25, .58, 3.1, .05), toon(0xfff7e0), [.12, 0, .1], { piece: id + 'p', ombre: false }).userData.fin = .4; const t = ecranVif((x, L, H) => { x.fillStyle = '#' + new THREE.Color(c).getHexString(); x.fillRect(0, 0, L, H); texte(x, s, L / 2, H / 2 + 6, '#fff', 116, L - 40); }, 640, 124); t.peint(); put(g, new THREE.PlaneGeometry(3.9, .76), new THREE.MeshBasicMaterial({ map: t }), [0, 0, 1.68], { piece: id, ombre: false }); return perso(g); }
export function bureau({ w = 7, h = 3.6 } = {}) { const g = new THREE.Group(), id = 'bur' + n++; net(put(g, rbox(w, .5, 3.6, .16), toon(0xc98a4b), [0, h, 0], { piece: id }), 1.3); for (const a of [-1, 1]) for (const b of [-1, 1]) put(g, cyl(.16, .14, h, 14), toon(0x5d6f92), [a * (w / 2 - .5), h / 2, b * 1.3], { piece: id + 'j' + a + b }); g.h = h + .25; return g; }
