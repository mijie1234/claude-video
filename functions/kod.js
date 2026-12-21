// Cloudflare Pages adapter for /kod (logic in server/redeem.js).
import { handleRedeem } from '../server/redeem.js';

export const onRequestGet = ({ request, env }) => handleRedeem(request, env);
export const onRequestPost = ({ request, env }) => handleRedeem(request, env);
