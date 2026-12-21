// /kod: a parent enters an access code (bought from a kindergarten, on Shopee, or as a gift)
// and this browser gets the same signed pass as a Stripe purchase.
//   GET  /kod              form
//   GET  /kod?code=LEW-... redeem straight away (for QR codes printed on code cards)
//   POST /kod  code=...    redeem from the form
// Environment: UNLOCK_SECRET (required), REVOKED_CODES (optional), SITE_EMAIL (optional).
import { makePass, passCookie } from './pass.js';
import { checkCode } from './codes.js';
import { esc, page, support } from './html.js';

function form(env, value = '', error = '') {
  return `<h1>🔑 Masukkan kod akses / Enter your access code</h1>
<p>Kod diberi oleh tadika anda, penjual Shopee, atau sebagai hadiah. Contoh: <code>LEW-AB12-CD34-EF56</code></p>
<p>Your code came from your kindergarten, a Shopee seller, or as a gift.</p>
${error ? `<p class="error" role="alert">${error}</p>` : ''}
<form method="post" action="/kod" class="code-form">
  <label for="code">Kod / Code</label>
  <input id="code" name="code" value="${esc(value)}" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" maxlength="40" required placeholder="LEW-XXXX-XXXX-XXXX">
  <button class="button big" type="submit">Buka / Unlock</button>
</form>
<p>Tiada kod? / No code? <a href="/#buy">Beli di sini / Buy here</a>${support(env) ? ' · ' + support(env) : ''}</p>`;
}

export async function handleRedeem(req, env) {
  const url = new URL(req.url);
  let code = url.searchParams.get('code') || '';
  if (req.method === 'POST') {
    try { code = String((await req.formData()).get('code') || ''); } catch { code = ''; }
  }
  if (!code) return page('Kod akses / Access code', form(env));

  const secret = env.UNLOCK_SECRET;
  if (!secret) {
    console.error('redeem: UNLOCK_SECRET is not set');
    return page('Ralat', `<h1>⚠️ Ralat sementara / Temporary error</h1><p>Sila cuba sebentar lagi. Please try again shortly.${support(env)}</p>`, 500);
  }
  const serial = await checkCode(secret, code, env.REVOKED_CODES);
  if (!serial) {
    return page('Kod tidak sah / Invalid code', form(env, code,
      '❌ Kod ini tidak sah atau sudah dibatalkan. Semak semula setiap huruf. / This code is not valid or has been cancelled. Please check each letter.'), 400);
  }
  const pass = await makePass(secret, `code_${serial}`);
  return page('Berjaya! / Unlocked!', `<h1>🎉 Berjaya! / Unlocked!</h1>
<p>Versi penuh kini dibuka pada peranti ini. The full version is now unlocked on this device.</p>
<p><a class="button big" href="/play/">▶ Main sekarang / Play now</a></p>
<h2>📱 Peranti lain? / Another device?</h2>
<p>Simpan kod anda. Masukkan kod yang sama di <code>${esc(url.origin)}/kod</code> pada tablet atau telefon lain dalam keluarga anda.</p>
<p>Keep your code. Enter the same code at <code>${esc(url.origin)}/kod</code> on another tablet or phone in your family.</p>
<p>Kod ini untuk satu keluarga sahaja. Jangan kongsikan secara umum. / This code is for one family only. Please don't share it publicly.</p>`,
    200, { 'Set-Cookie': passCookie(pass) });
}
