(function () {
  "use strict";

  const KALA_CONFIG = {
    UMKM_NAME: "KALA Studio Craft",
    UMKM_TAGLINE: "Handmade. Estetik. Penuh Makna.",
    UMKM_WHATSAPP: "6281234567890",
    STORAGE_KEY: "kala_umkm_data_v3_final",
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

  function getMondayOfWeek(baseDate) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function buildSeedData() {
    const today = new Date();
    const mon = getMondayOfWeek(today);
    return {
      contents: [
        {
          id: "cnt-1",
          title: "Quote Senin & Proses Packing Buket Pastel",
          date: addDaysISO(mon, 0),
          time: "12:00",
          platform: "Instagram",
          format: "Quote Image",
          pillar: "Edukasi",
          caption: "Mulai minggu baru dengan warna pastel yang bikin mood naik. Siap kirim kado estetik tanpa takut layu!",
          hashtags: "#NewWeek #HandmadeSemarang #KadoEstetik",
          goal: "Increase Engagement",
          status: "Tayang",
          thumbColor: "#F59321",
          thumbEmoji: "✨"
        },
        {
          id: "cnt-2",
          title: "Video Produk: Buket Wisuda Kawat Bulu Custom",
          date: addDaysISO(mon, 1),
          time: "15:00",
          platform: "TikTok",
          format: "Product Video",
          pillar: "Promosi",
          caption: "Detail tekstur kelopak tulip & daisy handmade. PO cuma 2-3 hari, gratis kartu ucapan custom!",
          hashtags: "#BuketWisuda #KawatBulu #UMKMSemarang",
          goal: "Drive Sales",
          status: "Terjadwal",
          thumbColor: "#26B581",
          thumbEmoji: "💐"
        },
        {
          id: "cnt-3",
          title: "Behind the Scenes Meja Produksi & Pilihan Warna",
          date: addDaysISO(mon, 2),
          time: "13:00",
          platform: "Instagram",
          format: "Story",
          pillar: "Behind the Scenes",
          caption: "Intip proses merangkai 15 pesanan kado hari ini. Swipe untuk pilih warna favoritmu!",
          hashtags: "#BehindTheScenes #CraftedWithLove",
          goal: "Boost Awareness",
          status: "Terjadwal",
          thumbColor: "#4A6CF7",
          thumbEmoji: "🎨"
        },
        {
          id: "cnt-4",
          title: "Testimoni & UGC Carousel Pelanggan Wisuda",
          date: addDaysISO(mon, 3),
          time: "16:30",
          platform: "Instagram",
          format: "UGC Carousel",
          pillar: "Testimoni",
          caption: "Terima kasih sudah mempercayakan momen wisuda & ulang tahun bareng kami. Cek review manis mereka!",
          hashtags: "#TestimoniAsli #KadoWisudaUndip",
          goal: "Foster Community",
          status: "Produksi",
          thumbColor: "#E05288",
          thumbEmoji: "💌"
        },
        {
          id: "cnt-5",
          title: "Polling Warna Keychain Daisy Edisi Weekend",
          date: addDaysISO(mon, 4),
          time: "14:00",
          platform: "WhatsApp",
          format: "Poll",
          pillar: "Edukasi",
          caption: "Tim Lilac Pastel atau Butter Yellow? Vote di bawah, warna terbanyak dapat promo spesial weekend!",
          hashtags: "#WeekendVibes #KeychainLucu",
          goal: "Enhance Interactivity",
          status: "Produksi",
          thumbColor: "#9B51E0",
          thumbEmoji: "📊"
        },
        {
          id: "cnt-6",
          title: "Lifestyle Unboxing Mini Hampers Kado",
          date: addDaysISO(mon, 5),
          time: "11:00",
          platform: "Shopee",
          format: "Lifestyle",
          pillar: "Promosi",
          caption: "Packaging rapi, aman kirim luar kota, dan siap langsung diberikan ke orang tersayang.",
          hashtags: "#MiniHampers #KadoUlangTahun",
          goal: "Build Brand Lifestyle",
          status: "Ide",
          thumbColor: "#D97706",
          thumbEmoji: "🎁"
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
          followupDate: formatDateISO(today),
          notes: "Tanya estimasi PO 2 hari, mau warna lilac + kartu ucapan."
        },
        {
          id: "ld-2",
          name: "Rafael Bravie",
          phone: "085712349902",
          source: "TikTok",
          contentId: "cnt-2",
          product: "Paket 5 Keychain Daisy",
          value: 75000,
          status: "Baru",
          followupDate: formatDateISO(today),
          notes: "Baru klik link bio TikTok, tanya ongkir area Tembalang."
        },
        {
          id: "ld-3",
          name: "Alya Rahma",
          phone: "082198765403",
          source: "Instagram",
          contentId: "cnt-4",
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
          followupDate: addDaysISO(today, 1),
          notes: "Direkomendasikan teman, butuh penawaran harga grosir."
        },
        {
          id: "ld-6",
          name: "Bima Nugroho",
          phone: "081900223344",
          source: "Shopee",
          contentId: "cnt-6",
          product: "Hampers Wisuda Premium",
          value: 145000,
          status: "Closing",
          followupDate: addDaysISO(today, -2),
          notes: "Order lunas, minta tambahan pita krem."
        }
      ],
      notifications: [
        {
          id: "ntf-1",
          type: "lead",
          title: "Lead baru masuk dari TikTok",
          message: "Rafael Bravie menanyakan Paket 5 Keychain Daisy (Rp75.000). Segera sapa via WA!",
          time: "Hari ini, 10:15",
          read: false
        },
        {
          id: "ntf-2",
          type: "followup",
          title: "Pengingat Follow-Up Hari Ini",
          message: "Nadia Putri (Buket Wisuda Custom Pastel) dijadwalkan follow-up hari ini.",
          time: "Hari ini, 09:00",
          read: false
        },
        {
          id: "ntf-3",
          type: "content",
          title: "Konten Siap Tayang Minggu Ini",
          message: "2 konten berstatus Terjadwal (TikTok & Instagram Story). Pastikan caption sudah siap.",
          time: "Kemarin, 18:30",
          read: false
        },
        {
          id: "ntf-4",
          type: "closing",
          title: "Transaksi Closing Tercatat",
          message: "Alya Rahma resmi closing Mini Gift Box Ulang Tahun senilai Rp65.000.",
          time: "Kemarin, 14:20",
          read: true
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
          if (!Array.isArray(parsed.notifications)) parsed.notifications = buildSeedData().notifications;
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
    getMondayOfWeek,
    buildSeedData,
    isSupabaseEnabled,

    async loadAll() {
      if (!isSupabaseEnabled()) return loadLocal();
      try {
        const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
        const [cRes, lRes] = await Promise.all([
          fetch(`${base}/rest/v1/kala_contents?select=*&order=date.asc`, { headers: supabaseHeaders() }),
          fetch(`${base}/rest/v1/kala_leads?select=*&order=created_at.desc`, { headers: supabaseHeaders() })
        ]);
        if (!cRes.ok || !lRes.ok) throw new Error("Supabase fetch failed");
        const [contents, leads] = await Promise.all([cRes.json(), lRes.json()]);
        const local = loadLocal();
        const normalized = {
          contents: contents.map((c) => ({
            id: c.id,
            title: c.title,
            date: c.date,
            time: c.time || "12:00",
            platform: c.platform || "Instagram",
            format: c.format || "Product Video",
            pillar: c.pillar || "Promosi",
            caption: c.caption || c.notes || "",
            hashtags: c.hashtags || "",
            goal: c.goal || "Increase Engagement",
            status: c.status || "Ide",
            thumbColor: c.thumb_color || "#F59321",
            thumbEmoji: c.thumb_emoji || "✨"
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
          })),
          notifications: local.notifications || []
        };
        saveLocal(normalized);
        return normalized;
      } catch (_err) {
        return loadLocal();
      }
    },

    pushNotification(data, type, title, message) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      data.notifications.unshift({
        id: "ntf-" + Date.now() + "-" + Math.floor(Math.random() * 100),
        type,
        title,
        message,
        time: `Baru saja, ${hh}:${mm}`,
        read: false
      });
      if (data.notifications.length > 30) data.notifications.pop();
    },

    async saveContent(item, currentData, isNew) {
      const idx = currentData.contents.findIndex((c) => c.id === item.id);
      if (idx !== -1) currentData.contents[idx] = item;
      else currentData.contents.push(item);

      if (isNew) {
        this.pushNotification(
          currentData,
          "content",
          `Konten baru dijadwalkan (${item.platform})`,
          `"${item.title}" dijadwalkan tayang ${item.date} pukul ${item.time} WIB.`
        );
      }
      saveLocal(currentData);

      if (isSupabaseEnabled()) {
        try {
          const base = KALA_CONFIG.SUPABASE_URL.replace(/\/$/, "");
          await fetch(`${base}/rest/v1/kala_contents`, {
            method: "POST",
            headers: { ...supabaseHeaders(), Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify({
              id: item.id,
              title: item.title,
              date: item.date,
              time: item.time,
              platform: item.platform,
              format: item.format,
              pillar: item.pillar,
              caption: item.caption,
              hashtags: item.hashtags,
              goal: item.goal,
              status: item.status
            })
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
        } catch (_err) {}
      }
      return currentData;
    },

    async saveLead(item, currentData, isNew) {
      const idx = currentData.leads.findIndex((l) => l.id === item.id);
      if (idx !== -1) currentData.leads[idx] = item;
      else currentData.leads.unshift(item);

      if (isNew) {
        this.pushNotification(
          currentData,
          "lead",
          `Lead baru masuk dari ${item.source}`,
          `${item.name} tertarik dengan ${item.product} (Rp${(Number(item.value) || 0).toLocaleString("id-ID")}).`
        );
      } else if (item.status === "Closing") {
        this.pushNotification(
          currentData,
          "closing",
          `Lead Closing: ${item.name}`,
          `Pesanan ${item.product} senilai Rp${(Number(item.value) || 0).toLocaleString("id-ID")} berhasil closing!`
        );
      }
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
        } catch (_err) {}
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
        } catch (_err) {}
      }
      return currentData;
    },

    saveNotifications(currentData) {
      saveLocal(currentData);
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
