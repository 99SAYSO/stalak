// Le personnage inspiré de fflex (rappeur, @fflexk), pour son reel : longues locks blond miel aux racines brunes, yeux bruns en amande, plissés, visage sans barbe ni moustache ni bonnet (demandes du 27/12), veste noire zippée.
// Aucun logo de marque : sa veste porte « FF », les deux F de son nom.
// Il se pose comme la mascotte (pose(p), visage(nom, parle, cligne), sway(t)). Pieds à y = 0, regard vers +z, environ 11,4 de haut.
import * as THREE from 'three';
import { V, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste } from './personnages.js';
import { mot } from './objets.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14';
export const TEINTE_FFLEX = { peau: 0xd69a6c, noir: 0x2a2c36, noirF: 0x1d1f28, gris: 0x8d93a3, miel: 0xd99a45, mielC: 0xeab565, racine: 0x4a2a16, blanc: 0xffffff };
const T = TEINTE_FFLEX;
// oeil : voir oeilAmande(). sourcils : pente (positif = fâché), leve : hauteur en plus.
const MINES = {
  cool: { oeil: { ouvre: .68, px: .08 }, sourcils: [.14, .02], leve: [0, .05], bouche: 'sourire' },
  parle: { oeil: { ouvre: .78, px: .05 }, sourcils: [.05, .02], leve: [.02, .05], bouche: 'parle' },
  chante: { oeil: { ouvre: 0 }, sourcils: [-.22, -.22], leve: [.03, .03], bouche: 'chante' },
  sur: { oeil: { ouvre: .6 }, sourcils: [.22, .22], leve: [-.02, -.02], bouche: 'sourire' },
  surpris: { oeil: { ouvre: 1.2, rp: .86 }, sourcils: [-.12, -.12], leve: [.1, .1], bouche: 'o' },
  fatigue: { oeil: { ouvre: .5, py: -.2 }, sourcils: [-.2, -.2], leve: [0, 0], bouche: 'plat' },
  rire: { oeil: { ouvre: .62, bas: .4 }, sourcils: [-.1, -.1], leve: [.05, .05], bouche: 'rire' },
};
// Un œil en amande, étiré et plissé : coin de dehors relevé, paupière du haut épaisse, iris brun coupé par les paupières.
// ouvre : hauteur (1 = normal, 0 = fermé). bas : la joue remonte (sourire des yeux). px, py : regard.
function oeilAmande(x, cx, cy, s, { ouvre = 1, bas = 0, px = 0, py = 0, rp = 1 } = {}, cligne = 0) {
  const L = .245, o = ouvre * (1 - cligne), P = (u, v) => [cx + s * u * L, cy + v];
  if (o < .15) { x.lineWidth = .085; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(...P(-.95, .02)); x.quadraticCurveTo(...P(0, -.17), ...P(1, .05)); x.stroke(); return; }
  const H = .185 * o, B = .13 * o * (1 - bas * 1.3), dedans = P(-1, -.035), dehors = P(1, .015); // u = -1 : côté du nez
  const haut = () => x.bezierCurveTo(...P(-.6, H * 1.25), ...P(.6, H * 1.2), ...dehors), sous = () => x.bezierCurveTo(...P(.55, -B * 1.15), ...P(-.45, -B * 1.25), ...dedans);
  const forme = () => { x.beginPath(); x.moveTo(...dedans); haut(); sous(); x.closePath(); };
  x.save(); forme(); x.fillStyle = '#fff'; x.fill(); x.clip();
  const ix = cx + px * L, iy = cy + .02 + py * .2, R = .155 * rp, rond = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
  rond(ix, iy, R, ENCRE); rond(ix, iy, R * .83, '#4a2814'); rond(ix, iy - R * .32, R * .5, '#7a4422'); rond(ix, iy, R * .48, ENCRE); rond(ix + R * .36, iy + R * .3, R * .24, '#fff');
  x.restore(); x.strokeStyle = ENCRE; x.lineWidth = .034; forme(); x.stroke();
  x.lineWidth = .088; x.beginPath(); x.moveTo(...dedans); haut(); x.stroke();
}
// Une lock : un boudin avec de petits bourrelets, comme des cheveux roulés. de, a : où elle commence et finit sur la mèche entière (0 = racine brune, 1 = pointe claire).
const RACINE = new THREE.Color(T.racine), MIEL = new THREE.Color(T.miel), CLAIR = new THREE.Color(T.mielC);
function lock(pts, r0, r1, seg, de, a, clair) {
  const g = sausage(pts, r0, r1, seg, 12), P = g.attributes.position, N = g.attributes.normal, rangs = P.count / 13, C = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let j = 0; j < rangs; j++) { const k = .13 * Math.sin(j * 1.25) * r0, u = de + (a - de) * j / (rangs - 1); c.copy(RACINE).lerp(clair ? CLAIR : MIEL, THREE.MathUtils.smoothstep(u, .1, .5)); if (!clair) c.lerp(CLAIR, .5 * THREE.MathUtils.smoothstep(u, .7, 1)); for (let i = 0; i <= 12; i++) { const q = j * 13 + i; P.setXYZ(q, P.getX(q) + N.getX(q) * k, P.getY(q) + N.getY(q) * k, P.getZ(q) + N.getZ(q) * k); c.toArray(C, q * 3); } }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}

