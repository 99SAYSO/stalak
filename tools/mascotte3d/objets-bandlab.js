// Les objets des 6 reels BandLab, en code. Aucun hasard, aucune horloge : tout se règle avec le temps donné.
//   horloge      : le réveil fâché qui poursuit Lil Puddle (jambes, bras, visage, date), et l'étagère de sons dans son dos
//   ticket       : un ticket de caisse qui sort ou se déroule
//   boutique     : un studio avec son rideau de fer
//   voisin       : le pingouin d'à côté, en bonnet de nuit ou en t-shirt
//   dent, balance, disqueDur
import * as THREE from 'three';
import { put, rbox, toon, cyl, V } from './decors.js';
import { toile } from './accessoires.js';
import { mot, net, or, argent } from './objets.js';
import { oeil, bouche, noeud, misterTwenty, TEINTE } from './personnages.js';
import { ball, sausage, merge } from './mascotte.js';
import { bonnetNuit } from './objets-auto.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2;
export const perso = g => { g.traverse(o => { if (o.isMesh) o.userData.perso = true; }); return g; }; // se comporte comme un personnage : il passe devant les fonds de couleur

/* ---------- le réveil ---------- */
// Pieds en y = 0, regard vers +z. pose({ court, phase, bras: [droit, gauche], penche, saute }) ; mine({ oeil, bouche, parle, h, m, cligne }) ; sonne(force, t).
export function horloge(font, { texte = 'JAN 22', r = 3.3, sons = 11 } = {}) {
  const g = new THREE.Group(), id = 'hor' + n++, L = 2.1, corps = noeud(g, 0, L + r * .92, 0), rouge = toon(0xe0202f), glace = toon(0x8cc6fb, 0x3f8fe0, .12), noir = toon(0x1a1d2b);
  put(corps, cyl(r, r, 1.9, 64), glace, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id });
  for (const s of [-1, 1]) net(put(corps, new THREE.TorusGeometry(r * .98, .34, 18, 72), rouge, [0, 0, s * .9], { piece: id + 'b' + s }), 1.3);
  const S = 900, K = r * 1.9, tx = toile(S, S, () => {}), x = tx.x, face = put(corps, new THREE.CircleGeometry(r * .9, 64), new THREE.MeshBasicMaterial({ map: tx }), [0, 0, .98], { piece: id + 'f', ombre: false }); { const P = face.geometry.attributes.position, U = face.geometry.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / K + .5, P.getY(i) / K + .5); }
  // la date, dans une petite fenêtre sous la bouche
  const date = noeud(corps, 0, -r * .52, 1.05); put(date, rbox(r * 1.24, r * .42, .3, .14), noir, [0, 0, 0], { piece: id + 'd' }); const m = mot(font, texte, { corps: r * .33, teinte: 'jaune', prof: .1, fin: .7 }); m.scale.setScalar(Math.min(1, r * 1.1 / m.userData.larg)); m.position.set(0, -r * .118, .26); date.add(m);
  // les deux cloches et le marteau
  const cloches = [-1, 1].map(s => { const c = noeud(corps, s * r * .52, r * .93, 0); c.rotation.z = -s * .5; put(c, (() => { const q = new THREE.SphereGeometry(r * .36, 32, 16, 0, TAU, 0, Math.PI / 2); q.scale(1, .9, 1); return q; })(), or(), [0, 0, 0], { piece: id + 'c' + s }).material.side = THREE.DoubleSide; put(c, ball(V(0, 0, 0), .2), or(), [0, r * .36, 0], { piece: id + 'c' + s }); return c; });
  const marteau = noeud(corps, 0, r * .95, 0); put(marteau, cyl(.09, .09, .9, 10), noir, [0, .4, 0], { piece: id + 'm' }); put(marteau, rbox(.85, .42, .42, .16), argent(), [0, .9, 0], { piece: id + 'm' });
  // jambes et baskets
  const jambes = [-1, 1].map(s => { const h = noeud(g, s * r * .36, L + .35, 0), q = noeud(h, 0, -1.15, 0); put(h, sausage([V(0, .2, 0), V(0, -1.15, 0)], .24, .22, 10, 14), noir, [0, 0, 0], { piece: id + 'j' + s }); put(q, sausage([V(0, 0, 0), V(0, -.85, 0)], .22, .22, 8, 14), noir, [0, 0, 0], { piece: id + 'j' + s }); put(q, ball(V(0, -1.0, .32), .62, .92, .62, 1.45, 24), rouge, [0, 0, 0], { piece: id + 'p' + s }); put(q, ball(V(0, -1.26, .34), .64, .96, .26, 1.46, 24), toon(0xffffff), [0, 0, 0], { piece: id + 's' + s }); return { h, q }; });
  // bras et gants blancs
  const bras = [-1, 1].map(s => { const sh = noeud(corps, s * r * .98, -r * .1, .1), el = noeud(sh, s * 1.35, 0, 0); put(sh, sausage([V(0, 0, 0), V(s * 1.35, 0, 0)], .2, .19, 10, 14), noir, [0, 0, 0], { piece: id + 'a' + s }); put(el, sausage([V(0, 0, 0), V(s * 1.15, 0, 0)], .19, .18, 10, 14), noir, [0, 0, 0], { piece: id + 'a' + s }); const mn = noeud(el, s * 1.5, 0, 0); put(mn, merge([ball(V(0, 0, 0), .56, 1, .95, .8, 22), ...[-.32, 0, .32].map(a => sausage([V(s * .3, a, 0), V(s * .72, a * 1.25, .05)], .2, .2, 6, 10))]), toon(0xffffff), [0, 0, 0], { piece: id + 'g' + s }); put(mn, sausage([V(0, .2, .1), V(s * .1, .62, .2)], .2, .2, 6, 10), toon(0xffffff), [0, 0, 0], { piece: id + 'g2' + s }).userData.fin = .7; return { sh, el, mn, s }; });
  // le dos : une étagère fermée par une vitre, avec tous les sons à l'abri
  const dos = noeud(corps, 0, 0, -.98); dos.rotation.y = Math.PI; put(dos, new THREE.CircleGeometry(r * .9, 64), new THREE.MeshBasicMaterial({ color: 0x17326e }), [0, 0, 0], { piece: id + 'z', ombre: false }); g.sons = [];
  for (const [i, y] of [-.42, 0, .42].entries()) { const nb = [4, 4, 3][i], l = Math.sqrt(.8 - (y - .1) ** 2) * r * 1.02; put(dos, rbox(l * 2, .14, .5, .05), toon(0x8a5a3a), [0, y * r - r * .15, .2], { piece: id + 'e' + i }); for (let k = 0; k < nb && g.sons.length < sons; k++) { const c = [0x35a7ff, 0x8a4dff, 0xffb81c, 0xff4a57, 0x58e08a, 0xff7eb6][(g.sons.length * 5) % 6], q = noeud(dos, (k - (nb - 1) / 2) * r * .37, y * r + r * .06, .45), a = id + 'k' + g.sons.length; put(q, rbox(.92, 1.12, .4, .12), toon(c), [0, 0, 0], { piece: a }); for (const b of [-1, 0, 1]) put(q, rbox(.13, [.34, .66, .46][b + 1], .1, .05), new THREE.MeshBasicMaterial({ color: 0xffffff }), [b * .22, 0, .22], { trait: false, ombre: false }); g.sons.push(q); } }
  Object.assign(g, { corps, cloches, marteau, jambes, bras, dos, date, r });
  g.pose = ({ court = 0, phase = 0, bras: b = [[-.5, .4], [-.5, .4]], penche = 0, tourne = 0, saute = 0 } = {}) => {
    const c = Math.sin(phase), s = Math.cos(phase); jambes.forEach(({ h, q }, i) => { const a = i ? c : -c, d = i ? s : -s; h.rotation.x = -court * a * .95; q.rotation.x = court * (.55 + .55 * d); });
    corps.position.y = L + r * .92 + court * .38 * Math.abs(s) + saute; corps.rotation.set(court * .12, tourne, penche + court * .07 * c); jambes.forEach(({ h }) => { h.position.y = L + .35 + court * .38 * Math.abs(s) + saute; });
    bras.forEach(({ sh, el, s: k }, i) => { const [a, e, av = 0] = b[i]; sh.rotation.set(0, -k * av, k * a); el.rotation.set(0, 0, k * e); }); return g; };
  g.sonne = (f, t) => { cloches.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * .5 + f * .13 * Math.sin(t * 74 + i); }); marteau.rotation.z = f * .75 * Math.sin(t * 74); return g; };
  g.mine = ({ oeil: o = {}, bouche: q = 'grince', parle = 0, cligne = 0, h = -.6, m: mi = .9, aig = 1 } = {}) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#f7fbff'; x.fillRect(0, 0, S, S); const u = S / K; x.setTransform(u, 0, 0, -u, S / 2, S / 2); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = ENCRE;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R0 = r * (i % 3 ? .8 : .74); x.lineWidth = i % 3 ? .1 : .17; x.beginPath(); x.moveTo(Math.sin(a) * R0, Math.cos(a) * R0); x.lineTo(Math.sin(a) * r * .86, Math.cos(a) * r * .86); x.stroke(); }
    if (aig) for (const [a, l, w] of [[h, .42, .24], [mi, .66, .17]]) { x.lineWidth = w + .13; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(0, r * .08); x.lineTo(Math.sin(a) * r * l, r * .08 + Math.cos(a) * r * l); x.stroke(); x.lineWidth = w; x.strokeStyle = '#e0202f'; x.stroke(); }
    for (const s of [-1, 1]) oeil(x, s * r * .29, r * .34, r * .235, r * .265, { haut: .3, rp: .42, paupiere: '#ff5a68', ...o, pente: -(o.pente ?? .42), cote: s, cligne, trait: .15 });
    bouche(x, q, parle, { x: 0, y: -r * .1, w: r * .34, h: r * .19, dents: '#ffffff', trait: .14 });
    if (aig) { x.fillStyle = '#ffd23f'; x.strokeStyle = ENCRE; x.lineWidth = .1; x.beginPath(); x.arc(0, r * .08, .27, 0, TAU); x.fill(); x.stroke(); } tx.needsUpdate = true; return g; };
  perso(g); g.pose(); g.mine(); return g;
}

