# FormasiKu

Platform web pencarian dan eksplorasi formasi CPNS Seleksi CASN Nasional 2026. Data bersifat salinan sumber dan dapat berubah; aplikasi menampilkan tanggal pembaruan dataset, bukan klaim real-time.

## Prasyarat

- Node.js `>=20` (dikembangkan dengan Node 24)
- pnpm `12.23.0` (disarankan via Corepack)
- PostgreSQL/Supabase yang sudah dibuat
- Docker + Docker Compose v2 untuk deployment VPS

## Struktur

- `apps/api` - NestJS + Prisma REST API
- `apps/web` - React + Vite SPA
- `data/formasi-cpns.json` - dataset sumber (tidak ikut commit)
- `docs/deploy.md` - panduan deployment VPS/Docker Compose

## Setup lokal

1. Pasang dependency:

   ```bash
   corepack enable
   corepack prepare pnpm@12.23.0 --activate
   pnpm install
   ```

2. Buat env API:

   ```bash
   cp apps/api/.env.example apps/api/.env
   ```

   Isi `DATABASE_URL` dengan Supabase session pooler (port `5432`). `PORT` opsional. `WEB_ORIGIN` adalah origin web yang diizinkan CORS (default `http://localhost:5173`).

3. Siapkan database dan data:

   ```bash
   pnpm prisma:generate
   pnpm prisma:migrate:deploy
   pnpm import:formasi
   ```

   Script import bersifat idempoten berdasarkan `source_id` dan dapat dijalankan ulang. Argumen path JSON opsional: `pnpm import:formasi <path>`.

4. Jalankan aplikasi:

   ```bash
   pnpm dev
   ```

   - Web: `http://localhost:5173`
   - API: `http://localhost:3000`
   - Health: `http://localhost:3000/health`

Catatan: `pnpm dev:api` menjalankan `tsc --watch` + `node --watch dist/main.js` (mode ESM, sama seperti build Docker) agar decorator metadata NestJS tetap ter-emit.

## Env

| Variabel | Dipakai | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | API | Koneksi PostgreSQL/Supabase (session pooler `:5432`) |
| `PORT` | API | Port API (default `3000`; hosting bisa mengisi otomatis) |
| `WEB_ORIGIN` | API | Origin web yang diizinkan CORS, mis. `https://domainanda.com` |
| `VITE_API_BASE_URL` | Web (build) | Base URL API. Kosong/default `/api/v1` untuk dev lokal (proxy Vite) atau Docker same-origin. Untuk split deploy isi URL penuh, mis. `https://api.domainanda.com/api/v1` |

`VITE_API_BASE_URL` di-bake saat build web; ganti URL API = build ulang web.

## Script penting

| Perintah | Fungsi |
| --- | --- |
| `pnpm dev` | Menjalankan API dan web secara paralel |
| `pnpm typecheck` | Cek tipe TypeScript semua workspace |
| `pnpm build` | Build API dan web |
| `pnpm verify` | `typecheck` + `build` |
| `pnpm import:formasi` | Import/upsert dataset ke database |
| `pnpm prisma:migrate:deploy` | Terapkan migrasi produksi |
| `pnpm docker:config` | Validasi `docker-compose.yml` |
| `pnpm docker:up` | Build + jalankan stack produksi |
| `pnpm docker:down` | Hentikan stack produksi |
| `pnpm docker:logs` | Ikuti log container |
| `pnpm docker:migrate` | Jalankan migrasi di container API |

## Endpoint utama

| Endpoint | Keterangan |
| --- | --- |
| `GET /health` | Health check |
| `GET /api/v1/dashboard/summary` | Ringkasan + `lastUpdatedAt` |
| `GET /api/v1/agencies` | Daftar instansi |
| `GET /api/v1/formations` | Pencarian, filter, sorting, pagination |
| `GET /api/v1/formations/:sourceId` | Detail formasi |

Hanya endpoint daftar formasi yang membungkus response dengan `{ "data": ..., "meta": ... }`. Endpoint lain mengembalikan objek atau array langsung.

Query `GET /api/v1/formations`:

| Param | Keterangan |
| --- | --- |
| `positionName` | Pencarian kata kunci pada nama jabatan |
| `educationName` | Pencarian kata kunci pada nama pendidikan |
| `placement` | Pencarian kata kunci pada lokasi penempatan |
| `agencyIds` | Filter instansi; dapat diulang, mis. `agencyIds=1&agencyIds=2` (OR dalam grup) |
| `formationTypes` | Filter jenis formasi; dapat diulang, mis. `formationTypes=UMUM&formationTypes=LULUSAN_TERBAIK` (OR dalam grup) |
| `sortBy`, `sortDir` | Sorting `positionName`, `quantity`, `maxIncome` (`asc`/`desc`) |
| `page`, `limit` | Pagination |

`agencyId` dan `formationType` dalam bentuk tunggal masih diterima sebagai fallback. Filter antargrup digabung dengan AND. String kosong diabaikan.

## Deployment

- **VPS/Docker Compose (same-origin):** lihat [`docs/deploy.md`](docs/deploy.md).
- **Shared hosting (1 repo, 2 target):** web statis + API Node (subdomain) di bawah.

### Shared hosting (cPanel "Setup Node.js App")

Prasyarat: Node >=20, terminal, npm. Repo Git tetap sama (monorepo).

1. **Build lokal (dari repo ini):**

   ```bash
   pnpm install --frozen-lockfile
   pnpm --filter @formasiku/api prisma:generate
   pnpm --filter @formasiku/api build
   ```

   Build web dengan URL API (di-bake saat build). PowerShell:

   ```powershell
   $env:VITE_API_BASE_URL='https://api.domainanda.com/api/v1'; pnpm --filter @formasiku/web build
   ```

2. **Migrasi DB prod (sekali, dari lokal):** set `DATABASE_URL` Supabase pooler prod, lalu `pnpm --filter @formasiku/api prisma:migrate:deploy`. Data sudah ada (tanpa import ulang) kecuali dataset berubah.

3. **Web (statis):** upload isi `apps/web/dist/` ke docroot domain utama (`public_html`). File `.htaccess` ikut untuk SPA fallback (refresh `/formasi/:id`).

4. **API (subdomain, cPanel Setup Node.js App):**
   - Upload isi `apps/api` yang dibutuhkan: `dist/`, `prisma/`, `package.json` (tanpa `node_modules`, `src`, `.env`).
   - cPanel > Setup Node.js App: Node 20+, mode Production, Application root = folder API, Application URL = `api.domainanda.com`, Startup file = `dist/main.js`.
   - Env di cPanel: `DATABASE_URL` (Supabase `:5432`), `WEB_ORIGIN=https://domainanda.com`, `NODE_ENV=production` (`PORT` disediakan hosting; kode sudah membacanya).
   - Di terminal virtual env app: `npm install` lalu `npx prisma generate`, lalu Restart app.

5. **Smoke test:** `https://api.domainanda.com/health`, `https://api.domainanda.com/api/v1/dashboard/summary` (total 7243), buka web + filter + refresh halaman detail.

Catatan: `WEB_ORIGIN` harus sama persis dengan origin web (scheme+host). Jika URL API berubah, build ulang & upload ulang web.
