(function () {
  "use strict";

  // Konfigurasi UMKM & Supabase (Opsional)
  // Jika SUPABASE_URL dan SUPABASE_ANON_KEY dikosongkan,
  // KALA otomatis berjalan memakai localStorage browser.
  const KALA_CONFIG = {
    UMKM_NAME: "KALA Studio Craft",
    UMKM_TAGLINE: "Handmade. Estetik. Penuh Makna.",
    UMKM_WHATSAPP: "6281234567890",
    STORAGE_KEY: "kala_umkm_data_v2",
    SUPABASE_URL: "",
    SUPABASE_ANON_KEY: ""
  };

  function formatDateISO(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(baseDate, offset) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset);
    return formatDateISO(d);
  }

  function buildSeedData() {
    const today = new Date();
    return {
      contents: [
        {
          id: "cnt-1",
          title: "Reels Packing Buket Wisuda Pastel",
          date: addDaysISO(today, 0),
          platform: "Instagram",
          format: "Reels / Video Pendek",
          pillar: "Behind the Scenes",
          status: "Terjadwal",
          notes: "Hook: 30 detik bikin kado wisuda anti layu. CTA: Klik link di bio untuk PO."
        },
        {
          id: "cnt-2",
          title: "Katalog Paket Gantungan Kunci Daisy & Tulip",
          date: addDaysISO(today, 1),
          platform: "TikTok",
          format: "Reels / Video Pendek",
          pillar: "Promosi",
          status: "Produksi",
          notes: "Tampilkan 3 warna best-seller mulai Rp15.000. CTA: Isi form di bio atau chat WA."
        },
        {
          id: "cnt-3",
          title: "Testimoni Pelanggan Kado Ulang Tahun Kampus",
          date: addDaysISO(today, -2),
          platform: "Instagram",
          format: "Carousel / Feed",
          pillar: "Testimoni",
          status: "Tayang",
          notes: "Slide 1 foto produk, slide 2 review pelanggan, slide 3 cara pre-order."
        },
        {
          id: "cnt-4",
          title: "Tips Pilih Warna Buket Sesuai Tema Wisuda",
          date: addDaysISO(today, 3),
          platform: "Instagram",
          format: "Carousel / Feed",
          pillar: "Edukasi",
          status: "Ide",
          notes: "Bantu calon pembeli menentukan kombinasi warna pastel sebelum pre-order."
        },
        {
          id: "cnt-5",
          title: "Promo Free Kartu Ucapan Custom Minggu Ini",
          date: addDaysISO(today, 5),
          platform: "WhatsApp",
          format: "Story",
          pillar: "Promosi",
          status: "Terjadwal",
          notes: "Broadcast ringan ke status WA untuk dorong repeat order dan referral."
        },
        {
          id: "cnt-6",
          title: "Unboxing Mini Hampers Handmade",
          date: addDaysISO(today, 7),
          platform: "Shopee",
          format: "Reels / Video Pendek",
          pillar: "Promosi",
          status: "Ide",
          notes: "Fokus detail tekstur rapi dan packaging aman kirim luar kota."
        }
      ],
      leads: [
        {
          id: "ld-1",
          name: "Nadia Putri",
          phone: "081234567801",
          source: "Instagram",
          contentId: "cnt-1",
          product: "Buket Wisuda Custom Pastel",
          value: 85000,
          status: "Follow-Up",
          followupDate: addDaysISO(today, 0),
          notes: "Tanya estimasi PO 2 hari, mau warna lilac + kartu ucapan."
        },
        {
          id: "ld-2",
          name: "Raka Pratama",
          phone: "085712349902",
          source: "TikTok",
          contentId: "cnt-2",
          product: "Paket 5 Keychain Daisy",
          value: 75000,
          status: "Baru",
          followupDate: addDaysISO(today, 0),
          notes: "Baru klik link bio TikTok, tanya ongkir area Semarang."
        },
        {
          id: "ld-3",
          name: "Alya Rahma",
          phone: "082198765403",
          source: "Instagram",
          contentId: "cnt-3",
          product: "Mini Gift Box Ulang Tahun",
          value: 65000,
          status: "Closing",
          followupDate: addDaysISO(today, -1),
          notes: "Sudah transfer DP, kirim hari Kamis via COD kampus."
        },
        {
          id: "ld-4",
          name: "Dimas Saputra",
          phone: "081344556604",
          source: "WhatsApp",
          contentId: "cnt-5",
          product: "Buket Tulip 7 Tangkai",
          value: 110000,
          status: "Dihubungi",
          followupDate: addDaysISO(today, 1),
          notes: "Sudah dikirim katalog harga, menunggu konfirmasi warna."
        },
        {
          id: "ld-5",
          name: "Salsa Maharani",
          phone: "087811223305",
          source: "Referral",
          contentId: "",
          product: "Souvenir Seminar 15 pcs",
          value: 225000,
          status: "Follow-Up",
          followupDate: addDaysISO(today, 2),
          notes: "Direkomendasikan teman, butuh penawaran harga grosir."
        }
      ]
    };
  }

  function isSupabaseEnabled() {
    return Boolean(
      KALA_CONFIG.SUPABASE_URL &&
      KALA_CONFIG.SUPABASE_ANON_KEY &&
      KALA_CONFIG.SUPABASE_URL.startsWith("https://")
    );
  }

  function supabaseHeaders() {
    return {
      apikey: KALA_CONFIG.SUPABASE_ANON_KEY,
      Authorization: "Bearer " + KALA_CONFIG.SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    };
  }

  function loadLocal() {
    try {
      const raw = window.localStorage.getItem(KALA_CONFIG.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.contents) && Array.isArray(parsed.leads)) {
          return parsed;
        }
      }
    } catch (_err) {
      // Fallback ke seed in-memory
    }
    const seed = buildSeedData();
    saveLocal(seed);
    return seed;
  }

  function saveLocal(data) {
    try {
      window.localStorage.setItem(KALA_CONFIG.STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // Abaikan jika storage dibatasi
    }
  }

  const KalaStore = {
    config: KALA_CONFIG,
    formatDateISO,
    addDaysISO,
    buildSeedData,
    isSupabaseEnabled,

    async loadAll() {
      if (!isSupabaseEnabled()) {
        return loadLocal();
      }
      try {
        const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
        const [cRes, lRes] = await Promise.all([
          fetch(`${base}/rest/v1/kala_contents?select=*&order=date.asc`, { headers: supabaseHeaders() }),
          fetch(`${base}/rest/v1/kala_leads?select=*&order=created_at.desc`, { headers: supabaseHeaders() })
        ]);
        if (!cRes.ok || !lRes.ok) throw new Error("Supabase fetch failed");
        const [contents, leads] = await Promise.all([cRes.json(), lRes.json()]);
        const normalized = {
          contents: contents.map((c) => ({
            id: c.id,
            title: c.title,
            date: c.date,
            platform: c.platform,
            format: c.format || "Reels / Video Pendek",
            pillar: c.pillar || "Promosi",
            status: c.status || "Ide",
            notes: c.notes || ""
          })),
          leads: leads.map((l) => ({
            id: l.id,
            name: l.name,
            phone: l.phone,
            source: l.source || "Instagram",
            contentId: l.content_id || "",
            product: l.product,
            value: Number(l.value) || 0,
            status: l.status || "Baru",
            followupDate: l.followup_date || "",
            notes: l.notes || ""
          }))
        };
        saveLocal(normalized);
        return normalized;
      } catch (_err) {
        return loadLocal();
      }
    },

    async saveContent(item, currentData) {
      const idx = currentData.contents.findIndex((c) => c.id === item.id);
      if (idx !== -1) currentData.contents[idx] = item;
      else currentData.contents.push(item);
      saveLocal(currentData);

      if (isSupabaseEnabled()) {
        try {
          const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
          await fetch(`${base}/rest/v1/kala_contents`, {
            method: "POST",
            headers: { ...supabaseHeaders(), Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify(item)
          });
        } catch (_err) {
          // Tetap tersimpan di localStorage
        }
      }
      return currentData;
    },

    async deleteContent(id, currentData) {
      currentData.contents = currentData.contents.filter((c) => c.id !== id);
      saveLocal(currentData);

      if (isSupabaseEnabled()) {
        try {
          const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
          await fetch(`${base}/rest/v1/kala_contents?id=eq.${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: supabaseHeaders()
          });
        } catch (_err) {
          // Tetap tersimpan di localStorage
        }
      }
      return currentData;
    },

    async saveLead(item, currentData) {
      const idx = currentData.leads.findIndex((l) => l.id === item.id);
      if (idx !== -1) currentData.leads[idx] = item;
      else currentData.leads.unshift(item);
      saveLocal(currentData);

      if (isSupabaseEnabled()) {
        try {
          const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
          await fetch(`${base}/rest/v1/kala_leads`, {
            method: "POST",
            headers: { ...supabaseHeaders(), Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify({
              id: item.id,
              name: item.name,
              phone: item.phone,
              source: item.source,
              content_id: item.contentId || null,
              product: item.product,
              value: item.value,
              status: item.status,
              followup_date: item.followupDate || null,
              notes: item.notes
            })
          });
        } catch (_err) {
          // Tetap tersimpan di localStorage
        }
      }
      return currentData;
    },

    async deleteLead(id, currentData) {
      currentData.leads = currentData.leads.filter((l) => l.id !== id);
      saveLocal(currentData);

      if (isSupabaseEnabled()) {
        try {
          const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
          await fetch(`${base}/rest/v1/kala_leads?id=eq.${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: supabaseHeaders()
          });
        } catch (_err) {
          // Tetap tersimpan di localStorage
        }
      }
      return currentData;
    },

    resetDemo() {
      const seed = buildSeedData();
      saveLocal(seed);
      return seed;
    }
  };

  window.KalaConfig = KALA_CONFIG;
  window.KalaStore = KalaStore;
})();
