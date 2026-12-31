// Counters for the owner's dashboard (functions/_lib/admin.js): features used per day, and visits.
// Nothing here can identify a person: no IP, no account, no cookie.
import { HttpError, json, readJson, clientIp } from './http.js';
import { limit } from './ratelimit.js';
import { sha256Hex } from './crypto.js';
import { cleanAv, versionOf } from './releases.js';

export const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
export const METRICS = ['help_q', 'help_fail', 'cloud_save', 'ticket', 'ticket_msg', 'code_mail', 'alert', 'err_5xx', 'paid_first'];

// Anonymous steps of the way to a subscription (audit of 30/10, « entonnoir »): the page tells POST /api/event {name}.
// A closed list; no cookie, no account, no number per visitor: only +1 on the day's counter `ev_<name>`.
// visit (the visits table) → export_ok → pro_offer → ad_shown → ad_ok → plans_open → checkout_open → paid_first (Paddle webhook).
// pro_offer: the Pro offer shown after the first video; ad_offer: a rewarded ad asked; ad_shown: the ad really on screen.
// export_retry: an export that failed and that the page made again by itself (safer settings, or once back in Stalak);
// export_saved: that second go worked (the person got the video); export_refused: a pack not started (too big for the device).
// export_resumed (23/12): a video made although something stopped its export in the middle (page left, encoder, decoder): it
// went on from where it was (cat: why).
// clip_ask (7/11, Clip mode): a 16:9 clip exported without Pro, the answer to the question (pro / reel / none)
export const EVENTS = ['export_start', 'export_ok', 'export_fail', 'export_retry', 'export_saved', 'export_refused', 'export_resumed', 'clip_ask', 'pro_offer', 'ad_offer', 'ad_shown', 'ad_ok', 'plans_open', 'checkout_open',
  'checkout_close', 'checkout_done',   // 7/11: the payment window closed without buying ({stage}), or paid
  'clip_open',    // audit of 13/11: the Clip mode opened (App sends it once per page, when the person chooses Clip)
  'consent_yes', 'consent_no',   // 23/11: the cookie banner answered (consent.js): « Accepter » / « Refuser », nothing else
  // 26/11 (« le wow en moins d'une minute », docs/handoff/chef-activation-rapide.md n°5-6): the steps of the editor, each once per
  // visit (vid); step_preview = the « wow » (1st preview of the edit), with the seconds since the arrival ({ms})
  'step_song', 'step_passage', 'step_take1', 'step_take3', 'step_preview', 'step_lyrics', 'step_export_start', 'step_export_ok',
  // 2/12 (App, owner's « ok »: 770 visits, 97 editors opened, and nothing counted in between): the home screen, each once per
  // visit (vid). home_song: « Choisir mon son » tapped; home_demo: « Voir un exemple »; home_src_*: the choice in « Où est ton
  // son ? » (files, a video of the gallery, a message app, a voice note, the example); home_pick_none: the file chooser closed
  // with nothing picked. Nothing about the person, the song or the file.
  'home_song', 'home_demo', 'home_src_files', 'home_src_gallery', 'home_src_msg', 'home_src_voice', 'home_src_demo', 'home_pick_none',
  'song_ko',   // 30/12 (the V2): a file given for the song that could not be read, once per visit. Nothing about the file
  // 30/12 (the V2), once per visit: home_out, the phone's browser opened in place of the one of an Android app (Instagram…) that cannot
  // save a video; home_in, that same visit has arrived there; take_back, the arrow touched while filming; song_back,
  // the question of the song left without a song (the arrow, « back »)
  'home_out', 'home_in', 'take_back', 'song_back',
  'song_later',   // 30/12 (the V2), once per visit: « Pas maintenant ? Garde le lien » touched in the help of the song
  // 31/12 (the V2, v18), once per visit, before the first take: « J'ai déjà filmé » touched; closed again without a video; 30 or 60 seconds chosen
  'take_gallery', 'take_pick_none', 'len_30', 'len_60',
  // 30/12 (the V2), once per visit: « Mets Stalak sur ton téléphone » shown; Android's own window asked for by the yellow button; installed
  // (Android only, an iPhone never says it); a visit opened from the icon of the home screen (iPhone too)
  'app_shown', 'app_go', 'app_ok', 'app_in',
  'home_view',   // 2/12 (A/B test of the home screen, owner's « ok »): the home screen shown on a phone, once per visit
  // 3/12 (owner's « ok », P3): the takes step, once per visit, while one's own song is loaded: the camera opened, refused or
  // impossible, closed with no take at all, a take imported from the phone
  'take_cam_open', 'take_cam_denied', 'take_cam_none', 'take_import',
  // 3/12 (App, écran de montage): plein écran ouvert, prise changée depuis les vignettes (une fois par page côté app)
  'edit_fullscreen', 'cut_take_pick',
  // 7/12 (App, « Sprint conversion », docs/handoff/chef-sprint-conversion.md): the new screens. export_ask: « Export your snippet »
  // shown before a free export, export_ask_free / export_ask_pro: the button chosen; recap_*: « How your free week works » before
  // Paddle (opened, « Continue to payment », back); sync_done / preview_auto: the takes synced and the preview opened by itself;
  // export_light_*: the lighter export offered after a memory failure, and made. Nothing about the person or the video.
  'export_ask', 'export_ask_free', 'export_ask_pro', 'recap_open', 'recap_continue', 'recap_back',
  'sync_done', 'preview_auto', 'export_light_offer', 'export_light_ok',
  // 9/12 (App, Clarity): « Make my snippet » tapped before the app was ready, done once it was; an example of the phone's home
  // opened big (tapped). Nothing about the person.
  'home_early_tap', 'lob_view',
  // 9/12 (App): « Export in 720p » offered before a long export (over 45 s) on an iPhone or an iPad
  'export_long_offer',
  // 10/12 (App, owner's option C): the phone paywall's Monthly / Yearly switch, the side chosen
  'pw_int_month', 'pw_int_year',
  // 31/12 (App, the V2's paywall): shown and button touched, once per visit, by what was touched just before
  // (mark: the watermark, fx, look: a Pro filter, lyrics, pack: 10 videos, done: the end screen)
  ...['mark', 'fx', 'look', 'lyrics', 'words', 'badge', 'pack', 'pro', 'done'].flatMap(w => ['pw_shown_' + w, 'pw_go_' + w]),
  // 11/12 (App, « qualité maximale »): the memory screen (full quality too heavy for the device) offered; the size the camera
  // really gave for the takes filmed in the app (cat r2160 / r1080 / r720 / rlow)
  'export_mem_offer', 'take_res',
  // 23/12 (App, audit mobile n° 6): a song without a video yet, kept on the phone for later; then taken up again
  'song_later', 'song_later_back',
  // 14/12 (App, the 1 € offer wherever Pro is offered): shown and button touched, by place — ask (screen 8 « Export your
  // snippet »), done (end of an export with the watermark), pop (the Pro window after a saved video)
  'of1_shown_ask', 'of1_shown_done', 'of1_shown_pop', 'of1_go_ask', 'of1_go_done', 'of1_go_pop',
  // (23/12: the Pro window no longer shows it, of1_*_pop stay for the figures of before)
  'paid_proj', 'paid_proj_clean',
  // 23/12 (App, audit mobile n° 3, 12, 13, 17): a shared « #pro » link of someone new opened on the home instead of the plans;
  // the second snippet with the same song: offered, new cuts, another part, « later »; paid from the end screen, the video made
  // again without the watermark by itself. Nothing about the person, the song or the video.
  'pro_link_home', 'nx_shown', 'nx_cut', 'nx_part', 'nx_later', 'paid_proj_auto',
  // 23/12 (audit of the phone, n° 19): the preview really watched, the imported videos that do not fit (PREVIEW_STEPS below)
  'preview_play', 'preview_full', 'preview_blocked', 'preview_black', 'take_doubt', 'take_doubt_swap', 'take_doubt_keep', 'seg_moved', 'export_black_ask', 'export_black_go'];
