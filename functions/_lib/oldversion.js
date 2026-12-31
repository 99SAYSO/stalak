// The previous version of Stalak (/v1/, /fr/v1/) is closed to visitors and free accounts (31/12/2026, the owner: « enlève le fait de
// pouvoir aller sur l'autre version »): its address leads to the home, and its line is gone from « Mon compte ». Subscribers keep it for now:
// the owner wants the packs of 5 to 30, the word-by-word lyrics and the online saving to stay in the plans (31/12, 9 h 46), and they are only
// there until the V2 has them. Once it does: OLD_FOR_SUBSCRIBERS = false (not before 31/01/2027, the date given for the Clip mode in the
// e-mail of 30/12, clipmail.js). The V2's engine (/assets/) is not touched.
import { currentUser } from './auth.js';
import { subscriptionActive, userSubscription } from './entitlements.js';

export const OLD_FOR_SUBSCRIBERS = true;
export function oldOpen(sub, now = Date.now(), on = OLD_FOR_SUBSCRIBERS) {
  return !!(on && sub && subscriptionActive(sub, now));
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
