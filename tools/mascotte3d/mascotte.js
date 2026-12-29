// La mascotte Stalak en 3D, entièrement en code (three.js), d'après la planche officielle
// docs/marque/mascotte/reference-360-expressions.png. 1 unité = 1/11,45 de sa hauteur ; pieds à y = 0, regard vers +z.
// Rien ne dépend de l'horloge : on donne une pose, une expression et un temps, l'image est toujours la même.
import * as THREE from 'three';

export const COL = { blue: 0x3b86ea, fur: 0xfbf5e8, skin: 0xd3974f, ink: 0x0a0d14, black: 0x2b2b31, white: 0xffffff, tongue: '#f0609f' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- petites géométries ---------- */
export function merge(list) {
  let n = 0, m = 0;
  for (const g of list) { n += g.attributes.position.count; m += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = new Uint32Array(m);
  let o = 0, k = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.array[i] + o;
    o += g.attributes.position.count;
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  r.setIndex(new THREE.BufferAttribute(idx, 1));
  return r;
}

export function ball(c, r, sx = 1, sy = 1, sz = 1, seg = 22) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * .7));
  g.scale(sx, sy, sz); g.translate(c.x, c.y, c.z);
  return g;
}

// Bourrelet de fourrure : des boules le long d'un anneau. La lumière suit l'anneau entier, pour rester douce.
export function fur({ rx, rz, r, n, y = 0, squash = 1, phase = 0, soft = .55, wobble = .07 }) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = phase + i / n * Math.PI * 2, c = V(Math.cos(a) * rx, y, Math.sin(a) * rz);
    const rr = r * (1 + wobble * Math.sin(i * 2.4 + 1));
    const g = ball(c, rr, 1, squash, 1), P = g.attributes.position, N = g.attributes.normal;
    for (let j = 0; j < P.count; j++) {
      const p = V(P.getX(j), P.getY(j), P.getZ(j)), b = Math.atan2(p.z / rz, p.x / rx);
      const t = p.clone().sub(V(Math.cos(b) * rx, y, Math.sin(b) * rz)).normalize();
      const s = V(N.getX(j), N.getY(j), N.getZ(j)).lerp(t, soft).normalize();
      N.setXYZ(j, s.x, s.y, s.z);
    }
    parts.push(g);
  }
  return merge(parts);
}

// Capuche : une boule gonflée en gros festons.
export function puffy(rx, ry, rz, bumps, amp) {
  const g = new THREE.SphereGeometry(1, 160, 110), P = g.attributes.position, dirs = [];
  for (let i = 0; i < bumps; i++) {
    const y = 1 - (i + .5) / bumps * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996;
    dirs.push(V(Math.cos(a) * q, y, Math.sin(a) * q));
  }
  const w = 2.05 / Math.sqrt(bumps);
  for (let i = 0; i < P.count; i++) {
    const d = V(P.getX(i), P.getY(i), P.getZ(i)).normalize(); let b = 0;
    for (const c of dirs) { const t = d.angleTo(c) / w; if (t < 1) b = Math.max(b, Math.sqrt(1 - t * t)); }
    const k = 1 - amp + amp * b; P.setXYZ(i, d.x * rx * k, d.y * ry * k, d.z * rz * k);
  }
  g.computeVertexNormals();
  // La couture de la sphère : mêmes normales des deux côtés.
  const N = g.attributes.normal, W = 161;
  for (let j = 0; j <= 110; j++) { const a = j * W, b = a + 160, s = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, s.x, s.y, s.z); N.setXYZ(b, s.x, s.y, s.z); }
 
  // Lumière plus lisse que les festons, comme sur la planche (aplat bleu au milieu).
  for (let i = 0; i < P.count; i++) {
    const e = V(P.getX(i) / rx / rx, P.getY(i) / ry / ry, P.getZ(i) / rz / rz).normalize();
    const s = V(N.getX(i), N.getY(i), N.getZ(i)).lerp(e, .9).normalize(); N.setXYZ(i, s.x, s.y, s.z);
  }
  return g;
}

