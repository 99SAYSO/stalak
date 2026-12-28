// Les objets du reel « The $0 setup to blow up in 2027 », en code : la caisse enregistreuse, les lignes du ticket, les écrans du téléphone,
// le micro en or, le comptoir qui casse, le gâteau, la prise. Aucun hasard, aucune horloge.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, telephone } from './decors.js';
import { toile, flamme } from './accessoires.js';
import { mot, net, or, orClair, argent } from './objets.js';
import { noeud } from './personnages.js';
import { ball, sausage } from './mascotte.js';
import { micro } from './objets-manager.js';
import { perso } from './objets-bandlab.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2;

/* ---------- la caisse enregistreuse ---------- */
// Posée sur y = 0, face vers +z, 5,6 de large et 7 de haut. ouvre(k) : le tiroir ; appuie(k) : la grosse touche « $0 » ; montre(texte, couleur) : l'écran ; regard({ px, haut, ferme }) : ses yeux.
export function caisse(font, { coul = 0x1f6fd6 } = {}) {
  const g = new THREE.Group(), id = 'cai' + n++, bleu = toon(coul), glace = toon(0xbfe0ff, 0x8fc4ff, .1), corps = noeud(g);
  net(put(corps, rbox(5.8, 1.75, 4.6, .28), bleu, [0, .9, 0], { piece: id + 'b' }), 1.3);
  const tir = noeud(corps, 0, .9, 1.0); net(put(tir, rbox(5.0, 1.15, .4, .16), glace, [0, 0, 1.45], { piece: id + 't' }), 1); put(tir, rbox(4.6, .8, 2.9, .1), toon(0x16224a), [0, -.05, -.2], { piece: id + 'u' }); put(tir, ball(V(0, 0, 0), .24), or(), [0, 0, 1.75], { piece: id + 'v' });
  // le pupitre incliné et ses touches
  const pup = noeud(corps, 0, 2.55, .75); pup.rotation.x = -.62; net(put(pup, rbox(5.4, 3.5, 1.7, .25), bleu, [0, 0, -.55], { piece: id + 'p' }), 1.2); const C = [0xffffff, 0xffffff, 0xff7eb6, 0x58e08a];
  for (let i = 0; i < 9; i++) put(pup, rbox(.78, .78, .5, .16), toon(C[(i * 7) % 4]), [-2.05 + (i % 3) * .95, 1.0 - Math.floor(i / 3) * .98, .42], { piece: id + 'k' + i }).userData.fin = .8;
  const zero = noeud(pup, 1.5, 0, .42); net(put(zero, rbox(1.95, 2.7, .7, .25), toon(0xffc93a), [0, 0, 0], { piece: id + 'z' }), 1.1); const m0 = mot(font, '$0', { corps: 1.25, teinte: 'rouge', prof: .08, fin: .6 }); m0.scale.setScalar(Math.min(1, 1.6 / m0.userData.larg)); m0.position.set(0, -.55, .4); zero.add(m0);
  // l'écran, avec deux yeux au-dessus
  net(put(corps, rbox(1.2, 2.2, 1.1, .2), glace, [0, 4.4, -1.1], { piece: id + 'm' }), 1); const tete = noeud(corps, 0, 5.85, -.9); net(put(tete, rbox(5.2, 2.3, 1.3, .35), toon(0x1a1d2b), [0, 0, 0], { piece: id + 'e' }), 1.3);
  const tx = toile(720, 300, () => {}), x = tx.x, vitre = put(tete, new THREE.PlaneGeometry(4.7, 1.9), new THREE.MeshBasicMaterial({ map: tx }), [0, 0, .67], { ombre: false, piece: id + 'f' }); vitre.userData.fin = .5;
  let fait = ''; g.montre = (s, c = '#58e08a') => { const q = s + c; if (q === fait) return g; fait = q; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0c2233'; x.fillRect(0, 0, 720, 300); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 230px "Lilita One"'; const L = x.measureText(s).width; if (L > 660) x.font = `400 ${230 * 660 / L}px "Lilita One"`; x.fillText(s, 360, 160); tx.needsUpdate = true; return g; };
  // le chapeau de neige
  for (let i = 0; i < 6; i++) put(tete, ball(V(0, 0, 0), .72, 1.05, .6, 1, 20), toon(0xffffff, 0xcfe6ff, .12), [(i - 2.5) * .92, 1.2, 0], { piece: id + 'n' });
  g.ouvre = k => { tir.position.z = 1.0 + 1.9 * k; return g; }; g.appuie = k => { zero.position.z = .42 - .42 * k; return g; }; g.saute = (k, rz = 0) => { corps.position.y = k; corps.rotation.z = rz; return g; }; g.tete = tete;
  perso(g); return g.montre('$0').ouvre(0);
}

