// Les 3 décors 3D des vidéos explicatives, en code : l'igloo studio, la banquise aux deux téléphones, la montagne aux boules de neige.
// Chaque décor rend un groupe, ses lumières et une fonction anime(t) calculée à partir du temps (aucun hasard, aucune horloge).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RAMP = (() => { const a = [150, 150, 158, 188, 226, 250, 255, 255].flatMap(v => [v, v, v, 255]), t = new THREE.DataTexture(new Uint8Array(a), 8, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const cache = {};
export const toon = (color, emissive = 0, k = 1) => cache[color + '-' + emissive + '-' + k] ??= new THREE.MeshToonMaterial({ color, gradientMap: RAMP, emissive, emissiveIntensity: k });
export const neon = (color, k = 2.2) => { const m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(k); return m; };

export function put(parent, geo, mat, pos = [0, 0, 0], { rot, piece, trait = true, ombre = true } = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = ombre; if (piece) m.userData.piece = piece; if (!trait) m.userData.sansTrait = true; parent.add(m); return m;
}
export const rbox = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);

// Ciel : dégradé, étoiles et aurores dessinées dans la couleur (pas de texture).
export function sky(top, mid, low, { stars = 0, aurora = 0, clouds = 0, sun } = {}) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) }, st: { value: stars }, au: { value: aurora }, cl: { value: clouds }, t: { value: 0 }, sun: { value: sun ? V(...sun).normalize() : V(0, -1, 0) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 a, b, c, sun; uniform float st, au, cl, t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec3 q = normalize(d); float y = q.y; vec3 o = mix(c, b, smoothstep(-.05, .28, y)); o = mix(o, a, smoothstep(.22, .8, y));
        vec2 s = vec2(atan(q.x, -q.z), y);
        if (st > 0.) { vec2 g = s * vec2(38., 46.), i = floor(g), f = fract(g) - .5; float r = h(i); vec2 off = (vec2(h(i + 3.), h(i + 7.)) - .5) * .7; float sz = .05 + .1 * h(i + 11.); o += st * step(.72, r) * smoothstep(sz, sz * .4, length(f - off)) * smoothstep(.05, .3, y) * (.75 + .25 * sin(t * 2. + r * 40.)) * 1.3; }
        if (au > 0.) for (int k = 0; k < 3; k++) { float fk = float(k), x = s.x + fk * .8; float w = .24 + fk * .13 + .06 * sin(x * 3.1 + t * .25) + .035 * sin(x * 8.3 - t * .35); float u = (y - w) / (.30 + .06 * fk); float ray = .35 + .65 * pow(n(vec2(x * 34. + sin(y * 5.) * .6, t * .35 + fk * 5.)), 1.4) + .25 * n(vec2(x * 90., fk)); float band = smoothstep(-.02, .05, u) * exp(-max(u, 0.) * 3.6) * step(-.02, u) * ray * (.6 + .4 * sin(x * 2.2 + fk * 2.)); vec3 c0 = k == 1 ? vec3(.2, .85, 1.) : vec3(.2, 1., .62), c1 = k == 1 ? vec3(.45, .35, 1.) : vec3(.75, .3, 1.); o += au * band * mix(c0, c1, smoothstep(.12, .75, u)) * 1.05; }
        if (cl > 0.) { float v = 0.; for (int k = 0; k < 9; k++) { float fk = float(k); vec2 ce = vec2(-1.7 + fk * .43 + .1 * sin(fk * 5.), .2 + .16 * h(vec2(fk, 2.))); for (int j = 0; j < 4; j++) { float fj = float(j); vec2 p = ce + vec2((fj - 1.5) * .075, .018 * sin(fj * 2. + fk)); float rr = .045 + .02 * h(vec2(fk, fj)); v = max(v, smoothstep(rr, rr - .006, length((s - p) * vec2(1., 1.2))) * step(ce.y - .02, y)); } } o = mix(o, vec3(1.), v * cl); }
        float sd = dot(q, sun); o += vec3(1., .95, .8) * (smoothstep(.9965, .9975, sd) + .28 * pow(max(sd, 0.), 40.));
        gl_FragColor = vec4(o, 1.); }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 32), m); o.userData.sansTrait = true; o.renderOrder = -10; o.anime = t => { m.uniforms.t.value = t; }; return o;
}

