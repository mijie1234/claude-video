// Builds the sales website into dist-site/:
//   /            sales page (site/index.html) + privacy and terms pages
//   /demo/       free demo edition of the game
//   /play/       full game (served only with a purchase pass, see netlify/edge-functions/guard.js)
//
// Shop details come from environment variables (set them in Cloudflare Pages / Netlify, or in a local .env.site file):
//   SITE_BUY_URL        your Stripe Payment Link, e.g. https://buy.stripe.com/...
//   SITE_PRICE          price shown on the page, e.g. "RM 9.90" (must match the price in Stripe)
//   SITE_BUSINESS_NAME  business / seller name          (required on Malaysian online shops)
//   SITE_REG_NO         SSM registration number         (required on Malaysian online shops)
//   SITE_ADDRESS        business address                (required on Malaysian online shops)
//   SITE_EMAIL          support e-mail                  (required on Malaysian online shops)
//   SITE_PHONE          optional phone / WhatsApp
// Usage: npm run build:site
import { build } from 'vite';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist-site';

if (existsSync('.env.site')) {
  for (const line of readFileSync('.env.site', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const FIELDS = {
  SITE_BUY_URL: '#buy',
  SITE_PRICE: 'RM 9.90',
  SITE_BUSINESS_NAME: '[NAMA PERNIAGAAN ANDA]',
  SITE_REG_NO: '[No. SSM]',
  SITE_ADDRESS: '[Alamat perniagaan]',
  SITE_EMAIL: '[e-mel@anda.com]',
  SITE_PHONE: '',
};
const values = {};
const missing = [];
for (const [k, def] of Object.entries(FIELDS)) {
  values[k] = process.env[k] || def;
  if (!process.env[k] && k !== 'SITE_PHONE') missing.push(k);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

async function game(edition, outDir) {
  process.env.VITE_EDITION = edition;
  process.env.VITE_BUY_URL = '../#buy';
  await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } });
}
await game('demo', join(OUT, 'demo'));
await game('full', join(OUT, 'play'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s) => s.replace(/%(SITE_[A-Z_]+)%/g, (m, k) => (k in values ? esc(values[k]) : m))
  .replace(/<!--IF_PHONE-->([\s\S]*?)<!--END_PHONE-->/g, (m, inner) => (values.SITE_PHONE ? inner : ''));

for (const f of readdirSync('site', { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue;
  const rel = join(f.parentPath ?? f.path, f.name).replace(/^site[\\/]/, '');
  const dest = join(OUT, rel);
  mkdirSync(join(dest, '..'), { recursive: true });
  if (/\.(html|css|txt|xml)$/.test(f.name)) writeFileSync(dest, fill(readFileSync(join('site', rel), 'utf8')));
  else cpSync(join('site', rel), dest);
}

// the game's font, for the sales pages
mkdirSync(join(OUT, 'fonts'), { recursive: true });
for (const w of [500, 700, 800]) cpSync(`node_modules/@fontsource/baloo-2/files/baloo-2-latin-${w}-normal.woff2`, join(OUT, 'fonts', `baloo-2-${w}.woff2`));

console.log(`Built ${OUT}/ (sales page, /demo/, /play/).`);
if (missing.length) console.warn(`⚠️  Not set yet, placeholders used: ${missing.join(', ')}`);
