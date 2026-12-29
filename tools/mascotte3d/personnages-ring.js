// Les personnages du match de boxe de « What happened to Triller? », en code, dans le style de la mascotte :
//   boxeur : l'ancienne appli, un gros glaçon en short et gants de boxe (juste son nom, jamais de logo) ; neuf, champion, puis fêlé et K.O.
//   tonton : un vieux bonhomme de neige ventru, en tablier et en tongs, avec des gants de boxe
// Ils se posent comme la mascotte : pose(p) et visage(nom, parle, cligne). 1 unité = la même (11,45 de haut) ; pieds à y = 0, regard vers +z.
import * as THREE from 'three';
import { V, rng, toon, rbox, cyl, pile } from './decors.js';
import { merge, ball, sausage } from './mascotte.js';
import { mot, or, orClair } from './objets.js';
import { plaque } from './accessoires.js';
import { atelier, noeud, plat, trace, oeil, bouche, plieBras, REPOS, tetePeinte, carotte, TEINTE } from './personnages.js';

const TAU = Math.PI * 2, ENCRE = '#0a0d14', auPerso = m => { m.traverse(q => { if (q.isMesh) q.userData.perso = true; }); return m; };

/* ---------- un gant de boxe : le poing vers -y, comme une main ---------- */
export function gant(coul = 0xe0202f, cote = 1, r = 1.08) {
  const g = new THREE.Group(), pose = atelier(), cuir = toon(coul), blanc = toon(0xfbf5e8);
  pose(g, merge([ball(V(0, -1.0 * r, 0), r, 1, 1.02, .92, 34), ball(V(0, -.62 * r, 0), r * .86, 1, .9, .92, 30)]), cuir, 'poing'); pose(g, merge([ball(V(-cote * .74 * r, -.72 * r, .5 * r), .4 * r, .92, 1.25, .95, 22), sausage([V(-cote * .7 * r, -.3 * r, .4 * r), V(-cote * .74 * r, -.7 * r, .5 * r)], .3 * r, .36 * r, 8, 16)]), cuir, 'pouce', .8);
  pose(g, cyl(.72 * r, .82 * r, .62 * r, 34), blanc, 'poignet', .9).position.y = .12 * r; pose(g, cyl(.76 * r, .76 * r, .14 * r, 34), cuir, 'bande', .5).position.y = .2 * r;
  const e = pose(g, ball(V(0, 0, 0), .2 * r, 1.5, .8, .4, 14), plat(0xffffff), 0); e.position.set(cote * .38 * r, -.62 * r, .8 * r); e.rotation.z = -cote * .5; return g;
}

