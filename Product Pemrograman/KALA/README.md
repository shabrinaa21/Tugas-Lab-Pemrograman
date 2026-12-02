# KALA — Plan Content, Catch Every Lead

KALA adalah prototipe web statis (HTML, CSS, dan JavaScript tanpa framework) untuk membantu UMKM merencanakan kalender konten lintas platform sekaligus mengelola prospek (*leads*), analitik, dan notifikasi follow-up dalam satu dashboard interaktif.

- **Masalah:** No. 50 — UMKM kesulitan mengelola kalender konten dan leads
- **Penyimpanan:** Otomatis berjalan dengan `localStorage` browser dan siap disambungkan ke **Supabase**

## Fitur Utama

1. **Halaman Publik / Link-in-Bio (`index.html`)** — Katalog produk populer, promo mingguan aktif, dan form minat pelanggan yang otomatis tercatat sebagai *Lead Baru* di dashboard admin.
2. **Dashboard Ringkasan (`admin.html`)** — KPI operasional, jadwal konten terdekat dengan ubah status cepat, antrean follow-up WhatsApp, dan aktivitas terbaru.
3. **Kalender Konten 3 Mode** — Tampilan **Weekly Content Calendar** (Hari, Platform/Jam, Visual, Format, Caption + salin cepat, Hashtags, Engagement Goal), **Kalender Bulanan**, dan **Papan Status**.
4. **Pipeline Leads & Template Follow-Up WhatsApp** — Pencarian real-time, filter status & kanal, generator 3 template pesan WA siap kirim, dan export CSV.
5. **Analitik & Pusat Notifikasi** — Grafik tren mingguan (Konten vs Leads), kontribusi kanal, funnel konversi, sebaran *engagement goal*, serta notifikasi dengan penanda belum dibaca.

## Struktur File

- `index.html`, `customer.js` — Halaman publik / Link-in-Bio
- `admin.html`, `admin.js` — Dashboard admin interaktif (5 modul)
- `config.js` — Konfigurasi UMKM, integrasi Supabase opsional, dan `localStorage`
- `styles.css` — Styling responsif (sidebar + Weekly Content Calendar)
- `supabase-schema.sql` — Skema PostgreSQL Supabase
- `README.md` — Dokumentasi proyek