// Boudin à bouts ronds le long d'une courbe (dreadlocks, manches, bretelles).
export function sausage(pts, r0, r1 = r0, seg = 26, rad = 12, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(pts), L = curve.getLength(), fr = curve.computeFrenetFrames(seg, false);
  const pos = [], nor = [], idx = [], rows = [];
  const cap = 5;
  const ring = (c, n, b, t, r, tilt) => {
    rows.push(pos.length / 3);
    for (let i = 0; i <= rad; i++) {
      const a = i / rad * Math.PI * 2, d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a) * flat);
      const p = c.clone().addScaledVector(d, r); pos.push(p.x, p.y, p.z);
      const q = n.clone().multiplyScalar(Math.cos(a) * flat).addScaledVector(b, Math.sin(a)).normalize().multiplyScalar(Math.cos(tilt)).addScaledVector(t, Math.sin(tilt)); nor.push(q.x, q.y, q.z);
    }
  };
  for (let i = cap; i > 0; i--) { const a = i / cap * Math.PI / 2; ring(curve.getPoint(0).addScaledVector(fr.tangents[0], -Math.sin(a) * r0), fr.normals[0], fr.binormals[0], fr.tangents[0], r0 * Math.cos(a), -a); }
  for (let i = 0; i <= seg; i++) ring(curve.getPoint(i / seg), fr.normals[i], fr.binormals[i], fr.tangents[i], r0 + (r1 - r0) * i / seg, 0);
  for (let i = 1; i <= cap; i++) { const a = i / cap * Math.PI / 2; ring(curve.getPoint(1).addScaledVector(fr.tangents[seg], Math.sin(a) * r1), fr.normals[seg], fr.binormals[seg], fr.tangents[seg], r1 * Math.cos(a), a); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < rad; i++) { const a = rows[j] + i, b = rows[j + 1] + i; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  // Sens des faces : vérifié sur la première bague du milieu.
  const A = V().fromBufferAttribute(g.attributes.position, idx[600] ?? idx[0]), B = V().fromBufferAttribute(g.attributes.position, idx[601] ?? idx[1]), C = V().fromBufferAttribute(g.attributes.position, idx[602] ?? idx[2]);
  const f = B.sub(A).cross(C.sub(A)), n0 = V().fromBufferAttribute(g.attributes.normal, idx[600] ?? idx[0]);
  if (f.dot(n0) < 0) for (let i = 0; i < idx.length; i += 3) { const t = g.index.array[i]; g.index.array[i] = g.index.array[i + 1]; g.index.array[i + 1] = t; }
  g.userData.len = L;
  return g;
}

export function lathe(profile, sz, seg = 72) {
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), seg); g.scale(1, 1, sz); g.computeVertexNormals();
  const N = g.attributes.normal, m = profile.length;
  for (let j = 0; j < m; j++) { const a = j, b = seg * m + j, s = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, s.x, s.y, s.z); N.setXYZ(b, s.x, s.y, s.z); }
  return g;
}

