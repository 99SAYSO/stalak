// Rendu « dessin animé » : la scène en 3D, un trait d'encre d'épaisseur régulière entre chaque pièce
// (comme sur la planche officielle), et un halo doux autour de ce qui brille.
// Une pièce = un numéro (userData.piece, sinon un par objet). userData.sansTrait : jamais de trait (neige, lueurs, décalcomanies).
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const CONTOUR = 1.25;
export class Encre {
  constructor(renderer, { trait = .108, halo = .5, seuil = .82, vignette = .25 } = {}) {
    this.r = renderer; this.trait = trait; this.pieces = new Map(); this.mats = new Map();
    const f = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
    this.col = f({ samples: 4 });
    this.ids = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.ids.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.b1 = f(); this.b2 = f();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const M = (u, frag) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: 'varying vec2 vUv;\n' + frag, depthTest: false, depthWrite: false });
    this.bright = M({ t: { value: null }, s: { value: seuil } }, 'uniform sampler2D t; uniform float s; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(s, s + .5, l), 1.); }');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -8; i <= 8; i++){ float k = exp(-float(i * i) / 26.); c += texture2D(t, vUv + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.); }');
    this.final = M({
      tCol: { value: null }, tId: { value: null }, tZ: { value: null }, tB: { value: null }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 100 },
      k: { value: 1 }, rmax: { value: 8 }, halo: { value: halo }, vig: { value: vignette }, on: { value: 1 },
    }, `
      uniform sampler2D tCol, tId, tZ, tB; uniform vec2 px; uniform float near, far, k, rmax, halo, vig, on;
      float dist(vec2 uv){ float z = texture2D(tZ, uv).r * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      // L'alpha dit à qui est la pièce (moins de .5 : la mascotte) et la finesse de son trait. Contour de la mascotte : plus épais.
      float poids(float a, float b){ bool p = a < .5, q = b < .5; if (p != q) return ${CONTOUR.toFixed(2)}; return min(p ? a : a - .5, q ? b : b - .5) * 2.; }
      void main(){
        vec3 c = texture2D(tCol, vUv).rgb; vec4 id = texture2D(tId, vUv); float z0 = dist(vUv), e = 0.;
        if (on > .5) for (int j = 1; j <= 4; j++) for (int i = 0; i < 18; i++) {
          float r = rmax * float(j) / 4., a = (float(i) + .5 * float(j)) * 6.28318 / 18.; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
          vec4 q = texture2D(tId, uv);
          if (distance(q.rgb, id.rgb) > .002) { float w = min(rmax, k * poids(q.a, id.a) / min(z0, dist(uv))); e = max(e, clamp(w - r + 1., 0., 1.)); }
        }
        c = mix(c, vec3(.0030, .0040, .0070), e) + texture2D(tB, vUv).rgb * halo;
        vec2 v = vUv - .5; c *= 1. - vig * smoothstep(.25, .85, length(v) * 1.15);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`);
  }
  setSize(w, h) {
    this.w = w; this.h = h; this.col.setSize(w, h); this.ids.setSize(w, h); const q = [Math.ceil(w / 4), Math.ceil(h / 4)]; this.b1.setSize(...q); this.b2.setSize(...q);
  }
  _pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.sc, this.cam); }
  _idMat(o) {
    const key = o.userData.piece ?? o.uuid; let n = this.pieces.get(key); if (!n) this.pieces.set(key, n = this.pieces.size + 1);
    let m = this.mats.get(n); if (!m) { const { perso, fin = perso ? 1 : .75 } = o.userData; const h = (n * 2654435761) >>> 0; m = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, side: THREE.DoubleSide, transparent: true, blending: THREE.NoBlending, opacity: perso ? fin * .49 : .5 + fin * .5 }); m.color.setRGB(((h & 255) | 1) / 255, (h >> 8 & 255) / 255, (h >> 16 & 255) / 255, THREE.LinearSRGBColorSpace); this.mats.set(n, m); }
    return m;
  }
  // foyer : distance de ce qu'on regarde (la mascotte). Le trait y a exactement l'épaisseur demandée.
  render(scene, camera, { trait = this.trait, target = null, traitOn = true, foyer = 30 } = {}) {
    const r = this.r, u = this.final.uniforms, keep = [], hide = [];
    r.setRenderTarget(this.col); r.clear(); r.render(scene, camera);
    if (traitOn) {
      scene.traverse(o => {
        if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || !o.visible) return;
        if (o.userData.sansTrait || !o.isMesh) { o.visible = false; hide.push(o); } else { keep.push([o, o.material]); o.material = this._idMat(o); }
      });
      const bg = scene.background, fog = scene.fog, sh = r.shadowMap.autoUpdate; scene.background = null; scene.fog = null; r.shadowMap.autoUpdate = false;
      const cc = r.getClearColor(new THREE.Color()).clone(), ca = r.getClearAlpha(); r.setClearColor(0, 1); r.setRenderTarget(this.ids); r.clear(); r.render(scene, camera); r.setClearColor(cc, ca);
      scene.background = bg; scene.fog = fog; r.shadowMap.autoUpdate = sh; keep.forEach(([o, m]) => o.material = m); hide.forEach(o => o.visible = true);
    }
    this.bright.uniforms.t.value = this.col.texture; this._pass(this.bright, this.b1);
    for (const s of [1.2, 2.6]) { this.blur.uniforms.t.value = this.b1.texture; this.blur.uniforms.d.value.set(s * 4 / this.w * this.h / 1200, 0); this._pass(this.blur, this.b2); this.blur.uniforms.t.value = this.b2.texture; this.blur.uniforms.d.value.set(0, s * 4 / this.h * this.h / 1200); this._pass(this.blur, this.b1); }
    u.tCol.value = this.col.texture; u.tId.value = this.ids.texture; u.tZ.value = this.ids.depthTexture; u.tB.value = this.b1.texture; u.px.value.set(1 / this.w, 1 / this.h); u.near.value = camera.near; u.far.value = camera.far; u.on.value = traitOn ? 1 : 0;
    u.k.value = trait * this.h / (2 * Math.tan(camera.fov * Math.PI / 360)); u.rmax.value = Math.max(1.2, Math.min(this.h / 40, .92 * u.k.value * CONTOUR / foyer));
    this._pass(this.final, target); r.setRenderTarget(null);
  }
}
