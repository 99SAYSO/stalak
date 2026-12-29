// Rendu « dessin animé » : la scène en 3D, un trait d'encre d'épaisseur régulière entre chaque pièce
// (comme sur la planche officielle), et un halo doux autour de ce qui brille.
// Une pièce = un numéro (userData.piece, sinon un par objet). userData, au choix :
//   sansTrait : jamais de trait (neige qui tombe, lueurs, décalcomanies)
//   perso : fait partie de la mascotte (contour plus épais, passe devant le calque à plat)
//   fin : épaisseur de son trait (1 = celui de la mascotte, .75 par défaut pour le décor, 1,6 au plus)
//   mot : lettre d'une écriture, trait bien plus fin que celui des personnages
//   plein : le trait reste dehors, la pièce garde toute sa couleur (lettres, or)
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const CONTOUR = 1.33, FMAX = 1.6, ENCRE = 'vec3(.0030, .0040, .0070)';
// L'alpha d'une pièce range trois choses sur 8 bits : à la mascotte ou non, plein ou non, épaisseur du trait.
const code = ({ perso, plein, fin = perso ? 1 : .75 }) => (perso ? 0 : 128) + (plein ? 64 : 0) + Math.round(Math.min(1, Math.max(0, fin / FMAX)) * 63);
const LIRE = `vec3 lire(float a){ float n = floor(a * 255. + .5), p = step(n, 127.5); n = mod(n, 128.); return vec3(p, step(63.5, n), mod(n, 64.) / 63. * ${FMAX.toFixed(2)}); }\n`;

