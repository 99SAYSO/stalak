P='film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("Math.min(4.75, 5.328 - .0221 * (f - 292.05) ** 2)","Math.min(4.75, 5.328 - .0221 * Math.max(0, f - 292.05) ** 2)")
r("noir = plast(0x0b0b0e, { roughness: .55, clearcoat: .15, specularIntensity: .3 });\n","noir = plast(0x060608, { roughness: .8, clearcoat: 0, specularIntensity: .25, envMapIntensity: .5 });\n")
r("[0, 0, .4, 1.4, 2.7, 3.5, 4.3, 5, 5.7, 7]","[-1.6, -1.2, -.2, 1.2, 2.6, 3.5, 4.3, 5, 5.7, 7]"); r("const d = mix(r1, r2, q);","const d = Math.max(0, mix(r1, r2, q));"); r("AP[j] * (.62 + .38 * lim(v, 0, 1))","AP[j] * (.76 + .24 * lim(v, 0, 1))")
i=s.index("  { const x = telE.x; x.fillStyle = '#14151c';"); j=s.index("telE.t.needsUpdate = true; }",i)
s=s[:i]+"""  { const x = telE.x; x.fillStyle = '#101117'; x.fillRect(0, 0, 620, 1280); barre(x); ecrit(x, 'Studio', 38, 176, 112, 118); rr2(x, 22, 200, 576, 96, 22, '#1a1b23'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(140, 226); x.lineTo(140, 270); x.lineTo(178, 248); x.fill(); x.fillRect(287, 228, 40, 40); x.fillStyle = '#ff3b45'; x.beginPath(); x.arc(461, 248, 22, 0, 7); x.fill();
    [['Vocals', '#ef3f68', '#f87f9b', 136, 327], ['Adlibs', '#a35bff', '#c79aff', 264, 302], ['Beat', '#f4dc1c', '#f9ea74', 119, 482], ['Bass', '#2bdb8c', '#80ecbb', 194, 378], ['Keys', '#3aa2f5', '#8bcafa', 312, 283]].forEach(([n, c, d, a, w], i) => { const y = 336 + i * 168; ecrit(x, n, 14, y + 34, 112, 23); rr2(x, 12, y + 48, 38, 38, 8, '#2b2d38'); rr2(x, 58, y + 48, 38, 38, 8, '#2b2d38'); rr2(x, 12, y + 104, 74, 7, 3, c); rr2(x, a, y, w, 139, 14, c); x.fillStyle = d; x.beginPath(); x.roundRect(a, y, w, 26, [14, 14, 0, 0]); x.fill(); onde(x, a + 14, y + 82, w - 28, 78, Math.round(w / 9), '#ffffffd8', i); });
    x.fillStyle = '#fff'; x.fillRect(288, 300, 5, 873); x.beginPath(); x.moveTo(277, 296); x.lineTo(304, 296); x.lineTo(290.5, 322); x.fill(); rr2(x, 200, 1250, 192, 8, 4, '#fff'); """+s[j:]
open(P,'w').write(s)