// 23/12: each once per visit and per device (st:<name>:<device>), its category in ev_<name>_<cat> (closed list). preview_play: 2 s of
// the edit played with the sound (auto: started by itself, tap); preview_full: played to the end; preview_blocked: the phone kept
// the sound back; preview_black: a black picture for 1 s (hole: no take there, pic: pictures that cannot be read, dark: a dark
// video); take_doubt: an imported video that does not fit (sound: another sound, none: no sound, pic: cannot be read, far:
// another moment of the song), _swap: « Pick another video » touched, _keep: kept; seg_moved: the passage moved to the videos;
// export_black_ask / _go: the export asked about a black part / made anyway. Nothing about the person, the song or the video.
export const PREVIEW_STEPS = { preview_play: ['auto', 'tap'], preview_full: [], preview_blocked: [], preview_black: ['hole', 'pic', 'dark'],
  take_doubt: ['sound', 'none', 'pic', 'far'], take_doubt_swap: [], take_doubt_keep: [], seg_moved: [], export_black_ask: [], export_black_go: [] };
export const TAKE_STEPS = ['take_cam_open', 'take_cam_denied', 'take_cam_none', 'take_import'];
// the A/B test of the phone's home screen (App draws a version per device and sends it as body.ab with home_* and step_*):
// one counter per step and version, once per visit: ab:<step>:<a|b>. Nothing else is kept.
export const AB = ['a', 'b'];
export const HOME_STEPS = ['home_view', 'home_song', 'home_demo', 'home_src_files', 'home_src_gallery', 'home_src_msg', 'home_src_voice', 'home_src_demo', 'home_pick_none', 'song_ko', 'home_out', 'home_in', 'take_back', 'song_back', 'song_later', 'take_gallery', 'take_pick_none', 'len_30', 'len_60', 'app_shown', 'app_go', 'app_ok', 'app_in'];
export const STEPS = ['step_song', 'step_passage', 'step_take1', 'step_take3', 'step_preview', 'step_lyrics', 'step_export_start', 'step_export_ok'];
export const DEVICES = ['ios', 'android', 'desktop'];
// the time from the arrival to step_preview (cat), a bucket only (app/activation-rapide); the exact seconds go in wow_times ({ms})
export const STEP_TOOK = ['s30', 's60', 's120', 's300', 'slong'];
// why an export failed, as a category only (App sends it): nothing about the person or the video
// (7/11) + encoder; closed: the page closed during the export; crash: an export that never ended, found at the next visit
// (the browser closed the tab: usually out of memory on a phone)
export const EXPORT_FAIL = ['memory', 'decoder', 'encoder', 'hidden', 'cancel', 'closed', 'crash', 'other'];
// (7/11, report of the figures, track 4) the details of an export that failed, each a closed list of buckets (body.x): never the
// video, the song, the account nor the size of a file. st: where it broke; fmt: the video's shape; kind: one video or a pack;
// path: WebCodecs (wc) or recorded in real time (rt); dur: the passage's length; took: time from the click; mem: the memory the
// browser tells (navigator.deviceMemory, in GB; iPhones never tell it: '?'). The device (iPhone / Android / computer) comes from
// the browser's name (deviceOf). Every value becomes one daily counter ev_xf_<key>_<value>, plus ev_xf_<device>_<cat>.
export const EXPORT_X = {
  st: ['start', 'prepare', 'frames', 'assemble', 'file', 'realtime'],
  fmt: ['916', '45', '11', '169'],
  kind: ['one', 'pack'],
  path: ['wc', 'wr', 'rt', 'none'],   // wr (2/12, App): pictures by WebCodecs, sound recorded (no AudioEncoder: iPhone before iOS 26)
  dur: ['d15', 'd30', 'd60', 'dlong'],
  took: ['t10', 't30', 't60', 't180', 'tlong'],
  mem: ['m1', 'm2', 'm4', 'm8', 'unk'],
  // 3/12 (App): the biggest take (its height: up to 720, 1080, more) and the number of takes (2, 3, 4 or more)
  res: ['r720', 'r1080', 'r4k'],
  takes: ['k2', 'k3', 'k4p'],
  // 8/12 (App, urgent): what broke — sound encoder, picture encoder refused at the start or during the work, no software
  // encoder left, reader of the takes, a picture, memory, other (failed exports only: not in CRASH_KEYS)
  why: ['aenc', 'vcfg', 'venc', 'venc_nosw', 'vdec', 'frame', 'mem', 'other'],
  // 11/12 (App, « qualité maximale »): the video's bitrate (16, 12, 10, 8, 5, 3 Mbit/s and more), its size (1080×1920 or 720×1280)
  // and why it is lighter — only by the person's choice: full, mem (« Export lighter »), lite (720p), pack (said for the memory)
  q: ['b16', 'b12', 'b10', 'b8', 'b5', 'b3'],
  out: ['o1080', 'o720'],
  low: ['full', 'mem', 'lite', 'pack'],
};
// 3/12 (« Exports qui plantent »): the same details for the exports that crash AND those that work, per device, so the dashboard
// can give a crash rate per bucket: ev_xk_<device>_<key>_<value> (failed, all but « cancel »: the person stopped it) and
// ev_xo_<device>_<key>_<value> (made); <device>_all for the totals. The st (where it broke) is only for the failed ones.
export const CRASH_KEYS = ['fmt', 'kind', 'path', 'dur', 'took', 'mem', 'res', 'takes', 'q', 'out', 'low'];
export const EVENTS_PER_IP_HOUR = 120;
// audit of 13/11: the plans opened without a feature are no longer all « other »: from the account menu or the header (menu),
// from the account page (account), from the pricing page's « Choose Pro » (pricing), from a #pro link (link)
export const EVENT_REASONS = ['filters', 'clip', 'fx', 'text', 'lyrics', 'pack', 'cloud', 'human', 'wm', 'menu', 'account', 'pricing', 'link', 'other'];

