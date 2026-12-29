// Vidéo « Do NOT use the Carti method » (29/12/2026), d'après un reel de @sykehelpsartists : une image collée en haut dès la première image, la mascotte face caméra
// avec un petit micro à la main, puis une démonstration en plein écran. Mêmes plans, nos personnages, nos mots, le vrai Stalak.
// La voix commande tout : temps-carti.json.
import { creerOutils, W, H, TAU, C, toile, THREE, V, O, suite, applique, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { rappeur } from '../../tools/mascotte3d/rappeurs-cites.js';
import { put, toon, telephone } from '../../tools/mascotte3d/decors.js';

export { W, H };
export const IPS = 30, IMAGES = 1080, BATTEMENTS = 81; // 135 temps par minute
// Places à l'écran (règle du 29/12, /spacing-reels.md) : à lire entre X 150 et 930, Y 210 et 1600 ; image du haut, yeux vers 690, paroles vers 1050.
const HA = 640, HB = 490, YP = 1050; // hauteur de l'affiche, du bandeau du haut, ligne des paroles

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 9, mot: 'different.' } }), { sc, font, x, FIN, TP, TEMPS, w, mots, cligne, cles, calme, mine, main, porte, plan, texte, sousTitres, surEcran, pouls } = o;
  const tr = creerTroupe(o, base), { devant, nom, flash, signature, passageStalak, rayons } = tr, { titre, pt } = creerSerie(o, tr);
  const charge = async n => { const i = new Image(); i.src = base + n; await i.decode(); return i; };
  const [nb, s17, c24, tom, eSon, ePrises, eMontage, ePack] = await Promise.all(['photos/carti-2017-nb.jpg', 'photos/carti-scene-2017.jpg', 'photos/carti-2024.jpg', 'photos/tommy-richman.jpg', 'ecrans/son.jpg', 'ecrans/prises.jpg', 'ecrans/montage.jpg', 'ecrans/pack.png'].map(charge));
  const ex = await Promise.all(Array.from({ length: 30 }, (_, i) => charge(`exemple/f${String(i === 18 ? 300 : i === 26 ? 379 : 4 + i * 15).padStart(4, '0')}.jpg`)));
  // Des coupures normales, puis des effets (sa précision du 29/12, 12 h 11) : au milieu, deux coupures simples puis l'alternance rapide (354 à 371) ; à gauche, l'effet passe au tout début. Jamais les deux en même temps.
  const suiteEx = (a, n) => Promise.all(Array.from({ length: n }, (_, i) => charge(`exemple/f${String(a + i).padStart(4, '0')}.jpg`))), CALME = await Promise.all([suiteEx(285, 98), suiteEx(178, 63), suiteEx(306, 31).then(l => l.reverse())]);
  const calmeA = (k, t) => { const l = CALME[k], n = l.length, i = Math.max(0, Math.floor(t * (k === 2 ? 15 : 30))) % (2 * n - 2); return l[i < n ? i : 2 * n - 2 - i]; };
  const m = (p, s, n = 0) => { const l = mots.filter(k => k.plan === p && k.mot.replace(/[“”]/g, '').toLowerCase().startsWith(s.toLowerCase())); if (!l[n]) throw new Error(`pas de « ${s} » dans le plan ${p}`); return l[n].a; };

  /* ---------- l'image du haut ---------- */
  // Une photo recadrée dans une case : fx, fy = le point de la photo gardé au milieu ; z = grossissement.
  const case_ = (k, im, X, Y, L, Ht, { fx = .5, fy = .5, z = 1 } = {}) => { const s = Math.max(L / im.width, Ht / im.height) * z, a = L / s, b = Ht / s, u = Math.min(im.width - a, Math.max(0, im.width * fx - a / 2)), v = Math.min(im.height - b, Math.max(0, im.height * fy - b / 2)); k.drawImage(im, u, v, a, b, X, Y, L, Ht); };
  // L'affiche du hook : trois vraies photos de Playboi Carti en noir et blanc, fondues l'une dans l'autre, et le nom de son label.
  const fondu = (im, L, r, sens) => { const c = toile(L, HA), k = c.getContext('2d'); k.filter = 'grayscale(1) contrast(1.15) brightness(.82)'; case_(k, im, 0, 0, L, HA, r); k.filter = 'none'; k.globalCompositeOperation = 'destination-in'; const g = k.createLinearGradient(0, 0, L, 0); if (sens < 0) { g.addColorStop(0, '#000'); g.addColorStop(.66, '#000'); g.addColorStop(1, 'transparent'); } else { g.addColorStop(0, 'transparent'); g.addColorStop(.3, '#000'); g.addColorStop(1, '#000'); } k.fillStyle = g; k.fillRect(0, 0, L, HA); return c; };
  const A1 = fondu(s17, 470, { fx: .42, fy: .3, z: 1.25 }, -1), A3 = fondu(c24, 500, { fx: .5, fy: .27, z: 1.12 }, 1);
  const affiche = toile(W, HA); { const k = affiche.getContext('2d'); k.fillStyle = '#07080c'; k.fillRect(0, 0, W, HA); k.filter = 'contrast(1.1)'; case_(k, nb, 205, 0, 690, HA, { fx: .41, fy: .3, z: 1.0 }); k.filter = 'none'; k.drawImage(A1, 0, 0); k.drawImage(A3, W - 500, 0); const g = k.createLinearGradient(0, 260, 0, HA); g.addColorStop(0, 'transparent'); g.addColorStop(1, 'rgba(5,6,10,.88)'); k.fillStyle = g; k.fillRect(0, 0, W, HA); }
  const cadre = f => { x.save(); x.beginPath(); x.rect(0, 0, W, HB); x.clip(); f(); x.restore(); x.fillStyle = C.encre; x.fillRect(0, HB - 4, W, 10); };
  const hautCarti = t => cadre(() => { const z = 1.02 + .035 * inv(t, 0, TP[2]); x.fillStyle = '#07080c'; x.fillRect(0, 0, W, HB); const e = .69 * z; x.save(); x.drawImage(affiche, 540 - 540 * e, 225 - 220 * e, W * e, HA * e); [[540 - 540 * e - 2, 110], [540 + 540 * e + 2, -110]].forEach(([X, d]) => { const g = x.createLinearGradient(X, 0, X + d, 0); g.addColorStop(0, '#07080c'); g.addColorStop(1, 'rgba(7,8,12,0)'); x.fillStyle = g; x.fillRect(Math.min(X, X + d), 0, 110, HB); }); x.restore(); x.save(); x.shadowColor = 'rgba(255,255,255,.75)'; x.shadowBlur = 34; x.font = '900 168px "DM Sans"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-7px'; x.fillStyle = '#fff'; x.fillText('OPIUM', 537, 418); x.shadowBlur = 0; x.fillText('OPIUM', 537, 418); x.restore(); });
  // La méthode Tommy : sa vraie photo à gauche, ses vrais chiffres à droite, quand la voix les dit.
  const hautTommy = t => cadre(() => { const g = x.createLinearGradient(0, 0, 0, HB); g.addColorStop(0, '#f2603a'); g.addColorStop(1, '#8e1f2c'); x.fillStyle = g; x.fillRect(0, 0, W, HB); const u = elan(inv(t, TP[2] - .02, TP[2] + .2)); x.save(); x.translate(300, 345); x.rotate(-.03); x.scale(u * .49, u * .49); x.fillStyle = C.encre; x.fillRect(-262, -272, 524, 544); x.fillStyle = '#fff'; x.fillRect(-254, -264, 508, 528); case_(x, tom, -238, -248, 476, 496, { z: 1 + .02 * (t - TP[2]) }); x.restore();
    const dit = (s, Y, c, coul, a) => { if (t > a - .06) texte(s, 682, Y, c, { coul, trait: .07, ech: elan(inv(t, a - .06, a + .16)) }); }; const a9 = m(5, 'NINE'), a2 = m(5, 'TWO');
    const a1 = m(4, 'One'), aO = m(4, 'OUT'), aS = m(4, 'studio'); if (t < a1 - .06) { dit('TOMMY', 295, 112, C.blanc, m(3, 'Tommy')); dit('RICHMAN', 400, 88, C.jaune, m(3, 'Richman')); } else if (t < a9 - .06) { dit('1 SNIPPET', 265, 96, C.jaune, a1); dit('IN THE STUDIO', 348, 64, C.blanc, aS); dit('NOT OUT YET', 425, 72, C.blanc, aO); } else { dit('9.5M', 272, 132, C.jaune, a9); dit('VIEWS', 362, 66, C.blanc, a9 + .1); dit('#2 HOT 100', 436, 72, C.blanc, a2); } });
  // Trente snippets : un mur d'images tirées de sa vidéo d'exemple.
  const hautMur = t => cadre(() => { x.fillStyle = C.encre; x.fillRect(0, 0, W, HB); const L = 216, h = 384, a = m(6, 'THIRTY'); for (let i = 0; i < 15; i++) { const c = i % 5, l = Math.floor(i / 5), Y = l * h - ((t * 60) % h) - 60; case_(x, ex[(i * 7) % 30], c * L + 3, Y, L - 6, h - 6); } x.fillStyle = 'rgba(8,12,24,.45)'; x.fillRect(0, 0, W, HB); if (t > a - .06) { texte('30', 540, 300, 190, { coul: C.jaune, trait: .06, ech: elan(inv(t, a - .06, a + .2)) }); texte('SNIPPETS', 540, 425, 104, { trait: .07, ech: elan(inv(t, a + .1, a + .3)) }); } });

  /* ---------- le petit micro à poils, dans sa main ---------- */
  const mic = new THREE.Group(); put(mic, new THREE.CapsuleGeometry(.2, .5, 8, 20), toon(0x14161f), [0, 0, 0], { piece: 'mini' }); { const p = new THREE.IcosahedronGeometry(.46, 5), P = p.attributes.position; for (let i = 0; i < P.count; i++) { const h = Math.sin(P.getX(i) * 31 + P.getY(i) * 47 + P.getZ(i) * 23), k = 1 + .1 * h; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } p.computeVertexNormals(); put(mic, p, toon(0xc3ccda), [0, .62, 0], { piece: 'poils' }); }

  // Le micro reste droit, au-dessus de la main, quelle que soit la pose du bras.
  const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), tientMic = q => { const h = q.arms[1].hand; q.root.updateMatrixWorld(true); h.getWorldQuaternion(Q1).invert(); q.root.getWorldQuaternion(Q2); mic.quaternion.copy(Q1).multiply(Q2).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.12, 0, .16))); const p = h.localToWorld(V(0, -.46, 0)), k = q.root.getWorldScale(V(0, 0, 0)).x; mic.position.copy(h.worldToLocal(p.add(V(-.12, .62, .42).multiplyScalar(k)))); mic.scale.setScalar(1.25); };

  /* ---------- la mascotte face caméra, l'invité à côté ---------- */
  const R = { carti: calme(rappeur(font, 'playboi-carti').root), tommy: calme(rappeur(font, 'tommy-richman').root) };
  const MIC = { left: [.75, 1.3, -.95, 0, 1.45] }, face = (t, l) => suite(t, l.map(([a, p, d]) => [a, { ...MIC, ...p }, d]));
  const POINTE = { right: [2.35, .45, .25, 0, .15, 1], nod: -.04, tilt: -.04 }, NON = { right: [1.95, .9, .8, 0, .2, 1], tilt: .1, nod: .05 }, OUVRE = { right: [1.1, .8, .1, 0, .9], tilt: .08 }, TOI = { right: [.7, 1.25, 0, 0, .05, 1], bend: .06 };
  const parle = (de, a, { jeu, visage, haut, qui, sub = true, deb = 540 }) => plan('iglooStudio', de, a, g => {
    const inv_ = qui && R[qui]; if (inv_) { g.add(inv_); }
    return t => ({ vide: false, halo: .3, vignette: .18, m: { x: qui ? -1.5 : 0, z: 3, s: .9, sol: 0 }, vue: cles(t, {}, [[0, pt([0, 8.2, 3], 91, 630, { fov: 34, el: .01 })], [de, pt([0, 8.2, 3], 95, 630, { fov: 34, el: .01 }), a - de, u => u]]),
      regle: q => { applique(q, face(t, jeu)); q.sway(t + 22, 1.4); mine(q, typeof visage === 'function' ? visage(t) : visage, t); porte(q.arms[1].hand, mic); tientMic(q); },
      avant: () => { if (!inv_) return; const z = inv_.userData.api, u = de ? elan(inv(t, de - .02, de + .24)) : 1; inv_.visible = true; inv_.position.set(2.75, -.2 - 4 * (1 - u), .6); inv_.rotation.y = -.2; inv_.scale.setScalar(.9); z.pose({ ...(qui === 'carti' ? { right: [.12, 1.15, -.75, 0, .9], left: [.12, 1.05, -.75, 0, .9], turn: .35, tilt: -.08, nod: .06 } : { right: [1.9, .55, .7, 0, .3, 1], left: [.5, .3, .2, 0, .5], tilt: .1 * Math.sin(t * Math.PI / TEMPS), nod: .05 }), y: inv_.position.y }); z.visage(qui === 'carti' ? 'sur' : 'rire', 0, cligne(t + 1)); z.sway(t, 1.2); },
      dessus: () => { haut(t); if (sub) legende(t); } });
  });
  parle(0, TP[2], { qui: 'carti', haut: hautCarti, visage: t => t > TP[1] ? 'malicieux' : 'crie', jeu: [[-9, NON], [m(1, 'Carti'), POINTE, .3], [m(1, 'blow'), OUVRE, .3], [TP[1], NON, .3], [m(2, 'nobody'), OUVRE, .35]] });
  parle(TP[2], TP[5], { qui: 'tommy', haut: hautTommy, visage: t => t > TP[4] ? 'surpris' : 'fier', jeu: [[-9, OUVRE], [m(3, 'Tommy'), POINTE, .3], [TP[3], OUVRE, .4], [TP[4], POINTE, .3]] });
  parle(TP[5], TP[6], { haut: hautMur, visage: 'rire', jeu: [[-9, TOI], [m(6, 'Here'), OUVRE, .35], [m(6, 'THIRTY'), POINTE, .3]] });

  /* ---------- la démonstration : le vrai Stalak, tenu devant nous ---------- */
  const texEcran = () => { const c = toile(600, 1012), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.k = c.getContext('2d'); return tx; };
  const boite = (s, Y) => { const L = s.split('|'); x.font = '700 46px "DM Sans"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; L.forEach((l, i) => { const g = x.measureText(l).width + 40; x.beginPath(); x.roundRect(540 - g / 2, Y - 39 + i * 72, g, 78, 18); x.fill(); }); x.fillStyle = C.encre; L.forEach((l, i) => x.fillText(l, 540, Y + 2 + i * 72)); };
  // Les vrais écrans de Stalak (captures du 29/12 : téléphone ; la case du pack vient de la version ordinateur, là où le bouton s'appelle « Make the pack »).
  const dansTel = (k, im) => { k.fillStyle = '#0b2a66'; k.fillRect(0, 0, 600, 1012); k.drawImage(im, 0, 12, 600, 600 * im.height / im.width); };
  const touche = (k, X, Y, c, R = 90) => { if (c <= 0 || c >= 1) return; k.fillStyle = `rgba(255,210,63,${.45 * (1 - c)})`; k.beginPath(); k.arc(X, Y, 26 + R * c, 0, TAU); k.fill(); k.strokeStyle = `rgba(255,210,63,${1 - c * c})`; k.lineWidth = 14; k.beginPath(); k.arc(X, Y, 26 + R * c, 0, TAU); k.stroke(); };
  const marque = t => signature(t, m(7, 'stalak'), FIN + 1, 1360); // le nom de l'appli reste sous le téléphone jusqu'au bout de la démonstration
  const demo = (n, lignes, ecran, plus = null, res = Infinity) => plan('iglooStudio', TP[n - 1], TP[n], g => { const tx = texEcran(), tel = devant(calme(telephone(tx, { w: 3.6, h: 6.07 }))), cotes = res < 1e6 ? [0, 1].map(() => { const e = texEcran(), c = devant(calme(telephone(e, { w: 3.6, h: 6.07 }))); c.userData.e = e; g.add(c); return c; }) : []; g.add(tel);
    return t => ({ seul: true, vide: true, vignette: .3, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 860), vue: cles(t, {}, [[0, pt([0, 8, 0], 100, 960)]]),
      avant: () => { const u = inv(t, TP[n - 1], TP[n]); if (t >= res) case_(tx.k, calmeA(0, t - res), 0, 0, 600, 1012); else ecran(tx.k, t); cotes.forEach((c, i) => { const v = elan(inv(t, res - .02, res + .24)); c.visible = v > .02; case_(c.userData.e.k, calmeA(1 + i, t - res), 0, 0, 600, 1012); c.userData.e.needsUpdate = true; surEcran(c, 540 + (i ? 1 : -1) * 222 * v, 615, 13, 91 * v + 1, { rz: (i ? -1 : 1) * .1 }); }); tx.needsUpdate = true; tel.visible = true; surEcran(tel, 540, res < 1e6 ? 735 - 140 * elan(inv(t, res - .02, res + .24)) : 735, 10, (res < 1e6 ? 166 - 46 * elan(inv(t, res - .02, res + .24)) : 166) * (1 + .02 * u), { rz: -.025 + .015 * Math.sin(t * 1.4), ry: .1 * Math.sin(t * 1.1) }); },
      dessus: () => { plus?.(t); boite(lignes, 1014); marque(t); } }); });
  demo(7, 'drop your song in and|pick the best part', (k, t) => { dansTel(k, eSon); touche(k, 300, 12 + 505, inv(t, m(7, 'pick'), m(7, 'pick') + .6)); }, null);
  const aC = m(8, 'cuts'), a9 = m(9, 'hit'), aP = m(9, 'pack'), a30 = m(9, 'THIRTY') - .05;
  demo(8, 'add 2 or 3 takes, they sync|and cut on the beat by themselves', (k, t) => { if (t < aC) { dansTel(k, ePrises); [m(8, 'two'), m(8, 'three'), m(8, 'takes')].forEach((a, i) => touche(k, 118 + 177 * i, 12 + 450, inv(t, a, a + .5))); } else { dansTel(k, eMontage); const v = doux(inv(t, aC + .1, TP[8])); k.fillStyle = '#ffd23f'; k.fillRect(48 + 500 * v, 12 + 640, 8, 96); } });
  demo(9, 'one click, 30 edits,|every one cut different', (k, t) => dansTel(k, eMontage), t => { const v = elan(inv(t, a9 - .06, a9 + .2)) * (1 - inv(t, a30 - .04, a30 + .1)); if (v <= .3) return; const L = 750, h = L * ePack.height / ePack.width, p = 1 - .03 * Math.sin(Math.PI * inv(t, aP, aP + .25)); x.save(); x.translate(540, 850); x.scale(v * p, v * p); x.fillStyle = C.encre; x.beginPath(); x.roundRect(-L / 2 - 12, -h / 2 - 12, L + 24, h + 36, 46); x.fill(); x.beginPath(); x.roundRect(-L / 2, -h / 2, L, h, 36); x.clip(); x.fillStyle = '#fff'; x.fillRect(-L / 2, -h / 2, L, h); x.drawImage(ePack, -L / 2, -h / 2, L, h); touche(x, 22, 0, inv(t, aP, aP + .5), 100); x.restore(); }, a30);
  // Un mois de publications : trente cases, un snippet par jour.
  plan('iglooStudio', TP[9], TP[10], () => t => ({ seul: true, vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 860), vue: cles(t, {}, [[0, pt([0, 8, 0], 100, 960)]]), dessus: () => {
    const L = 122, h = 114, X0 = 540 - 3 * L; x.fillStyle = C.encre; x.beginPath(); x.roundRect(X0 - 22, 340, 6 * L + 44, 5 * h + 44, 40); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X0 - 14, 348, 6 * L + 28, 5 * h + 28, 34); x.fill();
    for (let i = 0; i < 30; i++) { const a = TP[9] + i * .045, u = inv(t, a, a + .16), X = X0 + (i % 6) * L + 6, Y = 362 + Math.floor(i / 6) * h + 6; x.fillStyle = '#d6ecff'; x.beginPath(); x.roundRect(X, Y, L - 10, h - 10, 16); x.fill(); if (u > 0) { x.save(); x.beginPath(); x.roundRect(X, Y, L - 10, h - 10, 16); x.clip(); x.globalAlpha = u; case_(x, ex[i], X, Y, L - 10, h - 10, { fy: .46, z: 1.35 }); x.restore(); } texte(String(i + 1), X + 24, Y + 24, 34, { trait: .12 }); }
    texte('30 DAYS', 540, 275, 110, { coul: C.jaune, trait: .07 }); boite('post one a day,|that\'s a whole month', 1014); marque(t); } }));
  /* ---------- la fin de tous les reels ---------- */
  parle(TP[10], FIN, { sub: false, visage: 'rire', jeu: [[-9, TOI], [m(11, 'I\'ll'), OUVRE, .3]], haut: t => cadre(() => { const g = x.createLinearGradient(0, 0, 0, HB); g.addColorStop(0, '#2b84ee'); g.addColorStop(1, '#0e3f8f'); x.fillStyle = g; x.fillRect(0, 0, W, HB); texte('COMMENT', 540, 262, 92, { trait: .07 }); const s = 'SNIPPET'.slice(0, Math.ceil(7 * inv(t, m(11, 'SNIPPET') - .1, m(11, 'SNIPPET') + .5))); x.fillStyle = C.encre; x.beginPath(); x.roundRect(202, 318, 676, 146, 46); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(210, 326, 660, 130, 40); x.fill(); x.font = '400 96px "Lilita One"'; x.textAlign = 'center'; x.fillStyle = C.encre; x.fillText(s, 540, 395); if (t > m(11, 'send') - .05) { x.restore(); x.save(); x.font = '400 72px "Lilita One"'; voileMots(x.measureText("I'LL SEND YOU THE LINK").width, YP, 116); texte("I'LL SEND YOU THE LINK", 540, YP, 72, { coul: C.jaune, trait: .07 }); } }) });

  // Les paroles, juste sous l'image du haut, comme dans la référence. Le hook garde son titre entier, dès la première image.
  const SOUS = sousTitres(DECOUPE, FORTS), F = new Set(FORTS);
  // Un voile sombre derrière les paroles : elles passent sur la fourrure blanche.
  const voileMots = (L, Y, h) => { x.fillStyle = 'rgba(6,10,26,.62)'; x.beginPath(); x.roundRect(540 - L / 2 - 28, Y - h / 2, L + 56, h, 30); x.fill(); };
  const legende = t => { if (t < TP[1] - .02) { x.font = '400 84px "Lilita One"'; voileMots(x.measureText('Do NOT use the Carti').width, 1052, 200); texte('Do NOT use the Carti', 540, 1010, 84, { trait: .06, ombre: .02 }); texte('method to blow up.', 540, 1096, 84, { trait: .06, ombre: .02 }); return; }
    const l = SOUS.lignes.find(l => t >= l.a - 1e-4 && t < l.b); if (!l) return; x.font = '400 92px "Lilita One"'; const e = 30, L = l.mots.map(m => x.measureText(m.mot).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1), k = Math.min(1, 770 / tot); voileMots(tot * k, YP, 122); let X = 540 - tot * k / 2; l.mots.forEach((m, i) => { texte(m.mot, X + L[i] * k / 2, YP, 92 * k, { coul: t >= m.a && t < m.b + .06 || F.has(m.mot) && t >= m.a ? C.jaune : C.blanc, trait: .065, ombre: .02 }); X += (L[i] + e) * k; }); };
  return { image: (t, r = {}) => o.image(t, r), attend: tr.attend, sc, px: o.px, duree: FIN, plans: o.plans, mots, lignes: SOUS.lignes };
}
const DECOUPE = {
  1: 'Do NOT use the Carti|method to blow up.', 2: 'You can\'t play MYSTERIOUS|when nobody knows|your name yet.', 3: 'Use the|Tommy Richman method.', 4: 'One snippet,|just him and his friends|in the studio,|playing a song|that wasn\'t even OUT.',
  5: 'NINE million views|in under a week.|Then it dropped,|straight to number TWO.', 6: 'So film yourself|rapping your song.|Here\'s how you get|THIRTY snippets|out of it TODAY.', 7: 'First, drop your song|in stalak dot app|and pick the best part.',
  8: 'Add two or three takes.|Your lips sync|and the cuts land|on the beat, automatically.', 9: 'Then hit “Make the pack”.|One click, THIRTY edits,|every one cut different.', 10: 'Post one a day.|That\'s a whole MONTH.', 11: 'Comment “SNIPPET”,|and I\'ll send you|the LINK.' };
const FORTS = ['NOT', 'MYSTERIOUS', 'Tommy', 'Richman', 'OUT.', 'NINE', 'TWO.', 'THIRTY', 'TODAY.', 'MONTH.'];
