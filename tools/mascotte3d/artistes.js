// Les artistes que suivent nos vidéos, en 3D, d'après des photos d'eux (règle du propriétaire du 29/12/2026 : l'artiste dont on parle est là tout du long, avec la mascotte).
//   donToliver(font, 2017 | 2026) : avant la gloire (doudoune noire), puis cette année (blouson de course « OCTANE », grosse chaîne) ; mêmes lunettes, mêmes tresses
//   saintKid()                   : chanteur ; très longs cheveux bruns ondulés, écouteurs à fil blancs, blouson de cuir
//   joeBudden(font)              : casquette « NYC », barbe pleine, t-shirt blanc, sac à dos, café glacé
// Dessinés, jamais copiés : aucune photo, aucun logo de marque. Même façon de poser que la mascotte, donc ils peuvent jouer ses scènes :
// pose(p), visage(mine, parle, cligne) ou face(expression de la mascotte, …), sway(t), arms, head, body, onBody. Pieds à y = 0, regard vers +z, 11,4 de haut.
import * as THREE from 'three';
import { V, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste, plat } from './personnages.js';
import { mot } from './objets.js';
import { travisScott } from './rappeurs.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14', { lerp, smoothstep, clamp } = THREE.MathUtils;

/* ---------- le visage ---------- */
// oeil : ouvre (1 = normal, 0 = fermé), bas (la joue remonte), px, py (regard), rp (pupille). sourcils : pente (positif = fâché). leve : hauteur en plus.
const MINES = {
  cool: { oeil: { ouvre: .74, px: .08 }, sourcils: [.14, .02], leve: [0, .05], bouche: 'sourire' },
  neutre: { oeil: { ouvre: .74, px: .06 }, sourcils: [.05, .02], leve: [0, .02], bouche: 'plat' },
  parle: { oeil: { ouvre: .82, px: .05 }, sourcils: [.05, .02], leve: [.02, .05], bouche: 'parle' },
  chante: { oeil: { ouvre: 0 }, sourcils: [-.22, -.22], leve: [.03, .03], bouche: 'chante' },
  surpris: { oeil: { ouvre: 1.25, rp: .84 }, sourcils: [-.12, -.12], leve: [.1, .1], bouche: 'o' },
  triste: { oeil: { ouvre: .72, py: -.18 }, sourcils: [-.32, -.32], leve: [.03, .03], bouche: 'triste' },
  fatigue: { oeil: { ouvre: .42, py: -.25 }, sourcils: [-.2, -.2], leve: [-.01, -.01], bouche: 'plat' },
  rire: { oeil: { ouvre: .62, bas: .5 }, sourcils: [-.1, -.1], leve: [.06, .06], bouche: 'rire' },
  crie: { oeil: { ouvre: 1.05 }, sourcils: [.2, .2], leve: [.05, .05], bouche: 'crie' },
  dort: { oeil: { ouvre: 0 }, sourcils: [-.1, -.1], leve: [0, 0], bouche: 'dort' },
};
// Les expressions de la mascotte, dites avec les siennes.
const COMME = { malicieux: 'cool', fier: 'cool', neutre: 'neutre', colere: 'neutre', surpris: 'surpris', triste: 'triste', rire: 'rire', clin: 'cool', parle: 'parle', crie: 'crie', dort: 'dort' };

// Un œil en amande : paupière du haut épaisse, iris coupé par les paupières. cils : longueur des cils du coin de dehors.
function amande(x, cx, cy, s, { ouvre = 1, bas = 0, px = 0, py = 0, rp = 1 } = {}, cligne = 0, { iris = ['#4a2814', '#7a4422'], cils = 0, L = .245, H: hk = 1, trait = .085, ri = 1 } = {}) {
  const o = ouvre * (1 - cligne), P = (u, v) => [cx + s * u * L, cy + v];
  if (o < .15) { x.lineWidth = Math.min(.08, trait * 1.1); x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(...P(-.95, .02)); x.quadraticCurveTo(...P(0, -.17), ...P(1, .05)); x.stroke(); if (cils) trace(x, .045, ENCRE, P(.8, .0), P(1.12, -.07)); return; }
  const H = .19 * o * hk, B = .135 * o * hk * (1 - bas * 1.3), dedans = P(-1, -.035), dehors = P(1, .015); // u = -1 : côté du nez
  const haut = () => x.bezierCurveTo(...P(-.6, H * 1.25), ...P(.6, H * 1.2), ...dehors), sous = () => x.bezierCurveTo(...P(.55, -B * 1.15), ...P(-.45, -B * 1.25), ...dedans);
  const forme = () => { x.beginPath(); x.moveTo(...dedans); haut(); sous(); x.closePath(); };
  x.save(); forme(); x.fillStyle = '#fff'; x.fill(); x.clip();
  const ix = cx + px * L, iy = cy + .02 + py * .2, R = .158 * rp * ri, rond = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
  rond(ix, iy, R, ENCRE); rond(ix, iy, R * .84, iris[0]); rond(ix, iy - R * .32, R * .5, iris[1]); rond(ix, iy, R * .48, ENCRE); rond(ix + R * .36, iy + R * .32, R * .26, '#fff');
  x.restore(); x.strokeStyle = ENCRE; x.lineWidth = .032; forme(); x.stroke();
  x.lineWidth = trait; x.beginPath(); x.moveTo(...dedans); haut(); x.stroke();
  if (cils) for (const [u, v, a, b] of [[.72, H * .62, .95, H * .62 + .06], [.95, .04, 1.2, .1]]) trace(x, .04, ENCRE, P(u, v), P(a, lerp(v, b, cils)));
}
// Un sourcil plein : épais côté nez, une cassure, puis une pointe vers la tempe. pente : positive = froncé.
function sourcil(x, cx, y, s, { w, coul, L = 1 }, pente) {
  const X = u => cx + s * u * .25 * L, p = Math.tan(pente), yi = y - p * .2, ya = y + .035, ye = y + p * .14 - .05;
  x.fillStyle = x.strokeStyle = coul; x.lineWidth = .03; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X(-.98), yi - w * .42); x.lineTo(X(-.92), yi + w * .4); x.quadraticCurveTo(X(-.2), lerp(yi, ya, .6) + w * .62, X(.42), ya + w * .42); x.quadraticCurveTo(X(.85), ya + w * .2, X(1.18), ye); x.quadraticCurveTo(X(.8), ya - w * .32, X(.36), ya - w * .42); x.quadraticCurveTo(X(-.3), lerp(yi, ya, .5) - w * .5, X(-.98), yi - w * .42); x.closePath(); x.fill(); x.stroke();
}
function dessineBouche(x, quoi, parle, { levre = '#a8584f', dents = '#fff', k = 1, cy = -.6, larg = 1, coin = true } = {}) {
  x.save(); x.scale(larg, 1);
  const cavite = (w, h, d) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .02); x.quadraticCurveTo(0, cy + .07, w, cy + .04); x.bezierCurveTo(w * .9, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .9, cy - h * .8, -w, cy + .02); x.closePath(); };
    f(); x.lineWidth = .1 * k; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#f0609f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .42, 0, 0, TAU); x.fill(); if (d) { x.fillStyle = dents; x.fillRect(-w, cy - .05, w * 2, .2); } x.restore(); x.lineWidth = .045; x.strokeStyle = ENCRE; f(); x.stroke(); };
  x.strokeStyle = ENCRE; x.lineWidth = .06;
  switch (quoi) {
    case 'parle': if (parle > .1) { cavite(.19 + .06 * parle, .07 + .2 * parle, true); break; } // sinon bouche fermée
    // falls through
    case 'sourire': case 'plat': { // lèvres pleines, un coin qui remonte
      const c = quoi === 'plat' ? 0 : .11; x.fillStyle = levre; x.beginPath(); x.moveTo(-.23, cy); x.quadraticCurveTo(-.1, cy + .06 * k, 0, cy + .025); x.quadraticCurveTo(.12, cy + .07 * k, .27, cy + c); x.quadraticCurveTo(.06, cy - .27 * k, -.23, cy); x.fill();
      x.beginPath(); x.moveTo(-.24, cy); x.quadraticCurveTo(.03, cy - .1, .29, cy + c); x.stroke(); if (c && coin) trace(x, .05, ENCRE, [.26, cy + c + .05], [.33, cy + c - .04]); break; }
    case 'triste': x.fillStyle = levre; x.beginPath(); x.moveTo(-.2, cy - .06); x.quadraticCurveTo(0, cy + .1 * k, .2, cy - .06); x.quadraticCurveTo(0, cy - .2 * k, -.2, cy - .06); x.fill(); x.beginPath(); x.moveTo(-.22, cy - .08); x.quadraticCurveTo(0, cy + .06, .22, cy - .08); x.stroke(); break;
    case 'dort': { const w = .1 + .02 * parle, h = .1 + .05 * parle; x.beginPath(); x.ellipse(.02, cy - .06, w, h, 0, 0, TAU); x.lineWidth = .09 * k; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.lineWidth = .04; x.strokeStyle = ENCRE; x.stroke(); break; }
    case 'chante': cavite(.17 + .03 * parle, .17 + .12 * parle); break;
    case 'o': cavite(.12, .19); break;
    case 'crie': cavite(.27, .3 + .08 * parle, true); break;
    case 'rire': cavite(.33, .27, true); break;
  }
  x.restore();
}