// 3/12: <prefix><device>_all and <prefix><device>_<key>_<value> for each known value of body.x (closed lists only)
async function bumpCrossed(env, p, dev, x) {
  x = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const names = [dev + '_all'];
  for (const k of CRASH_KEYS) if (EXPORT_X[k].includes(x[k])) names.push(dev + '_' + k + '_' + x[k]);
  for (const n of names) await bump(env, p + n);
}

// +1 on today's counter `name`. Never breaks the request that counts (the counter is only for the dashboard).
export async function bump(env, name, n = 1) {
  try {
    await env.DB.prepare(
      'INSERT INTO daily_counts (day, name, n) VALUES (?1, ?2, ?3) ON CONFLICT(day, name) DO UPDATE SET n = n + ?3'
    ).bind(today(), name, n).run();
  } catch (e) {
    console.error('[stalak] metric', name, e && e.message ? String(e.message).slice(0, 120) : 'error');
  }
}

// (22/11, owner's decision) the public counter on the home page: every video exported since the launch, the owner's
// tests included (« Déjà 275 vidéos montées avec Stalak »). One number, nothing else: no day, no country, no device.
export async function exportTotal(env) {
  const r = await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS t FROM daily_counts WHERE name = 'ev_export_ok'").first();
  return { total: Number(r && r.t) || 0 };
}

