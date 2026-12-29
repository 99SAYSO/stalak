// Vidéo « 1900Rugrat showed artists what NOT to do » (29/12/2026) : trois « erreurs », et la dernière l'a rendu célèbre. Pourquoi ?
// La voix commande tout : temps-v.json donne le début de chaque mot. Aucune secousse de caméra, aucun objet qui vibre (sa règle du 29/12).
// Son personnage 3D (tools/mascotte3d/rugrat.js, demande du 29/12 à 9 h 55) est là tout le long, avec la mascotte. Il ne parle pas, sa musique ne passe pas,
// et il n'est pas dans le passage Stalak (trois prises et montage) : rien ne doit laisser croire qu'il utilise l'application.
import { creerOutils, W, H, TAU, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargePhotos } from './photos.js';
import { put, toon, telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as D from '../../tools/mascotte3d/objets-disque.js';
import * as U from '../../tools/mascotte3d/objets-setup.js';
import * as M from '../../tools/mascotte3d/objets-posts.js';
import { rugrat } from '../../tools/mascotte3d/rugrat.js';
import * as E from '../../tools/mascotte3d/objets-erreurs.js';

export { W, H };
export const IPS = 30, IMAGES = 1373, BATTEMENTS = 103;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 9, mot: 'BEAT.' } }), { sc, font, x, FIN, TP, TEMPS, bt, w, cligne, pouls, cles, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base, true), { devant, etoiles, rayons, voile, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, enMain, pt, p } = se, PH = await chargePhotos(base, ['drake']);
  const sol = l => sc.lieu(l).sol, MG = sol('montagne'), IG = sol('iglooStudio'), FO = sol('foire'), BL = sol('banquise:libre'), RU = sol('rue:vide'), RM = sol('rue:matin'), MN = sol('montagne:nuit'), MR = sol('mer'), CLAC = 75 * TEMPS;
  const HAUT = { right: [2.4, .5, .4, 0, .1], left: [2.4, .5, .4, 0, .1] }, OUVRE = { right: [1.5, .7, 1.2, 0, .3], left: [1.5, .7, 1.2, 0, .3], tilt: .12 }, BAS = { right: [.3, .1, .1, 0, .1], left: [.3, .1, .1, 0, .1], nod: .22, bend: .1 };

  // 1900Rugrat : rap(groupe, t, place, poses, mine) à chaque image ; mêmes poses que la mascotte.
  const goth = new Image(); goth.src = base + 'assets/1900.png'; await goth.decode(); const RG = rugrat(goth);
  const rap = (g, t, { x = 0, y = 0, z = 0, s = 1, sol = 0, ry = 0 }, po, visage = 'cool', v = 0) => { if (RG.root.parent !== g) g.add(RG.root); applique(RG, suite(t, po)); RG.root.position.set(x, sol + y, z); RG.root.rotation.set(0, ry, 0); RG.root.scale.setScalar(s); RG.visage(visage, v, cligne(t + 1.3)); RG.sway(t + 22, 1.5); RG.root.updateMatrixWorld(true); };
  // Le duo en bas de l'image, sous un grand objet : lui à gauche, la mascotte à droite.
  const PR = sol => ({ x: -2.4, y: 0, z: 0, s: .66, ry: .14, sol }), CD = sol => cles(0, {}, [[0, pt([0, sol + 5, 0], 80, 1335)]]), PM = sol => ({ x: 2.65, y: 0, z: 0, s: .6, ry: -.14, sol }), joueM = (t, po, nom) => m => { applique(m, suite(t, po)); m.sway(t + 22, 2); mine(m, nom, t); };
  const CALME = { right: [.34, .1, .1, 0, .3], left: [.34, .1, .1, 0, .3] }, DOIGT = { right: [2.35, .45, .25, 0, .15, 1], left: [.4, .1, .1, 0, .3], tilt: .06 }, DOIGTG = { left: [2.35, .45, .25, 0, .15, 1], right: [.4, .1, .1, 0, .3], tilt: -.06 }, TETE = { right: [2.15, .55, 1.15, 0, .75], left: [2.15, .55, 1.15, 0, .75], nod: .08 }, HOP = t => .22 * Math.abs(Math.sin(bt(t) * Math.PI / 2));

  /* ---------- 1. Son nom, immense, puis le titre entier (hook) ---------- */
  const T1B = w(1, 8) - .05;
  // Le hook de la vidéo de référence (sa demande du 29/12 à 10 h 33) : dès la première image, la photo du rappeur en haut, une courbe rouge qui tombe, le titre entier dessous.
  const FACE = new Image(); FACE.src = base + 'photos/1900rugrat.jpg'; await FACE.decode();
  const ligne = (mots, Y, c, larg) => { x.font = `400 ${c}px "Lilita One"`; const l = mots.map(m => x.measureText(m[0]).width), T = l.reduce((a, b) => a + b), k = Math.min(1, larg / T); x.save(); x.translate(540 - T * k / 2, Y); x.scale(k, k); x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; let X = 0; mots.forEach(([m, coul], i) => { if (coul) { x.lineWidth = c * .13; x.strokeStyle = '#0a0d14'; x.strokeText(m, X, 0); } X += l[i]; }); X = 0; mots.forEach(([m, coul], i) => { x.fillStyle = coul || '#fff'; x.fillText(m, X, coul ? 0 : c * .06); X += l[i]; }); x.restore(); };
  const affiche1 = t => { const LG = 660, HG = LG * FACE.naturalHeight / FACE.naturalWidth, X0 = 540 - LG / 2, Y0 = 150, z = 1.02 + .02 * t, w0 = FACE.naturalWidth / z, h0 = FACE.naturalHeight / z; x.save();
    x.fillStyle = '#0a0d14'; x.fillRect(X0 - 6, Y0 - 6, LG + 12, HG + 12); x.drawImage(FACE, (FACE.naturalWidth - w0) * .35, (FACE.naturalHeight - h0) * .3, w0, h0, X0, Y0, LG, HG);
    const CX = X0 + LG - 118, CY = Y0 + 168, R = 138; x.beginPath(); x.arc(CX, CY, R, 0, TAU); x.fillStyle = '#7d0918'; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(255,90,100,.28)'; x.lineWidth = 3; for (let i = -5; i < 6; i++) { x.beginPath(); x.moveTo(CX + i * 34, CY - R); x.lineTo(CX + i * 34, CY + R); x.moveTo(CX - R, CY + i * 34); x.lineTo(CX + R, CY + i * 34); x.stroke(); }
    const P = [[-118, -62], [-84, -78], [-62, -38], [-34, -56], [-6, 2], [20, -18], [44, 34], [60, 20], [82, 62]], k = 4 + 4 * doux(inv(t, 0, .9)), pts = P.slice(0, Math.floor(k) + 1); if (k < 8) { const a = P[Math.floor(k)], b = P[Math.floor(k) + 1], u = k % 1; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } x.lineJoin = x.lineCap = 'round'; for (const [c, l] of [['#0a0d14', 22], ['#ff3b4a', 12]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = l; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(CX + a, CY + b)); x.stroke(); const [a, b] = pts.at(-1), [c0, d0] = pts.at(-2), an = Math.atan2(b - d0, a - c0); x.save(); x.translate(CX + a, CY + b); x.rotate(an); x.lineWidth = l === 22 ? 14 : 3; x.beginPath(); x.moveTo(26, 0); x.lineTo(-20, -24); x.lineTo(-20, 24); x.closePath(); x.fill(); x.stroke(); x.restore(); }
    x.restore(); x.beginPath(); x.arc(CX, CY, R, 0, TAU); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke();
    ligne([['1900Rugrat', '#ffd23f'], [' showed artists', '#fff']], 640, 128, 980); ligne([['what ', '#fff'], ['NOT', '#ff4a57'], [' to do ', '#fff'], ['😭💔']], 762, 128, 980); x.restore(); };
  const tN1 = w(1, 5), HK = { x: 2.3, z: .6, s: .66, ry: -.1, sol: MG };
  plan('montagne', 0, T1B, g => {
    lampe(g, 40, 0xfff0dc, [0, 11, 13]);
    return t => ({ vide: true, calque: voile(.5, 900), m: HK, vue: cles(t, {}, [[0, pt([0, MG + 5.4, 0], 97, 1330, { az: .03 })], [0, pt([0, MG + 5.4, 0], 105, 1330, { az: -.01 }), T1B, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { ...DOIGTG }]], p(w(1, 3), OUVRE, .25), p(tN1 - .05, { right: [.95, 1.25, .0, 0, .3], left: [.95, 1.25, .0, 0, .3], nod: .08 }, .18)])); m.sway(t + 22, 2); mine(m, t < tN1 ? 'malicieux' : 'crie', t); },
      avant: () => rap(g, t, { x: -1.5, z: -.4, s: .84, ry: .06, sol: MG }, [[-9, ['repos', DOIGT]], p(w(1, 3), { ...CALME, tilt: .08 }, .25), p(tN1 - .05, { right: [1.5, .7, 1.2, 0, .3], left: [1.5, .7, 1.2, 0, .3], tilt: -.1 }, .2)], t < tN1 ? 'cool' : 'rire'), dessus: () => affiche1(t) });
  });
  plan('foire', T1B, TP[1], g => {
    const n = nom(g, ['AND', 'YOU?!'], ['blanc', 'jaune'], 900), tY = w(1, 10); lampe(g, 60, 0xfff0dc, [0, 11, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, m: { x: 1.75, z: 1, s: .8, sol: FO }, vue: cles(t, {}, [[T1B, pt([0, FO + 6.4, 0], 88, 1010, { az: -.07 })], [T1B, pt([0, FO + 6.8, 0], 106, 1010, { az: .02 }), 1.2]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, 1.25, .0, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], bend: .14, nod: -.06 }]], p(tY - .06, { right: [.8, 1.3, .1, 0, .1, 1], left: [.95, -.15, -1.3, 0, .35], bend: .18, nod: -.02, lean: .07, tilt: .1 }, .25)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { rap(g, t, { x: -2.3, z: -.6, s: .84, ry: .12, sol: FO }, [[-9, ['repos', CALME]], p(tY, { right: [.4, .1, .1, 0, .3], left: [.8, 1.2, .1, 0, .1, 1], tilt: .1 }, .25)], 'cool'); n(t, [w(1, 8), w(1, 9)], 300, 11.6); } });
  });

  /* ---------- 2. Trois cases ; la dernière brille ---------- */
  const CASES = [0, 1, 2].map(i => calme(E.erreur(font, String(i + 1), { doree: i === 2 }))), case1 = (g, i, X, Y, Dz, k, rz = 0, croix = 0, ry = 0) => { const c = CASES[i]; if (c.parent !== g) g.add(c); c.croix(croix); c.visible = k > 1; if (c.visible) surEcran(c, X, Y, Dz, k, { rz, ry }); return c; };
  plan('banquise:libre', TP[1], TP[2], g => {
    const tL = w(2, 3), tF = w(2, 7), n = nom(g, ['3', 'MISTAKES'], ['rouge', 'blanc'], 880), n2 = titre(g, 'THE LAST ONE...', 'jaune'), n3 = titre(g, 'MADE HIM FAMOUS', 'vert', { graine: 6 }), et = etoiles(g, 9, 1); lampe(g);
    return t => { const z = doux(inv(t, tL - .1, tL + .25)); return { vide: true, m: PM(BL), regle: joueM(t, [[-9, ['repos', CALME]], p(TP[1] + .02, { ...DOIGTG }, .2), p(tF, HAUT, .2)], t < tF ? 'malicieux' : 'surpris'), calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 800), vignette: .12, vue: CD(BL),
      avant: () => { [0, 1, 2].forEach(i => { const a = TP[1] + .02 + i * .13, k = tape(t, a, .1, 1.6) * (t > a - .1 ? 1 : 0), X = 200 + 340 * i; if (i < 2) case1(g, i, X - 900 * z, 780, 12, 100 * k, .03 * Math.sin(t * 3 + i)); else case1(g, 2, lerp(X, 540, z), lerp(780, 790, z), lerp(12, 11, z), k * lerp(100, 148, z) * (1 + .05 * pouls(t) * z), .035 * Math.sin(t * 3.4), 0, .25 * Math.sin(t * 2.4)); });
        rap(g, t, PR(BL), [[-9, ['repos', CALME]], p(tL, DOIGT, .2), p(tF, HAUT, .2)], t < tF ? 'cool' : 'rire'); n(t, [TP[1] + .02, w(2, 1)], 330, 12, tL - .16); n2(t, tL, { Y: 330, larg: 920, D: 10.6, t1: tF - .15 }); n3(t, tF, { Y: 330, larg: 960, D: 10.6 }); et(t, [[-3.6, BL + 13.4, 4], [3.6, BL + 13.4, 4], [-3.8, BL + 9.6, 4], [3.8, BL + 9.6, 4]], t > tL); }, dessus: () => flash(t, tL, .35, .07) }; };
  });
  // Le début d'une erreur : sa case prend l'image, son numéro aussi.
  const annonce = (lieu, de, a, i, c1, c2) => plan(lieu, de, a, g => {
    const n = titre(g, 'MISTAKE ' + (i + 1), i === 2 ? 'jaune' : 'rouge'), s = sol(lieu); lampe(g);
    return t => { const u = elan(inv(t, de - .05, de + .22)); return { vide: true, m: PM(s), regle: joueM(t, [[-9, ['repos', CALME]], p(de + .05, i === 2 ? HAUT : DOIGTG, .2)], i === 2 ? 'surpris' : 'malicieux'), calque: rayons(t, c1, c2, 540, 800), vignette: .12, vue: CD(s), avant: () => { rap(g, t, PR(s), [[-9, ['repos', CALME]], p(de + .05, i === 2 ? DOIGT : i ? { ...BAS } : { ...OUVRE, right: [1.2, .6, 1.2, 0, .4], left: [1.2, .6, 1.2, 0, .4] }, .2)], ['cool', 'triste', 'rire'][i]); case1(g, i, 540, lerp(2300, 800, u), 11, 150 * (1 + .1 * inv(t, de, a)), .05 * Math.sin((t - de) * 4), 0, .5 * (1 - u) + .12 * Math.sin(t * 2.6)); n(t, de + .06, { Y: 340, larg: 860, D: 10.8 }); } }; };
  });

  /* ---------- 3. Quatre-vingt mille abonnés en une semaine… banni ---------- */
  const T3A = w(3, 2) - .05, T3B = w(3, 8) - .05, tB = w(3, 11), PRO = E.ecranProfil(), telP = devant(U.telGlace(PRO, { coque: 0x14161f })), foule = A.foule(18, null, {});
  const gens = (g, t, s0, u) => { if (foule.parent !== g) g.add(foule); foule.visible = true; foule.regle(i => { const h = rng(i * 13 + 5), l = Math.floor(i / 6), a = inv(u, i / 24, i / 24 + .2), k = elan(a); return { x: ((i % 6) - 2.5 + (l % 2) * .5) * 2.0, y: s0 - 5 * (1 - k) + .35 * Math.abs(Math.sin(bt(t) * Math.PI + h() * 2)), z: 2.4 - l * 1.9, ry: (h() - .5) * .4, ech: a > .1 ? .78 : .001, bras: .8, bras2: .2 + .7 * Math.abs(Math.sin(bt(t) * Math.PI / 2 + i)) }; }); };
  annonce('montagne', TP[2], T3A, 0, '#ff4a57', '#c8172a');
  plan('mer', T3A, T3B, g => {
    const af = affiche(g, '00,000', 'FOLLOWERS'), tM = w(3, 3) + .3, n = titre(g, 'IN 1 WEEK', 'vert', { graine: 5 }), tW = w(3, 5), et = etoiles(g, 8, 1); lampe(g, 60, 0xffe6cf, [0, 12, 14]);
    return t => { const k = sortie(inv(t, T3A, tM)); return { vide: true, m: { x: 2.3, y: 1.7 + HOP(t), z: -3.6, s: .6, sol: MR }, regle: joueM(t, [[-9, ['repos', HAUT]]], 'rire'), calque: voile(.5, 820), vue: cles(t, {}, [[T3A, pt([0, MR + 3.4, 0], 78, 1230, { az: .08, el: .05 })], [T3A, pt([0, MR + 3.4, 0], 92, 1230, { az: -.03, el: .05 }), 1.9]]),
      avant: () => { gens(g, t, MR, inv(t, T3A, tM + .1)); rap(g, t, { x: -1.7, y: 1.5 + HOP(t), z: -4, s: .72, sol: MR }, [[-9, ['repos', { ...HAUT }]], p(tW, { ...HAUT, right: [2.0, .5, .9, 0, .4], left: [2.6, .3, .2, 0, .1, 1], tilt: .08 }, .25)], 'rire'); af(t, 80000 * k, { Y: 330, larg: 760, t0: T3A + .02, tl: w(3, 4), sous: .72, coups: [tM], fin: tW - .16 }); n(t, tW, { Y: 370, larg: 860, D: 11 }); et(t, [[-4.2, MR + 9, 3], [4.2, MR + 9, 3], [-4.4, MR + 5, 3], [4.4, MR + 5, 3]], t > tM); } }; };
  });
  plan('rue:vide', T3B, TP[3], g => {
    const af = affiche(g, '00,000', 'FOLLOWERS', 'jaune'), n = titre(g, 'BANNED!', 'rouge', { graine: 5 }); lampe(g, 50, 0xffffff, [0, 12, 14]);
    return t => { const b = t > tB - .02, k = b ? 1 - sortie(inv(t, tB, tB + .4)) : 1; return { vide: true, m: PM(RU), regle: joueM(t, [[-9, ['repos', HAUT]], p(tB, TETE, .2)], b ? 'surpris' : 'rire'), calque: rayons(t, b ? '#5a0a16' : '#ffb81c', b ? '#3a0510' : '#ff9500', 540, 960), vignette: b ? .35 : .14, vue: CD(RU),
      avant: () => { if (telP.parent !== g) g.add(telP); telP.visible = true; PRO.peint(80000 * k, b ? 1 : 0); const c = b ? inv(t, tB, tB + .5) : 0; rap(g, t, PR(RU), [[-9, ['repos', HAUT]], p(tB, TETE, .2)], b ? 'surpris' : 'rire'); surEcran(telP, 540, 880 + 20 * doux(c), 11, 60 * (1 + .1 * inv(t, T3B, tB)), { rz: b ? -.12 * doux(c) : .03 * Math.sin(t * 4), ry: .14 * Math.sin(t * 2.4) }); af(t, 80000 * k, { Y: 330, larg: 700, t0: T3B, sous: .72, fin: tB - .1 }); n(t, tB, { Y: 340, larg: 920, D: 10 }); }, dessus: () => flash(t, tB, .4, .08) }; };
  });

  /* ---------- 4. Quatre mois après il revient ; pendant des années, personne ---------- */
  const T4B = w(4, 5) - .05;
  plan('banquise:libre', TP[3], T4B, g => {
    const n = nom(g, ['4', 'MONTHS', 'LATER'], ['jaune', 'blanc', 'blanc'], 940), n2 = titre(g, "HE'S BACK!", 'vert', { graine: 5 }), tH = w(4, 3), tK = w(4, 4), pf = bouffeeD(g, 12); lampe(g, 60, 0xfff0dc, [0, 11, 12]);
    return t => ({ vide: true, calque: voile(.4, 760), m: { x: 2.6, z: .6, s: .6, ry: -.2, sol: BL }, vue: cles(t, {}, [[TP[3], pt([0, BL + 5, 0], 86, 1090, { az: .1 })], [TP[3], pt([0, BL + 5, 0], 100, 1090, { az: -.03 }), 1.3]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', OUVRE]], p(tK - .08, HAUT, .2)])); m.sway(t + 22, 2); mine(m, t < tH ? 'surpris' : 'rire', t); }, avant: () => { rap(g, t, { x: -1.4, z: .8, s: .82, sol: BL, y: -10.4 * (1 - elan(inv(t, tH - .12, tH + .22))) }, [[-9, ['repos', OUVRE]], p(tK - .08, HAUT, .2)], 'rire'); pf(t, tH, [-1.4, BL + .6, 2.4], 1.3, .5); n(t, [w(4, 0), w(4, 1), w(4, 2)], 350, 12, tH - .16); n2(t, tH, { Y: 350, larg: 880, D: 11.2 }); } });
  });
  plan('montagne:nuit', T4B, TP[4], g => {
    const n = nom(g, ['FOR', 'YEARS...'], ['blanc', 'jaune'], 880), n2 = nom(g, ['NOBODY', 'CARES'], ['blanc', 'rouge'], 940), tY = w(4, 7), tN = w(4, 8), bo = devant(new THREE.Group()), s = put(bo, new THREE.SphereGeometry(1, 30, 22), toon(0xffffff, 0xcfe6ff, .16), [0, 0, 0], { piece: 'roule' }); put(bo, new THREE.SphereGeometry(.42, 16, 12), toon(0xa8672f), [.42, .42, .5], { piece: 'roule2' }).userData.fin = .5; put(bo, new THREE.SphereGeometry(.36, 16, 12), toon(0xa8672f), [-.5, -.32, .56], { piece: 'roule3' }).userData.fin = .5; g.add(bo); lampe(g, 34, 0xcfe0ff, [0, 10, 12]);
    return t => ({ vide: true, calque: voile(.5, 760), vignette: .4, m: { x: 2.2, z: .4, s: .48, ry: -.35, sol: MN }, vue: cles(t, {}, [[T4B, pt([0, MN + 3.5, 0], 104, 1100, { az: -.05 })], [T4B, pt([0, MN + 3.5, 0], 72, 1130, { az: .06 }), TP[4] - T4B, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', BAS]], p(tN - .1, { ...BAS, turn: .5, nod: .1 }, .3), p(tN + .4, { ...BAS, turn: -.5, nod: .1 }, .4)])); m.sway(t + 22, 1); mine(m, 'triste', t); }, avant: () => { rap(g, t, { x: -.9, s: .66, sol: MN }, [[-9, ['repos', BAS]], p(tN - .1, { ...BAS, turn: .5, nod: .1 }, .3), p(tN + .4, { ...BAS, turn: -.5, nod: .1 }, .4)], 'triste'); const u = inv(t, T4B, TP[4] + .2), X = lerp(-9, 9, u); bo.position.set(X, MN + .85 + .5 * Math.abs(Math.sin(u * 13)), 3); bo.scale.setScalar(.85); bo.rotation.z = -X / .85; n(t, [w(4, 6), tY], 360, 12, tN - .16); n2(t, [tN, w(4, 9)], 360, 12); } });
  });

  /* ---------- 5. Fauché, donc pas de studio : la cuisine, le téléphone ---------- */
  const T5A = w(5, 2) - .05, T5B = w(5, 7) - .05, bou = B.boutique(font, { texte: 'STUDIO' }), REC = U.ecranMicro(), tel = devant(U.telGlace(REC, { coque: 0x14161f }));
  annonce('foire', TP[4], T5A, 1, '#ff7a1a', '#e05a0a');
  plan('rue:vide', T5A, T5B, g => {
    const n = titre(g, "HE'S BROKE", 'rouge'), n2 = titre(g, 'NO STUDIO', 'blanc', { graine: 6 }), tN = w(5, 5), tK = w(5, 6); g.add(bou); lampe(g, 60, 0xffffff, [0, 12, 14]);
    return t => ({ vide: true, calque: voile(.45, 700), m: { x: 1.9, z: 5, s: .5, sol: RU, ry: -.15 }, vue: cles(t, {}, [[T5A, pt([0, RU + 5.2, 0], 58, 1130, { az: .08, el: .03 })], [tN - .1, pt([0, RU + 5.2, 0], 68, 1130, { az: -.03, el: .03 }), .5]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.1, .8, .1, 0, .9], left: [1.1, .8, .1, 0, .9], tilt: .1 }]], p(tN - .06, { ...BAS, right: [2.0, .5, 1.2, 0, .5], left: [2.0, .5, 1.2, 0, .5], nod: .1 }, .25)])); m.sway(t + 22, 1.5); mine(m, 'triste', t); }, avant: () => { rap(g, t, { x: -1.0, z: 4.6, s: .62, ry: .08, sol: RU }, [[-9, ['repos', { right: [1.1, .8, .1, 0, .9], left: [1.1, .8, .1, 0, .9], tilt: .1 }]], p(tN - .06, { ...TETE, nod: .12 }, .25)], 'triste'); bou.visible = true; bou.position.set(0, RU, -1.5); bou.scale.setScalar(.92); bou.ferme(lerp(.15, 1, sortie(inv(t, tN - .1, tK + .1)))); n(t, w(5, 2) + .02, { Y: 330, larg: 880, t1: tN - .16 }); n2(t, tN, { Y: 330, larg: 880 }); } });
  });
  const cui = E.cuisine();
  plan('iglooStudio', T5B, TP[5], g => {
    const n = titre(g, 'HIS KITCHEN', 'jaune'), n2 = titre(g, 'ON HIS PHONE', 'blanc', { graine: 6 }), tK = w(5, 11), tP = w(5, 14); g.add(cui); lampe(g, 60, 0xfff0dc, [0, 11, 12]);
    return t => { const r = Math.sin(bt(t) * Math.PI); return { vide: true, m: { x: -2.75, z: 2.8, s: .6, sol: IG, ry: .3, y: .3 * Math.abs(r) }, calque: voile(.35, 640), vue: cles(t, {}, [[T5B, pt([0, IG + 5.2, 0], 72, 1130, { az: .09, el: .04 })], [T5B, pt([0, IG + 5.4, 0], 84, 1110, { az: 0, el: .04 }), .9], [tP - .35, pt([.1, IG + 5.9, 0], 98, 1060, { az: -.04, el: .03 }), .4]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { right: [1.6 + .5 * r, .6, .8, 0, .4], left: [1.6 - .5 * r, .6, .8, 0, .4], tilt: .08 * r }]]])); m.sway(t + 22, 2); mine(m, 'rire', t); }, avant: () => { rap(g, t, { x: 1.0, z: 2.4, s: .8, sol: IG, ry: -.1, y: .25 * Math.abs(r) }, [[-9, ['repos', { right: [1.2, .9, .5 + .2 * r, 0, .4], left: [.9, 1.05, .9, 0, .55], nod: .06 * r, tilt: .05 * r, turn: .12 }]]], 'chante', Math.abs(Math.sin(t * 15)) * (.6 + .4 * Math.sin(t * 5))); cui.position.set(0, IG, -2.4); cui.anime(t); REC.peint(t); if (tel.parent !== g) g.add(tel); enMain(RG, 1, tel, { k: -.8, s: .36, ry: -.35, rz: -.08, dx: .1, dy: 1.0, dz: .4 }); n(t, tK, { Y: 330, larg: 900, t1: tP - .45 }); n2(t, tP - .28, { Y: 330, larg: 920 }); } }; };
  });

  /* ---------- 6. Il poste trop : les vidéos cachent la mascotte ---------- */
  const T6A = w(6, 2) - .05, NB = 45, mur = M.murTelephones({ N: NB, col: 9 });
  annonce('banquise:libre', TP[5], T6A, 2, '#8a4dff', '#5f2bd6');
  plan('foire', T6A, TP[6], g => {
    const n = titre(g, 'TOO MUCH!', 'rouge'), n2 = nom(g, ['3 TO 5', 'A DAY'], ['jaune', 'blanc'], 940), tT = w(6, 4), t3 = w(6, 6), tF = w(6, 11) + .1; g.add(mur); devant(mur); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const b = Math.sin(t * 9); return { vide: true, calque: rayons(t, '#ff5fa8', '#e0308a', 540, 960), vignette: .12, m: { x: 2.6, z: -1, s: .66, ry: -.1, sol: FO }, vue: cles(t, {}, [[0, pt([0, FO + 5, 0], 90, 1090, { az: 0 })], [T6A, pt([0, FO + 5, 0], 97, 1090, { az: 0 }), TP[6] - T6A, doux]]),
      regle: m => { applique(m, suite(0, [[-9, ['repos', { right: [2.2 + .3 * b, .5, .4, 0, .1], left: [2.2 - .3 * b, .5, .4, 0, .1], tilt: .06 * b }]]])); m.sway(t + 22, 2); mine(m, t < tT ? 'surpris' : 'crie', t); }, avant: () => { rap(g, t, { x: -1.4, z: -1.4, s: .84, sol: FO }, [[-9, ['repos', { right: [1.5 + .5 * b, .9, .2, 0, .4], left: [1.5 - .5 * b, .9, .2, 0, .4], tilt: -.05 * b }]]], t < tT ? 'cool' : 'rire'); mur.position.set(0, FO - .3, 2.6); mur.scale.setScalar(.98); mur.regle((i, c, l) => { const h = rng(i * 17 + 3), a = lerp(T6A, tF, ((l * 9 + (c * 5) % 9) / NB) ** .8), u = inv(t, a, a + .26), v = 1 - u; return { y: 11 * v * v, z: h() * .3 + .6 * v, rz: (h() - .5) * .22 + (h() - .5) * 2 * v, ech: u > .02 ? 1 : .001 }; }); n(t, tT, { Y: 330, larg: 880, D: 8.4, t1: t3 - .14 }); n2(t, [t3, w(6, 10)], 330, 8.4); } }; };
  });

  /* ---------- 7. Un chiffre a tout changé : 20 contre 120 ---------- */
  const T7B = w(7, 5) - .05, tV = w(7, 7), tC = w(7, 11), PETITE = E.barre({ l: 2.7, H: 1.25, coul: 0x8fa6c9 }), GRANDE = E.barre({ l: 2.7, H: 7.5, coul: 0x24c765 });
  plan('montagne:nuit', TP[6], T7B, g => {
    const n = nom(g, ['ONE', 'NUMBER'], ['jaune', 'blanc'], 900), n2 = titre(g, 'CHANGED IT ALL', 'vert', { graine: 5 }), tE = w(7, 4), qs = [0, 1, 2].map(i => { const m = devant(calme(relief('?', { teinte: 'jaune', neige: true, graine: i, fin: 1.5 }))); g.add(m); return m; }); lampe(g, 60, 0xfff0dc, [0, 11, 12]);
    return t => ({ vide: true, calque: rayons(t, '#1b2f86', '#122360', 540, 960), vignette: .25, m: { x: 2.5, z: 1, s: .64, ry: -.12, sol: MN }, vue: cles(t, {}, [[TP[6], pt([0, MN + 5.2, 0], 88, 1080, { az: .07 })], [TP[6], pt([0, MN + 5.6, 0], 106, 1070, { az: -.02 }), 1.5]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.75, .55, 1.35, 0, .5], left: [.95, -.15, -1.3, 0, .35], tilt: .1 }]], p(w(7, 1) - .06, { right: [2.0, .8, .75, 0, .2, 1], left: [.95, -.15, -1.3, 0, .35], tilt: .08 }, .22), p(tE - .06, HAUT, .2)])); m.sway(t + 22, 2); mine(m, t < tE ? 'malicieux' : 'surpris', t); }, avant: () => { rap(g, t, { x: -1.4, z: .4, s: .84, ry: .06, sol: MN }, [[-9, ['repos', { right: [1.75, .55, 1.35, 0, .5], left: [.4, .1, .1, 0, .3], tilt: .1 }]], p(w(7, 1) - .06, { ...DOIGT, right: [2.0, .8, .75, 0, .2, 1] }, .22), p(tE - .06, HAUT, .2)], t < tE ? 'cool' : 'rire'); qs.forEach((m, i) => { const a = TP[6] + .1 + i * .12; m.visible = t > a - .08 && t < tE; if (m.visible) surEcran(m, [120, 760, 960][i], [700, 760, 860][i] + 12 * Math.sin(t * 4 + i), 10, 170 * tape(t, a, .08, 1.7), { rz: .12 * Math.sin(t * 4 + i * 2) }); }); n(t, [w(7, 1), w(7, 2)], 340, 11.6, tE - .16); n2(t, tE, { Y: 340, larg: 940, D: 10.6 }); } });
  });
  const barres = g => {
    const c20 = devant(calme(relief('20', { teinte: 'blanc', neige: true, fin: 1.5 }))), c120 = o.compteur('000', { teinte: 'jaune', neige: true, fin: 1.6 }), l1 = devant(calme(relief('AUDIO', { teinte: 'blanc', fin: 1.2 }))), l2 = devant(calme(relief('FREESTYLE', { teinte: 'jaune', fin: 1.2 }))); devant(calme(c120)); g.add(PETITE, GRANDE, c20, c120, l1, l2);
    return (t, s0, k1, k2) => { if (PETITE.parent !== g) g.add(PETITE, GRANDE); const p1 = px(V(-3.05, s0 + PETITE.pousse(k1).haut, 0)), p2 = px(V(3.05, s0 + GRANDE.pousse(k2).haut, 0)), b1 = px(V(-3.05, s0, 1)), b2 = px(V(3.05, s0, 1)); PETITE.position.set(-3.05, s0, 0); GRANDE.position.set(3.05, s0, 0); return { p1, p2, b1, b2, c20, c120, l1, l2 }; };
  };
  plan('montagne', T7B, TP[7], g => {
    const br = barres(g), n = titre(g, 'LIKES', 'rouge'), et = etoiles(g, 8, 1), tA = w(7, 5), tFr = w(7, 9); lampe(g, 50, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, m: { x: 1.0, z: 1.6, s: .33, ry: -.1, sol: MG }, regle: joueM(t, [[-9, ['repos', CALME]], p(tV, BAS, .2), p(tC, HAUT, .2)], t < tV ? 'malicieux' : t < tC ? 'triste' : 'rire'), calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, vue: cles(t, {}, [[T7B, pt([0, MG + 4.4, 0], 100, 1010, { az: 0, el: .06 })], [tFr, pt([0, MG + 4.4, 0], 108, 1010, { az: 0, el: .06 }), 1.6]]),
      avant: () => { rap(g, t, { x: -.45, z: .4, s: .44, sol: MG }, [[-9, ['repos', CALME]], p(tV, BAS, .2), p(tFr, DOIGTG, .2), p(tC, HAUT, .2)], t < tV ? 'cool' : t < tFr ? 'triste' : t < tC ? 'cool' : 'rire'); const k1 = elan(inv(t, tV - .12, tV + .2)), k2 = elan(inv(t, tC - .15, tC + .5)), r = br(t, MG, Math.max(.05, k1), Math.max(.012, k2)); const v = (m, a, X, Y, L) => { m.visible = t > a - .1; if (m.visible) surEcran(m, X, Y, 9.6, L / m.larg * tape(t, a, .1, 1.7), { rz: .012 * Math.sin(t * 4) }); };
        PETITE.visible = t > tA; GRANDE.visible = t > tC - .15; v(r.l1, tA, r.b1[0], r.b1[1] + 62, 250); v(r.l2, tFr, r.b2[0], r.b2[1] + 62, 340); v(r.c20, tV, r.p1[0], r.p1[1] - 130, 220); r.c120.visible = t > tC - .12; if (r.c120.visible) { r.c120.montre(120 * sortie(inv(t, tC - .12, w(7, 13) + .1))); surEcran(r.c120, r.p2[0], r.p2[1] - 125, 9.4, 300 / r.c120.larg * (1 + .1 * Math.exp(-Math.max(0, t - w(7, 13)) * 8) * (t > w(7, 13) ? 1 : 0)), { rz: .012 * Math.sin(t * 5) }); } n(t, w(7, 8) - .02, { X: 300, Y: 400, larg: 380, D: 10 }); et(t, [[4.4, MG + 7, 3], [1.5, MG + 8, 3], [4.6, MG + 3, 3], [1.5, MG + 6.4, 3]], t > w(7, 13)); }, dessus: () => flash(t, w(7, 13), .3, .07) });
  });

  /* ---------- 8. Alors il recommence, chaque jour ---------- */
  const cal = E.calendrier(font);
  plan('mer', TP[7], TP[8], g => {
    const n = titre(g, 'DO IT AGAIN!', 'jaune'); g.add(cal); lampe(g, 40, 0xfff0dc, [0, 12, 13]);
    return t => ({ vide: true, m: { ...PM(MR), y: HOP(t) }, regle: joueM(t, [[-9, ['repos', HAUT]]], 'rire'), calque: rayons(t, '#22c1d6', '#1290a5', 540, 800), vignette: .12, vue: CD(MR),
      avant: () => { const u = elan(inv(t, TP[7] - .05, TP[7] + .22)); cal.montre(30 * inv(t, TP[7] + .15, w(8, 7) + .15) ** 1.25); rap(g, t, { ...PR(MR), y: HOP(t + TEMPS) }, [[-9, ['repos', CALME]], ...Array.from({ length: 6 }, (_, i) => p(TP[7] + i * TEMPS, i % 2 ? DOIGT : { ...CALME, right: [1.6, .9, .6, 0, .4], tilt: -.05 }, .2))], 'cool'); surEcran(cal, 540, lerp(2400, 780, u), 12, 71 * (1 + .06 * inv(t, TP[7], TP[8]) + .02 * pouls(t)), { rz: .02 * Math.sin(t * 3), ry: .1 * Math.sin(t * 2.2) }); n(t, w(8, 2), { Y: 285, larg: 900, D: 10.4 }); } });
  });

  /* ---------- 9. Toi non plus, pas besoin d'une équipe : trois prises, stalak.app ---------- */
  const T9 = [w(9, 7) - .06, w(9, 7) + .18, w(9, 7) + .43, w(9, 10) - .03], FREE = E.ecranFreestyle(), telF = devant(U.telGlace(FREE, { coque: 0x14161f }));
  plan('banquise:libre', TP[8], T9[0], g => {
    const tC = w(9, 4), n = titre(g, 'NO FILM CREW', 'vert'); lampe(g, 75, 0xfff0dc, [0, 11, 9]);
    return t => ({ vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 960), vignette: .12, m: { x: .95, z: 1, s: .68, sol: BL }, vue: cles(t, {}, [[TP[8], pt([0, BL + 5.2, 0], 90, 1080, { az: -.05 })], [TP[8] + .2, pt([0, BL + 5.4, 0], 104, 1080, { az: .02 }), .6]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, 1.25, .0, 0, .05, 1], left: [1.7, 1.1, .1, 0, .1], nod: -.04 }]], p(tC - .1, { right: [.95, -.15, -1.3, 0, .35], left: [1.7, 1.1, .1, 0, .1], nod: -.06 }, .2)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: m => { rap(g, t, { x: -2.5, z: 0, s: .78, ry: .15, sol: BL }, [[-9, ['repos', CALME]], p(tC, { ...CALME, right: [.4, .1, .1, 0, .3], left: [1.0, 1.1, .3, 0, .3, 1], tilt: .06 }, .25)], 'cool'); FREE.peint(t); if (telF.parent !== g) g.add(telF); telF.visible = true; enMain(m, 1, telF, { k: -1, s: .42, ry: -.12, rz: -.06, dx: .25, dy: 1.2, dz: .5 }); n(t, TP[8] + .2, { Y: 345, larg: 940 }); } });
  });
  se.troisPrises(T9, ['banquise:libre', 'foire', 'montagne']);
  se.montage(T9[3], TP[9], { clac: CLAC, nom: w(9, 10), neufs: [], coeurs: Infinity });

  /* ---------- 10. Un freestyle décolle, Drake poste le remix, disque d'or ---------- */
  const tO = w(10, 8), T10B = w(10, 9) - .05, T10C = w(10, 13) - .05;
  plan('montagne:nuit', TP[9], T10B, g => {
    const n = nom(g, ['ONE', 'FREESTYLE'], ['blanc', 'jaune'], 940), n2 = nom(g, ['TAKES', 'OFF!'], ['blanc', 'vert'], 900), tk = w(10, 7), pf = bouffeeD(g, 16), fl = [-.9, 0, .9].map(s => { const f = devant(A.flamme(2.4)); f.rotation.z = Math.PI; g.add(f); return f; }), fum = devant(M.boules(26, { fin: .8 })); g.add(fum); lampe(g, 70, 0xfff0dc, [0, 12, 13]);
    return t => { const v = Math.max(0, t - tO), y = 9.5 * v * v + 2.2 * v, s = .7 * elan(inv(t, TP[9] - .05, TP[9] + .22)); return { vide: true, m: { x: 3.3, z: -.5, s: .54, ry: -.35, sol: MN }, regle: joueM(t, [[-9, ['repos', DOIGTG]], p(tO, HAUT, .2)], t < tO ? 'malicieux' : 'surpris'), calque: rayons(t, '#1b2f86', '#122360', 540, 1000), vignette: .25, vue: cles(t, {}, [[TP[9], pt([0, MN + 5, 0], 88, 1030, { az: .08 })], [TP[9], pt([0, MN + 5, 0], 98, 1030, { az: -.02 }), 1.8]]),
      avant: () => { rap(g, t, { x: -3.0, z: -.5, s: .64, ry: .3, sol: MN }, [[-9, ['repos', CALME]], p(w(10, 3), { ...DOIGT, turn: .2 }, .25), p(tO, HAUT, .2)], t < tO ? 'cool' : 'rire'); FREE.peint(t, t < tO ? 1 : 0); if (telF.parent !== g) g.add(telF); telF.visible = true; const b = MN + 4.6 + y; telF.position.set(0, b, 0); telF.rotation.set(0, .16 * Math.sin(t * 2.6), .04 * Math.sin(t * 3)); telF.scale.setScalar(Math.max(.02, s)); fl.forEach((f, i) => { const k = elan(inv(t, tk, tk + .25)) * (1 + .12 * Math.sin(t * 13 + i * 2)); f.visible = k > .4; f.position.set((i - 1) * .95, b - 3.05, .1); f.scale.set(1, k * (1 + .5 * inv(t, tO, tO + .3)), 1); }); fum.regle(i => { const h = rng(i * 7 + 2), a = tO - .1 + i * .012, u = (t - a) / .8, r = 1 + 5 * h(); return u > 0 && u < 1 ? { x: (h() - .5) * 2 * r * sortie(u), y: MN + .4 + 1.2 * h() * u, z: .5 + 2 * h(), ech: (.5 + .8 * h()) * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) } : { ech: .0001, y: -50 }; }); pf(t, tO, [0, MN + 1, 1.5], 1.3, .5); n(t, [w(10, 1), w(10, 2)], 340, 11.4, tk - .16); n2(t, [tk, tO], 340, 11.4); } }; };
  });
  const REP = E.ecranRepost(), telR = devant(U.telGlace(REP, { coque: 0x14161f }));
  plan('foire', T10B, T10C, g => {
    const f = devant(calme(PH.drake())), n = titre(g, 'DRAKE', 'jaune'), n2 = nom(g, ['POSTED', 'IT!'], ['blanc', 'vert'], 860), tP = w(10, 10), et = etoiles(g, 9, 1); g.add(f, telR); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = elan(inv(t, T10B - .05, T10B + .2)), v = elan(inv(t, tP - .1, tP + .16)); return { vide: true, m: { x: -2.9, y: 0, z: 4, s: .56, ry: .2, sol: FO }, regle: joueM(t, [[-9, ['repos', TETE]]], 'surpris'), calque: rayons(t, '#8a4dff', '#5f2bd6', 540, 960), vignette: .12, vue: cles(t, {}, [[0, pt([0, FO + 5, 0], 80, 1265)]]),
      avant: () => { REP.peint(t); rap(g, t, { x: 2.3, y: HOP(t), z: 4, s: .6, ry: -.2, sol: FO }, [[-9, ['repos', TETE]], p(tP, HAUT, .2)], t < tP ? 'surpris' : 'rire'); surEcran(f, lerp(500, 400, v), lerp(2400, 1000, u), 28, 760 * (1 + .06 * inv(t, T10B, T10C)), { rz: .02 * Math.sin(t * 3.1), ry: .03 * Math.sin(t * 1.9) }); telR.visible = v > .1; if (telR.visible) surEcran(telR, lerp(1300, 880, v), 800, 10.4, 38 * (1 + .03 * pouls(t)), { rz: -.1 + .04 * Math.sin(t * 3.4), ry: .18 * Math.sin(t * 2.4) }); n(t, w(10, 9), { Y: 265, larg: 700, D: 10 }); n2(t, [tP, w(10, 12)], 440, 10); et(t, [[-4.1, FO + 13, 4], [1.6, FO + 13, 4], [-4.3, FO + 9.4, 4], [3.6, FO + 9, 4]]); } }; };
  });
  plan('mer', T10C, TP[10], g => {
    const n = nom(g, ['IT', 'WENT', 'GOLD!'], ['blanc', 'blanc', 'jaune'], 940), tG = w(10, 15), di = devant(calme(D.disqueOr(font, { r: 2.6 }))), et = etoiles(g, 9, 1.1); g.add(di); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = elan(inv(t, T10C - .05, tG + .05)); return { vide: true, m: { ...PM(MR), y: HOP(t) }, regle: joueM(t, [[-9, ['repos', HAUT]]], 'rire'), calque: rayons(t, '#ff9500', '#ff7a1a', 540, 780), vignette: .12, vue: CD(MR),
      avant: () => { rap(g, t, { ...PR(MR), y: HOP(t + TEMPS) }, [[-9, ['repos', CALME]], p(T10C + .1, HAUT, .25)], 'rire'); surEcran(di, 540, 780, 11, Math.max(20, 118 * u * (1 + .04 * pouls(t))), { ry: 5 * (1 - sortie(inv(t, T10C, tG + .1))) + .2 * Math.sin(t * 2.6), rz: .05 * Math.sin(t * 2.2) }); n(t, [w(10, 13), w(10, 14), tG], 340, 10.6); et(t, [[-3.9, MR + 13.6, 4], [3.9, MR + 13.6, 4], [-4.1, MR + 9.6, 4], [4.1, MR + 9.6, 4]], t > tG); }, dessus: () => flash(t, tG, .4, .08) }; };
  });

  /* ---------- 11. Alors, ce qu'il ne faut pas faire ? Lâcher à vingt j'aime ---------- */
  const T11B = w(11, 6) - .05, F11 = 43.1;
  plan('foire', TP[10], T11B, g => {
    const n = nom(g, ['DO', 'NOT...'], ['blanc', 'rouge'], 880), tN = w(11, 4); lampe(g, 60, 0xfff0dc, [0, 11, 14]);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, m: { x: 1.75, z: 1, s: .8, sol: FO }, vue: cles(t, {}, [[TP[10], pt([0, FO + 6.2, 0], 88, 1030, { az: .06 })], [TP[10], pt([0, FO + 6.8, 0], 104, 1010, { az: -.02 }), 1.3]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', OUVRE]], p(tN - .06, { right: [.7, 1.25, .0, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], bend: .14, nod: -.06 }, .2)])); m.sway(t + 22, 2); mine(m, 'crie', t); }, avant: () => { rap(g, t, { x: -2.3, z: -.6, s: .84, ry: .12, sol: FO }, [[-9, ['repos', CALME]], p(tN - .06, { right: [.4, .1, .1, 0, .3], left: [.8, 1.2, .1, 0, .1, 1], tilt: .1 }, .2)], 'cool'); n(t, [w(11, 5) - .02, tN].sort((a, b) => a - b), 320, 11.4); } });
  });
  plan('montagne', T11B, TP[11], g => {
    const br = barres(g), n = nom(g, ['QUIT', 'AT'], ['rouge', 'blanc'], 620), n2 = titre(g, '20 LIKES', 'jaune', { graine: 6 }), t2 = w(11, 8), tP = F11 - .34; lampe(g, 50, 0xfff0dc, [0, 12, 13]);
    return t => { const k2 = doux(inv(t, w(11, 9) + .05, F11 + .05)); return { horloge: t - F11, vide: true, m: { x: 1.0, z: 1.6, s: .33, ry: -.1, sol: MG }, regle: joueM(t, [[-9, ['repos', BAS]], p(tP, HAUT, .2)], t < tP ? 'triste' : 'rire'), calque: rayons(t - F11, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, vue: cles(t, {}, [[T11B, pt([0, MG + 4.4, 0], 104, 1010, { az: 0, el: .06 })]]),
      avant: () => { rap(g, t, { x: -.45, z: .4, s: .44, sol: MG }, [[-9, ['repos', BAS]], p(tP, HAUT, .2)], t < tP ? 'triste' : 'rire'); const r = br(t, MG, 1, Math.max(.012, k2)); r.l1.visible = r.l2.visible = r.c120.visible = false; GRANDE.visible = k2 > .02; r.c20.visible = true; surEcran(r.c20, r.p1[0], r.p1[1] - 150, 9.6, 240 / r.c20.larg * (1 + .06 * pouls(t)), { rz: .02 * Math.sin(t * 4) }); if (k2 > .04) { r.c120.visible = true; r.c120.montre(20 + 100 * k2); surEcran(r.c120, r.p2[0], r.p2[1] - 125, 9.4, 300 / r.c120.larg, {}); } n(t, [w(11, 6), w(11, 7)], 215, 10.8); n2(t, t2, { Y: 380, larg: 720, D: 10.6 }); } }; };
  });

  /* ---------- 12. « Comment SNIPPET » : le mot s'écrit sous une vidéo, le lien arrive (sa règle du 29/12 : la fin de tous les reels) ---------- */
  const COM = E.ecranCommente(), telC = devant(U.telGlace(COM, { coque: 0x14161f }));
  plan('foire', TP[11], FIN, g => {
    const n = titre(g, 'COMMENT', 'blanc'), n2 = titre(g, 'SNIPPET', 'jaune', { graine: 6 }), tS2 = w(12, 1), tL = w(12, 7), et = etoiles(g, 9, 1); lampe(g, 60, 0xfff0dc, [0, 12, 14]);
    return t => { const u = elan(inv(t, TP[11] - .05, TP[11] + .22)); return { vide: true, m: { ...PM(FO), y: HOP(t) }, regle: joueM(t, [[-9, ['repos', DOIGTG]], p(tL, HAUT, .2)], t < tL ? 'malicieux' : 'rire'), calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 860), vignette: .12, vue: CD(FO),
      avant: () => { if (telC.parent !== g) g.add(telC); telC.visible = true; COM.peint(7 * inv(t, tS2 - .02, tS2 + .4), doux(inv(t, tL - .08, tL + .12))); rap(g, t, { ...PR(FO), y: HOP(t + TEMPS) }, [[-9, ['repos', DOIGT]], p(tL, HAUT, .2)], t < tL ? 'cool' : 'rire');
        surEcran(telC, 540, lerp(2300, 850, u), 11, 51 * (1 + .05 * inv(t, TP[11], FIN)), { rz: .03 * Math.sin(t * 4), ry: .12 * Math.sin(t * 2.4) }); n(t, w(12, 0), { Y: 225, larg: 760, D: 10.8 }); n2(t, tS2, { Y: 420, larg: 900, D: 10.6 }); et(t, [[-3.9, FO + 13, 4], [3.9, FO + 13, 4], [-4.1, FO + 9.6, 4], [4.1, FO + 9.6, 4]], t > tL); }, dessus: () => flash(t, tL, .35, .07) }; };
  });

  /* ---------- les sous-titres, la question ouverte, l'image ---------- */
  const SOUS = sousTitres({ 1: '~1900Rugrat|~showed|~independent|~artists|~what|~NOT to do.|~And you|STILL haven\'t|blown up?', 2: '~Three|~mistakes.|~The LAST one|~made him famous.', 3: '~Mistake one.|~EIGHTY THOUSAND|~followers|~in a week,|then he|~got BANNED.', 4: "~Four months|~later|~he's back.|~And for|~YEARS,|~nobody cares.", 5: "~Mistake two.|~He's BROKE,|~so no|~studio.|He raps in|~his KITCHEN,|~into his|~phone.", 6: '~Mistake three.|He posts|~TOO much.|~Three to five videos|~a DAY.', 7: '~But one number|~changed EVERYTHING.|~Audio posts,|~twenty likes.|~Freestyles,|~a HUNDRED and twenty.', 8: '~So he did it again,|every single DAY.', 9: "You don't need|~a film crew|either.|Film your takes,|stalak dot app|cuts them|on your BEAT.", 10: '~Then one|~freestyle,|shot on|his phone,|~took OFF.|~DRAKE|~posted|the remix.|~It went|~GOLD.', 11: 'So what should you|~NOT do?|~Quit at|~twenty likes.', 12: "~Comment|~SNIPPET,|and I'll send you|the LINK!" },
    ['independent', 'STILL', 'raps', 'posts', 'DAY.', "don't", 'takes,', 'stalak.app', 'BEAT.', 'phone,', 'remix.', 'what']);
  const RAPPEL = [[T3A + .3, TP[5], 'WHY DID #3 MAKE HIM FAMOUS?'], [T6A + .3, w(7, 13), 'WHY DID #3 MAKE HIM FAMOUS?'], [TP[9] + .2, T10B, 'SO WHAT SHOULD YOU NOT DO?']];
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { RAPPEL.forEach(([a, b, s]) => bandeau(s, inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[9] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
