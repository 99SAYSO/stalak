// Le mur d'icônes flou des plans A et J, redessiné à chaque image : couleurs, places, flou et balancement relevés sur l'original.
// Repère : pixels de l'original (720 x 1280), avec une marge de 72 à gauche et à droite, 128 en haut et en bas.
const PI = Math.PI, MARGE = [72, 128], COLS = [-136, 122, 380, 636], RANGS = [312, 591, 871];
// 3 x 3 couleurs par icône (haut gauche, haut, haut droite, puis milieu, puis bas), dessin posé dessus, couleur du dessin, couleur de la tranche du bas
const ICO = {
  '0,0': [['#f6f6f7', '#f4f5f6', '#f1f3f4', '#eff0f3', '#eceef1', '#ebecef', '#e7e8ec', '#e7e8ed', '#e6e7ec'], 'losange', '#f5f5f6', '#999ca5'],
  '0,1': [['#f8f8f9', '#f5f6f7', '#f2f3f5', '#f0f1f4', '#eceef1', '#eaebee', '#e8e9ed', '#e7e8ed', '#e5e6eb'], 'losange', '#f7f7f8', '#999ca5'],
  '0,2': [['#ebebee', '#e4e6ea', '#e1e3e7', '#e6e7ec', '#e1e3e7', '#dddee3', '#e1e4e8', '#dfe2e7', '#dce0e4'], 'coeur', '#f0f0f0', '#999da6'],
  '0,3': [['#d9dae2', '#d4d8e0', '#d0d6de', '#d3d9e1', '#d0d6de', '#d1d5de', '#d3d8e0', '#d2d8e0', '#d0d5e0'], 'disque', '#ebebee', '#7d8798'],
  '1,0': [['#c6cbdb', '#c6cbdb', '#c4c9da', '#c0c6d8', '#c0c6d8', '#bec4d7', '#bcc2d6', '#bcc2d6', '#bac0d5'], 'coeur', '#e2e4ec', ''],
  '1,1': [['#e5e6eb', '#e4e5ec', '#e3e4e9', '#e2e3e8', '#e1e2e7', '#e0e1e6', '#dfe2e7', '#dfe0e5', '#dee0e5'], 'cadre', '#eaebf0', ''],
  '1,3': [['#dddfe5', '#dcdde2', '#dadce1', '#dcdde3', '#dadbe1', '#d9dbe0', '#dadce2', '#dadbe0', '#d6dae0'], 'coeur', '#ecebee', ''],
  '2,1': [['#d6d9e0', '#d7d9e0', '#d6d8df', '#d0d6de', '#d0d6df', '#cfd5de', '#c8ccdc', '#c7cadb', '#c6c9da'], 'disque', '#eaebf0', ''],
  '2,2': [['#d6d9e0', '#d7d9e0', '#d6d8df', '#d0d6de', '#d0d6df', '#cfd5de', '#cdd2dd', '#cbd0dd', '#cacdd8'], 'coeur', '#eaebf0', ''],
  '2,3': [['#d8dbe1', '#d6d8df', '#d6d7de', '#d6d7de', '#d4d7dd', '#d4d5dc', '#cfd3da', '#cdd1d8', '#cdd0d8'], 'losange', '#ebebee', ''],
};
const trace = {
  losange: p => { const h = 58, r = 13; p.moveTo(-r, -h + r); p.quadraticCurveTo(0, -h, r, -h + r); p.lineTo(h - r, -r); p.quadraticCurveTo(h, 0, h - r, r); p.lineTo(r, h - r); p.quadraticCurveTo(0, h, -r, h - r); p.lineTo(-h + r, r); p.quadraticCurveTo(-h, 0, -h + r, -r); p.closePath(); },
  coeur: p => { p.moveTo(0, 47); p.bezierCurveTo(-21, 28, -54, 8, -54, -20); p.bezierCurveTo(-54, -40, -40, -51, -25, -51); p.bezierCurveTo(-13, -51, -4, -45, 0, -35); p.bezierCurveTo(4, -45, 13, -51, 25, -51); p.bezierCurveTo(40, -51, 54, -40, 54, -20); p.bezierCurveTo(54, 8, 21, 28, 0, 47); p.closePath(); },
  disque: p => p.arc(0, 0, 53, 0, 7),
  cadre: p => { p.roundRect(-53, -53, 106, 106, 17); p.roundRect(-37, -37, 74, 74, 6); },
};
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mailles = new Map(), maille = (nom, C) => { // les 9 couleurs, étirées en dégradé doux
  if (!mailles.has(nom)) { const a = toile(3, 3), x = a.getContext('2d'); C.forEach((c, i) => { x.fillStyle = c; x.fillRect(i % 3, Math.floor(i / 3), 1, 1); }); const b = toile(66, 66), y = b.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, .5, .5, 2, 2, 0, 0, 66, 66); mailles.set(nom, b); } return mailles.get(nom);
};

