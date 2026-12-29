// Les images fixes du reel dédié à 1900Rugrat : son personnage et les plans clés, à montrer avant de fabriquer la vidéo.
// node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] --casting rugrat
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import { rugrat } from '../../tools/mascotte3d/rugrat.js';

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
  const goth = new Image(); goth.src = base + 'assets/1900.png'; await goth.decode();
  const rug = (p, mine, v = 0) => { const q = rugrat(goth); q.pose(p); q.visage(mine, v); q.sway(22, 1); return q; };
  const mascotte = (p, mine, v = .7) => { const m = sc.mascotte('dessin'); applique(m, suite(0, [[-9, p]])); m.sway(22, 1.5); m.face(mine, v, 0); return m; };
  const images = {
    'essai': () => vue({ lieu: 'fond', vise: [0, 6.4, 0], haut: 15.5, pose(met) {
      met(rug({}, 'cool'), -2.2, 0, 0, 0, .55); met(rug({}, 'parle', .8), 2.2, 0, 0, .6, .55);
      met(rug({}, 'cool'), -2.2, 7, 0, 3.14, .55); met(rug({ right: [1.15, .75, .5, 0, .6, 1, .5], tilt: .08 }, 'chante', .5), 2.2, 7, 0, -.3, .55);
    } }),
    'duo': () => vue({ lieu: 'fond', vise: [0, 5.9, 0], haut: 19, pose(met) { met(rug({ right: [1.75, .35, .55, 0, .25, 1, .5], left: [.34, .1, .1, 0, .3], tilt: .06, turn: .1 }, 'cool'), -2.5, 0, 0, .12, .88); met(mascotte(['montre', {}], 'rire'), 2.7, 0, .6, -.15, .72); } }),
    'visages': () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: 1620 }), k = c.getContext('2d'); [['cool', 0, .12], ['rire', 0, -.12], ['parle', .7, .3], ['surpris', 0, -.2], ['triste', 0, .1], ['chante', .5, -.4]].forEach(([m, v, ry], i) => { const q = vue({ lieu: 'fond', vise: [0, 8.8, 0], haut: 14, pose(met) { met(rug({}, m, v), 0, 0, 0, ry); } }); k.drawImage(q, 0, 420, W, W, (i % 2) * 540, Math.floor(i / 2) * 540, 540, 540); }); return c; },
  };
  return { images, dessine: n => images[n]() };
}