// +1 on this hour's counter `name` (hourly_counts, migration 0013): only the exports, for the « Heure par heure » page.
export async function bumpHour(env, name, now = Date.now()) {
  try {
    await env.DB.prepare(
      'INSERT INTO hourly_counts (hour, name, n) VALUES (?1, ?2, 1) ON CONFLICT(hour, name) DO UPDATE SET n = n + 1'
    ).bind(Math.floor(now / 3600e3), name).run();
  } catch (e) {
    console.error('[stalak] hourly metric', name, e && e.message ? String(e.message).slice(0, 120) : 'error');
  }
}

// audit of 30/10: one request + one D1 write per sign of life; every 5 min (was 1 min) spares the Cloudflare quota
export const PRESENCE_GAP_MS = 240e3;     // audit of 6/11: at most one write per visit every 4 minutes
export const VISIT_EVERY_S = 300;         // the page sends a sign of life every 5 minutes while it is shown (and when it comes back)
export const LIVE_MS = 390e3;             // "live" = seen in the last 6 min 30 s
export const NEW_VISITS_PER_IP_HOUR = 60; // new page loads counted per connection and per hour (sign-of-life updates are free)
export const VISITS_KEEP_DAYS = 90;
const VID = /^[A-Za-z0-9_-]{16,40}$/;

// Where a request comes from, for the dashboard: the COUNTRY Cloudflare gives (2 letters; never the IP nor the city) and the
// kind of device read from the browser's name (iPhone/iPad, Android, computer); nothing else is kept.
export function countryOf(request) {
  const c = String((request.cf && request.cf.country) || request.headers.get('CF-IPCountry') || '').toUpperCase();
  return /^[A-Z]{2}$/.test(c) && c !== 'XX' && c !== 'T1' ? c : null;
}
export function deviceOf(request) {
  const ua = request.headers.get('User-Agent') || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return ua ? 'desktop' : null;
}
// 23/12 (audit of the phone, n° 19): robots are left out of the visits and of every step, and counted apart (vs_bot, vs_bot:<why>).
// ua: the browser says it is one (search engines, previews of links, automated browsers); wd: the page is driven by a program
// (navigator.webdriver); net: the visit comes from a hosting centre, not from a phone or a home. Only the big hosting networks
// that hardly any VPN goes out by: never iCloud Private Relay (Cloudflare, Akamai, Fastly) nor Google's VPN (AS15169).
const BOT_UA = /(?:^|[^u])bot\b|bots?[\/;)]|crawl|spider|slurp|headless|lighthouse|page ?speed|phantomjs|puppeteer|playwright|selenium|facebookexternalhit|python-|curl\/|wget\/|go-http-client|okhttp|axios|node-fetch/i;
const HOSTING_ASN = new Set([16509, 14618, 396982, 8075, 14061, 24940, 45102, 132203]);   // Amazon ×2, Google Cloud, Azure, DigitalOcean, Hetzner, Alibaba, Tencent
export function botOf(request, body) {
  const ua = request.headers.get('User-Agent') || '';
  if (BOT_UA.test(ua) && !/cubot/i.test(ua)) return 'ua';
  if (body && body.wd === 1) return 'wd';
  return HOSTING_ASN.has(Number(request.cf && request.cf.asn)) ? 'net' : null;
}
// where the visit comes from (?ref=…, or the site that sent it, read by the page: src/app.js VISIT_REF)
export const SOURCE = /^[a-z0-9._-]{1,40}$/;   // 25/11: dots allowed (« chatgpt.com »)

