// E-mails de l'essai et raison de l'annulation (Comptes, 2/12, docs/handoff/chef-emails-essai.md).
// Everything here is OFF until TRIAL_EMAILS = "1" in wrangler.toml (after the owner's « oui » on the preview), and only for real
// payments (PADDLE_ENV = "production": never sandbox, never a preview of a branch, whose webhook and daily jobs are blocked).
//
// 1. Welcome to the trial: ONE e-mail when a trial really starts (Paddle webhook, trial.js « started »; the daily jobs catch up
//    one not sent within 24 h). In the account's language, signed « 99sayso de Stalak », replies to contact@stalak.app. What the
//    trial unlocks, 3 things to try, a button to the app, and plainly: the end date, the price charged then (the real amount of
//    the country when Paddle gives it, else no amount) and how to stop it in 2 taps (the signed link of trial.js, then its button).
//    The 1 € offer gets the same e-mail with its own words (the conditions promise this confirmation).
// 2. Around day 3: ONE e-mail « Make your first video without the watermark », only if the account made no video without the
//    watermark since the start (user_day_counts « export_nowm »), never after a cancel, never to an account that unsubscribed
//    from the tips e-mails (users.email_tips = 0). No unsubscribe link in it (owner's decision of 2/12: one e-mail, once, tied to the
//    trial the person started; to be checked by Juridique).
// 3. The reminder before the first payment: NOT here and not turned on (trial.js trialReminders, TRIAL_REMINDER_EMAIL).
// 4. « Why are you stopping? »: when a trial or a subscription is cancelled (Paddle webhook, or the link of trial.js), ONE optional
//    question: in the app if the person comes back from « Manage my subscription » (src/account.js, /api/me « cancelAsk »),
//    else ONE short e-mail 2 hours later at the earliest, with an answer per link. The link is signed (HMAC with AUTH_SECRET),
//    names only the subscription (never an e-mail), works for 30 days, and its answer is taken once (cancel_answered_at).
//    The answer is counted without the person: one counter per day, reason, kind (trial / offer1 / paid) and delay since the
//    start (cancel_reasons); the optional short text apart, with no link to the account, erased after 90 days (cancel_texts).
import { HttpError, appOrigin, isDev } from './http.js';
import { mail, homeOf } from './mail-layout.js';
import { payEnv, intervalOf, planOfPrice } from './entitlements.js';
import { bump, today } from './metrics.js';
import { timingSafeEqual } from './crypto.js';
import { hit } from './ratelimit.js';
import { TRIAL_DAYS, isOffer1, offer1Price, cancelLink, nextAmount, dayOf, whyToken, whyLink, trialReminderEmail, trialPlanOf } from './trial.js';
import { THANKS_FROM, THANKS_REPLY_TO } from './thanks.js';
import { stopReplacedWeeks } from './weekup.js';

const H = 3600e3, DAY = 864e5;
export const MID_AFTER_MS = 2 * DAY;          // day 3 of the trial starts 48 h after its start
export const MID_UNTIL_MS = 4 * DAY;          // never later than day 4 (an old trial gets nothing)
export const WHY_AFTER_MS = 2 * H;            // the e-mail waits 2 h: the card in the app comes first
export const WHY_UNTIL_MS = 3 * DAY;          // nor for a cancel older than 3 days
export const WHY_LINK_DAYS = 30;              // the link of the e-mail works 30 days after the cancel
export const WHY_TEXT_MAX = 120;
export const WHY_TEXT_KEEP_DAYS = 90;

export const trialMailsOn = (env) => String(env.TRIAL_EMAILS || '') === '1' && payEnv(env) === 'production';

// ---- the answers --------------------------------------------------------------------------------------------------------
export const REASONS = ['too_expensive', 'just_trying', 'phone_issue', 'missing_feature', 'found_other', 'other'];
const WITH_TEXT = new Set(['missing_feature', 'other']);
export const REASON_TEXT = {
  en: { too_expensive: 'Too expensive', just_trying: 'I just wanted to try it / I don’t need it right now', phone_issue: 'It doesn’t work well on my phone',
    missing_feature: 'Something is missing', found_other: 'I found something else', other: 'Other' },
  fr: { too_expensive: 'Trop cher', just_trying: 'Je voulais juste essayer / pas besoin maintenant', phone_issue: 'Ça ne marche pas bien sur mon téléphone',
    missing_feature: 'Il manque quelque chose', found_other: 'J’ai trouvé autre chose', other: 'Autre' },
};
const kindOf = (env, s) => (s.trial_started_at ? (isOffer1(env, s.price_id) ? 'offer1' : 'trial') : 'paid');
function delayOf(s) {
  const start = s.trial_started_at || s.started_at, seen = s.cancel_seen_at;
  if (!start || !seen) return 'more';
  const d = seen - start;
  return d < H ? 'lt1h' : d < DAY ? 'lt24h' : 'more';
}
// the short free text: one line, no e-mail address nor long number (a phone, a card) kept, 120 characters
export function cleanWhyText(x) {
  return String(typeof x === 'string' ? x : '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[e-mail]').replace(/\+?\d[\d .-]{5,}\d/g, '[…]')
    .replace(/\s+/g, ' ').trim().slice(0, WHY_TEXT_MAX);
}
async function record(env, s, reason, text, now) {
  const kind = kindOf(env, s), delay = delayOf(s), day = today(now);
  const stmts = [env.DB.prepare(`INSERT INTO cancel_reasons (day, reason, kind, delay, n) VALUES (?1, ?2, ?3, ?4, 1)
    ON CONFLICT(day, reason, kind, delay) DO UPDATE SET n = n + 1`).bind(day, reason, kind, delay)];
  const t = WITH_TEXT.has(reason) ? cleanWhyText(text) : '';
  if (t) stmts.push(env.DB.prepare('INSERT INTO cancel_texts (day, reason, text, created_at) VALUES (?1, ?2, ?3, ?4)').bind(day, reason, t, now));
  await env.DB.batch(stmts);
}
// takes the answer once; false when the question already had its answer
async function claimAnswer(env, subId, now) {
  const c = await env.DB.prepare('UPDATE subscriptions SET cancel_answered_at = ?2 WHERE id = ?1 AND cancel_answered_at IS NULL AND cancel_seen_at IS NOT NULL')
    .bind(subId, now).run();
  return !!(c.meta && c.meta.changes === 1);
}
function checkAnswer(b, allowSkip) {
  const r = b && b.r;
  if (!(REASONS.includes(r) || (allowSkip && r === 'skip'))) throw new HttpError(400, 'bad_reason', 'r: one of ' + REASONS.join(', ') + '.');
  if (b.x != null && (typeof b.x !== 'string' || b.x.length > 500)) throw new HttpError(400, 'bad_text', 'x: a short text.');
  return r;
}
const SUB_COLS = 'id, user_id, status, price_id, plan, started_at, trial_started_at, trial_ends_at, cancel_at, cancel_seen_at, cancel_answered_at, env';

