// Les rappeurs cités dans les reels, en personnages : chacun reprend un détail vrai de sa photo (capuche et bonnet, tresses rouges, masque…).
// Règle du propriétaire (29/12/2026) : un rappeur dont on parle est créé en 3D. Même corps que fflex.js, même façon de poser que la mascotte.
// rappeur(font, 'mf-doom') → { root, pose(p), visage(nom, parle, cligne), sway(t) }. Pieds à y = 0, regard vers +z, environ 11,4 de haut. Aucun logo de marque.
import * as THREE from 'three';
import { V, toon, rbox } from './decors.js';
import { merge, ball, sausage, lathe } from './mascotte.js';
import { atelier, noeud, tetePeinte, trace, plieBras, interpole, adoucit, veste } from './personnages.js';
import { mot } from './objets.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14';
const TEINTE = { peau: 0xd69a6c, noir: 0x2a2c36, noirF: 0x1d1f28, gris: 0x8d93a3, creme: 0xf1e6cd, cremeF: 0xd8c8a4, argent: 0xdfe5ee, miel: 0xa8692f, mielC: 0xcf9446, racine: 0x211815, blanc: 0xffffff };
const T = TEINTE;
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
function lock(pts, r0, r1, seg, de, a, clair, [RACINE, MIEL, CLAIR]) {
  const g = sausage(pts, r0, r1, seg, 12), P = g.attributes.position, N = g.attributes.normal, rangs = P.count / 13, C = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let j = 0; j < rangs; j++) { const k = .13 * Math.sin(j * 1.25) * r0, u = de + (a - de) * j / (rangs - 1); c.copy(RACINE).lerp(clair ? CLAIR : MIEL, THREE.MathUtils.smoothstep(u, .16, .56)); c.lerp(CLAIR, .75 * THREE.MathUtils.smoothstep(u, .72, 1)); for (let i = 0; i <= 12; i++) { const q = j * 13 + i; P.setXYZ(q, P.getX(q) + N.getX(q) * k, P.getY(q) + N.getY(q) * k, P.getZ(q) + N.getZ(q) * k); c.toArray(C, q * 3); } }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}