/* ---------- le ticket de caisse ---------- */
// lignes : [[gauche, droite, couleur], …]. Origine au milieu du bord haut, face vers +z.
//   sort(k)    : il sort d'une fente, le bas en premier
//   roule(k)   : il se déroule vers le bas, le rouleau au bout
export function ticket(lignes, { w = 4.6, pas = 1.05, titre = '', police = '"Lilita One"', marge = .5 } = {}) {
  const g = new THREE.Group(), id = 'tik' + n++, haut = titre ? 1.7 : .5, H = haut + lignes.length * pas + marge, k0 = 150, N = 90;
  const tx = toile(Math.round(w * k0), Math.round(H * k0), (x, W, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, W, h); x.fillStyle = ENCRE; x.textBaseline = 'middle'; if (titre) { x.textAlign = 'center'; x.font = `400 ${.95 * k0}px ${police}`; const l = x.measureText(titre).width; if (l > W * .9) x.font = `400 ${.95 * k0 * W * .9 / l}px ${police}`; x.fillText(titre, W / 2, .8 * k0); x.setLineDash([22, 16]); x.lineWidth = 7; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(30, 1.45 * k0); x.lineTo(W - 30, 1.45 * k0); x.stroke(); x.setLineDash([]); }
    lignes.forEach(([a, b, c = ENCRE], i) => { const y = (haut + (i + .5) * pas) * k0; x.fillStyle = c; let f = pas * .62 * k0; x.font = `400 ${f}px ${police}`; const l = x.measureText(a + (b ? '  ' + b : '')).width; if (l > W - 64) x.font = `400 ${f * (W - 64) / l}px ${police}`; x.textAlign = b ? 'left' : 'center'; x.fillText(a, b ? 32 : W / 2, y); if (b) { x.textAlign = 'right'; x.fillText(b, W - 32, y); } }); });
  const geo = new THREE.PlaneGeometry(w, H, 1, N), P = geo.attributes.position, m = put(g, geo, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide }), [0, 0, 0], { piece: id }); m.frustumCulled = false; net(m, 1.1);
  const rouleau = put(g, cyl(.36, .36, w * 1.01, 28), toon(0xfff3d6), [0, 0, 0], { rot: [0, 0, Math.PI / 2], piece: id + 'r' }); g.H = H; g.w = w;
  const regle = (f, onde) => { for (let i = 0; i <= N; i++) { const [y, z] = f(i / N * H); for (const c of [0, 1]) { P.setY(i * 2 + c, y); P.setZ(i * 2 + c, z + onde * Math.sin(y * 1.1)); } } P.needsUpdate = true; };
  g.sort = (k, onde = .12) => { const vu = k * H; rouleau.visible = false; m.visible = vu > .05; regle(s => { const y = -Math.max(0, vu - (H - s)); return [y, 0]; }, onde); return g; };
  g.roule = (k, onde = .06) => { const vu = k * H; rouleau.visible = k < .995; m.visible = vu > .05; rouleau.position.set(0, -vu, .3); rouleau.scale.set(1.35 - .7 * k, 1, 1.35 - .7 * k); regle(s => [-Math.min(s, vu), 0], onde); return g; };
  g.ligneY = i => -(haut + (i + .5) * pas); return g.roule(1);
}