// the link of the e-mail: POST /api/cancel-why {s, t, r, x?}
async function subForWhy(env, subId, token, now) {
  if (!/^sub_[a-z0-9]{10,40}$/i.test(String(subId || '')) || typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return null;
  const want = await whyToken(env, subId);
  if (!want || !timingSafeEqual(token, want)) return null;
  const s = await env.DB.prepare(`SELECT ${SUB_COLS} FROM subscriptions WHERE id = ?1 AND env = ?2`).bind(subId, payEnv(env)).first();
  if (!s || !s.cancel_seen_at || s.cancel_seen_at < now - WHY_LINK_DAYS * DAY) return null;
  return s;
}
export async function answerWhy(env, b, now = Date.now()) {
  if (!trialMailsOn(env)) throw new HttpError(404, 'not_found', 'Not available.');
  const r = checkAnswer(b, false);
  const s = await subForWhy(env, b && b.s, b && b.t, now);
  if (!s) throw new HttpError(404, 'not_found', 'This link no longer works.');
  if (!(await claimAnswer(env, s.id, now))) return { ok: true, already: true };
  await record(env, s, r, b.x, now);
  return { ok: true };
}
// the card of the app, signed in: POST /api/account/cancel-why {r, x?} (r = 'skip': closed without answering, not asked again)
export async function answerWhyAccount(env, user, b, now = Date.now()) {
  if (!trialMailsOn(env)) throw new HttpError(404, 'not_found', 'Not available.');
  const r = checkAnswer(b, true);
  const s = await env.DB.prepare(`SELECT ${SUB_COLS} FROM subscriptions WHERE user_id = ?1 AND env = ?2 AND cancel_seen_at >= ?3
      AND cancel_answered_at IS NULL ORDER BY cancel_seen_at DESC LIMIT 1`).bind(user.id, payEnv(env), now - WHY_LINK_DAYS * DAY).first();
  if (!s || !(await claimAnswer(env, s.id, now))) return { ok: true, already: true };
  await record(env, s, r, b.x, now);
  return { ok: true };
}
// /api/me: { reasons } when the account cancelled in the last 3 days and did not answer yet (the app shows its card only when
// the person comes back from « Manage my subscription », src/account.js); null otherwise or when off
export async function cancelAsk(env, user, now = Date.now()) {
  if (!user || !trialMailsOn(env)) return null;
  const s = await env.DB.prepare(`SELECT id, trial_started_at FROM subscriptions WHERE user_id = ?1 AND env = ?2 AND cancel_seen_at >= ?3
      AND cancel_answered_at IS NULL ORDER BY cancel_seen_at DESC LIMIT 1`).bind(user.id, payEnv(env), now - WHY_UNTIL_MS).first().catch(() => null);
  return s ? { reasons: REASONS, trial: !!s.trial_started_at, textFor: [...WITH_TEXT], textMax: WHY_TEXT_MAX } : null;
}

// ---- the webhook: when a cancel is seen -----------------------------------------------------------------------------------
// After each subscription.* message already written (paddle.js handleWebhook, after trial.js): the moment of the cancel, once.
// Not for: a trial refused by the server, a payment that failed (Paddle cancels after past_due: not a choice), an account deleted,
// a 1 € week stopped because the person took Creator Plus (30/12, weekup.js).
// A cancel undone before any question: forgotten.
export async function cancelAfterWebhook(env, data, r, now = Date.now()) {
  if (!r || !r.applied || !data || !data.id) return null;
  const s = await env.DB.prepare(`SELECT s.id, s.status, s.trial_result, s.cancel_seen_at, s.cancel_asked_at, s.cancel_answered_at,
      (SELECT 1 FROM users u WHERE u.id = s.user_id) AS has_user FROM subscriptions s WHERE s.id = ?1`).bind(data.id).first();
  if (!s || !s.has_user) return null;
  const sc = data.scheduled_change, status = String(data.status || '');
  const cancelled = status === 'canceled' || !!(sc && sc.action === 'cancel');
  if (cancelled && !s.cancel_seen_at) {
    if (s.trial_result === 'refused' || s.trial_result === 'failed' || s.trial_result === 'upgraded' || r.prevStatus === 'past_due') return null;
    const w = await env.DB.prepare('UPDATE subscriptions SET cancel_seen_at = ?2 WHERE id = ?1 AND cancel_seen_at IS NULL').bind(data.id, now).run();
    if (w.meta && w.meta.changes === 1) await bump(env, 'cancel_seen').catch(() => {});
    return { cancel: 'seen' };
  }
  if (!cancelled && s.cancel_seen_at && !s.cancel_asked_at && !s.cancel_answered_at && (status === 'active' || status === 'trialing')) {
    await env.DB.prepare('UPDATE subscriptions SET cancel_seen_at = NULL WHERE id = ?1 AND cancel_asked_at IS NULL AND cancel_answered_at IS NULL').bind(data.id).run();
    return { cancel: 'undone' };
  }
  return null;
}

// ---- the e-mails ----------------------------------------------------------------------------------------------------------
const PLAN_NAME = { pro: 'Stalak Pro', creator: 'Stalak Creator Plus' };
const appLink = (env, lang, campaign) => homeOf(appOrigin(env), lang) + `?utm_source=email&utm_medium=email&utm_campaign=${campaign}`;

// kind: 'trial' | 'offer1'; interval: 'month' | 'year'; amount: « $7.99 » or null; cancel: the signed link of trial.js
// plan (4/12): 'pro' | 'creator' (the free trial of Creator Plus, monthly or yearly); the 1 € offer is always Stalak Pro
const FEAT = {
  pro: { fr: ['Sans filigrane, sans pub', 'Le mode Clip (16:9)', 'Les effets premium et tous les filtres', 'Les paroles mot par mot et karaoké, toutes les tailles', 'Les paroles automatiques'],
    en: ['No watermark, no ads', 'Music video mode (16:9)', 'Premium effects and every filter', 'Word-by-word and karaoke lyrics, every size', 'Automatic lyrics'] },
  creator: { fr: ['Tout Stalak Pro : sans filigrane, mode Clip, effets premium, paroles automatiques', 'Les packs : 5, 10 ou 30 vidéos d’un coup, chacune coupée autrement', 'Tes montages sauvegardés en ligne (100 Go) et la Galerie', 'Plus de paroles automatiques chaque jour', 'Parler à un humain'],
    en: ['All of Stalak Pro: no watermark, music video mode, premium effects, automatic lyrics', 'Packs: 5, 10 or 30 videos at once, each cut differently', 'Your edits saved online (100 GB) and the Gallery', 'More automatic lyrics every day', 'Talk to a human'] },
};
export function welcomeEmail(env, lang, { kind = 'trial', interval = 'month', endsAt, amount = null, cancel, plan = 'pro' }) {
  const fr = lang === 'fr', when = dayOf(endsAt, fr), offer = kind === 'offer1', year = !offer && interval === 'year';
  if (offer || plan !== 'creator') plan = 'pro';
  const N = PLAN_NAME[plan], n = plan === 'creator' ? 'Creator Plus' : 'Pro';
  const per = year ? (fr ? 'par an' : 'a year') : (fr ? 'par mois' : 'a month');
  const app = appLink(env, fr ? 'fr' : 'en', offer ? 'offre-1-bienvenue' : 'essai-bienvenue');
  const plain = fr
    ? (offer
      ? (amount ? `Tes 7 jours se terminent le ${when}. Ensuite, ton abonnement mensuel Stalak Pro démarre : Paddle (notre service de paiement) prélève ${amount} ce jour-là, puis ${amount} par mois jusqu’à ce que tu arrêtes.`
        : `Tes 7 jours se terminent le ${when}. Ensuite, ton abonnement mensuel Stalak Pro démarre ce jour-là, au prix affiché au paiement, puis chaque mois jusqu’à ce que tu arrêtes.`)
      : (amount ? `C’est gratuit jusqu’au ${when}. Si tu n’annules pas avant, Paddle (notre service de paiement) prélève ${amount} ce jour-là, puis ${amount} ${per} jusqu’à ce que tu arrêtes.`
        : `C’est gratuit jusqu’au ${when}. Si tu n’annules pas avant, ton abonnement ${N} ${year ? 'annuel' : 'mensuel'} démarre ce jour-là, au prix affiché au paiement, puis se renouvelle ${per} jusqu’à ce que tu arrêtes.`))
      + `\n\nPour arrêter : touche « Annuler mon essai » ci-dessous, puis confirme. ${offer ? 'Tu ne paies pas le prix normal' : 'Rien ne sera prélevé'}, et tu gardes ${n} jusqu’au ${when}.`
    : (offer
      ? (amount ? `Your 7 days end on ${when}. Then your monthly Stalak Pro starts: Paddle (our payment provider) charges ${amount} that day, then ${amount} a month until you cancel.`
        : `Your 7 days end on ${when}. Then your monthly Stalak Pro starts that day, at the price shown at checkout, and renews every month until you cancel.`)
      : (amount ? `It’s free until ${when}. If you don’t cancel before then, Paddle (our payment provider) charges ${amount} that day, then ${amount} ${per} until you cancel.`
        : `It’s free until ${when}. If you don’t cancel before then, your ${year ? 'yearly' : 'monthly'} ${N} plan starts that day, at the price shown at checkout, and renews ${per} until you cancel.`))
      + `\n\nTo stop it: tap “Cancel my trial” below, then confirm. ${offer ? 'You won’t pay the full price' : 'You won’t be charged'}, and you keep ${n} until ${when}.`;
  const blocks = fr ? [
    { p: `Salut, c’est 99sayso, le rappeur qui a créé Stalak. ${offer ? 'Merci d’avoir pris l’offre : pendant 7 jours, tes vidéos sortent sans filigrane.' : `Merci d’essayer ${n}.`} L’idée est simple : ton snippet en mode clip.` },
    { p: `Pendant 7 jours, tu as tout ${N} :` },
    { list: FEAT[plan].fr },
    { p: '3 choses à essayer tout de suite :' },
    { steps: ['Filme 3 prises du même passage : Stalak les coupe sur le rythme.', 'Exporte sans filigrane, prêt pour TikTok, Reels et Shorts.', 'Ajoute les paroles automatiques, puis essaie le style karaoké.'] },
    { button: { href: app, label: 'Ouvrir Stalak' } },
    { box: { label: offer ? 'Ton offre, en clair' : 'Ton essai, en clair', text: plain } },
    { button: { href: cancel, label: 'Annuler mon essai' } },
    { small: 'Une question ? Réponds simplement à cet e-mail, je lis tout moi-même. — 99sayso' },
  ] : [
    { p: `Hey, it’s 99sayso, the rapper who built Stalak. ${offer ? 'Thanks for taking the offer: for 7 days, your videos come out without the watermark.' : `Thanks for trying ${n}.`} The idea is simple: make your snippet look like a music video.` },
    { p: `For 7 days, you have all of ${N}:` },
    { list: FEAT[plan].en },
    { p: '3 things to try right now:' },
    { steps: ['Film 3 takes of the same part: Stalak cuts them on the beat.', 'Export it without the watermark, ready for TikTok, Reels and Shorts.', 'Add automatic lyrics, then try the karaoke style.'] },
    { button: { href: app, label: 'Open Stalak' } },
    { box: { label: offer ? 'Your offer, plainly' : 'Your trial, plainly', text: plain } },
    { button: { href: cancel, label: 'Cancel my trial' } },
    { small: 'Questions? Just reply to this email, I read every one myself. — 99sayso' },
  ];
  return mail({
    lang: fr ? 'fr' : 'en', site: appOrigin(env),
    subject: fr ? (offer ? 'Tes 7 jours de Stalak Pro commencent' : `Ton essai ${N} a commencé`) : (offer ? 'Your 7 days of Stalak Pro are on' : `Your ${N} trial is on`),
    preheader: fr ? `${offer ? 'Sans filigrane' : 'Gratuit'} jusqu’au ${when}. Voici quoi essayer en premier.` : `${offer ? 'No watermark' : 'Free'} until ${when}. Here’s what to try first.`,
    title: fr ? `Tes 7 jours de ${n} commencent` : `Your 7 days of ${n} start now`, mascot: 'cool', blocks,
    reason: fr ? `Tu as commencé ${offer ? 'l’offre à 7 jours de Stalak Pro' : `un essai de ${N}`}. Cet e-mail le confirme, une seule fois.`
      : `You started ${offer ? 'the 7-day Stalak Pro offer' : `a ${N} trial`}. This email confirms it, once.`,
  });
}

export function midTrialEmail(env, lang, { endsAt, cancel, plan = 'pro' }) {
  const fr = lang === 'fr', when = dayOf(endsAt, fr), app = appLink(env, fr ? 'fr' : 'en', 'essai-j3'), N = PLAN_NAME[plan] || PLAN_NAME.pro;
  const blocks = fr ? [
    { p: `Tu as ${N} depuis 2 jours, mais tu n’as pas encore sorti de vidéo sans filigrane. C’est le meilleur de l’essai, alors voici le chemin le plus court :` },
    { steps: ['Ouvre Stalak, choisis ton son et le passage.', 'Filme 2 ou 3 prises de ce passage.', 'Exporte : sans filigrane, prêt à poster.'] },
    { button: { href: app, label: 'Faire ma vidéo' } },
    { small: `Ton essai se termine le ${when}. Pour l’arrêter avant : ${cancel}` },
  ] : [
    { p: `You’ve had ${N} for 2 days, but you haven’t made a video without the watermark yet. That’s the best part of the trial, so here’s the quickest way:` },
    { steps: ['Open Stalak, pick your song and the part.', 'Film 2 or 3 takes of that part.', 'Export: no watermark, ready to post.'] },
    { button: { href: app, label: 'Make my video' } },
    { small: `Your trial ends on ${when}. To stop it before then: ${cancel}` },
  ];
  return mail({
    lang: fr ? 'fr' : 'en', site: appOrigin(env),
    subject: fr ? 'Ta première vidéo sans filigrane' : 'Your first video without the watermark',
    preheader: fr ? 'Une vidéo suffit pour voir la différence.' : 'One video is all it takes to see the difference.',
    title: fr ? 'Fais ta première vidéo sans filigrane' : 'Make your first video without the watermark', mascot: 'hello', blocks,
    reason: fr ? `Tu es en essai de ${N} et tu n’as pas encore fait de vidéo sans filigrane. Envoyé une seule fois.`
      : `You’re on a ${N} trial and haven’t made a video without the watermark yet. Sent once.`,
  });
}

// trial: the cancel of a trial (nothing charged) or of a paid plan; until: the date the plan stays, or null (stopped now)
export function whyEmail(env, lang, { trial, plan = 'pro', until = null, links }) {
  const fr = lang === 'fr', name = PLAN_NAME[plan] || PLAN_NAME.pro, short = plan === 'creator' ? 'Creator Plus' : 'Pro', when = until ? dayOf(until, fr) : null;
  const first = fr
    ? (trial ? `Ton essai de ${name} est annulé : rien ne sera prélevé${when ? `, et tu gardes ${short} jusqu’au ${when}` : ''}.`
      : `Ton abonnement ${name} est arrêté : plus rien ne sera prélevé${when ? `, et tu le gardes jusqu’au ${when}` : ''}.`)
    : (trial ? `Your ${name} trial is cancelled: you won’t be charged${when ? `, and you keep ${short} until ${when}` : ''}.`
      : `Your ${name} subscription is cancelled: you won’t be charged again${when ? `, and you keep it until ${when}` : ''}.`);
  const T = REASON_TEXT[fr ? 'fr' : 'en'];
  const blocks = [
    { p: first },
    { p: fr ? 'Une seule question, si tu as 5 secondes : pourquoi ? Touche une réponse, c’est tout.' : 'One question, if you have 5 seconds: why? Tap an answer, that’s it.' },
    { choices: REASONS.map((r) => ({ href: links[r], label: T[r] })) },
    { small: fr ? 'C’est facultatif. Ta réponse est comptée sans ton nom ni ton e-mail, et m’aide à choisir quoi améliorer en premier. — 99sayso'
      : 'It’s optional. Your answer is counted without your name or email, and helps me choose what to fix first. — 99sayso' },
  ];
  return mail({
    lang: fr ? 'fr' : 'en', site: appOrigin(env),
    subject: fr ? 'Pourquoi tu arrêtes ? (1 clic)' : 'Why are you stopping? (1 tap)',
    preheader: fr ? 'Une seule question, facultative.' : 'One question, totally optional.',
    title: fr ? 'Pourquoi tu arrêtes ?' : 'Why are you stopping?', mascot: 'coffee', blocks,
    reason: fr ? `Tu as arrêté ${name}. Cette question n’est posée qu’une fois.` : `You cancelled ${name}. We only ask this once.`,
  });
}

async function sendTrialMail(env, to, msg) {
  if (!env.RESEND_API_KEY) {
    if (isDev(env)) { console.log(`[stalak dev] trial mail for ${to}: ${msg.subject}`); return true; }
    return false;
  }
  const body = { from: THANKS_FROM, to: [to], reply_to: THANKS_REPLY_TO, subject: msg.subject, text: msg.text, html: msg.html };
  try {
    const res = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return res.ok;
  } catch { return false; }
}
// a claim (column of the subscription set only if empty), the e-mail, and the claim taken back if it did not leave
async function claimAndSend(env, subId, col, now, to, build) {
  const c = await env.DB.prepare(`UPDATE subscriptions SET ${col} = ?2 WHERE id = ?1 AND ${col} IS NULL`).bind(subId, now).run();
  if (!(c.meta && c.meta.changes === 1)) return false;
  let ok = false;
  try { ok = await sendTrialMail(env, to, await build()); } catch { ok = false; }
  if (!ok) await env.DB.prepare(`UPDATE subscriptions SET ${col} = NULL WHERE id = ?1 AND ${col} = ?2`).bind(subId, now).run().catch(() => {});
  return ok;
}

// 1. the welcome e-mail of one trial (the webhook, after the answer to Paddle; the daily jobs for one not sent). Never throws.
export async function trialWelcome(env, subId, now = Date.now()) {
  try {
    if (!trialMailsOn(env)) return 'off';
    const s = await env.DB.prepare(`SELECT s.id, s.price_id, s.trial_ends_at, s.trial_result, s.cancel_at, s.status, s.trial_welcomed_at, u.email, u.lang
        FROM subscriptions s JOIN users u ON u.id = s.user_id WHERE s.id = ?1 AND s.env = ?2`).bind(subId, payEnv(env)).first();
    if (!s || !s.email || !s.trial_ends_at) return 'skipped';
    if (s.trial_welcomed_at || s.trial_result || s.cancel_at || s.status !== 'trialing') return 'skipped';
    const fr = s.lang === 'fr', lang = fr ? 'fr' : 'en';
    const ok = await claimAndSend(env, s.id, 'trial_welcomed_at', now, s.email, async () => {
      let amount = null;
      try { amount = await nextAmount(env, s.id, fr); } catch { amount = null; }
      return welcomeEmail(env, lang, { kind: isOffer1(env, s.price_id) ? 'offer1' : 'trial', interval: intervalOf(env, s.price_id) || 'month',
        endsAt: s.trial_ends_at, amount, cancel: await cancelLink(env, s.id, lang), plan: trialPlanOf(env, s.price_id) });
    });
    if (ok) await bump(env, 'trialmail_welcome').catch(() => {});
    return ok ? 'sent' : 'not_sent';
  } catch (e) {
    console.warn('[stalak] trial welcome', String(e && e.message || e).slice(0, 80));
    return 'error';
  }
}

// Daily jobs (cloud.js maybeCleanup, the cron route, the Worker): welcomes not sent, the day-3 e-mail, the « why » e-mail.
export async function trialMails(env, now = Date.now(), { max = 20 } = {}) {
  if (!trialMailsOn(env)) return { trialMails: 'off' };
  const out = { welcome: 0, mid: 0, why: 0 }, pe = payEnv(env);
  // 1. welcomes the webhook could not send (Resend down…), within 24 h of the start
  const w = await env.DB.prepare(`SELECT id FROM subscriptions WHERE env = ?1 AND status = 'trialing' AND trial_started_at >= ?2
      AND trial_welcomed_at IS NULL AND trial_result IS NULL AND cancel_at IS NULL LIMIT ?3`).bind(pe, now - DAY, max).all();
  for (const r of w.results) if ((await trialWelcome(env, r.id, now)) === 'sent') out.welcome++;
  // 2. day 3: no video without the watermark since the start, trial going on, not unsubscribed from the tips
  const m = await env.DB.prepare(`SELECT s.id, s.user_id, s.price_id, s.trial_ends_at, u.email, u.lang FROM subscriptions s JOIN users u ON u.id = s.user_id
     WHERE s.env = ?1 AND s.status = 'trialing' AND s.trial_started_at <= ?2 AND s.trial_started_at >= ?3 AND s.trial_ends_at > ?4
       AND s.trial_midmail_at IS NULL AND s.trial_result IS NULL AND s.cancel_at IS NULL AND COALESCE(u.email_tips, 1) <> 0
       AND NOT EXISTS (SELECT 1 FROM user_day_counts d WHERE d.user_id = s.user_id AND d.name = 'export_nowm' AND d.last_at >= s.trial_started_at)
     LIMIT ?5`).bind(pe, now - MID_AFTER_MS, now - MID_UNTIL_MS, now + 12 * H, max).all();
  for (const s of m.results) {
    const lang = s.lang === 'fr' ? 'fr' : 'en';
    const ok = await claimAndSend(env, s.id, 'trial_midmail_at', now, s.email,
      async () => midTrialEmail(env, lang, { endsAt: s.trial_ends_at, cancel: await cancelLink(env, s.id, lang), plan: trialPlanOf(env, s.price_id) }));
    if (ok) { out.mid++; await bump(env, 'trialmail_mid').catch(() => {}); }
  }
  // 3. « why are you stopping? »: 2 h to 3 days after the cancel, not answered (in the app or on the trial page), the account
  //    has no other plan going on
  const y = await env.DB.prepare(`SELECT s.id, s.user_id, s.plan, s.price_id, s.trial_started_at, s.cancel_at, u.email, u.lang FROM subscriptions s JOIN users u ON u.id = s.user_id
     WHERE s.env = ?1 AND s.cancel_seen_at <= ?2 AND s.cancel_seen_at >= ?3 AND s.cancel_asked_at IS NULL AND s.cancel_answered_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM subscriptions o WHERE o.user_id = s.user_id AND o.env = ?1 AND o.id <> s.id AND o.status IN ('active', 'trialing') AND o.cancel_at IS NULL)
     LIMIT ?4`).bind(pe, now - WHY_AFTER_MS, now - WHY_UNTIL_MS, max).all();
  for (const s of y.results) {
    const lang = s.lang === 'fr' ? 'fr' : 'en';
    if (!(await whyToken(env, s.id))) break;
    const ok = await claimAndSend(env, s.id, 'cancel_asked_at', now, s.email, async () => {
      const links = {};
      for (const r of REASONS) links[r] = await whyLink(env, s.id, lang, r);
      return whyEmail(env, lang, { trial: !!s.trial_started_at, plan: s.plan || planOfPrice(env, s.price_id) || 'pro', until: s.cancel_at && s.cancel_at > now ? s.cancel_at : null, links });
    });
    if (ok) { out.why++; await bump(env, 'trialmail_why').catch(() => {}); }
  }
  return { trialMails: out };
}

// 2/12 (owner, 19 h 05): the site's daily jobs run only with rare traffic (cloud.js maybeCleanup: on 2 % of the events, at most
// every 6 h), and the night Worker (workers/cloud-cleanup) was never deployed. So the e-mails of the trial also leave from the
// site, at most once an hour, from GET /api/me (the app opened while signed in; the trial users themselves open it). Never on a
// branch preview (shared database: no real e-mail from a preview), and only while on. After the answer (waitUntil).
export const TRIAL_MAILS_EVERY_MS = 3600e3;
// 30/12: the same hour also stops the 1 € weeks replaced by Creator Plus that the webhook could not stop (weekup.js), with or
// without the e-mails (its own key when they are off).
export async function maybeTrialMails(env, ctx, now = Date.now()) {
  try {
    const mails = trialMailsOn(env);
    if (!mails && !offer1Price(env)) return false;
    if ((await hit(env, mails ? 'cron:trialmails' : 'cron:weekstop', TRIAL_MAILS_EVERY_MS, now)).count !== 1) return false;
    const p = stopReplacedWeeks(env, now).then(() => (mails ? trialMails(env, now) : null))
      .catch((e) => console.error('[stalak] trial mails', e && e.message ? e.message : e));
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p); else await p;
    return true;
  } catch { return false; }
}

