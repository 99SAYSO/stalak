// Les artistes de nos vidéos en 3D, de face, de trois quarts, de dos, et à côté de la mascotte : node promo/questions-rap/rendu-casting.mjs <dossier> --casting artistes [nom, …]
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { applique, suite } from '../../tools/mascotte3d/jeu.js';
import { police } from '../../tools/mascotte3d/objets.js';
import { donToliver, saintKid, joeBudden, travis } from '../../tools/mascotte3d/artistes.js';
export async function creer({ base }) {
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await police(base + 'assets/lilita.json'), W = 1500, H = 1700;
  const l = sc.lieu('fond'), M = sc.mascotte('dessin'); M.root.removeFromParent(); let mis = [];
  const pose = (p, x, y, ry, s, po, mine, v = 0) => { applique(p, suite(0, [[-9, po]])); p.face(mine, v); p.sway(1); p.root.position.set(x, l.sol + y, 0); p.root.rotation.y = ry; p.root.scale.setScalar(s); l.S.add(p.root); mis.push(p.root); };
  const vue = (f, { y = 6.6, d = 30, fov = 30 } = {}) => { mis.forEach(r => r.removeFromParent()); mis = []; const cam = sc.cam; sc.taille(W, H); f(pose); cam.fov = fov; cam.position.set(0, l.sol + y + .4, d); cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(0, l.sol + y, 0)); cam.updateMatrixWorld(); l.S.updateMatrixWorld(true); sc.encre.render(l.S, cam, { foyer: 28 }); const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); c.getContext('2d').drawImage(cv, 0, 0, W, H); return c; };
  const planche = q => vue(m => { m(q(), -4.1, 6.9, 0, .56, 'repos', 'malicieux'); m(q(), .15, 6.9, -.65, .56, 'repos', 'parle', .8); m(q(), 4.3, 6.9, Math.PI, .52, 'repos', 'malicieux'); m(q(), -3.5, 0, .25, .56, 'danseA', 'rire'); m(q(), .55, 0, -.2, .56, 'montre', 'surpris'); m(q(), 4.4, 0, -1.5, .54, 'repos', 'neutre'); });
  const gros = q => vue(m => { m(q(), 0, 0, 0, 1, 'repos', 'malicieux'); }, { y: 8.1, d: 16, fov: 30 }), duo = q => vue(m => { const p = q(); m(p, -1.5, .3, .12, 1, 'offre', 'malicieux'); applique(M, suite(0, [[-9, 'danseB']])); M.face('rire', .3, 0); M.sway(1); M.root.position.set(3.7, l.sol + .3, 1.6); M.root.rotation.y = -.25; M.root.scale.setScalar(.56); l.S.add(M.root); mis.push(M.root); });
  const QUI = { don2017: () => donToliver(font, 2017), don2026: () => donToliver(font, 2026), saintkid: () => saintKid(), joe: () => joeBudden(font), travis }, images = {};
  for (const n in QUI) { images[n] = () => planche(QUI[n]); images[n + '-gros'] = () => gros(QUI[n]); images[n + '-duo'] = () => duo(QUI[n]); }
  return { images, dessine: async n => images[n]() };
}
