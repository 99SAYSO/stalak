// Les deux pièces en 3D du reel « Two rappers. Same song. » : Lil Puddle (A) en gris, la mascotte (B) en bleu, et la caméra qui entre dans l'écran.
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import { put, rbox, toon, neon, cyl, lamp, light, icicles, pile } from '../../tools/mascotte3d/decors.js';
import { toile } from '../../tools/mascotte3d/accessoires.js';
import { bureau } from '../../tools/mascotte3d/objets-telephone.js';

export async function creerChambres({ base }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, n === 'DM Sans' ? { weight: '100 1000' } : {}); await F.load(); document.fonts.add(F); }
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'), cam = sc.cam, W = 1080, H = 1920, HA = 872, BANDE = 176;
  const im = await Promise.all(['0140', '0225', '0400'].map(i => new Promise(ok => { const o = new Image(); o.onload = () => ok(o); o.src = `${base}w/np/${i}.jpg`; })));
  const couvre = (x, o, X, Y, w, h, k = .3) => { const s = Math.max(w / o.width, h / o.height), a = w / s, b = h / s; x.drawImage(o, (o.width - a) / 2, (o.height - b) * k, a, b, X, Y, w, h); };
  const coeur = (x, X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(X, Y + r * .9); x.bezierCurveTo(X - r * 1.7, Y - r * .1, X - r * .9, Y - r * 1.2, X, Y - r * .4); x.bezierCurveTo(X + r * .9, Y - r * 1.2, X + r * 1.7, Y - r * .1, X, Y + r * .9); x.fill(); };
  // la pochette de Lil Puddle : une goutte sur fond violet
  const pochette = (x, X, Y, c) => { x.save(); x.beginPath(); x.roundRect(X, Y, c, c, c * .04); x.clip(); const g = x.createLinearGradient(X, Y, X, Y + c); g.addColorStop(0, '#6a35c9'); g.addColorStop(1, '#1b0d40'); x.fillStyle = g; x.fillRect(X, Y, c, c); x.fillStyle = '#7cc6ff'; x.beginPath(); x.moveTo(X + c / 2, Y + c * .16); x.bezierCurveTo(X + c * .56, Y + c * .32, X + c * .74, Y + c * .4, X + c * .74, Y + c * .56); x.arc(X + c / 2, Y + c * .56, c * .24, 0, Math.PI); x.bezierCurveTo(X + c * .26, Y + c * .4, X + c * .44, Y + c * .32, X + c / 2, Y + c * .16); x.fill(); x.fillStyle = '#fff'; x.font = `400 ${c * .13}px "Lilita One"`; x.textAlign = 'center'; x.fillText('PUDDLE SZN', X + c / 2, Y + c * .93); x.restore(); };
  const postA = (x, L, h) => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, L, h); const c = h * .78; pochette(x, (L - c) / 2, h * .06, c); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `700 ${h * .08}px "DM Sans"`; x.fillText('97 views', L / 2, h * .95); };
  const montage = (x, L, h) => { x.fillStyle = '#0c1c44'; x.fillRect(0, 0, L, h); const w = (L - 80) / 3; im.forEach((o, i) => { x.save(); x.beginPath(); x.roundRect(20 + i * (w + 20), 20, w, h * .62, 16); x.clip(); couvre(x, o, 20 + i * (w + 20), 20, w, h * .62); x.restore(); }); for (let i = 0; i < 9; i++) { const a = 20 + i * (L - 40) / 9; x.save(); x.beginPath(); x.roundRect(a, h * .72, (L - 40) / 9 - 6, h * .2, 8); x.clip(); couvre(x, im[[0, 2, 1, 0, 1, 2, 0, 1, 2][i]], a, h * .72, (L - 40) / 9 - 6, h * .2); x.restore(); } x.fillStyle = '#ffd23f'; x.fillRect(L * .44, h * .69, 8, h * .26); };

  function piece(b) {
    const S = new THREE.Scene(), g = new THREE.Group(); S.add(g); S.background = new THREE.Color(b ? 0x0a2a78 : 0x8f949c);
    light(g, { key: b ? 0xfff1e2 : 0xffffff, ki: b ? 1.35 : 1.5, pos: [-5, 15, 16], hs: b ? 0xe2eaff : 0xffffff, hg: b ? 0x6f7fb8 : 0x8b8f96, hi: b ? 1.05 : 1.35, span: 16 });
    // murs de blocs de glace, sol de neige, tapis rond
    for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const t = b ? [0x1f55c4, 0x2561d6, 0x1b4bb0][(i * 5 + j * 3) % 3] : [0xa9aeb6, 0xb3b8c0, 0x9fa4ac][(i * 5 + j * 3) % 3]; put(g, rbox(3.0, 2.3, .8, .18), toon(t), [(i - 5.5) * 3.05 + (j % 2) * 1.5, j * 2.35 + 1.1, -5.2], { ombre: false, piece: 'm' + i + '-' + j }).receiveShadow = true; }
    put(g, new THREE.BoxGeometry(60, .3, 40), toon(b ? 0xa8ccff : 0xd4d7dc), [0, -.15, 0], { piece: 'sol', ombre: false }).receiveShadow = true;
    put(g, cyl(6.6, 6.6, .14, 64), toon(b ? 0x1f6fd6 : 0x999ea6), [.6, .07, .8], { piece: 'tapis' });
    // bureau, écran tourné vers nous
    const d = bureau({ w: 6.6, h: 3.5 }); d.position.set(-4.3, 0, .2); d.rotation.y = .22; g.add(d);
    const tx = toile(1000, 600, b ? montage : postA), e = new THREE.Group(); e.position.set(-5.3, 3.75, -.4); e.rotation.y = .5; g.add(e);
    put(e, rbox(6.1, 3.85, .4, .22), toon(0x14161f), [0, 2.75, 0], { piece: 'ec' }); put(e, new THREE.PlaneGeometry(5.6, 3.36), new THREE.MeshBasicMaterial({ map: tx }), [0, 2.75, .22], { ombre: false, piece: 'ec2' }); put(e, rbox(.6, 1, .5, .1), toon(0x14161f), [0, .5, -.1], { piece: 'pied' }); put(e, rbox(2, .16, 1.2, .08), toon(0x14161f), [0, .08, 0], { piece: 'pied' });
    const cl = put(g, rbox(2.4, .18, .9, .08), toon(b ? 0x2b84ee : 0x6a6f78), [-2.6, 3.92, 1.15], { piece: 'clav' }); cl.rotation.y = .9;
    // le siège, un bloc de glace
    put(g, rbox(3.1, 2.1, 2.9, .3), toon(b ? 0x8cc6fa : 0xb8bdc6), [2.0, 1.05, .2], { piece: 'siege' });
    if (b) { put(g, rbox(40, .16, .16, .06), neon(0x5fb4ff, 2.2), [0, 2.2, -4.6], { ombre: false, trait: false }); lamp(g, 0x3f8fff, 70, [-7, 5, -2.5], 14); lamp(g, 0x4fb4ff, 60, [8, 7, -3], 14); }
    else for (const [x, z] of [[4.4, 3.4], [5.6, 2.6], [6.4, 3.9], [3.2, 4.4]]) put(g, new THREE.IcosahedronGeometry(.34, 1), toon(0xffffff), [x, .3, z], { piece: 'boule' + x });
    return { S, g };
  }
  const A = piece(0), B = piece(1), LP = N.lilPuddle(font); LP.etat({ gonfle: 0, fonte: 0, lunettes: false });  LP.root.position.set(2.0, 1.95, .5); LP.root.rotation.y = -.75; LP.root.scale.setScalar(.82); A.g.add(LP.root);
  const M = (P, mine, v) => { const m = sc.mascotte('dessin'); B.g.add(m.root); applique(m, suite(0, [[-9, P]])); m.sway(3, 1.2); m.face(mine, v, 0); m.root.position.set(2.0, .75, .5); m.root.rotation.y = -.7; m.root.scale.setScalar(.8); return m; };
  const assis = { right: [.45, 1.05, -.2, 0, .6], left: [.45, 1.15, -.1, 0, .55], bend: .05, nod: .04, legL: [1.35, .12, .1], legR: [1.35, .12, .1] };
  // u : 0 la pièce entière, 1 l'écran plein cadre ; t : l'heure, pour faire vivre les personnages.
  // VISE : la mascotte B garde ses yeux vers Y 1370 à l'écran, A vers 600 ; le personnage laisse la place de sa lettre à droite.
  const VISES = [[.3, 8.6, 0], [.35, 4.7, 0]], a0 = .5, EC = [-5.3 + .22 * Math.sin(a0), 6.5, -.4 + .22 * Math.cos(a0)];
  function rend(qui, t, u = 0, HA = qui ? 815 : 955) {
    const p = qui ? B : A; sc.taille(W, HA); const fov = 26, tan = 2 * Math.tan(fov * Math.PI / 360), VISE = VISES[qui ? 1 : 0], d0 = 11.6 * HA / 872 / tan, d1 = 3.1 * HA / 872 / tan, l = (a, b) => a + (b - a) * u, d = Math.exp(l(Math.log(d0), Math.log(d1)));
    const vise = VISE.map((v, i) => l(v, EC[i])), n0 = [.08, .16, .985], n1 = [Math.sin(a0), 0, Math.cos(a0)], n = n0.map((v, i) => l(v, n1[i]));
    if (qui) { const m = M({ ...assis, nod: .04 + .07 * Math.abs(Math.sin(t * Math.PI * 135 / 60)), tilt: .05 * Math.sin(t * Math.PI * 135 / 120), right: [.45 + .1 * Math.sin(t * 9), 1.05, -.2, 0, .6] }, t < 2.2 ? 'fier' : 'malicieux', .3); void m; }
    else { LP.pose({ right: [.5 + .05 * Math.sin(t * 2), .9, -.2, 0, .8], left: [2.2, .75, 1.35, 0, 1.1], bend: .12 + .02 * Math.sin(t * 2.2), nod: .16 + .05 * Math.sin(t * 2.2), tilt: .1 }); LP.visage('triste', 0); }
    cam.fov = fov; cam.up.set(0, 1, 0); cam.position.set(vise[0] + d * n[0], vise[1] + d * n[1], vise[2] + d * n[2]); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(...vise)); cam.updateMatrixWorld();
    sc.encre.final.uniforms.vig.value = .2; sc.encre.final.uniforms.halo.value = qui ? .5 : .1; p.S.updateMatrixWorld(true); sc.encre.render(p.S, cam, { foyer: d - 1 });
    const c = document.createElement('canvas'); c.width = W; c.height = HA; const x = c.getContext('2d'); if (!qui) x.filter = 'grayscale(1) contrast(.96)'; x.drawImage(cv, 0, 0, W, HA); return c;
  }
  return { rend, pochette, coeur };
}
