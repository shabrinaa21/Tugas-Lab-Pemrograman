# LOKA App — Supabase Authentication + Demo Login

Paket ini menghubungkan pendaftaran, login akun pribadi, sesi pengguna, dan profil LOKA ke Supabase Auth. Dashboard LOKA tetap berupa halaman HTML statis yang dapat dipublikasikan melalui GitHub Pages.

## 1. Konfigurasi Supabase

1. Buat project di https://supabase.com/dashboard.
2. Buka **Project Settings → API** atau menu **Connect / API Keys**.
3. Salin **Project URL** dan **anon/public key** atau **publishable key**.
4. Buka `index.html`, lalu ganti nilai pada dua baris berikut:

```js
const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY';
```

Gunakan public/anon atau publishable key. Jangan pernah memasukkan `service_role` atau secret key ke HTML yang dipublikasikan.

## 2. Buat tabel profil dan kebijakan RLS

1. Buka **SQL Editor → New query** di Supabase.
2. Salin seluruh isi `supabase/schema.sql`.
3. Klik **Run**.

Script membuat tabel `public.profiles`, mengaktifkan Row Level Security, memberi kebijakan agar pengguna hanya dapat membaca/menambah/mengubah profil miliknya sendiri, serta membuat trigger untuk menyimpan nama saat akun didaftarkan.

## 3. Atur autentikasi email

Di Supabase, buka **Authentication → Providers** dan pastikan provider **Email** aktif.

Di **Authentication → URL Configuration**, atur:

- Site URL: `https://shabrinaa21.github.io/LOKA-App/`
- Tambahkan URL yang sama ke **Redirect URLs**.

Jika konfirmasi email diaktifkan, pengguna yang mendaftar dengan email sungguhan perlu membuka email verifikasi sebelum dapat login. Pastikan pengaturan SMTP/email Supabase sesuai kebutuhan sebelum digunakan secara publik.

## 4. Pilihan login di halaman LOKA

- **Masuk ke LOKA**: menggunakan Supabase Auth. Email dan password harus cocok dengan akun yang terdaftar. Jika konfirmasi email aktif, akun harus diverifikasi terlebih dahulu.
- **Coba Demo Tanpa Verifikasi**: menerima format email yang valid dan password apa pun yang tidak kosong. Mode ini tidak menghubungi Supabase dan tidak mengirim email. Data sesi demo disimpan di browser.

Mode demo hanya untuk mencoba tampilan dan alur dashboard. Ini bukan autentikasi aman dan tidak boleh digunakan untuk melindungi data bisnis, pelanggan, atau transaksi.

## 5. Publikasikan melalui GitHub Pages

Pada repository `shabrinaa21/LOKA-App`, branch `main`:

1. Ganti file `index.html` lama dengan `index.html` dari paket ini.
2. Tambahkan folder `supabase` beserta `schema.sql` di dalamnya.
3. Commit perubahan.
4. Tunggu GitHub Pages selesai memperbarui situs, lalu lakukan hard refresh (`Ctrl + Shift + R`).

Tidak diperlukan proses build Node/Vite; halaman memuat Supabase JS dari CDN.

## 6. Batas integrasi saat ini

Autentikasi dan profil pengguna terhubung ke Supabase. Namun, data pesanan, produk, stok, dan keuangan dashboard masih disimpan di `localStorage` browser. Data tersebut belum tersinkron antarperangkat dan belum tersimpan sebagai tabel transaksi di Supabase. Sinkronisasi membutuhkan tabel tambahan beserta kebijakan RLS yang sesuai.

## Troubleshooting

- `Invalid API key`: periksa Project URL dan public/anon atau publishable key.
- `Email not confirmed`: verifikasi email melalui tautan yang dikirim Supabase.
- Profil tidak tampil: pastikan `supabase/schema.sql` sudah dijalankan.
- Halaman belum berubah: tunggu deployment GitHub Pages dan lakukan hard refresh.

## 7. Pasang LOKA di HP (tanpa mode landscape)

LOKA sudah disiapkan sebagai **Progressive Web App (PWA)** dan tampil responsif dalam posisi portrait maupun landscape. Tidak perlu memutar HP ke samping.

**Android (Chrome):**
1. Buka `https://shabrinaa21.github.io/LOKA-App/` di Chrome.
2. Ketuk menu ⋮, lalu pilih **Install app** atau **Tambahkan ke layar utama**.
3. Konfirmasi pemasangan. Ikon LOKA akan muncul di layar HP.

**iPhone (Safari):**
1. Buka alamat LOKA melalui Safari.
2. Ketuk tombol **Bagikan**.
3. Pilih **Add to Home Screen / Tambahkan ke Layar Utama**, lalu ketuk **Add**.

Jika opsi pemasangan belum muncul, pastikan file `manifest.webmanifest`, `service-worker.js`, dan folder `icons` ikut diunggah ke root repository bersama `index.html`. Setelah commit, tunggu GitHub Pages memperbarui situs dan buka ulang menggunakan HTTPS.

Pada layar HP, navigasi LOKA berubah menjadi menu horizontal yang dapat digeser, kartu menyesuaikan lebar layar, dan tabel dapat digeser ke samping bila kolomnya banyak. Tampilan tidak mengunci orientasi layar.