export function fflex(font, { ouverte = true } = {}) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(T.peau), noir = toon(T.noir), noirF = toon(T.noirF), gris = toon(T.gris), blanc = toon(T.blanc), double = noir.clone(); double.side = THREE.DoubleSide;

  /* jambes : baggy noir, baskets */
  const jambes = {};
  for (const s of [-1, 1]) {
    const j = noeud(root, s * .92, 3.0, 0), pied = noeud(j, 0, -2.2, 0);
    pose(j, merge([sausage([V(0, .3, 0), V(s * .04, -.9, .02), V(s * .08, -1.85, .04)], .86, .98, 16, 26)]), noirF, 'jambe' + s);
    pose(j, sausage([V(s * -.5, -1.62, .8), V(s * .1, -1.72, 1.0), V(s * .7, -1.6, .78)], .035, .035, 12, 6), gris, 0);
    pose(pied, (() => { const g = new THREE.SphereGeometry(1, 36, 22), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * .86, Math.max(-.32, P.getY(i) * .66), P.getZ(i) * 1.42); g.computeVertexNormals(); g.translate(s * .1, -.28, .42); return g; })(), blanc, 'basket' + s);
    pose(pied, (() => { const g = lathe([[.001, .13], [1, .13], [1.03, 0], [1, -.17], [.001, -.17]].reverse(), 1, 44); g.scale(.92, 1, 1.5); g.translate(s * .1, -.62, .42); return g; })(), gris, 'semelle' + s, .7);
    for (const z of [.95, 1.25]) pose(pied, sausage([V(s * .1 - .3, .2 - (z - .95) * .55, z), V(s * .1, .3 - (z - .95) * .6, z + .03), V(s * .1 + .3, .2 - (z - .95) * .55, z)], .05, .05, 8, 6), noirF, 0);
    jambes[s] = { j, pied };
  }

  /* buste : t-shirt blanc, veste zippée à col montant */
  const corps = noeud(root, 0, 3.0, 0), prof = [[.02, -.35], [1.55, -.3], [1.82, .2], [1.86, 1.0], [1.78, 1.9], [1.56, 2.6], [1.1, 3.1], [.7, 3.35], [.02, 3.45]], SZ = .8, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), blanc, 'tshirt');
  const ouvre = y => ouverte ? .3 + .1 * Math.sin(Math.max(0, y) / 3 * Math.PI) : .035, RV = y => R(y) + .16 + (y < .1 ? -.05 : 0);
  pose(corps, veste(RV, ouvre, -.3, 3.0, SZ), double, 'veste');
  const bord = (s, y, k = .19) => { const a = ouvre(y), r = R(y) + k; return V(s * Math.sin(a) * r, y, Math.cos(a) * r * SZ); };
  for (const s of [-1, 1]) pose(corps, sausage(Array.from({ length: 12 }, (_, i) => bord(s, -.24 + i / 11 * 3.1)), .06, .06, 40, 8), gris, 'zip' + s, .45);
  { const z = pose(corps, rbox(.13, .4, .08, .04), gris, 'tirette', .5, true); z.position.copy(bord(1, 1.5, .3)); }
  // poche de poitrine, sur sa droite
  pose(corps, sausage([sur(-.98, 2.25, .2), sur(-1.02, 1.85, .2), sur(-1.04, 1.4, .2)], .05, .05, 14, 8), gris, 'poche', .4);
  { const m = mot(font, 'FF', { corps: .42, teinte: 'blanc', prof: .04, fin: .4 }); m.position.copy(sur(1.0, 2.0, .2)); m.rotation.y = .5; corps.add(m); }
  // col montant
  const col = noeud(corps, 0, 3.0, .02); pose(col, veste(y => 1.16 - y * .16, () => ouverte ? .42 : .06, 0, .8, .92), double, 'veste'); pose(corps, sausage([V(0, 3.0, 0), V(0, 3.9, .05)], .72, .72, 8, 24), peauM, 'cou');

  /* bras : manches, mains à quatre doigts ; l'index se tend seul */
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.42, 2.55, 0), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .62, .62, 12, 24), noir, 'manche' + s); pose(el, sausage([V(0, 0, 0), V(0, -.72, 0)], .62, .6, 8, 24), noir, 'manche' + s); pose(wr, new THREE.CylinderGeometry(.55, .57, .26, 28), noirF, 'poignet' + s, .7);
    pose(hand, ball(V(0, -.36, 0), .54, 1, 1, .72, 28), peauM, 'main' + s);
    const doigts = noeud(hand, 0, -.62, 0), plies = noeud(hand, 0, -.62, 0), X = [-.33, -.11, .11, .33];
    pose(doigts, merge(X.map(x => sausage([V(x, 0, 0), V(x * 1.08, -.3, .03), V(x * 1.08, -.52, .09)], .155, .14, 10, 12))), peauM, 'main' + s);
    pose(plies, merge(X.map(x => ball(V(x, -.02, .2), .19, .9, 1.05, 1.1, 14))), peauM, 'main' + s);
    const index = noeud(hand, 0, -.62, 0); pose(index, sausage([V(-s * .36, .1, .06), V(-s * .38, -.45, .06), V(-s * .38, -.98, .06)], .2, .17, 12, 14), peauM, 'main' + s);
    const thumb = noeud(hand, -s * .36, -.22, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .26, -.18, .1), V(-s * .4, -.4, .12)], .18, .15, 10, 14), peauM, 'pouce' + s, .7);
    bras[s] = { sh, el, wr, hand, thumb, geste(q) { doigts.visible = !q; plies.visible = !!q; index.visible = q === 1; } };
  }

  /* tête : visage peint, nez et oreilles en volume */
  const cou = noeud(corps, 0, 3.55, .05), tete = noeud(cou), RT = 2.12, FT = [.98, 1.0, .94], crane = noeud(tete, 0, 1.78, .05), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT);
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - .1 * y * y)); } m.geometry.computeVertexNormals(); } // menton un peu plus fin
  pose(crane, ball(V(0, -.26, .89), .12, 1.2, .8, .8, 20), peauM, 'tete'); // sans trait autour : le dessous du nez est peint

  /* coiffure : une raie au milieu ; chaque lock suit le crâne, puis tombe. La partie qui tombe pivote pour bouger. */
  pose(crane, ball(V(0, .13, -.13), 1.0, 1.0, .98, .96, 48), toon(T.racine), 'cuir', .6);
  const locks = [], cheveu = toon(0xffffff).clone(); cheveu.vertexColors = true;
  // a : angle où elle tombe (0 = devant), a0 : angle de sa racine, th0 : distance de la racine au sommet, L : longueur qui tombe, dehors : épaisseur au-dessus du crâne
  const meche = ({ a, a0 = a, th0 = .2, th1 = 1.5, L, r = .24, dehors = 0, ecart = .15, clair }) => {
    const n = 'lock' + locks.length, RX = RT * 1.03 + dehors, RY = RT * 1.06 + dehors, sur = u => { const th = th0 + (th1 - th0) * u, b = a0 + (a - a0) * Math.min(1, u * 1.15); return V(Math.sin(th) * Math.sin(b) * RX, 1.98 + Math.cos(th) * RY, Math.sin(th) * Math.cos(b) * RX * .97 - .1); };
    const arc = Array.from({ length: 8 }, (_, i) => sur(i / 7)), o = arc[7], d = V(Math.sin(a), 0, Math.cos(a)), dos = Math.max(0, -Math.cos(a)) * .4, part = RT * (th1 - th0) / (RT * (th1 - th0) + L), g = noeud(tete, o.x, o.y, o.z), q = k => d.clone().multiplyScalar(k);
    pose(tete, lock(arc, r * .92, r, 26, 0, part, clair), cheveu, n, .55);
    pose(g, lock([V(0, 0, 0), q(.06 + ecart * .4).setY(-L * .25), q(.1 + ecart * .8 + dos).setY(-L * .6), q(ecart * .7 + dos).setY(-L)], r, r * .84, 40, part, 1, clair), cheveu, n, .55); locks.push({ g, a, L });
  };
  const N = 15; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = 1.0 + u * (TAU - 2.0), h = Math.sin(i * 7.3) * .5 + .5; meche({ a, th0: .3, L: 3.3 + h * .7, ecart: .12 + .1 * h, r: .29, clair: i % 3 === 1 }); } // dessous
  for (let i = 0; i < 12; i++) { const u = i / 11, a = 1.12 + u * (TAU - 2.24), h = Math.sin(i * 4.1 + 1) * .5 + .5; meche({ a, th0: .1, L: 2.7 + h * .8, dehors: .24, ecart: .26, r: .3, clair: i % 3 === 0 }); } // dessus
  for (const s of [-1, 1]) { // devant : elles partent de la raie et encadrent le visage
    meche({ a: s * .98, a0: s * .12, th0: .5, th1: 1.42, L: 2.9 + (s > 0 ? .4 : 0), dehors: .1, ecart: .2, r: .27, clair: s > 0 });
    meche({ a: s * 1.14, a0: s * .2, th0: .3, th1: 1.45, L: 3.4, dehors: .3, ecart: .4, r: .3, clair: s < 0 });
  }
  for (const [a, a0, th1, L, r] of [[-.62, -.05, 1.12, .75, .24], [-.3, .04, .98, .5, .22], [.42, .1, 1.0, .62, .23], [.78, .14, 1.2, 1.25, .25]]) meche({ a, a0, th0: .25, th1, L, r, dehors: .3, ecart: .12, clair: a > 0 }); // courtes, en désordre sur le front

  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, locks,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] : nom;
      peau.peint(x => {
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .36, ey = -.06; oeilAmande(x, ex, ey, s, m.oeil, cligne);
          const y = .2 + m.leve[i], p = Math.tan(m.sourcils[i]); trace(x, .135, '#2e1a10', [ex - s * .21, y - p * .22], [ex + s * .06, y + .02], [ex + s * .26, y + p * .16 - .02]);
        }
        trace(x, .05, ENCRE, [-.1, -.33], [-.04, -.36], [.04, -.36], [.1, -.33]);
        const cy = -.58, W = .3, levre = '#c9786a', cavite = (w, h, dents) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .02); x.quadraticCurveTo(0, cy + .07, w, cy + .04); x.bezierCurveTo(w * .9, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .9, cy - h * .8, -w, cy + .02); x.closePath(); }; f(); x.lineWidth = .1; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#f0609f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .42, 0, 0, TAU); x.fill(); if (dents) { x.fillStyle = '#fff'; x.fillRect(-w, cy - .05, w * 2, .2); } x.restore(); x.lineWidth = .05; x.strokeStyle = ENCRE; f(); x.stroke(); };
        x.strokeStyle = ENCRE; x.lineWidth = .065;
        switch (m.bouche) {
          case 'parle': if (parle > .1) { cavite(.19 + .06 * parle, .07 + .2 * parle, true); break; } // sinon bouche fermée
          // eslint-disable-next-line no-fallthrough
          case 'sourire': x.beginPath(); x.moveTo(-W * .8, cy); x.quadraticCurveTo(.02, cy - .14, W, cy + .07); x.stroke(); trace(x, .055, ENCRE, [W - .03, cy + .12], [W + .05, cy + .03]); break;
          case 'chante': cavite(.17 + .03 * parle, .17 + .12 * parle); break;
          case 'o': cavite(.12, .19); break;
          case 'rire': cavite(.33, .27, true); break;
          default: trace(x, .065, ENCRE, [-.2, cy - .03], [.2, cy - .02]);
        }
      });
    },
    // Mêmes angles que la mascotte. bras : [écart, avant, coude, torsion, avant-bras, geste (1 = doigt pointé, 2 = poing), pouce]
    pose(p = {}) {
      const q = p.squash ?? 0; root.position.y = p.y ?? root.position.y; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? [.3, .05, .06, 0, .3]; plieBras(bras[s], s, a); bras[s].geste(a[5] ?? 0); bras[s].thumb.rotation.z = a[6] ?? 0; const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; jambes[s].j.rotation.set(-l[0], 0, s * (l[1] || .04)); jambes[s].pied.rotation.x = l[2] ?? 0; jambes[s].j.position.y = 3.0 + (l[3] ?? 0); }
    },
    sway(t, k = 1) { locks.forEach((l, i) => { l.g.rotation.set(.035 * k * Math.sin(t * 2.6 + i * .4), 0, .05 * k * Math.sin(t * 2.1 + l.a)); }); },
  };
  api.pose(); api.visage(); return api;
}
