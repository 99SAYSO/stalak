/* « back »: the swipe of an iPhone, the button of an Android, the arrow of a browser. The V2 is one page whose screens follow one another: without this, back left the site or loaded it again,
   with an edit in hand (found on 29/12, the first evening).
   Each step inside the app is a step of the browser's history. Back takes off what is on top, one screen each time. On the home with nothing open it leaves, as on any site.
   A step is laid while the person is touching the page, never by itself: Safari and Chrome jump over the ones a page lays alone, and back would leave the site.
   The pages of the V1 (the account, the help) lay their own steps and close themselves when these are taken off: they are left alone. */
const Retour = (() => {
  const H = history, push = H.pushState.bind(H), swap = H.replaceState.bind(H), theirs = s => 'apD' in s || 'hp' in s || 'm2s' in s;
  let on = H.state || {}, at = on.v2 | 0, before = H.length - at - 1, app = null, due = false, hand = -1e9;   // on: the step we are on, at: its place, before: how many pages this tab saw before this one
  // every step knows its place, the V1's too
  const lay = H.pushState = (s, t, u) => { const x = Object.assign({}, s, { v2: at + 1 }); push(x, t, u); on = x; at++; before = H.length - at - 1; };
  H.replaceState = (s, t, u) => { const x = Object.assign({}, s, { v2: at }); swap(x, t, u); on = x; };
  if (on.v2 == null) H.replaceState(on, '');
  const touched = () => { const a = navigator.userActivation; return !!a && a.isActive || performance.now() - hand < 1000; };
  // the screen has changed: as many steps as there are screens to go back through. One too many is not a harm: each « back » takes off one screen, whatever the steps
  // by « lay » and not by H.pushState: what counts the pages of the site (Cloudflare, Google) puts itself on H.pushState, and a screen is not a page
  function step(){ if (due || !app) return; due = true; queueMicrotask(() => { due = false; if (!touched() || app.under()) return; try { for (const n = app.deep(); at < n;) lay(null, '', location.pathname + location.search); } catch(e){ console.warn('step', e); } }); }
  // nothing is open, the person leaves: the steps still under this one are jumped over. No page before this one: the first step, where the phone closes the tab
  function out(){ const n = before > 0 ? at + 1 : at; if (n) H.go(-n); }
  for (const k of ['click', 'keydown']){ document.addEventListener(k, () => { hand = performance.now(); }, true); document.addEventListener(k, step); }
  addEventListener('popstate', e => { const was = at, from = on; on = e.state || {};
    if (on.v2 == null){ at = was + 1; return H.replaceState(on, ''); }   // a link to a place of this same page: a step laid by the browser
    at = on.v2; if (at >= was || theirs(from) || !app) return;
    if (app.deep() < 1) return out(); app.up(e); step(); });
  return { set(o){ app = o; }, step, get at(){ return at; }, get before(){ return before; } };
})();