/* ---------- les cheveux ---------- */
// Une mèche : un tube dont l'épaisseur r(u) et le relief changent le long de la courbe, avec un dégradé de la racine à la pointe. plat : aplatie (1 = ronde). torse : nombre de tours d'une vanille à deux brins.
function tube(pts, r, { seg = 34, rad = 12, plat: ap = 1, torse = 0, coul = [0x17110f, 0x2a1f1a], de = 0, a = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts), fr = c.computeFrenetFrames(seg, false), P = [], C = [], I = [], c0 = new THREE.Color(coul[0]), c1 = new THREE.Color(coul[1]), q = new THREE.Color(), n = V(0, 0, 0), b = V(0, 0, 0);
  // un repère qui ne tourne pas : l'aplat de la mèche regarde toujours vers le dehors
  for (let j = 0; j <= seg; j++) {
    const u = j / seg, o = c.getPoint(u), t = fr.tangents[j], R = r(u); n.copy(fr.normals[j]); b.copy(fr.binormals[j]); q.copy(c0).lerp(c1, smoothstep(lerp(de, a, u), .1, 1));
    if (ap !== 1) { b.set(o.x, 0, o.z).normalize(); b.addScaledVector(t, -b.dot(t)).normalize(); n.crossVectors(b, t).normalize(); }
    for (let i = 0; i <= rad; i++) { const f = i / rad * TAU, k = R * (torse ? .86 + .2 * Math.abs(Math.cos(f - u * torse * Math.PI)) : 1); P.push(o.x + (n.x * Math.cos(f) + b.x * Math.sin(f) * ap) * k, o.y + (n.y * Math.cos(f) + b.y * Math.sin(f) * ap) * k, o.z + (n.z * Math.cos(f) + b.z * Math.sin(f) * ap) * k); C.push(q.r, q.g, q.b); }
  }
  for (let j = 0; j < seg; j++) for (let i = 0; i < rad; i++) { const x = j * (rad + 1) + i, y = x + rad + 1; I.push(x, x + 1, y, x + 1, y + 1, y); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  // sens des faces : vers le dehors
  { const A = V(0, 0, 0).fromBufferAttribute(g.attributes.position, I[0]), B = V(0, 0, 0).fromBufferAttribute(g.attributes.position, I[1]), D = V(0, 0, 0).fromBufferAttribute(g.attributes.position, I[2]), o = c.getPoint(.5 / seg); const s = B.clone().sub(A).cross(D.clone().sub(A)).dot(A.clone().sub(o)); if (s < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); }
  g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= seg; j++) { const x = j * (rad + 1), y = x + rad, s = V(N.getX(x) + N.getX(y), N.getY(x) + N.getY(y), N.getZ(x) + N.getZ(y)).normalize(); N.setXYZ(x, s.x, s.y, s.z); N.setXYZ(y, s.x, s.y, s.z); }
  return g;
}

/* ---------- le corps commun ---------- */
const PROF = [[.02, -.35], [1.55, -.3], [1.82, .2], [1.86, 1.0], [1.78, 1.9], [1.56, 2.6], [1.1, 3.1], [.7, 3.35], [.02, 3.45]], SZ = .8, RC = y => interpole(PROF, y);
const sur = (x, y, k = 0) => { const r = RC(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); }; // un point devant, sur le buste
const autour = (a, y, k = 0) => { const r = RC(y) + k; return V(Math.sin(a) * r, y, Math.cos(a) * r * SZ); };       // un point tout autour du buste
// Un morceau de tissu posé autour d'un bras : bande de l'angle a0 à a1, de y0 à y1.
const bande = (r0, r1, y0, y1, a0, a1, n = 14) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, true, a0, a1 - a0); g.translate(0, (y0 + y1) / 2, 0); return g; };

/** o : peau, dessous (t-shirt), pantalon, pied, semelle, jambe (épaisseur), haut(outils) habille le buste et les bras, coiffe(outils), et le visage :
 *  forme [largeur, hauteur, profondeur], menton (finesse), oeil, ouvre (facteur), sourcil { w, coul, y }, levre, bouche (épaisseur), nez [largeur, hauteur], avant(x) et peint(x) : dessins sous et sur le visage. */
