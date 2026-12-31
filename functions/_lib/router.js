// All /api/* routes. Entry point: functions/api/[[path]].js
import { HttpError, json, errorResponse, checkCsrf, readJson, readText, clearSessionCookie, clientIp } from './http.js';
import { currentUser, requireUser, logout, loginPassword, setPassword, recentCodeSession, signup, signupVerify, loginVerify, forgot, reset, failKey } from './auth.js';
import { oauthStart, oauthCallback, enabledProviders, PROVIDERS } from './oauth.js';
import { updateProfile, avatar, avatarUrl, AVATAR_TYPES } from './profile.js';
import { entitlementsFor, requirePlan, FEATURES, LIMITS, payEnv, userSubscription } from './entitlements.js';
import { oldOpen } from './oldversion.js';
import { alertOwner } from './alerts.js';
import { turnstileSiteKey } from './turnstile.js';
import { yearlyReminders } from './reminders.js';
import { handleWebhook, portalLinks, cancelSubscriptionNow, changePlan } from './paddle.js';
import { partnerInfo, partnerCheckout } from './partners.js';
import { getArtist, putArtist, putListeners, spotifyArtistId } from './artist.js';
import { statsFor } from './stats.js';
import { spotifyNow, spotifyWeekly, apifyOn } from './spotify.js';
import { trialPrices, creatorTrialPrices, offeredTrialPlans, trialOffered, trialMarkOnDelete, cancelTrial, cancelPage, trialReminders, TRIAL_DAYS, offer1Offered } from './trial.js';
import { social, socialWebhook, isSocialWebhook, socialProviders, socialVisible, deleteSocialAccounts } from './social.js';
import { tiktok } from './tiktok.js';   // Réseaux sociaux: « Publier sur TikTok », « Mes stats »
import { clarityDaily } from './clarity.js';
import { saveHeard } from './heard.js';
import { saveTips, emailsStop, projectNudges } from './activation.js';
import { trialMails, maybeTrialMails, answerWhy, answerWhyAccount, whyPage, cancelAsk } from './trialmail.js';
import { dropBadge, badgesFor } from './badges.js';
import { projectCover, coverUrl, COVER_TYPES, projectFiles, storageInfo, checkProjectFiles, dropUnusedFiles, readyFiles, deleteProjectMedia, deleteUserMedia, maybeCleanup, cleanupCloud, cloudAvailable } from './cloud.js';
import { timingSafeEqual, sha256Hex } from './crypto.js';
import { limit } from './ratelimit.js';
import { transcribe } from './lyrics.js';
import { helpChat } from './help.js';
import { admin } from './admin.js';
import { support } from './support.js';
import { cancelThanks } from './thanks.js';
import { maybeClipNotice } from './clipmail.js';
import { optinAsk, optinLink } from './optin.js';
import { presence, bump, event, exportTotal, bumpUserDay } from './metrics.js';

const PROJECT_MAX_BYTES = 256 * 1024; // ~200 KB of project JSON + envelope
const PROJECT_MAX_COUNT = 200;
const PROJECT_ID = /^[A-Za-z0-9_-]{1,64}$/;
const STATE_CHANGING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function publicUser(u) {
  return u ? {
    id: u.id, email: u.email, lang: u.lang, createdAt: new Date(u.created_at).toISOString(),
    // 26/11: « Where did you hear about Stalak? » already answered (or skipped): never asked again; the tips e-mails box
    heardAsked: !!u.heard_at, emailTips: u.email_tips == null ? null : u.email_tips === 1,
    displayName: u.display_name || null,
    avatarUrl: avatarUrl(u),
    hasPassword: !!u.password_hash,
    passwordSetAt: u.password_set_at ? new Date(u.password_set_at).toISOString() : null,
    emailVerified: !!u.email_verified_at,
    providers: u.providers || [],
  } : null;
}

// How the current session was opened; recentCode = may set a new password without the current one.
function publicSession(u) {
  return u ? { method: u.s_method || null, recentCode: recentCodeSession(u) } : null;
}

export async function videosWeek(env, userId, now = Date.now()) {
  const from = new Date(now - 6 * 864e5).toISOString().slice(0, 10);
  const r = await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS n FROM user_day_counts WHERE user_id = ?1 AND name = 'export_ok' AND day >= ?2")
    .bind(userId, from).first().catch(() => null);
  return r ? r.n || 0 : 0;
}

