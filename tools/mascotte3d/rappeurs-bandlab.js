// Les rappeurs des reels, en personnages 3D (sa règle du 29/12/2026 : le rappeur dont on parle est là tout le long, avec la mascotte).
//   luhTyler : gros cheveux bouclés brun foncé, petites torsades sur le front, grand sourire, sweat à capuche noir, grosse chaîne en or et pendentif carré glacé
//   babii310 : locks noires courtes jusqu'à la mâchoire, raie au milieu, yeux mi-clos, t-shirt blanc à flammes noires, short vert, chaussettes et baskets blanches
// Faits d'après des photos d'eux vues sur internet. Aucun logo de marque. Même corps que fflex (fflex.js, branche nhz4is), mêmes gestes que la mascotte :
// pose(p), visage(nom, parle, cligne), sway(t). Pieds à y = 0, regard vers +z, environ 11 de haut.
import * as THREE from 'three';
import { V, rng, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste } from './personnages.js';
import { chaine, or } from './objets.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14', NOIR = 0x2a2c36, NOIRF = 0x1d1f28, GRIS = 0x8d93a3, BLANC = 0xffffff;
// oeil : ouvre (1 = normal, 0 = fermé), bas (la joue remonte), px, py (regard). sourcils : pente, positif = fâché.
const MINES = {
  cool: { oeil: { ouvre: .8 }, sourcils: [.06, .02], leve: [0, .05], bouche: 'sourire' },
  parle: { oeil: { ouvre: .9 }, sourcils: [.02, .0], leve: [.02, .05], bouche: 'parle' },
  chante: { oeil: { ouvre: 0 }, sourcils: [-.22, -.22], leve: [.03, .03], bouche: 'chante' },
  malicieux: { oeil: { ouvre: .62, px: .25 }, sourcils: [.2, -.08], leve: [-.02, .1], bouche: 'sourire' },
  surpris: { oeil: { ouvre: 1.35, rp: .82 }, sourcils: [-.12, -.12], leve: [.13, .13], bouche: 'o' },
  triste: { oeil: { ouvre: .7, py: -.25 }, sourcils: [-.34, -.34], leve: [.03, .03], bouche: 'triste' },
  fache: { oeil: { ouvre: .72 }, sourcils: [.32, .32], leve: [-.04, -.04], bouche: 'plat' },
  pense: { oeil: { ouvre: .9, px: .5, py: .6 }, sourcils: [-.1, .1], leve: [.1, .02], bouche: 'plat' },
  dents: { oeil: { ouvre: .8, bas: .3 }, sourcils: [-.06, -.06], leve: [.05, .05], bouche: 'dents' },
  rire: { oeil: { ouvre: .62, bas: .4 }, sourcils: [-.1, -.1], leve: [.07, .07], bouche: 'rire' },
};
function oeilAmande(x, cx, cy, s, { ouvre = 1, bas = 0, px = 0, py = 0, rp = 1 } = {}, cligne = 0, base = 1) {
  const L = .25, o = ouvre * base * (1 - cligne), P = (u, v) => [cx + s * u * L, cy + v];
  if (o < .15) { x.lineWidth = .085; x.strokeStyle = ENCRE; x.beginPath(); x.moveTo(...P(-.95, .02)); x.quadraticCurveTo(...P(0, -.17), ...P(1, .05)); x.stroke(); return; }
  const H = .19 * o, B = .15 * o * (1 - bas * 1.3), dedans = P(-1, -.035), dehors = P(1, .015);
  const haut = () => x.bezierCurveTo(...P(-.6, H * 1.25), ...P(.6, H * 1.2), ...dehors), sous = () => x.bezierCurveTo(...P(.55, -B * 1.15), ...P(-.45, -B * 1.25), ...dedans), forme = () => { x.beginPath(); x.moveTo(...dedans); haut(); sous(); x.closePath(); };
  x.save(); forme(); x.fillStyle = '#fff'; x.fill(); x.clip(); const ix = cx + px * L, iy = cy + .02 + py * .2, R = .155 * rp, rond = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
  rond(ix, iy, R, ENCRE); rond(ix, iy, R * .83, '#3d2010'); rond(ix, iy - R * .32, R * .5, '#6b3a1c'); rond(ix, iy, R * .48, ENCRE); rond(ix + R * .36, iy + R * .3, R * .24, '#fff');
  x.restore(); x.strokeStyle = ENCRE; x.lineWidth = .034; forme(); x.stroke(); x.lineWidth = .088; x.beginPath(); x.moveTo(...dedans); haut(); x.stroke();
}
// Une mèche roulée : un boudin avec de petits bourrelets.
function roulee(pts, r0, r1, seg, k0 = .13, pas = 1.25) {
  const g = sausage(pts, r0, r1, seg, 12), P = g.attributes.position, N = g.attributes.normal, rangs = P.count / 13;
  for (let j = 0; j < rangs; j++) { const k = k0 * Math.sin(j * pas) * r0; for (let i = 0; i <= 12; i++) { const q = j * 13 + i; P.setXYZ(q, P.getX(q) + N.getX(q) * k, P.getY(q) + N.getY(q) * k, P.getZ(q) + N.getZ(q) * k); } } return g;
}

