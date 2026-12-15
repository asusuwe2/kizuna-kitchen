# Kizuna Kitchen

Situs restoran Jepang halal + platform operasional, dibangun sesuai stack pada
`docs/laporan-kizuna-kitchen.md` §3.

## Struktur

```
apps/web        Next.js 16.4.6 (App Router, RSC, Turbopack) + Tailwind 4.3.5 + shadcn/ui
apps/api        NestJS 12 (REST v1: catalog, auth, orders, payments, health)
packages/shared Katalog, pricing, skema Zod (dipakai web + api + tests)
packages/db     Drizzle ORM — 32 tabel Postgres 18 + migrasi SQL + RLS Supabase
scripts         generate-content.ts (katalog & messages dari dataset)
docs            laporan induk, laporan implementasi UI/UX, diagram ERD/UML
```

## Menjalankan & mengembangkan proyek

Panduan lengkap dari nol: prasyarat, install, dev, build, lint, struktur folder,
dan troubleshooting. Semua perintah dijalankan dari **root repo** kecuali bila
ada keterangan lain.

### Prasyarat

- **Bun** (package manager + runtime untuk web & API). Cek dengan `bun --version`.
  Gunakan Bun resmi terbaru; workspace memakai `workspace:*` sehingga wajib Bun,
  bukan npm/pnpm/yarn.
- **Git Bash** (Windows) atau shell POSIX. Terminal bawaan project ini memakai
  sintaks POSIX (`rm`, `mv`, `/dev/null`).
- **Opsional — PostgreSQL 18 / Supabase.** Tanpa `DATABASE_URL`, API otomatis
  memakai fallback in-memory (data hilang saat restart, tetapi semua alur tetap
  jalan). Ini cukup untuk mencoba project secara lokal.
- **Opsional — Chromium** untuk E2E Playwright (`bun x playwright install chromium`).

### Struktur folder singkat

```
apps/web         Next.js 16 (App Router, RSC, Turbopack) + Tailwind 4 — UI pelanggan & internal
apps/api         NestJS 12 — REST /v1 (catalog, auth, orders, payments, ops, dst.)
packages/shared  Katalog, pricing, skema Zod (dipakai web + api + tests)
packages/db      Drizzle ORM — skema Postgres + migrasi SQL + RLS Supabase
scripts          generate-content.ts, test-auth-cookies.sh
docs             laporan & diagram
app/             (di apps/web) rute per-locale: /id, /en, /ja
```

### 1. Install dependency

```bash
bun install
```

Meng-install seluruh workspace (`apps/web`, `apps/api`, `packages/shared`,
`packages/db`). Jalankan sekali, atau ulang setelah mengubah `package.json`.

### 2. Konfigurasi environment (opsional di dev)

Development berjalan tanpa `.env` karena ada default. Untuk kustomisasi:

```bash
cp .env.example .env
```

Yang perlu diketahui:

- API membaca env dari `apps/api/.env(.local)`, lalu `../../.env(.local)` (root) —
  lihat `ConfigModule` di `apps/api/src/app.module.ts`.
- Default dev: API `127.0.0.1:4000`, `WEB_ORIGIN` `http://127.0.0.1:3000`. Bila web
  dijalankan di port lain (mis. 3001), tambahkan origin itu ke `WEB_ORIGIN`
  (dipisah koma).
- Web memanggil API lewat proxy same-origin `/v1`
  (`apps/web/app/v1/[...path]/route.ts` → `API_PROXY_TARGET`). Development
  memakai `http://127.0.0.1:4000`; produksi memakai domain API Railway bila
  target belum disetel atau masih memakai loopback. Production selalu memakai
  proxy same-origin agar cookie sesi tidak bergantung pada cookie pihak ketiga.
  Proxy dibaca saat request, jadi host API bisa diganti tanpa build ulang.
- Isi `SUPABASE_URL`/`DATABASE_URL`, `RESEND_API_KEY`, `MIDTRANS_*`,
  `GOOGLE_CLIENT_*` hanya bila menguji fitur nyata (persistensi, email OTP,
  pembayaran, OAuth). Tanpa kunci, fitur terkait mengembalikan 503 sedangkan
  flow dev (tunai, OTP dicetak ke log) tetap jalan.

### 3. Jalankan API (NestJS) — terminal 1

```bash
cd apps/api
bun run dev            # bun --watch src/main.ts
```

Verifikasi: `http://127.0.0.1:4000/v1/health` → `200 OK`. Log berakhir dengan
`Kizuna API listening on http://127.0.0.1:4000/v1`.

### 4. Jalankan Web (Next.js) — terminal 2

```bash
bun run dev            # = cd apps/web && bun run dev
```

Buka `http://127.0.0.1:3000/id` (atau `/en`, `/ja`). Bila ingin port lain
(mis. untuk menghindari cache Turbopack yang stale):

