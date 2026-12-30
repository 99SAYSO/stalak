// Ce qui sert aux deux pubs : le temps, les mots de la voix, les textes, les vraies prises, les éléments d'écran de Stalak. Même temps, même image.
export const W = 1080, H = 1920, IPS = 30, TEMPS = 60 / 135, TAU = Math.PI * 2;
export const C = { encre: '#0a0d14', blanc: '#ffffff', jaune: '#ffd23f', rouge: '#ff4a57', vert: '#4fd67e', bleu: '#1f6fd6', nuit: '#0b1e52', glace: '#d6ecff', rose: '#ff8fc4' };
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), lerp = (a, b, u) => a + (b - a) * u, inv = (t, a, b) => clamp((t - a) / (b - a));
export const doux = u => u * u * (3 - 2 * u), sortie = u => 1 - (1 - u) ** 3, entree = u => u * u * u;
// un objet qui surgit : 0 avant t0, dépasse un peu, puis se pose
export const surgit = (t, t0, d = .22) => { const u = (t - t0) / d; return u <= 0 ? 0 : u >= 2.4 ? 1 : 1 + 2.2 * (Math.min(u, 1) - 1) ** 3 + 1.2 * (Math.min(u, 1) - 1) ** 2 + (u > 1 ? .05 * Math.sin((u - 1) * 6) * Math.exp(-(u - 1) * 3) : 0); };
// une étiquette qui claque : elle arrive de l'objectif
export const claque = (t, t0, d = .14) => { const u = inv(t, t0 - d, t0); return u <= 0 ? 0 : u < 1 ? lerp(2.6, 1, u * u) : 1 - .09 * Math.exp(-(t - t0) * 16) * Math.cos((t - t0) * 40); };
export const secousse = (t, l) => l.reduce((s, [t0, a]) => t < t0 ? s : [s[0] + a * Math.sin((t - t0) * 62) * Math.exp(-(t - t0) * 9), s[1] + a * .8 * Math.cos((t - t0) * 70) * Math.exp(-(t - t0) * 9)], [0, 0]);
export const hasard = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export async function creerCommun({ base, mots: brut, film = v => v }) {
  for (const [n, f] of [['Lilita One', 'lilitaone'], ['DM Sans', 'dmsans']]) { const F = new FontFace(n, `url(${base}polices/${f}.ttf)`, n === 'DM Sans' ? { weight: '100 1000' } : {}); await F.load(); document.fonts.add(F); }
  const mots = brut.map(([mot, a, b]) => ({ mot, a: film(a), b: film(b) }));
  // l'instant où un mot est dit ; n : la n-ième fois
  const w = (mot, n = 1) => { const m = mots.filter(m => m.mot.replace(/[“”.,?!:]/g, '').toLowerCase() === mot.toLowerCase())[n - 1]; if (!m) throw new Error(`pas de mot « ${mot} » n° ${n}`); return m.a; };

  /* ---------- les images, chargées à la demande ---------- */
  const cache = new Map(); let attente = [];
  const image = chemin => { let o = cache.get(chemin); if (!o) { o = new Image(); o.src = base + chemin; o.pret = false; o.p = o.decode().then(() => { o.pret = true; }); cache.set(chemin, o); } else { cache.delete(chemin); cache.set(chemin, o); } if (!o.pret) attente.push(o.p); return o; };
  const charge = async () => { if (!attente.length) return false; const l = attente; attente = []; await Promise.all(l); while (cache.size > 90) cache.delete(cache.keys().next().value); return true; };

  /* ---------- les textes ---------- */
  function texte(x, s, X, Y, corps, { coul = C.blanc, trait = .065, ombre = .025, police = 'Lilita One', gras = 400, ech = 1, rot = 0, alpha = 1, aligne = 'center' } = {}) {
    if (alpha <= 0 || ech <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); x.globalAlpha *= alpha; x.font = `${gras} ${corps}px "${police}"`; x.textAlign = aligne; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = C.encre; x.fillStyle = C.encre;
    if (trait) { x.lineWidth = corps * trait; x.strokeText(s, 0, 0); if (ombre) { x.strokeText(s, 0, corps * ombre); x.fillText(s, 0, corps * ombre); } } x.fillStyle = coul; x.fillText(s, 0, 0); x.restore();
  }
  const cadre = (x, X, Y, L, h, r, fond, trait = 8, ombre = 0, encre = C.encre) => { if (ombre) { x.fillStyle = encre; x.beginPath(); x.roundRect(X - trait / 2, Y - trait / 2 + ombre, L + trait, h + trait, r + trait / 2); x.fill(); } x.beginPath(); x.roundRect(X, Y, L, h, r); if (fond) { x.fillStyle = fond; x.fill(); } if (trait) { x.lineWidth = trait; x.strokeStyle = encre; x.stroke(); } };
  // Une étiquette : « A SECRET », « $100 »…
  function etiquette(x, s, X, Y, corps, fond, { ech = 1, rot = -.06, coul = C.encre, alpha = 1 } = {}) { if (ech <= 0 || alpha <= 0) return; x.save(); x.globalAlpha *= alpha; x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); x.font = `400 ${corps}px "Lilita One"`; const L = x.measureText(s).width + corps * .8, h = corps * 1.42; cadre(x, -L / 2, -h / 2, L, h, corps * .28, fond, corps * .085, corps * .13); x.fillStyle = coul; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, corps * .05); x.restore(); }
  // Une bulle de parole ; queue : où pointe la petite flèche, par rapport au centre
  function bulle(x, s, X, Y, corps, { ech = 1, queue = [0, 90], fond = '#fff', coul = C.encre } = {}) {
    if (ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech, ech); x.font = `400 ${corps}px "Lilita One"`; const L = x.measureText(s).width + corps * 1.1, h = corps * 1.75, t = corps * .13, [qx, qy] = queue, bx = clamp(qx * .5, -L / 2 + 60, L / 2 - 60);
    const forme = d => { x.beginPath(); x.roundRect(-L / 2, -h / 2 + d, L, h, h * .42); x.moveTo(bx - 30, h / 2 - 6 + d); x.lineTo(qx, qy + d); x.lineTo(bx + 30, h / 2 - 6 + d); };
    x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = C.encre; x.lineWidth = t * 2; forme(corps * .1); x.stroke(); x.fill(); forme(0); x.stroke(); x.fillStyle = fond; x.fill(); x.fillStyle = coul; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, corps * .05); x.restore();
  }
  const couvre = (x, o, X, Y, L, h, ky = .3) => { if (!o.pret) return; const s = Math.max(L / o.width, h / o.height), a = L / s, b = h / s; x.drawImage(o, (o.width - a) / 2, (o.height - b) * ky, a, b, X, Y, L, h); };

  // Sous-titres : « deux mots|puis trois » dans l'ordre de la voix ; * devant un mot fort. dessine(x, t, façon)
  function sousTitres(decoupe) {
    let i = 0; const lignes = decoupe.split('|').map(l => { const m = l.split(' ').map(s => { const fort = s[0] === '*', dit = fort ? s.slice(1) : s; let v = mots[i++]; if (!v) throw new Error('sous-titres trop longs'); if (dit === 'stalak.app') { const f = mots[i + 1]; if (v.mot !== 'stalak') throw new Error(v.mot); i += 2; return { mot: dit, a: v.a, b: f.b, fort }; } if (v.mot !== dit) throw new Error(`« ${dit} » au lieu de « ${v.mot} »`); return { mot: dit, a: v.a, b: v.b, fort }; }); return { a: m[0].a, mots: m }; });
    if (i !== mots.length) throw new Error(`il manque des mots : ${mots[i].mot}`);
    lignes.forEach((l, k) => { const fin = l.mots.at(-1).b; l.b = Math.min(lignes[k + 1]?.a ?? 1e9, fin + .55); });
    return t => lignes.find(l => t >= l.a - .02 && t < l.b);
  }

  /* ---------- les vraies prises, et les deux vrais montages faits par Stalak ---------- */
  const va = (n, d) => { const k = Math.floor(n) % (2 * d - 2); return k < d ? k : 2 * d - 2 - k; }, num = i => String(i).padStart(4, '0');
  // L'exemple de Stalak est sa vidéo du 29/12 (exemples-stalak/stalak-v3-916.mp4) : w/nv/ = les 450 images, w/np/ = les mêmes, recadrées sur lui.
  const PRISES = [131, 200, 378], JOURS = [131, 200, 44, 378, 88, 305, 22], D = 40;
  const prise = (i, t) => image(`w/np/${num(PRISES[i] + va(Math.max(0, t * 30) + i * 7, D))}.jpg`);
  const jour = (i, t) => image(`w/np/${num(JOURS[i] + va(Math.max(0, t * 30), i === 5 ? 32 : i === 6 ? 20 : D))}.jpg`);
  // Le montage à partir de deux endroits. Son morceau a un temps de 0,3626 s : cale() l'étire pour que ses coupes tombent sur les temps du nôtre.
  // k = 0 : une coupe normale. k = 1 part du temps 31 : la prise suivante clignote (images 354 à 370), puis prend la place au temps 34, le début d'une mesure. Il veut des coupes normales ET un effet, pas que des effets (29/12, 12 h 12). Doigt d'honneur à éviter : images 262 à 280.
  const DEPART = [2, 31], BATTE = .3626 * 30, nv = f => image(`w/nv/${num(clamp(Math.floor(f + .5), 0, 449))}.jpg`);
  const cale = (k, t, t0, plan = 0) => nv((DEPART[k] + plan * 2 + t / TEMPS - Math.floor(t0 / TEMPS + .02)) * BATTE);
  const montage = (k, t) => nv(DEPART[k] * BATTE + t * 30);
  function telephone(x, o, X, Y, L, h, { ech = 1, rot = 0, label, trait = 10, voile = 0 } = {}) { if (ech <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); cadre(x, -L / 2, -h / 2, L, h, L * .1, '#1b2233', trait, trait * .9); x.save(); x.beginPath(); x.roundRect(-L / 2 + trait / 2, -h / 2 + trait / 2, L - trait, h - trait, L * .08); x.clip(); couvre(x, o, -L / 2, -h / 2, L, h); if (voile) { x.fillStyle = `rgba(10,13,20,${voile})`; x.fillRect(-L / 2, -h / 2, L, h); } x.restore(); if (label) { const c = L * .15; etiquette(x, label, 0, h / 2 - c * .2, c, C.jaune, { rot: 0 }); } x.restore(); }

  // La bande de montage : 8 plans. ordre et largeurs changent quand on appuie sur Shuffle. pose(k) : 0 à 1, l'arrivée du plan k.
  const BANDE = [[[0, 2], [2, 1], [1, 2], [0, 1], [2, 2], [1, 1], [0, 1], [2, 2]], [[2, 1], [0, 2], [1, 1], [2, 2], [1, 2], [0, 1], [2, 1], [1, 2]]];
  function bande(x, n, X, Y, L, h, { t = 0, pose = () => 1, tourne = 0, lecture = -1 } = {}) { const u = L / 12; let a = 0; BANDE[n].forEach(([k, l], i) => { const p = clamp(pose(i)), larg = l * u - 6; if (p > 0) { x.save(); x.translate(X + a + larg / 2, Y + h / 2 - (1 - p) * h * 1.1); x.scale(Math.max(.02, Math.abs(Math.cos(tourne * Math.PI))) * lerp(1.25, 1, p), lerp(1.25, 1, p)); x.globalAlpha *= Math.min(1, p * 2); cadre(x, -larg / 2, -h / 2, larg, h, 12, '#1b2233', 6); x.save(); x.beginPath(); x.roundRect(-larg / 2 + 3, -h / 2 + 3, larg - 6, h - 6, 10); x.clip(); couvre(x, prise(k, i * .37), -larg / 2, -h / 2, larg, h, .2); x.restore(); x.restore(); } a += l * u; }); if (lecture >= 0) { const Xl = X + L * (lecture % 1); x.fillStyle = C.encre; x.fillRect(Xl - 8, Y - 20, 16, h + 40); x.fillStyle = C.jaune; x.fillRect(Xl - 4, Y - 16, 8, h + 32); } }
  // L'onde du morceau
  function onde(x, X, Y, L, h, { n = 46, part = 1, coul = C.glace, bat = 0 } = {}) { const p = L / n; for (let i = 0; i < n; i++) { const v = (.25 + .75 * Math.abs(Math.sin(i * .7) * Math.cos(i * .31 + 1))) * (i % 4 === 0 ? 1 : .72) * (1 + bat * .35), hh = Math.max(8, h * v); x.fillStyle = i / n <= part ? coul : 'rgba(214,236,255,.25)'; x.beginPath(); x.roundRect(X + i * p, Y - hh / 2, p * .58, hh, p * .28); x.fill(); } }
  // Un gros bouton bleu
  function bouton(x, s, X, Y, L, h, { appui = 0, icone = true, fond = C.bleu } = {}) { x.save(); x.translate(X, Y + 10 * appui); cadre(x, -L / 2, -h / 2, L, h, h * .32, fond, 9, 14 * (1 - appui)); const c = h * .46; x.font = `400 ${c}px "Lilita One"`; const lt = x.measureText(s).width, l = lt + (icone ? c * 1.35 : 0); if (icone) melange(x, -l / 2 + c * .5, 0, c * .8); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s, l / 2 - lt, c * .05); x.restore(); }
  // Le signe « mélanger » : deux flèches qui se croisent
  function melange(x, X, Y, c) { x.save(); x.translate(X, Y); x.scale(c / 24, c / 24); x.translate(-12, -12); x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = x.lineJoin = 'round'; for (const p of ['M2 18h3c2 0 3.4-1 4.4-2.6L14.6 8.6C15.6 7 17 6 19 6h3', 'M2 6h3c2 0 3.4 1 4.4 2.6M14.6 15.4C15.6 17 17 18 19 18h3', 'M18.6 2.6 22 6l-3.4 3.4', 'M18.6 14.6 22 18l-3.4 3.4']) x.stroke(new Path2D(p)); x.restore(); }
  function coche(x, X, Y, r, ech = 1, fond = C.vert) { if (ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech, ech); x.fillStyle = fond; x.strokeStyle = C.encre; x.lineWidth = r * .2; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = r * .26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r * .42, r * .02); x.lineTo(-r * .1, r * .36); x.lineTo(r * .45, -r * .34); x.stroke(); x.restore(); }
  function doigt(x, X, Y, ech = 1, appui = 0) { if (ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech * (1 - .12 * appui), ech * (1 - .12 * appui)); if (appui > 0) { x.strokeStyle = `rgba(255,255,255,${.8 * (1 - appui)})`; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 40 + 70 * appui, 0, TAU); x.stroke(); } x.rotate(-.35); x.fillStyle = '#fff'; x.strokeStyle = C.encre; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); x.roundRect(-20, -6, 40, 120, 20); x.roundRect(-62, 84, 124, 96, 40); x.stroke(); x.fill(); x.fillStyle = '#fff'; x.fillRect(-16, 70, 32, 40); x.restore(); }
  const neige = (x, t, n, L, h, k = 1, a = .85, haut = -99) => { x.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const v = .5 + hasard(i + 9) * .9, Y = ((hasard(i) * h + t * 105 * v * k) % (h + 40)) - 20, X = (hasard(i + 50) * L + 26 * Math.sin(t * 1.1 + i) + L) % L; x.globalAlpha = a * (.35 + .65 * hasard(i + 80)) * clamp((Y - haut) / 70); x.beginPath(); x.arc(X, Y, 2 + 4.2 * hasard(i + 20) * k, 0, TAU); x.fill(); } x.globalAlpha = 1; };
  return { mots, w, image, charge, texte, cadre, etiquette, bulle, couvre, sousTitres, prise, jour, montage, cale, telephone, bande, onde, bouton, melange, coche, doigt, neige };
}