/** c : peau, levre, oeil (ouverture de base), sourcil (épaisseur), haut ('capuche' | 'tshirt'), cheveux(outils) */
function rappeur(c) {
  const root = new THREE.Group(), pose = atelier(), peauM = toon(c.peau), noirF = toon(NOIRF), gris = toon(GRIS), blanc = toon(BLANC), capuche = c.haut === 'capuche', haut = toon(capuche ? NOIR : 0xfaf8f2), hautF = toon(capuche ? NOIRF : 0xe6e2d8);

  /* jambes : jean noir large, ou short, mollets et chaussettes */
  const jambes = {};
  for (const s of [-1, 1]) {
    const j = noeud(root, s * .92, 3.0, 0), pied = noeud(j, 0, -2.2, 0);
    if (capuche) { pose(j, sausage([V(0, .3, 0), V(s * .04, -.9, .02), V(s * .08, -1.85, .04)], .86, .98, 16, 26), toon(0x3a4663), 'jambe' + s); }
    else { pose(j, sausage([V(0, -.6, 0), V(s * .05, -1.3, .02), V(s * .06, -1.9, .04)], .6, .56, 12, 24), peauM, 'mollet' + s, .8); pose(j, sausage([V(s * .055, -1.42, .03), V(s * .06, -1.95, .04)], .66, .66, 8, 24), blanc, 'chaussette' + s, .8); pose(j, new THREE.CylinderGeometry(.9, 1.06, 1.35, 30).translate(s * .03, -.4, .02), toon(c.short), 'short' + s);
      for (const [a, y, r] of [[-.5, -.2, .5], [.35, -.62, -.4], [1.1, -.25, .7], [-1.3, -.6, .2]]) { const R = 1.0 - y * .12, q = V(s * .03 + Math.sin(a) * R, y - .05, .02 + Math.cos(a) * R); for (const d of [-1, 0, 1]) { const f = pose(j, ball(V(0, .15, 0), .17, .42, 1, .2, 10), blanc, 0); f.position.copy(q); f.rotation.set(0, a, r + d * .85, 'YXZ'); } } } // feuilles de palmier
    pose(pied, (() => { const g = new THREE.SphereGeometry(1, 36, 22), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * .86, Math.max(-.32, P.getY(i) * .66), P.getZ(i) * 1.42); g.computeVertexNormals(); g.translate(s * .1, -.28, .42); return g; })(), blanc, 'basket' + s);
    pose(pied, (() => { const g = lathe([[.001, .13], [1, .13], [1.03, 0], [1, -.17], [.001, -.17]].reverse(), 1, 44); g.scale(.92, 1, 1.5); g.translate(s * .1, -.62, .42); return g; })(), toon(0xd7deea), 'semelle' + s, .7);
    for (const z of [.95, 1.25]) pose(pied, sausage([V(s * .1 - .3, .2 - (z - .95) * .55, z), V(s * .1, .3 - (z - .95) * .6, z + .03), V(s * .1 + .3, .2 - (z - .95) * .55, z)], .05, .05, 8, 6), toon(0xaab4c6), 0);
    jambes[s] = { j, pied };
  }

  /* buste */
  const corps = noeud(root, 0, 3.0, 0), prof = capuche ? [[.02, -.4], [1.62, -.36], [1.86, .0], [1.98, .7], [1.95, 1.5], [1.72, 2.5], [1.2, 3.1], [.75, 3.35], [.02, 3.45]] : [[.02, -.3], [1.8, -.28], [1.88, 0], [1.9, .8], [1.86, 1.7], [1.66, 2.55], [1.15, 3.08], [.72, 3.3], [.02, 3.4]], SZ = .8, R = y => interpole(prof, y), sur = (x, y, k = 0) => { const r = R(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  pose(corps, lathe(adoucit(prof), SZ), haut, 'buste'); pose(corps, sausage([V(0, 2.9, 0), V(0, 3.95, .05)], .72, .72, 8, 24), peauM, 'cou');
  if (capuche) {
    { const b = new THREE.TorusGeometry(1.76, .17, 10, 60); b.rotateX(Math.PI / 2); b.scale(1, 1.4, SZ); pose(corps, b, hautF, 'bas', .7).position.y = -.22; }
    pose(corps, sausage([V(-1.12, 2.62, .95), V(-1.46, 3.05, .1), V(-1.05, 3.3, -1.0), V(0, 3.25, -1.45), V(1.05, 3.3, -1.0), V(1.46, 3.05, .1), V(1.12, 2.62, .95)], .36, .36, 44, 16), haut, 'capuche'); pose(corps, ball(V(0, 2.8, -1.4), 1.0, 1.15, .9, .6, 26), haut, 'capuche');
    pose(corps, sausage([V(-1.1, 2.66, .9), V(-.62, 2.42, 1.22), V(0, 2.3, 1.36), V(.62, 2.42, 1.22), V(1.1, 2.66, .9)], .3, .3, 30, 16), haut, 'capuche');
    pose(corps, sausage([V(-.66, 2.95, .55), V(0, 2.62, 1.02), V(.66, 2.95, .55)], .2, .2, 20, 12), blanc, 'col', .6); // le bord du t-shirt blanc
    for (const p of [[sur(-1.0, .95, .03), sur(-.62, .28, .04)], [sur(1.0, .95, .03), sur(.62, .28, .04)], [sur(-1.0, .95, .03), sur(0, 1.02, .04), sur(1.0, .95, .03)]]) pose(corps, sausage(p.length < 3 ? [p[0], p[0].clone().lerp(p[1], .5).add(V(0, 0, .05)), p[1]] : p, .045, .045, 14, 6), toon(0x0f1118), 0); // poche ventrale
  } else {
    { const b = new THREE.TorusGeometry(.8, .13, 10, 44); b.rotateX(Math.PI / 2 - .12); b.scale(1, 1, .9); pose(corps, b, hautF, 'col', .6).position.set(0, 3.06, .06); }
    for (const [x0, h, k, r] of [[-1.05, .72, .14, .075], [-.72, 1.02, -.12, .085], [-.36, .78, .13, .08], [0, 1.12, -.13, .09], [.36, .8, .13, .08], [.72, 1.05, -.12, .085], [1.05, .7, .13, .075]]) pose(corps, sausage(Array.from({ length: 10 }, (_, i) => { const u = i / 9; return sur(x0 + k * Math.sin(u * 5), 1.0 + u * h, .03); }), r * 1.7, .015, 26, 8), toon(0x14161f), 0); // flammes noires sur la poitrine
    pose(corps, sausage(Array.from({ length: 13 }, (_, i) => sur(-1.12 + i / 12 * 2.24, 1.0 + .05 * Math.sin(i * 1.6), .03)), .07, .07, 40, 8), toon(0x14161f), 0);
  }

  /* bras, mains à quatre doigts ; l'index se tend seul */
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.46, 2.5, 0), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    if (capuche) { pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .68, .68, 12, 24), haut, 'manche' + s); pose(el, sausage([V(0, 0, 0), V(0, -.78, 0)], .68, .7, 8, 24), haut, 'manche' + s); pose(wr, new THREE.CylinderGeometry(.56, .54, .3, 28), hautF, 'poignet' + s, .7); }
    else { pose(sh, sausage([V(0, 0, 0), V(0, -up * .86, 0)], .72, .8, 12, 26), haut, 'manche' + s); pose(sh, sausage([V(0, -.7, 0), V(0, -up, 0)], .5, .48, 6, 22), peauM, 'avant' + s); pose(el, sausage([V(0, 0, 0), V(0, -1.05, 0)], .48, .4, 10, 22), peauM, 'avant' + s); }
    pose(hand, ball(V(0, -.36, 0), .54, 1, 1, .72, 28), peauM, capuche ? 'main' + s : 'avant' + s);
    const M = capuche ? 'main' + s : 'avant' + s, doigts = noeud(hand, 0, -.62, 0), plies = noeud(hand, 0, -.62, 0), X = [-.33, -.11, .11, .33];
    pose(doigts, merge(X.map(x => sausage([V(x, 0, 0), V(x * 1.08, -.3, .03), V(x * 1.08, -.52, .09)], .155, .14, 10, 12))), peauM, M); pose(plies, merge(X.map(x => ball(V(x, -.02, .2), .19, .9, 1.05, 1.1, 14))), peauM, M);
    const index = noeud(hand, 0, -.62, 0); pose(index, sausage([V(-s * .36, .1, .06), V(-s * .38, -.45, .06), V(-s * .38, -.98, .06)], .2, .17, 12, 14), peauM, M);
    const thumb = noeud(hand, -s * .36, -.22, .2); pose(thumb, sausage([V(0, 0, 0), V(-s * .26, -.18, .1), V(-s * .4, -.4, .12)], .18, .15, 10, 14), peauM, 'pouce' + s, .7);
    bras[s] = { sh, el, wr, hand, thumb, geste(q) { doigts.visible = !q; plies.visible = !!q; index.visible = q === 1; } };
  }

  /* tête */
  const cou = noeud(corps, 0, 3.55, .05), tete = noeud(cou), RT = 2.12, FT = [.9, 1.04, .92], crane = noeud(tete, 0, 1.78, .05), peau = tetePeinte(pose, crane, FT, peauM, 'tete'); crane.scale.setScalar(RT);
  for (const m of peau.m) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) P.setX(i, P.getX(i) * (1 - (c.menton ?? .1) * y * y)); } m.geometry.computeVertexNormals(); }
  pose(crane, ball(V(0, -.27, .87), .14, 1.45, .8, .8, 20), peauM, 'tete');
  if (c.oreilles) for (const s of [-1, 1]) { pose(crane, ball(V(s * .9, -.12, .02), .2, .55, 1.15, .8, 20), peauM, 'oreille' + s, .7); pose(crane, ball(V(s * .97, -.34, .1), .07, 1, 1, 1, 14), toon(0xeaf4ff, 0xbfe0ff, .4), 'boucle' + s, .4); }
  const meches = []; c.cheveux({ pose, crane, tete, RT, meches, noeud });
  const collier = noeud(corps); c.bijoux?.({ pose, corps: collier, sur, R, SZ });

  const levre = c.levre, cy = -.6;
  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, locks: meches,
    visage(nom = 'cool', parle = 0, cligne = 0) {
      const m = typeof nom === 'string' ? MINES[nom] ?? MINES.cool : nom;
      peau.peint(x => {
        for (const s of [-1, 1]) { const i = s > 0 ? 1 : 0, ex = s * .345, ey = -.06; oeilAmande(x, ex, ey, s, m.oeil, cligne, m.oeil.ouvre > 1 ? 1 : c.oeil ?? 1); const y = .2 + m.leve[i], p = Math.tan(m.sourcils[i]); trace(x, c.sourcil ?? .125, c.poil, [ex - s * .22, y - p * .22 - .01], [ex + s * .06, y + .03], [ex + s * .27, y + p * .16 - .03]); }
        trace(x, .05, ENCRE, [-.16, -.3], [-.11, -.36], [-.03, -.345], [.03, -.345], [.11, -.36], [.16, -.3]);
        if (c.duvet) { trace(x, .035, 'rgba(18,12,10,.55)', [-.2, cy + .12], [-.05, cy + .15], [.05, cy + .15], [.2, cy + .12]); x.fillStyle = 'rgba(18,12,10,.5)'; x.beginPath(); x.ellipse(0, cy - .29, .1, .035, 0, 0, TAU); x.fill(); }
        const cavite = (w, h, dents) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .02); x.quadraticCurveTo(0, cy + .07, w, cy + .04); x.bezierCurveTo(w * .9, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .9, cy - h * .8, -w, cy + .02); x.closePath(); }; f(); x.lineWidth = .1; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#f0609f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .42, 0, 0, TAU); x.fill(); if (dents) { x.fillStyle = '#fff'; x.fillRect(-w, cy - .06, w * 2, .22); } x.restore(); x.lineWidth = .05; x.strokeStyle = ENCRE; f(); x.stroke(); };
        const fermee = d => { x.fillStyle = levre; x.beginPath(); x.moveTo(-.23, cy); x.quadraticCurveTo(-.1, cy + .06, 0, cy + .02); x.quadraticCurveTo(.12, cy + .07, .27, cy + d); x.quadraticCurveTo(.06, cy - .27, -.23, cy); x.fill(); x.strokeStyle = ENCRE; x.lineWidth = .065; x.beginPath(); x.moveTo(-.24, cy); x.quadraticCurveTo(.03, cy - .1, .29, cy + d); x.stroke(); if (d > .05) trace(x, .055, ENCRE, [.26, cy + d + .05], [.33, cy + d - .04]); };
        switch (m.bouche) {
          case 'parle': parle > .1 ? cavite(.2 + .08 * parle, .08 + .22 * parle, true) : fermee(.05); break;
          case 'sourire': if (c.sourireDents) { grand(x); break; } fermee(.11); break;
          case 'dents': grand(x); break;
          case 'plat': fermee(0); break;
          case 'triste': trace(x, .07, ENCRE, [-.2, cy - .1], [-.08, cy - .01], [.08, cy - .01], [.2, cy - .1]); break;
          case 'chante': cavite(.17 + .03 * parle, .17 + .12 * parle); break;
          case 'o': cavite(.13, .21); break;
          case 'rire': cavite(.35, .3, true); break;
        }
        function grand(k) { const f = () => { k.beginPath(); k.moveTo(-.37, cy + .1); k.quadraticCurveTo(0, cy - .03, .37, cy + .1); k.bezierCurveTo(.3, cy - .14, .15, cy - .21, 0, cy - .21); k.bezierCurveTo(-.15, cy - .21, -.3, cy - .14, -.37, cy + .1); k.closePath(); }; f(); k.lineWidth = .11; k.strokeStyle = levre; k.stroke(); k.fillStyle = '#fff'; k.fill(); k.lineWidth = .05; k.strokeStyle = ENCRE; f(); k.stroke(); trace(k, .05, ENCRE, [-.43, cy + .14], [-.35, cy + .07]); trace(k, .05, ENCRE, [.43, cy + .14], [.35, cy + .07]); }
      });
    },
    // bras : [écart, avant, coude, torsion, avant-bras, geste (1 = doigt pointé, 2 = poing), pouce], comme la mascotte
    pose(p = {}) {
      const q = p.squash ?? 0; corps.scale.set(1 + q * .5, 1 - q, 1 + q * .5); corps.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) { const a = (s < 0 ? p.right : p.left) ?? [.3, .05, .06, 0, .3]; plieBras(bras[s], s, a); bras[s].geste(a[5] ?? 0); bras[s].thumb.rotation.z = a[6] ?? 0; const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; jambes[s].j.rotation.set(-l[0], 0, s * (l[1] || .04)); jambes[s].pied.rotation.x = l[2] ?? 0; jambes[s].j.position.y = 3.0 + (l[3] ?? 0); }
    },
    sway(t, k = 1) { meches.forEach((l, i) => l.g.rotation.set(.035 * k * Math.sin(t * 2.6 + i * .4), 0, .05 * k * Math.sin(t * 2.1 + l.a))); },
  };
  api.pose(); api.visage(); return api;
}

