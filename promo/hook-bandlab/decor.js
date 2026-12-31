// Décor mesuré : murs, lignes du sol, reflets et éclats de lumière relevés image par image sur l'original (assets/fonds/*.png et assets/fonds.json, écrits par releve/suivi/fonds3.py).
// Tout est calculé dans les couleurs de l'écran (sRGB), comme les mesures.
import * as THREE from 'three';

const GX = 36, GY = 64, MW = 135, MH = 240, RW = 540, RH = 960;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// sols : couleur contre le mur, 70 px plus bas, tout en bas (px de l'image de 720) ; e : assombrissement des bords ; a : force du reflet ; t : teinte du reflet ; o : ombre portée [couleur, force] ; l : flou de la ligne mur/sol ; m : hauteur et pente du sol, mesurées sur les reflets ; mf : la même hauteur image par image ; fl : flou du reflet ; s : d'où vient la lumière qui fait les ombres au sol, mesurée sur elles ; pl : sol attaché au portique (y = a + b z + c x dans son repère) ; r : le reflet remplace la couleur du sol au lieu de s'y ajouter
const BLEU = { c: ['#093ac6', '#0840ce', '#0a43d2'], e: .955, a: .35, t: [.42, 1, 1], o: ['#080053', .4] }, NUIT = { c: ['#050f2d', '#060f2a', '#060f27'], e: .97, a: .47, t: [1, 1, 1] }, LOIN = { ...BLEU, a: .25, t: [.5, 1, .6], fl: [1.4, 9] }; // LOIN : objets loin du sol, reflet plus flou et plus discret
export const SOLS = { B: { c: ['#0e0303', '#0d0304', '#0c0205'], e: 1, a: .35, t: [1, 1, 1] }, D: { c: ['#c00409', '#c4050a', '#c90408'], e: .985, a: .36, t: [1, 1, 1], o: ['#500102', .4], l: 45, m: [-6.862, 0], s: [-1.36, 1, .75] }, E: { c: ['#3f0104', '#3a0004', '#320101'], e: 1, a: 1, t: [1, 1, 1], o: ['#1e0001', .4], m: [-7.93, .026], pl: [-4.8188, -.0918, .0043], r: 1 }, F: { ...BLEU, a: .55, t: [.25, 1, .3], s: [-.62, 1, .95] }, G: { ...NUIT, m: [-7.01, .093] }, G2: { ...LOIN, m: [-6.9, .093], s: [-.65, 1, .95] }, H1: { ...NUIT, m: [-6.326, 0] }, H2: { ...LOIN, m: [-7.28, .125], mf: [[475, 476, 478, 480, 482, 484, 495], [-7.19, -7.19, -7.478, -7.367, -7.32, -7.291, -7.271]], s: [-.65, 1, .95] }, I: { ...LOIN, m: [-7.843, .059], s: [-.62, 1, .95] }, K: { ...LOIN, m: [-8.01, 0], s: [-.35, 1, 1.15] } };

const VS = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const CONV = `float enc(float c) { return c <= .0031308 ? c * 12.92 : 1.055 * pow(c, 1. / 2.4) - .055; } vec3 enc3(vec3 c) { return vec3(enc(c.r), enc(c.g), enc(c.b)); }
float dec(float c) { return c <= .04045 ? c / 12.92 : pow((c + .055) / 1.055, 2.4); } vec3 dec3(vec3 c) { return vec3(dec(c.r), dec(c.g), dec(c.b)); }`;

