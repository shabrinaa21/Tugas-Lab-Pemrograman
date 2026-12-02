// Konfigurasi ProyekIn — isi dengan URL dan anon key project Supabase milikmu.
// PENTING: Jangan pernah menaruh service_role key di file frontend ini.
// Jika dibiarkan placeholder/kosong, ProyekIn otomatis berjalan dalam Mode Demo Lokal (localStorage)
// sehingga seluruh alur dari daftar proyek sampai pembayaran tetap bisa dicoba langsung.
window.PROYEKIN_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-SUPABASE-ANON-KEY",
  appName: "ProyekIn",
  currency: "IDR",
  platformFeePercent: 5,
  proCertificateFee: 25000,
  featuredListingFee: 50000,
  timezone: "Asia/Jakarta"
};