// the optional texts after 90 days (retention.js)
export async function purgeWhyTexts(env, now = Date.now()) {
  const r = await env.DB.prepare('DELETE FROM cancel_texts WHERE created_at < ?1').bind(now - WHY_TEXT_KEEP_DAYS * DAY).run();
  return r.meta ? r.meta.changes || 0 : 0;
}

// ---- the page of the link: GET /api/cancel-why?s&t&l&r ---------------------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// state: 'ask' | 'done' (answered already) | 'unknown'; also used for the dashboard's preview
export function whyPageHtml({ fr, state, s = '', t = '', r = '', nonce }) {
  const T = fr ? { title: 'Pourquoi tu arrêtes ?', lead: 'Une seule question, facultative. Ta réponse est comptée sans ton nom ni ton e-mail.',
    text: 'Dis-m’en plus (facultatif, 120 caractères)', send: 'Envoyer', thanks: 'Merci, c’est noté. Ça m’aide vraiment. — 99sayso',
    done: 'Ta réponse est déjà notée. Merci !', unknown: 'Ce lien ne marche pas (ou plus). Merci quand même !', err: 'Ça n’a pas marché. Réessaie dans un instant.', back: 'Retour à Stalak', pick: 'Choisis une réponse.' }
    : { title: 'Why are you stopping?', lead: 'One question, optional. Your answer is counted without your name or email.',
      text: 'Tell me more (optional, 120 characters)', send: 'Send', thanks: 'Thanks, got it. It really helps. — 99sayso',
      done: 'Your answer is already in. Thank you!', unknown: 'This link doesn’t work (anymore). Thanks anyway!', err: 'That didn’t work. Try again in a moment.', back: 'Back to Stalak', pick: 'Pick an answer.' };
  const L = REASON_TEXT[fr ? 'fr' : 'en'];
  const form = state !== 'ask' ? `<p>${esc(state === 'done' ? T.done : T.unknown)}</p>` : `<p class="lead">${esc(T.lead)}</p>
<form id="f" novalidate><fieldset><legend class="sr">${esc(T.title)}</legend>${REASONS.map((k) => `<label class="opt"><input type="radio" name="r" value="${k}"${k === r ? ' checked' : ''}> <span>${esc(L[k])}</span></label>`).join('')}</fieldset>
<div id="tx" hidden><label for="x">${esc(T.text)}</label><textarea id="x" maxlength="${WHY_TEXT_MAX}" rows="2"></textarea></div>
<button type="submit" id="b">${esc(T.send)}</button><p id="m" role="status"></p></form>`;
  return `<!doctype html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(T.title)}</title><style>
body{margin:0;background:#d6ecff;font:17px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0a0d14}
main{max-width:480px;margin:6vh auto;padding:0 16px}.card{background:#fff;border:3px solid #0a0d14;border-radius:18px;box-shadow:0 5px 0 #0a0d14;padding:22px}
h1{font-size:24px;margin:0 0 8px}.lead{margin:0 0 14px;color:#3f5170;font-size:15px}fieldset{border:0;margin:0;padding:0}.sr{position:absolute;left:-9999px}
.opt{display:flex;gap:10px;align-items:center;border:3px solid #0a0d14;border-radius:14px;padding:11px 14px;margin:0 0 9px;cursor:pointer;background:#eef7ff;font-weight:700;min-height:48px;box-sizing:border-box}
.opt:has(input:checked){background:#1f6fd6;color:#fff}.opt input{width:20px;height:20px;accent-color:#0a0d14;flex:none}
textarea{width:100%;box-sizing:border-box;font:inherit;border:3px solid #0a0d14;border-radius:12px;padding:8px 10px;margin:6px 0 4px}
button{font:inherit;font-weight:800;background:#1f6fd6;color:#fff;border:3px solid #0a0d14;border-radius:14px;box-shadow:0 4px 0 #0a0d14;padding:12px 20px;width:100%;cursor:pointer;margin-top:8px;min-height:48px}
button[disabled]{opacity:.6}a{color:#0e3f8f}#m{min-height:1.5em;margin:10px 0 0;font-weight:700}</style></head><body><main><div class="card"><h1>${esc(T.title)}</h1>
${form}<p><a href="/${fr ? 'fr/' : ''}">${esc(T.back)}</a></p></div></main>
${state === 'ask' ? `<script nonce="${nonce}">
var f=document.getElementById('f'),b=document.getElementById('b'),m=document.getElementById('m'),tx=document.getElementById('tx'),x=document.getElementById('x');
function sync(){var c=f.querySelector('input[name=r]:checked');tx.hidden=!(c&&(c.value==='other'||c.value==='missing_feature'));}
f.addEventListener('change',sync);sync();
f.addEventListener('submit',function(e){e.preventDefault();var c=f.querySelector('input[name=r]:checked');if(!c){m.textContent=${JSON.stringify(T.pick)};return;}
b.disabled=true;fetch('/api/cancel-why',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
body:JSON.stringify({s:${JSON.stringify(s)},t:${JSON.stringify(t)},r:c.value,x:tx.hidden?'':x.value})}).then(function(r){if(!r.ok)throw 0;
f.replaceChildren();var p=document.createElement('p');p.textContent=${JSON.stringify(T.thanks)};f.append(p);})
.catch(function(){m.textContent=${JSON.stringify(T.err)};b.disabled=false;});});
</script>` : ''}</body></html>`;
}
const pageHeaders = (nonce) => ({
  'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex',
  'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
});
const newNonce = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
// GET: shows the question (the answer chosen in the e-mail already ticked); nothing is written on a GET (mail scanners open links)
export async function whyPage(env, url, now = Date.now()) {
  const fr = url.searchParams.get('l') === 'fr', sId = url.searchParams.get('s') || '', t = url.searchParams.get('t') || '';
  const s = trialMailsOn(env) ? await subForWhy(env, sId, t, now) : null;
  const r = REASONS.includes(url.searchParams.get('r')) ? url.searchParams.get('r') : '';
  const nonce = newNonce();
  const state = !s ? 'unknown' : s.cancel_answered_at ? 'done' : 'ask';
  return new Response(whyPageHtml({ fr, state, s: s ? s.id : '', t: s ? t : '', r, nonce }), { status: 200, headers: pageHeaders(nonce) });
}