/* ---------- le studio et son rideau de fer ---------- */
// Posé sur y = 0, ouvert vers +z. ferme(k) : 0 ouvert, 1 le rideau est en bas ; dedans : le milieu du sol à l'intérieur.
export function boutique(font, { w = 10, h = 9.4, texte = 'STUDIO', coul = 0x1f6fd6 } = {}) {
  const g = new THREE.Group(), id = 'bou' + n++, mur = toon(coul), glace = toon(0xbfe0ff, 0x8fc4ff, .12), acier = [toon(0x9fb2cc), toon(0x8195b4)];
  put(g, rbox(w + 1.6, h, .5, .2), toon(0x16224a), [0, h / 2, -3], { piece: id + 'd' }); for (const s of [-1, 1]) { put(g, rbox(1.3, h, 3.4, .25), glace, [s * (w / 2 + .55), h / 2, -1.4], { piece: id + 'm' + s }); put(g, rbox(.34, h, .4, .08), toon(0x3b4660), [s * (w / 2 - .12), h / 2, .15], { piece: id + 'r' + s }); }
  put(g, rbox(w + 3.2, 2.5, 4.2, .4), mur, [0, h + .95, -1.2], { piece: id + 't' }); for (let i = 0; i < 9; i++) put(g, ball(V(0, 0, 0), 1, 1.25, .55, 1.5, 20), toon(0xffffff, 0xcfe6ff, .1), [(i - 4) * (w + 2) / 8.4, h + 2.2, -1.2], { piece: id + 'n' });
  const m = mot(font, texte, { corps: 1.9, teinte: 'blanc', prof: .14, fin: 1.1, neige: true }); m.scale.setScalar(Math.min(1, (w + 1.6) / m.userData.larg)); m.position.set(0, h + .32, 1.15); g.add(m); g.enseigne = m;
  // des ondes de néon au fond
  for (let i = 0; i < 9; i++) { const l = [1.2, 2.4, 3.6, 2.2, 4.4, 2.8, 3.4, 1.8, 1.1][i]; put(g, rbox(.42, l, .2, .1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4fb4 : 0x35c8ff }), [(i - 4) * .92, h * .54, -2.6], { piece: id + 'o' + i, ombre: false }).userData.fin = .7; }
  const nb = 12, pas = h / nb, lames = Array.from({ length: nb }, (_, i) => net(put(g, rbox(w - .1, pas * .98, .32, .1), acier[i % 2], [0, 0, .15], { piece: id + 'l' + i }), .8)), barre = net(put(g, rbox(w - .1, .5, .55, .12), toon(0x3b4660), [0, 0, .2], { piece: id + 'b' }), 1);
  g.ferme = k => { const bas = h * (1 - k); lames.forEach((l, i) => { l.position.y = bas + (i + .5) * pas + .1; l.visible = l.position.y < h; }); barre.position.y = bas + .25; barre.visible = k > .02; return g; }; g.dedans = V(0, 0, -1.4); g.h = h; return g.ferme(0);
}