/* ---------- matières ---------- */
function ramp(stops) { const t = new THREE.DataTexture(new Uint8Array(stops.flatMap(v => [v, v, v, 255])), stops.length, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
const SOFT = ramp([150, 150, 150, 162, 206, 242, 255, 255, 255, 255, 255, 255].flatMap(v => [v, v]));

function makeMaterials(style) {
  const toon = style === 'dessin', mk = (color, o = {}) => toon
    ? new THREE.MeshToonMaterial({ color, gradientMap: SOFT })
    : new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? .55, clearcoat: o.coat ?? 0, clearcoatRoughness: .25, sheen: o.sheen ?? 0, sheenRoughness: .6, sheenColor: new THREE.Color(o.sheenColor ?? 0xffffff) });
  return {
    blue: mk(COL.blue, { rough: .5, sheen: .6, sheenColor: 0x9fd0ff }), fur: mk(COL.fur, { rough: .95, sheen: 1 }), skin: mk(COL.skin, { rough: .5 }),
    black: mk(COL.black, { rough: .5 }), boot: mk(COL.black, { rough: .16, coat: 1 }), white: mk(COL.white, { rough: .35 }), hair: mk(toon ? 0x1b1b1f : 0x17171c, { rough: .6 }),
  };
}
/* ---------- le visage : dessiné à plat, posé sur la peau ---------- */
// slant : pente des paupières [œil gauche, œil droit de l'image], positif = fâché. look : 'cote' (noir à gauche, blanc à droite, comme la planche) ou 'nez'.
export const EXPR = {
  malicieux: { slant: [.36, .1], open: 1, look: 'cote', mouth: 'tongue' },
  fier: { slant: [.36, .16], open: 1, look: 'cote', mouth: 'smile' },
  neutre: { slant: [.24, .1], open: .92, look: 'cote', mouth: 'flat' },
  colere: { slant: [.46, .46], open: 1, look: 'nez', mouth: 'sad' },
  surpris: { open: 1, round: 1, mouth: 'o' },
  triste: { slant: [-.08, -.08], open: .92, look: 'nez', mouth: 'sad' },
  rire: { laugh: 1, mouth: 'big' },
  clin: { slant: [.36, 0], open: 1, look: 'nez', wink: 1, mouth: 'tongue' },
  parle: { slant: [.24, .12], open: 1, look: 'cote', mouth: 'talk' },
  crie: { slant: [.4, .4], open: .98, look: 'nez', mouth: 'shout' },
  dort: { slant: [.12, .12], open: 1, look: 'nez', mouth: 'flat', dort: 1 },
};
export function drawFace(ctx, S, e, talk = .6, blink = 0) {
  const u = S / 3.3 * 1.1; // pixels par unité
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d3974f'; ctx.fillRect(0, 0, S, S);
  ctx.setTransform(u, 0, 0, u, S / 2, S / 2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ink = '#0a0d14', W = .15, FIN = .13, line = (w, ...p) => { ctx.lineWidth = w; ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  ctx.strokeStyle = ink;
  const clos = blink; // le clignement : un nombre pour les deux yeux, ou [œil gauche, œil droit de l'image]
  [-1, 1].forEach((s, n) => {
    const blink = Array.isArray(clos) ? clos[n] : clos; ctx.save(); ctx.translate(s * .57, .05); ctx.scale(.95, .95);
    if (e.dort && blink > .85) { ctx.lineWidth = .18; ctx.beginPath(); ctx.moveTo(-.4, -.02); ctx.quadraticCurveTo(0, .34, .4, -.02); ctx.stroke(); ctx.restore(); return; } // endormi : un arc vers le bas
    if (e.laugh || (e.wink && s === 1)) { line(.19, [s * .4, -.24], [-s * .32, .02]); line(.155, [-s * .32, .02], [s * .4, .22]); ctx.restore(); return; } // > <
    if (e.round) { // grands yeux ronds, tournés vers le nez
      if (blink > .85) { line(.17, [-.38, .02], [.38, .02]); ctx.restore(); return; }
      const k = Math.max(.06, 1 - blink); ctx.beginPath(); ctx.ellipse(0, .0, .4, .43 * k, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(-s * .15, .03, .23, .29, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.lineWidth = .15;
      ctx.beginPath(); ctx.ellipse(0, .0, .4, .43 * k, 0, 0, 7); ctx.stroke(); ctx.restore(); return;
    }
    // L'œil de la planche : une paupière droite et épaisse, un grand noir, une bande blanche penchée.
    const op = e.open * (1 - blink), pente = Math.tan(e.slant[n]) * .42 * s, top = -.2 + .22 * blink, h = .5 * op, bas = top + Math.max(.03, h);
    const yL = top + pente * 1, yR = top - pente * 1, lid = x => yL + (yR - yL) * (x + .42) / .84;
    const cote = e.look === 'cote', d = cote ? -1 : -s; // d : côté du noir
    const forme = () => { ctx.beginPath(); ctx.moveTo(-.4, lid(-.4)); ctx.lineTo(.4, lid(.4)); if (cote) ctx.lineTo(.27, bas - .05); else ctx.lineTo(.37, bas - .16); ctx.quadraticCurveTo(cote ? .24 : .33, bas, .12, bas); ctx.lineTo(-.18, bas); ctx.quadraticCurveTo(-.35, bas, -.38, bas - .16); ctx.closePath(); };
    if (op > .12) {
      forme(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.save(); forme(); ctx.clip(); ctx.fillStyle = ink; ctx.beginPath();
      ctx.moveTo(d * .6, -.8); const m = cote ? -.08 : .03; ctx.lineTo(-d * (.16 + m), -.8); ctx.lineTo(-d * (.13 + m), top); ctx.quadraticCurveTo(-d * (.1 + m), top + h * .5, d * (.07 - m), bas + .02); ctx.lineTo(d * .6, bas + .02); ctx.fill(); ctx.restore();
      ctx.lineWidth = FIN; forme(); ctx.stroke(); if (cote && s > 0) line(.16, [.4, lid(.4)], [.29, bas - .05]);
      if (s < 0) line(FIN, [-.36, bas - .05], [-.47, bas - .11]); // petit cil, en bas à gauche
    }
    line(.205, [-.43, lid(-.43)], [.43, lid(.43)]);
    ctx.restore();
  });
  // Bouche
  const my = .58; ctx.lineWidth = W;
  const cavity = (w, h, tongue = 1, y = my - .13) => { // grande bouche ouverte : coins pointus, noir dedans, langue rose
    const p = () => { ctx.beginPath(); ctx.moveTo(-w, y - .02); ctx.quadraticCurveTo(0, y + .07, w, y - .02); ctx.bezierCurveTo(w * .95, y + h * .7, w * .55, y + h, 0, y + h); ctx.bezierCurveTo(-w * .55, y + h, -w * .95, y + h * .7, -w, y - .02); ctx.closePath(); };
    p(); ctx.fillStyle = '#15121a'; ctx.fill(); ctx.save(); p(); ctx.clip();
    if (tongue) { ctx.fillStyle = COL.tongue; ctx.beginPath(); ctx.ellipse(0, y + h * 1.02, w * .6, h * .52, 0, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.lineWidth = FIN; p(); ctx.stroke();
  };
  switch (e.mouth) {
    case 'tongue': {
      const clin = e.wink, x0 = clin ? -.5 : -.84, y0 = clin ? .5 : .44;
      ctx.save(); ctx.translate(.55, .42); ctx.rotate(-.3); ctx.scale(1.2, 1.02); ctx.beginPath(); ctx.moveTo(-.27, .0); ctx.lineTo(-.25, .22); ctx.bezierCurveTo(-.2, .58, .27, .56, .28, .2); ctx.lineTo(.26, -.04); ctx.closePath(); ctx.fillStyle = COL.tongue; ctx.fill(); ctx.lineWidth = FIN; ctx.stroke(); line(.115, [.01, .02], [.03, .22]); ctx.restore();
      ctx.lineWidth = W; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + .3, .74, .35, .72, .84, .3); ctx.stroke();
      line(W, [x0 - .08, y0 + .07], [x0 + .06, y0 - .1]); break;
    }
    case 'smile': ctx.beginPath(); ctx.moveTo(-.48, .5); ctx.bezierCurveTo(-.2, .66, .2, .64, .44, .46); ctx.stroke(); line(W, [.4, .4], [.5, .5]); break;
    case 'flat': ctx.beginPath(); ctx.moveTo(-.36, .55); ctx.quadraticCurveTo(0, .64, .36, .54); ctx.stroke(); break;
    case 'sad': ctx.beginPath(); ctx.moveTo(-.2, .66); ctx.quadraticCurveTo(-.02, .5, .2, .6); ctx.stroke(); break;
    case 'o': ctx.beginPath(); ctx.ellipse(0, .62, .2, .22, 0, 0, 7); ctx.fillStyle = '#15121a'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = COL.tongue; ctx.beginPath(); ctx.ellipse(0, .74, .15, .19, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, .62, .2, .22, 0, 0, 7); ctx.lineWidth = FIN; ctx.stroke(); break;
    case 'big': cavity(.52, .48); break;
    case 'shout': cavity(.44, .26 + .18 * talk, 1, .5); break;
    case 'talk': if (talk < .12) { ctx.beginPath(); ctx.moveTo(-.4, .48); ctx.quadraticCurveTo(0, .66, .42, .46); ctx.stroke(); } else cavity(.32 + .1 * talk, .12 + .32 * talk, talk > .3, .5); break;
  }
}

/* ---------- la mascotte ---------- */
let count = 0;
export function createMascot({ style = 'dessin', aa, faceSize = 1024 } = {}) {
  const root = new THREE.Group(), mats = makeMaterials(style), part = `m${++count}-`; let auto = 0;
  const add = (parent, geo, mat, piece, fin = 1) => { // piece : même nom = pas de trait entre les deux ; 0 = jamais de trait. fin : finesse du trait des petits détails
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m);
    if (piece === 0) m.userData.sansTrait = true; else m.userData.piece = part + (piece ?? auto++); m.userData.perso = true; m.userData.fin = fin;
    return m;
  };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  /* jambes et bottes */
  const legs = {};
  for (const s of [-1, 1]) {
    const leg = joint(root, s * 1.18, 2.75, 0);
    add(leg, sausage([V(0, .5, 0), V(0, -.5, 0)], .98, .95), mats.blue);
    add(leg, (() => { const g = fur({ rx: .74, rz: .78, r: .4, n: 11, phase: .3 }); g.translate(0, -.5, 0); return g; })(), mats.fur);
    const foot = joint(leg, 0, -1.05, 0);
    // Botte : tige, coque avant bombée, semelle.
    const boot = merge([
      sausage([V(0, .3, -.12), V(0, -.75, -.12)], 1.0, 1.05, 14, 28),
      (() => { const g = new THREE.SphereGeometry(1, 40, 28), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let y = P.getY(i); P.setXYZ(i, P.getX(i) * 1.42, y > 0 ? y * 1.15 : Math.max(y * 1.1, -.72), P.getZ(i) * 1.62); } g.computeVertexNormals(); g.translate(s * .06, -.98, .42); return g; })(),
    ]);
    add(foot, boot, mats.boot);
    const sole = lathe([[.001, .2], [1, .2], [1.04, .1], [1.04, -.1], [1, -.18], [.001, -.18]].reverse(), 1, 60); sole.scale(1.44, 1, 1.66); sole.translate(s * .06, -1.5, .42); add(foot, sole, mats.boot, undefined, .72);
    // Reflets crème dessinés sur la planche.
    const shine = (pts, r) => add(foot, sausage(pts, r, r, 20, 8), mats.fur, 0);
    const on = (ax, h, k = 1.02) => { const y = h, q = Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(y + .98) / 1.15) ** 2)); return V(s * .06 + Math.sin(ax) * 1.42 * q * k, y, .42 + Math.cos(ax) * 1.62 * q * k); };
    shine([-.95, -.6, -.2, .2, .6, .95].map(a => on(a, -1.18, 1.0)), .05);
    shine([.35, .62, .92, 1.15].map((a, i) => on(s * a, [-.12, -.2, -.38, -.62][i], 1.0)), .055);
    legs[s] = { leg, foot };
  }

  /* corps */
  const body = joint(root, 0, 3.4, 0);
  const prof = [[.02, 2.75], [.7, 2.72], [1.12, 2.55], [1.42, 2.2], [1.62, 1.7], [1.8, 1.1], [1.95, .5], [2.02, 0], [1.96, -.35], [1.5, -.6], [.02, -.65]];
  const SZ = .9, radius = y => { for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y <= y0 && y >= y1) return r0 + (r1 - r0) * (y0 - y) / (y0 - y1); } return 0; };
  const onBody = (x, y, k = 0) => { const r = radius(y) + k; return V(x, y, SZ * Math.sqrt(Math.max(0, r * r - x * x))); };
  add(body, lathe(new THREE.CatmullRomCurve3(prof.map(p => V(p[0], p[1], 0))).getPoints(60).map(p => [Math.max(.001, p.x), p.y]).reverse(), SZ), mats.blue);
  add(body, fur({ rx: 1.9, rz: 1.74, r: .46, n: 21, y: -.05, squash: .95 }), mats.fur);
  for (const s of [-1, 1]) add(body, sausage([onBody(s * .98, 2.35, .02), onBody(s * 1.12, 1.9, .05), onBody(s * 1.27, 1.45, .05), onBody(s * 1.5, 1.02, .02), V(s * 1.72, .9, .3)], .17, .15, 30, 12), mats.black, undefined, .72);
  if (aa) {
    const w = 1.5, h = w * 240 / 245, g = new THREE.PlaneGeometry(w, h, 30, 30), P = g.attributes.position, cy = 1.2;
    for (let i = 0; i < P.count; i++) { const q = onBody(P.getX(i), P.getY(i) + cy, .035); P.setXYZ(i, q.x, q.y, q.z); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, style === 'dessin' ? new THREE.MeshToonMaterial({ map: aa, transparent: true, gradientMap: SOFT }) : new THREE.MeshStandardMaterial({ map: aa, transparent: true, roughness: .5 }));
    m.receiveShadow = true; m.userData.sansTrait = true; body.add(m);
  }

  /* bras */
  const arms = {};
  for (const s of [-1, 1]) {
    const sh = joint(body, s * 1.32, 2.02, .02), up = 1.02;
    add(sh, sausage([V(0, 0, 0), V(0, -up, 0)], .6, .66, 12, 24), mats.blue, 'manche' + s);
    const el = joint(sh, 0, -up, 0);
    add(el, sausage([V(0, 0, 0), V(0, -.42, 0)], .66, .7, 8, 24), mats.blue, 'manche' + s);
    const wr = joint(el, 0, -.72, 0);
    add(wr, fur({ rx: .5, rz: .5, r: .37, n: 9, phase: .2 }), mats.fur);
    const hand = joint(wr, 0, -.28, 0);
    add(hand, merge([ball(V(0, -.46, 0), .66, 1, 1.02, .9, 30)]), mats.black);
    const thumb = joint(hand, -s * .34, -.34, .28); // pouce vers l'avant et l'intérieur
    add(thumb, sausage([V(0, 0, 0), V(-s * .3, -.22, .14)], .25, .27, 8, 16), mats.black, undefined, .72);
    const finger = joint(hand, 0, -.8, 0); add(finger, sausage([V(0, 0, 0), V(0, -.62, 0)], .25, .25, 8, 16), mats.black); finger.visible = false;
    arms[s] = { sh, el, wr, hand, thumb, finger };
  }

  /* tête */
  const neck = joint(body, 0, 2.62, 0), head = joint(neck, 0, 0, 0), O = V(0, 6.02, 0), H = (x, y, z) => V(x, y, z).sub(O);
  add(neck, (() => { const g = fur({ rx: 1.38, rz: 1.22, r: .47, n: 16, y: .4, phase: Math.PI / 16 }); g.translate(0, 0, .16); return g; })(), mats.fur);
  add(neck, sausage([V(0, .78, 1.72), V(0, .4, 1.9), V(0, -.02, 1.76)], .045, .045, 10, 8), new THREE.MeshBasicMaterial({ color: COL.ink }), 0);
  const hood = puffy(2.88, 2.78, 2.35, 40, .11); hood.translate(...H(0, 8.98, -.72).toArray());
  { const P = hood.attributes.position; for (let i = 0; i < P.count; i++) { const z = .5 + .12 * Math.max(0, P.getY(i)); if (P.getZ(i) > z) P.setZ(i, z); } }
  add(head, hood, mats.blue).receiveShadow = false;
  const ringG = fur({ rx: 2.46, rz: 2.0, r: .6, n: 18, soft: .5, phase: Math.PI / 2 }); // anneau de fourrure autour du visage
  ringG.rotateX(Math.PI / 2);
  { const P = ringG.attributes.position; for (let i = 0; i < P.count; i++) { const t = Math.max(0, -P.getY(i) / 2.4); P.setX(i, P.getX(i) * (1 + .5 * t * t)); P.setZ(i, P.getZ(i) * 1.12); } ringG.computeVertexNormals(); } // plus large en bas, comme sur la planche
  ringG.rotateX(.17); /* le haut avance, comme de profil sur la planche */ ringG.translate(...H(0, 8.42, .5).toArray());
  add(head, ringG, mats.fur);
  add(head, ball(H(0, 8.5, .15), 1, 2.3, 2.15, 1.2, 40), mats.hair);
  // Peau, avec le visage projeté de face
  const MENTON = 1.2, FC = H(0, 8.02, .72), faceG = ball(V(0, 0, 0), 1, 1.57, 1.5, 1.34, 64), uv = faceG.attributes.uv, FP = faceG.attributes.position;
  for (let i = 0; i < FP.count; i++) {
    const y = FP.getY(i);
    if (y < 0) FP.setY(i, -MENTON * (1 - (1 - Math.min(1, -y / 1.5)) ** 1.5)); // menton court et large, comme sur la planche
    uv.setXY(i, FP.getX(i) / 3.3 + .5, FP.getY(i) / 3.3 + .5);
    if (y > 0) FP.setY(i, y * 1.12); // front haut
  }
  faceG.computeVertexNormals(); faceG.translate(...FC.toArray());
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(faceSize, faceSize) : Object.assign(document.createElement('canvas'), { width: faceSize, height: faceSize });
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const faceMat = mats.skin.clone(); faceMat.color.set(0xffffff); faceMat.map = tex;
  add(head, faceG, faceMat);
  // Dreadlocks, relevées sur la planche officielle : une raie au milieu, 4 mèches courtes sur le front (la peau monte en pointe entre elles),
  // puis des mèches longues qui s'écartent et tombent devant la fourrure. [points x, y depuis la racine], perles (hauteur), épaisseur
  const strands = [
    { p: [[-1.2, 9.6], [-1.78, 8.95], [-2.06, 8.15], [-2.1, 7.25]] },
    { p: [[1.2, 9.6], [1.74, 8.95], [2.02, 8.15], [2.06, 7.05]] },
    { p: [[-.85, 9.8], [-1.54, 9.05], [-1.82, 8.1], [-1.78, 6.8]], b: [8.12] },
    { p: [[.9, 9.8], [1.5, 9.05], [1.78, 8.1], [1.74, 6.65]], b: [7.78] },
    { p: [[-1.4, 8.7], [-1.42, 8.0], [-1.3, 7.2], [-.98, 6.5]] },
    { p: [[-.6, 9.9], [-1.24, 9.1], [-1.43, 8.0], [-1.4, 6.12]], b: [7.72] },
    { p: [[.7, 9.9], [1.24, 9.1], [1.4, 8.0], [1.28, 6.15]], b: [6.98] },
    { p: [[-.3, 10.05], [-.72, 9.56], [-1.02, 9.1], [-1.16, 8.74]], r: .2 },
    { p: [[.42, 10.05], [.76, 9.54], [.96, 9.1], [1.06, 8.74]], r: .2 },
    { p: [[0, 10.15], [-.22, 9.46], [-.45, 9.08], [-.52, 8.7]], r: .2 },
    { p: [[.13, 10.15], [.32, 9.46], [.43, 9.06], [.45, 8.66]], r: .2 },
  ];
  const locks = [], bosse = (x, y, cx, cy, rx, ry, z, rz) => { const a = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; return a > 0 ? z + rz * Math.sqrt(a) : -9; };
  // Ce qu'il y a devant, à cet endroit : la peau, les cheveux, la fourrure de la capuche ou le col.
  const devant = (x, y, max) => Math.max(.9, Math.min(max, bosse(x, y, 0, 8.02, 1.57, y > 8.02 ? 1.68 : MENTON, .72, 1.34)), bosse(x, y, 0, 8.5, 2.3, 2.15, .15, 1.2), Math.hypot(x / 1.92, (y - 8.36) / 1.5) > 1 && y < 8.6 ? 1.1 + (y - 8.42) * .17 : 0, y < 6.95 ? bosse(x, 0, 0, 0, 1.95, 1, .16, 1.7) : 0);
  strands.forEach(({ p, b = [], r = .205 }, k) => {
    const plan = new THREE.CatmullRomCurve3(p.map(([x, y]) => V(x, y, 0))), n = 12, brut = [];
    for (let i = 0; i <= n; i++) { const q = plan.getPoint(i / n); q.z = devant(q.x, q.y, k > 6 ? 9 : k > 4 ? 1.42 : 1.15) + r * (k > 6 ? .55 : .7) - (i ? 0 : .3); brut.push(q); } // la racine rentre sous la fourrure
    let lisse = brut; for (let f = 0; f < 2; f++) lisse = lisse.map((q, i) => { const a = lisse[Math.max(0, i - 1)].z, c = lisse[Math.min(n, i + 1)].z; return V(q.x, q.y, i ? Math.max(q.z, (a + q.z + c) / 3) : q.z); });
    const o = lisse[0], g = joint(head, ...H(o.x, o.y, o.z).toArray()), pts = lisse.map(q => q.clone().sub(o));
    add(g, sausage(pts, r * .95, r * 1.04, 36, 14), mats.hair, undefined, .6);
    const c = new THREE.CatmullRomCurve3(pts);
    for (const y of b) { let t = 0; while (t < 1 && c.getPoint(t).y + o.y > y) t += .01; const m = add(g, new THREE.CylinderGeometry(r + .035, r + .035, .36, 20), mats.white, undefined, .4); m.position.copy(c.getPoint(t)); m.quaternion.setFromUnitVectors(V(0, -1, 0), c.getTangent(t)); }
    locks.push({ g, len: o.y - lisse[n].y, x: o.x });
  });

  head.userData.yeux = [0, 1.94, 2]; // le milieu des yeux, dans le repère de la tête : sert à les placer à l'image (verifs/place.py)
  const api = {
    root, body, head, neck, arms, legs, locks, mats, faceMat, onBody, // onBody(x, y, dessus) : un point sur la parka, pour y poser une chaîne
    face(name, talk, blink) { drawFace(ctx, faceSize, typeof name === 'string' ? EXPR[name] : name, talk, blink); tex.needsUpdate = true; },
    // Pose : angles en radians. bras : [écart, avant, coude, torsion]
    pose(p = {}) {
      root.position.y = p.y ?? 0; body.rotation.set(p.bend ?? 0, p.twist ?? 0, p.lean ?? 0); body.scale.set(1 + (p.squash ?? 0) * .5, 1 - (p.squash ?? 0), 1 + (p.squash ?? 0) * .5);
      head.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      for (const s of [-1, 1]) {
        const a = (s < 0 ? p.right : p.left) ?? [.52, .05, .12, 0], A = arms[s];
        A.sh.rotation.set(-a[1], 0, s * a[0], 'ZXY'); A.el.rotation.set(-(a[4] ?? .2), 0, s * a[2]); A.wr.rotation.set(0, a[3] ?? 0, 0);
        A.finger.visible = !!a[5]; A.thumb.rotation.set(0, 0, a[6] ?? 0);
        const l = (s < 0 ? p.legR : p.legL) ?? [0, 0, 0]; legs[s].leg.rotation.set(-l[0], 0, s * l[1]); legs[s].foot.rotation.set(l[2] ?? 0, 0, 0); legs[s].leg.position.y = 2.75 + (l[3] ?? 0);
      }
    },
    // Les dreadlocks suivent la tête avec un léger retard (oscillation douce, calculée à partir du temps).
    sway(t, k = 1) { locks.forEach((l, i) => { l.g.rotation.set(.03 * k * Math.sin(t * 2.6 + i), 0, .05 * k * Math.sin(t * 2.1 + l.x)); }); },
    dispose() { root.traverse(o => { o.geometry?.dispose(); }); Object.values(mats).forEach(m => m.dispose()); },
  };
  api.face('malicieux'); api.pose();
  return api;
}

export const POSES = {
  debout: {},
  coucou: { right: [1.95, .62, .7, 0, .1, 0, .4], tilt: .1, lean: .03 },
  pointe: { right: [1.35, .75, .15, 0, .1, 1], lean: -.04, tilt: -.08, turn: -.18 },
  fete: { right: [1.95, .35, .5, 0, .1], left: [1.95, .35, .5, 0, .1], legL: [0, .12, 0], legR: [0, .12, 0], nod: -.12 },
  croise: { right: [.25, .85, -1.25, 0, .55], left: [.25, .7, -1.2, 0, .5], tilt: .08 },
  explique: { right: [.7, .75, .35, 0, 1.0], left: [.7, .75, .35, 0, 1.0], nod: .02 },
};
