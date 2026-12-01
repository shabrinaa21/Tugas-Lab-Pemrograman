# KALA — Plan Content, Catch Every Lead

KALA adalah prototipe web statis (HTML, CSS, dan JavaScript tanpa framework) untuk membantu UMKM merencanakan kalender konten lintas platform sekaligus menangkap dan menindaklanjuti prospek (*leads*) dari berbagai kanal dalam satu tempat.

- **Masalah:** No. 50 — UMKM kesulitan mengelola kalender konten dan leads
- **Penyimpanan:** Otomatis berjalan dengan `localStorage` browser dan siap disambungkan ke **Supabase**

## Fitur Utama

1. **Halaman Publik / Link-in-Bio (`index.html`)**
   - Menampilkan katalog produk populer dan promo konten terbaru untuk calon pembeli.
   - Form minat/tanya produk yang otomatis masuk sebagai *Lead Baru* di dashboard admin dan terhubung ke WhatsApp.
2. **Dashboard Ringkasan (`admin.html`)**
   - KPI konten 7 hari ke depan, jumlah leads aktif, antrean follow-up hari ini, dan *closing rate*.
   - Grafik distribusi sumber leads per kanal (Instagram, TikTok, WhatsApp, Shopee Video, Referral).
3. **Kalender Konten & Board Status**
   - Mode kalender bulanan dan mode papan status (*Ide, Produksi, Terjadwal, Tayang*) dengan filter platform.
4. **Pipeline Leads & Template Follow-Up WhatsApp**
   - Pelacakan status prospek (*Baru, Dihubungi, Follow-Up, Closing, Batal*), tautan asal konten, generator pesan WhatsApp siap kirim, dan export CSV.

## Struktur File

- `index.html` — Halaman publik / Link-in-Bio & form minat pelanggan
- `customer.js` — Logika halaman publik dan pengiriman lead baru
- `admin.html` — Dashboard admin UMKM (Ringkasan, Kalender Konten, Leads)
- `admin.js` — Logika kalender konten, pipeline leads, template WA, dan export CSV
- `config.js` — Konfigurasi profil UMKM, koneksi Supabase (opsional), dan fallback `localStorage`
- `styles.css` — Styling responsif bersama untuk halaman publik dan admin
- `supabase-schema.sql` — Skema tabel PostgreSQL & RLS policy untuk Supabase
- `README.md` — Dokumentasi proyek

## Cara Menjalankan

1. **Langsung di Browser / GitHub Pages:** Upload folder `KALA` ke repositori, lalu buka `index.html` (halaman pelanggan) atau `admin.html` (dashboard admin). Tidak perlu setup server.
2. **Opsional — Hubungkan ke Supabase:**
   - Buat proyek gratis di Supabase, lalu jalankan isi `supabase-schema.sql` di **SQL Editor**.
   - Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `config.js`.