// ---- the dashboard: « Pourquoi ils annulent » -------------------------------------------------------------------------------
export async function cancelStats(env, now = Date.now()) {
  const pe = payEnv(env);
  const seen = (await env.DB.prepare(`SELECT price_id, started_at, trial_started_at, cancel_seen_at, cancel_asked_at, cancel_answered_at FROM subscriptions
      WHERE env = ?1 AND cancel_seen_at >= ?2`).bind(pe, now - 30 * DAY).all()).results;
  const reasons = (await env.DB.prepare('SELECT day, reason, kind, delay, n FROM cancel_reasons WHERE day >= ?1').bind(today(now - 29 * DAY)).all()).results;
  const texts = (await env.DB.prepare('SELECT day, reason, text FROM cancel_texts WHERE created_at >= ?1 ORDER BY created_at DESC LIMIT 30').bind(now - 30 * DAY).all()).results;
  const period = (d) => {
    const from = now - d * DAY, dayFrom = today(now - (d - 1) * DAY);
    const c = seen.filter((s) => s.cancel_seen_at >= from);
    const delay = { lt1h: 0, lt24h: 0, more: 0 }, kinds = { trial: 0, offer1: 0, paid: 0 };
    for (const s of c) { delay[delayOf(s)]++; kinds[kindOf(env, s)]++; }
    const rows = {};
    for (const r of reasons.filter((x) => x.day >= dayFrom)) {
      const o = rows[r.reason] || (rows[r.reason] = { reason: r.reason, n: 0, lt1h: 0, lt24h: 0, more: 0, trial: 0, offer1: 0, paid: 0 });
      o.n += r.n; o[r.delay] = (o[r.delay] || 0) + r.n; o[r.kind] = (o[r.kind] || 0) + r.n;
    }
    const list = [...REASONS, 'skip'].map((k) => rows[k]).filter(Boolean);
    return { days: d, cancels: c.length, kinds, delay, asked: c.filter((s) => s.cancel_asked_at).length,
      answered: list.filter((x) => x.reason !== 'skip').reduce((t, x) => t + x.n, 0), skipped: rows.skip ? rows.skip.n : 0, reasons: list };
  };
  const mails = { welcome: 0, mid: 0, why: 0 };
  const mc = (await env.DB.prepare(`SELECT name, SUM(n) AS n FROM daily_counts WHERE day >= ?1 AND name IN ('trialmail_welcome', 'trialmail_mid', 'trialmail_why') GROUP BY name`)
    .bind(today(now - 29 * DAY)).all()).results;
  for (const r of mc) mails[r.name.slice(10)] = r.n;
  return { on: trialMailsOn(env), mails30: mails, d7: period(7), d30: period(30), texts: texts.map((x) => ({ day: x.day, reason: x.reason, text: x.text })) };
}

