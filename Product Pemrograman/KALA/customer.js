(function () {
  "use strict";

  const FEATURED_PRODUCTS = [
    { name: "Buket Wisuda Custom Pastel", price: 85000, tag: "Best Seller", desc: "PO 2-3 hari, gratis kartu ucapan custom." },
    { name: "Paket 5 Keychain Daisy & Tulip", price: 75000, tag: "Hemat", desc: "Cocok untuk kado teman atau souvenir." },
    { name: "Mini Gift Box Ulang Tahun", price: 65000, tag: "Siap Kado", desc: "Box estetik + bunga kawat bulu + pita." },
    { name: "Souvenir Event / Seminar (15 pcs)", price: 225000, tag: "Grosir", desc: "Bisa pilih warna tema acara kampus." }
  ];

  let appData = { contents: [], leads: [], notifications: [] };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRupiah(amount) {
    return "Rp" + (Number(amount) || 0).toLocaleString("id-ID");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("is-hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("is-hidden"), 2600);
  }

  function renderCatalog() {
    document.getElementById("publicCatalogGrid").innerHTML = FEATURED_PRODUCTS.map(
      (p, idx) => `
      <div class="product-card">
        <div>
          <span class="badge badge-orange">${escapeHtml(p.tag)}</span>
          <h4>${escapeHtml(p.name)}</h4>
          <p class="muted-sm">${escapeHtml(p.desc)}</p>
        </div>
        <div class="card-foot">
          <span class="product-price">${formatRupiah(p.price)}</span>
          <button type="button" class="btn btn-secondary btn-xs" data-pick-product="${idx}">Pilih</button>
        </div>
      </div>
    `
    ).join("");
  }

  function renderCampaigns() {
    const select = document.getElementById("pubContentRef");
    const list = document.getElementById("publicCampaignList");
    const active = appData.contents.filter((c) => c.status === "Tayang" || c.status === "Terjadwal").slice(0, 4);

    select.innerHTML =
      `<option value="">— Langsung dari profil / bio —</option>` +
      appData.contents
        .map((c) => `<option value="${c.id}">[${escapeHtml(c.platform)}] ${escapeHtml(c.title)}</option>`)
        .join("");

    list.innerHTML = active.length
      ? active
          .map(
            (c) => `
          <div class="list-item">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(c.title)}</p>
              <div class="list-item-meta">
                <span class="badge badge-emerald">${escapeHtml(c.platform)}</span>
                <span>${escapeHtml(c.goal)}</span>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-xs" data-pick-campaign="${c.id}">Tanya</button>
          </div>
        `
          )
          .join("")
      : `<div class="muted-sm">Belum ada promo terjadwal saat ini.</div>`;
  }

  async function init() {
    const cfg = window.KalaConfig;
    document.getElementById("publicHeroTitle").textContent = cfg.UMKM_NAME;
    document.getElementById("publicHeroTagline").textContent =
      `${cfg.UMKM_TAGLINE} Pilih produk favorit atau isi form di bawah agar admin bisa langsung membantu pesananmu.`;
    document.getElementById("publicStorageBadge").textContent = window.KalaStore.isSupabaseEnabled()
      ? "Terhubung Supabase"
      : "Mode Lokal";

    appData = await window.KalaStore.loadAll();
    renderCatalog();
    renderCampaigns();
  }

  document.addEventListener("click", (e) => {
    const prodBtn = e.target.closest("[data-pick-product]");
    if (prodBtn) {
      const p = FEATURED_PRODUCTS[Number(prodBtn.dataset.pickProduct)];
      if (p) {
        document.getElementById("pubProduct").value = p.name;
        document.getElementById("pubBudget").value = p.price;
        document.getElementById("pubName").focus();
        showToast(`Produk "${p.name}" dipilih.`);
      }
      return;
    }

    const campBtn = e.target.closest("[data-pick-campaign]");
    if (campBtn) {
      const c = appData.contents.find((item) => item.id === campBtn.dataset.pickCampaign);
      if (c) {
        document.getElementById("pubContentRef").value = c.id;
        document.getElementById("pubSource").value = c.platform;
        document.getElementById("pubName").focus();
        showToast(`Konten "${c.title}" dipilih.`);
      }
    }
  });

  document.getElementById("publicLeadForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const todayISO = window.KalaStore.formatDateISO(new Date());
    const lead = {
      id: "ld-" + Date.now(),
      name: document.getElementById("pubName").value.trim(),
      phone: document.getElementById("pubPhone").value.trim(),
      source: document.getElementById("pubSource").value,
      contentId: document.getElementById("pubContentRef").value,
      product: document.getElementById("pubProduct").value.trim(),
      value: Number(document.getElementById("pubBudget").value) || 0,
      status: "Baru",
      followupDate: todayISO,
      notes: document.getElementById("pubNotes").value.trim()
    };

    await window.KalaStore.saveLead(lead, appData, true);

    const waMsg = `Halo admin ${window.KalaConfig.UMKM_NAME}, saya ${lead.name} dari ${lead.source}. Saya tertarik dengan ${lead.product}.${lead.notes ? " Catatan: " + lead.notes : ""}`;
    const waUrl = `https://wa.me/${window.KalaConfig.UMKM_WHATSAPP}?text=${encodeURIComponent(waMsg)}`;

    document.getElementById("publicSuccessText").textContent =
      `Terima kasih ${lead.name}! Data minatmu untuk "${lead.product}" sudah tercatat sebagai Lead Baru di Dashboard Admin KALA.`;
    document.getElementById("publicWaLink").setAttribute("href", waUrl);
    document.getElementById("publicSuccessBox").classList.remove("is-hidden");

    e.target.reset();
    showToast("Minat berhasil dikirim & dicatat sebagai Lead Baru!");
  });

  init();
})();
