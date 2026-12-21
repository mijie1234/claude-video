// /admin/codes: the seller makes a batch of access codes (server/codes.js) to sell outside Stripe.
// Protected by HTTP Basic auth: any user name, password = ADMIN_PASSWORD (at least 12 characters).
// Without ADMIN_PASSWORD the page does not exist (404).
// Codes are not stored anywhere: keep the CSV or printout as your record of who got which code.
import { makeCodes } from './codes.js';
import { esc, page } from './html.js';

const MAX = 500;
const enc = new TextEncoder();

async function same(a, b) {
  // compare digests so timing does not reveal the password
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}

async function authorised(req, password) {
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return false;
  let decoded = '';
  try { decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0))); } catch { return false; }
  const i = decoded.indexOf(':');
  return i >= 0 && same(decoded.slice(i + 1), password);
}

const NOFRAME = { 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'" };

const PRINT_CSS = `<style>
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:.75rem;margin:1rem 0}
.codecard{border:2px dashed #2B2340;border-radius:12px;padding:.8rem 1rem;break-inside:avoid;background:#fff}
.codecard b{display:block;font-size:1.25rem;letter-spacing:.06em;font-family:ui-monospace,monospace;margin:.3rem 0}
.codecard small{display:block;color:#555}
@media print{.noprint{display:none!important}body.simple{background:#fff}.card-page{max-width:none;box-shadow:none;padding:0}}
</style>`;

function formHtml(msg = '') {
  return `<h1>🔑 Kod akses / Access codes</h1>
${msg ? `<p class="error" role="alert">${msg}</p>` : ''}
<form method="post" action="/admin/codes" class="code-form">
  <label for="count">Berapa kod? / How many codes? (1–${MAX})</label>
  <input id="count" name="count" type="number" min="1" max="${MAX}" value="10" required>
  <label for="label">Untuk siapa? / For whom? (rekod anda sahaja / for your records)</label>
  <input id="label" name="label" maxlength="80" placeholder="Tadika Seri Mutiara / Shopee Dis 2026">
  <label><input type="checkbox" name="csv" value="1"> Muat turun CSV / Download CSV</label>
  <button class="button big" type="submit">Jana kod / Make codes</button>
</form>
<p>Setiap kod membuka versi penuh untuk satu keluarga (boleh guna pada beberapa peranti). Kod tidak disimpan di pelayan: simpan cetakan atau CSV sebagai rekod.</p>
<p>Each code unlocks the full version for one family (several devices). Codes are not stored on the server: keep the printout or CSV as your record.</p>
<p>Untuk membatalkan kod yang tersebar, tambah kod itu pada pemboleh ubah <code>REVOKED_CODES</code>. / To cancel a leaked code, add it to the <code>REVOKED_CODES</code> variable.</p>`;
}

export async function handleAdminCodes(req, env) {
  const password = env.ADMIN_PASSWORD;
  if (!password || password.length < 12) return new Response('Not found', { status: 404 });
  if (!(await authorised(req, password))) {
    return new Response('Authentication required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Little Explorer World admin", charset="UTF-8"', 'Cache-Control': 'no-store', ...NOFRAME } });
  }
  if (req.method === 'GET' || req.method === 'HEAD') return page('Kod akses / Access codes', formHtml(), 200, NOFRAME);
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const secret = env.UNLOCK_SECRET;
  if (!secret || secret.length < 16) return page('Ralat', '<h1>⚠️ UNLOCK_SECRET is not set</h1>', 500, NOFRAME);

  let f;
  try { f = await req.formData(); } catch { return page('Kod akses / Access codes', formHtml('Borang tidak sah. / Invalid form.'), 400, NOFRAME); }
  const count = Number(f.get('count'));
  if (!Number.isInteger(count) || count < 1 || count > MAX) {
    return page('Kod akses / Access codes', formHtml(`Masukkan nombor 1 hingga ${MAX}. / Enter a number from 1 to ${MAX}.`), 400, NOFRAME);
  }
  const label = String(f.get('label') || '').slice(0, 80).replace(/[\r\n]+/g, ' ').trim();
  const codes = await makeCodes(secret, count);
  const date = new Date().toISOString().slice(0, 10);
  const origin = new URL(req.url).origin;

  if (f.get('csv')) {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const safe = (s) => (/^[=+\-@\t]/.test(s) ? `'${s}` : s); // stop spreadsheet formulas
    const rows = [['code', 'link', 'label', 'made'], ...codes.map((c) => [c.code, `${origin}/kod?code=${c.code}`, safe(label), date])];
    const name = `kod-akses-${date}-${codes.length}.csv`;
    return new Response('\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n', {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store', ...NOFRAME },
    });
  }

  const cards = codes.map((c) => `<div class="codecard"><small>🧭 Little Explorer World: versi penuh / full version</small>
<b>${esc(c.code)}</b><small>Buka / Open <strong>${esc(origin.replace(/^https?:\/\//, ''))}/kod</strong> dan masukkan kod ini. / and enter this code.</small></div>`).join('\n');
  return page('Kod akses / Access codes', `<div class="noprint"><h1>✅ ${codes.length} kod dijana / codes made</h1>
<p>${label ? `Untuk / For: <strong>${esc(label)}</strong> · ` : ''}${date}. Kod ini tidak disimpan: cetak atau salin sekarang. / These codes are not stored: print or copy them now.</p>
<p><button class="button" onclick="print()">🖨️ Cetak kad / Print cards</button> <a class="button light" href="/admin/codes">← Lagi / More</a></p>
<textarea readonly rows="6" style="width:100%;font-family:ui-monospace,monospace">${esc(codes.map((c) => c.code).join('\n'))}</textarea></div>
<div class="cards">${cards}</div>`, 200, NOFRAME, PRINT_CSS);
}
