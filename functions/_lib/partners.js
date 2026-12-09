// Partenaires (Comptes, 3/12, docs/handoff/compte-partenaires-discord.md): Discord servers and creators who bring subscribers.
// - Their link: stalak.app/?ref=<ref>. The page keeps the first source of the browser (src/app.js VISIT_SRC → « ref:<ref> »),
//   the account keeps it (users.signup_source) and the payment too (payments.source, Paddle customData.src).
// - Their code (typed on Stalak, never in Paddle's window): −35 % on the first month of Pro or Creator Plus (monthly).
//   Paddle has no « once per customer » limit and would add a one-time discount to the first month after a free trial, so the
//   payment is prepared HERE (Paddle transaction with the discount, POST /api/partner/checkout) after our checks: a code once
//   per account, never with the free trial (the normal monthly price, no trial), never for an account that already paid.
// - Who brought a subscriber: the code (users.partner_ref, set by the payment with the partner's discount) > the link the
//   account came from (signup_source ref:<ref>) > the link of the first payment (payments.source ref:<ref>).
// - Their commission: on what Stalak really gets (Paddle `earnings`: after taxes and Paddle's fee; refunds taken off), for 12
//   months from each subscriber's first payment. A fixed rate (rate_pct, e.g. 12k: 50 %) or the Discord steps: 30 %, 35 % from
//   10 paying subscribers active, 40 % from 25 (the step of each payment: the partner's active subscribers at that moment).
import { HttpError } from './http.js';
import { payEnv } from './entitlements.js';
import { paddleApi } from './paddle.js';

export const REF = /^[a-z0-9_-]{2,24}$/;
export const CODE = /^[A-Z0-9]{2,32}$/;
export const DISCOUNT = /^dsc_[a-z0-9]{10,40}$/;
export const PARTNER_PCT = 35;                    // the members' discount (owner's decision, 3/12 5 h)
const DAY = 864e5, MONTH = 30.44 * DAY;
export const stepRate = (active) => (active >= 25 ? 40 : active >= 10 ? 35 : 30);

async function partnersOn(env) {
  try { await env.DB.prepare('SELECT ref FROM partners LIMIT 0').all(); return true; } catch { return false; }
}
export async function findPartner(env, { ref, code }) {
  if (!(await partnersOn(env))) return null;
  ref = typeof ref === 'string' ? ref.trim().toLowerCase().replace(/^ref:/, '') : '';
  code = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (code && CODE.test(code)) return env.DB.prepare('SELECT * FROM partners WHERE code = ?1 AND active = 1').bind(code).first();
  if (ref && REF.test(ref)) return env.DB.prepare('SELECT * FROM partners WHERE ref = ?1 AND active = 1').bind(ref).first();
  return null;
}

// GET /api/partner?code=COA or ?ref=coa: what the page may show (« −35 % on your first month with COA Song Wars »); public,
// nothing private (no discount id). available: the discount exists in Paddle.
export async function partnerInfo(env, url) {
  const p = await findPartner(env, { ref: url.searchParams.get('ref'), code: url.searchParams.get('code') });
  if (!p) return { found: false };
  return { found: true, ref: p.ref, name: p.name, code: p.code || null, pct: PARTNER_PCT, available: !!(p.code && p.discount_id) };
}

// may this account use a partner code? (once per account, no subscription now, never paid before)
export async function codeRight(env, user) {
  const pe = payEnv(env);
  const u = await env.DB.prepare('SELECT partner_code_at FROM users WHERE id = ?1').bind(user.id).first().catch(() => null);
  if (u && u.partner_code_at) return 'already_used';
  const sub = await env.DB.prepare("SELECT 1 FROM subscriptions WHERE user_id = ?1 AND env = ?2 AND status IN ('active', 'trialing', 'past_due', 'paused') LIMIT 1").bind(user.id, pe).first();
  if (sub) return 'has_subscription';
  const paid = await env.DB.prepare('SELECT 1 FROM payments WHERE user_id = ?1 AND env = ?2 AND total > 0 LIMIT 1').bind(user.id, pe).first();
  if (paid) return 'already_paid';
  return null;
}

