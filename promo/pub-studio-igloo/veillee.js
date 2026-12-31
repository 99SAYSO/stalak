// La veillée de Rapper A (film-14, « posts his cover art again and prays harder ») : le chiffre géant posé devant lui, les bougies qu'il allume
// pour prier plus fort, et lui qui fond à leur chaleur jusqu'à la flaque et la casquette. Tout dépend de l'heure donnée, rien ne bouge au hasard.
import * as THREE from 'three';
import * as O from '../../tools/mascotte3d/objets.js';
import { put, toon, cyl, lamp } from '../../tools/mascotte3d/decors.js';
import { merge, ball, sausage, fur } from '../../tools/mascotte3d/mascotte.js';

const TAU = Math.PI * 2, lerp = (a, b, u) => a + (b - a) * u, clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), inv = (t, a, b) => clamp((t - a) / (b - a)), doux = u => u * u * (3 - 2 * u), ressort = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
// Les bougies : [x, sol, z, hauteur, rayon]. La première brûle dès la première image, les autres arrivent dans cet ordre. Le milieu reste libre : c'est là qu'il fond.
export const BOUGIES = [[4.45, 0, 2.3, 4.2, .42], [-3.35, 0, 2.5, 3.9, .42], [-4.35, 0, 3.1, 3.0, .4], [5.35, 0, 3.0, 3.2, .42], [3.75, 0, 3.3, 2.7, .36], [-2.75, 0, 3.5, 2.5, .34], [-5.15, 0, 3.6, 2.2, .36], [5.9, 0, 3.7, 2.3, .36], [-5.35, 7.5, -.85, .9, .3], [6.35, 4.72, -1.6, .85, .32], [-3.2, 7.5, -1.5, .75, .28], [6.3, 0, 1.6, 4.6, .42], [-5.5, 0, 2.2, 3.7, .4]];
const R = { base: 2.2, torse: 1.62 };

