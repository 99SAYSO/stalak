// « Two rappers. Same Saturday. » : 81 jours
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HB } from './duel.js';
import MOTS from './mots-9.json';
const SOUS = 'Two *rappers.|Same *Saturday.|Rapper *A|films one *perfect|*video.|Posted *Sunday.|*Forgotten Monday.|Rapper *B|films *three takes,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *remix.|One new *edit|every *three days.|*Twenty-seven|*edits.|That one *Saturday|just gave *him|*eighty-one days.|Comment *“SNIPPET”|to get the *website.';
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 43, SOUS, histoire: k => {
  const { w, texte, etiquette, cadre, feuille, noirA, DM, ch, jour, telephone } = k, c = tempsCommuns(w);
  const T = { ...c, prises: [w('three', 1) - .06, w('three', 1) + .12, w('takes') + .02], tombe: w('drops'), fin: w('One', 2) - .02 }, Q = { sam: w('Saturday', 1), films: w('films', 1), une: w('one', 1), parf: w('perfect'), video: w('video'), poste: w('Posted'), dim: w('Sunday'), oubli: w('Forgotten'), lundi: w('Monday'), edit: w('edit'), tous: w('every', 2), trois: w('three', 2), jours: w('days', 1), v7: w('Twenty-seven'), edits: w('edits'), cette: w('That'), sam2: w('Saturday', 2), gave: w('gave'), q81: w('eighty-one'), j81: w('days', 2) };
  let vue = null;                                                      // la vidéo parfaite de A : lui, dans sa pièce
  return { T,
    objet(x, t, b, alpha) { x.save(); x.globalAlpha *= alpha; feuille(x, 'THIS WEEK', 'SAT', b ? 270 : 290, b ? 370 : 760, 250, { ech: surgit(t, Q.sam - .08, .24), rot: -.06, coul: b ? C.bleu : '#6b7079' }); x.restore(); },
    ecranA(x, t) {
      noirA(x); vue ??= ch.rend(0, .4, 0); const e = surgit(t, T.A + .5, .26), poste = inv(t, Q.poste - .1, Q.poste + .12), oubli = inv(t, Q.oubli - .05, Q.lundi + .2), X = 540, L = 700, l = 480, Y = 460;
      x.save(); x.translate(X, Y); x.scale(Math.max(.01, e), Math.max(.01, e)); x.beginPath(); x.roundRect(-L / 2, -l / 2, L, l, 26); x.save(); x.clip(); x.filter = `brightness(${1 - .62 * oubli})`; x.drawImage(vue, 60, 330, 900, 617, -L / 2, -l / 2, L, l); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.stroke();
      if (poste < 1) { x.globalAlpha = 1 - poste; x.lineWidth = 8; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(a * 300, b * 150); x.lineTo(a * 300, b * 200); x.lineTo(a * 240, b * 200); x.stroke(); } if (Math.sin(t * 9) > -.3) { x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(-262, -165, 15, 0, TAU); x.fill(); } texte(x, 'REC', -200, -163, 44, { ...DM, gras: 800 }); } x.restore();
      if (t < Q.poste) etiquette(x, 'PERFECT', 540, 700, 104, C.jaune, { ech: claque(t, Q.parf + .1), rot: -.05 });
      else { const v = Math.round(97 * sortie(inv(t, Q.poste, Q.dim + .3))); texte(x, `${v} views`, 200, 790, 92, { ...DM, gras: 800, aligne: 'left', alpha: poste }); texte(x, oubli > .3 ? '0 new views today' : 'posted just now', 200, 880, 46, { ...DM, gras: 500, aligne: 'left', coul: '#9aa1ad', alpha: poste }); etiquette(x, oubli > .3 ? 'MONDAY' : 'SUNDAY', 760, 780, 74, oubli > .3 ? '#8b93a3' : C.jaune, { ech: claque(t, oubli > .3 ? Q.lundi + .04 : Q.dim + .04), rot: -.04 }); if (t > Q.oubli - .1) etiquette(x, 'FORGOTTEN', 540, 460, 112, C.rouge, { ech: claque(t, Q.oubli + .12), rot: -.07, coul: '#fff' }); }
    },
    apres(x, t) {
      k.fondB(x, t);
      if (t < Q.v7 - .08) {                                            // une vidéo, trois jours, une vidéo, trois jours…
        texte(x, '1 NEW EDIT EVERY 3 DAYS', 540, 50, 66, { coul: C.glace, alpha: inv(t, T.fin, T.fin + .2) }); for (let i = 0; i < 9; i++) { const X = 150 + (i + .5) * 86.7, e = surgit(t, T.fin + .02 + i * .02, .2), Y = 400; if (e <= 0) continue; x.save(); x.translate(X, Y); x.scale(e, e); cadre(x, -37, -44, 74, 88, 15, i % 3 ? '#fff' : C.jaune, 6, 7); texte(x, String(i + 1), 0, 2, 46, { coul: C.encre, trait: 0 }); x.restore(); }
        [T.fin + .04, Q.trois - .04, Q.jours + .04].forEach((t0, i) => telephone(x, i ? jour([0, 0, 3][i], t) : k.neuf(t), 150 + (i * 3 + 1.5) * 86.7, 216, 140, 232, { ech: surgit(t, t0, .22), trait: 8 })); return;
      }
      const fin = t > Q.cette - .05, n = Math.round(81 * inv(t, Q.sam2 - .05, Q.q81 + .1)), m = Math.min(27, Math.floor(27 * inv(t, Q.v7 - .05, Q.edits + .1))), gros = n === 81 ? claque(t, Q.q81 + .24) : 1;
      k.grille(x, t, 27, 9, fin ? 132 : 112, 76, 124, i => Q.v7 - .05 + (Q.edits + .1 - Q.v7) * i / 27, fin ? (X, Y, i) => { for (let d = 0; d < 3; d++) { x.fillStyle = i * 3 + d < n ? C.jaune : 'rgba(255,255,255,.3)'; x.strokeStyle = C.encre; x.lineWidth = 3; x.beginPath(); x.arc(X - 24 + d * 24, Y + 98, 8, 0, TAU); x.fill(); x.stroke(); } } : undefined);
      if (!fin) texte(x, `${Math.max(1, m)} EDITS`, 540, 54, 92, { coul: C.jaune }); else if (n) texte(x, `${n} DAYS`, 540, 62, 118, { coul: C.jaune, ech: gros || 1 }); else texte(x, '1 SATURDAY', 540, 62, 100, { coul: '#fff' });
    } };
} });
