# Jual Little Explorer World di laman web sendiri

Panduan ini menyediakan kedai dalam talian lengkap untuk permainan anda:

| Alamat | Isi |
|---|---|
| `/` | Laman jualan (BM / English): ciri-ciri, gambar, harga, FAQ |
| `/demo/` | **Demo percuma**: Dunia 1, 2 permainan ABC, 3 permainan matematik, 4 halaman mewarna |
| `/play/` | **Versi penuh**: dibuka hanya selepas pembayaran disahkan |
| `/unlock` | Halaman terima kasih selepas bayar (Stripe menghantar pembeli ke sini) |
| `/privacy.html`, `/terms.html` | Dasar privasi dan terma (templat, sila semak) |

**Cara ia berfungsi:** pembeli tekan *Beli* → bayar di Stripe (FPX atau kad) → Stripe menghantar mereka ke
`/unlock` → laman menyemak dengan Stripe bahawa pembayaran benar-benar berjaya → pelayar pembeli diberi "pas"
bertandatangan (kuki) → `/play/` dibuka. Pembeli boleh membuka pautan terima kasih yang sama pada peranti lain
dalam keluarga. Kemajuan dari demo dibawa terus ke versi penuh.

Kanak-kanak tidak pernah nampak butang beli: dalam demo, kandungan berkunci menunjukkan *"Minta orang dewasa"*,
dan pautan beli hanya muncul selepas soalan darab untuk orang dewasa.

Anda perlukan: akaun **Stripe** (pembayaran) dan akaun **Cloudflare** (hosting, pelan percuma memadai).
Kedua-duanya percuma untuk dibuka; Stripe mengenakan yuran bagi setiap transaksi. (Kod yang sama juga berjalan
di **Netlify**, lihat Langkah 2B, tetapi anda hanya perlukan satu.)

---

## Langkah 1: Stripe (terima bayaran)

1. Daftar di **stripe.com**, pilih negara **Malaysia**, dan lengkapkan pengaktifan akaun (butiran perniagaan,
   akaun bank untuk menerima wang).
2. **Settings → Payment methods:** hidupkan **FPX** (dan kad, GrabPay jika mahu).
3. Mula dalam **Test mode** (suis di atas kanan) untuk mencuba dahulu.
4. **Product catalog → Add product:** nama `Little Explorer World: versi penuh`, harga **sekali bayar**
   (contoh RM 9.90), mata wang MYR.
5. **Payment Links → New:** pilih produk tadi. Di tab **After payment**, pilih
   *"Don't show confirmation page"* → *redirect* ke:
   ```
   https://ALAMAT-LAMAN-ANDA/unlock?session_id={CHECKOUT_SESSION_ID}
   ```
   (Tulis `{CHECKOUT_SESSION_ID}` tepat begitu. Stripe menggantikannya sendiri. Anda akan dapat alamat laman
   pada Langkah 2; boleh kembali dan kemas kini pautan ini selepas itu.)
6. Salin **URL Payment Link** (`https://buy.stripe.com/...`) dan **ID**nya (`plink_...`, ada dalam URL halaman
   pautan di papan pemuka).
7. **Developers → API keys → Create restricted key:** beri kebenaran **Checkout Sessions: Read** sahaja.
   Salin kunci (`rk_test_...`). Jangan kongsi kunci ini dengan sesiapa.

## Langkah 2: Cloudflare Workers (hos laman)

1. Log masuk di **dash.cloudflare.com → Workers & Pages → Create → Import a repository** dan pilih
   repositori `claude-video`.
2. Tetapan:

   | Tetapan | Nilai |
   |---|---|
   | Project name | `kidseducation` (mesti sama dengan `name` dalam `wrangler.jsonc`) |
   | Build command | `npm run build:site` |
   | Deploy command | `npx wrangler deploy` |
   | Branch | `claude/dreamy-hamilton-rck2ab` (atau `main` jika sudah digabungkan) |

3. **Settings → Build → Variables and secrets** (*pemboleh ubah binaan*, dipakai semasa membina laman jualan):
   `SITE_PRICE`, `SITE_BUY_URL`, `SITE_BUSINESS_NAME`, `SITE_REG_NO`, `SITE_ADDRESS`, `SITE_EMAIL`, `SITE_PHONE` (pilihan).
