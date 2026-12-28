// Vidéo « You have until January 22 to blow up », version 3 (28/12/2026) : trois choses à faire, et la dernière compte le plus. Demande du propriétaire : aucun détour au début, la première chose tombe à 5 s.
// La voix commande tout : temps-q.json donne le début de chaque mot.
import { creerOutils, W, H, C, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { put, rbox, toon } from '../../tools/mascotte3d/decors.js';
import * as THREE from 'three';
import * as D from '../../tools/mascotte3d/objets-solde.js';
import * as B from '../../tools/mascotte3d/objets-bandlab.js';
import * as K from '../../tools/mascotte3d/objets-ticket.js';
import * as G from '../../tools/mascotte3d/objets-glace.js';
import { coche } from '../../tools/mascotte3d/objets-argent.js';

export { W, H };
export const IPS = 30, IMAGES = 814, BATTEMENTS = 70;

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 6, mot: 'beat.' } }), { sc, font, x, FIN, TP, TEMPS, w, cligne, pouls, cles, secousses, surEcran, px, calme, mine, source, bandeau, sousTitres, plan, relief } = o;
  const tr = creerTroupe(o, base), { LP, joue, devant, etoiles, rayons, voile, bouffee, tape, nom, flash } = tr, se = creerSerie(o, tr), { titre, affiche, bouffeeD, lampe, pt, p, auMicro, tientMicro } = se;
  const sol = l => sc.lieu(l).sol, IG = sol('iglooStudio'), BL = sol('banquise:libre'), MG = sol('montagne'), MN = sol('montagne:nuit'), RU = sol('rue:vide');
  const repos = r => suite(0, [[-9, ['repos', r]]]);

  // Le réveil, le bloc de glace et le bouton POST reviennent dans plusieurs scènes : on les repose en entier à chaque image.
  const HO = B.horloge(font), ho = (g, { x: X = 0, y = 0, z = 0, ry = 0, rz = 0, s = 1 }, po = {}, vis = {}, sonne = 0, t = 0) => { if (HO.parent !== g) g.add(HO); HO.visible = true; HO.position.set(X, y, z); HO.rotation.set(0, ry, rz); HO.scale.setScalar(s); HO.date.visible = true; HO.pose(po).mine(vis).sonne(sonne, t); return HO; };
  const HANCHES = [[-.75, -1.5], [-.75, -1.5]], tac = t => ({ h: -.6 + t * .22, m: .9 + t * 2.6 });
  const GL = G.blocGlace(), glace = (g, { x: X = 0, y = 0, z = 0, ry = 0, rz = 0, s = 1 }, t = 0) => { if (GL.parent !== g) g.add(GL); GL.visible = true; GL.position.set(X, y, z); GL.rotation.set(0, ry, rz); GL.scale.setScalar(s); return GL.luit(t); };
  const GELE = repos({ right: [1.7, .7, .7, 0, .4], left: [2.2, .5, .5, 0, .3], nod: -.06, tilt: .1 });
  const post = K.boutonPost(font), leBouton = (g, X, y, z, s, k = 0, ry = 0) => { if (post.parent !== g) g.add(post); post.visible = true; post.position.set(X, y, z); post.rotation.set(0, ry, 0); post.scale.setScalar(s); return post.appuie(k); };
  // Le givre qui mange les bords de l'image, puis les coins gelés.
  const givre = k => { if (k <= 0) return; x.save(); const R = lerp(1500, 620, k), q = x.createRadialGradient(540, 900, R * .55, 540, 900, R); q.addColorStop(0, 'rgba(214,240,255,0)'); q.addColorStop(1, `rgba(214,240,255,${.92 * k})`); x.fillStyle = q; x.fillRect(0, 0, W, H); x.strokeStyle = `rgba(255,255,255,${k})`; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const h = rng(i * 7 + 2), a = i / 26 * Math.PI * 2, X = 540 + 640 * Math.cos(a), Y = 960 + 1060 * Math.sin(a), l = (170 + 230 * h()) * k; x.lineWidth = 9 - 4 * h(); for (const d of [-.5, 0, .5]) { const b = a + Math.PI + d + .3 * (h() - .5); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(b) * l, Y + Math.sin(b) * l); x.stroke(); } } x.restore(); };
  // Les trois cases : deux se cochent, la troisième garde son « ? » rouge. C'est la question ouverte de la vidéo.
  const cases = g => { const l = [0, 1, 2].map(i => { const b = new THREE.Group(), c = D.caseACocher(1.4); b.add(c); const k = i < 2 ? coche(.62) : relief('?', { teinte: 'rouge', fin: 1.3, prof: .16 }); if (i === 2) k.scale.setScalar(1.05); k.position.z = .2; b.add(k); b.signe = k; devant(calme(b)); g.add(b); return b; });
    return (t, t0, tc, { Y = 590, k = 118, D: dd = 13, ecart = 250 } = {}) => l.forEach((b, i) => { b.visible = t > t0 + .05 * i - .1; if (!b.visible) return; surEcran(b, 540 + (i - 1) * ecart, Y, dd, k * tape(t, t0 + .05 * i, .1, 1.7) * (i === 2 ? 1 + .1 * pouls(t) : 1), { rz: .03 * Math.sin(t * 4 + i) + (i === 2 ? .06 * Math.sin(t * 17) : 0), ry: .1 * Math.sin(t * 2.6 + i) }); const u = tc[i] ?? t0; b.signe.visible = t > u - .02; b.signe.scale.setScalar((i === 2 ? 1.05 : 1) * (1 + 1.1 * Math.exp(-Math.max(0, t - u) * 16))); }); };
  // Les notes qui s'envolent d'un point du décor.
  const notes = (g, N) => { const l = Array.from({ length: N }, () => { const b = O.bouleNote(.8); g.add(b); return devant(b); }); return (t, t0, P, dd = .06) => l.forEach((b, i) => { const h = rng(i * 13 + 2), u = (t - t0 - i * dd) / .85, s = i % 2 ? 1 : -1; b.visible = u > .06 && u < .94; if (!b.visible) return; b.position.set(P[0] + s * (2.6 + 4.5 * h() * u), P[1] - 3 + 8 * u * (.4 + h()), P[2] * u * h()); b.rotation.z = .5 * Math.sin(u * 7 + i); b.scale.setScalar(.9 * Math.sin(u * Math.PI) ** .5); }); };

  // « THING 2 » : le chiffre tombe en énorme, la mascotte le crie.
  const etape = (lieu, de, a, n, tn, c1, c2) => plan(lieu, de, a, g => {
    const S = sol(lieu), m = devant(calme(relief(String(n), { teinte: n === 3 ? 'rouge' : 'jaune', neige: true, graine: n, fin: 2.2, prof: .5 }))), tt = titre(g, 'THING', 'blanc'), et = etoiles(g, 8, 1); g.add(m); lampe(g);
    return t => ({ vide: true, calque: rayons(t, c1, c2, 640, 1000), vignette: .14, m: { x: -2.9, z: .6, s: .8, sol: S, ry: .4 }, secousse: secousses(t, [de + .06, 34], [tn, 84]), vue: cles(t, {}, [[de, pt([0, S + 5, 0], 80, 1040, { az: .06 })], [de, pt([0, S + 5, 0], 90, 1040, { az: -.02 }), .8, sortie]]),
      regle: m2 => { applique(m2, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tn - .08, { left: [2.6, .5, .3, 0, .1, 1], right: [1.5, .7, .2, 0, .1], turn: .25, nod: -.06 }, .1)])); mine(m2, 'crie', t); },
      avant: () => { m.visible = t > tn - .12; if (m.visible) surEcran(m, 735, 1010, 12.2, 760 * tape(t, tn, .11, 2.3), { rz: -.06 + .02 * Math.sin(t * 6), ry: -.18 + .14 * Math.sin(t * 3) }); tt(t, de + .05, { Y: 350, larg: 780 }); et(t, [[-1.4, S + 8.6, 4], [4.4, S + 8.6, 4], [-.6, S + 2.6, 4], [4.6, S + 2.6, 4]], t > tn); }, dessus: () => flash(t, tn, .6, .08) });
  });

  /* ---------- 1. Les mots tombent un par un ; le réveil bondit et s'écrase devant nous sur « 22 » ---------- */
  const QUESTION = [['YOU', 'blanc', 245, 208, 220], ['HAVE', 'blanc', 505, 208, 250], ['UNTIL', 'blanc', 805, 208, 300], ['JANUARY', 'jaune', 395, 390, 640], ['22', 'jaune', 868, 390, 232], ['TO', 'blanc', 205, 578, 150], ['BLOW', 'blanc', 500, 578, 350], ['UP', 'blanc', 838, 578, 190]], T1 = [w(1, 0) + .05, w(1, 1), w(1, 2), w(1, 3), w(1, 4), w(1, 5), w(1, 6), w(1, 7)];
  const GROS = { 3: [960, 640], 4: [760, 700] };
  const motParMot = g => { const l = QUESTION.map(([s, c], i) => { const m = devant(calme(relief(s, { teinte: c, neige: true, graine: i + 2, fin: 1.6 }))); g.add(m); return m; }); return t => l.forEach((m, i) => { m.visible = t > T1[i] - .1; if (!m.visible) return; const [, , X, Y, L] = QUESTION[i], u = t - T1[i], b = GROS[i], part = T1[i + 1] - .13, z = b ? doux(inv(t, part, part + .16)) : 1, [L0, Y0] = b ?? [L, Y]; surEcran(m, lerp(540, X, z), lerp(Y0, Y, z), lerp(10, 13.4, z), lerp(L0, L, z) / m.larg * tape(t, T1[i], .1, b ? 1.9 : 2.4), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i) + (b ? .25 * Math.exp(-Math.max(0, u) * 7) : 0), rx: -.06 }); }); };
  const S1 = { x: -3.2, z: 1.2, s: .86, sol: IG, ry: .16 }, H1 = { x: 3.35, y: IG, z: .2, s: .95, ry: -.22 }, CA1 = pt([0, IG + 4.6, 0], 76, 1180, { az: .03, el: .03, roulis: -.006 });
  const POINTE = { right: [.7, .3, 1.4, 0, .2], left: [1.62, .55, -.05, 0, .05, 1], turn: .12, tilt: -.04 };
  const base1 = (g, t, u, plus = {}) => ho(g, { ...H1, rz: .02 * Math.sin(u * 16), ...plus }, { bras: HANCHES }, { ...tac(u), bouche: 'grince', oeil: { px: -.35 } });
  plan('iglooStudio', 0, TP[1], g => {
    const mots = motParMot(g), pf = bouffee(g, 18), et = etoiles(g, 6, .9), tJ = w(1, 3) - .1, tC = w(1, 4); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = inv(t, tJ, tC), v = Math.max(0, t - tC), la = t > tC; return { vide: true, calque: voile(.5, 860), m: S1, vue: cles(t, {}, [[0, CA1], [0, pt([0, IG + 4.6, 0], 82, 1190, { az: -.05, el: .03, roulis: .01 }), tJ], [tJ, pt([.6, IG + 5.2, 0], 72, 1130, { az: .06, el: .05, roulis: -.02 }), tC - tJ - .06], [tC - .02, pt([1.0, IG + 4.4, 1], 90, 1260, { az: .12, el: .04, roulis: .03 }), .12, sortie], [w(1, 5), pt([.3, IG + 4.6, 1], 80, 1240, { az: -.03, el: .04 }), .5]]),
      secousse: secousses(t, [T1[0], 20], [tC, 96], [w(1, 6), 26], [w(1, 7), 44]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', POINTE]], p(tJ, { right: [1.5, .7, .2, 0, .1], left: [2.3, .5, .3, 0, .1], turn: .25, nod: -.18 }, .16), p(tC, { right: [2.4, .5, .3, 0, .1], left: [2.4, .5, .3, 0, .1], turn: .1, lean: .12, nod: -.05 }, .08), p(w(1, 5), POINTE, .16)])); m.root.position.y += .9 * Math.sin(Math.PI * Math.min(1, v / .28)) * (la ? 1 : 0); mine(m, t > tJ && t < w(1, 5) - .1 ? 'surpris' : 'crie', t); },
      avant: () => { const saut = t < tC ? 9 * Math.sin(Math.PI * Math.min(.999, u) ** .8) : 0, e = la ? 1 - .22 * Math.exp(-v * 10) * Math.cos(v * 26) : 1; base1(g, t, t, { y: IG + saut, x: lerp(3.35, 2.75, u), z: lerp(.2, 1.8, u), s: lerp(.95, 1.12, u), rz: .02 * Math.sin(t * 16) + .5 * Math.sin(u * Math.PI) * (la ? 0 : 1) }); if (la) { HO.scale.y *= e; HO.sonne(Math.exp(-v * 1.5), t); } mots(t); pf(t, tC, [2.75, IG + .4, 4.4], 1.6, .5); et(t, [[-.4, IG + 6.6, 4], [6, IG + 7, 4], [-.2, IG + 2, 4.4], [6, IG + 2.4, 4.4]], la); }, dessus: () => flash(t, tC, .75, .09) }; };
  });

  /* ---------- 2. Trois choses à faire, et la dernière compte le plus : on n'explique rien, on démarre ---------- */
  const T2B = w(2, 4) - .05, T2C = w(2, 9) - .04;
  const boites = g => { const l = [1, 2, 3].map(i => { const b = new THREE.Group(), c = D.caseACocher(1.4), k = relief(String(i), { teinte: i === 3 ? 'rouge' : 'jaune', fin: 1.3, prof: .16 }); k.scale.setScalar(1.05); k.position.z = .2; b.add(c, k); devant(calme(b)); g.add(b); return b; }); return l; };
  plan('banquise:libre', TP[1], T2B, g => {
    const n = nom(g, ['3', 'THINGS'], ['jaune', 'blanc'], 960); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .14, m: { x: 0, z: 1, s: .95, sol: BL }, secousse: secousses(t, [TP[1] + .06, 34], [w(2, 1), 30]), vue: cles(t, {}, [[TP[1], pt([0, BL + 6.6, 0], 104, 1010, { az: .06 })], [TP[1], pt([0, BL + 6.7, 0], 118, 1020, { az: -.03 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .4, .3, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], tilt: .1, nod: .06 }]]])); m.arms[-1].sh.rotation.z += .12 * Math.sin(t * 22); mine(m, 'malicieux', t); }, avant: () => n(t, [TP[1] + .03, w(2, 1)], 330, 11.8) });
  });
  plan('montagne', T2B, T2C, g => {
    const l = boites(g), n = nom(g, ['THE LAST', 'ONE'], ['blanc', 'rouge'], 940), tL = w(2, 6), tO = w(2, 7), et = etoiles(g, 8, .9); lampe(g);
    return t => { const v = elan(inv(t, tL - .1, tL + .1)); return { vide: true, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 1000), vignette: .12, m: { x: 0, z: 0, s: .72, sol: MG }, secousse: secousses(t, [T2B + .08, 20], [tL, 88], [tO, 30]), vue: cles(t, {}, [[T2B, pt([0, MG + 4.4, 0], 70, 1240, { az: .05 })], [T2B, pt([0, MG + 4.4, 0], 82, 1260, { az: -.04 }), T2C - T2B, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [2.5, .6, .3, 0, .1], left: [2.5, .6, .3, 0, .1], nod: -.1 }]], p(tL - .06, { right: [2.75, .25, .2, 0, .1, 1], left: [2.75, .25, .2, 0, .1, 1], nod: -.2 }, .1)])); mine(m, t < tL ? 'malicieux' : 'crie', t); },
      avant: () => { l.forEach((b, i) => { const t0 = T2B + .05 + .06 * i; b.visible = t > t0 - .08; if (!b.visible) return; const der = i === 2, X = der ? lerp(850, 540, v) : 230 + 310 * i + (i ? 1 : -1) * 0 - (i + 1) * 520 * v, Y = der ? lerp(760, 775, v) : 760 + 300 * v * v; surEcran(b, X, Y, der ? lerp(12.6, 11.4, v) : 12.6, (der ? lerp(135, 225, v) : 135) * tape(t, t0, .1, 1.7) * (der && t > tL ? 1 + .3 * Math.exp(-(t - tL) * 9) + .03 * pouls(t) : 1), { rz: (der ? .05 * Math.sin(t * 15) * v : .04 * Math.sin(t * 5 + i)) - (der ? 0 : 1.3 * v), ry: .12 * Math.sin(t * 3 + i) }); }); n(t, [tL, tO], 330, 11.6); et(t, [[-3.4, MG + 8.6, 3], [3.4, MG + 8.6, 3], [-3.4, MG + 5, 3.4], [3.4, MG + 5, 3.4]], t > tL); }, dessus: () => flash(t, tL, .6, .08) }; };
  });
  plan('banquise:libre', T2C, TP[2], g => {
    const l = boites(g), n = nom(g, ['MOST', 'IMPORTANT'], ['blanc', 'jaune'], 980), tI = w(2, 10) + .02; lampe(g); l[0].visible = l[1].visible = false;
    return t => ({ vide: true, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .14, m: { x: -2.15, z: 1, s: .9, sol: BL, ry: .3 }, secousse: secousses(t, [T2C + .05, 26], [tI, 92]), vue: cles(t, {}, [[T2C, pt([0, BL + 5.4, 0], 82, 1040, { az: .05 })], [T2C, pt([0, BL + 5.4, 0], 88, 1040, { az: 0 }), tI - T2C - .04], [tI - .04, pt([0, BL + 5.4, 0], 91, 1040, { az: -.05 }), .14, sortie], [tI + .12, pt([0, BL + 5.4, 0], 97, 1040, { az: -.02 }), .9]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [.7, .3, 1.4, 0, .2], left: [1.6, .9, .3, 0, .1, 1], turn: .3 }]], p(tI - .08, { left: [2.0, .8, .3, 0, .1, 1], right: [1.5, .7, .2, 0, .1], turn: .3, nod: -.08, lean: .08 }, .1)])); mine(m, 'crie', t); },
      avant: () => { l[0].visible = l[1].visible = false; surEcran(l[2], 770, 960, 11.6, 235 * tape(t, T2C, .08, 1.3) * (1 + (t > tI ? .3 * Math.exp(-(t - tI) * 9) : 0) + .04 * pouls(t)), { rz: .07 * Math.sin(t * 16), ry: -.15 + .12 * Math.sin(t * 3) }); n(t, [T2C + .03, tI], 330, 11.4); }, dessus: () => flash(t, tI, .6, .08) });
  });

  /* ---------- 3. Une : tout enregistrer. Après ce jour-là, le réveil sort l'addition ---------- */
  const T3B = w(3, 2) - .06, T3C = w(3, 4) - .06;
  etape('montagne', TP[2], T3B, 1, w(3, 1), '#ffb81c', '#ff9500');
  plan('iglooStudio', T3B, T3C, g => {
    const n1 = titre(g, 'RECORD', 'rouge'), n2 = titre(g, 'EVERYTHING', 'blanc', { graine: 8 }), no = notes(g, 16), tE = w(3, 3), PL = { x: 0, y: IG, z: 1, s: .95 }, bras = auMicro(g, PL, { left: [2.5, .4, .3, 0, .1] }); lampe(g, 40, 0xfff0dc, [0, 11, 14]);
    return t => { const b = Math.abs(Math.sin(t / TEMPS * Math.PI)); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff5fa8', '#ff8a3d', 540, 1000), vignette: .12, secousse: secousses(t, [w(3, 2), 30], [tE, 70]), vue: cles(t, {}, [[T3B, pt([0, IG + 5, 1], 92, 1060, { az: .12 })], [tE - .06, pt([0, IG + 5.4, 1], 112, 1060, { az: -.04 }), .14, entree]]),
      avant: () => { joue(g, LP, { ...PL, y: IG + .3 * b, rz: .05 * Math.sin(t * 11) }, repos({ right: bras, left: [2.4 + .4 * b, .4, .3, 0, .1] }), { oeil: { haut: 0, rp: .3 }, bouche: 'ouverte' }, .7 + .5 * Math.abs(Math.sin(t * 19)), 0); tientMicro(g, .95); no(t, T3B - .15, [0, IG + 5.6, 3]); n1(t, w(3, 2), { Y: 326, larg: 620 }); n2(t, tE, { Y: 500, larg: 960 }); } }; };
  });
  plan('banquise:libre', T3C, TP[3], g => {
    const tk = devant(B.ticket([['RECORDING', '', '#1f6fd6'], ['$14.99', '', '#e0202f'], ['/ MONTH', '']], { w: 6.4, pas: 1.55, titre: 'AFTER JAN 22' })), t0 = w(3, 5), tP = w(3, 10); g.add(tk); lampe(g);
    return t => { const k = doux(inv(t, t0, tP)), cr = 1 + .12 * Math.exp(-Math.max(0, t - tP) * 9) * (t > tP ? 1 : 0); return { vide: true, seul: true, m: {}, calque: rayons(t, '#1f8bff', '#0f5fd0', 540, 700), vignette: .12, secousse: secousses(t, [T3C + .04, 30], [tP, 60]), vue: cles(t, {}, [[T3C, pt([0, BL + 9.4, 0], 100, 690, { az: -.14 })], [T3C, pt([0, BL + 9.4, 0], 88, 600, { az: .04 }), .5, sortie], [tP - .04, pt([0, BL + 9.4, 0], 90, 590, { az: -.03 }), .3, sortie]]),
      avant: () => { ho(g, { y: BL + 4.2, z: 0, s: 1 }, { bras: [[-.2 + .2 * Math.sin(t * 9), 1.0], [-.2 - .2 * Math.sin(t * 9), 1.0]], penche: .04 * Math.sin(t * 7) }, { ...tac(t), bouche: 'ouverte', parle: .2 + .5 * k, oeil: { haut: .42, pente: .35, py: -.2 } }); HO.date.visible = k < .02; const m = HO.corps.localToWorld(V(0, -.72, 1.5)); tk.position.copy(m); tk.rotation.set(.04, 0, .025 * Math.sin(t * 6)); tk.scale.set(cr, cr, 1); tk.sort(k); }, dessus: () => flash(t, tP, .3, .06) }; };
  });

  /* ---------- 4. Alors il fait onze sons en une nuit, le réveil aux trousses. Malin, non ? ---------- */
  const T4B = w(4, 8) - .06, course = t => { const z = lerp(-34, -4, (t - TP[3]) / (T4B - TP[3])); return { z, b: Math.abs(Math.sin(t * 11)), ph: t * 13 }; };
  plan('rue:vide', TP[3], T4B, g => {
    const t0 = w(4, 2), tO = w(4, 6), tN = w(4, 7), pas = (tO - t0 - .4) / 11, af = affiche(g, '00', 'SONGS'), n = nom(g, ['ONE', 'NIGHT'], ['blanc', 'jaune'], 860), so = Array.from({ length: 11 }, (_, i) => { const q = D.pochette(i, { w: 3, h: 1.0, d: 2.2 }); g.add(q); return q; }), PL = { x: -1.9, y: RU, z: 0, s: .9 }, bras = auMicro(g, PL, { left: [2.3, .5, .5, 0, .2] }), lum = lampe(g, 110, 0xffe6cf, [0, 12, 12]);
    return t => { const c = course(t), nb = Math.min(11, Math.floor(clamp((t - t0) / pas, 0, 11)) + (t >= t0 ? 1 : 0)); lum.position.z = c.z + 12; const zc = c.z;
      return { vide: true, seul: true, m: {}, calque: voile(.4, 760), secousse: [4 * Math.sin(t * 37), 7 * c.b], vue: cles(t, {}, [[TP[3], { ...pt([0, 0, 0], 76, 1010, { az: .04, el: .03 }), viser: [0, RU + 5.2, zc] }], [TP[3], { ...pt([0, 0, 0], 82, 1030, { az: -.1, el: .05 }), viser: [0, RU + 5.2, zc] }, 1.8]]),
        avant: () => { joue(g, LP, { ...PL, y: RU + .9 * c.b, z: zc + 1, rz: .07 * Math.sin(t * 11) }, repos({ right: bras, left: [2.3 + .4 * Math.sin(t * 22), .5, .5, 0, .2], lean: 0, bend: .08 }), { oeil: { haut: 0, rp: .26, px: .2 }, bouche: 'ouverte' }, .7 + .5 * Math.abs(Math.sin(t * 19)), 0, null, { squash: .06 * (1 - c.b) }); tientMicro(g, .9);
          ho(g, { x: 1.9, y: RU, z: zc - 4.4, s: 1.05, ry: -.08 }, { court: 1, phase: c.ph, bras: [[.3 + .25 * Math.sin(t * 13), .8, 1.0], [.3 - .25 * Math.sin(t * 13), .8, 1.0]] }, { ...tac(t * 4), bouche: 'grince', parle: .5 }, 1, t);
          so.forEach((q, i) => { const a = t0 + i * pas, u = (t - a) / .75, s = i % 2 ? 1 : -1, h = rng(i * 5 + 2); q.visible = u > .04 && u < 1; if (!q.visible) return; q.position.set(-1 + s * (1 + 7.5 * u), RU + 7 + 7 * u - 13 * u * u, zc + 2.6 + 7 * u); q.rotation.set(u * 5, u * 4 * s, s * u * 3 + h()); q.scale.setScalar(.35 + .75 * Math.min(1, u * 3)); });
          af(t, nb, { X: 540, Y: 372, larg: 270, t0, tl: w(4, 4), sous: .52, coups: Array.from({ length: 11 }, (_, i) => t0 + i * pas), fin: tO - .2 }); n(t, [tO, tN], 372, 13); } }; };
  });
  plan('montagne', T4B, TP[4], g => {
    const pi = D.pileSons(font, 11, { colonnes: 3, graine: 4, h: .85 }), n = nom(g, ['SMART,', 'RIGHT?'], ['jaune', 'blanc'], 980), pf = bouffeeD(g, 12); g.add(devant(pi)); pi.position.set(0, MG, .4); lampe(g);
    return t => { const ch = inv(t, T4B - .05, T4B + .14), tA = T4B + .14; return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), vignette: .12, secousse: secousses(t, [tA, 44], [w(4, 9), 20]), vue: cles(t, {}, [[T4B, pt([0, MG + 5.4, 0], 80, 1060, { az: -.12, el: .05 })], [T4B, pt([0, MG + 5.4, 0], 92, 1060, { az: .05, el: .05 }), .75]]),
      avant: () => { joue(g, LP, { x: 0, y: MG + 3.4 + 9 * (1 - ch * ch), z: .4, s: .86, rz: .06 * Math.sin(t * 5) }, suite(t, [[-9, ['repos', { right: [2.4, .4, .3, 0, .1], left: [2.4, .4, .3, 0, .1] }]], p(tA, { right: [2.0, .5, 1.6, 0, .4, 1], left: [.7, .3, 1.4, 0, .2], tilt: .14 }, .12)]), 'cool', .3, 0, null, { squash: .22 * Math.exp(-Math.max(0, t - tA) * 9) * (t > tA ? 1 : 0) }); n(t, [w(4, 8), w(4, 9)], 340, 12); pf(t, tA, [0, MG + 3.2, 3], 1.2, .45); } }; };
  });

  /* ---------- 5. Deux : en choisir UN. Dix sons s'envolent ---------- */
  const T5B = w(5, 2) - .06, T5C = w(5, 4) - .06, T6 = [w(5, 8) + .46, w(5, 8) + .8, w(5, 8) + 1.13, w(6, 3) - .03];
  etape('banquise:libre', TP[4], T5B, 2, w(5, 1), '#19b5c9', '#1290a5');
  plan('banquise:libre', T5B, T5C, g => {
    const so = calme(devant(D.pochette(0, { w: 4.6, h: 1.5, d: 2.4 }))), n = nom(g, ['PICK', 'ONE'], ['blanc', 'jaune'], 880), et = etoiles(g, 8, .9), t1 = w(5, 3); g.add(so); lampe(g);
    return t => { const u = elan(inv(t, w(5, 2) - .02, t1)); return { vide: true, calque: rayons(t, '#ffb81c', '#ff9500', 540, 900), vignette: .12, m: { x: 0, z: 1, s: .86, sol: BL }, secousse: secousses(t, [t1, 60]), vue: cles(t, {}, [[T5B, pt([0, BL + 5, 0], 84, 1130, { az: .06 })], [T5B, pt([0, BL + 5, 0], 92, 1160, { az: -.03 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.0, 1.0, .4, 0, .4], left: [1.0, 1.0, .4, 0, .4], nod: .1 }]], p(w(5, 2), { right: [2.7, .35, .45, 0, .1], left: [2.7, .35, .45, 0, .1], nod: -.08 }, .16)])); m.sway(t + 22, 1.6); mine(m, 'crie', t); },
      avant: () => { so.position.set(0, lerp(BL + 4, BL + 10.4, u), 3.2); so.rotation.set(.1, .3 * Math.sin(t * 5), .06 * Math.sin(t * 7)); so.scale.setScalar(.8 + .35 * u); n(t, [w(5, 2), t1], 330, 12); et(t, [[-3.4, BL + 11.6, 4], [3.4, BL + 11.2, 4], [-3.6, BL + 8.8, 4], [3.6, BL + 8.6, 4]], t > t1 - .05); }, dessus: () => flash(t, t1, .4, .06) }; };
  });
  plan('montagne', T5C, T6[0], g => {
    const so = Array.from({ length: 11 }, (_, i) => { const q = D.pochette(i, { w: 3.4, h: .85, d: 2.4 }); g.add(q); return devant(q); }), af = affiche(g, '00', 'SONGS'), un = nom(g, ['1', 'SONG'], ['jaune', 'blanc'], 660), tF = w(5, 5), pas = (w(5, 8) + .12 - tF) / 10, et = etoiles(g, 6, .8); lampe(g);
    return t => { const partis = clamp(Math.floor((t - tF) / pas) + 1, 0, 10); return { vide: true, seul: true, m: {}, calque: rayons(t, '#ff4a57', '#c8172a', 540, 960), vignette: .12, secousse: secousses(t, [T5C + .05, 24], [tF + 9 * pas, 50]), vue: cles(t, {}, [[T5C, pt([0, MG + 5, 0], 80, 1090, { az: .1 })], [T5C, pt([0, MG + 5, 0], 90, 1090, { az: -.05 }), 1.5]]),
      avant: () => { joue(g, LP, { x: -2.7, y: MG, z: .4, s: .84, ry: .5 }, suite(t, [[-9, ['repos', { right: [2.3, .5, .3, 0, .1], left: [2.3, .5, .3, 0, .1], turn: .1 }]], p(tF + 9 * pas, { right: [.95, .9, .1, 0, .75], left: [1.4, .7, .4, 0, .1, 1], tilt: .1 }, .14)]), partis < 10 ? 'panique' : 'cool', .7 * Math.abs(Math.sin(t * 15)), 0);
        so.forEach((q, i) => { const j = 10 - i, a = tF + j * pas, h = rng(i * 17 + 3), v = i ? Math.max(0, t - a) : 0, s = h() > .5 ? 1 : -1, tr0 = i && t > T5C ? .06 * Math.sin(t * 40 + i) * inv(t, a - .3, a) : 0; q.visible = v < .8; q.position.set(1.9 + .18 * Math.sin(i * 2.1) + tr0 + s * (3 + 7 * h()) * v, MG + .45 + i * .86 + 13 * v - 6 * v * v, 1 + (s < 0 ? -7 : 9) * h() * v); q.rotation.set(v * 6 * (h() - .3), .2 * Math.sin(i * 3) + v * 5, s * v * 5); });
        af(t, 11 - partis, { X: 540, Y: 350, larg: 260, t0: T5C + .04, sous: .5, coups: Array.from({ length: 10 }, (_, j) => tF + j * pas), fin: tF + 9 * pas - .1 }); un(t, [tF + 9 * pas, tF + 9 * pas + .04], 350, 11); et(t, [[.4, MG + 2.6, 4], [4, MG + 2.6, 4], [4, MG + .6, 4]], partis === 10); } }; };
  });

  /* ---------- 6. Trois prises ; stalak.app ---------- */
  const CLAC = 43 * TEMPS;
  se.troisPrises(T6, ['montagne', 'foire', 'banquise:libre']); se.montage(T6[3], TP[6], { clac: CLAC, nom: w(6, 3), neufs: [2, 4] });

  /* ---------- 7. Il a tout fait. Alors pourquoi il est gelé ? ---------- */
  const T7B = w(7, 4) - .06, tF7 = w(7, 7);
  plan('montagne:nuit', TP[6], T7B, g => {
    const ca = cases(g); lampe(g, 60, 0xdcefff, [0, 12, 14]);
    return t => ({ vide: true, seul: true, m: {}, calque: voile(.55, 800), halo: .8, vignette: .3, secousse: secousses(t, [TP[6] + .06, 26], [w(7, 1), 24], [w(7, 3), 34]), vue: cles(t, {}, [[TP[6], pt([0, MN + 4.8, 0], 78, 1080, { az: .3, el: .06 })], [TP[6], pt([0, MN + 4.8, 0], 90, 1080, { az: .08, el: .05 }), .95]]),
      avant: () => { joue(g, LP, { x: 0, y: MN, z: 0, s: .9 }, GELE, 'panique', .1, 0); glace(g, { y: MN }, t); ca(t, TP[6] + .04, [w(7, 1), w(7, 3)], { Y: 400, k: 165, ecart: 300, D: 12.4 }); } });
  });
  plan('montagne:nuit', T7B, TP[7], g => {
    const n1 = titre(g, "WHY'S HE", 'blanc'), n2 = titre(g, 'FROZEN?', 'jaune', { graine: 7 }); lampe(g, 60, 0xdcefff, [0, 12, 14]);
    return t => { const re = Math.sin(Math.floor((t - T7B) / .19) * 2.4); return { vide: true, seul: true, m: {}, calque: voile(.6, 860), halo: .8, vignette: .3, secousse: secousses(t, [w(7, 5), 24], [tF7, 80]), vue: cles(t, {}, [[T7B, pt([0, MN + 6.0, 0], 104, 1010, { az: .06, el: .03 })], [w(7, 5), pt([0, MN + 6.7, 0], 150, 1180, { az: 0, el: .02 }), tF7 - w(7, 5), doux], [tF7, pt([0, MN + 6.8, 0], 190, 1240, { az: -.02, el: .02 }), TP[7] - tF7, sortie]]),
      avant: () => { joue(g, LP, { x: 0, y: MN, z: 0, s: .9, rz: .006 * Math.sin(t * 60) }, GELE, { oeil: { haut: 0, px: .34 * re, py: .02, rp: .24 }, bouche: 'grince' }, .1, 0); glace(g, { y: MN }, t); n1(t, w(7, 5), { Y: 290, larg: 740, D: 5.6 }); n2(t, tF7, { Y: 470, larg: 900, D: 5.6 }); }, dessus: () => { givre(.45 + .1 * Math.sin(t * 5)); flash(t, tF7, .4, .07); } }; };
  });

  /* ---------- 8. Trois : poster. Il a dit « demain » ---------- */
  const T8B = w(8, 2) - .05, T8C = w(8, 4) - .05, tT = w(8, 6);
  etape('iglooStudio', TP[7], T8B, 3, w(8, 1), '#2a1650', '#1a0c36');
  plan('banquise:libre', T8B, T8C, g => {
    const n = titre(g, 'POST IT!', 'rouge'), et = etoiles(g, 6, .9); lampe(g);
    return t => ({ vide: true, seul: true, m: {}, calque: rayons(t, '#ffb81c', '#ff9500', 540, 960), vignette: .12, secousse: secousses(t, [w(8, 2), 70]), vue: cles(t, {}, [[T8B, pt([0, BL + 3.4, 0], 104, 1000, { az: .08, el: .08 })], [T8B, pt([0, BL + 3.4, 0], 122, 1000, { az: -.05, el: .07 }), .55]]), avant: () => { const e = 1 + .12 * Math.exp(-Math.max(0, t - w(8, 2)) * 9); leBouton(g, 0, BL, .6, 1.02 * e, .5 * pouls(t), .08 * Math.sin(t * 5)); n(t, w(8, 2), { Y: 350, larg: 940 }); et(t, [[-3.9, BL + 5.8, 4], [3.9, BL + 5.8, 4], [-4, BL + 1, 4], [4, BL + 1, 4]]); }, dessus: () => flash(t, w(8, 2), .45, .06) });
  });
  plan('montagne', T8C, TP[8], g => {
    const n = titre(g, '"TOMORROW"', 'blanc'); lampe(g);
    return t => { const z = inv(t, T8C, tT - .1); return { vide: true, seul: true, m: {}, calque: rayons(t, '#8a4dff', '#6a2fe0', 540, 900), vignette: .16, secousse: t < tT ? [3 * z * Math.sin(t * 63), 3 * z * Math.cos(t * 51)] : secousses(t, [tT, 44]), vue: cles(t, {}, [[T8C, pt([.6, MG + 4.2, 0], 104, 1040, { az: -.1, el: .05 })], [T8C, pt([.4, MG + 4.4, 0], 116, 1030, { az: -.02, el: .05 }), tT - T8C - .06], [tT - .06, pt([-.4, MG + 5, 0], 100, 1040, { az: .06, el: .04 }), .16, sortie]]),
      avant: () => { joue(g, LP, { x: lerp(-2.0, -2.5, inv(t, tT - .1, tT + .06)), y: MG, z: .8, s: .92, ry: .45 }, suite(t, [[-9, ['repos', { right: [.95, .9, .2, 0, .9], left: [1.25, .6, .8, 0, .2, 1], lean: -.12, nod: .1 }]], p(tT - .1, { right: [2.0, .5, 1.6, 0, .4], left: [2.4, .6, .2, 0, .1], lean: .12, turn: -.3, tilt: -.12 }, .12)]), t < tT - .06 ? 'panique' : 'cool', .7 * Math.abs(Math.sin(t * 15)), 0); leBouton(g, 2.3, MG, 1.2, .74, 0, -.12); n(t, tT, { Y: 345, larg: 960 }); } }; };
  });

  /* ---------- 9. « Demain », c'était le 23 janvier : le rideau tombe, il gèle ---------- */
  const T9B = w(9, 3) + .2, tR = w(9, 1) - .08, t23 = w(9, 3);
  plan('banquise:libre', TP[8], T9B, g => {
    const a = calme(G.jour(font, 'JAN', '22')), b = calme(G.jour(font, 'JAN', '23', '#e0202f')), n = titre(g, '"TOMORROW"', 'blanc'), pf = bouffeeD(g, 8); g.add(b, a); lampe(g);
    return t => { const u = inv(t, tR, tR + .42), v = Math.max(0, t - t23), av = t < t23, z = inv(t, tR + .3, t23); return { vide: true, seul: true, m: {}, calque: rayons(t, av ? '#ff9500' : '#e0202f', av ? '#ff7a1a' : '#a8101f', 540, 960), vignette: .14, secousse: av ? [7 * z * Math.sin(t * 73), 7 * z * Math.cos(t * 61)] : secousses(t, [t23, 90]), vue: cles(t, {}, [[0, pt([0, BL + 5, 0], 80, 1000)]]),
      avant: () => { const k = 128 * (1 + .07 * z + (av ? 0 : .16 * Math.exp(-v * 9))) * tape(t, TP[8] + .04, .1, 1.5); surEcran(b, 540, 960 - 3.4 * k, 13, k, { rz: .02 * Math.sin(t * 5) + (av ? 0 : .05 * Math.sin(v * 34) * Math.exp(-v * 7)) }); surEcran(a, 540 - 900 * u * u, 960 - 3.4 * k - 160 * Math.sin(u * 3) + 1100 * u * u, 13 - .5 - 3 * u, k, { rz: .02 * Math.sin(t * 5) + 1.3 * u, rx: -.7 * Math.sin(u * 3), ry: -.6 * u }); a.visible = u < 1; n(t, TP[8] + .04, { Y: 330, larg: 940, D: 11 }); }, dessus: () => flash(t, t23, .55, .08) }; };
  });
  plan('rue:vide', T9B, TP[9], g => {
    const bo = B.boutique(font), pf = bouffee(g, 16), tV = T9B + .16, tI = T9B + .34; g.add(bo); bo.position.set(0, RU, -3); lampe(g, 80, 0xffe6cf, [0, 13, 14]);
    return t => { const k = t < tV ? .45 + .55 * entree(inv(t, T9B, tV)) : 1, ch = inv(t, tI - .16, tI); return { vide: true, seul: true, m: {}, calque: null, secousse: secousses(t, [tV, 60], [tI, 90]), vue: cles(t, {}, [[T9B, pt([0, RU + 5.6, -1], 74, 1000, { az: -.05 })], [tI, pt([0, RU + 5.2, 0], 84, 1010, { az: .03 }), .22, sortie]]),
      avant: () => { bo.ferme(k); joue(g, LP, { x: 0, y: RU, z: 1.6, s: .86 }, t < tI ? repos({ right: [2.7, .5, .1, 0, .1], left: [2.7, .5, .1, 0, .1], nod: -.1 }) : GELE, t < tI ? 'surpris' : 'panique', .5, 0); if (ch > 0) glace(g, { y: RU + 13 * (1 - ch * ch), z: 1.6, s: .96 }, t); else if (GL.parent === g) GL.visible = false; pf(t, tI, [0, RU + .4, 5], 1.8, .5); }, dessus: () => { flash(t, tV, .3, .05); flash(t, tI, .8, .08); } }; };
  });

  /* ---------- 10. Toi, tu as encore le temps. Encore une fois ---------- */
  const T10B = w(10, 4) - .06;
  plan('banquise:libre', TP[9], T10B, g => {
    const n1 = titre(g, 'YOU STILL', 'blanc'), n2 = titre(g, 'GOT TIME', 'jaune', { graine: 6 }), tT2 = w(10, 3); lampe(g);
    return t => ({ vide: true, calque: rayons(t, '#1fae5c', '#14823f', 540, 960), vignette: .12, m: { x: 0, z: 1, s: .95, sol: BL }, secousse: secousses(t, [TP[9] + .05, 40], [tT2, 50]), vue: cles(t, {}, [[TP[9], pt([0, BL + 6.0, 0], 110, 1080, { az: .08 })], [TP[9], pt([0, BL + 6.4, 0], 138, 1090, { az: 0 }), .7, sortie]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.45, -.05, 1.5, 0, .1, 1], left: [.7, .3, 1.4, 0, .2], nod: .08 }]]])); m.sway(t + 22, 1.2); mine(m, 'crie', t); }, avant: () => { n1(t, TP[9] + .05, { Y: 300, larg: 780, D: 11 }); n2(t, tT2, { Y: 478, larg: 900, D: 11 }); } });
  });
  plan('iglooStudio', T10B, FIN, g => {
    const tQ = FIN - .42, n = nom(g, ['ONE', 'MORE', 'TIME'], ['blanc', 'jaune', 'blanc'], 940), pf = bouffee(g, 12); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = t - FIN, ch = inv(t, T10B, T10B + .3), tC = T10B + .3; return { horloge: u, vide: true, calque: voile(.5, 860), m: S1, secousse: secousses(t, [tC, 40 * inv(u, 0, -.12)]), vue: cles(t, {}, [[T10B, pt([0, IG + 4.7, 0], 64, 1140, { az: -.12, el: .07 })], [T10B, CA1, FIN - T10B - .05, doux]]),
      regle: m => { applique(m, suite(t, [[-9, ['repos', { right: [1.5, .7, .2, 0, .1], left: [2.5, .5, .3, 0, .1], turn: .2 }]], p(tQ - .1, POINTE, .3)])); mine(m, 'crie', t < tQ ? t : u); },
      avant: () => { base1(g, t, u); HO.position.y = IG + 13 * (1 - ch * ch); pf(t, tC, [3.35, IG + .4, 3], 1.1, .34); n(t, [w(10, 5), w(10, 6), w(10, 7)], 392, 12, tQ + .16); } }; };
  });

  /* ---------- les sous-titres, le rappel des trois choses, l'image ---------- */
  const SOUS = sousTitres({ 1: '~You have until|~January twenty-second|~to blow up.', 2: "~THREE things to do.|~And the LAST one's|~the most important.", 3: '~Thing ONE.|~Record EVERYTHING.|After that day,|BandLab|makes you pay|for it.', 4: 'So Puddle made|eleven songs|~in one night.|~Smart, right?', 5: "~Thing TWO.|~Pick ONE.|Nobody's got|time for eleven.", 6: 'Film three takes.|stalak dot app|cuts them|on the beat.', 7: 'He did|all that.|~So why\'s he FROZEN?', 8: '~Thing THREE…|~POST it.|~He said|~“tomorrow.”', 9: '~“Tomorrow” was|~January twenty-THIRD.', 10: '~You still got time.|~So, one more time…' },
    ['day,', 'BandLab', 'pay', 'eleven', 'songs', 'time', 'eleven.', 'three', 'takes.', 'stalak.app', 'beat.', 'that.']);
  const ETAPES = [[1, T3B, TP[4]], [2, T5B, T6[0]]];
  const image = (t, { nu = false, miniature = false } = {}) => o.image(t, { nu: nu || miniature, option: { miniature }, dessus: t => { ETAPES.forEach(([n, a, b]) => bandeau(`THING ${n} OF 3`, inv(t, a, a + .16) * (1 - inv(t, b - .16, b)))); source('free to start', 1512, inv(t, CLAC + .1, CLAC + .22) * (t < TP[6] ? 1 : 0)); SOUS(t); } });
  return { image, attend: tr.attend, sc, px, duree: FIN, plans: o.plans, mots: o.mots, lignes: SOUS.lignes };
}