// Tas de neige : une demi-boule aplatie et bosselée.
export function pile(rx, ry, rz, seed = 1, amp = .16) {
  const g = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), k = 1 + amp * (Math.sin(a * 3 + seed) * .5 + Math.sin(a * 5 + seed * 2.3) * .35 + Math.sin(y * 6 + a * 2 + seed) * .25); P.setXYZ(i, x * rx * k, y * ry * (1 + amp * .6 * Math.sin(x * 3 + seed) * Math.cos(z * 3)), z * rz * k); }
  g.computeVertexNormals(); return g;
}
export function relief(w, d, f, n = 110) { const g = new THREE.PlaneGeometry(w, d, n, n); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, f(P.getX(i), P.getZ(i))); g.computeVertexNormals(); return g; }
export function icicles(parent, x0, x1, y, z, n, seed, len = 1, col = 0xd6ecff) { const r = rng(seed); for (let i = 0; i < n; i++) { const h = len * (.35 + r() * .9), q = .2 + .08 * r() + h * .06; put(parent, new THREE.ConeGeometry(q, h, 12), toon(col), [x0 + (x1 - x0) * (i + .5) / n, y - h / 2, z + (r() - .5) * .15], { rot: [Math.PI, 0, 0], piece: 'glacons' + seed }); } }
export function flakes(n, box, seed, size) {
  const r = rng(seed), p0 = [], sp = []; for (let i = 0; i < n; i++) { p0.push((r() - .5) * box[0], r() * box[1], (r() - .5) * box[2]); sp.push(.5 + r() * .9, r() * 6.28); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p0.slice(), 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: size }, h: { value: 1000 } }, vertexShader: 'uniform float s, h; varying float f; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); f = smoothstep(2., 7., -v.z); gl_PointSize = s * h / -v.z * (.6 + .8 * fract(position.x * 7.3)); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float f; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., 1., 1., smoothstep(.5, .3, d) * .92 * f); }' });
  const o = new THREE.Points(g, m); o.userData.sansTrait = true; o.frustumCulled = false;
  o.anime = (t, px) => { if (px) m.uniforms.h.value = px; const P = g.attributes.position; for (let i = 0; i < n; i++) { const y = p0[i * 3 + 1] - t * sp[i * 2]; P.setXYZ(i, p0[i * 3] + Math.sin(t * .8 + sp[i * 2 + 1]) * .5, ((y % box[1]) + box[1]) % box[1], p0[i * 3 + 2]); } P.needsUpdate = true; };
  return o;
}
export function pine(parent, x, y, z, s, seed) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = seed; parent.add(g); const id = 'sapin' + seed;
  put(g, cyl(.22, .3, 1.2, 12), toon(0x5b3b2a), [0, .5, 0], { piece: id + 't' });
  [[1.7, 2.0, 1.5], [1.35, 1.8, 2.65], [.95, 1.6, 3.75]].forEach(([r, h, yy], i) => {
    const c = new THREE.ConeGeometry(r, h, 40, 6), P = c.attributes.position; for (let k = 0; k < P.count; k++) { const a = Math.atan2(P.getZ(k), P.getX(k)), q = (h / 2 - P.getY(k)) / h; const w = 1 + .13 * q * Math.sin(a * 9 + i); P.setXYZ(k, P.getX(k) * w, P.getY(k) - .12 * q * Math.abs(Math.sin(a * 4.5 + i)), P.getZ(k) * w); } c.computeVertexNormals();
    put(g, c, toon(0x1d6a78), [0, yy, 0], { piece: id + i });
    const c2 = new THREE.ConeGeometry(r * .66, h * .62, 40, 6), Q = c2.attributes.position; for (let k = 0; k < Q.count; k++) { const a = Math.atan2(Q.getZ(k), Q.getX(k)), q = (h * .31 - Q.getY(k)) / (h * .62); Q.setY(k, Q.getY(k) - .28 * q * (.5 + .5 * Math.sin(a * 7 + i * 2))); Q.setX(k, Q.getX(k) * (1 + .1 * q)); Q.setZ(k, Q.getZ(k) * (1 + .1 * q)); } c2.computeVertexNormals();
    put(g, c2, toon(0xf4f9ff), [0, yy + h * .245, 0], { piece: id + 'n' + i });
  });
}
export function light(group, { key = 0xffffff, ki = 1.75, pos = [-7, 16, 13], hs = 0xffffff, hg = 0x9cc4ff, hi = 1.6, span = 13 }) {
  const k = new THREE.DirectionalLight(key, ki); k.position.set(...pos); k.target.position.set(0, 4, 0); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 60 }); k.shadow.normalBias = .1; k.shadow.bias = -.0005; k.shadow.radius = 3;
  group.add(k, k.target, new THREE.HemisphereLight(hs, hg, hi)); return k;
}
export const lamp = (group, color, i, p, dist = 14) => { const l = new THREE.PointLight(color, i, dist, 1.6); l.position.set(...p); group.add(l); return l; };

