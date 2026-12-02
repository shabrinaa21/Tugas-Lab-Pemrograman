# ProyekIn — Platform Proyek Nyata Mahasiswa & UMKM

Platform yang menghubungkan mahasiswa dengan proyek nyata dari UMKM, komunitas, dan lembaga sosial — mulai dari pencarian proyek, pendaftaran, pelacakan progres, **checkout pembayaran escrow**, hingga **generator studi kasus portofolio**.

## Ringkasan Perbaikan dari Versi Sebelumnya (`index (4).html`)

1. **Penamaan & Struktur Modular**: Mengganti `index (4).html` menjadi `index.html` (siap GitHub Pages) dengan pemisahan `styles.css`, `config.js`, `app.js`, `admin.html`, `admin.js`, dan `supabase-schema.sql`.
2. **Database & Persistensi Penuh**: Sebelumnya klik *"Ambil proyek"* hanya disimpan di `Set` memori JavaScript dan hilang saat refresh. Sekarang terhubung penuh ke **Supabase (PostgreSQL)** dengan fallback otomatis ke **Mode Demo Lokal (`localStorage`)**.
3. **Alur Pendaftaran Mahasiswa & Detail Brief**: Menambahkan modal Detail Brief (deliverables, estimasi jam, honor) serta formulir data mahasiswa (nama, email, WhatsApp, kampus, jurusan, portofolio) yang menghasilkan **Kode Aplikasi unik (`PRY-...`)**.
4. **Publikasi Proyek Mitra (UMKM/Komunitas)**: Menambahkan formulir pengajuan proyek baru oleh klien/mitra dengan opsi paket **Sorotan Proyek Unggulan**.
5. **Workspace & Tahap Pembayaran Lengkap**:
   - Mahasiswa dapat mengirim check-in progres dan tautan hasil kerja.
   - Mendukung **Checkout Pembayaran** untuk **Escrow Honor Proyek (+ Fee Platform 5%)**, **Verifikasi Portofolio Pro**, maupun **Proyek Unggulan**.
   - Pilihan metode pembayaran **QRIS**, **Virtual Account (BCA/Mandiri/BRI/BNI)**, dan **E-Wallet (GoPay/OVO/DANA)** lengkap dengan nomor invoice (`INV-...`), konfirmasi pembayaran, dan **Kuitansi Digital siap cetak**.
6. **Portal Klien & Admin (`admin.html`)**: Mengelola proyek, meninjau hasil mahasiswa, memberi rating & testimoni portofolio, menandai tagihan lunas, mencairkan dana escrow ke mahasiswa, serta ekspor CSV laporan transaksi.
7. **Perbaikan UI/UX & Responsivitas**: Menambahkan tombol Light/Dark theme toggle, menu navigasi mobile (drawer), filter level & kompensasi, serta preview portofolio dinamis.

## Cara Menghubungkan Database Supabase

1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **SQL Editor > New Query**, salin seluruh isi file `supabase-schema.sql`, lalu klik **Run**.
3. Buka **Project Settings > API**, salin **Project URL** dan **anon public key**.
4. Tempelkan ke dalam file `config.js`:
   ```js
   window.PROYEKIN_CONFIG = {
     supabaseUrl: "https://PROJECT-ID-KAMU.supabase.co",
     supabaseAnonKey: "ANON-PUBLIC-KEY-KAMU",
     ...
   };
   ```
5. *(Opsional untuk Portal Admin)* Buat user di **Authentication > Users**, lalu jalankan di SQL Editor:
   ```sql
   insert into public.admin_users(user_id) values ('UUID-USER-ADMIN-KAMU');
   ```

> **Catatan Produksi Pembayaran**: Pada mode MVP ini, RPC `confirm_payment` dapat dipanggil langsung untuk verifikasi instan. Untuk pembayaran uang asli di produksi, hubungkan webhook Midtrans / Xendit melalui Supabase Edge Function untuk memanggil `confirm_payment`.