export function artiste(o) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(o.peau), tissu = toon(o.pantalon), blanc = toon(0xffffff), dessous = toon(o.dessous ?? 0xffffff), locks = [], K = o.jambe ?? 1;

  /* jambes : pantalon ample, baskets */
  const jambes = {};
  for (const s of [-1, 1]) {
    const j = noeud(root, s * .92, 3.0, 0), pied = noeud(j, 0, -2.2, 0);
    pose(j, sausage([V(0, .3, 0), V(s * .04, -.9, .02), V(s * .08, -1.85, .04)], .86 * K, .98 * K, 16, 26), tissu, 'jambe' + s);
    pose(j, sausage([V(s * -.5 * K, -1.62, .82 * K), V(s * .1, -1.72, 1.02 * K), V(s * .7 * K, -1.6, .8 * K)], .035, .035, 12, 6), toon(o.couture ?? 0x5a6072), 0);
    pose(pied, (() => { const g = new THREE.SphereGeometry(1, 36, 22), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * .86, Math.max(-.32, P.getY(i) * .66), P.getZ(i) * 1.42); g.computeVertexNormals(); g.translate(s * .1, -.28, .42); return g; })(), toon(o.pied ?? 0xffffff), 'basket' + s);
    pose(pied, (() => { const g = lathe([[.001, .13], [1, .13], [1.03, 0], [1, -.17], [.001, -.17]].reverse(), 1, 44); g.scale(.92, 1, 1.5); g.translate(s * .1, -.62, .42); return g; })(), toon(o.semelle ?? 0xc9d2e2), 'semelle' + s, .7);
    for (const z of [.95, 1.25]) pose(pied, sausage([V(s * .1 - .3, .2 - (z - .95) * .55, z), V(s * .1, .3 - (z - .95) * .6, z + .03), V(s * .1 + .3, .2 - (z - .95) * .55, z)], .05, .05, 8, 6), toon(o.lacet ?? 0x8d93a3), 0);
    jambes[s] = { j, pied };
  }

  /* buste et bras nus ; haut() les habille */
  const corps = noeud(root, 0, 3.0, 0); pose(corps, lathe(adoucit(PROF), SZ), dessous, 'tshirt', o.trait ?? 1); pose(corps, sausage([V(0, 3.0, 0), V(0, 3.9, .05)], .72, .72, 8, 24), peauM, 'cou');
  if (o.encolure !== false) pose(corps, sausage(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return V(Math.sin(a) * .9, 3.13 - .17 * Math.cos(a), Math.cos(a) * .8 + .05); }), .09, .09, 48, 8), dessous, 'encolure', .45);
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.42, 2.55, 0), el = noeud(sh, 0, -1.2, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    pose(hand, ball(V(0, -.36, 0), .54, 1, 1, .72, 28), peauM, 'main' + s);
    const doigts = noeud(hand, 0, -.62, 0), plies = noeud(hand, 0, -.62, 0), X = [-.33, -.11, .11, .33];
    pose(doigts, merge(X.map(x => sausage([V(x, 0, 0), V(x * 1.08, -.3, .03), V(x * 1.08, -.52, .09)], .155, .14, 10, 12))), peauM, 'main' + s);
    pose(plies, merge(X.map(x => ball(V(x, -.02, .2), .19, .9, 1.05, 1.1, 14))), peauM, 'main' + s);
    const index = noeud(hand, 0, -.62, 0); pose(index, sausage([V(-s * .36, .1, .06), V(-s * .38, -.45, .06), V(-s * .38, -.98, .06)], .2, .17, 12, 14), peauM, 'main' + s);
    const thumb = noeud(hand, -s * .36, -.22, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .26, -.18, .1), V(-s * .4, -.4, .12)], .18, .15, 10, 14), peauM, 'pouce' + s, .7);
    bras[s] = { sh, el, wr, hand, thumb, finger: index, geste(q) { doigts.visible = !q; plies.visible = !!q; index.visible = q === 1; } };
  }
  o.haut({ pose, corps, bras, peauM });

  /* tête : visage peint, nez et oreilles en volume */
  const cou = noeud(corps, 0, 3.55, .05), tete = noeud(cou), RT = 2.12, FT = o.forme ?? [.9, 1.04, .92], fin = o.menton ?? .13, crane = noeud(tete, 0, 1.78, .05), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT);
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - fin * y * y)); } m.geometry.computeVertexNormals(); }
  const [nl, nh] = o.nez ?? [1.35, .8]; pose(crane, ball(V(0, -.27, FT[2] - .05), .13, nl, nh, .8, 20), peauM, 'tete'); // sans trait autour : le dessous du nez est peint
  for (const s of [-1, 1]) pose(crane, ball(V(s * FT[0] * .975, -.1, -.02), .19, .62, 1.1, .8, 18), peauM, 'tete');
  o.coiffe({ pose, crane, tete, corps, RT, FT, locks, peauM });

  const S = { w: .125, coul: '#17100c', y: .2, L: 1, ...o.sourcil }, ouvreK = o.ouvre ?? 1;
  tete.userData.yeux = [0, 1.65, 1.95]; // le milieu des yeux, dans le repère de la tête
  const api = {
    root, corps, body: corps, cou, neck: cou, head: tete, arms: bras, jambes, legs: jambes, locks, crane,
    onBody: (x, y, k = 0) => sur(x, y - .15, k + .2),
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] : nom;
      peau.peint(x => {
        o.avant?.(x);
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .335, ey = -.06; amande(x, ex, ey, s, { ...m.oeil, ouvre: (m.oeil.ouvre ?? 1) * (m.oeil.ouvre > 1 ? 1 : ouvreK) }, cligne, o.oeil);
          sourcil(x, ex, S.y + m.leve[i], s, S, m.sourcils[i] + (S.pente ?? 0));
        }
        const n = nl / 1.35; trace(x, .048, ENCRE, [-.15 * n, -.3], [-.1 * n, -.355], [-.03, -.345], [.03, -.345], [.1 * n, -.355], [.15 * n, -.3]);
        dessineBouche(x, m.bouche, parle, { levre: o.levre, k: o.bouche ?? 1, dents: o.dents, larg: o.largeBouche ?? 1, coin: o.coin ?? true, cy: o.yBouche ?? -.6 }); o.peint?.(x, m);
      });
    },
    // La même demande qu'à la mascotte : face('fier', parle, cligne) ou face({ dort: 1, … }).
    face(e, parle = 0, cligne = 0) { const c = Array.isArray(cligne) ? Math.min(...cligne) : cligne, n = typeof e === 'string' ? e : e.dort ? 'dort' : e.laugh ? 'rire' : e.mouth === 'talk' ? 'parle' : e.mouth === 'shout' ? 'crie' : e.mouth === 'o' ? 'surpris' : e.mouth === 'sad' ? 'triste' : e.mouth === 'flat' ? 'neutre' : 'cool'; api.visage(n === 'dort' && c < .5 ? { ...MINES.surpris, bouche: 'plat', oeil: { ouvre: 1 - c } } : COMME[n] ?? n, parle, n === 'dort' ? 0 : c); },
    // Mêmes angles que la mascotte. bras : [écart, avant, coude, torsion, avant-bras, geste (1 = doigt pointé, 2 = poing), pouce]
    pose(p = {}) {
      const q = p.squash ?? 0; root.position.y = p.y ?? root.position.y; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? [.3, .05, .06, 0, .3]; plieBras(bras[s], s, a); bras[s].geste(a[5] ?? 0); bras[s].thumb.rotation.z = a[6] ?? 0; const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; jambes[s].j.rotation.set(-l[0], 0, s * (l[1] || .04)); jambes[s].pied.rotation.x = l[2] ?? 0; jambes[s].j.position.y = 3.0 + (l[3] ?? 0); }
    },
    sway(t, k = 1) { locks.forEach((l, i) => { const q = k * (l.k ?? 1); l.g.rotation.set(.035 * q * Math.sin(t * 2.6 + (l.a ?? i) * 1.2), 0, .05 * q * Math.sin(t * 2.1 + l.a)); }); },
  };
  api.pose(); api.visage(); root.userData.api = api; return api;
}

