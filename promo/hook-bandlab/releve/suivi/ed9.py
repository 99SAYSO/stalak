import re
P='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
# --- croix : disque au bord arrondi, fond noir en retrait, croix épaisse qui dépasse
i=s.index("croix = G(new THREE.Mesh(new THREE.CylinderGeometry(1.44"); j=s.index("const nomBL =")
s=s[:i]+'''croix = G(new THREE.Mesh(new THREE.LatheGeometry([[0, -.31], [1.34, -.31], [1.42, -.27], [1.45, -.2], [1.45, .2], [1.42, .27], [1.36, .3], [1.27, .3], [1.2, .2], [0, .2]].map(p => new THREE.Vector2(...p)), 72), plast(0xf4f4f6, { side: THREE.DoubleSide })), new THREE.Mesh(new THREE.CylinderGeometry(1.215, 1.215, .04, 64), plast(0x1b1c21, { roughness: .6, clearcoat: 0 }))), croixG = G(croix);
  croix.rotation.x = PI / 2; croix.children[1].position.y = .21; croix.children.forEach(m => m.castShadow = m.receiveShadow = true); for (const s of [1, -1]) { const b = bloc(1.62, .44, .34, .13, plast(0xf4f4f6), .05); b.position.z = .42; b.rotation.z = s * PI / 4; croixG.add(b); }
  const qa = new THREE.Quaternion(), QX = new THREE.Vector3(1, 0, 0), QZ = new THREE.Vector3(0, 0, 1), couche = (o, a, b, c) => o.quaternion.setFromAxisAngle(QZ, a).multiply(qa.setFromAxisAngle(QX, b)).multiply(qa.setFromAxisAngle(QZ, c)); // incliné de b autour de l'axe a, tourné de c sur lui-même
'''+"  "+s[j:]
# --- main : tranche sombre visible en bas et sur les côtés du doigt
r("bevelSize: .24, bevelThickness: .1, bevelSegments: 4, curveSegments: 20 }), plast(0x4a4b50, { roughness: .6, clearcoat: 0 })), q = G(m, dos); m.position.set(0, -3.7, 0); dos.position.set(0, -3.7, -.78);","bevelSize: .36, bevelThickness: .12, bevelSegments: 4, curveSegments: 20 }), plast(0x55565c, { roughness: .6, clearcoat: 0 })), q = G(m, dos); m.position.set(0, -3.7, 0); dos.position.set(.03, -3.88, -.95);")
# --- vol de la croix (A) et arrivée (J), relevés image par image
i=s.index("      const lie = (x, y, z) => icA.localToWorld"); j=s.index("      { const o = VOL.main[+j]")
s=s[:i]+'''      const lie = (x, y, z) => icA.localToWorld(V.set(x, y, z)), repos = !j || f >= 547.5; croixG.visible = j ? fi >= 548 : fi < 71; croixG.scale.setScalar(1);
      if (!j && f > 54.55) { const [px, py, e, a, b, c] = cle(f, [54.55, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71], [551, 541, 527, 519, 508, 493, 470, 446, 426, 408, 389, 364, 329, 288, 258, 242, 230, 220], [472, 430, 401, 383, 374, 374, 384, 408, 452, 516, 597, 690, 795, 925, 1085, 1275, 1490, 1730], [1.1, 1.1, 1.135, 1.2, 1.32, 1.42, 1.46, 1.5, 1.55, 1.65, 1.75, 1.85, 1.95, 2.05, 2.13, 2.22, 2.3, 2.4], [1.2, 1.2, 1.1, .75, .5, .4, .16, -.09, -.38, -.61, -.84, -1.08, -1.33, -1.5, -1.57, -1.6, -1.6, -1.6], [.05, .15, .38, .62, .98, 1.28, 1.5, 1.6, 1.62, 1.62, 1.6, 1.55, 1.38, 1.08, .98, .98, .98, .98], [-1.2, -1.12, -.9, -.47, -.2, -.17, -.1, 0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]); croixG.position.set(...pt(px * 1.5, py * 1.5, e)); couche(croixG, a, b, c); croixG.traverse(q => q.castShadow = false); }
      else { lie(3.55, 3.8, .55); const [dx, dy, e, c] = j ? cle(f, [547.4, 548, 549, 550], [190, 120, 8, 0], [-300, -186, -5, 0], [1.4, 1.22, 1.04, 1], [2.6, 1.7, .55, 0]) : [0, 0, 1, 0], h = D / (D - V.z), z = D * (1 - 1 / (h * e)); croixG.position.set((V.x * h + dx * .015) / (h * e), (V.y * h - dy * .015) / (h * e), z); croixG.quaternion.copy(icA.quaternion).multiply(qa.setFromAxisAngle(QZ, c)); croixG.traverse(q => q.castShadow = true); }
      if (!j) { const [R, o] = cle(f, [53.6, 54, 55, 56, 57, 58, 60, 63], [40, 70, 145, 175, 240, 310, 440, 600], [0, .3, .13, .13, .07, .045, .03, 0]); onde2.position.set((548 * 1.5 - 540) / 100 * 57.88 / D, (960 - 440 * 1.5) / 100 * 57.88 / D, -29.9); onde2.scale.setScalar(R * 2.6 * .015 * 57.88 / D); onde2.material.opacity = o; }
'''+s[j:]
# anneau rouge du doigt qui appuie
r("  /* ---- plans A et J : l'icône, la croix, la main ---- */","  const onde2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plat({ map: toile(512, 512, x => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 256); [[0, 0], [.5, 0], [.68, .8], [.77, 1], [.86, .8], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(226,24,40,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }), transparent: true, depthWrite: false, opacity: 0 })); sFond.add(onde2);\n\n  /* ---- plans A et J : l'icône, la croix, la main ---- */")
r("const f = t * 30; rayons.material.opacity = 0;","const f = t * 30; rayons.material.opacity = 0; onde2.material.opacity = 0;")
# --- petites croix du mur : seulement pendant le mode suppression
r("  const grille = x => {","  const grille = pastilles => x => {"); r("      if (badge) { x.filter = 'blur(3px)';","      if (badge && pastilles) { x.filter = 'blur(3px)';")
r("decor('blanc', grille, '#e6e8eb', 0, 2);","decor('blanc', grille(true), '#e6e8eb', 0, 2); decor('blancSans', grille(false), '#e6e8eb', 0, 2);")
r("fond('blanc', -7.6, 0, m[2]","fond((j ? fi >= 549 : fi < 55) ? 'blanc' : 'blancSans', -7.6, 0, m[2]")
r("icone(282, 212, '#e6e7ec', '#dfe0e5', 'coeur', '#acb0ba', 5);","icone(282, 212, '#e6e7ec', '#dfe0e5', 'coeur', '#acb0ba', 5, false);")
# --- main : elle part seulement à la fin de l'image 54
r("[px, py] = traj(o, f); lie(3.55","[px, py] = traj(o, !j && f > 54 && f < 55 ? 54 + lim((f - 54.35) / .65) : f); lie(3.55")
r("main.visible = f >= o.a && f < o.a + o.v.length;","main.visible = fi >= o.a && fi < o.a + o.v.length;")
# --- obturateur centré sur l'image, seuils d'apparition sur le numéro d'image
r("async function place(t) {","async function place(t, fi = Math.round(t * 30)) {")
r("const s = Math.min(t + i / n / 30 * .7, lim2 - .0005); await place(s);","const s = n === 1 ? t : lim(t + ((i + .5) / n - .5) / 30 * .7, deb + .0004, lim2 - .0005); await place(s, Math.round(t * 30));")
r("const lim2 = coupes.find(c => c > t + .0005) ?? 99;","const lim2 = coupes.find(c => c > t + .0005) ?? 99, deb = coupes.filter(c => c <= t + .0005).at(-1) ?? 0;")
open(P,'w').write(s)
