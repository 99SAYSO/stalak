P='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- a) logo : dessin blanc plus grand et gris clair, rouge plus clair, chanfrein et liseré
r("const iconeBL = (s = 6.8) => { const g = G(bloc(s, s, s * .17, s * .215, plast(0xc80705, { roughness: .8, clearcoat: 0, specularIntensity: .12, envMapIntensity: .3 }), s * .02)), e =",
  "const RBL = 0xd71e0c, iconeBL = (s = 6.8) => { const bis = s * .02, lis = forme(s - bis * 2, s - bis * 2, s * .215 - bis); lis.holes.push(new THREE.Path(forme(s - bis * 2 - .05, s - bis * 2 - .05, s * .215 - bis - .025).getPoints(14))); const li = new THREE.Mesh(new THREE.ShapeGeometry(lis, 14), plat({ color: 0xff7564 })); li.position.z = s * .085 + .006; const g = G(bloc(s, s, s * .17, s * .215, [plast(RBL, { roughness: .8, clearcoat: 0, specularIntensity: .12, envMapIntensity: .3 }), plast(0xe23a2c, { roughness: .35, envMapIntensity: 1.6 })], bis), li), e =")
r("const q = s * .5 / 24; e.scale(q, -q, q);","const q = s * .555 / 24; e.scale(q, -q, q);")
r("const m = new THREE.Mesh(e, plast(0xf6f3f0, { roughness: .45 })); m.position.z = s * .085;","const m = new THREE.Mesh(e, plast(0xdedcde, { roughness: .7, clearcoat: 0, specularIntensity: .2 })); m.position.z = s * .085;")
r("x.fillStyle = '#d8140f'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#f6f3f0'; x.translate(256, 256); x.scale(512 / 24, 512 / 24);","x.fillStyle = '#d71e0c'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#dedcde'; x.translate(228, 228); x.scale(568 / 24, 568 / 24);")
# --- c) croix : bras plus longs et plus épais
r("new THREE.CylinderGeometry(1.36, 1.36, .8, 48)","new THREE.CylinderGeometry(1.44, 1.44, .8, 64)"); r("new THREE.CylinderGeometry(1.13, 1.13, .1, 48)","new THREE.CylinderGeometry(1.21, 1.21, .1, 64)")
r("const b = bloc(1.36, .33, .16, .1, plast(0xffffff), .03);","const b = bloc(1.6, .43, .16, .12, plast(0xffffff), .03);")
# --- b) main : une tranche sombre derrière, posée à l'écran sur le relevé
r("m.castShadow = true; const q = G(m); m.position.set(0, -3.7, 0);","m.castShadow = true; const dos = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .24, bevelThickness: .1, bevelSegments: 4, curveSegments: 20 }), plast(0x4a4b50, { roughness: .6, clearcoat: 0 })), q = G(m, dos); m.position.set(0, -3.7, 0); dos.position.set(0, -3.7, -.78);")
i=s.index("      const [hx, hy] = j ? cle(f, [564,"); j=s.index("main.visible = j ? f > 564 : f < 56;")+len("main.visible = j ? f > 564 : f < 56;")
s=s[:i]+"      { const o = VOL.main[+j], [px, py] = traj(o, f); lie(3.55, 3.8, 1.6); const z = V.z, e = D / (D - z); pose(main, (px * 1.5 - 540) / 100 / e, (960 - py * 1.5) / 100 / e - .13, z, .15, -.38, .44, .6); main.visible = f >= o.a && f < o.a + o.v.length; }"+s[j:]
# --- e) mur d'icônes redessiné aux mesures de l'original, il suit le relevé (agrandissement et décalage)
i=s.index("  const grille = x =>"); j=s.index("  decor('blanc', grille")
s=s[:i]+'''  // mur d'icônes flou des plans A et J, dessiné en pixels de l'original (720 x 1280, marge de 72 et 128)
  const grille = x => {
    x.scale(1.25, 1.25); x.translate(72, 128); const v = x.createLinearGradient(0, 0, 0, 960); v.addColorStop(0, '#d5d4d7'); v.addColorStop(.45, '#d3d3d7'); v.addColorStop(1, '#ced0d6'); x.fillStyle = v; x.fillRect(-72, -128, 864, 1536);
    const forme2 = { coeur: 'M0 46C-20 27-52 8-52-20-52-42-36-52-24-52-12-52-4-46 0-36 4-46 12-52 24-52 36-52 52-42 52-20 52 8 20 27 0 46Z', disque: 'M-52 0A52 52 0 1 1 52 0 52 52 0 1 1-52 0Z', losange: 'M-8-50Q0-58 8-50L50-8Q58 0 50 8L8 50Q0 58-8 50L-50 8Q-58 0-50-8Z' };
    const icone = (a, b, c1, c2, nom, tr, cote, badge = true) => { x.filter = 'blur(6px)'; rr2(x, a + 3, b + 8, 196, 198 + cote * .4, 46, '#a9adb888'); x.filter = 'blur(5px)'; rr2(x, a, b, 196, 200, 46, tr); const g = x.createLinearGradient(0, b, 0, b + 200); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.roundRect(a, b, 196, 200 - cote, 46); x.fill(); x.fillStyle = '#eceef0'; x.save(); x.translate(a + 98, b + 98); x.filter = 'blur(4px)'; x.shadowColor = '#8b93a266'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.fill(new Path2D(forme2[nom])); x.restore();
      if (badge) { x.filter = 'blur(3px)'; x.beginPath(); x.arc(a + 176, b + 8, 30, 0, 7); x.fillStyle = '#e4e5e8'; x.fill(); x.beginPath(); x.arc(a + 176, b + 8, 23, 0, 7); x.fillStyle = '#26272c'; x.fill(); x.save(); x.translate(a + 176, b + 8); for (const s of [1, -1]) { x.save(); x.rotate(s * PI / 4); rr2(x, -21, -9, 42, 18, 6, '#eeeff1'); x.restore(); } x.restore(); } };
    icone(24, 212, '#edeef1', '#e7e8ec', 'coeur', '#b4b7c0', 5, false); icone(282, 212, '#e6e7ec', '#dfe0e5', 'coeur', '#acb0ba', 5); icone(538, 212, '#d7dbe3', '#cfd5e0', 'disque', '#8f98ab', 9);
    icone(20, 492, '#e2e3e8', '#dcdde2', 'disque', '#a9aeb9', 6, false); icone(280, 492, '#dfe1e6', '#d9dce2', 'losange', '#a9aeb9', 6); icone(538, 490, '#dddee3', '#d7dbdf', 'coeur', '#a9aeb9', 6);
    icone(20, 772, '#d9dce2', '#d1d5dd', 'losange', '#9aa1b0', 20, false); icone(280, 772, '#d9dce2', '#d1d5dd', 'coeur', '#9aa1b0', 20); icone(538, 770, '#dcdcdf', '#cfd3da', 'losange', '#5c6573', 58);
    // l'ombre portée sur la dernière icône, puis le sol avec ses ombres et ses reflets
    x.filter = 'blur(6px)'; x.save(); x.beginPath(); x.roundRect(538, 770, 196, 200, 46); x.clip(); x.fillStyle = '#5c6573'; x.beginPath(); x.moveTo(530, 915); x.quadraticCurveTo(640, 925, 740, 885); x.lineTo(740, 1000); x.lineTo(530, 1000); x.fill(); x.restore(); { x.save(); x.translate(636, 868); x.filter = 'blur(4px)'; x.fillStyle = '#e9eaed'; x.fill(new Path2D(forme2.losange)); x.restore(); }
    x.filter = 'blur(5px)'; const h = x.createLinearGradient(0, 968, 0, 1280); h.addColorStop(0, '#d9dbe0'); h.addColorStop(.12, '#dedfe4'); h.addColorStop(1, '#e3e3e6'); x.fillStyle = h; x.fillRect(-90, 970, 900, 460);
    x.filter = 'blur(9px)'; x.fillStyle = '#a4a7ae'; x.beginPath(); x.moveTo(160, 1090); x.quadraticCurveTo(235, 1020, 330, 975); x.lineTo(474, 975); x.lineTo(474, 1090); x.fill(); x.fillStyle = '#b6bac1'; x.fillRect(470, 985, 80, 104); x.fillStyle = '#a0a3ab'; x.beginPath(); x.moveTo(544, 972); x.lineTo(800, 972); x.lineTo(800, 1040); x.quadraticCurveTo(700, 1068, 640, 1052); x.quadraticCurveTo(570, 1040, 544, 1016); x.fill();
    x.filter = 'blur(7px)'; for (const [a, b, q, c] of [[115, 1076, 46, '#e6e7ea'], [640, 1086, 38, '#dcdee2'], [334, 1078, 7, '#dfe0e4'], [415, 1078, 7, '#dfe0e4']]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); } x.filter = 'none';
  };
'''+s[j:]
r("decor = (nom, f, sol, opSol) => { murs[nom] = { t: toile(540, 960, f), sol: new THREE.Color(sol), opSol }; };","decor = (nom, f, sol, opSol, g = 1) => { murs[nom] = { t: toile(540 * g, 960 * g, f), sol: new THREE.Color(sol), opSol }; };")
r("decor('blanc', grille, '#e6e8eb', .9);","decor('blanc', grille, '#e6e8eb', 0, 2);")
r(" mur.position.x = m[4] * -4 - .8; A.updateMatrixWorld(true);"," { const [F, dx, dy, ds] = VOL.mur[+j], [a, b, e] = cle(f, F, dx, dy, ds), u = 57.88 / D * .015; mur.scale.set(864 * u * e, 1536 * u * e, 1); mur.position.x = (240 + a + 120 * e - 360) * u; mur.position.y = -(386 + b + 254 * e - 640) * u; } A.updateMatrixWorld(true);")
r("mur.position.x = x * .5; }, montre","mur.position.set(x * .5, 0, -30); }, montre")
r("fond('blanc', -7.6, .4, m[2]","fond('blanc', -7.6, 0, m[2]")
# pas de reflet au sol dans les plans A et J (comme l'original)
r("nomBL.visible = false; monde.scale.y = -1;","if (A.visible) { r.clearDepth(); r.render(scene, cam); return; } nomBL.visible = false; monde.scale.y = -1;")
open(P,'w').write(s)
