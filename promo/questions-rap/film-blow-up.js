// Vidéo « How to blow up so fast… » (29/12/2026), d'après le reel de @iamalex.prod : la mascotte parle face à nous, assise dans une voiture garée sous la neige.
// Un seul plan, comme la référence : le cadre ne fait que glisser quand un rappeur s'assoit à côté d'elle, tout passe par ses gestes, les titres et les vraies photos au-dessus de sa tête.
// La voix commande tout : temps-blow-up.json donne le début de chaque mot.
import { creerOutils, W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { creerTroupe } from './troupe.js';
import { creerSerie } from './serie-bandlab.js';
import { chargeCartes } from './photos.js';
import { rappeur } from '../../tools/mascotte3d/rappeurs-cites.js';
import { telephone, rbox, put, toon } from '../../tools/mascotte3d/decors.js';

export { W, H };
export const IPS = 30, IMAGES = 1773, BATTEMENTS = 132.975; // 59,1 s à 135 temps par minute
const PHOTOS = ['central-cee', 'lil-yachty', 'mf-doom', 'lil-nas-x', 'pop-smoke', 'playboi-carti'];

export async function creerFilm({ base = '', T, q = 1 }) {
  const o = await creerOutils({ base, T, q, images: IMAGES, battements: BATTEMENTS, pause: { plan: 12, mot: 'beat.' } }), { sc, x, FIN, TP, TEMPS, mots, w, cles, cligne, surEcran, calme, mine, source, sousTitres, plan, texte, pouls } = o;
  const tr = creerTroupe(o, base), { devant, tape, passageStalak, signature, flash } = tr, nom = (g, l, c, larg) => tr.nom(g, l, c, larg * .83), { titre, affiche, pt } = creerSerie(o, tr), PH = await chargeCartes(base, PHOTOS);
  // m(plan, début du mot, rang) : l'instant où la voix dit ce mot.
  const m = (p, s, n = 0) => { const l = mots.filter(k => k.plan === p && k.mot.replace(/[“”]/g, '').toLowerCase().startsWith(s.toLowerCase())); if (!l[n]) throw new Error(`pas de « ${s} » dans le plan ${p}`); return l[n].a; };
  const LIEU = 'habitacle', YT = 335, YP = 1345, D = 9; // les places du 29/12 (gabarit-reels) : titre 225 à 412, yeux 655, sous-titres 1050, image sous 1158, rien hors de 150-930
  const CLAC = (Math.round(m(12, 'cuts') / TEMPS) - 1) * TEMPS, TS = m(12, 'Film') - .25, TSF = TP[12] - .05;

  plan(LIEU, 0, FIN, g => {
    // Une photo qui se pose, puis s'en va par le haut : (t, arrivée, départ, { X, Y, larg, rz })
    const photo = n => { const c = devant(calme(PH[n]())); g.add(c); return (t, a, b, { X = 540, Y = YP, larg = 250, rz = 0 } = {}) => { const f = doux(inv(t, b - .3, b - .08)), u = elan(inv(t, a - .06, a + .24)) * (1 - f); c.visible = t > a - .05 && u > .35; if (c.visible) surEcran(c, X, Y, D, larg * u, { rz: rz + .012 * Math.sin(t * 1.7 + X), ry: .05 * Math.sin(t * 1.3 + X) }); }; };
    const F = [];
    /* 1. L'accroche : le titre mot par mot, puis trois visages */
    const T0 = TP[1], h1 = nom(g, ['HOW', 'TO', 'BLOW', 'UP'], 'blanc', 880), h2 = nom(g, ['STUPIDLY', 'FAST'], ['jaune', 'jaune'], 860), trio = ['central-cee', 'playboi-carti', 'lil-nas-x'].map(photo), h3 = nom(g, ['INDEPENDENT', 'RAPPER'], ['blanc', 'jaune'], 800);
    const tI = m(1, 'industry'), tR = m(1, 'independent');
    F.push(t => { h1(t, ['How', 'to', 'blow', 'up'].map((s, i) => i ? m(1, s) : -.2), 262, D, tR - .26); h2(t, [m(1, 'STUP'), m(1, 'fast')], 360, D, tR - .26); trio.forEach((f, i) => f(t, m(1, 'people') + i * .28, T0 + .02, { X: [288, 540, 792][i], Y: 1335, larg: 212, rz: [.05, 0, -.05][i] })); h3(t, [tR, m(1, 'rapper')], 300, D, T0 - .2); });
    /* 2. Trois étapes, la dernière compte le plus */
    const ch = [1, 2, 3].map(i => titre(g, String(i), i === 3 ? 'jaune' : 'blanc', { graine: i + 2 })), imp = nom(g, ['MOST', 'IMPORTANT'], ['blanc', 'jaune'], 840), t3 = m(2, 'last');
    F.push(t => { ch.forEach((c, i) => c(t, m(2, 'THREE') + i * .17, { X: lerp([355, 540, 725][i], 540, i === 2 ? doux(inv(t, t3, t3 + .4)) : 0) + (i === 2 ? 270 * Math.sin(Math.PI * doux(inv(t, t3, t3 + .4))) : 0), Y: i === 2 ? lerp(302, 1340, doux(inv(t, t3, t3 + .4))) : 302, larg: i === 2 ? 98 * lerp(1, 2.2, doux(inv(t, t3, t3 + .4))) : 86, D, t1: i === 2 ? TP[2] - .2 : t3 })); imp(t, [m(2, 'most'), m(2, 'important')], 300, D, TP[2] - .2); });
    /* Les étapes : le grand titre, puis un exemple à la fois */
    const etape = (n, mot, coul, a, b, c) => { const l = nom(g, ['STEP', n], ['blanc', 'jaune'], 440), k = titre(g, mot, coul); F.push(t => { l(t, [a, a + .16], 250, D, c - .16); k(t, b, { Y: 368, larg: mot === 'RELEASE' ? 540 : 620, D, t1: c - .16 }); }); };
    const point = (mots2, coul, tm, larg, ph, a, fin) => { const l = nom(g, mots2, coul, larg), f = ph && photo(ph); F.push(t => { l(t, tm, YT, D, fin - .2); f?.(t, a, fin, { rz: -.025 }); }); };
    etape('1', 'BRANDING', 'jaune', m(3, 'Step'), m(3, 'branding'), m(3, 'Get') - .02);
    point(['SIGNATURE', 'OUTFIT'], ['blanc', 'jaune'], [m(3, 'signature'), m(3, 'OUTFIT')], 880, 'central-cee', m(3, 'Central') - .05, TP[3]);
    point(['OWN', 'A', 'COLOR'], ['blanc', 'blanc', 'rouge'], [m(4, 'Own'), m(4, 'a'), m(4, 'COLOR')], 800, 'lil-yachty', m(4, 'Lil') - .05, TP[4]);
    point(['OWN', 'AN', 'ITEM'], ['blanc', 'blanc', 'jaune'], [m(5, 'Own'), m(5, 'an'), m(5, 'ITEM')], 760, 'mf-doom', m(5, 'MF') - .05, TP[5]);
    const tous = ['central-cee', 'lil-yachty', 'mf-doom'].map(photo), un = nom(g, ['JUST', 'ONE'], ['blanc', 'jaune'], 620), mieux = nom(g, ['MORE', 'IS', 'BETTER'], ['jaune', 'blanc', 'vert'], 820), tM = m(6, 'but');
    F.push(t => { un(t, [m(6, 'Just'), m(6, 'ONE')], YT, D, tM - .1); mieux(t, [m(6, 'more'), m(6, 'have'), m(6, 'better')], YT, D, TP[6] - .2); [1, 0, 2].forEach((i, k) => tous[i](t, k ? tM + (k - 1) * .3 : m(6, 'ONE'), TP[6], { X: [288, 540, 792][i], Y: 1335, larg: 212, rz: [.04, 0, -.04][i] })); });
    etape('2', 'YOUR SOUND', 'jaune', m(7, 'Step'), m(7, 'SOUND') - .1, m(7, 'Mix') - .02);
    point(['MIX', '2', 'GENRES'], ['blanc', 'jaune', 'blanc'], [m(7, 'Mix'), m(7, 'two', 1), m(7, 'GENRES')], 820, 'lil-nas-x', m(7, 'Lil') - .05, TP[7]);
    point(['SOUND', 'FROM', 'OVERSEAS'], ['blanc', 'blanc', 'jaune'], [m(8, 'sound'), m(8, 'from'), m(8, 'OVERSEAS')], 900, 'pop-smoke', m(8, 'Pop') - .05, TP[8]);
    point(['UNIQUE', 'VOICE'], ['blanc', 'jaune'], [m(9, 'VOICE'), m(9, 'nobody')], 760, 'playboi-carti', m(9, 'Playboi') - .05, TP[9]);
    /* 3. La sortie */
    etape('3', 'RELEASE', 'jaune', m(10, 'step'), m(10, 'RELEASE'), m(10, 'Spamming') - .02);
    const spam = nom(g, ['OUT', 'NOW!'], ['blanc', 'blanc'], 480), non = titre(g, 'NOT A STRATEGY', 'rouge'); F.push(t => { spam(t, [m(10, 'out'), m(10, 'now')], 317, D, TP[10] - .2); non(t, m(10, 'not'), { Y: 402, larg: 660, D, t1: TP[10] - .2 }); });
    // Cinq téléphones, cinq morceaux : un seul prend.
    const COUL = [['#1f8bff', '#0e3f8f'], ['#ff5c8a', '#8e1f58'], ['#22b573', '#0d5a3a'], ['#ffb81c', '#d8571c'], ['#8a4dff', '#3a1a8e']], CO = [14, 31, 22, 4812, 9];
    const mini = COUL.map((_, i) => { const c = toile(360, 607), k = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      tx.peint = (n, l, or) => { const [a, b] = or ? COUL[3] : COUL[i]; const G = k.createLinearGradient(0, 0, 0, 607); G.addColorStop(0, a); G.addColorStop(1, b); k.fillStyle = G; k.fillRect(0, 0, 360, 607); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#fff'; k.font = '400 62px "Lilita One"'; k.fillText(l, 180, 128); for (let j = 0; j < 15; j++) { const e = 24 + 120 * Math.abs(Math.sin(j * 1.7 + i) * Math.sin(j * .6 + i * 2)); k.fillRect(38 + j * 19.5, 285 - e / 2, 11, e); } k.fillStyle = '#ff3b5c'; k.strokeStyle = '#fff'; k.lineWidth = 9; k.beginPath(); k.moveTo(180, 475); k.bezierCurveTo(85, 405, 130, 350, 180, 392); k.bezierCurveTo(230, 350, 275, 405, 180, 475); k.stroke(); k.fill(); k.fillStyle = '#fff'; k.font = '400 74px "Lilita One"'; k.fillText(Math.round(n).toLocaleString('en-US'), 180, 535); tx.needsUpdate = true; };
      const p = devant(calme(telephone(tx, { w: 3.6, h: 6.07 }))); p.peint = tx.peint; g.add(p); return p; });
    const f5 = nom(g, ['POST', '5', 'SNIPPETS'], ['blanc', 'jaune', 'blanc'], 880), ga = nom(g, ['RELEASE', 'THIS', 'ONE'], ['blanc', 'jaune', 'jaune'], 880), run = titre(g, 'RUN IT UP', 'jaune'), j3 = nom(g, ['3X', 'A', 'DAY'], ['jaune', 'blanc', 'blanc'], 540), j1 = nom(g, ['1X', 'A', 'DAY'], ['jaune', 'blanc', 'blanc'], 540), rep = titre(g, 'REPEAT', 'vert');
    const a5 = m(11, 'FIVE'), aG = m(13, 'most'), aR = m(13, 'RELEASE') - .4, a3 = m(14, 'THREE'), aO = m(14, 'once'), a1 = m(14, 'once', 1), aZ = m(14, 'repeat');
    F.push(t => { f5(t, [m(11, 'Post'), a5, m(11, 'snippets')], YT, D, TP[11] - .36); ga(t, [aR, aR + .14, aR + .28], YT, D, TP[13] - .15); run(t, m(14, 'run'), { Y: YT + 4, larg: 480, D, t1: a3 - .3 }); j3(t, [a3, a3 + .2, a3 + .34], YT, D, a1 - .2); j1(t, [a1, a1 + .15, a1 + .3], YT, D, aZ - .22); rep(t, aZ, { Y: YT + 4, larg: 390, D, t1: TP[14] - .2 });
      const A = t < TP[11] + .3, B = t >= TP[12] - .05 && t < TP[13], c = t >= TP[13] && t < TP[14]; mini.forEach((p, i) => { p.visible = false;
        if (A) { const s = a5 + i * .13, u = elan(inv(t, s - .06, s + .22)), f = doux(inv(t, TP[11] - .36, TP[11] - .12)); p.visible = u * (1 - f) > .35; if (p.visible) { p.peint(CO[i] % 40 * inv(t, s, s + 1.4), 'SONG ' + (i + 1)); surEcran(p, 240 + i * 150, 1310, D, 38 * u * (1 - f), { rz: .02 * Math.sin(t * 2 + i) }); } }
        if (B) { const u = elan(inv(t, TP[12] - .05 + i * .04, TP[12] + .22 + i * .04)), k = doux(inv(t, aG, aG + .45)), z = i === 3 ? 1 : 1 - .9 * k; p.visible = u * z > .35; if (p.visible) { p.peint(i === 3 ? 31 + 4781 * doux(inv(t, TP[12] + .2, aR + .3)) : CO[i], 'SONG ' + (i + 1)); surEcran(p, lerp(240 + i * 150, 540, i === 3 ? k : 0), i === 3 ? lerp(1310, 1375, k) : 1310, D - (i === 3 ? .4 : 0), 38 * u * (i === 3 ? lerp(1, 1.68, k) : z), { rz: .02 * Math.sin(t * 2 + i) }); } }
        if (c && i > 1) { const j = i - 2, s = [TP[13] - .2, a3, a3 + .22][[1, 0, 2].indexOf(j)], u = elan(inv(t, s - .05, s + .24)), f = j === 1 ? 0 : doux(inv(t, aO, aO + .3)); p.visible = u * (1 - f) > .35; if (p.visible) { p.peint(4812 + 2400 * Math.max(0, t - TP[13]) * (1 + j), 'SONG 4', true); surEcran(p, 540 + (j - 1) * 250, 1375, D, 64 * u * (1 - f), { rz: .02 * Math.sin(t * 2 + i) }); } } }); });
    /* Le passage Stalak : trois vraies prises, puis le montage */
    const ps = passageStalak(g, { tF: [m(12, 'Film') + .05, m(12, 'few'), m(12, 'takes')], CLAC, drop: CLAC + 3.5 * TEMPS, fin: TSF, eclats: 0, TX: [292, 540, 788], TY: [1370, 1360, 1370], kT: 66 }); devant(ps.grand); ps.tels.forEach(devant); const edi = nom(g, ['NO', 'TIME?'], ['blanc', 'rouge'], 640);
    F.push(t => { edi(t, [m(12, 'No'), m(12, 'time')], YT, D, TS + .05); ps(t, { X: 330, Y: 690, ppu: 96, D: 8.6 }); });
    /* 4. La preuve, puis l'appel */
    const pn = photo('lil-nas-x'), sem = affiche(g, '00', 'WEEKS AT #1'), otr = nom(g, ['OLD', 'TOWN', 'ROAD'], ['blanc', 'jaune', 'blanc'], 860), t19 = m(15, 'NINETEEN'), ok = nom(g, ['THIS', 'WORKS'], ['blanc', 'vert'], 640);
    F.push(t => { ok(t, [m(15, 'this'), m(15, 'works')], 300, D, m(15, 'Old') - .24); otr(t, [m(15, 'Old'), m(15, 'Town'), m(15, 'Road')], 300, D, TP[15] - .2); pn(t, m(15, 'started'), TP[15], { X: 320, Y: 1345, larg: 250, rz: .03 }); sem(t, Math.max(1, 19 * sortie(inv(t, t19 - .1, t19 + .7))), { X: 700, Y: 1290, larg: 300, D, t0: t19 - .05, tl: m(15, 'weeks'), sous: .7, lL: 1.38, bas: .8, fin: TP[15] - .14 }); });
    const f1 = nom(g, ['BLOW', 'UP', 'IN', '2027'], ['blanc', 'blanc', 'blanc', 'jaune'], 900), tc = m(16, 'comment'); F.push(t => f1(t, [m(16, 'blow'), m(16, 'up'), m(16, 'in'), m(16, '2027')], 300, D, tc - .16));
    // La fin de tous les reels (règle du 29/12) : « Comment SNIPPET and I'll send you the link ».
    const f2 = titre(g, 'COMMENT', 'blanc'), f3 = nom(g, ["I'LL", 'SEND', 'YOU', 'THE', 'LINK'], ['blanc', 'blanc', 'blanc', 'jaune', 'jaune'], 920); F.push(t => { f2(t, tc, { Y: 248, larg: 360, D, t1: FIN - .02 }); f3(t, [0, 1, 2, 3, 4].map(i => m(16, 'SNIPPET') + .22 + .1 * i), 1260, D, FIN - .02); });

    /* Les rappeurs cités, en 3D, sur le siège d'à côté (règle du 29/12) : [qui, arrivée, départ] */
    [['central-cee', m(3, 'Central') - .12, TP[3] - .05], ['lil-yachty', m(4, 'Lil') - .12, TP[4] - .05], ['mf-doom', m(5, 'MF') - .12, TP[6] - .1], ['lil-nas-x', m(7, 'Lil') - .12, TP[7] - .05, m(15, 'started') - .1, TP[15] - .1], ['pop-smoke', m(8, 'Pop') - .12, TP[8] - .05], ['playboi-carti', m(9, 'Playboi') - .12, TP[9] - .05]].forEach(([n, ...l], i) => {
      const r = calme(rappeur(o.font, n).root), q = r.userData.api; r.visible = false; g.add(r);
      F.push(t => { const k = l[2] && t > l[2] - .1 ? 2 : 0, a = l[k], b = l[k + 1], u = elan(inv(t, a - .1, a + .24)) * (1 - doux(inv(t, b - .14, b))); r.visible = t < b && u > .5; if (!r.visible) return;
        r.position.set(5.2, { 'mf-doom': .6, 'central-cee': .95 }[n] ?? 1.15, -.2); r.rotation.y = -.16; r.scale.setScalar(.86 * u); const h = Math.sin((t - a) * Math.PI / TEMPS); // il suit le beat, doucement
        const po = suite(t, [[-9, { right: [.42, .2, .1, 0, .5], left: [.42, .2, .1, 0, .5] }], [a + .12, { right: [.42, .2, .1, 0, .5], left: i % 2 ? [1.0, 1.0, .5, 0, 1.2, 1] : [2.0, .5, .75, 0, .3] }, .4], [Math.min(a + 1.5, b - .5), { right: [.42, .2, .1, 0, .5], left: [.42, .2, .1, 0, .5] }, .45]]);
        q.pose({ ...po, y: r.position.y, nod: .05 + .05 * h, tilt: .04 * Math.sin((t - a) * 1.6), turn: -.14, squash: .012 * h }); q.visage(['cool', 'rire', 'sur', 'rire', 'cool', 'cool'][i], .3, cligne(t + i)); q.sway(t, 1.2); });
    });

    /* ---------- son jeu : des gestes amples et lents, jamais de secousse ---------- */
    const DUO = ['montre', { right: [2.2, .7, .8, 0, .4, 1], nod: -.03, turn: .16, lean: 0 }], UN = ['unique', { tilt: .05 }], HAUT = ['montre', { nod: -.06 }], HAUTG = ['montreG', { nod: -.06 }], DEUX = { right: [1.95, .75, .8, 0, .2, 1], left: [1.95, .75, .8, 0, .2, 1], nod: -.04 }, NON = { right: [.55, 1.25, -.7, 0, .5], left: [.55, 1.25, -.7, 0, .5], turn: .16, nod: .06 }, TOI = ['accuse', { bend: .06, nod: -.02 }], MAIN = { right: [.8, .85, .9, 0, .6], left: [.95, .35, .4, 0, .5], nod: .04 };
    const JEU = [[-9, ['offre']], [m(1, 'blow'), ['ecarte'], .45], [m(1, 'STUP'), ['crie', { bend: .06, nod: -.06 }], .4], [m(1, 'people'), HAUT, .5], [tR, ['offre'], .45],
      [m(2, 'THREE'), UN, .4], [t3, ['accuse', { bend: .06, nod: -.02 }], .45], [m(3, 'Step'), UN, .4], [m(3, 'branding'), ['mainsO'], .4], [m(3, 'Central') - .2, DUO, .45], [m(4, 'Own'), ['serre', { bend: .05 }], .45], [m(4, 'Lil') - .2, DUO, .45], [m(5, 'Own'), ['mainsO'], .45], [m(5, 'MF') - .2, DUO, .45], [m(6, 'Just'), UN, .4], [tM, DUO, .5],
      [m(7, 'Step'), DEUX, .45], [m(7, 'Mix'), ['mainsF', { nod: .02 }], .45], [m(7, 'Lil') - .2, DUO, .45], [m(8, 'Bring'), ['mainsO'], .45], [m(8, 'Pop') - .2, DUO, .45], [m(9, 'Have'), ['levres'], .45], [m(9, 'Playboi') - .2, DUO, .45],
      [m(10, 'Lastly'), TOI, .45], [m(10, 'smart'), ['mainsO'], .4], [m(10, 'Spamming'), MAIN, .4], [m(10, 'not'), NON, .4], [m(11, 'Post'), ['large', { nod: -.04 }], .45], [m(12, 'No'), ['offre', { tilt: .14 }], .45], [m(12, 'Film'), HAUT, .45], [CLAC - .15, ['ecarte'], .4], [CLAC + .7, HAUT, .45],
      [m(13, 'The'), HAUTG, .45], [aR, TOI, .4], [m(14, 'Then'), MAIN, .4], [a3, ['large', { nod: -.04 }], .45], [aO, UN, .45], [aZ - .2, ['mainsF'], .4], [m(15, 'I'), ['offre'], .45], [m(15, 'started'), DUO, .45], [t19, ['crie', { bend: .06, nod: -.06 }], .45], [m(16, 'So'), MAIN, .45], [m(16, 'STUP'), ['large', { nod: -.04 }], .45], [tc, TOI, .45], [FIN - .5, ['offre'], .48]];
    const TETE = [[0, 'fier'], [m(1, 'STUP'), 'surpris'], [tR, 'fier'], [t3, 'malicieux'], [m(3, 'Step'), 'fier'], [m(10, 'not'), 'malicieux'], [m(11, 'Post'), 'fier'], [CLAC, 'rire'], [TSF, 'fier'], [t19, 'surpris'], [m(16, 'So'), 'fier']];
    const base0 = (t, X, ppu) => pt([0, 8.7, 0], ppu, 655 - .65 * ppu, { X, fov: 55, el: .015 });
    return t => ({ vide: true, m: { x: 0, z: 0, s: 1, sol: 0 }, vignette: .22, halo: .25,
      vue: cles(t, {}, [[0, base0(t, 540, 78)], [0, base0(t, 540, 80), TP[2] - .1, u => u], [TP[2] - .1, base0(t, 345, 69), 1], [TP[2] + .9, base0(t, 340, 71), TP[9] - TP[2] - 1.1, u => u], [TP[9] - .15, base0(t, 540, 78), 1], [TS - .15, base0(t, 745, 72), .5], [TSF - .1, base0(t, 540, 78), .5], [TSF + .5, base0(t, 540, 81), TP[14] - TSF - .8, u => u], [TP[14] - .2, base0(t, 345, 69), .9], [TP[15] - .15, base0(t, 540, 78), .9], [FIN - .55, base0(t, 540, 78), .55]]),
      regle: q => { const e = TETE.findLast(([a]) => t >= a)[1], p = suite(t, JEU); p.turn += .05 * Math.sin(t * .9); p.tilt += .03 * Math.sin(t * 1.3); p.bend += .012 * Math.sin(t * 2.1); applique(q, p); q.sway(t + 22, 1.4); mine(q, e, t); },
      avant: () => F.forEach(f => f(t)),
      dessus: () => { signature(t, m(12, 'stalak'), TSF, 300); if (t > tc - .1) bulle(t, tc, m(16, 'SNIPPET')); } });
  });

  // Le commentaire qui s'écrit tout seul.
  const bulle = (t, a, b) => { const u = elan(inv(t, a - .06, a + .24)), s = 'SNIPPET'.slice(0, Math.ceil(7 * inv(t, b - .12, b + .5))); if (u <= 0) return; x.save(); x.translate(540, 360); x.scale(.7 * u, .7 * u); x.fillStyle = C.encre; x.beginPath(); x.roundRect(-392, -100, 784, 214, 60); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-384, -108, 768, 206, 54); x.fill(); x.lineWidth = 12; x.strokeStyle = C.encre; x.stroke();
    x.fillStyle = C.bleu; x.beginPath(); x.arc(-280, -5, 62, 0, TAU); x.fill(); x.lineWidth = 8; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-280, -22, 21, 0, TAU); x.fill(); x.beginPath(); x.arc(-280, 38, 36, Math.PI, 0); x.fill(); x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = '700 34px "DM Sans"'; x.fillStyle = '#7c8696'; x.fillText('you', -190, -56); x.font = '400 104px "Lilita One"'; x.fillStyle = C.encre; x.fillText(s, -192, 26); if (Math.sin(t * 9) > 0 || s.length < 7) x.fillRect(-184 + x.measureText(s).width, -22, 8, 92); x.restore(); };
  // Où on en est : trois ronds en haut ; le troisième garde son « ? » jusqu'à la dernière étape.
  const NOMS = ['BRANDING', 'YOUR SOUND', 'RELEASE'], DE = [m(3, 'Get'), m(7, 'Mix'), m(10, 'Spamming')], OU = [0, TP[6], TP[9]];
  const reperes = t => { const a = inv(t, DE[0], DE[0] + .3) * (1 - inv(t, TP[14] - .3, TP[14])) * (1 - inv(t, TS - .2, TS) * (1 - inv(t, TSF, TSF + .25))); const a2 = a * DE.reduce((v, d, i) => v * (1 - inv(t, OU[i] - .1, OU[i] + .05) * (1 - inv(t, d, d + .2))), 1); if (a2 <= 0) return; const k = DE.filter(d => t >= d).length - 1; x.save(); x.globalAlpha = a2; x.translate(540, 246); x.scale(.76, .76); x.translate(-540, -204); x.font = '400 40px "Lilita One"'; const L = NOMS.map((n, i) => i === k ? x.measureText(n).width + 116 : 68), tot = L.reduce((p, c) => p + c, 0) + 28; let X = 540 - tot / 2; L.forEach((l, i) => { x.fillStyle = C.encre; x.beginPath(); x.roundRect(X - 6, 164, l + 12, 80, 40); x.fill(); x.fillStyle = i === k ? C.bleu : i < k ? C.vert : i === 2 ? C.jaune : '#dcebfd'; x.beginPath(); x.roundRect(X, 170, l, 68, 34); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = i === k ? '#fff' : C.encre; x.fillText(i === 2 && k < 2 ? '?' : String(i + 1), X + 34, 206); if (i === k) { x.textAlign = 'left'; x.fillText(NOMS[i], X + 76, 206); } X += l + 14; }); x.restore(); };
  const SOUS = sousTitres(DECOUPE, FORTS, { XS: 540, YS: 1050, LS: 725 });
  const image = (t, { nu = false } = {}) => o.image(t, { nu, dessus: t => { reperes(t); source('free to start', 1148, inv(t, CLAC + .1, CLAC + .25) * (1 - inv(t, TSF - .15, TSF))); x.save(); x.shadowColor = 'rgba(8,14,34,.95)'; x.shadowBlur = 30; SOUS(t); SOUS(t); x.restore(); } });
  return { image, attend: tr.attend, sc, px: o.px, duree: FIN, plans: o.plans, mots, lignes: SOUS.lignes };
}
const DECOUPE = {
  1: 'How to blow up|so STUPIDLY fast|that people call you|an industry plant,|as an|independent rapper.', 2: 'THREE steps,|and the last one\'s|the most important.',
  3: 'Step one, branding.|Get a signature OUTFIT,|like Central Cee|with the Nike Techs.', 4: 'Own a COLOR,|like Lil Yachty|with the red.', 5: 'Own an ITEM,|like MF DOOM|with the mask.', 6: 'Just ONE is enough,|but the more you have,|the better.',
  7: 'Step two, your SOUND.|Mix two GENRES,|like Lil Nas X|with country and trap.', 8: 'Bring a sound|from OVERSEAS,|like Pop Smoke|with UK drill.', 9: 'Have a VOICE|nobody else has,|like Playboi Carti|with the baby voice.',
  10: 'Lastly, step three,|a smart RELEASE strategy.|Spamming “out now”|is not a strategy.', 11: 'Post FIVE songs|as snippets,|on trial reels.', 12: 'No time to edit|five videos?|Film a few takes,|stalak dot app|cuts them|on the beat.', 13: 'The song with|the most engagement,|that\'s the one|you RELEASE.',
  14: 'Then you run it up,|THREE times a day.|Once it\'s out,|once a day.|And you repeat.', 15: 'I know this works,|because “Old Town Road”|started as a snippet too.|NINETEEN weeks|at number one.', 16: 'So if you want|to blow up|STUPIDLY fast in 2027,|comment “SNIPPET”,|and I\'ll send you|the LINK.' };
const FORTS = ['STUPIDLY', 'industry', 'plant,', 'independent', 'rapper.', 'THREE', 'important.', 'branding.', 'OUTFIT,', 'Central', 'Cee', 'COLOR,', 'Yachty', 'ITEM,', 'DOOM', 'ONE', 'better.', 'SOUND.', 'GENRES,', 'Nas', 'OVERSEAS,', 'Smoke', 'VOICE', 'Carti', 'RELEASE', 'not', 'FIVE', 'stalak.app', 'beat.', 'RELEASE.', 'once', 'repeat.', 'NINETEEN', '“SNIPPET”,', 'LINK.'];
