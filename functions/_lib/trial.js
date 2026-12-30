// The free trial of Stalak Pro (owner's decision of 23/11), Comptes:
//   - 7 days, card asked at the start by Paddle, Stalak Pro (monthly and yearly);
//   - 4/12 (owner's decision, 2 h 40; replaces « Creator Plus paid from day 1 » of 23/11): Creator Plus monthly too, same rules,
//     a Paddle price of its own (PADDLE_PRICE_CREATOR_MONTH_TRIAL); one trial per person, of either plan;
//   - 4/12 5 h 30 (owner's decision): Creator Plus yearly too (PADDLE_PRICE_CREATOR_YEAR_TRIAL), same rules;
//   - two Paddle prices of their own, with a 7-day trial (PADDLE_PRICE_PRO_MONTH_TRIAL / _YEAR_TRIAL in wrangler.toml):
//     the page opens the checkout with them only when the account has the right to a trial (entitlements.trialEligible);
//   - once per person: an account that already had a subscription or a trial has no right to it. The server checks it
//     again when Paddle says a trial started (webhook): a trial it should not have had is stopped at once and nothing is
//     billed (Paddle cancel « immediately »), whatever the page did. Not « activate » (billing at once): the person saw
//     « free for 7 days » in the checkout, a charge they did not expect would be unfair (and a dispute);
//   - after the deletion of an account that had a subscription or a trial: a mark of its address, HMAC with AUTH_SECRET
//     (« trial:… » in webhook_events), erased 12 months after the deletion (retention.js); nothing else is kept;
//   - during the trial the account has all of Pro (status trialing, entitlements.js);
//   - at the end Paddle bills the plan chosen unless it was cancelled; cancelled during the trial = nothing billed, Pro
//     stops at the end of the 7 days (Paddle: cancel at the next billing date = the end of the trial);
//   - an e-mail 2 days before the first payment: the date, the exact amount (asked to Paddle), a link to cancel
//     (GET /api/trial/cancel shows one button; a link that cancels by itself would be clicked by mail scanners).
import { HttpError, appOrigin, isDev } from './http.js';
import { hmacSha256Hex, timingSafeEqual } from './crypto.js';
import { payEnv, intervalOf } from './entitlements.js';
import { bump } from './metrics.js';
import { mail, homeOf } from './mail-layout.js';
import { paddleApi } from './paddle.js';

export const TRIAL_DAYS = 7;
export const TRIAL_MARK_KEEP_MS = 365 * 864e5;            // 12 months after the deletion of the account
export const TRIAL_REMIND_BEFORE_MS = 2 * 864e5;          // the reminder: 2 days before the first payment
const REMIND_SLACK_MS = 3 * 3600e3;                       // the daily tasks run every 6 hours at most