4. **Settings → Variables and Secrets** (*pemboleh ubah masa jalan*, dipakai oleh `/unlock` dan `/play/`):
   `STRIPE_SECRET_KEY` (**Secret**), `UNLOCK_SECRET` (**Secret**), `STRIPE_PAYMENT_LINK_ID`, `SITE_EMAIL`.
5. **Deployments → Retry / deploy semula** supaya pemboleh ubah baru berkuat kuasa. Laman anda di
   `https://kidseducation.NAMA-AKAUN.workers.dev` (boleh sambung domain sendiri di **Settings → Domains & Routes**).
6. Kembali ke Stripe dan tukar pautan *redirect* (Langkah 1.5) ke
   `https://ALAMAT-ANDA/unlock?session_id={CHECKOUT_SESSION_ID}`.

Maksud setiap pemboleh ubah:

   | Nama | Nilai |
   |---|---|
   | `STRIPE_SECRET_KEY` | kunci terhad dari Langkah 1.7 |
   | `UNLOCK_SECRET` | rentetan rawak panjang, contoh hasil `openssl rand -hex 32` (minimum 16 aksara, jangan tukar selepas mula menjual, nanti pas lama tidak sah) |
   | `STRIPE_PAYMENT_LINK_ID` | `plink_...` dari Langkah 1.6 |
   | `SITE_BUY_URL` | `https://buy.stripe.com/...` dari Langkah 1.6 |
   | `SITE_PRICE` | harga yang dipaparkan, contoh `RM 9.90` (mesti sama dengan harga di Stripe) |
   | `SITE_BUSINESS_NAME` | nama perniagaan anda |
   | `SITE_REG_NO` | nombor pendaftaran SSM |
   | `SITE_ADDRESS` | alamat perniagaan |
   | `SITE_EMAIL` | e-mel sokongan |
   | `SITE_PHONE` | (pilihan) telefon / WhatsApp |

   Untuk `STRIPE_SECRET_KEY` dan `UNLOCK_SECRET`, pilih jenis **Secret** (disulitkan). Yang lain boleh *Text*.

### Langkah 2B (alternatif): Cloudflare Pages

Pilih *Pages* (bukan Worker), build command `npm run build:site`, output `dist-site`, kemudian tambah
semua pemboleh ubah di atas di **Settings → Variables and Secrets**. Folder `functions/` dikesan automatik.

### Langkah 2C (alternatif): Netlify

Repositori ini juga ada `netlify.toml`, `netlify/functions/` dan `netlify/edge-functions/`. Import repositori di
**netlify.com → Add new site → Import an existing project**, tambah pemboleh ubah yang sama di
**Site configuration → Environment variables**, kemudian *deploy*. Alamatnya `https://NAMA.netlify.app`.

## Langkah 3: Uji, kemudian buka kedai

1. Buka laman anda, tekan **Beli**, bayar dengan kad ujian Stripe `4242 4242 4242 4242` (tarikh luput masa
   depan, CVC apa-apa). Anda sepatutnya sampai ke halaman *Terima kasih*, dan **Main sekarang** membuka permainan penuh.
2. Cuba buka `/play/` dalam tetingkap *incognito*: anda sepatutnya dihantar balik ke bahagian harga.
3. Bila semuanya berfungsi: tukar Stripe ke **Live mode**, buat semula produk + Payment Link + kunci terhad
   dalam mod live, kemudian kemas kini `STRIPE_SECRET_KEY`, `STRIPE_PAYMENT_LINK_ID` dan `SITE_BUY_URL`
   di Cloudflare, dan *deploy* semula.

## Langkah 4 (pilihan): Kod akses untuk tadika, Shopee dan hadiah

Untuk jualan di luar Stripe (tadika beli secara pukal, pesanan Shopee, hadiah), anda boleh menjana **kod akses**.
Ibu bapa membuka `https://<laman anda>/kod`, memasukkan kod (contoh `LEW-AB12-CD34-EF56`), dan versi penuh terbuka.

1. Di Cloudflare → **kidseducation** → **Settings → Variables and Secrets**, tambah `ADMIN_PASSWORD`
   (jenis **Secret**, minimum 12 aksara, kata laluan yang hanya anda tahu). Tanpanya, halaman admin tidak wujud.
