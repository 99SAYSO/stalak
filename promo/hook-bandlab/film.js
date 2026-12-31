// Reel « Don't delete BandLab » : 10 plans calés image par image sur le reel de référence (21,7 s, 30 i/s).
// Aucun hasard, aucune horloge : même temps, même image. Repère : 1 unité = 100 px sur le plan z = 0.
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

const BANDLAB = 'm19.32 6.076 3.567 6.164A8.835 8.835 0 0 1 24 16.255C24 20.76 20.455 24 15.425 24h-6.85C3.545 24 0 20.76 0 16.255a8.925 8.925 0 0 1 1.102-4.015l3.567-6.164h3.349L3.84 13.342a6.033 6.033 0 0 0-.829 2.869c0 2.869 1.964 4.909 5.651 4.909h6.654c3.709 0 5.662-2.04 5.662-4.909a6.043 6.043 0 0 0-.829-2.869l-4.167-7.266h3.338Zm-8.444 11.509c-1.581 0-2.531-.927-2.531-2.236 0-1.789 1.822-3.349 3.819-3.785L7.473 0h8.182l1.505 2.891h-5.727l3.414 8.345c.295.655.448 1.364.448 2.073 0 2.476-2.455 4.276-4.419 4.276Z'; // logo : simple-icons
export const DUREE = 21.7;
export const C = { nonYet: 1.767, B: 2.7, C: 5.433, D: 7.833, E: 9.433, F: 11.5, G: 13.333, G2: 14.2, H: 15.1, H2: 15.8, I: 16.533, J: 17.933, K: 19.533 };
const W = 1080, H = 1920, PI = Math.PI, SOL = -7.3;
const X = p => (p - 540) / 100, Y = p => (960 - p) / 100;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), k = (t, a, b) => lim((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
const out = u => 1 - (1 - u) ** 3, inn = u => u ** 3, io = u => u * u * (3 - 2 * u), rebond = u => u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const COUL = ['#ef4a78', '#38e08a', '#f4e92b', '#9aa5ff', '#4fe0ee', '#f7a531', '#d490ff', '#ffd23f'];
const NOMS = ['hook FINAL', 'mastered v2', 'song 47', 'untitled 12', '3am demo', 'no skips', 'for the city', 'outro idea'];

export async function creer({ base = '/' } = {}) {
  /* ---- polices ---- */
  const LARG = [62, 72, 82, 92, 102, 112, 125];
  await Promise.all(LARG.map(async w => { const f = new FontFace('A' + w, `url(${base}assets/archivo-${w}.ttf)`); await f.load(); document.fonts.add(f); }));
  const police3d = new Font(await (await fetch(base + 'assets/done.json')).json());
  const img = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(src)); i.src = base + src; });
  const logo = await img('logo.png');
  const cache = new Map(), clip = async n => { n = lim(Math.round(n), 1, 450); if (!cache.has(n)) cache.set(n, await img(`ex/${String(n).padStart(4, '0')}.jpg`)); return cache.get(n); };

  /* ---- rendu ---- */
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.autoClear = false;
  r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, 1, 200), D = 9.6 / Math.tan(14 * PI / 180);
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .2;
  const cle = new THREE.DirectionalLight(0xffffff, 1.9); cle.position.set(-7, 14, 22); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); Object.assign(cle.shadow.camera, { left: -12, right: 12, top: 14, bottom: -14, near: 1, far: 60 }); cle.shadow.radius = 6; cle.shadow.bias = -.0006; cle.shadow.normalBias = .03; scene.add(cle);
  const amb = new THREE.AmbientLight(0xffffff, .5); scene.add(amb);
  const monde = new THREE.Group(); scene.add(monde);

  /* ---- outils matière et forme ---- */
  const plast = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .55, clearcoatRoughness: .2, ...o });
  const plat = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
  const forme = (w, h, rr) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + rr, y); s.lineTo(x + w - rr, y); s.absarc(x + w - rr, y + rr, rr, -PI / 2, 0); s.lineTo(x + w, y + h - rr); s.absarc(x + w - rr, y + h - rr, rr, 0, PI / 2); s.lineTo(x + rr, y + h); s.absarc(x + rr, y + h - rr, rr, PI / 2, PI); s.lineTo(x, y + rr); s.absarc(x + rr, y + rr, rr, PI, PI * 1.5); return s; };
  const bloc = (w, h, d, rr, mat, bis = Math.min(.12, d / 3)) => { const g = new THREE.ExtrudeGeometry(forme(w - bis * 2, h - bis * 2, Math.max(.01, rr - bis)), { depth: d - bis * 2, bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -d / 2 + bis); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const face = (w, h, rr, mat, z = 0) => { const g = new THREE.ShapeGeometry(forme(w, h, rr), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); const m = new THREE.Mesh(g, mat); m.position.z = z; return m; };
  const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f?.(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.x = x; return t; };
  const rr2 = (x, a, b, w, h, q, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  const ecrit = (x, s, a, b, c, corps, col = '#fff', al = 'left') => { x.font = `800 ${corps}px A${c}`; x.fillStyle = col; x.textAlign = al; x.fillText(s, a, b); };
  const G = (...e) => { const g = new THREE.Group(); e.length && g.add(...e); return g; };
  const pose = (o, x, y, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(Math.max(.0001, s)); return o; };
  const onde = (x, a, b, w, h, n, col, g = 1) => { x.fillStyle = col; const p = w / n; for (let i = 0; i < n; i++) { const v = h * (.18 + .82 * Math.abs(Math.sin(i * .9 + g) * Math.cos(i * .37 + g * 2))); x.beginPath(); x.roundRect(a + i * p, b - v / 2, p * .62, v, p * .3); x.fill(); } };

  /* ---- icônes ---- */
  const glyphe = (() => { const p = new SVGLoader().parse(`<svg viewBox="0 0 24 24"><path d="${BANDLAB}"/></svg>`).paths; return p.flatMap(q => SVGLoader.createShapes(q)); })();
  const iconeBL = (s = 6.8) => { const g = G(bloc(s, s, s * .17, s * .215, plast(0xcc0a0b), s * .02)), e = new THREE.ExtrudeGeometry(glyphe, { depth: .5, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 3, curveSegments: 16 }); e.translate(-12, -12, 0); const q = s * .5 / 24; e.scale(q, -q, q); { const i = e.index; if (i) for (let a = 0; a < i.count; a += 3) { const v = i.getX(a); i.setX(a, i.getX(a + 2)); i.setX(a + 2, v); } else { for (const n of ['position', 'uv']) { const t = e.attributes[n], z = t.itemSize; for (let a = 0; a < t.count; a += 3) for (let c = 0; c < z; c++) { const v = t.array[a * z + c]; t.array[a * z + c] = t.array[(a + 2) * z + c]; t.array[(a + 2) * z + c] = v; } } } e.computeVertexNormals(); } const m = new THREE.Mesh(e, plast(0xf6f3f0, { roughness: .45 })); m.position.z = s * .085; m.castShadow = true; g.add(m); return g; };
  const texLogo = toile(1024, 1024, x => { x.fillStyle = '#0b5fe0'; x.fillRect(0, 0, 1024, 1024); x.drawImage(logo, -6, -6, 1036, 1036); });
  const iconeST = (s = 6.8) => { const g = G(bloc(s, s, s * .17, s * .23, plast(0x0b5fe0), s * .025)); const a = face(s * .95, s * .95, s * .21, new THREE.MeshPhysicalMaterial({ map: texLogo, roughness: .4, clearcoat: .5, clearcoatRoughness: .15 }), s * .0862); a.receiveShadow = true; g.add(a); const b = a.clone(); b.rotation.y = PI; b.position.z = -s * .0862; g.add(b); return g; };

  /* ---- téléphone, cartes, étiquettes ---- */
  const tel = (h = 9.6) => { const w = h * .485, t = toile(620, 1280), g = G(bloc(w, h, h * .05, h * .075, plast(0x23252e, { metalness: .75, roughness: .25 }), h * .008)); const e = face(w * .945, h * .972, h * .064, plat({ map: t }), h * .0256); g.add(e); g.t = t; g.x = t.x; g.w = w; g.h = h; return g; };
  const barre = (x, c = '#fff') => { ecrit(x, '9:41', 64, 62, 102, 26, c); for (let i = 0; i < 4; i++) rr2(x, 478 + i * 9, 58 - i * 5, 6, 6 + i * 5, 2, c); rr2(x, 524, 42, 40, 20, 6, c); rr2(x, 240, 30, 140, 38, 19, '#000'); };
  const etiqs = NOMS.map((n, i) => toile(640, 140, x => { rr2(x, 0, 0, 640, 140, 0, COUL[i]); rr2(x, 18, 18, 104, 104, 24, '#0b0c12'); onde(x, 34, 70, 74, 74, 6, '#fff', i); ecrit(x, n, 146, 90, 112, 56, '#0b0c12'); x.strokeStyle = '#0b0c12'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(566, 72); x.lineTo(582, 90); x.lineTo(612, 52); x.stroke(); }));
  const etiq = (i, w = 4.1) => { const h = w * 140 / 640; return G(bloc(w, h, .3, h * .24, plast(COUL[i % 8], { roughness: .45 }), .05), face(w * .975, h * .9, h * .2, plat({ map: etiqs[i % 8] }), .153)); };
  const VUES = [8, 40, 225, 312, 300, 210, 60];
  const texCarte = await Promise.all(VUES.map(async (n, i) => { const im = await clip(n); return toile(540, 960, x => { x.drawImage(im, 0, 0, 540, 960); const d = x.createLinearGradient(0, 700, 0, 960); d.addColorStop(0, '#0000'); d.addColorStop(1, '#000c'); x.fillStyle = d; x.fillRect(0, 700, 540, 260); onde(x, 34, 850, 472, 70, 34, '#fff', i + 1); ecrit(x, NOMS[i], 34, 928, 102, 34, '#fff'); }); }));
  const carte = (i, h = 7.4) => { const w = h * .5625; return G(bloc(w + .34, h + .34, .2, .52, plast(0xffffff, { roughness: .5 }), .05), face(w, h, .38, plat({ map: texCarte[i % 7] }), .105)); };

  /* ---- décors ---- */
  const murs = {}, decor = (nom, f, sol, opSol) => { murs[nom] = { t: toile(540, 960, f), sol: new THREE.Color(sol), opSol }; };
  const radial = (x, cx, cy, R, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); a.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, 540, 960); };
  const grille = x => { radial(x, 270, 430, 760, [[0, '#f1f2f4'], [.6, '#dfe1e5'], [1, '#c3c7cd']]); x.filter = 'blur(5px)'; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const p = -30 + a * 158, q = 140 + b * 168; rr2(x, p + 5, q + 11, 118, 118, 28, '#a9b2c0aa'); rr2(x, p, q, 118, 118, 28, ['#e9ebef', '#d9dfe8', '#eef0f3', '#d3dbe6'][(a + b * 3) % 4]); x.fillStyle = '#f9fafb'; x.save(); x.translate(p + 59, q + 59); if ((a + b) % 3 === 0) { x.beginPath(); x.arc(0, 0, 25, 0, 7); x.fill(); } else if ((a + b) % 3 === 1) { x.rotate(PI / 4); x.fillRect(-20, -20, 40, 40); } else { x.fillRect(-24, -17, 48, 34); } x.restore(); } x.filter = 'none'; };
  decor('blanc', grille, '#e6e8eb', .9); decor('gris', x => radial(x, 270, 420, 760, [[0, '#f3f4f6'], [.6, '#dcdee2'], [1, '#bfc3ca']]), '#e3e5e8', .82);
  decor('sombre', x => radial(x, 170, 400, 560, [[0, '#a60d10'], [.45, '#4d0508'], [1, '#0e0102']]), '#0b0103', .72);
  decor('rouge', x => radial(x, 270, 430, 760, [[0, '#e8101d'], [.6, '#c50514'], [1, '#8c010c']]), '#c4000f', .7);
  decor('rideau', x => radial(x, 270, 430, 640, [[0, '#b90b12'], [.55, '#7d0409'], [1, '#2c0103']]), '#160103', .7);
  decor('bleu', x => radial(x, 270, 430, 700, [[0, '#5aa2ff'], [.4, '#1f6fe6'], [1, '#0b42ba']]), '#0a3fc4', .72);
  decor('nuit', x => radial(x, 270, 430, 620, [[0, '#1c5fd0'], [.5, '#0d2f7c'], [1, '#050d26']]), '#050b1f', .72);
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plat({ map: murs.blanc.t, depthWrite: false })); const sFond = new THREE.Scene(); sFond.add(mur); mur.scale.set(27, 48, 1); mur.position.z = -30;
  const sSol = new THREE.Scene(), sol = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), plat({ transparent: true, depthWrite: false })); sol.rotation.x = -PI / 2; sol.position.set(0, SOL, 14); sSol.add(sol);
  const degSol = toile(8, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#000'); g.addColorStop(.12, '#ddd'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); });
  const ombreT = toile(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#000b'); g.addColorStop(.5, '#0005'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const ombre = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plat({ map: ombreT, transparent: true, depthWrite: false })); ombre.rotation.x = -PI / 2; ombre.position.y = SOL + .02; sSol.add(ombre);
  const sRayons = toile(1024, 1024, x => { x.translate(512, 512); for (let i = 0; i < 18; i++) { x.rotate(PI / 9); const g = x.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-55, 500); x.lineTo(55, 500); x.fill(); } });
  const rayons = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), plat({ map: sRayons, transparent: true, depthWrite: false, opacity: 0 })); rayons.position.set(0, 0, -20); sFond.add(rayons);

  /* ---- plans A et J : l'icône, la croix, la main ---- */
  const A = G(), icA = iconeBL(7.7), croix = G(new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, .34, 48), plast(0xffffff)), new THREE.Mesh(new THREE.CylinderGeometry(1.13, 1.13, .1, 48), plat({ color: 0x15161a }))), croixG = G(croix);
  croix.rotation.x = PI / 2; croix.children[1].position.y = .16; croix.children.forEach(m => m.castShadow = m.receiveShadow = true); for (const s of [1, -1]) { const b = bloc(1.36, .33, .16, .1, plast(0xffffff), .03); b.position.z = .27; b.rotation.z = s * PI / 4; croixG.add(b); }
  const nomBL = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), plat({ map: toile(640, 160, x => ecrit(x, 'BandLab', 320, 108, 102, 92, '#22252b', 'center')), transparent: true }));
  const main = (() => { const s = new THREE.Shape(); // main « curseur » : l'index vers le haut, trois phalanges à droite, le pouce à gauche
    s.moveTo(-.62, -.2); s.lineTo(-.62, 3.3); s.absarc(0, 3.3, .62, PI, 0, true); s.lineTo(.62, 1.15); s.bezierCurveTo(.75, 1.75, 1.75, 1.75, 1.82, 1.0); s.bezierCurveTo(1.98, 1.5, 2.9, 1.45, 2.95, .72); s.bezierCurveTo(3.1, 1.15, 3.95, 1.05, 3.95, .3); s.lineTo(3.95, -1.6); s.bezierCurveTo(3.95, -2.9, 3.3, -3.4, 3.2, -4.3); s.lineTo(-.1, -4.3); s.bezierCurveTo(-.2, -3.3, -1.0, -2.7, -1.6, -1.8); s.lineTo(-2.45, -.55); s.bezierCurveTo(-2.75, .05, -2.0, .65, -1.45, .2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .2, bevelThickness: .34, bevelSegments: 8, curveSegments: 20 }), m = new THREE.Mesh(g, plast(0xfafafa, { roughness: .42 })); m.castShadow = true; const q = G(m); m.position.set(0, -3.7, 0); for (const x of [.75, 1.85, 2.95]) { const b = bloc(.1, 1.5, .1, .05, plat({ color: 0xbfc4cc }), .02); b.position.set(x, -3.6, .84); q.add(b); } return q; })();
  A.add(icA, croixG, nomBL, main); monde.add(A);

  /* ---- plan B : les sons sortent ---- */
  const B = G(), icB = iconeBL(4.9), telB = tel(9.9); B.add(icB, telB); monde.add(B); telB.x.fillStyle = '#12141f'; telB.x.fillRect(0, 0, 620, 1280); barre(telB.x); ecrit(telB.x, 'Finished songs', 44, 168, 102, 58); for (let i = 0; i < 7; i++) rr2(telB.x, 26, 216 + i * 146, 568, 128, 28, '#1a1d2b'); telB.t.needsUpdate = true;
  const chB = Array.from({ length: 22 }, (_, i) => { const e = etiq(i); B.add(e); return e; });

  /* ---- plan C : il se filme sur chaque son ---- */
  const CC = G(), telC = tel(9.9), cartesC = [0, 1, 2, 3, 4].map(i => carte(i, 8)); CC.add(telC, ...cartesC); monde.add(CC);
  const ecranC = async t => { const x = telC.x, im = await clip(lim(40 + Math.round((t - 6) * 30), 26, 40)), on = Math.floor((t - C.C) * 5) % 2 === 0; x.fillStyle = '#000'; x.fillRect(0, 0, 620, 1280); x.drawImage(im, -50, 0, 720, 1280); for (const [a, b, c, d] of [[0, 260, '#000b', '#0000'], [900, 1280, '#0000', '#000d']]) { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, c); g.addColorStop(1, d); x.fillStyle = g; x.fillRect(0, a, 620, b - a); } barre(x);
    rr2(x, 100, 104, 420, 92, 46, COUL[1]); onde(x, 138, 150, 60, 50, 5, '#0b0c12', 0); ecrit(x, NOMS[1], 208, 166, 102, 46, '#0b0c12'); // le son sur lequel il rappe
    x.fillStyle = on ? '#ff2b35' : '#ff2b3566'; x.beginPath(); x.arc(250, 246, 15, 0, 7); x.fill(); ecrit(x, 'REC', 278, 263, 112, 46);
    onde(x, 60, 985, 500, 90, 32, '#fff', 1); x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.arc(310, 1142, 74, 0, 7); x.stroke(); const q = 46 - 10 * k(t, 5.86, 6.0); rr2(x, 310 - q, 1142 - q, q * 2, q * 2, 26, '#ff2b35'); telC.t.needsUpdate = true; };

  /* ---- plans D et I : le calendrier ---- */
  const page = (n, c, l) => { const t = toile(800, 900, x => { x.fillStyle = '#f7f7f8'; x.fillRect(0, 0, 800, 900); x.fillStyle = c; x.fillRect(0, 0, 800, 230); ecrit(x, 'JANUARY', 400, 152, 112, 112, '#fff', 'center'); ecrit(x, String(n), 400, 720, 125, 400, '#0b0c10', 'center'); }); return G(bloc(7, 7.9, .16, .42, plast(0xffffff, { roughness: .6 }), .04), face(6.94, 7.84, .4, plat({ map: t }), .083)); };
  const calendrier = (nums, cols, cb, ic) => { const g = G(), b = bloc(7.7, 1.0, .9, .22, plast(cb), .08); b.position.y = 4.35; g.add(b); const d = bloc(7.2, 8.1, .3, .45, plast(cb), .05); d.position.set(.05, -.05, -.32); g.add(d); for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .5, 6, 12), plast(0xf4f4f4)); a.position.set(-2.6 + i * 1.3, 4.8, .15); a.castShadow = true; g.add(a); } g.pages = nums.map((n, i) => { const p = page(n, cols[i]); g.add(p); return p; }); g.ic = ic; g.add(ic); return g; };
  const calD = calendrier([20, 21, 22], ['#17181d', '#17181d', '#e3150f'], 0x17181d, iconeBL(2.7)), calI = calendrier([19, 20, 21], ['#0b2f86', '#0b2f86', '#0b5fe0'], 0x0b3fae, iconeST(2.9)); monde.add(calD); const I = G(calI), telI = [tel(9), tel(9)]; I.add(...telI); monde.add(I);
  const feuillette = (c, t, t1, t2) => c.pages.forEach((p, i) => { const u = i === 0 ? k(t, t1, t1 + .42) : i === 1 ? k(t, t2, t2 + .42) : 0, s = i ? -1 : 1, v = inn(u) * .6 + u * .4; pose(p, s * v * 7.5, -v * 13 + Math.sin(u * PI) * .8, .12 + (2 - i) * .1 + Math.sin(u * PI) * 3 + v * 3, -u * .9, s * u * .5, -s * v * .9); p.visible = u < 1; });

  /* ---- plan E : le rideau ---- */
  const E = G(), telE = tel(10.6); const noir = plast(0x15161b, { metalness: .4 }); for (const s of [-1, 1]) { const b = bloc(.55, 12.6, .9, .1, noir, .06); b.position.set(s * 3.45, -1.0, .2); E.add(b); } { const b = bloc(7.9, 1.8, 1.8, .2, noir, .08); b.position.set(0, 5.1, .4); E.add(b); } const icE = iconeBL(2.5); icE.position.set(0, 5.2, 1.65); E.add(icE); E.add(telE);
  const rid = G(), lame = plast(0xb9bbc4, { metalness: .35, roughness: .4 }); for (let i = 0; i < 17; i++) { const b = bloc(6.4, .66, .24, .12, lame, .07); b.position.y = i * .67; rid.add(b); } { const b = bloc(6.5, .8, .42, .1, plast(0xe3150f), .06); b.position.y = -.7; rid.add(b); } rid.position.z = .62; E.add(rid);
  const pancarte = G(bloc(6.7, 2.5, .22, .42, plast(0xffffff), .06), face(6.6, 2.4, .4, plat({ map: toile(1320, 480, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1320, 480); x.strokeStyle = '#e3150f'; x.lineWidth = 18; x.beginPath(); x.roundRect(34, 34, 1252, 412, 58); x.stroke(); ecrit(x, 'Studio needs', 660, 190, 112, 116, '#e3150f', 'center'); ecrit(x, 'PRO or MAX', 660, 372, 102, 178, '#0b0c10', 'center'); }) }), .113)); E.add(pancarte); monde.add(E);
  { const x = telE.x; x.fillStyle = '#14151c'; x.fillRect(0, 0, 620, 1280); barre(x); ecrit(x, 'Studio', 44, 180, 112, 74); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(210, 226); x.lineTo(210, 270); x.lineTo(246, 248); x.fill(); x.fillRect(300, 228, 40, 40); x.fillStyle = '#ff2b35'; x.beginPath(); x.arc(414, 248, 22, 0, 7); x.fill(); [['#ef4a78', 150, 230], ['#a35bff', 250, 220], ['#f4e92b', 130, 380], ['#38e08a', 190, 280], ['#4fb0ff', 270, 240], ['#f7a531', 140, 330]].forEach(([c, a, w], i) => { const y = 310 + i * 150; rr2(x, 26, y, 80, 122, 12, '#22242f'); rr2(x, a, y, w, 122, 16, c); onde(x, a + 14, y + 61, w - 28, 80, 16, '#ffffffcc', i); }); x.fillStyle = '#fff'; x.fillRect(338, 296, 5, 900); telE.t.needsUpdate = true; }

  /* ---- plan F : tout va dans Stalak ---- */
  const F = G(), icF = iconeST(6.6); F.add(icF); const volF = Array.from({ length: 26 }, (_, i) => { const e = i % 3 === 2 ? carte(i, 5) : etiq(i, 4.6); F.add(e); return e; }); monde.add(F);

  /* ---- plan G : les prises, puis calées ---- */
  const GG = G(), telG = tel(10.4), dos = face(telG.w * .95, telG.h * .97, .7, plast(0x0b5fe0), -.27); dos.rotation.y = PI; telG.add(dos); const scan = new THREE.Mesh(new THREE.PlaneGeometry(6.6, .16), plat({ color: 0xbfe4ff })), scan2 = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.5), plat({ color: 0x4fa8ff, transparent: true, opacity: .4, map: toile(4, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }) })); GG.add(telG, scan, scan2); monde.add(GG);
  const vig = await Promise.all([8, 14, 20, 40, 46, 225, 231, 312, 318, 324].map(clip));
  const ecranG = u => { const x = telG.x, ok = u > 0; x.fillStyle = ok ? '#071a45' : '#12141f'; x.fillRect(0, 0, 620, 1280); barre(x); ecrit(x, ok ? 'Synced' : 'My takes', 44, 172, 112, 66); if (ok) { const p = rebond(lim(u * 3)); x.save(); x.translate(540, 150); x.scale(p, p); x.fillStyle = '#2fe07d'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.strokeStyle = '#06210f'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-18, 2); x.lineTo(-5, 16); x.lineTo(19, -13); x.stroke(); x.restore(); }
    rr2(x, 26, 214, 568, 170, 28, ok ? '#0f2f73' : '#1e2233'); onde(x, 48, 299, 524, 120, 32, ok ? '#7fd0ff' : '#8a90a8', 3);
    const dec = [[60, 0], [-70, 0], [110, 0]]; for (let j = 0; j < 3; j++) { const y = 420 + j * 272, a = out(lim(u * 2.2 - j * .18)), dx = ok ? mix(dec[j][0], 0, a) : dec[j][0]; rr2(x, 26, y, 568, 246, 28, ok ? '#0f2f73' : '#1e2233'); x.save(); x.beginPath(); x.roundRect(26, y, 568, 246, 28); x.clip(); for (let i = 0; i < 5; i++) { const im = vig[(j * 3 + i % 3) % 10]; const q = 42 + dx + i * 122; x.drawImage(im, 0, 190, 540, 760, q, y + 18, 116, 164); } onde(x, 42 + dx, y + 214, 600, 40, 36, ['#ef4a78', '#f4e92b', '#38e08a'][j], 3); x.restore(); }
    if (ok) for (let i = 1; i < 5; i++) { x.fillStyle = `rgba(255,255,255,${.75 * lim(u * 3 - 1.2)})`; x.fillRect(38 + i * 122, 214, 5, 1000); } telG.t.needsUpdate = true; };

  /* ---- plan H : le montage, FINI ---- */
  const HH = G(), telH = [tel(9.4), tel(9.4), tel(10.6)]; HH.add(...telH); const jaune = plast(0xf6ee1c, { roughness: .3 }), lettres = [...'DONE'].map(c => { const g = new TextGeometry(c, { font: police3d, size: 3.05, depth: .95, curveSegments: 10, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 4 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, 0, 0); const m = new THREE.Mesh(g, jaune); m.castShadow = true; m.w = b.max.x - b.min.x; HH.add(m); return m; }); monde.add(HH);
  { const tot = lettres.reduce((s, m) => s + m.w, 0) + .28 * 3; let x = -tot / 2; for (const m of lettres) { m.px = x + m.w / 2; x += m.w + .28; } HH.ech = Math.min(1, 7.7 / tot); }
  // le snippet qui joue dans un téléphone : des coupes normales, puis un clignotement (morceaux choisis sans geste ambigu)
  const SUITE = [[205, 13], [306, 13], [240, 12], [292, 14], [212, 13], [226, 13], [246, 12], [290, 14]];
  const nClip = (t, dep = 0) => { let f = Math.max(0, Math.round(t * 30)), i = dep; for (;;) { const [a, n] = SUITE[i % 8]; if (f < n) return a + f; f -= n; i++; } };
  const joue = async (T, t, dep, blanc = 0) => { const im = await clip(nClip(t, dep)), x = T.x, L = 720, o = (L - 620) / 2; x.fillStyle = '#000'; x.fillRect(0, 0, 620, 1280); x.drawImage(im, -o, 0, L, 1280); const d = x.createLinearGradient(0, 1000, 0, 1280); d.addColorStop(0, '#0000'); d.addColorStop(1, '#000b'); x.fillStyle = d; x.fillRect(0, 1000, 620, 280); barre(x); onde(x, 50, 1190, 520, 60, 36, '#ffffff88', dep); x.save(); x.beginPath(); x.rect(50, 1100, 520 * ((t * .35 + dep * .2) % 1), 180); x.clip(); onde(x, 50, 1190, 520, 60, 36, '#fff', dep); x.restore(); if (blanc) { x.fillStyle = `rgba(255,255,255,${blanc})`; x.fillRect(0, 0, 620, 1280); } T.t.needsUpdate = true; };

  /* ---- plan K : l'éclatement ---- */
  const K = G(), icK = iconeST(5.9), telK = [tel(9), tel(9)]; K.add(icK, ...telK); monde.add(K);
  const txEclat = toile(1024, 1024, x => { x.fillStyle = '#d00c0d'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#f6f3f0'; x.translate(256, 256); x.scale(512 / 24, 512 / 24); x.fill(new Path2D(BANDLAB)); }); txEclat.wrapS = txEclat.wrapT = THREE.ClampToEdgeWrapping; txEclat.repeat.set(1 / 7.7, 1 / 7.7); txEclat.offset.set(.5, .5);
  const mE = [new THREE.MeshPhysicalMaterial({ map: txEclat, roughness: .35, clearcoat: .5 }), plast(0xb80d0a)], eclats = []; { const n = 7, P = (i, j) => [(-.5 + (i + (i % n ? (rnd(i * 9 + j) - .5) * .8 : 0)) / n) * 7.7, (-.5 + (j + (j % n ? (rnd(i + j * 13 + 5) - .5) * .8 : 0)) / n) * 7.7]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], tri = rnd(i * 7 + j * 3) > .45 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2, 3]]; for (const T of tri) { const pts = T.map(a => q[a]), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(-cx, -cy, -.5); const m = new THREE.Mesh(g, mE); m.castShadow = true; m.c = [cx, cy]; m.n = eclats.length; K.add(m); eclats.push(m); } } }
  const joues = [HH, K, I];

  /* ---- les titres ---- */
  const TITRES = [[0, ['DON’T DELETE', 'BANDLAB.'], 0], [C.nonYet, ['NOT YET.'], 0], [C.B, ['First,'], 1], [3.267, ['get your', 'SONGS out.'], 1], [4.2, ['EVERY', 'SINGLE ONE.'], 1], [C.C, ['Then'], 0], [5.867, ['FILM YOURSELF', 'rapping THEM.'], 0], [7.1, ['ALL OF THEM.'], 0], [C.D, ['Because'], 1], [8.1, ['JANUARY 22.'], 1], [C.E, ['the STUDIO'], 1], [10.2, ['goes behind a', 'MEMBERSHIP.'], 1], [C.F, ['Now bring', 'it ALL'], 1], [12.433, ['to STALAK.'], 1], [C.G, ['Your TAKES?'], 1], [C.G2, ['We SYNC them.'], 1], [C.H, ['The SNIPPETS?'], 1], [C.I, ['By JANUARY 21.'], 1], [C.J, ['Okay.'], 0], [18.7, ['NOW'], 0], [19.2, ['NOW you can', 'DELETE it.'], 0], [C.K, ['NOW you can', 'DELETE it.'], 1]];
  const TG = 150, TD = 930, compo = (s, nb = 1) => { const x = document.createElement('canvas').getContext('2d'), L = TD - TG; let best; for (const w of LARG) { x.font = `800 100px A${w}`; const m = x.measureText(s), corps = 100 * L / m.width, e = Math.abs(corps - 168); if (!best || e < best.e) best = { w, corps: Math.min(corps, nb > 1 ? 200 : 250), e, large: m.width }; } return best; };
  const mt = new Map(), titre = (x, t) => { let i = 0; while (i + 1 < TITRES.length && t >= TITRES[i + 1][0] - .001) i++; const [t0, l, clair] = TITRES[i], memes = i && TITRES[i - 1][1].join() === l.join(), u = memes || i === 0 ? 1 : out(k(t, t0 - .034, t0 + .1)); let y = 215; x.save(); x.textAlign = 'left'; x.fillStyle = clair ? '#fff' : '#0b0c10'; const cx = 540, cy = 340, s = mix(.93, 1, u); x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy); if (clair) { x.shadowColor = '#0006'; x.shadowBlur = 22; x.shadowOffsetY = 4; } for (const a of l) { if (!mt.has(a)) mt.set(a, compo(a, l.length)); const f = mt.get(a), cap = f.corps * .69; x.font = `800 ${f.corps}px A${f.w}`; const lw = f.large * f.corps / 100; x.fillText(a, (TG + TD - lw) / 2, y + cap); y += cap + 52; } x.restore(); };

  /* ---- la mise en scène ---- */
  const tous = [A, B, CC, calD, E, F, GG, HH, I, K], fond = (n, sh = 1, ox = 0, ow = 9) => { const m = murs[n]; mur.material.map = m.t; sol.material.color.copy(m.sol); sol.material.alphaMap = degSol; sol.material.opacity = m.opSol; ombre.scale.set(ow, 5, 1); ombre.position.x = ox; ombre.position.z = 0; ombre.material.opacity = sh; }, montre = g => tous.forEach(o => o.visible = o === g);
  const camera = (z = 0, x = 0, y = 0) => { cam.position.set(x, y, D - z); cam.lookAt(x * .6, y * .6, 0); };
  const tremble = (t, a = 1) => Math.sin(t * PI * 2 * 2.6) * .036 * a;

  async function place(t) {
    rayons.material.opacity = 0; ombre.position.y = SOL + .02;
    if (t < C.B || (t >= C.J && t < C.K)) { // A et J
      const j = t >= C.J; montre(A); fond('blanc', .5); const u = j ? t - C.J : t; camera(mix(0, 1.6, u / 2.7), 0, 0);
      const y0 = Y(1085), apD = j ? k(t, 18.33, 18.55) : 1, calme = j ? k(t, 18.3, 18.6) : 1 - k(t, C.nonYet, C.nonYet + .2), a = tremble(t, calme), appui = j ? k(t, 19.36, 19.5) : 0;
      pose(icA, X(480), y0, 0, 0, Math.sin(t * 1.4) * .1, a, j ? mix(.94, 1, out(k(u, 0, .25))) * (1 - .05 * appui) : 1); pose(nomBL, X(480), Y(1560), .2, 0, 0, a * .6);
      const ch = j ? 0 : k(t, C.nonYet, C.nonYet + .75), bx = X(812), by = Y(735); pose(croixG, bx - ch * 4.2 + a * 3, by - inn(ch) * 13 + Math.sin(ch * PI) * .7 + a * 4, 1 + Math.sin(ch * PI) * 3.4, ch * 5, ch * 3, a - ch * 3, j ? rebond(apD) * (1 - .1 * appui) : 1); croixG.visible = ch < 1 && apD > 0;
      const e = j ? out(k(t, 18.72, 19.1)) : out(k(t, -.12, .5)), part = j ? 0 : inn(k(t, C.nonYet - .1, C.nonYet + .2)), ap = j ? appui : Math.sin(k(t, .45, .8) * PI) * .5 + Math.sin(k(t, 1.05, 1.4) * PI) * .5;
      pose(main, bx + .1 + (1 - e) * 3.6 + part * 5 + ap * -.18, by - .25 - (1 - e) * 4.4 - part * 5 + ap * .2, 2.0 - ap * .4, .1, -.25, .44, .74); main.visible = part < 1 && e > 0;
    } else if (t < C.C) { // B
      montre(B); fond('sombre', .5, 2); const u = t - C.B; camera(mix(0, 2, u / 2.7), .3 * u / 2.7);
      pose(icB, X(265), Y(790), -.6, 0, .32, .03 + Math.sin(t * 2) * .02); const px = X(715), py = Y(1040); pose(telB, px, py, .3, 0, -.16, -.02);
      const fini = 4.2; chB.forEach((e, i) => { const t0 = i < 7 ? 2.72 + i * .2 : 4.12 + (i - 7) * .075, d = i < 7 ? .5 : .55, a = k(t, t0, t0 + d), v = io(a); e.visible = t >= t0; const sx = X(265), sy = Y(790); let rang = i; const def = t > fini ? (t - fini) * 7.2 : 0; const lig = i - def, visible = i < 7 ? lig > -.3 : true;
        const cible = i < 7 ? lig : Math.min(6, i - def), tx = px, ty = py + 2.71 - cible * 1.097; const arc = (rnd(i) - .5) * 7, z = .75 + Math.sin(a * PI) * (4 + rnd(i + 4) * 2.5); const cote = i % 2 ? 1 : -1;
        pose(e, mix(sx, tx, v) + Math.sin(a * PI) * (i < 7 ? 0 : cote * 1.3 - 1), mix(sy, ty, v) + Math.sin(a * PI) * (arc - 1), z, 0, mix(.4, -.16, v), mix(1.2 + rnd(i) * 2, -.02, out(a)) * (1), mix(.28, 1, out(a)) * (a >= 1 ? .97 : 1)); if (!visible || (a >= 1 && (cible < -.3 || cible > 6.3))) e.visible = false; });
    } else if (t < C.D) { // C
      montre(CC); fond('gris', .7); const u = t - C.C; camera(mix(-.6, 1.2, u / 2.4)); await ecranC(t);
      const ev = io(k(t, 6.95, 7.25)), s = rebond(k(t, C.C - .1, C.C + .22)); pose(telC, mix(-.35, -1.3, io(k(t, 6.0, 6.2))) - ev * 9, Y(1080) + (1 - s) * -1.5, 0, 0, mix(.5, .22, out(k(t, C.C, 6))), .03 + ev * .3, 1);
      const pris = out(k(t, 6.03, 6.22)); cartesC.forEach((c, i) => { c.visible = i === 1 ? t >= 6.0 : t > 6.98 + [1, 0, 2, 3, 4][i] * .1; const n = i - 2, e = rebond(k(t, 6.98 + [1, 0, 2, 3, 4][i] * .1, 7.24 + [1, 0, 2, 3, 4][i] * .1)); const ex = n * 2.35, ey = Y(1110) - Math.abs(n) ** 1.6 * .28, er = -n * .14; if (i === 1) pose(c, mix(mix(-.35, 1.25, pris), ex, e), mix(Y(1080) + .3 * pris, ey, e), mix(1, 1.6, pris) - i * .02, 0, mix(.22, -.1, pris) * (1 - e), mix(.03, -.13, pris) * (1 - e) + er * e, mix(1, .84, e)); else pose(c, mix(-2.35, ex, e), mix(Y(1110) - .28, ey, e), 1.6 + Math.abs(n) * -.25 + i * .06, 0, 0, mix(.14, er, e), .84); });
    } else if (t < C.E) { // D
      montre(calD); fond('rouge', .55); const u = t - C.D; camera(mix(0, 1.4, u / 1.6)); pose(calD, X(520), Y(1080), 0, 0, mix(.34, .12, out(k(u, 0, .7))), -.015, 1.02); feuillette(calD, t, 7.96, 8.26); pose(calD.ic, 3.1, -3.7, 1.15, 0, -.1, .16 + Math.sin(t * 3) * .03);
    } else if (t < C.F) { // E
      montre(E); fond('rideau', .5); const u = t - C.E; camera(mix(-1.2, 1.3, out(k(u, 0, 2)))); pose(E, 0, Y(1190), 0, 0, mix(.22, .06, out(k(u, 0, 1.4)))); pose(telE, 0, -1.4, 0, 0, 0, 0, 1.02);
      const d = k(t, 10.25, 10.68), b = d >= 1 ? Math.abs(Math.sin(k(t, 10.68, 10.86) * PI)) * .3 : 0; rid.position.y = mix(5.6, -5.7, inn(d) * .55 + d * .45) + b; rid.children.forEach(m => m.visible = rid.position.y + m.position.y < 4.7); const p = k(t, 10.74, 10.92); pancarte.visible = p > 0; pose(pancarte, 0, -1.5, mix(9, 1.35, out(p)), 0, 0, mix(.45, -.09, rebond(p)), mix(1.5, 1, out(p)));
    } else if (t < C.G) { // F
      montre(F); fond('bleu', .5); const u = t - C.F; camera(mix(0, 1.6, u / 1.83)); const tr = io(k(t, 12.55, 13.0)); pose(icF, 0, Y(1090), 0, 0, .12 + tr * PI * 2 - .16 * u / 1.8, .01, rebond(k(t, C.F - .12, C.F + .16)) * (1 + .06 * Math.sin(k(t, 12.9, 13.2) * PI))); rayons.material.opacity = .42 * Math.sin(k(t, 12.6, 13.3) * PI); rayons.rotation.z = t * .3; rayons.position.y = Y(1090);
      volF.forEach((e, i) => { const T = 1.15, a = ((u + .9 - i * .112) / T), v = lim(a); e.visible = a > 0 && a < 1; const R = 13 * (1 - v) ** 1.1 + .1, th = i * 2.4 + v * 2.6; pose(e, Math.cos(th) * R, Y(1090) + Math.sin(th) * R, 1.1 + (1 - v) * 5, .3 * Math.sin(th), .3 * Math.cos(th), th + .4, mix(.12, 1.05, (1 - v) ** .55)); });
    } else if (t < C.H) { // G
      montre(GG); const ap = t >= C.G2; fond(ap ? 'bleu' : 'nuit', .55); const u = t - C.G; camera(mix(-.2, 1, u / 1.77)); ecranG(ap ? k(t, C.G2 + .14, C.G2 + .8) + .001 : 0); const s = ap ? 1 : rebond(k(t, C.G - .1, C.G + .2)), ry = ap ? mix(-PI * .8, -.24, out(k(t, C.G2, C.G2 + .42))) : mix(.3, .1, u / .87); pose(telG, 0, Y(1070) - (1 - s) * 1.2, 0, 0, ry, ap ? .04 : -.02);
      const v = k(t, 13.4, 14.02); scan.visible = scan2.visible = !ap && v > 0 && v < 1; scan.position.set(0, Y(1070) + mix(5.3, -5.3, io(v)), .6); scan2.position.set(0, scan.position.y + .2, .5); telG.children[2].visible = ap;
    } else if (t < C.I) { // H
      montre(HH); const ap = t >= C.H2; fond(ap ? 'bleu' : 'nuit', .6); const u = t - C.H; camera(mix(0, .9, u / 1.43)); const e = out(k(t, C.H2, C.H2 + .22)), e2 = rebond(k(t, C.H2, C.H2 + .3)); const cli = (t >= 15.62 && t < C.H2) ? (Math.floor((t - 15.62) * 30 / 2) % 2) * .75 : 0;
      await joue(telH[2], u, 0, cli); telH[0].visible = telH[1].visible = ap; if (ap) { await joue(telH[0], u, 7); await joue(telH[1], u, 0); }
      pose(telH[2], 0, Y(1080) + e * .3, e * -.3, 0, mix(mix(.24, .14, k(u, 0, .7)), 0, e), mix(.03, 0, e), mix(1, .9, e)); pose(telH[0], -3.7 * e2, Y(1070), -1.6, 0, .3, .05); pose(telH[1], 3.7 * e2, Y(1070), -1.6, 0, -.3, -.05);
      lettres.forEach((m, i) => { m.visible = ap; const a = k(t, 15.82 + i * .035, 16.08 + i * .035), b = a >= 1 ? Math.abs(Math.sin(k(t, 16.08 + i * .035, 16.26 + i * .035) * PI)) * .35 : 0; pose(m, m.px * HH.ech * mix(1.25, 1, a), mix(14, Y(1555), a * a) + b, 2.3, 0, (1 - a) * .8, (1 - a) * (i % 2 ? .7 : -.6), HH.ech); });
    } else if (t < C.J) { // I
      montre(I); fond('bleu', .55); const u = t - C.I; camera(mix(0, 1.3, u / 1.4)); await joue(telI[0], u + .3, 1); await joue(telI[1], u + .3, 6); pose(telI[0], -3.9, Y(1050), -2.2, 0, .25, .06); pose(telI[1], 3.9, Y(1050), -2.2, 0, -.25, -.06); pose(calI, X(530), Y(1090), .4, 0, mix(-.3, -.08, out(k(u, 0, .7))), .01, .96); feuillette(calI, t, 16.6, 16.86); pose(calI.ic, 3.0, -3.6, 1.2, 0, -.12, -.12 + Math.sin(t * 3) * .03);
    } else { // K
      montre(K); fond('bleu', .5); const u = t - C.K; camera(mix(1.2, 0, out(k(u, 0, .5))) + u * .25); const yc = Y(1040), e = k(t, C.K, C.K + .42), sp = out(k(u, 0, .55)); pose(icK, 0, yc, 1.4, 0, (1 - sp) * PI * 2.0, 0, mix(.45, 1, out(e))); const p = rebond(k(t, 19.92, 20.24)); await joue(telK[0], u, 1); await joue(telK[1], u, 3); telK.forEach((T, i) => { const s = i ? 1 : -1; T.visible = t > 19.92; pose(T, s * 3.05 * p, yc + .1, -1.2, 0, -s * .2, -s * .07 * p, .92); });
      rayons.material.opacity = .5 * (1 - k(u, .1, .9)); rayons.rotation.z = u * .4; rayons.position.y = yc;
      eclats.forEach(m => { const n = m.n, [x, y] = m.c, L = Math.hypot(x, y) + .3, v = 1 - Math.exp(-u * 6.5), F2 = (5.5 + rnd(n) * 9), dx = x / L * F2 + (rnd(n + 50) - .5) * 5, dy = y / L * F2 + (rnd(n + 90) - .3) * 5; const zz = 2 + rnd(n + 20) * 9 - 2; pose(m, x + dx * v, yc + y + dy * v - u * u * .22 - u * .25, zz * v + .4, v * (rnd(n + 1) - .5) * 9 + u * .5 * (rnd(n) - .5), v * (rnd(n + 2) - .5) * 9 + u * .4, v * (rnd(n + 3) - .5) * 6, mix(1, .5 + rnd(n + 9) * .45, v)); if (Math.abs(m.position.x) < 3.9 && m.position.y < Y(560) && m.position.y > Y(1660)) m.visible = u < .22; else m.visible = true; });
    }
  }
  function passe() { r.clear(); r.render(sFond, cam); nomBL.visible = false; monde.scale.y = -1; monde.position.y = 2 * SOL; r.shadowMap.enabled = true; r.render(scene, cam); r.clearDepth(); r.render(sSol, cam); monde.scale.y = 1; monde.position.y = 0; nomBL.visible = true; r.clearDepth(); r.render(scene, cam); }
  // les moments rapides ont un flou de mouvement : plusieurs instants mélangés dans la même image
  const VITE = [[1.7, 2.4], [2.7, 5.43], [6.0, 6.3], [6.9, 7.6], [7.9, 8.75], [10.2, 11.0], [11.5, 13.33], [14.2, 14.6], [15.8, 16.3], [16.53, 17.35], [18.3, 19.2], [19.53, 20.3]];
  const fin = document.createElement('canvas'); fin.width = W; fin.height = H; const fx = fin.getContext('2d'), t2 = document.createElement('canvas'); t2.width = W; t2.height = H; const tx = t2.getContext('2d');
  const coupes = Object.values(C);
  async function image(t, { flou = true, ech = 9 } = {}) {
    const n = flou && VITE.some(([a, b]) => t >= a - .001 && t < b) ? ech : 1; fx.globalAlpha = 1; let q = 0; const lim2 = coupes.find(c => c > t + .0005) ?? 99;
    for (let i = 0; i < n; i++) { const s = Math.min(t + i / n / 30 * .7, lim2 - .0005); await place(s); passe(); q++; fx.globalAlpha = 1 / q; fx.drawImage(r.domElement, 0, 0); }
    fx.globalAlpha = 1; if (t >= 6.0 && t < 6.2) { fx.fillStyle = `rgba(255,255,255,${.75 * (1 - k(t, 6.0, 6.2)) ** 1.5})`; fx.fillRect(0, 0, W, H); } if (t >= C.K && t < C.K + .12) { fx.fillStyle = `rgba(255,255,255,${.55 * (1 - k(t, C.K, C.K + .12))})`; fx.fillRect(0, 0, W, H); }
    titre(fx, t); if (t >= 20.1) { const u = out(k(t, 20.1, 20.28)); fx.save(); fx.globalAlpha = u; fx.textAlign = 'center'; fx.shadowColor = '#0008'; fx.shadowBlur = 20; fx.font = '800 82px A102'; fx.fillStyle = '#fff'; const a = 'Comment ', b = 'SNIPPET', wa = fx.measureText(a).width, wb = fx.measureText(b).width, x0 = 540 - (wa + wb) / 2, y = 1545 + (1 - u) * 24; fx.textAlign = 'left'; fx.fillText(a, x0, y); fx.fillStyle = '#ffe11f'; fx.fillText(b, x0 + wa, y); fx.restore(); }
    if (cache.size > 60) for (const c of [...cache.keys()].slice(0, 20)) cache.delete(c);
    return fin;
  }
  return { image };
}
