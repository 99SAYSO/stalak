// Les rappeurs en 3D, de face, de trois quarts et de dos : node promo/questions-rap/rendu-casting.mjs <dossier> --casting rappeurs
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { applique, suite } from '../../tools/mascotte3d/jeu.js';
import { kodakBlack, travisScott } from '../../tools/mascotte3d/rappeurs.js';
export async function creer({ base }) {
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), W = 1500, H = 1700;
  const l = sc.lieu('fond'); sc.mascotte('dessin').root.removeFromParent(); let mis = [];
  const vue = f => { mis.forEach(r => r.removeFromParent()); mis = []; const cam = sc.cam; sc.taille(W, H); f((p, x, y, ry, s, po, mine, v) => { applique(p, suite(0, [[-9, po]])); p.visage(mine, v); p.sway(1); p.root.position.set(x, l.sol + y, 0); p.root.rotation.y = ry; p.root.scale.setScalar(s); l.S.add(p.root); mis.push(p.root); });
    cam.fov = 30; cam.position.set(0, l.sol + 7, 30); cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(0, l.sol + 6.6, 0)); cam.updateMatrixWorld(); l.S.updateMatrixWorld(true); sc.encre.render(l.S, cam, { foyer: 28 }); const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); c.getContext('2d').drawImage(cv, 0, 0, W, H); return c; };
  const duo = q => vue(m => { m(q(), -3.4, 6.9, 0, .54, 'repos', 'cool', 0); m(q(), 1.1, 6.9, -.6, .54, 'repos', 'parle', .8); m(q(), 4.6, 6.9, Math.PI, .5, 'repos', 'cool', 0); m(q(), -2.6, 0, .2, .56, 'danseA', 'rire', 0); m(q(), 2.6, 0, -.2, .56, 'danseB', 'surpris', 0); });
  const images = { kodak: () => duo(kodakBlack), travis: () => duo(travisScott) }; return { images, dessine: async n => images[n]() };
}