// the two trial prices (public ids, not secrets)
export const trialPrices = (env) => ({ month: env.PADDLE_PRICE_PRO_MONTH_TRIAL || null, year: env.PADDLE_PRICE_PRO_YEAR_TRIAL || null });
// 4/12: Creator Plus, monthly and (4/12 5 h 30) yearly
export const creatorTrialPrices = (env) => ({ month: env.PADDLE_PRICE_CREATOR_MONTH_TRIAL || null, year: env.PADDLE_PRICE_CREATOR_YEAR_TRIAL || null });
// the plans that have a free trial now (pro, creator), for the page
export const trialPlans = (env) => [trialPrices(env).month || trialPrices(env).year ? 'pro' : null, creatorTrialPrices(env).month || creatorTrialPrices(env).year ? 'creator' : null].filter(Boolean);
export const isTrialPrice = (env, id) => !!id && (id === env.PADDLE_PRICE_PRO_MONTH_TRIAL || id === env.PADDLE_PRICE_PRO_YEAR_TRIAL || id === env.PADDLE_PRICE_CREATOR_MONTH_TRIAL || id === env.PADDLE_PRICE_CREATOR_YEAR_TRIAL || id === env.PADDLE_PRICE_PRO_OFFER1);
// the plan of a trial price (for the e-mails and the cancel page)
export const trialPlanOf = (env, id) => (id && (id === env.PADDLE_PRICE_CREATOR_MONTH_TRIAL || id === env.PADDLE_PRICE_CREATOR_YEAR_TRIAL) ? 'creator' : 'pro');
const NAME = { pro: ['Stalak Pro', 'Pro'], creator: ['Stalak Creator Plus', 'Creator Plus'] };
// 23/11 (evening), the 1 € offer (only on the end screen of an export with the watermark): a Paddle price of its own, Stalak Pro
// monthly with a PAID trial of 7 days (trial_period.unit_price = 1 €). Same rules as the free trial: once per person (one trial
// of either kind per account), checked again at the webhook (a refused one is stopped and its 1 € paid back), same refunds.
export const offer1Price = (env) => env.PADDLE_PRICE_PRO_OFFER1 || null;
// 10/12 (owner's decision: back to buying directly): TRIAL_OFFER = "0" in wrangler.toml stops offering the free trial
// (config.trial null, no proTrial / creatorTrial, trialEligible false) and a new trial on a trial price is refused at once.
// The 4 trial prices stay set: the trials already running keep their plan (entitlements.js), results, e-mails, cancel page.
// The 1 € offer (PADDLE_PRICE_PRO_OFFER1) is not concerned: it has its own switch, OFFER1_OFFER below.
export const trialOffered = (env) => String(env.TRIAL_OFFER == null ? '1' : env.TRIAL_OFFER).trim() !== '0';
export const offeredTrialPlans = (env) => (trialOffered(env) ? trialPlans(env) : []);
// 30/12 (owner's decision: « on abandonne l'offre à 1$ »): OFFER1_OFFER = "0" in wrangler.toml stops offering the 1 € week
// (config.paddle.prices.proOffer1 null, offer1Eligible false). Its price stays set: the weeks already running keep Pro, their
// result, their e-mails and the move to Creator Plus. Unlike the free trial, a week PAID from a page opened before the switch is
// honoured (the terms say so: « an offer already taken is honoured »), never refused after the payment.
export const offer1Offered = (env) => !!offer1Price(env) && String(env.OFFER1_OFFER == null ? '1' : env.OFFER1_OFFER).trim() !== '0';
export const isOffer1 = (env, id) => !!id && id === env.PADDLE_PRICE_PRO_OFFER1;

// One form per mailbox: « +anything » removed before the @, and the dots of a Gmail address.
export function mailboxOf(email) {
  const e = String(email || '').trim().toLowerCase(), at = e.lastIndexOf('@');
  if (at < 1) return e;
  let local = e.slice(0, at).replace(/\+.*$/, ''), domain = e.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return (local || e.slice(0, at)) + '@' + domain;
}
// null without the server secret: then no mark is written nor looked up (an address cannot be found back by trying)
export async function trialMark(env, email) {
  if (!env.AUTH_SECRET || !email) return null;
  return 'trial:' + (await hmacSha256Hex(env.AUTH_SECRET, 'trial:' + mailboxOf(email)));
}

// Has this account still the right to a trial? (never a subscription nor a trial, here or on a deleted account with the
// same address; and the trial prices exist)
export async function trialEligible(env, user) {
  if (!user || !user.id || !offeredTrialPlans(env).length) return false;
  return trialRight(env, user);
}
// the 1 € offer: the same right (one trial of either kind per person) and its price set
export async function offer1Eligible(env, user) {
  if (!user || !user.id || !offer1Offered(env)) return false;
  return trialRight(env, user);
}
async function trialRight(env, user) {
  const key = await trialMark(env, user.email);
  const r = await env.DB.prepare(`SELECT u.trial_used_at AS used,
      (SELECT COUNT(*) FROM subscriptions s WHERE s.user_id = u.id AND s.env = ?2) AS subs,
      (SELECT 1 FROM webhook_events WHERE event_id = ?3) AS marked
    FROM users u WHERE u.id = ?1`).bind(user.id, payEnv(env), key || '-').first().catch(() => null);
  return !!r && r.used == null && !r.subs && !r.marked;
}

