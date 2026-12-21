// Cloudflare Workers entry (wrangler.jsonc): static files from dist-site/, with /unlock, /kod, /admin/codes and /play/ handled here.
// Pages uses functions/ instead; Netlify uses netlify/. All share the logic in server/.
import { handleUnlock } from '../server/unlock.js';
import { handleRedeem } from '../server/redeem.js';
import { handleAdminCodes } from '../server/admin.js';
import { guardPlay } from '../server/guard.js';

const methods = (request, allowed) => allowed.includes(request.method) ? null : new Response('Method not allowed', { status: 405, headers: { Allow: allowed.join(', ') } });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/unlock') return methods(request, ['GET', 'HEAD']) || handleUnlock(request, env);
    if (pathname === '/kod' || pathname === '/kod/') return methods(request, ['GET', 'HEAD', 'POST']) || handleRedeem(request, env);
    if (pathname === '/admin/codes') return methods(request, ['GET', 'HEAD', 'POST']) || handleAdminCodes(request, env);
    if (pathname === '/play' || pathname.startsWith('/play/')) return guardPlay(request, env.UNLOCK_SECRET, () => env.ASSETS.fetch(request), env.REVOKED_CODES);
    return env.ASSETS.fetch(request);
  },
};
