// « Two rappers. Both spent six months making a song. »
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HA, HB } from './duel.js';
import MOTS from './mots-5.json';
const SOUS = "Two *rappers.|Both spent *six|*months|making a *song.|Rapper *A|promotes *it|for six *minutes.|Rapper *B|films *three takes,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix|every *morning.|A month *later,|*nobody remembers|A's *song.|B is *still|promoting *his.|Comment *“SNIPPET”|to get the *website.";
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 40, SOUS, histoire: k => {
  const { w, texte, etiquette, cadre, bulle, pochette, fondA, carteA, eclat, halo, DM } = k, c = tempsCommuns(w), MOIS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
  const T = { ...c, prises: [w('three') - .06, w('three') + .12, w('takes') + .02], tombe: w('drops'), fin: w('every', 2) + .05 }, Q = { six: w('six', 1), mois: w('months'), song: w('song', 1), promo: w('promotes'), min: w('minutes'), matin: w('morning'), mois2: w('month'), tard: w('later'), nul: w('nobody'), song2: w('song', 2), encore: w('still'), sien: w('promoting'), its: w('his', 2) };
  const mois = t => clamp(Math.floor((t - Q.six) / ((Q.song - Q.six) / 6)), 0, 5);
  return { T, retourA: [Q.mois2 - .02, w('is') - .12],
    objet: { quoi: 'feuille', t0: w('spent') - .1, cle: t => 'm' + mois(t), peint: (x, L, h, t, b) => k.peintFeuille(x, L, h, { haut: 'MONTH ' + (mois(t) + 1), gros: MOIS[mois(t)], coul: b ? C.bleu : '#6b7079' }) },
    ecranA(x, t) {
      fondA(x, t);
      if (t < Q.mois2 - .1) {                                          // six mois de travail, six minutes de promo : le disque tourne, le chrono file et s'arrête
        const e = Math.max(.01, surgit(t, T.A + .5, .28)), v = clamp(e), u = inv(t, Q.promo + .1, Q.min + .04), s = Math.round(360 * u), fini = t > Q.min + .04, z = fini ? 1 + .12 * Math.exp(-(t - Q.min) * 9) : 1, R = 222, Y = 440; halo(x, 540, Y, 460, fini ? '255,80,90' : '160,110,255', .38 * v);
        x.save(); x.translate(540, Y); x.scale(e, e); x.fillStyle = C.encre; x.beginPath(); x.arc(0, 0, R + 12, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, R - 26, 0, TAU); x.clip(); x.rotate((Math.min(t, Q.min + .04) - Q.min - .04) * 2.2); pochette(x, 0, 0, 2 * R, { gris: inv(t, Q.min + .1, Q.min + .4), contour: 0, coin: 0 }); x.restore(); x.fillStyle = 'rgba(8,10,18,.6)'; x.beginPath(); x.arc(0, 0, R - 26, 0, TAU); x.fill(); x.lineCap = 'round'; x.lineWidth = 24; x.strokeStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.arc(0, 0, R - 8, 0, TAU); x.stroke(); if (u > 0) { x.strokeStyle = fini ? C.rouge : C.jaune; x.beginPath(); x.arc(0, 0, R - 8, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(.001, u)); x.stroke(); } x.restore();
        texte(x, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 540, Y + 6, 184, { coul: fini ? C.rouge : '#fff', trait: .06, ech: z * e }); texte(x, 'TIME SPENT ON PROMO', 540, 736, 60, { ...DM, gras: 800, coul: '#cfd5e0', alpha: v }); if (fini) { eclat(x, t, Q.min + .3, 772, 616, 170, 80, { coul: C.rouge, garde: (c, s) => s < .3 && c > -.3 }); etiquette(x, 'DONE.', 772, 616, 90, C.rouge, { ech: claque(t, Q.min + .3), rot: -.08, coul: '#fff' }); } return;
      }
      k.post(x, t, Q.mois2 - .1, { vues: '0 plays', sous: '30 days ago    0 comments', gris: inv(t, Q.tard, Q.nul + .3) }); bulle(x, 'who?', 262, 306, 66, { ech: surgit(t, Q.nul + .1, .2), queue: [70, 92] }); bulle(x, 'what song?', 762, 318, 56, { ech: surgit(t, Q.song2 - .12, .2), queue: [-84, 86] });
    },
    apres(x, t) {
      k.fondB(x, t); if (t < Q.mois2 - .05) return k.semaine(x, t, T.fin - .05, i => i === 0 ? T.fin + .05 : Q.matin + (i - 1) * .06, 'NEW EDIT EVERY MORNING');
      const n = clamp(7 + Math.floor((t - Q.mois2) / (Q.its - Q.mois2) * 23), 7, 30); texte(x, `DAY ${n}`, 540, 48, 88, { coul: C.jaune, ech: 1 + (n === 30 ? .1 * Math.exp(-(t - Q.its) * 8) : 0) }); k.grille(x, t, 30, 10, 106, 70, 156, i => i < 7 ? 0 : Q.mois2 + (Q.its - Q.mois2) * (i - 7) / 23); if (t > Q.encore - .1) { eclat(x, t, Q.sien + .04, 540, 326, 380, 90, { coul: C.vert, n: 16 }); etiquette(x, 'STILL POSTING', 540, 326, 102, C.vert, { ech: claque(t, Q.sien + .04), rot: -.05 }); }
    } };
} });