/* ---------- écrans dessinés ---------- */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.redraw = (...a) => { draw(x, w, h, ...a); t.needsUpdate = true; }; t.redraw(); return t; }
const cover = (x, im, X, Y, W, H) => { const s = Math.max(W / im.width, H / im.height), w = W / s, h = H / s; x.drawImage(im, (im.width - w) / 2, (im.height - h) / 2, w, h, X, Y, W, H); };
function ecranMontage(ims) {
  return canvasTex(1280, 760, (x, w, h) => {
    x.fillStyle = '#0c1a33'; x.fillRect(0, 0, w, h); x.fillStyle = '#132a52'; x.fillRect(0, 0, w, 70);
    ['#ff5b6e', '#ffd23f', '#3ddc97'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(44 + i * 40, 35, 12, 0, 7); x.fill(); });
    x.save(); x.beginPath(); x.roundRect(500, 95, 215, 330, 18); x.clip(); cover(x, ims[1], 500, 95, 215, 330); x.restore();
    ims.forEach((im, i) => { x.save(); x.beginPath(); x.roundRect(60 + i * 135, 110, 118, 200, 14); x.clip(); cover(x, im, 60 + i * 135, 110, 118, 200); x.restore(); x.lineWidth = 7; x.strokeStyle = ['#ffd23f', '#ff7eb6', '#5fd0ff'][i]; x.beginPath(); x.roundRect(60 + i * 135, 110, 118, 200, 14); x.stroke(); });
    x.fillStyle = '#1a3767'; for (let i = 0; i < 5; i++) { x.beginPath(); x.roundRect(770, 110 + i * 62, 430 - (i % 3) * 70, 40, 12); x.fill(); }
    const r = rng(5); let X = 40; const cs = ['#ffd23f', '#ff7eb6', '#5fd0ff']; let k = 0;
    while (X < w - 50) { const W = 26 + r() * 62; x.fillStyle = cs[k++ % 3]; x.beginPath(); x.roundRect(X, 470, Math.min(W, w - 45 - X), 92, 9); x.fill(); X += W + 6; }
    for (let i = 0; i < 150; i++) { const q = 12 + 62 * Math.abs(Math.sin(i * .5) * Math.sin(i * .13 + 1)) * (.5 + r() * .5); x.fillStyle = '#7fc4ff'; x.fillRect(40 + i * 8, 650 - q / 2 - 4, 5, q + 8); }
    x.fillStyle = '#fff'; x.fillRect(612, 445, 7, 280); x.beginPath(); x.moveTo(596, 440); x.lineTo(635, 440); x.lineTo(615, 466); x.fill();
  });
}
// Le téléphone montre une vraie prise, avec les repères d'un fil de vidéos courtes.
export function ecranTelephone(im, { likes = '', titre = '' } = {}) {
  return canvasTex(720, 1440, (x, w, h, other) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); cover(x, other || im, 0, 0, w, h); const g = x.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); x.fillStyle = g; x.fillRect(0, h * .7, w, h * .3);
    x.fillStyle = '#fff'; x.strokeStyle = 'rgba(10,13,20,.55)'; x.lineWidth = 6; const cx = w - 75;
    x.save(); x.translate(cx, 760); x.beginPath(); x.moveTo(0, 38); x.bezierCurveTo(-75, -12, -40, -66, 0, -28); x.bezierCurveTo(40, -66, 75, -12, 0, 38); x.fill(); x.restore();
    x.beginPath(); x.ellipse(cx, 905, 43, 36, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - 5, 930); x.lineTo(cx + 34, 960); x.lineTo(cx + 26, 920); x.fill();
    x.beginPath(); x.moveTo(cx - 42, 1072); x.lineTo(cx + 4, 1018); x.lineTo(cx + 4, 1043); x.quadraticCurveTo(cx + 46, 1050, cx + 44, 1100); x.quadraticCurveTo(cx + 30, 1072, cx + 4, 1076); x.lineTo(cx + 4, 1100); x.fill();
    x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(40, h - 190, 260, 26, 13); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.roundRect(40, h - 145, 400, 22, 11); x.fill();
  });
}
export function telephone(tex, { w = 4.6, h = 9.2, coque = 0x14161f } = {}) {
  const g = new THREE.Group(), id = 'tel' + g.uuid; put(g, rbox(w, h, .55, .5), toon(coque), [0, 0, 0], { piece: id });
  const s = new THREE.Shape(), W = w - .42, H = h - .42, r = .42; s.moveTo(-W / 2 + r, -H / 2); s.lineTo(W / 2 - r, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r); s.lineTo(W / 2, H / 2 - r); s.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2); s.lineTo(-W / 2 + r, H / 2); s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r); s.lineTo(-W / 2, -H / 2 + r); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
  const e = new THREE.ShapeGeometry(s, 12), P = e.attributes.position, U = e.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / W + .5, P.getY(i) / H + .5);
  g.ecran = put(g, e, new THREE.MeshBasicMaterial({ map: tex }), [0, 0, .285], { ombre: false, piece: id + 'e' });
  put(g, rbox(1.1, .26, .06, .12), toon(0x05060a), [0, H / 2 - .32, .3], { ombre: false, piece: id + 'c' }); return g;
}