/* ---------- Luh Tyler ---------- */
export const luhTyler = () => rappeur({ peau: 0xc98f66, levre: '#b5645a', poil: '#20140f', haut: 'capuche', oreilles: true, oeil: .8, sourcil: .115, menton: .05, sourireDents: true,
  cheveux({ pose, crane, tete, RT, meches, noeud: nd }) {
    const brun = toon(0x3a251c), brunC = toon(0x4e3226), sur = (a, h, k) => { const q = Math.sqrt(Math.max(0, 1 - h * h)); return V(Math.sin(a) * q * k * .97, h * k * (h > 0 ? 1.08 : .9) + .2, Math.cos(a) * q * k * .97 - .1); };
    pose(crane, ball(V(0, .2, -.16), .98, 1.0, .98, .95, 40), brun, 'masse');
    // la masse : de grosses boucles rondes, plus larges en haut et sur les côtés
    const L = [], h = rng(12); for (let l = 0; l < 6; l++) { const y = [.99, .8, .5, .16, -.16, -.42][l], n = [1, 7, 12, 12, 9, 6][l]; for (let i = 0; i < n; i++) { const o = l > 1 ? [0, 0, .8, 1.0, 1.5, 1.9][l] : 0, a = n === 1 ? 0 : o ? o + (i + .5) / n * (TAU - 2 * o) : (i + l * .5) / n * TAU; L.push([a, y, (l < 3 ? .3 : .22) + .07 * h(), l]); } }
    pose(crane, merge(L.map(([a, y, r]) => ball(sur(a, y, 1.06), r, 1, 1, 1, 16))), brun, 'masse');
    // des tire-bouchons posés dessus, chacun avec son trait
    L.forEach(([a, y, r, l], i) => { const c = sur(a, y, 1.03 + r * .82), t = h() * 6, b = Array.from({ length: 9 }, (_, j) => { const u = j / 8 * 5.2 + t, k = r * .62 * (1 - j * .075); const e1 = V(Math.cos(a), 0, -Math.sin(a)), n = c.clone().sub(V(0, .16, -.1)).normalize(), e2 = n.clone().cross(e1).normalize(); return c.clone().addScaledVector(e1, Math.cos(u) * k).addScaledVector(e2, Math.sin(u) * k).addScaledVector(n, j * .012); }); pose(crane, sausage(b, .085, .05, 26, 8), i % 2 ? brunC : brun, 'boucle' + i, .3); });
    // les torsades sur le front
    [[-.8, 1.0, .2], [-.5, .72, .2], [-.12, .95, .22], [.24, .5, .2], [.5, .98, .22], [.76, 1.15, .21], [.98, 1.3, .2], [-1.02, 1.05, .19]].forEach(([a, l, r], i) => { const o = V(Math.sin(a) * RT * .93, 1.78 + RT * .6, Math.cos(a) * RT * .93 + .1), g = nd(tete, o.x, o.y, o.z), d = V(Math.sin(a), 0, Math.cos(a)), q = (k, y, w = 0) => d.clone().multiplyScalar(k).add(V(w, y, 0)); pose(g, roulee([q(-.45, .35), q(.05, .12), q(.16, -l * .45, .05 * (i % 2 ? 1 : -1)), q(.1, -l)], r, r * .72, 34, .2, 1.05), i % 2 ? brun : brunC, 'tors' + i, .45); meches.push({ g, a, L: l }); });
  },
  bijoux({ pose, corps }) {
    const ch = chaine({ maillons: 34, gros: .17, long: .36 }); corps.add(ch); ch.suit(new THREE.CatmullRomCurve3([V(-.86, 3.25, -.1), V(-1.0, 2.85, .86), V(-.78, 2.1, 1.52), V(-.4, 1.62, 1.72), V(0, 1.45, 1.78), V(.4, 1.62, 1.72), V(.78, 2.1, 1.52), V(1.0, 2.85, .86), V(.86, 3.25, -.1)], false, 'centripetal'), p => V(p.x * .5, .1, 1).normalize());
    ch.traverse(q => { if (q.isMesh && q.userData.piece) q.userData.perso = true; });
    const p = noeud(corps, 0, .72, 1.76), glace = toon(0xdff3ff, 0x9fd6ff, .25), g0 = pose(p, rbox(1.02, .92, .2, .12), or(), 'pend', .7, true); g0.position.z = 0; pose(p, rbox(.86, .76, .2, .08), glace, 'glace', .4, true).position.z = .06;
    const eclat = new THREE.MeshBasicMaterial({ color: 0xffffff }), eclatB = new THREE.MeshBasicMaterial({ color: 0x8fcdfa }); for (let i = 0; i < 20; i++) pose(p, rbox(.11, .11, .08, .03), (i * 7) % 3 ? eclat : eclatB, 0).position.set(((i % 5) - 2) * .165, (Math.floor(i / 5) - 1.5) * .165, .18);
    pose(p, rbox(.24, .34, .16, .07), or(), 'belière', .5, true).position.set(0, .56, 0);
  } });

