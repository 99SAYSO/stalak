/* ---------- the pages of the account over the V2: what the sheet compte.css cannot do alone ----------
   The mascot who holds up a pass above « Crée ton compte », and the e-mail kept folded under Google: one tap for most people, the fields for the others.
   Then (31/12, the owner: « refaire les pages quand on prend l'abonnement et la configuration du compte ») that pass is the person's own: it comes down with their photo and
   their plan when they subscribe (V2.merci, called by ptOpen: porte.py), and it is the head of « Ton compte ». Every field and button of the V1 keeps its id and its work: they are moved, not rewritten. */
(() => {
  const $ = s => document.querySelector(s);
  function dress() {
    const box = $('#apLogin'), card = box && box.querySelector('.ap-auth'), form = $('#apStepForm'), soc = $('#apSocial'); if (!card || !form || !soc || box.querySelector('.v2m')) return;
    const m = new Image(560, 637); m.className = 'v2m'; m.alt = ''; m.decoding = 'async'; m.src = 'a/m-passe.webp'; card.before(m);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'linkbtn v2mail'; soc.after(b);
    const say = () => { b.textContent = document.documentElement.lang === 'en' ? 'Use my e-mail instead' : 'Plutôt avec mon e-mail'; }; say(); new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', () => { form.classList.add('v2open'); const f = [...form.querySelectorAll('form')].find(x => !x.hidden), i = f && f.querySelector('input'); if (i) i.focus(); });
    // folded again each time the page is opened anew, unless an address is already there
    new MutationObserver(() => { if ($('#acctPage').hidden && !$('#apInMail').value && !$('#apUpMail').value) form.classList.remove('v2open'); }).observe($('#acctPage'), { attributes: true, attributeFilter: ['hidden'] });
  }
  /* ---------- the pass ---------- */
  const fr = () => document.documentElement.lang !== 'en', el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ICO = { nowm: '<path d="M4 7h10a3 3 0 0 1 3 3v7M7 4v10a3 3 0 0 0 3 3h10"/><path d="M4 20 20 4"/>', fx: '<path d="M13 2 5 13.500h6L10 22l9-12.500h-6.500z"/>', look: '<circle cx="9" cy="9" r="5.500"/><circle cx="15" cy="15" r="5.500"/>', words: '<path d="M4 6h16M4 12h11M4 18h7"/><path d="m16 17 2 2 3.500-4"/>',
    ten: '<rect x="8" y="3" width="12" height="15" rx="2.500"/><path d="M4 7v11.500A2.500 2.500 0 0 0 6.500 21H15"/><path d="m12.500 8 4 2.500-4 2.500z"/>', human: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/><path d="M8.500 10.500h7"/>',
    cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.500-9 6 6 0 0 1 11.500 1.200 4 4 0 0 1-.500 7.800z"/>', star: '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>', mail: '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="m4 7.500 8 6 8-6"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', pen: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="m14 6.500 3.500 3.500"/>' };
  const ico = (k, c) => { const i = el('i', 'v2i'); i.setAttribute('aria-hidden', 'true'); if (c) i.style.setProperty('--c', c); i.innerHTML = '<svg viewBox="0 0 24 24">' + ICO[k] + '</svg>'; return i; };
  const planName = p => p === 'free' ? (fr() ? 'Gratuit' : 'Free') : p === 'creator' ? 'Creator Plus' : 'Pro';
  const long = n => [...n].length > 14 ? ' long' : '';

  /* ---------- « Bienvenue » : a plan has just been taken ---------- */
  // only what the V2 really does (what the closed version had is not promised here): [icon, colour, title, line]
  const GOT = {
    pro: { fr: [['nowm', '#a8efc4', 'Plus de filigrane', 'Ou un de tes badges, si tu veux.'], ['fx', '#ffe58a', 'Tous les effets', 'Posés tout seuls, sur le rythme.'], ['look', '#d9c2ff', 'Tous les filtres', 'À essayer sur ton montage.'], ['words', '#ffb9b9', 'Paroles mot par mot', 'Écrites toutes seules, avec le karaoké.']],
      en: [['nowm', '#a8efc4', 'No more watermark', 'Or one of your badges, if you like.'], ['fx', '#ffe58a', 'Every effect', 'Added for you, on the beat.'], ['look', '#d9c2ff', 'Every filter', 'Try them on your edit.'], ['words', '#ffb9b9', 'Word-by-word lyrics', 'Written for you, with karaoke.']] },
    creator: { fr: [['ten', '#bfe3ff', '5 à 30 vidéos d’un coup', 'Toutes différentes, avec tes prises.'], ['cloud', '#cfe0ff', 'Sauvegarde en ligne', 'Tes vidéos sur tous tes appareils.'], ['nowm', '#a8efc4', 'Plus de filigrane', 'Ou un de tes badges, si tu veux.'], ['fx', '#ffe58a', 'Tous les effets et filtres', 'Posés sur le rythme.'], ['words', '#ffb9b9', 'Paroles mot par mot', 'Écrites toutes seules, avec le karaoké.'], ['human', '#d9c2ff', 'Parler à un humain', 'Une réponse sous 24 h.']],
      en: [['ten', '#bfe3ff', '5 to 30 videos at once', 'All different, from your takes.'], ['cloud', '#cfe0ff', 'Online saving', 'Your videos on all your devices.'], ['nowm', '#a8efc4', 'No more watermark', 'Or one of your badges, if you like.'], ['fx', '#ffe58a', 'Every effect and filter', 'Added on the beat.'], ['words', '#ffb9b9', 'Word-by-word lyrics', 'Written for you, with karaoke.'], ['human', '#d9c2ff', 'Talk to a human', 'An answer within 24 hours.']] } };
  V2.merci = o => { const box = $('#proThx'), F = fr(), p = o.plan === 'creator' ? 'creator' : 'pro', old = box.querySelector('.v2pro'); if (old) old.remove(); $('#ptHello').hidden = $('#ptCard').hidden = true;
    const w = el('div', 'v2pro'), hang = el('div', 'pz'), b = el('div', 'v2bd up'), av = el('span', 'ap-av'); o.av(av); b.append(el('i', 'sl'), el('small', 'st', 'STALAK'), av, el('b', 'nm' + long(o.name), o.name), el('span', 'pl ' + p, planName(p))); hang.append(el('i', 'ln'), b);
    const h = el('h2', '', (F ? 'Bienvenue dans ' : 'Welcome to ') + planName(p)); h.id = 'v2ptT'; box.setAttribute('aria-labelledby', 'v2ptT');
    const l = el('ul'); GOT[p][F ? 'fr' : 'en'].forEach(([k, c, t1, t2], i) => { const li = el('li'), s = el('span'); li.style.setProperty('--i', i); s.append(el('b', '', t1), el('small', '', t2)); li.append(ico(k, c), s); l.append(li); });
    // from the home the button films at once; anywhere else the person goes back to what they were doing
    const home = V2.root.getElementById('app').dataset.s === 'home' && !V2.root.querySelector('.page.on') && $('#acctPage').hidden, go = el('button', 'btn primary', home ? (F ? 'Filmer mon snippet' : 'Film my snippet') : F ? 'C’est parti' : 'Let’s go'); go.type = 'button';
    go.addEventListener('click', () => { o.close(); if (home) V2.root.getElementById('go').click(); }); const f = el('div', 'v2go'); f.append(go); w.append(hang, h, l, f); box.append(w); box.scrollTop = 0; };

  /* ---------- « Ton compte » : the pass, then one list ---------- */
  function account() {
    const box = $('#apAccount'), f = $('#apNameF'), av = box && box.querySelector('.ap-avwrap'); if (!av || box.querySelector('.v2bd')) return;
    const D = window.StalakV2, prof = av.closest('.ap-card'), sec = $('#apMailV').closest('.ap-card'), sub = $('#apSub').closest('.ap-card');
    const b = el('div', 'v2bd'), tx = el('div', 'tx'), nm = el('b', 'nm'), pl = el('span', 'pl'), ed = el('button', 'ed'); ed.type = 'button'; ed.append(ico('pen')); ed.setAttribute('aria-expanded', 'false'); ed.setAttribute('aria-controls', 'apNameF');
    tx.append(el('small', 'st', 'STALAK'), nm, pl); b.append(el('i', 'sl'), av, tx, ed); prof.before(b); prof.classList.add('v2name'); prof.hidden = true;
    const open = on => { prof.hidden = !on; ed.setAttribute('aria-expanded', String(on)); if (on) $('#apName').focus({ preventScroll: true }); };
    ed.addEventListener('click', () => open(prof.hidden));
    // the plan is the first line of the list
    const row = el('div', 'ap-line v2sub'), k = sub.querySelector('h3'), v = el('span', 'ap-v'), go = $('#apSubGo'); k.className = 'ap-k'; go.className = 'btn'; row.append(ico('star', '#ffe58a'), k, v, go); sec.querySelector('h3').after(row); sub.classList.add('v2off'); sec.classList.add('v2rows');
    $('#apMailV').parentNode.prepend(ico('mail', '#bfe3ff')); $('#apPwV').parentNode.prepend(ico('lock', '#d9c2ff')); $('#apLinked').prepend(ico('link', '#a8efc4'));
    box.querySelector('.ap-galcard').classList.add('v2off'); box.querySelector('.langsw').closest('.ap-card').classList.add('v2off');   // the language is one page before, in « Mon compte »; the projects online: porte.py
    // the badges (31/12, the owner: « faut que tu le remettes »): all of them, the won ones in colour; the choice itself opens in the V2 (D.badges)
    const bc = el('div', 'ap-card v2bdg'), bh = el('h3'), bn = el('span', 'n'), bl = el('ul'), bp = el('p'), bb = el('button', 'btn'); bb.type = 'button'; bc.append(bh, bn, bb, bl, bp); sec.after(bc); bb.addEventListener('click', () => D.badges());
    const badges = () => { const F = fr(), { cur, all } = D.allBadges(), n = all.filter(x => x.own).length, on = all.find(x => x.id === cur), w = all.filter(x => x.until && !x.own).sort((x, y) => x.until - y.until)[0]; bc.hidden = !all.length;
      bh.textContent = F ? 'Tes badges' : 'Your badges'; bn.textContent = n + (F ? ' sur ' : ' of ') + all.length; bb.textContent = F ? 'Choisir' : 'Choose'; bb.hidden = !D.paid || !D.badges;
      bl.replaceChildren(...all.map(x => { const li = el('li', (x.own ? 'own' : x.until ? 'wait' : '') + (x === on ? ' cur' : '')), im = new Image(); im.loading = 'lazy'; im.alt = x.name + ', ' + x.rar + (x.own ? '' : F ? ', pas encore gagné' : ', not won yet'); im.src = x.src; li.style.setProperty('--c', x.col); li.append(im); return li; }));
      const h = w ? Math.max(1, Math.round((w.until - Date.now()) / 36e5)) : 0;
      bp.textContent = D.paid ? (on ? (F ? 'Sur tes vidéos : ' : 'On your videos: ') + on.name : F ? 'Sur tes vidéos : aucun' : 'On your videos: none') + (F ? '. Les autres se gagnent en exportant.' : '. Win the others by exporting.')
        : w ? (F ? '« ' + w.name + ' » t’attend encore ' + h + ' h : passe Pro pour le garder.' : '“' + w.name + '” waits ' + h + ' more h: go Pro to keep it.') : F ? 'Un export sur trois en fait tomber un. Avec Pro, tu les gardes.' : 'One export in three drops one. With Pro, you keep them.'; };
    let name = null; const draw = () => { if (D.user) badges(); const u = D.user, p = D.plan(); if (!u) return; const n = u.displayName || u.email.split('@')[0]; if (name !== null && name !== n) open(false); name = n;
      nm.textContent = n; nm.className = 'nm' + long(n); pl.textContent = planName(p); pl.className = 'pl ' + p; box.classList.toggle('free', !D.paid); box.classList.toggle('nopw', !u.hasPassword); ed.setAttribute('aria-label', fr() ? 'Changer mon pseudo ou ma photo' : 'Change my name or photo');
      // « Stalak Pro · renouvellement le 26 janvier · » : the pass already says the plan
      let x = $('#apSubT').textContent.replace(/\s*·\s*$/, ''); const y = x.replace(/^Stalak [^·]+·\s*/, ''); x = y || x; v.textContent = x.charAt(0).toUpperCase() + x.slice(1); };
    D.change(draw); new MutationObserver(draw).observe($('#apSubT'), { childList: true, characterData: true, subtree: true }); f.addEventListener('submit', () => { setTimeout(draw, 700); }); new MutationObserver(() => { if (box.hidden) open(false); else draw(); }).observe(box, { attributes: true, attributeFilter: ['hidden'] }); draw();
  }
  const all = () => { dress(); account(); }, was = V2.ready; V2.ready = () => { if (was) was(); all(); }; if (V2.got) all();
})();
