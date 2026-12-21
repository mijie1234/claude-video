// Netlify adapter: protects /play/ (logic in server/guard.js).
import { guardPlay } from '../../server/guard.js';

export default (request, context) => guardPlay(request, Netlify.env.get('UNLOCK_SECRET'), () => context.next(), Netlify.env.get('REVOKED_CODES'));

export const config = { path: ['/play', '/play/*'] };