```bash
cd apps/web && PORT=3001 bun run dev
```

Lalu sesuaikan `WEB_ORIGIN` agar menyertakan `http://127.0.0.1:3001`.

### 5. Login demo (portal internal)

Halaman staf: `/id/staff/login` (atau `/en/staff/login`). **OTP dev: `123456`.**

- **Outlet (semua outlet):** `KZ-<OUTLET>-WTR01` (waiter), `KZ-<OUTLET>-KSR01` (kasir),
  `KZ-<OUTLET>-CHF01` (chef), `KZ-<OUTLET>-INV01` (inventory), `KZ-<OUTLET>-MGR01` (manajer).
  Ganti `<OUTLET>` dengan kode outlet tanpa `KZ-` (mis. `GI`, `PI`, `PP`, `SC`, `PIM`, `MKG`, `CP`,
  `KOKAS`, `BOT`, `MARGO`, `SMS`, `AEON`, `BX`, `SMB`, `GMB`). Contoh: `KZ-GI-WTR01`, `KZ-PI-KSR01`.
- **HQ:** `KZ-HQ-OWN01` (owner), `KZ-HQ-HRD01` (HRD), `KZ-HQ-MKT01` (marketing)

Staf outlet masuk ke shell outlet; owner/HRD/marketing diarahkan ke
`/id/owner`, `/id/hrd`, `/id/marketing`.

### Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `bun run dev` | Web dev server (Next.js) |
| `bun run api` | API dev server (NestJS, port 4000) |
| `bun run build` | Build produksi web (`next build`) |
| `bun run start` | Jalankan hasil build web |
| `bun run typecheck` | Type check web (`tsc --noEmit`) |
| `bun run test` | Unit test Vitest |
| `bun run test:auth` | Cek cookie httpOnly + rotasi refresh (API harus hidup) |
| `cd apps/api && bun x tsc --noEmit` | Type check API |
| `cd apps/web && bun x playwright install chromium` | Install browser E2E (sekali) |
| `E2E_BASE_URL=http://127.0.0.1:3000 bun run test:e2e` | E2E Playwright |
| `bun run db:generate` | Drizzle-kit generate migrasi SQL |
| `bun run db:push` | Push skema ke database (`DATABASE_URL`) |

### Build, lint, dan pemeriksaan

```bash
bun run build                  # next build (halaman statis + route API)
bun run typecheck              # web
cd apps/api && bun x tsc --noEmit   # api
bun run test                   # vitest
```

> **Catatan lint:** repo ini belum menyertakan konfigurasi ESLint/Biome maupun
> skrip `lint`. Sebagai gantinya, jadikan `typecheck` + `build` sebagai gerbang
> kualitas sebelum commit. Bila menambahkan ESLint (`eslint-config-next`),
> tambahkan skrip `lint` di `apps/web/package.json` agar ikut diperiksa.

### Database (opsional)

```bash
bun run db:generate      # drizzle-kit generate → packages/db/drizzle/*.sql
bun run db:push          # butuh DATABASE_URL Supabase/Postgres
# RLS: jalankan packages/db/supabase/rls.sql di Supabase SQL Editor
```

Tanpa `DATABASE_URL`, API memakai fallback in-memory dan mencatat
`[kizuna:...] Memakai ... fallback` — bukan bukti persistensi. Set
`DATABASE_URL` untuk menguji jalur durabel dan seeding.

### Troubleshooting

- **Halaman error/patah padahal build lulus** → cache Turbopack/browser stale.
  Hapus `apps/web/.next`, restart dev server, lalu hard-refresh (Ctrl+Shift+R)
  atau buka tab inkognito.
- **`Failed to load resource: 500`** → API belum siap. Pastikan API jalan lebih
  dulu (langkah 3) dan `http://127.0.0.1:4000/v1/health` merespons 200.
- **Error `React hooks order` / `Rendered more hooks...`** → hampir selalu
  bundle cache lama; bersihkan `.next`, restart, hard-refresh.
- **CORS / cookie sesi tidak terkirim** → origin web tidak ada di `WEB_ORIGIN`.
  Tambahkan origin yang dipakai (mis. `http://127.0.0.1:3001`) lalu restart API.
- **Port sudah dipakai** → cari PID: `netstat -ano | grep :3000`, lalu
  `taskkill //F //PID <pid>` (Windows/Git Bash).
- **`bun: command not found`** → pastikan Bun ada di PATH, atau (di Freebuff)
  jalankan lewat `"$FREEBUFF_BUN"`.
- **Playwright gagal** → jalankan `bun x playwright install chromium` sekali;
  arahkan `E2E_BASE_URL` ke web yang benar-benar hidup.
- **E2E/`test:auth` gagal konek** → API harus hidup di port 4000 sebelum
  menjalankan skrip tersebut.

## Dev setup (satu perintah)

