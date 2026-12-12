# Aplikasi Full-Stack Manajemen Menu & Stok Kafe

Proyek Remedial Praktikum Pengembangan Aplikasi Web (PAW).
Stack: **Express 5 + TypeORM + PostgreSQL 16** (backend) dan **SvelteKit + Svelte 5 + adapter-static** (frontend SPA), dengan autentikasi **JWT**.

```
remedial-paw-kafe/
├── remedial-api-kafe/   <- Backend (port 4000)
└── remedial-web-kafe/   <- Frontend (port 5173)
```

## 1. Software yang harus diinstal

| Software | Versi | Keterangan |
|---|---|---|
| Node.js | 22 LTS | sudah termasuk npm |
| PostgreSQL | 16 | beserta pgAdmin 4 atau `psql` |
| Visual Studio Code | terbaru | ekstensi **Svelte for VS Code** (`svelte.svelte-vscode`) |
| Postman / curl | opsional | untuk uji API |

## 2. Konfigurasi PostgreSQL

1. Pastikan service PostgreSQL 16 aktif.
2. Buat database kosong `kafe_db`:

```sql
-- masuk dengan: psql -U postgres
CREATE DATABASE kafe_db;
\l
```

(atau lewat pgAdmin 4: klik kanan *Databases* -> *Create* -> *Database* -> nama `kafe_db`).

3. Tabel `user` dan `menu` **tidak perlu dibuat manual**. TypeORM membuatnya otomatis saat backend pertama kali berjalan (`synchronize: true`).

## 3. Konfigurasi environment

File `.env` sudah disertakan agar proyek langsung bisa dijalankan. Jika perlu, sesuaikan dari `.env.example`.

**Backend** (`remedial-api-kafe/.env`):

```
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=123          <- GANTI sesuai password PostgreSQL lokal Anda
DB_NAME=kafe_db
JWT_SECRET=rahasia_kafe_paw_2026
```

**Frontend** (`remedial-web-kafe/.env`):

```
VITE_API_URL=http://localhost:4000/api
```

## 4. Menjalankan proyek

Buka **dua terminal** (di VS Code: *Terminal -> New Terminal*, lalu *Split*).

**Terminal 1 - Backend**

```bash
cd remedial-api-kafe
npm install
npm run dev
```

Harus muncul:

```
Database PostgreSQL kafe_db terhubung.
Server API Kafe berjalan di http://localhost:4000
```

**Terminal 2 - Frontend**

```bash
cd remedial-web-kafe
npm install
npm run dev
```

Buka http://localhost:5173

### Perintah tambahan

| Folder | Perintah | Fungsi |
|---|---|---|
| remedial-api-kafe | `npm run build` | kompilasi TypeScript ke `dist/` |
| remedial-api-kafe | `npm start` | jalankan hasil build |
| remedial-web-kafe | `npm run check` | type-check Svelte + TypeScript |
| remedial-web-kafe | `npm run build` | build SPA statis ke folder `build/` |
| remedial-web-kafe | `npm run preview` | pratinjau hasil build |

## 5. Akun admin untuk pengujian

Modul mewajibkan akun admin pertama dibuat lewat endpoint register. Pilih salah satu cara:

**Cara A - lewat aplikasi:** buka http://localhost:5173/register, isi `admin@kafe.com` / `rahasia123`.

**Cara B - lewat curl** (Windows CMD):

```bash
curl -X POST http://localhost:4000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@kafe.com\",\"password\":\"rahasia123\"}"
```

