// « Two rappers. Same hundred dollars. »
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HB } from './duel.js';
import MOTS from './mots-4.json';
const SOUS = 'Two *rappers.|Same *hundred|*dollars.|Rapper *A|pays a *promo page.|Ten *thousand|people *swipe.|Rapper *B|keeps his *hundred.|He films|three *takes,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix|and posts *three edits.|The one people *watch|to the *end|gets the *hundred.|Comment *“SNIPPET”|to get the *website.';
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 42, SOUS, histoire: k => {
  const { w, texte, etiquette, cadre, coche, telephone, jour, doigt, billet, pochette, noirA, DM, ch, neige } = k, c = tempsCommuns(w);
  const T = { ...c, prises: [w('three') - .06, w('three') + .12, w('takes') + .02], tombe: w('drops'), fin: w('posts') + .1 }, Q = { mots: w('hundred', 1), paye: w('pays'), promo: w('promo'), dix: w('Ten'), swipe: w('swipe'), garde: w('keeps'), cent: w('hundred', 2), trois: w('three', 2), regarde: w('watch'), bout: w('end'), gagne: w('gets'), prix: w('hundred', 3) };
  return { T, ecran: w('He') - .02,
    objet: (x, t, b, alpha) => billet(x, b ? 280 : 300, b ? 400 : 800, 330, { ech: surgit(t, Q.mots - .05, .24), rot: b ? -.1 : .08, alpha }),
    ecranA(x, t) {
      noirA(x);
      if (t < Q.dix - .06) {                                           // la page de promo, et le billet qui part
        const e = surgit(t, T.A + .5, .26), u = doux(inv(t, Q.promo - .22, Q.promo + .16)), paye = t > Q.promo + .14; x.save(); x.translate(540, 350); x.scale(Math.max(.01, e), Math.max(.01, e)); x.fillStyle = '#6a35c9'; x.beginPath(); x.arc(0, 0, 118, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.stroke(); texte(x, 'PROMO', 0, 4, 66, { trait: 0 }); x.restore();
        texte(x, 'promo page', 540, 530, 70, { ...DM, gras: 800, alpha: e }); texte(x, '1.2M followers', 540, 602, 48, { ...DM, gras: 500, coul: '#9aa1ad', alpha: e });
        cadre(x, 200, 680, 680, 150, 40, paye ? '#2c9d57' : '#3b8bff', 0); texte(x, paye ? 'PAID' : 'Post my song', 540, 757, 68, { ...DM, gras: 800, ech: paye ? claque(t, Q.promo + .2) : 1 }); billet(x, lerp(860, 540, u), lerp(1010, 755, u), 330, { ech: lerp(1, .2, u ** 3), rot: lerp(.25, 0, u), alpha: u >= 1 ? 0 : 1 }); return;
      }
      const t0 = Q.dix - .02, pas = .2, n = (t - t0) / pas, i = Math.floor(n), arret = t > Q.swipe + .42;       // le doigt balaie, la chanson s'en va
      for (const d of [1, 0]) { const q = arret ? 0 : entree(clamp((n - i) * 1.25 - .25)), Y = d ? lerp(1180, 440, q) : lerp(440, -260, q); if (arret && d) continue; pochette(x, 540, Y, 400, { rot: d ? 0 : -.12 * q, gris: arret ? inv(t, Q.swipe + .42, Q.swipe + .6) : 0 }); }
      const m = Math.round(10000 * sortie(inv(t, t0, w('people', 1) + .1))); x.fillStyle = 'rgba(12,14,20,.92)'; x.fillRect(0, 700, W, 255); texte(x, m.toLocaleString('en-US') + ' people', 540, 770, 92, { ...DM, gras: 800 }); texte(x, '0 comments', 540, 868, 50, { ...DM, gras: 500, coul: '#9aa1ad' });
      if (!arret) doigt(x, 800, lerp(540, 340, clamp((n - i) * 1.25 - .25)), 1.1); if (t > Q.swipe - .1) etiquette(x, 'SWIPED', 540, 440, 130, C.rouge, { ech: claque(t, Q.swipe + .06), rot: -.1, coul: '#fff' });
    },
    avant(x, t) { k.fondB(x, t); const s = surgit(t, Q.garde - .16, .26); billet(x, 540, 262, 560, { ech: s * (1 + .03 * Math.sin(t * 7)), rot: -.05 }); etiquette(x, 'STILL HIS', 760, 90, 62, C.jaune, { ech: claque(t, Q.cent + .06), rot: .08 }); },
    apres(x, t) {                                                      // trois montages : celui que les gens regardent jusqu'au bout gagne le billet
      k.fondB(x, t); const xs = [262, 540, 818], part = [.24, 1, .4], g = t > Q.bout; [0, 2, 1].forEach(i => { const e = surgit(t, T.fin - .02 + .13 * i, .22), v = i === 1 ? 1 + .1 * surgit(t, Q.bout, .22) : 1, f = i === 1 ? k.neuf(t) : jour(i ? 3 : 0, t); telephone(x, f, xs[i], 212, 214, 366, { ech: e * v, trait: 9, voile: g && i !== 1 ? .5 : 0 }); if (i !== 1 || !g) etiquette(x, `EDIT ${i + 1}`, xs[i], 44, 34, C.jaune, { rot: 0, ech: e }); const u = inv(t, Q.regarde - .1, Q.bout + .06) , b = surgit(t, Q.regarde - .22, .2); if (b > 0) { cadre(x, xs[i] - 107, 430, 214, 34, 17, 'rgba(10,13,20,.7)', 6, 0); x.fillStyle = !g ? C.jaune : i === 1 ? C.vert : C.rouge; x.beginPath(); x.roundRect(xs[i] - 103, 434, Math.max(26, 206 * Math.min(u, part[i])), 26, 13); x.fill(); } });
      if (g) etiquette(x, '100% WATCHED', 540, 398, 44, C.vert, { ech: claque(t, Q.bout + .1), rot: -.03 }); const p = inv(t, Q.gagne - .08, Q.prix + .02); if (p > 0) billet(x, 540, lerp(-140, 292, sortie(p)), 290, { rot: lerp(.5, -.1, p) });
    } };
} });
