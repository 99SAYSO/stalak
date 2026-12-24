// La mascotte Stalak en 3D, entièrement en code (three.js), d'après la planche officielle
// docs/marque/mascotte/reference-360-expressions.png. 1 unité = 1/11,45 de sa hauteur ; pieds à y = 0, regard vers +z.
// Rien ne dépend de l'horloge : on donne une pose, une expression et un temps, l'image est toujours la même.
import * as THREE from 'three';

export const COL = { blue: 0x3b86ea, fur: 0xfbf5e8, skin: 0xd3974f, ink: 0x0a0d14, black: 0x2b2b31, white: 0xffffff, tongue: '#e0609a' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- petites géométries ---------- */
function merge(list) {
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

function ball(c, r, sx = 1, sy = 1, sz = 1, seg = 22) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * .7));
  g.scale(sx, sy, sz); g.translate(c.x, c.y, c.z);
  return g;
}

// Bourrelet de fourrure : des boules le long d'un anneau. La lumière suit l'anneau entier, pour rester douce.
function fur({ rx, rz, r, n, y = 0, squash = 1, phase = 0, soft = .55, wobble = .07 }) {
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
function puffy(rx, ry, rz, bumps, amp) {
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
function sausage(pts, r0, r1 = r0, seg = 26, rad = 12, flat = 1) {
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

function lathe(profile, sz, seg = 72) {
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
    black: mk(COL.black, { rough: .5 }), boot: mk(COL.black, { rough: .16, coat: 1 }), white: mk(COL.white, { rough: .35 }), hair: mk(toon ? 0x2c2b30 : 0x17171c, { rough: .6 }),
  };
}
/* ---------- le visage : dessiné à plat, posé sur la peau ---------- */
export const EXPR = {
  malicieux: { slant: .16, open: .72, look: -.1, mouth: 'tongue' },
  fier: { slant: .16, open: .8, look: -.1, mouth: 'smile' },
  neutre: { slant: .06, open: .66, look: -.1, mouth: 'flat' },
  colere: { slant: .36, open: .78, look: 0, mouth: 'grit' },
  surpris: { slant: -.05, open: 1.35, look: 0, round: 1, mouth: 'o' },
  triste: { slant: -.2, open: .62, look: 0, mouth: 'sad' },
  rire: { slant: 0, open: 0, laugh: 1, mouth: 'big' },
  clin: { slant: .14, open: .8, look: -.1, wink: 1, mouth: 'tongue' },
  parle: { slant: .1, open: .86, look: -.05, mouth: 'talk' },
  crie: { slant: .3, open: 1, look: 0, mouth: 'shout' },
};
export function drawFace(ctx, S, e, talk = .6, blink = 0) {
  const u = S / 3.3 * 1.1; // pixels par unité
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d3974f'; ctx.fillRect(0, 0, S, S);
  ctx.setTransform(u, 0, 0, u, S / 2, S / 2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ink = '#0a0d14', W = .135;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * .56, .02);
    ctx.strokeStyle = ink; ctx.fillStyle = ink;
    if (e.laugh || (e.wink && s === 1)) { // > <
      ctx.lineWidth = .13; ctx.beginPath(); ctx.moveTo(s * .33, -.2); ctx.lineTo(-s * .26, .02); ctx.lineTo(s * .33, .22); ctx.stroke(); ctx.restore(); continue;
    }
    const op = e.open * (1 - blink); ctx.rotate(s * -e.slant);
    if (e.round) { // grands yeux ronds
      ctx.lineWidth = .1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, .03, .37, .43 * Math.max(.08, 1 - blink), 0, 0, 7); ctx.fill(); ctx.stroke();
      if (blink < .8) { ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(-.02, .04, .2, .24, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(.05, -.05, .06, 0, 7); ctx.fill(); }
      ctx.restore(); continue;
    }
    const h = Math.max(.02, .5 * op), top = -.17;
    const shape = () => { ctx.beginPath(); ctx.moveTo(-.37, top); ctx.lineTo(.37, top); ctx.bezierCurveTo(.38, top + h * .75, .2, top + h * 1.18, 0, top + h * 1.15); ctx.bezierCurveTo(-.22, top + h * 1.15, -.38, top + h * .75, -.37, top); ctx.closePath(); };
    if (op > .1) {
      shape(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.save(); shape(); ctx.clip();
      // Grosse pupille : le blanc reste surtout du côté droit, comme sur la planche.
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(e.look, top + h * .5, .2, Math.max(.26, h * .72), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(e.look + .07, top + h * .4, .045, .06, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.lineWidth = .08; shape(); ctx.stroke();
    }
    ctx.lineWidth = .155; ctx.beginPath(); ctx.moveTo(-.44, top - .01); ctx.lineTo(.44, top - .01); ctx.stroke();
    ctx.restore();
  }
  // Bouche
  const my = .62; ctx.strokeStyle = ink; ctx.lineWidth = W; ctx.fillStyle = ink;
  const smile = (x0, x1, d, tick = 1) => { ctx.beginPath(); ctx.moveTo(x0, my - .06); ctx.quadraticCurveTo((x0 + x1) / 2, my + d, x1, my - .04); ctx.stroke(); if (tick) { ctx.beginPath(); ctx.moveTo(x0 - .08, my + .03); ctx.lineTo(x0 + .06, my - .14); ctx.stroke(); } };
  const cavity = (w, h, tongue = 1, teeth = 1) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(-w, my - .1); ctx.quadraticCurveTo(0, my - .1 - h * .12, w, my - .1); ctx.bezierCurveTo(w * .95, my + h * .75, w * .5, my + h, 0, my + h); ctx.bezierCurveTo(-w * .5, my + h, -w * .95, my + h * .75, -w, my - .1); ctx.closePath(); };
    p(); ctx.fillStyle = '#3a1020'; ctx.fill(); ctx.save(); p(); ctx.clip();
    if (tongue) { ctx.fillStyle = COL.tongue; ctx.beginPath(); ctx.ellipse(0, my + h * 1.02, w * .62, h * .5, 0, 0, 7); ctx.fill(); }
    if (teeth) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, my - .3, w * 2, .2 + Math.min(.12, h * .22)); }
    ctx.restore(); ctx.lineWidth = .1; p(); ctx.stroke();
  };
  switch (e.mouth) {
    case 'tongue': {
      ctx.save(); ctx.translate(.42, my + .06); ctx.rotate(-.18); ctx.beginPath(); ctx.moveTo(-.19, -.08); ctx.lineTo(-.17, .16); ctx.bezierCurveTo(-.15, .4, .2, .4, .21, .14); ctx.lineTo(.2, -.12); ctx.closePath(); ctx.fillStyle = COL.tongue; ctx.lineWidth = .1; ctx.fill(); ctx.stroke(); ctx.lineWidth = .06; ctx.beginPath(); ctx.moveTo(.0, 0); ctx.lineTo(.03, .15); ctx.stroke(); ctx.restore();
      ctx.lineWidth = W; smile(-.62, .66, .27); break;
    }
    case 'smile': smile(-.55, .55, .24); break;
    case 'flat': ctx.beginPath(); ctx.moveTo(-.34, my); ctx.quadraticCurveTo(0, my + .07, .36, my - .02); ctx.stroke(); break;
    case 'sad': ctx.beginPath(); ctx.moveTo(-.26, my + .12); ctx.quadraticCurveTo(0, my - .12, .26, my + .12); ctx.stroke(); break;
    case 'o': ctx.beginPath(); ctx.ellipse(0, my + .08, .17, .21, 0, 0, 7); ctx.fillStyle = '#3a1020'; ctx.fill(); ctx.lineWidth = .09; ctx.stroke(); break;
    case 'grit': { ctx.beginPath(); ctx.roundRect(-.42, my - .1, .84, .27, .1); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = .09; ctx.stroke(); ctx.lineWidth = .045; ctx.beginPath(); for (const x of [-.2, 0, .2]) { ctx.moveTo(x, my - .1); ctx.lineTo(x, my + .17); } ctx.moveTo(-.42, my + .035); ctx.lineTo(.42, my + .035); ctx.stroke(); break; }
    case 'big': cavity(.56, .5); break;
    case 'shout': cavity(.5, .3 + .34 * talk); break;
    case 'talk': talk < .12 ? smile(-.42, .46, .2) : cavity(.34 + .1 * talk, .08 + .4 * talk, talk > .4, talk > .25); break;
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
  add(neck, (() => { const g = fur({ rx: 1.38, rz: 1.22, r: .47, n: 16, y: .12, phase: Math.PI / 16 }); g.translate(0, 0, .16); return g; })(), mats.fur);
  add(neck, sausage([V(0, .5, 1.72), V(0, .12, 1.9), V(0, -.3, 1.76)], .045, .045, 10, 8), new THREE.MeshBasicMaterial({ color: COL.ink }), 0);
  const hood = puffy(2.84, 2.9, 2.35, 40, .11); hood.translate(...H(0, 8.86, -.72).toArray());
  { const P = hood.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) > .5) P.setZ(i, .5); }
  add(head, hood, mats.blue).receiveShadow = false;
  const ringG = fur({ rx: 2.3, rz: 2.24, r: .6, n: 19, soft: .5, phase: Math.PI / 2 }); // anneau de fourrure autour du visage
  ringG.rotateX(Math.PI / 2); ringG.rotateX(-.07); ringG.translate(...H(0, 8.4, .62).toArray());
  add(head, ringG, mats.fur);
  add(head, ball(H(0, 8.5, .12), 1, 2.2, 2.12, 1.1, 40), mats.hair);
  // Peau, avec le visage projeté de face
  const FC = H(0, 8.02, .5), faceG = ball(V(0, 0, 0), 1, 1.62, 1.5, 1.34, 64), uv = faceG.attributes.uv, FP = faceG.attributes.position;
  for (let i = 0; i < FP.count; i++) uv.setXY(i, FP.getX(i) / 3.3 + .5, FP.getY(i) / 3.3 + .5);
  faceG.translate(...FC.toArray());
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(faceSize, faceSize) : Object.assign(document.createElement('canvas'), { width: faceSize, height: faceSize });
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const faceMat = mats.skin.clone(); faceMat.color.set(0xffffff); faceMat.map = tex;
  add(head, faceG, faceMat);
  // Dreadlocks : [x départ, y départ, x bout, y bout, avancée, perle]
  const strands = [
    [-1.02, 9.85, -1.2, 8.5, 0], [-.52, 10.1, -.74, 8.86, 0], [-.04, 10.15, -.2, 8.66, 0], [.42, 10.1, .46, 8.92, 0], [.92, 9.95, 1.12, 8.6, 0],
    [-1.4, 9.6, -1.62, 7.62, .06, .74], [-1.75, 9.35, -2.12, 6.95, .12, .6], [-1.85, 8.9, -2.2, 7.7, .04], [-1.3, 9.2, -1.5, 6.5, .24, .76],
    [1.42, 9.6, 1.66, 7.55, .06, .7], [1.75, 9.35, 2.12, 6.85, .12, .56], [1.85, 8.9, 2.2, 7.55, .04], [1.32, 9.2, 1.56, 6.35, .24, .8],
  ];
  const locks = [];
  for (const [x0, y0, x1, y1, f, bead] of strands) {
    const g = joint(head, ...H(x0, y0, 1.0).toArray()), skinZ = (x, y) => { const a = 1 - (x / 1.62) ** 2 - ((y - 8.02) / 1.5) ** 2; return a > 0 ? .5 + 1.34 * Math.sqrt(a) : .5; };
    const pts = [], n = 6; for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * (t + .18 * Math.sin(t * Math.PI)), y = y0 + (y1 - y0) * t;
      const z = Math.max(skinZ(x, y) + .1, .95 + .5 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) + f * 1.4);
      pts.push(V(x - x0, y - y0, z - 1.0));
    }
    const s = sausage(pts, .185, .21, 30, 14); add(g, s, mats.hair, undefined, .62);
    if (bead) { const c = new THREE.CatmullRomCurve3(pts), p = c.getPoint(bead), t = c.getTangent(bead), b = new THREE.CylinderGeometry(.265, .265, .3, 20); const m = add(g, b, mats.white, undefined, .55); m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, -1, 0), t); }
    locks.push({ g, len: y0 - y1, x: x0 });
  }

  const api = {
    root, body, head, neck, arms, legs, locks, mats, faceMat,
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
