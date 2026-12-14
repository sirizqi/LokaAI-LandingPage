# LokaAI · Landing Page

Situs React dan TypeScript untuk memperkenalkan LokaAI dan menyediakan dokumentasi API. Situs dibangun dengan Vite dan disajikan oleh Nginx dalam Docker.

- `/` memuat pratinjau workspace, fitur sematan dan bahasa jawaban, serta katalog platform pengetahuan.
- `/docs` memuat pengantar, instalasi aplikasi, autentikasi, alur percakapan SSE, sumber pengetahuan, dan daftar endpoint.
- Dokumentasi mendukung pencarian lokal, tautan langsung ke tiap operasi, contoh request dan respons yang bisa disalin, serta unduhan OpenAPI.

## Jalankan situs dokumentasi dengan Docker

```sh
docker compose up --build -d
docker compose ps
```

Buka [beranda](http://localhost:8080/) atau [dokumentasi API](http://localhost:8080/docs). Gunakan `SITE_PORT=8081 docker compose up -d` untuk mengganti port. Compose ini menjalankan Nginx yang menyajikan aset statis.

## Deploy situs ke Coolify

Pilih build pack **Docker Compose** dengan lokasi `/docker-compose.yml`. Arahkan domain ke service `site` pada port internal `80`. Konfigurasi ini memberi akses melalui proxy Coolify. Pemetaan port host untuk pengembangan ada di `docker-compose.override.yml`, yang dimuat oleh Compose saat dijalankan secara lokal tanpa opsi `-f`.

## Instal aplikasi LokaAI dengan Docker

- Backend (FastAPI) melalui [Product-Knowledge-Dashboard](https://github.com/sirizqi/Product-Knowledge-Dashboard).
- Frontend (React) melalui [Product-Knowledge-Service](https://github.com/sirizqi/Product-Knowledge-Service).

Panduan ini memerlukan kode aplikasi dan `docker-compose.yml` di kedua repositori, serta `.env.example` di backend. Gunakan Git dan Docker Compose v2.20.0 atau lebih baru agar fitur `include` tersedia. Klona kedua repositori dari direktori induk yang sama.

```sh
git clone https://github.com/sirizqi/Product-Knowledge-Dashboard.git
git clone https://github.com/sirizqi/Product-Knowledge-Service.git
cd Product-Knowledge-Dashboard
test -f .env || cp .env.example .env
```

Isi `POSTGRES_PASSWORD` dan `OPENCODE_PASSWORD` di `.env` backend. Jalankan perintah berikut untuk membuat dua token dan satu kunci enkripsi. Salin ketiga nilai yang dihasilkan ke `.env`.

```sh
docker run --rm python:3.13-alpine python -c '
import base64, secrets

print("ADMIN_TOKEN=" + secrets.token_urlsafe(48))
print("KNOWLEDGE_CONFIG_TOKEN=" + secrets.token_urlsafe(48))
print("ADMIN_SECRET_KEY=" + base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())
'
```

Jalankan Compose dari folder frontend agar konfigurasi backend ikut dimuat.

```sh
cd ../Product-Knowledge-Service
export BACKEND_COMPOSE_FILE=../Product-Knowledge-Dashboard/docker-compose.yml
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

Buka `http://localhost:3000/admin` untuk masuk dengan `ADMIN_TOKEN`. Buat akun pengguna, hubungkan sumber pengetahuan, dan pilih model AI. Nama aplikasi dan judul tab bawaan adalah **LokaAI**. Keduanya dapat disesuaikan melalui menu **Branding**. Pengguna masuk lewat `http://localhost:3000/login`. Port backend bawaan adalah `8000`. Untuk mengganti port, gunakan `FRONTEND_PORT` atau `API_PORT`.

## Pengembangan situs

Gunakan Node.js 22.12 atau lebih baru.

```sh
npm ci
npm run dev
npm run build
```

`npm run build` memeriksa TypeScript dan menulis hasil build ke `dist/`. Jika menyajikan `dist/` lewat static host lain, atur `/docs` agar menyajikan `index.html`.

## Sumber dan pembaruan dokumentasi

Panduan merujuk pada kode, README, dan konfigurasi Compose aplikasi. Spesifikasi OpenAPI memakai judul LokaAI API dan mendokumentasikan rute, model, serta nilai bawaan dari backend FastAPI. Winc menjadi referensi untuk komposisi beranda dengan pratinjau produk.

Untuk menyegarkan `src/data/openapi.json`, jalankan skrip berikut dari root situs menggunakan Python yang sama dengan backend dan virtual environment dengan dependensi backend terpasang. Skrip memanggil `app.openapi()` saat impor, tanpa menjalankan lifespan, server, atau permintaan API.

```sh
PYTHONDONTWRITEBYTECODE=1 python scripts/export-openapi.py ../Product-Knowledge-Dashboard
npm run build
```

Panduan naratif berada di `src/docs/guides.tsx`. Label dan catatan tambahan berada di `src/docs/api.ts`. Spesifikasi dibundel bersama dokumentasi. Kebijakan Nginx `connect-src 'none'` memblokir permintaan jaringan dari skrip halaman.

### Ikon konektor

Ikon disajikan dari `public/connectors/`. Aset yang sudah dipakai aplikasi, termasuk AFFiNE, berasal dari frontend. Ikon lainnya berasal dari favicon atau kit merek berikut.

- Dokumentasi dan wiki. [Slite](https://slite.com/), [Tettra](https://tettra.com/), [GitBook](https://www.gitbook.com/), [Docsio](https://docsio.co/).
- Proyek dan tugas. [Linear](https://linear.app/), [Taiga](https://taiga.io/), [Wrike](https://www.wrike.com/), [Teamwork.com](https://www.teamwork.com/).
- Pusat bantuan dan komunitas. [Zendesk Developer](https://developer.zendesk.com/), [Helpjuice](https://helpjuice.com/), [Bloomfire Community](https://community.bloomfire.com/), [Zoho Branding Kit](https://www.zoho.com/branding-kit.html).

## Tema dan bahasa

Header menyediakan tema Terang, Gelap, atau Sistem, serta pilihan Bahasa Indonesia, English, 简体中文, 日本語, 한국어, Français, dan Español. Tema bawaan mengikuti pengaturan perangkat. Bahasa bawaan adalah Bahasa Indonesia. Preferensi disimpan di browser dan dipakai di beranda serta dokumentasi.

Terjemahan antarmuka, panduan, dan judul operasi ada di `src/locales/messages.json`. Bahasa Indonesia diambil dari teks sumber komponen. Saat memperbarui terjemahan, pertahankan token seperti `{count}` dan `{0}` yang memasukkan angka, tautan, atau kode ke dalam kalimat. Nilai teknis dan JSON yang diunduh mengikuti spesifikasi OpenAPI.
