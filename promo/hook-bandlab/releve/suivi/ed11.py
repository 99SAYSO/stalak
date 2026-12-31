P='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
i=s.index("    s.moveTo(-.62, -.2);"); j=s.index("    const g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .2,")
s=s[:i]+'''    s.moveTo(-1.02, -.3); s.lineTo(-.62, 3.3); s.absarc(0, 3.3, .62, PI, 0, true); s.lineTo(.62, 1); s.bezierCurveTo(.75, 1.5, 1.7, 1.5, 1.82, .85); s.bezierCurveTo(1.98, 1.4, 2.9, 1.35, 2.95, .65); s.bezierCurveTo(3.1, 1.05, 3.95, .95, 3.95, .2); s.lineTo(3.95, -2.4); s.bezierCurveTo(3.95, -3.6, 2.9, -4.05, 1.4, -4.05); s.bezierCurveTo(.3, -4.05, -.6, -3.95, -1, -3.2); s.bezierCurveTo(-1.1, -2.9, -1.15, -2.7, -1.4, -2.45); s.lineTo(-2.7, -.7); s.bezierCurveTo(-3.2, 0, -2.6, .6, -2, .15); s.lineTo(-1.45, -.4); s.quadraticCurveTo(-1.2, -.55, -1.02, -.3); s.closePath();
'''+s[j:]
r("bevelSize: .36, bevelThickness: .12, bevelSegments: 4, curveSegments: 20 }), plast(0x55565c, { roughness: .6, clearcoat: 0 }))","bevelSize: .31, bevelThickness: .12, bevelSegments: 4, curveSegments: 20 }), plat({ color: 0x595a61 }))")
r("dos.position.set(.03, -3.88, -.95);","dos.position.set(-.4, -4.2, -.95);")
r("plast(0x1b1c21, { roughness: .6, clearcoat: 0 })","plat({ color: 0x26272b })")
r("plast(0xf4f4f6, { side: THREE.DoubleSide })","plast(0xf4f4f6, { side: THREE.DoubleSide, emissive: 0x3a3a3d })")
r("[1.46, -.32], [1.5, -.24], [1.5, .22], [1.46, .3], [1.38, .33], [1.29, .32], [1.215, .2], [0, .2]]","[1.46, -.32], [1.5, -.24], [1.5, .12], [1.49, .22], [1.455, .29], [1.4, .325], [1.33, .335], [1.25, .33], [1.215, .2], [0, .2]]")
r("plast(0xe23a2c, { roughness: .35, envMapIntensity: 1.6 })","plast(0xe23a2c, { roughness: .35, envMapIntensity: 1.6, emissive: 0xb8301f, emissiveIntensity: .55 })")
r("[2.6, 1.7, .55, 0]","[2.4, 1.5, .28, 0]")
r("x.arc(a + 176, b + 8, 30, 0, 7); x.fillStyle = '#e4e5e8';","x.arc(a + 176, b + 8, 29, 0, 7); x.fillStyle = '#e4e5e8';"); r("x.arc(a + 176, b + 8, 23, 0, 7); x.fillStyle = '#26272c';","x.arc(a + 176, b + 8, 21, 0, 7); x.fillStyle = '#4b4c52';"); r("x.filter = 'blur(3px)'; x.beginPath(); x.arc(a + 176","x.filter = 'blur(4px)'; x.beginPath(); x.arc(a + 176")
open(P,'w').write(s)
