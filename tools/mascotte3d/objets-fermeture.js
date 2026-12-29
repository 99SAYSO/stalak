// Les objets du reel « BandLab's free studio is shutting down », en code : le rideau de fer, les sons gelés dans des glaçons, la pluie de disques,
// le téléphone sans vues, le calendrier de 30 cases. Aucun hasard, aucune horloge : tout se règle avec le temps donné.
import * as THREE from 'three';
import { put, rbox, toon, cyl, V, rng } from './decors.js';
import { toile, plaque } from './accessoires.js';
import { mot, net } from './objets.js';
import { ball } from './mascotte.js';
import { noeud } from './personnages.js';
import { ecranVif } from './objets-setup.js';
import { perso } from './objets-bandlab.js';

let n = 0;
const ENCRE = '#0a0d14', TAU = Math.PI * 2, uni = c => new THREE.MeshBasicMaterial({ color: c }), borne = v => Math.min(1, Math.max(0, v));
const COUL = ['#1f6fd6', '#ff5c8a', '#ffb81c', '#22b573', '#8a4dff', '#ff7a2f', '#19b5c9'], TITRES = ['HOOK 1', 'DEMO 7', 'IDEA 12', 'FINAL 3', 'BEAT 40', 'INTRO', 'NO TITLE'];
const ecrit = (x, s, X, Y, corps, larg, c = '#fff', trait = 0) => { x.font = `400 ${corps}px "Lilita One"`; const l = x.measureText(s).width; if (l > larg) { corps *= larg / l; x.font = `400 ${corps}px "Lilita One"`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (trait) { x.lineWidth = corps * trait; x.strokeStyle = ENCRE; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
const note = (x, X, Y, r, c = '#fff') => { x.save(); x.translate(X, Y); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; const f = () => { x.beginPath(); x.ellipse(-.45, .62, .34, .26, -.3, 0, TAU); x.moveTo(.93, .4); x.ellipse(.6, .42, .34, .26, -.3, 0, TAU); x.rect(-.24, -.62, .15, 1.22); x.rect(.81, -.82, .15, 1.22); x.moveTo(-.24, -.62); x.lineTo(.96, -.9); x.lineTo(.96, -.5); x.lineTo(-.24, -.22); x.closePath(); }; f(); x.lineWidth = .24; x.strokeStyle = ENCRE; x.stroke(); x.fillStyle = c; x.fill(); x.restore(); };

/* ---------- le rideau de fer d'une boutique ---------- */
// Posé sur y = 0, la façade vers +z. tombe(k) : 0 ouvert, 1 fermé.
export function rideau(font, { w = 13, h = 11, enseigne = 'FREE STUDIO' } = {}) {
  const g = new THREE.Group(), id = 'rid' + n++, mur = toon(0x2f7fe8), N = 15, pas = h / N;
  put(g, rbox(w, h, .3, .05), new THREE.MeshBasicMaterial({ map: toile(512, 440, (x, L, H) => { const f = x.createRadialGradient(L / 2, H * .5, 20, L / 2, H * .5, L * .62); f.addColorStop(0, '#ffd98a'); f.addColorStop(.6, '#ff9a3c'); f.addColorStop(1, '#a3401a'); x.fillStyle = f; x.fillRect(0, 0, L, H); }) }), [0, h / 2, -1.5], { piece: id + 'f' });
  for (const s of [-1, 1]) net(put(g, rbox(1.3, h + .4, 2.2, .2), mur, [s * (w / 2 + .4), h / 2, 0], { piece: id + 'm' + s }), 1.3);
  const t = net(put(g, rbox(w + 2.6, 2.7, 2.6, .35), toon(0x1f6fd6), [0, h + 1.2, .1], { piece: id + 'h' }), 1.4); t.castShadow = false;
  if (enseigne) { const m = mot(font, enseigne, { corps: 1.75, teinte: 'blanc', prof: .14, fin: 1 }); m.scale.setScalar(Math.min(1, (w - .4) / m.userData.larg)); m.position.set(0, h + .62, 1.5); g.add(m); }
  for (let i = 0; i < 9; i++) put(g, ball(V(0, 0, 0), 1, 1.2, .55 + .1 * (i % 2), 1.3, 20), toon(0xffffff, 0xcfe6ff, .1), [(i - 4) * (w + 2) / 8.6, h + 2.6, .1], { piece: id + 'n' });
  const r = noeud(g, 0, 0, .1), lames = new THREE.InstancedMesh(rbox(w - .1, pas * .94, .42, .13), toon(0xa9bcd6, 0x5f7fb0, .12), N); lames.userData.piece = id + 'l'; lames.userData.fin = .55; lames.frustumCulled = false; r.add(lames);
  const barre = net(put(r, rbox(w + .1, .75, .8, .2), toon(0xffc93a), [0, 0, 0], { piece: id + 'b' }), 1.1), M = new THREE.Matrix4();
  g.tombe = k => { const bas = (1 - k) * h; for (let i = 0; i < N; i++) { const y = bas + (i + .5) * pas + .5; M.makeTranslation(0, Math.min(y, h + .8), y > h + .4 ? -.7 : 0); lames.setMatrixAt(i, M); } lames.instanceMatrix.needsUpdate = true; barre.position.y = Math.min(bas + .4, h - .1); return g; }; return g.tombe(1);
}

/* ---------- les applis que tout le monde reconnaît, en version gelée ---------- */
// Sa demande du 29/12 à 12 h 05 (« le logo de bandlab un peu modifié ») : l'icône est prise dans la neige et la glace, jamais nette, pour qu'on ne croie pas à une vidéo de BandLab ou de TikTok.
// Tracés : simple-icons (CC0), dans un carré de 24.
const TRACES = { bandlab: 'm19.32 6.076 3.567 6.164A8.835 8.835 0 0 1 24 16.255C24 20.76 20.455 24 15.425 24h-6.85C3.545 24 0 20.76 0 16.255a8.925 8.925 0 0 1 1.102-4.015l3.567-6.164h3.349L3.84 13.342a6.033 6.033 0 0 0-.829 2.869c0 2.869 1.964 4.909 5.651 4.909h6.654c3.709 0 5.662-2.04 5.662-4.909a6.043 6.043 0 0 0-.829-2.869l-4.167-7.266h3.338Zm-8.444 11.509c-1.581 0-2.531-.927-2.531-2.236 0-1.789 1.822-3.349 3.819-3.785L7.473 0h8.182l1.505 2.891h-5.727l3.414 8.345c.295.655.448 1.364.448 2.073 0 2.476-2.455 4.276-4.419 4.276Z', tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' }, APPLI = { bandlab: { fond: ['#ff5a45', '#e01f10'], cote: 0xc01a0c }, tiktok: { fond: ['#2b2f40', '#0c0e16'], cote: 0x14161f } };
export const peintAppli = (x, S, nom, { k = .62, fissure = 0 } = {}) => { const { fond } = APPLI[nom], f = x.createLinearGradient(0, 0, 0, S), p = new Path2D(TRACES[nom]), e = S * k / 24; f.addColorStop(0, fond[0]); f.addColorStop(1, fond[1]); x.fillStyle = f; x.fillRect(0, 0, S, S); const pose = (dx, dy, c) => { x.save(); x.translate(S / 2 - 12 * e + dx, S / 2 - 12 * e + dy + S * .03); x.scale(e, e); x.fillStyle = c; x.fill(p); x.restore(); }; if (nom === 'tiktok') { pose(-S * .016, -S * .012, '#3fe6e0'); pose(S * .016, S * .012, '#ff3b5c'); } pose(0, 0, '#ffffff');
  x.fillStyle = 'rgba(190,232,255,.2)'; x.fillRect(0, 0, S, S); reflets(x, S, .28); if (fissure > 0) { x.lineJoin = x.lineCap = 'round'; const L = [[.52, 0], [.44, .16], [.58, .3], [.42, .47], [.56, .62], [.45, .8], [.52, 1]].map(([a, b]) => [a * S, b * S]), nb = 1 + Math.round(fissure * 6), t = pts => { for (const [c, l] of [[ENCRE, .034], ['#d9f3ff', .014]]) { x.strokeStyle = c; x.lineWidth = S * l; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } }; t(L.slice(0, nb)); if (fissure > .6) { t([L[2], [S * .78, S * .36], [S * .9, S * .28]]); t([L[4], [S * .26, S * .7], [S * .1, S * .66]]); } } };
// La tuile en relief, milieu en (0, 0, 0). casse(k) : elle se fissure.
export function tuileAppli(nom, { c = 4 } = {}) {
  const g = new THREE.Group(), id = 'app' + n++, t = toile(512, 512, () => {}); net(put(g, rbox(c, c, c * .22, c * .11), toon(APPLI[nom].cote), [0, 0, -c * .11], { piece: id }), 1.5); const p = plaque(c * .93, c * .93, c * .2, t); p.position.z = .015; p.userData.piece = id; g.add(p);
  for (let i = 0; i < 6; i++) put(g, ball(V(0, 0, 0), c * .15, 1.15, .62, 1.1, 20), toon(0xffffff, 0xcfe6ff, .1), [(i - 2.5) * c * .165, c * .5 + (i % 2 ? .05 : .13) * c * .3, -c * .06], { piece: id + 'n' });
  for (let i = 0; i < 5; i++) { const l = c * [.2, .11, .26, .13, .19][i]; net(put(g, new THREE.ConeGeometry(c * .045, l, 12), toon(0xd9f3ff, 0x9fd4ff, .25), [(i - 2) * c * .19, -c * .5 - l / 2 + .04, -c * .08], { rot: [Math.PI, 0, 0], piece: id + 'c' + i }), .8); }
  let vu = -1; g.casse = k => { const q = Math.round(borne(k) * 6) / 6; if (q !== vu) { vu = q; peintAppli(t.x, 512, nom, { fissure: q }); t.needsUpdate = true; } return g; }; return perso(g).casse(0);
}

/* ---------- un son gelé dans un glaçon ---------- */
const reflets = (x, S, force = .5) => { x.save(); x.globalAlpha = force; x.fillStyle = '#ffffff'; for (const [a, l] of [[.02, .15], [.24, .055]]) { x.beginPath(); x.moveTo(S * (a + .2), 0); x.lineTo(S * (a + l + .2), 0); x.lineTo(S * (a + l - .2), S); x.lineTo(S * (a - .2), S); x.fill(); } x.restore(); };
// vide : rien dedans, sauf « ? » si signe.
const faceGlace = (i, { vide = false, signe, appli } = {}) => toile(512, 512, (x, S) => {
  const f = x.createLinearGradient(0, 0, S, S); f.addColorStop(0, '#d9f3ff'); f.addColorStop(.5, '#8fd2ff'); f.addColorStop(1, '#4aa3f0'); x.fillStyle = f; x.fillRect(0, 0, S, S);
  if (!vide) { x.save(); x.translate(S / 2, S / 2 + 8); x.rotate([-.12, .09, -.05, .14, -.09, .06, .11][i % 7]); x.fillStyle = COUL[i % 7]; x.strokeStyle = ENCRE; x.lineWidth = 16; x.beginPath(); x.roundRect(-160, -172, 320, 344, 30); x.stroke(); x.fill(); note(x, 0, -45, 92); ecrit(x, TITRES[i % 7], 0, 118, 78, 280, '#fff', .2); x.restore(); x.fillStyle = 'rgba(190,232,255,.3)'; x.fillRect(0, 0, S, S); }
  if (appli) { x.save(); x.translate(86, 92); x.beginPath(); x.roundRect(0, 0, 340, 340, 76); x.lineWidth = 18; x.strokeStyle = ENCRE; x.stroke(); x.clip(); peintAppli(x, 340, appli); x.restore(); }
  if (signe) ecrit(x, signe, S / 2, S / 2 + 16, 440, 420, '#ff4a57', .13);
  reflets(x, S); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; const h = rng(i * 11 + 5); for (const [a, b, u, v] of [[S, 60, -1, .5], [40, S, .5, -1]]) { let X = a, Y = b; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 4; k++) { X += u * (20 + 34 * h()) + (h() - .5) * 26; Y += v * (20 + 34 * h()) + (h() - .5) * 26; x.lineTo(X, Y); } x.stroke(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = 20; x.strokeRect(8, 8, S - 16, S - 16); });
const GLACE = () => toon(0x9fdcff, 0x59b6ff, .22);
// Un seul glaçon, soigné : 4 de côté, posé sur y = 0. fond(k) : la glace fond et libère la pochette ; brille(k) : il s'allume.
export function glaconSon(i, { vide = false, signe, c = 4 } = {}) {
  const g = new THREE.Group(), id = 'gls' + n++, bloc = noeud(g), mat = GLACE().clone(); net(put(bloc, rbox(c, c, c * .8, .42), mat, [0, c / 2, 0], { piece: id }), 1.4);
  const face = plaque(c * .84, c * .84, .3, faceGlace(i, { vide, signe })); face.position.set(0, c / 2, c * .4 + .012); face.userData.piece = id; bloc.add(face);
  for (let k = 0; k < 4; k++) put(bloc, ball(V(0, 0, 0), .9, 1.05, .42, 1.25, 18), toon(0xffffff, 0xcfe6ff, .1), [(k - 1.5) * c * .26, c + .06, .2 * (k % 2)], { piece: id + 'n' });
  const eau = put(g, cyl(c * .5, c * .5, .1, 40), toon(0x6fc4ff, 0x59b6ff, .3), [0, .06, .3], { piece: id + 'e', ombre: false }); eau.userData.sansTrait = true; eau.visible = false;
  const son = noeud(g, 0, c / 2, 0); if (!vide) { net(put(son, rbox(c * .74, c * .8, .5, .22), toon(new THREE.Color(COUL[i % 7]).getHex()), [0, 0, 0], { piece: id + 's' }), 1.3); const p = plaque(c * .68, c * .74, .18, toile(460, 500, (x, L, H) => { x.fillStyle = COUL[i % 7]; x.fillRect(0, 0, L, H); note(x, L / 2, H * .4, 130); ecrit(x, TITRES[i % 7], L / 2, H * .83, 110, 400, '#fff', .2); })); p.position.z = .262; p.userData.piece = id + 's'; son.add(p); } son.visible = false;
  g.fond = (k, t = 0) => { k = borne(k); bloc.visible = k < .96; bloc.scale.set(1 + .16 * k, Math.max(.02, 1 - k), 1 + .16 * k); eau.visible = k > .08; eau.scale.set(.3 + .9 * k, 1, .3 + .75 * k); son.visible = !vide && k > .12; const u = borne((k - .35) / .65); son.position.y = c / 2 + 1.1 * u + .14 * Math.sin(t * 4 + i); son.rotation.y = .3 * Math.sin(t * 2.2 + i) * u; son.scale.setScalar(.92 + .16 * u); return g; };
  g.brille = k => { mat.emissiveIntensity = .22 + .5 * k; return g; }; g.son = son; g.eau = eau; g.bloc = bloc; g.c = c; return perso(g).fond(0);
}
// Un mur de N glaçons, en rangs serrés, de bas en haut. montre(vu, t) : combien sont posés ; chacun tombe du haut.
export function murGlacons(N = 60, { col = 6, c = 2.1, appli } = {}) {
  const g = new THREE.Group(), id = 'mgl' + n++, geo = rbox(c * .96, c * .96, c * .8, .24), lots = COUL.map((_, j) => { const nb = Math.ceil((N - j) / 7), b = new THREE.InstancedMesh(geo, GLACE(), nb), f = new THREE.InstancedMesh(new THREE.PlaneGeometry(c * .82, c * .82), new THREE.MeshBasicMaterial({ map: j === 3 && appli ? faceGlace(j, { vide: true, appli }) : faceGlace(j) }), nb); b.userData.piece = id + j; f.userData.piece = id + j; b.userData.fin = 1; for (const m of [b, f]) { m.frustumCulled = false; m.userData.perso = true; g.add(m); } return { b, f }; }), M = new THREE.Matrix4(), P = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V();
  g.montre = (vu, chute = 9) => { for (let i = 0; i < N; i++) { const h = rng(i * 13 + 4), r = Math.floor(i / col), k = (i * 5) % col, u = borne((vu - i) / 5), e = u <= 0 ? .0001 : 1; P.set((k - (col - 1) / 2) * c * 1.01 + (r % 2 ? .22 : -.22) + (h() - .5) * .14, (r + .5) * c * .97 + (1 - u * u) * chute, (h() - .5) * .7 - r * .12); Q.setFromEuler(E.set(0, (h() - .5) * .3, (h() - .5) * .1 + (1 - u) * (h() - .5) * 2)); S.setScalar(e); M.compose(P, Q, S); const l = lots[i % 7], a = Math.floor(i / 7); l.b.setMatrixAt(a, M); P.add(V(0, 0, c * .4 + .014).applyQuaternion(Q)); M.compose(P, Q, S); l.f.setMatrixAt(a, M); } lots.forEach(l => { l.b.instanceMatrix.needsUpdate = l.f.instanceMatrix.needsUpdate = true; }); return g; };
  return g.montre(N);
}

/* ---------- la pluie de disques ---------- */
const faceVinyle = j => toile(256, 256, (x, S) => { x.fillStyle = '#23263a'; x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, TAU); x.fill(); x.strokeStyle = '#454a68'; x.lineWidth = 4; for (const r of [.44, .38, .32]) { x.beginPath(); x.arc(S / 2, S / 2, S * r, 0, TAU); x.stroke(); } x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(S / 2, S / 2); x.arc(S / 2, S / 2, S * .47, -2.3, -1.9); x.fill(); x.beginPath(); x.moveTo(S / 2, S / 2); x.arc(S / 2, S / 2, S * .47, .84, 1.24); x.fill(); x.fillStyle = COUL[j]; x.beginPath(); x.arc(S / 2, S / 2, S * .27, 0, TAU); x.fill(); note(x, S / 2, S / 2, 36); });
// N disques qui tombent et s'entassent en montagne. pleut(k, t) : k = part déjà tombée (0 à 1). Milieu du bas en (0, 0, 0).
export function avalanche(N = 260, { rx = 7, ry = 9, z0 = 0, r = 1.05 } = {}) {
  const g = new THREE.Group(), id = 'ava' + n++, geo = new THREE.CylinderGeometry(r, r, .2, 34), rond = new THREE.CircleGeometry(r * .985, 34), lots = COUL.map((_, j) => { const nb = Math.ceil((N - j) / 7), b = new THREE.InstancedMesh(geo, toon(0x23263a), nb), f = new THREE.InstancedMesh(rond, new THREE.MeshBasicMaterial({ map: faceVinyle(j) }), nb); b.userData.piece = f.userData.piece = id + j; b.userData.fin = .55; for (const m of [b, f]) { m.frustumCulled = false; m.userData.perso = true; g.add(m); } return { b, f }; }), M = new THREE.Matrix4(), P = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), T = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), R = new THREE.Quaternion();
  g.pleut = (k, chute = 16) => { for (let i = 0; i < N; i++) { const h = rng(i * 17 + 9), v = i / N, u = borne((k * 1.18 - v) / .18), a = (h() - .5) * 2, y = ry * v ** 1.25, large = rx * Math.sqrt(Math.max(.05, 1 - .55 * v)); P.set(a * large, y * (1 - .28 * a * a) + r * .55 + (1 - u * u) * chute, z0 + (h() - .3) * 1.6 - 1.4 * v); Q.setFromEuler(E.set((h() - .6) * .8 + (1 - u) * 2.5 * (h() - .5), (h() - .5) * .9, h() * TAU)); S.setScalar(u <= 0 ? .0001 : 1); R.copy(Q).multiply(T); M.compose(P, R, S); const l = lots[i % 7], q = Math.floor(i / 7); l.b.setMatrixAt(q, M); P.add(V(0, 0, .112).applyQuaternion(Q)); M.compose(P, Q, S); l.f.setMatrixAt(q, M); } lots.forEach(l => { l.b.instanceMatrix.needsUpdate = l.f.instanceMatrix.needsUpdate = true; }); return g; };
  return g.pleut(1);
}

/* ---------- les écrans ---------- */
// Un snippet basique, sans vues : peint(image, vues).
export const ecranBasique = () => ecranVif((x, L, H, im, vues = '12') => { x.fillStyle = '#10131f'; x.fillRect(0, 0, L, H); if (im) { const s = Math.max(L / im.width, H / im.height), a = L / s, b = H / s; x.drawImage(im, (im.width - a) / 2, (im.height - b) * .35, a, b, 0, 0, L, H); } const f = x.createLinearGradient(0, H * .6, 0, H); f.addColorStop(0, 'rgba(10,13,20,0)'); f.addColorStop(1, 'rgba(10,13,20,.85)'); x.fillStyle = f; x.fillRect(0, H * .6, L, H * .4); ecrit(x, vues, L / 2, H * .83, 150, L - 60, '#ffd23f', .16); ecrit(x, 'VIEWS', L / 2, H * .945, 72, L - 60, '#fff', .18); });
// La courbe plate : aucun bruit autour du son.
export const ecranBuzz = () => ecranVif((x, L, H, k = 1, t = 0) => { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#2a1650'); G.addColorStop(1, '#0c1230'); x.fillStyle = G; x.fillRect(0, 0, L, H); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(30, 270 + i * 72); x.lineTo(L - 30, 270 + i * 72); x.stroke(); } x.strokeStyle = '#ff4a57'; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath(); x.moveTo(40, 540); x.lineTo(40 + (L - 80) * k, 540); x.stroke(); ecrit(x, '0', L / 2, 690, 220, L - 60, '#ff4a57'); });

/* ---------- le calendrier du mois ---------- */
// 30 cases, 5 par rang, milieu en (0, 0, 0). plein(k, images) : les k premières cases portent un snippet.
export function calendrier({ w = 9.4, h = 12 } = {}) {
  const g = new THREE.Group(), id = 'cal' + n++, L = 940, H = 1200, tx = toile(L, H, () => {}), x = tx.x; net(put(g, rbox(w + .8, h + .8, .7, .45), toon(0xffffff, 0xcfe6ff, .06), [0, 0, -.38], { piece: id }), 1.6); const p = plaque(w, h, .3, tx); p.userData.piece = id; g.add(p);
  for (const s of [-1, 1]) net(put(g, rbox(.55, 1.7, .55, .25), toon(0xffc93a), [s * w * .43, h / 2 + .3, .1], { piece: id + 'a' + s }), 1);
  g.plein = (k, images = [], t = 0) => { x.fillStyle = '#fff'; x.fillRect(0, 0, L, H); x.fillStyle = '#1f6fd6'; x.fillRect(0, 0, L, 176); ecrit(x, 'YOUR MONTH', L / 2, 96, 128, L - 160); const C = 5, a = 168, b = 156, dx = (L - C * a) / (C + 1), dy = (H - 176 - 6 * b) / 7;
    for (let i = 0; i < 30; i++) { const X = dx + (i % C) * (a + dx), Y = 176 + dy + Math.floor(i / C) * (b + dy), u = borne(k - i); x.save(); x.translate(X + a / 2, Y + b / 2); x.fillStyle = '#d6ecff'; x.beginPath(); x.roundRect(-a / 2, -b / 2, a, b, 24); x.fill(); if (u <= 0) ecrit(x, String(i + 1), 0, 6, 82, a, '#7fb2ea'); else { const e = 1 + .22 * Math.sin(u * Math.PI); x.scale(e, e); x.beginPath(); x.roundRect(-a / 2, -b / 2, a, b, 24); x.lineWidth = 12; x.strokeStyle = ENCRE; x.stroke(); x.save(); x.clip(); const im = images[(i * 5) % images.length]; if (im) { const s = 1.5 * a / im.width, l = im.width * s, q = im.height * s; x.drawImage(im, -l / 2, -q * .46, l, q); } x.restore(); x.fillStyle = '#fff'; x.strokeStyle = ENCRE; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-20, -28); x.lineTo(30, 0); x.lineTo(-20, 28); x.closePath(); x.stroke(); x.fill(); } x.restore(); } tx.needsUpdate = true; return g; };
  return perso(g).plein(0);
}

// Un panneau secret, des « ? » partout : ce que la mascotte cache dans son dos. Milieu en (0, 0, 0).
export function panneauSecret({ w = 8, h = 9 } = {}) {
  const g = new THREE.Group(), id = 'sec' + n++; net(put(g, rbox(w, h, .6, .4), toon(0xffb81c), [0, 0, -.32], { piece: id }), 1.6);
  const p = plaque(w - .5, h - .5, .3, toile(750, 850, (x, L, H) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, L, H); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { x.save(); x.translate((c + (r % 2 ? .75 : .25)) * L / 4 + 10, (r + .5) * H / 5); x.rotate((c + r) % 2 ? .2 : -.2); ecrit(x, '?', 0, 0, 170, 200, '#fff', .16); x.restore(); } })); p.userData.piece = id; g.add(p); return perso(g);
}
