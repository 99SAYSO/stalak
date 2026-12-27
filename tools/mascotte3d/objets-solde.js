// Les objets de la liquidation (vidéo n° 8) : la banderole, le cadenas, les pochettes de sons et leur pile.
import * as THREE from 'three';
import { put, rbox, toon, cyl, rng, V } from './decors.js';
import { toile } from './accessoires.js';
import { mot, net, or } from './objets.js';

let n = 0;

// Une banderole de magasin qui ferme : tissu rouge tendu entre deux cordes, une ligne de texte par entrée.
export function banderole(font, lignes, { w = 13, h = 5, coul = 0xe0202f } = {}) {
  const g = new THREE.Group(), id = 'ban' + n++, geo = new THREE.BoxGeometry(w, h, .22, 48, 12, 1), P = geo.attributes.position, creux = (x, y) => .32 * Math.sin(x * 1.15 + y * .5) + .14 * Math.sin(x * 2.7), pend = x => -.55 * (1 - (2 * x / w) ** 2);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setXYZ(i, x, y + pend(x), P.getZ(i) + creux(x, y) * .6); } geo.computeVertexNormals(); put(g, geo, toon(coul, 0xff5a4a, .12), [0, 0, 0], { piece: id });
  for (const s of [-1, 1]) { net(put(g, new THREE.TorusGeometry(.24, .08, 10, 28), or(), [s * (w / 2 - .45), h / 2 - .45, .3 + creux(s * (w / 2 - .45), h / 2) * .6], { piece: id + 'o' + s }), .7); const a = V(s * (w / 2 - .45), h / 2 - .4, .2), b = V(s * (w / 2 + 2.6), h / 2 + 2.4, -2); put(g, new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, .09, 8), toon(0xfbf5e8), [0, 0, 0], { piece: id + 'c' + s, ombre: false }); }
  const pas = (h - .7) / lignes.length; lignes.forEach((s, i) => { const corps = pas * .92, m = mot(font, s, { corps, teinte: i % 2 ? 'jaune' : 'blanc', prof: .1, fin: 1.1 }), k = Math.min(1, (w - 1.5) / m.userData.larg); m.scale.setScalar(k); m.position.set(0, h / 2 - .35 - pas * (i + .5) - corps * k * .36 + pend(0) * .72, .75); g.add(m); });
  return g;
}

// Un gros cadenas doré. ouvre(k) : 0 fermé, 1 l'anse levée. texte : ce qui est gravé sur sa plaque.
export function cadenas(font, { texte = 'LOCKED', w = 5.2, h = 4.2, d = 1.7 } = {}) {
  const g = new THREE.Group(), id = 'cad' + n++, anse = new THREE.Group(), r = w * .3; g.add(anse);
  net(put(g, rbox(w, h, d, .5), toon(0xffb81c, 0xff8a00, .12), [0, 0, 0], { piece: id }), 1.4); put(g, rbox(w * .86, h * .42, .16, .14), toon(0xfff7e0), [0, h * .2, d / 2 + .04], { piece: id + 'p' });
  const m = mot(font, texte, { corps: 1.15, teinte: 'rouge', prof: .1, fin: .9 }), k = Math.min(1, w * .74 / m.userData.larg); m.scale.setScalar(k); m.position.set(0, h * .2 - 1.15 * k * .36, d / 2 + .24); g.add(m);
  put(g, cyl(.42, .42, .14, 32), toon(0x14161f), [0, -h * .18, d / 2 + .04], { rot: [Math.PI / 2, 0, 0], piece: id + 't', trait: false }); put(g, rbox(.32, .95, .14, .08), toon(0x14161f), [0, -h * .18 - .5, d / 2 + .04], { piece: id + 't', trait: false });
  const c = new THREE.CurvePath(); c.add(new THREE.LineCurve3(V(-r, -.6, 0), V(-r, 1.1, 0))); c.add(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return V(Math.cos(a) * r, 1.1 + Math.sin(a) * r, 0); }))); c.add(new THREE.LineCurve3(V(r, 1.1, 0), V(r, -.6, 0)));
  net(put(anse, new THREE.TubeGeometry(c, 60, .38, 16), toon(0xb9d9f7, 0x8fb3e0, .15), [0, h / 2, 0], { piece: id + 'a' }), 1.3); g.ouvre = q => { anse.position.y = 1.0 * q; anse.rotation.y = -.5 * q; return g; }; g.anse = anse; return g.ouvre(0);
}

// La pochette d'un son : une tranche épaisse, une onde et un titre de brouillon (« beat 12 », « idea 3 »…).
const COUL = ['#1f6fd6', '#8a4dff', '#ffb81c', '#e0202f', '#24b85a', '#ff7eb6', '#35a7ff'], NOMS = ['idea', 'hook', 'untitled', 'final', 'freestyle', 'demo', 'new song'];
export function pochette(i, { w = 3.5, h = .62, d = 3 } = {}) {
  const g = new THREE.Group(), id = 'poc' + n++, a = rng(i * 7 + 3), c = COUL[i % COUL.length];
  put(g, rbox(w, h, d, .1), toon(new THREE.Color(c).getHex()), [0, 0, 0], { piece: id });
  const t = toile(700, 120, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#0a0d14'; x.font = '400 76px "Lilita One"'; x.textBaseline = 'middle'; x.fillText(`${NOMS[Math.floor(a() * NOMS.length)]} ${i + 1}`, 22, H / 2 + 4, 400); x.fillStyle = c; for (let b = 0; b < 15; b++) { const q = 18 + a() * 76; x.beginPath(); x.roundRect(440 + b * 16.5, H / 2 - q / 2, 10, q, 5); x.fill(); } });
  put(g, new THREE.PlaneGeometry(w * .9, h * .72), new THREE.MeshBasicMaterial({ map: t }), [0, 0, d / 2 + .012], { ombre: false, piece: id }); return g;
}

// Une pile de N sons, en colonnes un peu de travers. Les pochettes sont dans g.sons, de bas en haut.
export function pileSons(font, N, { colonnes = 1, graine = 1, h = .62 } = {}) {
  const g = new THREE.Group(), a = rng(graine); g.sons = []; const haut = Array(colonnes).fill(0);
  for (let i = 0; i < N; i++) { const c = i % colonnes, p = pochette(i, { h }), pli = haut[c] / 12; p.position.set((c - (colonnes - 1) / 2) * 4.0 + (a() - .5) * .3 + .3 * Math.sin(pli * 3 + c), haut[c] + h / 2, (c % 2 ? -.5 : 0) + (a() - .5) * .35); p.rotation.set(0, (a() - .5) * .3, (a() - .5) * .03); haut[c] += h + .03; g.add(p); g.sons.push(p); }
  return g;
}