const priceOf = (data) => { const it = (data.items || []).find((i) => i && i.price && i.price.id); return it ? it.price.id : null; };
// the completed payment of a subscription (the 1 € of the offer), refunded in full (Paddle adjustment « refund », type full)
async function refundTrialPayment(env, subId) {
  const r = await paddleApi(env, 'GET', `/transactions?subscription_id=${encodeURIComponent(subId)}&status=completed,paid&per_page=5`);
  const txn = ((r && r.data) || [])[0];
  if (!txn) return null;
  const items = ((txn.details && txn.details.line_items) || []).map((li) => ({ item_id: li.id, type: 'full' }));
  if (!items.length) return null;
  await paddleApi(env, 'POST', '/adjustments', { action: 'refund', transaction_id: txn.id, reason: 'Stalak: this account already had its trial', items });
  await bump(env, 'offer1_refunded').catch(() => {});
  return txn.id;
}
const ms = (iso) => { const t = iso ? Date.parse(iso) : NaN; return Number.isFinite(t) ? t : null; };
// the end of the trial: the trial dates of the item, else the next billing date
export function trialEndOf(data) {
  const it = (data.items || []).find((i) => i && i.trial_dates && i.trial_dates.ends_at);
  return ms(it && it.trial_dates.ends_at) || ms(data.next_billed_at) || ms(data.current_billing_period && data.current_billing_period.ends_at);
}
const trialStartOf = (data) => {
  const it = (data.items || []).find((i) => i && i.trial_dates && i.trial_dates.starts_at);
  return ms(it && it.trial_dates.starts_at) || ms(data.started_at) || Date.now();
};

// a real payment (more than 0) of this subscription billed since the end of its trial (1 h of margin)
export async function paidSinceTrialEnd(env, subId, trialEndsAt) {
  const r = await env.DB.prepare('SELECT 1 AS x FROM payments WHERE subscription_id = ?1 AND total > 0 AND billed_at >= ?2 LIMIT 1')
    .bind(subId, (Number(trialEndsAt) || 0) - 3600e3).first().catch(() => null);
  return !!r;
}

