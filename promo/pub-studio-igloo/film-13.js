// « Two rappers. BandLab starts charging. » : A passe sur FL Studio et prend la version la moins chère, qui n'enregistre pas la voix ; B reste et paie.
// Faits vérifiés le 30/12/2026 : BandLab Pro, 14,99 $ par mois ; FL Studio Fruity Edition, 99 $, sans enregistrement audio (image-line.com).
// Les deux icônes sont des dessins à nous, qui rappellent les vraies sans les copier.
import { creerDuel, tempsCommuns, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard, HA, HB, COTES } from './duel.js';
import MOTS from './mots-13.json';
const SOUS = "Two *rappers.|*BandLab starts|*charging.|Rapper *A|switches to|*FL Studio.|He gets the|*cheap version.|It *can't|record *vocals.|Rapper *B|*stays.|Fifteen *bucks|a *month.|Three *takes,|dropped into *Stalak|to *sync his lips|and *cut every take|on the *beat.|A's still looking|for the *record button.|B's on|*snippet number nine.|Comment *“SNIPPET”|to get the *website.";
export const creer = ({ base }) => creerDuel({ base, MOTS, TEMPSFILM: 41, SOUS, regie: true, histoire: k => {
  const { w, texte, etiquette, telephone, prise, jour, coche, cadre, fondA, carteA, eclat, halo, DM, FIN } = k, c = tempsCommuns(w);
  const Q = { bl: w('BandLab'), paie: w('charging'), change: w('switches'), fl: w('FL'), studio: w('Studio'), il: w('He'), pas_cher: w('cheap'), version: w('version'), It: w('It'), peut: w("can't"), voix: w('vocals'), reste: w('stays'), quinze: w('Fifteen'), balles: w('bucks'), mois: w('month'), as: w("A's"), encore: w('still'), cherche: w('looking'), rec: w('record', 2), bouton: w('button'), bs: w("B's"), neuf: w('nine'), snip: w('snippet', 1) };
  const T = { ...c, snip: w('SNIPPET', 2), prises: [w('Three') + .01, w('takes') - .01, w('takes') + .16], tombe: w('dropped'), fin: Q.bs - .06 };
  const NOIR = C.encre;

  /* ---------- les deux icônes ---------- */
  // BandLab, à notre façon : une fiole blanche, une note dedans, de la glace au fond
  const fiole = (x, X, Y, r) => {
    x.save(); x.translate(X, Y); x.scale(r / 100, r / 100); x.lineJoin = x.lineCap = 'round'; const corps = () => { x.beginPath(); x.moveTo(-25, -84); x.lineTo(-25, -34); x.bezierCurveTo(-29, -10, -92, 40, -92, 62); x.quadraticCurveTo(-92, 92, -60, 92); x.lineTo(60, 92); x.quadraticCurveTo(92, 92, 92, 62); x.bezierCurveTo(92, 40, 29, -10, 25, -34); x.lineTo(25, -84); };
    corps(); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.save(); corps(); x.closePath(); x.clip(); x.fillStyle = '#a9d8ff'; x.beginPath(); x.moveTo(-110, 58); x.bezierCurveTo(-60, 40, -30, 74, 10, 58); x.bezierCurveTo(50, 44, 70, 66, 110, 54); x.lineTo(110, 110); x.lineTo(-110, 110); x.fill(); x.restore();
    x.fillStyle = x.strokeStyle = '#e5202e'; x.beginPath(); x.ellipse(-11, 50, 22, 17, -.35, 0, TAU); x.fill(); x.lineWidth = 11; x.beginPath(); x.moveTo(7, 46); x.lineTo(7, -16); x.stroke(); x.beginPath(); x.moveTo(3, -22); x.bezierCurveTo(12, -2, 42, -4, 36, 28); x.bezierCurveTo(32, 12, 18, 8, 3, 8); x.closePath(); x.fill();
    corps(); x.strokeStyle = NOIR; x.lineWidth = 15; x.stroke(); x.beginPath(); x.roundRect(-45, -104, 90, 26, 13); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 13; x.stroke(); x.restore();
  };
  const fondLabo = (x, L, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff5a4a'); g.addColorStop(1, '#d3121f'); x.fillStyle = g; x.fillRect(0, 0, L, h); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(L * .5, -h * .16, L * .8, h * .42, 0, 0, TAU); x.fill(); };
  const labo = (x, L, h) => { x.save(); fondLabo(x, L, h); texte(x, 'BandLab', L / 2, h * .165, L * .215, { trait: .16, ombre: .03 }); fiole(x, L / 2, h * .615, L * .3); x.restore(); };
  // la même, en 2D, avec ses coins ronds
  const icone = (x, X, Y, c, peint, { ech = 1, rot = 0, alpha = 1 } = {}) => { if (ech <= 0 || alpha <= 0) return; x.save(); x.globalAlpha *= alpha; x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); cadre(x, -c / 2, -c / 2, c, c, c * .23, NOIR, c * .045, c * .035); x.save(); x.beginPath(); x.roundRect(-c / 2, -c / 2, c, c, c * .23); x.clip(); x.translate(-c / 2, -c / 2); peint(x, c, c); x.restore(); x.restore(); };
  // FL Studio, à notre façon : un fruit orange, sa feuille, un casque sur les oreilles
  const fruit = (x, X, Y, r, gris = 0) => {
    x.save(); x.translate(X, Y); x.scale(r / 100, r / 100); x.lineJoin = x.lineCap = 'round'; const o = gris ? ['#c9ced6', '#8d939d'] : ['#ffc24a', '#ff7a12'], f = gris ? '#a7adb6' : '#4fd67e';
    x.beginPath(); x.moveTo(6, -58); x.bezierCurveTo(6, -104, 50, -112, 70, -104); x.bezierCurveTo(66, -72, 40, -54, 6, -58); x.fillStyle = f; x.strokeStyle = NOIR; x.lineWidth = 11; x.fill(); x.stroke(); const g = x.createRadialGradient(-24, -14, 6, 0, 18, 92); g.addColorStop(0, o[0]); g.addColorStop(1, o[1]); x.beginPath(); x.moveTo(0, -56); x.bezierCurveTo(48, -76, 84, -30, 78, 16); x.bezierCurveTo(74, 62, 40, 92, 0, 92); x.bezierCurveTo(-40, 92, -74, 62, -78, 16); x.bezierCurveTo(-84, -30, -48, -76, 0, -56); x.closePath(); x.fillStyle = g; x.fill(); x.lineWidth = 13; x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 12; x.beginPath(); x.arc(-8, 14, 50, 3.35, 4.2); x.stroke();
    x.strokeStyle = NOIR; x.lineWidth = 26; x.beginPath(); x.arc(0, 14, 88, Math.PI * 1.06, Math.PI * 1.94); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.beginPath(); x.arc(0, 14, 88, Math.PI * 1.06, Math.PI * 1.94); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.roundRect(s * 86 - 19, -6, 38, 62, 17); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = NOIR; x.lineWidth = 11; x.stroke(); } x.restore();
  };
  const fondFruit = (x, L, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#454c5c'); g.addColorStop(1, '#1b1f29'); x.fillStyle = g; x.fillRect(0, 0, L, h); }, flIcone = (x, L, h) => { fondFruit(x, L, h); fruit(x, L / 2, h * .53, L * .335); };

  /* ---------- l'écran de A : son nouveau logiciel ---------- */
  // la rangée de seize pas qui s'allument, comme dans son logiciel
  const pas = (x, t, Y, alpha) => { if (alpha <= 0) return; x.save(); x.globalAlpha *= alpha; const p = 780 / 16, n = Math.floor(t / (TEMPS / 2)) % 16; for (let i = 0; i < 16; i++) { const on = i % 4 === 0 || i === 6 || i === 14, ici = i === n; x.fillStyle = NOIR; x.beginPath(); x.roundRect(150 + i * p + 2, Y - 35, p - 4, 78, 12); x.fill(); x.fillStyle = ici && on ? '#fff3d6' : on ? '#ff9a2e' : Math.floor(i / 4) % 2 ? '#4a5162' : '#5d6578'; x.beginPath(); x.roundRect(150 + i * p + 6, Y - 31, p - 12, 62, 9); x.fill(); if (ici) { x.fillStyle = 'rgba(255,255,255,.22)'; x.fill(); } } x.restore(); };
  const souris = (x, X, Y, ech, clic) => { if (ech <= 0) return; x.save(); x.translate(X, Y); if (clic > 0 && clic < 1) { x.strokeStyle = `rgba(255,255,255,${.9 * (1 - clic)})`; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 20 + 70 * sortie(clic), 0, TAU); x.stroke(); } x.scale(ech, ech); x.beginPath(); for (const [a, b] of [[0, 0], [0, 104], [26, 80], [44, 122], [68, 112], [50, 70], [86, 70]]) x.lineTo(a, b); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = NOIR; x.lineWidth = 17; x.stroke(); x.fillStyle = '#fff'; x.fill(); x.restore(); };
  const VERSIONS = [['FRUITY', '$99'], ['PRODUCER', '$$'], ['SIGNATURE', '$$$']], ouvre = Q.il - .06, choix = Q.pas_cher, page = Q.It - .42;
  const versions = (x, t) => VERSIONS.forEach(([nom, prix], i) => {
    const X = 278 + i * 262, e = surgit(t, ouvre + .07 * i, .24), pris = i ? 0 : doux(inv(t, choix - .02, choix + .16)), pale = i ? doux(inv(t, choix, choix + .2)) : 0, L = 244, h = 420; if (e <= 0) return;
    x.save(); x.translate(X, 520 - 14 * pris); x.scale(e * (1 + .08 * pris), e * (1 + .08 * pris)); x.globalAlpha *= 1 - .62 * pale; if (pris > 0) { x.save(); x.shadowColor = C.vert; x.shadowBlur = 60 * pris; cadre(x, -L / 2, -h / 2, L, h, 34, '#232836', 0); x.restore(); } cadre(x, -L / 2, -h / 2, L, h, 34, i ? '#2a2f3b' : '#323a4d', 8, 12); if (pris > 0) { x.strokeStyle = C.vert; x.lineWidth = 15 * pris; x.beginPath(); x.roundRect(-L / 2 + 3, -h / 2 + 3, L - 6, h - 6, 31); x.stroke(); }
    fruit(x, 0, -92, 74, i); let cp = 60; x.font = `400 ${cp}px "Lilita One"`; cp = Math.min(cp, cp * (L - 34) / x.measureText(nom).width); texte(x, nom, 0, 34, cp, { trait: 0, coul: i ? '#aeb5c1' : '#fff' }); texte(x, prix, 0, 130, i ? 84 : 106, { trait: 0, coul: i ? '#8a92a0' : C.jaune }); x.restore();
  });
  // la page où l'on devrait enregistrer : zéro seconde, une ligne plate
  const vide = (x, t, u) => { if (u <= 0) return; x.save(); x.globalAlpha = u; texte(x, '0:00', 450, 440, 300, { ...DM, gras: 800, coul: '#e9edf5' }); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 5; for (const Y of [610, 790]) { x.beginPath(); x.moveTo(96, Y); x.lineTo(984, Y); x.stroke(); } x.lineCap = 'round'; x.strokeStyle = '#ff3b4a'; x.lineWidth = 24; x.beginPath(); x.moveTo(110, 700); x.lineTo(970, 700); x.stroke(); x.restore(); };

  /* ---------- le téléphone de B ---------- */
  const filme = Q.mois - .1;                                              // BandLab à l'écran, puis lui qui se filme
  const appli = (x, L, h, t) => {
    if (t >= filme) { const o = prise(0, t - filme); x.fillStyle = '#1b2233'; x.fillRect(0, 0, L, h); k.couvre(x, o, 0, 0, L, h); const f = inv(t, filme, filme + .16); if (f < 1) { x.fillStyle = `rgba(255,255,255,${1 - f})`; x.fillRect(0, 0, L, h); } x.fillStyle = '#ff3b4a'; x.strokeStyle = NOIR; x.lineWidth = 12; x.beginPath(); x.arc(L * .17, h * .1, L * .062, 0, TAU); x.fill(); x.stroke(); texte(x, 'REC', L * .27, h * .102, L * .15, { aligne: 'left', trait: .16 }); }
    else { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a4256'); g.addColorStop(1, '#12151d'); x.fillStyle = g; x.fillRect(0, 0, L, h); icone(x, L / 2, h * .318, L * .69, (y, a, b) => { fondLabo(y, a, b); fiole(y, a / 2, b * .53, a * .36); }); texte(x, 'BandLab', L / 2, h * .625, L * .215, { trait: 0 }); }
    x.strokeStyle = NOIR; x.lineWidth = L * .085; x.beginPath(); x.roundRect(0, 0, L, h, L * .15); x.stroke(); x.fillStyle = NOIR; x.beginPath(); x.roundRect(L * .36, h * .018, L * .28, h * .03, h * .015); x.fill();
  };
  // l'étiquette de prix : elle tombe sur « charging », se balance une fois, puis reste
  const tag = t => ({ s: '$14.99', e: doux(inv(t, Q.paie - .2, Q.paie + .03)), rot: t < Q.paie ? 0 : .17 * Math.exp(-(t - Q.paie) * 4.2) * Math.sin((t - Q.paie) * 11) });
  const pose = (t, t0) => doux(inv(t, t0 - .16, t0 + .03)), liasse = t => ({ e: [pose(t, Q.quinze + .06), pose(t, Q.quinze + .24)], peint: (x, L, h, i) => k.peintBillet(x, L, h, ['10', '5'][i]) });
  const sort = Q.reste - .66;                                             // B sort son téléphone

  /* ---------- A : il jette l'icône, il rappe, puis il cherche ---------- */
  const OUVRE = Q.as - .02, FERME = FIN - .74, mur = t => d => doux(inv(t, OUVRE + .62 * d, OUVRE + .62 * d + .36)) * (1 - doux(inv(t, FERME + .3 * d, FERME + .3 * d + .3)));
  const PAUPIERE = '#c4c8cf', mines = { surpris: { oeil: { haut: 0, px: .05, py: -.12, rp: .36 }, bouche: 'o' }, content: { oeil: { haut: .22, pente: -.12, px: -.1, py: 0, rp: .5, paupiere: PAUPIERE }, bouche: 'ouverte', grand: 1.02 }, rappe: { oeil: { haut: .5, pente: .16, px: -.12, py: -.2, paupiere: PAUPIERE }, bouche: 'ouverte', grand: .92 }, perdu: { oeil: { haut: 0, px: 0, py: 0, rp: .27 }, bouche: 'grince' } };
  const syllabe = t => .1 + .9 * Math.abs(Math.sin(t * 11.2) * Math.cos(t * 4.3 + .6));
  // il regarde à gauche, à droite, encore à gauche…
  const cherche = t => { const l = [[OUVRE + .3, 0], [OUVRE + .52, -1], [OUVRE + .82, -1], [OUVRE + 1.06, .42], [OUVRE + 1.36, .42], [OUVRE + 1.62, -.8], [OUVRE + 2.1, -.8], [OUVRE + 2.5, .7], [OUVRE + 3.1, .7], [OUVRE + 3.5, -.6], [FERME - .1, -.6], [FERME + .3, 0]]; let i = l.findIndex(q => t < q[0]); return i < 0 ? 0 : !i ? 0 : lerp(l[i - 1][1], l[i][1], doux(inv(t, l[i - 1][0], l[i][0]))); };
  // une bulle de deux lignes, la flèche vers la bouche de A
  const parole = (x, lignes, X, Y, corps, ech) => { if (ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech, ech); x.font = `400 ${corps}px "Lilita One"`; const L = Math.max(...lignes.map(s => x.measureText(s).width)) + corps * .9, h = corps * (lignes.length * 1.02 + .62); for (const [g, c] of [[12, NOIR], [0, '#fff']]) { x.fillStyle = c; x.beginPath(); x.moveTo(-L * .42, -h * .02); x.lineTo(-L / 2 - 66 - g * 1.7, h * .5 + 2 + g * .5); x.lineTo(-L * .16 + g, h * .4 + g); x.closePath(); x.fill(); x.beginPath(); x.roundRect(-L / 2 - g, -h / 2 - g, L + 2 * g, h + 2 * g, 40 + g); x.fill(); } lignes.forEach((s, i) => texte(x, s, 0, (i - (lignes.length - 1) / 2) * corps * 1.02, corps, { coul: NOIR, trait: 0 })); x.restore(); };
  const assombri = (c, u) => { const n = parseInt(c.slice(1), 16); return `rgb(${[[n >> 16, 6], [n >> 8 & 255, 8], [n & 255, 14]].map(([a, b]) => Math.round(lerp(a, b, u))).join()})`; };   // une étiquette de A dans la pénombre, comme le reste de sa case
  // des notes s'envolent à côté de lui : il rappe pour de bon
  const notes = (x, t, a) => { if (a <= 0) return; for (let i = 0; i < 4; i++) { const u = ((t * 1.15 + i * .25) % 1), X = lerp(708, 762, u) + 22 * Math.sin(u * 4 + i * 1.9), Y = lerp(352, 92, u), e = 1.25 * Math.sin(u * Math.PI) * a, c = 27; if (e < .35) continue; x.save(); x.translate(X, Y); x.rotate(.25 * Math.sin(t * 3 + i * 2)); x.scale(e, e); for (const [g, q] of [[11, NOIR], [0, '#fff']]) { x.fillStyle = x.strokeStyle = q; x.lineCap = 'round'; x.lineWidth = 8 + g; x.beginPath(); x.ellipse(-8, c, 13 + g / 2, 10 + g / 2, -.35, 0, TAU); x.fill(); x.beginPath(); x.moveTo(3, c - 3); x.lineTo(3, -c); x.quadraticCurveTo(20, -c + 8, 20, -c + 24); x.stroke(); } x.restore(); } };
  const sortA = page - .02;                                              // la caméra ressort de son écran

  return { T, retourA: [Q.as - .04, T.fin + .02], zoomA: [[T.A + .02, sortA, .62, .56]], entreB: [Q.mois - .06, .52], sortB: T.com + .02,
    objet: { quoi: 'icone', t0: Q.bl - .06, cle: () => '1', peint: labo, plus: (t, q) => ({ prix: tag(t), vole: q ? 0 : inv(t, T.A + .02, T.A + .58), jet: [7.5, 2.4, -9] }) },
    vieA: t => {
      if (t < Q.paie - .02) return {}; if (t < T.A) return { mine: mines.surpris }; if (t < T.A + .95) return { mine: mines.content };
      const fini = doux(inv(t, FERME, FERME + .36)), perdu = inv(t, OUVRE + .02, OUVRE + .2), ch = cherche(t);
      return { micro: 1 - fini, rappe: (1 - doux(perdu)) * (1 - fini), regard: .5 * (1 - doux(perdu)), cherche: ch, mur: mur(t), ...(t > FERME + .16 ? {} : perdu > .5 ? { mine: mines.perdu } : { mine: mines.rappe, parle: syllabe(t) * (1 - perdu) }) };
    },
    vieB: t => {
      if (t < sort) return {}; const EB = Q.mois - .06; if (t > EB + .62) return {};
      const u = inv(t, sort, sort + .26), tel = u >= .5, e = tel ? surgit(t, sort + .1, .24) : 1 - doux(u * 2), va = 1 - doux(inv(t, EB + .3, EB + .55)), serre = .05 * Math.exp(-Math.max(0, t - Q.reste) * 7) * (t > Q.reste ? 1 : 0);
      return { tient: va, regard: doux(inv(t, EB - .02, EB + .4)), avance: doux(inv(t, T.B - .1, EB)), mine: 'fier', objet: e * va <= .01 ? null : { quoi: tel ? 'telephone' : 'icone', e: e * va, taille: 1 + serre, prix: { ...tag(t), taille: 1 - doux(inv(t, filme - .02, filme + .1)) }, billets: { ...liasse(t), e: liasse(t).e.map(v => v * (t < filme ? 1 : 1 - doux(inv(t, filme, filme + .14)))) }, peint: (y, L, h) => (tel ? appli(y, L, h, t) : labo(y, L, h)), cle: tel ? (t < filme ? 'bl' : 'rec' + Math.round(t * 30) + (prise(0, t - filme).pret ? 'ok' : '')) : '1' } };
    },
    surA(x, t, ombre = 0) {
      const e1 = 1 - inv(t, T.B - .12, T.B + .06), e2 = 1 - doux(inv(t, OUVRE - .02, OUVRE + .16)); if (t > page && t < T.B + .1) notes(x, t, inv(t, sortA + .5, sortA + .6) * e1); if (t > Q.voix - .14 && e2 > 0) { eclat(x, t, Q.voix + .04, 600, 700, 330, 76, { coul: C.rouge }); etiquette(x, 'WRONG VERSION', 600, 700, 84, assombri(C.rouge, ombre), { ech: claque(t, Q.voix + .04) * e2, rot: -.05, coul: assombri('#ffffff', ombre) }); }
      const f = 1 - inv(t, T.fin + .06, T.fin + .26); if (t > Q.cherche - .06 && f > 0) parole(x, ['where\'s', 'REC?'], 802, 252, 76, surgit(t, Q.cherche - .04, .24) * f);
    },
    surB(x, t, ou) { const t0 = Q.balles + .08; if (!ou || t < t0 - .14 || t > filme + .2) return; const e = claque(t, t0) * (1 - doux(inv(t, filme, filme + .16))); eclat(x, t, t0, ou.x, ou.y + 92 * ou.s, 190, 80, { coul: C.vert, garde: COTES }); etiquette(x, 'PAID', ou.x, ou.y + 92 * ou.s, 96 * ou.s, C.vert, { ech: e, rot: -.08 }); },
    ecranA(x, t) {
      fondA(x, t); if (t < ouvre + .1) {                                  // l'icône rouge s'en va, l'orange prend sa place
        const f = 1 - doux(inv(t, ouvre - .1, ouvre + .1)), g = doux(inv(t, Q.change - .04, Q.fl - .06)), e = surgit(t, Q.fl - .2, .28); halo(x, 540, 440, 460, '255,170,80', .4 * clamp(e) * f); pas(x, t, 812, inv(t, Q.fl - .1, Q.fl + .1) * f);
        icone(x, lerp(540, -270, entree(g)), 440 + 30 * g, 330, labo, { rot: -.35 * g, ech: surgit(t, T.A + .36, .24) }); icone(x, lerp(1250, 540, clamp(sortie(inv(t, Q.fl - .24, Q.fl + .02)))), 424, 360, flIcone, { ech: Math.max(.01, f) }); if (t > Q.fl - .1) { eclat(x, t, Q.fl + .02, 540, 424, 220, 220, { coul: '#ffb347', garde: (c, s) => s < .5 }); texte(x, 'FL STUDIO', 540, 700, 138, { ech: claque(t, Q.fl + .08) * f }); } return; }
      if (t < page + .2) { const f = 1 - doux(inv(t, page - .02, page + .1)); x.save(); x.globalAlpha = f; versions(x, t); const m = doux(inv(t, ouvre + .18, choix - .06)); souris(x, lerp(790, 366, m), lerp(860, 690, m), surgit(t, ouvre + .16, .2), inv(t, choix - .02, choix + .3)); coche(x, 380, 312, 48, surgit(t, choix + .06, .2)); x.restore(); }
      vide(x, t, inv(t, page + .1, page + .22));
    },
    apres(x, t) {                                                         // huit petits, puis le neuvième en grand
      k.fondB(x, t); const t8 = Q.neuf - .29, places = [[208, 172], [342, 172], [208, 418], [342, 418], [738, 172], [872, 172], [738, 418], [872, 418]];
      places.forEach(([X, Y], i) => { const t0 = T.fin + .04 + i * (t8 - T.fin - .04) / 8, e = surgit(t, t0, .2); telephone(x, jour(i % 7, Math.max(0, t - t0) + i * .4), X, Y, 118, 214, { ech: e, trait: 7, lueur: .25 }); etiquette(x, String(i + 1), X - 42, Y - 94, 38, C.jaune, { rot: 0, ech: e }); });
      const e = surgit(t, Q.neuf - .2, .26); telephone(x, k.neuf(t), 540, 318, 238, 436, { ech: e * (1 + .02 * Math.exp(-(t % TEMPS) * 9)) }); if (t > Q.neuf - .16) { eclat(x, t, Q.neuf + .01, 540, 88, 112, 70, { coul: C.vert, garde: (c, s) => s < .4 }); etiquette(x, '#9', 540, 88, 100, C.vert, { ech: claque(t, Q.neuf + .01), rot: -.05 }); } } };
} });
