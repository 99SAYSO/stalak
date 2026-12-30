// Les rappeurs dont parlent les reels, en 3D (sa règle du 29/12 : « il faut que ce rappeur, tu le crées en 3D, comme t'as fait pour Flex »).
// Même corps que fflex (branche claude/project-thread-nhz4is), avec une tenue, une coiffure et des accessoires à chacun, d'après les photos libres de promo/questions-rap/photos.
// Ils se posent comme la mascotte : pose(p), visage(nom, parle, cligne), sway(t). Pieds à y = 0, regard vers +z, environ 11,4 de haut. Aucun logo de marque.
import * as THREE from 'three';
import { V, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste } from './personnages.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14';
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
// Le corps commun. o : peau, veste, vesteF (revers et poignets), liseret, chemise, pantalon, pied, semelle, cravate, poils (moustache), tatouages, or (dents), coiffe(outils), plus(outils).
export function rappeur(o) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(o.peau), noirF = toon(o.pantalon), haut = toon(o.veste), hautF = toon(o.vesteF), liseret = toon(o.liseret), chemise = toon(o.chemise), double = haut.clone(), locks = []; double.side = THREE.DoubleSide;

  /* jambes : baggy noir, baskets */
  const jambes = {};
  for (const s of [-1, 1]) {
    const j = noeud(root, s * .92, 3.0, 0), pied = noeud(j, 0, -2.2, 0);
    pose(j, merge([sausage([V(0, .3, 0), V(s * .04, -.9, .02), V(s * .08, -1.85, .04)], .86, .98, 16, 26)]), noirF, 'jambe' + s);
    pose(j, sausage([V(s * -.5, -1.62, .8), V(s * .1, -1.72, 1.0), V(s * .7, -1.6, .78)], .035, .035, 12, 6), hautF, 0);
    pose(pied, (() => { const g = new THREE.SphereGeometry(1, 36, 22), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * .86, Math.max(-.32, P.getY(i) * .66), P.getZ(i) * 1.42); g.computeVertexNormals(); g.translate(s * .1, -.28, .42); return g; })(), toon(o.pied), 'basket' + s);
    pose(pied, (() => { const g = lathe([[.001, .13], [1, .13], [1.03, 0], [1, -.17], [.001, -.17]].reverse(), 1, 44); g.scale(.92, 1, 1.5); g.translate(s * .1, -.62, .42); return g; })(), toon(o.semelle), 'semelle' + s, .7);
    for (const z of [.95, 1.25]) pose(pied, sausage([V(s * .1 - .3, .2 - (z - .95) * .55, z), V(s * .1, .3 - (z - .95) * .6, z + .03), V(s * .1 + .3, .2 - (z - .95) * .55, z)], .05, .05, 8, 6), noirF, 0);
    jambes[s] = { j, pied };
  }

  /* buste : chemise, veste ouverte à revers */
  const corps = noeud(root, 0, 3.0, 0), prof = [[.02, -.35], [1.55, -.3], [1.82, .2], [1.86, 1.0], [1.78, 1.9], [1.56, 2.6], [1.1, 3.1], [.7, 3.35], [.02, 3.45]], SZ = .8, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), chemise, 'chemise');
  const ouvre = y => .36 + .17 * Math.max(0, y) / 3;
  const RV = y => R(y) + .16 + (y < .1 ? -.05 : 0); pose(corps, veste(RV, ouvre, -.3, 3.0, SZ), double, 'veste');
  const bord = (s, y, k = .19, d = 0) => { const a = ouvre(y) + d, r = R(y) + k; return V(s * Math.sin(a) * r, y, Math.cos(a) * r * SZ); };
  for (const s of [-1, 1]) {
    pose(corps, sausage(Array.from({ length: 12 }, (_, i) => bord(s, -.24 + i / 11 * 3.1)), .085, .085, 40, 8), liseret, 'bord' + s, .2);
    // le revers : une bande plate qui s'élargit vers l'épaule
    const P = [], I = [], n = 16; for (let i = 0; i <= n; i++) { const u = i / n, y = .75 + 2.2 * u, L = .05 + .4 * Math.sin(Math.min(1, u * 1.25) * Math.PI * .5) * (u > .8 ? 1 - (u - .8) * 2.4 : 1); for (const d of [0, .5, 1]) P.push(...bord(s, y, .24, d * L).toArray()); } for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = hautF.clone(); m.side = THREE.DoubleSide; pose(corps, g, m, 'revers' + s, .45);
  }
  pose(corps, sausage([V(0, 3.0, 0), V(0, 3.9, .05)], .72, .72, 8, 24), peauM, 'cou');
  for (const s of [-1, 1]) pose(corps, sausage([V(s * .86, 3.22, -.35), V(s * .78, 3.28, .35), V(s * .16, 2.93, 1.02)], .15, .17, 18, 10), chemise, 'col' + s, .5);

  /* bras : manches, mains à quatre doigts ; l'index se tend seul */
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.42, 2.55, 0), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .66, .68, 12, 24), haut, 'manche' + s); pose(el, sausage([V(0, 0, 0), V(0, -.78, 0)], .68, .7, 8, 24), haut, 'manche' + s); pose(wr, new THREE.CylinderGeometry(.56, .54, .3, 28), hautF, 'poignet' + s, .7);
    if (o.liseretManche) pose(sh, sausage([V(s * .62, .1, .2), V(s * .62, -1.15, .3)], .1, .1, 10, 6), liseret, 0);
    pose(hand, ball(V(0, -.36, 0), .54, 1, 1, .72, 28), peauM, 'main' + s);
    const doigts = noeud(hand, 0, -.62, 0), plies = noeud(hand, 0, -.62, 0), X = [-.33, -.11, .11, .33];
    pose(doigts, merge(X.map(x => sausage([V(x, 0, 0), V(x * 1.08, -.3, .03), V(x * 1.08, -.52, .09)], .155, .14, 10, 12))), peauM, 'main' + s);
    pose(plies, merge(X.map(x => ball(V(x, -.02, .2), .19, .9, 1.05, 1.1, 14))), peauM, 'main' + s);
    const index = noeud(hand, 0, -.62, 0); pose(index, sausage([V(-s * .36, .1, .06), V(-s * .38, -.45, .06), V(-s * .38, -.98, .06)], .2, .17, 12, 14), peauM, 'main' + s);
    const thumb = noeud(hand, -s * .36, -.22, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .26, -.18, .1), V(-s * .4, -.4, .12)], .18, .15, 10, 14), peauM, 'pouce' + s, .7);
    bras[s] = { sh, el, wr, hand, thumb, geste(q) { doigts.visible = !q; plies.visible = !!q; index.visible = q === 1; } };
  }

  /* tête : visage peint, nez et oreilles en volume */
  const cou = noeud(corps, 0, 3.55, .05), tete = noeud(cou), RT = 2.12, FT = [.9, 1.04, .92], crane = noeud(tete, 0, 1.78, .05), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT);
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - .13 * y * y)); } m.geometry.computeVertexNormals(); } // menton un peu plus fin
  pose(crane, ball(V(0, -.27, .87), .13, 1.35, .8, .8, 20), peauM, 'tete'); // sans trait autour : le dessous du nez est peint

  for (const s of [-1, 1]) pose(crane, ball(V(s * .88, -.1, -.02), .19, .62, 1.1, .8, 18), peauM, 'tete');
  o.coiffe({ pose, crane, tete, corps, sur, RT, locks, peauM });

  tete.userData.yeux = [0, 1.65, 1.95]; // le milieu des yeux, dans le repère de la tête
  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, locks,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] : nom;
      peau.peint(x => {
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .335, ey = -.06; oeilAmande(x, ex, ey, s, m.oeil, cligne);
          const y = .2 + m.leve[i], p = Math.tan(m.sourcils[i]); trace(x, .125, '#17100c', [ex - s * .21, y - p * .22], [ex + s * .06, y + .02], [ex + s * .26, y + p * .16 - .02]);
        }
        o.peint?.(x); trace(x, .05, ENCRE, [-.15, -.3], [-.1, -.355], [-.03, -.345], [.03, -.345], [.1, -.355], [.15, -.3]);
        const cy = -.6, W = .3, levre = o.levre || '#a8584f', cavite = (w, h, dents) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .02); x.quadraticCurveTo(0, cy + .07, w, cy + .04); x.bezierCurveTo(w * .9, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .9, cy - h * .8, -w, cy + .02); x.closePath(); }; f(); x.lineWidth = .1; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#f0609f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .42, 0, 0, TAU); x.fill(); if (dents) { x.fillStyle = o.dents || '#fff'; x.fillRect(-w, cy - .05, w * 2, .2); } x.restore(); x.lineWidth = .05; x.strokeStyle = ENCRE; f(); x.stroke(); };
        x.strokeStyle = ENCRE; x.lineWidth = .065;
        switch (m.bouche) {
          case 'parle': if (parle > .1) { cavite(.19 + .06 * parle, .07 + .2 * parle, true); break; } // sinon bouche fermée
          // falls through
          case 'sourire': case 'plat': { // lèvres pleines, un coin qui remonte
            const c = m.bouche === 'sourire' ? .11 : 0; x.fillStyle = levre; x.beginPath(); x.moveTo(-.23, cy); x.quadraticCurveTo(-.1, cy + .06, 0, cy + .02); x.quadraticCurveTo(.12, cy + .07, .27, cy + c); x.quadraticCurveTo(.06, cy - .27, -.23, cy); x.fill();
            x.beginPath(); x.moveTo(-.24, cy); x.quadraticCurveTo(.03, cy - .1, .29, cy + c); x.stroke(); if (c) trace(x, .055, ENCRE, [.26, cy + c + .05], [.33, cy + c - .04]); break; }
          case 'chante': cavite(.17 + .03 * parle, .17 + .12 * parle); break;
          case 'o': cavite(.12, .19); break;
          case 'rire': cavite(.33, .27, true); break;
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

const tout = (pose, parent, liste, coul, piece, fin) => pose(parent, merge(liste), toon(coul), piece, fin);
const coeurPlat = (r, ep) => { const s = new THREE.Shape(); s.moveTo(0, -.95 * r); s.bezierCurveTo(-1.5 * r, .1 * r, -.95 * r, 1.05 * r, 0, .42 * r); s.bezierCurveTo(.95 * r, 1.05 * r, 1.5 * r, .1 * r, 0, -.95 * r); return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 20 }); };

