// « Le mode Clip s'arrête le 31 janvier » (30/12/2026): one e-mail to the people who already subscribe, text approved by the
// owner on 30/12 (15 h 02, « Oui, et prévenir les abonnés »). The terms promise an e-mail 30 days before an important change.
// It leaves by itself in the hour after this version is online (called from GET /api/me, never from a branch preview), once per
// account (a key in webhook_events), real payments only. Not taken by Resend → the key is taken back, the next run tries again.
// The file can go after 31/01/2027 (docs/clip/RETRAIT.md).
import { payEnv, subscriptionActive } from './entitlements.js';
import { hit } from './ratelimit.js';
import { once } from './notify.js';

export const CLIP_MAIL_BEFORE = Date.UTC(2026, 11, 31, 23, 0);   // subscribed before 1/01, 0 h in Paris
export const CLIP_MAIL_END = Date.UTC(2027, 0, 4, 23, 0);        // no late notice after 4/01
export const CLIP_END = Date.UTC(2027, 0, 31, 23, 0);                   // the same day as CLIP_UNTIL (src/app.js)
const EVERY_MS = 10 * 60e3, PER_RUN = 25, GAP_MS = 250;         // Resend: 10 requests a second at most, shared with the sign-in codes
// Cloudflare cuts what still runs 30 s after the answer: a run stops by itself before that, the others leave ten minutes later
const RUN_MS = 18e3, WAIT_MS = 8e3;

const TEXT = {
  fr: { subject: 'Le mode Clip s’arrête le 31 janvier', lines: ['Salut,',
    'Le mode Clip (la vidéo 16:9 du morceau entier) ne sera plus dans Stalak à partir du 1er février 2027. Il n’était pas encore au niveau qu’on veut.',
    'D’ici là, tu le trouves toujours dans « Mon compte », puis « L’ancienne version ». Le reste de ton abonnement ne change pas.',
    'Tu peux annuler à tout moment depuis « Mon compte ».', 'Stalak'] },
  en: { subject: 'Clip mode ends on January 31', lines: ['Hi,',
    'Clip mode (the 16:9 video of your whole song) will leave Stalak on February 1, 2027. It wasn’t at the level we want yet.',
    'Until then you’ll still find it in “My account”, then “The previous version”. Nothing else in your plan changes.',
    'You can cancel anytime from “My account”.', 'Stalak'] },
};
export function clipMail(lang) {
  const l = lang === 'fr' ? 'fr' : 'en', t = TEXT[l];
  return { subject: t.subject, text: t.lines.join('\n\n') + '\n',
    html: `<!doctype html><html lang="${l}"><head><meta charset="utf-8"></head><body>${t.lines.map((x) => `<p>${x}</p>`).join('')}</body></html>` };
}

// → how many left. Never twice to the same account.
export async function clipNotice(env, now = Date.now(), gap = GAP_MS, run = RUN_MS) {
  if (now >= CLIP_MAIL_END || payEnv(env) !== 'production' || !env.RESEND_API_KEY) return 0;
  const { results } = await env.DB.prepare(`SELECT u.id, u.email, u.lang, s.status, s.trial_result, s.current_period_end, s.cancel_at FROM subscriptions s JOIN users u ON u.id = s.user_id
    WHERE s.env = 'production' AND s.status IN ('active', 'trialing', 'past_due') AND COALESCE(s.started_at, 0) < ?1 AND u.email IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM webhook_events w WHERE w.event_id = 'clipend:' || u.id) ORDER BY u.id`).bind(CLIP_MAIL_BEFORE).all();
  // only those who can still use the Clip mode: a first payment that failed gives no Pro, and who has already stopped is gone before the end
  const who = [...new Map(results.filter((x) => subscriptionActive(x, now) && !(x.cancel_at && x.cancel_at < CLIP_END)).map((x) => [x.id, x])).values()].slice(0, PER_RUN);
  let sent = 0;
  const t0 = Date.now();
  for (const u of who) {
    // the wait first, the mark only just before the e-mail: cut in the middle, nobody is marked without their e-mail
    if (sent && gap) await new Promise((r) => setTimeout(r, gap));
    if (Date.now() - t0 > run) break;
    const key = 'clipend:' + u.id;
    if (!(await once(env, key))) continue;
    const m = clipMail(u.lang);
    let ok = false;
    try {
      const res = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(WAIT_MS),
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify({ from: 'Stalak <99sayso@stalak.app>', to: [u.email], reply_to: 'contact@stalak.app', subject: m.subject, text: m.text, html: m.html }) });
      ok = res.ok;
    } catch { /* unreachable */ }
    if (ok) { sent++; continue; }
    await env.DB.prepare('DELETE FROM webhook_events WHERE event_id = ?1').bind(key).run().catch(() => {});
    console.warn('[stalak] clip mail not taken');
    break;   // the next run tries again (same Idempotency-Key: never twice, even if Resend had taken it)
  }
  return sent;
}

export async function maybeClipNotice(env, ctx, now = Date.now()) {
  try {
    if (now >= CLIP_MAIL_END || payEnv(env) !== 'production' || (await hit(env, 'cron:clipmail', EVERY_MS, now)).count !== 1) return false;
    const p = clipNotice(env, now).catch((e) => console.error('[stalak] clip mail', e && e.message ? e.message : e));
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p); else await p;
    return true;
  } catch { return false; }
}
