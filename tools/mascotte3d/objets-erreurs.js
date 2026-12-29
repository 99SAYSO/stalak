// Les objets du reel « 1900Rugrat showed artists what NOT to do », en code : les trois cases, la cuisine de glace, les deux barres de j'aime,
// le calendrier du mois, les écrans du téléphone. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, pile } from './decors.js';
import { toile, flamme, plaque } from './accessoires.js';
import { mot, net, or, argent } from './objets.js';
import { ball, sausage } from './mascotte.js';
import { perso } from './objets-bandlab.js';
import { ecranVif } from './objets-setup.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2, uni = c => new THREE.MeshBasicMaterial({ color: c });
const ecris = (x, s, X, Y, c, coul, max = 1e9, trait = .18) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `400 ${c}px "Lilita One"`; const L = x.measureText(s).width; if (L > max) { c *= max / L; x.font = `400 ${c}px "Lilita One"`; } if (trait) { x.lineWidth = c * trait; x.strokeStyle = ENCRE; x.strokeText(s, X, Y); } x.fillStyle = coul; x.fillText(s, X, Y); };
const coeur = (x, X, Y, r, coul) => { x.beginPath(); x.moveTo(X, Y + r * .95); x.bezierCurveTo(X - r * 1.5, Y - r * .1, X - r * .95, Y - r * 1.05, X, Y - r * .42); x.bezierCurveTo(X + r * .95, Y - r * 1.05, X + r * 1.5, Y - r * .1, X, Y + r * .95); x.fillStyle = coul; x.fill(); };

/* ---------- une case d'erreur : un bloc de glace, son numéro, une croix rouge ---------- */
// Centrée, 3 de large, 3,8 de haut. doree : la troisième. croix(k) : la croix rouge qui se dessine.
export function erreur(font, texte, { doree = false } = {}) {
  const g = new THREE.Group(), id = 'err' + n++;
  net(put(g, rbox(3, 3.8, .9, .45), doree ? or() : toon(0x4f9cf0, 0x1f6fd6, .12), [0, 0, 0], { piece: id }), 1.3); net(put(g, rbox(2.4, 3.2, .3, .3), doree ? toon(0x7a1fd0) : toon(0x123a86), [0, 0, .4], { piece: id + 'f' }), .8);
  put(g, pile(1.45, .38, .6, 4 + (doree ? 3 : 0), .1), toon(0xffffff, 0xcfe6ff, .12), [0, 1.9, .05], { piece: id + 'n' });
  const m = mot(font, texte, { corps: 2.3, teinte: doree ? 'jaune' : 'blanc', prof: .2, fin: 1.3 }); m.position.set(0, -.86, .72); g.add(m); g.chiffre = m;
  const c = new THREE.Group(), b = [-1, 1].map(s => { const q = net(put(c, rbox(.52, 4.4, .34, .16), toon(0xf0304a, 0xff2a3a, .3), [0, 0, 0], { piece: id + 'x' }), 1.1); q.rotation.z = s * .72; return q; }); c.position.z = 1.05; g.add(c);
  g.croix = k => { c.visible = k > .25; c.scale.setScalar(Math.max(.01, k)); return g; }; return perso(g).croix(0);
}