Git Bash / Linux / macOS:

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kafe.com","password":"rahasia123"}'
```

Akun uji: **admin@kafe.com** / **rahasia123**

## 6. Endpoint API

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| GET | `/api/health` | publik | cek server |
| POST | `/api/auth/register` | publik | daftar akun |
| POST | `/api/auth/login` | publik | login, mengembalikan JWT |
| GET | `/api/menu` | publik | daftar menu |
| POST | `/api/menu` | JWT | tambah menu |
| PUT | `/api/menu/:id` | JWT | ubah menu (termasuk stok) |
| DELETE | `/api/menu/:id` | JWT | hapus menu |

Format galat validasi: `{ success:false, message, errors:[{ field, message }] }`.

## 7. Panduan pengujian fitur

Pastikan backend dan frontend aktif, dan akun admin sudah dibuat.

| No | Fitur | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Beranda | Buka `/` | Hero, tombol *Lihat Katalog Menu* dan *Panel Admin* |
| 2 | Register | Buka `/register`, isi email + password (min. 6) | Pesan sukses lalu diarahkan ke `/login`. Email yang sama lagi -> "Email sudah terdaftar." |
| 3 | Route guard | Tab Incognito, buka `/admin/menu` | Teks pengalihan sebentar, lalu ke `/login` |
| 4 | Login JWT | Login `admin@kafe.com` / `rahasia123` | Masuk `/admin/menu`, email tampil di header. Password salah -> "Email atau password salah." |
| 5 | Tambah menu | Isi form, klik *Tambah Menu* (buat 1 menu stok > 0 dan 1 menu stok 0) | Menu muncul di tabel dan tersimpan di PostgreSQL |
| 6 | Validasi | Nama kosong, Harga -5000, Stok -1 -> *Tambah Menu* | Pesan galat + daftar galat untuk `nama`, `harga`, `stok` dari respons 400 |
| 7 | Edit | Klik *Edit*, ubah data, *Simpan Perubahan* | Form terisi, tombol *Batal* muncul, tabel dan DB diperbarui |
| 8 | Kelola stok | Klik tombol **+** / **-** di kolom Stok | Stok berubah langsung dan tersimpan di DB (tombol - nonaktif saat stok 0) |
| 9 | Hapus | Klik *Hapus*, konfirmasi | Menu hilang dari tabel dan DB |
| 10 | Katalog publik | Buka `/menu` | Kartu menu, status **Terhubung ke API** |
| 11 | Filter & cari | Ketik kata kunci dan ganti dropdown kategori | Daftar dan jumlah menu berubah tanpa reload. Stok 0 tampil "Habis", stok > 0 "Tersedia" |
| 12 | Mode offline | Matikan backend (Ctrl+C), refresh `/menu` | Tidak error; status **Mode Offline (Data Cadangan)** dengan 3 data cadangan |
| 13 | Error API di admin | Dengan backend mati, buka `/admin/menu` | Pesan "Server tidak dapat dihubungi. Pastikan API kafe berjalan." |
| 14 | Logout | Klik *Keluar* | Sesi terhapus, diarahkan ke `/login`, `/admin/menu` kembali terkunci |
| 15 | Build SPA | `npm run check` lalu `npm run build` di frontend | Folder `build/` terbentuk |

Uji token kedaluwarsa/tidak valid: ubah nilai `token` di *DevTools -> Application -> Local Storage* lalu simpan perubahan menu. Aplikasi otomatis logout dan membuka `/login`.

## 8. Catatan penyesuaian terhadap modul

Kode mengikuti modul apa adanya. Penyesuaian dan tambahan (seminimal mungkin):

1. **Halaman `/register`** ditambahkan (fitur "Register akun" wajib, sedangkan modul hanya menyediakan endpoint backend). Fungsi `registerAkun` ditambahkan ke `src/lib/api.ts`, plus tautan *Daftar* di navbar.
2. **Kelola stok**: tombol **+/-** pada tabel admin memanggil `PUT /api/menu/:id` yang sudah ada. Tidak ada endpoint baru.
3. **Penanganan token kedaluwarsa**: `api.ts` memanggil `logout()` bila server membalas 401 saat token ada.
4. **Pesan galat umum di admin** kini ditampilkan merah (`pesanGalat`); di modul hanya galat per-field yang berwarna merah.
5. **Styling**: ditambahkan `src/app.css` (modul membebaskan styling) dan `<svelte:head>` untuk judul tab.
6. File `.env.example` ditambahkan di kedua folder, `.env` bawaan disertakan agar langsung jalan. `.gitignore` backend ditambahkan.

Versi dependensi sama dengan modul dan sudah terpasang tanpa konflik saat pengujian (Express 5.3, TypeORM 1.1, TypeScript 7 di backend, SvelteKit 3, Svelte 5, Vite 8).

## 9. Troubleshooting

| Masalah | Solusi |
|---|---|
| `password authentication failed for user "postgres"` | Samakan `DB_PASSWORD` di `remedial-api-kafe/.env` dengan password PostgreSQL Anda |
| `database "kafe_db" does not exist` | Jalankan `CREATE DATABASE kafe_db;` |
| `ECONNREFUSED 5432` | Service PostgreSQL belum aktif |
| Port 4000 / 5173 dipakai | Ubah `PORT` di `.env` backend; sesuaikan `VITE_API_URL` frontend lalu restart `npm run dev` |
| Frontend tidak membaca `.env` baru | Hentikan dan jalankan ulang `npm run dev` |
| Katalog menampilkan "Mode Offline" padahal backend hidup | Cek `VITE_API_URL` dan buka http://localhost:4000/api/health |