// Une ligne du ticket, seule, à claquer sur l'image : centrée, face vers +z.
export function bande(gauche, droite = '$0', coul = '#1f9a4a', { w = 6.4, h = 1.75 } = {}) {
  const g = new THREE.Group(), id = 'ban' + n++, k = 150, D = 16, S = new THREE.Shape(); S.moveTo(-w / 2, h / 2); S.lineTo(w / 2, h / 2); S.lineTo(w / 2, -h / 2); for (let i = 1; i <= D; i++) { S.lineTo(w / 2 - (i - .5) * w / D, -h / 2 - .17); S.lineTo(w / 2 - i * w / D, -h / 2); }
  const tx = toile(w * k, (h + .2) * k, (x, L, H) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, L, H); x.textBaseline = 'middle'; const y = h * k * .54; x.font = '400 200px "Lilita One"'; const b = x.measureText(droite).width, m = L - 90 - b - 50; x.fillStyle = coul; x.textAlign = 'right'; x.fillText(droite, L - 45, y); x.fillStyle = ENCRE; x.textAlign = 'left'; const a = x.measureText(gauche).width; if (a > m) x.font = `400 ${200 * m / a}px "Lilita One"`; x.fillText(gauche, 45, y); });
  const geo = new THREE.ShapeGeometry(S), P = geo.attributes.position, V2 = geo.attributes.uv; for (let i = 0; i < P.count; i++) V2.setXY(i, P.getX(i) / w + .5, 1 - (h / 2 - P.getY(i)) / (h + .2)); net(put(g, geo, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide }), [0, 0, 0], { piece: id }), 1.2); g.w = w; g.h = h; return g;
}

/* ---------- les écrans du téléphone ---------- */
const base = (x, L, H, a, b) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(1, b); x.fillStyle = G; x.fillRect(0, 0, L, H); }, mots = (x, s, X, Y, c, corps, max) => { x.font = `400 ${corps}px "Lilita One"`; const l = x.measureText(s).width; if (l > max) x.font = `400 ${corps * max / l}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
// Un écran qui se redessine : peint(…) avant chaque image.
export function ecranVif(dessin, L = 448, H = 832) { const t = toile(L, H, () => {}); t.peint = (...a) => { t.x.setTransform(1, 0, 0, 1, 0, 0); dessin(t.x, L, H, ...a); t.needsUpdate = true; return t; }; return t; }
// Un enregistreur : l'onde qui bouge et le gros bouton rouge.
export const ecranMicro = () => ecranVif((x, L, H, t = 0, k = 1) => { base(x, L, H, '#23306b', '#0c1230'); mots(x, 'REC', L / 2 + 26, 120, '#fff', 84, 300); x.fillStyle = Math.sin(t * 9) > -.4 ? '#ff3b4a' : '#8a1a2a'; x.beginPath(); x.arc(L / 2 - 86, 118, 24, 0, TAU); x.fill(); for (let i = 0; i < 13; i++) { const h = 40 + 230 * k * Math.abs(Math.sin(t * 8 + i * 1.7) * Math.cos(t * 5.3 - i * .8)); x.fillStyle = i % 2 ? '#35c8ff' : '#ff4fb4'; x.beginPath(); x.roundRect(28 + i * 31, 390 - h / 2, 20, h, 10); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(L / 2, 690, 78, 0, TAU); x.fill(); x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(L / 2, 690, 60, 0, TAU); x.fill(); });
// Des pistes qui s'empilent : k de 0 à 6 (nombre de pistes posées).
export const ecranPistes = (titre = 'GarageBand') => ecranVif((x, L, H, t = 0, k = 6) => { base(x, L, H, '#2b2f45', '#12141f'); mots(x, titre, L / 2, 120, '#fff', 74, L - 60); const C = ['#ff4fb4', '#35a7ff', '#ffb81c', '#58e08a', '#a35bff', '#ff6b4a']; for (let i = 0; i < 6; i++) { const y = 200 + i * 94; x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect(24, y, L - 48, 80, 16); x.fill(); const u = Math.min(1, Math.max(0, k - i)); if (u <= 0) continue; const l = (L - 60) * u; x.save(); x.beginPath(); x.roundRect(30, y + 6, l, 68, 14); x.fillStyle = C[i]; x.fill(); x.clip(); x.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 26; j++) { const h = 12 + 40 * Math.abs(Math.sin(j * 1.9 + i * 2.3)); x.fillRect(42 + j * 15, y + 40 - h / 2, 8, h); } x.restore(); } const X = 30 + (L - 60) * ((t * .7) % 1); x.fillStyle = '#fff'; x.fillRect(X - 3, 190, 6, 580); });
// Le titre d'un son.
export const ecranTitre = lignes => { const t = ecranVif((x, L, H) => { base(x, L, H, '#7d0918', '#2a0208'); x.fillStyle = '#e0202f'; x.beginPath(); x.arc(L / 2, 330, 170, 0, TAU); x.fill(); x.fillStyle = '#2a0208'; x.beginPath(); x.arc(L / 2, 330, 46, 0, TAU); x.fill(); lignes.forEach(([s, y, c, k]) => mots(x, s, L / 2, y, c, k, L - 50)); }); return t.peint(); };
// La batterie : pct de 0 à 100, l'éclair quand elle charge.
export const ecranBatterie = () => ecranVif((x, L, H, pct = 4, charge = false, f = 1) => { base(x, L, H, charge ? '#0f7d3c' : '#5a0a16', charge ? '#06301a' : '#16040a'); const c = charge ? '#58e08a' : '#ff3b4a'; x.lineWidth = 22; x.strokeStyle = '#fff'; x.beginPath(); x.roundRect(94, 200, 260, 400, 46); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(166, 146, 116, 54, 16); x.fill(); const h = Math.max(26, 356 * pct / 100); x.fillStyle = c; x.globalAlpha = f; x.beginPath(); x.roundRect(116, 578 - h, 216, h, 22); x.fill(); x.globalAlpha = 1; if (charge) { x.fillStyle = '#ffd23f'; x.strokeStyle = ENCRE; x.lineWidth = 10; x.beginPath(); x.moveTo(250, 260); x.lineTo(160, 420); x.lineTo(218, 420); x.lineTo(196, 540); x.lineTo(290, 370); x.lineTo(232, 370); x.closePath(); x.fill(); x.stroke(); } mots(x, Math.round(pct) + '%', L / 2, 700, '#fff', 130, L - 60); });
// Un téléphone taillé dans la glace.
export const telGlace = (tx, o) => { const g = telephone(tx, { w: 4.8, h: 8.9, coque: 0xaed8ff, ...o }); for (const [i, [x, y, r]] of [[-2.0, 4.4, .8], [-1.0, 4.75, .7], [1.7, 4.6, .85], [2.35, 4.1, .6]].entries()) put(g, ball(V(0, 0, 0), r, 1.2, .7, .9, 20), toon(0xffffff, 0xcfe6ff, .12), [x, y, 0], { piece: 'tgn' + i }); return g; };

/* ---------- le micro en or, le comptoir, le gâteau, la prise ---------- */
export function microOr(s = 1) { const g = micro(s); g.traverse(o => { if (o.isMesh && !o.userData.sansTrait && o.material.isMeshToonMaterial) { const p = String(o.userData.piece || ''); if (p.endsWith('t')) o.material = orClair(); else if (/mic\d+$/.test(p)) o.material = or(); } }); return perso(g); }

// Un comptoir de glace, le dessus à la hauteur h. casse(u) : le temps, en secondes, depuis qu'il a cédé (négatif : intact).
export function comptoir({ w = 9, h = 3.4, d = 3.2 } = {}) {
  const g = new THREE.Group(), id = 'cpt' + n++, glace = toon(0xa9d6ff, 0x4f9be8, .1), blanc = toon(0xffffff, 0xcfe6ff, .12), P = [];
  for (const s of [-1, 1]) { const q = noeud(g, s * w / 4, h - .3, 0); net(put(q, rbox(w / 2 + .05, .7, d, .2), blanc, [0, 0, 0], { piece: id + 'h' + s }), 1.2); P.push({ q, x: s * w / 4, y: h - .3, vx: s * 2.2, vy: 1.5, r: -s * 1.6, bas: .5 }); }
  for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) { const b = (h - .65) / 2, X = (i - 1.5 + (l ? .12 : -.12)) * w / 4.3, q = noeud(g, X, b * (l + .5), .1); put(q, rbox(w / 4.4, b * .96, d * .85, .22), glace, [0, 0, 0], { piece: id + 'c' + l + i }); P.push({ q, x: X, y: b * (l + .5), vx: (i - 1.5) * 2.6 + (l ? .8 : -.6), vy: 3 + 2.4 * ((i * 5 + l * 3) % 4) / 3, r: (i % 2 ? 1 : -1) * (2 + l), bas: b * .4 }); }
  g.casse = u => { P.forEach(p => { const v = Math.max(0, u), f = Math.min(v, .55), y = p.y + p.vy * f - 14 * f * f; p.q.position.x = p.x + p.vx * f; p.q.position.y = v > 0 ? Math.max(p.bas, y) : p.y; p.q.rotation.z = p.r * f * .8; p.q.position.z = v > 0 ? .5 * f * Math.sin(p.x * 3) : 0; }); return g; }; g.dessus = h; perso(g); return g.casse(-1);
}

// Un gâteau à deux étages, « 18 » planté dessus et des bougies. Posé sur y = 0.
export function gateau(font, texte = '18') {
  const g = new THREE.Group(), id = 'gat' + n++, creme = toon(0xffffff, 0xffe3ee, .1); for (const [r, h, y, c, k] of [[3.5, 2.3, 0, 0xff8ab8, 14], [2.5, 1.9, 2.3, 0x8a4dff, 11]]) { net(put(g, cyl(r, r, h, 48), toon(c), [0, y + h / 2, 0], { piece: id + 'e' + y }), 1.3); for (let i = 0; i < k; i++) { const a = i / k * TAU; put(g, ball(V(0, 0, 0), r * .23, 1, .85, 1, 16), creme, [Math.cos(a) * r * .98, y + h - .05, Math.sin(a) * r * .98], { piece: id + 'c' + y }); } put(g, cyl(r * .97, r * .97, .2, 48), creme, [0, y + h, 0], { piece: id + 'c' + y }); }
  const m = mot(font, texte, { corps: 3.2, teinte: 'jaune', prof: .3, fin: 1.4 }); m.position.set(0, 4.3, .2); g.add(m); g.nombre = m; g.flammes = [-2.95, 2.95].map((X, i) => { put(g, cyl(.2, .2, 2.4, 12), toon(i ? 0x35a7ff : 0xff4a57), [X, 3.5, .8], { piece: id + 'b' + i }); const f = flamme(1.3); f.position.set(X, 4.75, .8); g.add(f); return f; }); perso(g); return g;
}

// La prise du chargeur : le bout en haut (y = 0), le câble qui pend.
export function prise() { const g = new THREE.Group(), id = 'pri' + n++; put(g, rbox(.7, .5, .3, .08), argent(), [0, -.2, 0], { piece: id + 'a' }); net(put(g, rbox(1.25, 1.7, .75, .26), toon(0xffffff), [0, -1.2, 0], { piece: id }), 1.1); net(put(g, sausage([V(0, -2, 0), V(.1, -4, 0), V(-.5, -6.5, 0), V(.4, -10, 0)], .24, .24, 24, 14), toon(0xffffff), [0, 0, 0], { piece: id + 'c' }), .9); return g; }