/* ---------- la cuisine de glace ---------- */
// Posée sur y = 0, environ 13 de large, contre le mur (z vers le fond). anime(t) : les flammes et la vapeur.
export function cuisine() {
  const g = new THREE.Group(), id = 'cui' + n++, glace = toon(0x9fd0fb, 0x4f9be8, .1), blanc = toon(0xffffff, 0xcfe6ff, .12), bleu = toon(0x2f7fe8), an = [];
  // le plan de travail, ses portes
  for (const [x, l] of [[-1.1, 6.2], [4.2, 3.6]]) { put(g, rbox(l, 3.2, 2.6, .2), glace, [x, 1.6, 0], { piece: id + 'p' + x }); net(put(g, rbox(l + .35, .45, 2.95, .18), blanc, [x, 3.35, 0], { piece: id + 'd' + x }), 1.1); const k = Math.round(l / 1.9); for (let i = 0; i < k; i++) { const X = x + (i - (k - 1) / 2) * l / k; net(put(g, rbox(l / k - .3, 2.3, .2, .14), bleu, [X, 1.6, 1.32], { piece: id + 'q' + x + i }), .8); net(put(g, ball(V(0, 0, 0), .15, 1, 1, 1, 14), or(), [X + l / k * .3, 2.2, 1.5], { piece: id + 'b' + x + i }), .5); } }
  // le frigo
  put(g, rbox(3.2, 8.2, 2.8, .4), toon(0xf0304a), [-6.1, 4.1, -.1], { piece: id + 'f' }); net(put(g, rbox(2.9, 5.0, .25, .3), toon(0xff5a68), [-6.1, 2.8, 1.36], { piece: id + 'f1' }), .9); net(put(g, rbox(2.9, 2.2, .25, .3), toon(0xff5a68), [-6.1, 6.7, 1.36], { piece: id + 'f2' }), .9); for (const [y, h] of [[4.3, 1.5], [6.4, 1.0]]) net(put(g, rbox(.24, h, .3, .1), argent(), [-5.0, y, 1.62], { piece: id + 'fp' + y }), .7); put(g, pile(1.6, .5, 1.3, 3, .1), blanc, [-6.1, 8.2, 0], { piece: id + 'fn' });
  // la casserole sur le feu
  for (const s of [-.62, 0, .62]) { const f = flamme(.7); f.position.set(-2.4 + s, 3.5, .3); g.add(f); an.push(t => f.scale.set(1, 1 + .2 * Math.sin(t * 11 + s * 9), 1)); }
  net(put(g, cyl(1.25, 1.1, 1.35, 36), argent(), [-2.4, 4.75, .2], { piece: id + 'c' }), 1); net(put(g, new THREE.TorusGeometry(1.25, .13, 12, 40), argent(), [-2.4, 5.42, .2], { rot: [Math.PI / 2, 0, 0], piece: id + 'cb' }), .8); net(put(g, sausage([V(0, 0, 0), V(-.8, .12, .1), V(-1.7, .2, .2)], .17, .2, 12, 12), toon(0x14161f), [-3.55, 5.0, .3], { piece: id + 'cm' }), .8);
  // l'évier
  net(put(g, sausage([V(4.4, 3.5, -.6), V(4.4, 5.2, -.6), V(4.4, 5.65, -.1), V(4.4, 5.3, .5), V(4.4, 4.9, .55)], .19, .19, 26, 12), argent(), [0, 0, 0], { piece: id + 'r' }), .8);
  // la barre du mur : une louche, une spatule, une poêle
  net(put(g, cyl(.1, .1, 6.6, 12), argent(), [1.4, 9.0, -1.1], { rot: [0, 0, Math.PI / 2], piece: id + 'ba' }), .6);
  const pend = (x, f, k) => { const q = new THREE.Group(); q.position.set(x, 8.95, -1.0); g.add(q); net(put(q, cyl(.1, .1, 1.7, 10), toon(0xa8672f), [0, -.85, 0], { piece: id + 'm' + k }), .6); f(q); an.push(t => { q.rotation.z = .07 * Math.sin(t * 2.2 + k); }); };
  pend(-1.2, q => net(put(q, cyl(.85, .72, .3, 32), toon(0x23263a), [0, -2.4, 0], { rot: [Math.PI / 2, 0, 0], piece: id + 'm0' }), .9), 0); pend(.9, q => net(put(q, ball(V(0, 0, 0), .5, 1, .8, .8, 20), argent(), [0, -2.0, 0], { piece: id + 'm1' }), .8), 1); pend(2.7, q => net(put(q, rbox(.8, 1.1, .14, .1), argent(), [0, -2.2, 0], { piece: id + 'm2' }), .8), 2); pend(4.1, q => net(put(q, ball(V(0, 0, 0), .42, 1, 1.4, .6, 20), toon(0xffb81c), [0, -2.1, 0], { piece: id + 'm3' }), .8), 3);
  g.anime = t => { an.forEach(f => f(t)); return g; }; return g.anime(0);
}

