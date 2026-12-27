// Les 3 images à montrer avant de fabriquer la vidéo n° 8, « Is BandLab still free? » : l'igloo en liquidation, l'étiquette qui devient un cadenas, la pile de 47 sons.
// Se lance avec : node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] --casting bandlab
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as S8 from '../../tools/mascotte3d/objets-solde.js';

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
  const puddle = (o, p, mine, v = 0) => { const q = N.lilPuddle(font); q.etat({ gonfle: 0, fonte: 0, lunettes: false, ...o }); q.pose(p); q.visage(mine, v); return q; };
  const mascotte = (p, mine, v = .7) => { const m = sc.mascotte('dessin'); applique(m, suite(0, [[-9, p]])); m.sway(22, 1.5); m.face(mine, v, 0); return m; };

  const images = {
    '1-liquidation': () => vue({ lieu: 'iglooStudio', vise: [0, 8.2, 0], haut: 29, el: .02, cache: [0, 1, 2], pose(met) {
      met(S8.banderole(font, ['EVERYTHING', 'MUST DROP'], { w: 13.6, h: 5.4 }), 0, 13.6, 1.2);
      met(mascotte(['crie', {}], 'crie', .9), -3.1, 0, 2.6, .12, .74);
      met(puddle({}, { right: [1.4, .8, 1.2, 0, 1], left: [1.4, .8, 1.2, 0, 1], nod: -.05, tilt: .08 }, 'panique'), 3.5, 0, 3.4, -.15, .64);
      const e = O.etiquette(font, '-100%', { corps: .95 }); met(e, 4.2, 8.9, 1.2).rotation.z = -.12;
      const r = O.etiquette(font, 'SALE', { corps: .95, teinte: 'bleu' }); met(r, -4.7, 9.2, .6).rotation.z = .1;
      [[-4.9, 5.4, 3, 11], [4.6, 6.0, 2, 23], [-.2, 6.6, 3, 37]].forEach(([x, z, n, g]) => met(S8.pileSons(font, n, { graine: g }), x, 0, z));
    } }),
    '2-etiquette': () => vue({ lieu: 'iglooStudio', vise: [0, 9.3, 0], haut: 26, cache: [0, 1, 2], pose(met) {
      const a = O.etiquette(font, '$0', { corps: 2.1, teinte: 'vert' }); met(a, -2.3, 16.6, 2).rotation.z = .1;
      const b = O.etiquette(font, '$14.99', { corps: 1.6, teinte: 'rouge' }); met(b, .4, 13.0, 2.6).rotation.z = -.07;
      const m = O.mot(font, 'A MONTH', { corps: 1.15, teinte: 'jaune' }); met(m, .9, 10.2, 3).rotation.z = -.07;
      met(S8.cadenas(font, { texte: '$14.99' }), 2.1, 2.6, 3.4, -.2, .95);
      met(mascotte(['montre', {}], 'surpris', .6), -3.4, 0, 2.8, .25, .6);
    } }),
    '3-pile-47-sons': () => vue({ lieu: 'banquise:libre', vise: [0, 8.4, 0], haut: 25.5, el: .02, pose(met) {
      met(S8.pileSons(font, 47, { colonnes: 3, graine: 5 }), 1.55, 0, -1.2, 0, .82);
      met(puddle({}, { right: [1.35, .95, .5, 0, .5], left: [1.35, .95, .5, 0, .5], nod: -.12, turn: .3 }, 'panique'), -3.5, 0, 3.0, .3, .74);
    }, dessus(k) { mot(k, '47 SONGS', 540, 300, 168, '#ffd23f'); mot(k, 'DROPPED: 0', 540, 452, 104, '#ff5a66'); } }),
  };
  return { images, dessine: n => images[n]() };
}
