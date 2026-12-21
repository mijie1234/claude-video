// /unlock?session_id=cs_...  (Stripe Payment Link "after payment" redirect)
// Confirms with Stripe that the checkout session is paid, then gives this browser a signed pass for /play/.
// The same link works again later, e.g. to unlock a second tablet, so the thank-you page asks to keep it.
// Platform-neutral: the Cloudflare Pages Function (functions/unlock.js) and the Netlify Function
// (netlify/functions/unlock.mjs) both call handleUnlock(request, env).
//
// Environment variables:
//   STRIPE_SECRET_KEY        secret or restricted key (read access to Checkout Sessions is enough)
//   UNLOCK_SECRET            long random string used to sign passes
//   STRIPE_PAYMENT_LINK_ID   optional, plink_...: only accept purchases made through this payment link
//   SITE_EMAIL               optional, support address shown on error pages
import { makePass, passCookie } from './pass.js';



const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(title, body, status = 200, headers = {}) {
  const html = `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title><link rel="stylesheet" href="/site.css"></head>
<body class="simple"><main class="card-page">${body}</main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', ...headers } });
}

function support(env) {
  const e = env.SITE_EMAIL;
  return e ? ` <a href="mailto:${esc(e)}">${esc(e)}</a>` : '';
}

export async function handleUnlock(req, env) {
  const STRIPE_API = env.STRIPE_API_BASE || 'https://api.stripe.com';
  const url = new URL(req.url);
  const sid = url.searchParams.get('session_id') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sid)) {
    return page('Pautan tidak sah', `<h1>🔗 Pautan tidak sah / Invalid link</h1>
<p>Pautan ini tidak lengkap. Sila gunakan pautan penuh dari halaman terima kasih anda.</p>
<p>This link is incomplete. Please use the full link from your thank-you page.</p><p>${support(env)}</p><p><a class="button" href="/">← Laman utama / Home</a></p>`, 400);
  }
  const key = env.STRIPE_SECRET_KEY;
  const secret = env.UNLOCK_SECRET;
  if (!key || !secret) {
    console.error('unlock: STRIPE_SECRET_KEY or UNLOCK_SECRET is not set');
    return page('Ralat', `<h1>⚠️ Ralat sementara / Temporary error</h1><p>Sila cuba sebentar lagi. Please try again shortly.${support(env)}</p>`, 500);
  }

  let session;
  try {
    const r = await fetch(`${STRIPE_API}/v1/checkout/sessions/${encodeURIComponent(sid)}`, { headers: { Authorization: `Bearer ${key}` } });
    if (r.status === 404) session = null;
    else if (!r.ok) throw new Error('Stripe ' + r.status);
    else session = await r.json();
  } catch (e) {
    console.error('unlock: Stripe lookup failed', e);
    return page('Ralat', `<h1>⚠️ Tidak dapat menyemak pembayaran / Couldn't check the payment</h1>
<p>Sila muat semula halaman ini sebentar lagi. Please reload this page in a moment.${support(env)}</p>`, 502);
  }

  const linkId = env.STRIPE_PAYMENT_LINK_ID;
  const paid = session && session.status === 'complete' && session.payment_status === 'paid' && (!linkId || session.payment_link === linkId);
  if (!paid) {
    const pending = session && session.status === 'complete' && session.payment_status === 'unpaid';
    return page('Belum dibayar', pending
      ? `<h1>⏳ Pembayaran sedang diproses / Payment processing</h1><p>Bank anda masih memproses pembayaran. Muat semula halaman ini dalam beberapa minit.</p>
<p>Your bank is still processing the payment. Reload this page in a few minutes.</p><p>${support(env)}</p>`
      : `<h1>❌ Pembelian tidak ditemui / Purchase not found</h1><p>Kami tidak menemui pembayaran untuk pautan ini.</p><p>We couldn't find a payment for this link.${support(env)}</p>
<p><a class="button" href="/#buy">← Kembali / Back</a></p>`, pending ? 202 : 402);
  }

  const pass = await makePass(secret, sid);
  const link = `${url.origin}/unlock?session_id=${sid}`;
  const mail = `mailto:${encodeURIComponent(session.customer_details?.email || '')}?subject=${encodeURIComponent('Little Explorer World: pautan versi penuh / full version link')}&body=${encodeURIComponent(link)}`;
  return page('Terima kasih!', `<h1>🎉 Terima kasih! / Thank you!</h1>
<p>Versi penuh kini dibuka pada peranti ini. The full version is now unlocked on this device.</p>
<p><a class="button big" href="/play/">▶ Main sekarang / Play now</a></p>
<h2>📱 Peranti lain? / Another device?</h2>
<p>Simpan pautan ini. Buka pada tablet atau telefon lain dalam keluarga anda untuk membukanya di sana juga.</p>
<p>Keep this link. Open it on another tablet or phone in your family to unlock it there too.</p>
<p class="linkbox"><code>${esc(link)}</code></p>
<p><a class="button light" href="${esc(mail)}">✉️ E-melkan pautan kepada saya / Email me the link</a></p>`, 200, { 'Set-Cookie': passCookie(pass) });
}
