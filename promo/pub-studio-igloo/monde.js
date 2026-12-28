// Le petit monde en 3D du reel n° 1 : l'igloo STUDIO, le grand panneau, la glace, les sapins et le ciel, avec de la vraie profondeur.
// Les personnages sont des dessins plats posés debout dedans. Une unité = un peu plus de la moitié d'un personnage.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PANNEAU = { x: 5.1, y: 3.55, z: -4.6, L: 3.6, H: 2.5, px: 520 };
const ENCRE = 0x10103c, alea = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };
export const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function creerMonde(R) {
  const S = new THREE.Scene(), anim = [];
  /* ---------- outils ---------- */
  const mat = (coul, o = {}) => new THREE.MeshLambertMaterial({ color: coul, ...o });
  const encre = new Map();
  const matEncre = e => { if (!encre.has(e)) { const m = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${e.toFixed(4)};`); }; m.customProgramCacheKey = () => 'encre' + e; encre.set(e, m); } return encre.get(e); };
  // une pièce : sa forme, un trait d'encre autour (coque retournée), son ombre
  function piece(g, m, { trait = .022, ombre = true, recoit = true, parent = S } = {}) {
    const o = new THREE.Mesh(g, m); o.castShadow = ombre; o.receiveShadow = recoit; parent.add(o);
    if (trait) { let h = g.clone(); h.deleteAttribute('uv'); h.deleteAttribute('normal'); h = mergeVertices(h, 1e-3); h.computeVertexNormals(); o.add(new THREE.Mesh(h, matEncre(trait))); }
    return o;
  }
  const lueur = (coul, r, force = 1) => { const c = toile(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, coul + 'ff'); g.addColorStop(.25, coul + '88'); g.addColorStop(.6, coul + '22'); g.addColorStop(1, coul + '00'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: force })); return m; };
  const bosse = (x, y, z, sx, sy, sz, m, o) => { const b = piece(new THREE.SphereGeometry(1, 28, 18), m, o); b.position.set(x, y, z); b.scale.set(sx, sy, sz); return b; };

  /* ---------- le ciel ---------- */
  { const c = toile(1024, 1024), X0 = c.getContext('2d'); let x = X0; const g = x.createLinearGradient(0, 0, 0, 1024); [[0, '#17105e'], [.3, '#38239f'], [.52, '#7a35bd'], [.68, '#d0509f'], [.76, '#ff8a8f'], [.82, '#ffb18a']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 110; i++) { x.fillStyle = `rgba(255,255,255,${.35 + .6 * alea(i)})`; x.beginPath(); x.arc(alea(i + 200) * 1024, 260 + alea(i + 400) * 420, 1 + 1.3 * alea(i + 600), 0, 7); x.fill(); }
    // l'aurore, notre signature
    const au = toile(1024, 1024); x = au.getContext('2d'); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) for (let i = 0; i < 260; i++) { const X = 250 + i * 2 + k * 60, Y = 520 + k * 60 + 60 * Math.sin(i * .028 + k * 2) + 22 * Math.sin(i * .09), h = 90 + 50 * Math.sin(i * .05 + k), q = x.createLinearGradient(0, Y - h, 0, Y + 16); const f = .11 * Math.sin(Math.PI * i / 260); q.addColorStop(0, 'rgba(60,240,200,0)'); q.addColorStop(.8, `rgba(70,255,205,${f})`); q.addColorStop(1, 'rgba(70,255,205,0)'); x.fillStyle = q; x.fillRect(X, Y - h, 5, h + 16); } X0.globalCompositeOperation = 'lighter'; X0.filter = 'blur(7px)'; X0.drawImage(au, 0, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(86, 70), new THREE.MeshBasicMaterial({ map: texture(c), depthWrite: false, fog: false })); m.position.set(6, 15, -48); S.add(m); }
  { const l = new THREE.Mesh(new THREE.CircleGeometry(1.35, 48), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); l.position.set(9.6, 15.6, -40); S.add(l); const h = lueur('#cdd6ff', 6.5, .75); h.position.set(9.6, 15.6, -39.9); S.add(h); }
  const nuage = mat(0x4650d8, { emissive: 0x1a1a80, fog: false }); const NU = [[-6, 14.5, -30, 1.5], [-9.5, 10.8, -33, 1.1], [1.2, 12.3, -31, 1.25], [8.4, 11.4, -29, 1.45], [14.5, 13.6, -32, 1.6], [15.5, 9.6, -30, 1], [4.5, 17, -33, 1.5], [-14, 17, -35, 1.6], [20, 16.5, -33, 1.4]];
  NU.forEach(([X, Y, Z, s], i) => { const g = new THREE.Group(); g.position.set(X, Y, Z); g.scale.setScalar(s); S.add(g); [[-1.5, 0, .62], [-.75, .34, .85], [.2, .5, 1], [1.05, .2, .78], [1.75, -.02, .52], [0, -.08, .8], [-.8, -.12, .66]].forEach(([a, b, r]) => { const o = piece(new THREE.SphereGeometry(r, 24, 16), nuage, { parent: g, trait: .035, ombre: false, recoit: false }); o.position.set(a, b, 0); o.scale.set(1, .62, .5); }); anim.push(t => { g.position.x = X + .16 * t * (i % 2 ? .6 : 1); }); });

  /* ---------- le sol, les collines, la rivière ---------- */
  const neige = mat(0x98a2f2), neige2 = mat(0x7f88e2), loin = mat(0x5a5dc8), plusLoin = mat(0x4a49b4), eau = mat(0x2a2f8e);
  { const c = toile(1024, 1024), x = c.getContext('2d'); x.fillStyle = '#8f9aef'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 700; i++) { x.fillStyle = ['rgba(255,255,255,.55)', 'rgba(80,80,200,.35)', 'rgba(190,230,255,.6)'][i % 3]; x.beginPath(); x.ellipse(alea(i) * 1024, alea(i + 900) * 1024, 1.6 + 2 * alea(i + 5), 1, 0, 0, 7); x.fill(); }
    const m = texture(c); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(8, 3);
    const s = piece(new THREE.BoxGeometry(60, 1.7, 14.6), new THREE.MeshLambertMaterial({ map: m }), { trait: .02, ombre: false }); s.position.set(4, -.85, -5.65); }   // bord avant à z = 1,65
  // les flaques de glace et les traces
  [[-1.9, 1.05, .34, .1], [-.95, 1.3, .22, .06], [-.2, 1.12, .3, .075], [.55, 1.34, .42, .1], [1.5, 1.1, .3, .07], [2.3, 1.32, .4, .1], [3.4, 1.06, .34, .08], [-2.9, 1.3, .4, .1], [4.6, 1.25, .4, .1], [-1.5, .62, .2, .05], [6, 1.1, .4, .1]].forEach(([X, Z, a, b]) => { const o = piece(new THREE.CylinderGeometry(1, 1, .02, 36), mat(0xbfe4ff, { emissive: 0x20306a }), { trait: .02, ombre: false }); o.position.set(X, .008, Z); o.scale.set(a, 1, b * 1.35); });
  // la corniche de neige et ses stalactites, au tout premier plan
  for (let i = 0; i < 46; i++) { const X = -9 + i * .52 + .1 * alea(i), r = .24 + .1 * alea(i + 30); bosse(X, -.62 - .04 * alea(i + 7), 1.72, r * 1.22, r * .82, .22, neige2, { trait: .026 }); if (i % 2) { const k = piece(new THREE.ConeGeometry(.055 + .03 * alea(i), .3 + .24 * alea(i + 3), 12), mat(0xcdefff, { emissive: 0x2a4aa0 }), { trait: .018 }); k.rotation.x = Math.PI; k.position.set(X + .24, -.9, 1.74); } }
  { const o = piece(new THREE.BoxGeometry(60, .1, 16), eau, { trait: 0, ombre: false }); o.position.set(4, -1.45, 9); }
  [[-1.6, 3.6, .5], [.9, 4.3, .34], [2.6, 3.4, .6], [4.6, 4.6, .42], [-3.4, 4.7, .55], [.1, 5.6, .4], [6.3, 3.6, .5], [2.1, 6.2, .5]].forEach(([X, Z, s], i) => { const o = piece(new THREE.CylinderGeometry(s, s * 1.12, .12, 6 + i % 3), mat(0xa9c4ff), { trait: .025 }); o.position.set(X, -1.37, Z); o.rotation.y = i; o.scale.z = .6; });
  [[-9, -13, 8, 3.4], [1, -15, 10, 4.1], [12, -14, 9, 3.8], [22, -14, 9, 3.4], [-19, -15, 9, 4]].forEach(([X, Z, a, b]) => bosse(X, -.6, Z, a, b, 4, loin, { trait: .04, ombre: false }));
  [[-13, 6.2], [-4, 8.2], [7, 6.8], [16.5, 8.6], [26, 7]].forEach(([X, h], i) => { const g = piece(new THREE.ConeGeometry(h * .95, h, 7), plusLoin, { trait: .05, ombre: false }); g.position.set(X, h / 2 - .5, -25 - i % 2); g.rotation.y = i; const s = piece(new THREE.ConeGeometry(h * .36, h * .36, 7), mat(0x8d8cf0), { trait: .04, ombre: false }); s.position.set(X, h - h * .19 - .46, -25 - i % 2 + .02); s.rotation.y = i; });
  // la route de glace derrière l'igloo
  { const r = piece(new THREE.BoxGeometry(60, .1, 1.5), mat(0x27257e), { trait: .025, ombre: false }); r.position.set(4, .0, -6.6); for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(.8, .09), new THREE.MeshBasicMaterial({ color: 0xffc95c })); d.rotation.x = -Math.PI / 2; d.position.set(-14 + i * 1.6, .06, -6.6); S.add(d); } for (const z of [-5.75]) for (let i = 0; i < 20; i++) bosse(-12 + i * 1.7, .02, z, .5, .2, .22, neige2, { trait: .02 }); }
  function sapin(X, Z, h, c = 0x1f6f8f) { const g = new THREE.Group(); g.position.set(X, 0, Z); S.add(g); const t = piece(new THREE.CylinderGeometry(.09 * h, .12 * h, .34 * h, 12), mat(0x7a3d63), { parent: g }); t.position.y = .15 * h; [[.42, .52, .4], [.34, .46, .66], [.24, .4, .9]].forEach(([r, k, y], i) => { const f = piece(new THREE.ConeGeometry(r * h, k * h, 18), mat(c), { parent: g }); f.position.y = y * h; const n = piece(new THREE.SphereGeometry(r * h * .52, 18, 12), neige, { parent: g, trait: .018 }); n.position.set(0, y * h + k * h * .2, 0); n.scale.set(1, .42, 1); }); anim.push(t2 => { g.rotation.z = .012 * Math.sin(t2 * 1.3 + X); }); }
  [[-3.6, -3.6, 2.4], [-6.3, -7.6, 3], [-1.8, -8.2, 2.8], [2.3, -8.4, 3.1], [5.1, -6.0, 2.05], [7.9, -5.4, 2.7], [9.6, -8, 3.2], [11.5, -5, 2.6], [3.7, -8.8, 2.4], [6.6, -8.9, 3], [-9, -8.4, 3.2]].forEach((a, i) => sapin(...a, [0x1f6f8f, 0x1a5f86, 0x267c93][i % 3]));

  /* ---------- l'igloo STUDIO ---------- */
  function mur() { const c = toile(2048, 1024), x = c.getContext('2d'); x.fillStyle = '#c3c9ff'; x.fillRect(0, 0, 2048, 1024); const n = 7, h = 1024 / n; for (let j = 0; j < n; j++) { const k = [16, 18, 20, 22, 24, 24, 24][j], l = 2048 / k, d = j % 2 ? l / 2 : 0; for (let i = -1; i <= k; i++) { const v = alea(i * 7 + j * 31); x.fillStyle = `rgb(${182 + 26 * v},${190 + 24 * v},255)`; x.beginPath(); x.roundRect(i * l + d + 5, j * h + 5, l - 10, h - 10, 24); x.fill(); x.strokeStyle = '#4d4fc0'; x.lineWidth = 6; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 6; x.beginPath(); x.moveTo(i * l + d + 30, j * h + 20); x.lineTo(i * l + d + l * .6, j * h + 20); x.stroke(); } } return texture(c); }
  const pierre = new THREE.MeshLambertMaterial({ map: mur() });
  function igloo(X, Z, r, { studio = false, porte = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(X, 0, Z); S.add(g);
    const d = piece(new THREE.SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), pierre, { parent: g, trait: .035 }); d.scale.y = 1.08; d.rotation.y = -.2;
    const s = piece(new THREE.SphereGeometry(r * 1.03, 48, 16, 0, Math.PI * 2, 0, .62), mat(0xe9edff), { parent: g, trait: .03 }); s.scale.y = 1.09;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = piece(new THREE.SphereGeometry(r * (.1 + .035 * alea(i)), 16, 12), mat(0xe9edff), { parent: g, trait: .024 }); b.position.set(Math.sin(a) * r * .6, r * .9, Math.cos(a) * r * .6); }
    for (let i = 0; i < 12; i++) { const a = -1.5 + i / 11 * 3, b = piece(new THREE.SphereGeometry(.3, 16, 12), neige, { parent: g, trait: .022 }); b.position.set(Math.sin(a) * r * 1.02, 0, Math.cos(a) * r * 1.02); b.scale.set(1.3, .5, .7); }
    // l'entrée : une arche, le fond chaud, la porte
    const k = r / 2.3, e = new THREE.Group(); e.position.set(porte, 0, Math.sqrt(r * r - porte * porte) - .25 * k); g.add(e); const f = new THREE.Shape(); f.moveTo(-.68 * k, 0); f.lineTo(-.68 * k, .62 * k); f.absarc(0, .62 * k, .68 * k, Math.PI, 0, true); f.lineTo(.68 * k, 0); f.lineTo(.47 * k, 0); f.lineTo(.47 * k, .62 * k); f.absarc(0, .62 * k, .47 * k, 0, Math.PI, false); f.lineTo(-.47 * k, 0); f.closePath();
    piece(new THREE.ExtrudeGeometry(f, { depth: .75 * k, bevelEnabled: false, curveSegments: 20 }), mat(0xb6beff), { parent: e, trait: .026 });
    const q = new THREE.Shape(); q.moveTo(-.48 * k, 0); q.lineTo(-.48 * k, .62 * k); q.absarc(0, .62 * k, .48 * k, Math.PI, 0, true); q.lineTo(.48 * k, 0); q.closePath(); const p = piece(new THREE.ShapeGeometry(q, 20), mat(0x8a2f4a, { emissive: 0x5a1c22 }), { parent: e, trait: 0 }); p.position.z = .5 * k; for (const a of [-.24, 0, .24]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.022 * k, .95 * k), new THREE.MeshBasicMaterial({ color: ENCRE })); l.position.set(a * k, .47 * k, .505 * k); e.add(l); } const po = piece(new THREE.SphereGeometry(.05 * k, 12, 10), mat(0xffc95c, { emissive: 0x805000 }), { parent: e }); po.position.set(.33 * k, .5 * k, .53 * k);
    // la fenêtre allumée
    const fa = .74, fx = Math.sin(fa) * r * .93, fz = Math.cos(fa) * r * .93, fe = new THREE.Group(); fe.position.set(fx, .52 * r, fz); fe.rotation.y = fa * .55; g.add(fe); const v = piece(new RoundedBoxGeometry(.62 * k, .56 * k, .16, 3, .05), new THREE.MeshBasicMaterial({ color: 0xffb95e }), { parent: fe }); v.position.z = .06; for (const [a, b] of [[.62 * k, .05 * k], [.05 * k, .56 * k]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(a, b, .05), mat(0x7a2d55)); c.position.z = .16; fe.add(c); } const lv = lueur('#ff9a4a', .85 * k, .55); lv.position.z = .2; fe.add(lv);
    if (studio) {
      const c = toile(1024, 320), x = c.getContext('2d'); x.fillStyle = '#3a1f78'; x.fillRect(0, 0, 1024, 320); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 6; for (const y of [90, 170, 240]) { x.beginPath(); x.moveTo(20, y); x.lineTo(1000, y + 8); x.stroke(); } x.font = '230px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffb052'; x.fillText('STUDIO', 512, 172); const m = [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshLambertMaterial({ map: texture(c), emissive: 0xffffff, emissiveMap: texture(c), emissiveIntensity: .45 }) : mat(0x3a1f78)); const b = piece(new THREE.BoxGeometry(1.5, .47, .14), m, { parent: e, trait: .026 }); b.position.set(-.34, 1.93, .72); b.rotation.z = -.025; const n = [-.6, -.2, .25, .62].map((a, i) => { const s = piece(new THREE.SphereGeometry(.17, 16, 12), mat(0xeef1ff), { parent: e, trait: .02 }); s.position.set(a - .34, 2.19, .72); s.scale.set(1.25, .5 + .1 * (i % 2), .7); return s; });
      const la = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2c8 })); la.position.set(-.86, 1.18, .62); e.add(la); const ll = lueur('#ffb066', 1.5, .85); ll.position.set(-.86, 1.18, .72); e.add(ll); anim.push(t => { ll.material.opacity = .8 + .06 * Math.sin(t * 7) + .04 * Math.sin(t * 17); });
    }
    return g;
  }
  igloo(1.75, -2.75, 2.35, { studio: true, porte: -.55 }); igloo(-5.0, -2.9, 1.7, { porte: .9 });
  const lampe = new THREE.PointLight(0xff9c52, 3.3, 7, 1.5); lampe.position.set(.2, 1.5, 1.0); S.add(lampe); const l2 = new THREE.PointLight(0xff9c52, 2.2, 5, 1.6); l2.position.set(-3.6, 1.2, -.6); S.add(l2);

  /* ---------- le grand panneau ---------- */
  const P = PANNEAU, pan = new THREE.Group(); pan.position.set(P.x, P.y, P.z); S.add(pan); const bois = mat(0x2c2690);
  for (const [a, b, c, d] of [[0, P.H / 2 + .07, P.L + .3, .15], [0, -P.H / 2 - .07, P.L + .3, .15], [-P.L / 2 - .07, 0, .15, P.H + .2], [P.L / 2 + .07, 0, .15, P.H + .2]]) { const o = piece(new RoundedBoxGeometry(c, d, .26, 3, .04), bois, { parent: pan, trait: .02 }); o.position.set(a, b, .04); }
  { const o = piece(new THREE.BoxGeometry(P.L + .1, P.H + .1, .1), mat(0x15123c), { parent: pan, trait: 0 }); o.position.z = -.06; }
  for (const a of [-1.42, 1.42]) { const o = piece(new RoundedBoxGeometry(.17, 2.6, .17, 3, .03), bois, { parent: pan }); o.position.set(a, -P.H / 2 - 1.36, -.02); bosse(P.x + a, .0, P.z + .1, .42, .2, .3, neige, {}); }
  for (let i = 0; i < 11; i++) { const o = piece(new THREE.SphereGeometry(.17, 16, 12), mat(0xe9edff), { parent: pan, trait: .018 }); o.position.set(-1.8 + i * .36, P.H / 2 + .16, .03); o.scale.set(1.35, .42 + .2 * alea(i), .85); if (i % 3 === 1) { const k = piece(new THREE.ConeGeometry(.035, .2 + .1 * alea(i), 10), mat(0xcdefff, { emissive: 0x2a4aa0 }), { parent: pan, trait: .012 }); k.rotation.x = Math.PI; k.position.set(-1.8 + i * .36, -P.H / 2 - .24, .1); } }
  const neon = new THREE.Mesh(new THREE.BoxGeometry(2.6, .07, .07), new THREE.MeshBasicMaterial({ color: 0xffe37a })); neon.position.set(0, P.H / 2 + .42, .16); pan.add(neon); for (const a of [-1.1, 1.1]) { const o = piece(new THREE.CylinderGeometry(.018, .018, .3, 8), bois, { parent: pan, trait: 0 }); o.position.set(a, P.H / 2 + .27, .1); }
  const nl = lueur('#ffcf5a', 1, .8); nl.scale.set(2.1, .75, 1); nl.position.set(0, P.H / 2 + .42, .24); pan.add(nl); const nlum = new THREE.PointLight(0xffc25a, 3, 6, 1.6); nlum.position.set(0, P.H / 2 + .5, .9); pan.add(nlum);
  const ec = toile(Math.round(P.L * P.px), Math.round(P.H * P.px)), et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace; et.anisotropy = 8; et.generateMipmaps = true; et.minFilter = THREE.LinearMipmapLinearFilter;
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(P.L, P.H), new THREE.MeshBasicMaterial({ map: et })); ecran.position.z = .06; pan.add(ecran);

  /* ---------- la lumière ---------- */
  S.add(new THREE.HemisphereLight(0xa9a4ff, 0x5c3796, 1.3)); const lune = new THREE.DirectionalLight(0xffd9f2, 1.45); lune.position.set(-4, 9, 11); lune.target.position.set(2, 0, -2); S.add(lune, lune.target); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); Object.assign(lune.shadow.camera, { left: -9, right: 9, top: 8, bottom: -7, near: 1, far: 32 }); lune.shadow.radius = 5; lune.shadow.bias = -.0006; lune.shadow.normalBias = .03; lune.shadow.intensity = .62;
  S.fog = new THREE.Fog(0x7a3fc0, 14, 75);

  /* ---------- la neige qui tombe ---------- */
  const flocons = new THREE.InstancedMesh(new THREE.SphereGeometry(.028, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false }), 260), M4 = new THREE.Matrix4(); flocons.frustumCulled = false; S.add(flocons);
  anim.push(t => { for (let i = 0; i < 260; i++) { const v = .5 + alea(i) * .7, y = 8 - ((alea(i + 300) * 9.4 + t * v) % 9.4); const x = -5 + alea(i + 500) * 15, z = -6 + alea(i + 800) * 6.6; M4.makeScale(...Array(3).fill(x > 2.6 && z > -4.6 ? 0 : .6 + alea(i + 77))); M4.setPosition(x + .25 * Math.sin(t * v + i), y - 1.2, z); flocons.setMatrixAt(i, M4); } flocons.instanceMatrix.needsUpdate = true; });

  /* ---------- les dessins plats posés dans le monde ---------- */
  function plat(c, l, h, { lit = true, ombre = true, ordre = 0 } = {}) { const t = c instanceof THREE.Texture ? c : texture(c), m = lit ? new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32 }) : new THREE.MeshBasicMaterial({ map: t, alphaTest: .35, alphaToCoverage: true, side: THREE.DoubleSide, fog: false }); const o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), m); o.castShadow = ombre; o.renderOrder = ordre; S.add(o); return o; }
  return { S, piece, lueur, mat, plat, ecran: { toile: ec, texture: et }, neon, nl, nlum, anime: t => anim.forEach(f => f(t)), allume: v => { neon.material.color.setHex(0xffe37a).multiplyScalar(.25 + .75 * v); nl.material.opacity = .8 * v; nlum.intensity = 3 * v; } };
}
