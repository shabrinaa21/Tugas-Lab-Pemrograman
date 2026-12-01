(function () {
  "use strict";

  const MONTHS_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const CONTENT_STATUSES = ["Ide", "Produksi", "Terjadwal", "Tayang"];
  const LEAD_STATUSES = ["Baru", "Dihubungi", "Follow-Up", "Closing", "Batal"];

  const now = new Date();
  const state = {
    data: { contents: [], leads: [] },
    activeView: "dashboard",
    calMode: "month",
    calYear: now.getFullYear(),
    calMonth: now.getMonth(),
    filterContentPlatform: "all",
    filterContentStatus: "all",
    filterLeadStatus: "all",
    filterLeadSource: "all",
    leadSearch: "",
    activeWaLeadId: null,
    activeWaTemplate: "first",
    pendingConfirm: null
  };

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

  function formatShortDate(iso) {
    if (!iso) return "-";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    const mIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${MONTHS_ID[mIdx] ? MONTHS_ID[mIdx].slice(0, 3) : parts[1]}`;
  }

  function normalizePhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("62")) return digits;
    return "62" + digits;
  }

  function statusBadgeClass(status) {
    switch (status) {
      case "Tayang":
      case "Closing":
        return "badge-teal";
      case "Terjadwal":
      case "Dihubungi":
        return "badge-blue";
      case "Produksi":
      case "Follow-Up":
        return "badge-amber";
      case "Baru":
        return "badge-accent";
      case "Batal":
        return "badge-danger";
      default:
        return "badge-neutral";
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("is-hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("is-hidden"), 2600);
  }

  function openModal(id) {
    document.getElementById(id).classList.remove("is-hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("is-hidden");
  }

  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === `view-${viewName}`);
    });
    renderAll();
  }

  function renderDashboard() {
    const todayISO = window.KalaStore.formatDateISO(new Date());
    const weekAheadISO = window.KalaStore.addDaysISO(new Date(), 7);

    const scheduledWeek = state.data.contents.filter(
      (c) => c.date >= todayISO && c.date <= weekAheadISO && c.status !== "Tayang"
    ).length;
    const activeLeads = state.data.leads.filter((l) => l.status !== "Closing" && l.status !== "Batal").length;
    const dueFollowups = state.data.leads.filter(
      (l) => (l.status === "Baru" || l.status === "Follow-Up") && (!l.followupDate || l.followupDate <= todayISO)
    ).length;
    const closedLeads = state.data.leads.filter((l) => l.status === "Closing");
    const closedRevenue = closedLeads.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
    const totalLeads = state.data.leads.length;
    const closingRate = totalLeads > 0 ? Math.round((closedLeads.length / totalLeads) * 100) : 0;

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Konten 7 Hari ke Depan</div>
        <div class="kpi-value">${scheduledWeek}</div>
        <div class="kpi-note">Total ${state.data.contents.length} konten tercatat</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Leads Aktif</div>
        <div class="kpi-value">${activeLeads}</div>
        <div class="kpi-note">Dari total ${totalLeads} prospek masuk</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Perlu Follow-Up</div>
        <div class="kpi-value">${dueFollowups}</div>
        <div class="kpi-note">Jadwal hari ini atau terlewat</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Closing Rate</div>
        <div class="kpi-value">${closingRate}%</div>
        <div class="kpi-note">Omzet closing ${formatRupiah(closedRevenue)}</div>
      </div>
    `;

    const upcoming = [...state.data.contents].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    const upcomingEl = document.getElementById("upcomingContentList");
    upcomingEl.innerHTML = upcoming.length
      ? upcoming
          .map(
            (c) => `
          <div class="list-item">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(c.title)}</p>
              <div class="list-item-meta">
                <span>${formatShortDate(c.date)}</span><span>&bull;</span>
                <span>${escapeHtml(c.platform)}</span><span>&bull;</span>
                <span>${escapeHtml(c.pillar)}</span>
              </div>
            </div>
            <div class="list-item-actions">
              <button type="button" class="badge badge-clickable ${statusBadgeClass(c.status)}" data-cycle-content="${c.id}" title="Klik untuk lanjutkan status">
                ${escapeHtml(c.status)}
              </button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Belum ada agenda konten. Tambahkan konten pertamamu.</div>`;

    const queue = state.data.leads
      .filter((l) => l.status === "Baru" || l.status === "Follow-Up" || l.status === "Dihubungi")
      .sort((a, b) => (a.followupDate || "9999-99-99").localeCompare(b.followupDate || "9999-99-99"))
      .slice(0, 5);

    const queueEl = document.getElementById("followupLeadsList");
    queueEl.innerHTML = queue.length
      ? queue
          .map(
            (l) => `
          <div class="list-item">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(l.name)} — ${escapeHtml(l.product)}</p>
              <div class="list-item-meta">
                <span class="badge ${statusBadgeClass(l.status)}">${escapeHtml(l.status)}</span>
                <span>${escapeHtml(l.source)}</span><span>&bull;</span>
                <span>Follow-up: ${formatShortDate(l.followupDate)}</span>
              </div>
            </div>
            <div class="list-item-actions">
              <button type="button" class="btn btn-primary btn-xs" data-open-wa="${l.id}">Sapa WA</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Semua prospek sudah ditindaklanjuti.</div>`;

    const sources = ["Instagram", "TikTok", "WhatsApp", "Shopee", "Referral"];
    const maxCount = Math.max(1, ...sources.map((src) => state.data.leads.filter((l) => l.source === src).length));
    document.getElementById("sourceBreakdown").innerHTML = sources
      .map((src) => {
        const items = state.data.leads.filter((l) => l.source === src);
        const pct = Math.round((items.length / maxCount) * 100);
        const closed = items.filter((l) => l.status === "Closing").length;
        return `
          <div class="source-item">
            <div class="source-top">
              <span>${src}</span>
              <span>${items.length} lead (${closed} closing)</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
          </div>
        `;
      })
      .join("");
  }

  function getFilteredContents() {
    return state.data.contents.filter((c) => {
      if (state.filterContentPlatform !== "all" && c.platform !== state.filterContentPlatform) return false;
      if (state.filterContentStatus !== "all" && c.status !== state.filterContentStatus) return false;
      return true;
    });
  }

  function renderCalendar() {
    const filtered = getFilteredContents();
    const isMonth = state.calMode === "month";

    document.getElementById("calendarMonthView").classList.toggle("is-hidden", !isMonth);
    document.getElementById("monthControls").classList.toggle("is-hidden", !isMonth);
    document.getElementById("calendarBoardView").classList.toggle("is-hidden", isMonth);
    document.querySelectorAll("[data-cal-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.calMode === state.calMode);
    });

    if (isMonth) {
      document.getElementById("currentMonthLabel").textContent = `${MONTHS_ID[state.calMonth]} ${state.calYear}`;
      const firstDay = new Date(state.calYear, state.calMonth, 1);
      const startDate = new Date(state.calYear, state.calMonth, 1 - firstDay.getDay());
      const todayISO = window.KalaStore.formatDateISO(new Date());

      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
        const iso = window.KalaStore.formatDateISO(d);
        const outside = d.getMonth() !== state.calMonth;
        const isToday = iso === todayISO;
        const dayItems = filtered.filter((c) => c.date === iso);

        const pillsHtml = dayItems
          .map(
            (c) => `
            <button type="button" class="cal-pill st-${escapeHtml(c.status)}" data-edit-content="${c.id}" title="${escapeHtml(c.title)}">
              ${escapeHtml(c.title)}
            </button>
          `
          )
          .join("");

        cells.push(`
          <div class="cal-cell ${outside ? "is-outside" : ""} ${isToday ? "is-today" : ""}">
            <div class="cal-day-header">
              <span>${d.getDate()}</span>
              <button type="button" class="cal-add-mini" data-add-content-date="${iso}" title="Tambah konten">+</button>
            </div>
            ${pillsHtml}
          </div>
        `);
      }
      document.getElementById("calendarGrid").innerHTML = cells.join("");
    } else {
      document.getElementById("calendarBoardView").innerHTML = CONTENT_STATUSES.map((st) => {
        const items = filtered.filter((c) => c.status === st).sort((a, b) => a.date.localeCompare(b.date));
        const cards = items.length
          ? items
              .map(
                (c) => `
                <article class="content-card">
                  <div class="card-foot">
                    <span class="badge ${statusBadgeClass(c.status)}">${escapeHtml(c.platform)}</span>
                    <span>${formatShortDate(c.date)}</span>
                  </div>
                  <h4>${escapeHtml(c.title)}</h4>
                  <p>${escapeHtml(c.notes || c.format)}</p>
                  <div class="card-foot">
                    <span>${escapeHtml(c.pillar)}</span>
                    <div class="row-actions">
                      <button type="button" class="btn btn-secondary btn-xs" data-edit-content="${c.id}">Edit</button>
                      <button type="button" class="btn btn-ghost btn-xs" data-delete-content="${c.id}">Hapus</button>
                    </div>
                  </div>
                </article>
              `
              )
              .join("")
          : `<div class="muted-sm">Belum ada konten.</div>`;

        return `
          <div class="board-col">
            <div class="board-col-head"><span>${st}</span><span class="badge badge-neutral">${items.length}</span></div>
            ${cards}
          </div>
        `;
      }).join("");
    }
  }

  function renderLeads() {
    const counts = { all: state.data.leads.length };
    LEAD_STATUSES.forEach((st) => {
      counts[st] = state.data.leads.filter((l) => l.status === st).length;
    });

    const pills = [
      { key: "all", label: `Semua (${counts.all})` },
      ...LEAD_STATUSES.map((st) => ({ key: st, label: `${st} (${counts[st]})` }))
    ];

    document.getElementById("leadStatusPills").innerHTML = pills
      .map(
        (p) => `
        <button type="button" class="pill-filter ${state.filterLeadStatus === p.key ? "is-active" : ""}" data-lead-pill="${p.key}">
          ${escapeHtml(p.label)}
        </button>
      `
      )
      .join("");

    const q = state.leadSearch.trim().toLowerCase();
    const filtered = state.data.leads.filter((l) => {
      if (state.filterLeadStatus !== "all" && l.status !== state.filterLeadStatus) return false;
      if (state.filterLeadSource !== "all" && l.source !== state.filterLeadSource) return false;
      if (q && !`${l.name} ${l.phone} ${l.product} ${l.notes}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const tbody = document.getElementById("leadsTableBody");
    const emptyEl = document.getElementById("leadsEmptyState");
    if (filtered.length === 0) {
      tbody.innerHTML = "";
      emptyEl.classList.remove("is-hidden");
      return;
    }
    emptyEl.classList.add("is-hidden");

    tbody.innerHTML = filtered
      .map((l) => {
        const linked = state.data.contents.find((c) => c.id === l.contentId);
        const optionsHtml = LEAD_STATUSES.map(
          (st) => `<option value="${st}" ${l.status === st ? "selected" : ""}>${st}</option>`
        ).join("");
        return `
          <tr>
            <td>
              <div class="lead-name">${escapeHtml(l.name)}</div>
              <div class="lead-sub">${escapeHtml(l.phone)}</div>
            </td>
            <td>
              <span class="badge badge-neutral">${escapeHtml(l.source)}</span>
              ${linked ? `<div class="lead-sub">${escapeHtml(linked.title)}</div>` : ""}
            </td>
            <td>
              <div>${escapeHtml(l.product)}</div>
              ${l.notes ? `<div class="lead-sub">${escapeHtml(l.notes)}</div>` : ""}
            </td>
            <td class="num">${formatRupiah(l.value)}</td>
            <td>${formatShortDate(l.followupDate)}</td>
            <td>
              <select class="status-select" data-lead-status-select="${l.id}" aria-label="Ubah status ${escapeHtml(l.name)}">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn-primary btn-xs" data-open-wa="${l.id}">WA</button>
                <button type="button" class="btn btn-secondary btn-xs" data-edit-lead="${l.id}">Edit</button>
                <button type="button" class="btn btn-ghost btn-xs" data-delete-lead="${l.id}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderDashboard();
    renderCalendar();
    renderLeads();
  }

  function openContentForm(contentId, prefillDate) {
    document.getElementById("contentForm").reset();
    const existing = contentId ? state.data.contents.find((c) => c.id === contentId) : null;
    document.getElementById("contentModalTitle").textContent = existing ? "Edit Konten" : "Tambah Konten";
    document.getElementById("contentId").value = existing ? existing.id : "";
    document.getElementById("contentTitle").value = existing ? existing.title : "";
    document.getElementById("contentDate").value = existing
      ? existing.date
      : prefillDate || window.KalaStore.formatDateISO(new Date());
    document.getElementById("contentPlatform").value = existing ? existing.platform : "Instagram";
    document.getElementById("contentFormat").value = existing ? existing.format : "Reels / Video Pendek";
    document.getElementById("contentPillar").value = existing ? existing.pillar : "Promosi";
    document.getElementById("contentStatus").value = existing ? existing.status : "Terjadwal";
    document.getElementById("contentNotes").value = existing ? existing.notes : "";
    openModal("contentModal");
  }

  function openLeadForm(leadId) {
    document.getElementById("leadForm").reset();
    const existing = leadId ? state.data.leads.find((l) => l.id === leadId) : null;
    const sel = document.getElementById("leadContentRef");
    sel.innerHTML =
      `<option value="">— Tidak ditautkan ke konten —</option>` +
      state.data.contents
        .map(
          (c) =>
            `<option value="${c.id}" ${existing && c.id === existing.contentId ? "selected" : ""}>[${escapeHtml(c.platform)}] ${escapeHtml(c.title)}</option>`
        )
        .join("");

    document.getElementById("leadModalTitle").textContent = existing ? "Edit Lead" : "Tambah Lead Baru";
    document.getElementById("leadId").value = existing ? existing.id : "";
    document.getElementById("leadName").value = existing ? existing.name : "";
    document.getElementById("leadPhone").value = existing ? existing.phone : "";
    document.getElementById("leadSource").value = existing ? existing.source : "Instagram";
    document.getElementById("leadProduct").value = existing ? existing.product : "";
    document.getElementById("leadValue").value = existing ? existing.value : "";
    document.getElementById("leadStatus").value = existing ? existing.status : "Baru";
    document.getElementById("leadFollowupDate").value = existing
      ? existing.followupDate
      : window.KalaStore.addDaysISO(new Date(), 1);
    document.getElementById("leadNotes").value = existing ? existing.notes : "";
    openModal("leadModal");
  }

  function buildWaMessage(lead, templateKey) {
    const name = lead.name || "Kak";
    const product = lead.product || "produk kami";
    if (templateKey === "reminder") {
      return `Halo Kak ${name}, izin follow-up pesan sebelumnya terkait ${product} ya Kak. Apakah masih jadi rencana order minggu ini? Kalau mau tanya warna atau estimasi jadi, kabari saja ya Kak.`;
    }
    if (templateKey === "closing") {
      return `Halo Kak ${name}, mau mengabari kalau slot PO minggu ini untuk ${product} masih tersedia beberapa slot lagi ya Kak. Jika ingin diamankan hari ini, boleh langsung kirim detail request-nya di sini.`;
    }
    return `Halo Kak ${name}, terima kasih sudah menghubungi kami dari ${lead.source}! Untuk ${product}, boleh dibantu info tanggal pemakaian atau request khususnya supaya kami siapkan rekomendasinya?`;
  }

  function updateWaLink(phone, msg) {
    document
      .getElementById("btnOpenWa")
      .setAttribute("href", `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(msg)}`);
  }

  function refreshWaModal() {
    const lead = state.data.leads.find((l) => l.id === state.activeWaLeadId);
    if (!lead) return;
    const msg = buildWaMessage(lead, state.activeWaTemplate);
    document.getElementById("waRecipientMeta").textContent = `Tujuan: ${lead.name} (${lead.phone}) — ${lead.product}`;
    document.getElementById("waMessageText").value = msg;
    updateWaLink(lead.phone, msg);
    document.querySelectorAll("#waTemplateChips .chip").forEach((ch) => {
      ch.classList.toggle("is-active", ch.dataset.template === state.activeWaTemplate);
    });
  }

  function openWaModal(leadId) {
    state.activeWaLeadId = leadId;
    state.activeWaTemplate = "first";
    refreshWaModal();
    openModal("waModal");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("Pesan berhasil disalin!"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Pesan berhasil disalin!");
    } catch (_err) {
      showToast("Salin manual dari kotak pesan ya.");
    }
    document.body.removeChild(ta);
  }

  function downloadCsv(filename, headers, rows) {
    const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`File ${filename} berhasil diunduh.`);
  }

  function askConfirm(message, onYes) {
    document.getElementById("confirmModalMessage").textContent = message;
    state.pendingConfirm = onYes;
    openModal("confirmModal");
  }

  // EVENT LISTENERS
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.getElementById("btnSeeAllCalendar").addEventListener("click", () => switchView("calendar"));
  document.getElementById("btnSeeAllLeads").addEventListener("click", () => switchView("leads"));
  document.getElementById("btnQuickAdd").addEventListener("click", () => {
    if (state.activeView === "leads") openLeadForm(null);
    else openContentForm(null, null);
  });
  document.getElementById("btnDashAddContent").addEventListener("click", () => openContentForm(null, null));
  document.getElementById("btnAddContent").addEventListener("click", () => openContentForm(null, null));
  document.getElementById("btnDashAddLead").addEventListener("click", () => openLeadForm(null));
  document.getElementById("btnAddLead").addEventListener("click", () => openLeadForm(null));
  document.getElementById("btnExportMenu").addEventListener("click", () => openModal("exportModal"));

  document.getElementById("btnDownloadContentCsv").addEventListener("click", () => {
    downloadCsv(
      "kala-kalender-konten.csv",
      ["Tanggal", "Judul Konten", "Platform", "Format", "Pilar", "Status", "Catatan"],
      state.data.contents.map((c) => [c.date, c.title, c.platform, c.format, c.pillar, c.status, c.notes])
    );
    closeModal("exportModal");
  });
  document.getElementById("btnDownloadLeadsCsv").addEventListener("click", () => {
    downloadCsv(
      "kala-daftar-leads.csv",
      ["Nama", "WhatsApp", "Sumber", "Produk", "Estimasi Nilai", "Status", "Jadwal Follow-Up", "Catatan"],
      state.data.leads.map((l) => [l.name, l.phone, l.source, l.product, l.value, l.status, l.followupDate, l.notes])
    );
    closeModal("exportModal");
  });

  document.getElementById("btnResetDemo").addEventListener("click", () => {
    askConfirm("Kembalikan data lokal ke contoh demo awal?", () => {
      state.data = window.KalaStore.resetDemo();
      renderAll();
      showToast("Data demo berhasil dipulihkan.");
    });
  });

  document.getElementById("btnConfirmAction").addEventListener("click", () => {
    const fn = state.pendingConfirm;
    state.pendingConfirm = null;
    closeModal("confirmModal");
    if (typeof fn === "function") fn();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll(".modal-backdrop").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (e.target === b) b.classList.add("is-hidden");
    });
  });

  document.querySelectorAll("[data-cal-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.calMode = btn.dataset.calMode;
      renderCalendar();
    });
  });
  document.getElementById("btnPrevMonth").addEventListener("click", () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear -= 1;
    }
    renderCalendar();
  });
  document.getElementById("btnNextMonth").addEventListener("click", () => {
    state.calMonth += 1;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear += 1;
    }
    renderCalendar();
  });
  document.getElementById("filterContentPlatform").addEventListener("change", (e) => {
    state.filterContentPlatform = e.target.value;
    renderCalendar();
  });
  document.getElementById("filterContentStatus").addEventListener("change", (e) => {
    state.filterContentStatus = e.target.value;
    renderCalendar();
  });
  document.getElementById("leadSearchInput").addEventListener("input", (e) => {
    state.leadSearch = e.target.value;
    renderLeads();
  });
  document.getElementById("filterLeadSource").addEventListener("change", (e) => {
    state.filterLeadSource = e.target.value;
    renderLeads();
  });

  document.getElementById("contentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("contentId").value;
    const payload = {
      id: id || "cnt-" + Date.now(),
      title: document.getElementById("contentTitle").value.trim(),
      date: document.getElementById("contentDate").value,
      platform: document.getElementById("contentPlatform").value,
      format: document.getElementById("contentFormat").value,
      pillar: document.getElementById("contentPillar").value,
      status: document.getElementById("contentStatus").value,
      notes: document.getElementById("contentNotes").value.trim()
    };
    await window.KalaStore.saveContent(payload, state.data);
    closeModal("contentModal");
    renderAll();
    showToast(id ? "Konten diperbarui." : "Konten baru ditambahkan.");
  });

  document.getElementById("leadForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("leadId").value;
    const payload = {
      id: id || "ld-" + Date.now(),
      name: document.getElementById("leadName").value.trim(),
      phone: document.getElementById("leadPhone").value.trim(),
      source: document.getElementById("leadSource").value,
      contentId: document.getElementById("leadContentRef").value,
      product: document.getElementById("leadProduct").value.trim(),
      value: Number(document.getElementById("leadValue").value) || 0,
      status: document.getElementById("leadStatus").value,
      followupDate: document.getElementById("leadFollowupDate").value,
      notes: document.getElementById("leadNotes").value.trim()
    };
    await window.KalaStore.saveLead(payload, state.data);
    closeModal("leadModal");
    renderAll();
    showToast(id ? "Data lead diperbarui." : "Lead baru ditambahkan.");
  });

  document.getElementById("waTemplateChips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-template]");
    if (!chip) return;
    state.activeWaTemplate = chip.dataset.template;
    refreshWaModal();
  });
  document.getElementById("waMessageText").addEventListener("input", (e) => {
    const lead = state.data.leads.find((l) => l.id === state.activeWaLeadId);
    if (lead) updateWaLink(lead.phone, e.target.value);
  });
  document.getElementById("btnCopyWa").addEventListener("click", () => {
    copyText(document.getElementById("waMessageText").value);
  });

  document.addEventListener("click", async (e) => {
    const cycleBtn = e.target.closest("[data-cycle-content]");
    if (cycleBtn) {
      const item = state.data.contents.find((c) => c.id === cycleBtn.dataset.cycleContent);
      if (item) {
        item.status = CONTENT_STATUSES[(CONTENT_STATUSES.indexOf(item.status) + 1) % CONTENT_STATUSES.length];
        await window.KalaStore.saveContent(item, state.data);
        renderAll();
        showToast(`Status konten diubah ke "${item.status}".`);
      }
      return;
    }

    const editContentBtn = e.target.closest("[data-edit-content]");
    if (editContentBtn) {
      openContentForm(editContentBtn.dataset.editContent, null);
      return;
    }

    const addDateBtn = e.target.closest("[data-add-content-date]");
    if (addDateBtn) {
      openContentForm(null, addDateBtn.dataset.addContentDate);
      return;
    }

    const delContentBtn = e.target.closest("[data-delete-content]");
    if (delContentBtn) {
      const id = delContentBtn.dataset.deleteContent;
      askConfirm("Hapus konten ini dari kalender?", async () => {
        await window.KalaStore.deleteContent(id, state.data);
        renderAll();
        showToast("Konten dihapus.");
      });
      return;
    }

    const pillBtn = e.target.closest("[data-lead-pill]");
    if (pillBtn) {
      state.filterLeadStatus = pillBtn.dataset.leadPill;
      renderLeads();
      return;
    }

    const waBtn = e.target.closest("[data-open-wa]");
    if (waBtn) {
      openWaModal(waBtn.dataset.openWa);
      return;
    }

    const editLeadBtn = e.target.closest("[data-edit-lead]");
    if (editLeadBtn) {
      openLeadForm(editLeadBtn.dataset.editLead);
      return;
    }

    const delLeadBtn = e.target.closest("[data-delete-lead]");
    if (delLeadBtn) {
      const id = delLeadBtn.dataset.deleteLead;
      askConfirm("Hapus data lead ini?", async () => {
        await window.KalaStore.deleteLead(id, state.data);
        renderAll();
        showToast("Data lead dihapus.");
      });
    }
  });

  document.addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-lead-status-select]");
    if (sel) {
      const lead = state.data.leads.find((l) => l.id === sel.dataset.leadStatusSelect);
      if (lead) {
        lead.status = sel.value;
        await window.KalaStore.saveLead(lead, state.data);
        renderAll();
        showToast(`Status ${lead.name} diperbarui ke "${lead.status}".`);
      }
    }
  });

  async function init() {
    document.getElementById("adminStorageBadge").textContent = window.KalaStore.isSupabaseEnabled()
      ? "Terhubung Supabase"
      : "Mode Lokal";
    state.data = await window.KalaStore.loadAll();
    renderAll();
  }

  init();
})();
