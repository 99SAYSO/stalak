/* Stalak account client (plain JS, no framework).
   window.StalakAccount:
     me()                 -> Promise<{user, session, entitlements, subscription}>
                             user: {id, email, lang, displayName, avatarUrl, hasPassword, passwordSetAt, emailVerified, providers}
                             entitlements: {plan: 'free'|'pro'|'creator', features: [...], limits: {...}} (functions/_lib/entitlements.js)
     has(feature)         -> bool: the plan unlocks this feature ('nowm', 'clip', 'fx', 'text', 'filters', 'lyrics': Pro;
                             'pack5', 'pack10', 'pack30', 'cloud', 'human': Creator Plus); the table is on the server
                             session: {method, recentCode} (recentCode: may set a password without the old one)
     providers()          -> Promise<['google'|'microsoft'|'apple', …]>  (only those configured on the server)
     signup(email, password[, displayName]) -> Promise<{needCode, expiresIn}> (a code is mailed; error email_taken…)
     signupVerify(email, code)  -> Promise<state>   (account made, signed in)
     login(email, password)     -> Promise<state | {needCode: true}> (needCode: new browser, a code is mailed)
     loginVerify(email, code)   -> Promise<state>
     forgot(email)              -> Promise<{needCode}>   (same answer whether the account exists or not)
     resetCheck(email, code)    -> Promise<{codeOk}>     (checks the code, keeps it)
     reset(email, code, password) -> Promise<state>      (new password, signed in)
     oauthUrl(provider, to, popup) -> the address that starts Google / Apple / Microsoft sign-in (to: 'account' | 'pro')
     setPassword(password[, currentPassword]) -> Promise<state>
     updateProfile({displayName}) -> Promise<state>
     uploadAvatar(blob)   -> Promise<state>   (blob: image/jpeg | image/webp | image/png, at most 80 KB)
     removeAvatar()       -> Promise<state>
     logout()
     checkout(plan, interval) -> opens the Paddle overlay; plan = 'pro' | 'creator', interval = 'month' | 'year'
                             (checkout('month') / checkout('year') = Pro, the older call)
     portal()             -> Promise<{url, cancelUrl, updatePaymentUrl}> (manage / cancel)
     changePlan(plan, interval[, preview]) -> Promise<{kind: 'up'|'down', from, to, amount?, currency?, effectiveAt?}>: a subscriber
                             moves to another plan on the same subscription (up: now, prorated; down: at the renewal); preview: the price only
     deleteAccount()
     projects.list() / get(id) / save(id, name, state[, fileIds]) / remove(id)   (name null: the name online is kept)
     projects.listAll()   -> Promise<{projects, storage: {available, used, quota, partSize, maxFile}}>
     projects.rename(id, name)
     projects.setCover(id, blob) -> Promise<{coverUrl}>  (the Galerie's picture; listAll() gives each project's coverUrl)
     cloud.available()    -> Promise<bool>  (the server has its R2 storage: online saving with media)
     cloud.fingerprint(file) -> Promise<id>  (same file = same id: not sent twice)
     cloud.upload(projectId, file, fileId, {onProgress(bytes), onRetry(n, err), signal}) -> Promise<{fileId, skipped}>
     cloud.download(projectId, {id, name, type, size, lastModified}, {onProgress(bytes), onRetry, signal}) -> Promise<File>
     onChange(cb)         -> unsubscribe function; cb(state) on every state change
     checkoutOpen         -> true while Paddle's checkout window is open
     event(name[, extra]) -> counts one anonymous step of the funnel (POST /api/event; never fails, nothing about the person):
                             'export_start' | 'export_ok' | 'export_fail' ({cat: 'memory'|'decoder'|'hidden'|'cancel'|'other'}) |
                             'pro_offer' (the Pro offer after the 1st video) | 'ad_offer' (ad asked) | 'ad_shown' (ad really on
                             screen) | 'ad_ok' | 'plans_open' ({why}) | 'checkout_open'; {ios: true} is added on iPhone / iPad
     state                -> last known state
   Errors are thrown as Error objects with .code (server "error" field) and .status. */
