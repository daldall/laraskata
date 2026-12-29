# 💌 LarasKata

Platform undangan pernikahan digital: pilih tema, isi data acara, sebarkan tautan, lalu kelola tamu sampai hari H.

![Laravel](https://img.shields.io/badge/Laravel_12-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Inertia](https://img.shields.io/badge/Inertia_2-9553E9?style=flat-square&logo=inertia&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

## ✨ Fitur

**Undangan**
- 14 tema, warna dan font yang bisa disesuaikan, serta tautan khusus (`/u/nama-kalian`)
- Coba editor tanpa akun di `/coba`
- Galeri foto, musik latar (pustaka bawaan atau unggah sendiri), dan amplop digital (rekening, QRIS, alamat kado)
- Ekspor PDF ukuran A4 atau A5

**Tamu**
- Tambah tamu sekaligus banyak, atau impor dari CSV, TSV, dan XLSX
- Kirim undangan lewat tautan WhatsApp yang pesannya sudah terisi
- RSVP dengan notifikasi di aplikasi dan email
- Check-in hari H dengan pemindai QR atau pencarian manual

**Setelah acara**
- Halaman ucapan terima kasih
- Album foto dari tamu, lengkap dengan moderasi

**Tim dan pengelolaan**
- Kolaborator dengan peran `editor` atau `panitia`
- Alur untuk WO/vendor: duplikasi undangan dan persetujuan klien lewat tautan
- Panel admin untuk mengelola paket, tema, dan paket pengguna
- Login email atau Google

## 🎨 Tema

Surat Cinta, Botanical Sage, Mawar Senja, Warm Heritage, Nur Islami, Cinematic Portrait, Polaroid Album, Boarding Pass, Art Deco, Sakura Bloom, Starry Night, Lentera Senja, Love Chat, dan Mixtape.

## 📦 Paket Bawaan

| | Gratis | Elegan | Eksklusif |
|---|---|---|---|
| Harga | Rp0 | Rp79.000 | Rp149.000 |
| Masa aktif | 14 hari | 180 hari | Tanpa batas |
| Jumlah undangan | 1 | 1 | 3 |
| Foto galeri | 2 | 6 | 12 |
| Musik, PDF, warna khusus, tema Pro | ❌ | ✅ | ✅ |
| Watermark | Ada | Tidak ada | Tidak ada |

Belum ada payment gateway. Paket pengguna diatur oleh admin.

## 🧰 Persyaratan

- PHP **8.4.1** atau lebih baru, dengan ekstensi `gd` (dengan dukungan WebP), `zip`, `pdo_sqlite`, `mbstring`, dan `dom`
- Composer 2
- Node.js 22 (disarankan) dan npm

## 🚀 Instalasi

```bash
git clone https://github.com/daldall/laraskata.git
cd laraskata

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Di file `.env`, sesuaikan alamat aplikasi:

```env
APP_NAME=LarasKata
APP_URL=http://localhost:8000
```

Siapkan database dan penyimpanan, lalu jalankan:

```bash
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
composer run dev
```

Buka <http://localhost:8000>. Perintah `composer run dev` menjalankan server, queue worker, log, dan Vite sekaligus. Queue worker diperlukan agar notifikasi RSVP terkirim.

## 🔑 Akun Demo

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@laraskata.test` | `password` |
| Pengguna (Elegan) | `demo@laraskata.com` | `password` |
| Vendor/WO (Eksklusif) | `vendor@laraskata.com` | `password` |

Contoh undangan tersedia di `/u/rizky-nadia`.

> [!WARNING]
> Akun admin di atas **juga dibuat di production** saat `db:seed` dijalankan, dan password-nya kembali ke `password` setiap kali seeder diulang. Segera ganti password setelah deploy.

## ⚙️ Konfigurasi Opsional

**Login Google.** Buat OAuth Client di Google Cloud Console dengan redirect URI `http://localhost:8000/auth/google/callback`, lalu isi:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

**Email.** Secara default email hanya dicatat di `storage/logs`. Isi variabel `MAIL_*` untuk mengirim lewat SMTP.

**PDF.** Unduhan PDF langsung memakai Browsershot, yang membutuhkan Puppeteer:

```bash
npm install puppeteer
```

Tanpa Puppeteer, aplikasi membuka halaman cetak di browser sebagai gantinya.

## 🧪 Testing

```bash
npm run build
php artisan test
```

## 🌐 Catatan Deploy

- Set `APP_ENV=production` dan `APP_DEBUG=false`, dan isi `APP_URL` dengan domain asli.
- Jalankan `npm run build`, `php artisan migrate --force`, dan `php artisan storage:link`.
- Untuk pemasangan pertama, jalankan `php artisan db:seed --force` agar paket, tema, dan musik tersedia.
- Jalankan queue worker (`php artisan queue:work`) dengan Supervisor atau systemd.
- Gunakan HTTPS, karena kamera untuk pemindai QR hanya berjalan di HTTPS atau localhost.

## ©️ Hak Cipta

© 2026 Afdal. Seluruh hak dilindungi. Kode dan konten asli di repositori ini tidak boleh digunakan, disalin, diubah, disebarkan, atau dijual tanpa izin tertulis. Komponen pihak ketiga tetap mengikuti lisensinya masing-masing. Lihat [LICENSE](LICENSE).
