// « Mes versements » (Comptes, 5/12, docs/handoff/compte-versements.md): month by month, what the customers paid, what really
// comes back to the owner (after taxes and Paddle's fee), and Paddle's payouts to his bank account.
//
// What Paddle gives (checked in its documentation on 5/12):
// - each transaction / adjustment: `payout_totals` = the amounts in the currency of the owner's Paddle balance, after tax and
//   Paddle's fee, converted by Paddle at its own rate (kept by the webhook: payments.payout_earnings / refunds.payout_earnings);
// - no « payouts » list in the API: the only source is the « payout reconciliation » report (POST /reports, ready after a few
//   minutes, a CSV): one row per movement with the payout's remittance reference, its creation date and its period. It has
//   no « paid » date nor status: the owner sees « versé » once the 15th of the payout's month (+ 3 working days) is past;
// - the calendar (Paddle help « When and how do I get paid? »): on the 1st, the balance becomes a payout if it is over the
//   threshold set in the payout settings (100 $ / 100 € / 100 £ at least, else carried over); Paddle sends it by the 15th;
//   it can take up to 3 working days to reach the account. Dates we cannot read are written « estimé ».
// Only totals are kept: the report has customers' e-mails, they are never read into memory beyond the CSV line being parsed.
import { HttpError } from './http.js';
import { payEnv } from './entitlements.js';
import { paddleApi } from './paddle.js';

const DAY = 864e5;
export const START_DAY = '2026-10-31';
const REPORT_EVERY = 12 * 3600e3;       // a new payout report at most every 12 h
const PENDING_MAX = 2 * 3600e3;         // a report not ready after 2 h is forgotten, another one is asked

async function tablesOn(env) {
  try { await env.DB.prepare('SELECT ref FROM payouts LIMIT 0').all(); return true; } catch { return false; }
}
export const threshold = (env) => {
  const n = Number(env.PADDLE_PAYOUT_THRESHOLD || 100);
  return Number.isFinite(n) && n >= 100 ? n : 100;
};
const monthOf = (t) => new Date(t).toISOString().slice(0, 7);
const firstOfNext = (t) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); };
const sentBy = (created) => { const d = new Date(created); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 15); };
// the 15th + 3 working days: after this, a payout created by Paddle counts as « versé »
const arrivedBy = (created) => { let t = sentBy(created), n = 0; while (n < 3) { t += DAY; const w = new Date(t).getUTCDay(); if (w !== 0 && w !== 6) n++; } return t; };

// ---- reading Paddle (POST /api/admin/payouts/sync) ----
// 1. payout_totals of the payments and refunds that do not have them (older than migration 0032)
// 2. the payout report: ask one, or read the one asked earlier when it is ready
export async function syncPayouts(env, now = Date.now()) {
  if (!(await tablesOn(env))) throw new HttpError(409, 'not_ready', 'Migration 0032 is not applied yet.');
  const pe = payEnv(env), out = { filled: 0, refundsFilled: 0, report: null, error: null };
  try {
    const missing = (await env.DB.prepare("SELECT id FROM payments WHERE env = ?1 AND payout_currency IS NULL AND total > 0 AND id LIKE 'txn_%' ORDER BY billed_at LIMIT 50").bind(pe).all()).results || [];
    if (missing.length) {
      const r = await paddleApi(env, 'GET', '/transactions?per_page=50&id=' + missing.map((x) => x.id).join(','));
      for (const t of (r && r.data) || []) {
        const pt = t.details && t.details.payout_totals;
        if (!pt || !/^-?\d+$/.test(String(pt.earnings)) || !/^[A-Z]{3}$/.test(String(pt.currency_code || ''))) continue;
        await env.DB.prepare('UPDATE payments SET payout_earnings = ?2, payout_currency = ?3 WHERE id = ?1').bind(t.id, Number(pt.earnings), pt.currency_code).run();
        out.filled++;
      }
    }
    const missingR = (await env.DB.prepare("SELECT id FROM refunds WHERE env = ?1 AND payout_currency IS NULL AND status = 'approved' AND id LIKE 'adj_%' LIMIT 50").bind(pe).all()).results || [];
    if (missingR.length) {
      const r = await paddleApi(env, 'GET', '/adjustments?per_page=50&id=' + missingR.map((x) => x.id).join(','));
      for (const a of (r && r.data) || []) {
        const pt = a.payout_totals;
        if (!pt || !/^-?\d+$/.test(String(pt.earnings)) || !/^[A-Z]{3}$/.test(String(pt.currency_code || ''))) continue;
        await env.DB.prepare('UPDATE refunds SET payout_earnings = ?2, payout_currency = ?3 WHERE id = ?1').bind(a.id, Math.abs(Number(pt.earnings)), pt.currency_code).run();
        out.refundsFilled++;
      }
    }
    out.report = await reportStep(env, pe, now);
  } catch (e) {
    // 403: the API key may not read reports / transactions (Paddle → Developer tools → Authentication → the key → permissions)
    out.error = e && e.paddleStatus === 403 ? 'forbidden' : e && e.paddleStatus ? 'paddle_' + e.paddleStatus : 'error';
    if (!(e && e.paddleStatus)) console.error('[stalak] payouts sync', e && e.message);
  }
  await env.DB.prepare("INSERT INTO paddle_reports (id, env, status, created_at, done_at, error) VALUES ('sync:' || ?1, ?1, 'done', ?2, ?2, ?3) ON CONFLICT(id) DO UPDATE SET created_at = ?2, done_at = ?2, error = ?3")
    .bind(pe, now, out.error).run();
  return out;
}