/* ---------- une barre de j'aime : elle pousse du sol ---------- */
// l : largeur ; H : hauteur finale. pousse(k) : de 0 à 1. haut : où est son sommet.
export function barre({ l = 3, H = 7, coul = 0x2f9bff, fonce = 0x1c5fc4 } = {}) {
  const g = new THREE.Group(), id = 'bar' + n++, c = net(put(g, rbox(l, 1, l * .8, .16), toon(coul, coul, .12), [0, .5, 0], { piece: id }), 1.3), f = put(g, rbox(l * .28, 1, .1, .05), uni(0xffffff), [-l * .24, .5, l * .4], { trait: false, ombre: false }), h = put(g, pile(l * .52, .34, l * .42, 6, .08), toon(0xffffff, 0xcfe6ff, .12), [0, 1, 0], { piece: id + 'n' }); f.material.transparent = true; f.material.opacity = .28;
  g.pousse = k => { const y = Math.max(.02, H * k); c.scale.y = y; c.position.y = y / 2; f.scale.y = Math.max(.01, y - .7); f.position.y = y / 2; f.visible = y > 1; h.position.y = y; g.haut = y; g.visible = k > .02; return g; }; return perso(g).pousse(0);
}

/* ---------- le calendrier du mois : chaque jour reçoit sa vidéo ---------- */
// 8,6 × 9,2, centré, face vers +z. montre(k) : combien de jours sont faits (0 à 30, avec la fraction du suivant).
export function calendrier(font) {
  const g = new THREE.Group(), id = 'cal' + n++, C = ['#ff4fb4', '#35a7ff', '#ffb81c', '#24b85a', '#a35bff', '#ff6b4a'];
  net(put(g, rbox(8.9, 9.6, .5, .4), toon(0xffffff), [0, 0, -.1], { piece: id }), 1.3); net(put(g, rbox(8.9, 1.9, .6, .4), toon(0xe0202f), [0, 3.85, 0], { piece: id + 'h' }), 1);
  const m = mot(font, 'EVERY DAY', { corps: 1.15, teinte: 'blanc', prof: .12, fin: .9 }); m.position.set(0, 3.42, .5); g.add(m); for (const x of [-2.8, 2.8]) net(put(g, new THREE.TorusGeometry(.42, .13, 12, 30), argent(), [x, 4.85, 0], { rot: [0, Math.PI / 2, 0], piece: id + 'a' + x }), .8);
  const e = ecranVif((x, L, H, k = 0) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, L, H); const p = L / 6, q = H / 5; for (let i = 0; i < 30; i++) { const X = (i % 6 + .5) * p, Y = (Math.floor(i / 6) + .5) * q, u = Math.min(1, Math.max(0, k - i)); x.fillStyle = '#e4edf8'; x.beginPath(); x.roundRect(X - p * .43, Y - q * .43, p * .86, q * .86, 20); x.fill(); ecris(x, String(i + 1), X, Y + 4, 62, '#9fb4cf', 1e9, 0); if (u <= 0) continue; const s = (1 + .5 * (1 - u)) * .43; x.save(); x.beginPath(); x.roundRect(X - p * s, Y - q * s, p * s * 2, q * s * 2, 22); x.fillStyle = C[(i * 5 + 1) % 6]; x.fill(); x.lineWidth = 9; x.strokeStyle = ENCRE; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - 22, Y - 34); x.lineTo(X + 36, Y); x.lineTo(X - 22, Y + 34); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fill(); x.restore(); } }, 1008, 840);
  const s = plaque(8.3, 6.9, .2, e); s.position.set(0, -1.1, .18); s.userData.piece = id + 'e'; net(s, .8); g.add(s); g.montre = k => { e.peint(k); return g; }; return perso(g).montre(0);
}

/* ---------- les écrans du téléphone ---------- */
const fond = (x, L, H, a, b) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(1, b); x.fillStyle = G; x.fillRect(0, 0, L, H); };
// Un profil : le nombre d'abonnés, puis « BANNED » en rouge quand banni vaut 1.
export const ecranProfil = () => ecranVif((x, L, H, nb = 0, banni = 0) => {
  fond(x, L, H, banni ? '#7d0918' : '#ffffff', banni ? '#2a0208' : '#dbe9fb'); x.lineWidth = 12; x.strokeStyle = ENCRE; x.beginPath(); x.arc(L / 2, 235, 105, 0, TAU); x.fillStyle = banni ? '#3a4258' : '#ffb81c'; x.fill(); x.stroke(); x.fillStyle = ENCRE; x.beginPath(); x.arc(L / 2, 205, 40, 0, TAU); x.fill(); x.beginPath(); x.ellipse(L / 2, 302, 70, 46, 0, Math.PI, 0); x.fill();
  ecris(x, Math.round(nb).toLocaleString('en-US'), L / 2, 430, 118, banni ? '#ff8a94' : '#1f6fd6', L - 40, 0); ecris(x, 'FOLLOWERS', L / 2, 520, 56, banni ? '#ffb0b6' : '#23263a', L - 60, 0);
  x.fillStyle = banni ? '#ff3b4a' : '#1f6fd6'; x.beginPath(); x.roundRect(50, 610, L - 100, 120, 60); x.fill(); ecris(x, banni ? 'BANNED' : 'FOLLOW', L / 2, 674, 72, '#fff', L - 140, 0); });
