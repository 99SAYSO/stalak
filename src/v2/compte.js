/* ---------- the pages of the account over the V2: what the sheet compte.css cannot do alone ----------
   The mascot who holds up a pass above « Crée ton compte », and the e-mail kept folded under Google: one tap for most people, the fields for the others. */
(() => {
  const $ = s => document.querySelector(s);
  function dress() {
    const box = $('#apLogin'), card = box && box.querySelector('.ap-auth'), form = $('#apStepForm'), soc = $('#apSocial'); if (!card || !form || !soc || box.querySelector('.v2m')) return;
    const m = new Image(625, 614); m.className = 'v2m'; m.alt = ''; m.decoding = 'async'; m.src = 'a/m-passe.webp'; card.before(m);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'linkbtn v2mail'; soc.after(b);
    const say = () => { b.textContent = document.documentElement.lang === 'en' ? 'Use my e-mail instead' : 'Plutôt avec mon e-mail'; }; say(); new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', () => { form.classList.add('v2open'); const f = [...form.querySelectorAll('form')].find(x => !x.hidden), i = f && f.querySelector('input'); if (i) i.focus(); });
    // folded again each time the page is opened anew, unless an address is already there
    new MutationObserver(() => { if ($('#acctPage').hidden && !$('#apInMail').value && !$('#apUpMail').value) form.classList.remove('v2open'); }).observe($('#acctPage'), { attributes: true, attributeFilter: ['hidden'] });
  }
  const was = V2.ready; V2.ready = () => { if (was) was(); dress(); }; if (V2.got) dress();
})();