async function meResponse(env, user, headers) {
  const { entitlements, subscription } = await entitlementsFor(env, user);
  // 31/12: may this account still open the previous version? (oldversion.js; the V2 shows its line only then)
  if (user && subscription && oldOpen(await userSubscription(env, user.id))) entitlements.old = true;
  if (user) {
    const { results } = await env.DB.prepare('SELECT provider FROM identities WHERE user_id = ?1 ORDER BY created_at').bind(user.id).all();
    user.providers = results.map((r) => r.provider);
  }
  // 2/12 (trialmail.js): « Pourquoi tu arrêtes ? » to ask in the app (only while on, and only after a cancel not answered yet)
  const ask = user ? await cancelAsk(env, user) : null;
  // 2/12 (badges.js): the badge collection of the account
  // 3/12: what « Stats » really does now (onboarding plan): the weekly Spotify figures only when the robot's key is there
  const stats = { spotifyTracking: apifyOn(env) };
  // 3/12 (App, accueil « vidéos faites »): the videos exported by this account over the last 7 days (today and the 6 days
  // before, UTC), from the per-account day counters (user_day_counts « export_ok »: a finished video, signed in)
  if (user) stats.videosWeek = await videosWeek(env, user.id);
  const badges = user ? await badgesFor(env, user, entitlements.plan) : null;
  return json({ user: publicUser(user), session: publicSession(user), entitlements, subscription, stats, ...(badges ? { badges } : {}), ...(ask ? { cancelAsk: ask } : {}) }, 200, headers);
}

function config(env, social) {
  return {
    // 23/11: the free trial as the app reads it (App, app/essai-pro: config.trial = {days, plans}); null without its prices
    // 4/12: plans = ['pro', 'creator'] once a Creator Plus trial price is set (PADDLE_PRICE_CREATOR_MONTH_TRIAL / _YEAR_TRIAL)
    // 10/12: null when TRIAL_OFFER = "0" (back to buying directly), the trial prices kept for the trials already running
    trial: offeredTrialPlans(env).length ? { days: TRIAL_DAYS, plans: offeredTrialPlans(env),
      // 4/12 (Chef): the offers (plan:billing) that have a 7-day trial, read by the Pro paywall « façon Duolingo » (app/paywall-duo)
      offers: [['pro', trialPrices(env)], ['creator', creatorTrialPrices(env)]].flatMap(([p, t]) => ['month', 'year'].filter((i) => t[i]).map((i) => p + ':' + i)) } : null,
    // 23/11 (owner): the measuring tools, loaded by src/consent.js only after « Accepter » (ids, not secrets; none = no banner)
    measure: {
      clarity: env.CLARITY_PROJECT_ID || null, ga4: env.GA4_MEASUREMENT_ID || null,
      // 25/11: the TikTok pixel's id (public): the browser pixel after « Accepter » (visit, export, payment window, purchase)
      tiktok: /^[A-Z0-9]{10,30}$/.test(String(env.TIKTOK_PIXEL_ID || '')) ? String(env.TIKTOK_PIXEL_ID) : null,
    },
    paddle: {
      environment: env.PADDLE_ENV === 'production' ? 'production' : 'sandbox',
      clientToken: env.PADDLE_CLIENT_TOKEN || null,
      // the 2 plans on sale (offer of 30/10, evening), by billing interval (null = not on sale yet); month / year = Pro,
      // for pages opened before this version
      prices: {
        pro: { month: env.PADDLE_PRICE_PRO_MONTH || null, year: env.PADDLE_PRICE_PRO_YEAR || null },
        creator: { month: env.PADDLE_PRICE_CREATOR_MONTH || null, year: env.PADDLE_PRICE_CREATOR_YEAR || null },
        month: env.PADDLE_PRICE_PRO_MONTH || null, year: env.PADDLE_PRICE_PRO_YEAR || null,
        // 23/11: Stalak Pro with a 7-day free trial (same amounts). Only for an account with entitlements.trialEligible;
        // a trial taken without the right to it is ended at once by the server (trial.js)
        // 10/12: both absent when TRIAL_OFFER = "0"
        ...(trialOffered(env) ? { proTrial: trialPrices(env),
        // 4/12: Creator Plus monthly with a 7-day free trial (same amount); same right as the Pro trial (one per person)
        creatorTrial: creatorTrialPrices(env) } : {}),
        // 23/11 (evening): « Retire le filigrane pour 1 € » (end screen with the watermark only): 7 days of Pro for 1 €, then
        // Pro monthly. Only with entitlements.offer1Eligible (checked again by the server at the webhook)
        // 30/12: null when OFFER1_OFFER = "0" (no longer offered; the weeks already running go on, trial.js)
        proOffer1: offer1Offered(env) ? env.PADDLE_PRICE_PRO_OFFER1 : null,
      },
      trialDays: TRIAL_DAYS,
    },
    // prices shown (in dollars: Paddle converts them and adds the VAT of the country), and what each plan unlocks
    // (entitlements.js: the same table as the server)
    plans: {
      pro: { month: { amount: '7.99', currency: 'USD' }, year: { amount: '49.99', currency: 'USD' } },
      creator: { month: { amount: '14.99', currency: 'USD' }, year: { amount: '99.99', currency: 'USD' } },
    },
    planFeatures: FEATURES,
    planLimits: LIMITS,
    // social: the networks a person can link (TikTok / Instagram), only those whose keys are set (social.js)
    features: { socialConnect: env.SOCIAL_CONNECT_ENABLED === '1', social: social || socialProviders(env), cloudSave: cloudAvailable(env) },
    // sign-in with Google / Apple / Microsoft: only the providers whose keys are set (the buttons show only those)
    auth: { providers: enabledProviders(env), passwordMin: 8, turnstile: turnstileSiteKey(env) },
  };
}