/* ---------- les vêtements ---------- */
const double = m => { const d = m.clone(); d.side = THREE.DoubleSide; return d; };
const chaine = (pose, corps, { r = .11, bas = 1.75, large = .62, coul = 0xdfe5ee, k = .22, n = 26 } = {}) => { // des maillons ronds qui suivent le buste
  const c = new THREE.CatmullRomCurve3([V(-.76, 3.25, .5), sur(-large, lerp(bas, 3.2, .62), k), sur(-large * .52, lerp(bas, 3.2, .2), k), sur(0, bas, k), sur(large * .52, lerp(bas, 3.2, .2), k), sur(large, lerp(bas, 3.2, .62), k), V(.76, 3.25, .5)]);
  c.getSpacedPoints(n).forEach((q, i) => { const m = pose(corps, new THREE.TorusGeometry(r, r * .46, 10, 18), toon(coul), 'chaine' + i % 2, .22, true); m.position.copy(q); m.rotation.set(i % 2 ? .5 : -.35, i % 2 ? .75 : -.5, .4); });
};
// Une doudoune matelassée : des bourrelets, avec une couture claire dans chaque creux pour qu'on les voie dans le noir.
const doudoune = ({ coul = 0x2b2f3d, creux = 0x5d657a } = {}) => ({ pose, corps, bras }) => {
  const M = double(toon(coul)), C = toon(creux), Y = [-.42, .22, .9, 1.58, 2.24, 2.86], bosse = y => { const i = Math.max(0, Math.min(Y.length - 2, Y.findIndex(v => v > y) - 1)), u = clamp((y - Y[i]) / (Y[i + 1] - Y[i]), 0, 1); return Math.sqrt(Math.sin(u * Math.PI)); };
  const ouvre = y => .05 + .34 * smoothstep(y, 1.75, 3.0), RV = y => RC(y) + .16 + .2 * bosse(y);
  pose(corps, veste(RV, ouvre, -.42, 3.0, SZ, 90, 84), M, 'doudoune');
  for (const y of Y.slice(1, 5)) pose(corps, sausage(Array.from({ length: 30 }, (_, i) => { const a = lerp(ouvre(y) + .03, TAU - ouvre(y) - .03, i / 29); return autour(a, y, .185); }), .032, .032, 80, 6), C, 0);
  for (const s of [-1, 1]) pose(corps, sausage(Array.from({ length: 14 }, (_, i) => { const y = lerp(-.4, 2.95, i / 13); return autour(s * ouvre(y), y, .2 + .16 * bosse(y)); }), .05, .05, 40, 8), toon(0xaeb6c8), 'zip' + s, .3);
  // le col, remonté derrière la nuque
  for (const [y, r, k] of [[3.02, .34, 1.2], [3.42, .3, 1.16]]) pose(corps, sausage(Array.from({ length: 22 }, (_, i) => { const a = lerp(.52, TAU - .52, i / 21); return V(Math.sin(a) * k, y + .1 * (1 - Math.cos(a)) * .5, Math.cos(a) * k * .9 + .04); }), r, r, 60, 14), M, 'col' + y, .5);
  for (const s of [-1, 1]) {
    const A = bras[s]; [[A.sh, -.08, .8], [A.sh, -.72, .8], [A.el, -.05, .79], [A.el, -.62, .76]].forEach(([p, y, r], i) => pose(p, ball(V(0, y, 0), r, 1, .62, 1, 28), M, 'manche' + s + i, .35));
    for (const [p, y] of [[A.sh, -.4], [A.el, -.34]]) pose(p, new THREE.TorusGeometry(.69, .03, 8, 36).rotateX(Math.PI / 2).translate(0, y, 0), C, 0);
    pose(A.wr, new THREE.CylinderGeometry(.55, .53, .26, 28).translate(0, .02, 0), M, 'poignet' + s, .5);
  }
};
// Un blouson de course fermé : le mot en grand sur la poitrine, des bandes et des écussons sans marque.
const course = (font, texte, { coul = 0x23262f, bandes = 0xffffff, vif = 0xe5232e } = {}) => ({ pose, corps, bras }) => {
  const M = double(toon(coul)), B = toon(bandes), R = toon(vif), J = toon(0xffc62e), k = .17, RV = y => RC(y) + k + (y < .1 ? -.04 : 0);
  pose(corps, veste(RV, () => .02, -.34, 3.0, SZ, 40, 84), M, 'blouson');
  const tour = (y, r, m, p, f = .3) => pose(corps, sausage(Array.from({ length: 41 }, (_, i) => autour(i / 40 * TAU, y, k + .02)), r, r, 100, 8), m, p, f);
  tour(-.22, .13, M, 'ourlet', .5); tour(.62, .075, B, 'bande1'); tour(.42, .05, R, 'bande2');
  // les épaules blanches, comme un empiècement
  for (const s of [-1, 1]) { const P = [], I = [], n = 14, m = 8; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const y = lerp(2.32, 3.0, j / m), a = s * lerp(.52, 2.5, i / n); P.push(...autour(a, y, k + .025).toArray()); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); pose(corps, g, double(B), 'epaule' + s, .4); }
  // le mot, lettre par lettre, posé sur l'arrondi du buste
  { const m = mot(font, texte, { corps: .74, teinte: 'blanc', prof: .05, fin: .9 }), l = 2.9 / m.userData.larg; m.lettres.slice().forEach(c => { const X = c.position.x * l, p = sur(X, 1.18, k + .05), a = Math.atan2(X / (RC(1.5) + k), Math.sqrt(Math.max(.05, 1 - (X / (RC(1.5) + k)) ** 2)) * SZ) ; c.position.copy(p); c.rotation.y = a * .92; c.scale.set(l, 1.12, 1); corps.add(c); c.traverse(q => { if (q.isMesh) q.userData.perso = true; }); }); }
  // la fermeture, au-dessus et en dessous du mot
  for (const [a, b] of [[-.3, .3], [2.05, 2.95]]) pose(corps, sausage([sur(0, a, k + .04), sur(0, (a + b) / 2, k + .04), sur(0, b, k + .04)], .035, .035, 12, 6), toon(0xaeb6c8), 0);
  // un col droit, bordé de blanc
  pose(corps, veste(y => 1.2 - y * .14, () => .2, 0, .62, .92, 10, 60).translate(0, 2.98, .03), M, 'col', .6); pose(corps, sausage(Array.from({ length: 26 }, (_, i) => { const a = lerp(.2, TAU - .2, i / 25); return V(Math.sin(a) * 1.12, 3.61, Math.cos(a) * 1.12 * .92 + .03); }), .05, .05, 60, 8), B, 'bordcol', .3);
  const ecusson = (p, x, y, z, ry, w, h, m, m2) => { const e = pose(p, rbox(w, h, .07, .05), m, undefined, .3); e.position.set(x, y, z); e.rotation.y = ry; const f = pose(p, rbox(w * .6, h * .3, .08, .03), m2, 0); f.position.copy(e.position).add(V(Math.sin(ry) * .02, 0, Math.cos(ry) * .02)); f.rotation.y = ry; };
  { const p = sur(-.95, 2.12, k + .05), q = sur(.98, 2.12, k + .05); ecusson(corps, p.x, p.y, p.z, -.62, .5, .3, R, B); ecusson(corps, q.x, q.y, q.z, .62, .5, .3, J, toon(0x23262f)); }
  for (const s of [-1, 1]) {
    const A = bras[s], S0 = s > 0 ? 0 : Math.PI, c = s * Math.PI / 2; pose(A.sh, sausage([V(0, 0, 0), V(0, -1.2, 0)], .68, .69, 12, 26), M, 'manche' + s); pose(A.el, sausage([V(0, 0, 0), V(0, -.78, 0)], .69, .69, 8, 26), M, 'manche' + s);
    pose(A.sh, bande(.705, .695, -1.18, .12, c - .42, c + .42), double(B), 'bandeb' + s, .3); pose(A.el, bande(.705, .705, -.78, .02, c - .42, c + .42), double(B), 'bandeb' + s, .3);
    pose(A.sh, bande(.715, .705, -.95, -.55, c - .3, c + .3), double(s > 0 ? R : J), 0);
    pose(A.wr, new THREE.CylinderGeometry(.56, .54, .3, 28), M, 'poignet' + s, .5); pose(A.wr, new THREE.TorusGeometry(.56, .045, 8, 36).rotateX(Math.PI / 2).translate(0, .1, 0), R, 0);
  }
  chaine(pose, corps, { r: .128, bas: 2.16, large: .66, k: k + .09, n: 25, coul: 0xcdd5e2 });
};
// Un blouson de cuir ouvert, à grands revers, sur un t-shirt blanc.
const cuir = ({ coul = 0x262831, revers = 0x343743, zip = 0xd3dae6 } = {}) => ({ pose, corps, bras }) => {
  const M = double(toon(coul)), Rv = double(toon(revers)), Z = toon(zip), ouvre = y => .3 + .24 * clamp(y / 3, 0, 1), k = .16, RV = y => RC(y) + k + (y < .1 ? -.05 : 0);
  pose(corps, veste(RV, ouvre, -.32, 3.0, SZ), M, 'cuir');
  const bord = (s, y, e = .19, d = 0) => { const a = ouvre(y) + d, r = RC(y) + e; return V(s * Math.sin(a) * r, y, Math.cos(a) * r * SZ); };
  for (const s of [-1, 1]) {
    pose(corps, sausage(Array.from({ length: 12 }, (_, i) => bord(s, -.28 + i / 11 * 3.1)), .055, .055, 40, 8), Z, 'zip' + s, .25);
    // le revers : large, pointu en haut, avec son bouton
    const P = [], I = [], n = 18; for (let i = 0; i <= n; i++) { const u = i / n, y = .95 + 2.05 * u, L = .04 + .62 * Math.sin(Math.min(1, u * 1.35) * Math.PI * .5) * (u > .74 ? 1 - (u - .74) * 2.6 : 1); for (const d of [0, .5, 1]) P.push(...bord(s, y, .25 + .03 * Math.sin(d * Math.PI), d * L).toArray()); } for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) { const a = i * 3 + q; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); pose(corps, g, Rv, 'revers' + s, .5); pose(corps, ball(bord(s, 2.42, .32, .42), .075, 1, 1, .6, 12), Z, 'bouton' + s, .25);
    // une poche zippée, en biais
    pose(corps, sausage([bord(s, 1.25, .2, .62), bord(s, .72, .2, .42)], .05, .05, 10, 8), Z, 'poche' + s, .25);
    const A = bras[s]; pose(A.sh, sausage([V(0, 0, 0), V(0, -1.2, 0)], .65, .66, 12, 26), M, 'manche' + s); pose(A.el, sausage([V(0, 0, 0), V(0, -.8, 0)], .66, .64, 8, 26), M, 'manche' + s); pose(A.wr, new THREE.CylinderGeometry(.54, .52, .3, 28), Rv, 'poignet' + s, .5);
    pose(A.el, sausage([V(s * .3, -.95, .5), V(s * .34, -.6, .58), V(s * .34, -.3, .58)], .04, .04, 10, 6), Z, 0);
    pose(corps, sausage([V(s * .95, 3.12, -.55), V(s * 1.0, 3.2, .25), V(s * .55, 2.92, 1.0)], .19, .15, 20, 10), Rv, 'col' + s, .5);
  }
  pose(corps, sausage([V(-.95, 3.12, -.55), V(0, 3.2, -1.02), V(.95, 3.12, -.55)], .19, .19, 20, 10), Rv, 'colb', .5);
};

