# Panduan Deploy FormasiKu

Target: satu VPS dengan Docker Compose. Nginx melayani build web dan mem-proxy `/api/` ke service API, sehingga frontend memakai base URL relatif `/api/v1`.

> Untuk shared hosting (web statis + API Node di subdomain, tanpa Docker/proxy same-origin), lihat bagian "Shared hosting" di `README.md`. Mode split deploy memakai `VITE_API_BASE_URL` saat build web dan `WEB_ORIGIN` untuk CORS API.

## Prasyarat

- VPS dengan Docker Engine dan Docker Compose v2
- Port `8080` terbuka, atau ubah `WEB_PORT` ke port lain
- Database Supabase/PostgreSQL yang sudah dibuat
- `DATABASE_URL` session pooler (port `5432`)
- Reverse proxy/TLS opsional di depan Compose (Caddy, Nginx host, atau load balancer)

## Konfigurasi

1. Di root repository, buat env produksi:

   ```bash
   cp .env.example .env
   ```

2. Isi `.env`:

   ```env
   DATABASE_URL="postgres://postgres.<project-ref>:<db-password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
   WEB_ORIGIN=https://formasi.example.com
   WEB_PORT=8080
   ```

   `WEB_ORIGIN` dipakai untuk CORS bila API diakses langsung. Akses lewat web tidak memerlukan CORS karena `/api/` sudah di-proxy same-origin.

3. Validasi konfigurasi:

   ```bash
   pnpm docker:config
   ```

## Migrasi dan data

Jalankan migrasi sekali sebelum API pertama kali aktif:

```bash
pnpm docker:migrate
```

Jika dataset berubah, import ulang dari host dengan mount read-only:

```bash
docker compose run --rm \
  -v "$PWD/data:/app/data:ro" \
  api pnpm --filter @formasiku/api import:formasi /app/data/formasi-cpns.json
```

Dataset tidak ikut ke dalam image Docker. Tanpa perubahan data, langkah import tidak perlu dijalankan.

## Menjalankan

```bash
pnpm docker:up
```

Aplikasi:

- Web: `http://<ip-vps>:8080`
- API via proxy: `http://<ip-vps>:8080/api/v1/dashboard/summary`
- Health: `http://<ip-vps>:8080/health`

Log:

```bash
pnpm docker:logs
```

## Smoke test

```bash
curl -fsS http://localhost:8080/health
curl -fsS http://localhost:8080/api/v1/dashboard/summary
curl -fsS http://localhost:8080/formasi/00261547-6a04-4ea1-adc5-eb20c1e42ddc
```

Yang diharapkan:

- `/health` mengembalikan status OK
- `totalFormations` = `7243`
- alamat detail formasi tetap 200 saat di-refresh (SPA fallback dari Nginx)
- footer halaman detail menampilkan tanggal pembaruan dataset

## Update aplikasi

```bash
git pull
pnpm docker:up
```

Jika ada migrasi baru, jalankan `pnpm docker:migrate` sebelum `pnpm docker:up`.

## Rollback

1. Hentikan stack:

   ```bash
   pnpm docker:down
   ```

2. Kembalikan repository/commit sebelumnya, lalu jalankan ulang:

   ```bash
   pnpm docker:up
   ```

Lakukan backup database sebelum migrasi yang mengubah schema. Rollback kode tidak otomatis membatalkan migrasi database.