// Saved projects: the JSON state here (D1), their media files in R2 (cloud.js: /api/projects/:id/files/...).
async function projects(request, env, method, rest, ctx) {
  const user = await requireUser(request, env);
  // saved projects are part of Stalak Pro: without it, no access at all (they come back if the user subscribes again)
  const plan = await requirePlan(env, user, 'cloud');
  const id = rest[0];
  if (!id) {
    if (method !== 'GET') throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
    const { results } = await env.DB.prepare(
      'SELECT id, name, size, media_bytes, created_at, updated_at, opened_at, cover_at FROM projects WHERE user_id = ?1 ORDER BY updated_at DESC'
    ).bind(user.id).all();
    const storage = await storageInfo(env, user.id, plan);
    await maybeCleanup(env, ctx);   // the 6-month rule, at most every 6 hours (cloud.js)
    return json({ projects: results.map((p) => ({ id: p.id, name: p.name, size: p.size, mediaBytes: p.media_bytes || 0,
      createdAt: new Date(p.created_at).toISOString(), updatedAt: new Date(p.updated_at).toISOString(),
      openedAt: new Date(p.opened_at || p.updated_at).toISOString(), coverUrl: coverUrl(p.id, p.cover_at) })), storage });
  }
  if (!PROJECT_ID.test(id)) throw new HttpError(400, 'invalid_id', 'Project id: 1-64 letters, digits, - or _.');
  if (rest[1] === 'files') return projectFiles(request, env, method, user, id, rest.slice(2));
  // the Galerie's cover (cloud.js)
  if (rest[1] === 'cover' && rest.length === 2) return projectCover(request, env, method, user, id);
  if (rest.length > 1) throw new HttpError(404, 'not_found', 'Unknown API route.');

  if (method === 'GET') {
    const p = await env.DB.prepare('SELECT * FROM projects WHERE user_id = ?1 AND id = ?2').bind(user.id, id).first();
    if (!p) throw new HttpError(404, 'not_found', 'Project not found.');
    // opened: the 6-month clock starts again
    await env.DB.prepare('UPDATE projects SET opened_at = ?3, warned_at = NULL WHERE user_id = ?1 AND id = ?2').bind(user.id, id, Date.now()).run();
    return json({ id: p.id, name: p.name, state: JSON.parse(p.data), updatedAt: new Date(p.updated_at).toISOString(),
      mediaBytes: p.media_bytes || 0, files: await readyFiles(env, user.id, id) });
  }
  if (method === 'PUT') {
    const raw = await readText(request, PROJECT_MAX_BYTES);
    let body;
    try { body = JSON.parse(raw); } catch { throw new HttpError(400, 'invalid_json', 'Body must be JSON.'); }
    if (!body || typeof body !== 'object' || body.state === undefined) throw new HttpError(400, 'invalid_project', 'Body must be {name, state}.');
    // automatic saving (Creator Plus) sends a new version every few seconds while the person edits: at most 900 an hour
    await limit(env, `save:${user.id}`, 900, 3600e3, 'Too many saves, try again in a moment.');
    // no name (automatic saving of a project already online): the name stays as it is (renamed in the Galerie, say)
    const name = body.name == null ? null : String(body.name).slice(0, 120);
    const data = JSON.stringify(body.state);
    // more than the plan's space (e.g. Max 100 GB → Pro 20 GB): nothing is erased, new saves wait until it fits again
    const space = await storageInfo(env, user.id, plan);
    if (space.used > space.quota) throw new HttpError(413, 'quota_exceeded', 'Your online space is full for your plan: delete projects first.', { used: space.used, quota: space.quota, needed: 0 });
    // with media: body.files = the ids of the uploaded files this version uses (all must be there); the others are erased
    const withFiles = body.files !== undefined;
    const mediaBytes = withFiles ? await checkProjectFiles(env, user.id, id, body.files) : null;
    const now = Date.now();
    const exists = await env.DB.prepare('SELECT 1 AS x FROM projects WHERE user_id = ?1 AND id = ?2').bind(user.id, id).first();
    if (!exists) {
      const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM projects WHERE user_id = ?1').bind(user.id).first();
      if (c.n >= PROJECT_MAX_COUNT) throw new HttpError(409, 'too_many_projects', `At most ${PROJECT_MAX_COUNT} saved projects.`);
    }
    await env.DB.prepare(
      `INSERT INTO projects (user_id, id, name, data, size, created_at, updated_at, opened_at, media_bytes) VALUES (?1, ?2, COALESCE(?3, ''), ?4, ?5, ?6, ?6, ?6, COALESCE(?7, 0))
       ON CONFLICT(user_id, id) DO UPDATE SET name = COALESCE(?3, name), data = ?4, size = ?5, updated_at = ?6, opened_at = ?6, warned_at = NULL,
         media_bytes = COALESCE(?7, media_bytes)`
    ).bind(user.id, id, name, data, data.length, now, mediaBytes).run();
    if (withFiles) await dropUnusedFiles(env, user.id, id, body.files);
    if (!exists) await bump(env, 'cloud_save');   // the dashboard counts the projects started online, not every automatic save
    return json({ ok: true, id, created: !exists, updatedAt: new Date(now).toISOString(), mediaBytes: mediaBytes || 0, storage: await storageInfo(env, user.id, plan) });
  }
  if (method === 'PATCH') {
    // rename only (Pro not needed: it is the user's own data)
    const body = await readJson(request);
    const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!name) throw new HttpError(400, 'invalid_name', 'The name cannot be empty.');
    const r = await env.DB.prepare('UPDATE projects SET name = ?3 WHERE user_id = ?1 AND id = ?2').bind(user.id, id, name).run();
    if (!r.meta.changes) throw new HttpError(404, 'not_found', 'Project not found.');
    return json({ ok: true, id, name });
  }
  if (method === 'DELETE') {
    await deleteProjectMedia(env, user.id, id);
    await env.DB.prepare('DELETE FROM projects WHERE user_id = ?1 AND id = ?2').bind(user.id, id).run();
    return json({ ok: true, storage: await storageInfo(env, user.id, plan) });
  }
  throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
}

