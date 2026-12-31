// The previous version of Stalak (/v1/, /fr/v1/) is closed (31/12/2026, the owner: « enlève le fait de pouvoir aller sur l'autre version »):
// its address leads to the home, and its line is gone from « Mon compte ». One exception, until 31/01/2027: the people who subscribed
// before 1/01, because the e-mail of 30/12 (clipmail.js) tells them that the Clip mode is still there until then, and because their
// projects saved online open only there. To close it for them too: OLD_FOR_SUBSCRIBERS = false. The V2's engine (/assets/) is not touched.
import { currentUser } from './auth.js';
import { subscriptionActive, userSubscription } from './entitlements.js';
import { CLIP_MAIL_BEFORE, CLIP_END } from './clipmail.js';

export const OLD_FOR_SUBSCRIBERS = true;
export function oldOpen(sub, now = Date.now(), on = OLD_FOR_SUBSCRIBERS) {
  return !!(on && sub && now < CLIP_END && (sub.started_at || 0) < CLIP_MAIL_BEFORE && subscriptionActive(sub, now));
}

export async function oldPage({ request, env, next }) {
  const url = new URL(request.url);
  let open = false;
  try { const u = await currentUser(request, env); open = !!u && oldOpen(await userSubscription(env, u.id)); }
  catch (e) { console.warn('[stalak] old version: ' + (e && e.message)); }   // the database does not answer: the home
  if (open) {
    const r = await next(), h = new Headers(r.headers);
    h.set('Cache-Control', 'private, no-store');
    return new Response(r.body, { status: r.status, headers: h });
  }
  return new Response(null, { status: 302, headers: { Location: (url.pathname.startsWith('/fr/') ? '/fr/' : '/') + url.search, 'Cache-Control': 'no-store' } });
}
