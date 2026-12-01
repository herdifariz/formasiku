# FormasiKu

Platform web pencarian dan eksplorasi formasi CPNS Seleksi CASN Nasional 2026. Data bersifat salinan sumber dan dapat berubah; aplikasi menampilkan tanggal pembaruan dataset, bukan klaim real-time.

## Prasyarat

- Node.js `>=20` (dikembangkan dengan Node 24)
- pnpm `12.23.0` (disarankan via Corepack)
- PostgreSQL/Supabase yang sudah dibuat
- Docker + Docker Compose v2 untuk deployment

## Struktur

- `apps/api` — NestJS + Prisma REST API
- `apps/web` — React + Vite SPA
- `data/formasi-cpns.json` — dataset sumber (tidak ikut commit)
- `docs/deploy.md` — panduan deployment VPS/Docker Compose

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

   Isi `DATABASE_URL` dengan Supabase session pooler (port `5432`). `PORT` dan `WEB_ORIGIN` opsional.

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

Lihat [`docs/deploy.md`](docs/deploy.md) untuk langkah Docker Compose/VPS, env produksi, smoke test, dan rollback.
