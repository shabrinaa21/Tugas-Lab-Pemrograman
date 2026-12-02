(() => {
  "use strict";

  const CFG = window.PROYEKIN_CONFIG || {};
  const hasSupabase =
    Boolean(CFG.supabaseUrl) &&
    !CFG.supabaseUrl.includes("YOUR-PROJECT") &&
    Boolean(CFG.supabaseAnonKey) &&
    !CFG.supabaseAnonKey.includes("YOUR-SUPABASE") &&
    Boolean(window.supabase);

  const sb = hasSupabase ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
  const STORAGE_KEY = "proyekin_db_v1";
  const MY_CODES_KEY = "proyekin_my_codes_v1";
  const THEME_KEY = "proyekin_theme_v1";

  const CAT_STYLE = {
    Web: { bg: "#d6f54a", icon: "💻" },
    Data: { bg: "#69cdfc", icon: "📊" },
    Desain: { bg: "#ffa3d7", icon: "🎨" },
    Konten: { bg: "#ffb199", icon: "📱" }
  };

  const STATUS_LABEL = {
    submitted: "Diajukan",
    in_progress: "Dikerjakan",
    review: "Direview Klien",
    payment_pending: "Menunggu Pembayaran",
    paid: "Lunas & Selesai",
    cancelled: "Dibatalkan"
  };

  const PAY_STATUS_LABEL = {
    unpaid: "Belum Dibayar",
    pending: "Menunggu Pembayaran",
    paid: "Lunas (Escrow)",
    released: "Dana Cair ke Mahasiswa",
    failed: "Gagal",
    refunded: "Dikembalikan"
  };

  const CHANNEL_OPTIONS = {
    qris: ["QRIS All-Payment"],
    virtual_account: ["BCA Virtual Account", "Mandiri Virtual Account", "BRI Virtual Account", "BNI Virtual Account"],
    ewallet: ["GoPay", "OVO", "DANA"]
  };

  const DEFAULT_PROJECTS = [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "katalog-warung-kopi",
      emoji: "☕",
      title: "Katalog online untuk warung kopi",
      category: "Web",
      partner_type: "UMKM",
      partner_name: "Kopi Pak Dedi",
      partner_contact: "081234560101",
      location: "Semarang",
      estimated_hours: 12,
      level: "Pemula",
      compensation_type: "paid",
      budget_amount: 350000,
      slots_total: 3,
      slots_filled: 1,
      description: "Buat katalog menu satu halaman yang cepat dibuka di HP lengkap dengan keranjang ringan dan tombol pesan langsung lewat WhatsApp.",
      portfolio_output: "Situs statis responsif dan studi kasus peningkatan pesanan WhatsApp",
      deliverables: ["Halaman menu responsif mobile-first", "Integrasi tombol order WhatsApp otomatis", "Dokumentasi panduan update harga"],
      skills: ["HTML", "CSS", "Figma"],
      is_featured: true,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "dashboard-bank-sampah",
      emoji: "♻️",
      title: "Dashboard donasi & setoran bank sampah",
      category: "Data",
      partner_type: "Komunitas",
      partner_name: "Bank Sampah Lestari",
      partner_contact: "081234560102",
      location: "Remote",
      estimated_hours: 20,
      level: "Menengah",
      compensation_type: "paid",
      budget_amount: 500000,
      slots_total: 3,
      slots_filled: 2,
      description: "Rapikan catatan setoran warga dari spreadsheet menjadi rekap bulanan dan grafik kontribusi lingkungan yang mudah dibaca pengurus.",
      portfolio_output: "Dashboard interaktif dan laporan dampak pengurangan sampah",
      deliverables: ["Pembersihan data 6 bulan terakhir", "Grafik tren setoran per kategori", "Ringkasan insight bulanan"],
      skills: ["Excel", "Python", "Chart"],
      is_featured: false,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "rebranding-toko-batik",
      emoji: "🧵",
      title: "Rebranding logo & kemasan toko batik",
      category: "Desain",
      partner_type: "UMKM",
      partner_name: "Batik Sekar Arum",
      partner_contact: "081234560103",
      location: "Remote",
      estimated_hours: 16,
      level: "Pemula",
      compensation_type: "paid",
      budget_amount: 400000,
      slots_total: 2,
      slots_filled: 0,
      description: "Perbarui logo, palet warna, label hangtag, dan template kemasan box agar toko batik keluarga tampil modern di marketplace.",
      portfolio_output: "Panduan merek 4 halaman dan mockup kemasan siap cetak",
      deliverables: ["3 opsi konsep logo", "Brand guideline ringkas (warna & tipografi)", "Mockup kemasan & stiker segel"],
      skills: ["Illustrator", "Figma"],
      is_featured: true,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "konten-ig-panti-asuhan",
      emoji: "🏠",
      title: "Konten Instagram panti asuhan",
      category: "Konten",
      partner_type: "Lembaga sosial",
      partner_name: "Panti Asuhan Harapan",
      partner_contact: "081234560104",
      location: "Remote",
      estimated_hours: 14,
      level: "Pemula",
      compensation_type: "social",
      budget_amount: 0,
      slots_total: 2,
      slots_filled: 1,
      description: "Susun kalender konten 1 bulan dan 12 desain unggahan carousel untuk kampanye transparansi program belajar & galang donasi.",
      portfolio_output: "Kalender konten 30 hari dan laporan peningkatan jangkauan",
      deliverables: ["Kalender konten 1 bulan", "12 template feed/carousel Canva", "Copywriting caption ramah donatur"],
      skills: ["Canva", "Copywriting"],
      is_featured: false,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "sistem-antrean-klinik-desa",
      emoji: "🏥",
      title: "Sistem antrean digital klinik desa",
      category: "Web",
      partner_type: "Lembaga sosial",
      partner_name: "Klinik Sehat Mandiri",
      partner_contact: "081234560105",
      location: "Jawa Tengah",
      estimated_hours: 30,
      level: "Lanjut",
      compensation_type: "paid",
      budget_amount: 850000,
      slots_total: 3,
      slots_filled: 1,
      description: "Bangun formulir pendaftaran pasien harian dan tampilan layar nomor antrean real-time agar ruang tunggu tidak menumpuk.",
      portfolio_output: "Aplikasi web antrean dan dokumentasi teknis arsitektur",
      deliverables: ["Form pendaftaran & nomor antrean otomatis", "Panel petugas panggil antrean", "Panduan deployment & backup data"],
      skills: ["JavaScript", "Supabase"],
      is_featured: true,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "analisis-penjualan-tb",
      emoji: "🧱",
      title: "Analisis penjualan & stok toko bangunan",
      category: "Data",
      partner_type: "UMKM",
      partner_name: "TB Maju Jaya",
      partner_contact: "081234560106",
      location: "Semarang",
      estimated_hours: 18,
      level: "Menengah",
      compensation_type: "paid",
      budget_amount: 450000,
      slots_total: 2,
      slots_filled: 0,
      description: "Identifikasi produk paling laku, margin tertinggi, dan pola musim ramai dari data nota 1 tahun terakhir untuk cegah kehabisan stok.",
      portfolio_output: "Notebook analisis dan rekomendasi reorder stok otomatis",
      deliverables: ["Klasifikasi produk ABC/pareto", "Analisis musim puncak penjualan", "Daftar ambang batas reorder"],
      skills: ["SQL", "Python"],
      is_featured: false,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111107",
      slug: "video-profil-koperasi",
      emoji: "🌾",
      title: "Video profil & naskah koperasi petani",
      category: "Konten",
      partner_type: "Komunitas",
      partner_name: "Koperasi Tani Makmur",
      partner_contact: "081234560107",
      location: "Temanggung",
      estimated_hours: 22,
      level: "Menengah",
      compensation_type: "paid",
      budget_amount: 600000,
      slots_total: 2,
      slots_filled: 1,
      description: "Susun naskah dan edit video profil berdurasi 2 menit tentang proses panen kopi hingga pengemasan untuk presentasi mitra ritel.",
      portfolio_output: "Video profil 1080p dan naskah storytelling produk",
      deliverables: ["Naskah & storyboard 2 menit", "Video final + subtitle Indonesia", "Potongan vertical 30 detik untuk Reels"],
      skills: ["Video", "Editing"],
      is_featured: false,
      is_active: true
    },
    {
      id: "11111111-1111-4111-8111-111111111108",
      slug: "ui-jadwal-ronda-digital",
      emoji: "🛡️",
      title: "UI aplikasi jadwal ronda & iuran RW",
      category: "Desain",
      partner_type: "Komunitas",
      partner_name: "Karang Taruna RW 04",
      partner_contact: "081234560108",
      location: "Remote",
      estimated_hours: 15,
      level: "Menengah",
      compensation_type: "social",
      budget_amount: 0,
      slots_total: 2,
      slots_filled: 1,
      description: "Rancang alur dan layar aplikasi jadwal ronda warga serta pencatatan iuran keamanan untuk memudahkan koordinasi RT/RW.",
      portfolio_output: "Prototipe interaktif Figma dan laporan hasil uji pengguna",
      deliverables: ["User flow & wireframe", "UI high-fidelity 10 layar", "Ringkasan usability test 5 warga"],
      skills: ["Figma", "UX"],
      is_featured: false,
      is_active: true
    }
  ];

  const DEFAULT_APPLICATIONS = [
    {
      id: "22222222-2222-4222-8222-222222222201",
      application_code: "PRY-DEMO26",
      project_id: "11111111-1111-4111-8111-111111111101",
      student_name: "Salsa Rahmawati",
      student_email: "salsa@mahasiswa.ac.id",
      student_phone: "081298765432",
      university: "Universitas Diponegoro",
      major: "Informatika",
      semester: 5,
      portfolio_url: "https://github.com/salsa-dev",
      motivation: "Berpengalaman membangun katalog UMKM mobile-first.",
      status: "payment_pending",
      progress_note: "Menu responsif dan tombol checkout WhatsApp telah selesai diuji bersama Pak Dedi.",
      submission_url: "https://github.com/salsa-dev/kopi-pak-dedi",
      case_study_summary: "Mengubah pemesanan manual chat menjadi katalog web dengan peningkatan order WhatsApp +38%.",
      client_rating: 5,
      client_testimonial: "Sekarang pelanggan tinggal klik menu, tidak perlu tanya satu-satu.",
      payment_status: "pending",
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const state = {
    projects: [],
    applications: [],
    cat: "Semua",
    q: "",
    level: "Semua",
    comp: "Semua",
    selectedMethod: "qris",
    selectedChannel: "QRIS All-Payment",
    payContext: null,
    activeInvoice: null,
    folioItems: []
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const rp = (n) => "Rp" + Number(n || 0).toLocaleString("id-ID");

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), 3000);
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function randomHex(len = 6) {
    const chars = "ABCDEF0123456789";
    let out = "";
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  /* Local Storage Helpers */
  function readLocalDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.projects)) return parsed;
      }
    } catch (_) {
      // Fallback to defaults
    }
    const seed = {
      projects: structuredClone(DEFAULT_PROJECTS),
      applications: structuredClone(DEFAULT_APPLICATIONS),
      payments: []
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function writeLocalDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function getMyCodes() {
    try {
      const raw = JSON.parse(localStorage.getItem(MY_CODES_KEY) || "null");
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (_) {
      // Ignore parse error
    }
    return sb ? [] : ["PRY-DEMO26"];
  }

  function saveMyCode(code) {
    if (!code) return;
    const list = getMyCodes().filter((x) => x.toUpperCase() !== code.toUpperCase());
    list.unshift(code.toUpperCase());
    localStorage.setItem(MY_CODES_KEY, JSON.stringify(list.slice(0, 20)));
  }

  /* Theme & Navigation */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    updateThemeIcon();
    $("#themeToggle").onclick = () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      updateThemeIcon();
    };
  }

  function updateThemeIcon() {
    const theme = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = theme === "dark" || (!theme && prefersDark);
    $("#themeToggle").textContent = isDark ? "☀️" : "🌙";
  }

  function initMobileMenu() {
    const btn = $("#mobileMenuBtn");
    const drawer = $("#mobileDrawer");
    btn.onclick = () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    };
    drawer.querySelectorAll("a").forEach((a) => {
      a.onclick = () => {
        drawer.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      };
    });
  }

  /* Modal System */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    const anyOpen = $$(".modal-backdrop").some((m) => !m.hidden);
    if (!anyOpen) document.body.style.overflow = "";
  }

  function initModals() {
    $$("[data-close-modal]").forEach((btn) => {
      btn.onclick = () => closeModal(btn.dataset.closeModal);
    });
    $$(".modal-backdrop").forEach((backdrop) => {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      };
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal-backdrop").forEach((m) => {
          if (!m.hidden) closeModal(m.id);
        });
      }
    });
  }

  /* Data Loading */
  async function loadProjects() {
    const pill = $("#dbStatusPill");
    const statusText = $("#dbStatusText");

    if (sb) {
      pill.classList.add("live");
      statusText.textContent = "Supabase Live";
      const { data, error } = await sb
        .from("projects")
        .select("*")
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        state.projects = data;
      } else {
        console.error("Gagal memuat proyek Supabase:", error);
        toast("Gagal memuat Supabase, beralih ke data contoh lokal.");
        state.projects = readLocalDB().projects;
      }
    } else {
      pill.classList.remove("live");
      statusText.textContent = "Mode Demo Lokal";
      state.projects = readLocalDB().projects.filter((p) => p.is_active !== false);
    }

    renderProjects();
    await loadStats();
    buildPortfolioSamples();
  }

  async function loadStats() {
    if (sb) {
      const { data, error } = await sb.rpc("get_platform_stats");
      if (!error && data) {
        $("#statProjects").textContent = data.active_projects ?? state.projects.length;
        $("#statPartners").textContent = data.total_partners ?? state.projects.length;
        $("#statApps").textContent = data.total_applications ?? 0;
        $("#statPaid").textContent = data.paid_transactions ?? 0;
        return;
      }
    }
    const db = readLocalDB();
    const partners = new Set(db.projects.filter((p) => p.is_active !== false).map((p) => p.partner_name));
    $("#statProjects").textContent = db.projects.filter((p) => p.is_active !== false).length;
    $("#statPartners").textContent = partners.size;
    $("#statApps").textContent = db.applications.filter((a) => a.status !== "cancelled").length;
    $("#statPaid").textContent = db.payments.filter((p) => p.status === "paid" || p.status === "released").length;
  }

  /* Render Category Chips & Project Grid */
  function initFilters() {
    const cats = ["Semua", ...Object.keys(CAT_STYLE)];
    const chipsEl = $("#chips");
    chipsEl.innerHTML = "";
    cats.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = (CAT_STYLE[c] ? CAT_STYLE[c].icon + " " : "✨ ") + c;
      b.setAttribute("aria-pressed", String(c === "Semua"));
      b.onclick = () => {
        state.cat = c;
        [...chipsEl.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        renderProjects();
      };
      chipsEl.appendChild(b);
    });

    $("#q").oninput = (e) => {
      state.q = e.target.value.trim().toLowerCase();
      renderProjects();
    };
    $("#levelFilter").onchange = (e) => {
      state.level = e.target.value;
      renderProjects();
    };
    $("#compFilter").onchange = (e) => {
      state.comp = e.target.value;
      renderProjects();
    };
  }

  function renderProjects() {
    const list = state.projects.filter((p) => {
      if (state.cat !== "Semua" && p.category !== state.cat) return false;
      if (state.level !== "Semua" && p.level !== state.level) return false;
      if (state.comp !== "Semua" && p.compensation_type !== state.comp) return false;
      if (state.q) {
        const hay = [p.title, p.description, p.partner_name, ...(p.skills || [])].join(" ").toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });

    const grid = $("#grid");
    if (!list.length) {
      grid.innerHTML = `<div class="empty">Belum ada proyek yang cocok dengan filter ini. Coba kata kunci lain atau ubah filter ke <b>Semua</b>.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const catTheme = CAT_STYLE[p.category] || { bg: "#d6f54a", icon: "🚀" };
        const full = p.slots_filled >= p.slots_total;
        const payText =
          p.compensation_type === "paid" && Number(p.budget_amount) > 0
            ? `💰 Honor ${rp(p.budget_amount)}`
            : `🤝 Proyek Sosial · Sertifikat`;
        const dots = Array.from({ length: p.slots_total }, (_, i) => `<i class="${i < p.slots_filled ? "on" : ""}"></i>`).join("");
        return `
          <article class="card">
            <div class="band" style="background:${catTheme.bg}">
              <span class="em">${esc(p.emoji || catTheme.icon)}</span>
              <div class="band-badges">
                ${p.is_featured ? '<span class="badge featured">★ Unggulan</span>' : ""}
                <span class="badge">${esc(p.partner_type)}</span>
              </div>
            </div>
            <div class="body">
              <div class="partner-line">${esc(p.partner_name)} · ${esc(p.category)}</div>
              <h3>${esc(p.title)}</h3>
              <div class="meta">
                <span>📍 ${esc(p.location)}</span>
                <span>⏱ ${Number(p.estimated_hours)} jam</span>
                <span>🎯 ${esc(p.level)}</span>
              </div>
              <div class="pay-pill ${p.compensation_type === "paid" ? "paid" : "social"}">${payText}</div>
              <p>${esc(p.description)}</p>
              <div class="out"><b>Portofolio:</b> ${esc(p.portfolio_output)}</div>
              <div class="tags">${(p.skills || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div>
              <div class="foot">
                <span class="slots">${dots}${p.slots_filled} dari ${p.slots_total} slot</span>
                <div class="card-actions">
                  <button class="btn sm line-dark" type="button" data-detail="${esc(p.id)}">Detail Brief</button>
                  <button class="btn sm violet" type="button" data-apply="${esc(p.id)}" ${full ? "disabled" : ""}>
                    ${full ? "Slot Penuh" : "Ambil Proyek"}
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-detail], [data-apply]").forEach((btn) => {
      btn.onclick = () => openProjectModal(btn.dataset.detail || btn.dataset.apply);
    });
  }

  /* Project Detail & Apply Flow */
  function openProjectModal(projectId) {
    const p = state.projects.find((x) => x.id === projectId);
    if (!p) return;

    $("#pmCategory").textContent = `${p.category} · ${p.partner_type}`;
    $("#pmTitle").textContent = `${p.emoji || "🚀"} ${p.title}`;
    $("#pmPartner").textContent = `Mitra: ${p.partner_name} · Lokasi: ${p.location}`;
    $("#pmMeta").innerHTML = `
      <span>⏱ ${p.estimated_hours} jam</span>
      <span>📊 Level ${esc(p.level)}</span>
      <span>${p.budget_amount > 0 ? "💰 Honor " + rp(p.budget_amount) : "🤝 Proyek Sosial (Rp0)"}</span>
      <span>👥 ${p.slots_filled}/${p.slots_total} slot terisi</span>
    `;
    $("#pmDesc").textContent = p.description;
    $("#pmOutput").innerHTML = `🎯 <b>Hasil akhir portofolio:</b> ${esc(p.portfolio_output)}`;
    const deliverables = p.deliverables && p.deliverables.length ? p.deliverables : [p.portfolio_output];
    $("#pmDeliverables").innerHTML = deliverables.map((d) => `<li>${esc(d)}</li>`).join("");

    $("#applyProjectId").value = p.id;
    const submitBtn = $("#applySubmitBtn");
    const full = p.slots_filled >= p.slots_total;
    submitBtn.disabled = full;
    submitBtn.textContent = full ? "Slot Proyek Sudah Penuh" : "Konfirmasi Ambil Proyek →";

    openModal("projectModal");
  }

  function initApplyForm() {
    $("#applyForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const projectId = fd.get("project_id");
      const btn = $("#applySubmitBtn");
      btn.disabled = true;
      btn.textContent = "Menyimpan aplikasi...";

      const payload = {
        p_project_id: projectId,
        p_student_name: String(fd.get("student_name") || "").trim(),
        p_student_email: String(fd.get("student_email") || "").trim().toLowerCase(),
        p_student_phone: String(fd.get("student_phone") || "").trim(),
        p_university: String(fd.get("university") || "").trim(),
        p_major: String(fd.get("major") || "").trim(),
        p_semester: Number(fd.get("semester") || 5),
        p_portfolio_url: String(fd.get("portfolio_url") || "").trim(),
        p_motivation: String(fd.get("motivation") || "").trim()
      };

      try {
        let created;
        if (sb) {
          const { data, error } = await sb.rpc("apply_to_project", payload);
          if (error) throw error;
          created = data;
        } else {
          const db = readLocalDB();
          const proj = db.projects.find((p) => p.id === projectId);
          if (!proj) throw new Error("Proyek tidak ditemukan.");
          if (proj.slots_filled >= proj.slots_total) throw new Error("Slot proyek sudah penuh.");
          const duplicate = db.applications.some(
            (a) => a.project_id === projectId && a.student_email.toLowerCase() === payload.p_student_email && a.status !== "cancelled"
          );
          if (duplicate) throw new Error("Email ini sudah terdaftar pada proyek tersebut.");

          const code = "PRY-" + randomHex(6);
          created = {
            id: uuid(),
            application_code: code,
            project_id: proj.id,
            student_name: payload.p_student_name,
            student_email: payload.p_student_email,
            student_phone: payload.p_student_phone,
            university: payload.p_university,
            major: payload.p_major,
            semester: payload.p_semester,
            portfolio_url: payload.p_portfolio_url,
            motivation: payload.p_motivation,
            status: "in_progress",
            progress_note: "",
            submission_url: "",
            case_study_summary: "",
            client_rating: null,
            client_testimonial: "",
            payment_status: "unpaid",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          db.applications.unshift(created);
          proj.slots_filled += 1;
          writeLocalDB(db);
        }

        saveMyCode(created.application_code);
        e.target.reset();
        closeModal("projectModal");
        toast(`Proyek berhasil diambil! Kode kamu: ${created.application_code}`);
        await loadProjects();
        $("#lookupInput").value = created.application_code;
        await runLookup(created.application_code);
        document.getElementById("lacak").scrollIntoView({ behavior: "smooth" });
      } catch (err) {
        toast(err.message || "Gagal mengambil proyek.");
      } finally {
        btn.disabled = false;
        btn.textContent = "Konfirmasi Ambil Proyek →";
      }
    };
  }

  /* Workspace & Lookup */
  function enrichLocalApplication(app, db) {
    const proj = db.projects.find((p) => p.id === app.project_id) || {};
    const latestPay = db.payments
      .filter((pay) => pay.application_id === app.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0] || null;

    return {
      ...app,
      project_title: proj.title || "Proyek",
      project_emoji: proj.emoji || "🚀",
      project_category: proj.category || "Web",
      partner_name: proj.partner_name || "Mitra UMKM",
      partner_type: proj.partner_type || "UMKM",
      compensation_type: proj.compensation_type || "paid",
      budget_amount: proj.budget_amount || 0,
      portfolio_output: proj.portfolio_output || "",
      latest_payment: latestPay
    };
  }

  async function runLookup(queryText) {
    const q = (queryText || "").trim();
    if (!q) {
      await loadMyWorkspaceApps();
      return;
    }

    if (sb) {
      const { data, error } = await sb.rpc("lookup_application", { p_query: q });
      if (error) {
        toast(error.message || "Gagal melacak proyek.");
        return;
      }
      state.applications = Array.isArray(data) ? data : [];
    } else {
      const db = readLocalDB();
      const needle = q.toLowerCase();
      state.applications = db.applications
        .filter(
          (a) =>
            a.application_code.toLowerCase() === needle ||
            a.student_email.toLowerCase() === needle
        )
        .map((a) => enrichLocalApplication(a, db));
    }

    renderWorkspace();
  }

  async function loadMyWorkspaceApps() {
    const codes = getMyCodes();
    if (!codes.length) {
      state.applications = [];
      renderWorkspace();
      return;
    }

    if (sb) {
      const results = await Promise.all(
        codes.slice(0, 6).map((c) => sb.rpc("lookup_application", { p_query: c }).then((r) => r.data || []))
      );
      const merged = results.flat();
      const seen = new Set();
      state.applications = merged.filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    } else {
      const db = readLocalDB();
      const set = new Set(codes.map((c) => c.toUpperCase()));
      state.applications = db.applications
        .filter((a) => set.has(a.application_code.toUpperCase()))
        .map((a) => enrichLocalApplication(a, db));
    }
    renderWorkspace();
  }

  function renderWorkspace() {
    const wrap = $("#workspaceList");
    if (!state.applications.length) {
      wrap.innerHTML = `
        <div class="empty">
          Belum ada proyek di workspace ini. Ambil proyek dari Papan Proyek atau masukkan kode aplikasi <code>PRY-...</code> di atas.
        </div>
      `;
      return;
    }

    wrap.innerHTML = state.applications
      .map((app) => {
        const isPaid = app.payment_status === "paid" || app.payment_status === "released" || app.status === "paid";
        const stageIdx = isPaid ? 4 : app.status === "payment_pending" || app.status === "review" ? 3 : app.status === "in_progress" ? 2 : 1;
        const pay = app.latest_payment;
        const hasBudget = Number(app.budget_amount) > 0;

        return `
          <article class="app-card">
            <div class="app-head">
              <div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px">
                  <span class="app-code">${esc(app.application_code)}</span>
                  <span class="status-chip ${esc(app.status)}">${esc(STATUS_LABEL[app.status] || app.status)}</span>
                  <span class="status-chip ${esc(app.payment_status)}">${esc(PAY_STATUS_LABEL[app.payment_status] || app.payment_status)}</span>
                </div>
                <h3 style="font-size:1.25rem">${esc(app.project_emoji || "🚀")} ${esc(app.project_title)}</h3>
                <small style="color:var(--muted)">
                  Mahasiswa: <b>${esc(app.student_name)}</b> (${esc(app.university)}) · Mitra: <b>${esc(app.partner_name)}</b> ·
                  ${hasBudget ? "Honor: <b>" + rp(app.budget_amount) + "</b>" : "Proyek Sosial"}
                </small>
              </div>
              ${
                pay
                  ? `<div style="text-align:right">
                       <small style="color:var(--muted);display:block">Invoice Terakhir</small>
                       <span class="app-code">${esc(pay.invoice_code)}</span>
                       <div style="font-weight:700;margin-top:4px">${rp(pay.total_amount)} (${esc(pay.payment_channel)})</div>
                     </div>`
                  : ""
              }
            </div>

            <div class="timeline" aria-label="Tahapan pengerjaan">
              <div class="tl-step ${stageIdx >= 1 ? "done" : ""}">1. Diambil</div>
              <div class="tl-step ${stageIdx > 2 ? "done" : stageIdx === 2 ? "active" : ""}">2. Dikerjakan</div>
              <div class="tl-step ${stageIdx > 3 ? "done" : stageIdx === 3 ? "active" : ""}">3. Review &amp; Tagihan</div>
              <div class="tl-step ${stageIdx === 4 ? "done" : ""}">4. Lunas &amp; Portofolio</div>
            </div>

            ${
              app.progress_note || app.submission_url
                ? `<div style="font-size:.9rem;color:var(--muted);display:grid;gap:4px">
                     ${app.progress_note ? `<div><b>Progres:</b> ${esc(app.progress_note)}</div>` : ""}
                     ${
                       app.submission_url
                         ? `<div><b>Tautan hasil:</b> <a href="${esc(app.submission_url)}" target="_blank" rel="noopener noreferrer">${esc(app.submission_url)}</a></div>`
                         : ""
                     }
                   </div>`
                : ""
            }

            <div class="app-actions">
              <small style="color:var(--muted)">
                ${
                  isPaid
                    ? "✓ Transaksi lunas. Studi kasus portofolio siap digunakan."
                    : "Kirim progres/hasil lalu lanjutkan ke Checkout Pembayaran."
                }
              </small>
              <div class="app-actions-btns">
                <button class="btn sm line-dark" type="button" data-work="${esc(app.application_code)}">
                  ${app.submission_url ? "Perbarui Hasil" : "Update Progres / Submit Hasil"}
                </button>
                ${
                  isPaid && pay
                    ? `<button class="btn sm emerald" type="button" data-receipt="${esc(app.application_code)}">Lihat Kuitansi Lunas</button>`
                    : `<button class="btn sm violet" type="button" data-pay="${esc(app.application_code)}">
                         ${hasBudget ? "💳 Bayar Honor Escrow" : "💳 Verifikasi Portofolio Pro"}
                       </button>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-work]").forEach((btn) => {
      btn.onclick = () => openWorkModal(btn.dataset.work);
    });
    wrap.querySelectorAll("[data-pay]").forEach((btn) => {
      btn.onclick = () => {
        const app = state.applications.find((a) => a.application_code === btn.dataset.pay);
        if (app) openPaymentForApplication(app);
      };
    });
    wrap.querySelectorAll("[data-receipt]").forEach((btn) => {
      btn.onclick = () => {
        const app = state.applications.find((a) => a.application_code === btn.dataset.receipt);
        if (app && app.latest_payment) openReceiptModal(app.latest_payment, app.project_title, app.application_code);
      };
    });
  }

  /* Submit Work Flow */
  function openWorkModal(appCode) {
    const app = state.applications.find((a) => a.application_code === appCode);
    if (!app) return;
    $("#wmCode").textContent = app.application_code;
    $("#wmTitle").textContent = app.project_title;
    $("#wmAppCode").value = app.application_code;
    $("#wmStudentEmail").value = app.student_email;
    $("#wmProgress").value = app.progress_note || "";
    $("#wmUrl").value = app.submission_url || "";
    $("#wmCaseStudy").value = app.case_study_summary || "";
    $("#wmReadyCheck").checked = true;
    openModal("workModal");
  }

  function initWorkForm() {
    $("#workSubmitForm").onsubmit = async (e) => {
      e.preventDefault();
      const appCode = $("#wmAppCode").value;
      const email = $("#wmStudentEmail").value;
      const progressNote = $("#wmProgress").value.trim();
      const submissionUrl = $("#wmUrl").value.trim();
      const caseStudy = $("#wmCaseStudy").value.trim();
      const ready = $("#wmReadyCheck").checked;

      if (ready && submissionUrl.length < 6) {
        toast("Masukkan tautan hasil kerja agar bisa masuk ke tahap pembayaran.");
        return;
      }

      const btn = $("#wmSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Menyimpan...";

      try {
        if (sb) {
          const { error } = await sb.rpc("submit_project_work", {
            p_application_code: appCode,
            p_student_email: email,
            p_progress_note: progressNote,
            p_submission_url: submissionUrl,
            p_case_study_summary: caseStudy,
            p_mark_ready_for_review: ready
          });
          if (error) throw error;
        } else {
          const db = readLocalDB();
          const idx = db.applications.findIndex(
            (a) => a.application_code.toUpperCase() === appCode.toUpperCase()
          );
          if (idx === -1) throw new Error("Aplikasi tidak ditemukan.");
          const cur = db.applications[idx];
          cur.progress_note = progressNote || cur.progress_note;
          cur.submission_url = submissionUrl || cur.submission_url;
          cur.case_study_summary = caseStudy || cur.case_study_summary;
          if (cur.status !== "paid") {
            cur.status = ready ? "payment_pending" : "in_progress";
          }
          if (ready && cur.payment_status === "unpaid") {
            cur.payment_status = "pending";
          }
          cur.updated_at = new Date().toISOString();
          writeLocalDB(db);
        }

        closeModal("workModal");
        toast(ready ? "Hasil kerja disimpan! Lanjut ke tahap pembayaran." : "Progres check-in tersimpan.");
        await runLookup(appCode);
        buildPortfolioSamples();
      } catch (err) {
        toast(err.message || "Gagal menyimpan progres.");
      } finally {
        btn.disabled = false;
        btn.textContent = "Simpan & Lanjutkan →";
      }
    };
  }

  /* Client Publish Project Flow */
  function initClientProjectForm() {
    $("#clientProjectForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const btn = $("#submitClientProjectBtn");
      btn.disabled = true;
      btn.textContent = "Mempublikasikan...";

      const skills = String(fd.get("skills") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const budget = Math.max(0, Number(fd.get("budget_amount") || 0));
      const payFeatured = Boolean(fd.get("pay_featured_now"));

      const payload = {
        p_title: String(fd.get("title") || "").trim(),
        p_category: String(fd.get("category") || "Web"),
        p_partner_type: String(fd.get("partner_type") || "UMKM"),
        p_partner_name: String(fd.get("partner_name") || "").trim(),
        p_partner_contact: String(fd.get("partner_contact") || "").trim(),
        p_location: String(fd.get("location") || "Remote").trim(),
        p_estimated_hours: Number(fd.get("estimated_hours") || 12),
        p_level: String(fd.get("level") || "Pemula"),
        p_budget_amount: budget,
        p_slots_total: Number(fd.get("slots_total") || 2),
        p_description: String(fd.get("description") || "").trim(),
        p_portfolio_output: String(fd.get("portfolio_output") || "").trim(),
        p_skills: skills,
        p_is_featured: payFeatured
      };

      try {
        let created;
        if (sb) {
          const { data, error } = await sb.rpc("create_client_project", payload);
          if (error) throw error;
          created = data;
        } else {
          const db = readLocalDB();
          const catIcon = (CAT_STYLE[payload.p_category] || {}).icon || "🚀";
          created = {
            id: uuid(),
            slug: payload.p_title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + randomHex(4).toLowerCase(),
            emoji: catIcon,
            title: payload.p_title,
            category: payload.p_category,
            partner_type: payload.p_partner_type,
            partner_name: payload.p_partner_name,
            partner_contact: payload.p_partner_contact,
            location: payload.p_location,
            estimated_hours: payload.p_estimated_hours,
            level: payload.p_level,
            compensation_type: budget > 0 ? "paid" : "social",
            budget_amount: budget,
            slots_total: payload.p_slots_total,
            slots_filled: 0,
            description: payload.p_description,
            portfolio_output: payload.p_portfolio_output,
            deliverables: [payload.p_portfolio_output],
            skills: payload.p_skills.length ? payload.p_skills : [payload.p_category],
            is_featured: payFeatured,
            is_active: true
          };
          db.projects.unshift(created);
          writeLocalDB(db);
        }

        e.target.reset();
        await loadProjects();
        toast("Proyek berhasil dipublikasikan ke Papan Proyek!");

        if (payFeatured) {
          openPaymentForFeatured(created, payload.p_partner_name, payload.p_partner_contact);
        } else {
          document.getElementById("proyek").scrollIntoView({ behavior: "smooth" });
        }
      } catch (err) {
        toast(err.message || "Gagal mempublikasikan proyek.");
      } finally {
        btn.disabled = false;
        btn.textContent = "Publikasikan Proyek →";
      }
    };
  }

  /* Payment Checkout System */
  function openPaymentForApplication(app) {
    const hasBudget = Number(app.budget_amount) > 0;
    state.payContext = {
      mode: "application",
      application_code: app.application_code,
      project_id: app.project_id,
      project_title: app.project_title,
      budget_amount: Number(app.budget_amount || 0),
      default_payer_name: hasBudget ? app.partner_name : app.student_name,
      default_payer_email: app.student_email
    };

    const select = $("#payTypeSelect");
    select.innerHTML = "";
    if (hasBudget) {
      select.innerHTML += `<option value="project_escrow">Escrow Honor Proyek (${rp(app.budget_amount)} + Fee 5%)</option>`;
    }
    select.innerHTML += `<option value="portfolio_pro">Verifikasi Portofolio Pro &amp; Sertifikat (${rp(CFG.proCertificateFee || 25000)})</option>`;

    preparePaymentModal(app.project_title, `Kode Aplikasi: ${app.application_code}`);
  }

  function openPaymentForFeatured(project, partnerName, partnerContact) {
    state.payContext = {
      mode: "featured",
      application_code: null,
      project_id: project.id,
      project_title: project.title,
      budget_amount: Number(project.budget_amount || 0),
      default_payer_name: partnerName,
      default_payer_email: partnerContact.includes("@") ? partnerContact : "mitra@proyekin.id"
    };

    const select = $("#payTypeSelect");
    select.innerHTML = `<option value="featured_listing">Sorotan Proyek Unggulan (${rp(CFG.featuredListingFee || 50000)})</option>`;
    if (Number(project.budget_amount) > 0) {
      select.innerHTML += `<option value="project_escrow">Deposit Escrow Honor Proyek (${rp(project.budget_amount)} + Fee 5%)</option>`;
    }

    preparePaymentModal(project.title, `Mitra: ${partnerName}`);
  }

  function preparePaymentModal(title, subtitle) {
    $("#payTitle").textContent = title;
    $("#paySubtitle").textContent = subtitle;
    $("#payPayerName").value = state.payContext.default_payer_name || "";
    $("#payPayerEmail").value = state.payContext.default_payer_email || "";

    $("#payStepSetup").hidden = false;
    $("#payStepConfirm").hidden = true;
    $("#payStepReceipt").hidden = true;
    updatePaySummary();
    openModal("paymentModal");
  }

  function computePayAmounts() {
    const type = $("#payTypeSelect").value;
    if (type === "project_escrow") {
      const amount = Number(state.payContext?.budget_amount || 0);
      const fee = Math.round(amount * ((CFG.platformFeePercent || 5) / 100));
      return { type, label: "Honor Proyek (Escrow)", amount, fee, total: amount + fee };
    }
    if (type === "featured_listing") {
      const amount = Number(CFG.featuredListingFee || 50000);
      return { type, label: "Paket Proyek Unggulan", amount, fee: 2500, total: amount + 2500 };
    }
    const amount = Number(CFG.proCertificateFee || 25000);
    return { type: "portfolio_pro", label: "Verifikasi Portofolio Pro", amount, fee: 2500, total: amount + 2500 };
  }

  function updatePaySummary() {
    const calc = computePayAmounts();
    $("#paySummaryBox").innerHTML = `
      <div class="pay-summary-row"><span>${esc(calc.label)}</span><b>${rp(calc.amount)}</b></div>
      <div class="pay-summary-row"><span>Biaya layanan &amp; gateway</span><b>${rp(calc.fee)}</b></div>
      <div class="pay-summary-row total"><span>Total Pembayaran</span><span>${rp(calc.total)}</span></div>
    `;
  }

  function generateDeterministicQR(seedText) {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    let rects = "";
    const finder = (ox, oy) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const border = x === 0 || x === 6 || y === 0 || y === 6;
          const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          if (border || inner) rects += `<rect x="${ox + x}" y="${oy + y}" width="1" height="1" fill="#150f2e"/>`;
        }
      }
    };
    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inFinder = (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
        if (inFinder) continue;
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        if ((hash >>> 0) % 3 === 0) {
          rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="#150f2e"/>`;
        }
      }
    }
    return `<svg class="qris-svg" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QRIS Pembayaran">${rects}</svg>`;
  }

  function initPaymentFlow() {
    $("#payTypeSelect").onchange = updatePaySummary;

    $$(".pay-method").forEach((btn) => {
      btn.onclick = () => {
        $$(".pay-method").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.selectedMethod = btn.dataset.method;
        const channels = CHANNEL_OPTIONS[state.selectedMethod] || ["QRIS All-Payment"];
        const wrap = $("#payChannelWrap");
        const sel = $("#payChannelSelect");
        if (channels.length > 1) {
          wrap.hidden = false;
          sel.innerHTML = channels.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
          state.selectedChannel = channels[0];
        } else {
          wrap.hidden = true;
          state.selectedChannel = channels[0];
        }
      };
    });

    $("#payChannelSelect").onchange = (e) => {
      state.selectedChannel = e.target.value;
    };

    $("#createInvoiceBtn").onclick = async () => {
      const payerName = $("#payPayerName").value.trim();
      const payerEmail = $("#payPayerEmail").value.trim();
      if (payerName.length < 2 || !payerEmail.includes("@")) {
        toast("Isi nama pembayar dan email penerima kuitansi yang valid.");
        return;
      }
      const btn = $("#createInvoiceBtn");
      btn.disabled = true;
      btn.textContent = "Membuat invoice...";

      const calc = computePayAmounts();
      try {
        let invoice;
        if (sb) {
          const { data, error } = await sb.rpc("create_payment_invoice", {
            p_application_code: state.payContext.application_code,
            p_project_id: state.payContext.project_id,
            p_payer_name: payerName,
            p_payer_email: payerEmail,
            p_payment_type: calc.type,
            p_payment_method: state.selectedMethod,
            p_payment_channel: state.selectedChannel
          });
          if (error) throw error;
          invoice = data;
        } else {
          const db = readLocalDB();
          const invCode = "INV-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + randomHex(4);
          const appObj = state.payContext.application_code
            ? db.applications.find((a) => a.application_code === state.payContext.application_code)
            : null;
          invoice = {
            id: uuid(),
            invoice_code: invCode,
            application_id: appObj ? appObj.id : null,
            application_code: state.payContext.application_code,
            project_id: state.payContext.project_id,
            project_title: state.payContext.project_title,
            payer_name: payerName,
            payer_email: payerEmail,
            payment_type: calc.type,
            payment_method: state.selectedMethod,
            payment_channel: state.selectedChannel,
            amount: calc.amount,
            platform_fee: calc.fee,
            total_amount: calc.total,
            va_number: state.selectedMethod === "virtual_account" ? "8808" + String(Math.floor(1000000000 + Math.random() * 9000000000)) : null,
            status: "pending",
            payment_reference: null,
            paid_at: null,
            created_at: new Date().toISOString()
          };
          db.payments.unshift(invoice);
          if (appObj && appObj.payment_status === "unpaid") {
            appObj.payment_status = "pending";
          }
          writeLocalDB(db);
        }

        state.activeInvoice = invoice;
        renderInvoiceStep(invoice);
      } catch (err) {
        toast(err.message || "Gagal membuat invoice pembayaran.");
      } finally {
        btn.disabled = false;
        btn.textContent = "Buat Tagihan Pembayaran →";
      }
    };

    $("#backToPaySetupBtn").onclick = () => {
      $("#payStepSetup").hidden = false;
      $("#payStepConfirm").hidden = true;
    };

    $("#confirmPaymentBtn").onclick = async () => {
      if (!state.activeInvoice) return;
      const btn = $("#confirmPaymentBtn");
      btn.disabled = true;
      btn.textContent = "Memverifikasi pembayaran...";
      const refInput = $("#payRefInput").value.trim();

      try {
        let confirmed;
        if (sb) {
          const { data, error } = await sb.rpc("confirm_payment", {
            p_invoice_code: state.activeInvoice.invoice_code,
            p_payment_reference: refInput
          });
          if (error) throw error;
          confirmed = { ...state.activeInvoice, ...data };
        } else {
          const db = readLocalDB();
          const payObj = db.payments.find((p) => p.invoice_code === state.activeInvoice.invoice_code);
          if (!payObj) throw new Error("Invoice tidak ditemukan.");
          payObj.status = "paid";
          payObj.payment_reference = refInput || "PG-" + randomHex(8);
          payObj.paid_at = new Date().toISOString();

          if (payObj.application_id) {
            const appObj = db.applications.find((a) => a.id === payObj.application_id);
            if (appObj) {
              appObj.payment_status = "paid";
              if (appObj.status !== "cancelled") appObj.status = "paid";
              appObj.updated_at = new Date().toISOString();
            }
          }
          writeLocalDB(db);
          confirmed = payObj;
        }

        toast(`Pembayaran ${confirmed.invoice_code} berhasil dikonfirmasi!`);
        openReceiptModal(confirmed, state.payContext?.project_title || confirmed.project_title || "Proyek ProyekIn", state.payContext?.application_code);
        await loadStats();
        if (state.payContext?.application_code) {
          await runLookup(state.payContext.application_code);
        } else {
          await loadMyWorkspaceApps();
        }
        buildPortfolioSamples();
      } catch (err) {
        toast(err.message || "Gagal mengonfirmasi pembayaran.");
      } finally {
        btn.disabled = false;
        btn.textContent = "✓ Konfirmasi Sudah Membayar";
      }
    };
  }

  function renderInvoiceStep(inv) {
    $("#payStepSetup").hidden = true;
    $("#payStepConfirm").hidden = false;
    $("#payStepReceipt").hidden = true;

    $("#invoiceSummaryBox").innerHTML = `
      <div class="pay-summary-row"><span>Nomor Invoice</span><span class="app-code">${esc(inv.invoice_code)}</span></div>
      <div class="pay-summary-row"><span>Metode</span><b>${esc(inv.payment_channel)}</b></div>
      <div class="pay-summary-row total"><span>Total Tagihan</span><span>${rp(inv.total_amount)}</span></div>
    `;

    const box = $("#paymentInstructionBox");
    if (inv.payment_method === "qris") {
      box.innerHTML = `
        <div class="qris-box">
          <b>Scan QRIS ProyekIn Escrow</b>
          ${generateDeterministicQR(inv.invoice_code + "|" + inv.total_amount)}
          <small style="color:var(--muted)">Dapat dibayar via BCA Mobile, Livin, BRImo, GoPay, OVO, DANA, atau ShopeePay.<br>Setelah melakukan pembayaran, klik tombol konfirmasi di bawah.</small>
        </div>
      `;
    } else if (inv.payment_method === "virtual_account") {
      box.innerHTML = `
        <div class="va-box">
          <b>Nomor ${esc(inv.payment_channel)}</b>
          <div class="va-number">${esc(inv.va_number || "88081234567890")}</div>
          <button class="btn sm line-dark" type="button" id="copyVaBtn">Salin Nomor VA</button>
          <p style="margin:10px 0 0;font-size:.85rem;color:var(--muted)">Transfer sesuai nominal <b>${rp(inv.total_amount)}</b>, lalu klik konfirmasi di bawah.</p>
        </div>
      `;
      $("#copyVaBtn").onclick = () => {
        navigator.clipboard?.writeText(inv.va_number || "");
        toast("Nomor Virtual Account disalin.");
      };
    } else {
      box.innerHTML = `
        <div class="va-box">
          <b>Pembayaran via ${esc(inv.payment_channel)}</b>
          <div class="va-number">0812-PROYEKIN (${esc(inv.invoice_code)})</div>
          <p style="margin:6px 0 0;font-size:.85rem;color:var(--muted)">Selesaikan pembayaran sebesar <b>${rp(inv.total_amount)}</b> pada aplikasi ${esc(inv.payment_channel)}, lalu klik konfirmasi.</p>
        </div>
      `;
    }
  }

  function openReceiptModal(payment, projectTitle, appCode) {
    $("#payTitle").textContent = "Kuitansi Pembayaran Lunas";
    $("#paySubtitle").textContent = projectTitle;
    $("#payStepSetup").hidden = true;
    $("#payStepConfirm").hidden = true;
    $("#payStepReceipt").hidden = false;

    const paidDate = payment.paid_at ? new Date(payment.paid_at).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" }) : new Date().toLocaleString("id-ID");
    $("#receiptContent").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <span class="status-chip paid">✓ PEMBAYARAN LUNAS</span>
        <span class="app-code">${esc(payment.invoice_code)}</span>
      </div>
      <h3 style="margin-bottom:12px">ProyekIn Digital Receipt</h3>
      <div class="pay-summary" style="border:0;padding:0;background:transparent">
        <div class="pay-summary-row"><span>Proyek</span><b>${esc(projectTitle)}</b></div>
        ${appCode ? `<div class="pay-summary-row"><span>Kode Aplikasi</span><b>${esc(appCode)}</b></div>` : ""}
        <div class="pay-summary-row"><span>Metode / Kanal</span><b>${esc(payment.payment_channel)}</b></div>
        <div class="pay-summary-row"><span>Referensi</span><b>${esc(payment.payment_reference || "-")}</b></div>
        <div class="pay-summary-row"><span>Waktu Lunas</span><b>${esc(paidDate)}</b></div>
        <div class="pay-summary-row total"><span>Total Terbayar</span><span>${rp(payment.total_amount)}</span></div>
      </div>
    `;
    openModal("paymentModal");
  }

  /* Dynamic Portfolio Generator */
  function buildPortfolioSamples() {
    const completedApps = state.applications.filter(
      (a) => a.payment_status === "paid" || a.payment_status === "released" || a.status === "paid" || a.case_study_summary
    );

    const defaults = [
      {
        label: "☕ Kopi Pak Dedi",
        slug: "kopi-pak-dedi",
        title: "Katalog online Kopi Pak Dedi",
        sub: "Studi kasus Web · UMKM Kopi Pak Dedi",
        m1: "12 jam",
        m2: "Rp350rb",
        m3: "5/5 ★",
        quote: "“Sekarang pelanggan tinggal klik menu, tidak perlu tanya satu-satu.” — Kopi Pak Dedi"
      },
      {
        label: "♻️ Bank Sampah",
        slug: "bank-sampah-lestari",
        title: "Dashboard donasi Bank Sampah Lestari",
        sub: "Studi kasus Data · Komunitas Lingkungan",
        m1: "20 jam",
        m2: "Rp500rb",
        m3: "Lunas ✓",
        quote: "“Rekap setoran warga sekarang otomatis muncul tiap bulan dalam bentuk grafik.” — Pengurus Bank Sampah"
      }
    ];

    const dynamicItems = completedApps.slice(0, 3).map((a) => ({
      label: `${a.project_emoji || "🚀"} ${a.student_name.split(" ")[0]}`,
      slug: a.application_code.toLowerCase(),
      title: a.project_title,
      sub: `Studi kasus ${a.project_category || "Proyek"} · ${a.student_name} (${a.university})`,
      m1: a.payment_status === "paid" || a.payment_status === "released" ? "Lunas ✓" : "Review",
      m2: Number(a.budget_amount) > 0 ? rp(a.budget_amount) : "Sosial",
      m3: a.client_rating ? `${a.client_rating}/5 ★` : "Verified",
      quote: a.client_testimonial
        ? `“${a.client_testimonial}” — ${a.partner_name}`
        : `“${a.case_study_summary || a.portfolio_output}” — ${a.student_name}`
    }));

    state.folioItems = [...dynamicItems, ...defaults].slice(0, 4);
    const picker = $("#folioPicker");
    picker.innerHTML = state.folioItems
      .map((item, idx) => `<button type="button" class="chip" aria-pressed="${idx === 0}" data-folio-idx="${idx}">${esc(item.label)}</button>`)
      .join("");

    picker.querySelectorAll("button").forEach((btn) => {
      btn.onclick = () => {
        picker.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        selectFolio(Number(btn.dataset.folioIdx));
      };
    });
    selectFolio(0);
  }

  function selectFolio(idx) {
    const item = state.folioItems[idx];
    if (!item) return;
    $("#folioUrl").textContent = `proyekin.id/portofolio/${item.slug}`;
    $("#folioTitle").textContent = item.title;
    $("#folioSub").textContent = item.sub;
    $("#folioMetric1").textContent = item.m1;
    $("#folioMetric2").textContent = item.m2;
    $("#folioMetric3").textContent = item.m3;
    $("#folioQuote").textContent = item.quote;
  }

  function initFolioCopy() {
    $("#copyFolioBtn").onclick = () => {
      const text = `${$("#folioTitle").textContent}\n${$("#folioSub").textContent}\n${$("#folioQuote").textContent}\nPortofolio: https://${$("#folioUrl").textContent}`;
      navigator.clipboard?.writeText(text);
      toast("Ringkasan studi kasus berhasil disalin ke clipboard!");
    };
  }

  /* Lookup Handlers */
  function initLookup() {
    $("#lookupForm").onsubmit = (e) => {
      e.preventDefault();
      runLookup($("#lookupInput").value);
    };
    $("#showMyAppsBtn").onclick = () => {
      $("#lookupInput").value = "";
      loadMyWorkspaceApps();
    };
  }

  /* Bootstrap */
  async function init() {
    initTheme();
    initMobileMenu();
    initModals();
    initFilters();
    initApplyForm();
    initWorkForm();
    initClientProjectForm();
    initPaymentFlow();
    initLookup();
    initFolioCopy();

    await loadProjects();
    await loadMyWorkspaceApps();
    buildPortfolioSamples();
  }

  init();
})();