/* ---------- Don Toliver ---------- */
// D'après ses photos de 2026 et la vidéo de 2017 : grand front rond, vanilles noires ramenées en arrière qui tombent aux épaules, grandes lunettes d'aviateur à verres clairs, moustache fine, petit bouc.
function aviateur(pose, crane) {
  const mon = toon(0x1c2438), Zf = x => 1.045 - .46 * x * x, bordure = [[.085, .1], [.2, .165], [.42, .185], [.62, .15], [.7, .02], [.665, -.17], [.54, -.33], [.36, -.375], [.19, -.29], [.1, -.1]];
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3(bordure.map(([a, b]) => V(s * a, b, Zf(a))), true), pts = c.getPoints(64); pose(crane, new THREE.TubeGeometry(c, 90, .04, 10, true), mon, 'monture', .42).castShadow = false;
    const f = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, p.y))), g = new THREE.ShapeGeometry(f), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Zf(P.getX(i)) - .01); g.computeVertexNormals();
    const v = pose(crane, g, new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .03, depthWrite: false, side: THREE.DoubleSide }), 0); v.castShadow = v.receiveShadow = false;
    for (const [d, w] of [[0, .085], [.15, .035]]) { const q = new THREE.BufferGeometry(), X = u => s < 0 ? -u : u, a = [.2 + d, -.24], b = [.44 + d, .15], P2 = [[a[0], a[1]], [a[0] + w, a[1]], [b[0] + w, b[1]], [b[0], b[1]]].map(([u, y]) => { const x = X(s < 0 ? .78 - u - .0 : u); return [x, y, Zf(x) + .004]; }); q.setAttribute('position', new THREE.Float32BufferAttribute([...P2[0], ...P2[1], ...P2[2], ...P2[0], ...P2[2], ...P2[3]], 3)); q.computeVertexNormals(); const e = pose(crane, q, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide }), 0); e.castShadow = e.receiveShadow = false; }
    pose(crane, sausage([V(s * .69, .06, Zf(.69)), V(s * .86, .06, .62), V(s * .945, .02, .08)], .042, .034, 14, 8), mon, 'monture', .42).castShadow = false;
  }
  pose(crane, sausage([V(-.24, .165, Zf(.24)), V(0, .185, Zf(0) + .01), V(.24, .165, Zf(.24))], .036, .036, 14, 8), mon, 'monture', .42).castShadow = false;
  pose(crane, sausage([V(-.1, .01, Zf(.1)), V(0, .05, Zf(0) + .02), V(.1, .01, Zf(.1))], .034, .034, 12, 8), mon, 'monture', .42).castShadow = false;
}
const vanilles = ({ pose, crane, tete, RT, FT, locks }) => {
  const M = toon(0xffffff).clone(), coul = [0x17110f, 0x3a2c25]; M.vertexColors = true; tete.userData.cheveux = M;
  const C = V(0, .14, -.115), R = V(.955, .98, .965), sur = (X, a, l = 1) => { const q = Math.sqrt(1 - X * X); return V(X * R.x * l, C.y + Math.sin(a) * q * R.y * l, C.z + Math.cos(a) * q * R.z * l); };
  pose(crane, ball(C, 1, R.x, R.y, R.z, 52), toon(0x1a1413), 'crane', .5);
  // sur le dessus : les raies partent de la lisière du front et filent vers la nuque
  const n = 9; for (let i = 0; i < n; i++) {
    const X = (i / (n - 1) * 2 - 1) * .87; let a0 = 0; while (a0 < 1.5) { const p = sur(X, a0); if ((p.x / FT[0]) ** 2 + (p.y / FT[1]) ** 2 + (p.z / FT[2]) ** 2 > 1.012) break; a0 += .01; }
    const pts = Array.from({ length: 16 }, (_, k) => { const u = k / 15; return sur(X * (1 + .05 * u), a0 - .03 + (3.28 - a0) * u, lerp(.955, 1.035, smoothstep(u, 0, .1))); });
    pose(crane, tube(pts, u => .112 * (.62 + .38 * smoothstep(u, 0, .08)), { seg: 60, torse: 9, coul, de: 0, a: .35 }), M, 'raie' + i, .3);
  }
  // autour : elles sortent de derrière les oreilles, prennent du volume et tombent jusqu'aux épaules, bouts ronds
  const meche = (a, y0, L, r, dehors, ecart, i) => {
    const R0 = RT * .93, h = Math.sqrt(Math.max(.05, 1 - (y0 / 1.02) ** 2)), o = V(Math.sin(a) * (R0 * h + dehors), 1.78 + y0 * RT, Math.cos(a) * (R0 * h + dehors) - .2), g = noeud(tete, o.x, o.y, o.z), d = V(Math.sin(a), 0, Math.cos(a)), q = (k, y) => d.clone().multiplyScalar(k).setY(y);
    pose(g, tube([q(-.2, .55), q(0, 0), q(ecart * .75, -L * .3), q(ecart, -L * .65), q(ecart * .82, -L)], u => r * (.8 + .2 * smoothstep(u, 0, .15)) * (u < .93 ? 1 - .2 * smoothstep(u, .6, .93) : .8 * Math.sqrt(Math.max(.002, 1 - ((u - .93) / .07) ** 2))), { seg: 54, torse: 1.4 + L * 1.5, coul, de: .15, a: 1 }), M, 'vanille' + i, .32); locks.push({ g, a, L });
  };
  let i = 0; const h = k => .5 + .5 * Math.sin(k * 7.3 + 1);
  for (let k = 0; k < 12; k++) meche(1.62 + (TAU - 3.24) * k / 11, .02, 2.75 + .5 * h(k), .225, .02, .3 + .16 * h(k + 3), i++);      // dessous, tout autour
  for (let k = 0; k < 10; k++) meche(1.42 + (TAU - 2.84) * k / 9, .34, 2.95 + .6 * h(k + 5), .23, .12, .5 + .2 * h(k + 1), i++);      // dessus, plus gonflé sur les côtés
  for (const s of [-1, 1]) { meche(s * 1.26, .2, 3.15, .21, .1, .34, i++); meche(s * 1.1, .02, 2.7, .19, .1, .2, i++); }                 // devant les épaules
};
export const donToliver = (font, annee = 2026) => artiste({
  peau: 0x84543a, forme: [.9, 1.05, .92], menton: .1, nez: [1.72, .86], levre: '#8f4c46', bouche: 1.1, largeBouche: .92, ouvre: 1, dessous: 0xffffff, trait: .35,
  sourcil: { w: .105, coul: '#150e0b', y: .3, L: .98 }, oeil: { iris: ['#2c160b', '#6b3b20'], L: .262, H: 1.02, trait: .07, ri: 1.05 },
  pantalon: annee < 2020 ? 0x2a3040 : 0x20232d, pied: 0xffffff, semelle: 0xd5dcea, couture: 0x59627a,
  haut: annee < 2020 ? doudoune() : course(font, 'OCTANE'),
  peint(x) { // moustache fine en deux ailes, mouche sous la lèvre, petit bouc
    x.fillStyle = '#1c110c'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .025, -.452); x.quadraticCurveTo(s * .16, -.425, s * .3, -.53); x.quadraticCurveTo(s * .15, -.485, s * .025, -.5); x.closePath(); x.fill(); }
    x.beginPath(); x.ellipse(0, -.775, .03, .035, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-.13, -.85); x.quadraticCurveTo(0, -.815, .13, -.85); x.quadraticCurveTo(.1, -.965, 0, -.975); x.quadraticCurveTo(-.1, -.965, -.13, -.85); x.fill();
  },
  coiffe(c) { vanilles(c); aviateur(c.pose, c.crane); },
});