export async function creerDecor(r, base, D) {
  const J = await (await fetch(base + 'assets/fonds.json')).json(), murs = {};
  await Promise.all(Object.keys(J.plans).map(async n => { const im = new Image(); im.src = `${base}assets/fonds/${n}.png`; await im.decode(); const c = document.createElement('canvas'); c.width = GX; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); murs[n] = { f: J.plans[n], d: x.getImageData(0, 0, GX, im.height).data }; }));
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), ecran = m => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };

  /* le mur : grille de 36 x 64 couleurs, agrandie en courbes douces */
  const poids = (N, n) => Array.from({ length: N }, (_, i) => { const g = (i + .5) * n / N - .5, k = Math.floor(g), u = g - k; return [[-1, ((-.5 * u + 1) * u - .5) * u], [0, (1.5 * u - 2.5) * u * u + 1], [1, ((-1.5 * u + 2) * u + .5) * u], [2, (.5 * u - .5) * u * u]].map(([d, w]) => [lim(k + d, 0, n - 1), w]); }), PX = poids(MW, GX), PY = poids(MH, GY);
  const murD = new Uint16Array(MW * MH * 4).fill(THREE.DataUtils.toHalfFloat(1)), murT = new THREE.DataTexture(murD, MW, MH, THREE.RGBAFormat, THREE.HalfFloatType); murT.minFilter = murT.magFilter = THREE.LinearFilter; murT.wrapS = murT.wrapT = THREE.ClampToEdgeWrapping; let fait = '';
  const peint = (n, f) => { const cle = n + Math.round(f * 2); if (cle === fait) return; fait = cle; const { f: F, d } = murs[n]; let i = 0; while (i < F.length - 2 && f > F[i + 1]) i++; const u = F.length < 2 ? 0 : lim((f - F[i]) / (F[i + 1] - F[i])), a = i * GX * GY * 4, b = (F.length < 2 ? i : i + 1) * GX * GY * 4, T = new Float32Array(GY * MW * 3);
    for (let y = 0; y < GY; y++) for (let x = 0; x < MW; x++) for (let c = 0; c < 3; c++) { let s = 0; for (const [k, w] of PX[x]) { const o = (y * GX + k) * 4 + c; s += w * (d[a + o] + (d[b + o] - d[a + o]) * u); } T[(y * MW + x) * 3 + c] = s; }
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) for (let c = 0; c < 3; c++) { let s = 0; for (const [k, w] of PY[y]) s += w * T[(k * MW + x) * 3 + c]; murD[(y * MW + x) * 4 + c] = THREE.DataUtils.toHalfFloat(lim(s / 255)); }
    murT.needsUpdate = true; };

  /* le reflet : le monde retourné, dessiné à part, puis étiré en flou surtout vertical */
  const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, brut = new THREE.WebGLRenderTarget(RW, RH, { ...opt, samples: 4 }), t1 = new THREE.WebGLRenderTarget(RW, RH, { ...opt, depthBuffer: false }), t2 = new THREE.WebGLRenderTarget(RW, RH, { ...opt, depthBuffer: false });
  const matFlou = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, s: { value: 1 }, g: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float s, g; void main() { vec4 c = vec4(0.); float p = 0.; for (int i = -9; i <= 9; i++) { float k = float(i) * s / 3.6, w = exp(-.5 * k * k / (s * s)); vec4 q = texture2D(t, u + d * k); if (g != 1. && q.a > .001) q.rgb = pow(clamp(q.rgb / q.a, 0., 1.), vec3(g)) * q.a; c += q * w; p += w; } gl_FragColor = c / p; }', depthTest: false, depthWrite: false }), sFlou = ecran(matFlou);

  const matVu = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, m: { value: 1 } }, vertexShader: VS, fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float m; ${CONV} void main() { vec4 q = texture2D(t, u); gl_FragColor = m > 1.5 ? vec4(vec3(q.a), 1.) : vec4(enc3(clamp(q.rgb, 0., 1.)), 1.); }`, depthTest: false, depthWrite: false }), sVu = ecran(matVu); // contrôle : le reflet avant flou
  /* les ombres au sol : dessinées seules, puis floutées */
  const petit = new THREE.WebGLRenderTarget(8, 8), bO = new THREE.WebGLRenderTarget(RW, RH, opt), o1 = new THREE.WebGLRenderTarget(RW, RH, { ...opt, depthBuffer: false }), o2 = new THREE.WebGLRenderTarget(RW, RH, { ...opt, depthBuffer: false });
  const floute = L => { for (const [src, dst, x, y, s] of L) { matFlou.uniforms.t.value = src.texture; matFlou.uniforms.d.value.set(x, y); matFlou.uniforms.s.value = s; r.setRenderTarget(dst); r.render(sFlou, cam2); } };

  /* mur + sol + reflet */
  const v3 = () => ({ value: new THREE.Vector3() }), U = { mur: { value: murT }, refl: { value: t2.texture }, omb: { value: o2.texture }, oc: v3(), oa: { value: 0 }, li: { value: new THREE.Vector2() }, c0: v3(), c1: v3(), c2: v3(), te: v3(), e: { value: 1 }, a: { value: 0 }, l: { value: .8 }, rp: { value: 0 } };
  const sDecor = ecran(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D mur, refl, omb; uniform vec2 li; uniform vec3 c0, c1, c2, te, oc; uniform float e, a, l, oa, rp; ${CONV}
void main() { vec2 p = vec2(u.x, 1. - u.y); float y = (p.y - mix(li.x, li.y, p.x)) * 1280., d = abs(2. * p.x - 1.);
  vec3 m = texture2D(mur, p).rgb, s = mix(mix(c0, c1, smoothstep(0., 70., y)), c2, smoothstep(70., 240., y)) * mix(1., e, d * d); vec4 q = texture2D(refl, u);
  if (rp > .5) { if (y > -1. && q.a > .002) { vec3 g = clamp(q.rgb / q.a, 0., 1.); s = mix(s, enc3(clamp(vec3(.00639, .00264, .00336) + vec3(dot(g, vec3(.3621, .008, .0063)), dot(g, vec3(-.0064, .3271, .0292)), dot(g, vec3(-.0039, .0233, .5502))) + min(g.r, min(g.g, g.b)) * vec3(.1345, .0999, -.1802), 0., 1.)), min(q.a, 1.)); } } // plan E : formule ajustée sur l'original (releve/suivi/refE6.py ; le dernier terme garde les gris neutres)
  else if (y > -1. && q.a > .002) s = enc3(1. - (1. - dec3(s)) * (1. - min(vec3(1.), q.rgb * te * a))); // le sol ajoute la lumière de ce qu'il reflète, il n'assombrit pas
  s = mix(s, oc, texture2D(omb, u).a * oa); vec3 o = mix(m, s, smoothstep(-l, l, y)); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); gl_FragColor = vec4(o + (n - .5) / 255., 1.); }` }));

  /* l'éclat de lumière : un grand plan debout, à la profondeur de l'icône, coupé par le sol ; force selon la distance au centre et dessin des rayons mesurés */
  const E = { P: { value: new Float32Array(22) }, cen: { value: new THREE.Vector2() }, ph: { value: new THREE.Vector4() } }, eclat = new THREE.Mesh(new THREE.PlaneGeometry(60, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: E, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float P[22]; uniform vec2 cen; uniform vec4 ph;
void main() { vec2 p = vec2(gl_FragCoord.x, 1920. - gl_FragCoord.y) / 1.5 - cen; float k = min(length(p) / 40., 20.99), a = atan(p.y, p.x); int i = int(k); float v = mix(P[i], P[i + 1], fract(k)), g = smoothstep(20., 90., length(p));
  v *= 1. + g * (.033 * cos(13. * a + ph.x) + .045 * cos(14. * a + ph.y) + .028 * cos(30. * a + ph.z) + .045 * cos(31. * a + ph.w)); gl_FragColor = vec4(1., 1., 1., v); }` })); eclat.frustumCulled = false; eclat.renderOrder = 5; eclat.visible = false;
  const rad = Math.PI / 180, val = (L, q) => { const i = lim(Math.floor(q), 0, L.length - 2); return L[i] + (L[i + 1] - L[i]) * lim(q - i); };
  // n : plan (F ou K) ; q : images depuis le départ ; [cx, cy] : centre, px de l'image de 720 ; solY : hauteur du sol ; bas : bord bas du plan de lumière à chaque image
  const flash = (n, q, cx, cy, solY, bas) => { const T = J.eclat[n]; eclat.visible = q >= 0 && q < T.length - 1; if (!eclat.visible) return; const i = Math.min(T.length - 2, Math.floor(q)), w = q - i; for (let j = 0; j < 22; j++) E.P.value[j] = T[i][j] + (T[i + 1][j] - T[i][j]) * w; E.cen.value.set(cx, cy); E.ph.value.set((-40 + (q - 2) * 8) * rad, (45 + (q - 2) * 10) * rad, (165 + (q - 2) * 46) * rad, (-112 + (q - 2) * 40) * rad); const s = (val(bas, q) * 1.5 - 960) / (-solY * 100), z = D * (1 - 1 / s); eclat.position.set(0, solY, z); eclat.scale.set(1, 30, 1); return z; };

  const ligne = f => { const a = J.lignes[Math.floor(f)], b = J.lignes[Math.ceil(f)] ?? a; if (!a) return b; const u = f - Math.floor(f); return Math.abs(b[0] - a[0]) > 60 ? a : a.map((v, i) => v + (b[i] - v) * u); };
  // règle le décor pour l'image f (nombre à virgule) du plan n ; rend la ligne du sol [gauche, droite] en px de l'image de 720
  let fl = [1.4, 5];
  const regle = (n, f, o = {}) => { peint(n, f); const S = { ...SOLS[n], ...o }, L = ligne(f); U.li.value.set(L[0] / 1280, L[1] / 1280); S.c.forEach((c, i) => U['c' + i].value.set(...hex(c))); U.te.value.set(...S.t); U.e.value = S.e; U.a.value = S.a; U.rp.value = S.r ?? 0; U.l.value = S.l ?? .8; U.oa.value = S.o ? S.o[1] : 0; fl = S.fl ?? [1.4, 5]; if (S.o) U.oc.value.set(...hex(S.o[0])); return L; };
  // retourne(true/false) : met le monde à l'envers puis à l'endroit ; sx, sy : flou du reflet en px de l'image de 720
  const pS = new THREE.Vector3();
  const dessine = (scene, cam, retourne, ombre, monde, soleil, [sx, sy] = fl, fx = 9, fy = 5) => {
    const pleinE = eclat.visible; if (U.a.value > 0) { eclat.visible = false; retourne(true); r.setRenderTarget(brut); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); retourne(false); eclat.visible = pleinE;
      if (globalThis.REFLET) { matVu.uniforms.t.value = brut.texture; matVu.uniforms.m.value = globalThis.REFLET; r.setRenderTarget(null); r.clear(); r.render(sVu, cam2); return; }
      matFlou.uniforms.g.value = U.rp.value > .5 ? 1.96 : 1; floute([[brut, t1, 0, 1 / RH, sy * .75]]); matFlou.uniforms.g.value = 1; floute([[t1, t2, 1 / RW, 0, sx * .75]]); r.setRenderTarget(null); r.setClearColor(0, 1); }
    if (U.oa.value > 0) { pS.copy(soleil.position); if (ombre.userData.s) soleil.position.set(...ombre.userData.s).normalize().multiplyScalar(47); r.setRenderTarget(petit); r.clear(); r.render(scene, cam); r.shadowMap.autoUpdate = false; monde.visible = false; ombre.visible = true; r.setRenderTarget(bO); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); ombre.visible = false; monde.visible = true; soleil.position.copy(pS); r.shadowMap.autoUpdate = true; floute([[bO, o1, 0, 1 / RH, fy * .75], [o1, o2, 1 / RW, 0, fx * .75]]); r.setRenderTarget(null); r.setClearColor(0, 1); }
    r.clear(); r.render(sDecor, cam2); };
  return { regle, dessine, flash, eclat, sDecor, cam2 };
}
