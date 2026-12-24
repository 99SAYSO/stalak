// Les images de présentation des personnages et des objets d'une vidéo « questions rap », à montrer avant de fabriquer quoi que ce soit.
// creer({ base }) → { images, dessine(nom) } ; se lance avec : node promo/questions-rap/rendu-casting.mjs <dossier> [noms…]
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import * as Q from '../../tools/mascotte3d/objets-disque.js';

export async function creer({ base }) {
  const F = new FontFace('Lilita One', `url(${base}polices/lilitaone.ttf)`); await F.load(); document.fonts.add(F);
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'), cam = sc.cam, V = (...a) => new THREE.Vector3(...a);
  const cache = {}, un = (nom, f) => cache[nom] ??= f(), poses = []; // les personnages ne sont fabriqués qu'une fois
  const mascotte = () => sc.mascotte('dessin'), puddle = i => un('puddle' + i, () => N.lilPuddle(font)), twenty = () => un('twenty', () => { const p = N.misterTwenty(font); p.porte(N.mallette(font)); return p; }), morse = () => un('morse', () => N.patron(font));
  const mot = (s, x, y, corps, coul = '#ffffff', k) => { k.font = `400 ${corps}px "Lilita One"`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.strokeStyle = k.fillStyle = '#0a0d14'; k.lineWidth = corps * .24; k.strokeText(s, x, y); k.strokeText(s, x, y + corps * .07); k.fillText(s, x, y + corps * .07); k.fillStyle = coul; k.fillText(s, x, y); };
  // Une vue : { lieu, w, h, vise, haut (unités visibles en hauteur), el, az, pose(S, sol) : place les personnages, dessus(ctx, px) }
  function vue({ lieu = 'fond', w, h, vise, haut, el = .04, az = 0, fov = 24, pose, dessus, fond }) {
    for (const o of poses.splice(0)) o.removeFromParent(); mascotte().root.removeFromParent(); const l = sc.lieu(lieu), S = l.S, met = (o, x = 0, y = 0, z = 0, ry = 0, k = 1) => { const r = o.root || o; r.position.set(x, l.sol + y, z); r.rotation.set(0, ry, 0); r.scale.setScalar(k); S.add(r); poses.push(r); return o; };
    sc.taille(w * 1.35, h * 1.35); const T = V(...vise), d = haut / 2 / Math.tan(fov * Math.PI / 360); T.y += l.sol; cam.fov = fov; cam.position.set(T.x + Math.sin(az) * Math.cos(el) * d, T.y + Math.sin(el) * d, T.z + Math.cos(az) * Math.cos(el) * d); cam.up.set(0, 1, 0); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(T); cam.updateMatrixWorld();
    if (l.k) { l.k.intensity = 1.75; l.h.intensity = 1.7; if (fond != null) S.background.set(fond); Object.assign(l.k.shadow.camera, { left: -16, right: 16, top: 14, bottom: -9 }); l.k.shadow.camera.updateProjectionMatrix(); } l.g?.meubles?.forEach(o => { o.visible = false; }); pose(met, l); l.anime?.(22, h);
    const n = lieu === 'fond'; sc.encre.final.uniforms.vig.value = n ? 0 : .2; sc.encre.final.uniforms.halo.value = n ? 0 : .45; S.updateMatrixWorld(true); sc.encre.render(S, cam, { foyer: d - 1.5 });
    const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(cv, 0, 0, w, h); dessus?.(k, p => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; }, l); return c;
  }
  // Plusieurs petites vues côte à côte, chacune avec sa légende.
  function grille(cases, { col = 2, w = 700, h = 700, marge = 24 } = {}) {
    const lig = Math.ceil(cases.length / col), c = document.createElement('canvas'); c.width = col * w + (col + 1) * marge; c.height = lig * h + (lig + 1) * marge; const k = c.getContext('2d'); k.fillStyle = '#0a0d14'; k.fillRect(0, 0, c.width, c.height);
    cases.forEach(({ titre, coul, ...v }, i) => { const X = marge + (i % col) * (w + marge), Y = marge + Math.floor(i / col) * (h + marge), im = vue({ w, h, ...v }); k.save(); k.beginPath(); k.roundRect(X, Y, w, h, 34); k.clip(); k.drawImage(im, X, Y); k.restore(); mot(titre, X + w / 2, Y + 62, 50, coul || '#ffffff', k); }); return c;
  }
  const seul = (fait, x = {}) => ({ vise: [0, 5, 0], haut: 14, pose(met, l) { fait(met, l); }, ...x });
  const objet = (nom, f, x = {}) => ({ vise: [0, 0, 0], haut: 6.4, pose(met, l) { l.S.children.forEach(o => { if (o.userData.sansTrait) o.visible = false; }); const o = un(nom, f); met(o, 0, 0, 0, x.ry ?? 0); }, ...x });
  const images = {
    casting: () => vue({ lieu: 'montagne', w: 1800, h: 1130, vise: [.35, 6.7, 0], haut: 21, el: .05, pose(met, l) {
      l.g.children.forEach(o => { if (/^tasm/.test(o.userData.piece)) o.visible = false; });
      const m = mascotte(); applique(m, suite(0, [[-9, ['montre', { tilt: .06 }]]])); m.sway(22, 1.5); m.face('fier', .7, 0); met(m, -11.3, 0, .6, .22);
      const p = puddle(0); p.etat({ gonfle: 0, fonte: 0, lunettes: false }); p.pose({ right: [1.05, .3, .7, 0, .3], left: [.75, .1, .3, 0, .2], tilt: .08 }); p.visage('cool'); met(p, -3.9, 0, 1.6, .08);
      const t = twenty(); t.pose({ right: [.9, .75, .9, 0, .7], left: [.6, .8, -.25, 0, .2], tilt: .06 }); t.visage('ruse'); met(t, 2.7, 0, 1.8, -.08);
      const w = morse(); w.pose({ right: [.5, .55, .85, 0, .8], left: [.5, .55, .85, 0, .8] }); w.visage('sur'); met(w, 10.9, 0, .2, -.22);
    }, dessus(k, px, l) { for (const [s, x, y, z, c] of [['LA MASCOTTE', -11.1, 13, .6, '#ffffff'], ['LIL PUDDLE', -3.9, 10.2, 1.6, '#ffd23f'], ['MISTER TWENTY', 3.0, 10.7, 1.8, '#ffd23f'], ['LE LABEL', 10.7, 13.1, .2, '#ffd23f']]) { const [X, Y] = px(V(x, l.sol + y, z)); mot(s, X, Y, 58, c, k); } } }),
    puddle: () => grille([
      { titre: '1. « Je suis riche ! »', ...seul(met => { const p = puddle(1); p.etat({ gonfle: 1, fonte: 0, lunettes: true }); p.pose({ right: [1.5, .3, .5, 0, .2], left: [1.5, .3, .5, 0, .2], nod: -.1 }); p.visage('riche', .6); met(p); }, { haut: 19.5, vise: [0, 8.2, 0], fond: 0xffc94d }) },
      { titre: '2. Le label passe', ...seul(met => { const p = puddle(0); p.etat({ base: 0, torse: 1, tete: 1, gonfle: 0, fonte: 0, lunettes: false }); p.pose({ right: [1.7, .5, .9, 0, .4], left: [1.7, .5, .9, 0, .4] }); p.visage('panique'); met(p); }, { haut: 11, vise: [0, 4.2, 0], fond: 0xf58a9b }) },
      { titre: '3. L’avance aussi', ...seul(met => { const p = puddle(2); p.etat({ base: 0, torse: 0, tete: 1, gonfle: 0, fonte: 0, lunettes: false, collier: false }); p.pose({}); p.visage('surpris'); met(p); }, { haut: 8.4, vise: [0, 2.6, 0], fond: 0xc9a4ff }) },
      { titre: '4. Lil Puddle', coul: '#ffd23f', ...seul(met => { const p = puddle(3); p.etat({ gonfle: 0, fonte: 1, lunettes: false }); p.pose({}); p.visage('triste'); met(p); }, { haut: 11.4, vise: [.2, 1.9, 0], el: .36, fond: 0xf4f8fd }) },
    ]),
    disque: () => grille([
      { titre: 'Le disque d’or', ...objet('d0', () => Q.disqueOr(font, { r: 2.4 }), { ry: -.4, el: .06, vise: [0, .2, 0], haut: 6.6 }) },
      { titre: 'En chocolat, et vide', ...objet('d1', () => Q.disqueOr(font, { r: 2.4, bouchees: [{ a: 1.95 }] }), { ry: -.25, el: .1, vise: [0, .2, 0], haut: 6.6 }) },
      { titre: 'Sa plaque', ...objet('d2', () => Q.plaque(font), { ry: -.3, haut: 11.6, vise: [0, .5, 0] }) },
    ], { col: 3, w: 600, h: 660 }),
  };
  return { images, dessine: n => images[n]() };
}