// Un compteur de j'aime qui monte : le freestyle qui décolle.
export const ecranFreestyle = () => ecranVif((x, L, H, t = 0, rec = 1) => {
  fond(x, L, H, '#8a4dff', '#1b1452'); if (rec) { x.fillStyle = Math.sin(t * 9) > -.4 ? '#ff3b4a' : '#8a1a2a'; x.beginPath(); x.arc(L / 2 - 92, 118, 24, 0, TAU); x.fill(); ecris(x, 'REC', L / 2 + 30, 122, 84, '#fff', 260, 0); }
  x.save(); x.translate(L / 2, 400); x.scale(1.5, 1.5); x.lineWidth = 12; x.strokeStyle = ENCRE; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 58, 0, Math.PI); x.stroke(); x.beginPath(); x.moveTo(0, 58); x.lineTo(0, 92); x.moveTo(-40, 96); x.lineTo(40, 96); x.stroke(); x.beginPath(); x.roundRect(-36, -98, 72, 126, 36); x.fillStyle = '#ffd23f'; x.fill(); x.stroke(); x.restore();
  for (let i = 0; i < 13; i++) { const h = 24 + 100 * Math.abs(Math.sin(t * 7 + i * 1.7) * Math.cos(t * 4.3 - i * .8)); x.fillStyle = i % 2 ? '#35c8ff' : '#ff4fb4'; x.beginPath(); x.roundRect(28 + i * 31, 690 - h / 2, 20, h, 10); x.fill(); } });
// Un commentaire qui s'écrit lettre par lettre, puis le message avec le lien.
export const ecranCommente = () => ecranVif((x, L, H, k = 0, lien = 0) => {
  fond(x, L, H, '#ffffff', '#dbe9fb'); ecris(x, 'COMMENTS', L / 2, 110, 66, '#23263a', L - 80, 0); x.lineWidth = 10; x.strokeStyle = ENCRE;
  x.beginPath(); x.roundRect(24, 200, L - 48, 190, 50); x.fillStyle = '#1f6fd6'; x.fill(); x.stroke(); ecris(x, 'SNIPPET'.slice(0, Math.round(k)) || '...', L / 2, 298, 104, '#fff', L - 90, 0);
  if (lien > .02) { x.save(); x.translate(L / 2, 590); x.scale(lien, lien); x.beginPath(); x.roundRect(-L / 2 + 24, -120, L - 48, 240, 50); x.fillStyle = '#22b573'; x.fill(); x.stroke(); ecris(x, 'YOUR LINK', 0, 4, 104, '#fff', L - 100, 0); x.restore(); } });
// Le remix reposté : deux flèches qui tournent, un cœur.
export const ecranRepost = () => ecranVif((x, L, H, t = 0) => {
  fond(x, L, H, '#ffb81c', '#ff6a1a'); x.save(); x.translate(L / 2, 330); x.rotate(t * 2.4); for (const [c, l] of [[ENCRE, 62], ['#ffffff', 36]]) for (const a of [0, Math.PI]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = l; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 118, a + .35, a + Math.PI - .5); x.stroke(); const b = a + Math.PI - .32, X = Math.cos(b) * 118, Y = Math.sin(b) * 118; x.save(); x.translate(X, Y); x.rotate(b + Math.PI / 2); x.lineJoin = 'round'; x.lineWidth = c === ENCRE ? 30 : 4; x.beginPath(); x.moveTo(46, 0); x.lineTo(-26, -52); x.lineTo(-26, 52); x.closePath(); x.fill(); x.stroke(); x.restore(); } x.restore();
  ecris(x, 'REMIX', L / 2, 590, 118, '#fff', L - 50); const k = 1 + .12 * Math.sin(t * 9); coeur(x, L / 2, 715, 50 * k, ENCRE); coeur(x, L / 2, 715, 38 * k, '#ff3b5c'); });