```bash
# terminal 1 — API (port 4000)
cd apps/api && bun run dev

# terminal 2 — Web (port 3000, WAJIB 3000 agar CORS WEB_ORIGIN cocok)
bun run dev
```

- API dipanggil lewat proxy same-origin `/v1` (rewrite Next.js), sehingga cookie `kk_access` terkirim walau web dan API berbeda host/port di dev. `NEXT_PUBLIC_API_URL` tetap bisa dipakai untuk menunjuk API langsung (mis. produksi). Port web bebas; bila origin web tidak ada di `WEB_ORIGIN`, tambahkan (pisah koma).
- Tanpa `DATABASE_URL`, API jalan dengan fallback in-memory (data hilang saat restart) dan
  log `[kizuna:...] Memakai ... fallback`. Ini *bukan* bukti persistensi — set
  `DATABASE_URL` (Supabase/Postgres) untuk menguji jalur durabel + seeding.
- HMR dev resource kini mengizinkan origin `127.0.0.1`/`localhost` (lihat
  `apps/web/next.config.ts` → `allowedDevOrigins`).
- Tema: default dark (brand). Toggle di header (desktop + mobile sheet). Palet light
  tersedia via toggle / preferensi sistem.

## Auth pelanggan (web ↔ API)

- `POST /v1/auth/customer/request-code` mengirim OTP 6 digit ke email. Dengan
  `RESEND_API_KEY` email dikirim lewat Resend; tanpa key (development) kode dicetak
  ke log API sebagai `[kizuna:dev-otp] email -> kode`.
- `POST /v1/auth/customer/register` memverifikasi OTP lalu menyimpan akun di tabel
  `customer_accounts` (Postgres/Supabase, migrasi `packages/db/drizzle/0001_*.sql`).
- `POST /v1/auth/customer/login`, `GET /v1/auth/customer/session`,
  `PATCH /v1/auth/customer/profile`, `POST /v1/auth/customer/password` memakai
  cookie httpOnly yang sama dengan auth API.
- Tanpa `DATABASE_URL` (development saja) akun disimpan di memori proses dan
  hilang saat API restart. Produksi menolak start tanpa `DATABASE_URL`, dan
  mengembalikan 503 bila `RESEND_API_KEY` belum diatur.
- Web memanggil API lewat `NEXT_PUBLIC_API_URL` (default `/v1`, diteruskan
  proxy same-origin ke `API_PROXY_TARGET`; produksi fallback ke domain API
  Railway bila target belum disetel).

## Hosting (Railway)

Panduan deploy dua service (web + api) dan Postgres: `docs/deploy-railway.md`.
Config per service: `railway.api.json` dan `railway.web.json`.

## Pembayaran Midtrans

- Checkout web memanggil `POST /v1/orders` lalu
  `POST /v1/payments/midtrans/snap` dengan `orderId` dan `finishUrl` (divalidasi
  harus berada di `WEB_ORIGIN`), kemudian mengalihkan ke `redirect_url` Snap.
- Halaman `/{locale}/order/{id}` memantau `GET /v1/orders/:id/status` sampai
  webhook mengubah status menjadi `paid`/`cancelled`.
- `POST /v1/payments/midtrans/webhook` memeriksa signature SHA-512 dan nominal
  terhadap total pesanan. Daftarkan URL ini di Dashboard Midtrans → Payment
  Notification.
- Variabel: `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`,
  `MIDTRANS_IS_PRODUCTION`. Tanpa server key, pembayaran online mengembalikan
  503 dan checkout tunai tetap berjalan.

## Login Google

- `GET /v1/auth/oauth/google?locale=id` mengembalikan `{ url }` dan
  memasang cookie state httpOnly 10 menit; web mengalihkan browser ke URL itu.
- Callback: `/v1/auth/oauth/google/callback` (GET). `id_token` diverifikasi
  lewat JWKS provider, akun dibuat/ditemukan berdasarkan email, lalu cookie
  sesi httpOnly dipasang dan browser diarahkan ke `/{locale}/account`.
- Variabel: `API_PUBLIC_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

## Status verifikasi (6 Desember 2026)

| Pemeriksaan | Hasil |
|---|---|
| `next build` | ✅ 23 halaman statis (3 locale × 7 rute) + 3 route API |
| `tsc --noEmit` web & api | ✅ tanpa error |
| Vitest | ✅ 18/18 lulus |
| `GET /v1/health`, OTP staff → JWT, `POST /v1/orders` | ✅ diuji via curl |
| Sesi cookie httpOnly + rotasi refresh | ✅ `bash scripts/test-auth-cookies.sh` (12 pemeriksaan lulus) |
| Playwright (chromium + mobile) | ✅ 6/6 lulus |
| Alur klik: tambah → keranjang → checkout → kode pesanan | ✅ lulus e2e |
| Pembayaran Midtrans nyata | ✅ lulus kredensial |
