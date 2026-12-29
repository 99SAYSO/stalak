// Ce qui revient dans les 6 reels BandLab (films i à n) : titres en relief, compteurs, micro en main, les trois prises, le passage Stalak.
// Tiré du film H, sans ses décors. Tout est calculé à partir du temps.
import { W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { lamp, telephone } from '../../tools/mascotte3d/decors.js';
import * as A from '../../tools/mascotte3d/accessoires.js';
import * as M from '../../tools/mascotte3d/objets-manager.js';

export function creerSerie(o, tr) {
  const { sc, x, TEMPS, TM, cligne, pouls, rebond, cles, secousses, surEcran, calme, relief, compteur, atteint, mine, plan } = o, { LP, joue, poing, devant, bouffee, tape, nom, flash, signature, passageStalak, ZONES } = tr;

  // Un mot en énorme : titre(groupe, mot, couleur) rend (t, t0, { X, Y, larg, D, rz, t1 }) ; il claque à t0 et repart vers le haut à t1.
  const titre = (g, mot, teinte = 'jaune', { neige = true, graine = 3, fin = 1.5 } = {}) => { const m = devant(calme(relief(mot, { teinte, neige, graine, fin }))); g.add(m); return (t, t0, { X = 540, Y = 340, larg = 900, D = 13, rz = 0, t1 = 1e9, k0 = ZONES ? 1.25 : 2 } = {}) => { const f = entree(inv(t, t1, t1 + .14)); m.visible = t > t0 - .1 && f < 1; if (m.visible) surEcran(m, X, Y - 560 * f, D, (ZONES ? Math.min(Math.min(larg, 740) / m.larg, 122) : larg / m.larg) * tape(t, t0, .1, k0), { rz: rz + .012 * Math.sin(t * 5 + graine), ry: .05 * Math.sin(t * 2.4 + graine), rx: -.06 }); return m; }; };
  // Un nombre en énorme et son mot dessous : (t, n, { X, Y, larg, t0, tl, fin, coups, sous }).
  const affiche = (g, modele, label, teinte = 'jaune', teinteL = 'blanc') => { const c = devant(calme(compteur(modele, { teinte, neige: true, fin: 1.6 }))), l = devant(calme(relief(label, { teinte: teinteL, neige: true, fin: 1.3 }))); g.add(c, l); return (t, n, { X = 540, Y = 330, larg = 480, D = 13, t0 = -9, tl = t0, fin = 1e9, coups = [], sous = .46 } = {}) => { const f = entree(inv(t, fin, fin + .14)), vu = t > t0 - .1 && f < 1, k = larg / c.larg, s = coups.reduce((a, b) => a + (t > b ? .13 * Math.exp(-(t - b) * 11) : 0), 1); c.visible = vu; l.visible = vu && t > tl - .1; if (!vu) return; c.montre(n); const e = [...c.children].map(m => m.visible), r = { rz: .012 * Math.sin(t * 5), ry: .05 * Math.sin(t * 2.4), rx: -.06 }; surEcran(c, X, Y - 560 * f, D, k * tape(t, t0, .1, ZONES ? 1.25 : 1.7) * s, r); c.children.forEach((m, i) => { m.visible = e[i]; }); const kl = Math.min(k * sous, larg * 1.1 / l.larg); if (l.visible) surEcran(l, X, Y + k * .5 + kl * .8 - 560 * f, D, kl * tape(t, tl, .1, ZONES ? 1.25 : 1.7), r); }; };
  const bouffeeD = (g, n, c) => { const k = g.children.length, f = bouffee(g, n, c); g.children.slice(k).forEach(devant); return f; };
  // Un objet déjà fait qui claque sur l'image, puis repart.
  const colle = (q, t, t0, X, Y, D, k, { rz = 0, ry = 0, t1 = 1e9, k0 = 2.4 } = {}) => { q.visible = t > t0 - .1 && t < t1; if (q.visible) surEcran(q, X, Y, D, k * tape(t, t0, .1, k0), { rz: rz + .012 * Math.sin(t * 5), ry }); return q; };
  const enMain = (p, cote, q, { k = -.9, s = 1, rx = 0, ry = 0, rz = 0, dx = 0, dy = 0, dz = 0 } = {}) => { const h = poing(p, cote, k); q.position.set(h.x + dx, h.y + dy, h.z + dz); q.rotation.set(rx, ry, rz); q.scale.setScalar(s); q.visible = true; return q; };
  const lampe = (g, k = 34, c = 0xfff0dc, p = [-3, 12, 14]) => lamp(g, c, k, p, 28) || g.children.at(-1);
  // Une vue donnée par un point du décor : pt([x, y, z], pixels par unité, Y à l'image, { X, az, el, fov, roulis }).
  const pt = (p, ppu, Y, r = {}) => ({ viser: p, ppu, X: 540, Y, fov: 42, az: 0, el: .02, ...r });
  // Une pose donnée en une ligne, de l'instant t0 ; pour suite().
  const p = (t0, r, d = .16) => [t0, ['repos', r], d];

  /* ---------- le micro dans la main droite de Lil Puddle ---------- */
  const micMain = devant(M.micro(.95));
  const auMicro = (g, pl, po, etat) => { joue(g, LP, pl, suite(0, [[-9, ['repos', po]]]), 'cool', 0, 0, etat); LP.root.updateMatrixWorld(true); const c = LP.head.localToWorld(V(-1.15, -2.35, 2.5)).toArray(); return atteint(LP, -1, c, [.9, 1.2, .2, 0, .9], q => joue(g, LP, pl, suite(0, [[-9, ['repos', { ...po, ...q }]]]), 'cool', 0, 0, etat), -.7); };
  const tientMicro = (g, k = 1) => { if (micMain.parent !== g) g.add(micMain); micMain.visible = true; const h = poing(LP, -1, -.7), b = LP.head.localToWorld(V(-.1, -1.15, 2.1)), d = b.clone().sub(h).normalize(); micMain.quaternion.setFromUnitVectors(V(0, 1, 0), d); micMain.position.copy(h).addScaledVector(d, .25); micMain.scale.setScalar(k); return micMain; };

  /* ---------- le portrait de Lil Puddle, pour les écrans ---------- */
  const portrait = (fond = '#8a4dff') => A.toile(360, 704, (k, L, Hh) => { const G = k.createLinearGradient(0, 0, 0, Hh); G.addColorStop(0, fond); G.addColorStop(1, '#1b1452'); k.fillStyle = G; k.fillRect(0, 0, L, Hh); k.lineWidth = 18; k.strokeStyle = '#0a0d14'; for (const [y, r] of [[560, 140], [352, 104]]) { k.beginPath(); k.arc(L / 2, y, r, 0, TAU); k.fillStyle = '#fff'; k.fill(); k.stroke(); } k.fillStyle = '#5b1fb8'; k.beginPath(); k.ellipse(L / 2, 290, 108, 62, 0, Math.PI, TAU); k.rect(L / 2 - 108, 280, 250, 30); k.fill(); k.stroke(); for (const s of [-1, 1]) { k.fillStyle = '#0a0d14'; k.beginPath(); k.ellipse(L / 2 + s * 38, 344, 13, 19, 0, 0, TAU); k.fill(); } k.fillStyle = '#ff8a1f'; k.beginPath(); k.moveTo(L / 2, 356); k.lineTo(L / 2 + 74, 380); k.lineTo(L / 2, 386); k.fill(); k.fillStyle = '#1b1220'; k.beginPath(); k.ellipse(L / 2 + 2, 412, 34, 20, 0, 0, TAU); k.fill(); k.stroke(); k.strokeStyle = '#ffd23f'; k.lineWidth = 22; k.beginPath(); k.arc(L / 2, 440, 78, .3, Math.PI - .3); k.stroke(); });

  /* ---------- « film three takes » : trois décors, un viseur, TAKE 1, 2, 3 ---------- */
  const viseur = (t, t0) => { const k = 1 + .05 * Math.exp(-(t - t0) * 10); x.save(); x.translate(540, 900); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; for (const [c, l] of [['#0a0d14', 17], ['#ffffff', 11]]) { x.strokeStyle = c; x.lineWidth = l; const VX = ZONES ? 385 : 470, VY = ZONES ? 670 : 700; for (const a of [-1, 1]) for (const b of [-1, 1]) { x.beginPath(); x.moveTo(a * VX, b * VY - b * 110); x.lineTo(a * VX, b * VY); x.lineTo(a * VX - a * 110, b * VY); x.stroke(); } } if (ZONES) x.translate(55, 6); x.fillStyle = '#0a0d14'; x.beginPath(); x.roundRect(-405, -676, 244, 82, 41); x.fill(); x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(-360, -635, 21, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = '400 52px "Lilita One"'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('REC', -322, -632); x.restore(); };
  const POSES3 = [[{ left: [1.6, .8, .6, 0, .5], turn: .12 }, -.12], [{ left: [2.6, .3, .3, 0, .1], turn: -.1, lean: .08 }, .12], [{ left: [1.2, 1.2, .1, 0, .2], turn: .05, lean: -.1 }, -.05]];
  // ts : les 4 instants (début des trois prises, puis la fin) ; lieux : trois décors différents.
  const troisPrises = (ts, lieux = ['montagne', 'foire', 'mer']) => lieux.forEach((lieu, i) => plan(lieu, ts[i], ts[i + 1], g => {
    const [po, az] = POSES3[i], sol = sc.lieu(lieu).sol, pl = { x: 0, y: sol, z: 1.2, s: 1 }, n = nom(g, ['TAKE', String(i + 1)], ['blanc', 'jaune'], 640), bras = auMicro(g, pl, po); lampe(g, 34, 0xfff0dc, [0, 11, 13]);
    return t => { const u = (t - ts[i]) / TEMPS * Math.PI, b = Math.abs(Math.sin(u)); return { vide: true, seul: true, m: {}, secousse: secousses(t, [ts[i], i ? 26 : 18]), vue: cles(t, {}, ZONES ? [[ts[i], pt([0, sol + 7.6, 1.2], 92, 700, { az })], [ts[i], pt([0, sol + 7.6, 1.2], 97, 700, { az: az * .4 }), .6]] : [[ts[i], pt([0, sol + 5.4, 1.2], 92, 1010, { az })], [ts[i], pt([0, sol + 5.4, 1.2], 99, 1010, { az: az * .4 }), .6]]),
      avant: () => { joue(g, LP, { ...pl, y: sol + .35 * b, rz: .04 * Math.sin(u * 2) }, suite(0, [[-9, ['repos', { ...po, right: bras, left: po.left.map((v, j) => v + (j === 0 ? .25 * b : 0)) }]]]), { oeil: [{ haut: .42, px: .1 }, { haut: .1, rp: .3 }, { haut: .5, pente: .2 }][i], bouche: 'ouverte' }, .4 + .6 * Math.abs(Math.sin(t * 17)), 0); tientMicro(g); n(t, [ts[i] + .02, ts[i] + .06], ZONES ? 408 : 420, 14); }, dessus: () => { viseur(t, ts[i]); if (i) flash(t, ts[i], .6, .07); } }; };
  }));

  /* ---------- le passage Stalak : les trois vraies prises, le clap, le vrai montage, la mascotte qui danse à côté ---------- */
  const montage = (de, a, { clac, nom: tN, lieu = 'iglooStudio', neufs = [2, 4, 6], coeurs = 1.5, ombre = .3, plus }) => plan(lieu, de, a, g => {
    const sol = sc.lieu(lieu).sol, tF = [de + .08, de + .2, de + .32], ps = passageStalak(g, { tF, CLAC: clac, tN: neufs.map(k => clac + k * TM).filter(v => v < a - .1), coeurs: clac + coeurs * TM }), SU = { x: 0, z: 1.2, s: .85, sol }, extra = plus?.(g); devant(ps.grand); ps.tels.forEach(devant); ps.coeurs.forEach(devant); lampe(g, 34, 0xfff0dc, [0, 10, 12]);
    return t => { const apres = t >= clac; return { halo: .32, vide: true, m: { ...SU, y: apres ? rebond(t, 0, .8) : 0 }, secousse: secousses(t, [clac, 34], ...neufs.map(k => [clac + k * TM, 18]), ...tF.map(v => [v, 12])), vue: cles(t, SU, ZONES ? [[de, { fov: 38, el: .02, X: 540, tete: 385, h: 860 }], [de, { tete: 372, h: 880 }, .4], [clac - .2, { tete: 500, h: 700, X: 235 }, .22, entree]] : [[de, { fov: 38, el: .02, X: 540, tete: 930, h: 1080 }], [de, { tete: 900, h: 1120 }, .4], [clac - .2, { tete: 790, h: 760, X: 262 }, .22, entree]]),
      regle: m => { applique(m, suite(t, [[-9, 'large'], [Math.min(tN, clac - .2) - .08, 'crie', .14], [clac - .05, 'danseA', .12], ...Array.from({ length: 10 }, (_, i) => [clac + (i + 1) * TM - .06, i % 2 ? 'danseA' : 'danseB', .14])])); m.sway(t + 22, 2); mine(m, apres ? 'rire' : 'fier', t); },
      avant: () => { ps(t, ZONES ? { X: 640, Y: 922, ppu: 150 } : { X: 640, Y: 860, ppu: 168 }); extra?.(t); }, dessus: () => { signature(t, tN, a + .2, ZONES ? 300 : 262); flash(t, clac, .85); } }; };
  });
  return { titre, affiche, bouffeeD, colle, enMain, lampe, pt, p, auMicro, tientMicro, micMain, portrait, viseur, troisPrises, montage };
}
