import json
p='/home/user/stalak/promo/hook-bandlab/'
s=open(p+'film.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("plast(0xa80302, { roughness: .75, clearcoat: .06, envMapIntensity: .2 })","plast(0xc80705, { roughness: .8, clearcoat: 0, specularIntensity: .12, envMapIntensity: .3 })")
r("croix.children[0].castShadow = false; croix.children[1].castShadow = false; }","croixG.traverse(q => q.castShadow = false); }"); r("croix.children[0].castShadow = true; croixG.visible","croixG.traverse(q => q.castShadow = true); croixG.visible")
r("(f - 210.5) ** 1.6 * .9","(f - 210.5) ** 1.6 * .5"); r("telC.visible = f < 218","telC.visible = f < 220")
r("if (f < 213) { suit(c, 'carC', t); return; } const e = io(k(f, 212.6, 216.8)), a = mv('carC', 7.1); pose(c, mix(a[0], cx, e), mix(a[1], cy, e), mix(a[2], 0, e), a[3] * (1 - e) - .03, a[4] * (1 - e), a[5] * (1 - e), mix(1, S, e)); return; }","const e = f < 212 ? 0 : io(k(f, 212, 216.8)), a = mv('carC', Math.min(t, 7.0667)), q = .86; pose(c, mix(a[0] * q, cx, e), mix(a[1] * q, cy, e), mix(D - (D - a[2]) * q, 0, e), a[3] * (1 - e) - .03 * e, a[4] * (1 - e), a[5] * (1 - e), mix(q, S, e)); return; }")
s=s.replace(", plast(cb), .08)",", plast(cb, { roughness: .6, clearcoat: .1, specularIntensity: .25 }), .08)")
open(p+'film.js','w').write(s)
m=json.load(open('/tmp/mouv.json')); v=m['icA']['v']
import copy
a,b=57,70
for n in range(a+1,b): v[n]=[round(x+(y-x)*(n-a)/(b-a),4) for x,y in zip(v[a],v[b])]
json.dump(m,open(p+'assets/mouv.json','w'),separators=(',',':'))
