import re
s=open('film.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
def bloc(deb,fin,b):
    global s
    i=s.index(deb); j=s.index(fin,i); s=s[:i]+b+s[j:]
r("calés image par image sur le reel de référence (21,7 s, 30 i/s).","calés image par image sur le reel de référence (21,7 s, 30 i/s).\n// Les mouvements des objets principaux viennent d'assets/mouv.json : position et rotation relevées sur chaque image de la référence.")
r("cam = new THREE.PerspectiveCamera(28, W / H, 1, 200), D = 9.6 / Math.tan(14 * PI / 180)","cam = new THREE.PerspectiveCamera(38, W / H, 1, 200), D = 9.6 / Math.tan(19 * PI / 180)")
r("  const logo = await img('logo.png');","""  const logo = await img('logo.png');
  const MV = await (await fetch(base + 'assets/mouv.json')).json();
  const mv = (n, t) => { const { a, v } = MV[n], f = lim(t * 30 - a, 0, v.length - 1), i = Math.min(v.length - 2, Math.floor(f)), u = f - i; return v[i].map((q, j) => mix(q, v[i + 1][j], u)); };
  const suit = (o, n, t, s = 1) => { const m = mv(n, t); o.position.set(m[0], m[1], m[2]); o.rotation.set(m[3], m[4], m[5]); o.scale.setScalar(s); return m; };
  const cle = (f, F, ...V) => { let i = 0; while (i < F.length - 2 && f > F[i + 1]) i++; const u = lim((f - F[i]) / (F[i + 1] - F[i])); return V.map(v => mix(v[i], v[i + 1], u)); }; // suite de positions clés, en images""")
r("const cle = new THREE.DirectionalLight","const soleil = new THREE.DirectionalLight"); s=s.replace("cle.position.set(-7, 14","soleil.position.set(-7, 14").replace("; cle.","; soleil.").replace("Object.assign(cle.","Object.assign(soleil.").replace("scene.add(cle)","scene.add(soleil)")
s=s.replace("plast(0xcc0a0b)","plast(0xc90a08, { roughness: .6, clearcoat: .12, envMapIntensity: .5 })")
# décor A : grandes touches
bloc("  const grille = x =>","  decor('blanc'","""  const grille = x => { radial(x, 270, 430, 760, [[0, '#eceded'], [.6, '#dcdee1'], [1, '#c3c7cd']]); x.filter = 'blur(3px)'; for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const p = -62 + a * 178, q = 168 + b * 190; rr2(x, p + 5, q + 15, 142, 142, 34, '#8f99a8bb'); rr2(x, p, q, 142, 142, 34, ['#e9ebef', '#dfe4ec', '#eef0f3', '#d5dde8'][(a + b * 3) % 4]); x.fillStyle = '#fafbfc'; x.save(); x.translate(p + 71, q + 71); if ((a + b) % 3 === 0) { x.beginPath(); x.arc(0, 0, 32, 0, 7); x.fill(); } else if ((a + b) % 3 === 1) { x.rotate(PI / 4); x.fillRect(-24, -24, 48, 48); } else { x.fillRect(-30, -21, 60, 42); } x.restore(); } x.filter = 'none'; };
""")
r("sol.position.set(0, SOL, 14)","sol.position.set(0, SOL, 23)"); r("g.addColorStop(.12, '#ddd')","g.addColorStop(.03, '#ddd')")
# A
r("new THREE.PlaneGeometry(4.4, 1.1)","new THREE.PlaneGeometry(6, 1.5)")
r("A.add(icA, croixG, nomBL, main);","nomBL.position.set(0, -4.75, .1); icA.add(nomBL); A.add(icA, croixG, main);")
# B : 6 lignes
r("for (let i = 0; i < 7; i++) rr2(telB.x, 26, 216 + i * 146, 568, 128, 28, '#1a1d2b')","for (let i = 0; i < 6; i++) rr2(telB.x, 26, 214 + i * 176, 568, 150, 28, '#1a1d2b')")
r("const chB = Array.from({ length: 22 }, (_, i) => { const e = etiq(i); B.add(e); return e; });","const chB = Array.from({ length: 24 }, (_, i) => { const e = etiq(i, 4.3); B.add(e); return e; });")
# C
bloc("  /* ---- plan C","  /* ---- plans D et I","""  /* ---- plan C : ses sons arrivent dans Stalak ---- */
  const ecranSon = (x, i) => { x.fillStyle = '#0a1c48'; x.fillRect(0, 0, 620, 1280); barre(x); x.save(); x.beginPath(); x.roundRect(40, 108, 92, 92, 22); x.clip(); x.drawImage(logo, 38, 106, 96, 96); x.restore(); const n = NOMS[i]; ecrit(x, n, 154, 176, n.length > 10 ? 82 : 102, 62);
    rr2(x, 28, 236, 564, 470, 34, COUL[i]); onde(x, 66, 470, 488, 300, 20, '#0b0c12', i + 1); rr2(x, 28, 736, 564, 230, 34, '#14306f'); onde(x, 60, 851, 500, 130, 38, '#8fd0ff', i * 2 + 1);
    rr2(x, 28, 996, 564, 180, 34, '#1f6fe6'); ecrit(x, 'In Stalak', 66, 1108, 112, 62); x.fillStyle = '#2fe07d'; x.beginPath(); x.arc(516, 1086, 44, 0, 7); x.fill(); x.strokeStyle = '#06210f'; x.lineWidth = 12; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(496, 1088); x.lineTo(511, 1104); x.lineTo(538, 1070); x.stroke(); };
  const carteS = i => G(bloc(4.6, 9.5, .16, .42, plast(0xffffff, { roughness: .5 }), .05), face(4.36, 9.26, .32, plat({ map: toile(620, 1280, x => ecranSon(x, i)) }), .085));
  const CC = G(), telC = tel(9.9), cartesC = [3, 1, 0, 2, 5].map(carteS); ecranSon(telC.x, 0); telC.t.needsUpdate = true; CC.add(telC, ...cartesC); monde.add(CC);

""")
r("iconeBL(2.7)), calI","iconeBL(3)), calI"); r("0x0b3fae, iconeST(2.9))","0x0b3fae, iconeST(3.2))")
bloc("  const feuillette","\n  /* ---- plan E","""  // les pages s'arrachent : positions clés relevées sur la référence (images après le départ)
  const feuillette = (c, t, t1, t2) => c.pages.forEach((p, i) => { const f = i > 1 ? 0 : (t - (i ? t2 : t1)) * 30, s = i ? -1 : 1, [x, y, z, q] = cle(Math.max(0, f), [0, 1, 3, 5, 7, 9, 12], [0, .35, 1.9, 2.9, 4, 5.4, 8], [0, .1, -.3, -1.3, -3, -5.4, -10], [0, .7, 1.8, 2.7, 3.4, 4, 5], [0, -.09, -.24, -.36, -.48, -.62, -.9]); pose(p, s * x, y, .12 + (2 - i) * .1 + z, 0, s * q * -.5, s * q); p.visible = f < 12; });
""")
# E
r("b.position.set(s * 3.45, -1.0, .2)","b.position.set(s * 3.9, -1.0, .2)"); r("bloc(7.9, 1.8, 1.8, .2, noir, .08)","bloc(9.3, 1.9, 1.8, .2, noir, .08)"); r("const icE = iconeBL(2.5)","const icE = iconeBL(2.67)")
r("bloc(6.4, .66, .24, .12, lame, .07)","bloc(7.3, .66, .24, .12, lame, .07)"); r("bloc(6.5, .8, .42, .1, plast(0xe3150f), .06)","bloc(7.4, .85, .42, .1, plast(0xd8100b, { clearcoat: .1 }), .06)"); r("const lame = plast(0xb9bbc4" if "const lame = plast(0xb9bbc4" in s else "lame = plast(0xb9bbc4","lame = plast(0x8f8d99")
r("bloc(6.7, 2.5, .22, .42, plast(0xffffff), .06), face(6.6, 2.4","bloc(8.0, 2.95, .22, .5, plast(0xffffff), .06), face(7.9, 2.85")
# F : prises et sons
r("const e = i % 3 === 2 ? carte(i, 5) : etiq(i, 4.6); F.add(e); return e;","const e = i % 2 ? etiq(i, 4.6) : carte(i, 5.6); F.add(e); return e;")
# G
i=s.index("  const GG = G(), telG"); 
s=s.replace("GG.add(telG, scan, scan2);","telG.add(scan, scan2); GG.add(telG);")
bloc("  const ecranG = u =>","\n  /* ---- plan H","""  const coche = (x, a, b, p) => { x.save(); x.translate(a, b); x.scale(p, p); x.fillStyle = '#2fe07d'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.strokeStyle = '#06210f'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-18, 2); x.lineTo(-5, 16); x.lineTo(19, -13); x.stroke(); x.restore(); };
  // v : hauteur du trait lumineux (0 en haut, 1 en bas). Sous lui les prises sont décalées, au-dessus elles sont calées sur le son.
  const ecranG = v => { const x = telG.x, yv = v * 1280; x.fillStyle = '#12141f'; x.fillRect(0, 0, 620, 1280); x.fillStyle = '#0a2560'; x.fillRect(0, 0, 620, yv); barre(x); ecrit(x, 'My takes', 44, 172, 112, 66); rr2(x, 26, 214, 568, 170, 28, yv > 300 ? '#1450b4' : '#1e2233'); onde(x, 48, 299, 524, 120, 32, yv > 300 ? '#bfe4ff' : '#8a90a8', 3);
    const dec = [64, -74, 104]; for (let j = 0; j < 3; j++) { const y = 420 + j * 272, a = rebond(lim((yv - y - 60) / 190)), dx = mix(dec[j], 0, a); rr2(x, 26, y, 568, 246, 28, a > 0 ? '#1450b4' : '#1e2233'); x.save(); x.beginPath(); x.roundRect(26, y, 568, 246, 28); x.clip(); for (let i = 0; i < 4; i++) { const im = vig[(j * 3 + i % 3) % 10], q = 40 + dx + i * 136; x.drawImage(im, 20, 200, 500, 640, q, y + 16, 130, 166); } onde(x, 40 + dx, y + 214, 540, 44, 32, ['#ef4a78', '#f4e92b', '#38e08a'][j], 3); x.restore(); if (a > 0) coche(x, 548, y + 48, .7 * a); } telG.t.needsUpdate = true; };
  // le montage : les morceaux des trois prises tombent un par un, séparés par des coupes
  const ecranCut = f => { const x = telG.x; x.fillStyle = '#071a45'; x.fillRect(0, 0, 620, 1280); barre(x); ecrit(x, 'The cut', 44, 172, 112, 66); for (let j = 0; j < 3; j++) { const y = 214 + j * 344, d = f - [5, 9, 13][j]; rr2(x, 26, y, 568, 320, 30, d > 0 ? '#1450b4' : '#0c2355'); for (let i = 0; i < 4; i++) { const p = rebond(lim((d - i * .8) / 3)), c = (i * 2 + j) % 3, q = 44 + i * 135; if (p <= 0) { rr2(x, q, y + 20, 122, 216, 14, '#0f2c68'); continue; } const im = vig[(c * 3 + (i + j) % 3) % 10]; x.save(); x.translate(q + 61, y + 128); x.scale(p, p); x.beginPath(); x.roundRect(-61, -108, 122, 216, 14); x.clip(); x.drawImage(im, 60, 130, 420, 744, -61, -108, 122, 216); x.fillStyle = ['#ef4a78', '#f4e92b', '#38e08a'][c]; x.fillRect(-61, 92, 122, 16); x.restore(); } onde(x, 44, y + 276, 530, 50, 34, d > 0 ? '#bfe4ff' : '#2a4a8c', j + 3); } const p = rebond(lim((f - 17) / 5)); if (p > 0) coche(x, 540, 150, p); telG.t.needsUpdate = true; };
""")
# H lettres hautes
r("size: 3.05, depth: .95","size: 5.6, depth: 1.1"); r("HH.ech = Math.min(1, 7.7 / tot)","HH.ech = Math.min(1, 8.3 / tot)")
# éclats : l'icône fendue d'abord
# titres
bloc("  const TITRES =","\n  const TG","""  const im = n => n / 30 - .0005, TITRES = [[0, ['DON’T DELETE', 'BANDLAB.'], 0], [C.nonYet, ['NOT YET.'], 0], [C.B, ['First,'], 1], [im(98), ['get your', 'SONGS out.'], 1], [im(127), ['EVERY', 'SINGLE ONE.'], 1], [C.C, ['Then'], 0], [im(176), ['BRING THEM', 'to STALAK.'], 0], [im(214), ['ALL OF THEM.'], 0], [C.D, ['Because'], 1], [im(242), ['JANUARY 22.'], 1], [C.E, ['the STUDIO'], 1], [im(297), ['goes behind a', 'MEMBERSHIP.'], 1], [C.F, ['Now FILM'], 1], [im(368), ['your TAKES.'], 1], [C.G, ['We SYNC them.'], 1], [C.G2, ['We CUT them.'], 1], [C.H, ['SNIPPETS?'], 1], [C.I, ['By JANUARY 21.'], 1], [C.J, ['Okay.'], 0], [im(555), ['NOW'], 0], [im(578), ['NOW you can', 'DELETE it.'], 0], [C.K, ['NOW you can', 'DELETE it.'], 1]];""")
# mise en scène
bloc("  const tous = [","  function passe()","""  let solY = SOL; const tous = [A, B, CC, calD, E, F, GG, HH, I, K], fond = (n, y, sh = .5, z = 0, x = 0, ow = 9) => { const m = murs[n]; mur.material.map = m.t; sol.material.color.copy(m.sol); sol.material.alphaMap = degSol; sol.material.opacity = m.opSol; solY = y; sol.position.y = y; ombre.position.set(x, y + .02, z); ombre.scale.set(ow, 5, 1); ombre.material.opacity = sh; const q = 1.06 + .012 * z; mur.scale.set(27 * q, 48 * q, 1); mur.position.x = x * .5; }, montre = g => tous.forEach(o => o.visible = o === g);
  cam.position.set(0, 0, D); cam.lookAt(0, 0, 0);
  const V = new THREE.Vector3(), pt = (X0, Y0, s) => [(X0 - 540) / 100 / s, (960 - Y0) / 100 / s, D * (1 - 1 / s)]; // un point de l'écran vu grossi s fois

  async function place(t) {
    const f = t * 30; rayons.material.opacity = 0;
    if (t < C.B || (t >= C.J && t < C.K)) { // A et J
      const j = t >= C.J; montre(A); const m = suit(icA, j ? 'icJ' : 'icA', t); fond('blanc', -7.6, .4, m[2], m[0]); mur.position.x = m[4] * -4 - .8; A.updateMatrixWorld(true);
      const lie = (x, y, z) => icA.localToWorld(V.set(x, y, z)); croixG.rotation.order = 'ZXY';
      if (!j && f >= 54) { const [X0, Y0, s, rx, rz] = cle(f, [54, 55, 57, 59, 61, 63, 65, 67, 69, 71], [830, 803, 770, 759, 668, 605, 540, 472, 380, 260], [715, 652, 592, 578, 629, 800, 1040, 1445, 1990, 2700], [1.12, 1.14, 1.3, 1.47, 1.55, 1.8, 2.1, 2.7, 3.2, 3.6], [-.1, 0, .45, 1.1, 1.5, 1.52, 1.4, 1.15, .9, .7], [0, 0, .12, .22, -.1, -.6, -1.12, -1.4, -1.55, -1.6]), p = pt(X0, Y0, s); pose(croixG, ...p, rx, 0, rz); croixG.visible = f < 71; }
      else { const e = j ? k(f, 547.4, 551) : 1, q = 1 - out(e); lie(3.55 + q * 2, 3.8 + q * 5, .55 + q * 7); croixG.position.copy(V); croixG.rotation.set(icA.rotation.x, icA.rotation.y, icA.rotation.z + q * 2.4); croixG.scale.setScalar(1); croixG.visible = !j || e > 0; }
      const [hx, hy] = j ? cle(f, [564, 566, 568, 570, 572, 575, 578, 581, 583, 585], [5, 1.95, .85, .45, .3, .32, .2, .3, .22, .1], [-5, -1.5, -.45, 0, .15, -.1, .15, -.05, .1, .25]) : cle(f, [-1, 0, 3, 6, 9, 12, 16, 20, 26, 32, 38, 44, 50, 53, 54.2, 56], [1.2, 1.1, 1.2, 1, .75, .42, .4, .36, .3, .38, .22, .3, .22, .28, 1.4, 6], [-2, -1.8, -1.45, -1, -.6, -.32, -.05, .2, -.05, .25, .1, .4, .1, -.05, -.6, -3]);
      lie(3.55, 3.8, 1.6); const ap = Math.max(0, .25 - Math.hypot(hx - .2, hy - .25)) * 2; pose(main, V.x + hx, V.y + hy, V.z - ap, .15, -.38, .44, .56); main.visible = j ? f > 564 : f < 56;
    } else if (t < C.C) { // B
      montre(B); const m = suit(telB, 'telB', t); suit(icB, 'icB', t); fond('sombre', -8, .4, m[2], m[0]); B.updateMatrixWorld(true);
      const def = f > 126 ? (f - 126) * .2 : 0, o = icB.localToWorld(new THREE.Vector3(0, -.2, .6));
      chB.forEach((e, i) => { const pose0 = i < 6 ? [90, 99, 106, 111, 116, 121][i] : 126 + (i - 5) * 2.4, a = k(f, pose0 - (i < 6 ? 12 + i : 15), pose0), rang = Math.min(5, i < 6 ? i : 99), lig = f < pose0 ? (i < 6 ? i : Math.min(5, i - (pose0 - 126) * .2)) : (i < 6 ? i - def : Math.min(5, i - (pose0 - 126) * .2) - (f - pose0) * .2); e.visible = a > 0;
        telB.localToWorld(V.set(0, 2.72 - lig * 1.36, .42)); if (a >= 1) { e.position.copy(V); e.rotation.copy(telB.rotation); e.scale.setScalar(1); if (lig < -.35) e.visible = false; return; }
        const v = io(a), u = 1 - v, cx = o.x + (rnd(i) - .75) * 4.5, cy = o.y - .5 - rnd(i + 7) * 6 + (i % 4 === 3 ? 4 : 0), cz = 2 + rnd(i + 4) * 4; // courbe : sort de l'icône, tourne à gauche, se pose
        pose(e, u * u * o.x + 2 * u * v * cx + v * v * V.x, u * u * o.y + 2 * u * v * cy + v * v * V.y, u * u * o.z + 2 * u * v * cz + v * v * (V.z + .3), 0, telB.rotation.y * v, cle(a, [0, .3, .6, .85, 1], [.95, .5 - rnd(i) * .9, -.28 + rnd(i + 2) * .3, .1, m[5]])[0], cle(a, [0, .25, .6, 1], [.22, .5, .95, 1])[0]); });
    } else if (t < C.D) { // C
      montre(CC); const m = suit(telC, 'telC', t); telC.position.x -= f > 210.5 ? (f - 210.5) ** 1.6 * .9 : 0; telC.visible = f < 218; fond('gris', -8.6, .5, m[2], 0);
      const FAN = [[-4.7, -1.9, .42, -.5], [-2.35, -.74, .17, -.25], [0, 0, 0, 0], [2.36, -.5, -.29, .3], [4.76, -1.5, -.52, .6]], cx = -.24, cy = -1.36, S = .87;
      cartesC.forEach((c, i) => { const [x, y, z, q] = [FAN[i][0], FAN[i][1], FAN[i][3], FAN[i][2]];
        if (i === 2) { c.visible = f >= 176.6; if (f < 213) { suit(c, 'carC', t); return; } const e = io(k(f, 212.6, 216.8)), a = mv('carC', 7.1); pose(c, mix(a[0], cx, e), mix(a[1], cy, e), mix(a[2], 0, e), a[3] * (1 - e) - .03, a[4] * (1 - e), a[5] * (1 - e), mix(1, S, e)); return; }
        const [d0, d1, f1] = [[221.5, 221.5, 227], 0 || [212.5, 212.5, 219.5], 0, [216.4, 217.3, 223], [224.4, 225.4, 231.3]][i], e = out(k(f, d0 === d1 ? d0 : d1, f1)); c.visible = f >= d0; const x0 = i === 0 ? -2.35 : i === 1 ? .3 : 0, y0 = i === 0 ? -.74 : 0, q0 = i === 0 ? .17 : i === 1 ? -.05 : 0; pose(c, cx + mix(x0, x, e), cy + mix(y0, y, e), z, -.03, 0, mix(q0, q, e), S * (i > 2 ? mix(1.04, 1, k(f, d0, d1)) : 1)); });
    } else if (t < C.E) { // D
      montre(calD); const m = suit(calD, 'calD', t); fond('rouge', -7.1, .5, m[2], m[0]); feuillette(calD, t, 239.6 / 30, 247.8 / 30); pose(calD.ic, 3.55, -3.65, 1.15, 0, -.1, .1);
    } else if (t < C.F) { // E
      montre(E); const m = mv('icE', t), s = .935; E.rotation.set(m[3], m[4], m[5]); E.scale.setScalar(s); V.set(0, 5.2 * s, 1.75 * s).applyEuler(E.rotation); E.position.set(m[0] - V.x, m[1] - V.y, m[2] - V.z); fond('rideau', -8.6, .5, m[2], m[0]); pose(telE, 0, -1.4, 0, 0, 0, 0, 1.02);
      const d = k(f, 297, 313) ** 1.6; rid.position.y = mix(4.4, -6.3, d); rid.children.forEach(q => q.visible = rid.position.y + q.position.y < 4.4); const p = k(f, 319.6, 323.6); pancarte.visible = p > 0; pose(pancarte, 0, -1.55, mix(8, 1.35, out(p)), 0, 0, mix(.12, -.1, io(k(f, 320.5, 325))));
    } else if (t < C.G) { // F
      montre(F); const m = suit(icF, 'icF', t); fond('bleu', -7.6, .5, m[2], m[0]); const tr = out(k(f, 376, 390)); icF.rotation.y += tr * PI * 2; rayons.material.opacity = .4 * Math.sin(k(f, 376, 392) * PI); rayons.rotation.z = t * .3; rayons.position.y = m[1];
      volF.forEach((e, i) => { const T = 27, v = lim((f - 345 + 22 - i * 3.1) / T); e.visible = v > 0 && v < 1; const R = 10.5 * (1 - v) ** 1.25, th = -3.3 + ((i * .618) % 1) * 3.75 + v * 2.5; pose(e, m[0] + Math.cos(th) * R, m[1] + Math.sin(th) * R, 1.3 + (1 - v) * 4.5, 0, 0, th, mix(.1, 1.12, (1 - v) ** .6)); });
    } else if (t < C.H) { // G
      montre(GG); const ap = t >= C.G2 - .0002; const m = suit(telG, ap ? 'telG2' : 'telG', t); fond(ap ? 'bleu' : 'nuit', -7.4, .5, m[2], m[0]); telG.children[2].visible = false; const v = k(f, 401.5, 420); if (ap) ecranCut(f - 426); else ecranG(v);
      scan.visible = scan2.visible = !ap && v > 0 && v < 1; scan.position.set(0, 5.05 - 10.1 * v, .5); scan2.position.set(0, scan.position.y + .35, .42);
    } else if (t < C.I) { // H
      montre(HH); const ap = f >= 474, m = suit(telH[2], 'telH', t); fond(f >= 475.5 ? 'bleu' : 'nuit', m[1] - 5.8, .5, m[2], 0); const u = t - C.H, cli = (f >= 469 && f < 474) ? (Math.floor((f - 469) / 2) % 2) * .75 : 0;
      await joue(telH[2], u, 0, cli); telH[0].visible = telH[1].visible = ap; if (ap) { await joue(telH[0], u, 7); await joue(telH[1], u, 0); }
      const e = out(k(f, 473.6, 480)); for (const s of [-1, 1]) pose(telH[s < 0 ? 0 : 1], s * 5.15 * e + (s < 0 ? .3 : .1) * e, m[1] + .35, m[2] - 1.6, m[3], 0, -s * .085 * e, 1.05);
      lettres.forEach((q, i) => { q.visible = ap; const a = k(f, 473.6 + i * .6, 478 + i * 1.05), b = a >= 1 ? Math.sin(k(f, 478 + i * 1.05, 481 + i * 1.05) * PI) * .12 : 0; pose(q, q.px * HH.ech * mix(1.3, 1, a) * .92, mix(11, Y(1585) * .92, a ** 1.7) + b, 2.3 + (1 - a) * 2, (1 - a) * .5, (1 - a) * .7, (1 - a) * [.5, -.35, -.3, -.45][i], HH.ech * .92); });
    } else if (t < C.J) { // I
      montre(I); const m = suit(calI, 'calI', t); fond('bleu', -8, .5, m[2], m[0]); const u = t - C.I, e = k(m[2], -5.9, -.8); await joue(telI[0], u + .3, 1); await joue(telI[1], u + .3, 6); pose(telI[0], mix(-3.5, -4.9, e), -1.35, mix(-7.5, -6, e), m[3], 0, .05); pose(telI[1], mix(4.7, 5.35, e), -1.55, mix(-7.5, -6, e), m[3], 0, -.11); feuillette(calI, t, 499 / 30, 505.6 / 30); pose(calI.ic, 3.55, -4.25, 1.2, 0, -.12, -.18);
    } else { // K
      montre(K); const m = suit(icK, 'icK', t), u = Math.max(0, t - C.K - .025), yc = Y(1062); fond('bleu', -8.2, .5, 0, 0); icK.rotation.y = f < 592 ? m[4] + (592 - f) * .42 : m[4]; icK.scale.setScalar(cle(f, [586, 588, 590, 593, 598], [.3, .62, .82, .96, 1])[0]); icK.visible = f >= 586.6; const p = cle(f, [593.5, 596, 598.5, 601], [0, .35, .85, 1])[0]; await joue(telK[0], t - C.K, 1); await joue(telK[1], t - C.K, 3); telK.forEach((T, i) => { const s = i ? 1 : -1; T.visible = f > 593.5; pose(T, (s < 0 ? -4.1 : 4.25) * p, m[1] - .1, -3, 0, 0, -s * .15 * p, .94); });
      rayons.material.opacity = .5 * (1 - k(u, .1, .5)); rayons.rotation.z = u * .4; rayons.position.y = m[1];
      eclats.forEach(q => { const n = q.n, [x, y] = q.c, L = Math.hypot(x, y) + .3, v = 1 - Math.exp(-u * 8.5), F2 = (4.5 + rnd(n) * 8), dx = x / L * F2 + (rnd(n + 50) - .5) * 5, dy = y / L * F2 * .9 + (rnd(n + 90) - .42) * 5; const zz = 1 + rnd(n + 20) * 10, h = k(u, .12, .5); pose(q, -.9 * (1 - v) + x * 1.03 + dx * v, yc + y * 1.03 + dy * v - h * 1.6 - Math.max(0, u - .5) * .22, zz * v + 1.2, v * (rnd(n + 1) - .5) * 9 + u * .5 * (rnd(n) - .5), v * (rnd(n + 2) - .5) * 9 + u * .4, v * (rnd(n + 3) - .5) * 6, mix(1, .45 + rnd(n + 9) * .6, v)); const px = 540 + q.position.x * 100 * D / (D - q.position.z), py = 960 - q.position.y * 100 * D / (D - q.position.z); q.visible = u < .2 || !(px > 110 && px < 970 && py > 190 && py < 1610); });
    }
  }
""")
r("nomBL.visible = false; monde.scale.y = -1; monde.position.y = 2 * SOL;","nomBL.visible = false; monde.scale.y = -1; monde.position.y = 2 * solY;")
bloc("  const VITE =","\n  const fin","  const VITE = [[0, .55], [1.7, 2.4], [2.7, 5.43], [5.433, 5.8], [5.88, 6.2], [7, 7.833], [7.9, 8.7], [9.433, 9.8], [9.88, 10.9], [11.5, 13.333], [13.35, 14.6], [15.7, 16.2], [16.53, 17.25], [17.933, 18.5], [18.8, 19.1], [19.4, 20.2]];")
r("if (t >= 6.0 && t < 6.2) { fx.fillStyle = `rgba(255,255,255,${.75 * (1 - k(t, 6.0, 6.2)) ** 1.5})`","if (t >= 5.86 && t < 6.03) { fx.fillStyle = `rgba(255,255,255,${.4 * (1 - k(t, 5.86, 6.03)) ** 1.5})`")
r("fx.fillStyle = `rgba(255,255,255,${.55 * (1 - k(t, C.K, C.K + .12))})`","fx.fillStyle = `rgba(255,255,255,${.12 * (1 - k(t, C.K, C.K + .12))})`")
s=s.replace("t >= 20.1) { const u = out(k(t, 20.1, 20.28))","t >= 19.95) { const u = out(k(t, 19.95, 20.1))")
open('film.js','w').write(s)