/* ---------- l'ancienne appli : un glaçon boxeur ---------- */
const FACES = {
  fier: { oeil: { haut: .36, pente: .16, px: .12, py: -.12 }, bouche: 'dents' }, parle: { oeil: { haut: .24, pente: .1 }, bouche: 'ouverte' }, champion: { oeil: { haut: .12, bas: .3, py: .1 }, bouche: 'ouverte', grand: 1.25 },
  surpris: { oeil: { rp: .34 }, bouche: 'o' }, mal: { oeil: { haut: .42, pente: -.3, py: -.2 }, bouche: 'grince' }, fatigue: { oeil: { haut: .52, pente: -.2, py: -.3 }, bouche: 'o' }, triste: { oeil: { haut: .3, pente: -.36, py: -.24 }, bouche: 'triste' }, ko: { ko: 1 },
};
export function boxeur(font, { nom = 'TRILLER', coul = 0xe0202f } = {}) {
  const root = new THREE.Group(), pose = atelier(), tout = noeud(root), glace = toon(0x6db6f6, 0x2f7de0, .16), rouge = toon(coul), blanc = toon(0xfbf5e8), noir = toon(0x1b1f2e), L = 4.7, Hc = 5.3, P = 3.5, Yh = 2.35;
  // jambes et chaussures montantes
  const jambes = {}; for (const s of [-1, 1]) { const j = jambes[s] = noeud(tout, s * 1.12, Yh, 0); pose(j, sausage([V(0, .1, 0), V(0, -1.5, 0)], .56, .5, 8, 22), glace, 'jambe' + s); const p = noeud(j, 0, -Yh, 0); pose(p, merge([cyl(.68, .74, 1.0, 30).translate(0, .95, 0), ball(V(0, .5, .32), .82, .95, .62, 1.28, 28)]), blanc, 'botte' + s); pose(p, rbox(1.62, .26, 2.35, .12), rouge, 'semelle' + s, .8).position.set(0, .14, .3); for (const y of [.8, 1.05, 1.3]) pose(p, rbox(.62, .1, .1, .05), plat(0x0a0d14), 0).position.set(0, y, .74 - (y - .8) * .04 + (y < .9 ? .18 : 0)); }
  const haut = noeud(tout, 0, Yh, 0); pose(haut, rbox(L + .35, 1.9, P + .35, .42), rouge, 'short').position.y = .12; for (const s of [-1, 1]) pose(haut, rbox(.12, 1.7, .9, .05), blanc, 'bande' + s, .6).position.set(s * (L / 2 + .16), .1, 0);
  const elastique = pose(haut, rbox(L + .5, 1.15, P + .5, .24), noir, 'elastique'); elastique.position.y = 1.3; const m = auPerso(mot(font, nom, { corps: .92, teinte: 'jaune', prof: .1, fin: .7 })); m.position.set(0, .94, P / 2 + .36); m.scale.x = Math.min(1, (L - .1) / m.userData.larg); haut.add(m);
  // le glaçon : un bloc, et sa grande face peinte (reflets, fêlures, visage)
  const cube = noeud(haut, 0, 1.75, 0); pose(cube, rbox(L, Hc, P, .5), glace, 'cube').position.y = Hc / 2; const Sx = 768, Sy = Math.round(Sx * (Hc - .6) / (L - .55)), wF = L - .55, hF = Hc - .6, cv = Object.assign(document.createElement('canvas'), { width: Sx, height: Sy }), x = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const face = plaque(wF, hF, .42, tx); face.position.set(0, Hc / 2, P / 2 + .02); Object.assign(face.userData, { perso: true, piece: `boxface${Math.round(L * 100)}`, fin: .35 }); cube.add(face); pose(cube, pile(L * .53, .85, P * .52, 6, .1), toon(0xffffff), 'neige').position.y = Hc - .12; pose(cube, merge([ball(V(-1.7, 0, 0), .42, 1, 1.3, .8, 18), ball(V(-1.1, .06, 0), .34, 1, 1.05, .8, 18), ball(V(1.5, 0, 0), .46, 1, 1.5, .8, 18)]), toon(0xffffff), 'neige').position.set(0, Hc - .22, P / 2 - .08);
  // les bras, au bout un gant
  const bras = {}; for (const s of [-1, 1]) { const sh = noeud(haut, s * (L / 2 + .1), 4.3, .1), up = 1.25, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -.95, 0), hand = noeud(wr); pose(sh, sausage([V(0, .1, 0), V(0, -up, 0)], .56, .5, 10, 22), glace, 'bras' + s); pose(el, sausage([V(0, 0, 0), V(0, -.95, 0)], .5, .48, 8, 22), glace, 'bras' + s); const q = auPerso(gant(coul, s)); q.position.y = -.2; hand.add(q); bras[s] = { sh, el, wr, hand, gant: q }; }
  const FEL = [[[-1.9, 1.5], [-1.35, 1.05], [-1.5, .55], [-.95, .1], [-1.15, -.5]], [[1.95, -.3], [1.4, -.55], [1.5, -1.1], [.9, -1.55], [1.05, -2.1]], [[.2, 2.3], [.45, 1.75], [.1, 1.45], [.5, 1.1]], [[-1.0, -2.3], [-.7, -1.75], [-1.05, -1.4]]];
  // le peignoir doré du grand combat, et les ceintures de champion
  const pei = noeud(haut), etoffe = toon(0xffc21f, 0xff9a00, .14).clone(); etoffe.side = THREE.DoubleSide; { const y0 = -1.5, y1 = 5.9, a0 = .74, N = 60, n = 30, A = [], I = [], R = y => 3.42 + .5 * Math.max(0, (1.4 - y) / 3) - .5 * Math.max(0, y - 4.6), sq = b => { const c = Math.abs(Math.cos(b)), d = Math.abs(Math.sin(b)); return 1 / Math.max(c * 1.18, d * .98, .86); }; for (let j = 0; j <= n; j++) { const y = y0 + (y1 - y0) * j / n, a = a0 - .12 * j / n; for (let i = 0; i <= N; i++) { const b = a + (TAU - 2 * a) * i / N, r = R(y) * sq(b) * (1 + .018 * Math.sin(b * 16) * (1 - j / n)); A.push(Math.sin(b) * r, y, Math.cos(b) * r); } } for (let j = 0; j < n; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals(); pose(pei, g, etoffe, 'peignoir');
    const bord = (j, i) => V(...A.slice((j * (N + 1) + i) * 3, (j * (N + 1) + i) * 3 + 3)); for (const i of [0, N]) pose(pei, sausage(Array.from({ length: 11 }, (_, k) => bord(k * 3, i)), .3, .34, 40, 14), toon(0xffffff), 'col'); pose(pei, sausage(Array.from({ length: 21 }, (_, k) => bord(n, k * 3)), .42, .42, 60, 14), toon(0xffffff), 'col'); pose(pei, sausage(Array.from({ length: 21 }, (_, k) => bord(0, k * 3)), .28, .28, 60, 12), toon(0xffffff), 'bas'); }
  const ceintures = []; const E = { use: 0, peignoir: false, ceintures: 0 };
  const api = {
    root, tout, haut, head: cube, arms: bras, jambes, face, E, ceintures, nom: m,
    /** use : 0 neuf à 1 fêlé partout ; peignoir : le grand soir ; ceintures : combien il en porte (0 à 3, avec met()). */
    etat(o = {}) { Object.assign(E, o); pei.visible = !!E.peignoir; ceintures.forEach((c, i) => { c.visible = i < E.ceintures; }); return api; },
    // Les ceintures passent autour de lui, l'une au-dessus de l'autre, sous sa bouche.
    met(c, i) { c.position.set(0, 1.32 + i * 1.12, 0); c.traverse(q => { if (q.isMesh) q.userData.perso = true; }); haut.add(c); ceintures[i] = c; c.visible = i < E.ceintures; return api; },
    visage(nomF = 'fier', parle = 0, cligne = 0) {
      const f = typeof nomF === 'string' ? FACES[nomF] : nomF, u = Sx / wF, k = f.grand || 1, haute = E.ceintures > 1 ? .62 : .1; x.setTransform(1, 0, 0, 1, 0, 0); const gr = x.createLinearGradient(0, 0, 0, Sy); gr.addColorStop(0, '#d9f0ff'); gr.addColorStop(.55, '#b5deff'); gr.addColorStop(1, '#8cc8fb'); x.fillStyle = gr; x.fillRect(0, 0, Sx, Sy); x.setTransform(u, 0, 0, -u, Sx / 2, Sy / 2); x.lineCap = x.lineJoin = 'round';
      x.save(); x.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, l] of [[-1.45, .3], [-.92, .13], [1.55, .2]]) { x.beginPath(); x.moveTo(a - .55, -hF / 2); x.lineTo(a + .75, hF / 2); x.lineTo(a + .75 + l, hF / 2); x.lineTo(a - .55 + l, -hF / 2); x.fill(); } x.restore(); // les reflets d'un vrai glaçon
      const nF = Math.ceil(E.use * FEL.length); for (let i = 0; i < nF; i++) { trace(x, .2, '#2f78cf', ...FEL[i]); trace(x, .07, '#ffffff', ...FEL[i].map(([a, b]) => [a + .07, b - .05])); const [a, b] = FEL[i][2]; trace(x, .13, '#2f78cf', [a, b], [a + (i % 2 ? -.5 : .5), b - .2]); }
      if (f.ko) { for (const s of [-1, 1]) { trace(x, .24, ENCRE, [s * .82 - .4, .5 + haute], [s * .82 + .4, 1.3 + haute]); trace(x, .24, ENCRE, [s * .82 - .4, 1.3 + haute], [s * .82 + .4, .5 + haute]); } x.fillStyle = '#f0609f'; x.strokeStyle = ENCRE; x.lineWidth = .13; x.beginPath(); x.moveTo(.1, -.62 + haute); x.bezierCurveTo(.05, -1.9 + haute, .95, -1.9 + haute, .85, -.62 + haute); x.closePath(); x.fill(); x.stroke(); trace(x, .08, '#b93a72', [.48, -.7 + haute], [.48, -1.25 + haute]); trace(x, .16, ENCRE, [-.9, -.5 + haute], [-.3, -.72 + haute], [.4, -.6 + haute], [1.0, -.72 + haute]); }
      else { for (const s of [-1, 1]) oeil(x, s * .84, .86 + haute, .58, .68, { ...f.oeil, cote: s, cligne, trait: .15, paupiere: '#7fc0f8' }); bouche(x, f.bouche, parle, { x: .04, y: -.42 + haute, w: 1.02 * k, h: .56 * k, trait: .15, dents: '#ffffff' }); if (E.use > .5) { x.lineWidth = .09; x.strokeStyle = '#7a4fd0'; x.beginPath(); x.arc(-.84, .78 + haute, .8, 3.5, 5.9); x.stroke(); } }
      if (E.use > .35) { x.save(); x.translate(1.25, 1.72 + haute * .4); x.rotate(.5); for (const r of [0, Math.PI / 2]) { x.save(); x.rotate(r); x.fillStyle = '#f7d9a8'; x.strokeStyle = ENCRE; x.lineWidth = .08; x.beginPath(); x.roundRect(-.52, -.17, 1.04, .34, .16); x.fill(); x.stroke(); x.restore(); } x.restore(); } tx.needsUpdate = true; // le sparadrap
    },
    pose(p = {}) { const q = p.squash ?? 0; tout.scale.set(1 + q * .5, 1 - q, 1 + q * .5); haut.rotation.set((p.bend ?? 0) + (p.nod ?? 0) * .4, (p.twist ?? 0) + (p.turn ?? 0) * .7, (p.lean ?? 0) + (p.tilt ?? 0) * .6); for (const s of [-1, 1]) { plieBras(bras[s], s, (s < 0 ? p.right : p.left) ?? REPOS); const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; jambes[s].rotation.set(-(l[0] ?? 0), 0, s * (l[1] ?? 0)); } },
  };
  api.etat(); api.pose(); api.visage(); return api;
}