async function reportStep(env, pe, now) {
  const last = await env.DB.prepare("SELECT * FROM paddle_reports WHERE env = ?1 AND id LIKE 'rep_%' ORDER BY created_at DESC LIMIT 1").bind(pe).first();
  if (last && last.status === 'pending' && now - last.created_at < PENDING_MAX) {
    const r = await paddleApi(env, 'GET', '/reports/' + encodeURIComponent(last.id));
    const st = r && r.data && r.data.status;
    if (st === 'ready') {
      const u = await paddleApi(env, 'GET', '/reports/' + encodeURIComponent(last.id) + '/download-url');
      const url = u && u.data && u.data.url;
      if (!url || !/^https:\/\//.test(url)) throw new Error('no report url');
      const res = await fetch(url);
      if (!res.ok) throw new Error('report download ' + res.status);
      const n = await storePayouts(env, pe, await res.text(), now);
      await env.DB.prepare("UPDATE paddle_reports SET status = 'done', done_at = ?2 WHERE id = ?1").bind(last.id, now).run();
      return { id: last.id, status: 'done', payouts: n };
    }
    if (st === 'failed' || st === 'expired') {
      await env.DB.prepare("UPDATE paddle_reports SET status = 'failed', done_at = ?2, error = ?3 WHERE id = ?1").bind(last.id, now, st).run();
      return { id: last.id, status: st };
    }
    return { id: last.id, status: 'pending' };
  }
  if (last && last.status === 'done' && now - last.done_at < REPORT_EVERY) return { id: last.id, status: 'done', fresh: true };
  const r = await paddleApi(env, 'POST', '/reports', { type: 'payout_reconciliation', filters: [{ name: 'balance_movement_date', operator: 'gte', value: START_DAY }] });
  const id = r && r.data && r.data.id;
  if (!id || !/^rep_\w+$/.test(id)) throw new Error('no report id');
  await env.DB.prepare("INSERT OR REPLACE INTO paddle_reports (id, env, status, created_at) VALUES (?1, ?2, 'pending', ?3)").bind(id, pe, now).run();
  return { id, status: 'pending', asked: true };
}

// a CSV line → fields (quotes, doubled quotes, commas inside quotes)
export function csvRows(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}
// money in the report: « 12.34 » (major units) or « 1234 » (cents)? Paddle reports give decimal amounts: kept in cents
const toCents = (v) => { const s = String(v || '').trim(); if (!/^-?\d+(\.\d+)?$/.test(s)) return 0; return Math.round(Number(s) * 100); };

// the report → one row per payout (only the 7 columns needed; nothing else of the CSV is kept)
export async function storePayouts(env, pe, csv, now = Date.now()) {
  const rows = csvRows(csv);
  if (!rows.length) return 0;
  const h = rows[0].map((x) => x.trim()), col = (n) => h.indexOf(n);
  const I = { ref: col('remittance_reference'), created: col('payout_created_at'), ps: col('payout_period_starts_at'), pe: col('payout_period_ends_at'),
    pcur: col('payout_currency_code'), bcur: col('balance_currency_code'), mv: col('balance_movement_in_balance_currency'), fees: col('payout_rebates_and_fees_in_balance_currency') };
  if (I.ref < 0 || I.mv < 0) throw new Error('report columns');
  const by = new Map();
  for (const r of rows.slice(1)) {
    const ref = (r[I.ref] || '').trim();
    if (!ref || !/^[\w.-]{1,80}$/.test(ref)) continue;          // a movement not yet in a payout: in the next one
    const p = by.get(ref) || { ref, created: Date.parse(r[I.created]) || null, ps: Date.parse(r[I.ps]) || null, pe: Date.parse(r[I.pe]) || null,
      cur: ((I.pcur >= 0 && r[I.pcur]) || (I.bcur >= 0 && r[I.bcur]) || '').trim().toUpperCase().slice(0, 3), amount: 0, n: 0 };
    p.amount += toCents(r[I.mv]) + (I.fees >= 0 ? toCents(r[I.fees]) : 0); p.n++;
    by.set(ref, p);
  }
  for (const p of by.values()) {
    if (!/^[A-Z]{3}$/.test(p.cur)) continue;
    await env.DB.prepare(`INSERT INTO payouts (ref, env, created_at, period_start, period_end, currency, amount, movements, fetched_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
      ON CONFLICT(ref) DO UPDATE SET created_at = ?3, period_start = ?4, period_end = ?5, currency = ?6, amount = ?7, movements = ?8, fetched_at = ?9`)
      .bind(p.ref, pe, p.created, p.ps, p.pe, p.cur, p.amount, p.n, now).run();
  }
  return by.size;
}

// ---- the card (GET /api/admin/payouts) ----
export async function payoutsView(env, now = Date.now()) {
  if (!(await tablesOn(env))) return { on: false };
  const pe = payEnv(env), q = (sql, ...b) => env.DB.prepare(sql).bind(...b).all().then((r) => r.results || []);
  const [pays, refunds, payouts, sync] = await Promise.all([
    q('SELECT billed_at, currency, total, tax, earnings, payout_earnings, payout_currency FROM payments WHERE env = ?1 AND total > 0 ORDER BY billed_at', pe),
    q("SELECT r.total, r.currency, r.payout_earnings, r.payout_currency, COALESCE(r.created_at, r.last_event_at) AS at FROM refunds r WHERE r.env = ?1 AND r.status = 'approved' AND r.action IN ('refund', 'chargeback')", pe),
    q('SELECT ref, created_at, period_start, period_end, currency, amount FROM payouts WHERE env = ?1 ORDER BY created_at', pe),
    env.DB.prepare("SELECT created_at, error FROM paddle_reports WHERE id = 'sync:' || ?1").bind(pe).first(),
  ]);
  const lastReport = await env.DB.prepare("SELECT status, created_at, done_at FROM paddle_reports WHERE env = ?1 AND id LIKE 'rep_%' ORDER BY created_at DESC LIMIT 1").bind(pe).first();
  const T = threshold(env), add = (o, c, v) => { o[c] = Math.round(((o[c] || 0) + v) * 100) / 100; };
  // the balance currency: the one of payout_totals (else the one of the payouts, else USD)
  const balCur = (pays.find((p) => p.payout_currency) || {}).payout_currency || (payouts[0] || {}).currency || 'USD';
  const months = new Map(), mk = (m) => months.get(m) || (months.set(m, { month: m, paid: {}, tax: {}, net: 0, netEstimated: false, refunded: 0, n: 0 }), months.get(m));
  for (let t = Date.parse(START_DAY + 'T00:00:00Z'); monthOf(t) <= monthOf(now); t = firstOfNext(t)) mk(monthOf(t));
  for (const p of pays) {
    const m = mk(monthOf(p.billed_at));
    add(m.paid, p.currency, p.total / 100); add(m.tax, p.currency, (p.tax || 0) / 100); m.n++;
    if (p.payout_currency === balCur && p.payout_earnings != null) m.net += p.payout_earnings / 100;
    else if (p.currency === balCur && p.earnings != null) { m.net += p.earnings / 100; if (!p.payout_currency) m.netEstimated = true; }
    else m.netEstimated = true;     // another currency without Paddle's conversion yet: shown as « à confirmer »
  }
  for (const r of refunds) {
    const m = mk(monthOf(r.at || now)), v = r.payout_currency === balCur && r.payout_earnings != null ? r.payout_earnings / 100 : r.currency === balCur ? r.total / 100 : 0;
    m.net -= v; m.refunded += v;
  }
  const list = [...months.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
  for (const m of list) { m.net = Math.round(m.net * 100) / 100; m.refunded = Math.round(m.refunded * 100) / 100; }

  // the payouts read in Paddle's report: « versé » after the 15th + 3 working days of their month, else « en route »
  const paid = payouts.map((p) => ({ ref: p.ref, created: p.created_at, periodStart: p.period_start, periodEnd: p.period_end, currency: p.currency, amount: p.amount / 100,
    status: p.created_at && now >= arrivedBy(p.created_at) ? 'paid' : 'sent', sentBy: p.created_at ? sentBy(p.created_at) : null }));
  // each month's sales → the payout made on the 1st after it (estimated when not in the report yet)
  const lastPeriodEnd = paid.reduce((a, p) => Math.max(a, p.periodEnd || p.created || 0), 0);
  let carry = 0;
  const cur = monthOf(now);
  for (const m of list) {
    const end = firstOfNext(Date.parse(m.month + '-01T00:00:00Z'));
    const p = paid.find((x) => x.periodEnd && x.periodEnd >= end - DAY && x.periodEnd <= end + 20 * DAY) || paid.find((x) => x.created && monthOf(x.created) === monthOf(end));
    if (p) { m.payout = { ref: p.ref, amount: p.amount, currency: p.currency, status: p.status, created: p.created, sentBy: p.sentBy, estimated: false }; carry = 0; continue; }
    if (lastPeriodEnd && end <= lastPeriodEnd) { m.payout = { included: true }; continue; }   // in a payout read for an earlier month
    carry += m.net;
    const enough = carry >= T;
    m.payout = m.month === cur
      ? { status: 'running', estimated: true, created: end, sentBy: sentBy(end), amount: Math.round(carry * 100) / 100, below: !enough, currency: balCur }
      : { status: !enough ? 'carried' : now >= arrivedBy(end) ? 'unconfirmed' : 'planned', estimated: true, created: end, sentBy: sentBy(end), amount: Math.round(carry * 100) / 100, below: !enough, currency: balCur };
    if (enough && m.month !== cur) carry = 0;
  }
  const totalPaid = Math.round(paid.filter((p) => p.status === 'paid').reduce((a, p) => a + p.amount, 0) * 100) / 100;
  // the next payout: one already created by Paddle and not arrived, else the estimate of the current month (or the carried one)
  const enRoute = paid.filter((p) => p.status === 'sent').pop();
  const pending = list.map((m) => m.payout).filter((p) => p && p.estimated && (p.status === 'planned' || p.status === 'running'));
  const next = enRoute ? { amount: enRoute.amount, currency: enRoute.currency, sentBy: enRoute.sentBy, created: enRoute.created, estimated: false, status: 'sent' }
    : pending.length ? { ...pending[0] } : null;
  return { on: true, balanceCurrency: balCur, threshold: T, totalPaid, paidCount: paid.filter((p) => p.status === 'paid').length, next, months: list.reverse(),
    payouts: paid.reverse(), sync: sync ? { at: sync.created_at, error: sync.error || null } : null,
    report: lastReport ? { status: lastReport.status, at: lastReport.done_at || lastReport.created_at } : null };
}
