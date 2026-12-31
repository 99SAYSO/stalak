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

export function creerMur(S = 1.25) {
  const W = 864 * S, H = 1536 * S, net = toile(W, H), n = net.getContext('2d'), sol = toile(W, H), dev = toile(W, H), d = dev.getContext('2d');
  const repere = x => x.setTransform(S, 0, 0, S, MARGE[0] * S, MARGE[1] * S);
  { // le sol ne bouge pas : dessiné une fois, avec l'ombre du logo et les reflets des icônes
    const x = sol.getContext('2d'); repere(x); const flou = v => { x.filter = v ? `blur(${v * S}px)` : 'none'; }, forme = (c, v, f) => { flou(v); x.fillStyle = c; x.beginPath(); f(x); x.fill(); };
    const g = x.createLinearGradient(0, 965, 0, 1240); [[0, '#d8d9de'], [.07, '#dadbe0'], [.17, '#dedfe4'], [.67, '#e1e2e6'], [1, '#e3e2e5']].forEach(([p, c]) => g.addColorStop(p, c)); forme(g, 0, p => p.rect(-120, 940, 960, 600));
    const droite = p => { p.lineTo(860, 940); p.lineTo(860, 990); p.bezierCurveTo(800, 1025, 730, 1050, 690, 1070); p.bezierCurveTo(660, 1086, 630, 1093, 590, 1093); };
    x.save();
    forme('#c5c8cd', 9, p => { p.moveTo(205, 1078); p.bezierCurveTo(222, 1045, 262, 1014, 335, 984); p.lineTo(335, 940); droite(p); p.lineTo(400, 1080); p.closePath(); }); // pénombre
    forme('#bcc0c5', 4.8, p => { p.moveTo(164, 1093); p.lineTo(166, 1074); p.bezierCurveTo(200, 1056, 300, 1052, 380, 1040); p.bezierCurveTo(440, 1030, 476, 1010, 476, 985); p.lineTo(476, 940); droite(p); p.closePath(); });
    forme('#a4a7aecc', 10, p => p.ellipse(414, 970, 60, 70, 0, 0, 7)); forme('#a4a7ae99', 5, p => p.ellipse(420, 973, 52, 68, 0, 0, 7));
    const d = x.createLinearGradient(0, 970, 0, 1070); [[0, '#9c9fa6'], [.4, '#9ea2a8'], [.68, '#adb1b8'], [1, '#bac0c5']].forEach(([p, c]) => d.addColorStop(p, c)); forme(d, 7, p => p.ellipse(638, 992, 99, 78, 0, 0, 7));
    const e = x.createLinearGradient(0, 1046, 0, 1126); [[0, '#fff0'], [.35, '#ffffff48'], [.62, '#ffffff48'], [1, '#fff0']].forEach(([p, c]) => e.addColorStop(p, c)); forme(e, 4, p => { p.rect(326, 1046, 17, 80); p.rect(411, 1046, 16, 80); });
    forme('#ffffff18', 4, p => { p.rect(282, 1058, 44, 34); p.rect(343, 1058, 68, 34); });
    forme('#e6e7eab8', 5, p => p.arc(113, 1078, 48, 0, 7));
    x.save(); x.translate(640, 1085); x.scale(.95, .95); forme('#f1f2f550', 5.5, trace.losange); x.restore();
    x.restore(); flou(0); x.globalCompositeOperation = 'destination-out'; const h = x.createLinearGradient(0, 955, 0, 982); h.addColorStop(0, '#000'); h.addColorStop(.35, '#000c'); h.addColorStop(1, '#0000'); x.fillStyle = h; x.fillRect(-120, -200, 960, 1182); x.globalCompositeOperation = 'source-over';
  }
  // la petite croix du mode « supprimer », sur chaque icône : un peu plus proche de la caméra, donc plus nette et légèrement décalée
  const petiteCroix = (cx, cy, a, past, dx) => { const u = 88 * Math.cos(a) + 90 * Math.sin(a), v = 88 * Math.sin(a) - 90 * Math.cos(a), rond = (r, c) => { d.fillStyle = c; d.beginPath(); d.arc(0, 0, r, 0, 7); d.fill(); }; d.save(); d.globalAlpha = past; d.translate(cx + u + dx - 7.3 + .022 * (cx + 88 - 360), cy + v - 4 + .005 * (cy - 312)); d.scale(.95, .95); rond(32, '#dedee1'); rond(21.5, '#101115');
    d.fillStyle = '#e8e8eb'; for (const s of [1, -1]) { d.save(); d.rotate(a + s * PI / 4); d.beginPath(); d.roundRect(-21, -9.5, 42, 19, 6); d.fill(); d.restore(); } d.restore(); };
  // image du mur à l'instant t ; past : force des petites croix (0 à 1) ; flou : en pixels de l'original
  return (x, t, { past = 1, flou = 4, net2 = 2.5, dx = 0 } = {}) => { // net2 : flou des petites croix, plus proches de la caméra ; dx : leur glissement devant les icônes
    d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, W, H); repere(d);
    n.setTransform(1, 0, 0, 1, 0, 0); const m = n.createLinearGradient(0, 0, 0, H); [[0, '#d5d5d8'], [.3, '#d4d5d8'], [.42, '#d2d3d6'], [.48, '#cfd0d5'], [1, '#d2d3d8']].forEach(([p, c]) => m.addColorStop(p, c)); n.fillStyle = m; n.fillRect(0, 0, W, H); repere(n);
    // bandes d'ombre au bas du mur, à gauche et à droite des icônes
    n.filter = `blur(${5 * S}px)`; n.fillStyle = '#d8d7dc'; n.fillRect(-80, 810, 120, 160); n.fillStyle = '#bcbdc2'; n.beginPath(); n.moveTo(-90, 902); n.lineTo(40, 884); n.lineTo(40, 906); n.lineTo(-90, 920); n.fill(); n.fillStyle = '#c3c4c9'; n.beginPath(); n.moveTo(-90, 952); n.lineTo(40, 932); n.lineTo(40, 950); n.lineTo(-90, 972); n.fill(); n.fillStyle = '#b8bcc1'; n.fillRect(728, 884, 100, 120); n.fillStyle = '#c4c8cb'; n.fillRect(728, 914, 100, 17); n.filter = 'none';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const I = ICO[r + ',' + c]; const cx = COLS[c], cy = RANGS[r], a = 2.55 * PI / 180 * Math.sin(21 * t + 1.13 + 2.1 * (c - 1 + r)), claire = (r === 0 && c < 2) || (r === 1 && c === 1);
      if (past > 0 && !claire && (I || c === 0)) petiteCroix(cx, cy, a, past, dx); if (!I) continue; const [C, nom, coul, tranche] = I, ox = (360 - cx) * .016, oy = (640 - cy) * .0165;
      n.save(); n.translate(cx, cy); n.rotate(a);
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
    x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.drawImage(net, 0, 0); x.filter = `blur(${flou * S}px)`; x.drawImage(net, 0, 0); x.filter = 'none'; x.drawImage(sol, 0, 0); if (past > 0) { x.filter = `blur(${net2 * S}px)`; x.drawImage(dev, 0, 0); x.filter = 'none'; }
  };
}
