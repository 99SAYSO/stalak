s=open('film.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("plast(0xc90a08, { roughness: .6, clearcoat: .12, envMapIntensity: .5 })","plast(0xa80302, { roughness: .75, clearcoat: .06, envMapIntensity: .2 })")
r("CylinderGeometry(1.36, 1.36, .34, 48)","CylinderGeometry(1.36, 1.36, .8, 48)"); r("position.y = .16; croix","position.y = .39; croix"); r("b.position.z = .27; b.rotation.z = s * PI / 4","b.position.z = .5; b.rotation.z = s * PI / 4")
r("croixG.visible = f < 71; }","croixG.visible = f < 71; croix.children[0].castShadow = false; croix.children[1].castShadow = false; }")
r("croixG.scale.setScalar(1); croixG.visible","croixG.scale.setScalar(1); croix.children[0].castShadow = true; croixG.visible")
r("-.38, .44, .56)","-.38, .44, .62)")
r("(f - 126) * .2 : 0","(f - 126) / 3.6 : 0"); r("126 + (i - 5) * 2.4","126 + (i - 5) * 3.6"); r("(i < 6 ? 12 + i : 15)","(i < 6 ? 12 + i : 21)")
r("f < pose0 ? (i < 6 ? i : Math.min(5, i - (pose0 - 126) * .2)) : (i < 6 ? i - def : Math.min(5, i - (pose0 - 126) * .2) - (f - pose0) * .2)","f < pose0 ? Math.min(5, i) : i - def")
r(", rang = Math.min(5, i < 6 ? i : 99)","")
open('film.js','w').write(s)