/* ---------- une ceinture de champion : une bande de cuir et une plaque en or avec un nom ---------- */
export function ceinture(font, nom, { L = 5.25, P = 4.05, coul = 0x1b1f2e } = {}) {
  const g = new THREE.Group(), pose = atelier(), cuir = toon(coul); pose(g, rbox(L, .82, P, .3), cuir, 'cuir'); const m = mot(font, nom, { corps: .62, teinte: 'encre', prof: .07, fin: .12 }), w = Math.min(L - .5, Math.max(3.2, m.userData.larg + .7)), z = P / 2;
  const pl = pose(g, rbox(w, 1.16, .34, .3), or(), 'plaque', .95, true); pl.position.z = z + .06; const f = pose(g, rbox(w - .3, .86, .1, .2), toon(0xfff3c4, 0xffe28a, .3), 'fond', .4, true); f.position.z = z + .22; m.scale.setScalar(Math.min(1, (w - .55) / m.userData.larg)); m.position.set(0, -.24 * m.scale.x - .06, z + .32); g.add(m);
  for (const s of [-1, 1]) { const e = pose(g, new THREE.OctahedronGeometry(.2, 1), toon(s < 0 ? 0xf0304a : 0x3b9cff, s < 0 ? 0xf0304a : 0x3b9cff, .3), 'gemme' + s, .4, true); e.position.set(s * (w / 2 + .02), .0, z + .2); } g.traverse(q => { if (q.isMesh) q.userData.perso = true; }); return g;
}