// After each subscription.* webhook already written (paddle.js applySubscription): the life of a trial.
export async function trialAfterWebhook(env, data, r, now = Date.now()) {
  if (!r || !r.applied || !data || !data.id) return null;
  const status = String(data.status || '');
  const sub = await env.DB.prepare('SELECT id, user_id, trial_ends_at, trial_result, cancel_at FROM subscriptions WHERE id = ?1').bind(data.id).first();
  if (!sub) return null;
  // 1. a trial starts (first message that shows it): the server decides whether the account may have it
  if (status === 'trialing' && sub.trial_ends_at == null) {
    const end = trialEndOf(data), start = trialStartOf(data);
    const w = await env.DB.prepare('UPDATE subscriptions SET trial_started_at = ?2, trial_ends_at = ?3 WHERE id = ?1 AND trial_ends_at IS NULL')
      .bind(data.id, start, end).run();
    if (!(w.meta && w.meta.changes === 1)) return null;   // another message of the same trial got here first
    if (!sub.user_id) { console.warn('[stalak] trial without a known account', data.id); return { trial: 'unknown_user' }; }
    const user = await env.DB.prepare('SELECT id, email FROM users WHERE id = ?1').bind(sub.user_id).first();
    const key = await trialMark(env, user && user.email);
    // 10/12: the free trial is no longer offered (TRIAL_OFFER = "0"): a trial on a trial price (a page opened before) is refused
    const off = !trialOffered(env) && isTrialPrice(env, priceOf(data)) && !isOffer1(env, priceOf(data));
    // one statement: the account takes its trial only if it never had one, nor another subscription, nor a mark
    const c = off ? { meta: { changes: 0 } } : await env.DB.prepare(`UPDATE users SET trial_used_at = ?2 WHERE id = ?1 AND trial_used_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = ?1 AND s.env = ?3 AND s.id != ?4)
        AND NOT EXISTS (SELECT 1 FROM webhook_events WHERE event_id = ?5)`).bind(sub.user_id, now, payEnv(env), data.id, key || '-').run();
    if (c.meta && c.meta.changes === 1) { await bump(env, 'trial_start').catch(() => {}); return { trial: 'started' }; }
    // no right to it (the page should never have offered it): stopped now, nothing billed, no Pro from it
    await env.DB.prepare("UPDATE subscriptions SET trial_result = 'refused', status = 'canceled', cancel_at = ?2 WHERE id = ?1").bind(data.id, now).run();
    await bump(env, off ? 'trial_refused_off' : 'trial_refused').catch(() => {});
    try { await paddleApi(env, 'POST', `/subscriptions/${encodeURIComponent(data.id)}/cancel`, { effective_from: 'immediately' }); }
    catch (e) { console.error('[stalak] trial refused but Paddle did not cancel it', data.id, e && e.paddleStatus, e && e.paddleCode); }
    // a paid trial (the 1 € offer): its payment is given back in full
    if (isOffer1(env, priceOf(data))) await refundTrialPayment(env, data.id).catch((e) => console.error('[stalak] refused 1 € offer not refunded', data.id, e && e.paddleStatus, e && e.paddleCode));
    return { trial: 'refused' };
  }
  // 30/12: « upgraded » = Creator Plus bought during the 1 € week, which is being stopped (weekup.js): its last word
  if (sub.trial_ends_at == null || sub.trial_result === 'refused' || sub.trial_result === 'upgraded') return null;
  // 2. what the trial became (one result; « paid » can come after « canceled » or « failed »: resumed, payment recovered)
  let result = null;
  if (status === 'active' && sub.trial_result !== 'paid') result = 'paid';
  else if (sub.trial_result == null && status === 'past_due') result = 'failed';
  // 6/12: at the end of a trial Paddle says « active » first, then « past_due » a second later when the card is refused:
  // « paid » was written too early (Pro kept without any payment, a false « devenu payant »). No payment since the end of the
  // trial = the first payment failed.
  else if (sub.trial_result === 'paid' && status === 'past_due' && !(await paidSinceTrialEnd(env, data.id, sub.trial_ends_at))) result = 'failed';
  else if (sub.trial_result == null && (status === 'canceled' || (status === 'trialing' && data.scheduled_change && data.scheduled_change.action === 'cancel'))) result = 'canceled';
  // cancel undone during the trial: the trial goes on
  else if (sub.trial_result === 'canceled' && status === 'trialing' && !data.scheduled_change) {
    await env.DB.prepare('UPDATE subscriptions SET trial_result = NULL WHERE id = ?1').bind(data.id).run();
    return { trial: 'resumed' };
  }
  if (!result) return null;
  // 10/12: Paddle sends two messages a few ms apart for one change (subscription.updated + subscription.past_due / .activated):
  // both read the old result, both wrote it and counted it (trial_failed twice per trial). Now only the one that really changes it.
  const w = await env.DB.prepare('UPDATE subscriptions SET trial_result = ?2 WHERE id = ?1 AND trial_result IS ?3').bind(data.id, result, sub.trial_result ?? null).run();
  if (!(w.meta && w.meta.changes === 1)) return null;
  await bump(env, 'trial_' + result).catch(() => {});
  return { trial: result };
}

// Account deletion (router.js): the mark of the address if the account had a subscription or a trial, written in the
// same batch as the deletion. The 12 months start at the deletion.
export async function trialMarkOnDelete(env, user, now = Date.now()) {
  const key = await trialMark(env, user.email);
  if (!key) return null;
  return env.DB.prepare(`INSERT INTO webhook_events (event_id, event_type, received_at)
      SELECT ?2, 'trialmark', ?3 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1 AND trial_used_at IS NOT NULL)
        OR EXISTS (SELECT 1 FROM subscriptions WHERE user_id = ?1 AND env = ?4)
      ON CONFLICT(event_id) DO UPDATE SET received_at = excluded.received_at`).bind(user.id, key, now, payEnv(env));
}
export async function purgeOldTrialMarks(env, now = Date.now()) {
  const r = await env.DB.prepare("DELETE FROM webhook_events WHERE event_type = 'trialmark' AND received_at < ?1").bind(now - TRIAL_MARK_KEEP_MS).run();
  return r.meta ? r.meta.changes || 0 : 0;
}

