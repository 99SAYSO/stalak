// Le personnage inspiré de 1900Rugrat, pour son reel (demande du 29/12, d'après ses 3 photos) : cheveux bruns en bataille, raie au milieu, sourcils épais,
// barbe courte, dents en or, « 1900 » en lettres gothiques sur le cou, t-shirt noir, avant-bras tatoués. Aucun logo de marque.
// Il se pose comme la mascotte (pose(p), visage(nom, parle, cligne), sway(t)). Pieds à y = 0, regard vers +z, environ 11,8 de haut.
// gothique : l'image assets/1900.png (police UnifrakturCook, licence OFL).
import * as THREE from 'three';
import { V, toon } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit } from './personnages.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14';
export const TEINTE_RUGRAT = { peau: 0xf0bd95, noir: 0x2b2d37, noirF: 0x1d1f28, gris: 0x8d93a3, blanc: 0xffffff, cheveu: 0x2e1b10, cheveuC: 0x5a3620, encre: 0x3a4152 };
const T = TEINTE_RUGRAT, BARBE = '#8a4a24', SOURCIL = '#24140c', OR = '#ffc92e';
// oeil : voir oeilAmande(). sourcils : pente (positif = fâché), leve : hauteur en plus.
const MINES = {
  cool: { oeil: { ouvre: .66, px: .06 }, sourcils: [.1, .02], leve: [-.02, .04], bouche: 'grillz' },
  parle: { oeil: { ouvre: .78, px: .04 }, sourcils: [.08, .02], leve: [0, .04], bouche: 'parle' },
  chante: { oeil: { ouvre: .5 }, sourcils: [.2, .2], leve: [-.02, -.02], bouche: 'chante' },
  sur: { oeil: { ouvre: .6 }, sourcils: [.22, .22], leve: [-.03, -.03], bouche: 'grillz' },
  surpris: { oeil: { ouvre: 1.3, rp: .82 }, sourcils: [-.12, -.12], leve: [.12, .12], bouche: 'o' },
  triste: { oeil: { ouvre: .55, py: -.2 }, sourcils: [-.32, -.32], leve: [.03, .03], bouche: 'triste' },
  rire: { oeil: { ouvre: .62, bas: .4 }, sourcils: [-.08, -.08], leve: [.05, .05], bouche: 'rire' },
};
// Un œil en amande, étiré et plissé : coin de dehors relevé, paupière du haut épaisse, iris brun coupé par les paupières.
// ouvre : hauteur (1 = normal, 0 = fermé). bas : la joue remonte (sourire des yeux). px, py : regard.
function oeilAmande(x, cx, cy, s, { ouvre = 1, bas = 0, px = 0, py = 0, rp = 1 } = {}, cligne = 0) {
  const L = .26, o = ouvre * (1 - cligne), P = (u, v) => [cx + s * u * L, cy + v];
  if (o < .15) { x.lineWidth = .085; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(...P(-.95, .02)); x.quadraticCurveTo(...P(0, -.17), ...P(1, .05)); x.stroke(); return; }
  const H = .21 * o, B = .15 * o * (1 - bas * 1.3), dedans = P(-1, -.035), dehors = P(1, .015); // u = -1 : côté du nez
  const haut = () => x.bezierCurveTo(...P(-.6, H * 1.25), ...P(.6, H * 1.2), ...dehors), sous = () => x.bezierCurveTo(...P(.55, -B * 1.15), ...P(-.45, -B * 1.25), ...dedans);
  const forme = () => { x.beginPath(); x.moveTo(...dedans); haut(); sous(); x.closePath(); };
  x.save(); forme(); x.fillStyle = '#fff'; x.fill(); x.clip();
  const ix = cx + px * L, iy = cy + .02 + py * .2, R = .155 * rp, rond = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
  rond(ix, iy, R, ENCRE); rond(ix, iy, R * .83, '#3a2114'); rond(ix, iy - R * .32, R * .5, '#6b4024'); rond(ix, iy, R * .48, ENCRE); rond(ix + R * .36, iy + R * .3, R * .24, '#fff');
  x.restore(); x.strokeStyle = ENCRE; x.lineWidth = .034; forme(); x.stroke();
  x.lineWidth = .088; x.beginPath(); x.moveTo(...dedans); haut(); x.stroke();
}
// Une mèche souple : épaisse à la racine, pointue au bout.
const FONCE = new THREE.Color(T.cheveu), CLAIR = new THREE.Color(T.cheveuC);
function boucle(pts, r0, r1, seg, de, a, clair) {
  const g = sausage(pts, r0, r1, seg, 12), P = g.attributes.position, rangs = P.count / 13, C = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let j = 0; j < rangs; j++) { const u = de + (a - de) * j / (rangs - 1); c.copy(FONCE).lerp(CLAIR, (clair ? .85 : .3) * THREE.MathUtils.smoothstep(u, .1, .8)); for (let i = 0; i <= 12; i++) c.toArray(C, (j * 13 + i) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}

export function rugrat(gothique) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(T.peau), noir = toon(T.noir), noirF = toon(T.noirF), gris = toon(T.gris), blanc = toon(T.blanc);
  // « 1900 » peint sur une surface courbe
  const decalque = (r, larg, haut, coul, arrondi) => { const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 640 }), k = c.getContext('2d'); k.drawImage(gothique, 0, 0, 1024, 640); k.globalCompositeOperation = 'source-in'; k.fillStyle = coul; k.fillRect(0, 0, 1024, 640); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.PlaneGeometry(larg, haut, 32, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = arrondi(P.getX(i), P.getY(i), r); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.sansTrait = true; m.userData.perso = true; return m; };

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

  /* buste : t-shirt noir, son nom en gothique */
  const corps = noeud(root, 0, 3.0, 0), prof = [[.02, -.55], [1.72, -.5], [1.88, .2], [1.86, 1.0], [1.78, 1.9], [1.56, 2.6], [1.1, 3.1], [.8, 3.3], [.02, 3.4]], SZ = .8, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), noir, 'tshirt');
  { const d = decalque(0, 2.3, 1.44, '#ffffff', (x, y) => sur(x, y + 1.45, .05)); corps.add(d); }
  pose(corps, sausage([V(0, 2.9, 0), V(0, 4.6, .05)], .92, .88, 8, 32), peauM, 'cou');
  pose(corps, new THREE.TorusGeometry(.95, .1, 10, 40).rotateX(Math.PI / 2).translate(0, 3.24, .03), noirF, 'col', .6);
  corps.add(decalque(.93, 1.5, .86, '#1c2130', (x, y, r) => V(Math.sin(x / r) * r, y + 3.66, Math.cos(x / r) * r + .04)));

  /* bras : manches, mains à quatre doigts ; l'index se tend seul */
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.42, 2.55, 0), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    pose(sh, sausage([V(0, 0, 0), V(0, -.98, 0)], .66, .74, 12, 24), noir, 'manche' + s); pose(sh, sausage([V(0, -.6, 0), V(0, -up, 0)], .5, .48, 8, 24), peauM, 'bras' + s); pose(el, sausage([V(0, 0, 0), V(0, -1.0, 0)], .48, .4, 10, 24), peauM, 'bras' + s); pose(wr, sausage([V(0, .1, 0), V(0, -.3, 0)], .4, .4, 6, 24), peauM, 'bras' + s);
    { const enc = toon(T.encre), sr = (b, y) => { const r = .455 + .02 * y; return V(Math.sin(b) * r, y, Math.cos(b) * r); }; // tatouages : traits à plat
      const trait = l => pose(el, sausage(l.map(([b, y]) => sr(s * b, y)), .035, .035, 20, 6), enc, 0); for (const b of [.7, 2.4, -.9]) { trait([[b - .35, -.25], [b, .02], [b + .35, -.25], [b, -.52], [b - .35, -.25]]); trait([[b, .02], [b, -.52]]); } trait(Array.from({ length: 13 }, (_, i) => [i / 12 * TAU, -.72])); trait(Array.from({ length: 13 }, (_, i) => [i / 12 * TAU, -.84])); }
    pose(hand, ball(V(0, -.36, 0), .54, 1, 1, .72, 28), peauM, 'main' + s);
    const doigts = noeud(hand, 0, -.62, 0), plies = noeud(hand, 0, -.62, 0), X = [-.33, -.11, .11, .33];
    pose(doigts, merge(X.map(x => sausage([V(x, 0, 0), V(x * 1.08, -.3, .03), V(x * 1.08, -.52, .09)], .155, .14, 10, 12))), peauM, 'main' + s);
    pose(plies, merge(X.map(x => ball(V(x, -.02, .2), .19, .9, 1.05, 1.1, 14))), peauM, 'main' + s);
    const index = noeud(hand, 0, -.62, 0); pose(index, sausage([V(-s * .36, .1, .06), V(-s * .38, -.45, .06), V(-s * .38, -.98, .06)], .2, .17, 12, 14), peauM, 'main' + s);
    const thumb = noeud(hand, -s * .36, -.22, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .26, -.18, .1), V(-s * .4, -.4, .12)], .18, .15, 10, 14), peauM, 'pouce' + s, .7);
    bras[s] = { sh, el, wr, hand, thumb, geste(q) { doigts.visible = !q; plies.visible = !!q; index.visible = q === 1; } };
  }

  /* tête : visage peint, nez et oreilles en volume */
  const cou = noeud(corps, 0, 4.24, .05), tete = noeud(cou), RT = 2.12, FT = [.9, 1.04, .92], crane = noeud(tete, 0, 1.78, .05), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT);
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - .1 * y * y)); } m.geometry.computeVertexNormals(); } // menton un peu plus fin
  pose(crane, ball(V(0, -.27, .87), .13, 1.35, .8, .8, 20), peauM, 'tete'); // sans trait autour : le dessous du nez est peint

  /* coiffure : une raie au milieu, des mèches en bataille jusqu'aux oreilles */
  pose(crane, ball(V(0, .2, -.13), 1.0, .97, 1.0, .95, 48), toon(T.cheveu), 'cuir', .6);
  const locks = [], cheveu = toon(0xffffff).clone(); cheveu.vertexColors = true;
  // a : angle où elle tombe (0 = devant), a0 : angle de sa racine, th0, th1 : distances au sommet, L : longueur qui tombe, dehors : épaisseur au-dessus du crâne, ecart : elle rebique
  const meche = ({ a, a0 = a, th0 = .15, th1 = 1.3, L, r = .34, dehors = .1, ecart = .3, clair, onde = 0 }) => {
    const n = 'meche' + locks.length, RX = RT * 1.02 + dehors, RY = RT * 1.06 + dehors, pt = u => { const th = th0 + (th1 - th0) * u, b = a0 + (a - a0) * Math.min(1, u * 1.15), bosse = 1 + .07 * Math.sin(u * 5 + a * 3); return V(Math.sin(th) * Math.sin(b) * RX * bosse, 1.98 + Math.cos(th) * RY * bosse, Math.sin(th) * Math.cos(b) * RX * .97 * bosse - .1); };
    const arc = Array.from({ length: 8 }, (_, i) => pt(i / 7)), o = arc[7], d = V(Math.sin(a), 0, Math.cos(a)), part = RT * (th1 - th0) / (RT * (th1 - th0) + L), g = noeud(tete, o.x, o.y, o.z), c = V(Math.cos(a), 0, -Math.sin(a)), q = (k, w, y) => d.clone().multiplyScalar(k).addScaledVector(c, w).setY(y);
    pose(tete, boucle(arc, r * .8, r, 24, 0, part, clair), cheveu, n, .34);
    const bas = pose(g, boucle([V(0, 0, 0), q(ecart * .35, onde * .5, -L * .3), q(ecart * .3, -onde * .3, -L * .68), q(ecart, onde, -L)], r, r * .22, 26, part, 1, clair), cheveu, n, .34); locks.push({ g, a, L });
  };
  const h = (i, k) => Math.sin(i * k + 1) * .5 + .5;
  for (let i = 0; i < 13; i++) { const u = i / 12, a = 1.12 + u * (TAU - 2.24), dos = Math.max(0, -Math.cos(a)); meche({ a, th0: .3, th1: 1.5, L: 1.35 + h(i, 7.3) * .45 + dos * .6, r: .46, ecart: .1 + .35 * h(i, 3.1), onde: (h(i, 5.7) - .5) * .6, clair: i % 4 === 1 }); }
  for (let i = 0; i < 10; i++) { const u = i / 9, a = 1.0 + u * (TAU - 2.0); meche({ a, th0: .08, th1: 1.18, L: 1.05 + h(i, 4.1) * .55, dehors: .32, r: .47, ecart: .2 + .4 * h(i, 2.3), onde: (h(i, 6.1) - .5) * .9, clair: i % 3 === 0 }); }
  for (const s of [-1, 1]) { // devant : deux rideaux qui partent de la raie
    meche({ a: s * .5, a0: s * .12, th0: .3, th1: 1.02, L: .62 + (s > 0 ? .12 : 0), dehors: .24, r: .27, ecart: .12, onde: s * .22, clair: s > 0 });
    meche({ a: s * .78, a0: s * .16, th0: .22, th1: 1.12, L: .95, dehors: .3, r: .38, ecart: .14, onde: s * .3 });
    meche({ a: s * 1.02, a0: s * .22, th0: .16, th1: 1.2, L: 1.4, dehors: .34, r: .44, ecart: .22, onde: s * .35, clair: s < 0 });
  }
  meche({ a: -.2, a0: .02, th0: .4, th1: .98, L: .5, dehors: .22, r: .15, ecart: .06, onde: .14 }); // une mèche fine sur le front

  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, locks,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] : nom;
      peau.peint(x => {
        const cy = -.56;
        // barbe courte : une ombre brune sur la mâchoire, plus dense au menton et sur la lèvre
        const joue = () => { x.beginPath(); x.moveTo(-1.1, .02); x.lineTo(-.8, -.1); x.quadraticCurveTo(-.66, -.46, -.42, -.44); x.quadraticCurveTo(-.2, -.36, 0, -.4); x.quadraticCurveTo(.2, -.36, .42, -.44); x.quadraticCurveTo(.66, -.46, .8, -.1); x.lineTo(1.1, .02); x.lineTo(1.1, -1.2); x.lineTo(-1.1, -1.2); x.closePath(); };
        x.fillStyle = BARBE; x.globalAlpha = .5; joue(); x.fill(); x.globalAlpha = .45; x.beginPath(); x.ellipse(0, -.93, .34, .16, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .335, ey = -.02; oeilAmande(x, ex, ey, s, m.oeil, cligne);
          const y = .235 + m.leve[i], p = Math.tan(m.sourcils[i]); x.fillStyle = SOURCIL; x.beginPath(); x.moveTo(ex - s * .24, y - p * .24 - .075); x.quadraticCurveTo(ex - s * .25, y - p * .24 + .07, ex - s * .16, y - p * .16 + .085); x.quadraticCurveTo(ex + s * .1, y + .14, ex + s * .31, y + p * .2 - .02); x.quadraticCurveTo(ex + s * .08, y + .01, ex - s * .24, y - p * .24 - .075); x.fill(); x.lineWidth = .03; x.strokeStyle = SOURCIL; x.stroke();
        }
        trace(x, .05, ENCRE, [-.14, -.24], [-.1, -.3], [-.03, -.29], [.03, -.29], [.1, -.3], [.14, -.24]);
        const levre = '#c06a5c', dents = (w, haut, bas) => { x.fillStyle = OR; x.fillRect(-w, haut - bas, w * 2, bas); x.fillStyle = '#fff3b8'; x.fillRect(-w, haut - bas * .42, w * 2, bas * .2); x.lineWidth = .028; x.strokeStyle = '#8a5200'; for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(k * w * .27, haut + .02); x.lineTo(k * w * .27, haut - bas); x.stroke(); } };
        const cavite = (w, h, or) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .03); x.quadraticCurveTo(0, cy + .08, w, cy + .05); x.bezierCurveTo(w * .95, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .95, cy - h * .8, -w, cy + .03); x.closePath(); }; f(); x.lineWidth = .1; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#e0607f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .4, 0, 0, TAU); x.fill(); dents(w, cy + .08, or); x.restore(); x.lineWidth = .045; x.strokeStyle = ENCRE; f(); x.stroke(); };
        switch (m.bouche) {
          case 'parle': cavite(.24 + .05 * parle, .1 + .2 * parle, .13); break;
          case 'grillz': cavite(.33, .15, .3); x.lineWidth = .03; x.strokeStyle = '#8a5200'; trace(x, .03, '#8a5200', [-.29, cy - .03], [.29, cy - .03]); break;
          case 'chante': cavite(.24 + .03 * parle, .2 + .13 * parle, .13); break;
          case 'o': cavite(.14, .2, .06); break;
          case 'rire': cavite(.36, .28, .15); break;
          case 'triste': if (parle > .3) { cavite(.18, .1 + .1 * parle, .1); break; } x.lineCap = 'round'; x.lineWidth = .15; x.strokeStyle = levre; for (const [w, c] of [[.12, levre], [.055, ENCRE]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(-.22, cy - .1); x.quadraticCurveTo(0, cy + .08, .22, cy - .1); x.stroke(); } break;
        }
      });
    },
    // Mêmes angles que la mascotte. bras : [écart, avant, coude, torsion, avant-bras, geste (1 = doigt pointé, 2 = poing), pouce]
    pose(p = {}) {
      const q = p.squash ?? 0; root.position.y = p.y ?? root.position.y; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? [.3, .05, .06, 0, .3]; plieBras(bras[s], s, a); bras[s].geste(a[5] ?? 0); bras[s].thumb.rotation.z = a[6] ?? 0; const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; jambes[s].j.rotation.set(-l[0], 0, s * (l[1] || .04)); jambes[s].pied.rotation.x = l[2] ?? 0; jambes[s].j.position.y = 3.0 + (l[3] ?? 0); }
    },
    sway(t, k = 1) { locks.forEach((l, i) => { l.g.rotation.set(.045 * k * Math.sin(t * 2.6 + i * .4), 0, .05 * k * Math.sin(t * 2.1 + l.a)); }); },
  };
  api.pose(); api.visage(); return api;
}
