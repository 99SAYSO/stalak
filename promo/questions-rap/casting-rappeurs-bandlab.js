// Les personnages 3D de Luh Tyler et de 310babii, à montrer : node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] --casting rappeurs-bandlab
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import { luhTyler, babii310 } from '../../tools/mascotte3d/rappeurs-bandlab.js';
export async function creer({ base }) {
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), cam = sc.cam, V = (...a) => new THREE.Vector3(...a), W = 1080, H = 1920, QUI = { luhTyler: luhTyler(), babii310: babii310() }; let poses = [];
  function vue({ vise, haut, pose, fov = 38 }) {
    for (const o of poses.splice(0)) o.removeFromParent(); sc.mascotte('dessin').root.removeFromParent(); const l = sc.lieu('fond'), S = l.S, met = (o, x, y, z, ry, k) => { const r = o.root || o; r.position.set(x, l.sol + y, z); r.rotation.set(0, ry, 0); r.scale.setScalar(k); S.add(r); poses.push(r); };
    sc.taille(W, H); const T = V(...vise), d = haut / 2 / Math.tan(fov * Math.PI / 360); T.y += l.sol; cam.fov = fov; cam.position.set(T.x, T.y, T.z + d); cam.up.set(0, 1, 0); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(T); cam.updateMatrixWorld(); pose(met); l.anime?.(22, H); S.updateMatrixWorld(true); sc.encre.render(S, cam, { foyer: d - 1.5 });
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(cv, 0, 0, W, H); return c;
  }
  const tete = (q, mine, v, ry) => vue({ vise: [0, 8.6, 0], haut: 13.4, pose: met => { q.pose({}); q.visage(mine, v); q.sway(22, 1); met(q, 0, 0, 0, ry, 1); } });
  const images = {}; for (const [n, q] of Object.entries(QUI)) {
    images[n] = () => vue({ vise: [0, 6.2, 0], haut: 16.6, pose(met) { q.pose({ right: [1.75, .35, .55, 0, .25, 1, .5], left: [.34, .1, .1, 0, .3], tilt: .06 }); q.visage('cool'); q.sway(22, 1); met(q, 1.9, 0, 0, -.1, .86); const m = sc.mascotte('dessin'); applique(m, suite(0, [[-9, { right: [.5, .1, .2, 0, .2], left: [2.3, .4, .4, 0, .1] }]])); m.sway(22, 1.5); m.face('rire', .6, 0); met(m, -2.4, 0, .8, .15, .62); } });
    images[n + '-visages'] = () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: W }), k = c.getContext('2d'); [['cool', 0, .1], ['rire', 0, -.4], ['parle', .7, .5], ['surpris', 0, 3.14]].forEach(([m, v, ry], i) => k.drawImage(tete(q, m, v, ry), 0, 420, W, W, (i % 2) * 540, i > 1 ? 540 : 0, 540, 540)); return c; };
  }
  return { images, dessine: async n => images[n]() };
}
