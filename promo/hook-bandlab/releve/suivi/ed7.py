p='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# sol : la ligne du fond passe par deux hauteurs relevées (à gauche et à droite de l'écran de 720)
r("sol = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), plat({ transparent: true, depthWrite: false })); sol.rotation.x = -PI / 2; sol.position.set(0, SOL, 23); sSol.add(sol);",
  "sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plat({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); sol.frustumCulled = false; sSol.add(sol);")
r("fond = (n, y, sh = .5, z = 0, x = 0, ow = 9) => {","fond = (n, y, sh = .5, z = 0, x = 0, [hG, hD = hG] = [1040], ow = 9) => {")
r("solY = y; sol.position.y = y;","solY = y; const bord = (X0, h) => { const s = (h * 1.5 - 960) / (-y * 100); return [(X0 * 1.5 - 540) / 100 / s, D * (1 - 1 / s)]; }, [xa, za] = bord(0, hG), [xb, zb] = bord(720, hD), g = sol.geometry.attributes.position, L = 3; g.setXYZ(0, xa - (xb - xa) * L, y, za - (zb - za) * L); g.setXYZ(1, xb + (xb - xa) * L, y, zb + (zb - za) * L); g.setXYZ(2, -60, y, 26.5); g.setXYZ(3, 60, y, 26.5); g.needsUpdate = true;")
r("fond('blanc', -7.6, .4, m[2], m[0]);","fond('blanc', -7.6, .4, m[2], m[0], cle(f, [0, 24, 34, 52, 60, 80, 538, 556, 572, 584], [962, 966, 976, 987, 1003, 1005, 962, 964, 974, 985]));")
r("fond('sombre', -8, .4, m[2], m[0]);","fond('sombre', -8, .4, m[2], m[0], [1023]);")
r("fond('gris', -8.6, .5, m[2], 0);","fond('gris', -8.6, .5, m[2], 0, cle(f, [163, 175, 190, 205, 220, 234], [968, 980, 986, 990, 1004, 1008]));")
r("fond('rouge', -7.1, .5, m[2], m[0]);","fond('rouge', -7.1, .5, m[2], m[0], cle(f, [235, 240, 250, 260, 282], [1080, 1097, 1130, 1159, 1168]));")
r("fond('rideau', -8.6, .5, m[2], m[0]);","fond('rideau', -8.6, .5, m[2], m[0], cle(f, [283, 290, 310, 330, 345], [1062, 1073, 1093, 1105, 1108], [1090, 1097, 1111, 1121, 1124]));")
r("fond('bleu', -7.6, .5, m[2], m[0]); const tr = out(k(f, 376, 390)); icF.rotation.y += tr * PI * 2;",
  "fond('bleu', -7.6, .5, m[2], m[0], cle(f, [345, 360, 372, 376, 379, 381, 383, 386, 390, 399], [990, 1008, 1020, 1045, 1100, 1140, 1090, 1062, 1058, 1058], [1018, 1030, 1037, 1055, 1105, 1143, 1093, 1068, 1064, 1064])); const [tr, gz] = cle(f, [375, 376, 377, 378, 379, 380, 381, 382, 383, 384, 386, 388], [0, 60, 118, 165, 198, 229, 264, 293, 318, 338, 354, 360], [1, 1.04, 1.055, 1.13, 1.15, 1.16, 1.13, 1.1, 1.07, 1.04, 1, 1]); icF.rotation.y += tr * PI / 180; { const z0 = icF.position.z, s0 = D / (D - z0), z1 = D * (1 - 1 / (s0 * gz)), c = (D - z1) / (D - z0); icF.position.set(icF.position.x * c, icF.position.y * c, z1); }")
r("rayons.material.opacity = .4 * Math.sin(k(f, 376, 392) * PI);","rayons.material.opacity = cle(f, [376.5, 378, 381, 386, 391], [0, .42, .4, .14, 0])[0];")
r("fond(ap ? 'bleu' : 'nuit', -7.4, .5, m[2], m[0]);","fond(ap ? 'bleu' : 'nuit', -7.4, .5, m[2], m[0], cle(f, [400, 425.9, 426, 435, 445, 453], [1042, 1041, 1059, 1062, 1086, 1090], [1060, 1060, 1043, 1046, 1080, 1086]));")
r("fond(f >= 475.5 ? 'bleu' : 'nuit', m[1] - 5.8, .5, m[2], 0);","fond(f >= 475.5 ? 'bleu' : 'nuit', m[1] - 5.8, .5, m[2], 0, cle(f, [453, 465, 472, 480, 495], [1017, 1044, 1049, 1027, 1016], [1061, 1049, 1048, 1025, 1016]));")
r("fond('bleu', -8, .5, m[2], m[0]);","fond('bleu', -8, .5, m[2], m[0], cle(f, [496, 505, 520, 538], [998, 1018, 1032, 1036]));")
r("fond('bleu', -8.2, .5, 0, 0);","fond('bleu', -8.2, .5, 0, 0, cle(f, [586, 589, 592, 600, 650], [1150, 1060, 1010, 998, 990]));")
# plan B : les étiquettes encore en vol à la coupe ne se rangent pas
r("w = io(k(f, fin - 3, fin)); vole(","w = rang > 16 ? 0 : io(k(f, fin - 3, fin)); vole(")
r("decor('sombre', x => radial(x, 170, 400, 560, [[0, '#a60d10'], [.45, '#4d0508'], [1, '#0e0102']]), '#0b0103', .72);","decor('sombre', x => radial(x, 170, 400, 520, [[0, '#a00c0f'], [.42, '#450407'], [.8, '#150203'], [1, '#0a0102']]), '#0b0103', .8);")
open(p,'w').write(s)
