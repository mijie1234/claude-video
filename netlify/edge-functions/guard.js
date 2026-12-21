// Serves the full game (/play/) only to browsers holding a valid purchase pass.
import { checkPass, readCookie } from '../lib/pass.js';

export default async (request, context) => {
  const url = new URL(request.url);
  if (url.pathname === '/play') return Response.redirect(new URL('/play/', url), 301);
  const ok = await checkPass(Netlify.env.get('UNLOCK_SECRET'), readCookie(request.headers.get('cookie')));
  if (ok) {
    const res = await context.next();
    // Browser may cache (it already has the pass); shared caches may not. Hashed assets never change.
    res.headers.set('Cache-Control', url.pathname.startsWith('/play/assets/') ? 'private, max-age=31536000, immutable' : 'private, no-cache');
    return res;
  }
  return Response.redirect(new URL('/?need=pass#buy', url), 302);
};

export const config = { path: ['/play', '/play/*'] };
