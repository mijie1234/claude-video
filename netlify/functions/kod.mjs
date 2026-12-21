// Netlify adapter for /kod (logic in server/redeem.js).
import { handleRedeem } from '../../server/redeem.js';

export default (req) => handleRedeem(req, process.env);

export const config = { path: ['/kod', '/kod/'] };