/* ---------- 1. L'igloo studio, la nuit ---------- */
export function iglooStudio({ prises }) {
  const g = new THREE.Group(), r = rng(3), an = [], R = 12.5;
  g.fond = new THREE.Color(0x0b2350); light(g, { key: 0xcfe4ff, ki: 1.15, pos: [-6, 15, 14], hs: 0xa9cfff, hg: 0x27509a, hi: 1.25 });
  const s = sky(0x071a45, 0x15469a, 0x3f8fe0, { stars: 1, aurora: 1.2 }); g.add(s); an.push(s.anime);
  // Mur de blocs de glace, ouvert sur le ciel, avec de la neige posée dessus.
  for (let j = 0; j < 7; j++) {
    const ph = j / 9 * 1.32, y = Math.sin(ph) * R * 1.12, q = Math.cos(ph) * R, n = Math.max(10, Math.round(30 * Math.cos(ph))), h = R * 1.12 * 1.32 / 9;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i + (j % 2) * .5) / n * Math.PI * 2, p = V(Math.sin(a) * q, y + h / 2, Math.cos(a) * q); if (p.z > 5.5 || (j > 5 && p.z > -1)) continue;
      const tint = [0x4b8ad6, 0x5a9be4, 0x6baaf0, 0x427ecb][Math.floor(r() * 4)], w = 2 * Math.PI * q / n;
      const m = put(g, rbox(w * .98, h * .99, 1.1, .2), toon(tint), p.toArray(), { ombre: false, piece: `bloc${j}-${i}` }); m.receiveShadow = true; m.lookAt(0, y * .55, 0);
      if (j === 6) put(g, pile(w * .72, .75 + .5 * r(), 1.15, i + 20, .1), toon(0xf4f9ff), [p.x, p.y + h * .36, p.z], { piece: 'neigehaut', ombre: false });
    }
  }
  // Sol de neige tassée et tapis
  put(g, relief(40, 40, (x, z) => .12 * Math.sin(x * .7) * Math.cos(z * .6)), toon(0xe6f2ff), [0, -.15, 0], { piece: 'sol' });
  put(g, cyl(5.0, 5.0, .16, 64), toon(0x1f6fd6), [0, .08, 1.2]); put(g, cyl(4.35, 4.35, .18, 64), toon(0xfbf5e8), [0, .09, 1.2]); put(g, cyl(3.9, 3.9, .2, 64), toon(0x2b84ee), [0, .1, 1.2]);
  // Bureau en glace, écran de montage, enceintes
  const d = new THREE.Group(); d.position.set(-4.6, 0, -4.7); d.rotation.y = .42; g.add(d);
  put(d, rbox(7.6, .55, 3, .2), toon(0xf4f9ff), [0, 3.6, 0]); for (const x of [-3.1, 3.1]) put(d, rbox(.9, 3.5, 2.4, .2), toon(0x8cc6fa), [x, 1.75, 0]); icicles(d, -3.6, 3.6, 3.4, 1.35, 8, 21, 1.0);
  put(d, rbox(5.0, 3.1, .3, .2), toon(0x14161f), [0, 5.85, -.4]); put(d, new THREE.PlaneGeometry(4.6, 2.72), new THREE.MeshBasicMaterial({ map: ecranMontage(prises) }), [0, 5.85, -.235], { ombre: false }); put(d, rbox(.5, .7, .4, .1), toon(0x14161f), [0, 4.1, -.5]);
  put(d, rbox(2.6, .16, .85, .08), toon(0x2b2b31), [-.1, 3.96, .85]); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) put(d, rbox(.2, .08, .18, .04), toon((i + j) % 4 ? 0xeaf5ff : 0xffd23f), [-1.15 + i * .262, 4.07, .62 + j * .23], { trait: false, ombre: false });
  for (const x of [-3.05, 3.05]) { put(d, rbox(1.25, 2.1, 1.1, .16), toon(0x1f3f86), [x, 4.95, -.2]); for (const [y, q] of [[4.6, .42], [5.5, .24]]) { put(d, cyl(q, q, .1, 32), toon(0x14161f), [x, y, .36], { rot: [Math.PI / 2, 0, 0] }); put(d, cyl(q * .5, q * .62, .12, 24), toon(0xffd23f), [x, y, .4], { rot: [Math.PI / 2, 0, 0] }); } }
  // Pied de micro, micro à filtre et casque accroché
  const mic = new THREE.Group(); mic.position.set(5.5, 0, -.6); g.add(mic); put(mic, cyl(1, 1.15, .22, 36), toon(0x14161f), [0, .25, 0]); put(mic, cyl(.1, .1, 7.6, 14), toon(0x2b2b31), [0, 4, 0]);
  const arm = new THREE.Group(); arm.position.set(0, 7.7, 0); arm.rotation.z = -.32; mic.add(arm); put(arm, cyl(.09, .09, 2.4, 12), toon(0x2b2b31), [-.6, 0, 0], { rot: [0, 0, Math.PI / 2] });
  put(arm, new THREE.CapsuleGeometry(.44, .55, 10, 28), toon(0xb9d9f7), [-1.7, .2, 0]); put(arm, cyl(.47, .47, .16, 28), toon(0xffd23f), [-1.7, -.02, 0]); put(arm, cyl(.36, .28, .9, 28), toon(0x14161f), [-1.7, -.72, 0]);
  put(arm, new THREE.TorusGeometry(.75, .06, 10, 40), toon(0x14161f), [-1.75, .3, 1.0]); put(arm, new THREE.CircleGeometry(.74, 40), new THREE.MeshToonMaterial({ color: 0x14161f, gradientMap: RAMP, transparent: true, opacity: .45 }), [-1.75, .3, 1.0], { trait: false, ombre: false });
  put(mic, new THREE.TorusGeometry(.62, .1, 12, 32, Math.PI), toon(0x1f6fd6), [.1, 5.6, .3]); for (const x of [-.52, .72]) put(mic, rbox(.3, .72, .55, .14), toon(0xfbf5e8), [x, 5.45, .3]);
  // Trépied et téléphone qui filme
  const tr = new THREE.Group(); tr.position.set(6.3, 0, 2.6); tr.rotation.y = -.75; g.add(tr); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .4; put(tr, cyl(.07, .09, 3.7, 10), toon(0x2b2b31), [Math.cos(a) * .6, 1.75, Math.sin(a) * .6], { rot: [Math.sin(a) * .33, 0, -Math.cos(a) * -.33], piece: 'trepied' }); }
  const tl = telephone(ecranTelephone(prises[2]), { w: 1.5, h: 2.9 }); tl.scale.z = .6; tl.position.set(0, 4.9, 0); tl.rotation.set(-.06, 0, 0); tr.add(tl);
  g.meubles = [d, mic, tr]; // bureau, micro, trépied : à cacher quand un plan a besoin de la place
  // Guirlande d'ampoules
  const cb = new THREE.CatmullRomCurve3([-9, -6, -3, 0, 3, 6, 9].map((x, i) => V(x, 11.6 - (i % 2) * 1.0 - Math.abs(x) * .16, -4.6 + Math.abs(x) * .28))); put(g, new THREE.TubeGeometry(cb, 80, .06, 8), toon(0x14161f), [0, 0, 0], { ombre: false, trait: false });
  for (let i = 0; i < 15; i++) { const p = cb.getPoint((i + .5) / 15); put(g, new THREE.SphereGeometry(.25, 18, 14), neon([0xffd23f, 0xff7eb6, 0x5fd0ff][i % 3], 1.5), [p.x, p.y - .28, p.z], { ombre: false, trait: false }); }
  // Tas de neige, blocs, sacs
  [[-8.3, 1.6, 2, 2.6], [8.7, 1.9, -2.6, 2.9], [-9.4, 1.2, -1.6, 2.2]].forEach(([x, h, z, q], i) => put(g, pile(q, h, q * .8, i + 1), toon(0xf4f9ff), [x, -.1, z], { piece: 'tas' + i }));
  put(g, rbox(1.7, 1.5, 1.6, .22), toon(0x8cc6fa), [-6.9, .72, 2.9], { rot: [0, .5, 0] }); put(g, rbox(1.2, 1.1, 1.2, .2), toon(0xb8ddfc), [-7.0, 2.0, 2.8], { rot: [0, -.2, 0] });
  lamp(g, 0x4fb4ff, 22, [-4.4, 7.4, -1.8]); lamp(g, 0xffb347, 60, [7.4, 8, 2.4], 18); lamp(g, 0xff7ec8, 26, [-8.6, 9, 1.5], 14);
  const f = flakes(120, [26, 18, 8], 4, .1); f.position.z = -13; g.add(f); an.push(f.anime);
  g.anime = (t, px) => an.forEach(k => k(t, px)); return g;
}