export const RAPPEURS = {
  // Parka noire, capuche relevée, bonnet vert, lunettes fumées, deux vanilles qui dépassent.
  'central-cee': { peau: 0xe2ae86, levre: '#b5695f', haut: 0x23262f, hautF: 0x15171e, tshirt: 0x3a3f4b, capuche: 'haute', bonnet: 0x27493a, lunettes: '#7a3b46', ouverte: false, cheveux: [0x17110f, 0x241a16, 0x33251e],
    coiffe: m => { for (const s of [-1, 1]) { m({ a: s * .62, a0: s * .5, th0: .9, th1: 1.12, L: .95, r: .13, dehors: .05, ecart: .02 }); m({ a: s * .84, a0: s * .8, th0: .9, th1: 1.16, L: 1.15, r: .13, dehors: .04, ecart: .02 }); } } },
  // Tresses rouge orangé avec des perles claires au bout, sweat orange.
  'lil-yachty': { peau: 0x8c583b, levre: '#7c4038', haut: 0xf4581c, hautF: 0xc23f0d, tshirt: 0xf4581c, capuche: 'basse', ouverte: false, cheveux: [0xa81a0c, 0xdc2c14, 0xff5a26], perles: 0xdfeefc,
    coiffe: m => { for (let i = 0; i < 17; i++) { const u = i / 16, h = Math.sin(i * 5.3) * .5 + .5; m({ a: 1.0 + u * (TAU - 2.0), th0: .25, th1: 1.4, L: 1.7 + h * .5, r: .2, ecart: .16 }); } for (const [a, a0, L, d] of [[-.98, -.3, 1.9, .16], [-.66, -.2, 1.25, .2], [-.34, -.1, .75, .22], [.3, .1, .7, .22], [.64, .2, 1.2, .2], [.98, .3, 1.8, .16]]) m({ a, a0, th0: .12, th1: 1.06, L, r: .18, dehors: d, ecart: .1 }); } },
  // Le masque de métal, sous une capuche.
  'mf-doom': { peau: 0x8c583b, levre: '#7a443a', haut: 0x6d7443, hautF: 0x4d522d, tshirt: 0x4a3a26, taches: [0x3f4526, 0xa39363, 0x57432b], capuche: 'haute', ouverte: false, masque: true, cheveux: [0x17110f, 0x241a16, 0x33251e], coiffe: () => {} },
  // Boucles hautes, veste argentée, jabot crème.
  'lil-nas-x': { peau: 0x875436, levre: '#8f4a48', haut: 0xb9c3d6, hautF: 0x8f9bb3, tshirt: 0xf6e9c6, jabot: 0xfbf0cf, strass: true, ouverte: true, cheveux: [0x15100e, 0x241a16, 0x33251e], boucles: true, coiffe: () => {} },
  // Tresses collées, t-shirt blanc, grosse chaîne et médaillon.
  'pop-smoke': { peau: 0x7f4d33, levre: '#7c4038', haut: 0xffffff, hautF: 0xdfe5ee, tshirt: 0xffffff, court: true, chaine: .16, medaillon: 0xe6edf8, bracelet: true, cheveux: [0x120d0c, 0x1d1513, 0x2a1f1a], collees: true,
    coiffe: m => { for (const a of [2.0, 2.45, 2.9, 3.35, 3.8, 4.28]) m({ a, th0: 1.2, th1: 1.62, L: 1.5, r: .16, ecart: .12 }); } },
  // Locks courtes qui partent dans tous les sens, t-shirt noir à dessin rouge, chaîne argentée.
  'playboi-carti': { peau: 0xb87c54, levre: '#93534a', haut: 0x20232c, hautF: 0x14161d, tshirt: 0x20232c, court: true, dessin: true, chaine: .13, cheveux: [0x15100e, 0x2b1b14, 0x6a3a22],
    coiffe: m => { for (let i = 0; i < 18; i++) { const u = i / 17, h = Math.sin(i * 7.3) * .5 + .5; m({ a: .95 + u * (TAU - 1.9), th0: .2, th1: 1.12 + .3 * h, L: 1.0 + h * .7, r: .19, dehors: .1 + .2 * h, ecart: .42 + .3 * h }); } for (let i = 0; i < 9; i++) m({ a: i * .7 + .3, th0: .05, th1: .62, L: .5, r: .18, dehors: .22, ecart: .7 }); for (const [a, L] of [[-.8, 1.0], [-.45, .55], [.4, .5], [.78, .95]]) m({ a, a0: a * .3, th0: .1, th1: 1.02, L, r: .16, dehors: .2, ecart: .4 }); } },
  // Locks noires jusqu'à la mâchoire, t-shirt noir, grosse chaîne argentée et médaillon, moustache fine.
  'lil-baby': { peau: 0x9c6440, levre: '#8d4a42', haut: 0x262933, hautF: 0x171920, tshirt: 0x262933, court: true, chaine: .17, medaillon: 0xe6edf8, bracelet: true, moustache: '#1f130d', cheveux: [0x120d0c, 0x1f1613, 0x2d211b],
    coiffe: m => { for (let i = 0; i < 17; i++) { const u = i / 16, h = Math.sin(i * 6.1) * .5 + .5; m({ a: 1.12 + u * (TAU - 2.24), th0: .22, th1: 1.34, L: 1.25 + h * .5, r: .2, dehors: .06, ecart: .16 + .1 * h }); } for (const [a, a0, L, d] of [[-1.0, -.35, 1.35, .16], [-.7, -.2, .7, .2], [.42, .12, .5, .22], [.72, .22, .8, .2], [1.0, .35, 1.3, .16]]) m({ a, a0, th0: .1, th1: 1.04, L, r: .17, dehors: d, ecart: .14 }); } },
  // Locks courtes qui se dressent et retombent, pointes miel et framboise, t-shirt blanc à pois noirs, moustache et bouc, montre argentée.
  'juice-wrld': { peau: 0xa9704a, levre: '#96554a', haut: 0xffffff, hautF: 0xe3e9f2, tshirt: 0xffffff, court: true, pois: true, bracelet: true, moustache: '#2a1a13', bouc: '#2a1a13', cheveux: [0x17110f, 0x6b4128, 0xd49a5c], cheveux2: [0x17110f, 0xb02a50, 0xff5f86],
    coiffe: m => { for (let i = 0; i < 17; i++) { const u = i / 16, h = Math.sin(i * 6.7) * .5 + .5; m({ a: 1.05 + u * (TAU - 2.1), th0: .18, th1: 1.08 + .3 * h, L: .7 + h * .6, r: .18, dehors: .1 + .18 * h, ecart: .4 + .22 * h, teinte: i % 3 === 1 }); } for (let i = 0; i < 9; i++) m({ a: i * .7 + .2, th0: .04, th1: .55, L: .42, r: .17, dehors: .3, ecart: .75, teinte: i % 2 }); for (const [a, L, t] of [[-.85, .85, 1], [-.5, .4, 0], [.38, .55, 1], [.62, .4, 0], [.88, .8, 0]]) m({ a, a0: a * .3, th0: .1, th1: 1.0, L, r: .155, dehors: .22, ecart: .36, teinte: t }); } },
  // Locks cuivrées puis blondes jusqu'à la mâchoire, lunettes noires rectangulaires, anneau au nez, grosses chaînes, veste noire et grise.
  'lil-uzi-vert': { peau: 0x84523a, levre: '#84483f', haut: 0x2a2e3a, hautF: 0x9aa5b8, tshirt: 0x1d2028, chaine: .19, medaillon: 0xe6edf8, ouverte: true, lunettesNoires: true, anneau: true, cheveux: [0x4a2414, 0xa9582a, 0xe0a552],
    coiffe: m => { for (let i = 0; i < 16; i++) { const u = i / 15, h = Math.sin(i * 5.3) * .5 + .5; m({ a: 1.12 + u * (TAU - 2.24), th0: .2, th1: 1.34, L: 1.35 + h * .6, r: .2, dehors: .07, ecart: .2 + .14 * h, clair: i % 3 === 0 }); } for (const [a, a0, L] of [[-1.0, -.2, 1.5], [-.86, -.1, 1.05], [.86, .1, 1.0], [1.0, .2, 1.45]]) m({ a, a0, th0: .12, th1: 1.1, L, r: .18, dehors: .15, ecart: .22, clair: L < 1.2 }); } },
  // Bonnet noir, cheveux châtains mi-longs derrière les oreilles, fine moustache, sweat noir, chaîne argentée.
  'tommy-richman': { peau: 0xf0c3a0, levre: '#c0756c', haut: 0x262933, hautF: 0x171920, tshirt: 0x262933, capuche: 'basse', bonnet: 0x2f323d, repli: true, moustache: '#8a5a38', chaine: .11, ouverte: false, cheveux: [0x5a3823, 0x7a4e31, 0x93623f],
    coiffe: m => { for (const s of [-1, 1]) for (const [a, L] of [[1.3, .75], [1.62, 1.05], [1.95, 1.2], [2.3, 1.25], [2.7, 1.25]]) m({ a: s * a, th0: .9, th1: 1.5, L, r: .23, ecart: .14 }); m({ a: Math.PI, th0: .9, th1: 1.5, L: 1.25, r: .24, ecart: .14 }); } },
};