// Report of 7/11, n°1 and 2: where the visits come from and how far each source goes, in ANONYMOUS totals per day
// (daily_counts, like the other counters): « vs:<source>:<country> » for each new visit, « fs:<step>:<source> » for each
// step of the funnel (visit, export_ok, plans_open, checkout_open, checkout_done). The source is worked out by the page
// (src/app.js VISIT_SRC) from ?ref= / utm_source / the site that sent the visit, only for this tab; nothing ties it to a
// person, an account or a visit number. A known platform, ref:<code>, site:<domain> or direct.
// 25/11 (Chef « sources et paiements »): the AI assistants. App sends « ai:<which> » (chatgpt.com / chat.openai.com,
// perplexity.ai, claude.ai, gemini.google.com, copilot.microsoft.com, or utm_source=chatgpt.com…); « ai » alone is accepted too.
// A ?ref= / utm code may now hold dots (« chatgpt.com »), 40 characters at most.
export const AI_ASSISTANTS = ['chatgpt', 'perplexity', 'claude', 'gemini', 'copilot', 'other'];
export const SRC_PLATFORMS = ['tiktok', 'ig', 'yt', 'google', 'discord', 'triller', 'x', 'reddit', 'facebook', 'bing', 'ai', 'direct', 'other'];
export const VISIT_SRC = new RegExp('^(?:ref:[a-z0-9._-]{1,40}|site:[a-z0-9.-]{3,48}|ai:(?:' + AI_ASSISTANTS.join('|') + '))$');
export const srcOf = (v) => (typeof v === 'string' && (SRC_PLATFORMS.includes(v) || VISIT_SRC.test(v)) ? v : null);
// 3/12: the steps also counted per version of the page (av:<version>:<name>), for « Versions » of the dashboard
export const AV_EVENTS = ['export_start', 'export_ok', 'export_fail', 'plans_open', 'checkout_open', 'checkout_done'];
export const FUNNEL_STEPS = ['export_ok', 'plans_open', 'checkout_open', 'checkout_done'];
// where the payment window was closed without buying (24/11, account.js onPaddleEvent): only saw the price / changed their
// details / chose a payment way / tried to pay. The 3 old names (before 24/11: 'details' was wrong, Paddle sends the e-mail
// Stalak gives as if typed) are still counted apart, for the pages not reloaded yet; the dashboard shows them as « old ».
export const CLOSE_STAGES = ['price', 'info', 'method', 'try'];
export const CLOSE_STAGES_OLD = ['start', 'details', 'payment'];

// 26/11 (« Essais Pro »): one counter per account and per day, no content (migration 0025): « open » (the app opened while
// signed in, from GET /api/me), « export_ok » and « export_nowm » (a finished video, without the watermark). Never fails.
export const USER_DAY = ['open', 'export_ok', 'export_nowm', 'takes', 'takes3'];   // 26/11: takes (step_take1 / step_take3), for the reminder of an unfinished project
export async function bumpUserDay(env, userId, name, now = Date.now()) {
  if (!userId || !USER_DAY.includes(name)) return;
  await env.DB.prepare(`INSERT INTO user_day_counts (user_id, day, name, n, first_at, last_at) VALUES (?1, ?2, ?3, 1, ?4, ?4)
    ON CONFLICT(user_id, day, name) DO UPDATE SET n = n + 1, last_at = ?4`).bind(userId, today(now), name, now).run()
    .catch((e) => console.error('[stalak] user day', e && e.message ? String(e.message).slice(0, 120) : 'error'));
}

