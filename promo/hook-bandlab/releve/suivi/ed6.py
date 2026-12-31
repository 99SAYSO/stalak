p='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# suivi : c'est la face avant qui suit le relevé
r("const suit = (o, n, t, s = 1) => { const m = mv(n, t); o.position.set(m[0], m[1], m[2]); o.rotation.set(m[3], m[4], m[5]); o.scale.setScalar(s); return m; };",
  "const av = new THREE.Vector3(), suit = (o, n, t, p = 0) => { const m = mv(n, t); o.rotation.set(m[3], m[4], m[5]); o.scale.setScalar(1); av.set(0, 0, p).applyEuler(o.rotation); o.position.set(m[0] - av.x, m[1] - av.y, m[2] - av.z); return m; }; // p : épaisseur devant le centre, pour que la face avant suive le relevé\n  const VOL = await (await fetch(base + 'assets/vol.json')).json(), traj = (o, f) => { const q = f - o.a, i = lim(Math.floor(q), 0, o.v.length - 2), u = lim(q - i); return o.v[i].map((z, j) => mix(z, o.v[i + 1][j], u)); }; // objets qui volent : x, y, longueur (écran de 720), rotation en degrés\n  const vole = (o, [x, y, L, q], z, base) => { const s = D / (D - z); return pose(o, (x * 1.5 - 540) / 100 / s, (960 - y * 1.5) / 100 / s, z, 0, 0, q * PI / 180, L * .015 / s / base); };")
# étiquettes au format de la référence
r("toile(640, 140, x => { rr2(x, 0, 0, 640, 140, 0, COUL[i]); rr2(x, 18, 18, 104, 104, 24, '#0b0c12'); onde(x, 34, 70, 74, 74, 6, '#fff', i); ecrit(x, n, 146, 90, 112, 56, '#0b0c12'); x.strokeStyle = '#0b0c12'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(566, 72); x.lineTo(582, 90); x.lineTo(612, 52); x.stroke(); })",
  "toile(640, 158, x => { rr2(x, 0, 0, 640, 158, 0, COUL[i]); rr2(x, 22, 20, 118, 118, 28, '#0b0c12'); onde(x, 41, 79, 82, 80, 6, '#fff', i); ecrit(x, n, 162, 101, n.length > 10 ? 102 : 112, 62, '#0b0c12'); })")
r("const etiq = (i, w = 4.1) => { const h = w * 140 / 640;","const etiq = (i, w = 4.52) => { const h = w * 158 / 640;")
# plan B
r("for (let i = 0; i < 6; i++) rr2(telB.x, 26, 214 + i * 176, 568, 150, 28, '#1a1d2b');","for (let i = 0; i < 5; i++) rr2(telB.x, 18, 254 + i * 185, 568, 148, 28, '#1a1d2b');")
r("ecrit(telB.x, 'Finished songs', 44, 168, 102, 58);","ecrit(telB.x, 'Finished songs', 40, 206, 92, 70);")
r("const chB = Array.from({ length: 24 }, (_, i) => { const e = etiq(i, 4.3); B.add(e); return e; });",
  "const chB = VOL.B.map(o => { const e = etiq(o.i); e.o = o; e.children.forEach(m => { m.material.transparent = true; }); B.add(e); return e; });")
