// Small bilingual HTML pages returned by the server handlers (unlock, redeem, admin).
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function page(title, body, status = 200, headers = {}, extraHead = '') {
  const html = `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title><link rel="stylesheet" href="/site.css">${extraHead}</head>
<body class="simple"><main class="card-page">${body}</main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', ...headers } });
}

export function support(env) {
  const e = env.SITE_EMAIL;
  return e ? ` <a href="mailto:${esc(e)}">${esc(e)}</a>` : '';
}