// POST /api/event {name, cat?, ios?, why?}: one step of the funnel. Unknown names are refused (400), so the table holds
// only the names above. Limited per connection (hashed, like the visits).
export async function event(request, env, excluded = null, who = null) {
  const body = await readJson(request, 640);
  const name = typeof body.name === 'string' && EVENTS.includes(body.name) ? body.name : null;
  if (!name) throw new HttpError(400, 'invalid_event', 'Unknown event name.');
  const ipKey = (await sha256Hex('ip:' + clientIp(request))).slice(0, 32);
  await limit(env, `event:ip:${ipKey}`, EVENTS_PER_IP_HOUR, 3600e3);
  // 23/12: a robot counts nowhere (its visit is in vs_bot); a signed-in account behind a hosting network is a person
  { const bot = botOf(request, body); if (bot && !(bot === 'net' && who && await who().catch(() => null))) return json({ ok: true, bot: true }); }
  await bump(env, 'ev_' + name);
  if (name === 'export_ok') await bumpHour(env, 'export_ok');
  // 3/12 (tableau de bord v2): the steps that tell a version from another, counted per version of the page (`av`)
  const av = cleanAv(body.av);
  if (av && AV_EVENTS.includes(name)) await bump(env, 'av:' + av + ':' + name);   // the hour of the export (« Heure par heure »)
  // 26/11 (« le wow »): a step of the editor, once per visit (vid) when the page gives it; per device; the seconds to the wow
  if (STEPS.includes(name)) {
    const dev = deviceOf(request) || 'desktop';
    let first = true;
    if (typeof body.vid === 'string' && VID.test(body.vid)) {
      const w = await env.DB.prepare('INSERT OR IGNORE INTO step_visits (day, vid, step) VALUES (?1, ?2, ?3)').bind(today(), body.vid, name).run().catch(() => null);
      first = !!(w && w.meta && w.meta.changes === 1);
    }
    if (!first) return json({ ok: true, again: true });
    await bump(env, 'st:' + name + ':' + dev);
    if (AB.includes(body.ab)) await bump(env, 'ab:' + name + ':' + body.ab);   // 2/12: the same step for the version of the home screen
    const secs = Number(body.ms) / 1000;
    if (name === 'step_preview' && Number.isFinite(secs) && secs >= 0 && secs <= 6 * 3600) {
      await env.DB.prepare('INSERT INTO wow_times (day, device, secs) VALUES (?1, ?2, ?3)').bind(today(), dev, Math.round(secs)).run().catch(() => {});
    }
    // the takes of a signed-in account (the session goes with the steps, account.js): the reminder of an unfinished project
    if ((name === 'step_take1' || name === 'step_take3') && who) {
      const u = await who().catch(() => null);
      if (u && u.id) await bumpUserDay(env, u.id, name === 'step_take3' ? 'takes3' : 'takes');
    }
  }
  // 2/12: the home screen's steps, once per visit and per device (st:home_*:<device>); ev_home_* counts every tap
  if (HOME_STEPS.includes(name) || TAKE_STEPS.includes(name)) {
    let first = true;
    if (typeof body.vid === 'string' && VID.test(body.vid)) {
      const w = await env.DB.prepare('INSERT OR IGNORE INTO step_visits (day, vid, step) VALUES (?1, ?2, ?3)').bind(today(), body.vid, name).run().catch(() => null);
      first = !!(w && w.meta && w.meta.changes === 1);
    }
    if (!first) return json({ ok: true, again: true });
    await bump(env, 'st:' + name + ':' + (deviceOf(request) || 'desktop'));
    if (AB.includes(body.ab)) await bump(env, 'ab:' + name + ':' + body.ab);
  }
  // 23/12: the preview and the imported videos, once per visit; the category only from its closed list
  if (PREVIEW_STEPS[name]) {
    if (typeof body.vid === 'string' && VID.test(body.vid)) {
      const w = await env.DB.prepare('INSERT OR IGNORE INTO step_visits (day, vid, step) VALUES (?1, ?2, ?3)').bind(today(), body.vid, name).run().catch(() => null);
      if (!(w && w.meta && w.meta.changes === 1)) return json({ ok: true, again: true });
    }
    await bump(env, 'st:' + name + ':' + (deviceOf(request) || 'desktop'));
    if (PREVIEW_STEPS[name].includes(body.cat)) await bump(env, 'ev_' + name + '_' + body.cat);
  }
  // 26/11 (« Essais Pro »): a finished video of a signed-in account (the session goes with it, account.js), per account and day.
  // Without the watermark: what the page says (wm: false), else what the account may do (no watermark for Pro and the trial).
  if (name === 'export_ok' && who) {
    const u = await who().catch(() => null);
    if (u && u.id) {
      await bumpUserDay(env, u.id, 'export_ok');
      if (body.wm === false || (body.wm !== true && u.nowm)) await bumpUserDay(env, u.id, 'export_nowm');
    }
  }
  if (body.ios === true) await bump(env, 'ios_' + name);   // the same step on an iPhone / iPad
  // « Combien de vidéos par personne » (5/11): the page's random visit number (vid) with the finished videos, per day; never
  // the account. The owner's and the test agents' accounts are left out (excluded(): read from the session, nothing kept).
  if ((name === 'export_ok' || name === 'ad_ok') && typeof body.vid === 'string' && VID.test(body.vid) && !(excluded && await excluded())) {
    await env.DB.prepare(
      'INSERT INTO video_counts (day, vid, name, n, ios) VALUES (?1, ?2, ?3, 1, ?4) ON CONFLICT(day, vid, name) DO UPDATE SET n = n + 1'
    ).bind(today(), body.vid, name, body.ios === true || deviceOf(request) === 'ios' ? 1 : 0).run()
      .catch((e) => console.error('[stalak] video count', e && e.message ? String(e.message).slice(0, 120) : 'error'));
  }
  if (name === 'export_fail' || name === 'export_retry' || name === 'export_saved' || name === 'export_refused' || name === 'export_resumed') {
    const cat = EXPORT_FAIL.includes(body.cat) ? body.cat : 'other';
    if (name === 'export_fail') await bump(env, 'ev_export_fail_' + cat);
    else await bump(env, 'ev_' + name + '_' + cat);
    // the details (export_fail: what the person saw; export_retry: the first go of an export made again by itself)
    if (name === 'export_fail' || name === 'export_retry') {
      const p = name === 'export_fail' ? 'ev_xf_' : 'ev_xr_', dev = deviceOf(request) || 'desktop';
      const x = body.x && typeof body.x === 'object' && !Array.isArray(body.x) ? body.x : {};
      const names = ['dev_' + dev, dev + '_' + cat];
      for (const k in EXPORT_X) if (EXPORT_X[k].includes(x[k])) names.push(k + '_' + x[k]);
      for (const n of names) await bump(env, p + n);
    }
    if (name === 'export_fail' && cat !== 'cancel') await bumpCrossed(env, 'ev_xk_', deviceOf(request) || 'desktop', body.x);
  }
  if (name === 'export_ok') await bumpCrossed(env, 'ev_xo_', deviceOf(request) || 'desktop', body.x);
  // 11/12 (App): the size the camera gave for the takes filmed in the app, closed list (ev_take_res_r1080…)
  if (name === 'take_res' && ['r2160', 'r1080', 'r720', 'rlow'].includes(body.cat)) await bump(env, 'ev_take_res_' + body.cat);
  // the same device split for the starts and the videos made, so the dashboard can tell the share that fails on each device
  if (name === 'export_start' || name === 'export_ok') {
    const p = name === 'export_start' ? 'ev_xs_' : 'ev_xo_';
    await bump(env, p + (deviceOf(request) || 'desktop'));
    // (7/11, Clip mode) the kind of video: a 16:9 clip or a TikTok / Reels video
    if (body.cat === 'clip' || body.cat === 'reel') await bump(env, p + 'kind_' + body.cat);
  }
  // the steps: iPhone / Android / computer apart (ev_st_<device>_<step>), and the time to the activation (ev_step_preview_<bucket>)
  if (name.startsWith('step_')) {
    await bump(env, 'ev_st_' + (deviceOf(request) || 'desktop') + '_' + name);
    if (name === 'step_preview' && STEP_TOOK.includes(body.cat)) await bump(env, 'ev_step_preview_' + body.cat);
  }
  if (name === 'clip_ask') await bump(env, 'ev_clip_ask_' + (['pro', 'reel', 'none'].includes(body.cat) ? body.cat : 'none'));
  // 10/12 (App, the paywall's Monthly / Yearly switch): the billing of each payment window opened (ev_checkout_open_month / _year)
  if (name === 'checkout_open' && (body.cat === 'month' || body.cat === 'year')) await bump(env, 'ev_checkout_open_' + body.cat);
  if (name === 'plans_open' && typeof body.why === 'string') await bump(env, 'ev_plans_why_' + (EVENT_REASONS.includes(body.why) ? body.why : 'other'));
  // 7/11: the step of the funnel for its source (anonymous total), and where the payment window was closed without buying
  const src = srcOf(body.src);
  if (src && FUNNEL_STEPS.includes(name)) await bump(env, `fs:${name}:${src}`);
  if (name === 'checkout_close') await bump(env, 'ev_checkout_close_' + (CLOSE_STAGES.includes(body.stage) || CLOSE_STAGES_OLD.includes(body.stage) ? body.stage : 'price'));
  return json({ ok: true });
}