// ---- previews of the e-mails for the dashboard (made-up data, nothing sent): /admin/emails/<key>-<lang> ----------------------
export const PREVIEW_KEYS = ['welcome', 'welcome-year', 'welcome-offer1', 'welcome-noamount', 'midtrial', 'why-trial', 'why-paid', 'reminder', 'page-why', 'welcome-creator', 'welcome-creator-year', 'midtrial-creator', 'reminder-creator'];
export async function trialMailPreview(env, key, lang, now = Date.now()) {
  const fr = lang === 'fr', site = appOrigin(env), ends = now + TRIAL_DAYS * DAY, fake = 'sub_01demo0000000000000000';
  const cancel = `${site}/api/trial/cancel?s=${fake}&t=…&l=${fr ? 'fr' : 'en'}`;
  const amount = fr ? '7,99 $US' : '$7.99', year = fr ? '49,99 $US' : '$49.99';
  const links = Object.fromEntries(REASONS.map((r) => [r, `${site}/api/cancel-why?s=${fake}&t=…&l=${fr ? 'fr' : 'en'}&r=${r}`]));
  switch (key) {
    case 'welcome': return welcomeEmail(env, lang, { kind: 'trial', interval: 'month', endsAt: ends, amount, cancel });
    case 'welcome-year': return welcomeEmail(env, lang, { kind: 'trial', interval: 'year', endsAt: ends, amount: year, cancel });
    case 'welcome-offer1': return welcomeEmail(env, lang, { kind: 'offer1', interval: 'month', endsAt: ends, amount, cancel });
    case 'welcome-noamount': return welcomeEmail(env, lang, { kind: 'trial', interval: 'month', endsAt: ends, amount: null, cancel });
    case 'midtrial': return midTrialEmail(env, lang, { endsAt: now + 5 * DAY, cancel });
    // 4/12: the free trial of Creator Plus
    case 'welcome-creator': return welcomeEmail(env, lang, { kind: 'trial', interval: 'month', endsAt: ends, amount: '$14.99', cancel, plan: 'creator' });
    case 'welcome-creator-year': return welcomeEmail(env, lang, { kind: 'trial', interval: 'year', endsAt: ends, amount: '$99.99', cancel, plan: 'creator' });
    case 'midtrial-creator': return midTrialEmail(env, lang, { endsAt: now + 5 * DAY, cancel, plan: 'creator' });
    case 'reminder-creator': return trialReminderEmail(env, lang, { endsAt: now + 2 * DAY, amount: '$14.99', interval: 'month', link: cancel, plan: 'creator' });
    case 'why-trial': return whyEmail(env, lang, { trial: true, until: now + 6 * DAY, links });
    case 'why-paid': return whyEmail(env, lang, { trial: false, plan: 'pro', until: now + 21 * DAY, links });
    case 'reminder': return trialReminderEmail(env, lang, { endsAt: now + 2 * DAY, amount, interval: 'month', link: cancel });
    case 'page-why': return { subject: '(page)', html: whyPageHtml({ fr, state: 'ask', r: 'too_expensive', nonce: 'none' }) };
    default: return null;
  }
}
// the preview page itself: the e-mail's HTML with a CSP of its own (its images and fonts come from stalak.app), framed only by
// the dashboard (same origin)
export async function previewResponse(env, url) {
  const m = /\/emails\/([a-z0-9-]+)-(en|fr)$/.exec(url.pathname || '');
  const msg = m && PREVIEW_KEYS.includes(m[1]) ? await trialMailPreview(env, m[1], m[2]) : null;
  if (!msg) return null;
  // its pictures and font from the dashboard's own host (same files): the preview frame loads them without asking stalak.app
  const site = new URL(appOrigin(env)).origin, here = url.origin;
  const html = msg.html.replaceAll(site + '/icons/', here + '/icons/').replaceAll(site + '/fonts/', here + '/fonts/');
  return new Response(html, { status: 200, headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'SAMEORIGIN', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; img-src ${here} https: data:; font-src ${here}; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`,
  } });
}