// Kodak Black, d'après la photo de Chris Allmeid (2018) : cheveux courts bouclés et hauts, veste sombre au liseré orange, chemise noire, chaîne en or au cœur brisé.
export const kodakBlack = () => rappeur({
  peau: 0x8f5a38, veste: 0x5a2226, vesteF: 0x33161c, liseret: 0xff6a1f, liseretManche: true, chemise: 0x252a3a, pantalon: 0x20232e, pied: 0xffffff, semelle: 0xff6a1f, dents: '#ffd23f', levre: '#8d4a44',
  peint(x) { const n = '#4a2b1c'; trace(x, .035, n, [0, .36], [0, .16]); trace(x, .035, n, [-.055, .3], [.055, .3]); for (const s of [-1, 1]) { trace(x, .03, n, [s * .6, -.3], [s * .6, -.46]); trace(x, .03, n, [s * .555, -.35], [s * .645, -.35]); } },
  coiffe({ pose, crane, corps, sur }) {
    const N = 260, l = []; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, X = Math.sin(a) * r, Z = Math.cos(a) * r, bas = Z > 0 ? .1 + .5 * Z ** .8 : -.35; if (y < bas) continue; const h = 1.02 + .2 * Math.max(0, y); l.push(ball(V(X * .93 * (1 + .04 * Math.sin(i * 5)), y * h * 1.02, Z * .95), .155 + .03 * Math.sin(i * 3.7), 1, 1, 1, 9)); }
    tout(pose, crane, l, 0x1d1a20, 'cheveux', .8); pose(crane, ball(V(0, .24, -.1), .97, .97, 1.02, .95, 36), toon(0x1d1a20), 'cheveux', .8);
    const c = new THREE.CatmullRomCurve3([V(-.74, 3.2, .55), sur(-.6, 2.6, .12), sur(-.3, 2.0, .15), sur(0, 1.8, .16), sur(.3, 2.0, .15), sur(.6, 2.6, .12), V(.74, 3.2, .55)]); tout(pose, corps, c.getSpacedPoints(22).map(q => ball(q, .11, 1, 1, 1, 12)), 0xffc93f, 'chaine', .3);
    const h = pose(corps, coeurPlat(.5, .16), toon(0xffa98f, 0xff8f78, .25), 'coeur', .6, true); h.position.copy(sur(0, 1.22, .16)); h.rotation.x = -.05;
    const f = pose(corps, sausage([V(.16, .3, 0), V(-.02, .1, 0), V(.12, -.02, 0), V(-.04, -.3, 0)], .035, .03, 14, 6), toon(0x2a1a1a), 0); f.position.copy(h.position).add(V(0, 0, .25));
  },
});

