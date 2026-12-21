// Netlify adapter for /admin/codes (logic in server/admin.js).
import { handleAdminCodes } from '../../server/admin.js';

export default (req) => handleAdminCodes(req, process.env);

export const config = { path: '/admin/codes' };
