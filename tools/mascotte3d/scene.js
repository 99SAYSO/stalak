// La scène complète : la mascotte (2 styles), les 4 lieux, le trait d'encre et la caméra. Sert à la page interactive et aux images fixes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMascot, POSES } from './mascotte.js';
import { Encre } from './encre.js';
import * as DECORS from './decors.js';
import * as RUE from './decors-rue.js';
const D = { ...DECORS, ...RUE };

// Cadrages 9:16 validés à l'œil : caméra, point visé, place et taille de la mascotte.
export const LIEUX = {
  fond: { cam: [0, 7, 38], vise: [0, 5.75, 0], fov: 22, m: { s: 1, x: 0, z: 0, ry: 0 } },
  iglooStudio: { cam: [1.2, 7.6, 33], vise: [0, 6.4, 0], fov: 36, m: { s: .82, x: .4, z: 1.6, ry: -.1 } },
  banquise: { cam: [0, 6.4, 40], vise: [0, 6.2, 0], fov: 36, m: { s: .74, x: 0, z: 3, ry: 0 } },
  montagne: { cam: [-1, 6, 33], vise: [0, 6.6, 0], fov: 36, m: { s: .9, x: -.8, z: 1.5, ry: 0 } },
};

// images : les trois photos montrées par les écrans du décor (l'ordinateur de l'igloo) ; prise1 à 3.jpg de base, sinon.
export async function creerScene(canvas, { base = 'assets/', gl = {}, images } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, ...gl }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const aa = await new THREE.TextureLoader().loadAsync(base + 'aa.png'); aa.colorSpace = THREE.SRGBColorSpace; aa.anisotropy = 8;
  const prises = await Promise.all((images ?? [1, 2, 3].map(i => `${base}prise${i}.jpg`)).map(u => new THREE.ImageLoader().loadAsync(u)));
  const encre = new Encre(R), lieux = {}, mascottes = {}, cam = new THREE.PerspectiveCamera(30, 1, .5, 300); let W = 0, H = 0, env;

  const mascotte = style => mascottes[style] ??= createMascot({ style, aa });
  function lieu(nom) {
    if (lieux[nom]) return lieux[nom];
    const S = new THREE.Scene(), l = { S, sol: 0, anime() {} };
    if (nom === 'fond') {
      const k = new THREE.DirectionalLight(0xffffff, 1.75); k.position.set(-6, 16, 12); k.target.position.set(0, 5, 0); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
      Object.assign(k.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 45 }); k.shadow.radius = 5; k.shadow.normalBias = .12; k.shadow.bias = -.0004; l.k = k; l.h = new THREE.HemisphereLight(0xffffff, 0x9cc4ff, 1.7);
      const o = document.createElement('canvas'); o.width = o.height = 256; const x = o.getContext('2d'), q = x.createRadialGradient(128, 128, 20, 128, 128, 126); q.addColorStop(0, 'rgba(14,63,143,.62)'); q.addColorStop(1, 'rgba(14,63,143,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256);
      const map = new THREE.CanvasTexture(o); map.colorSpace = THREE.SRGBColorSpace; const sol = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 6.4), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); sol.rotation.x = -Math.PI / 2; sol.position.set(0, .01, .5); sol.userData.sansTrait = true;
      S.background = new THREE.Color(0x8fc4f5); S.add(k, k.target, l.h, sol);
    } else { const [n, o] = nom.split(':'), g = D[n]({ prises, [o || 'jour']: true }); // « montagne:nuit », « banquise:libre »
      S.background = g.fond; S.fog = g.brume || null; S.add(g); l.sol = g.sol ?? .2; l.anime = g.anime; l.g = g; }
    return lieux[nom] = l;
  }
  function taille(w, h) { if (w === W && h === H) return; W = w; H = h; R.setSize(w, h, false); encre.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }

  // Une image : { lieu, style, pose, visage, parle, cligne, t, tourne (tour de la mascotte), haut (hauteur caméra), zoom, … }
  function image({ lieu: nom = 'fond', style = 'dessin', pose = 'debout', visage = 'fier', parle = .8, cligne = 0, t = 0, tourne = 0, haut = 0, zoom = 1, fond, vise, saut = 0, meches = 0, trait } = {}) {
    const l = lieu(nom), c = LIEUX[nom], m = mascotte(style), dessin = style === 'dessin';
    for (const s of Object.values(mascottes)) if (s !== m) s.root.removeFromParent();
    if (m.root.parent !== l.S) l.S.add(m.root);
    m.pose(typeof pose === 'string' ? POSES[pose] : pose); m.sway(t, meches);
    m.root.position.set(c.m.x, l.sol + (saut || 0), c.m.z); m.root.rotation.y = c.m.ry + tourne; m.root.scale.setScalar(c.m.s); m.face(visage, parle, cligne);
    if (l.k) { l.k.intensity = dessin ? 1.75 : 2; l.h.intensity = dessin ? 1.7 : .4; if (!dessin) env ??= new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; l.S.environment = dessin ? null : env; l.S.environmentIntensity = .6; if (fond != null) l.S.background.set(fond); }
    const T = new THREE.Vector3(...(vise || c.vise)), P = new THREE.Vector3(...c.cam).sub(T); const d = P.length() / zoom, e = Math.max(-.08, Math.min(1.1, Math.asin(P.y / P.length()) + haut)), a = Math.atan2(P.x, P.z);
    cam.position.set(T.x + Math.sin(a) * Math.cos(e) * d, T.y + Math.sin(e) * d, T.z + Math.cos(a) * Math.cos(e) * d);
    cam.up.set(0, 1, 0); cam.clearViewOffset(); cam.fov = c.fov * (cam.aspect > .62 ? 1 : 1 + (.5625 - Math.min(.5625, cam.aspect)) * 1.2); cam.updateProjectionMatrix(); cam.lookAt(T);
    l.anime(t, H); encre.final.uniforms.vig.value = nom === 'fond' ? 0 : .25; encre.final.uniforms.halo.value = nom === 'fond' ? 0 : .5;
    encre.render(l.S, cam, { traitOn: dessin || nom !== 'fond', trait: trait && +trait, foyer: cam.position.distanceTo(m.root.position) - 1.5 });
  }
  // Un plan de film, sans cadrage tout fait : cam { pos, vise, fov, roulis }, m (place de la mascotte), regle(mascotte) pour la pose et le visage,
  // avant(mascotte, caméra, lieu) : appelé une fois la pose et la caméra en place, pour poser les objets qui en dépendent ;
  // calque : une texture de la taille de l'image, posée derrière la mascotte et devant le décor ;
  // acteur : un artiste (artistes.js) qui joue la scène à la place de la mascotte, avec les mêmes commandes ; elle reste dans le décor, en petite compagne, posée par « avant ».
  function plan({ lieu: nom, cam: k, m: q = {}, regle, avant, t = 0, trait, calque, vignette = .25, halo = .5, acteur }) {
    const l = lieu(nom), M = mascotte('dessin'), m = acteur ?? M; if (M.root.parent !== l.S) l.S.add(M.root); if (!m.root.parent) l.S.add(m.root);
    m.pose({}); regle(m); m.root.position.set(q.x ?? 0, l.sol + (q.y ?? 0), q.z ?? 0); m.root.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0); m.root.scale.setScalar(q.s ?? 1);
    cam.up.set(Math.sin(k.roulis ?? 0), Math.cos(k.roulis ?? 0), 0); cam.position.set(...k.pos); cam.fov = k.fov; cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(...k.vise)); if (k.decale) cam.setViewOffset(W, H, k.decale[0] * W, k.decale[1] * H, W, H); else cam.clearViewOffset(); cam.updateMatrixWorld();
    m.root.updateMatrixWorld(true); l.anime(t, H); avant?.(m, cam, l); encre.final.uniforms.vig.value = vignette; encre.final.uniforms.halo.value = halo;
    encre.render(l.S, cam, { trait, foyer: k.foyer ?? cam.position.distanceTo(m.root.position) - 1.5, calque });
  }
  return { image, plan, taille, canvas, renderer: R, encre, mascotte, lieu, cam };
}
export { POSES };
export { EXPR } from './mascotte.js';
