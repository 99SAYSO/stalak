// Notifications on the owner's phone, owner's request of 5/11: Telegram (telegram.js, the main channel since ntfy did not show
// on the iPhone) and ntfy (ntfy.sh, optional: only when NTFY_TOPIC is set). Both get the same notices:
//   - a new subscription: « 💸 Nouvel abonné Creator Plus » / « 14,99 $ / mois · États-Unis » (one per purchase, not one per
//     Paddle event: subscription.created, .activated and transaction.completed all arrive for the same purchase);
//   - a cancellation, quieter: « Abonnement Pro annulé » (once per subscription).
// 6/12, owner's request: each notice names the person (artist name, else display name, else e-mail) so he knows who
// subscribes or cancels; it goes only to his own Telegram / ntfy channel. The channel name is a secret (NTFY_TOPIC, typed by the owner in Cloudflare):
// empty = nothing sent. ntfy slow or down never blocks the webhook nor the account becoming Pro (3 s at most, errors swallowed,
// sent after the answer when the runtime allows it).
// docs.ntfy.sh/publish/#publish-as-json
import { normPlan } from './entitlements.js';
import { COUNTRY_NAMES_FR } from './admin-map.js';
import { telegram, tgToken } from './telegram.js';
import { isOffer1 } from './trial.js';

const TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
const PLAN_NAME = { pro: 'Pro', creator: 'Creator Plus' };
export const NTFY_TIMEOUT_MS = 3000;

export const ntfyOn = (env) => TOPIC.test(String(env.NTFY_TOPIC || '').trim());
const server = (env) => (/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(String(env.NTFY_SERVER || '')) ? String(env.NTFY_SERVER) : 'https://ntfy.sh');

// one notification; true when ntfy took it. Never throws.
export async function ntfy(env, { title, message, tags = [], priority = 3 }) {
  if (!ntfyOn(env)) return false;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), NTFY_TIMEOUT_MS);
  try {
    const res = await fetch(server(env), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: String(env.NTFY_TOPIC).trim(), title: String(title).slice(0, 120), message: String(message).slice(0, 300), tags, priority }),
      signal: ctl.signal,
    });
    if (!res.ok) console.warn('[stalak] ntfy answered', res.status);
    return res.ok;
  } catch (e) {
    console.warn('[stalak] ntfy unreachable', e && e.name === 'AbortError' ? 'timeout' : String(e && e.message || e).slice(0, 80));
    return false;
  } finally { clearTimeout(timer); }
}

// one notice to every channel that is set (Telegram, ntfy); quiet = no sound. {telegram, ntfy}: true when taken. Never throws.
export async function notifyOwner(env, { title, message, quiet = false, tags = [] }) {
  const [tg, nt] = await Promise.all([
    tgToken(env) ? telegram(env, message ? `${title}\n${message}` : title, { quiet }).catch(() => false) : false,
    ntfyOn(env) ? ntfy(env, { title, message: message || title, tags, priority: quiet ? 2 : 4 }) : false,
  ]);
  return { telegram: tg, ntfy: nt };
}
const anyChannel = (env) => !!tgToken(env) || ntfyOn(env);

// « 14,99 $ / mois » from the subscription's price (unit_price in cents, as a string), in French for the owner
export function priceText(item, interval) {
  const up = item && item.price && item.price.unit_price;
  const per = interval === 'year' ? ' / an' : interval === 'month' ? ' / mois' : '';
  if (!up || !/^\d+$/.test(String(up.amount || ''))) return '';
  const n = Number(up.amount) / 100, cur = String(up.currency_code || 'USD').toUpperCase();
  let s;
  try { s = n.toLocaleString('fr-FR', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: n % 1 ? 2 : 0 }); }
  catch { s = n.toFixed(2).replace('.', ',') + ' ' + cur; }
  return s.replace(/ | /g, ' ') + per;
}
const flag = (c) => (/^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0))) : '');
export const countryText = (c) => (/^[A-Z]{2}$/.test(c || '') ? `${flag(c)} ${COUNTRY_NAMES_FR[c] || c}` : '');

// « 👤 lilxyz » : who it is, for the owner (artist name, else display name, else e-mail). '' when unknown. Never throws.
export async function whoText(env, userId) {
  if (!userId) return '';
  try {
    const u = await env.DB.prepare(`SELECT u.email, u.display_name, a.artist_name FROM users u LEFT JOIN artist_profiles a ON a.user_id = u.id
      WHERE u.id = ?1`).bind(userId).first();
    if (!u) return '';
    const name = String(u.artist_name || u.display_name || '').trim().slice(0, 40);
    const mail = String(u.email || '').trim();
    return '👤 ' + (name && mail ? `${name} (${mail})` : name || mail);
  } catch { return ''; }
}
const withWho = (message, who) => [message, who].filter(Boolean).join('\n');

// Once per key (a subscription id), even when Paddle sends several events at once or again: the key goes into
// webhook_events (same table as Paddle's event ids, with a prefix), and only the request that wrote it sends.
export async function once(env, key) {
  const r = await env.DB.prepare('INSERT OR IGNORE INTO webhook_events (event_id, event_type, received_at) VALUES (?1, ?2, ?3)')
    .bind(key, 'ntfy', Date.now()).run();
  return !!(r.meta && r.meta.changes === 1);
}

