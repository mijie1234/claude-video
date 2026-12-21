// Cloudflare Workers entry (wrangler.jsonc): static files from dist-site/, with /unlock and /play/ handled here.
// Pages uses functions/ instead; Netlify uses netlify/. All share the logic in server/.
import { handleUnlock } from '../server/unlock.js';
import { guardPlay } from '../server/guard.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/unlock') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
      return handleUnlock(request, env);
    }
    if (pathname === '/play' || pathname.startsWith('/play/')) {
      return guardPlay(request, env.UNLOCK_SECRET, () => env.ASSETS.fetch(request));
    }
    return env.ASSETS.fetch(request);
  },
};