/* ---------- le voisin ---------- */
// Le pingouin d'à côté : mêmes gestes et mêmes mines que Mister Twenty, sans son costume. tshirt(true) : le t-shirt violet « PUDDLE » ; bonnet(true) : le bonnet de nuit.
export function voisin(font, { texte = 'PUDDLE' } = {}) {
  const p = misterTwenty(font), vert = toon(TEINTE.billet), noir = toon(TEINTE.plume), caches = ['veste', 'revers', 'bouton', 'col', 'cravate', 'noeud', 'manchette', 'meche'], bras = [], ote = []; p.badge.visible = false;
  p.root.traverse(o => { if (!o.isMesh) return; const s = String(o.userData.piece || ''), q = s.split('-').slice(1).join('-'); if (o.userData.sansTrait && o.parent === p.corps) ote.push(o); if (caches.some(c => q.startsWith(c))) ote.push(o); if (q.startsWith('manche') && !q.startsWith('manchette')) { o.material = noir; bras.push(o); } }); ote.forEach(o => { o.visible = false; });
  const id = 'voi' + n++, prof = [[2.36, .75], [2.42, 1.3], [2.36, 2.2], [2.05, 3.3], [1.68, 4.2], [1.28, 4.86]], ts = new THREE.Group(), geo = new THREE.LatheGeometry(new THREE.CatmullRomCurve3(prof.map(([a, b]) => V(a, b, 0))).getPoints(40).map(q => new THREE.Vector2(q.x, q.y)), 64); geo.scale(1, 1, .95); const vi = toon(0x8a4dff).clone(); vi.side = THREE.DoubleSide; put(ts, geo, vi, [0, 0, 0], { piece: id + 't' });
  const m = mot(font, texte, { corps: 1.15, teinte: 'jaune', prof: .06, fin: .6 }); m.scale.setScalar(Math.min(1, 3.5 / m.userData.larg)); m.position.set(0, 2.35, 2.24); m.rotation.x = -.16; ts.add(m); p.corps.add(ts); perso(ts); const bo = bonnetNuit(1.55); bo.position.set(0, 3.0, 0); bo.rotation.z = -.12; p.head.add(perso(bo));
  p.tshirt = k => { ts.visible = k; bras.forEach(o => { o.material = k && String(o.userData.piece).includes('manche') && o.parent.parent === p.corps ? vi : noir; }); return p; }; p.bonnet = k => { bo.visible = k; return p; }; p.t = ts; return p.tshirt(false).bonnet(true);
}