// A new subscription that pays (or is in trial). « New » = not known before this event, or started less than 2 days ago
// (created and activated may come in any order); a renewal of an older subscription is never « new ». Also the trigger of
// the thank-you e-mail (thanks.js).
export function isNewPurchase(sub, info) {
  const started = Date.parse(sub.started_at || sub.first_billed_at || '') || 0;
  const fresh = info.isNew || (started && Date.now() - started < 2 * 864e5);
  // 23/11: a free trial is not a purchase yet (its own notices, paddle.js: « essai commencé », then « devenu payant »)
  return !!(fresh && String(sub.status || '') === 'active' && !sub.scheduled_change);
}

// the price of the subscription (its first active item), to tell the 1 € offer from the free trial
function offerPriceId(sub) {
  const item = (sub && sub.items || []).find((i) => i && i.status !== 'inactive') || (sub && sub.items || [])[0];
  return (item && item.price && item.price.id) || (item && item.price_id) || '';
}

// 23/11, free trial: « 🎁 Essai Pro commencé » (quiet), then « 💸 Essai Pro devenu payant » or « Essai Pro : prélèvement
// raté ». Once per subscription and kind.
export async function trialNotice(env, sub, info, kind) {
  if (!anyChannel(env) || !sub || !sub.id || !['started', 'paid', 'failed'].includes(kind) || !(await once(env, `ntfy:trial-${kind}:${sub.id}`))) return null;
  const test = info.test ? '[TEST] ' : '';
  const item = (sub.items || []).find((i) => i && i.status !== 'inactive') || (sub.items || [])[0];
  const price = priceText(item, info.interval) || (info.interval === 'year' ? 'annuel' : 'mensuel');
  const who = await whoText(env, info.userId);
  // 14/12 (owner): the 1 € offer is a paid first week, not a free trial; Paddle calls both « trialing », the notices say which
  if (isOffer1(env, offerPriceId(sub))) {
    if (kind === 'started') return notifyOwner(env, { title: `${test}💶 Offre à 1 € prise (Pro)`, message: withWho(`1re semaine payée, puis ${price}`, who), tags: ['moneybag'] });
    if (kind === 'paid') return notifyOwner(env, { title: `${test}💸 Offre à 1 € devenue abonnement Pro`, message: withWho(price, who), tags: ['moneybag'] });
    return notifyOwner(env, { title: `${test}Offre à 1 € : 1er prélèvement au prix normal raté`, message: withWho('Paddle réessaie ; Pro est coupé en attendant.', who), tags: ['warning'], quiet: true });
  }
  if (kind === 'started') return notifyOwner(env, { title: `${test}🎁 Essai Pro commencé`, message: withWho(`7 jours, puis ${price}`, who), tags: ['gift'], quiet: true });
  if (kind === 'paid') return notifyOwner(env, { title: `${test}💸 Essai Pro devenu payant`, message: withWho(price, who), tags: ['moneybag'] });
  return notifyOwner(env, { title: `${test}Essai Pro : 1er prélèvement raté`, message: withWho('Paddle réessaie ; Pro est coupé en attendant.', who), tags: ['warning'], quiet: true });
}

// Called by the Paddle webhook after a subscription was written. sub: the Paddle data; info: {plan, interval, isNew,
// wasCanceling, userId, test, upgrade (30/12: bought during the 1 € week, weekup.js)}. Returns the promise of the sending (or null when there is nothing to send).
export async function subscriptionNotice(env, sub, info) {
  if (!anyChannel(env) || !sub || !sub.id) return null;
  const plan = PLAN_NAME[normPlan(info.plan)] || 'Pro';
  const status = String(sub.status || '');
  const test = info.test ? '[TEST] ' : '';
  // a new subscription that pays (or is in trial): once per subscription. « New » = not known before this event, or started
  // less than 2 days ago (created and activated may come in any order); a renewal of an older subscription is never « new ».
  if (isNewPurchase(sub, info) && await once(env, 'ntfy:new:' + sub.id)) {
    let country = '';
    if (info.userId) {
      const u = await env.DB.prepare('SELECT country FROM users WHERE id = ?1').bind(info.userId).first().catch(() => null);
      country = countryText(u && u.country);
    }
    const item = (sub.items || []).find((i) => i && i.status !== 'inactive') || (sub.items || [])[0];
    const price = priceText(item, info.interval) || (info.interval === 'year' ? 'annuel' : 'mensuel');
    return notifyOwner(env, { title: `${test}💸 Nouvel abonné ${plan}`, message: withWho([price, country].filter(Boolean).join(' · ') + (info.upgrade ? '\nVient de sa semaine à 1 €.' : ''), await whoText(env, info.userId)), tags: ['moneybag'] });
  }
  // cancelled: when the person stops it (end of the paid period planned) or it ends at once; once per subscription
  const sc = sub.scheduled_change;
  const canceling = (sc && sc.action === 'cancel') || status === 'canceled';
  if (canceling && await once(env, 'ntfy:cancel:' + sub.id)) {
    const end = sc && sc.action === 'cancel' && sc.effective_at ? new Date(sc.effective_at) : null;
    const day = end && !Number.isNaN(end.getTime()) ? end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }) : '';
    const trial = status === 'trialing' || info.trial === 'canceled';
    const offer1 = trial && isOffer1(env, offerPriceId(sub));
    const label = offer1 ? 'Offre à 1 €' : trial ? 'Essai' : 'Abonnement';
    const tail = offer1 ? ', rien d’autre prélevé' : trial ? ', rien prélevé' : '';
    return notifyOwner(env, { title: `${test}${label} ${plan} annulé${offer1 ? 'e' : ''}`, message: withWho(day ? `Fin le ${day}${tail}.` : '', await whoText(env, info.userId)), tags: ['wave'], quiet: true });
  }
  return null;
}
