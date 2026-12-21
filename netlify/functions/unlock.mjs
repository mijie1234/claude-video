// Netlify adapter for /unlock (logic in server/unlock.js).
import { handleUnlock } from '../../server/unlock.js';

export default (req) => handleUnlock(req, process.env);

export const config = { path: '/unlock' };
