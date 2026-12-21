// Access codes for sales outside Stripe (kindergartens buying in bulk, Shopee orders, gifts).
// Stateless: a code carries a random serial plus an HMAC of it, signed with UNLOCK_SECRET,
// so no database is needed and codes cannot be made up without the secret.
//
//   LEW-SSSS-SMMM-MMMM   S = 5-char serial (25 bits), M = 7-char signature (35 bits), Crockford base32
//
// A code can be used on several devices (one family). To stop a code that was shared publicly,
// add its serial (or the whole code) to REVOKED_CODES (comma-separated): it can no longer be redeemed,
// and devices that already used it lose access.

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32 (no I, L, O, U)
const SERIAL_LEN = 5;
const MAC_LEN = 7;
const enc = new TextEncoder();

function toB32(bytes, chars) {
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b; bits += 8;
    while (bits >= 5 && out.length < chars) { out += ALPHA[(value >>> (bits - 5)) & 31]; bits -= 5; }
    value &= (1 << bits) - 1;
    if (out.length >= chars) break;
  }
  return out;
}

async function mac(secret, serial) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`access-code:${serial}`)));
  return toB32(sig, MAC_LEN);
}

function format(raw) {
  return `LEW-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/** Normalise what a person typed: case, spaces, dashes, the LEW prefix and look-alike letters. */
export function normalise(input) {
  let s = String(input || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.startsWith('LEW')) s = s.slice(3);
  return s.replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
}

export function revokedSet(list) {
  const set = new Set();
  for (const item of String(list || '').split(/[\s,;]+/)) {
    const n = normalise(item);
    if (n.length >= SERIAL_LEN) set.add(n.slice(0, SERIAL_LEN));
  }
  return set;
}

export async function makeCode(secret, serial) {
  if (!secret || secret.length < 16) throw new Error('UNLOCK_SECRET must be at least 16 characters');
  if (!serial) {
    const r = crypto.getRandomValues(new Uint8Array(4));
    serial = toB32(r, SERIAL_LEN);
  }
  return { serial, code: format(serial + await mac(secret, serial)) };
}

export async function makeCodes(secret, count) {
  const out = [];
  const seen = new Set();
  while (out.length < count) {
    const c = await makeCode(secret);
    if (seen.has(c.serial)) continue;
    seen.add(c.serial);
    out.push(c);
  }
  return out;
}

/** Returns the serial if the code is genuine and not revoked, otherwise null. */
export async function checkCode(secret, input, revoked = '') {
  if (!secret) return null;
  const s = normalise(input);
  if (s.length !== SERIAL_LEN + MAC_LEN) return null;
  for (const ch of s) if (!ALPHA.includes(ch)) return null;
  const serial = s.slice(0, SERIAL_LEN);
  const good = await mac(secret, serial);
  const given = s.slice(SERIAL_LEN);
  let diff = 0;
  for (let i = 0; i < MAC_LEN; i++) diff |= good.charCodeAt(i) ^ given.charCodeAt(i);
  if (diff !== 0) return null;
  if (revokedSet(revoked).has(serial)) return null;
  return serial;
}