(function () {
  'use strict';
  var FREE = { plan: 'free', features: ['unlimited'], limits: {}, outro: false, cloudSave: false, clipMode: false, autoLyrics: false, packs: false };
  var state = { user: null, session: null, entitlements: FREE, subscription: null, badges: { starter: [], owned: [], keep: false, pending: [] }, stats: { spotifyTracking: false } };
  // a server from before the 30/10 offer sends no features list: its Pro had everything
  var OLD_PRO = ['nowm', 'clip', 'fx', 'text', 'filters', 'lyrics', 'pack5', 'pack10', 'pack30', 'packs', 'cloud', 'human', 'nologo', 'unlimited'];
  function has(feature) {
    var e = state.entitlements || FREE;
    if (Array.isArray(e.features)) return e.features.indexOf(feature) >= 0;
    return e.plan === 'pro' && OLD_PRO.indexOf(feature) >= 0;
  }
  var listeners = [];
  var configPromise = null;
  var paddlePromise = null;
  var checkoutOpen = false;   // Paddle's window is on screen

  // the language the person uses Stalak in (the page's): French only for a page in French, English otherwise
  // (the United States first: e-mails and the payment window in English by default)
  function lang() {
    var l = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
    return l.indexOf('fr') === 0 ? 'fr' : 'en';
  }

  function api(method, path, body, rawType) {
    var opts = { method: method, credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } };
    if (rawType) {
      opts.headers['Content-Type'] = rawType;
      opts.body = body;
    } else if (method !== 'GET') {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body || {});
    }
    return fetch('/api/' + path, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error(data.message || ('HTTP ' + res.status));
          err.code = data.error || 'http_' + res.status;
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function setState(next) {
    var before = JSON.stringify(state);
    state = { user: next.user || null, session: next.session || null, entitlements: next.entitlements || FREE, subscription: next.subscription || null,
      // 2/12 (Comptes): the badge collection, { starter: [ids], owned: [ids], keep: bool }; signed out: nothing
      badges: next.badges || { starter: [], owned: [], keep: false, pending: [] },
      // 3/12 (Comptes): { spotifyTracking }: the weekly Spotify figures really run (the robot's key is set)
      stats: next.stats || (state && state.stats) || { spotifyTracking: false } };
    if (JSON.stringify(state) !== before) {
      listeners.slice().forEach(function (cb) { try { cb(state); } catch (e) { console.error(e); } });
    }
    return state;
  }

  function me() {
    return api('GET', 'me').then(function (d) { whyAsk = d && d.cancelAsk || null; return setState(d); })
      .then(function (st) { sendSource(st); whyMaybe(); return st; });
  }

  // ---- 2/12 (Comptes, functions/_lib/trialmail.js): « Pourquoi tu arrêtes ? » ----
  // After a cancel not answered yet, /api/me gives cancelAsk. The card shows only when the person comes back to Stalak from
  // « Gérer mon abonnement » (Paddle's page) within 2 hours: the cancel started from Stalak. Otherwise the server sends one
  // short e-mail instead. One question, optional: closing it (×) counts as « skipped » and it is never asked again.
  var whyAsk = null, whyShown = false, WHY_FLAG = 'stalak:portal';
  var WHY_T = {
    en: { title: 'Why are you stopping?', lead: 'One question, optional. Counted without your name or email.', more: 'Tell me more (optional)', send: 'Send', close: 'Close',
      thanks: 'Thanks, got it. It really helps.', err: 'That didn’t work. Try again.',
      r: { too_expensive: 'Too expensive', just_trying: 'I just wanted to try it / I don’t need it right now', phone_issue: 'It doesn’t work well on my phone',
        missing_feature: 'Something is missing', found_other: 'I found something else', other: 'Other' } },
    fr: { title: 'Pourquoi tu arrêtes ?', lead: 'Une seule question, facultative. Comptée sans ton nom ni ton e-mail.', more: 'Dis-m’en plus (facultatif)', send: 'Envoyer', close: 'Fermer',
      thanks: 'Merci, c’est noté. Ça m’aide vraiment.', err: 'Ça n’a pas marché. Réessaie.',
      r: { too_expensive: 'Trop cher', just_trying: 'Je voulais juste essayer / pas besoin maintenant', phone_issue: 'Ça ne marche pas bien sur mon téléphone',
        missing_feature: 'Il manque quelque chose', found_other: 'J’ai trouvé autre chose', other: 'Autre' } }
  };
  function fromPortal() {
    try { var t = Number(sessionStorage.getItem(WHY_FLAG) || 0); return t > 0 && Date.now() - t < 2 * 3600e3; } catch (e) { return false; }
  }
  function whyMaybe() {
    if (!whyAsk || whyShown || !fromPortal() || !document.body) return;
    whyShown = true;
    try { sessionStorage.removeItem(WHY_FLAG); } catch (e) {}
    whyCard(whyAsk);
  }
  function whyCard(ask) {
    var T = WHY_T[lang()], chosen = null, d = document;
    var ink = '#0a0d14', sky = '#1f6fd6', ice = '#eef7ff';
    function el(tag, css, text) { var e = d.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
    var box = el('div', 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom));pointer-events:none');
    var card = el('section', 'pointer-events:auto;position:relative;width:100%;max-width:440px;max-height:85vh;overflow:auto;box-sizing:border-box;background:#fff;color:' + ink + ';border:3px solid ' + ink + ';border-radius:20px;box-shadow:0 5px 0 ' + ink + ';padding:18px 18px 16px;font:16px/1.45 Rubik,system-ui,sans-serif');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-labelledby', 'stalakWhyT');
    var h = el('h2', 'margin:0 40px 4px 0;font:900 22px/1.15 "Lilita One",Rubik,system-ui,sans-serif', T.title); h.id = 'stalakWhyT';
    var x = el('button', 'position:absolute;top:10px;right:10px;width:40px;height:40px;border:3px solid ' + ink + ';border-radius:50%;background:#fff;color:' + ink + ';font:700 20px/1 system-ui;cursor:pointer', '×');
    x.type = 'button'; x.setAttribute('aria-label', T.close);
    var lead = el('p', 'margin:0 0 12px;font-size:14px;color:#3f5170', T.lead), list = el('div', ''), more = el('div', 'display:none;margin:4px 0 0');
    var lab = el('label', 'display:block;font-size:14px;font-weight:600;margin:0 0 4px', T.more), ta = el('textarea', 'width:100%;height:64px;min-height:0;max-height:none;resize:none;box-sizing:border-box;font:inherit;border:3px solid ' + ink + ';border-radius:12px;padding:8px 10px');
    ta.rows = 2; ta.maxLength = ask.textMax || 120; ta.id = 'stalakWhyX'; lab.htmlFor = 'stalakWhyX'; more.append(lab, ta);
    var send = el('button', 'display:block;width:100%;margin:10px 0 0;min-height:48px;font:800 17px/1 Rubik,system-ui;background:' + sky + ';color:#fff;border:3px solid ' + ink + ';border-radius:14px;box-shadow:0 4px 0 ' + ink + ';cursor:pointer;opacity:.5', T.send);
    send.type = 'button'; send.disabled = true;
    var msg = el('p', 'margin:8px 0 0;font-weight:700;min-height:1.2em'); msg.setAttribute('role', 'status');
    var btns = [];
    (ask.reasons || []).forEach(function (k) {
      if (!T.r[k]) return;
      var b = el('button', 'display:block;width:100%;text-align:left;margin:0 0 8px;min-height:46px;padding:10px 14px;font:700 15px/1.3 Rubik,system-ui;border:3px solid ' + ink + ';border-radius:14px;background:' + ice + ';color:' + ink + ';cursor:pointer', T.r[k]);
      b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.onclick = function () {
        chosen = k;
        btns.forEach(function (o) { var on = o === b; o.setAttribute('aria-pressed', on ? 'true' : 'false'); o.style.background = on ? sky : ice; o.style.color = on ? '#fff' : ink; });
        more.style.display = (ask.textFor || []).indexOf(k) >= 0 ? 'block' : 'none';
        send.disabled = false; send.style.opacity = '1';
      };
      btns.push(b); list.append(b);
    });
    function done() { setTimeout(function () { box.remove(); }, 2200); }
    send.onclick = function () {
      if (!chosen) return;
      send.disabled = true;
      api('POST', 'account/cancel-why', { r: chosen, x: more.style.display === 'none' ? '' : ta.value })
        .then(function () { whyAsk = null; card.replaceChildren(h, el('p', 'margin:6px 0 0;font-weight:700', T.thanks)); done(); })
        .catch(function () { msg.textContent = T.err; send.disabled = false; });
    };
    x.onclick = function () { whyAsk = null; box.remove(); api('POST', 'account/cancel-why', { r: 'skip' }).catch(function () {}); };
    card.append(x, h, lead, list, more, send, msg); box.append(card); d.body.append(box);
    try { btns[0] && btns[0].focus({ preventScroll: true }); } catch (e) {}
  }
  // back from Paddle's page (another tab, or the same one): ask the server again; Paddle's message can take a few seconds
  var whyChecks = 0;
  function whyRecheck() {
    if (whyShown || !fromPortal() || document.visibilityState === 'hidden' || ++whyChecks > 3) return;
    me().catch(function () {});
    setTimeout(function () { if (!whyShown) me().catch(function () {}); }, 6000);
  }
  try { document.addEventListener('visibilitychange', whyRecheck); window.addEventListener('pageshow', whyRecheck); } catch (e) {}
  // a new account (made less than an hour ago): where this browser first came from (src/app.js FIRST_SRC), sent once
  var sourceSent = false;
  function sendSource(st) {
    try {
      if (sourceSent || !st.user || !st.user.createdAt || Date.now() - Date.parse(st.user.createdAt) > 3600e3) return;
      var src = localStorage.getItem('stalak:src');
      if (!src) return;
      sourceSent = true;
      api('POST', 'account/source', { source: src }).catch(function () {});
    } catch (e) {}
  }

  function config() {
    if (!configPromise) configPromise = api('GET', 'config').catch(function (e) { configPromise = null; throw e; });
    return configPromise;
  }

  function loadPaddle(cfg) {
    if (paddlePromise) return paddlePromise;
    paddlePromise = new Promise(function (resolve, reject) {
      if (!cfg.paddle.clientToken) { reject(Object.assign(new Error('Payments are not configured yet.'), { code: 'not_configured' })); return; }
      var s = document.createElement('script');
      s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
      s.async = true;
      s.onload = function () {
        var P = window.Paddle;
        if (cfg.paddle.environment === 'sandbox') P.Environment.set('sandbox');
        P.Initialize({ token: cfg.paddle.clientToken, eventCallback: onPaddleEvent });
        resolve(P);
      };
      s.onerror = function () { paddlePromise = null; reject(Object.assign(new Error('Could not load the payment window.'), { code: 'paddle_load_failed' })); };
      document.head.appendChild(s);
    });
    return paddlePromise;
  }

  // After payment the webhook changes the account's plan a few seconds later: poll /api/me until it is the plan bought.
  var buying = null;
  function waitForPlan(tries) {
    if ((buying && state.entitlements.plan === buying) || tries <= 0) { buying = null; return; }
    setTimeout(function () { me().then(function () { waitForPlan(tries - 1); }, function () { waitForPlan(tries - 1); }); }, 2000);
  }

  var loadedWait = null, CHECKOUT_WAIT_MS = 12000;
  /* report of 7/11, n°8: where the payment window is closed without buying. The furthest step reached is kept while the window
     is open, and sent once on « closed » without « completed » (anonymous counter, event 'checkout_close' {stage}):
       'price'  only saw the price (nothing changed);
       'info'   changed their details (e-mail, country, postcode, company…);
       'method' chose a payment way (card, PayPal, Apple Pay…);
       'try'    tried to pay (payment started, failed or refused).
     (24/11, Chef « suite Clarity ») Stalak gives Paddle the account's e-mail (customer: { email }): Paddle then sends
     « checkout.customer.created » (and may send « customer.updated ») by itself as soon as the window opens. Before, that
     counted as « after the e-mail » with nothing typed. Now the first customer data Paddle sends is only the starting point:
     'info' needs data DIFFERENT from it (the person really changed something). « completed » = 'checkout_done'. */
  var coStage = null, coDone = false, coWho = null;
  var CO_RANK = { price: 0, info: 1, method: 2, 'try': 3 };
  var CO_WHO = ['checkout.customer.created', 'checkout.customer.updated'];
  var CO_TRY = ['checkout.payment.initiated', 'checkout.payment.failed', 'checkout.payment.error'];
  function coUp(stage) { if (coStage && CO_RANK[stage] > CO_RANK[coStage]) coStage = stage; }
  function coSig(d) {   // what the person can change in the first step, without keeping it anywhere
    var c = (d && d.customer) || {}, a = c.address || {}, b = c.business || {};
    return [c.email, a.country_code, a.postal_code, a.region, a.city, a.first_line, b.name, b.tax_identifier].map(function (x) { return x == null ? '' : String(x).toLowerCase(); }).join('|');
  }
  function onPaddleEvent(ev) {
    var n = ev && ev.name;
    if (n === 'checkout.loaded') { coStage = 'price'; coDone = false; coWho = null; }
    else if (coStage && CO_WHO.indexOf(n) >= 0) {
      var sig = coSig(ev.data);
      if (coWho === null) coWho = sig;              // Paddle filled it in itself: the starting point, not a change
      else if (sig !== coWho) { coWho = sig; coUp('info'); }
    }
    else if (coStage && n === 'checkout.payment.selected') coUp('method');
    else if (coStage && CO_TRY.indexOf(n) >= 0) coUp('try');
    else if (n === 'checkout.completed' && !coDone) { coDone = true; event('checkout_done'); purchased(ev.data || {}); }
    else if (n === 'checkout.closed' && coStage && !coDone) { event('checkout_close', { stage: coStage }); coStage = null; }
    if (n === 'checkout.closed') coStage = null;
    if (ev && ev.name === 'checkout.loaded' && loadedWait) loadedWait(true);
    if (ev && ev.name === 'checkout.error' && loadedWait) loadedWait(false, Object.assign(new Error('The payment window did not open.'), { code: 'paddle_blocked' }));
    if (ev && ev.name === 'checkout.closed') { checkoutOpen = false; if (loadedWait) loadedWait(true); }
    if (ev && ev.name === 'checkout.completed') waitForPlan(20);
  }

  var PLANS = ['pro', 'creator'];

  /* Comptes (23/11): after a purchase seen by the page. GA4 « achat » (only after « Accepter », consent.js), and the event
     « stalak:purchase » for the app's « Bienvenue dans Stalak Pro » screen (detail: plan, interval, offer, trial, upgrade). The account
     becomes Pro a few seconds later (waitForPlan); « stalak:plan » is not needed: listen to StalakAccount.onChange too. */
  var buyingInfo = null;
  function purchased(d) {
    var info = buyingInfo || {}, t = d.totals || {}, cur = d.currency_code || (d.currency && d.currency.code) || null;
    try { if (window.StalakConsent) window.StalakConsent.track('achat', { formule: info.plan || null, periode: info.interval || null, offre: info.kind || 'normal',
      value: t.total != null ? Number(t.total) : undefined, currency: cur || undefined, transaction_id: d.transaction_id || undefined }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('stalak:purchase', { detail: { plan: info.plan || null, interval: info.interval || null, offer: info.kind === 'offer1', trial: info.kind === 'trial', upgrade: info.kind === 'upgrade' } })); } catch (e) {}
    buyingInfo = null;
  }

  /* ---- anonymous counters of the funnel (dashboard): visit → export → ad → plans page → payment window → payment ---- */
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // report of 7/11, n°2: the source of this visit (the page's VISIT_SRC, for this tab only) goes with each step, for the
  // anonymous funnel per source of the dashboard
  // 3/12 (tableau de bord v2): the version of Stalak of this page (<meta name="stalak-version">, from the VERSION file)
  var AV = (function () { try { var m = document.querySelector('meta[name="stalak-version"]'); return m && /^v[0-9]{1,3}$/.test(m.content) ? m.content : null; } catch (e) { return null; } })();
  var visitSrc = null;
  function setSource(v) { visitSrc = typeof v === 'string' && v.length <= 60 ? v : null; }
  function event(name, extra) {
    try {
      // 23/11: the same step in GA4, only after « Accepter » (consent.js); the anonymous counter below stays
      try { if (window.StalakConsent) window.StalakConsent.counter(String(name), extra); } catch (e) {}
      var b = { name: String(name) }; if (IOS) b.ios = true; if (visitSrc) b.src = visitSrc; if (AV) b.av = AV; if (navigator.webdriver) b.wd = 1;   // 23/12: a page driven by a program is not counted
      if (extra && typeof extra === 'object') { if (extra.cat) b.cat = String(extra.cat); if (extra.why) b.why = String(extra.why); if (extra.vid) b.vid = String(extra.vid); if (extra.stage) b.stage = String(extra.stage);
        if (typeof extra.wm === 'boolean') b.wm = extra.wm;
        if (extra.ab === 'a' || extra.ab === 'b') b.ab = extra.ab;   // 2/12 (App): the version of the phone's home screen (A/B test), nothing else
        if (typeof extra.ms === 'number' && isFinite(extra.ms) && extra.ms >= 0) b.ms = Math.round(extra.ms);   // 26/11: step_preview, ms since the arrival   // 26/11: the finished video has the watermark or not (« Essais Pro »)
        // (7/11) the details of a failed export: short words only (the server keeps the ones of its closed lists)
        if (extra.x && typeof extra.x === 'object') { b.x = {}; for (var k in extra.x) if (typeof extra.x[k] === 'string' && extra.x[k].length <= 12 && /^[a-z0-9]+$/.test(k)) b.x[k] = extra.x[k]; } }
      // a finished video (with the visit number): the session goes along so that the owner's and the test accounts are left out
      // of « vidéos par personne » (the server keeps nothing about the account); the other steps stay without it
      // (26/11) the steps of the editor too (step_*): a signed-in account's takes are counted for the reminder of an unfinished
      // project (only with its e-mail consent); the step counters themselves stay anonymous
      fetch('/api/event', { method: 'POST', credentials: b.vid || /^step_/.test(b.name) ? 'same-origin' : 'omit', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
        .catch(function () {});
    } catch (e) {}
  }

  /* ---- Cloudflare Turnstile (anti-robot) on « Créer un compte » and « Mot de passe oublié », only when the server has the
     keys (config.auth.turnstile = the public site key). Mostly invisible: a box appears only when Cloudflare needs a tap. ---- */
  var tsPromise = null, tsBox = null, tsId = null;
  function loadTurnstile() {
    if (tsPromise) return tsPromise;
    tsPromise = new Promise(function (resolve, reject) {
      if (window.turnstile) { resolve(window.turnstile); return; }
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = function () { resolve(window.turnstile); };
      s.onerror = function () { tsPromise = null; reject(Object.assign(new Error('Could not load the robot check.'), { code: 'captcha_load_failed' })); };
      document.head.appendChild(s);
    });
    return tsPromise;
  }
  // a fresh token for `action` ('signup' | 'forgot'), or null when Turnstile is off
  function turnstileToken(action) {
    return config().then(function (cfg) {
      var key = cfg.auth && cfg.auth.turnstile;
      if (!key) return null;
      return loadTurnstile().then(function (T) {
        return new Promise(function (resolve, reject) {
          if (!tsBox) {
            tsBox = document.createElement('div');
            tsBox.className = 'st-ts';
            tsBox.setAttribute('style', 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;max-width:calc(100vw - 32px)');
            document.body.appendChild(tsBox);
          }
          if (tsId != null) { try { T.remove(tsId); } catch (e) {} tsId = null; }
          var done = false, timer = setTimeout(function () { if (!done) { done = true; reject(Object.assign(new Error('Robot check timed out.'), { code: 'captcha_failed' })); } }, 60000);
          var end = function (fn, v) { if (done) return; done = true; clearTimeout(timer); try { T.remove(tsId); } catch (e) {} tsId = null; fn(v); };
          tsId = T.render(tsBox, {
            sitekey: key, action: action, appearance: 'interaction-only', language: lang(),
            callback: function (t) { end(resolve, t); },
            'error-callback': function () { end(reject, Object.assign(new Error('Robot check failed.'), { code: 'captcha_failed' })); },
            'expired-callback': function () {}
          });
        });
      });
    });
  }
  /* checkout(plan, interval, opts): opts.kind = 'trial' (7 free days of Pro, only with entitlements.trialEligible) or 'offer1'
     (« Retire le filigrane pour 1 € »: 7 days of Pro for 1 €, then Pro monthly; only with entitlements.offer1Eligible)
     or 'upgrade' (30/12: Creator Plus during that week, at its usual price; only with subscription.buyNow. Once it is paid the
     server stops the week, functions/_lib/weekup.js);
     opts.methods = the payment ways to show (Paddle allowedPaymentMethods, e.g. ['apple_pay'], ['google_pay'], ['card'],
     ['paypal']): Paddle shows only these, when they exist for this price and country (else its usual list). */
  function checkout(plan, interval, opts) {
    opts = opts || {};
    if (opts.trial === true && !opts.kind) opts.kind = 'trial';   // the app's call (app/essai-pro): { trial: true }
    if (plan === 'month' || plan === 'year') { interval = plan; plan = 'pro'; }   // the older call
    if (opts.kind === 'offer1') { plan = 'pro'; interval = 'month'; }
    // 3/12 (Partenaires): opts.partner = a partner's code (« COA ») or link (« ref:coa »): −35 % on the first month of Pro or
    // Creator Plus, monthly, never with the free trial; the server prepares the payment (POST /api/partner/checkout)
    if (opts.partner) { interval = 'month'; opts.kind = 'partner'; }
    if (plan === 'basic') plan = 'pro'; else if (plan === 'max') plan = 'creator';   // names of the earlier offer
    if (PLANS.indexOf(plan) < 0 || (interval !== 'month' && interval !== 'year')) {
      return Promise.reject(Object.assign(new Error('plan: pro or creator; interval: month or year'), { code: 'invalid_plan' }));
    }
    return Promise.all([config(), state.user ? state : me()]).then(function (r) {
      var cfg = r[0], st = r[1];
      if (!st.user) throw Object.assign(new Error('Sign in first.'), { code: 'not_logged_in', status: 401 });
      var p = cfg.paddle.prices[plan], priceId = p && typeof p === 'object' ? p[interval] : null;
      // 23/11: the free trial and the 1 € offer have their own Paddle prices (the server checks the right to them again)
      if (opts.kind === 'partner') priceId = 'partner';
      // 4/12: the free trial of Creator Plus too, monthly or yearly: config.paddle.prices.creatorTrial[interval]
      else if (opts.kind === 'trial') priceId = plan === 'pro' && cfg.paddle.prices.proTrial ? cfg.paddle.prices.proTrial[interval]
        : plan === 'creator' && cfg.paddle.prices.creatorTrial ? cfg.paddle.prices.creatorTrial[interval] || null : null;
      else if (opts.kind === 'offer1') priceId = cfg.paddle.prices.proOffer1 || null;
      // 10/12: no more free trial (server TRIAL_OFFER = "0": no trial prices in the config): a button still asking for the trial
      // buys directly, at the same price
      if (opts.kind === 'trial' && !priceId) { priceId = p && typeof p === 'object' ? p[interval] : null; opts = Object.assign({}, opts, { kind: 'normal' }); }
      buying = plan; buyingInfo = { plan: plan, interval: interval, kind: opts.kind || 'normal' };
      if (!priceId) throw Object.assign(new Error('Payments are not configured yet.'), { code: 'not_configured' });
      return loadPaddle(cfg).then(function (P) {
        checkoutOpen = true;
        event('checkout_open', { cat: interval === 'month' ? 'month' : 'year' });   // 10/12: the billing bought (monthly / yearly switch of the paywall)
        // 23/11: the measuring consent goes with the purchase (and the TikTok click id after « Accepter »): the server sends the
        // TikTok conversion only then (functions/_lib/conversions.js)
        var cd = { user_id: st.user.id };
        try { if (window.StalakConsent) { var c = window.StalakConsent.forCheckout(); cd.mc = c.mc; if (c.ttclid) cd.ttclid = c.ttclid; } } catch (e) {}
        // 25/11 (test payant): where this browser came from the first time (« ref:ttads »…), else this visit's source: the payment
        // is counted for that link on the dashboard (anonymous total; nothing about the person)
        try { var fs = localStorage.getItem('stalak:src') || visitSrc; if (fs && fs !== 'direct' && fs.length <= 60) cd.src = fs; } catch (e) { if (visitSrc && visitSrc !== 'direct') cd.src = visitSrc; }
        // 3/12: no « add a discount » field in Paddle's window: partner codes are typed on Stalak (checked once per account)
        var settings = { displayMode: 'overlay', locale: lang(), allowLogout: false, showAddDiscounts: false };   // the page's language, not the one at sign-up
        if (Array.isArray(opts.methods) && opts.methods.length) settings.allowedPaymentMethods = opts.methods.map(String);
        if (opts.kind === 'partner') {
          var pc = String(opts.partner), pb = /^ref:/.test(pc) ? { ref: pc.slice(4) } : { code: pc.toUpperCase() };
          pb.plan = plan; if (cd.src) pb.src = cd.src; if (cd.mc === 1 || cd.mc === 0) pb.mc = cd.mc; if (cd.ttclid) pb.ttclid = cd.ttclid;
          return api('POST', 'partner/checkout', pb).then(function (d) {
            P.Checkout.open({ transactionId: d.transactionId, customer: { email: st.user.email }, settings: settings });
            return waitFrame();
          }, function (e) { checkoutOpen = false; throw e; });
        }
        P.Checkout.open({
          items: [{ priceId: priceId, quantity: 1 }],
          customer: { email: st.user.email },
          customData: cd,
          settings: settings
        });
        return waitFrame();
      });
      // audit of 6/11, point 20: the window can be blocked (an ad blocker) after paddle.js loaded: no « checkout.loaded »
      // and no Paddle frame on the page after a while → a clear message instead of nothing
      function waitFrame() {
        return new Promise(function (resolve, reject) {
          var t = setTimeout(function () {
            loadedWait = null;
            var frame = document.querySelector('iframe[name="paddle_frame"], iframe.paddle-frame, iframe[src*="paddle.com"]');
            if (frame && frame.offsetParent !== null) resolve(); else { checkoutOpen = false; reject(Object.assign(new Error('The payment window did not open.'), { code: 'paddle_blocked' })); }
          }, CHECKOUT_WAIT_MS);
          loadedWait = function (ok, err) { clearTimeout(t); loadedWait = null; if (ok) resolve(); else reject(err); };
        });
      }
    });
  }

  /* 23/11, the 1 € offer: the two amounts written next to the button, in the person's currency, as Paddle will charge them
     (Paddle.PricePreview of the offer price, pri_01m85jpx3p0vmnxevfyysgtj1h): today (the 7 paid days) and then each month.
     24/11: the price (made by hand in Paddle by the Chef de projet) is 7,99 € a month in the euro countries and 7,99 $
     elsewhere, its trial 1 € / 1 $, taxes « automatic by country » (included in Europe, added in the United States).
     « then » is the monthly amount of the offer price itself, for the person's country (its override, else its base amount).
     Written by the page, short: « 1 € », « 7,99 € », « 1 $ », « 7,99 $ » (fr), « €1 », « $7.99 » (en): no « ,00 », no « US ».
     null when Paddle does not answer or gives a currency the price does not have: then the page does not show the offer
     (an amount that might be wrong is never written next to a payment button). */
  function offerMoney(minor, cur) {
    try {
      var f = new Intl.NumberFormat(lang() === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol' });
      var digits = f.resolvedOptions().maximumFractionDigits, v = Number(minor) / Math.pow(10, digits);
      if (v % 1 === 0) f = new Intl.NumberFormat(lang() === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: 0 });
      return f.format(v).replace(/\u202f/g, '\u00a0');
    } catch (e) { return null; }
  }
  function offerPrices() {
    return config().then(function (cfg) {
      var offer = cfg.paddle && cfg.paddle.prices && cfg.paddle.prices.proOffer1;
      if (!offer) return null;
      return loadPaddle(cfg).then(function (P) {
        return P.PricePreview({ items: [{ priceId: offer, quantity: 1 }] }).then(function (r) {
          var d = r && r.data, li = d && d.details && d.details.lineItems && d.details.lineItems[0];
          if (!li || !li.totals || !/^\d+$/.test(String(li.totals.total))) return null;
          var cur = String(d.currencyCode || '').toUpperCase(), country = String((d.address && d.address.countryCode) || '').toUpperCase(), pr = li.price || {};
          var up = null;
          (pr.unitPriceOverrides || []).forEach(function (o) {
            if (!up && o && o.unitPrice && String(o.unitPrice.currencyCode).toUpperCase() === cur && (o.countryCodes || []).indexOf(country) >= 0) up = o.unitPrice;
          });
          if (!up && pr.unitPrice && String(pr.unitPrice.currencyCode).toUpperCase() === cur) up = pr.unitPrice;
          if (!up || !/^\d+$/.test(String(up.amount))) return null;
          var today = offerMoney(li.totals.total, cur), then = offerMoney(up.amount, cur);
          return today && then ? { today: today, then: then, currency: cur } : null;
        });
      });
    }).catch(function () { return null; });
  }

  /* ---- online saving: the media files of a project (Stalak Pro). Big files go part by part (file.slice: never the whole
     file in memory), each request is tried again after a network error; downloads come back in 8 MB pieces (Range). ---- */
  var TRIES = 6, CHUNK = 8 * 1024 * 1024;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function aborted() { return Object.assign(new Error('aborted'), { code: 'aborted', status: 0 }); }
  function retriable(e) { return !e || e.code === 'network' || !e.status || e.status >= 500 || e.status === 429 || e.status === 408; }
  function withRetry(fn, o) {
    var n = 0;
    function attempt() {
      if (o.signal && o.signal.aborted) return Promise.reject(aborted());
      return fn().catch(function (e) {
        if ((e && e.code === 'aborted') || (o.signal && o.signal.aborted)) throw aborted();
        if (++n >= TRIES || !retriable(e)) throw e;
        if (o.onRetry) try { o.onRetry(n, e); } catch (x) {}
        return wait(Math.min(15000, 1000 * Math.pow(2, n - 1))).then(attempt);
      });
    }
    return attempt();
  }
  function httpErr(status, d) {
    var err = new Error((d && d.message) || ('HTTP ' + status));
    err.code = (d && d.error) || (status ? 'http_' + status : 'network'); err.status = status; err.data = d || {};
    return err;
  }
  // PUT of raw bytes with XMLHttpRequest: its upload progress events give the bytes sent (fetch cannot)
  function xhrPut(path, blob, onProg, signal) {
    return new Promise(function (resolve, reject) {
      if (signal && signal.aborted) { reject(aborted()); return; }
      var x = new XMLHttpRequest(), stop = function () { x.abort(); };
      x.open('PUT', '/api/' + path);
      x.setRequestHeader('Content-Type', 'application/octet-stream');
      x.setRequestHeader('Accept', 'application/json');
      x.upload.onprogress = function (e) { if (onProg) onProg(e.loaded); };
      var done = function () { if (signal) signal.removeEventListener('abort', stop); };
      x.onload = function () {
        done(); var d = {}; try { d = JSON.parse(x.responseText); } catch (e) {}
        if (x.status >= 200 && x.status < 300) resolve(d); else reject(httpErr(x.status, d));
      };
      x.onerror = x.ontimeout = function () { done(); reject(httpErr(0, { error: 'network' })); };
      x.onabort = function () { done(); reject(aborted()); };
      if (signal) signal.addEventListener('abort', stop);
      x.send(blob);
    });
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  // name, size, date and the first and last 64 KB: enough to know the same file again, without reading it all
  function fingerprint(file) {
    var K = 65536, head = file.slice(0, K), tail = file.size > K ? file.slice(Math.max(K, file.size - K)) : new Blob([]);
    return Promise.all([head.arrayBuffer(), tail.arrayBuffer()]).then(function (b) {
      var meta = new TextEncoder().encode([file.name, file.size, file.lastModified || 0, file.type || ''].join('|'));
      var all = new Uint8Array(meta.length + b[0].byteLength + b[1].byteLength);
      all.set(meta, 0); all.set(new Uint8Array(b[0]), meta.length); all.set(new Uint8Array(b[1]), meta.length + b[0].byteLength);
      return crypto.subtle.digest('SHA-256', all);
    }).then(function (d) { return 'f' + hex(d).slice(0, 39); });
  }
  function upload(projectId, file, fileId, o) {
    o = o || {};
    var base = 'projects/' + encodeURIComponent(projectId) + '/files', fpath = base + '/' + encodeURIComponent(fileId), done = 0;
    var report = function (extra) { if (o.onProgress) o.onProgress(Math.min(file.size, done + (extra || 0))); };
    function run(again) {
      return withRetry(function () { return api('POST', base, { fileId: fileId, name: file.name, type: file.type || '', size: file.size }); }, o).then(function (st) {
        if (st.status === 'ready') { done = file.size; report(); return { fileId: fileId, skipped: true }; }
        if (!st.multipart) {
          return withRetry(function () { return xhrPut(fpath, file, report, o.signal); }, o).then(function () { done = file.size; report(); return { fileId: fileId }; });
        }
        var have = st.uploadedParts || [], ps = st.partSize, n = st.parts, k = 0;
        done = have.reduce(function (s, p) { return s + Math.min(ps, file.size - (p - 1) * ps); }, 0); report();
        function next() {
          k++;
          if (k > n) return withRetry(function () { return api('POST', fpath + '/complete', {}); }, o);
          if (have.indexOf(k) >= 0) return next();
          var blob = file.slice((k - 1) * ps, Math.min(file.size, k * ps));
          return withRetry(function () { return xhrPut(fpath + '/parts/' + k, blob, report, o.signal); }, o)
            .then(function () { done += blob.size; report(); return next(); });
        }
        return next().then(function () { return { fileId: fileId }; });
      }).catch(function (e) {
        // the upload was dropped on the server side (too old): once more from the start
        if (!again && e && (e.code === 'not_found' || e.code === 'parts_missing' || e.code === 'already_uploaded')) { done = 0; return run(true); }
        throw e;
      });
    }
    return run(false);
  }
  function download(projectId, f, o) {
    o = o || {};
    var url = '/api/projects/' + encodeURIComponent(projectId) + '/files/' + encodeURIComponent(f.id), parts = [], off = 0;
    function piece() {
      if (off >= f.size) return Promise.resolve(new File(parts, f.name, { type: f.type === 'application/octet-stream' ? '' : f.type, lastModified: f.lastModified || Date.now() }));
      var end = Math.min(f.size, off + CHUNK) - 1;
      return withRetry(function () {
        return fetch(url, { credentials: 'same-origin', cache: 'no-store', signal: o.signal, headers: { Range: 'bytes=' + off + '-' + end } })
          .catch(function (e) { throw (o.signal && o.signal.aborted) ? aborted() : httpErr(0, { error: 'network' }); })
          .then(function (res) {
            if (res.status !== 206 && res.status !== 200) return res.json().catch(function () { return {}; }).then(function (d) { throw httpErr(res.status, d); });
            return res.blob().then(function (b) { return { b: b, whole: res.status === 200 }; });
          });
      }, o).then(function (r) {
        if (r.whole) { parts = [r.b]; off = f.size; } else { if (!r.b.size) throw httpErr(0, { error: 'network' }); parts.push(r.b); off += r.b.size; }
        if (o.onProgress) o.onProgress(Math.min(off, f.size));
        return piece();
      });
    }
    return piece();
  }

  window.StalakAccount = {
    get state() { return state; },
    get checkoutOpen() { return checkoutOpen; },
    me: me,
    config: config,
    has: has,
    providers: function () { return config().then(function (c) { return (c.auth && c.auth.providers) || []; }); },
    signup: function (email, password, displayName) {
      return turnstileToken('signup').then(function (t) {
        var b = { email: email, password: password, displayName: displayName || null, lang: lang() }; if (t) b.turnstile = t;
        return api('POST', 'auth/signup', b);
      });
    },
    signupVerify: function (email, code) { return api('POST', 'auth/signup/verify', { email: email, code: code, lang: lang() }).then(setState).then(function (st) { sendSource(st); return st; }); },
    login: function (email, password) {
      return api('POST', 'auth/login', { email: email, password: password, lang: lang() }).then(function (d) { return d.needCode ? d : setState(d); });
    },
    loginVerify: function (email, code) { return api('POST', 'auth/login/verify', { email: email, code: code }).then(setState); },
    forgot: function (email) {
      return turnstileToken('forgot').then(function (t) { var b = { email: email, lang: lang() }; if (t) b.turnstile = t; return api('POST', 'auth/forgot', b); });
    },
    resetCheck: function (email, code) { return api('POST', 'auth/reset', { email: email, code: code }); },
    reset: function (email, code, password) { return api('POST', 'auth/reset', { email: email, code: code, password: password }).then(setState); },
    oauthUrl: function (provider, to, popup) {
      return '/api/auth/oauth/' + encodeURIComponent(provider) + '/start?return=' + encodeURIComponent(location.pathname) +
        '&to=' + (to === 'pro' ? 'pro' : 'account') + '&lang=' + lang() + (popup ? '&popup=1' : '');
    },
    setPassword: function (password, currentPassword) {
      var b = { password: password };
      if (currentPassword) b.currentPassword = currentPassword;
      return api('POST', 'auth/password', b).then(setState);
    },
    updateProfile: function (fields) { return api('PATCH', 'me', fields).then(setState); },
    uploadAvatar: function (blob) { return api('PUT', 'me/avatar', blob, blob.type || 'image/jpeg').then(me); },
    removeAvatar: function () { return api('DELETE', 'me/avatar').then(me); },
    logout: function () { return api('POST', 'auth/logout').then(function () { return setState({}); }); },
    checkout: checkout, offerPrices: offerPrices, offerMoney: offerMoney,
    // 3/12 (Partenaires): partner(code) → { found, ref, name, code, pct: 35, available } for a typed code; partner() alone: the
    // partner of the link this browser came from (« ref:<ref> »), or { found: false }. Then checkout(plan, 'month', { partner: code
    // or 'ref:<ref>' }). A refusal comes back as code 'code_not_allowed' (data.reason: already_used | has_subscription | already_paid).
    partner: function (code) {
      var q = null;
      if (code) q = 'code=' + encodeURIComponent(String(code).trim().toUpperCase());
      else { try { var s = localStorage.getItem('stalak:src') || visitSrc; if (s && /^ref:[a-z0-9_-]{2,24}$/.test(s)) q = 'ref=' + encodeURIComponent(s.slice(4)); } catch (e) {} }
      return q ? api('GET', 'partner?' + q) : Promise.resolve({ found: false });
    },
    // 23/11: the onboarding answers (mobile redesign, point 13) and the monthly listeners given each week in « Stats ».
    // artist() → { profile, listeners: [{week, platform, listeners}], week, listenersDue }; saveArtist({artistName, genres,
    // onPlatforms, links: {spotify, appleMusic, soundcloud, instagram}, listenersNow, postsOn, blockers, listenersGoal, goals})
    // (only the fields given change); saveListeners(n[, week]) (this week by default; null removes it). Signed in only.
    artist: function () { return api('GET', 'artist'); },
    saveArtist: function (answers) { return api('PUT', 'artist', answers || {}); },
    saveListeners: function (n, week) { var b = { listeners: n }; if (week) b.week = week; return api('PUT', 'artist/listeners', b); },
    event: event, setSource: setSource,
    // 2/12 (Comptes, functions/_lib/badges.js): after a successful export, signed in: the server draws the drop.
    // exportId: a random id made once per export (8 to 64 letters, digits, - or _). Answer: { drop: null | { id, rarity,
    // isNew, kept, pendingUntil? }, keep, repeat?, limited?, preview? }. Free: pendingUntil = the badge waits until then. Signed out: not called (the app draws by itself, nothing kept).
    dropBadge: function (exportId) {
      return api('POST', 'badges/drop', { exportId: exportId }).then(function (d) {
        var b = state.badges, nb = null;
        if (d && d.drop && d.drop.kept && b.owned.indexOf(d.drop.id) < 0) nb = Object.assign({}, b, { owned: b.owned.concat(d.drop.id) });
        // (owner, 2/12 9 h 10) free: the badge waits 24 h (pendingUntil); taken if Pro or Creator Plus is bought in time
        if (d && d.drop && !d.drop.kept && d.drop.pendingUntil)
          nb = Object.assign({}, b, { pending: (b.pending || []).filter(function (p) { return p.id !== d.drop.id; }).concat({ id: d.drop.id, until: d.drop.pendingUntil }) });
        if (nb) {
          state = Object.assign({}, state, { badges: nb });
          listeners.slice().forEach(function (cb) { try { cb(state); } catch (e) { console.error(e); } });
        }
        return d;
      });
    },
    portal: function () { try { sessionStorage.setItem(WHY_FLAG, String(Date.now())); } catch (e) {} return api('POST', 'paddle/portal'); },
    // a subscriber moves to another plan (same subscription, the difference billed now): then wait for the webhook
    changePlan: function (plan, interval, preview) {
      if (preview) return api('POST', 'paddle/change', { plan: plan, interval: interval, preview: true });
      return api('POST', 'paddle/change', { plan: plan, interval: interval }).then(function (d) { if (d.kind !== 'down') { buying = plan; waitForPlan(20); } return d; });
    },
    deleteAccount: function () { return api('DELETE', 'account', { confirm: true }).then(function () { return setState({}); }); },
    projects: {
      list: function () { return api('GET', 'projects').then(function (d) { return d.projects; }); },
      get: function (id) { return api('GET', 'projects/' + encodeURIComponent(id)); },
      // the Galerie's cover: a small JPEG / WebP picture (64 KB at most) → {coverUrl}
      setCover: function (id, blob) { return api('PUT', 'projects/' + encodeURIComponent(id) + '/cover', blob, blob.type || 'image/jpeg'); },
      save: function (id, name, projectState, fileIds) {
        var b = { name: name, state: projectState }; if (fileIds) b.files = fileIds;
        return api('PUT', 'projects/' + encodeURIComponent(id), b);
      },
      remove: function (id) { return api('DELETE', 'projects/' + encodeURIComponent(id)); },
      listAll: function () { return api('GET', 'projects'); },
      rename: function (id, name) { return api('PATCH', 'projects/' + encodeURIComponent(id), { name: name }); }
    },
    cloud: {
      available: function () { return config().then(function (c) { return !!(c.features && c.features.cloudSave); }); },
      fingerprint: fingerprint,
      upload: upload,
      download: download
    },
    onChange: function (cb) {
      listeners.push(cb);
      return function () { listeners = listeners.filter(function (x) { return x !== cb; }); };
    }
  };
})();
