import json
P='film.js'; s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index("  const E = G(), telE = tel(10.6);"); j=s.index("  { const x = telE.x; x.fillStyle = '#14151c';")
s=s[:i]+"""  // dimensions relevées sur l'original : tout le portique tient sur un seul mouvement, celui du logo de l'enseigne
  const E = G(), telE = tel(9.6), icE = iconeBL(2.45), noir = plast(0x0b0b0e, { roughness: .55, clearcoat: .15, specularIntensity: .3 });
  for (const [x, l] of [[-3.314, .596], [3.303, .548]]) { const b = bloc(l, 9.9, .9, .1, noir, .06); b.position.set(x, .25, -.15); E.add(b); }
  { const b = bloc(7.582, 1.591, 1.6, .2, noir, .08); b.position.set(0, 5.701, .2); E.add(b); } E.add(telE);
  const rid = G(), lame = plast(0x716f7b, { roughness: .6, clearcoat: .1, specularIntensity: .3 }); for (let i = 0; i < 15; i++) { const b = bloc(6.05, .671, .24, .1, lame, .06); b.position.set(0, .73 + .3405 + i * .681, -.12); rid.add(b); } { const b = bloc(6.1, .73, .34, .08, plast(0xc80d0a, { roughness: .8, clearcoat: 0, specularIntensity: .12 }), .05); b.position.set(0, .365, -.13); rid.add(b); } E.add(rid);
  const pancarte = G(bloc(6.73, 2.42, .2, .42, plast(0xffffff), .05), face(6.66, 2.35, .36, plat({ map: toile(1320, 480, x => { x.fillStyle = '#ececed'; x.fillRect(0, 0, 1320, 480); x.strokeStyle = '#d8140f'; x.lineWidth = 20; x.beginPath(); x.roundRect(40, 40, 1240, 400, 52); x.stroke(); ecrit(x, 'Studio needs', 660, 190, 112, 116, '#d8140f', 'center'); ecrit(x, 'PRO or MAX', 660, 372, 102, 178, '#0b0c10', 'center'); }) }), .103)); E.add(pancarte); monde.add(E, icE);
  // la poussière qui part au sol quand le rideau claque : un anneau de traînées qui s'ouvre
  const NP = 260, FP = [0, .12, .35, .7, 1], AP = [0, .75, 1, .8, 0], poussiere = (() => { const g = new THREE.BufferGeometry(), c = [], ix = []; for (let i = 0; i <= NP; i++) { const a = i % NP, v = .5 + .5 * Math.sin(a * 2.399) * Math.cos(a * .77 + 1) + .22 * Math.sin(a * 5.1); FP.forEach((_, j) => c.push(.80, .47 + .05 * v, .45 + .05 * v, AP[j] * (.62 + .38 * lim(v, 0, 1)))); } for (let i = 0; i < NP; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NP + 1) * 15), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, plat({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 })); m.frustumCulled = false; m.renderOrder = 9; sSol.add(m); return m; })();
  const souffle = (r1, r2, op, x, z) => { poussiere.visible = op > 0; if (!op) return; poussiere.material.opacity = op; const p = poussiere.geometry.attributes.position; for (let i = 0; i <= NP; i++) { const a = i / NP * PI * 2; FP.forEach((q, j) => { const d = mix(r1, r2, q); p.setXYZ(i * 5 + j, x + Math.cos(a) * d, solY + .03, z + Math.sin(a) * d); }); } p.needsUpdate = true; };
"""+s[j:]
i=s.index("      montre(E); const m = mv('icE', t), s = .935;"); j=s.index("    } else if (t < C.G) { // F")
s=s[:i]+"""      // un seul mouvement pour tout le portique ; la caméra « encaisse » à l'image 314, quand le rideau claque
      montre(E, icE); suit(icE, 'icE', t, 2.45 * .0862); avance(icE, .909); const i = mv('icE', t); E.rotation.set(-.117, i[4] + .022, i[5] + .011); V.set(-.04, 5.284, 2.858).applyEuler(E.rotation); E.position.set(i[0] * .909 - V.x, i[1] * .909 - V.y, D - (D - i[2]) * .909 - V.z);
      fond('rideau', -7.95, .5, E.position.z, E.position.x, cle(f, [283, 290, 313, 314, 315, 316, 318, 321, 330, 345], [1062, 1073, 1094, 1112, 1113, 1109, 1104, 1103, 1105, 1108], [1090, 1097, 1112, 1130, 1128, 1127, 1122, 1120, 1121, 1124])); pose(telE, -.049, .137, -.795, 0, 0, 0);
      const bas = f < 313.08 ? Math.min(4.75, 5.328 - .0221 * (f - 292.05) ** 2) : -4.45 + cle(f, [313.08, 314, 315, 316, 317, 318, 319, 320, 326, 332], [0, 0, .08, .09, .06, 0, -.06, -.10, -.115, -.13])[0]; rid.position.y = bas; rid.children.forEach(q => q.visible = bas + q.position.y < 6);
      const p = mv('panc', t); pancarte.visible = fi >= 319; pose(pancarte, p[0], p[1], p[2] - .103, p[3], p[4], p[5]);
      const [r1, r2, op] = cle(f, [313.4, 314, 315, 316, 317, 318, 319, 320, 321, 323], [0, 0, .4, 1.4, 2.7, 3.5, 4.3, 5, 5.7, 7], [1, 4.3, 5.6, 6.9, 8.2, 9.3, 10.3, 11, 11.6, 12.5], [0, .95, .9, .85, .74, .6, .46, .32, .16, 0]); souffle(r1, r2, f < 313.4 || f > 323 ? 0 : op, -.2, .8);
"""+s[j:]
r("montre = g => tous.forEach(o => o.visible = o === g)","montre = (...g) => { tous.forEach(o => o.visible = g.includes(o)); poussiere.visible = false; }")
r("tous = [A, B, CC, calD, calD.ic, E,","tous = [A, B, CC, calD, calD.ic, icE, E,")
open(P,'w').write(s)
M=json.load(open('assets/mouv.json')); d={int(k):v for k,v in json.load(open('/tmp/icE.json')).items()}
M['icE']=dict(a=283,v=[[round(x,4) for x in d[n]] for n in range(283,345)])
p={int(k):v for k,v in json.load(open('/tmp/pancE.json')).items()}
p[319]=[-.11,.166,12.0,-.007,.03,.17]; M['panc']=dict(a=319,v=[[round(x,4) for x in p[n]] for n in range(319,345)])
json.dump(M,open('assets/mouv.json','w'))