/* ---------- SAINT KID ---------- */
// D'après ses vidéos : visage fin, gros sourcils bruns, anneau à la narine, grains de beauté, très longs cheveux bruns ondulés séparés au milieu, écouteurs à fil blancs.
const ondules = ({ pose, crane, tete, RT, locks }) => {
  const M = toon(0xffffff).clone(); M.vertexColors = true; M.side = THREE.DoubleSide; const C = [0x1d120d, 0x4c3022], C2 = [0x24170f, 0x64422d], Y0 = 1.98; let i = 0;
  pose(crane, ball(V(0, .15, -.13), 1.0, .93, 1.0, .95, 52), toon(0x1d120d), 'cuir', .5);
  // Une mèche d'un seul tenant : elle part de la raie, suit le crâne, puis ondule en tombant ; elle tourne autour du sommet du crâne quand la tête bouge.
  // a0 : angle de la racine ; a : où elle tombe ; th0, th1 : distance au sommet ; L : longueur ; r : largeur ; ph : où commence l'onde
  const meche = ({ a, a0 = a, th0 = .06, th1 = 1.4, L, r = .34, dehors = 0, ecart = .16, onde = .24, ph = 0, clair }) => {
    const RX = RT * .99 + dehors, RY = RT * 1.05 + dehors, P = u => { const th = lerp(th0, th1, u), b = lerp(a0, a, Math.min(1, u * 1.2)); return V(Math.sin(th) * Math.sin(b) * RX * .96, Math.cos(th) * RY, Math.sin(th) * Math.cos(b) * RX * .96); };
    const arc = Array.from({ length: 8 }, (_, k) => P(k / 8)), o = P(1), d = V(Math.sin(a), 0, Math.cos(a)), cote = V(Math.cos(a), 0, -Math.sin(a)), dos = Math.max(0, -Math.cos(a)) * .35, N = 17;
    const bas = Array.from({ length: N }, (_, k) => { const u = k / (N - 1), w = onde * smoothstep(u, .02, .3) * (1 - .35 * smoothstep(u, .8, 1)), f = u * L * 2.35 + ph; return o.clone().addScaledVector(d, (ecart + dos) * Math.sin(Math.min(1, u * 1.35) * Math.PI / 2) + w * .5 * Math.cos(f)).addScaledVector(cote, w * Math.sin(f)).setY(o.y - L * u); });
    const g = noeud(tete, 0, Y0, -.1), part = RT * (th1 - th0) / (RT * (th1 - th0) + L * 1.1);
    pose(g, tube([...arc, ...bas], u => r * lerp(.55, 1, smoothstep(u, 0, part * .7)) * (u < .74 ? 1 : Math.sqrt(Math.max(.003, 1 - ((u - .74) / .26) ** 2))), { seg: 84, plat: .6, coul: clair ? C2 : C, de: 0, a: 1 }), M, 'onde' + i++, .3); locks.push({ g, a, L, k: .55 });
  };
  const h = k => .5 + .5 * Math.sin(k * 5.7 + 2), W = a => a * 2.6; // l'onde glisse d'une mèche à l'autre : les cheveux ondulent ensemble
  for (let k = 0; k < 13; k++) { const a = 1.2 + (TAU - 2.4) * k / 12; meche({ a, th0: .3, L: 3.9 + .6 * h(k), r: .4, ph: W(a), ecart: .18, onde: .2 }); }                                             // dessous
  for (let k = 0; k < 11; k++) { const a = 1.24 + (TAU - 2.48) * k / 10; meche({ a, th0: .1, L: 3.5 + .8 * h(k + 4), r: .42, dehors: .16, ecart: .42, ph: W(a) + .8, clair: k % 3 === 1, onde: .25 }); }  // dessus, gonflé
  for (const s of [-1, 1]) { // devant : elles partent de la raie, encadrent le visage et tombent sur la poitrine
    meche({ a: s * .97, a0: s * .12, th0: .36, th1: 1.36, L: 3.5, r: .3, dehors: .05, ecart: .2, ph: 1.2 * s, onde: .24 });
    meche({ a: s * 1.1, a0: s * .16, th0: .22, th1: 1.38, L: 4.4, r: .36, dehors: .18, ecart: .4, ph: 1.2 * s + 1, clair: true, onde: .28 });
    meche({ a: s * 1.3, a0: s * .3, th0: .12, th1: 1.4, L: 3.9, r: .38, dehors: .26, ecart: .52, ph: 1.2 * s + 2, onde: .28 });
  }
};
export const saintKid = () => artiste({
  peau: 0xeebf9b, forme: [.86, 1.08, .9], menton: .07, nez: [.98, .92], levre: '#c08672', bouche: .8, largeBouche: .8, coin: false, yBouche: -.62, dessous: 0xffffff,
  sourcil: { w: .15, coul: '#21130c', y: .19, L: 1.02, pente: .1 }, oeil: { iris: ['#3a2012', '#7a4a26'], L: .215, H: .86, trait: .06, ri: .92 }, ouvre: 1.1,
  pantalon: 0x3a5486, couture: 0x6f8bc0, jambe: .86, pied: 0x2a2c36, semelle: 0xe8ecf4, lacet: 0xe8ecf4, haut: cuir(),
  avant(x) { // l'ombre des joues creusées, l'arête du nez, la barbe naissante
    x.fillStyle = '#dba682'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .88, -.2); x.quadraticCurveTo(s * .56, -.4, s * .5, -.72); x.quadraticCurveTo(s * .7, -.66, s * .9, -.4); x.closePath(); x.fill(); }
    x.beginPath(); x.moveTo(-.1, .12); x.quadraticCurveTo(-.05, -.1, -.13, -.28); x.lineTo(-.045, -.3); x.quadraticCurveTo(-.015, -.1, -.03, .1); x.closePath(); x.fill();
    x.fillStyle = 'rgba(74,44,28,.3)'; x.beginPath(); x.moveTo(-.27, -.6); x.quadraticCurveTo(-.17, -.46, 0, -.475); x.quadraticCurveTo(.17, -.46, .27, -.6); x.quadraticCurveTo(.12, -.545, 0, -.55); x.quadraticCurveTo(-.12, -.545, -.27, -.6); x.fill();
    x.beginPath(); x.moveTo(-.17, -.86); x.quadraticCurveTo(0, -.8, .17, -.86); x.quadraticCurveTo(.19, -1.0, 0, -1.05); x.quadraticCurveTo(-.19, -1.0, -.17, -.86); x.fill(); x.beginPath(); x.ellipse(0, -.755, .035, .04, 0, 0, TAU); x.fill();
  },
  peint(x) { x.fillStyle = '#6d3f27'; for (const [a, b, r] of [[.47, -.33, .02], [.4, -.5, .017], [-.46, -.36, .018]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } },
  coiffe(c) {
    ondules(c); const { pose, crane, corps } = c, argent = toon(0xdfe5ee), blanc = toon(0xffffff);
    const an = pose(crane, new THREE.TorusGeometry(.045, .014, 8, 24), argent, 'anneau', .1); an.position.set(.115, -.36, .925); an.rotation.set(.1, .75, 0);
    // les écouteurs à fil : ils sortent des cheveux, se rejoignent sur la poitrine et filent dans la poche
    for (const s of [-1, 1]) pose(corps, sausage([V(s * 1.42, 4.1, 1.42), V(s * 1.36, 3.4, 1.9), V(s * 1.02, 2.55, 2.04), V(s * .42, 1.75, 1.92), V(.08, 1.2, 1.9)], .055, .055, 50, 8), blanc, 'fil', .22);
    pose(corps, rbox(.15, .32, .13, .05), blanc, 'fil', .22).position.set(.08, 1.2, 1.92); pose(corps, sausage([V(.08, 1.08, 1.92), V(.18, .6, 1.96), V(.55, .28, 1.86), V(1.02, .42, 1.54)], .055, .055, 30, 8), blanc, 'fil', .22);
    // un pendentif
    pose(corps, sausage([V(-.66, 3.22, .55), sur(-.42, 2.55, .06), sur(0, 1.98, .07), sur(.42, 2.55, .06), V(.66, 3.22, .55)], .035, .035, 40, 6), toon(0xaab3c4), 0); pose(corps, ball(sur(0, 1.88, .1), .14, .8, 1.2, .5, 16), argent, 'pendentif', .3);
  },
});

