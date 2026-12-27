// Le personnage inspiré de fflex (rappeur, @fflexk), pour son reel : bonnet noir, longues locks blond miel aux racines brunes, grands yeux bruns, visage sans barbe ni moustache (demande du 27/12), veste noire zippée.
// Aucun logo de marque : son bonnet et sa veste portent « FF », les deux F de son nom.
// Il se pose comme la mascotte (pose(p), visage(nom, parle, cligne), sway(t)). Pieds à y = 0, regard vers +z, environ 11,4 de haut.
import * as THREE from 'three';
import { V, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste } from './personnages.js';
import { mot } from './objets.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14';
export const TEINTE_FFLEX = { peau: 0xd69a6c, noir: 0x2a2c36, noirF: 0x1d1f28, gris: 0x8d93a3, miel: 0xd99a45, mielC: 0xeab565, racine: 0x7a4a26, blanc: 0xffffff };
const T = TEINTE_FFLEX;
// oeil : haut / bas = part fermée, px py = regard, ferme = 1. sourcils : pente (positif = fâché), leve : hauteur en plus.
const MINES = {
  cool: { oeil: { haut: .17, pente: .07, px: .06, py: -.04 }, sourcils: [.16, .02], leve: [0, .06], bouche: 'sourire' },
  parle: { oeil: { haut: .13, pente: .04, px: .04, py: -.03 }, sourcils: [0, 0], leve: [.03, .06], bouche: 'parle' },
  chante: { oeil: { ferme: 1 }, sourcils: [-.22, -.22], leve: [.05, .05], bouche: 'chante' },
  sur: { oeil: { haut: .2, pente: .2, py: -.05 }, sourcils: [.24, .24], leve: [0, 0], bouche: 'sourire' },
  surpris: { oeil: { rp: .52 }, sourcils: [-.12, -.12], leve: [.1, .1], bouche: 'o' },
  fatigue: { oeil: { haut: .45, pente: -.1, py: -.15 }, sourcils: [-.2, -.2], leve: [0, 0], bouche: 'plat' },
  rire: { oeil: { haut: .1, bas: .12 }, sourcils: [-.12, -.12], leve: [.06, .06], bouche: 'rire' },
};
// Un grand œil : blanc, iris brun, pupille, deux reflets, paupière du haut épaisse avec sa pointe.
function grandOeil(x, cx, cy, s, { haut = 0, bas = 0, pente = 0, px = 0, py = 0, rp = .6, ferme = 0 } = {}, cligne = 0, peau) {
  const rx = .235, ry = .25, f = Math.max(ferme, cligne);
  if (f > .85) { x.lineWidth = .085; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(cx - .25, cy + .02); x.quadraticCurveTo(cx, cy - .2, cx + .25, cy + .02); x.stroke(); return; }
  const forme = () => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); }, h = haut + (1 - haut) * f, yH = cy + ry - 2 * ry * h, d = Math.tan(pente) * rx * s;
  x.save(); forme(); x.fillStyle = '#fff'; x.fill(); x.clip();
  const ix = cx + px * rx, iy = cy + py * ry - .01, R = rx * rp * 1.16, rond = (a, b, r, c, k = 1.1) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, r * k, 0, 0, TAU); x.fill(); };
  rond(ix, iy, R, ENCRE); rond(ix, iy, R * .84, '#4a2814'); rond(ix, iy - R * .3, R * .58, '#7a4422', .8); rond(ix, iy, R * .5, ENCRE); rond(ix + R * .34, iy + R * .42, R * .27, '#fff', 1); rond(ix - R * .36, iy - R * .42, R * .13, '#fff', 1);
  if (h > 0) { x.fillStyle = peau; x.beginPath(); x.moveTo(cx - rx * 1.2, yH + d * 1.2); x.lineTo(cx + rx * 1.2, yH - d * 1.2); x.lineTo(cx + rx * 1.2, cy + ry * 1.3); x.lineTo(cx - rx * 1.2, cy + ry * 1.3); x.fill(); }
  if (bas > 0) { x.fillStyle = peau; x.beginPath(); x.ellipse(cx, cy - ry * (2.0 - bas * 2), rx * 1.5, ry, 0, 0, TAU); x.fill(); x.lineWidth = .05; x.strokeStyle = ENCRE; x.stroke(); }
  x.restore(); x.strokeStyle = ENCRE; x.save(); if (h > 0) { x.beginPath(); x.moveTo(cx - rx * 1.5, yH + d * 1.5); x.lineTo(cx + rx * 1.5, yH - d * 1.5); x.lineTo(cx + rx * 1.5, cy - ry * 1.5); x.lineTo(cx - rx * 1.5, cy - ry * 1.5); x.clip(); } x.lineWidth = .045; forme(); x.stroke(); x.restore(); // sous la paupière seulement
  if (h > 0) { const w = rx * Math.sqrt(Math.max(.1, 1 - ((yH - cy) / ry) ** 2)) + .03; x.lineWidth = .09; x.beginPath(); x.moveTo(cx - w, yH + d * w / rx - .01); x.quadraticCurveTo(cx, yH + .07, cx + w, yH - d * w / rx - .01); x.stroke(); }
  else { x.lineWidth = .085; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, Math.PI * .1, Math.PI * .9); x.stroke(); }
}
// Une lock : un boudin avec de petits bourrelets, comme des cheveux roulés.
function lock(pts, r0, r1, seg = 44) {
  const g = sausage(pts, r0, r1, seg, 12), P = g.attributes.position, N = g.attributes.normal, rangs = P.count / 13;
  for (let j = 0; j < rangs; j++) { const k = .13 * Math.sin(j * 1.25) * r0; for (let i = 0; i <= 12; i++) { const q = j * 13 + i; P.setXYZ(q, P.getX(q) + N.getX(q) * k, P.getY(q) + N.getY(q) * k, P.getZ(q) + N.getZ(q) * k); } }
  return g;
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
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - .2 * y * y)); } m.geometry.computeVertexNormals(); } // menton un peu plus fin
  pose(crane, ball(V(0, -.26, .89), .12, 1.2, .8, .8, 20), peauM, 'tete'); // sans trait autour : le dessous du nez est peint

  /* bonnet noir, lisse, avec ses deux F */
  const bonnet = noeud(crane, 0, .52, -.03); bonnet.rotation.x = -.13; const RB = 1.045;
  { const g = new THREE.SphereGeometry(1, 60, 26, 0, TAU, 0, Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * RB, P.getY(i) ** .92 * .92, P.getZ(i) * RB * .97); g.computeVertexNormals(); pose(bonnet, g, noir, 'bonnet'); const b = new THREE.CylinderGeometry(RB, RB * .995, .2, 60, 1, true); b.scale(1, 1, .97); b.translate(0, -.09, 0); const bm = pose(bonnet, b, double, 'bonnet'); bm.material.side = THREE.DoubleSide; const o = new THREE.TorusGeometry(RB, .032, 8, 60); o.rotateX(Math.PI / 2); o.scale(1, 1, .97); o.translate(0, -.19, 0); pose(bonnet, o, noirF, 'ourlet', .5); }
  { const m = mot(font, 'FF', { corps: .36, teinte: 'blanc', prof: .03, fin: .5 }); m.position.set(0, .1, 1.0); m.rotation.x = -.2; bonnet.add(m); }

  /* locks : une rangée sous le bonnet, de tempe à tempe par l'arrière ; deux mèches fines devant */
  const locks = [], miel = toon(T.miel), mielC = toon(T.mielC), rac = toon(T.racine);
  const mechant = (a, L, r, ec, clair, y0 = 2.18) => { // a : angle autour de la tête, 0 = devant
    const dos = Math.max(0, -Math.cos(a)) * .5, Q = RT * .99, o = V(Math.sin(a) * Q, y0, Math.cos(a) * Q * .94), g = noeud(tete, o.x, o.y, o.z), d = V(Math.sin(a), 0, Math.cos(a)), av = Math.max(0, Math.cos(a));
    const pts = [V(0, 0, 0), d.clone().multiplyScalar(.14 + ec * .25).setY(-L * .28), d.clone().multiplyScalar(.2 + ec * .7 + dos).setY(-L * .62), d.clone().multiplyScalar(.12 + ec + av * .2 + dos).setY(-L)];
    const c = new THREE.CatmullRomCurve3(pts), n = 'lock' + locks.length, bas = Array.from({ length: 9 }, (_, i) => c.getPoint(i / 8));
    pose(g, lock(bas, r, r * .86), clair ? mielC : miel, n, .55); pose(g, lock(bas.slice(0, 3).map(p => p.clone()), r * 1.05, r * 1.0, 14), rac, n, .55);
    locks.push({ g, a, L });
  };
  const N = 21; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = .98 + u * (TAU - 1.96), q = Math.sin(i * 7.3) * .5 + .5; mechant(a, 3.5 + q * .75, .235, .1 + .1 * q, i % 3 === 1); }
  for (const s of [-1, 1]) { mechant(s * .86, 3.05 + (s > 0 ? .3 : 0), .2, .12, s > 0, 2.2); mechant(s * 1.16, 3.9, .22, .34, s < 0); }

  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, bonnet, locks,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] : nom;
      peau.peint(x => {
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .36, ey = -.06; grandOeil(x, ex, ey, s, m.oeil, cligne, '#c08457');
          const y = .32 + m.leve[i], p = Math.tan(m.sourcils[i]); trace(x, .125, '#2e1a10', [ex - s * .22, y - p * .22 - .01], [ex + s * .02, y + .05], [ex + s * .24, y + p * .2 - .01]);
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
