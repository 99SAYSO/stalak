// Audit of 6/11, point 12: what is kept no longer than the privacy page says, with a real purge (not only now and then).
// Run with the daily tasks (cloud.js maybeCleanup, at most every 6 hours, and the daily Worker workers/cloud-cleanup).
//   - the thank-you hashes (webhook_events « thanks:… »): 3 years (purgeOldThanks, thanks.js);
//   - (23/11) the marks of the addresses of deleted accounts that had a subscription or a free trial (« trial:… », HMAC
//     with AUTH_SECRET): 12 months after the deletion (trial.js);
//   - the daily use of the automatic lyrics (lyrics_usage): 90 days;
//   - (2/12) the optional texts of « Pourquoi tu arrêtes ? » (trialmail.js): 90 days;
//   - the e-mails given at the end of a video (optin.js): unconfirmed 7 days, confirmed 3 years;
//   - the rate-limit counters (rate_limits: hashed IP addresses and e-mails), expired codes, sessions, devices: 24 hours after
//     their window or their end (ratelimit.js cleanup, which before only ran at random, 5 % of the sign-ins).
import { purgeOldThanks } from './thanks.js';
import { purgeOldTrialMarks } from './trial.js';
import { cleanup } from './ratelimit.js';
import { purgeOptins } from './optin.js';
import { purgeWhyTexts } from './trialmail.js';
import { purgePending } from './badges.js';

export const LYRICS_USAGE_KEEP_DAYS = 90;

export async function dailyRetention(env, now = Date.now()) {
  const out = {};
  out.thanks = await purgeOldThanks(env, now).catch(() => null);
  out.trialMarks = await purgeOldTrialMarks(env, now).catch(() => null);
  const old = new Date(now - LYRICS_USAGE_KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  const r = await env.DB.prepare('DELETE FROM lyrics_usage WHERE day < ?1').bind(old).run().catch(() => null);
  out.lyricsUsage = r && r.meta ? r.meta.changes || 0 : null;
  out.rateLimits = await cleanup(env, now).then(() => true, () => false);
  // 7/11: e-mails given at the end of a video: not confirmed after 7 days, or confirmed 3 years ago → erased
  out.optins = await purgeOptins(env, now).catch(() => null);
  // 26/11: the per-account day counters of « Essais Pro » (user_day_counts) after 120 days
  const r2 = await env.DB.prepare('DELETE FROM user_day_counts WHERE day < ?1').bind(new Date(now - 120 * 864e5).toISOString().slice(0, 10)).run().catch(() => null);
  out.userDays = r2 && r2.meta ? r2.meta.changes || 0 : null;
  // 26/11: the step funnel's anonymous rows (step_visits, wow_times) after 90 days
  const d90 = new Date(now - 90 * 864e5).toISOString().slice(0, 10);
  await env.DB.prepare('DELETE FROM step_visits WHERE day < ?1').bind(d90).run().catch(() => null);
  await env.DB.prepare('DELETE FROM wow_times WHERE day < ?1').bind(d90).run().catch(() => null);
  // 2/12: the optional short texts of « Pourquoi tu arrêtes ? » (cancel_texts, no link to an account) after 90 days
  out.whyTexts = await purgeWhyTexts(env, now).catch(() => null);
  // 2/12: the badges dropped while free and not taken within 24 h (badges.js)
  out.badgesPending = await purgePending(env, now).catch(() => null);
  return out;
}