/* ---------- Joe Budden ---------- */
// D'après la vidéo de 2017 : casquette marine « NYC » (sans logo d'équipe), barbe pleine, t-shirt blanc, sac à dos noir.
export const joeBudden = font => artiste({
  peau: 0x9a6442, forme: [.92, 1.03, .92], menton: .06, nez: [1.55, .86], levre: '#8f4f45', bouche: 1.05, dessous: 0xffffff,
  sourcil: { w: .13, coul: '#17100c', y: .165 }, pantalon: 0x3b5688, couture: 0x6f8bc0, pied: 0xffffff, semelle: 0xd5dcea,
  avant(x) { // la barbe : des tempes au menton, autour de la bouche
    x.fillStyle = '#1b120d'; x.beginPath(); x.moveTo(-1.0, .12); x.lineTo(-.8, .1); x.bezierCurveTo(-.76, -.25, -.62, -.42, -.42, -.44); x.bezierCurveTo(-.28, -.42, -.18, -.4, 0, -.425); x.bezierCurveTo(.18, -.4, .28, -.42, .42, -.44); x.bezierCurveTo(.62, -.42, .76, -.25, .8, .1); x.lineTo(1.0, .12); x.lineTo(1.0, -1.1); x.lineTo(-1.0, -1.1); x.closePath(); x.fill();
    x.fillStyle = '#9a6442'; x.beginPath(); x.ellipse(0, -.63, .29, .115, 0, 0, TAU); x.fill();
  },
  haut({ pose, corps, bras, peauM }) {
    const B = toon(0xffffff), O2 = toon(0xe3e8f2), N = toon(0x262932), N2 = toon(0x3a3e4b), Z = toon(0xaeb6c8);
    for (const s of [-1, 1]) {
      const A = bras[s]; pose(A.sh, sausage([V(0, .02, 0), V(0, -.72, 0)], .7, .76, 12, 26), B, 'manche' + s); pose(A.sh, new THREE.CylinderGeometry(.79, .8, .16, 28).translate(0, -.9, 0), O2, 'ourlet' + s, .5); pose(A.sh, sausage([V(0, -.7, 0), V(0, -1.2, 0)], .5, .48, 10, 24), peauM, 'avantbras' + s); pose(A.el, sausage([V(0, 0, 0), V(0, -.95, 0)], .48, .44, 10, 24), peauM, 'avantbras' + s);
      // les bretelles du sac
      pose(corps, sausage([V(s * 1.02, 3.0, -.5), V(s * 1.04, 3.08, .1), autour(s * .72, 2.4, .06), autour(s * .86, 1.5, .07), autour(s * 1.25, .8, .07), autour(s * 1.7, .55, .05)], .2, .2, 44, 10, .45), N, 'bretelle' + s, .6); pose(corps, rbox(.36, .2, .12, .04), Z, 'boucle' + s, .3).position.copy(autour(s * .84, 1.62, .15));
    }
    const sac = pose(corps, rbox(2.5, 2.9, 1.15, .45), N, 'sac'); sac.position.set(0, 1.45, -1.75); const po = pose(corps, rbox(1.8, 1.2, .4, .2), N2, 'pochesac', .6); po.position.set(0, .85, -2.35);
  },
  coiffe({ pose, crane, FT }) {
    const M = toon(0x1f2f5c), F = toon(0x16224a), g = noeud(crane, 0, .3, -.03); g.rotation.x = -.13; const r = .985, H = .84;
    pose(crane, ball(V(0, .05, -.13), 1.0, .945, .9, .93, 40), toon(0x1b120d), 'cheveux', .6);
    const cal = new THREE.SphereGeometry(1, 60, 26, 0, TAU, 0, Math.PI / 2), P = cal.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i), k = 1 + .05 * Math.sin(Math.min(1, y * 1.15) * Math.PI); P.setXYZ(i, P.getX(i) * r * k, y ** .84 * H * (1 + .06 * Math.max(0, z)), z * r * k); } cal.computeVertexNormals(); pose(g, cal, M, 'calotte'); pose(g, new THREE.CylinderGeometry(r, r * .99, .2, 60, 1, true).translate(0, -.1, 0), double(M), 'calotte');
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; pose(g, sausage(Array.from({ length: 12 }, (_, j) => { const q = j / 11 * Math.PI / 2, y = Math.cos(q), k = 1 + .05 * Math.sin(Math.min(1, y * 1.15) * Math.PI), d = Math.sin(q) * r * k * 1.004, z = Math.cos(a) * Math.sin(q); return V(Math.sin(a) * d, y ** .84 * H * (1 + .06 * Math.max(0, z)) * 1.004, Math.cos(a) * d); }), .012, .012, 20, 6), F, 0); }
    pose(g, ball(V(0, H, 0), .08, 1, .6, 1, 14), F, 'bouton', .4);
    // la visière, devant, un peu courbée
    const s = new THREE.Shape(), L = r * .86, D = r * .72; s.moveTo(-L, 0); s.bezierCurveTo(-L * 1.02, D * .8, -L * .6, D * 1.12, 0, D * 1.15); s.bezierCurveTo(L * .6, D * 1.12, L * 1.02, D * .8, L, 0); s.quadraticCurveTo(0, r * .52, -L, 0);
    const v = new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 26 }); v.rotateX(Math.PI / 2); v.translate(0, .05, r * .5); const Q = v.attributes.position; for (let i = 0; i < Q.count; i++) Q.setY(i, Q.getY(i) - .2 * (Q.getX(i) / L) ** 2 - .04 * Math.max(0, Q.getZ(i) - r)); v.computeVertexNormals(); pose(g, v, F, 'visiere', .9);
    const toile = (X, h) => { const y = (h / H) ** (1 / .84), q = Math.sqrt(1 - y * y), k = 1 + .05 * Math.sin(Math.min(1, y * 1.15) * Math.PI), f = X / (q * r * k), z = q * Math.sqrt(1 - f * f); return V(X, y ** .84 * H * (1 + .06 * z), z * r * k); };
    const m = mot(font, 'NYC', { corps: .37, teinte: 'blanc', prof: .05, fin: .6 }); m.lettres.forEach(l => { const X = l.position.x, p = toile(X, .15), u = toile(X, .45).sub(toile(X, .15)).normalize(), d = toile(X + .05, .3).sub(toile(X - .05, .3)).normalize(), n = d.clone().cross(u).normalize(); l.position.copy(p).addScaledVector(n, .05); l.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, n.clone().cross(d), n)); }); m.traverse(q => { if (q.isMesh) q.userData.perso = true; }); g.add(m);
  },
});
// Son café glacé, à mettre dans une main : gobelet clair, glaçons, paille verte.
export function cafeGlace() {
  const g = new THREE.Group(), pose = atelier(); pose(g, new THREE.CylinderGeometry(.42, .32, 1.15, 28), toon(0xb9794a), 'cafe', .6); pose(g, new THREE.CylinderGeometry(.45, .42, .3, 28).translate(0, .68, 0), toon(0xe9f3ff), 'haut', .5); pose(g, new THREE.CylinderGeometry(.48, .48, .1, 28).translate(0, .87, 0), toon(0xffffff), 'couvercle', .5);
  pose(g, sausage([V(.05, .8, 0), V(.14, 1.55, 0)], .055, .055, 8, 8), toon(0x22b573), 'paille', .35); for (const [x, y, a] of [[-.14, .3, .3], [.13, .12, -.4], [-.05, -.12, .7]]) { const c = pose(g, rbox(.26, .26, .1, .05), toon(0xe9f3ff), 0); c.position.set(x, y, .34); c.rotation.set(-.08, 0, a); } return g;
}
// Travis Scott vient du fichier d'à côté : on lui donne la même façon de parler qu'aux autres.
export const travis = () => { const p = travisScott(), A = { neutre: 'sur', triste: 'fatigue', crie: 'surpris', dort: 'fatigue' }; Object.assign(p, { body: p.corps, neck: p.cou, legs: p.jambes, face(e, parle = 0, cligne = 0) { const n = COMME[e] ?? e; p.visage(A[n] ?? n, parle, Array.isArray(cligne) ? Math.min(...cligne) : cligne); } }); p.root.userData.api = p; return p; };
export { plat };
