// La première image de chaque vidéo « questions rap » : la question en énorme, en relief dans le décor, et la mascotte qui surgit devant.
// image(n) dessine l'image n (1, 2 ou 3). Même numéro, même image.
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';

export const W = 1080, H = 1920;
const JAUNE = 0xffd23f, ORANGE = 0xe88a00, BLANC = 0xffffff, BLEU = 0x1f6fd6, V = (...a) => new THREE.Vector3(...a);

export async function creerPremieres({ base = '' } = {}) {
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json');
  const cam = sc.cam; let poses = [];
  // La caméra se règle à l'image : haut de la tête et pieds de la mascotte, en pixels.
  function cadre({ lieu, m, s = .82, fov, az, el, X = 540, tete, pied, roulis = 0 }) {
    const Hm = 11.45 * s, sol = sc.lieu(lieu).sol, d = Hm * Math.cos(el) / ((pied - tete) / H * 2 * Math.tan(fov * Math.PI / 360)), M = [m[0], sol + Hm / 2, m[1]];
    return { d, M, sol, k: { pos: [M[0] + d * Math.sin(az) * Math.cos(el), M[1] + d * Math.sin(el), M[2] + d * Math.cos(az) * Math.cos(el)], vise: M, fov, roulis, decale: [(540 - X) / W, (960 - (pied + tete) / 2) / H] } };
  }
  function regleCam(k) { cam.up.set(Math.sin(k.roulis), Math.cos(k.roulis), 0); cam.position.set(...k.pos); cam.fov = k.fov; cam.updateProjectionMatrix(); cam.lookAt(V(...k.vise)); cam.updateMatrixWorld(); }
  // Un point de l'image (pixels) à la distance D de la caméra.
  const point = (k, X, Y, D) => { const e = 2 * D * Math.tan(k.fov * Math.PI / 360) / H; return V((X + k.decale[0] * W - 540) * e, (960 - Y - k.decale[1] * H) * e, -D).applyMatrix4(cam.matrixWorld); };
  const pixel = (k, D) => 2 * D * Math.tan(k.fov * Math.PI / 360) / H; // taille d'un pixel à cette distance
  const pose = (S, o) => { S.add(o); poses.push(o); return o; };
  // La question, ligne par ligne : [[mot, jaune ?], …], largeur ou hauteur en pixels, milieu en y.
  function question(S, k, D, lignes, { rx = 0, ry = 0 } = {}) {
    const e = pixel(k, D); let i = 0;
    for (const { mots, larg, corps, y, x = 540, rz = 0, ecart = .3 } of lignes) {
      const g = new THREE.Group(), l = mots.map(([t, j]) => O.mot(font, t, { corps: 1, face: j ? JAUNE : BLANC, cote: j ? ORANGE : BLEU, graine: ++i })), tot = l.reduce((a, q) => a + q.userData.larg, 0) + ecart * (l.length - 1); let X = -tot / 2;
      for (const q of l) { q.position.set(X + q.userData.larg / 2, -.36, 0); X += q.userData.larg + ecart; g.add(q); }
      const s = larg ? larg * e / tot : corps * e; g.scale.setScalar(s); g.position.copy(point(k, x, y, D)); g.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))); pose(S, g);
    }
  }
  const main = (m, cote, devant = .5) => { m.root.updateMatrixWorld(true); const p = m.arms[cote].hand.localToWorld(V(0, -.75, 0)); return p.add(V(...cam.position.toArray()).sub(p).normalize().multiplyScalar(devant)); };

  const IMAGES = {
    1: { lieu: 'iglooStudio', m: [.3, 3.2], fov: 58, az: -.14, el: -.07, X: 545, tete: 742, pied: 1905, roulis: .03, t: 22.4, D: 3.2,
      pose: ['crie', { bend: .24, nod: -.12, right: [1.62, .7, .4, 0, .55], left: [1.62, .7, .4, 0, .55] }], visage: 'crie',
      lignes: [{ mots: [['ARE'], ['RAPPERS']], larg: 850, y: 262, rz: .03 }, { mots: [['ACTUALLY', 1]], larg: 900, y: 452, rz: .03 }, { mots: [['RICH?', 1]], larg: 640, y: 672, rz: .03 }],
      objets(S, k, m) { const c = O.chaine(m, font); m.body.add(c); poses.push(c); } },
    2: { lieu: 'montagne', m: [.2, 2.4], fov: 58, az: .16, el: -.05, X: 590, tete: 790, pied: 1960, roulis: -.03, t: 23, D: 3.4,
      pose: ['crie', { bend: .22, nod: -.12, right: [.95, 1.5, .1, 0, .1], left: [1.75, .1, .7, 0, .6] }], visage: 'crie',
      lignes: [{ mots: [['WHY'], ['DID'], ['HE'], ['POST']], larg: 880, y: 236, rz: -.03 }, { mots: [['ONE'], ['SONG']], larg: 700, y: 405, rz: -.03 }, { mots: [['470', 1], ['TIMES?', 1]], larg: 905, y: 610, rz: -.03 }],
      objets(S, k, m) { const b = O.bouleNote(1.25); b.position.copy(main(m, -1, 1.0)); b.lookAt(cam.position); b.rotateZ(-.15); pose(S, b); } },
    3: { lieu: 'iglooStudio', m: [.2, 2.6], fov: 54, az: .12, el: .06, X: 540, tete: 800, pied: 1900, roulis: -.02, t: 24.2, D: 3.4,
      pose: ['crie', { bend: .1, nod: -.2, right: [2.35, .45, .3, 0, .2], left: [2.35, .45, .3, 0, .2] }], visage: 'crie',
      lignes: [{ mots: [['IS'], ['25', 1]], larg: 480, y: 250, rz: -.03 }, { mots: [['TOO', 1], ['OLD', 1]], larg: 900, y: 462, rz: -.03 }, { mots: [['TO'], ['BLOW'], ['UP?']], larg: 860, y: 672, rz: -.03 }],
      objets(S, k, m) { const sol = sc.lieu('iglooStudio').sol, g = O.gateau({ r: 2.7, h1: 1.3, h2: 1.35 }); g.position.set(.2, sol - .1, 2.6); pose(S, g); [['2', -1.62], ['5', 1.62]].forEach(([c, x]) => { const b = O.bougie(font, c, { corps: 1.9 }); b.position.set(.2 + x, sol + g.haut - .15, 2.6 + 1.35); b.rotation.y = x * -.08; pose(S, b); }); } },
  };
  function image(n, plus = {}) {
    const I = { ...IMAGES[n], ...plus }, { k, d } = cadre(I); for (const o of poses) o.removeFromParent(); poses = [];
    sc.plan({ lieu: I.lieu, cam: k, m: { x: I.m[0], y: I.saut || 0, z: I.m[1], ry: I.az * .8, s: I.s ?? .82 }, t: I.t, regle: m => {
      const S = sc.lieu(I.lieu).S; regleCam(k); applique(m, suite(0, [[-9, I.pose]])); m.sway(I.t, 3); m.face(I.visage, 1, 0);
      m.root.position.set(I.m[0], sc.lieu(I.lieu).sol + (I.saut || 0), I.m[1]); m.root.rotation.set(0, I.az * .8, 0); m.root.scale.setScalar(I.s ?? .82);
      I.objets?.(S, k, m); question(S, k, d + I.D, I.lignes, I);
    } });
    return cv;
  }
  return { image, sc, taille: (w, h) => sc.taille(w, h) };
}