// Travis Scott, d'après la photo de Philip Romano (2026) : tresses plaquées vers l'arrière, lunettes de sport noires, costume gris, chemise blanche, cravate noire, diamant à l'oreille.
export const travisScott = () => rappeur({
  peau: 0x7d4c30, veste: 0x59606f, vesteF: 0x3d4350, liseret: 0x3d4350, chemise: 0xffffff, pantalon: 0x4b515e, pied: 0x22242d, semelle: 0x15161c, levre: '#8a4a48',
  peint(x) { trace(x, .05, '#2a1810', [-.27, -.475], [-.1, -.435], [0, -.455], [.1, -.435], [.27, -.475]); trace(x, .08, '#2a1810', [-.09, -.9], [.09, -.9]); },
  coiffe({ pose, crane, tete, corps, sur, RT, locks }) {
    const noir = 0x1c1a21; pose(crane, ball(V(0, .17, -.13), 1.0, .95, .97, .94, 48), toon(0x2b2422), 'crane', .6);
    const tresse = (pts, r0, r1, n) => { const c = new THREE.CatmullRomCurve3(pts); return merge(c.getSpacedPoints(n).map((q, i) => ball(V(q.x + (i % 2 ? .03 : -.03) * r0 * 6, q.y, q.z), lerp(r0, r1, i / n), 1.05, .92, 1.05, 10))); }, lerp = (a, b, u) => a + (b - a) * u;
    [-.74, -.45, -.15, .15, .45, .74].forEach((X, i) => {
      const s = Math.sqrt(1 - X * X), pts = Array.from({ length: 12 }, (_, k) => { const a = (52 + 150 * k / 11) * Math.PI / 180; return V(X * (1.02 + .02 * k / 11), .15 + Math.sin(a) * s * .96, -.13 + Math.cos(a) * s * .99); });
      pose(crane, tresse(pts, .115, .125, 26), toon(noir), 'tresse' + i, .4);
      const o = pts[11].clone().multiplyScalar(RT).add(V(0, 1.78, .05)), d = Math.sign(X), g = noeud(tete, o.x, o.y, o.z), k = Math.abs(X); pose(g, tresse([V(0, 0, 0), V(d * (.18 + .55 * k), -.7, -.05), V(d * (.3 + .75 * k), -1.6, .1), V(d * (.3 + .7 * k), -2.5 - .3 * k, .3)], .25, .16, 13), toon(noir), 'tresse' + i, .4); locks.push({ g, a: i, L: 2.5 });
    });
    const verre = toon(0x14161f), argent = toon(0xdfe5ee); for (const s of [-1, 1]) {
      const v = pose(crane, ball(V(0, 0, 0), .33, 1.12, .58, .42, 28), verre, 'verre' + s, .5); v.position.set(s * .36, -.04, .84); v.rotation.set(0, s * .42, s * .1);
      const e = pose(crane, sausage([V(-.12, .02, 0), V(.06, .09, 0)], .028, .02, 8, 6), toon(0xffffff), 0); e.position.set(s * .36 - .05, .02, 1.0 - (s < 0 ? 0 : 0)); 
      pose(crane, sausage([V(s * .66, -.0, .71), V(s * .86, -.0, .44), V(s * .96, -.02, .05)], .075, .055, 12, 8), verre, 'branche' + s, .4); pose(crane, sausage([V(s * .72, 0, .69), V(s * .85, 0, .52)], .085, .075, 8, 8), argent, 'argent' + s, .3);
      pose(crane, ball(V(s * 1.0, -.27, .05), .065, 1, 1, 1, 12), toon(0xffffff, 0xcfe6ff, .4), 'diamant' + s, .35);
    }
    pose(crane, sausage([V(-.12, -.02, .97), V(0, .02, .99), V(.12, -.02, .97)], .05, .05, 8, 8), verre, 0);
    pose(corps, ball(sur(0, 2.78, .12), .22, 1, .85, .6, 16), toon(0x23262f), 'cravate', .5); const P = [2.7, 2.2, 1.6, 1.0, .5].map(y => sur(0, y, .06)); pose(corps, sausage(P, .16, .27, 24, 12, .5), toon(0x23262f), 'cravate', .5);
  },
});