// ---- cancelling from the e-mail ----
export const cancelToken = async (env, subId) => (env.AUTH_SECRET ? hmacSha256Hex(env.AUTH_SECRET, 'trialcancel:' + subId) : null);
export async function cancelLink(env, subId, lang) {
  const t = await cancelToken(env, subId);
  if (!t) return homeOf(appOrigin(env), lang) + (lang === 'fr' ? '#compte' : '#account');
  return `${appOrigin(env)}/api/trial/cancel?s=${encodeURIComponent(subId)}&t=${t}&l=${lang === 'fr' ? 'fr' : 'en'}`;
}
async function subForCancel(env, subId, token, user) {
  if (!/^sub_[a-z0-9]{10,40}$/i.test(String(subId || ''))) throw new HttpError(404, 'not_found', 'Unknown trial.');
  const sub = await env.DB.prepare('SELECT id, user_id, status, price_id, cancel_at, trial_ends_at, trial_result FROM subscriptions WHERE id = ?1 AND env = ?2')
    .bind(subId, payEnv(env)).first();
  const want = await cancelToken(env, subId);
  const byLink = !!(want && token && timingSafeEqual(String(token), want));
  const byOwner = !!(user && sub && sub.user_id === user.id);
  if (!sub || (!byLink && !byOwner)) throw new HttpError(404, 'not_found', 'Unknown trial.');
  return sub;
}
const trialState = (sub, now = Date.now()) => sub.status === 'trialing' && sub.trial_ends_at > now
  ? (sub.cancel_at ? 'canceled' : 'running') : 'over';

// 2/12: the link of « Pourquoi tu arrêtes ? » (trialmail.js): signed with the server's secret, names only the subscription
// (never the e-mail); its answer is taken once (subscriptions.cancel_answered_at). null without the secret or when the
// question is off (TRIAL_EMAILS ≠ "1").
export const whyToken = async (env, subId) => (env.AUTH_SECRET ? hmacSha256Hex(env.AUTH_SECRET, 'cancelwhy:' + subId) : null);
export async function whyLink(env, subId, lang, reason) {
  if (String(env.TRIAL_EMAILS || '') !== '1' || payEnv(env) !== 'production') return null;
  const t = await whyToken(env, subId);
  if (!t) return null;
  return `${appOrigin(env)}/api/cancel-why?s=${encodeURIComponent(subId)}&t=${t}&l=${lang === 'fr' ? 'fr' : 'en'}${reason ? '&r=' + encodeURIComponent(reason) : ''}`;
}

// POST /api/trial/cancel {s, t}: Paddle cancels at the next billing date (the end of the trial): nothing billed, Pro until then
export async function cancelTrial(env, body, user, now = Date.now()) {
  const sub = await subForCancel(env, body && body.s, body && body.t, user);
  const st = trialState(sub, now);
  if (st === 'canceled') return { ok: true, already: true, endsAt: new Date(sub.trial_ends_at).toISOString() };
  if (st !== 'running') throw new HttpError(409, 'trial_over', 'This trial is over: manage the subscription from your account.');
  await paddleApi(env, 'POST', `/subscriptions/${encodeURIComponent(sub.id)}/cancel`, { effective_from: 'next_billing_period' });
  // written now (the webhook confirms it): the page and the reminder see it at once
  await env.DB.prepare("UPDATE subscriptions SET cancel_at = COALESCE(cancel_at, ?2), trial_result = COALESCE(trial_result, 'canceled') WHERE id = ?1")
    .bind(sub.id, sub.trial_ends_at).run();
  // 2/12 (« Pourquoi tu arrêtes ? », trialmail.js): the moment the cancel was seen; the page then asks the one question
  await env.DB.prepare('UPDATE subscriptions SET cancel_seen_at = COALESCE(cancel_seen_at, ?2) WHERE id = ?1').bind(sub.id, now).run().catch(() => {});
  const why = await whyLink(env, sub.id, body && body.l === 'fr' ? 'fr' : 'en');
  await bump(env, 'trial_cancel_link').catch(() => {});
  return { ok: true, endsAt: new Date(sub.trial_ends_at).toISOString(), ...(why ? { why } : {}) };
}