// solAJ : { image, x, y, l, h } = le sol relevé sur l'original (5 moments empilés), dans le repère de l'image 76
export function creerMur(S = 1.25, solAJ) {
  const W = 864 * S, H = 1536 * S, net = toile(W, H), n = net.getContext('2d'), dev = toile(W, H), d = dev.getContext('2d');
  const repere = x => x.setTransform(S, 0, 0, S, MARGE[0] * S, MARGE[1] * S), prov = toile(W, H), pv = prov.getContext('2d');
  // place(x, y) : où tombe un point du mur sur l'écran ; chaque tuile est posée avec la pente du mur à son endroit (le mur est vu un peu de biais au début)
  let place = (x, y) => [x, y]; const poser = (c, x, y) => { const [X, Y] = place(x, y), [A, B] = place(x + 1, y), [C, E] = place(x, y + 1); repere(c); c.transform(A - X, B - Y, C - X, E - Y, X - (A - X) * x - (C - X) * y, Y - (B - Y) * x - (E - Y) * y); };
  // le sol de cette image : textures relevées, fondues l'une dans l'autre selon le moment ; y0 et y1 = où il apparaît, en haut (repère de la texture)
  const dessineSol = (x, { t: M, poids }, y0, y1) => { pv.setTransform(1, 0, 0, 1, 0, 0); pv.globalCompositeOperation = 'source-over'; pv.clearRect(0, 0, W, H); repere(pv); pv.transform(...M); pv.imageSmoothingQuality = 'high'; const n = solAJ.image.height / 5, l = solAJ.image.width; let k = 0;
    for (const [i, p] of poids) { if (p <= 0) continue; k += p; pv.globalAlpha = p / k; pv.drawImage(solAJ.image, 0, i * n + .5, l, n - 1, solAJ.x, solAJ.y, solAJ.l, solAJ.h); } pv.globalAlpha = 1;
    pv.globalCompositeOperation = 'destination-out'; const g = pv.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); pv.fillStyle = g; pv.fillRect(-300, 700, 1400, y1 - 700); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(prov, 0, 0); };
  // la petite croix du mode « supprimer », sur chaque icône : un peu plus proche de la caméra, donc plus nette et légèrement décalée
  const petiteCroix = (cx, cy, a, past, dx) => { const u = 88 * Math.cos(a) + 90 * Math.sin(a), v = 88 * Math.sin(a) - 90 * Math.cos(a), rond = (r, c) => { d.fillStyle = c; d.beginPath(); d.arc(0, 0, r, 0, 7); d.fill(); }; d.save(); poser(d, cx, cy); d.globalAlpha = past; d.translate(cx + u + dx - 7.3 + .022 * (cx + 88 - 360), cy + v - 4 + .005 * (cy - 312)); d.scale(.95, .95); rond(32, '#dedee1'); rond(21.5, '#101115');
    d.fillStyle = '#e8e8eb'; for (const s of [1, -1]) { d.save(); d.rotate(a + s * PI / 4); d.beginPath(); d.roundRect(-21, -9.5, 42, 19, 6); d.fill(); d.restore(); } d.restore(); };
  // image du mur à l'instant t ; past : force des petites croix (0 à 1) ; flou : en pixels de l'original
  return (x, t, { past = 1, flou = 4, net2 = 2.5, dx = 0, place: ici = place, sol: solI } = {}) => { place = ici; // net2 : flou des petites croix, plus proches de la caméra ; dx : leur glissement devant les icônes
    d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, W, H);
    n.setTransform(1, 0, 0, 1, 0, 0); const m = n.createLinearGradient(0, 0, 0, H); [[0, '#d5d5d8'], [.3, '#d4d5d8'], [.42, '#d2d3d6'], [.48, '#cfd0d5'], [1, '#d2d3d8']].forEach(([p, c]) => m.addColorStop(p, c)); n.fillStyle = m; n.fillRect(0, 0, W, H); poser(n, 0, 900);
    // bandes d'ombre au bas du mur, à gauche et à droite des icônes
    n.filter = `blur(${5 * S}px)`; n.fillStyle = '#d8d7dc'; n.fillRect(-80, 810, 120, 160); n.fillStyle = '#bcbdc2'; n.beginPath(); n.moveTo(-90, 902); n.lineTo(40, 884); n.lineTo(40, 906); n.lineTo(-90, 920); n.fill(); n.fillStyle = '#c3c4c9'; n.beginPath(); n.moveTo(-90, 952); n.lineTo(40, 932); n.lineTo(40, 950); n.lineTo(-90, 972); n.fill(); poser(n, 728, 900); n.fillStyle = '#b8bcc1'; n.fillRect(728, 884, 100, 120); n.fillStyle = '#c4c8cb'; n.fillRect(728, 914, 100, 17); n.filter = 'none'; dessineSol(n, solI, 976, 986);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const I = ICO[r + ',' + c]; const cx = COLS[c], cy = RANGS[r], a = 2.55 * PI / 180 * Math.sin(21 * t + 1.13 + 2.1 * (c - 1 + r)), claire = (r === 0 && c < 2) || (r === 1 && c === 1);
      if (past > 0 && !claire && (I || c === 0)) petiteCroix(cx, cy, a, past, dx); if (!I) continue; const [C, nom, coul, tranche] = I, ox = (360 - cx) * .016, oy = (640 - cy) * .0165;
      n.save(); poser(n, cx, cy); n.translate(cx, cy); n.rotate(a);
      { const g = n.createLinearGradient(0, -100, 0, 99); if (tranche) { [[0, '#dddee2'], [.8, '#d3d4d9'], [.93, tranche], [1, tranche]].forEach(([p, q]) => g.addColorStop(p, q)); } else { g.addColorStop(0, '#e6e8ec'); g.addColorStop(.3, '#d6d8dd'); g.addColorStop(1, r === 2 ? '#b9bdc8' : '#cfd1d7'); } n.fillStyle = g; n.beginPath(); n.roundRect(-96 + ox, -100 + oy, 192, 193, 46); n.fill(); }
      n.save(); n.beginPath(); n.roundRect(-96, -100, 192, 193, 46); n.clip(); n.imageSmoothingQuality = 'high'; n.drawImage(maille(r + ',' + c, C), -96, -100, 192, 193);
      if (r === 2 && c === 3) { const g = n.createLinearGradient(0, 8, 0, 66); [[0, '#59616f00'], [.35, '#59616f40'], [.62, '#59616fa6'], [.85, '#59616ff2'], [1, '#59616f']].forEach(([p, q]) => g.addColorStop(p, q)); n.fillStyle = g; n.fillRect(-100, 6, 200, 100); }
      n.restore();
      // le dessin en relief : une ombre douce en bas à droite, puis la forme claire
      n.save(); n.translate(0, -4); n.filter = `blur(${6 * S}px)`; n.translate(4, 10); n.fillStyle = r === 2 && c === 3 ? '#4a526038' : '#7f8aa63c'; n.beginPath(); trace[nom](n); n.fill('evenodd'); n.restore();
      n.save(); n.translate(0, -4); if (r === 2 && c === 3) { const g = n.createLinearGradient(0, -20, 0, 54); g.addColorStop(0, coul); g.addColorStop(.5, '#e3e3e7'); g.addColorStop(1, '#cfcfd4'); n.fillStyle = g; } else n.fillStyle = coul; n.beginPath(); trace[nom](n); n.fill('evenodd'); n.restore();
      if (past > 0 && claire) { n.globalAlpha = past * (r === 1 ? .5 : 1); n.translate(88, -90); n.fillStyle = '#f4f4f6'; n.beginPath(); n.arc(0, 0, 32, 0, 7); n.fill(); }
      n.restore();
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.drawImage(net, 0, 0); x.filter = `blur(${flou * S}px)`; x.drawImage(net, 0, 0); x.filter = 'none'; dessineSol(x, solI, 1004, 1022); if (past > 0) { x.filter = `blur(${net2 * S}px)`; x.drawImage(dev, 0, 0); x.filter = 'none'; }
  };
}
