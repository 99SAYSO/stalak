p='/home/user/stalak/promo/hook-bandlab/'
s=open(p+'film.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("noir = plast(0x15161b, { metalness: .4 })","noir = plast(0x0b0b0e, { roughness: .55, clearcoat: .15, specularIntensity: .3 })")
r("plast(0xd8100b, { clearcoat: .1 })","plast(0xc80d0a, { roughness: .8, clearcoat: 0, specularIntensity: .12 })")
r("lame = plast(0x8f8d99, { metalness: .35, roughness: .4 })","lame = plast(0x716f7b, { roughness: .6, clearcoat: .1, specularIntensity: .3 })")
r("q.visible = rid.position.y + q.position.y < 4.4)","q.visible = f >= 297 && rid.position.y + q.position.y < 4.4)")
r("const p = k(f, 319.6, 323.6); pancarte.visible = p > 0; pose(pancarte, 0, -1.55, mix(8, 1.35, out(p)), 0, 0, mix(.12, -.1, io(k(f, 320.5, 325))));","const [pz, pr] = cle(f, [318.8, 320, 322, 323.5, 324.8], [14, 9.6, 5, 2.4, 1.35], [.17, .14, .07, -.03, -.1]); pancarte.visible = f >= 318.8; pose(pancarte, 0, -1.55, pz, 0, 0, pr);")
r("Array.from({ length: 26 }, (_, i) => { const e = i % 2","Array.from({ length: 34 }, (_, i) => { const e = i % 2"); r("const T = 27, v = lim((f - 345 + 22 - i * 3.1) / T)","const T = 30, v = lim((f - 345 + 25 - i * 2.45) / T)")
r("eclats = []; { const n = 7,","eclats = []; { const n = 5,")
r("const pts = T.map(a => q[a]),","const coin = ([x, y]) => Math.abs(x) > 3.84 && Math.abs(y) > 3.84 ? null : [x, y], pts = T.flatMap(a => { if (coin(q[a])) return [q[a]]; const [x, y] = q[a], R = 1.25, sx = Math.sign(x), sy = Math.sign(y), arc = [0, 1, 2, 3, 4, 5].map(h => [x - sx * R + sx * R * Math.sin(h * PI / 10), y - sy * R + sy * R * Math.cos(h * PI / 10)]); return sx * sy > 0 ? arc : arc.reverse(); }).filter((p, h, L) => h === 0 || Math.hypot(p[0] - L[h - 1][0], p[1] - L[h - 1][1]) > .01),")
r("map: txEclat, roughness: .35, clearcoat: .5 }), plast(0xb80d0a)","map: txEclat, roughness: .8, specularIntensity: .12 }), plast(0x9c0806, { roughness: .8, clearcoat: 0, specularIntensity: .15 })")
r("(592 - f) * .42","(592 - f) * .25")
r("[715, 652, 592, 578, 629, 800, 1040, 1445, 1990, 2700], [1.12, 1.14, 1.3, 1.47, 1.55, 1.8, 2.1, 2.7, 3.2, 3.6]","[715, 652, 592, 578, 629, 800, 1040, 1370, 1880, 2600], [1.12, 1.14, 1.3, 1.47, 1.55, 1.75, 2, 2.35, 2.9, 3.4]")
s=s.replace("x.fillStyle = '#d00c0d'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#f6f3f0'","x.fillStyle = '#d8140f'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#f6f3f0'")
open(p+'film.js','w').write(s)
