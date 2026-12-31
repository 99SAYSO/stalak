// « Two rappers. Same song. Rapper A posts his cover art again and prays harder. » : le petit frère de « 97 views » (film-2.js), même problème, même recette chez B.
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HA, HB } from './duel.js';
import { BOUGIES } from './veillee.js';
import MOTS from './mots-14.json';
const SOUS = 'Two *rappers.|Same *song.|Rapper *A|posts his *cover art|*again|and prays *harder.|Rapper *B|films *three takes|on his *phone,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix|for a brand *new edit|of the *same song,|and *posts again|*tomorrow.|Comment *“SNIPPET”|to get the *website.';
// une courbe par points : [[heure, valeur]…], adoucie entre deux points
const courbe = (t, P) => { const i = P.findIndex(p => t < p[0]); return i < 0 ? P.at(-1)[1] : !i ? P[0][1] : lerp(P[i - 1][1], P[i][1], doux(inv(t, P[i - 1][0], P[i][0]))); };
// la caméra de A : à hauteur de ses yeux, puis de plus en plus haut au-dessus de lui à mesure qu'il fond
const cadre = u => { const a = lerp(.13, .5, u); return { vise: [.3, lerp(5.35, 1.0, u), lerp(0, .4, u)], hv: lerp(11.15, 9.4, u), n: [.05 * Math.cos(a), Math.sin(a), .9987 * Math.cos(a)] }; };
const G = '#c4c8cf', SUPPLIE = { oeil: { haut: .12, pente: -.34, px: 0, py: .42, paupiere: G }, bouche: 'triste' }, OUPS = { oeil: { haut: 0, px: 0, py: -.3, rp: .3, paupiere: G }, bouche: 'o' }, DEPITE = { oeil: { haut: .26, pente: -.3, px: 0, py: .05, paupiere: G }, bouche: 'triste' };

