P='film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r(" rayons.material.opacity = cle(f, [376.5, 378, 381, 386, 391], [0, .42, .4, .14, 0])[0]; rayons.rotation.z = t * .3; rayons.position.y = m[1];",
"""
      // l'éclat de lumière part du centre de l'icône ; ce qui vole reste devant elle pendant qu'elle tourne
      const [er, eo] = cle(f, [377.6, 378, 379, 380, 381, 382, 383, 384, 386.5], [.5, 3.9, 5.2, 8.8, 11, 13, 14.5, 15.5, 17], [0, .5, .72, .72, .6, .42, .27, .14, 0]), recul = fi >= 376 && fi <= 384 && fi !== 381 ? 2.2e5 : 0; eclat.visible = eo > 0; eclat.material.opacity = eo; eclat.scale.setScalar(er); eclat.position.copy(icF.position); [...matF, eclat.material].forEach(q => { q.polygonOffsetUnits = recul; });""")
r("  /* ---- les titres ---- */","""  const eclat = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), plat({ transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: 0, map: toile(1024, 1024, x => {
    let g0 = 7; const h = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647, g = x.createRadialGradient(512, 512, 0, 512, 512, 512); [[0, .95], [.12, .72], [.35, .5], [.7, .24], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const a = h() * PI * 2, l = .02 + .05 * h(), d = x.createRadialGradient(512, 512, 20, 512, 512, 512), o = .25 + .4 * h(); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(.25, `rgba(0,0,0,${o})`); d.addColorStop(1, `rgba(0,0,0,${o})`); x.fillStyle = d; x.beginPath(); x.moveTo(512, 512); x.arc(512, 512, 520, a - l, a + l); x.fill(); } }) })); eclat.visible = false; monde.add(eclat);
  const matF = []; icF.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.polygonOffset = true; m.polygonOffsetFactor = 0; matF.push(m); }); });

  /* ---- les titres ---- */""")
r("poussiere.visible = false; }","poussiere.visible = eclat.visible = false; }")
open(P,'w').write(s)
