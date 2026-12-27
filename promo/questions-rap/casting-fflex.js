// Les images fixes du reel dédié à fflex : son personnage et les plans clés, à montrer avant de fabriquer la vidéo.
// node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] --casting fflex
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as D from '../../tools/mascotte3d/decors.js';
import { fflex } from '../../tools/mascotte3d/fflex.js';

export async function creer({ base }) {
  const F = new FontFace('Lilita One', `url(${base}polices/lilitaone.ttf)`); await F.load(); document.fonts.add(F);
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'), cam = sc.cam, V = (...a) => new THREE.Vector3(...a), W = 1080, H = 1920, poses = [];
  const mot = (k, s, x, y, corps, coul = '#ffffff') => { k.font = `400 ${corps}px "Lilita One"`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.strokeStyle = k.fillStyle = '#0a0d14'; k.lineWidth = corps * .24; k.strokeText(s, x, y); k.strokeText(s, x, y + corps * .07); k.fillText(s, x, y + corps * .07); k.fillStyle = coul; k.fillText(s, x, y); };
  function vue({ lieu, vise, haut, el = 0, az = 0, fov = 38, cache = [], pose, dessus }) {
    for (const o of poses.splice(0)) o.removeFromParent(); sc.mascotte('dessin').root.removeFromParent();
    const l = sc.lieu(lieu), S = l.S, met = (o, x = 0, y = 0, z = 0, ry = 0, k = 1) => { const r = o.root || o; r.position.set(x, l.sol + y, z); r.rotation.set(0, ry, 0); r.scale.setScalar(k); S.add(r); poses.push(r); return o; };
    sc.taille(W, H); const T = V(...vise), d = haut / 2 / Math.tan(fov * Math.PI / 360); T.y += l.sol; cam.fov = fov; cam.position.set(T.x + Math.sin(az) * Math.cos(el) * d, T.y + Math.sin(el) * d, T.z + Math.cos(az) * Math.cos(el) * d); cam.up.set(0, 1, 0); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(T); cam.updateMatrixWorld();
    l.g?.meubles?.forEach((o, i) => { o.visible = !cache.includes(i); }); pose(met, l); l.anime?.(22, H); sc.encre.final.uniforms.vig.value = .2; sc.encre.final.uniforms.halo.value = .45; S.updateMatrixWorld(true); sc.encre.render(S, cam, { foyer: d - 1.5 });
    const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'); k.drawImage(cv, 0, 0, W, H); dessus?.(k); return c;
  }
  const flex = (p, mine, v = 0, o) => { const q = fflex(font, o); q.pose(p); q.visage(mine, v); q.sway(22, 1); return q; };
  const mascotte = (p, mine, v = .7) => { const m = sc.mascotte('dessin'); applique(m, suite(0, [[-9, p]])); m.sway(22, 1.5); m.face(mine, v, 0); return m; };

  const image = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, prise = await image(base + 'sources/prise.png'); // une image de son vrai snippet, gardée hors du dépôt
  const ecran = f => { const c = Object.assign(document.createElement('canvas'), { width: 536, height: 1072 }); f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const coucheEcran = (k, img) => { const r = Math.max(536 / img.width, 1072 / img.height); k.drawImage(img, (536 - img.width * r) / 2, (1072 - img.height * r) / 2, img.width * r, img.height * r); };
  // Un petit téléphone avec une publication : fond de couleur, bouton lecture, « POST 7 ».
  const post = (n, c) => ecran(k => { const g = k.createLinearGradient(0, 0, 0, 1072); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); k.fillStyle = g; k.fillRect(0, 0, 536, 1072); k.fillStyle = 'rgba(255,255,255,.95)'; k.beginPath(); k.moveTo(190, 690); k.lineTo(190, 930); k.lineTo(390, 810); k.closePath(); k.fill(); mot(k, 'POST', 268, 270, 150); mot(k, String(n), 268, 480, 270, '#ffd23f'); });
  const cone = (x, y, z, r, h, coul, o = .2) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 40, 1, true), new THREE.MeshBasicMaterial({ color: coul, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); c.geometry.translate(0, -h / 2, 0); c.userData.sansTrait = true; const g = new THREE.Group(); g.add(c); g.position.set(x, y, z); return g; };
  const lampe = (coul, f, d) => { const g = new THREE.Group(); g.add(new THREE.PointLight(coul, f, d)); return g; };

  // Un micro à main : manche noir, grille argentée. Il pointe vers +z.
  const microMain = () => { const g = new THREE.Group(), pose = N.atelier(); pose(g, new THREE.CylinderGeometry(.24, .17, 1.5, 24).rotateX(Math.PI / 2), D.toon(0x14161f), 'manche', .7).position.z = .2; pose(g, new THREE.SphereGeometry(.42, 28, 20), D.toon(0xc9d0dd), 'grille', .7).position.z = 1.15; pose(g, new THREE.CylinderGeometry(.34, .34, .14, 24).rotateX(Math.PI / 2), D.toon(0xffd23f), 'bague', .5).position.z = .9; return g; };

  const images = {
    'essai': () => vue({ lieu: 'fond', vise: [0, 6, 0], haut: 15, pose(met) {
      met(flex({}, 'cool'), -2.2, 0, 0, 0, .55); met(flex({}, 'parle', .8), 2.2, 0, 0, .6, .55);
      met(flex({}, 'cool'), -2.2, 6.9, 0, 3.14, .55); met(flex({ right: [1.15, .75, .5, 0, .6, 1, .5], tilt: .08 }, 'chante', .5), 2.2, 6.9, 0, -.3, .55);
    } }),
    '0-personnage': () => vue({ lieu: 'fond', vise: [0, 5.7, 0], haut: 16.4, pose(met) { met(flex({ right: [1.75, .35, .55, 0, .25, 1, .5], left: [.34, .1, .1, 0, .3], tilt: .06, turn: -.08 }, 'cool'), .75, 0, 0, .1, .95); } }),
    '0-visages': () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: 1080 }), k = c.getContext('2d'); [['cool', 0, .12], ['rire', 0, -.12], ['parle', .7, .3], ['surpris', 0, -.2]].forEach(([m, v, ry], i) => { const q = vue({ lieu: 'fond', vise: [0, 8.5, 0], haut: 13.4, pose(met) { met(flex({}, m, v), 0, 0, 0, ry); } }); k.drawImage(q, 0, 420, W, W, (i % 2) * 540, i > 1 ? 540 : 0, 540, 540); }); return c; },
    '1-deux-F': () => vue({ lieu: 'montagne:nuit', cache: [0, 1], vise: [0, 8.6, 0], haut: 28, el: -.02, pose(met) {
      const f = (x, r, t) => met(O.mot(font, 'F', { corps: 13, teinte: t, prof: 1.6, fin: 1.5 }), x, .4, -2.6).rotation.set(0, 0, r); f(-4.1, .05, 'jaune'); f(3.7, -.05, 'rouge');
      met(flex({ right: [.3, .9, -.5, 0, 1.5, 1, .4], left: [.34, .1, .1, 0, .3], nod: .02, tilt: .07 }, 'sur'), 0, 0, 5, 0, .98); met(lampe(0xffe2c0, 60, 30), 2, 9, 13);
    }, dessus(k) { mot(k, "WHY TWO F's?", 540, 330, 150, '#ffd23f'); } }),
    '2-douze-posts': () => vue({ lieu: 'iglooStudio', vise: [0, 8.2, 0], haut: 25.5, cache: [0, 1, 2], pose(met) {
      const C = [['#1f6fd6', '#0e3f8f'], ['#f0304a', '#8c1f3f'], ['#8a4dff', '#40209a'], ['#22b573', '#0f6b42']];
      for (let i = 0; i < 12; i++) { const a = -.42 + i / 11 * (Math.PI + .84), q = i % 2 ? 6.3 : 4.6, p = D.telephone(post(i + 1, C[i % 4]), { w: 1.9, h: 3.8 }); met(p, -Math.cos(a) * q * .92, 6.6 + Math.sin(a) * q * 1.16, .6 + (i % 2) * -.9).rotation.set(0, Math.cos(a) * .25, Math.cos(a) * .16); }
      met(flex({ right: [1.7, .5, .9, 0, .3], left: [1.7, .5, .9, 0, .3], nod: -.06 }, 'rire'), 0, 0, 4.2, 0, .8); met(lampe(0xffe2c0, 26, 24), 5, 9, 8);
    }, dessus(k) { mot(k, '12 POSTS. ONE DAY.', 540, 300, 112, '#ffd23f'); } }),
    '3-il-chante': () => vue({ lieu: 'montagne:nuit', cache: [0, 1], vise: [0, 6.8, 0], haut: 24, el: .1, pose(met) {
      const R = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 2.4 + (l % 2) * 1.1; if (Math.abs(x) > 2.5 || l > 1) R.push([x, -2.5 - l * 2.6, i * 7 + l]); }
      const F = A.foule(R.length, post(1, ['#f0304a', '#8c1f3f'])); F.regle(i => ({ x: R[i][0], y: 0, z: R[i][1], saut: (R[i][2] % 3) * .35, penche: ((R[i][2] % 5) - 2) * .09, bras: 1, bras2: 1, ech: 1.15 })); met(F, 0, 0, 0);
      met(O.mot(font, 'AAAH!', { corps: 1.6, teinte: 'rouge' }), -3.9, 10.1, -4).rotation.z = .16; met(O.mot(font, 'RAAH!', { corps: 1.6, teinte: 'rouge' }), 3.9, 10.5, -4).rotation.z = -.14;
      const f = met(flex({ right: [.42, .95, -.75, 0, 1.55, 2], left: [1.2, .5, .5, 0, .5], tilt: .12, nod: -.06 }, 'chante', .7), 0, 0, 3.8, .06, .84), m = microMain(); f.arms[-1].hand.add(m); m.position.set(0, -.6, .15); f.root.updateMatrixWorld(true); m.lookAt(f.head.localToWorld(V(-.1, .75, 2.3)));
      met(cone(0, 19, 3.6, 4.2, 19, 0xffd9a0, .2)); met(lampe(0xffe2c0, 45, 26), 0, 11, 9);
    }, dessus(k) { mot(k, 'THEY SCREAM.', 540, 270, 118); mot(k, 'HE SINGS.', 540, 410, 150, '#ffd23f'); } }),
    '4-vrai-snippet': () => vue({ lieu: 'banquise:libre', vise: [0, 8, 0], haut: 24.5, el: .02, pose(met) {
      met(D.telephone(ecran(k => coucheEcran(k, prise)), { w: 6.6, h: 13.2 }), .3, 9.2, -.6).rotation.set(0, 0, -.025);
      met(flex({ right: [.3, .1, .1, 0, .3], left: [1.35, .5, .3, 0, .4, 1, .4], tilt: -.06, turn: .15 }, 'cool'), -4.1, 0, 3.4, .25, .62); met(mascotte(['montre', {}], 'rire', .6), 4.2, 0, 3.4, -.25, .54);
    }, dessus(k) { mot(k, 'HIS REAL SNIPPET', 540, 270, 116, '#ffd23f'); } }),
  };
  return { images, dessine: n => images[n]() };
}