export class Encre {
  constructor(renderer, { trait = .094, halo = .5, haloPerso = .3, seuil = .82, vignette = .25 } = {}) {
    this.r = renderer; this.trait = trait; this.pieces = new Map(); this.mats = new Map();
    const f = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }), net = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.col = f({ samples: 4 });
    this.ids = new THREE.WebGLRenderTarget(4, 4, net);
    this.ids.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.b1 = f(); this.b2 = f(); this.j1 = f({ ...net, depthBuffer: false }); this.j2 = f({ ...net, depthBuffer: false });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const M = (u, frag) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: 'varying vec2 vUv;\n' + frag, depthTest: false, depthWrite: false });
    this.bright = M({ t: { value: null }, s: { value: seuil } }, 'uniform sampler2D t; uniform float s; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(s, s + .5, l), 1.); }');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -8; i <= 8; i++){ float k = exp(-float(i * i) / 26.); c += texture2D(t, vUv + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.); }');
    // Carreaux de 8 pixels où passe un bord : ailleurs, le trait n'est pas cherché (l'image se calcule bien plus vite).
    const t = () => new THREE.WebGLRenderTarget(4, 4, { ...net, depthBuffer: false });
    this.t1 = t(); this.t2 = t();
    this.bords = M({ tId: { value: null }, px: { value: new THREE.Vector2() }, n: { value: new THREE.Vector2() } }, 'uniform sampler2D tId; uniform vec2 px, n; void main(){ vec2 o = floor(vUv * n) * 8.; vec3 a = texture2D(tId, (o + .5) * px).rgb; float e = 0.; for (int j = 0; j <= 8; j++) for (int i = 0; i <= 8; i++) e = max(e, step(.002, distance(texture2D(tId, (o + vec2(float(i), float(j)) + .5) * px).rgb, a))); gl_FragColor = vec4(e); }');
    this.elargit = M({ t: { value: null }, d: { value: new THREE.Vector2() }, r: { value: 3 } }, 'uniform sampler2D t; uniform vec2 d; uniform float r; void main(){ float e = 0.; for (int i = -10; i <= 10; i++) if (abs(float(i)) <= r) e = max(e, texture2D(t, vUv + d * float(i)).r); gl_FragColor = vec4(e); }');
    // Le trait : chaque pixel posé sur un bord devient une graine (décalage 0, épaisseur du trait à cet endroit, mascotte ou non)…
    this.graine = M({ tId: { value: null }, tZ: { value: null }, tBord: { value: null }, near: { value: .1 }, far: { value: 100 }, k: { value: 1 }, rmax: { value: 8 } }, LIRE + `
      uniform sampler2D tId, tZ, tBord; uniform float near, far, k, rmax;
      float dist(ivec2 p){ float z = texelFetch(tZ, p, 0).r * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      float poids(vec3 a, vec3 b){ if (a.y + b.y > .5) return max(a.y * a.z, b.y * b.z); if (a.x != b.x) return ${CONTOUR.toFixed(2)} * min(1., (a.x > .5 ? a.z : b.z) / .55); return min(a.z, b.z); }
      // Une pièce qui ne laisse voir que quelques pixels (une fente entre deux pièces) ne fait pas de trait : elle laisserait un rond noir.
      bool assez(ivec2 p, vec3 c, ivec2 m){ float n = 0.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) n += step(distance(texelFetch(tId, clamp(p + ivec2(i, j), ivec2(0), m), 0).rgb, c), .002); return n > 4.5; }
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy), m = textureSize(tId, 0) - 1; gl_FragColor = vec4(0., 0., -1., 0.); if (texelFetch(tBord, p / 8, 0).r < .5) return;
        vec4 a = texelFetch(tId, p, 0); vec3 A = lire(a.a); float w = 0., q = 0., z = dist(p);
        for (int i = 0; i < 4; i++) { ivec2 o = clamp(p + ivec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0), ivec2(0), m); vec4 b = texelFetch(tId, o, 0); if (distance(a.rgb, b.rgb) > .002 && assez(p, a.rgb, m) && assez(o, b.rgb, m)) { vec3 B = lire(b.a); w = max(w, k * poids(A, B) / min(z, dist(o))); q = max(q, max(A.x, B.x)); } }
        if (w > 0.) gl_FragColor = vec4(0., 0., min(w, rmax), q);
      }`);
    // … puis les graines se propagent de proche en proche : chaque pixel garde celle dont le trait le couvre le mieux.
    this.saute = M({ t: { value: null }, tBord: { value: null }, s: { value: 1 } }, `
      uniform sampler2D t, tBord; uniform float s;
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy), m = textureSize(t, 0); vec4 b = texelFetch(t, p, 0); gl_FragColor = b; if (texelFetch(tBord, p / 8, 0).r < .5) return;
        float v = b.z < 0. ? 1e6 : length(b.xy) - b.z - b.w * .01; int S = int(s);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { if (i == 0 && j == 0) continue; ivec2 o = ivec2(i, j) * S, q = p + o; if (q.x < 0 || q.y < 0 || q.x >= m.x || q.y >= m.y) continue;
          vec4 c = texelFetch(t, q, 0); if (c.z < 0.) continue; vec2 d = c.xy + vec2(o); float n = length(d) - c.z - c.w * .01; if (n < v) { v = n; b = vec4(d, c.zw); } }
        gl_FragColor = b;
      }`);
    this.vide = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.vide.needsUpdate = true;
    this.final = M({
      tBord: { value: null }, tF: { value: this.vide }, tCol: { value: null }, tId: { value: null }, tJ: { value: null }, tB: { value: null },
      halo: { value: halo }, haloPerso: { value: haloPerso }, vig: { value: vignette }, on: { value: 1 },
    }, LIRE + `
      uniform sampler2D tCol, tId, tJ, tB, tBord, tF; uniform float halo, haloPerso, vig, on;
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy); vec3 c = texture2D(tCol, vUv).rgb; float e = 0., ep = 0., moi = 0.;
        if (on > .5) { vec3 a = lire(texelFetch(tId, p, 0).a); moi = a.x;
          if (texelFetch(tBord, p / 8, 0).r > .5) { vec4 j = texelFetch(tJ, p, 0); if (j.z > 0.) { e = clamp(a.y > .5 ? j.z * .3 + .3 - length(j.xy) : j.z - length(j.xy), 0., 1.); ep = max(moi, j.w) * e; } } }
        // La lueur d'abord, le trait par-dessus : le noir reste noir, même devant l'aurore. Sur la mascotte, la lueur est retenue.
        c += texture2D(tB, vUv).rgb * halo * mix(1., haloPerso, moi); c = mix(c, ${ENCRE}, e);
        vec2 v = vUv - .5; c *= 1. - vig * smoothstep(.25, .85, length(v) * 1.15);
        // Un calque dessiné à plat (tF), posé derrière la mascotte et devant le décor.
        vec4 f = texture2D(tF, vUv); if (moi < .5) c = mix(mix(c, f.rgb, f.a), ${ENCRE}, ep * step(.004, f.a));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`);
  }
  setSize(w, h) {
    this.w = w; this.h = h; for (const c of [this.col, this.ids, this.j1, this.j2]) c.setSize(w, h); const q = [Math.ceil(w / 4), Math.ceil(h / 4)]; this.b1.setSize(...q); this.b2.setSize(...q); for (const c of [this.t1, this.t2]) c.setSize(Math.ceil(w / 8), Math.ceil(h / 8));
  }
  _pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.sc, this.cam); }
  _numero(key) { let n = this.pieces.get(key); if (!n) this.pieces.set(key, n = this.pieces.size + 1); const h = (n * 2654435761) >>> 0; return [n, ((h & 255) | 1) / 255, (h >> 8 & 255) / 255, (h >> 16 & 255) / 255]; }
  // userData.mot : épaisseur voulue du trait d'une lettre, dans ses propres unités. Elle suit la taille de la lettre à l'écran.
  _idMat(o) {
    const m0 = o.matrixWorld.elements, a = code(o.userData.mot ? { ...o.userData, fin: o.userData.mot * Math.hypot(m0[4], m0[5], m0[6]) / this.traitVu } : o.userData), [n, ...q] = o.isInstancedMesh ? [0, 1, 1, 1] : this._numero(o.userData.piece ?? o.uuid), c = n * 256 + a; let m = this.mats.get(c);
    if (!m) { m = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, side: THREE.DoubleSide, transparent: true, blending: THREE.NoBlending, opacity: a / 255 }); m.color.setRGB(...q, THREE.LinearSRGBColorSpace); this.mats.set(c, m); }
    return m;
  }
  // Une foule (InstancedMesh) : chaque exemplaire est une pièce. userData.piece : même nom = même numéro pour le même exemplaire.
  _idFoule(o) {
    const N = o.instanceMatrix.count, u = o.userData; if (!u.numeros || u.numeros.count !== N) { const c = new Float32Array(N * 3); for (let i = 0; i < N; i++) c.set(this._numero(`${u.piece ?? o.uuid}#${i}`).slice(1), i * 3); u.numeros = new THREE.InstancedBufferAttribute(c, 3); }
    return u.numeros;
  }
  // foyer : distance de ce qu'on regarde (la mascotte) ; un objet bien plus proche n'a pas de trait plus épais que ça.
  render(scene, camera, { trait = this.trait, target = null, traitOn = true, foyer = 30, calque = null } = {}) {
    const r = this.r, u = this.final.uniforms, keep = [], hide = [];
    r.setRenderTarget(this.col); r.clear(); r.render(scene, camera);
    this.traitVu = trait; if (traitOn) {
      scene.traverse(o => {
        if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || !o.visible) return;
        if (o.userData.sansTrait || !o.isMesh) { o.visible = false; hide.push(o); } else { keep.push([o, o.material, o.instanceColor]); o.material = this._idMat(o); if (o.isInstancedMesh) o.instanceColor = this._idFoule(o); }
      });
      const bg = scene.background, fog = scene.fog, sh = r.shadowMap.autoUpdate; scene.background = null; scene.fog = null; r.shadowMap.autoUpdate = false;
      const cc = r.getClearColor(new THREE.Color()).clone(), ca = r.getClearAlpha(); r.setClearColor(0, code({ fin: FMAX }) / 255); r.setRenderTarget(this.ids); r.clear(); r.render(scene, camera); r.setClearColor(cc, ca);
      scene.background = bg; scene.fog = fog; r.shadowMap.autoUpdate = sh; keep.forEach(([o, m, c]) => { o.material = m; if (o.isInstancedMesh) o.instanceColor = c; }); hide.forEach(o => o.visible = true);
    }
    this.bright.uniforms.t.value = this.col.texture; this._pass(this.bright, this.b1);
    for (const s of [1.2, 2.6]) { this.blur.uniforms.t.value = this.b1.texture; this.blur.uniforms.d.value.set(s * 4 / this.w * this.h / 1200, 0); this._pass(this.blur, this.b2); this.blur.uniforms.t.value = this.b2.texture; this.blur.uniforms.d.value.set(0, s * 4 / this.h * this.h / 1200); this._pass(this.blur, this.b1); }
    u.tCol.value = this.col.texture; u.tId.value = this.ids.texture; u.tB.value = this.b1.texture; u.on.value = traitOn ? 1 : 0;
    if (traitOn) {
      const k = trait * this.h / (2 * Math.tan(camera.fov * Math.PI / 360)), rmax = Math.max(1.2, Math.min(this.h / 40, 1.1 * k * CONTOUR / foyer));
      const b = this.bords.uniforms, d = this.elargit.uniforms, g = this.graine.uniforms, s = this.saute.uniforms, tw = this.t1.width, th = this.t1.height; b.tId.value = this.ids.texture; b.px.value.set(1 / this.w, 1 / this.h); b.n.value.set(tw, th); this._pass(this.bords, this.t1);
      d.r.value = Math.ceil(rmax / 8) + 1; d.t.value = this.t1.texture; d.d.value.set(1 / tw, 0); this._pass(this.elargit, this.t2); d.t.value = this.t2.texture; d.d.value.set(0, 1 / th); this._pass(this.elargit, this.t1);
      g.tId.value = this.ids.texture; g.tZ.value = this.ids.depthTexture; g.tBord.value = s.tBord.value = u.tBord.value = this.t1.texture; g.near.value = camera.near; g.far.value = camera.far; g.k.value = k; g.rmax.value = rmax; this._pass(this.graine, this.j1);
      let A = this.j1, B = this.j2; for (let p = 2 ** Math.ceil(Math.log2(rmax + 1)) / 2, fin = 0; fin < 2; p = Math.max(1, p / 2)) { if (p === 1) fin++; s.t.value = A.texture; s.s.value = p; this._pass(this.saute, B); [A, B] = [B, A]; }
      u.tJ.value = A.texture;
    }
    u.tF.value = calque || this.vide; this._pass(this.final, target); r.setRenderTarget(null);
  }
}