// POST /api/partner/checkout {code | ref, plan: pro | creator, src?}: the Paddle transaction of the first month with the
// partner's discount, prepared by the server; the page opens Paddle's window on it (Paddle.Checkout.open({ transactionId })).
export async function partnerCheckout(env, user, body) {
  const p = await findPartner(env, { code: body.code, ref: body.code ? null : body.ref });
  if (!p || !p.code) throw new HttpError(404, 'unknown_code', 'Unknown code.');
  if (!p.discount_id) throw new HttpError(409, 'code_not_ready', 'This code is not ready yet.');
  const plan = body.plan === 'creator' ? 'creator' : body.plan === 'pro' ? 'pro' : null;
  if (!plan) throw new HttpError(400, 'invalid_plan', 'plan: pro or creator.');
  const priceId = env[`PADDLE_PRICE_${plan.toUpperCase()}_MONTH`];
  if (!priceId) throw new HttpError(503, 'not_configured', 'Payments are not configured yet.');
  const why = await codeRight(env, user);
  if (why) throw new HttpError(409, 'code_not_allowed', why === 'already_used' ? 'A partner code was already used on this account.' : 'Partner codes are for a first subscription.', { reason: why });
  const custom = { user_id: user.id, partner: p.ref };
  // the same extras as the usual checkout (src/account.js): the first source of the browser, the measuring consent, TikTok's id
  if (typeof body.src === 'string' && /^(?:(?:ref|utm|dir):[a-z0-9._-]{1,40}|site:[a-z0-9.-]{3,48}|ai:[a-z]{2,12}|[a-z0-9_-]{1,24})$/.test(body.src)) custom.src = body.src;
  if (body.mc === 1 || body.mc === 0) custom.mc = body.mc;
  if (typeof body.ttclid === 'string' && /^[\w.-]{1,200}$/.test(body.ttclid)) custom.ttclid = body.ttclid;
  const u = await env.DB.prepare('SELECT paddle_customer_id FROM users WHERE id = ?1').bind(user.id).first();
  const t = await paddleApi(env, 'POST', '/transactions', {
    items: [{ price_id: priceId, quantity: 1 }], discount_id: p.discount_id, collection_mode: 'automatic', custom_data: custom,
    ...(u && u.paddle_customer_id ? { customer_id: u.paddle_customer_id } : {}),
  });
  const id = t && t.data && t.data.id;
  if (!id || !/^txn_\w+$/.test(id)) throw new HttpError(502, 'paddle_error', 'The payment could not be prepared.');
  return { transactionId: id, partner: p.ref, name: p.name, pct: PARTNER_PCT, plan };
}

// the webhook (paddle.js applyTransaction): a payment with a partner's discount fixes the account's partner, once
export async function partnerAfterPayment(env, userId, discountId, customPartner, at) {
  if (!userId || !(await partnersOn(env))) return;
  let ref = null;
  if (discountId && DISCOUNT.test(discountId)) {
    const p = await env.DB.prepare('SELECT ref FROM partners WHERE discount_id = ?1').bind(discountId).first();
    if (p) ref = p.ref;
  }
  if (!ref) return;   // custom_data.partner alone (no discount on the payment) does not count: the code was not used
  await env.DB.prepare('UPDATE users SET partner_ref = ?2, partner_code_at = ?3 WHERE id = ?1 AND partner_code_at IS NULL').bind(userId, ref, at).run().catch(() => {});
}