export function rappeur(font, nom) {
  const S = RAPPEURS[nom], ouverte = S.ouverte, creme = false, CH = S.cheveux.map(c => new THREE.Color(c)), CH2 = S.cheveux2?.map(c => new THREE.Color(c));
  const root = new THREE.Group(), pose = atelier(), peauM = toon(S.peau), noirF = toon(T.noirF), gris = toon(T.gris), blanc = toon(T.blanc), dessous = toon(S.tshirt), haut = toon(S.haut), hautF = toon(S.hautF), double = haut.clone(); double.side = THREE.DoubleSide;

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
  pose(corps, lathe(adoucit(prof), SZ), dessous, 'tshirt');
  const ouvre = y => ouverte ? .3 + .1 * Math.sin(Math.max(0, y) / 3 * Math.PI) : .035, RV = y => R(y) + .16 + (y < .1 ? -.05 : 0);
  if (!S.court) pose(corps, veste(RV, ouvre, -.3, 3.0, SZ), double, 'veste');
  const bord = (s, y, k = .19) => { const a = ouvre(y), r = R(y) + k; return V(s * Math.sin(a) * r, y, Math.cos(a) * r * SZ); };
  if (!S.court) for (const s of [-1, 1]) pose(corps, sausage(Array.from({ length: 12 }, (_, i) => bord(s, -.24 + i / 11 * 3.1)), .06, .06, 40, 8), gris, 'zip' + s, .45);
  if (!S.court) { const z = pose(corps, rbox(.13, .4, .08, .04), gris, 'tirette', .5, true); z.position.copy(bord(1, 1.5, .3)); }
  pose(corps, sausage([V(0, 3.0, 0), V(0, 3.9, .05)], .72, .72, 8, 24), peauM, 'cou');
  if (!S.court && !S.capuche) { const col = noeud(corps, 0, 3.0, .02); pose(col, veste(y => 1.16 - y * .16, () => .5, 0, .7, .92), double, 'veste'); }
  if (S.court) pose(corps, sausage(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return V(Math.sin(a) * .92, 3.12 - .16 * Math.cos(a), Math.cos(a) * .82 + .05); }), .1, .1, 48, 8), hautF, 'encol', .5);
  if (S.taches) { let k = 0; for (const [x, y] of [[-1.1, .5], [-.6, 1.35], [-1.15, 2.1], [.55, .4], [1.15, 1.2], [.7, 2.0], [-.35, 2.5], [.2, 1.1]]) { const p = sur(x, y, .13), c = S.taches[k++ % 3]; pose(corps, ball(p, .36, 1.25, .7, .3, 14), toon(c), 'tache' + k, 0).userData.sansTrait = true; } }
  if (S.pois) for (let i = 0; i < 34; i++) { const l = Math.floor(i / 7), y = .25 + l * .58, b = ((i % 7) - 3) * .4 + (l % 2) * .2, q = R(y) + .03; pose(corps, ball(V(Math.sin(b) * q, y, Math.cos(b) * q * SZ), .085, 1, 1, .5, 10), toon(0x14161f), 'pois' + i, 0).userData.sansTrait = true; }
  if (S.strass) for (let i = 0; i < 46; i++) { const h = Math.sin(i * 12.9) * .5 + .5, y = .1 + 2.6 * ((i * .618) % 1), s = i % 2 ? 1 : -1, b = s * (.62 + 1.1 * h), q = R(y) + .17; pose(corps, ball(V(Math.sin(b) * q, y, Math.cos(b) * q * SZ), .055, 1, 1, .6, 8), blanc, 'strass', 0).userData.sansTrait = true; }
  if (S.jabot) for (let j = 0; j < 3; j++) { const y = 2.95 - j * .5, l = .62 - j * .08; pose(corps, sausage(Array.from({ length: 11 }, (_, i) => { const u = i / 10 * 2 - 1; return V(u * l, y - .16 * (1 - u * u) + .07 * Math.cos(i * 3.1), SZ * R(y) + .16 + .1 * (1 - u * u)); }), .17, .17, 30, 10), toon(S.jabot), 'jabot' + j, .5); }
  if (S.dessin) { const rouge = toon(0xd8202c), B = [[-.8, 1.95], [-.35, 1.45], [0, 1.9], [.35, 1.45], [.8, 1.95]]; pose(corps, sausage(B.map(([x, y]) => sur(x, y, .05)), .13, .13, 30, 8), rouge, 'dessin', .4); pose(corps, sausage([[-.55, 1.05], [0, .85], [.55, 1.05]].map(([x, y]) => sur(x, y, .05)), .1, .1, 20, 8), blanc, 'dessinb', .4); }

  if (S.capuche) { // capuche : le tour des épaules, et le volume derrière la nuque quand elle est baissée
    pose(corps, sausage([V(-1.12, 2.62, .95), V(-1.42, 3.0, .1), V(-1.0, 3.2, -1.0), V(0, 3.15, -1.45), V(1.0, 3.2, -1.0), V(1.42, 3.0, .1), V(1.12, 2.62, .95)], .3, .3, 44, 16), haut, 'capuche');
    if (S.capuche === 'basse') pose(corps, ball(V(0, 2.75, -1.35), .95, 1.15, .9, .6, 26), haut, 'capuche');
  }
  // chaîne argentée : de petites perles qui descendent sur le t-shirt
  if (S.chaine) { const c = new THREE.CatmullRomCurve3([V(-.72, 3.3, .5), sur(-.52, 2.75, .06), sur(-.24, 2.38, .07), sur(0, 2.28, .08), sur(.24, 2.38, .07), sur(.52, 2.75, .06), V(.72, 3.3, .5)]); pose(corps, merge(c.getSpacedPoints(20).map(q => ball(q, S.chaine, 1, 1, 1, 12))), toon(T.argent), 'chaine', .2); if (S.medaillon) { pose(corps, ball(sur(0, 1.72, .16), .46, 1, 1, .35, 28), toon(S.medaillon), 'medaillon', .6); pose(corps, ball(sur(0, 1.72, .3), .26, 1, 1, .3, 20), toon(T.argent), 'medaillonb', .4); } }

  /* bras : manches, mains à quatre doigts ; l'index se tend seul */
  const bras = {};
  for (const s of [-1, 1]) {
    const sh = noeud(corps, s * 1.42, 2.55, 0), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -1.0, 0), hand = noeud(wr, 0, -.16, 0);
    pose(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .66, .68, 12, 24), haut, 'manche' + s); if (S.court) { pose(sh, new THREE.CylinderGeometry(.73, .75, .3, 28).translate(0, -up + .2, 0), hautF, 'ourlet' + s, .6); pose(el, sausage([V(0, -.05, 0), V(0, -.95, 0)], .5, .46, 8, 24), peauM, 'avantbras' + s); if (S.bracelet && s < 0) pose(wr, new THREE.CylinderGeometry(.53, .53, .24, 28), toon(T.argent), 'bracelet', .6); }
    else { pose(el, sausage([V(0, 0, 0), V(0, -.78, 0)], .68, .7, 8, 24), haut, 'manche' + s); pose(wr, new THREE.CylinderGeometry(.56, .54, .3, 28), hautF, 'poignet' + s, .7); }
    if (S.taches) [[-.5, .3], [.5, .1], [0, -.5]].forEach(([b, y], i) => { pose(el, ball(V(Math.sin(b) * .62, y - .3, Math.cos(b) * .62), .24, 1.2, .8, .4, 12), toon(S.taches[i]), 'tm' + s + i, 0).userData.sansTrait = true; });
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

  /* coiffure : une raie au milieu ; chaque lock suit le crâne, puis tombe. La partie qui tombe pivote pour bouger. */
  pose(crane, ball(V(0, .15, -.12), 1.0, .94, 1.0, .94, 48), toon(S.cheveux[0]), 'cuir', .6);
  const locks = [], cheveu = toon(0xffffff).clone(); cheveu.vertexColors = true;
  // a : angle où elle tombe (0 = devant), a0 : angle de sa racine, th0 : distance de la racine au sommet, L : longueur qui tombe, dehors : épaisseur au-dessus du crâne
  const meche = ({ a, a0 = a, th0 = .2, th1 = 1.5, L, r = .24, dehors = 0, ecart = .15, clair, onde = 0, teinte }) => {
    const CC = teinte && CH2 ? CH2 : CH;
    const n = 'lock' + locks.length, RX = RT * 1.03 + dehors, RY = RT * 1.06 + dehors, sur = u => { const th = th0 + (th1 - th0) * u, b = a0 + (a - a0) * Math.min(1, u * 1.15); return V(Math.sin(th) * Math.sin(b) * RX, 1.98 + Math.cos(th) * RY, Math.sin(th) * Math.cos(b) * RX * .97 - .1); };
    const arc = Array.from({ length: 8 }, (_, i) => sur(i / 7)), o = arc[7], d = V(Math.sin(a), 0, Math.cos(a)), dos = Math.max(0, -Math.cos(a)) * .4, part = RT * (th1 - th0) / (RT * (th1 - th0) + L), g = noeud(tete, o.x, o.y, o.z), q = k => d.clone().multiplyScalar(k);
    pose(tete, lock(arc, r * .92, r, 26, 0, part, clair, CC), cheveu, n, .42);
    const w = (v, k) => { v.x += onde * k; return v; }, bas = pose(g, lock([V(0, 0, 0), w(q(.06 + ecart * .4).setY(-L * .25), 1), w(q(.1 + ecart * .8 + dos).setY(-L * .6), -.7), w(q(ecart * .7 + dos).setY(-L), .8)], r, r * .84, 40, part, 1, clair, CC), cheveu, n, .42); bas.castShadow = !onde; if (S.perles) for (let k = 0; k < 2; k++) pose(g, ball(w(q(ecart * .7 + dos).setY(-L + .02 - k * .26 + .2), .8), r * 1.25, 1, .8, 1, 14), toon(S.perles), n + 'p' + k, .4); locks.push({ g, a, L });
  };
  S.coiffe(meche);
  if (S.collees) for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; pose(crane, sausage(Array.from({ length: 12 }, (_, k) => { const p = .95 - k / 11 * 2.5, c = Math.cos(p), x = u * .8 * (.72 + .28 * Math.sin(k / 11 * Math.PI)), q = Math.sqrt(Math.max(.02, 1 - x * x)); return V(x * .98, .16 + Math.cos(p) * q * .97, -.1 + Math.sin(p) * q * .97 * (p > 0 ? .86 : 1)); }), .085, .085, 40, 10), toon(S.cheveux[1]), 'tresse' + i, .45); }
  if (S.boucles) { const l = []; for (let i = 0; i < 120; i++) { const y = 1 - i / 119 * .82, a = i * 2.39996, q = Math.sqrt(1 - y * y), z = Math.cos(a) * q; if (z > .55 && y < .62) continue; const haut2 = .22 * Math.max(0, y); l.push(ball(V(Math.sin(a) * q * (.98 + .04 * Math.sin(i * 3)), .22 + y * (.98 + haut2) + haut2, z * .98 - .1), .15 + .035 * Math.sin(i * 5.1), 1, 1, 1, 10)); } pose(crane, merge(l), toon(S.cheveux[1]), 'boucles', .8); }
  if (S.bonnet) { pose(crane, new THREE.SphereGeometry(1.06, 40, 24, 0, TAU, 0, 1.12).translate(0, .06, -.02), toon(S.bonnet), 'bonnet', .8); pose(crane, (S.repli ? new THREE.TorusGeometry(.93, .13, 14, 60).rotateX(Math.PI / 2).scale(1, 1.7, 1).translate(0, .56, -.02) : new THREE.TorusGeometry(.965, .1, 14, 60).rotateX(Math.PI / 2).translate(0, .5, -.02)), toon(S.bonnet), 'bonnetb', .8); }
  if (S.capuche === 'haute') { const m = haut.clone(); m.side = THREE.DoubleSide; const A = .98, r0 = 1.24, dy = .04, dz = -.14; pose(crane, new THREE.SphereGeometry(r0, 56, 36, 0, TAU, A, Math.PI - A).rotateX(Math.PI / 2).scale(1, 1.07, 1).translate(0, dy, dz), m, 'capuchon', .9); pose(crane, new THREE.TorusGeometry(Math.sin(A) * r0, .1, 14, 72).scale(1, 1.07, 1).translate(0, dy, Math.cos(A) * r0 + dz), hautF, 'bordcap', .8); if (S.taches) [[-.8, .75], [.85, .62], [-.3, 1.1], [.35, 1.1]].forEach(([x, y], i) => { const z = Math.sqrt(Math.max(.02, r0 * r0 - x * x - y * y / 1.15)) + dz + .01; pose(crane, ball(V(x, y + dy, Math.min(z, .45)), .17, 1.2, .85, .5, 12), toon(S.taches[i % 3]), 'tc' + i, 0).userData.sansTrait = true; }); }
  if (S.masque) { const or2 = toon(0xc9b27a), clairM = toon(0xe8d6a4); pose(crane, sausage([V(0, .78, .66), V(0, .5, .87), V(0, .16, .97), V(0, -.12, 1.04)], .06, .11, 24, 10), clairM, 'arete', .5); for (const s of [-1, 1]) { pose(crane, sausage([V(s * .06, .13, .98), V(s * .34, .24, .93), V(s * .66, .2, .74)], .075, .06, 20, 10), clairM, 'arcade' + s, .5); pose(crane, sausage([V(s * .55, -.22, .84), V(s * .42, -.52, .86), V(s * .3, -.86, .72)], .13, .09, 20, 10), or2, 'joue' + s, .6); } pose(crane, ball(V(0, .56, .87), .05, 1, 1, 1, 10), toon(0xe02a2a), 'rubis', .3); }

  if (S.lunettesNoires) { const n = toon(0x11131b), v = toon(0x2c3652); for (const s of [-1, 1]) { const q = pose(crane, rbox(.62, .36, .1, .05), n, 'lun' + s, .5); q.position.set(s * .37, -.05, .87); q.rotation.y = s * .3; const w = pose(crane, rbox(.5, .25, .06, .03), v, 'lunv' + s, .3); w.position.set(s * .375, -.05, .915); w.rotation.y = s * .3; pose(crane, sausage([V(s * .64, .02, .78), V(s * .9, .02, .4), V(s * .95, 0, .05)], .05, .05, 16, 8), n, 'lunb' + s, .4); } pose(crane, sausage([V(-.12, 0, .95), V(0, .03, .98), V(.12, 0, .95)], .05, .05, 10, 8), n, 'lunp', .4); }
  if (S.anneau) pose(crane, new THREE.TorusGeometry(.075, .024, 8, 20).translate(0, -.4, .98), toon(T.argent), 'anneau', 0).userData.sansTrait = true;

  const api = {
    root, corps, cou, head: tete, arms: bras, jambes, locks,
    visage(mine = 'cool', parle = 0, cligne = 0) {
      const m = MINES[mine];
      peau.peint(x => {
        if (S.masque) { x.fillStyle = '#c9b27a'; x.fillRect(-1.2, -1.2, 2.4, 2.4); x.fillStyle = '#' + S.peau.toString(16).padStart(6, '0'); x.beginPath(); x.moveTo(-.2, -.3); x.lineTo(.2, -.3); x.lineTo(.26, -1.2); x.lineTo(-.26, -1.2); x.closePath(); x.fill(); x.lineWidth = .05; x.strokeStyle = ENCRE; x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .335, -.05, .3, .2, 0, 0, TAU); x.fill(); x.stroke(); } }
        for (const s of [-1, 1]) {
          const i = s > 0 ? 1 : 0, ex = s * .335, ey = -.06; oeilAmande(x, ex, ey, s, m.oeil, cligne);
          if (S.masque || S.lunettes || S.lunettesNoires) continue;
          const y = .2 + m.leve[i], p = Math.tan(m.sourcils[i]); trace(x, .125, '#1f130d', [ex - s * .21, y - p * .22], [ex + s * .06, y + .02], [ex + s * .26, y + p * .16 - .02]);
        }
        trace(x, .05, ENCRE, [-.15, -.3], [-.1, -.355], [-.03, -.345], [.03, -.345], [.1, -.355], [.15, -.3]);
        if (S.moustache) for (const s of [-1, 1]) trace(x, .06, S.moustache, [s * .03, -.45], [s * .16, -.455], [s * .3, -.53]);
        if (S.bouc) { x.fillStyle = S.bouc; x.beginPath(); x.ellipse(0, -.9, .13, .06, 0, 0, TAU); x.fill(); }
        if (S.lunettes) { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .35, -.06, .3, .22, 0, 0, TAU); x.globalAlpha = .74; x.fillStyle = S.lunettes; x.fill(); x.globalAlpha = 1; x.lineWidth = .045; x.strokeStyle = '#d9b45a'; x.stroke(); } trace(x, .045, '#d9b45a', [-.06, -.02], [0, .02], [.06, -.02]); }
        const cy = -.6, W = .3, levre = S.levre, cavite = (w, h, dents) => { const f = () => { x.beginPath(); x.moveTo(-w, cy + .02); x.quadraticCurveTo(0, cy + .07, w, cy + .04); x.bezierCurveTo(w * .9, cy - h * .8, w * .5, cy - h, 0, cy - h); x.bezierCurveTo(-w * .5, cy - h, -w * .9, cy - h * .8, -w, cy + .02); x.closePath(); }; f(); x.lineWidth = .1; x.strokeStyle = levre; x.stroke(); x.fillStyle = '#1b1220'; x.fill(); x.save(); f(); x.clip(); x.fillStyle = '#f0609f'; x.beginPath(); x.ellipse(0, cy - h, w * .6, h * .42, 0, 0, TAU); x.fill(); if (dents) { x.fillStyle = '#fff'; x.fillRect(-w, cy - .05, w * 2, .2); } x.restore(); x.lineWidth = .05; x.strokeStyle = ENCRE; f(); x.stroke(); };
        x.strokeStyle = ENCRE; x.lineWidth = .065;
        switch (m.bouche) {
          case 'parle': if (parle > .1) { cavite(.19 + .06 * parle, .07 + .2 * parle, true); break; } // sinon bouche fermée
          // eslint-disable-next-line no-fallthrough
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
  api.pose(); api.visage(); root.userData.api = api; return api;
}