/* ---------- la dent, la balance, le disque dur ---------- */
export function dent(k = 1) { const g = new THREE.Group(), id = 'den' + n++; net(put(g, merge([ball(V(-.72, .75, 0), 1.05, 1, 1, .85, 28), ball(V(.72, .75, 0), 1.05, 1, 1, .85, 28), ball(V(0, .3, 0), 1.35, 1.18, .95, .8, 30), sausage([V(-.85, .1, 0), V(-.95, -1.0, 0), V(-.7, -2.0, 0)], .7, .22, 18, 20), sausage([V(.85, .1, 0), V(.95, -1.0, 0), V(.7, -2.0, 0)], .7, .22, 18, 20)]), toon(0xffffff, 0xcfe6ff, .14), [0, 0, 0], { piece: id }), 1.5); g.scale.setScalar(k); return g; }

// Une balance à deux plateaux, posée sur y = 0. penche(a) : a > 0, le plateau de droite descend. plateaux[0] et [1] : gauche et droite, le dessus en y = 0.
export function balance({ h = 9.4, L = 5.2, bas = 5.4 } = {}) {
  const g = new THREE.Group(), id = 'bal' + n++, o = or(); net(put(g, cyl(1.9, 2.4, .8, 48), o, [0, .4, 0], { piece: id }), 1.2); put(g, cyl(.26, .4, h, 24), o, [0, h / 2, 0], { piece: id + 'p' }); put(g, ball(V(0, 0, 0), .6), toon(0xe0202f), [0, h + .15, .1], { piece: id + 'b' });
  const fl = noeud(g, 0, h, 0); put(fl, rbox(L * 2 + .5, .52, .5, .2), o, [0, 0, 0], { piece: id + 'f' }); g.plateaux = [-1, 1].map(s => { const a = noeud(g), c = noeud(a, 0, -bas, 0); for (const t of [0, 1, 2]) { const b = t / 3 * TAU + .5; put(a, sausage([V(0, 0, 0), V(Math.cos(b) * 2.1, -bas, Math.sin(b) * 2.1)], .07, .07, 6, 8), toon(0xc97a00), [0, 0, 0], { piece: id + 'c' + s + t }); } net(put(c, cyl(2.5, 1.9, .5, 48), argent(), [0, -.25, 0], { piece: id + 'q' + s }), 1.2); return c; });
  g.penche = a => { fl.rotation.z = -a; g.plateaux.forEach((c, i) => { const s = i ? 1 : -1; c.parent.position.set(s * L * Math.cos(a), h - s * L * Math.sin(a), 0); }); return g; }; return g.penche(0);
}

