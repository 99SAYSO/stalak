// « Two rappers. Both spent six months making a song. »
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HB } from './duel.js';
import MOTS from './mots-5.json';
const SOUS = "Two *rappers.|Both spent *six|*months|making a *song.|Rapper *A|promotes *it|for six *minutes.|Rapper *B|films *three takes,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix|every *morning.|A month *later,|*nobody remembers|A's *song.|B is *still|promoting *his.|Comment *“SNIPPET”|to get the *website.";
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 40, SOUS, histoire: k => {
  const { w, texte, etiquette, cadre, bulle, feuille, pochette, noirA, DM } = k, c = tempsCommuns(w), MOIS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
  const T = { ...c, prises: [w('three') - .06, w('three') + .12, w('takes') + .02], tombe: w('drops'), fin: w('every', 2) + .05 }, Q = { six: w('six', 1), mois: w('months'), song: w('song', 1), promo: w('promotes'), min: w('minutes'), matin: w('morning'), mois2: w('month'), tard: w('later'), nul: w('nobody'), song2: w('song', 2), encore: w('still'), sien: w('promoting'), its: w('his', 2) };
  return { T, retourA: [Q.mois2 - .02, w('is') - .12],
    objet(x, t, b, alpha) { const n = clamp(Math.floor((t - Q.six) / ((Q.song - Q.six) / 6)), 0, 5); x.save(); x.globalAlpha *= alpha; const flip = t > Q.six && t < Q.song + .1 ? .06 * Math.sin(t * 40) : 0; feuille(x, 'MONTH ' + (n + 1), MOIS[n], b ? 270 : 290, b ? 370 : 760, 250, { ech: surgit(t, w('spent') - .1, .24), rot: -.06 + flip, coul: b ? C.bleu : '#6b7079' }); x.restore(); },
    ecranA(x, t) {
      noirA(x);
      if (t < Q.mois2 - .1) {                                          // six mois de travail, six minutes de promo : le chrono file et s'arrête
        const e = surgit(t, T.A + .5, .28), s = Math.round(360 * inv(t, Q.promo + .1, Q.min + .04)), fini = t > Q.min + .04, z = fini ? 1 + .12 * Math.exp(-(t - Q.min) * 9) : 1; pochette(x, 540, 350, 270, { ech: Math.max(.01, e), gris: inv(t, Q.min + .15, Q.min + .5) }); texte(x, 'TIME SPENT ON PROMO', 540, 560, 52, { ...DM, gras: 800, coul: '#9aa1ad', alpha: e });
        texte(x, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 540, 700, 250, { coul: fini ? C.rouge : '#fff', trait: 0, ech: z, alpha: e }); if (fini) etiquette(x, 'DONE.', 800, 862, 90, C.rouge, { ech: claque(t, Q.min + .3), rot: -.08, coul: '#fff' }); return;
      }
      k.post(x, t, Q.mois2 - .1, { vues: '0 plays', sous: '30 days ago    0 comments', gris: inv(t, Q.tard, Q.nul + .3) }); bulle(x, 'who?', 270, 300, 62, { ech: surgit(t, Q.nul + .1, .2), queue: [70, 90] }); bulle(x, 'what song?', 780, 470, 62, { ech: surgit(t, Q.song2 - .12, .2), queue: [-80, 90] });
    },
    apres(x, t) {
      k.fondB(x, t); if (t < Q.mois2 - .05) return k.semaine(x, t, T.fin - .05, i => i === 0 ? T.fin + .05 : Q.matin + (i - 1) * .06, 'NEW EDIT EVERY MORNING');
      const n = clamp(7 + Math.floor((t - Q.mois2) / (Q.its - Q.mois2) * 23), 7, 30); texte(x, `DAY ${n}`, 540, 40, 76, { coul: C.jaune, ech: 1 + (n === 30 ? .1 * Math.exp(-(t - Q.its) * 8) : 0) }); k.grille(x, t, 30, 10, 92, 68, 134, i => i < 7 ? 0 : Q.mois2 + (Q.its - Q.mois2) * (i - 7) / 23); if (t > Q.encore - .1) etiquette(x, 'STILL POSTING', 540, 270, 92, C.vert, { ech: claque(t, Q.sien + .04), rot: -.05 });
    } };
} });
