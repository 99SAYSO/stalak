// « Two rappers. Same January 1st. » : ce que tu fais le 1er janvier, tu le fais toute l'année
// 30/12 au soir, son retour : la comparaison commence plus vite, au même moment que dans « 97 views » (2,2 s). La phrase « They say what you do today… » passe juste avant la chute : les deux années s'ouvrent, « today » remplit la première case.
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HA, HB, COTES } from './duel.js';
import MOTS from './mots-10.json';
const SOUS = 'Two *rappers.|Same *January|*first.|Rapper *A|sleeps till *four p.m.|Rapper *B|posts a *snippet.|Three *takes,|dropped into *Stalak|to *sync his lips|and *cut every take|on the *beat.|Done before|rapper A *wakes up.|They say what|you do *today,|you do *all year.|A *sleeps|all *year.|B *posts|all *year.|Comment *“SNIPPET”|to get the *website.';
const MOIS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 42, SOUS, fete: true, histoire: k => {
  const { w, texte, etiquette, cadre, telephone, jour, coche, fondA, carteA, eclat, halo, DM, ch } = k, c = tempsCommuns(w);
  const T = { ...c, snip: w('SNIPPET', 2), prises: [w('Three') - .06, w('Three') + .12, w('takes') + .02], tombe: w('dropped'), fin: w('Done') - .02 }, Q = { jan: w('January'), dit: w('They'), auj: w('today'), tout: w('all', 1), an: w('year', 1), dort: w('sleeps', 1), quatre: w('four'), pm: w('pm'), poste: w('posts', 1), snip: w('snippet', 1), avant: w('before'), leve: w('wakes'), up: w('up'), dort2: w('sleeps', 2), an2: w('year', 2), Bb: w('B', 2), poste2: w('posts', 2), tout3: w('all', 3) };
  const vague = (t, i) => { const q = Q.tout - .06 + (Q.an + .14 - Q.tout) * (i - 1) / 10; return !i || t < q ? 0 : Math.exp(-(t - q) * 5) * inv(t, q, q + .05); };      // « all year » : une vague passe sur les onze mois encore vides
  // le réveil, au milieu : l'heure en gros chiffres
  const heure = m => { const h = Math.floor(m / 60), q = String(Math.floor(m % 60 / 5) * 5).padStart(2, '0'); return [`${(h + 11) % 12 + 1}:${q}`, h < 12 ? 'AM' : 'PM']; };
  // l'année, un mois par case ; pose(i) : l'heure où le mois i se remplit
  const annee = (x, t, t0, titre, Y0, pas, h, pose, dedans, gris) => { texte(x, titre, 540, Y0 - 10, 72, { coul: gris ? '#fff' : C.glace, alpha: inv(t, t0, t0 + .15) }); MOIS.forEach((m, i) => { const X = 246 + (i % 4) * 196, Y = Y0 + 118 + Math.floor(i / 4) * pas, e = surgit(t, t0 + i * .015, .18), f = surgit(t, i ? pose(i) : Q.auj, .2), v = vague(t, i), auj = !i && t > Q.auj - .02 && t < Q.dort2 - .04; if (e <= 0) return; if (!i) eclat(x, t, Q.auj + .06, X, Y, 102, h / 2 + 12, { coul: gris ? '#fff' : C.jaune }); x.save(); x.translate(X, Y); x.scale(e * (1 + .09 * v), e * (1 + .09 * v)); x.setLineDash([15, 12]); cadre(x, -88, -h / 2, 176, h, 18, gris ? `rgba(255,255,255,${.07 + .3 * v})` : 'rgba(8,24,70,.55)', 6 + 3 * v, 0, gris ? `rgba(255,255,255,${.38 + .62 * v})` : `rgba(255,255,255,${.65 + .35 * v})`); x.setLineDash([]); x.restore(); if (f > 0) dedans(X, Y, i, f); etiquette(x, auj ? 'TODAY' : m, X, Y - h / 2 + 2, 30 * (auj ? 1.14 : 1), f > .5 ? (gris ? '#c3c9d3' : C.jaune) : '#fff', { rot: 0, ech: e * (1 + .12 * v) }); }); };
  const zzz = (x, X, Y, t, s = 1, a = 1) => { for (let i = 0; i < 3; i++) { const u = ((t * .62 + i / 3) % 1 + 1) % 1; texte(x, 'Z', X + s * (30 * Math.sin(u * 5 + i) + 74 * u), Y - s * 170 * u, s * lerp(46, 104, u), { rot: .25 * Math.sin(u * 6 + i), alpha: a * Math.min(1, u * 5) * (1 - u) ** .7 }); } };
  let vue = null;                                                      // A endormi dans sa chambre, vu de face
  const dort = t => doux(inv(t, T.B + .1, T.B + .8)) * (1 - inv(t, Q.leve - .02, Q.leve + .08)) + doux(inv(t, Q.dit + .6, Q.dit + 1.2)) * (1 - inv(t, k.FIN - .3, k.FIN - .2));
  return { T, ecran: w('Three') - .14, pret: '', sortB: T.com + .1, retourA: [w('rapper', 3) - .02, Q.Bb - .1], deux: [Q.dit, Q.dort2 - .22], zoomA: [[T.A + .02, T.B + .08, .62, 1.05], [Q.dit - .16, Q.Bb - .04, .5, .95]],
    objet: { quoi: 'feuille', t0: Q.jan - .08, peint: (x, L, h, t, b) => k.peintFeuille(x, L, h, { haut: 'JANUARY', gros: '1', coul: b ? C.bleu : '#6b7079' }) },
    vieA: t => ({ dort: dort(t), mine: t > Q.leve - .02 && t < Q.dit + .6 ? 'surpris' : undefined, saute: t > Q.leve - .02 && t < Q.leve + .5 ? .62 * Math.sin(Math.PI * inv(t, Q.leve - .02, Q.leve + .34)) : 0 }),
    surA(x, t) {
      const d = dort(t); if (d > .8) zzz(x, 700, 250, t, 1, inv(d, .8, 1) * (1 - inv(t, k.FIN - .5, k.FIN - .3)));
      if (t > Q.leve - .15 && t < Q.dit) { eclat(x, t, Q.leve + .06, 832, 330, 190, 92, { coul: C.rouge, garde: c => c > -.9 }); etiquette(x, '4:00 PM', 812, 330, 92, C.rouge, { ech: claque(t, Q.leve + .06) * (1 - inv(t, Q.dit - .22, Q.dit - .1)), rot: .05, coul: '#fff' }); }
    },
    ecranA(x, t) {
      fondA(x, t);
      if (t < Q.dit - .14) {                                              // la journée file, il dort toujours
        if (!vue) { vue = document.createElement('canvas'); vue.width = W; vue.height = HA; ch.rend(0, .6, { zoom: 0, dort: 1 }, vue.getContext('2d')); }
        const e = Math.max(.01, surgit(t, T.A + .46, .26)), v = clamp(e), u = doux(inv(t, Q.dort - .05, Q.quatre + .1)), [hh, ap] = heure(lerp(540, 960, u)), L = 700, l = 400, Y = 432, res = 1 + .012 * Math.sin(t * 2.6);
        const S = -Math.PI + Math.PI * lerp(.12, .86, u), sx = 540 + 420 * Math.cos(S), sy = 480 + 330 * Math.sin(S); halo(x, sx, sy, 260, '255,214,90', .6 * v); x.save(); x.globalAlpha = v; x.fillStyle = C.jaune; x.strokeStyle = C.encre; x.lineWidth = 9; x.beginPath(); x.arc(sx, sy, 50, 0, TAU); x.fill(); x.stroke(); x.restore();      // le soleil traverse le ciel
        x.save(); x.translate(540, Y); x.scale(e, e); x.fillStyle = C.encre; x.beginPath(); x.roundRect(-L / 2 - 10, -l / 2 - 10, L + 20, l + 30, 34); x.fill(); x.beginPath(); x.roundRect(-L / 2, -l / 2, L, l, 26); x.save(); x.clip(); x.filter = `brightness(${lerp(1.12, .8, u)})`; x.scale(res, res); x.drawImage(vue, 190, 20, 760, 434, -L / 2, -l / 2, L, l); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke(); x.restore(); zzz(x, 672, 420, t, .8, v);
        const z = t > Q.quatre ? 1 + .16 * Math.exp(-(t - Q.quatre) * 8) : 1; x.save(); x.translate(540, 742); x.scale(z * v, z * v); cadre(x, -300, -92, 600, 184, 40, '#0b0e16', 9, 10); texte(x, hh, -52, 6, 146, { ...DM, gras: 800, coul: u >= 1 ? '#ff5a66' : '#ffe08a' }); texte(x, ap, 208, 22, 74, { ...DM, gras: 800, coul: u >= 1 ? '#ff5a66' : '#ffe08a' }); x.restore(); return;
      }
      annee(x, t, Q.dit - .27, "A's YEAR", 256, 178, 150, i => Q.dort2 - .04 + (Q.an2 - .08 - Q.dort2) * i / 12, (X, Y, i, f) => texte(x, 'Zz', X + 4 * Math.sin(t * 3 + i), Y + 16, 78, { coul: '#c3c9d3', ech: f, rot: .08 * Math.sin(t * 2.4 + i) }), true);
      if (t > Q.an2 - .1) { eclat(x, t, Q.an2 + .04, 540, 552, 330, 104, { coul: C.rouge }); etiquette(x, '0 POSTS', 540, 552, 136, C.rouge, { ech: claque(t, Q.an2 + .04), rot: -.06, coul: '#fff' }); }
    },
    avant(x, t) {                                                      // neuf heures du matin, B poste déjà
      k.fondB(x, t); const e = surgit(t, T.B + .42, .26); telephone(x, k.neuf(t + 3.2), 326, 292, 284, 498, { ech: e }); texte(x, '9:00 AM', 716, 176, 112, { ...DM, gras: 800, trait: .06, ech: claque(t, T.B + .42) }); eclat(x, t, Q.poste + .06, 716, 356, 214, 88, { coul: C.vert, garde: c => Math.abs(c) > .4 }); etiquette(x, 'SNIPPET UP', 716, 356, 78, C.vert, { ech: claque(t, Q.poste + .06), rot: -.05 });
    },
    apres(x, t) {
      k.fondB(x, t);
      if (t < Q.dit - .1) { const e = surgit(t, T.fin - .02, .22) * (1 - .9 * inv(t, Q.dit - .2, Q.dit - .1)); telephone(x, k.neuf(t), 312, 292, 288, 504, { ech: e * (1 + .02 * Math.exp(-(t % TEMPS) * 9)) }); eclat(x, t, T.fin + .08, 708, 208, 214, 100, { coul: C.vert, garde: c => Math.abs(c) > .45 }); etiquette(x, 'DONE', 708, 208, 150, C.vert, { ech: claque(t, T.fin + .08), rot: -.05 }); texte(x, '9:20 AM', 708, 400, 112, { ...DM, gras: 800, trait: .06, alpha: inv(t, T.fin + .1, T.fin + .2) }); return; }
      annee(x, t, Q.dit - .08, "B's YEAR", 52, 162, 136, i => Q.poste2 - .1 + (Q.tout3 - .06 - Q.poste2) * i / 12, (X, Y, i, f) => { telephone(x, jour(i % 7, Math.max(0, t - Q.Bb) + i * .2), X, Y + 4, 168, 134, { ech: f, trait: 7, lueur: .3 }); coche(x, X + 66, Y + 56, 21, surgit(t, i ? Q.poste2 + (Q.tout3 - .06 - Q.poste2) * i / 12 : Q.auj + .1, .16)); }, false);
      if (t > Q.tout3 - .1) { eclat(x, t, Q.tout3 + .08, 540, 316, 350, 100, { coul: C.vert, n: 16 }); etiquette(x, '365 POSTS', 540, 316, 130, C.vert, { ech: claque(t, Q.tout3 + .08), rot: -.05 }); }
    } };
} });
