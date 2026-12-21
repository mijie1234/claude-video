// Cloudflare Pages adapter for /unlock (logic in server/unlock.js).
import { handleUnlock } from '../server/unlock.js';

export const onRequestGet = ({ request, env }) => handleUnlock(request, env);