// GET /api/trial/cancel?s&t&l: a small page with one button (no cancel on a GET: mail scanners open links)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const dayOf = (t, fr) => new Date(t).toLocaleDateString(fr ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export async function cancelPage(env, url, now = Date.now()) {
  const fr = url.searchParams.get('l') !== 'en';
  let sub = null;
  try { sub = await subForCancel(env, url.searchParams.get('s'), url.searchParams.get('t'), null); } catch { sub = null; }
  const st = sub ? trialState(sub, now) : 'unknown';
  const [N, n] = NAME[trialPlanOf(env, sub && sub.price_id)];
  const T = fr ? {
    title: `Annuler ton essai ${N}`, running: `Si tu annules, <b>rien ne sera prélevé</b>. Tu gardes ${N} jusqu’au ${esc(dayOf(sub ? sub.trial_ends_at : now, true))}, puis ton compte repasse en Gratuit.`,
    btn: 'Annuler mon essai', done: `C’est annulé. Rien ne sera prélevé, et tu gardes ${n} jusqu’à la fin de l’essai.`, canceled: 'Ton essai est déjà annulé : rien ne sera prélevé.',
    over: 'Cet essai est terminé. Pour gérer ton abonnement : Stalak → menu du compte → Gérer mon abonnement.', unknown: 'Ce lien ne marche pas (ou plus). Pour gérer ton abonnement : Stalak → menu du compte → Gérer mon abonnement.',
    err: 'Ça n’a pas marché. Réessaie dans un instant, ou écris à contact@stalak.app.', back: 'Retour à Stalak',
    why: 'Une seule question, si tu veux : pourquoi tu arrêtes ? →',
  } : {
    title: `Cancel your ${N} trial`, running: `If you cancel, <b>you won’t be charged</b>. You keep ${N} until ${esc(dayOf(sub ? sub.trial_ends_at : now, false))}, then your account goes back to Free.`,
    btn: 'Cancel my trial', done: `Done. You won’t be charged, and you keep ${n} until the end of the trial.`, canceled: 'Your trial is already cancelled: you won’t be charged.',
    over: 'This trial is over. To manage your subscription: Stalak → account menu → Manage my subscription.', unknown: 'This link doesn’t work (anymore). To manage your subscription: Stalak → account menu → Manage my subscription.',
    err: 'That didn’t work. Try again in a moment, or write to contact@stalak.app.', back: 'Back to Stalak',
    why: 'One quick question, if you want: why are you stopping? →',
  };
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const msg = st === 'running' ? T.running : st === 'canceled' ? T.canceled : st === 'over' ? T.over : T.unknown;
  const home = homeOf(appOrigin(env), fr ? 'fr' : 'en');
  const html = `<!doctype html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(T.title)}</title><style>
body{margin:0;background:#d6ecff;font:17px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0a0d14}
main{max-width:460px;margin:8vh auto;padding:0 16px}.card{background:#fff;border:3px solid #0a0d14;border-radius:18px;box-shadow:0 5px 0 #0a0d14;padding:24px}
h1{font-size:24px;margin:0 0 12px}button{font:inherit;font-weight:800;background:#1f6fd6;color:#fff;border:3px solid #0a0d14;border-radius:14px;box-shadow:0 4px 0 #0a0d14;padding:12px 20px;width:100%;cursor:pointer;margin-top:12px}
button[disabled]{opacity:.6}a{color:#0e3f8f}a.why{display:block;font-weight:800;margin:4px 0 12px}</style></head><body><main><div class="card"><h1>${esc(T.title)}</h1>
<p id="m">${msg}</p>${st === 'running' ? `<button id="b" type="button">${esc(T.btn)}</button>` : ''}<p><a href="${esc(home)}">${esc(T.back)}</a></p></div></main>
${st === 'running' ? `<script nonce="${nonce}">
var b=document.getElementById('b'),m=document.getElementById('m');
b.addEventListener('click',function(){b.disabled=true;fetch('/api/trial/cancel',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
body:JSON.stringify({s:${JSON.stringify(sub.id)},t:${JSON.stringify(url.searchParams.get('t') || '')},l:${JSON.stringify(fr ? 'fr' : 'en')}})}).then(function(r){return r.json().then(function(d){return [r.ok,d];});})
.then(function(x){if(x[0]){m.textContent=${JSON.stringify(T.done)};b.remove();if(x[1]&&typeof x[1].why==='string'&&x[1].why.indexOf(${JSON.stringify(appOrigin(env) + '/api/cancel-why?')})===0){var a=document.createElement('a');a.href=x[1].why;a.className='why';a.textContent=${JSON.stringify(T.why)};m.after(a);}}else{m.textContent=${JSON.stringify(T.err)};b.disabled=false;}})
.catch(function(){m.textContent=${JSON.stringify(T.err)};b.disabled=false;});});
</script>` : ''}</body></html>`;
  return new Response(html, { status: 200, headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
    'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
  } });
}

// ---- the reminder, 2 days before the first payment ----
export function money(cents, currency, fr) {
  try {
    const f = new Intl.NumberFormat(fr ? 'fr-FR' : 'en-US', { style: 'currency', currency });
    const digits = f.resolvedOptions().maximumFractionDigits;
    return f.format(Number(cents) / 10 ** digits);
  } catch { return null; }
}
export function trialReminderEmail(env, lang, { endsAt, amount, interval, link, plan = 'pro' }) {
  const fr = lang === 'fr', site = appOrigin(env), when = dayOf(endsAt, fr), [N, n] = NAME[plan] || NAME.pro;
  const per = interval === 'year' ? (fr ? 'par an' : 'a year') : (fr ? 'par mois' : 'a month');
  const blocks = fr ? [
    { p: `Ton essai gratuit de ${N} se termine le ${when}. Ce jour-là, Paddle (notre service de paiement) prélèvera ${amount} sur ta carte, puis ${amount} ${per} jusqu’à ce que tu arrêtes.` },
    { p: `Pour garder ${n}, tu n’as rien à faire. Pour ne rien payer, annule avant cette date : tu gardes ${n} jusqu’à la fin de l’essai.` },
    { button: { href: link, label: 'Annuler mon essai' } },
    { small: 'Une question ? Réponds simplement à cet e-mail ou écris à contact@stalak.app.' },
  ] : [
    { p: `Your free ${N} trial ends on ${when}. That day, Paddle (our payment provider) will charge ${amount} to your card, then ${amount} ${per} until you cancel.` },
    { p: `To keep ${n}, there is nothing to do. To pay nothing, cancel before that date: you keep ${n} until the end of the trial.` },
    { button: { href: link, label: 'Cancel my trial' } },
    { small: 'Questions? Just reply to this email or write to contact@stalak.app.' },
  ];
  return mail({
    lang: fr ? 'fr' : 'en', site,
    subject: fr ? `Ton essai ${N} se termine le ${when}` : `Your ${N} trial ends on ${when}`,
    preheader: fr ? `${amount} seront prélevés ce jour-là, sauf si tu annules.` : `${amount} will be charged that day unless you cancel.`,
    title: fr ? 'Ton essai se termine bientôt' : 'Your trial ends soon', mascot: 'coffee', blocks,
    reason: fr ? `Tu as commencé un essai gratuit de ${N}. Ce rappel part une seule fois.` : `You started a free ${N} trial. We send this reminder once.`,
  });
}
async function sendMail(env, to, msg) {
  if (!env.RESEND_API_KEY) {
    if (isDev(env)) { console.log(`[stalak dev] trial reminder for ${to}: ${msg.subject}`); return true; }
    return false;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM || 'Stalak <login@stalak.app>', to: [to], reply_to: 'contact@stalak.app',
      subject: msg.subject, text: msg.text, html: msg.html }),
  });
  return res.ok;
}
// the exact amount of the first payment (tax included), asked to Paddle: GET /subscriptions/{id}?include=next_transaction
export async function nextAmount(env, subId, fr) {
  const r = await paddleApi(env, 'GET', `/subscriptions/${encodeURIComponent(subId)}?include=next_transaction`);
  const nt = r && r.data && r.data.next_transaction, t = nt && nt.details && nt.details.totals;
  const cents = t && (t.grand_total != null ? t.grand_total : t.total);
  const cur = String((t && t.currency_code) || (r && r.data && r.data.currency_code) || '').toUpperCase();
  return cents != null && /^-?\d+$/.test(String(cents)) && /^[A-Z]{3}$/.test(cur) ? money(cents, cur, fr) : null;
}
// Daily (cloud.js maybeCleanup, POST /api/cron/cloud-cleanup): trials ending in 2 days that are not cancelled → one e-mail.
// Without the exact amount (Paddle not answering) the e-mail waits for the next run (6 hours at most).
export async function trialReminders(env, now = Date.now(), { max = 20 } = {}) {
  const out = { trialReminded: 0 };
  // (23/11, the owner) our own reminder e-mail is turned off: Paddle sends its own before the end of the trial.
  // Kept in the code; TRIAL_REMINDER_EMAIL = "1" in wrangler.toml turns it back on.
  if (String(env.TRIAL_REMINDER_EMAIL || '') !== '1') return out;
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.price_id, s.trial_ends_at, u.email, u.lang FROM subscriptions s JOIN users u ON u.id = s.user_id
     WHERE s.env = ?1 AND s.status = 'trialing' AND s.cancel_at IS NULL AND s.trial_reminded_at IS NULL AND s.trial_result IS NULL
       AND s.trial_ends_at > ?2 AND s.trial_ends_at <= ?3 ORDER BY s.trial_ends_at LIMIT ?4`
  ).bind(payEnv(env), now, now + TRIAL_REMIND_BEFORE_MS + REMIND_SLACK_MS, max).all();
  for (const s of results) {
    const fr = s.lang === 'fr';
    let amount = null;
    try { amount = await nextAmount(env, s.id, fr); } catch { amount = null; }
    if (!amount) continue;
    const link = await cancelLink(env, s.id, fr ? 'fr' : 'en');
    // claimed before sending: two runs at the same time send one e-mail
    const c = await env.DB.prepare('UPDATE subscriptions SET trial_reminded_at = ?2 WHERE id = ?1 AND trial_reminded_at IS NULL').bind(s.id, now).run();
    if (!(c.meta && c.meta.changes === 1)) continue;
    let ok = false;
    try { ok = await sendMail(env, s.email, trialReminderEmail(env, fr ? 'fr' : 'en', { endsAt: s.trial_ends_at, amount, interval: intervalOf(env, s.price_id), link, plan: trialPlanOf(env, s.price_id) })); } catch { ok = false; }
    if (!ok) { await env.DB.prepare('UPDATE subscriptions SET trial_reminded_at = NULL WHERE id = ?1').bind(s.id).run(); continue; }
    out.trialReminded++;
  }
  return out;
}

// Dashboard (admin.js): trials started in the period (refused ones apart), what they became, and the share that pays
// among the finished ones. From the subscription rows (an account deleted takes its rows with it).
// kind: 'free' (the 7 free days) or 'offer1' (the 1 € offer, its own price)
export async function trialCounts(env, fromMs, kind = 'free') {
  const offer = offer1Price(env) || '-';
  const r = await env.DB.prepare(`SELECT COUNT(*) AS started,
      SUM(trial_result = 'canceled') AS canceled, SUM(trial_result = 'paid') AS paid, SUM(trial_result = 'failed') AS failed,
      SUM(trial_result = 'upgraded') AS upgraded, SUM(trial_result IS NULL) AS running
    FROM subscriptions WHERE env = ?1 AND trial_started_at >= ?2 AND COALESCE(trial_result, '') != 'refused'
      AND ${kind === 'offer1' ? 'price_id = ?3' : 'COALESCE(price_id, \'\') != ?3'}`).bind(payEnv(env), fromMs, offer).first().catch(() => null);
  const n = (k) => (r && r[k]) || 0;
  const done = n('canceled') + n('paid') + n('failed') + n('upgraded');
  // upgraded (30/12): moved to Creator Plus during the week; they pay, so they count in the share that pays
  return { started: n('started'), canceled: n('canceled'), paid: n('paid'), failed: n('failed'), upgraded: n('upgraded'), running: n('running'),
    paidRate: done ? Math.round(((n('paid') + n('upgraded')) / done) * 1000) / 10 : null };
}