export function creerVeillee({ S, g, siege, font, LP, lueur }) {
  /* ---------- le chiffre : des lettres en bloc, et deux chiffres qui basculent ---------- */
  const bloc = new THREE.Group(); g.add(bloc);
  const GROS = 2.2, PETIT = 1.03, PROF = .2, FIN = 1.05, BLANC = ['#ffffff', '#dfe4ec', '#ffffff', '#a7aeba', '#4c525e'], JAUNE = ['#ffe45c', '#ffb917', '#fff7bd', '#f08a00', '#b85c00'], ROUGE = ['#ff6b74', '#e0202f', '#ffc0c2', '#a30d1f', '#7d0918'];
  const encre = new THREE.MeshBasicMaterial({ vertexColors: true }), mots = (s, corps, teinte) => { const m = O.mot(font, s, { corps, teinte, prof: PROF, fin: FIN }); m.traverse(o => { if (o.isMesh) { o.material = encre; o.castShadow = false; } }); return m; };
  const vues = mots('VIEWS', PETIT, BLANC), LV = vues.userData.larg, ESP = .3, MI = GROS * .36, roues = ['97', '41'].map((s, i) => { const m = mots(s, GROS, i ? ROUGE : JAUNE), L = m.userData.larg; return { L, l: m.lettres.map(q => ({ q, x: q.position.x + L / 2 })) }; });
  bloc.add(vues); const pivots = [0, 1].map(i => { const p = new THREE.Group(); p.position.y = MI; bloc.add(p); return roues.map(r => { const q = r.l[i].q, h = new THREE.Group(); q.position.set(0, -MI, GROS * PROF / 2); h.add(q); p.add(h); return h; }).concat(p); });
  const place = roues.map(r => r.l.map(o => o.x - (r.L + ESP + LV) / 2)), chiffre = u => { vues.position.set(lerp((roues[0].L + ESP) / 2, (roues[1].L + ESP) / 2, doux(u)), 0, GROS * PROF / 2); pivots.forEach(([a, b, p], i) => { const v = clamp(u * 1.35 - i * .35), w = v < .5 ? doux(v * 2) : 1 - doux((v - .5) * 2); p.position.x = lerp(place[0][i], place[1][i], doux(v)); a.visible = v < .5; b.visible = !a.visible; a.rotation.x = b.rotation.x = (v < .5 ? 1 : -1) * w * Math.PI / 2; p.scale.setScalar(1 + .12 * Math.sin(v * Math.PI)); }); };

  /* ---------- les bougies ---------- */
  const cire = toon(0xf6f1e6), meche = toon(0x14161f), plein = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }); m.color.multiplyScalar(k); return m; }, COUL = [plein(0xff7a1a, 1.25), plein(0xffc93a, 1.35), plein(0xfff6cf, 1.5)];
  const feuille = (l, h) => { const s = new THREE.Shape(); s.moveTo(.03, h); s.bezierCurveTo(.16 * l, .74 * h, l, .5 * h, l, .25 * h); s.bezierCurveTo(l, -.07 * h, -l, -.07 * h, -l, .25 * h); s.bezierCurveTo(-l, .52 * h, -.3 * l, .62 * h, .03, h); return new THREE.ShapeGeometry(s, 18); }, F3 = [feuille(.4, 1.42), feuille(.27, .98), feuille(.14, .52)];
  const bougies = BOUGIES.map(([x, y0, z, h, r], i) => {
    const b = new THREE.Group(), id = 'bo' + i; b.position.set(x, y0, z); g.add(b); const c = put(b, cyl(r, r * 1.04, 1, 28), cire, [0, .5, 0], { piece: id }), haut = new THREE.Group(); b.add(haut);
    put(haut, new THREE.TorusGeometry(r * .86, r * .24, 12, 30), cire, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], piece: id }); [[.3, .55], [1.5, .9], [2.7, .4], [4.0, .7], [5.2, .5]].forEach(([a, l], j) => { const L = l * (.75 + .5 * ((i * .37 + j * .29) % 1)) * Math.min(1, h * .5); put(haut, new THREE.CapsuleGeometry(r * .2, L, 6, 12), cire, [Math.cos(a + i) * r * .95, -L / 2, Math.sin(a + i) * r * .95], { piece: id, ombre: false }); });
    put(haut, cyl(.045, .055, .34, 8), meche, [0, .2, 0], { trait: false, ombre: false }); const f = new THREE.Group(); f.position.y = .3; haut.add(f); F3.forEach((q, j) => { const m = put(f, q, COUL[j], [0, j * .06, j * .05], { ombre: false, trait: !j, piece: id + 'f' }); m.userData.fin = .62; });
    const k = r / .42, l = lueur(g, 0xff8326, 4.6 * k, 4.6 * k, [x, y0 + h + .8, z + .3], .5); return { b, c, haut, f, l, x, y0, z, h, k, cote: x < .5 ? 0 : 1 };
  });
  const chaud = [lamp(g, 0xff9340, 0, [-3.4, 4.6, 4.4], 15), lamp(g, 0xff9340, 0, [4.3, 4.8, 4.2], 15)], froid = []; S.traverse(o => { if (o.isLight && !chaud.includes(o)) froid.push([o, o.intensity]); });

  /* ---------- ses mains jointes : paume contre paume, les doigts vers le haut. Ses deux moufles rondes, côte à côte, ne se lisaient pas comme une prière. ---------- */
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), peau = n => n.children.find(o => o.isMesh).material, gant = peau(LP.arms[1].hand), bois = peau(LP.arms[1].sh), blanche = peau(LP.arms[1].wr), encreM = new THREE.MeshBasicMaterial({ color: 0x0a0d14 }), jointes = new THREE.Group(), paumes = new THREE.Group(); LP.haut.add(jointes); jointes.add(paumes);
  for (const s of [-1, 1]) {
    const o = { ombre: false, piece: 'mj' + s }, doigt = (z, h, r) => sausage([v3(s * .33, -.1, z), v3(s * .3, h * .55, z * 1.02), v3(s * .15, h, z * .94)], r, r * .86, 12, 14);
    put(paumes, merge([ball(v3(s * .32, -.2, 0), .6, .56, 1, .98, 26), doigt(-.4, 1.06, .185), doigt(-.13, 1.24, .195), doigt(.14, 1.26, .195), doigt(.41, 1.08, .185)]), gant, [0, 0, 0], o).userData.fin = .8; put(paumes, sausage([v3(s * .4, -.42, .42), v3(s * .36, .02, .68), v3(s * .2, .4, .66)], .19, .17, 12, 14), gant, [0, 0, 0], { ...o, piece: 'mp' + s }).userData.fin = .7;
    for (const [z, h] of [[-.27, 1.04], [0, 1.14], [.28, 1.05]]) put(paumes, sausage([v3(s * .47, .22, z), v3(s * .445, h * .55, z * 1.02), v3(s * .3, h, z * .95)], .034, .034, 10, 8), encreM, [0, 0, 0], { ombre: false, trait: false });
    const c = put(paumes, fur({ rx: .33, rz: .33, r: .22, n: 8, phase: .2 }), blanche, [s * .5, -.84, 0], { ombre: false, piece: 'mc' + s, rot: [0, 0, s * .62] }); c.userData.fin = .8;
    put(jointes, sausage([v3(s * .5, -.9, -.05), v3(s * 1.15, -1.35, -.35), v3(s * 1.72, -1.2, -1.1), v3(s * 1.5, .4, -2.1)], .19, .22, 26, 12), bois, [0, 0, 0], { ombre: false, piece: 'mb' + s }).userData.fin = .5;
  }
  paumes.rotation.set(.1, -.5, 0, 'YXZ');

  /* ---------- lui qui fond ---------- */
  const eau = new THREE.MeshBasicMaterial({ color: 0xbfe0fb }), larme = new THREE.LatheGeometry([[0, -.3], [.14, -.27], [.25, -.16], [.29, 0], [.25, .15], [.15, .33], [.05, .52], [0, .62]].map(p => new THREE.Vector2(...p)), 24), gouttes = Array.from({ length: 5 }, (_, i) => { const m = put(g, larme, eau, [0, 0, 0], { ombre: false, piece: 'gt' + i }); m.userData.fin = .36; return m; });
  const E = LP.eauDe, froide = new THREE.MeshBasicMaterial({ color: 0xa9c9e6 }), reflet = new THREE.MeshBasicMaterial({ color: 0xcfe4f5 }); [...E.mare.children, E.manche].forEach((o, i) => { if (o.isMesh) o.material = i === 1 ? reflet : o.userData.piece ? froide : o.material; });
  const repos = Object.fromEntries(['casquette', 'nez', 'chaine', 'medaillon'].map(n => [n, { p: E[n].position.clone(), q: E[n].quaternion.clone() }])), P0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), S0 = new THREE.Vector3(), M0 = new THREE.Matrix4(), EAU = .5;
  // f de 0 à 1. Le socle fond (0,03 à 0,5), le torse (0,32 à 0,8), puis la tête coule dans la flaque (0,8 à 0,94) ; sa casquette flotte, et ses deux yeux ressortent (0,92 à 1).
  function fond(f, t, mains) {
    const b = 1 - doux(inv(f, .03, .5)), to = 1 - doux(inv(f, .32, .8)), coule = doux(inv(f, .8, .94)), sort = i => ressort(inv(f, .92 + .02 * i, .985 + .015 * i)), rac = LP.root.position.y - 1.9;
    LP.etat({ base: Math.max(.012, b), torse: 1, fonte: .001 + .3 * inv(f, 0, .6) }); const lb = R.base * lerp(1.2, 1, b), lt = R.torse * lerp(1.16, 1, to), T = R.torse * to; LP.base.scale.set(lb, Math.max(.02, R.base * b), lb); LP.torse.scale.set(lt, Math.max(.05, T), lt); LP.torse.position.y = T * .62; LP.cou.position.y = T * 1.34;
    for (const s of [-1, 1]) { const a = LP.arms[s].sh; a.position.x = s * R.torse * .93 * lerp(.82, 1, to); a.position.y = T * .92 + .5 * (1 - to) - 3.4 * coule; a.visible = coule < .98 && mains < .85; }
    jointes.scale.setScalar(1.06 * (1 + .24 * (1 - inv(mains, .85, 1)))); jointes.position.set(0, T * .92 + .5 * (1 - to) - .72 - 3.4 * coule, 2.12 * lerp(1.1, 1, to)); jointes.visible = mains >= .85 && jointes.position.y > -.95; LP.collier.position.y = -1.34 * R.torse * (1 - to) - .5 * inv(f, .6, .8); LP.collier.visible = f < .82;
    const hs = 1 - doux(inv(f, .02, .46)); siege.scale.set(lerp(1.12, 1, hs), Math.max(.01, hs), lerp(1.12, 1, hs)); siege.position.y = 1.05 * hs; siege.visible = hs > .02; LP.root.position.y = lerp(.12, 1.9, hs) + rac; LP.head.position.y -= 3.4 * coule; LP.cou.rotation.x -= .62 * doux(inv(f, .05, .6)); LP.tout.visible = coule < .995; LP.nez.visible = coule < .45;
    LP.flaque.visible = f > .02; const m = lerp(.3, 1, Math.min(1, sortie(inv(f, .02, .9)))) * (1 + .012 * Math.sin(t * 2.4)); E.mare.scale.set(m, 1, m); E.mare.position.y = -.1;
    // la casquette : sur sa tête, puis posée sur l'eau dès que la tête passe dessous
    LP.root.updateMatrixWorld(true); M0.copy(LP.flaque.matrixWorld).invert().multiply(LP.casquette.matrixWorld).decompose(P0, Q0, S0); const flotte = P0.y < EAU, w = doux(inv(f, .88, 1)); LP.casquette.visible = !flotte; E.casquette.visible = flotte; if (flotte) { P0.y = EAU; E.casquette.position.lerpVectors(P0, repos.casquette.p, w); E.casquette.position.y += .05 * Math.sin(t * 2.4); E.casquette.quaternion.slerpQuaternions(Q0, repos.casquette.q, w); E.casquette.scale.copy(S0).lerp(UN, w); }
    LP.yeux.forEach((o, i) => { const u = sort(i); o.g.visible = u > .01; o.g.position.y = lerp(-1, .66, u) + .03 * Math.sin(t * 2.4 + i); o.g.scale.setScalar(Math.max(.01, lerp(.6, 1, u))); }); const v = sort(1); E.nez.visible = E.levre.visible = v > .01; E.nez.position.y = repos.nez.p.y - 1.1 * (1 - v); E.levre.position.y = -.5 * (1 - v);
    for (const n of ['chaine', 'medaillon']) { E[n].visible = v > .01; E[n].position.y = repos[n].p.y - 1.1 * (1 - v); } LP.brasFlaque.sh.visible = E.manche.visible = false;
    gouttes.forEach((m, i) => { const u = (t * .8 + i * .2) % 1, on = f > .03 && f < .5 && u > .06 && u < .94; m.visible = on; if (!on) return; const a = [-.35, 3.5, .5, 2.7, -.1][i]; P0.set(0, 0, 0).applyMatrix4(LP.head.matrixWorld); m.position.set(P0.x + Math.cos(a) * 1.95, lerp(P0.y - .2, .3, u * u), P0.z + .5 + Math.sin(a) * 1.1); const q = lerp(.55, 1, Math.min(1, u * 3)) * (1 - .5 * inv(u, .85, .94)); m.scale.set(q, q * (1 + .35 * u), q); });
  }
  const UN = new THREE.Vector3(1, 1, 1), sortie = u => 1 - (1 - u) ** 3;

  // v : { chiffre (0 : 97, 1 : 41), coup (1 : taille normale), vies : [0 à 1, une par bougie], force (taille des flammes), cire (hauteur qui reste), fonte (0 : entier, 1 : flaque), nuit (0 à 1, la pièce s'assombrit), mains (0 à 1, jointes au-dessus de 0,85) }
  // vue : la caméra quand elle est dans la pièce { p, q, d } ; le chiffre reste à la même place à l'image, même quand elle monte.
  return function regle(t, v, vue) {
    chiffre(v.chiffre ?? 0); const D = vue.d - 4.6, k = D / 19.5; bloc.quaternion.copy(vue.q); bloc.position.set(-.02 * k, -4.06 * k, -D).applyQuaternion(vue.q).add(vue.p); bloc.scale.setScalar(.935 * k * (v.coup ?? 1));
    const somme = [0, 0]; bougies.forEach((q, i) => { const e = Math.max(0, v.vies?.[i] ?? 0), on = e > .02; q.b.visible = q.l.visible = on; if (!on) return; const H = q.h * (q.y0 ? lerp(1, .6, 1 - (v.cire ?? 1)) : (v.cire ?? 1)) * e, feu = clamp((e - .72) / .28) * (v.force ?? 1) * q.k, d = Math.sin(t * 5.1 + i * 2.3), s = Math.sin(t * 8.3 + i * 1.7); q.c.scale.y = Math.max(.01, H); q.c.position.y = H / 2; q.haut.position.y = H; q.f.visible = feu > .02; q.f.scale.set(Math.max(.01, feu * (1 + .05 * s)), Math.max(.01, feu * (1 + .1 * d)), 1); q.f.rotation.set(0, 0, .1 * d + .05 * s); q.f.quaternion.premultiply(vue.q); q.l.position.y = q.y0 + H + .3 + .62 * feu; q.l.scale.setScalar(Math.max(.01, feu * (1 + .06 * d))); q.l.material.opacity = .42 * Math.min(1, feu); q.l.quaternion.copy(vue.q); somme[q.cote] += feu; });
    chaud.forEach((l, i) => { l.intensity = 15 * Math.min(6, somme[i]) * (1 + .05 * Math.sin(t * 6.7 + i * 2)); l.position.y = lerp(4.7, 3.2, v.fonte ?? 0); }); for (const [l, q] of froid) l.intensity = q * (1 - .5 * (v.nuit ?? 0)); const c = clamp((somme[0] + somme[1]) / 9); encre.color.setRGB(1, 1 - .05 * c, 1 - .2 * c); fond(v.fonte ?? 0, t, v.mains ?? 0);
  };
}
