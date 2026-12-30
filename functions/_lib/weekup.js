// Creator Plus during the 1 € week (30/12, the owner's « oui » of 10 h 48). Before, a person in the 7 days of the 1 € offer had
// to wait for the end of the week. Now:
//   - they buy Creator Plus in Paddle's usual window: a subscription of its own, at the normal price, paid at once. A card
//     refused or a window closed changes nothing (the 7 days go on). Not a change of the same subscription: Paddle's pages do
//     not say what a refused card does to a trial, and the window shows the exact price with the taxes;
//   - once Paddle says it is paid (subscription.* « active », paddle.js handleWebhook), the week is stopped at Paddle,
//     « immediately »: Pro is never billed. The 1 € already paid stays paid, nothing is refunded by itself;
//   - Paddle down, or the week locked (30 minutes before it renews): the webhook answers « not yet » (425), Paddle sends its
//     message again (for two days), and GET /api/me tries again once an hour (trialmail.js);
//   - refused for good, or still running 2 hours later: the owner is told to stop it by hand, once.
// developer.paddle.com/build/subscriptions/cancel-subscriptions
import { HttpError } from './http.js';
import { payEnv } from './entitlements.js';
import { bump } from './metrics.js';
import { hit } from './ratelimit.js';
import { paddleApi } from './paddle.js';
import { notifyOwner, whoText, once } from './notify.js';
import { isOffer1, offer1Price, paidSinceTrialEnd } from './trial.js';

const HOUR = 3600e3;
export const WEEK_UPGRADE_MIN_MS = HOUR;       // not in the last hour (Paddle locks a subscription 30 minutes before it renews)
export const WEEK_LATE_MS = 3 * 24 * HOUR;     // a window opened during the week, paid after it: the week is stopped too
export const WEEK_STOP_LEASE_MS = 20e3;        // one request at a time per week
export const WEEK_WARN_AFTER_MS = 2 * HOUR;

// The plans this subscriber may buy right now although a subscription is running: ['creator'] during the 1 € week, else [].
// Also when the renewal was already stopped: the person pays now and Creator Plus starts now.
export function weekUpgrade(env, sub, now = Date.now()) {
  if (!sub || sub.status !== 'trialing' || !isOffer1(env, sub.price_id)) return [];
  if (sub.trial_result === 'refused' || sub.trial_result === 'upgraded') return [];
  if (!(sub.trial_ends_at > now + WEEK_UPGRADE_MIN_MS)) return [];
  return env.PADDLE_PRICE_CREATOR_MONTH || env.PADDLE_PRICE_CREATOR_YEAR ? ['creator'] : [];
}

// The 1 € weeks still running at Paddle although the same account has bought a newer subscription since (paid: « active »).
// A week once marked « upgraded » stays in the list until it is stopped. newer_at: when the newer one started.
export async function replacedWeeks(env, userId = null) {
  const offer = offer1Price(env);
  if (!offer) return [];
  const { results } = await env.DB.prepare(`SELECT s.id, s.user_id, s.status, s.trial_result, s.trial_ends_at,
      (SELECT MIN(n.started_at) FROM subscriptions n WHERE n.user_id = s.user_id AND n.env = s.env AND n.id <> s.id
        AND n.status = 'active' AND n.started_at > s.trial_started_at) AS newer_at
    FROM subscriptions s WHERE s.env = ?1 AND s.price_id = ?2 AND s.user_id IS NOT NULL AND (?3 IS NULL OR s.user_id = ?3)
      AND s.status IN ('trialing', 'active', 'past_due') AND COALESCE(s.trial_result, '') <> 'refused'
    ORDER BY s.trial_ends_at LIMIT 200`).bind(payEnv(env), offer, userId).all();
  return results.filter((w) => w.trial_result === 'upgraded' ||
    (w.newer_at != null && (w.status === 'trialing' || w.newer_at <= w.trial_ends_at + WEEK_LATE_MS)));
}

// Paddle's answers that mean « this subscription is already over »
const OVER = new Set(['subscription_is_canceled_action_invalid', 'subscription_update_when_canceled', 'subscription_is_inactive_action_invalid']);
const alreadyOver = (e) => !!e && e.paddleStatus >= 400 && e.paddleStatus < 500 && OVER.has(e.paddleCode);
// no answer, an error at Paddle, a lock (409) or too many calls: worth trying again. Anything else is a refusal for good.
const tryLater = (e) => !e || !e.paddleStatus || e.paddleStatus >= 500 || e.paddleStatus === 408 || e.paddleStatus === 409 || e.paddleStatus === 429;

