// Les outils communs des films « questions rap » : le temps (calé sur la voix), la caméra réglée à l'image, les objets posés sur l'écran,
// les plans, les sous-titres, la boucle. Tirés du film A, qui garde sa propre copie pour rester exactement comme il a été livré.
// Tout est calculé à partir du temps : même temps, même image.
import * as THREE from 'three';
import { creerScene, EXPR } from '../../tools/mascotte3d/scene.js';
import { suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from '../../tools/mascotte3d/jeu.js';
import { V, rng } from '../../tools/mascotte3d/decors.js';
import * as O from '../../tools/mascotte3d/objets.js';

export const W = 1080, H = 1920, IPS = 30, TAU = Math.PI * 2, C = { encre: '#0a0d14', blanc: '#ffffff', jaune: '#ffd23f', rouge: '#ff4a57', vert: '#58e08a', bleu: '#1f6fd6' };
// Où va chaque chose à l'image, en pixels (sa règle du 29/12/2026, 11 h 49, mesurée sur le reel qu'il a envoyé : /mnt/project-files/gabarit-reels) :
// rien à lire ni à regarder à gauche de G, à droite de D, au-dessus de HAUT, sous BAS ; la petite question à QUESTION, le titre au-dessus de la tête (TITRE), les yeux à YEUX, ce que dit la voix à SOUS, l'objet du bas à OBJET ; LARGE : la largeur d'un titre.
export const PLACE = { G: 150, D: 930, HAUT: 210, BAS: 1600, QUESTION: 250, TITRE: 362, YEUX: 655, SOUS: 1050, OBJET: 1320, LARGE: 750 };
export const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** T : les minutages de la voix { duree, plans, mots, bouche } ; images : nombre d'images du film ; battements : temps musicaux dans tout le film ;
 *  pause : { plan, mot } le blanc musical (la durée en plus du film) est ajouté juste après ce mot.
 *  grille : { bpm, departs: [[de, instant, battement], …] } remplace battements quand la musique repart après chaque silence, pile sur l'image :
 *  à partir de « de » (en secondes), « instant » joue le temps n° « battement » du morceau. Le son lit la même grille (emotions.py). */
export async function creerOutils({ base = '', T, q = 1, images, battements, pause, grille }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, { weight: '100 1000' }); await F.load(); document.fonts.add(F); }
  const gl = toile(W, H), sc = await creerScene(gl, { base: base + 'assets/', gl: { preserveDrawingBuffer: true }, images: [222, 402, 311].map(i => `${base}snippet/f0${i}.jpg`) }), font = await O.police(base + 'assets/lilita.json'); sc.taille(W * q, H * q);
  const fin = toile(W, H), x = fin.getContext('2d'), cam = sc.cam, FIN = images / IPS;

  /* ---------- le temps ---------- */
  const iP = pause ? T.mots.findIndex(m => m[3] === pause.plan && m[0] === pause.mot) : -1, tPause = iP < 0 ? Infinity : T.mots[iP][2] - .02, PAUSE = FIN - T.duree;
  const film = v => v > tPause ? v + PAUSE : v, mots = T.mots.map(([mot, a, b, plan]) => ({ mot, a: film(a), b: film(b), plan })), TP = [...T.plans.map(film), FIN], TEMPS = grille ? 60 / grille.bpm : FIN / battements;
  const w = (plan, i) => { const m = mots.filter(m => m.plan === plan)[i]; if (!m) throw new Error(`pas de mot ${i} dans le plan ${plan}`); return m.a; }; // début du mot i du plan
  const voix = t => { const v = t < tPause ? t : t < tPause + PAUSE ? -1 : t - PAUSE, f = v * 30; if (f < 0 || f > T.bouche.length - 2) return 0; const i = Math.floor(f); return lerp(T.bouche[i], T.bouche[i + 1], f - i); };
  const parle = t => Math.max(0, voix(t) * (.72 + .28 * Math.sin(t * 41)) - .06), cligne = (t, k = 0) => { const u = (t * .37 + .2 + k) % 1; return u < .03 ? Math.sin(u / .03 * Math.PI) : 0; };
  const battement = t => { if (!grille) return t / TEMPS; const [, a, b] = grille.departs.reduce((g, d) => t >= d[0] - 1e-6 ? d : g); return b + (t - a) / TEMPS; }; // où en est la musique, en temps du morceau
  const frappe = (t, n) => t + (Math.floor(battement(t) + 1e-4) + n - battement(t)) * TEMPS; // l'instant du n-ième temps après t
  const temps = t => Math.floor(grille ? battement(t) + 1e-6 : t / TEMPS), pouls = t => Math.exp(-(grille ? (battement(t) + 1e-6) % 1 * TEMPS : t % TEMPS) * 9), rebond = (t, k, h = 1) => { const u = ((battement(t) + k * .3) % 2 + 2) % 2 / 2; return h * 4 * u * (1 - u); };

  /* ---------- la caméra se règle à l'image ---------- */
  // Une vue : le point visé, sa place à l'image (X, Y) et la distance. Deux façons de la donner, en pixels :
  //   un personnage entier { x, y, z, s, tete (haut), h (hauteur), X (milieu), taille (sa hauteur en unités) } ; ou un point du décor { viser: [x, y, z], ppu (pixels par unité), X, Y }.
  //   monte : tout le décor remonte d'autant de pixels, pour amener les yeux à PLACE.YEUX (verifs/place.py les mesure).
  function vue({ viser, ppu, x: mx = 0, y = 0, z = 0, s = .85, sol = 0, fov = 40, az = 0, el = 0, X = 540, Y = 900, tete = 400, h = 1250, roulis = 0, taille = 11.45, monte = 0 }) {
    const f = 2 * Math.tan(fov * Math.PI / 360), Hm = taille * s; if (viser) return { x: viser[0], y: viser[1], z: viser[2], d: H / (ppu * f), X, Y: Y - monte, fov, az, el, roulis };
    return { x: mx, y: sol + y + Hm / 2, z, d: Hm * Math.cos(el) / (h / H * f), X, Y: tete - monte + h / 2, fov, az, el, roulis };
  }
  const camera = v => ({ pos: [v.x + v.d * Math.sin(v.az) * Math.cos(v.el), v.y + v.d * Math.sin(v.el), v.z + v.d * Math.cos(v.az) * Math.cos(v.el)], vise: [v.x, v.y, v.z], fov: v.fov, roulis: v.roulis, decale: [(540 - v.X) / W, (960 - v.Y) / H] });
  // cles(t, réglages communs, [[temps, réglages, durée, courbe], …]) : la distance varie de façon régulière à l'œil (en logarithme)
  function cles(t, base, l) {
    let r = { ...base, ...l[0][1] }, c = vue(r);
    for (let i = 1; i < l.length; i++) { const [a, v, d = .4, e = doux] = l[i]; if (t <= a) break; r = { ...r, viser: null, ...v }; const n = vue(r), u = e(clamp((t - a) / d)); for (const k in n) c[k] = k === 'd' ? Math.exp(lerp(Math.log(c.d), Math.log(n.d), u)) : lerp(c[k], n[k], u); } return c;
  }
  const secousse = (t, t0, a = 26, v = 62) => t < t0 ? [0, 0] : [a * Math.sin((t - t0) * v) * Math.exp(-(t - t0) * 9), a * .8 * Math.cos((t - t0) * v * 1.13) * Math.exp(-(t - t0) * 9)], secousses = (t, ...l) => [0, 1].map(i => l.reduce((s, [t0, a]) => s + secousse(t, t0, a)[i], 0));
  // Un objet posé sur l'image, face à nous : centre (X, Y) en pixels, à la distance D, à l'échelle « pixels par unité ».
  const pixel = D => 2 * D * Math.tan(cam.fov * Math.PI / 360) / H, dec = [0, 0], tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const point = (X, Y, D) => { const e = pixel(D); return V((X + dec[0] * W - 540) * e, (960 - Y - dec[1] * H) * e, -D).applyMatrix4(cam.matrixWorld); };
  function surEcran(o, X, Y, D, ppu, { rx = 0, ry = 0, rz = 0, ex = 1, ey = 1 } = {}) { const k = ppu * pixel(D); o.position.copy(point(X, Y, D)); o.quaternion.copy(cam.quaternion).multiply(tmpQ.setFromEuler(tmpE.set(rx, ry, rz))); o.scale.set(k * ex, k * ey, k); if (!(ppu > .01)) o.visible = false; return o; }
  // Un personnage posé sur l'image, face à nous, pieds en (X, Y), h : sa hauteur en pixels ; k : de 0 (sa place dans le décor) à 1 (devant tout, à la distance D). À appeler dans « avant » : la mascotte passe ainsi devant un grand téléphone.
  const ombres = (m, oui) => { if ((m.ombreOn ?? true) === oui) return; m.ombreOn = oui; m.root.traverse(o => { if (o.isMesh) { o.userData.cs ??= o.castShadow; o.castShadow = oui && o.userData.cs; } }); }; // tout près de la caméra, son ombre tomberait n'importe où sur le sol
  let cadre = {}; const devantTout = (m, X, Y, h, { D = 8.6, k = 1, taille = 11.45, rx = 0, ry = 0, rz = 0, trait = .5 } = {}) => { const r = m.root; if (k <= 0) return m; ombres(m, k < .3); const d0 = cam.position.distanceTo(r.position); cadre.foyer = d0 - 1.5; /* le trait maigrit avec elle, même si elle vient tout près */ if (m === sc.mascotte('dessin')) epais(Math.exp(lerp(0, Math.log(trait * D / d0), k))); const P = r.position.clone(), Q = r.quaternion.clone(), s = r.scale.x; surEcran(r, X, Y, D, h / taille, { rx, ry, rz }); r.position.lerp(P, 1 - k); r.quaternion.slerp(Q, 1 - k); r.scale.setScalar(Math.exp(lerp(Math.log(s), Math.log(r.scale.x), k))); r.updateMatrixWorld(true); return m; };
  const px = v => { const p = v.clone().project(cam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };

  /* ---------- objets partagés ---------- */
  const calme = o => { o.traverse(q => { q.castShadow = q.receiveShadow = false; }); return o; }; // un objet posé sur l'image ne fait pas d'ombre au décor
  const pose = (g, q, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.setScalar(k); if (g && q.parent !== g) g.add(q); return q; };
  // Un mot en relief, centré sur son milieu, 1 unité = hauteur d'une capitale.
  const CAP = .974, relief = (s, o = {}) => { const g = new THREE.Group(), m = O.mot(font, s, { corps: 1 / CAP, ...o, fin: (o.fin ?? 1.35) * .5 }); m.position.y = -.5; g.add(m); g.larg = m.userData.larg; g.lettres = m.lettres; return g; };
  // Un compteur en relief : chaque case garde ses dix chiffres prêts, on montre le bon. Jamais de zéros devant.
  function compteur(modele, o = {}) {
    const g = new THREE.Group(), cases = []; let X = 0;
    for (const c of modele) { const chiffre = c === '0', l = {}, pas = chiffre ? .92 : c === ',' ? .4 : c === '-' ? .6 : .86; for (const k of chiffre ? '0123456789' : c) { const m = O.mot(font, k, { corps: 1 / CAP, ...o, fin: (o.fin ?? 1.35) * .5 }); m.position.set(X + pas / 2, -.5, 0); g.add(m); l[k] = m; } cases.push({ l, chiffre, pas, x: X }); X += pas; }
    g.children.forEach(m => { m.position.x -= X / 2; }); g.larg = X; const n0 = cases.filter(c => c.chiffre).length;
    g.montre = n => { const s = String(Math.round(Math.abs(n))).padStart(n0, '0'), debut = Math.min(s.search(/[1-9]/) + 1 || n0, n0) - 1; let k = -1, cache = 0; const vus = cases.map(({ chiffre, pas, l }) => { if (chiffre) k++; const vu = chiffre ? k >= debut : l[','] ? k >= debut : true; if (!vu) cache += pas; return vu && (chiffre ? s[k] : true); }); cases.forEach(({ l, chiffre, pas, x }, i) => { const signe = !chiffre && !l[','], X0 = x + pas / 2 - X / 2 + (signe ? cache : -cache) / 2; for (const d in l) { l[d].visible = chiffre ? d === vus[i] : !!vus[i]; l[d].position.x = X0; } }); return g; };
    return g;
  }
  const claque = (t, t0, d = .16) => { const u = inv(t, t0 - d, t0); return u < 1 ? lerp(3.4, 1, u * u) : 1 - .1 * Math.exp(-(t - t0) * 16) * Math.cos((t - t0) * 40); }; // une étiquette qui claque : elle arrive de l'objectif
  // Des éclats de lumière qui s'allument tour à tour sur des points du décor, toujours face à nous.
  const scintilles = (g, n, r = .5) => { const l = Array.from({ length: n }, () => { const e = calme(O.eclat(r, 0xfff3b0)); e.children[0].userData.fin = .5; g.add(e); return e; }); return (t, pts, actif = true) => l.forEach((e, i) => { const u = t * 1.25 + i / n, k = u % 1, p = pts[(i * 3 + Math.floor(u) * 5) % pts.length]; e.visible = !!actif && k < .5 && Math.sin(k * TAU) > .3; if (!e.visible) return; e.position.set(...p); e.position.addScaledVector(cam.position.clone().sub(e.position).normalize(), .8); e.quaternion.copy(cam.quaternion); e.scale.setScalar(Math.max(.001, Math.sin(k * TAU))); }); };

  /* ---------- la mascotte ---------- */
  const main = (m, cote, k = -.5) => m.arms[cote].hand.localToWorld(V(0, k, 0)), monde = (m, x, y, k = 0) => m.body.localToWorld(m.onBody(x, y, k));
  const porte = (parent, o) => { o.userData.porte = true; if (o.parent !== parent) parent.add(o); return o; }; // un objet porté par la mascotte (rendu au changement de plan)
  // Un artiste ne parle jamais avec la voix du film : ses lèvres restent closes, c'est la mascotte qui raconte.
  const mine = (m, nom, t, o = {}) => { if (m !== sc.mascotte('dessin')) return m.face(o.mouth === 'big' ? 'crie' : nom, nom === 'rire' ? .35 : 0, cligne(t, .4)); const v = parle(t), e = { ...(EXPR[nom] || EXPR.fier), ...o }; if (v > .03 && !e.laugh && !o.mouth) e.mouth = nom === 'triste' ? (v > .45 ? 'o' : 'sad') : nom === 'surpris' ? 'o' : 'talk'; m.face(e, e.laugh ? .35 + v * .65 : v, cligne(t)); };
  // La mascotte en petite compagne de l'artiste (règle du 29/12/2026) : elle raconte, montre et réagit. À appeler dans « avant » ; place : comme « m » d'un plan (y au-dessus du sol), ou dans le repère d'un objet (sur : la voiture…).
  // po : une pose, ou [[temps, pose, durée], …] ; h : l'heure de ses mèches, pour la boucle.
  // Son trait maigrit avec elle : au trait d'une mascotte de taille normale, son petit visage deviendrait tout noir.
  const epais = k => { const M = sc.mascotte('dessin'); if ((M.epais ?? 1) === k) return; M.epais = k; M.root.traverse(m => { const u = m.userData; if (!u.perso) return; u.fin0 ??= u.fin ?? 1; u.fin = u.fin0 * k; }); };
  const compagne = (t, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = .4, sur }, po = 'repos', nom = 'fier', { h = t, meches = 2, ...o } = {}) => { const M = sc.mascotte('dessin'); epais(.66); M.root.visible = true; applique(M, suite(t, Array.isArray(po) && Array.isArray(po[0]) ? po : [[-9, po]])); M.sway(h + 22, meches); mine(M, nom, t, o); M.root.position.set(x, y, z); M.root.rotation.set(rx, ry, rz); M.root.scale.setScalar(s);
    if (sur) { sur.updateMatrixWorld(true); M.root.updateMatrix(); M.root.matrix.premultiply(sur.matrixWorld).decompose(M.root.position, M.root.quaternion, M.root.scale); } else M.root.position.y += sc.lieu(actif.lieu).sol; M.root.updateMatrixWorld(true); return M; };
  // Un autre artiste dans la scène (l'acteur du plan, lui, est réglé par « m » et « regle »). place : en unités du décor, ou dans le repère d'un objet (sur) ; po : une pose ou une suite de poses ; ouvre : sa bouche.
  const avec = (g, p, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = .7, sur }, t, po = 'repos', nom = 'cool', ouvre = 0, meches = 1) => { if (p.root.parent !== g) g.add(p.root); p.root.visible = true; applique(p, suite(t, Array.isArray(po) && Array.isArray(po[0]) ? po : [[-9, po]])); p.sway?.(t + 22, meches); p.face(nom, ouvre, cligne(t, .8)); p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); p.root.scale.setScalar(s);
    if (sur) { sur.updateMatrixWorld(true); p.root.updateMatrix(); p.root.matrix.premultiply(sur.matrixWorld).decompose(p.root.position, p.root.quaternion, p.root.scale); } p.root.updateMatrixWorld(true); return p; };
  // Où se trouve un point de la mascotte (ou d'un artiste, perso) dans le décor, pour une place et une pose données.
  const ou = (q, po, f, perso) => { const m = perso ?? sc.mascotte('dessin'); applique(m, suite(0, [[-9, po]])); m.root.position.set(q.x ?? 0, (q.sol ?? 0) + (q.y ?? 0), q.z ?? 0); m.root.rotation.set(0, q.ry ?? 0, 0); m.root.scale.setScalar(q.s ?? 1); m.root.updateMatrixWorld(true); return f(m).toArray(); };

  // Les angles d'un bras pour que la main arrive sur un point du décor (cible) ; marche pour la mascotte et les personnages. depart : la pose d'où l'on part ;
  // place(p) : pose le personnage (corps et position) avec ces bras ; k : le point de la main, sous le poignet. Recherche sans hasard, refaite une seule fois par geste.
  function atteint(perso, cote, cible, depart, place, k = -.5) {
    const B = [[-.4, 2.9], [-1.2, 2.6], [-1.8, 2.2], [-.3, 1.8]], idx = [0, 1, 2, 4], nom = cote < 0 ? 'right' : 'left', a = [...depart, 0, 0, 0, 0, 0, 0, 0].slice(0, 7).map(v => v || 0), T = V(...cible), h = V(0, 0, 0);
    const ecart = () => { place({ [nom]: a }); perso.root.updateMatrixWorld(true); h.set(0, k, 0); return perso.arms[cote].hand.localToWorld(h).distanceTo(T); }; let e = ecart(), pas = .5;
    for (let n = 0; n < 60 && pas > .004 && e > .02; n++) { let mieux = false; idx.forEach((i, j) => { for (const d of [pas, -pas]) { const v = a[i]; a[i] = Math.min(B[j][1], Math.max(B[j][0], v + d)); const q = ecart(); if (q < e - 1e-5) { e = q; mieux = true; return; } a[i] = v; } }); if (!mieux) pas *= .55; }
    a.reste = e; return a;
  }

  /* ---------- les textes ---------- */
  function texte(s, X, Y, corps, { coul = C.blanc, trait = .085, ombre = .03, police = 'Lilita One', gras = 400, ech = 1, rot = 0, alpha = 1, aligne = 'center', lueur = 0 } = {}) {
    if (alpha <= 0 || ech <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); x.globalAlpha = alpha; x.font = `${gras} ${corps}px "${police}"`; x.textAlign = aligne; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = C.encre; x.fillStyle = C.encre;
    if (trait) { x.save(); x.shadowColor = lueur ? 'rgba(8,12,24,.9)' : 'rgba(10,13,20,.55)'; x.shadowBlur = corps * (lueur || .16); x.fillText(s, 0, 0); if (lueur) x.fillText(s, 0, 0); x.restore(); x.lineWidth = corps * trait; x.strokeText(s, 0, 0); if (ombre) { x.strokeText(s, 0, corps * ombre); x.fillText(s, 0, corps * ombre); } } x.fillStyle = coul; x.fillText(s, 0, 0); x.restore();
  }
  // Une source ou une précision, en petit, dans une bulle sombre.
  const source = (s, Y, a = 1) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = '700 31px "DM Sans"'; const L = x.measureText(s).width + 44; x.beginPath(); x.roundRect(540 - L / 2, Y - 26, L, 52, 26); x.fillStyle = 'rgba(10,13,20,.82)'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 2); x.restore(); };
  // La question, en petit, tout en haut, de la fin de l'accroche jusqu'à la solution.
  const bandeau = (s, a) => { if (a <= 0) return; const Y = lerp(PLACE.QUESTION - 60, PLACE.QUESTION, sortie(a)); x.save(); x.globalAlpha = Math.min(1, a * 2); x.font = '400 42px "Lilita One"'; const k = Math.min(1, 706 / x.measureText(s).width); x.font = `400 ${42 * k}px "Lilita One"`; const L = x.measureText(s).width + 64; x.beginPath(); x.roundRect(540 - L / 2, Y - 35, L, 72, 36); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.roundRect(540 - L / 2 + 6, Y - 29, L - 12, 60, 30); x.fillStyle = C.bleu; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, Y + 3); x.restore(); };
  // Sous-titres : decoupe = { plan: 'une ligne|la suivante' } ; forts = les mots en jaune ; « stalak dot app » s'écrit stalak.app. Une ligne qui commence par ~ n'est pas dessinée : ses mots sont déjà en énorme à l'image.
  function sousTitres(decoupe, forts) {
    const F = new Set(forts), lignes = [];
    for (const p in decoupe) { const l = mots.filter(m => m.plan === +p); let i = 0; for (const ligne of decoupe[p].split('|')) { const cache = ligne[0] === '~', s = cache ? ligne.slice(1) : ligne, k = s.split(' ').length, q = l.slice(i, i + k); if (q.map(m => m.mot).join(' ') !== s) throw new Error(`sous-titre du plan ${p} : « ${s} » au lieu de « ${q.map(m => m.mot).join(' ')} »`); i += k; const d = q.findIndex((m, j) => m.mot === 'stalak' && q[j + 1]?.mot === 'dot'); lignes.push({ a: q[0].a, cache, mots: d < 0 ? q : [...q.slice(0, d), { mot: 'stalak.app', a: q[d].a, b: q[d + 2].b }, ...q.slice(d + 3)] }); } if (i !== l.length) throw new Error('il manque des mots dans les sous-titres du plan ' + p); }
    lignes.sort((a, b) => a.a - b.a); lignes.forEach((l, i) => { const s = lignes[i + 1]; l.b = Math.min(s ? s.a - (/^comment$/i.test(s.mots[0].mot) ? .12 : 0) : FIN, l.mots.at(-1).b + .5); }); // le titre COMMENT arrive à la place des sous-titres : la ligne d'avant s'en va juste avant lui
    const dessine = t => { const l = lignes.find(o => t >= o.a - 1e-4 && t < o.b); if (!l || l.cache) return; const corps = 96; x.font = `400 ${corps}px "Lilita One"`; const e = x.measureText(' ').width * 1.75, L = l.mots.map(m => x.measureText(m.mot).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1), k = Math.min(1, PLACE.LARGE / tot); let X = 540 - tot * k / 2; l.mots.forEach((m, i) => { const larg = L[i] * k; if (t >= m.a - 1e-4) { const u = t - m.a, z = 1 + .22 * Math.exp(-u * 16); texte(m.mot, X + larg / 2, PLACE.SOUS, corps * k, { coul: F.has(m.mot) ? C.jaune : C.blanc, ech: z, lueur: .36 }); } X += larg + e * k; }); };
    dessine.lignes = lignes; return dessine;
  }

  /* ---------- les plans et l'image ---------- */
  const plans = [], S = nom => sc.lieu(nom).S, acteurs = new Set(); let actif = null;
  // plan(lieu, début, fin, monte) : monte(groupe) construit les objets une fois et rend t => { vue, m (place de la mascotte), regle, avant, dessus, vide }
  // En plus : acteur (l'artiste qui joue la scène à la place de la mascotte ; elle ne se montre alors que si « avant » appelle compagne()), seul (sans la mascotte), allonge (bras étirés), calque (un dessin plein écran derrière les personnages et devant le décor), horloge (l'heure du décor, pour la boucle).
  // La caméra ne tremble jamais et ne donne pas de coup (sa demande du 29/12/2026, 2 h 21 : « il y a trop de vibrations de caméra ») : « secousse » n'est plus lu,
  // et chaque mouvement est adouci : la caméra est la moyenne de ses places sur 0,15 s avant et après. Près d'une coupe, la durée se réduit : le raccord et la boucle restent exacts.
  const POIDS = Array.from({ length: 13 }, (_, i) => [(i - 6) / 6, Math.cos((i - 6) / 7 * Math.PI / 2) ** 2]), SOMME = POIDS.reduce((s, [, k]) => s + k, 0);
  const vueDouce = (p, t, option) => { const h = clamp(Math.min(t - p.de, p.a - 1e-4 - t), 0, .15), m = {}; for (const [d, k] of POIDS) { const v = p.f(t + d * h, option).vue; for (const n in v) m[n] = (m[n] ?? 0) + (n === 'd' ? Math.log(v[n]) : v[n]) * k / SOMME; } m.d = Math.exp(m.d); return m; };
  const plan = (lieu, de, a, monte) => { const g = new THREE.Group(); g.visible = false; plans.push({ lieu, de, a, g, monte, f: null }); };
  function image(t0, { nu = false, dessus, option } = {}) {
    const t = ((t0 % FIN) + FIN) % FIN, p = plans.find(p => t >= p.de && t < p.a) || plans[0], S0 = S(p.lieu), M = sc.mascotte('dessin');
    if (actif !== p) { if (actif) actif.g.visible = false; const l = []; for (const q of [M.root, ...acteurs]) q.traverse(o => { if (o.userData.porte) l.push(o); }); l.forEach(o => o.removeFromParent()); } if (!p.f) { S0.add(p.g); p.f = p.monte(p.g) || (() => ({})); } p.g.visible = true; actif = p;
    const v = vueDouce(p, t, option || {}), r = p.f(t, option || {}), l = sc.lieu(p.lieu), c = cadre = camera(v); dec[0] = c.decale[0]; dec[1] = c.decale[1]; l.g?.meubles?.forEach(o => { o.visible = !r.vide; }); epais(1); ombres(M, true); M.root.visible = !r.seul && !r.acteur; if (r.acteur) { const q = r.acteur.root; acteurs.add(q); if (q.parent !== p.g) p.g.add(q); q.visible = !r.seul; } for (const q of r.acteur ? [M, r.acteur] : [M]) for (const c of [-1, 1]) q.arms[c].sh.scale.set(1, q === (r.acteur ?? M) ? r.allonge ?? 1 : 1, 1); // allonge : les bras s'étirent un peu, comme dans un dessin animé
    sc.plan({ lieu: p.lieu, cam: c, acteur: r.acteur, m: r.m || {}, regle: r.regle || (() => {}), avant: r.avant, t: (r.horloge ?? t) + 22, calque: r.calque, trait: r.trait, halo: r.halo ?? .45, vignette: r.vignette ?? .25 }); M.root.visible = true;
    x.imageSmoothingQuality = 'high'; x.drawImage(gl, 0, 0, W, H); if (!nu) { r.dessus?.(x); dessus?.(t); } return fin;
  }
  return { gl, sc, font, cam, fin, x, FIN, PAUSE, tPause, mots, TP, TEMPS, w, voix, parle, cligne, battement, frappe, temps, pouls, rebond, vue, camera, cles, secousse, secousses, pixel, point, surEcran, devantTout, px, calme, pose, relief, compteur, claque, scintilles, main, monde, porte, mine, compagne, avec, ou, atteint, texte, source, bandeau, sousTitres, plans, plan, S, image };
}
export { THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan };
