# Tutorial Hosting Kizuna Kitchen di Railway

Panduan lengkap dari nol sampai situs hidup. Ikuti urutannya.

## 1. Gambaran hasil akhir

Satu project Railway berisi tiga bagian:

| Service | Isi | Port | Alamat publik |
|---|---|---|---|
| `api` | NestJS, REST `/v1` | 4000 | `https://<api>.up.railway.app` |
| `web` | Next.js, situs pelanggan + portal staf | `PORT` dari Railway | `https://<web>.up.railway.app` |
| `Postgres` | Database | 5432 | tidak publik |

Browser membuka domain `web`. Permintaan `/v1` diteruskan ke `api` lewat
jaringan privat Railway (`api.railway.internal:4000`). Jadi cookie sesi tetap
milik domain web dan tidak ada masalah CORS.

File konfigurasi yang sudah ada di repo:

- `railway.api.json` — perintah build, start, dan healthcheck service API.
- `railway.web.json` — perintah build, start, dan healthcheck service web.
- `apps/web/app/v1/[...path]/route.ts` — proxy `/v1` saat runtime.

## 2. Persiapan

1. Akun Railway: daftar di https://railway.com (login dengan GitHub).
2. Akun GitHub dan satu repositori kosong untuk proyek ini.
3. Bun 1.4.x di komputer (untuk build dan migrasi dari lokal).
4. Kunci opsional: Midtrans, Resend, Google OAuth. Tanpa kunci, deploy tetap
   jalan, tetapi pembayaran online, email OTP, dan login Google nonaktif.

## 3. Masukkan kode ke GitHub

Folder proyek ini belum berupa repo Git. Jalankan dari root proyek:

```bash
git init
git add .
git commit -m "Kizuna Kitchen"
git branch -M main
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```

Pastikan `.env` tidak ikut ter-commit. File itu sudah ada di `.gitignore`.

## 4. Buat project dan database

1. Buka https://railway.com/new → **Deploy from GitHub repo** → pilih repo Anda.
2. Railway membuat satu service awal. Ganti namanya menjadi `web` nanti, atau
   hapus dan buat ulang (langkah 6).
3. Klik **New → Database → Add PostgreSQL**. Tunggu sampai status **Active**.
4. Buka service Postgres → tab **Variables** → salin `DATABASE_URL`. Nilai ini
   dipakai lewat referensi, jadi tidak perlu disalin manual.

## 5. Service API

1. Di project, klik **New → GitHub Repo** → pilih repo yang sama. Beri nama `api`.
2. Buka service `api` → **Settings → Source**:
   - **Root Directory**: kosongkan (harus root repo, karena memakai Bun workspace).
3. **Settings → Config-as-code**:
   - **Railway Config File**: `/railway.api.json`
4. **Variables** → **Raw Editor** → tempel daftar berikut, lalu ganti nilainya:

```env
NODE_ENV=production
HOST=0.0.0.0
PORT=4000
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=ganti-dengan-32-byte-acak
OTP_SECRET=ganti-dengan-acak-lain
WEB_ORIGIN=https://<domain-web>
API_PUBLIC_URL=https://<domain-api>
COOKIE_SAMESITE=lax
COOKIE_SECURE=true
RESEND_API_KEY=
RESEND_FROM=Kizuna Kitchen <hello@domain-anda>
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=
MIDTRANS_IS_PRODUCTION=false
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Buat nilai acak dengan:

```bash
openssl rand -hex 32
```

Catatan:

- `PORT=4000` ditulis eksplisit supaya alamat proxy di service web tetap sama.
- `WEB_ORIGIN` dan `API_PUBLIC_URL` diisi setelah domain dibuat (langkah 7).
- `DATABASE_URL` memakai referensi variabel Railway. Jangan tempel URL manual.
- `NODE_ENV=production` wajib. Tanpa `DATABASE_URL`, API menolak start.

5. **Settings → Networking → Public Networking → Generate Domain**. Catat
   domainnya, misalnya `kizuna-api-production.up.railway.app`.
6. Tunggu deploy selesai. Buka `https://<domain-api>/v1/health`. Balasan harus
   `{"status":"ok",...}`.

## 6. Service web

1. **New → GitHub Repo** → repo yang sama. Beri nama `web`.
2. **Settings → Source → Root Directory**: kosongkan.
3. **Settings → Config-as-code → Railway Config File**: `/railway.web.json`.
4. **Variables**:

```env
API_PROXY_TARGET=http://${{api.RAILWAY_PRIVATE_DOMAIN}}:4000
NEXT_PUBLIC_API_URL=/v1
NEXT_PUBLIC_APP_URL=https://<domain-web>
NEXT_PUBLIC_API_BASE=https://<domain-api>
```

5. **Settings → Networking → Generate Domain**. Catat domain web.
6. Deploy. Buka `https://<domain-web>/id`. Halaman beranda harus tampil.

## 7. Sambungkan domain ke API

Setelah dua domain ada:

1. Service `api` → **Variables** → isi:
   - `WEB_ORIGIN=https://<domain-web>`
   - `API_PUBLIC_URL=https://<domain-api>`
2. Klik **Deploy** (atau **Redeploy**) pada service `api`.
3. Uji ulang `https://<domain-api>/v1/health`.

## 8. Migrasi database

Pilih satu cara.

**Cara A — dari komputer Anda (paling mudah).**

1. Service Postgres → **Settings → Networking → Public Networking** →
   **Generate Domain** (butuh ini agar bisa diakses dari luar).
2. Salin `DATABASE_URL` publik dari tab **Variables** (bentuknya
   `postgresql://postgres:...@containers-us-west-xxx.railway.app:xxxx/railway`).
3. Jalankan dari root proyek:

```bash
DATABASE_URL="postgresql://..." bun run db:push
```

**Cara B — dari Railway Shell.**

1. Service `api` → menu **⋯** → **Railway Shell**.
2. Jalankan:

```bash
bun run db:push
```

Setelah migrasi, cek tabel:

```bash
psql "$DATABASE_URL" -c "\dt"
```

Harus ada 34 tabel.

## 9. Integrasi pihak ketiga

**Midtrans**

1. Dashboard Midtrans → **Settings → Payment → Notification URL**:
   `https://<domain-api>/v1/payments/midtrans/webhook`
2. Isi `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, dan
   `MIDTRANS_IS_PRODUCTION` di service `api`, lalu redeploy.

**Google OAuth**

1. Google Cloud Console → **APIs & Services → Credentials → OAuth client ID**
   (tipe Web application).
2. **Authorized redirect URI**:
   `https://<domain-api>/v1/auth/oauth/google/callback`
3. Isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di service `api`.
4. Tombol "Lanjutkan dengan Google" di halaman masuk pelanggan aktif setelah
   kunci terisi.

**Resend**

1. Verifikasi domain pengirim di Resend.
2. Isi `RESEND_API_KEY` dan `RESEND_FROM` di service `api`.

## 10. Verifikasi

Jalankan berurutan:

```bash
curl -s https://<domain-api>/v1/health
curl -s -o /dev/null -w "%{http_code}\n" https://<domain-web>/id
curl -s -o /dev/null -w "%{http_code}\n" https://<domain-web>/id/staff/login
curl -s https://<domain-web>/v1/health
```

Semua harus 200, dan `/v1/health` lewat domain web harus sama dengan domain API.

Uji di browser:

1. Buka menu, tambah item, buka keranjang, checkout tunai. Kode pesanan muncul.
2. Buka `/id/staff/login`, masuk dengan `KZ-GI-WTR01` dan PIN `123456`.
3. Buka `/id/owner`, masuk dengan `KZ-HQ-OWN01` dan PIN `123456`.
4. Cek `integrations` di `/v1/health`: `resend`, `midtrans`, `googleOidc`
   bernilai `true` bila kunci sudah diisi.

## 11. Update dan rollback

- Setiap `git push` ke `main` memicu deploy ulang otomatis.
- Rollback: service → **Deployments** → pilih deploy lama → **Redeploy**.
- Ubah variabel: **Variables** → **Deploy** (variabel baru tidak berlaku tanpa
  deploy ulang).

## 12. Troubleshooting

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Build gagal: `bun: not found` | Nixpacks tidak mendeteksi Bun | Pastikan `bun.lock` ikut ter-commit |
| Build gagal: workspace tidak ditemukan | Root Directory diisi `apps/web` | Kosongkan Root Directory |
| Deploy sukses, healthcheck gagal | API mendengar `127.0.0.1` | Set `HOST=0.0.0.0` |
| API crash: `DATABASE_URL wajib diatur` | Postgres belum tersambung | Isi `DATABASE_URL=${{Postgres.DATABASE_URL}}` |
| Halaman web 502 saat memanggil `/v1` | `API_PROXY_TARGET` salah | Pakai `http://${{api.RAILWAY_PRIVATE_DOMAIN}}:4000` |
| Login staf gagal, cookie hilang | `COOKIE_SECURE` salah | Set `COOKIE_SECURE=true` dan `COOKIE_SAMESITE=lax` |
| Pembayaran 503 | Kunci Midtrans kosong | Isi `MIDTRANS_SERVER_KEY` |
| OTP tidak terkirim | Kunci Resend kosong | Isi `RESEND_API_KEY` |
| Domain API 404 di `/v1/health` | Domain menunjuk port salah | Set target port domain ke 4000 |

## 13. Biaya

- Railway memberi kredit percobaan. Setelah habis, paket Hobby mulai sekitar
  USD 5 per bulan, ditagih dari pemakaian CPU, RAM, dan disk.
- Postgres memakai disk. Hapus project bila hanya untuk uji agar tidak menagih.

## 14. Alternatif: Railway CLI

```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

CLI berguna untuk deploy cepat satu service. Untuk dua service dengan konfigurasi
berbeda, dashboard lebih mudah karena setiap service punya config file sendiri.