/* ---------- 310babii ---------- */
export const babii310 = () => rappeur({ peau: 0x8f5836, levre: '#8c4640', poil: '#120c0a', haut: 'tshirt', short: 0x1f9d55, oeil: .66, sourcil: .14, menton: .04, duvet: true,
  cheveux({ pose, crane, tete, RT, meches, noeud: nd }) {
    const noir = toon(0x201b1e), clair = toon(0x322a2e); pose(crane, ball(V(0, .15, -.12), 1.0, .94, 1.0, .94, 48), noir, 'cuir', .6);
    // Une lock suit le crâne depuis la raie, puis tombe jusqu'à la mâchoire. La partie qui tombe pivote pour bouger.
    const meche = ({ a, a0 = a, th0 = .2, th1 = 1.45, L, r = .2, dehors = 0, ecart = .15, m = noir }) => {
      const n = 'lock' + meches.length, RX = RT * 1.03 + dehors, RY = RT * 1.06 + dehors, sur = u => { const th = th0 + (th1 - th0) * u, b = a0 + (a - a0) * Math.min(1, u * 1.15); return V(Math.sin(th) * Math.sin(b) * RX, 1.98 + Math.cos(th) * RY, Math.sin(th) * Math.cos(b) * RX * .97 - .1); };
      const arc = Array.from({ length: 8 }, (_, i) => sur(i / 7)), o = arc[7], d = V(Math.sin(a), 0, Math.cos(a)), g = nd(tete, o.x, o.y, o.z), q = k => d.clone().multiplyScalar(k);
      pose(tete, roulee(arc, r * .9, r, 26), m, n, .42); pose(g, roulee([V(0, 0, 0), q(.06 + ecart * .4).setY(-L * .25), q(.1 + ecart * .8).setY(-L * .6), q(ecart * .75).setY(-L)], r, r * .8, 30), m, n, .42); meches.push({ g, a, L });
    };
    for (let i = 0; i < 19; i++) { const u = i / 18, a = .98 + u * (TAU - 1.96), h = Math.sin(i * 7.3) * .5 + .5; meche({ a, th0: .3, L: 1.75 + h * .5, ecart: .1 + .1 * h, m: i % 3 === 1 ? clair : noir }); }
    for (let i = 0; i < 17; i++) { const u = i / 16, a = 1.1 + u * (TAU - 2.2), h = Math.sin(i * 4.1 + 1) * .5 + .5; meche({ a, th0: .1, L: 1.25 + h * .6, dehors: .17, ecart: .26, m: i % 4 ? noir : clair }); }
    for (const s of [-1, 1]) { meche({ a: s * .78, a0: s * .16, th0: .4, th1: 1.28, L: 1.45 + (s > 0 ? .3 : 0), dehors: .1, ecart: .14, r: .18, m: clair }); meche({ a: s * .98, a0: s * .2, th0: .3, th1: 1.4, L: 1.85, dehors: .2, ecart: .26, r: .2 }); meche({ a: s * 1.2, a0: s * .3, th0: .2, th1: 1.42, L: 1.7, dehors: .28, ecart: .34, r: .2 }); }
    meche({ a: -.5, a0: -.06, th0: .28, th1: 1.12, L: .62, dehors: .12, ecart: .1, r: .15 });
  } });