// Un disque dur énorme, à porter sur le dos. Centré, l'étiquette vers +z.
export function disqueDur(font, { w = 5.4, h = 7, texte = 'SONGS', nb = '2,000' } = {}) {
  const g = new THREE.Group(), id = 'dd' + n++; net(put(g, rbox(w, h, 1.9, .5), toon(0x3a4468), [0, 0, 0], { piece: id }), 1.4); net(put(g, rbox(w * .86, h * .5, .2, .2), toon(0xffffff), [0, h * .18, .95], { piece: id + 'e' }), .9);
  for (const [s, c, y, t] of [[nb, 1.7, h * .18, 'rouge'], [texte, 1.15, h * .015, 'encre']]) { const m = mot(font, s, { corps: c, teinte: t, prof: .06, fin: .6 }); m.scale.setScalar(Math.min(1, w * .76 / m.userData.larg)); m.position.set(0, y, 1.14); g.add(m); }
  for (let i = 0; i < 5; i++) put(g, rbox(.55, .3, .2, .1), new THREE.MeshBasicMaterial({ color: [0x58e08a, 0x58e08a, 0xffd23f, 0xff4a57, 0xff4a57][i] }), [(i - 2) * .8, -h * .26, .98], { piece: id + 'l' + i, ombre: false }).userData.fin = .6; put(g, rbox(w * .8, .22, .12, .08), toon(0x1a1d2b), [0, -h * .38, .96], { piece: id + 'v' });
  return g;
}