/* ---------- 2. La banquise aux deux téléphones, la nuit ---------- */
// libre : sans les deux téléphones (la banquise seule)
export function banquise({ prises, libre }) {
  const g = new THREE.Group(), an = [], r = rng(11);
  g.fond = new THREE.Color(0x0d2f6e); light(g, { key: 0xd9eaff, ki: 1.35, pos: [-8, 15, 14], hs: 0x9ccaff, hg: 0x2c5fb4, hi: 1.35, span: 16 });
  const s = sky(0x061643, 0x123f95, 0x4ea2ee, { stars: 1.1, aurora: 1.5 }); g.add(s); an.push(s.anime);
  // Eau et plaques de glace
  const water = put(g, new THREE.PlaneGeometry(260, 200), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `varying vec3 w; uniform float t; void main(){ float d = clamp((-w.z - 4.) / 70., 0., 1.); vec3 c = mix(vec3(.012, .085, .27), vec3(.07, .33, .74), d); float l = sin(w.z * 1.7 + sin(w.x * .5 + t * .6) * 1.4 + t) * sin(w.x * .55 + w.z * .4 - t * .5); c += vec3(.12, .45, .7) * smoothstep(.78, .84, l) * (1. - d * .5); gl_FragColor = vec4(c, 1.); }` }), [0, -1.1, -40], { rot: [-Math.PI / 2, 0, 0], ombre: false, piece: 'eau' }); an.push(t => { water.material.uniforms.t.value = t; });
  const floe = (x, z, q, h, seed, sq = .7) => { const sh = new THREE.Shape(), rr = rng(seed), n = 11; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = i === n ? 0 : i, d = q * (.82 + .3 * rng(seed + k)()); const X = Math.cos(a) * d, Y = Math.sin(a) * d * sq; i ? sh.lineTo(X, Y) : sh.moveTo(X, Y); }
    const e = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: .22, bevelThickness: .22, bevelSegments: 3 }); e.rotateX(-Math.PI / 2); put(g, e, toon(0x7dbdf4), [x, -1.1 - h * .45, z], { piece: 'pl' + seed }); const e2 = new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: true, bevelSize: .18, bevelThickness: .12, bevelSegments: 3 }); e2.rotateX(-Math.PI / 2); e2.scale(.97, 1, .97); put(g, e2, toon(0xf6fbff), [x, -1.1 + h * .55 + .1, z], { piece: 'pn' + seed }); };
  floe(0, -1.2, 11.4, 1.2, 5, .8); g.sol = -1.1 + 1.2 * .55 + .1 + .37; for (const [x, z, q, sd] of [[-16, -16, 4.5, 9], [15, -20, 5.5, 13], [-9, -30, 6, 17], [9, -40, 7, 23], [-24, -36, 6, 31], [13, 6, 3, 37]]) floe(x, z, q, .9, sd, .6);
  // Icebergs au loin : grands polyèdres à facettes
  const berg = (x, z, w, h, sd) => { const o = new THREE.IcosahedronGeometry(1, 1), P = o.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), k = 1 + .3 * Math.sin(X * 5 + sd) * Math.cos(Z * 4 + sd * 2); P.setXYZ(i, X * w * k * (1 - .35 * Math.max(0, Y)), Y * h * (1 + .25 * Math.sin(X * 3 + sd)), Z * w * .7 * k); } o.computeVertexNormals(); const m = new THREE.MeshToonMaterial({ color: 0x8fc8f8, gradientMap: RAMP }); put(g, o, m, [x, -1.6, z], { piece: 'berg' + sd, ombre: false }); };
  berg(-27, -56, 13, 15, 1); berg(-9, -72, 11, 11, 4); berg(25, -58, 15, 19, 2); berg(8, -84, 13, 9, 7);
  // Les deux téléphones plantés dans la neige
  if (!libre) g.tels = [-1, 1].map((sd, i) => { const p = telephone(ecranTelephone(prises[i ? 2 : 1]), { w: 5.2, h: 10.3 }); p.position.set(sd * 4.35, g.sol + 6.2, -4.6); p.rotation.set(-.05, -sd * .2, sd * -.035); g.add(p); put(g, pile(3.7, 2.0, 2.0, i + 3, .1), toon(0xf6fbff), [sd * 4.35, g.sol - .12, -4.0], { piece: 'socle' + i }); lamp(g, i ? 0x35e0a0 : 0xff6a7d, 24, [sd * 6.6, 6, -1.6], 11); return p; });
  if (!libre) { const halo = (x, c) => put(g, rbox(5.75, 10.85, .2, .6), neon(c, 1.5), [x, g.sol + 6.2, -4.98], { trait: false, ombre: false }); [[-1, 0xff4a61], [1, 0x2fe39b]].forEach(([sd, c]) => { const h = halo(sd * 4.35, c); h.rotation.set(-.05, -sd * .2, sd * -.035); }); }
  [[-9, 1.2, 1.0, 2.2], [9.2, 1.1, .4, 2]].forEach(([x, h, z, q], i) => put(g, pile(q, h, q * .8, i + 7), toon(0xf6fbff), [x, g.sol - .15, z], { piece: 'tasb' + i }));
  const f = flakes(260, [34, 24, 26], 9, .11); f.position.set(0, -1, -6); g.add(f); an.push(f.anime);
  g.anime = (t, px) => an.forEach(k => k(t, px)); return g;
}

