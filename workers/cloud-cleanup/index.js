// Stalak: the 6-month rule of online saving, run once a day by Cloudflare (Cron Trigger).
// Pages Functions have no cron: this small separate Worker shares the D1 database and the R2 bucket of the site and
// calls the same code (functions/_lib/cloud.js): e-mail warning 14 days before, then deletion of the projects not
// opened for 6 months, unfinished uploads and orphan files.
// Deploy (once, from the repository root):  npx wrangler deploy -c workers/cloud-cleanup/wrangler.toml
// Secret for the warning e-mails:           npx wrangler secret put RESEND_API_KEY -c workers/cloud-cleanup/wrangler.toml
// Without this Worker, the same cleanup still runs lazily from the site (at most every 6 hours, see BACKEND.md).
import { cleanupCloud } from '../../functions/_lib/cloud.js';
import { yearlyReminders } from '../../functions/_lib/reminders.js';
import { dailyRetention } from '../../functions/_lib/retention.js';
import { clarityDaily } from '../../functions/_lib/clarity.js';
import { spotifyWeekly } from '../../functions/_lib/spotify.js';
import { projectNudges } from '../../functions/_lib/activation.js';
import { trialMails } from '../../functions/_lib/trialmail.js';

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(cleanupCloud(env, Date.now(), { max: 200 }).then((r) => console.log('[stalak] cloud cleanup', JSON.stringify(r)))
      // the yearly reminder of monthly subscribers (US terms), same day
      .then(() => yearlyReminders(env, Date.now(), { max: 100 })).then((r) => console.log('[stalak] yearly reminders', JSON.stringify(r)))
      // audit of 6/11, point 12: thank-you hashes 3 years, lyrics use 90 days, rate-limit counters (retention.js)
      .then(() => dailyRetention(env, Date.now())).then((r) => console.log('[stalak] retention', JSON.stringify(r)))
      // 24/11: the daily Clarity snapshot (needs the secret CLARITY_API_TOKEN on this Worker too; without it, the site does it)
      .then(() => clarityDaily(env, Date.now())).then((r) => console.log('[stalak] clarity', JSON.stringify(r)))
      // 24/11: the weekly Spotify figures (needs APIFY_TOKEN, SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET on this Worker too)
      .then(() => spotifyWeekly(env, Date.now())).then((r) => console.log('[stalak] spotify', JSON.stringify(r)))
      .then(() => projectNudges(env, Date.now())).then((r) => console.log('[stalak] nudges', JSON.stringify(r)))
      // 2/12: e-mails of the trial (needs TRIAL_EMAILS, PADDLE_ENV, AUTH_SECRET and the trial prices on this Worker too; else « off »)
      .then(() => trialMails(env, Date.now())).then((r) => console.log('[stalak] trial mails', JSON.stringify(r))));
  },
};
