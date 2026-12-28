// Images clés du reel « Two rappers. Same song. » : l'écran coupé en deux, Lil Puddle (A) en gris, la mascotte (B) en bleu.
// Se lance avec : node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] --casting deux-rappeurs
import * as THREE from 'three';
import { creerScene } from '../../tools/mascotte3d/scene.js';
import { suite, applique } from '../../tools/mascotte3d/jeu.js';
import * as O from '../../tools/mascotte3d/objets.js';
import * as N from '../../tools/mascotte3d/personnages.js';
import { put, rbox, toon, neon, cyl, lamp, light, icicles, pile } from '../../tools/mascotte3d/decors.js';
import { toile } from '../../tools/mascotte3d/accessoires.js';
import { bureau } from '../../tools/mascotte3d/objets-telephone.js';

export async function creer({ base }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, n === 'DM Sans' ? { weight: '100 1000' } : {}); await F.load(); document.fonts.add(F); }
  const cv = document.createElement('canvas'), sc = await creerScene(cv, { base: base + 'assets/', gl: { preserveDrawingBuffer: true } }), font = await O.police(base + 'assets/lilita.json'), cam = sc.cam, W = 1080, H = 1920, HA = 872, BANDE = 176;
  const im = await Promise.all([1, 2, 3].map(i => new Promise(ok => { const o = new Image(); o.onload = () => ok(o); o.src = `${base}assets/prise${i}.jpg`; })));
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
  const A = piece(0), B = piece(1), LP = N.lilPuddle(font); LP.etat({ gonfle: 0, fonte: 0, lunettes: false }); LP.pose({ right: [.5, .9, -.2, 0, .8], left: [2.2, .75, 1.35, 0, 1.1], bend: .12, nod: .16, tilt: .1 }); LP.visage('triste', 0); LP.root.position.set(2.0, 1.95, .5); LP.root.rotation.y = -.75; LP.root.scale.setScalar(.82); A.g.add(LP.root);
  const M = (P, mine, v) => { const m = sc.mascotte('dessin'); B.g.add(m.root); applique(m, suite(0, [[-9, P]])); m.sway(3, 1.2); m.face(mine, v, 0); m.root.position.set(2.0, .75, .5); m.root.rotation.y = -.7; m.root.scale.setScalar(.8); return m; };
  const assis = { right: [.45, 1.05, -.2, 0, .6], left: [.45, 1.15, -.1, 0, .55], bend: .05, nod: .04, legL: [1.35, .12, .1], legR: [1.35, .12, .1] };
  function rend(p, cible = [-.7, 5.0, 0], haut = 11.6) { sc.taille(W, HA); const fov = 26, d = haut / 2 / Math.tan(fov * Math.PI / 360); cam.fov = fov; cam.up.set(0, 1, 0); cam.position.set(cible[0] + d * .08, cible[1] + d * .16, cible[2] + d * .985); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(new THREE.Vector3(...cible)); cam.updateMatrixWorld(); sc.encre.final.uniforms.vig.value = .2; sc.encre.final.uniforms.halo.value = p === B ? .5 : .1; p.S.updateMatrixWorld(true); sc.encre.render(p.S, cam, { foyer: d - 1 }); const c = document.createElement('canvas'); c.width = W; c.height = HA; c.getContext('2d').drawImage(cv, 0, 0, W, HA); return c; }
  // la page : moitié A, bande de texte, moitié B
  const page = (haut, bas, lignes, { grisA = 0, grisB = 0 } = {}) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); haut(x); if (grisA) { x.fillStyle = `rgba(6,8,14,${grisA})`; x.fillRect(0, 0, W, HA); }
    x.save(); x.translate(0, HA + BANDE); x.beginPath(); x.rect(0, 0, W, HA); x.clip(); bas(x); if (grisB) { x.fillStyle = `rgba(4,8,22,${grisB})`; x.fillRect(0, 0, W, HA); } x.restore();
    x.fillStyle = '#05070d'; x.fillRect(0, HA, W, BANDE); x.fillStyle = '#1f6fd6'; x.fillRect(0, HA + BANDE - 5, W, 5);
    const T = lignes.length > 1 ? 66 : 78, y0 = HA + BANDE / 2 - (lignes.length - 1) * 39; x.font = `400 ${T}px "Lilita One"`; x.textBaseline = 'middle'; lignes.forEach((l, i) => { const mots = l.split(' '), e = T * .26, L = mots.reduce((a, m) => a + x.measureText(m.replace(/[*]/g, '')).width, 0) + e * (mots.length - 1); let X = (W - L) / 2; const Y = y0 + i * 78; for (const m of mots) { const s = m.replace(/[*]/g, ''), w = x.measureText(s).width; x.textAlign = 'left'; if (m[0] === '*') { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X - 12, Y - T * .54, w + 24, T * 1.06, 14); x.fill(); x.fillStyle = '#1f6fd6'; } else x.fillStyle = '#fff'; x.fillText(s, X, Y + 3); X += w + e; } }); return c; };
  const lettre = (x, s, b) => { x.save(); if (b) { const g = x.createRadialGradient(925, 150, 10, 925, 150, 190); g.addColorStop(0, 'rgba(120,180,255,.75)'); g.addColorStop(1, 'rgba(120,180,255,0)'); x.fillStyle = g; x.fillRect(700, 0, 380, 380); } x.font = '400 220px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = '#0a0d14'; x.strokeText(s, 925, 156); x.fillStyle = b ? '#d6ecff' : '#d9dce1'; x.fillText(s, 925, 156); x.restore(); };
  const chambreA = x => { x.filter = 'grayscale(1) contrast(.96)'; x.drawImage(rend(A), 0, 0); x.filter = 'none'; lettre(x, 'A', 0); };
  const chambreB = x => { M(assis, 'fier', .4); x.drawImage(rend(B), 0, 0); lettre(x, 'B', 1); };
  const post97 = x => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, W, HA); pochette(x, 350, 30, 380); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 54px "DM Sans"'; x.fillText('new song out now, link in bio', 70, 470); x.fillStyle = '#9aa1ad'; x.font = '500 46px "DM Sans"'; x.fillText('1 day ago    0 comments', 70, 740); x.strokeStyle = '#3b8bff'; x.lineWidth = 9; x.beginPath(); x.roundRect(52, 540, 440, 132, 26); x.stroke(); x.fillStyle = '#fff'; x.font = '800 92px "DM Sans"'; x.fillText('97 views', 78, 610); coeur(x, 960, 610, 44, '#fff'); x.font = '700 44px "DM Sans"'; x.textAlign = 'center'; x.fillText('4', 960, 700); };
  const prises3 = x => { x.fillStyle = '#0b1e52'; x.fillRect(0, 0, W, HA); im.forEach((o, i) => { const w = 300, X = 45 + i * 345; x.save(); x.beginPath(); x.roundRect(X, 60, w, 533, 30); x.clip(); couvre(x, o, X, 60, w, 533); x.restore(); x.strokeStyle = '#0a0d14'; x.lineWidth = 10; x.beginPath(); x.roundRect(X, 60, w, 533, 30); x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(X + 55, 545, 190, 74, 37); x.fill(); x.stroke(); x.fillStyle = '#0a0d14'; x.font = '400 44px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAKE ' + (i + 1), X + 150, 584); }); const s = [[0, 150], [2, 90], [1, 120], [0, 80], [1, 150], [2, 110], [0, 90], [1, 100], [2, 100]]; let X = 45; s.forEach(([k, w]) => { x.save(); x.beginPath(); x.roundRect(X, 690, w - 8, 120, 12); x.clip(); couvre(x, im[k], X, 690, w - 8, 120); x.restore(); X += w; }); x.fillStyle = '#ffd23f'; x.fillRect(512, 668, 10, 164); };
  const commente = x => { chambreB(x); x.fillStyle = '#0a0d14'; x.beginPath(); x.roundRect(60, 372, 960, 134, 67); x.fill(); x.strokeStyle = '#3b8bff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#1f6fd6'; x.beginPath(); x.arc(130, 439, 44, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '400 52px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('S', 130, 443); x.textAlign = 'left'; x.font = '800 58px "DM Sans"'; x.fillText('SNIPPET|', 200, 441); x.fillStyle = '#3b8bff'; x.font = '700 50px "DM Sans"'; x.textAlign = 'right'; x.fillText('Post', 980, 441); };
  const images = {
    '1-ouverture': () => page(chambreA, chambreB, ['Two *rappers.', 'Same song.']),
    '2-rappeur-a': () => page(post97, chambreB, ['and *prays for views.'], { grisB: .62 }),
    '3-rappeur-b': () => page(post97, prises3, ['films *three takes'], { grisA: .66 }),
    '4-commente': () => page(post97, commente, ['Comment *“SNIPPET”'], { grisA: .66 }),
  };
  return { images, dessine: n => images[n]() };
}