/* ---------- 3. La montagne, le jour (ou la nuit, sans les boules de neige) ---------- */
export function montagne({ nuit } = {}) {
  const g = new THREE.Group(), an = [];
  g.fond = new THREE.Color(0xbfe2ff); g.brume = new THREE.Fog(0xa9d3fa, 60, 210); light(g, nuit ? { key: 0xd3e4ff, ki: 1.3, pos: [-9, 15, 11], hs: 0x9ec8ff, hg: 0x2a5cb0, hi: 1.3, span: 16 } : { key: 0xfff3dc, ki: 1.95, pos: [-9, 15, 11], hs: 0xeaf5ff, hg: 0x86b8f4, hi: 1.5, span: 16 });
  if (nuit) { g.fond.set(0x0d2f6e); g.brume.color.set(0x2c63b4); }
  const s = nuit ? sky(0x061643, 0x123f95, 0x4ea2ee, { stars: 1.1, aurora: 1.4 }) : sky(0x1f77e0, 0x5cb0f7, 0xcfeaff, { clouds: 1, sun: [-.42, .52, -1] }); g.add(s); an.push(s.anime);
  const H = (x, z) => { const b = Math.max(0, -z - 5); return .16 * Math.sin(x * .5 + 1) * Math.cos(z * .45) * Math.min(1, Math.hypot(x, z) / 5) + b * b * .012 * (1 + .25 * Math.sin(x * .18)) + Math.max(0, Math.abs(x) - 7) ** 1.5 * .1; };
  put(g, relief(110, 80, H, 150), toon(0xf7fbff), [0, 0, -16], { piece: 'pente' }).geometry.translate(0, 0, 0); g.H = (x, z) => H(x, z + 16);
  g.children.at(-1).position.y = -.02;
  put(g, relief(110, 40, (x, z) => H(x, z + 56), 150), toon(0xf7fbff), [0, -.02, 40], { piece: 'pente' }); // la suite du sol vers nous : le bord ne se voit plus quand la caméra recule
  // Sommets : arêtes marquées et neige en haut, dessinée selon la hauteur
  const L = V(-.62, .5, .6).normalize(), tons = (nuit ? [[0xbcd8fb, 0x6f9fe0], [0x2f5fae, 0x1c3f86]] : [[0xffffff, 0xb5d6fa], [0x5f93d8, 0x3666b0]]).map(c => c.map(x => new THREE.Color(x)));
  const peak = (x, z, w, h, sd) => {
    const c = new THREE.ConeGeometry(w, h, 170, 70), P = c.attributes.position, tri = v => Math.abs(((v % 1) + 1) % 1 - .5) * 2;
    for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = Math.atan2(Z, X) / 6.2832, q = (h / 2 - Y) / h; const k = 1 + Math.min(1, q * 3) * (.34 * tri(a * 5 + sd * .37 + .05 * Math.sin(q * 9 + sd)) + .13 * tri(a * 13 + q * .8 + sd) - .2); P.setXYZ(i, X * k + h * .03 * Math.sin(q * 5 + sd), Y, Z * k); }
    const G = c.toNonIndexed(), Q = G.attributes.position, n = Q.count, col = new Float32Array(n * 3), A = V(), B = V(), C = V(), N = V();
    for (let i = 0; i < n; i += 3) { A.fromBufferAttribute(Q, i); B.fromBufferAttribute(Q, i + 1); C.fromBufferAttribute(Q, i + 2); N.copy(B).sub(A).cross(C.sub(A)).normalize(); const y = (A.y + B.y) / 2, a = Math.atan2(A.z, A.x) / 6.2832, neige = y > h * (.02 + .16 * tri(a * 21 + sd) + .08 * tri(a * 8)); const t = tons[neige ? 0 : 1][N.dot(L) > .28 ? 0 : 1]; for (let j = 0; j < 3; j++) t.toArray(col, (i + j) * 3); }
    G.setAttribute('color', new THREE.BufferAttribute(col, 3)); put(g, G, new THREE.MeshBasicMaterial({ vertexColors: true }), [x, h / 2 - 3, z], { piece: 'pic' + sd, ombre: false });
  };
  peak(-28, -74, 25, 44, 1); peak(7, -88, 29, 47, 2); peak(34, -76, 26, 40, 3); peak(-54, -88, 27, 38, 5); peak(60, -92, 28, 46, 6);
  [[-9.6, -7, 1.35], [-13, -11, 1.75], [-8, -16, 1.5], [10.4, -8, 1.5], [14, -13, 1.9], [8.4, -18, 1.45], [-17, -20, 2], [18, -23, 2.1], [-3.4, -25, 1.5], [3.6, -27, 1.7]].forEach(([x, z, k], i) => pine(g, x, g.H(x, z) - .2, z, k, i + 1));
  // Le tas de boules de neige : une boule = une vidéo postée
  g.boules = new THREE.Group(); g.boules.visible = !nuit; g.boules.position.set(4.5, g.H(4.5, .6), .6); g.add(g.boules);
  const q = .74; let k = 0; for (let l = 0; l < 4; l++) { const m = 4 - l; for (let i = 0; i < m; i++) for (let j = 0; j < Math.min(m, 3 - (l > 1 ? 1 : 0)); j++) put(g.boules, new THREE.SphereGeometry(q, 30, 22), toon(0xffffff), [(i - (m - 1) / 2) * q * 1.94, q * .92 + l * q * 1.58, (j - 1) * q * 1.9 + l * .12], { piece: 'boule' + k++ }); }
  // Muret de blocs à gauche, panneau de bois
  const mur = new THREE.Group(); mur.position.set(-5.9, g.H(-5.9, .4), .4); mur.rotation.y = .35; g.add(mur); for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - (l === 2 ? 1 : 0); i++) put(mur, rbox(1.55, .95, 1.05, .2), toon([0xd3e9fc, 0xe4f2fe, 0xc6e2fb][(i + l) % 3]), [(i - 1) * 1.57 + (l % 2) * .5, .5 + l * .96, 0], { piece: `mur${l}${i}` });
  [[7.6, .7, 3.2, 1.9], [-8.8, .9, 2.4, 2]].forEach(([x, h, z, r], i) => put(g, pile(r, h, r * .75, i + 2), toon(0xffffff), [x, g.H(x, z) - .1, z], { piece: 'tasm' + i }));
  g.meubles = [g.boules, mur];
  const f = flakes(170, [34, 24, 26], 6, .11); f.position.set(0, 0, -5); g.add(f); an.push(f.anime);
  g.anime = (t, px) => an.forEach(a => a(t, px)); return g;
}
