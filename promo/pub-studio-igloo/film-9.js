// « Two rappers. Same Saturday. » : 81 jours
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HA, HB } from './duel.js';
import MOTS from './mots-9.json';
const SOUS = 'Two *rappers.|Same *Saturday.|Rapper *A|films one *perfect|*video.|Posted *Sunday.|*Forgotten Monday.|Rapper *B|films *three takes,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix.|One new *edit|every *three days.|*Twenty-seven|*edits.|That one *Saturday|just gave *him|*eighty-one days.|Comment *“SNIPPET”|to get the *website.';
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 43, SOUS, histoire: k => {
  const { w, texte, etiquette, cadre, fondA, carteA, DM, ch, jour, telephone, eclat, halo } = k, c = tempsCommuns(w);
  const T = { ...c, prises: [w('three', 1) - .06, w('three', 1) + .12, w('takes') + .02], tombe: w('drops'), fin: w('One', 2) - .02 }, Q = { sam: w('Saturday', 1), films: w('films', 1), une: w('one', 1), parf: w('perfect'), video: w('video'), poste: w('Posted'), dim: w('Sunday'), oubli: w('Forgotten'), lundi: w('Monday'), edit: w('edit'), tous: w('every', 2), trois: w('three', 2), jours: w('days', 1), v7: w('Twenty-seven'), edits: w('edits'), cette: w('That'), sam2: w('Saturday', 2), gave: w('gave'), q81: w('eighty-one'), j81: w('days', 2) };
  let vue = null;                                                      // la vidéo parfaite de A : lui, dans sa chambre
  return { T,
    objet: { quoi: 'feuille', t0: Q.sam - .08, peint: (x, L, h, t, b) => k.peintFeuille(x, L, h, { haut: 'THIS WEEK', gros: 'SAT', coul: b ? C.bleu : '#6b7079' }) },
    ecranA(x, t) {
      fondA(x, t); if (!vue) { vue = document.createElement('canvas'); vue.width = W; vue.height = HA; ch.rend(0, .4, { zoom: 0 }, vue.getContext('2d')); } const e = Math.max(.01, surgit(t, T.A + .5, .26)), poste = inv(t, Q.poste - .1, Q.poste + .12), oubli = inv(t, Q.oubli - .05, Q.lundi + .2), L = 720, l = 452, Y = 440;
      halo(x, 540, Y, 520, '200,215,255', .3 * (1 - oubli) * clamp(e)); x.save(); x.translate(540, Y); x.scale(e, e); x.fillStyle = C.encre; x.beginPath(); x.roundRect(-L / 2 - 10, -l / 2 - 10, L + 20, l + 32, 34); x.fill(); x.beginPath(); x.roundRect(-L / 2, -l / 2, L, l, 26); x.save(); x.clip(); x.filter = `brightness(${1.08 - .68 * oubli})`; x.drawImage(vue, 130, 40, 830, 521, -L / 2, -l / 2, L, l); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
      if (poste < 1) { x.globalAlpha = 1 - poste; x.strokeStyle = '#fff'; x.lineWidth = 8; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(a * 316, b * 132); x.lineTo(a * 316, b * 184); x.lineTo(a * 256, b * 184); x.stroke(); } if (Math.sin(t * 9) > -.3) { x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(-276, -148, 15, 0, TAU); x.fill(); } texte(x, 'REC', -214, -146, 44, { ...DM, gras: 800 }); } x.restore();
      if (t < Q.poste) { eclat(x, t, Q.parf + .1, 540, 700, 280, 84); etiquette(x, 'PERFECT', 540, 700, 112, C.jaune, { ech: claque(t, Q.parf + .1), rot: -.05 }); }
      else { const v = Math.round(97 * sortie(inv(t, Q.poste, Q.dim + .3))); texte(x, `${v} views`, 188, 738, 88, { ...DM, gras: 800, aligne: 'left', alpha: poste }); texte(x, oubli > .3 ? '0 new views today' : 'posted just now', 188, 820, 45, { ...DM, gras: 500, aligne: 'left', coul: '#a5adbb', alpha: poste }); etiquette(x, oubli > .3 ? 'MONDAY' : 'SUNDAY', 764, 752, 78, oubli > .3 ? '#8b93a3' : C.jaune, { ech: claque(t, oubli > .3 ? Q.lundi + .04 : Q.dim + .04), rot: -.04 }); if (t > Q.oubli - .1) { eclat(x, t, Q.oubli + .12, 540, 440, 360, 110, { coul: C.rouge }); etiquette(x, 'FORGOTTEN', 540, 440, 120, C.rouge, { ech: claque(t, Q.oubli + .12), rot: -.07, coul: '#fff' }); } }
    },
    apres(x, t) {
      k.fondB(x, t);
      if (t < Q.v7 - .08) {                                            // une vidéo, trois jours, une vidéo, trois jours…
        texte(x, '1 NEW EDIT EVERY 3 DAYS', 540, 58, 68, { coul: C.glace, alpha: inv(t, T.fin, T.fin + .2) }); for (let i = 0; i < 9; i++) { const X = 150 + (i + .5) * 86.7, e = surgit(t, T.fin + .02 + i * .02, .2), Y = 492; if (e <= 0) continue; x.save(); x.translate(X, Y); x.scale(e, e); cadre(x, -37, -50, 74, 100, 15, i % 3 ? '#fff' : C.jaune, 6, 8); texte(x, String(i + 1), 0, 2, 52, { coul: C.encre, trait: 0 }); x.restore(); }
        [T.fin + .04, Q.trois - .04, Q.jours + .04].forEach((t0, i) => telephone(x, i ? jour([0, 0, 3][i], t) : k.neuf(t), 150 + (i * 3 + 1.5) * 86.7, 262, 180, 306, { ech: surgit(t, t0, .22), trait: 9 })); return;
      }
      const fin = t > Q.cette - .05, n = Math.round(81 * inv(t, Q.sam2 - .05, Q.q81 + .1)), m = Math.min(27, Math.floor(27 * inv(t, Q.v7 - .05, Q.edits + .1))), gros = n === 81 ? claque(t, Q.q81 + .24) : 1;
      k.grille(x, t, 27, 9, fin ? 138 : 120, 78, 146, i => Q.v7 - .05 + (Q.edits + .1 - Q.v7) * i / 27, fin ? (X, Y, i) => { for (let d = 0; d < 3; d++) { x.fillStyle = i * 3 + d < n ? C.jaune : 'rgba(255,255,255,.3)'; x.strokeStyle = C.encre; x.lineWidth = 3; x.beginPath(); x.arc(X - 25 + d * 25, Y + 121, 9, 0, TAU); x.fill(); x.stroke(); } } : undefined, fin ? 46 : 18);
      if (!fin) texte(x, `${Math.max(1, m)} EDIT${m > 1 ? 'S' : ''}`, 540, 62, 104, { coul: C.jaune }); else if (n) { eclat(x, t, Q.q81 + .24, 540, 68, 262, 74, { n: 16 }); texte(x, `${n} DAY${n > 1 ? 'S' : ''}`, 540, 68, 124, { coul: C.jaune, ech: gros || 1 }); } else texte(x, '1 SATURDAY', 540, 68, 110, { coul: '#fff' });
    } };
} });