// ---- the dashboard: one line per partner ----
export async function partnerStats(env, now = Date.now()) {
  if (!(await partnersOn(env))) return { on: false, partners: [] };
  const pe = payEnv(env), q = (sql, ...b) => env.DB.prepare(sql).bind(...b).all().then((r) => r.results || []);
  const partners = await q('SELECT * FROM partners ORDER BY created_at, ref');
  const refs = new Set(partners.map((p) => p.ref));
  const [users, pays, refunds, subs, counts] = await Promise.all([
    q("SELECT id, created_at, signup_source, partner_ref FROM users WHERE partner_ref IS NOT NULL OR signup_source LIKE 'ref:%'"),
    q("SELECT id, user_id, subscription_id, currency, total, earnings, billed_at, source, discount_id FROM payments WHERE env = ?1 AND user_id IS NOT NULL ORDER BY billed_at", pe),
    q("SELECT transaction_id, total FROM refunds WHERE env = ?1 AND status = 'approved' AND action IN ('refund', 'chargeback')", pe).catch(() => []),
    q('SELECT id, user_id, status, trial_started_at, cancel_at, current_period_end FROM subscriptions WHERE env = ?1 AND user_id IS NOT NULL', pe),
    q("SELECT name, SUM(n) AS n FROM daily_counts WHERE name LIKE 'fs:visit:ref:%' OR name LIKE 'fs:export_ok:ref:%' GROUP BY name"),
  ]);
  const disc = new Map(partners.filter((p) => p.discount_id).map((p) => [p.discount_id, p.ref]));
  // who brought each account: the code, else the link of the account, else the link of its first payment
  const who = new Map();
  for (const u of users) {
    const r = u.partner_ref && refs.has(u.partner_ref) ? u.partner_ref : (u.signup_source || '').startsWith('ref:') && refs.has(u.signup_source.slice(4)) ? u.signup_source.slice(4) : null;
    if (r) who.set(u.id, r);
  }
  for (const p of pays) {
    if (who.has(p.user_id)) continue;
    const r = p.discount_id && disc.get(p.discount_id) ? disc.get(p.discount_id) : (p.source || '').startsWith('ref:') && refs.has(p.source.slice(4)) ? p.source.slice(4) : null;
    if (r) who.set(p.user_id, r);
  }
  const refunded = new Map();
  for (const r of refunds) refunded.set(r.transaction_id, (refunded.get(r.transaction_id) || 0) + (r.total || 0));
  // each subscriber: first payment, end (if any)
  const firstPaid = new Map();
  for (const p of pays) if (p.total > 0 && !firstPaid.has(p.user_id)) firstPaid.set(p.user_id, p.billed_at);
  const subOf = new Map();
  for (const s of subs) if (!subOf.has(s.user_id) || ['active', 'past_due'].includes(s.status)) subOf.set(s.user_id, s);
  const endOf = (uid) => { const s = subOf.get(uid); if (!s) return 0; if (['active', 'past_due'].includes(s.status)) return Infinity; return s.cancel_at || s.current_period_end || 0; };
  const activeAt = (ref, t) => { let n = 0; for (const [uid, r] of who) if (r === ref && firstPaid.has(uid) && firstPaid.get(uid) <= t && endOf(uid) > t) n++; return n; };
  const ev = Object.fromEntries(counts.map((c) => [c.name, c.n || 0]));
  const monthStart = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), 1);

  const out = partners.map((p) => {
    const mine = [...who].filter(([, r]) => r === p.ref).map(([uid]) => uid), set = new Set(mine);
    const row = { ref: p.ref, name: p.name, code: p.code || null, link: '/?ref=' + p.ref, ready: !!(p.code && p.discount_id), discountId: p.discount_id || null,
      rate: p.rate_pct != null ? { fixed: p.rate_pct } : { steps: [30, 35, 40] }, months: p.months, active: !!p.active,
      clicks: ev['fs:visit:ref:' + p.ref] || 0, videos: ev['fs:export_ok:ref:' + p.ref] || 0,
      accounts: mine.length,   // the accounts it brought (by its code, else its link)
      codeUsers: users.filter((u) => u.partner_ref === p.ref).length,
      trials: subs.filter((s) => set.has(s.user_id) && s.trial_started_at).length,
      subscribers: mine.filter((uid) => firstPaid.has(uid) && endOf(uid) > now).length,
      cashed: {}, net: {}, commission: {}, commissionMonth: {}, pending: 0, rateNow: p.rate_pct != null ? p.rate_pct : stepRate(0) };
    row.rateNow = p.rate_pct != null ? p.rate_pct : stepRate(row.subscribers);
    for (const pay of pays) {
      if (!set.has(pay.user_id) || pay.total <= 0) continue;
      const add = (o, v) => { o[pay.currency] = Math.round(((o[pay.currency] || 0) + v) * 100) / 100; };
      add(row.cashed, pay.total / 100);
      if (pay.earnings == null) { row.pending++; continue; }   // Paddle has not computed it yet: counted later
      const net = pay.earnings * Math.max(0, 1 - (refunded.get(pay.id) || 0) / pay.total) / 100;
      add(row.net, net);
      if (pay.billed_at > firstPaid.get(pay.user_id) + (p.months || 12) * MONTH) continue;   // after the 12 months
      const rate = p.rate_pct != null ? p.rate_pct : stepRate(activeAt(p.ref, pay.billed_at));
      add(row.commission, net * rate / 100);
      if (pay.billed_at >= monthStart) add(row.commissionMonth, net * rate / 100);
    }
    return row;
  });
  return { on: true, pct: PARTNER_PCT, partners: out };
}

// POST /api/admin/partners {ref, name, code?, discount_id?, rate_pct?, active?}: add a partner or change one (no redeploy)
export async function savePartner(env, b, now = Date.now()) {
  if (!(await partnersOn(env))) throw new HttpError(409, 'not_ready', 'Migration 0030 is not applied yet.');
  const ref = String(b.ref || '').trim().toLowerCase();
  if (!REF.test(ref)) throw new HttpError(400, 'invalid_ref', 'ref: 2-24 letters a-z, digits, - or _.');
  const name = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);
  if (!name) throw new HttpError(400, 'invalid_name', 'name: 1-60 characters.');
  const code = b.code ? String(b.code).trim().toUpperCase() : null;
  if (code && !CODE.test(code)) throw new HttpError(400, 'invalid_code', 'code: 2-32 letters A-Z or digits.');
  const discount = b.discount_id ? String(b.discount_id).trim() : null;
  if (discount && !DISCOUNT.test(discount)) throw new HttpError(400, 'invalid_discount', 'discount_id: dsc_…');
  const rate = b.rate_pct == null || b.rate_pct === '' ? null : Number(b.rate_pct);
  if (rate != null && !(Number.isInteger(rate) && rate >= 0 && rate <= 90)) throw new HttpError(400, 'invalid_rate', 'rate_pct: 0-90 (0 = no commission), or empty for the Discord steps.');
  const active = b.active === false ? 0 : 1;
  if (code) {
    const other = await env.DB.prepare('SELECT ref FROM partners WHERE code = ?1 AND ref != ?2').bind(code, ref).first();
    if (other) throw new HttpError(409, 'code_taken', 'This code belongs to another partner.');
  }
  await env.DB.prepare(`INSERT INTO partners (ref, name, code, discount_id, rate_pct, active, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
    ON CONFLICT(ref) DO UPDATE SET name = ?2, code = ?3, discount_id = ?4, rate_pct = ?5, active = ?6`).bind(ref, name, code, discount, rate, active, now).run();
  return partnerStats(env, now);
}