// An outside cron (or a person) runs the 6-month rule: POST with "Authorization: Bearer <CRON_SECRET>".
function cronAuth(request, env) {
  const want = env.CRON_SECRET || '';
  const got = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (want.length < 16 || !timingSafeEqual(got, want)) throw new HttpError(404, 'not_found', 'Unknown API route.');
}
async function cronCleanup(request, env) {
  cronAuth(request, env);
  return json({ ok: true, ...(await cleanupCloud(env)), ...(await yearlyReminders(env)), ...(await trialReminders(env)), ...(await clarityDaily(env)), ...(await spotifyWeekly(env)), ...(await projectNudges(env)), ...(await trialMails(env)) });
}

// Signed in: the session cookie (and the trusted-device cookie), then the same answer as GET /api/me.
function signedIn(env, { user, cookies }) {
  return meResponse(env, user, { 'Set-Cookie': cookies });
}

async function deleteAccount(request, env) {
  const user = await requireUser(request, env);
  const body = await readJson(request);
  if (body.confirm !== true) throw new HttpError(400, 'confirm_required', 'Send {"confirm": true} to delete the account.');
  // Stop any running Paddle subscription first, so nobody keeps paying for a deleted account. Only those of the Paddle
  // environment in use (a test subscription cannot be reached with the real keys). Paddle saying the subscription is
  // unknown or already stopped (4xx) does not block the deletion (a legal right): it is noted, the owner is told.
  // Paddle out of reach (5xx, network): 502, nothing is deleted, the person tries again (nobody keeps paying unseen).
  const { results } = await env.DB.prepare(
    "SELECT id FROM subscriptions WHERE user_id = ?1 AND env = ?2 AND status IN ('active','trialing','past_due','paused')"
  ).bind(user.id, payEnv(env)).all();
  for (const s of results) {
    try { await cancelSubscriptionNow(env, s.id); }
    catch (e) {
      // only « unknown » (404) or « already stopped / cannot be changed any more » (400, 409, 422 with such a code);
      // a key refused (401, 403) or Paddle out of reach is not a reason to delete while the billing may go on
      const gone = e && (e.paddleStatus === 404 || ([400, 409, 422].includes(e.paddleStatus) && /cancel|not_found|locked|inactive/i.test(String(e.paddleCode || ''))));
      if (!gone) throw e;
      console.warn('[stalak] account delete: Paddle refused the cancel', s.id, e.paddleStatus, e.paddleCode || '');
      await alertOwner(env, 'delete_cancel', 'Account deleted: check a subscription in Paddle',
        `An account was deleted, but Paddle refused to stop its subscription ${s.id} (HTTP ${e.paddleStatus}${e.paddleCode ? ', ' + e.paddleCode : ''}).\n` +
        'Open it in Paddle (Customers → Subscriptions) and cancel it by hand if it is still active.');
    }
  }
  // the thank-you e-mail still waiting at Resend (audit of 6/11, point 12)
  const tk = await env.DB.prepare('SELECT thanks_mail_id, thanked_at FROM users WHERE id = ?1').bind(user.id).first().catch(() => null);
  await cancelThanks(env, tk);
  // linked TikTok / Instagram accounts: tokens revoked, rows erased (social.js)
  await deleteSocialAccounts(env, user.id);
  // the media files saved online (R2), then their rows with the rest
  await deleteUserMedia(env, user.id);
  // 23/11, free trial: the account had a subscription or a trial → the mark of its address (HMAC), erased 12 months later
  const trialMarkW = await trialMarkOnDelete(env, user);
  await env.DB.batch([
    ...(trialMarkW ? [trialMarkW] : []),
    env.DB.prepare('DELETE FROM file_parts WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM project_files WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM projects WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM subscriptions WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM login_codes WHERE email = ?1').bind(user.email),
    env.DB.prepare('DELETE FROM auth_codes WHERE email = ?1').bind(user.email),
    env.DB.prepare('DELETE FROM trusted_devices WHERE user_id = ?1').bind(user.id),
    // audit of 6/11, point 12: the daily use of the automatic lyrics goes with the account too
    env.DB.prepare('DELETE FROM lyrics_usage WHERE user_id = ?1').bind(user.id),
    // 23/11: the onboarding answers and the listeners given in « Stats »
    env.DB.prepare('DELETE FROM artist_profiles WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM listener_counts WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM user_day_counts WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM user_badges WHERE user_id = ?1').bind(user.id),   // 2/12: the badge collection
    env.DB.prepare('DELETE FROM user_badge_pending WHERE user_id = ?1').bind(user.id),
    ...['spotify_snapshots', 'spotify_releases', 'spotify_track_counts', 'spotify_sync'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?1`).bind(user.id)),
    env.DB.prepare('DELETE FROM identities WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('DELETE FROM rate_limits WHERE key = ?1').bind(await failKey(user.email)),
    // « Parler à un humain »: the conversations of this account go too; payments stay (accounting) without the link
    env.DB.prepare('DELETE FROM ticket_messages WHERE ticket_id IN (SELECT id FROM tickets WHERE user_id = ?1)').bind(user.id),
    env.DB.prepare('DELETE FROM tickets WHERE user_id = ?1').bind(user.id),
    env.DB.prepare('UPDATE payments SET user_id = NULL WHERE user_id = ?1').bind(user.id),
    // the users row holds the display name, the photo and the password hash: all gone with it
    env.DB.prepare('DELETE FROM users WHERE id = ?1').bind(user.id),
  ]);
  // Note: Paddle keeps its own invoices/customer record (legal accounting obligation as Merchant of Record).
  return json({ ok: true, deleted: true }, 200, { 'Set-Cookie': clearSessionCookie() });
}

// ref:<code> | utm:<source> | dir:<directory> | site:<domain> | a site kind (tiktok, ig, yt, google…) | direct
// 25/11: « ai:chatgpt »… (AI assistants), and dots in ?ref= / utm codes (« utm:chatgpt.com »)
export const SIGNUP_SOURCE = /^(?:(?:ref|utm|dir):[a-z0-9._-]{1,40}|site:[a-z0-9.-]{3,48}|ai:(?:chatgpt|perplexity|claude|gemini|copilot|other)|[a-z0-9_-]{1,24})$/;
// <branch or id>.<project>.pages.dev = a preview deployment of Cloudflare Pages (the bare <project>.pages.dev is production)
export const isPreviewHost = (h) => /^[^.]+\.[^.]+\.pages\.dev$/i.test(String(h || ''));
const PREVIEW_BLOCKED = (route, parts, method) => route === 'paddle/webhook' || route.startsWith('cron/') || route === 'paddle/change' ||
  (route === 'trial/cancel' && method === 'POST') || ((route === 'cancel-why' || route === 'account/cancel-why') && method === 'POST') ||
  (route === 'account' && method === 'DELETE') || isSocialWebhook(parts);

export async function handle(request, env, ctx) {
  try {
    return await dispatch(request, env, ctx);
  } catch (e) {
    const res = errorResponse(e);
    // a server error (5xx, not a refusal): counted for the dashboard, and the owner gets an e-mail (at most one an hour)
    if (res.status >= 500 && env.DB) {
      const path = new URL(request.url).pathname.replace(/\/(?:p|u|sub|txn|ctm|t)?_?[A-Za-z0-9_-]{12,}/g, '/:id').slice(0, 80);
      const code = (e && e.code) || 'internal_error';
      const p = bump(env, 'err_5xx').then(() => alertOwner(env, 'server_error', `Server error ${res.status} (${code})`,
        `${request.method} ${path} answered ${res.status} ${code}.\nOther errors of the same hour are counted on the dashboard (« Erreurs serveur »), without a new e-mail.`));
      if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p.catch(() => {})); else await p.catch(() => {});
    }
    return res;
  }
}

async function dispatch(request, env, ctx) {
    if (!env.DB) throw new HttpError(500, 'not_configured', 'D1 binding DB is missing.');
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
    const route = parts.join('/');

    // A preview of a branch (<id>.stalak-site.pages.dev) uses the real database until a separate one is set up
    // (wrangler.toml [env.preview], then PREVIEW_ISOLATED = "1"): until then, nothing there may touch payments or run
    // the server-to-server jobs (audit of 30/10). Sign-in and the rest stay usable to check a branch.
    if (isPreviewHost(url.hostname) && env.PREVIEW_ISOLATED !== '1' && PREVIEW_BLOCKED(route, parts, method)) {
      throw new HttpError(403, 'preview_readonly', 'Not available on a preview deployment (it shares the real database).');
    }

    // The webhook is server-to-server: authenticated by its signature, not by Origin.
    if (route === 'paddle/webhook') {
      if (method !== 'POST') throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
      return json(await handleWebhook(request, env, ctx));
    }
    // Google / Apple / Microsoft: browser navigations (Apple comes back with a cross-site form POST, checked by state + cookie)
    if (parts[0] === 'auth' && parts[1] === 'oauth' && parts.length === 4 && PROVIDERS[parts[2]]) {
      if (parts[3] === 'start') {
        if (method !== 'GET') throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
        return oauthStart(request, env, parts[2]);
      }
      if (parts[3] === 'callback') return oauthCallback(request, env, parts[2], method);
    }
    // Meta (Instagram) tells Stalak an account was unlinked or asks for its data to be erased: signed by the app secret
    if (isSocialWebhook(parts)) return socialWebhook(request, env, parts[1], parts[2], method);
    // the owner's dashboard (admin.js): admin host + Cloudflare Access token, its own Origin check; 404 anywhere else
    if (parts[0] === 'admin') return admin(request, env, method, parts.slice(1));
    // 26/11: « Me désinscrire » of the reminder e-mails: the link is signed (HMAC), and mail apps send their one-click
    // unsubscribe (List-Unsubscribe-Post) from their own servers, without Origin: no CSRF rule here, the signature is the check
    if (route === 'emails/stop') {
      if (method !== 'GET' && method !== 'POST') throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
      return emailsStop(request, env);
    }
    if (route === 'cron/cloud-cleanup') {
      if (method !== 'POST') throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
      return cronCleanup(request, env);
    }
    // raw media bytes (project files): application/octet-stream, which a plain cross-site form cannot send either
    const rawUpload = method === 'PUT' && parts[0] === 'projects' && parts[2] === 'files' && parts.length >= 4;
    const coverUpload = method === 'PUT' && parts[0] === 'projects' && parts[2] === 'cover' && parts.length === 3;
    // Réseaux sociaux: a piece of a video sent to TikTok (/api/tiktok/publish/:id/chunk/:n), raw bytes too
    const ttChunk = method === 'PUT' && parts[0] === 'tiktok' && parts[1] === 'publish' && parts[3] === 'chunk' && parts.length === 5;
    // (26/11) the buttons of the e-mail pages (optin.js: « Oui, je confirme », « Me désinscrire ») are plain HTML forms: they send
    // application/x-www-form-urlencoded (they were refused before, 415); the Origin check stays
    const formPage = method === 'POST' && (route === 'optin/confirm' || route === 'optin/stop');
    if (STATE_CHANGING.has(method)) checkCsrf(request, env, route === 'me/avatar' && method === 'PUT' ? AVATAR_TYPES : rawUpload || ttChunk ? ['application/octet-stream'] : coverUpload ? COVER_TYPES : formPage ? ['application/x-www-form-urlencoded'] : []);

    switch (route) {
      case 'stats/exports':   // public: the total of videos exported (home page counter), cached 5 minutes
        if (method !== 'GET') break;
        return json(await exportTotal(env), 200, { 'Cache-Control': 'public, max-age=300' });
      // Comptes (23/11): the onboarding answers (mobile redesign, point 13) and the weekly monthly listeners of « Stats »
      case 'artist': {
        const u = await requireUser(request, env);
        if (method === 'GET') return json(await getArtist(env, u), 200, { 'Cache-Control': 'no-store' });
        if (method !== 'PUT') break;
        await limit(env, `artist:${u.id}`, 120, 3600e3, 'Too many requests, try again later.');
        const before = await env.DB.prepare('SELECT spotify_url FROM artist_profiles WHERE user_id = ?1').bind(u.id).first();
        const res = await putArtist(env, u, await readJson(request, 4096));
        // 24/11 (« Stats »): a new Spotify artist → the old artist's figures go, the new ones are read at once in the background
        // (for the loading screen), at most 5 times a day per account (the robot costs money)
        const was = spotifyArtistId(before && before.spotify_url), now = spotifyArtistId(res.profile && res.profile.links.spotify);
        if (was !== now) {
          await env.DB.batch(['spotify_snapshots', 'spotify_releases', 'spotify_track_counts', 'spotify_sync']
            .map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?1`).bind(u.id)));
          if (now && await limit(env, `spnow:${u.id}`, 5, 864e5, '').then(() => true, () => false)) {
            const p = spotifyNow(env, u.id).catch((e) => console.warn('[stalak] spotify now', e && e.message));
            if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p); else await p;
          }
        }
        return json(res);
      }
      // 24/11: « Stats »: the free summary, and the Pro part (null + locked for a free account). ?lang=fr|en for the sentences
      case 'stats': {
        if (method !== 'GET') break;
        const u = await requireUser(request, env);
        await limit(env, `stats:${u.id}`, 120, 3600e3, 'Too many requests, try again later.');
        return json(await statsFor(env, u, { lang: new URL(request.url).searchParams.get('lang') }), 200, { 'Cache-Control': 'no-store' });
      }
      case 'artist/listeners': {
        if (method !== 'PUT') break;
        const u = await requireUser(request, env);
        await limit(env, `artistl:${u.id}`, 60, 3600e3, 'Too many requests, try again later.');
        return json(await putListeners(env, u, await readJson(request, 512)));
      }
      case 'trial/cancel':
        // 23/11: the link of the reminder e-mail (GET: a page with one button) and its button (POST {s, t}), or the account
        // itself ({s} of its own subscription, signed in)
        if (method === 'GET') return cancelPage(env, new URL(request.url));
        if (method !== 'POST') break;
        await limit(env, 'trialcancel:' + (await sha256Hex('ip:' + clientIp(request))).slice(0, 32), 20, 3600e3, 'Too many requests, try again later.');
        return json(await cancelTrial(env, await readJson(request, 1024), await currentUser(request, env).catch(() => null)));
      // 2/12 (trialmail.js): « Pourquoi tu arrêtes ? » from the e-mail (GET: the page, nothing written; POST {s, t, r, x?}: the answer,
      // taken once) and from the card of the app, signed in (POST {r, x?})
      // 2/12 (badges.js): the drop of a badge after a successful export, drawn here (signed in only; signed out, the app draws)
      case 'badges/drop': {
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        const pv = isPreviewHost(url.hostname) && env.PREVIEW_ISOLATED !== '1';
        return json(await dropBadge(env, u, await readJson(request, 512), { preview: pv }));
      }
      case 'cancel-why':
        if (method === 'GET') return whyPage(env, new URL(request.url));
        if (method !== 'POST') break;
        await limit(env, 'cancelwhy:' + (await sha256Hex('ip:' + clientIp(request))).slice(0, 32), 20, 3600e3, 'Too many requests, try again later.');
        return json(await answerWhy(env, await readJson(request, 1024)));
      case 'account/cancel-why': {
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        await limit(env, `cancelwhy:${u.id}`, 20, 3600e3, 'Too many requests, try again later.');
        return json(await answerWhyAccount(env, u, await readJson(request, 1024)));
      }
      case 'config':
        if (method !== 'GET') break;
        // 26/11: TikTok hidden while the app is in Sandbox, except for the test accounts (social.js, socialVisible)
        return json(config(env, await socialVisible(env, await currentUser(request, env).catch(() => null))), 200, { 'Cache-Control': 'no-store' });
      case 'me':
        if (method === 'GET') {
          const u = await currentUser(request, env);
          // 26/11 (« Essais Pro »): the app opened while signed in, once more today for this account (a counter, nothing else)
          if (u) await bumpUserDay(env, u.id, 'open');
          // 2/12 (owner, 19 h 05): the e-mails of the trial, at most once an hour, never from a branch preview (trialmail.js)
          if (!isPreviewHost(url.hostname)) await maybeTrialMails(env, ctx);
          // 30/12 (owner's « oui »): the end of the Clip mode, one e-mail to the subscribers (clipmail.js)
          if (!isPreviewHost(url.hostname)) await maybeClipNotice(env, ctx);
          return meResponse(env, u);
        }
        if (method !== 'PATCH') break;
        return meResponse(env, await updateProfile(env, await requireUser(request, env), await readJson(request)));
      case 'me/avatar':
        return avatar(request, env, method);
      case 'auth/signup':
        if (method !== 'POST') break;
        return json(await signup(request, env, await readJson(request)));
      case 'auth/signup/verify':
        if (method !== 'POST') break;
        return signedIn(env, await signupVerify(request, env, await readJson(request)));
      case 'auth/login': {
        if (method !== 'POST') break;
        const r = await loginPassword(request, env, await readJson(request));
        if (r.needCode) return json(r.needCode);
        return signedIn(env, r);
      }
      case 'auth/login/verify':
        if (method !== 'POST') break;
        return signedIn(env, await loginVerify(request, env, await readJson(request)));
      case 'auth/forgot':
        if (method !== 'POST') break;
        return json(await forgot(request, env, await readJson(request)));
      case 'auth/reset': {
        if (method !== 'POST') break;
        const r = await reset(request, env, await readJson(request));
        if (r.codeOk) return json({ ok: true, codeOk: true });
        return signedIn(env, r);
      }
      case 'auth/password':
        if (method !== 'POST') break;
        return meResponse(env, await setPassword(request, env, await readJson(request)));
      case 'auth/send-code':
      case 'auth/verify':
        // v2 "code only" sign-in: replaced by sign up / sign in with a password (+ code on a new device) in v3
        if (method !== 'POST') break;
        throw new HttpError(410, 'gone', 'Sign in with your email and password, or use "Forgot password".');
      case 'auth/logout':
        if (method !== 'POST') break;
        return json({ ok: true }, 200, { 'Set-Cookie': await logout(request, env) });
      // 3/12 (Partenaires): what a partner's code or link gives (public), and the first month with its discount (prepared here)
      case 'partner': {
        if (method !== 'GET') break;
        await limit(env, 'partner:ip:' + (await sha256Hex('ip:' + clientIp(request))).slice(0, 32), 60, 3600e3, 'Too many requests, try again later.');
        return json(await partnerInfo(env, url));
      }
      case 'partner/checkout': {
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        await limit(env, `partner-checkout:${u.id}`, 10, 3600e3, 'Too many tries, try again later.');
        return json(await partnerCheckout(env, u, await readJson(request, 1024)));
      }
      case 'paddle/portal':
        if (method !== 'POST') break;
        return json(await portalLinks(env, await requireUser(request, env)));
      case 'paddle/change': {
        // another plan on the same subscription (paddle.js changePlan): at most 30 requests (previews included) an hour per account
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        await limit(env, `plan:${u.id}`, 30, 3600e3, 'Too many plan changes, try again later.');
        return json(await changePlan(env, u, await readJson(request, 1024)));
      }
      case 'account':
        if (method !== 'DELETE') break;
        return deleteAccount(request, env);
      // 26/11 (docs/handoff/chef-question-source.md): « Where did you hear about Stalak? », once per account
      case 'account/heard': {
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        await limit(env, `heard:${u.id}`, 20, 3600e3, 'Too many requests, try again later.');
        return json(await saveHeard(env, u, await readJson(request, 512)));
      }
      // 26/11 (docs/handoff/chef-activation-rapide.md n°7): the tips / reminder e-mails box (never ticked beforehand)
      case 'account/emails': {
        if (method !== 'PUT') break;
        const u = await requireUser(request, env);
        await limit(env, `tips:${u.id}`, 30, 3600e3, 'Too many requests, try again later.');
        return json(await saveTips(env, u, await readJson(request, 256)));
      }
      case 'account/source': {
        // where a new account comes from (the page's first visit: ?ref=, utm, the site that sent it), for the owner's dashboard.
        // Written once, within the hour after sign-up (e-mail or Google alike); later calls change nothing.
        if (method !== 'POST') break;
        const u = await requireUser(request, env);
        const b = await readJson(request, 256);
        const src = typeof b.source === 'string' ? b.source.trim().toLowerCase() : '';
        if (!SIGNUP_SOURCE.test(src)) throw new HttpError(400, 'invalid_source', 'Unknown source.');
        const r = await env.DB.prepare('UPDATE users SET signup_source = ?2 WHERE id = ?1 AND signup_source IS NULL AND created_at > ?3')
          .bind(u.id, src, Date.now() - 3600e3).run();
        return json({ ok: true, saved: !!(r.meta && r.meta.changes) });
      }
      case 'lyrics/transcribe':
        // « Paroles automatiques » (Stalak Pro): one piece of the song's voice → timed words (functions/_lib/lyrics.js)
        if (method !== 'POST') break;
        return transcribe(request, env);
      case 'presence': {
        // the page is open (a random number per page load, no cookie): visits and live visitors on the dashboard
        if (method !== 'POST') break;
        const r = await presence(request, env);
        // now and then a visit also runs the daily tasks (at most every 6 hours): in case the daily Worker is not deployed
        if (Math.random() < 0.02) await maybeCleanup(env, ctx);
        return r;
      }
      case 'event':
        // a step of the funnel (export, ad, plans page, payment window): anonymous counters for the dashboard
        if (method !== 'POST') break;
        // left out of « vidéos par personne »: the owner (ADMIN_EMAILS) and the test agents (STATS_EXCLUDE_EMAILS), by the session
        {
          let me;   // the session is read once
          const cur = () => (me === undefined ? (me = currentUser(request, env).catch(() => null)) : me);
          return event(request, env, async () => {
            const list = `${env.ADMIN_EMAILS || ''},${env.STATS_EXCLUDE_EMAILS || ''}`.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
            if (!list.length) return false;
            const u = await cur();
            return !!(u && list.includes(String(u.email).toLowerCase()));
          }, async () => {
            // 26/11 (« Essais Pro »): the signed-in account of a finished video, and whether it exports without the watermark
            const u = await cur();
            if (!u) return null;
            const r = await entitlementsFor(env, u).catch(() => null);
            return { id: u.id, nowm: !!(r && r.entitlements && Array.isArray(r.entitlements.features) && r.entitlements.features.includes('nowm')) };
          });
        }
      // report of 7/11: e-mails given freely by free users at the end of a video (optin.js)
      case 'optin':
        if (method !== 'POST') break;
        return optinAsk(request, env);
      case 'optin/confirm':
      case 'optin/stop':
        if (method !== 'GET' && method !== 'POST') break;
        return optinLink(request, env, route === 'optin/confirm' ? 'confirm' : 'stop');
      case 'help/chat':
        // the help assistant of the ice cube (functions/_lib/help.js): open to everyone, signed in or not
        if (method !== 'POST') break;
        return helpChat(request, env);
      default:
        if (parts[0] === 'projects' && parts.length <= 6) return projects(request, env, method, parts.slice(1), ctx);
        if (parts[0] === 'connect' && parts.length <= 3) return social(request, env, method, parts.slice(1));
        if (parts[0] === 'tiktok' && parts.length <= 5) return tiktok(request, env, method, parts.slice(1));
        // « Parler à un humain » (support.js)
        if (parts[0] === 'support') return support(request, env, method, parts.slice(1), ctx);
        throw new HttpError(404, 'not_found', 'Unknown API route.');
    }
    throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
}