export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 41, SOUS, veillee: true, histoire: k => {
  const { w, eclat, FIN } = k, c = tempsCommuns(w);
  const Q = { song: w('song', 1), encore: w('again', 1), et: w('and', 1), prie: w('prays'), fort: w('harder'), poste: w('posts', 2), demain: w('tomorrow') };
  const T = { ...c, prises: [w('three') - .06, w('three') + .12, w('takes') + .02], tombe: w('drops'), fin: Q.poste - .06 }, SORT = Q.et - .07, RET = FIN - .5;          // SORT : la caméra ressort de l'écran de A ; RET : tout revient au début, pour la boucle
  const retour = t => doux(inv(t, RET, RET + .4)), bat = t => Math.exp(-(t % TEMPS) * 9), allume = BOUGIES.map((_, i) => i < 3 ? Q.prie + .02 + (i - 1) * .11 : Q.fort + .02 + (i - 3) * .052);
  return { T, mesure: 1, zoomA: [[T.A + .02, SORT, .62, .5]],
    objet: { quoi: 'morceau', t0: Q.song - .06, cle: t => String(Math.floor(t * 30)), peint: (x, L, h, t, b) => k.peintMorceau(x, L, h, t, b ? C.bleu : '#6b7079') },
    // son écran : le post d'hier, bloqué à 97, puis la même pochette qui retombe dessus, et qui reste à 41
    ecranA(x, t) {
      k.fondA(x, t); const u = inv(t, Q.encore - .3, Q.encore), choc = t - Q.encore, e = choc > 0 ? Math.exp(-choc * 9) : 0, pose = sortie(inv(t, Q.encore, Q.encore + .16));
      x.save(); x.translate(540, 532 - 30 * pose); x.rotate(-.055 * pose); x.scale(1 - .03 * pose, 1 - .03 * pose); x.translate(-540, -532); k.post(x, t, -9, { vues: '97 views', sous: '1 day ago    0 comments', cadreVues: surgit(t, T.A + .56, .2) * (choc > 0 ? 0 : 1) }); if (pose) { x.fillStyle = `rgba(6,8,14,${.42 * pose})`; x.beginPath(); x.roundRect(132, 206, 816, 652, 44); x.fill(); } x.restore();
      if (u <= 0) return; const n = Math.round(41 * sortie(inv(t, Q.encore + .06, Q.encore + .4)));
      x.save(); x.translate(540, 552 - 1180 * (1 - u * u)); x.rotate(.16 * (1 - u) + .02 * pose); x.scale(1 + .05 * e, 1 - .06 * e); x.translate(-540, -532); k.post(x, t, -9, { vues: `${n} views`, sous: 'just now    0 comments', aime: '1', cadreVues: surgit(t, Q.encore + .4, .18) }); x.restore();
    },
    // dans sa chambre : une bougie et 97 vues ; il poste encore, tombe à 41, allume tout ce qu'il a, et fond pendant que B travaille
    vieA(t) {
      const r = retour(t), z = 1 - r, prie = t < T.A ? 1 - doux(inv(t, Q.song - .3, Q.song - .06)) : doux(inv(t, SORT + .14, Q.prie + .06)), serre = t > Q.prie - .04 && t < T.B + .36, coup = t > Q.fort ? Math.exp(-(t - Q.fort) * 3.2) : 0;
      return { prie, regard: (t < T.A ? 0 : lerp(.44, .1, doux(inv(t, T.B + .1, T.B + 1.3)))) * z, cadre: cadre(z * doux(inv(t, T.B + .3, 12.4))), cligne: serre ? 1 : undefined,
        mine: t < T.A || r > .5 ? SUPPLIE : t < T.B + .36 ? SUPPLIE : t < T.B + 1.15 ? OUPS : t < 9.4 ? SUPPLIE : DEPITE,
        veille: { chiffre: courbe(t, [[SORT + .2, 0], [SORT + .56, 1]]) * z, coup: 1 + .035 * bat(t) * (t < T.A ? 1 : .4) + .16 * (t > SORT + .4 ? Math.exp(-(t - SORT - .4) * 7) : 0), vies: BOUGIES.map((_, i) => i ? surgit(t, allume[i], .26) * z : 1), force: 1 + (.28 * inv(t, Q.fort, Q.fort + .3) + .55 * coup) * z + .05 * bat(t), cire: 1 - .45 * doux(inv(t, T.B, 14.4)) * z, nuit: .2 + .8 * doux(inv(t, Q.prie, Q.fort + .3)) * z,
          fonte: courbe(t, [[T.B - .25, 0], [8.3, .32], [10.6, .6], [12.3, .79], [13.2, .8], [13.95, .945], [14.5, 1]]) * (r > 0 ? 1 - doux(inv(t, RET, RET + .36)) : 1) } };
    },
    surA(x, t) {
      eclat(x, t, SORT + .42, 285, 735, 180, 120, { coul: '#ff6b74', n: 14, d: .34 });
      // les étincelles des bougies, qui montent doucement
      const f = inv(t, Q.fort, Q.fort + .8) * (1 - inv(t, RET, RET + .2)); if (f > 0) for (let i = 0; i < 18; i++) { const u = (t * (.1 + .1 * hasard(i + 3)) + hasard(i)) % 1, X = (i % 2 ? 690 + 350 * hasard(i + 20) : 40 + 350 * hasard(i + 20)) + 26 * Math.sin(t * 1.3 + i * 2), Y = 600 - 620 * u, r = 2.6 + 2.6 * hasard(i + 40), a = f * Math.min(1, u * 6) * (1 - u) * (.6 + .4 * Math.sin(t * 5 + i * 3)); k.halo(x, X, Y, r * 4.5, '255,140,50', .5 * a); x.fillStyle = `rgba(255,214,130,${a})`; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
    },
    apres(x, t) { k.fondB(x, t); k.semaine(x, t, T.fin - .05, i => i === 0 ? Q.poste + .12 : i === 1 ? Q.demain + .02 : Q.demain + .2 + (i - 2) * .075, 'SAME SONG, ALL WEEK'); } };
} });
