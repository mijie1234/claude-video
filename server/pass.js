// Signed "full version" pass, stored in a cookie after a verified purchase.
// Format: <id>.<expiry unix seconds>.<HMAC-SHA256 signature, base64url>
// <id> is a Stripe checkout session id (cs_live_...) or code_<serial> for an access code (server/codes.js).
// Uses Web Crypto only, so the same code runs in Netlify Functions (Node) and Edge Functions (Deno).

export const COOKIE = 'lew_pass';
export const MAX_AGE = 60 * 60 * 24 * 365 * 3; // 3 years

const enc = new TextEncoder();
const PASS_ID = /^(cs_(test|live)_[A-Za-z0-9]+|code_[0-9A-Z]{5})$/;

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function key(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function sign(secret, payload) {
  return b64url(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(payload)));
}

export async function makePass(secret, sessionId, now = Date.now()) {
  if (!PASS_ID.test(sessionId)) throw new Error('bad pass id');
  if (!secret || secret.length < 16) throw new Error('UNLOCK_SECRET must be at least 16 characters');
  const payload = `${sessionId}.${Math.floor(now / 1000) + MAX_AGE}`;
  return `${payload}.${await sign(secret, payload)}`;
}

export async function checkPass(secret, value, now = Date.now()) {
  if (!secret || !value) return false;
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  const [sid, exp, sig] = parts;
  if (!PASS_ID.test(sid) || !/^\d+$/.test(exp)) return false;
  if (Number(exp) * 1000 < now) return false;
  const good = await sign(secret, `${sid}.${exp}`);
  // constant-time compare
  if (good.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0 ? sid : false;
}

export function readCookie(header, name = COOKIE) {
  for (const part of (header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

export function passCookie(value) {
  return `${COOKIE}=${encodeURIComponent(value)}; Max-Age=${MAX_AGE}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}
