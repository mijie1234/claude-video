// Serves the full game (/play/) only to browsers holding a valid purchase pass.
// Platform-neutral: next() fetches the protected file (Cloudflare Pages middleware / Netlify Edge Function).
import { checkPass, readCookie } from './pass.js';
import { revokedSet } from './codes.js';

// revoked: the REVOKED_CODES setting; passes from those access codes stop working.
export async function guardPlay(request, secret, next, revoked = '') {
  const url = new URL(request.url);
  if (url.pathname === '/play') return Response.redirect(new URL('/play/', url).toString(), 301);
  const id = await checkPass(secret, readCookie(request.headers.get('cookie')));
  const ok = id && !(id.startsWith('code_') && revokedSet(revoked).has(id.slice(5)));
  if (ok) {
    const res = await next();
    const out = new Response(res.body, res); // copy so headers are mutable on every platform
    // Browser may cache (it already has the pass); shared caches may not. Hashed assets never change.
    out.headers.set('Cache-Control', url.pathname.startsWith('/play/assets/') ? 'private, max-age=31536000, immutable' : 'private, no-cache');
    return out;
  }
  return Response.redirect(new URL('/?need=pass#buy', url).toString(), 302);
}
