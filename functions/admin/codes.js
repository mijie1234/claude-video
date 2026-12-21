// Cloudflare Pages adapter for /admin/codes (logic in server/admin.js).
import { handleAdminCodes } from '../../server/admin.js';

export const onRequest = ({ request, env }) => handleAdminCodes(request, env);
