# LOKA App — Supabase Authentication

Paket ini menghubungkan Sign Up, Login, sesi pengguna, dan profil LOKA ke Supabase Auth. Desain dan modul dashboard tetap berupa halaman statis GitHub Pages.

## 1. Buat project Supabase

1. Buka https://supabase.com/dashboard dan login.
2. Pilih **New project**.
3. Isi nama project, password database, dan region terdekat (misalnya Singapore).
4. Tunggu project selesai dibuat.

## 2. Ambil URL dan public key

Di Supabase Dashboard, buka **Project Settings → API** (pada tampilan dashboard terbaru bisa berada di **Connect** / **API Keys**).

Salin:
- Project URL
- `anon` / `public` key (atau publishable key jika dashboard menampilkannya)

Jangan gunakan `service_role` atau secret key di halaman web. Key publik memang berada di browser; keamanan data harus ditegakkan dengan Row Level Security (RLS).

Di file `index.html`, cari dua baris berikut dan isi nilai dari project kamu:

```js
const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY';
```

Jangan tambahkan tanda kutip tambahan selain tanda kutip yang sudah ada.

## 3. Buat tabel profil dan RLS

1. Buka **SQL Editor → New query** di Supabase.
2. Salin seluruh isi `supabase/schema.sql`.
3. Klik **Run**.

Script membuat tabel `profiles`, trigger untuk menyimpan nama pengguna saat mendaftar, dan RLS sehingga pengguna hanya dapat membaca/mengubah profil miliknya sendiri.

## 4. Atur URL autentikasi

Di **Authentication → URL Configuration**:

- Site URL: `https://shabrinaa21.github.io/LOKA-App/`
- Tambahkan URL tersebut ke **Redirect URLs**.

Pastikan provider **Email** aktif. Dengan email confirmation aktif, pengguna harus membuka email verifikasi sebelum bisa login. Untuk uji coba tertutup, kamu boleh menonaktifkan konfirmasi email sementara, tetapi aktifkan kembali sebelum dipakai publik.

## 5. Pasang ke GitHub Pages

Unggah/ganti file berikut pada branch `main`:

- `index.html` (ganti file yang lama)
- `supabase/schema.sql` (tambahkan folder `supabase` dan file ini)

Setelah commit, GitHub Pages akan memublikasikan versi baru. Tidak perlu build Node/Vite; halaman ini tetap berupa HTML statis dan memuat Supabase JS dari CDN.

## Yang sudah / belum tersambung

**Sudah dirancang di kode:** Sign Up, validasi password dan konfirmasi, Login, sesi persisten, Logout, pengambilan nama dari tabel profil, dan penanganan email verification.

**Belum tersambung oleh paket ini:** data pesanan, produk, stok, dan keuangan masih menggunakan `localStorage` browser. Autentikasi Supabase tidak otomatis memindahkan data transaksi ke database. Untuk sinkronisasi antarperangkat, perlu tabel transaksi/produk terpisah dengan kebijakan RLS per pengguna.

## Troubleshooting

- `Invalid API key`: periksa Project URL dan public/anon key.
- `Email not confirmed`: buka tautan verifikasi di email; pastikan Redirect URL sudah disetel.
- Profil tidak tampil: jalankan `supabase/schema.sql` di SQL Editor.
- Halaman belum berubah: tunggu deployment Pages selesai lalu lakukan hard refresh (`Ctrl + Shift + R`).