const test = (env) => (payEnv(env) !== 'production' ? '[TEST] ' : '');
const dayFr = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });

// Stops these weeks at Paddle. Throws (425) when one of them has to be tried again: Paddle then sends its message again.
export async function stopWeeks(env, weeks, now = Date.now()) {
  let stopped = 0, again = false;
  for (const w of weeks || []) {
    // Paddle sends « created » and « activated » of the new subscription at the same moment: the second one leaves it to the first
    const lease = 'weekstop:' + w.id;
    if ((await hit(env, lease, WEEK_STOP_LEASE_MS, now)).count !== 1) continue;
    // what it became, once (« paid » and « failed » keep their name: the week was already over)
    const m = await env.DB.prepare("UPDATE subscriptions SET trial_result = 'upgraded' WHERE id = ?1 AND (trial_result IS NULL OR trial_result = 'canceled')").bind(w.id).run();
    if (m.meta && m.meta.changes === 1) await bump(env, 'trial_upgraded').catch(() => {});
    // nobody leaves here: no « Pourquoi tu arrêtes ? », no « annulé » notice to the owner
    await env.DB.prepare('UPDATE subscriptions SET cancel_seen_at = NULL WHERE id = ?1 AND cancel_answered_at IS NULL').bind(w.id).run().catch(() => {});
    await once(env, 'ntfy:cancel:' + w.id).catch(() => {});
    let err = null;
    try { await paddleApi(env, 'POST', `/subscriptions/${encodeURIComponent(w.id)}/cancel`, { effective_from: 'immediately' }); }
    catch (e) { if (!alreadyOver(e)) err = e || new Error('no answer'); }
    if (!err) {
      // written now (Paddle's subscription.canceled confirms it); an older message that arrives late cannot turn it back on
      await env.DB.prepare("UPDATE subscriptions SET status = 'canceled', cancel_at = ?2, last_event_at = MAX(COALESCE(last_event_at, 0), ?2) WHERE id = ?1").bind(w.id, now).run();
      stopped++;
      // Pro had the time to be billed (bought in the last minutes of the week): to give back by hand, never by itself
      if (w.status !== 'trialing' && await paidSinceTrialEnd(env, w.id, w.trial_ends_at) && await once(env, 'ntfy:weekpaid:' + w.id)) {
        await notifyOwner(env, { title: `${test(env)}↩️ Un mois de Pro à rembourser`, tags: ['warning'],
          message: ['Cette personne a pris Creator Plus à la toute fin de sa semaine à 1 €, et Pro (7,99 $) a été prélevé juste avant d’être arrêté. À faire dans Paddle : Transactions → le paiement de Pro → Refund. Son Creator Plus continue.', await whoText(env, w.user_id)].filter(Boolean).join('\n') }).catch(() => {});
      }
      continue;
    }
    await env.DB.prepare('DELETE FROM rate_limits WHERE key = ?1').bind(lease).run().catch(() => {});
    const later = tryLater(err);
    if (later) again = true;
    console.error('[stalak] 1 € week not stopped', w.id, err.paddleStatus || '', err.paddleCode || '');
    if ((!later || now - (w.newer_at || 0) > WEEK_WARN_AFTER_MS) && await once(env, 'ntfy:weekstop:' + w.id)) {
      await notifyOwner(env, { title: `${test(env)}⚠️ Semaine à 1 € à arrêter à la main`, tags: ['warning'],
        message: [`Cette personne a pris Creator Plus, mais Paddle n’a pas arrêté sa semaine à 1 € : elle paierait aussi Pro${w.trial_ends_at > now ? ' le ' + dayFr(w.trial_ends_at) : ''}. À faire dans Paddle : Subscriptions → son abonnement Pro → Cancel → Immediately.`, await whoText(env, w.user_id)].filter(Boolean).join('\n') }).catch(() => {});
    }
  }
  if (again) throw new HttpError(425, 'week_not_stopped', 'The 1 € week is not stopped yet: send this message again.');
  return stopped;
}

// Once an hour (trialmail.js), all accounts: what the webhook could not stop. Never throws.
export async function stopReplacedWeeks(env, now = Date.now()) {
  try { return await stopWeeks(env, await replacedWeeks(env), now); }
  catch (e) { if (!(e && e.code === 'week_not_stopped')) console.error('[stalak] 1 € weeks', String(e && e.message || e).slice(0, 120)); return 0; }
}
