// Les deux chambres du format « rappeur A contre rappeur B », refaites le 30/12 (« fais que ça soit plus beau visuellement ») :
// la même pièce deux fois, éteinte et grise chez A, allumée chez B, cadrées pareil. L'ordinateur montre le vrai écran : la caméra y entre sans fondu.
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import { put, rbox, toon, neon, cyl, lamp, light, icicles, pile, rng } from '../../tools/mascotte3d/decors.js';
import { toile, plaque } from '../../tools/mascotte3d/accessoires.js';
import { araignee } from '../../tools/mascotte3d/objets-chrono.js';

export const LA = 1080, HA = 885;
const TAU = Math.PI * 2, lerp = (a, b, u) => a + (b - a) * u, clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

export async function creerSalles({ base, fete = false }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, n === 'DM Sans' ? { weight: '100 1000' } : {}); await F.load(); document.fonts.add(F); }
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'), cam = sc.cam;
  const photo = f => new Promise((ok, non) => { const o = new Image(); o.onload = () => ok(o); o.onerror = non; o.src = base + f; }), lune = await photo('w/nuit/lune.webp');

  // les deux écrans d'ordinateur : une toile de la taille d'une case, la vraie image de l'histoire est dessinée dessus
  const ecrans = [0, 1].map(() => { const t = toile(LA, HA, x => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, LA, HA); }); t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; });
  const halo = (c, k = 1) => { const t = toile(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); const m = new THREE.MeshBasicMaterial({ map: t, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: k }); return m; };
  const lueur = (g, c, w, h, pos, k) => { const m = put(g, new THREE.PlaneGeometry(w, h), halo(c, k), pos, { trait: false, ombre: false }); m.renderOrder = 3; return m; };

  const EC = [-4.3, 5.65, -.9], ROT = .3, HE = 3.25, LE = HE * LA / HA;        // l'écran : centre, angle, taille (mêmes proportions que la case)
  function piece(b) {
    const S = new THREE.Scene(), g = new THREE.Group(), an = [], r = rng(7), T = (bleu, gris) => toon(b ? bleu : gris); S.add(g); S.background = new THREE.Color(b ? 0x0a2a78 : 0x4a4e56);
    light(g, { key: b ? 0xfff1e2 : 0xffffff, ki: b ? 1.3 : 1.15, pos: b ? [-6, 15, 16] : [-2.5, 17, 11], hs: b ? 0xdbe6ff : 0xffffff, hg: b ? 0x4a63b8 : 0x777b84, hi: b ? .92 : .85, span: 14 });
    // le mur de blocs de glace, de teintes un peu différentes
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const c = b ? [0x1a48b4, 0x2153c6, 0x163f9f, 0x1d4dbc] : [0x7d828b, 0x888d96, 0x737881, 0x81868f], m = put(g, rbox(3.0, 2.0, .8, .2), toon(c[Math.floor(r() * 4)]), [(i - 4) * 3.05 + (j % 2) * 1.5 - .7, j * 2.05 + .9, -5.2 + .12 * r()], { ombre: false, piece: 'm' + i + '-' + j }); m.receiveShadow = true; }
    put(g, new THREE.BoxGeometry(60, .3, 40), T(0x8fbdf6, 0xa6abb3), [0, -.15, 0], { piece: 'sol', ombre: false }).receiveShadow = true;
    put(g, cyl(5.6, 5.6, .14, 64), T(0x1f6fd6, 0x6c717a), [.5, .07, .4], { piece: 'tapis1' }); put(g, cyl(4.85, 4.85, .16, 64), T(0xf4f9ff, 0xb9bec6), [.5, .08, .4], { piece: 'tapis2' }); put(g, cyl(4.35, 4.35, .18, 64), T(0x2b84ee, 0x858a93), [.5, .09, .4], { piece: 'tapis3' });
    // la fenêtre : la nuit et la neige chez B, la pluie chez A
    const f = new THREE.Group(); f.position.set(-4.75, 9.55, -4.72); g.add(f); const tv = toile(560, 400, () => {}); put(f, rbox(4.5, 3.4, .5, .25), T(0x7fb8f6, 0xa3a8b1), [0, 0, 0], { piece: 'fen' }); put(f, new THREE.PlaneGeometry(3.7, 2.64), new THREE.MeshBasicMaterial({ map: tv }), [0, 0, .27], { ombre: false, piece: 'vitre' });
    put(f, rbox(.2, 2.8, .16, .06), T(0x7fb8f6, 0xa3a8b1), [0, 0, .34], { piece: 'fen' }); put(f, rbox(3.8, .2, .16, .06), T(0x7fb8f6, 0xa3a8b1), [0, 0, .34], { piece: 'fen' });
    an.push(t => { const x = tv.x; if (b) { const q = x.createLinearGradient(0, 0, 0, 400); q.addColorStop(0, '#071a52'); q.addColorStop(1, '#2b6fd8'); x.fillStyle = q; x.fillRect(0, 0, 560, 400); x.drawImage(lune, 330, 46, 170, 170); x.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const v = 60 + 90 * ((i * .37) % 1); x.globalAlpha = .9; x.beginPath(); x.arc((i * 97.3 + 18 * Math.sin(t + i)) % 560, (i * 61.7 + t * v) % 420 - 10, 4 + 5 * ((i * .61) % 1), 0, TAU); x.fill(); } x.globalAlpha = 1; } else { x.fillStyle = '#4d525b'; x.fillRect(0, 0, 560, 400); x.fillStyle = '#5f646d'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse((i * 120 + t * 12) % 720 - 80, 70 + (i % 2) * 46, 110, 48, 0, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(235,240,248,.75)'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 40; i++) { const v = 620 + 260 * ((i * .37) % 1), Y = (i * 53.1 + t * v) % 470 - 40, X = (i * 83.7) % 600; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 9, Y + 42); x.stroke(); } } tv.needsUpdate = true; });
    // le bureau en glace et l'ordinateur
    const d = new THREE.Group(); d.position.set(-4.75, 0, -.75); d.rotation.y = ROT; g.add(d); put(d, rbox(5.6, .55, 3.2, .2), T(0xd3e6ff, 0xc3c8d0), [0, 3.1, 0], { piece: 'plateau' }); for (const X of [-2.1, 2.1]) put(d, rbox(.95, 2.9, 2.4, .2), T(0x8cc6fa, 0x8f949d), [X, 1.45, 0], { piece: 'pied' + X }); if (b) icicles(d, -2.6, 2.6, 2.9, 1.42, 9, 21, .8); else icicles(d, -2.6, 2.6, 2.9, 1.42, 4, 8, .45, 0xb4b9c1);
    const e = new THREE.Group(); e.position.set(EC[0], EC[1], EC[2]); e.rotation.y = ROT; g.add(e); put(e, rbox(LE + .5, HE + .5, .42, .24), toon(b ? 0x14161f : 0x2c2f36), [0, 0, -.24], { piece: 'ec' }); const vitre = put(e, new THREE.PlaneGeometry(LE, HE), new THREE.MeshBasicMaterial({ map: ecrans[b] }), [0, 0, 0], { ombre: false, piece: 'ec2' }); void vitre;
    put(e, rbox(.7, .9, .4, .1), toon(0x14161f), [0, -2.2, -.3], { piece: 'pied' }); put(e, rbox(2.1, .16, 1.2, .08), toon(0x14161f), [0, -2.36, 0], { piece: 'pied' });
    if (b) { put(e, pile(LE * .56, .42, .42, 5, .12), toon(0xf8fcff), [0, HE / 2 + .16, -.24], { piece: 'ecneige' }); lueur(e, 0x3f9bff, 8.4, 7.2, [0, 0, -.6], .55); }
    put(d, rbox(2.5, .16, .85, .07), T(0x2b84ee, 0x5a5f68), [.5, 3.45, 1.0], { piece: 'clav' }); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) put(d, rbox(.2, .07, .22, .03), toon(b ? ((i + j) % 4 ? 0xeaf5ff : 0xffd23f) : 0x8f949d), [-.42 + i * .27, 3.55, .84 + j * .3], { trait: false, ombre: false });
    // l'enceinte, sous la lettre
    const s = new THREE.Group(); s.position.set(5.15, 0, -2.5); s.rotation.y = -.3; g.add(s); put(s, rbox(3.1, 4.7, 2.3, .22), T(0x1f3f9a, 0x4f545d), [0, 2.35, 0], { piece: 'enc' }); const cones = [[1.5, 1.02], [3.62, .56]].map(([y, q]) => { put(s, cyl(q * 1.2, q * 1.2, .12, 40), T(0x0f2360, 0x3a3e46), [0, y, 1.17], { rot: [Math.PI / 2, 0, 0], piece: 'encr' + y }); const m = put(s, cyl(q * .62, q * .98, .22, 40), T(0x4f9bff, 0x767b84), [0, y, 1.25], { rot: [Math.PI / 2, 0, 0], piece: 'cone' + y }); const c = put(s, cyl(q * .28, q * .32, .16, 28), T(0xffd23f, 0x9aa0a9), [0, y, 1.4], { rot: [Math.PI / 2, 0, 0], piece: 'conec' + y }); return [m, c]; });
    if (b) { put(s, pile(1.75, .6, 1.3, 8, .12), toon(0xf8fcff), [0, 4.62, 0], { piece: 'sneige' }); an.push((t, bat) => cones.forEach(([m, c]) => { m.scale.set(1 + .1 * bat, 1 + .9 * bat, 1 + .1 * bat); c.scale.setScalar(1 + .28 * bat); c.position.z = 1.4 + .14 * bat; })); } else { const w = araignee({ r: 1.5 }); w.position.set(-1.5, 4.6, 1.22); s.add(w); }
    // la lettre au mur : un néon allumé chez B, grillé chez A
    const L = O.mot(font, b ? 'B' : 'A', { corps: 2.55, teinte: b ? ['#ffffff', '#cfe6ff', '#ffffff', '#9cc8f6', '#2f7ff0'] : ['#d5d9df', '#b7bcc4', '#e6e9ee', '#8f949c', '#5c616a'], prof: .14, fin: 1.7 }); L.position.set(4.85, 5.85, -4.35); g.add(L); const ml = []; L.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); ml.push(o.material); } });
    const lh = lueur(g, b ? 0x4aa3ff : 0xdfe6f2, 8.6, 8.6, [4.85, 6.8, -4.55], 0), ll = lamp(g, b ? 0x3f95ff : 0xffffff, 0, [4.9, 7, -2.6], 13);
    an.push((t, bat, v = b ? 1 : 0) => { const k = b ? v * (1 + .22 * bat) : v; ml.forEach(m => m.color.setScalar(b ? .72 + .75 * k : .82 + .8 * k)); lh.material.opacity = (b ? .62 : .5) * k; ll.intensity = (b ? 46 : 30) * k; });
    if (b) {                                                            // guirlande, bande lumineuse, neige dans les coins
      const cb = new THREE.CatmullRomCurve3([-9, -6, -3, 0, 3, 6, 9].map((x, i) => new THREE.Vector3(x + .3, 11.25 - (i % 2) * .95, -4.2))); put(g, new THREE.TubeGeometry(cb, 80, .06, 8), toon(0x14161f), [0, 0, 0], { ombre: false, trait: false }); const M = [neon(0xffd23f, 1.7), neon(0xffd23f, 1.7)]; for (let i = 0; i < 15; i++) { const p = cb.getPoint((i + .5) / 15); put(g, new THREE.SphereGeometry(.24, 18, 14), M[i % 2], [p.x, p.y - .27, p.z], { ombre: false, trait: false }); } const jaune = new THREE.Color(0xffd23f); an.push((t, bat) => { const n = Math.floor(t / (60 / 135) + 1e-3) % 2; M.forEach((m, i) => m.color.copy(jaune).multiplyScalar(1.15 + (i === n ? 1.1 * bat : 0))); });
      lueur(g, 0x6db4ff, 11, 11, [.5, 7.2, -4.7], .34); const led = neon(0x5fb4ff, 2); put(g, rbox(40, .16, .16, .06), led, [0, 1.55, -4.6], { ombre: false, trait: false }); const bleu = new THREE.Color(0x5fb4ff); an.push((t, bat) => led.color.copy(bleu).multiplyScalar(1.5 + 1.1 * bat));
      lamp(g, 0x3f8fff, 40, [-7, 4.6, -2.3], 13); lamp(g, 0xffc46b, 26, [-1, 10.4, -2.6], 9); [[-8.2, 1.4, 2.6, 2.4], [8.1, 1.2, .6, 2.2]].forEach(([x, h, z, q], i) => put(g, pile(q, h, q * .8, i + 1), toon(0xf4f9ff), [x, -.1, z], { piece: 'tas' + i }));
    } else {                                                            // une seule ampoule qui se balance, et son cône de lumière
      const l = new THREE.Group(); l.position.set(.6, 13.6, -.4); g.add(l); put(l, cyl(.05, .05, 3.2, 8), toon(0x14161f), [0, -1.6, 0], { ombre: false, trait: false }); put(l, new THREE.ConeGeometry(1.15, .95, 40, 1, true), Object.assign(toon(0x4a4e56).clone(), { side: THREE.DoubleSide }), [0, -3.2, 0], { ombre: false, piece: 'abat' }); const am = neon(0xffffff, 1.9); put(l, new THREE.SphereGeometry(.34, 20, 16), am, [0, -3.62, 0], { ombre: false, trait: false });
      const cone = toile(8, 256, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.62)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }), mc = new THREE.MeshBasicMaterial({ map: cone, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, opacity: .36 }); put(l, new THREE.CylinderGeometry(.9, 5.2, 10, 40, 1, true), mc, [0, -8.5, 0], { ombre: false, trait: false }).renderOrder = 4;
      const spot = lamp(g, 0xffffff, 26, [.6, 10.4, 2.4], 13); an.push((t, bat, v, u) => { mc.opacity = .3 * (1 - clamp((u - .1) / .5)); l.rotation.z = .045 * Math.sin(t * 1.9); l.rotation.x = .02 * Math.sin(t * 1.3); spot.position.x = .6 + 8 * .045 * Math.sin(t * 1.9); });
    }
    const hs = b ? 2.55 : 2.1; put(g, rbox(3.1, hs, 2.7, .3), T(0x8cc6fa, 0x9ba0a9), [.6, hs / 2, b ? -.2 : .1], { piece: 'siege' });
    return { S, g, anime: (...a) => an.forEach(k => k(...a)) };
  }
  const lum = c => { const l = .3 * c.r + .59 * c.g + .11 * c.b; c.setRGB(l, l, l); }, gris = o => {
    if (!o.isMesh) return; const f = q => { const k = q.clone(); for (const n of ['matcap', 'map']) if (k[n]?.image?.width && n === 'matcap') { const i = k[n].image, c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); if (i.data) { const d = x.createImageData(i.width, i.height); d.data.set(i.data); x.putImageData(d, 0, 0); } else { x.filter = 'grayscale(1)'; x.drawImage(i, 0, 0); } k[n] = new THREE.CanvasTexture(c); k[n].colorSpace = q[n].colorSpace; } if (k.color) lum(k.color); if (k.emissive) q.map ? k.emissive.set(0) : lum(k.emissive); return k; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material);
    const a = o.geometry.attributes.color; if (a) { const n = a.clone(), c = new THREE.Color(); for (let i = 0; i < n.count; i++) { c.fromBufferAttribute(n, i); lum(c); n.setXYZ(i, c.r, c.g, c.b); } o.geometry = o.geometry.clone(); o.geometry.setAttribute('color', n); }
  };
  const P = [piece(0), piece(1)], LP = N.lilPuddle(font); LP.etat({ gonfle: 0, fonte: 0, lunettes: false }); LP.root.position.set(.55, 1.9, .4); LP.root.scale.setScalar(.93); P[0].g.add(LP.root);
  // le nouvel an : un chapeau de fête en papier, rayé, avec son pompon
  const chapeau = (parent, pos, rot, e, id) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); g.scale.setScalar(e); parent.add(g); const N = 5, R0 = .92, HT = 2.25, L = [0xffd23f, 0xff6fb5]; for (let i = 0; i < N; i++) { const a = i / N, z = (i + 1) / N; put(g, new THREE.CylinderGeometry(R0 * (1 - z) + .03, R0 * (1 - a) + .03, HT / N, 44, 1, i > 0), toon(L[i % 2]), [0, HT * (a + z) / 2, 0], { piece: 'chap' + id }); } put(g, new THREE.TorusGeometry(R0 + .02, .13, 10, 44), toon(0xffffff), [0, .05, 0], { rot: [Math.PI / 2, 0, 0], piece: 'chapb' + id }); put(g, new THREE.SphereGeometry(.36, 24, 18), toon(0xffffff), [0, HT + .12, 0], { piece: 'chapp' + id }); return g; };
  if (fete) chapeau(LP.casquette, [.62, 1.18, .25], [.05, 0, -.42], .95, 'a');
  LP.root.traverse(gris);
  const m = sc.mascotte('dessin'); m.root.scale.setScalar(.8); P[1].g.add(m.root); if (fete) chapeau(m.head, [1.35, 4.05, .5], [.08, 0, -.42], 1.18, 'b');

  // Les poses : tranquille, puis l'objet tenu devant soi.
  const assis = { right: [.45, 1.05, -.2, 0, .6], left: [.45, 1.15, -.1, 0, .55], bend: .05, nod: .04, legL: [1.2, .2, 1.1], legR: [1.2, .2, 1.1] }, tient = { ...assis, right: [.95, .84, .12, 0, .72], left: [.95, .84, .12, 0, .72], nod: -.02 };
  const Pa = { right: [.5, .9, -.2, 0, .8], left: [.5, .9, -.2, 0, .8], bend: .1, nod: .16 }, Pt = { right: [.9, .72, .1, 0, .72], left: [.9, .72, .1, 0, .72], bend: .06, nod: .1 };
  const Pd = { right: [.34, .62, -.2, 0, .5], left: [.34, .62, -.2, 0, .5] }, DORT = { oeil: { haut: .3, pente: .1, px: 0, py: -.2, paupiere: '#c4c8cf' }, bouche: 'o', grand: .62 };
  const TRISTE = { oeil: { haut: .3, pente: .34, px: -.05, py: -.2 }, bouche: 'triste' }; TRISTE.oeil.paupiere = '#c4c8cf';
  const mele = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  // L'objet de l'histoire, en volume, tenu à deux mains. objet : { quoi : 'billet' | 'feuille' | 'morceau', e : sa taille (0 à 1), peint(x, L, H) : ce qu'il y a dessus, cle : change quand il faut le repeindre }.
  const FORMES = { billet: [4.3, 1.95, 1100, 500, 0x2fa65a, .3], feuille: [3.25, 2.95, 860, 780, 0xe6ebf3, 0], morceau: [4.2, 1.85, 1100, 486, 0x14161f, 0] };
  const cartes = [0, 1].map(qui => {
    const g = new THREE.Group(), o = {}; g.visible = false; P[qui].g.add(g);
    for (const [q, [w, h, L, H, c, plie]] of Object.entries(FORMES)) { const tx = toile(L, H, () => {}), geo = new THREE.BoxGeometry(w, h, .14, 24, 1, 1), A = geo.attributes.position; for (let i = 0; i < A.count; i++) A.setZ(i, A.getZ(i) - plie * (A.getX(i) / w * 2) ** 2); geo.computeVertexNormals(); const cote = toon(c), face = new THREE.MeshBasicMaterial({ map: tx }), me = new THREE.Mesh(geo, [cote, cote, cote, cote, face, cote]); me.castShadow = true; me.userData.piece = 'objet' + qui + q; me.userData.fin = 1.35; me.userData.perso = true; g.add(me); o[q] = { me, tx, L, H, cle: null }; }
    return { g, montre({ quoi, peint, cle = '' }, t) { for (const q in o) o[q].me.visible = q === quoi; const k = o[quoi]; if (k.cle !== cle) { k.cle = cle; k.tx.x.setTransform(1, 0, 0, 1, 0, 0); k.tx.x.clearRect(0, 0, k.L, k.H); peint(k.tx.x, k.L, k.H, t); k.tx.needsUpdate = true; } } };
  });
  // rend(qui, t, réglages, x) : dessine la case de qui sur x. zoom : 0 la pièce, 1 l'écran plein cadre ; tient : 0 à 1, l'objet dans les mains ; neon : la lettre allumée ;
  // regard : 0 vers nous, 1 vers son ordinateur ; bat : le coup du beat (1 sur le temps, puis s'éteint).
  const VISE = [.3, fete ? 5.72 : 5.35, 0], HV = fete ? 11.95 : 11.15, n0 = [.05, .13, .99], n1 = [Math.sin(ROT), 0, Math.cos(ROT)], fov = 26, tan = 2 * Math.tan(fov * Math.PI / 360), V = new THREE.Vector3();
  function rend(qui, t, { zoom: u = 0, tient: k = 0, neon: v, regard = 0, bat = 0, mine, cligne, objet, avance = 0, dort = 0, saute = 0 } = {}, x) {      // dort : 0 à 1, A s'endort sur sa chaise ; saute : il se lève d'un bond
    const p = P[qui]; sc.taille(LA, HA); p.anime(t, bat, v, u); ecrans[qui].needsUpdate = true;
    const d = Math.exp(lerp(Math.log(HV / tan * (1 - .05 * avance)), Math.log(HE / tan), u)), vise = VISE.map((q, i) => lerp(q, EC[i], u)), n = n0.map((q, i) => lerp(q, n1[i], u)), B = t * Math.PI * 135 / 60, cl = cligne ?? (((t + .7 * qui) % 2.9) > 2.78 ? 1 : 0);
    if (qui) { const o = { ...assis, right: mele(assis.right, tient.right, k), left: mele(assis.left, tient.left, k), nod: lerp(.03, -.02, k) + .06 * Math.abs(Math.sin(B)), tilt: .05 * Math.sin(B / 2), turn: -.35 * regard }; applique(m, suite(0, [[-9, o]])); m.sway(t, 1.2); m.face(mine || (k > .5 ? 'malicieux' : 'fier'), .3, cl); m.root.position.set(.55, 1.0, .4); m.root.rotation.y = lerp(-.22, -.62, regard); }
    else { const z = dort, res = .05 * Math.sin(t * 2.6) * z; LP.pose({ right: mele(mele(Pa.right, Pt.right, k), Pd.right, z), left: mele(mele(Pa.left, Pt.left, k), Pd.left, z), bend: lerp(lerp(.1, .06, k) + .02 * Math.sin(t * 2.2), .12 + res, z), nod: lerp(lerp(.16, .1, k) + .04 * Math.sin(t * 2.2), .3 + res, z), tilt: lerp(.07, .3, z), turn: -.3 * regard * (1 - z), squash: .5 * res }); LP.visage(z > .5 ? DORT : mine || TRISTE, 0, z > .5 ? 1 : cl * .55); LP.root.position.y = 1.9 + saute; LP.root.position.x = .55; LP.root.rotation.y = lerp(-.24, -.62, regard); }
    if (!qui) LP.medaillon.visible = LP.chaine.visible = true; const c = cartes[qui]; c.g.visible = !!objet && objet.e > .01;
    if (c.g.visible) { const q = qui ? m : LP; q.root.updateMatrixWorld(true); const [a, b2] = [-1, 1].map(z => q.arms[z].hand.localToWorld(new THREE.Vector3(0, -.46, 0))); c.g.position.copy(a).add(b2).multiplyScalar(.5); c.g.position.y += objet.haut ?? (objet.quoi === 'feuille' ? (qui ? .05 : -.3) : (qui ? .3 : .1)); const pop = 1 - Math.min(1, objet.e); c.g.position.z += (qui ? .1 : .18) + 1.5 * pop; if (!qui) { const n = objet.quoi === 'billet' || objet.e < .8; LP.medaillon.visible = LP.chaine.visible = n; } c.g.rotation.set(-.06, q.root.rotation.y * .55 + pop * 5.2, (qui ? -.04 : .05) + .03 * Math.sin(t * 2.6 + qui)); c.g.scale.setScalar(objet.e * (objet.taille || 1)); if (objet.vole > 0) { const v = objet.vole; c.g.position.x += 4.6 * v; c.g.position.y += 8 * v - 3.2 * v * v; c.g.position.z += 1.4 * v; c.g.rotation.z -= 7 * v; } c.montre(objet, t); }
    // près de l'écran, le rappeur s'écarte un peu : il ne passe jamais devant
    (qui ? m : LP).root.position.x += 1.5 * clamp((u - .55) / .4);
    cam.fov = fov; cam.up.set(0, 1, 0); cam.position.set(vise[0] + d * n[0], vise[1] + d * n[1], vise[2] + d * n[2]); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(V.set(...vise)); cam.updateMatrixWorld();
    const F = sc.encre.final.uniforms, fin = clamp((u - .7) / .3); F.vig.value = lerp(qui ? .16 : .34, 0, fin); F.halo.value = lerp(qui ? .55 : .28, 0, fin); p.S.updateMatrixWorld(true); sc.encre.render(p.S, cam, { foyer: d - 1, trait: .085 });
    x.drawImage(cv, 0, 0, LA, HA);
  }
  return { rend, ecrans, font, sc, LP, m, P };
}
