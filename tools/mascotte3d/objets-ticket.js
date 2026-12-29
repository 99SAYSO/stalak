// Les objets du reel « The $0 setup » (version 2), en code : le ticket et sa ligne cachée, l'ordinateur portable, le bouton POST, l'appli hors de prix.
import * as THREE from 'three';
import { put, rbox, toon, cyl } from './decors.js';
import { mot, net } from './objets.js';
import { noeud } from './personnages.js';
import { perso, ticket } from './objets-bandlab.js';
import { ecranVif } from './objets-setup.js';

let n = 0;
const ENCRE = '#0a0d14';
const centre = (g, m, x, y, z, larg) => { const k = Math.min(1, larg / m.userData.larg); m.scale.setScalar(k); m.position.set(x, y, z); g.add(m); return m; };

// Le ticket, avec une ligne cachée sous une plaque noire « ? ? ? ». arrache(k) : la plaque s'en va ; tremble(t, k) ; allume(k) : elle vire au rouge.
export function ticketCache(font, lignes, { cachee = lignes.length - 1, w = 6.6, pas = 1.3 } = {}) {
  const g = new THREE.Group(), id = 'tkc' + n++, tk = ticket(lignes, { w, pas, marge: .5 }), y = tk.ligneY(cachee), c = noeud(g, 0, y, .35), mat = toon(0x14161f, 0x2c3350), A = new THREE.Color(0x14161f), B = new THREE.Color(0xe0202f);
  g.add(tk); net(put(c, rbox(w * 1.06, pas * 1.02, .4, .16), mat, [0, 0, 0], { piece: id }), 1.3); centre(c, mot(font, '? ? ?', { corps: pas * .72, teinte: 'jaune', prof: .1, fin: .9 }), 0, -pas * .26, .25, w * .8);
  g.H = tk.H; g.w = w; g.y = y; g.ticket = tk; g.cache = c;
  g.roule = k => { tk.roule(k); c.visible = k * tk.H > -y + pas * .3; return g; };
  g.allume = k => { mat.color.copy(A).lerp(B, k); return g; };
  g.tremble = (t, k) => { c.position.x = .12 * k * Math.sin(t * 61); c.rotation.z = .035 * k * Math.sin(t * 47); return g; };
  g.arrache = k => { c.position.y = y + 1.6 * k - 9 * k * k; c.position.x += 5.5 * k; c.position.z = .35 + 5 * k; c.rotation.z = -1.9 * k; c.rotation.y = .9 * k; if (k >= 1) c.visible = false; return g; };
  perso(g); return g.roule(1);
}

// Un ordinateur portable ouvert, posé sur y = 0, 7 de large.
export function portable() {
  const g = new THREE.Group(), id = 'ord' + n++, gris = toon(0xc3cede, 0x90a2c0), tx = ecranVif((x, L, H) => { x.fillStyle = '#1b2350'; x.fillRect(0, 0, L, H); const C = ['#ff4fb4', '#35a7ff', '#ffb81c', '#58e08a', '#a35bff']; for (let i = 0; i < 5; i++) { x.fillStyle = C[i]; x.beginPath(); x.roundRect(40 + (i * 53) % 130, 50 + i * 84, 420 + (i * 97) % 160, 62, 16); x.fill(); } x.fillStyle = '#fff'; x.fillRect(360, 30, 8, 440); }, 720, 500).peint();
  net(put(g, rbox(7, .5, 4.6, .18), gris, [0, .25, .6], { piece: id + 'b' }), 1.2); for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) put(g, rbox(.52, .16, .5, .06), toon(0x23283c), [(i - 4) * .66, .56, -.7 + l * .72], { piece: id + 't' }).userData.fin = .5;
  const e = noeud(g, 0, .4, -1.6); e.rotation.x = -.16; net(put(e, rbox(7, 4.9, .35, .2), gris, [0, 2.45, 0], { piece: id + 'e' }), 1.2); put(e, new THREE.PlaneGeometry(6.4, 4.3), new THREE.MeshBasicMaterial({ map: tx }), [0, 2.5, .19], { ombre: false, piece: id + 'v' }).userData.fin = .5;
  return perso(g);
}

// Le gros bouton POST, posé sur y = 0, 6 de large. appuie(k) : enfoncé.
export function boutonPost(font) {
  const g = new THREE.Group(), id = 'btp' + n++, h = noeud(g, 0, 1.6, 0); net(put(g, rbox(7.2, 1.3, 4.4, .35), toon(0x16224a), [0, .65, 0], { piece: id + 's' }), 1.3);
  net(put(h, rbox(6, 2.2, 3.4, .5), toon(0x2f7df0, 0x1c4fd8), [0, .35, 0], { piece: id }), 1.4); centre(h, mot(font, 'POST', { corps: 1.6, teinte: 'blanc', prof: .12, fin: 1 }), 0, -.3, 1.78, 5);
  g.appuie = k => { h.position.y = 1.6 - .65 * k; return g; }; g.dessus = 3; perso(g); return g;
}

// L'écran d'une appli hors de prix.
export const ecranCher = () => ecranVif((x, L, H) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#3a0f6b'); G.addColorStop(1, '#12041f'); x.fillStyle = G; x.fillRect(0, 0, L, H); x.textAlign = 'center'; x.textBaseline = 'middle'; const T = (s, y, c, k) => { x.font = `400 ${k}px "Lilita One"`; const l = x.measureText(s).width; if (l > L - 50) x.font = `400 ${k * (L - 50) / l}px "Lilita One"`; x.fillStyle = c; x.fillText(s, L / 2, y); }; x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(L / 2 - 90, 130, 180, 180, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = ENCRE; x.stroke(); T('PRO', 224, ENCRE, 84); T('STUDIO PRO', 390, '#fff', 84); T('$899', 540, '#ffd23f', 150); x.fillStyle = '#58e08a'; x.beginPath(); x.roundRect(60, 650, L - 120, 104, 52); x.fill(); T('BUY', 704, ENCRE, 76); }).peint();