/* ---------- les tontons du barbecue : deux vieux bonshommes de neige ---------- */
const MINES_TONTON = {
  furax: { oeil: { haut: .36, pente: .34, py: -.1 }, sourcils: [.42, 0] }, essouffle: { oeil: { haut: .55, pente: -.12, py: -.3 }, sourcils: [-.16, .06] }, surpris: { oeil: { rp: .34 }, sourcils: [-.2, .22] }, mal: { oeil: { haut: .5, bas: .42, pente: .1 }, sourcils: [.5, -.08] }, ri: { oeil: { bas: .5, py: .1 }, sourcils: [-.14, .16] },
};
/** chapeau : 'paille' ou 'bob' ; barbe : avec une barbe et des lunettes de lecture ; texte : brodé sur le tablier. */
export function tonton(font, { chapeau = 'paille', tablier = 0xe0202f, texte = 'BBQ', gants = 0xe0202f, poil = 0xc4cddb, barbe = false } = {}) {
  const root = new THREE.Group(), pose = atelier(), tout = noeud(root), neige = toon(TEINTE.neige, 0xbfdcff, .12).clone(), gris = toon(poil), bois = toon(TEINTE.bois), RB = 3.05, FB = [1.06, .9, 1], RT = 2.0, FT = [1.04, .94, 1], Yb = .5 + RB * FB[1] * .96;
  const boule = (sx, sy, sz, g0) => { const g = new THREE.SphereGeometry(1, 64, 44), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), k = 1 + .016 * Math.sin(x * 4 + g0) * Math.sin(y * 5 + g0 * 2) + .012 * Math.sin(z * 6 + x * 3 + g0); Q.setXYZ(i, x * sx * k, y * sy * k, z * sz * k); } g.computeVertexNormals(); return g; };
  // des tongs : une semelle, deux lanières, trois orteils de neige
  const pieds = {}; for (const s of [-1, 1]) { const p = pieds[s] = noeud(tout, s * 1.25, 0, 1.2); p.rotation.y = s * .24; const se = new THREE.CylinderGeometry(1, 1, .26, 40); se.scale(.78, 1, 1.28); pose(p, se, toon(gants === 0x1f6fd6 ? 0xffb81c : 0x22b573), 'tong' + s).position.set(0, .14, .35); pose(p, merge([ball(V(0, .52, -.05), .66, 1, .62, 1.12, 26), ...[-.36, 0, .36].map(a => ball(V(a, .44, .92 - Math.abs(a) * .3), .25, 1, .95, 1.1, 16))]), neige, 'pied' + s); pose(p, merge([sausage([V(0, .5, .95), V(-.3, .92, .35), V(-.66, .42, -.1)], .12, .12, 16, 10), sausage([V(0, .5, .95), V(.3, .92, .35), V(.66, .42, -.1)], .12, .12, 16, 10)]), toon(0x1b1f2e), 'laniere' + s, .5); }
  const haut = noeud(tout, 0, Yb, 0), ventre = noeud(haut); pose(ventre, boule(...FB, 1), neige, 'ventre'); ventre.scale.setScalar(RB);
  // le tablier : un morceau de boule devant le ventre, une poche, des liens
  const coque = (ph, t0, t1, k) => { const g = new THREE.SphereGeometry(1, 40, 30, Math.PI / 2 - ph, 2 * ph, t0, t1 - t0); g.scale(FB[0] * RB * k, FB[1] * RB * k, FB[2] * RB * k); return g; }, tis = toon(tablier).clone(); tis.side = THREE.DoubleSide; const tab = noeud(ventre); tab.scale.setScalar(1 / RB); pose(tab, coque(.92, .62, 2.25, 1.035), tis, 'tablier'); const cr = toon(0xfbf5e8).clone(); cr.side = THREE.DoubleSide; pose(tab, coque(.52, 1.62, 2.02, 1.055), cr, 'poche', .7);
  const bt = auPerso(mot(font, texte, { corps: 1.02, teinte: 'blanc', prof: .1, fin: .75 })); bt.position.set(0, .24, RB * 1.05); bt.rotation.x = -.12; tab.add(bt); for (const s of [-1, 1]) pose(tab, sausage([V(s * 1.15, 2.1, 1.9), V(s * 1.05, 2.75, 1.0), V(s * .5, 3.0, .1)], .13, .13, 18, 10), tis, 'lien' + s, .6);
  // bras et gants
  const bras = {}; for (const s of [-1, 1]) { const sh = noeud(haut, s * RB * .84, 1.35, .1), up = 1.2, el = noeud(sh, 0, -up, 0), wr = noeud(el, 0, -.95, 0), hand = noeud(wr); pose(sh, sausage([V(0, .3, 0), V(s * .03, -.5, .03), V(0, -up, 0)], .27, .23, 14, 14), bois, 'bois' + s, .45); pose(el, merge([ball(V(0, 0, 0), .27, 1, 1, 1, 14), sausage([V(0, 0, 0), V(0, -.95, 0)], .23, .22, 10, 14)]), bois, 'bois' + s, .45); const q = auPerso(gant(gants, s, .95)); q.position.y = -.15; hand.add(q); bras[s] = { sh, el, wr, hand, gant: q }; }
  // tête : visage peint, sourcils et moustache en broussaille
  const cou = noeud(haut, 0, RB * FB[1] * .82, 0), tete = noeud(cou, 0, RT * .78, 0), crane = noeud(tete), peau = tetePeinte(pose, crane, FT, neige, 'tete'); crane.scale.setScalar(RT); const nez = carotte(1.35, .4); nez.position.set(0, -.2, RT * .92); nez.rotation.set(-.1, .3, 0, 'YXZ'); tete.add(nez);
  pose(tete, merge([-1, 1].flatMap(s => [[.32, -.72, .34], [.78, -.84, .36], [1.18, -.74, .27]].map(([a, b, r]) => ball(V(s * a, b, Math.sqrt(Math.max(.2, 1 - (a / RT / FT[0]) ** 2 - (b / RT / FT[1]) ** 2)) * RT + .06), r, 1.15, .8, .8, 20)))), gris, 'moustache');
  if (barbe) pose(tete, merge([[-1.25, -1.05, .5], [-.72, -1.5, .6], [0, -1.68, .66], [.72, -1.5, .6], [1.25, -1.05, .5], [-.4, -1.95, .46], [.4, -1.95, .46]].map(([a, b, r]) => ball(V(a, b, Math.sqrt(Math.max(.12, 1 - (a / RT / FT[0]) ** 2 - (Math.max(b, -1.6) / RT / FT[1]) ** 2)) * RT * .96), r, 1, 1, .8, 20))), gris, 'barbe');
  const sourcils = [-1, 1].map(s => { const g = noeud(tete, s * .72, .92, RT * .84); pose(g, merge([ball(V(-.3, 0, 0), .24, 1.2, .8, .8, 14), ball(V(.05, .05, .04), .27, 1.2, .8, .8, 14), ball(V(.38, 0, 0), .21, 1.2, .8, .8, 14)]), gris, 'sourcil' + s, .7); return g; });
  if (barbe) for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(.5, .075, 10, 36); pose(tete, t, or(), 'lunette', .5, true).position.set(s * .62, .02, RT * 1.0); }
  const cha = noeud(tete, 0, RT * .62, -.05); cha.rotation.set(-.12, 0, .07);
  if (chapeau === 'paille') { const f = [[.01, 1.25], [.7, 1.22], [1.15, 1.02], [1.36, .6], [1.46, .08], [2.0, -.02], [2.75, .1], [2.85, .04], [2.75, -.06], [2.0, -.16], [1.4, -.1], [.01, -.1]].map(([a, b]) => new THREE.Vector2(a, b)); pose(cha, new THREE.LatheGeometry(new THREE.SplineCurve(f).getPoints(60), 70), toon(0xf2cf73), 'paille'); pose(cha, cyl(1.42, 1.5, .4, 60), toon(tablier), 'ruban', .7).position.y = .3; }
  else { const f = [[.01, 1.3], [1.1, 1.28], [1.32, 1.12], [1.5, .3], [1.95, -.34], [2.05, -.42], [1.95, -.48], [1.44, .1], [.01, .1]].map(([a, b]) => new THREE.Vector2(a, b)); pose(cha, new THREE.LatheGeometry(new THREE.SplineCurve(f).getPoints(60), 70), toon(0x1f9d8f), 'bob'); pose(cha, cyl(1.47, 1.52, .2, 60), toon(0xfbf5e8), 'couture', .5).position.y = .32; }
  const E = { fonte: 0 };
  const api = {
    root, tout, haut, head: tete, arms: bras, pieds, chapeau: cha, E,
    /** fonte : 0 entier à 1 tout ramolli (il rapetisse et s'étale). */
    etat(o = {}) { Object.assign(E, o); const f = E.fonte; ventre.scale.set(RB * (1 + .16 * f), RB * (1 - .3 * f), RB * (1 + .12 * f)); haut.position.y = Yb - RB * FB[1] * .28 * f; cou.position.y = RB * FB[1] * .82 * (1 - .34 * f); crane.scale.set(RT * (1 + .06 * f), RT * (1 - .12 * f), RT); return api; },
    visage(nom = 'furax', parle = 0, cligne = 0) { const m = typeof nom === 'string' ? MINES_TONTON[nom] : nom; peau.peint(x => { x.scale(1 / RT, 1 / RT); for (const s of [-1, 1]) oeil(x, s * .62, .12, .46, .52, { ...m.oeil, cote: s, cligne, trait: .14 }); x.beginPath(); x.ellipse(.02, -1.22, .34, .1 + .2 * parle, 0, 0, TAU); x.fillStyle = '#1b1220'; x.fill(); }); sourcils.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * m.sourcils[0]; g.position.y = .86 + m.sourcils[1]; }); },
    pose(p = {}) { const q = p.squash ?? 0; tout.scale.set(1 + q * .5, 1 - q, 1 + q * .5); haut.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); cou.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0); for (const s of [-1, 1]) plieBras(bras[s], s, (s < 0 ? p.right : p.left) ?? REPOS); },
  };
  api.etat(); api.pose(); api.visage(); return api;
}
