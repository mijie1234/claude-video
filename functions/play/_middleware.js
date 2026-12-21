// Cloudflare Pages adapter: protects /play/ (logic in server/guard.js).
import { guardPlay } from '../../server/guard.js';

export const onRequest = ({ request, env, next }) => guardPlay(request, env.UNLOCK_SECRET, next, env.REVOKED_CODES);