a=s.index("      montre(B); const m = suit(telB, 'telB', t);"); b=s.index("    } else if (t < C.D) { // C")
s=s[:a]+"""      montre(B); const m = suit(telB, 'telB', t, .253), mi = suit(icB, 'icB', t, .4165); fond('sombre', -8, .4, m[2], m[0]); B.updateMatrixWorld(true);
      // la liste monte d'une ligne à la fois, puis défile ; une étiquette attend sur la dernière ligne que sa place arrive
      const haut = cle(f, [122.2, 123, 124, 125, 126, 128, 129, 130, 131, 143, 144, 145, 163], [0, .09, .52, .87, 1, 1, 1.26, 1.7, 2, 2, 2.23, 2.7, 11.03])[0];
      chB.forEach((e, i) => { const { a, v, r: rang } = e.o, fin = a + v.length - 1, lig = rang - haut, u = lim(-lig / .5); e.visible = f >= a && u < 1; if (!e.visible) return;
        telB.localToWorld(V.set(-.109, 2.344 - lim(lig, 0, 4.4) * 1.392 + u * .15, .52 + Math.min(6, Math.max(0, lig - 4.4)) * .2)); e.children.forEach(q => { q.material.opacity = 1 - u; q.castShadow = u === 0; });
        if (f >= fin) { e.position.copy(V); e.rotation.copy(telB.rotation); e.scale.setScalar(1 - u * .22); return; }
        const p = traj(e.o, f), w = io(k(f, fin - 3, fin)); vole(e, p, mix(mi[2] + .7, V.z + 1.1, io(lim((p[2] - 70) / 170))) + i * .03, 4.52);
        e.position.lerp(V, w); e.rotation.set(telB.rotation.x * w, telB.rotation.y * w, mix(e.rotation.z, telB.rotation.z, w)); e.scale.setScalar(mix(e.scale.x, 1, w)); });
"""+s[b:]
# plan F
r("const volF = Array.from({ length: 34 }, (_, i) => { const e = i % 2 ? etiq(i, 4.6) : carte(i, 5.6); F.add(e); return e; });",
  "const volF = VOL.F.map(o => { const e = o.t === 'c' ? carte(o.i, 5.6) : etiq(o.i); e.o = o; e.L = o.t === 'c' ? 5.94 : 4.52; F.add(e); return e; });")
a=s.index("      volF.forEach((e, i) => { const T = 30,"); b=s.index("    } else if (t < C.H) { // G")
s=s[:a]+"""      volF.forEach(e => { const { a, v } = e.o; e.visible = f >= a && f < a + v.length - 1; if (!e.visible) return; const p = traj(e.o, f), s = .7 + .0014 * p[2]; vole(e, p, Math.max(D * (1 - 1 / s), m[2] + .3 + p[2] * .01), e.L); }); // plus c'est grand, plus c'est près
"""+s[b:]
# face avant des autres objets
r("suit(icA, j ? 'icJ' : 'icA', t)","suit(icA, j ? 'icJ' : 'icA', t, .655)")
r("suit(telC, 'telC', t)","suit(telC, 'telC', t, .253)")
r("suit(calD, 'calD', t)","suit(calD, 'calD', t, .35)"); r("suit(calI, 'calI', t)","suit(calI, 'calI', t, .35)")
r("suit(icF, 'icF', t)","suit(icF, 'icF', t, .57)"); r("suit(telG, ap ? 'telG2' : 'telG', t)","suit(telG, ap ? 'telG2' : 'telG', t, .266)"); r("suit(telH[2], 'telH', t)","suit(telH[2], 'telH', t, .27)"); r("suit(icK, 'icK', t)","suit(icK, 'icK', t, .51)")
r("V.set(0, 5.2 * s, 1.75 * s)","V.set(0, 5.2 * s, 1.877 * s)")
# éventail : apparitions sur des images entières
r("[216.4, 217.3, 223], [224.4, 225.4, 231.3]","[217, 217.4, 223], [225, 225.4, 231.3]")
# le sol coupe les objets qui passent dessous (plan F)
r("r.toneMapping = THREE.NoToneMapping;","r.toneMapping = THREE.NoToneMapping; const coupe = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3); r.clippingPlanes = [coupe];")
r("function passe() { r.clear(); r.render(sFond, cam);","function passe() { const sous = F.visible; coupe.normal.set(0, 1, 0); coupe.constant = 1e3; r.clear(); r.render(sFond, cam); if (sous) { coupe.normal.y = -1; coupe.constant = solY; }")
r("r.clearDepth(); r.render(sSol, cam);","r.clearDepth(); coupe.normal.y = 1; coupe.constant = 1e3; r.render(sSol, cam); if (sous) coupe.constant = -solY;")
open(p,'w').write(s)
