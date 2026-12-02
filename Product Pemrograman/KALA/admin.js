(function () {
  "use strict";

  const MONTHS_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const DAYS_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const CONTENT_STATUSES = ["Ide", "Produksi", "Terjadwal", "Tayang"];
  const LEAD_STATUSES = ["Baru", "Dihubungi", "Follow-Up", "Closing", "Batal"];
  const FORMAT_THEMES = {
    "Product Video": { color: "#26B581", emoji: "💐" },
    "Quote Image": { color: "#F59321", emoji: "✨" },
    "Story": { color: "#3B5BDB", emoji: "🎨" },
    "UGC Carousel": { color: "#E05288", emoji: "💌" },
    "Poll": { color: "#9B51E0", emoji: "📊" },
    "Lifestyle": { color: "#D97706", emoji: "🎁" }
  };

  const VIEW_META = {
    dashboard: {
      title: "Dashboard Ringkasan",
      sub: "Pantau jadwal konten mingguan, prospek masuk, dan antrean follow-up UMKM."
    },
    calendar: {
      title: "Kalender Konten",
      sub: "Kelola jadwal mingguan (caption, hashtag, engagement goal), bulanan, hingga papan status."
    },
    leads: {
      title: "Pipeline Leads & Follow-Up",
      sub: "Lacak calon pembeli dari tiap konten dan kirim follow-up WhatsApp sekali klik."
    },
    analytics: {
      title: "Analitik Konten & Leads",
      sub: "Evaluasi tren mingguan, kanal sumber prospek terbaik, dan funnel konversi."
    },
    notifications: {
      title: "Notifikasi & Aktivitas",
      sub: "Pantau lead baru, jadwal tayang konten, dan pengingat follow-up hari ini."
    }
  };

  const now = new Date();
  const state = {
    data: { contents: [], leads: [], notifications: [] },
    activeView: "dashboard",
    calMode: "weekly",
    weekStart: window.KalaStore.getMondayOfWeek(now),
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
    const p = iso.split("-");
    if (p.length !== 3) return iso;
    const m = parseInt(p[1], 10) - 1;
    return `${parseInt(p[2], 10)} ${MONTHS_ID[m] ? MONTHS_ID[m].slice(0, 3) : p[1]}`;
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
        return "badge-emerald";
      case "Terjadwal":
      case "Dihubungi":
        return "badge-blue";
      case "Produksi":
      case "Follow-Up":
        return "badge-amber";
      case "Baru":
        return "badge-orange";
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

  function openModal(id) { document.getElementById(id).classList.remove("is-hidden"); }
  function closeModal(id) { document.getElementById(id).classList.add("is-hidden"); }

  function copyText(text, successMsg) {
    const done = () => showToast(successMsg || "Berhasil disalin!");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (_err) {
      showToast("Salin manual ya.");
    }
    document.body.removeChild(ta);
  }

  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".side-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === `view-${viewName}`);
    });
    const meta = VIEW_META[viewName] || VIEW_META.dashboard;
    document.getElementById("topbarTitle").textContent = meta.title;
    document.getElementById("topbarSubtitle").textContent = meta.sub;
    renderAll();
  }

  function updateSidebarCounts() {
    document.getElementById("navContentCount").textContent = state.data.contents.length;
    document.getElementById("navLeadCount").textContent = state.data.leads.length;
    const unread = state.data.notifications.filter((n) => !n.read).length;
    const badge = document.getElementById("navNotifCount");
    badge.textContent = unread;
    badge.classList.toggle("is-hidden", unread === 0);
  }

  function renderDashboard() {
    const todayISO = window.KalaStore.formatDateISO(new Date());
    const weekAheadISO = window.KalaStore.addDaysISO(new Date(), 7);

    const upcomingCount = state.data.contents.filter(
      (c) => c.date >= todayISO && c.date <= weekAheadISO
    ).length;
    const activeLeads = state.data.leads.filter((l) => l.status !== "Closing" && l.status !== "Batal").length;
    const dueFollowups = state.data.leads.filter(
      (l) => (l.status === "Baru" || l.status === "Follow-Up") && (!l.followupDate || l.followupDate <= todayISO)
    ).length;
    const closedLeads = state.data.leads.filter((l) => l.status === "Closing");
    const closedRev = closedLeads.reduce((s, l) => s + (Number(l.value) || 0), 0);
    const rate = state.data.leads.length ? Math.round((closedLeads.length / state.data.leads.length) * 100) : 0;

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Konten 7 Hari ke Depan</div>
        <div class="kpi-value">${upcomingCount}</div>
        <div class="kpi-note">Total ${state.data.contents.length} konten di kalender</div>
      </div>
      <div class="kpi-card is-emerald">
        <div class="kpi-label">Leads Aktif</div>
        <div class="kpi-value">${activeLeads}</div>
        <div class="kpi-note">Dari ${state.data.leads.length} total prospek</div>
      </div>
      <div class="kpi-card is-blue">
        <div class="kpi-label">Perlu Follow-Up</div>
        <div class="kpi-value">${dueFollowups}</div>
        <div class="kpi-note">Jadwal hari ini / terlewat</div>
      </div>
      <div class="kpi-card is-dark">
        <div class="kpi-label">Closing Rate</div>
        <div class="kpi-value">${rate}%</div>
        <div class="kpi-note">Omzet closing ${formatRupiah(closedRev)}</div>
      </div>
    `;

    const upcoming = [...state.data.contents].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    document.getElementById("upcomingContentList").innerHTML = upcoming.length
      ? upcoming
          .map(
            (c) => `
          <div class="list-item">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(c.title)}</p>
              <div class="list-item-meta">
                <span>${formatShortDate(c.date)} &bull; ${escapeHtml(c.time || "12:00")}</span>
                <span>&bull;</span>
                <span>${escapeHtml(c.platform)}</span>
                <span>&bull;</span>
                <span>${escapeHtml(c.goal || c.pillar)}</span>
              </div>
            </div>
            <div class="list-item-actions">
              <button type="button" class="badge badge-clickable ${statusBadgeClass(c.status)}" data-cycle-content="${c.id}" title="Klik untuk ganti status">
                ${escapeHtml(c.status)}
              </button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Belum ada konten terjadwal.</div>`;

    const queue = state.data.leads
      .filter((l) => l.status === "Baru" || l.status === "Follow-Up" || l.status === "Dihubungi")
      .sort((a, b) => (a.followupDate || "9999-99-99").localeCompare(b.followupDate || "9999-99-99"))
      .slice(0, 5);

    document.getElementById("followupLeadsList").innerHTML = queue.length
      ? queue
          .map(
            (l) => `
          <div class="list-item">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(l.name)} — ${escapeHtml(l.product)}</p>
              <div class="list-item-meta">
                <span class="badge ${statusBadgeClass(l.status)}">${escapeHtml(l.status)}</span>
                <span>${escapeHtml(l.source)}</span>
                <span>&bull;</span>
                <span>Follow-up: ${formatShortDate(l.followupDate)}</span>
              </div>
            </div>
            <div class="list-item-actions">
              <button type="button" class="btn btn-emerald btn-xs" data-open-wa="${l.id}">Sapa WA</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Semua prospek sudah ditindaklanjuti!</div>`;

    const recentNotif = state.data.notifications.slice(0, 4);
    document.getElementById("dashboardActivityList").innerHTML = recentNotif.length
      ? recentNotif
          .map(
            (n) => `
          <div class="list-item ${n.read ? "" : "is-unread"}">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(n.title)}</p>
              <div class="list-item-meta"><span>${escapeHtml(n.message)}</span><span>&bull;</span><span>${escapeHtml(n.time)}</span></div>
            </div>
            ${n.read ? `<span class="badge badge-neutral">Dibaca</span>` : `<button type="button" class="btn btn-secondary btn-xs" data-mark-read="${n.id}">Tandai Dibaca</button>`}
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Belum ada aktivitas.</div>`;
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
    const isWeekly = state.calMode === "weekly";
    const isMonth = state.calMode === "month";

    document.getElementById("calendarWeeklyView").classList.toggle("is-hidden", !isWeekly);
    document.getElementById("weekControls").classList.toggle("is-hidden", !isWeekly);
    document.getElementById("calendarMonthView").classList.toggle("is-hidden", !isMonth);
    document.getElementById("monthControls").classList.toggle("is-hidden", !isMonth);
    document.getElementById("calendarBoardView").classList.toggle("is-hidden", isWeekly || isMonth);

    document.querySelectorAll("[data-cal-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.calMode === state.calMode);
    });

    if (isWeekly) {
      const ws = state.weekStart;
      const we = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 6);
      const weekNum = Math.ceil(ws.getDate() / 7);
      document.getElementById("weeklyBrandLabel").textContent = window.KalaConfig.UMKM_NAME;
      document.getElementById("currentWeekLabel").textContent = `${formatShortDate(window.KalaStore.formatDateISO(ws))} – ${formatShortDate(window.KalaStore.formatDateISO(we))}`;
      document.getElementById("weeklyMetaStrip").innerHTML = `
        <div>Minggu: <span>Ke-${weekNum}</span></div>
        <div>Bulan: <span>${MONTHS_ID[ws.getMonth()]}</span></div>
        <div>Tahun: <span>${ws.getFullYear()}</span></div>
      `;

      const rows = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i);
        const iso = window.KalaStore.formatDateISO(d);
        const dayName = DAYS_ID[i];
        const dayItems = filtered.filter((c) => c.date === iso);

        if (dayItems.length === 0) {
          rows.push(`
            <div class="weekly-row">
              <div class="w-day-pill">${dayName}<small>${formatShortDate(iso)}</small></div>
              <div class="w-empty-slot">
                <span>Belum ada konten terjadwal pada hari ${dayName}.</span>
                <button type="button" class="btn btn-primary btn-xs" data-add-content-date="${iso}">+ Jadwalkan</button>
              </div>
            </div>
          `);
        } else {
          dayItems.forEach((c) => {
            const theme = FORMAT_THEMES[c.format] || { color: "#F59321", emoji: "✨" };
            rows.push(`
              <div class="weekly-row">
                <div class="w-day-pill">${dayName}<small>${formatShortDate(iso)}</small></div>
                <div class="w-cell is-center">
                  <div class="w-platform-name">${escapeHtml(c.platform)}</div>
                  <div class="w-platform-time">${escapeHtml(c.time || "12:00")} WIB</div>
                  <button type="button" class="badge badge-clickable ${statusBadgeClass(c.status)}" style="margin-top:5px;" data-cycle-content="${c.id}">${escapeHtml(c.status)}</button>
                </div>
                <div class="w-thumb" style="background:${c.thumbColor || theme.color};" title="${escapeHtml(c.format)}">${c.thumbEmoji || theme.emoji}</div>
                <div class="w-cell is-center">
                  <strong>${escapeHtml(c.format)}</strong>
                  <span class="muted-sm">${escapeHtml(c.pillar)}</span>
                </div>
                <div class="w-cell">
                  <strong style="margin-bottom:3px;">${escapeHtml(c.title)}</strong>
                  <div class="w-caption">${escapeHtml(c.caption || "-")}</div>
                </div>
                <div class="w-cell is-center">
                  <div class="w-hashtags">${escapeHtml(c.hashtags || "#UMKM")}</div>
                </div>
                <div class="w-cell is-goal">${escapeHtml(c.goal || "Increase Engagement")}</div>
                <div class="w-actions">
                  <button type="button" class="btn btn-secondary btn-xs" data-copy-caption="${c.id}" title="Salin caption & hashtag">Salin</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-edit-content="${c.id}">Edit</button>
                </div>
              </div>
            `);
          });
        }
      }
      document.getElementById("weeklyRowsContainer").innerHTML = rows.join("");
      return;
    }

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
        const pills = dayItems
          .map(
            (c) => `<button type="button" class="cal-pill st-${escapeHtml(c.status)}" data-edit-content="${c.id}" title="${escapeHtml(c.title)}">${escapeHtml(c.title)}</button>`
          )
          .join("");

        cells.push(`
          <div class="cal-cell ${outside ? "is-outside" : ""} ${isToday ? "is-today" : ""}">
            <div class="cal-day-header">
              <span>${d.getDate()}</span>
              <button type="button" class="cal-add-mini" data-add-content-date="${iso}" title="Tambah konten">+</button>
            </div>
            ${pills}
          </div>
        `);
      }
      document.getElementById("calendarGrid").innerHTML = cells.join("");
      return;
    }

    // Board view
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
                <p>${escapeHtml(c.caption || c.format)}</p>
                <div class="card-foot">
                  <span>${escapeHtml(c.goal || c.pillar)}</span>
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
        (p) => `<button type="button" class="pill-filter ${state.filterLeadStatus === p.key ? "is-active" : ""}" data-lead-pill="${p.key}">${escapeHtml(p.label)}</button>`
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
    if (!filtered.length) {
      tbody.innerHTML = "";
      emptyEl.classList.remove("is-hidden");
      return;
    }
    emptyEl.classList.add("is-hidden");

    tbody.innerHTML = filtered
      .map((l) => {
        const linked = state.data.contents.find((c) => c.id === l.contentId);
        const options = LEAD_STATUSES.map(
          (st) => `<option value="${st}" ${l.status === st ? "selected" : ""}>${st}</option>`
        ).join("");
        return `
          <tr>
            <td>
              <div class="lead-name">${escapeHtml(l.name)}</div>
              <div class="lead-sub">${escapeHtml(l.phone)}</div>
            </td>
            <td>
              <span class="badge badge-orange">${escapeHtml(l.source)}</span>
              ${linked ? `<div class="lead-sub">${escapeHtml(linked.title)}</div>` : ""}
            </td>
            <td>
              <div>${escapeHtml(l.product)}</div>
              ${l.notes ? `<div class="lead-sub">${escapeHtml(l.notes)}</div>` : ""}
            </td>
            <td class="num">${formatRupiah(l.value)}</td>
            <td>${formatShortDate(l.followupDate)}</td>
            <td>
              <select class="status-select" data-lead-status-select="${l.id}" aria-label="Status ${escapeHtml(l.name)}">${options}</select>
            </td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn-emerald btn-xs" data-open-wa="${l.id}">WA</button>
                <button type="button" class="btn btn-secondary btn-xs" data-edit-lead="${l.id}">Edit</button>
                <button type="button" class="btn btn-ghost btn-xs" data-delete-lead="${l.id}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAnalytics() {
    const leads = state.data.leads;
    const contents = state.data.contents;
    const closed = leads.filter((l) => l.status === "Closing");
    const totalPipeline = leads.filter((l) => l.status !== "Batal").reduce((s, l) => s + (Number(l.value) || 0), 0);
    const closedRev = closed.reduce((s, l) => s + (Number(l.value) || 0), 0);
    const avgOrder = closed.length ? Math.round(closedRev / closed.length) : 0;
    const published = contents.filter((c) => c.status === "Tayang").length;

    document.getElementById("analyticsKpiGrid").innerHTML = `
      <div class="kpi-card is-emerald">
        <div class="kpi-label">Total Omzet Closing</div>
        <div class="kpi-value">${formatRupiah(closedRev)}</div>
        <div class="kpi-note">${closed.length} transaksi berhasil</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Potensi Pipeline Aktif</div>
        <div class="kpi-value">${formatRupiah(totalPipeline)}</div>
        <div class="kpi-note">Total nilai prospek non-batal</div>
      </div>
      <div class="kpi-card is-blue">
        <div class="kpi-label">Rata-Rata Nilai Closing</div>
        <div class="kpi-value">${formatRupiah(avgOrder)}</div>
        <div class="kpi-note">Per pelanggan closing</div>
      </div>
      <div class="kpi-card is-dark">
        <div class="kpi-label">Konten Sudah Tayang</div>
        <div class="kpi-value">${published} / ${contents.length}</div>
        <div class="kpi-note">Realisasi jadwal kalender</div>
      </div>
    `;

    // 7-day trend chart
    const ws = state.weekStart;
    const dayStats = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i);
      const iso = window.KalaStore.formatDateISO(d);
      dayStats.push({
        label: DAYS_ID[i].slice(0, 3),
        cCount: contents.filter((c) => c.date === iso).length,
        lCount: leads.filter((l) => l.followupDate === iso).length
      });
    }
    const maxBar = Math.max(1, ...dayStats.map((x) => Math.max(x.cCount, x.lCount)));
    document.getElementById("weeklyTrendChart").innerHTML = dayStats
      .map((s) => {
        const ch = Math.max(8, Math.round((s.cCount / maxBar) * 110));
        const lh = Math.max(8, Math.round((s.lCount / maxBar) * 110));
        return `
          <div class="chart-col">
            <div class="chart-bars">
              <div class="chart-bar is-content" style="height:${s.cCount ? ch : 6}px;" title="${s.cCount} konten"></div>
              <div class="chart-bar is-lead" style="height:${s.lCount ? lh : 6}px;" title="${s.lCount} leads"></div>
            </div>
            <span class="chart-label">${s.label}</span>
          </div>
        `;
      })
      .join("");

    // Channel breakdown
    const channels = ["Instagram", "TikTok", "WhatsApp", "Shopee", "Referral"];
    const maxCh = Math.max(1, ...channels.map((ch) => leads.filter((l) => l.source === ch).length));
    document.getElementById("analyticsChannelBars").innerHTML = channels
      .map((ch) => {
        const items = leads.filter((l) => l.source === ch);
        const cClosed = items.filter((l) => l.status === "Closing").length;
        const pct = Math.round((items.length / maxCh) * 100);
        return `
          <div>
            <div class="bar-row-top"><span>${ch}</span><span>${items.length} lead (${cClosed} closing)</span></div>
            <div class="bar-track"><div class="bar-fill is-emerald" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join("");

    // Funnel
    const funnelStages = ["Baru", "Dihubungi", "Follow-Up", "Closing"];
    const maxF = Math.max(1, leads.length);
    document.getElementById("analyticsFunnelBars").innerHTML = funnelStages
      .map((st) => {
        const count = leads.filter((l) => l.status === st).length;
        const pct = Math.round((count / maxF) * 100);
        return `
          <div>
            <div class="bar-row-top"><span>${st}</span><span>${count} prospek (${pct}%)</span></div>
            <div class="bar-track"><div class="bar-fill is-blue" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join("");

    // Goals
    const goals = [
      "Drive Sales",
      "Increase Engagement",
      "Boost Awareness",
      "Foster Community",
      "Enhance Interactivity",
      "Build Brand Lifestyle"
    ];
    const maxG = Math.max(1, ...goals.map((g) => contents.filter((c) => c.goal === g).length));
    document.getElementById("analyticsGoalBars").innerHTML = goals
      .map((g) => {
        const count = contents.filter((c) => c.goal === g).length;
        const pct = Math.round((count / maxG) * 100);
        return `
          <div>
            <div class="bar-row-top"><span>${g}</span><span>${count} konten</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join("");
  }

  function renderNotifications() {
    const list = state.data.notifications;
    document.getElementById("notificationsFullList").innerHTML = list.length
      ? list
          .map(
            (n) => `
          <div class="list-item ${n.read ? "" : "is-unread"}">
            <div class="list-item-main">
              <p class="list-item-title">${escapeHtml(n.title)}</p>
              <div class="list-item-meta"><span>${escapeHtml(n.message)}</span><span>&bull;</span><span>${escapeHtml(n.time)}</span></div>
            </div>
            <div class="list-item-actions">
              ${n.read ? `<span class="badge badge-neutral">Sudah Dibaca</span>` : `<button type="button" class="btn btn-primary btn-xs" data-mark-read="${n.id}">Tandai Dibaca</button>`}
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Tidak ada notifikasi.</div>`;
  }

  function renderAll() {
    updateSidebarCounts();
    renderDashboard();
    renderCalendar();
    renderLeads();
    renderAnalytics();
    renderNotifications();
  }

  // MODALS
  function openContentForm(contentId, prefillDate) {
    document.getElementById("contentForm").reset();
    const existing = contentId ? state.data.contents.find((c) => c.id === contentId) : null;
    document.getElementById("contentModalTitle").textContent = existing ? "Edit Konten" : "Tambah Konten";
    document.getElementById("contentId").value = existing ? existing.id : "";
    document.getElementById("contentTitle").value = existing ? existing.title : "";
    document.getElementById("contentDate").value = existing
      ? existing.date
      : prefillDate || window.KalaStore.formatDateISO(new Date());
    document.getElementById("contentTime").value = existing ? existing.time || "12:00" : "12:00";
    document.getElementById("contentPlatform").value = existing ? existing.platform : "Instagram";
    document.getElementById("contentFormat").value = existing ? existing.format : "Product Video";
    document.getElementById("contentGoal").value = existing ? existing.goal || "Increase Engagement" : "Increase Engagement";
    document.getElementById("contentStatus").value = existing ? existing.status : "Terjadwal";
    document.getElementById("contentCaption").value = existing ? existing.caption || "" : "";
    document.getElementById("contentHashtags").value = existing ? existing.hashtags || "" : "";
    document.getElementById("contentPillar").value = existing ? existing.pillar || "Promosi" : "Promosi";
    openModal("contentModal");
  }

  function openLeadForm(leadId) {
    document.getElementById("leadForm").reset();
    const existing = leadId ? state.data.leads.find((l) => l.id === leadId) : null;
    document.getElementById("leadContentRef").innerHTML =
      `<option value="">— Tidak ditautkan ke konten —</option>` +
      state.data.contents
        .map(
          (c) => `<option value="${c.id}" ${existing && c.id === existing.contentId ? "selected" : ""}>[${escapeHtml(c.platform)}] ${escapeHtml(c.title)}</option>`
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

  function buildWaMessage(lead, tpl) {
    const n = lead.name || "Kak";
    const p = lead.product || "produk kami";
    if (tpl === "reminder") {
      return `Halo Kak ${n}, izin follow-up pesan sebelumnya terkait ${p} ya Kak. Apakah masih jadi rencana order minggu ini? Kabari saja kalau mau tanya warna atau estimasi jadi ya Kak.`;
    }
    if (tpl === "closing") {
      return `Halo Kak ${n}, mau mengabari kalau slot PO minggu ini untuk ${p} masih tersedia beberapa slot lagi ya Kak. Kalau ingin diamankan hari ini, boleh langsung kirim detail request-nya di sini.`;
    }
    return `Halo Kak ${n}, terima kasih sudah menghubungi kami dari ${lead.source}! Untuk ${p}, boleh dibantu info tanggal pemakaian atau request khususnya supaya kami siapkan rekomendasinya?`;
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

  // LISTENERS
  document.querySelectorAll(".side-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.getElementById("btnSeeAllCalendar").addEventListener("click", () => switchView("calendar"));
  document.getElementById("btnSeeAllLeads").addEventListener("click", () => switchView("leads"));
  document.getElementById("btnSeeAllNotif").addEventListener("click", () => switchView("notifications"));

  document.getElementById("btnTopAddContent").addEventListener("click", () => openContentForm(null, null));
  document.getElementById("btnTopAddLead").addEventListener("click", () => openLeadForm(null));
  document.getElementById("btnAddLead").addEventListener("click", () => openLeadForm(null));
  document.getElementById("btnExportMenu").addEventListener("click", () => openModal("exportModal"));

  document.getElementById("btnDownloadContentCsv").addEventListener("click", () => {
    downloadCsv(
      "kala-kalender-konten.csv",
      ["Tanggal", "Jam", "Judul", "Platform", "Format", "Caption", "Hashtags", "Engagement Goal", "Status"],
      state.data.contents.map((c) => [c.date, c.time, c.title, c.platform, c.format, c.caption, c.hashtags, c.goal, c.status])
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

  document.getElementById("btnMarkAllRead").addEventListener("click", () => {
    state.data.notifications.forEach((n) => { n.read = true; });
    window.KalaStore.saveNotifications(state.data);
    renderAll();
    showToast("Semua notifikasi ditandai sudah dibaca.");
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
  document.getElementById("btnPrevWeek").addEventListener("click", () => {
    state.weekStart = new Date(state.weekStart.getFullYear(), state.weekStart.getMonth(), state.weekStart.getDate() - 7);
    renderCalendar();
  });
  document.getElementById("btnNextWeek").addEventListener("click", () => {
    state.weekStart = new Date(state.weekStart.getFullYear(), state.weekStart.getMonth(), state.weekStart.getDate() + 7);
    renderCalendar();
  });
  document.getElementById("btnPrevMonth").addEventListener("click", () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
    renderCalendar();
  });
  document.getElementById("btnNextMonth").addEventListener("click", () => {
    state.calMonth += 1;
    if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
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
    const fmt = document.getElementById("contentFormat").value;
    const theme = FORMAT_THEMES[fmt] || { color: "#F59321", emoji: "✨" };
    const payload = {
      id: id || "cnt-" + Date.now(),
      title: document.getElementById("contentTitle").value.trim(),
      date: document.getElementById("contentDate").value,
      time: document.getElementById("contentTime").value || "12:00",
      platform: document.getElementById("contentPlatform").value,
      format: fmt,
      pillar: document.getElementById("contentPillar").value,
      caption: document.getElementById("contentCaption").value.trim(),
      hashtags: document.getElementById("contentHashtags").value.trim(),
      goal: document.getElementById("contentGoal").value,
      status: document.getElementById("contentStatus").value,
      thumbColor: theme.color,
      thumbEmoji: theme.emoji
    };
    await window.KalaStore.saveContent(payload, state.data, !id);
    closeModal("contentModal");
    renderAll();
    showToast(id ? "Konten diperbarui." : "Konten baru dijadwalkan!");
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
    await window.KalaStore.saveLead(payload, state.data, !id);
    closeModal("leadModal");
    renderAll();
    showToast(id ? "Data lead diperbarui." : "Lead baru dicatat!");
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
    copyText(document.getElementById("waMessageText").value, "Pesan WA berhasil disalin!");
  });

  document.addEventListener("click", async (e) => {
    const cycleBtn = e.target.closest("[data-cycle-content]");
    if (cycleBtn) {
      const item = state.data.contents.find((c) => c.id === cycleBtn.dataset.cycleContent);
      if (item) {
        item.status = CONTENT_STATUSES[(CONTENT_STATUSES.indexOf(item.status) + 1) % CONTENT_STATUSES.length];
        await window.KalaStore.saveContent(item, state.data, false);
        renderAll();
        showToast(`Status konten diubah ke "${item.status}".`);
      }
      return;
    }

    const copyCap = e.target.closest("[data-copy-caption]");
    if (copyCap) {
      const item = state.data.contents.find((c) => c.id === copyCap.dataset.copyCaption);
      if (item) {
        copyText(`${item.caption || item.title}\n\n${item.hashtags || ""}`.trim(), "Caption & hashtag disalin!");
      }
      return;
    }

    const editContentBtn = e.target.closest("[data-edit-content]");
    if (editContentBtn) { openContentForm(editContentBtn.dataset.editContent, null); return; }

    const addDateBtn = e.target.closest("[data-add-content-date]");
    if (addDateBtn) { openContentForm(null, addDateBtn.dataset.addContentDate); return; }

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
    if (pillBtn) { state.filterLeadStatus = pillBtn.dataset.leadPill; renderLeads(); return; }

    const waBtn = e.target.closest("[data-open-wa]");
    if (waBtn) { openWaModal(waBtn.dataset.openWa); return; }

    const editLeadBtn = e.target.closest("[data-edit-lead]");
    if (editLeadBtn) { openLeadForm(editLeadBtn.dataset.editLead); return; }

    const delLeadBtn = e.target.closest("[data-delete-lead]");
    if (delLeadBtn) {
      const id = delLeadBtn.dataset.deleteLead;
      askConfirm("Hapus data lead ini?", async () => {
        await window.KalaStore.deleteLead(id, state.data);
        renderAll();
        showToast("Data lead dihapus.");
      });
      return;
    }

    const readBtn = e.target.closest("[data-mark-read]");
    if (readBtn) {
      const n = state.data.notifications.find((item) => item.id === readBtn.dataset.markRead);
      if (n) {
        n.read = true;
        window.KalaStore.saveNotifications(state.data);
        renderAll();
      }
    }
  });

  document.addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-lead-status-select]");
    if (sel) {
      const lead = state.data.leads.find((l) => l.id === sel.dataset.leadStatusSelect);
      if (lead) {
        lead.status = sel.value;
        await window.KalaStore.saveLead(lead, state.data, false);
        renderAll();
        showToast(`Status ${lead.name} diperbarui ke "${lead.status}".`);
      }
    }
  });

  async function init() {
    document.getElementById("adminStorageBadge").textContent = window.KalaStore.isSupabaseEnabled()
      ? "● Terhubung Supabase"
      : "● Mode Lokal Aktif";
    state.data = await window.KalaStore.loadAll();
    renderAll();
  }

  init();
})();