// POST /api/presence {vid, lang}: the page is open. One row per page load and per day, updated each minute.
export async function presence(request, env) {
  const body = await readJson(request, 1024);
  const vid = typeof body.vid === 'string' && VID.test(body.vid) ? body.vid : null;
  if (!vid) throw new HttpError(400, 'invalid_vid', 'vid: 16-40 letters, digits, - or _.');
  const lang = body.lang === 'fr' ? 'fr' : 'en';
  const source = typeof body.ref === 'string' && SOURCE.test(body.ref) ? body.ref : null;
  const back = body.back === true ? 1 : body.back === false ? 0 : null;
  const now = Date.now(), day = today(now);
  // 23/12: a robot is not a visit: counted once per page load in vs_bot, with why
  const bot = botOf(request, body);
  if (bot) {
    const w = await env.DB.prepare("INSERT OR IGNORE INTO step_visits (day, vid, step) VALUES (?1, ?2, 'bot')").bind(day, vid).run().catch(() => null);
    if (w && w.meta && w.meta.changes === 1) { await bump(env, 'vs_bot'); await bump(env, 'vs_bot:' + bot); }
    return json({ ok: true, every: VISIT_EVERY_S });
  }
  // 3/12 (tableau de bord v2): the version of Stalak this page runs (`av`, from the VERSION file); else the version of the day
  const av = cleanAv(body.av) || versionOf(day);
  const ins = (withAv) => env.DB.prepare(withAv
    ? `INSERT INTO visits (day, vid, first_at, last_at, lang, country, device, source, came_back, av) VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8, ?10)
     ON CONFLICT(day, vid) DO UPDATE SET last_at = ?3 WHERE visits.last_at < ?3 - ?9 RETURNING first_at`
    : `INSERT INTO visits (day, vid, first_at, last_at, lang, country, device, source, came_back) VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8)
     ON CONFLICT(day, vid) DO UPDATE SET last_at = ?3 WHERE visits.last_at < ?3 - ?9 RETURNING first_at`
  ).bind(...[day, vid, now, lang, countryOf(request), deviceOf(request), source, back, PRESENCE_GAP_MS].concat(withAv ? [av] : [])).first();
  // until migration 0029 is run (visits.av), the row is written without the version (the dashboard then uses the date)
  let row;
  try { row = await ins(true); } catch (e) { if (!/no column named av|has no column/i.test(String(e && e.message))) throw e; row = await ins(false); }
  // audit of 6/11, point 3: a sign of life less than 4 minutes after the last one writes nothing (the page sends one every
  // 5 minutes): one visitor sending thousands of them can no longer use up the database's daily writes
  if (row && row.first_at === now) {
    // a new page load: limited per connection, so nobody can fill the table with made-up visits
    const ipKey = (await sha256Hex('ip:' + clientIp(request))).slice(0, 32);
    try {
      await limit(env, `visit:ip:${ipKey}`, NEW_VISITS_PER_IP_HOUR, 3600e3);
    } catch (e) {
      await env.DB.prepare('DELETE FROM visits WHERE day = ?1 AND vid = ?2').bind(day, vid).run();
      throw e;
    }
    // 7/11: the new visit in the anonymous totals of its source and its country (and the first step of the funnel)
    const src = srcOf(body.src) || 'direct', c = countryOf(request) || 'XX';
    await bump(env, `vs:${src}:${/^[A-Z]{2}$/.test(c) ? c : 'XX'}`);
    await bump(env, `fs:visit:${src}`);
    // old visits go now and then
    if (Math.random() < 0.01) {
      const old = today(now - VISITS_KEEP_DAYS * 864e5);
      await env.DB.prepare('DELETE FROM visits WHERE day < ?1').bind(old).run().catch(() => {});
      await env.DB.prepare('DELETE FROM video_counts WHERE day < ?1').bind(old).run().catch(() => {});
      await env.DB.prepare('DELETE FROM hourly_counts WHERE hour < ?1').bind(Math.floor((now - VISITS_KEEP_DAYS * 864e5) / 3600e3)).run().catch(() => {});
    }
  }
  return json({ ok: true, every: VISIT_EVERY_S });
}
