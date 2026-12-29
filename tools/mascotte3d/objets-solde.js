// Les objets de la liquidation (vidéo n° 8) : la banderole, le cadenas, les pochettes de sons et leur pile, le micro sur pied,
// la penderie, le casque audio, le lit et sa lampe de chevet, la case à cocher.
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

// Le micro sur pied, sa capsule en haut à gauche du pied. accroche : le point où pend une étiquette.
export function micro({ h = 7.6 } = {}) {
  const g = new THREE.Group(), id = 'mic' + n++, noir = toon(0x14161f), gris = toon(0x3b3f4d);
  put(g, cyl(1.1, 1.3, .3, 36), noir, [0, .15, 0], { piece: id }); put(g, cyl(.14, .14, h, 16), gris, [0, h / 2, 0], { piece: id + 'p' }); const b = new THREE.Group(); b.position.set(0, h, 0); b.rotation.z = .5; g.add(b);
  put(b, new THREE.CapsuleGeometry(.78, .5, 12, 32), toon(0xb9d9f7, 0x8fb3e0, .15), [0, 1.35, 0], { piece: id + 'c' }); put(b, cyl(.82, .82, .3, 32), toon(0xffb81c), [0, .75, 0], { piece: id + 'b' }); put(b, cyl(.6, .34, 1.5, 28), noir, [0, -.05, 0], { piece: id + 'm' });
  g.accroche = V(-.1, h - .5, .5); return g;
}

// Une penderie : la barre, des manteaux serrés, une étagère de neige. Il enregistre dedans, pour étouffer le bruit.
export function penderie({ w = 13, h = 11 } = {}) {
  const g = new THREE.Group(), id = 'pen' + n++, bois = toon(0x8a5a3a), a = rng(9), C = [0x1f6fd6, 0x8a4dff, 0xe0202f, 0x24b85a, 0xffb81c, 0xff7eb6, 0x35a7ff, 0x3b3f4d];
  put(g, rbox(w, h, .4, .1), toon(0x4a3024), [0, h / 2, -1.7], { piece: id + 'd' }); for (const s of [-1, 1]) put(g, rbox(.7, h, 3.6, .15), bois, [s * w / 2, h / 2, 0], { piece: id }); put(g, rbox(w + 1.4, .8, 4, .2), bois, [0, h, 0], { piece: id });
  const r = put(g, cyl(.14, .14, w, 14), toon(0xb9d9f7), [0, h - 1.3, 0], { piece: id + 'b' }); r.rotation.z = Math.PI / 2;
  g.manteaux = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Group(), L = 5 + 2 * a(), c = toon(C[i % C.length]); m.position.set(((i + .5) / 11 - .5) * (w - 1), h - 1.4, -.2 + .5 * a()); put(m, rbox(1.15, L, 1.7, .45), c, [0, -L / 2 - .3, 0], { piece: id + 'm' + i }); put(m, rbox(.5, L * .66, .7, .24), c, [i % 2 ? .45 : -.45, -L * .36 - .5, .85], { rot: [0, 0, i % 2 ? .08 : -.08], piece: id + 'n' + i }); g.add(m); return m; });
  return g;
}

// Un casque audio pour une tête de rayon r : l'arceau et deux coussins. Milieu de la tête en (0, 0, 0).
export function casque(r = 1.8) {
  const g = new THREE.Group(), id = 'csq' + n++; net(put(g, new THREE.TorusGeometry(r * 1.12, .17, 12, 48, Math.PI), toon(0x14161f), [0, 0, 0], { piece: id }), .9);
  for (const s of [-1, 1]) { put(g, cyl(.72, .72, .5, 32), toon(0xffd23f), [s * r * 1.1, -.1, 0], { rot: [0, 0, Math.PI / 2], piece: id + s }); put(g, cyl(.5, .5, .2, 32), toon(0x14161f), [s * (r * 1.1 + .3), -.1, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'n' + s }); } return g;
}

// Un lit vu de face, un peu de côté, et une lampe de chevet. allume(k) règle l'ampoule.
export function lit({ w = 9, d = 6 } = {}) {
  const g = new THREE.Group(), id = 'lit' + n++, bois = toon(0x8a5a3a); put(g, rbox(w + .8, 5.2, .7, .3), bois, [0, 2.6, -d / 2], { piece: id }); put(g, rbox(w, 1.1, d, .2), bois, [0, .9, 0], { piece: id + 'b' }); put(g, rbox(w - .3, 1.2, d - .3, .5), toon(0xffffff, 0xcfe6ff, .1), [0, 1.9, 0], { piece: id + 'm' });
  put(g, rbox(w + .1, 1.35, d * .62, .55), toon(0x1f6fd6), [0, 2.0, d * .2], { piece: id + 'c' }); put(g, rbox(w + .2, 1.4, .9, .4), toon(0xd6ecff), [0, 2.05, -d * .1], { piece: id + 'r' }); put(g, rbox(w * .74, 1.1, 1.9, .5), toon(0xffffff, 0xcfe6ff, .12), [0, 3.1, -d * .33], { rot: [-.5, 0, 0], piece: id + 'o' }); return g;
}
export function chevet() {
  const g = new THREE.Group(), id = 'che' + n++; put(g, rbox(2.4, 2.6, 2.4, .2), toon(0x8a5a3a), [0, 1.3, 0], { piece: id }); put(g, cyl(.5, .6, .25, 24), toon(0xffb81c), [0, 2.7, 0], { piece: id + 'p' }); put(g, cyl(.1, .1, 1.5, 12), toon(0xffb81c), [0, 3.4, 0], { piece: id + 'p' });
  const m = toon(0xffe7a0, 0xffc040, .1).clone(); put(g, cyl(.7, 1.25, 1.5, 32), m, [0, 4.7, 0], { piece: id + 'a' }); g.allume = k => { m.emissiveIntensity = .1 + .9 * k; m.color.setHex(k > .5 ? 0xffe7a0 : 0x8d8aa0); }; g.allume(0); return g;
}
export function caseACocher(k = 1.4) { const g = new THREE.Group(), id = 'cas' + n++; net(put(g, rbox(k, k, .24, .18), toon(0xffffff), [0, 0, 0], { piece: id }), 1); return g; }