2. Buka `https://<laman anda>/admin/codes`. Pelayar akan meminta nama pengguna (isi apa-apa) dan kata laluan (`ADMIN_PASSWORD`).
3. Pilih bilangan kod (1–500) dan untuk siapa (contoh "Tadika Seri Mutiara"), kemudian tekan **Jana kod**.
   Cetak kad (setiap kad ada kod dan arahan) atau tandakan **Muat turun CSV** untuk Excel/Google Sheets.
   Lajur `link` dalam CSV ialah pautan terus (`/kod?code=...`) yang boleh dihantar melalui WhatsApp atau dijadikan kod QR.

**Perlu tahu:**
- Kod **tidak disimpan** di pelayan. Ia ditandatangani dengan `UNLOCK_SECRET`, jadi tiada siapa boleh meneka atau
  mencipta kod tanpa rahsia itu. Simpan cetakan atau CSV sebagai rekod siapa dapat kod mana.
- **Jangan tukar `UNLOCK_SECRET`.** Jika ditukar, semua kod dan pas lama tidak sah lagi.
- Satu kod = satu keluarga. Ia boleh dimasukkan pada beberapa peranti keluarga itu.
- **Batalkan kod yang tersebar:** tambah pemboleh ubah `REVOKED_CODES` (jenis *Text*) dengan kod itu
  (beberapa kod dipisahkan dengan koma). Kod itu tidak boleh digunakan lagi, dan peranti yang sudah menggunakannya
  akan dikunci semula. Perubahan pemboleh ubah berkuat kuasa selepas anda menyimpannya (tiada build semula diperlukan).

---

## Senarai semak undang-undang & perniagaan (Malaysia)

Ini bukan nasihat undang-undang. Sila sahkan dengan pihak berkenaan.

- **Pendaftaran SSM** untuk menjual secara komersial.
- **Peraturan Perlindungan Pengguna (Urus Niaga Perdagangan Elektronik) 2012:** laman jualan mesti memaparkan
  nama perniagaan, nombor pendaftaran, alamat, cara menghubungi, harga, cara bayaran dan terma. Laman ini sudah
  memaparkannya dari pemboleh ubah `SITE_...` di atas.
- **Akta Perlindungan Data Peribadi 2010:** semak `site/privacy.html` (templat sudah disediakan; permainan sendiri
  tidak mengumpul data kanak-kanak).
- **Terma & bayaran balik:** semak `site/terms.html`. Templat menawarkan bayaran balik 14 hari jika permainan
  tidak berfungsi; ubah ikut polisi anda.
- **Cukai pendapatan:** isytiharkan hasil jualan.
- **Suara ElevenLabs:** penggunaan komersial dibenarkan pada pelan berbayar ElevenLabs (bukan pelan percuma).
  Pastikan pelan anda semasa suara dijana membenarkannya.
- Three.js (MIT) dan fon Baloo 2 (SIL OFL) boleh digunakan secara komersial.

## Perlu tahu

- **Pautan terima kasih boleh dikongsi.** Sesiapa yang memiliki pautan itu boleh membuka permainan. Ini
  memudahkan keluarga menggunakan beberapa peranti, tetapi pautan yang dikongsi secara awam juga akan berfungsi.
  Terma melarang perkongsian awam. Jika ini menjadi masalah, had peranti boleh ditambah kemudian (memerlukan pangkalan data kecil).
- **Demo berjalan dalam pelayar.** Pengguna yang sangat mahir teknikal secara teori boleh mengubah demo untuk
  membuka semua kandungan. Ini biasa untuk permainan web berharga rendah. Versi penuh di `/play/` tetap
  dilindungi di pelayan.
- **Kemas kini permainan:** tolak (*push*) perubahan ke GitHub; Cloudflare membina dan menerbitkan semula secara automatik.
- **Uji di komputer sendiri:** isi butiran dalam fail `.env.site` (format `NAMA=nilai`), kemudian
  `npm run build:site` dan buka `dist-site/`. Untuk menguji pembayaran juga: `npx wrangler pages dev dist-site` (letak pemboleh ubah dalam fail `.dev.vars`).
