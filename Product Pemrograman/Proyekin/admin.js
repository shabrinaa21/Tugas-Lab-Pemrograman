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

  const state = {
    projects: [],
    applications: [],
    payments: [],
    panel: "overview"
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

  function readLocalDB() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && Array.isArray(raw.projects)) return raw;
    } catch (_) {
      // Ignore error
    }
    return { projects: [], applications: [], payments: [] };
  }

  function writeLocalDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  async function initAuth() {
    if (!sb) {
      $("#loginHint").textContent = "Supabase belum dikonfigurasi di config.js. Kamu dapat langsung masuk dalam Mode Demo Lokal.";
      $("#demoEnterBtn").hidden = false;
      $("#demoEnterBtn").onclick = () => enterDashboard(false);
      $("#loginForm").onsubmit = (e) => {
        e.preventDefault();
        enterDashboard(false);
      };
      return;
    }

    const { data } = await sb.auth.getSession();
    if (data?.session) {
      const allowed = await verifyAdminRole(data.session.user.id);
      if (allowed) {
        enterDashboard(true);
        return;
      }
    }

    $("#loginForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const btn = $("#loginBtn");
      btn.disabled = true;
      btn.textContent = "Memeriksa akun...";

      const { data: authData, error } = await sb.auth.signInWithPassword({
        email: String(fd.get("email") || "").trim(),
        password: String(fd.get("password") || "")
      });

      if (error || !authData.user) {
        toast(error?.message || "Login gagal.");
        btn.disabled = false;
        btn.textContent = "Masuk ke Dashboard →";
        return;
      }

      const allowed = await verifyAdminRole(authData.user.id);
      if (!allowed) {
        await sb.auth.signOut();
        toast("Akun ini belum terdaftar di tabel admin_users.");
        btn.disabled = false;
        btn.textContent = "Masuk ke Dashboard →";
        return;
      }

      enterDashboard(true);
    };
  }

  async function verifyAdminRole(userId) {
    const { data } = await sb.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
    return Boolean(data);
  }

  async function enterDashboard(isLive) {
    $("#loginScreen").hidden = true;
    $("#adminApp").hidden = false;
    const pill = $("#adminDbPill");
    if (isLive) {
      pill.classList.add("live");
      $("#adminDbText").textContent = "Supabase Live";
    } else {
      pill.classList.remove("live");
      $("#adminDbText").textContent = "Mode Demo Lokal";
    }
    await loadAllData();
  }

  async function loadAllData() {
    if (sb) {
      const [pRes, aRes, payRes] = await Promise.all([
        sb.from("projects").select("*").order("created_at", { ascending: false }),
        sb.from("applications").select("*").order("created_at", { ascending: false }),
        sb.from("payments").select("*").order("created_at", { ascending: false })
      ]);
      state.projects = pRes.data || [];
      state.applications = aRes.data || [];
      state.payments = payRes.data || [];
    } else {
      const db = readLocalDB();
      state.projects = db.projects || [];
      state.applications = db.applications || [];
      state.payments = db.payments || [];
    }
    renderAll();
  }

  function projectMap() {
    const map = new Map();
    state.projects.forEach((p) => map.set(p.id, p));
    return map;
  }

  function renderAll() {
    const pMap = projectMap();
    const activeProjects = state.projects.filter((p) => p.is_active !== false).length;
    const pendingPays = state.applications.filter((a) => a.payment_status === "pending" || a.status === "payment_pending").length;
    const paidSum = state.payments
      .filter((pay) => pay.status === "paid" || pay.status === "released")
      .reduce((acc, pay) => acc + Number(pay.total_amount || 0), 0);

    $("#kpiProjects").textContent = activeProjects;
    $("#kpiApps").textContent = state.applications.length;
    $("#kpiPendingPay").textContent = pendingPays;
    $("#kpiRevenue").textContent = rp(paidSum);

    renderOverview(pMap);
    renderApplications(pMap);
    renderPayments(pMap);
    renderProjects();
  }

  function renderOverview(pMap) {
    const rows = state.applications.slice(0, 8);
    const tbody = $("#overviewRows");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--muted)">Belum ada aplikasi proyek masuk.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows
      .map((a) => {
        const proj = pMap.get(a.project_id) || {};
        return `
          <tr>
            <td><span class="app-code">${esc(a.application_code)}</span></td>
            <td><b>${esc(proj.title || "Proyek")}</b><br><small style="color:var(--muted)">${esc(a.student_name)} · ${esc(a.university)}</small></td>
            <td><span class="status-chip ${esc(a.status)}">${esc(a.status)}</span></td>
            <td><span class="status-chip ${esc(a.payment_status)}">${esc(a.payment_status)}</span></td>
            <td><button class="btn sm line-dark" type="button" data-review="${esc(a.id)}">Review &amp; Testimoni</button></td>
          </tr>
        `;
      })
      .join("");
    bindReviewButtons();
  }

  function renderApplications(pMap) {
    const q = $("#appSearch").value.trim().toLowerCase();
    const st = $("#appStatusFilter").value;
    const list = state.applications.filter((a) => {
      if (st && a.status !== st) return false;
      const proj = pMap.get(a.project_id) || {};
      if (q) {
        const hay = `${a.application_code} ${a.student_name} ${a.student_email} ${proj.title || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $("#applicationRows");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted)">Tidak ada data aplikasi yang cocok.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((a) => {
        const proj = pMap.get(a.project_id) || {};
        return `
          <tr>
            <td>
              <span class="app-code">${esc(a.application_code)}</span><br>
              <small style="color:var(--muted)">${new Date(a.created_at).toLocaleDateString("id-ID")}</small>
            </td>
            <td>
              <b>${esc(a.student_name)}</b><br>
              <small style="color:var(--muted)">${esc(a.student_email)}<br>${esc(a.student_phone)} · ${esc(a.university)}</small>
            </td>
            <td>
              <b>${esc(proj.title || "Proyek")}</b><br>
              <small style="color:var(--muted)">${Number(proj.budget_amount) > 0 ? rp(proj.budget_amount) : "Proyek Sosial"}</small>
            </td>
            <td>
              ${a.submission_url ? `<a href="${esc(a.submission_url)}" target="_blank" rel="noopener noreferrer">Buka Hasil Kerja ↗</a><br>` : "<small style=\"color:var(--muted)\">Belum disubmit</small><br>"}
              ${a.client_testimonial ? `<small>“${esc(a.client_testimonial)}” (${a.client_rating || 5}★)</small>` : ""}
            </td>
            <td>
              <span class="status-chip ${esc(a.status)}">${esc(a.status)}</span><br>
              <small style="color:var(--muted)">Bayar: ${esc(a.payment_status)}</small>
            </td>
            <td>
              <button class="btn sm violet" type="button" data-review="${esc(a.id)}">Review</button>
            </td>
          </tr>
        `;
      })
      .join("");
    bindReviewButtons();
  }

  function renderPayments(pMap) {
    const q = $("#paySearch").value.trim().toLowerCase();
    const st = $("#payStatusFilter").value;
    const list = state.payments.filter((p) => {
      if (st && p.status !== st) return false;
      if (q) {
        const hay = `${p.invoice_code} ${p.payer_name} ${p.payer_email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $("#paymentRows");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted)">Belum ada transaksi pembayaran tercatat.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((pay) => {
        const proj = pMap.get(pay.project_id) || {};
        return `
          <tr>
            <td>
              <span class="app-code">${esc(pay.invoice_code)}</span><br>
              <small style="color:var(--muted)">${new Date(pay.created_at).toLocaleString("id-ID")}</small>
            </td>
            <td>
              <b>${esc(pay.payer_name)}</b><br>
              <small style="color:var(--muted)">${esc(proj.title || pay.payment_type)}<br>${esc(pay.payer_email)}</small>
            </td>
            <td>
              <b>${esc(pay.payment_channel)}</b><br>
              <small style="color:var(--muted)">Ref: ${esc(pay.payment_reference || "-")}</small>
            </td>
            <td>
              <b>${rp(pay.total_amount)}</b><br>
              <small style="color:var(--muted)">Pokok ${rp(pay.amount)} + Fee ${rp(pay.platform_fee)}</small>
            </td>
            <td><span class="status-chip ${esc(pay.status)}">${esc(pay.status)}</span></td>
            <td style="display:flex;gap:6px;flex-wrap:wrap">
              ${
                pay.status === "pending" || pay.status === "unpaid"
                  ? `<button class="btn sm emerald" type="button" data-mark-paid="${esc(pay.invoice_code)}">Tandai Lunas</button>`
                  : ""
              }
              ${
                pay.status === "paid" && pay.payment_type === "project_escrow"
                  ? `<button class="btn sm violet" type="button" data-release="${esc(pay.id)}">Cairkan ke Mahasiswa</button>`
                  : ""
              }
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-mark-paid]").forEach((btn) => {
      btn.onclick = () => markInvoicePaid(btn.dataset.markPaid);
    });
    tbody.querySelectorAll("[data-release]").forEach((btn) => {
      btn.onclick = () => releaseEscrow(btn.dataset.release);
    });
  }

  function renderProjects() {
    const tbody = $("#projectRows");
    tbody.innerHTML = state.projects
      .map(
        (p) => `
          <tr>
            <td><b>${esc(p.emoji || "🚀")} ${esc(p.title)}</b><br><small style="color:var(--muted)">${esc(p.location)} · ${p.estimated_hours} jam</small></td>
            <td><b>${esc(p.partner_name)}</b><br><small style="color:var(--muted)">${esc(p.partner_type)} · ${esc(p.partner_contact)}</small></td>
            <td>${esc(p.category)} · ${esc(p.level)}</td>
            <td>${Number(p.budget_amount) > 0 ? rp(p.budget_amount) : "Sosial (Rp0)"}</td>
            <td>${p.slots_filled} / ${p.slots_total}</td>
            <td>
              <button class="btn sm ${p.is_active !== false ? "emerald" : "line-dark"}" type="button" data-toggle-proj="${esc(p.id)}">
                ${p.is_active !== false ? "Aktif" : "Nonaktif"}
              </button>
            </td>
          </tr>
        `
      )
      .join("");

    tbody.querySelectorAll("[data-toggle-proj]").forEach((btn) => {
      btn.onclick = () => toggleProjectActive(btn.dataset.toggleProj);
    });
  }

  function bindReviewButtons() {
    $$("[data-review]").forEach((btn) => {
      btn.onclick = () => {
        const app = state.applications.find((a) => a.id === btn.dataset.review);
        if (!app) return;
        $("#rvAppId").value = app.id;
        $("#rvSubtitle").textContent = `${app.application_code} · ${app.student_name}`;
        $("#rvStatus").value = app.status;
        $("#rvRating").value = String(app.client_rating || 5);
        $("#rvTestimonial").value = app.client_testimonial || "";
        $("#reviewModal").hidden = false;
      };
    });
  }

  async function markInvoicePaid(invoiceCode) {
    if (sb) {
      const { error } = await sb.rpc("confirm_payment", { p_invoice_code: invoiceCode, p_payment_reference: "ADMIN-VERIFIED" });
      if (error) {
        toast(error.message);
        return;
      }
    } else {
      const db = readLocalDB();
      const pay = db.payments.find((p) => p.invoice_code === invoiceCode);
      if (pay) {
        pay.status = "paid";
        pay.payment_reference = "ADMIN-VERIFIED";
        pay.paid_at = new Date().toISOString();
        if (pay.application_id) {
          const app = db.applications.find((a) => a.id === pay.application_id);
          if (app) {
            app.payment_status = "paid";
            app.status = "paid";
          }
        }
        writeLocalDB(db);
      }
    }
    toast(`Invoice ${invoiceCode} ditandai lunas.`);
    await loadAllData();
  }

  async function releaseEscrow(paymentId) {
    if (sb) {
      const pay = state.payments.find((p) => p.id === paymentId);
      const { error } = await sb
        .from("payments")
        .update({ status: "released", released_at: new Date().toISOString() })
        .eq("id", paymentId);
      if (error) {
        toast(error.message);
        return;
      }
      if (pay?.application_id) {
        await sb.from("applications").update({ payment_status: "released", status: "paid" }).eq("id", pay.application_id);
      }
    } else {
      const db = readLocalDB();
      const pay = db.payments.find((p) => p.id === paymentId);
      if (pay) {
        pay.status = "released";
        pay.released_at = new Date().toISOString();
        if (pay.application_id) {
          const app = db.applications.find((a) => a.id === pay.application_id);
          if (app) {
            app.payment_status = "released";
            app.status = "paid";
          }
        }
        writeLocalDB(db);
      }
    }
    toast("Dana escrow berhasil dicairkan ke mahasiswa!");
    await loadAllData();
  }

  async function toggleProjectActive(projectId) {
    const cur = state.projects.find((p) => p.id === projectId);
    if (!cur) return;
    const next = cur.is_active === false;

    if (sb) {
      const { error } = await sb.from("projects").update({ is_active: next }).eq("id", projectId);
      if (error) {
        toast(error.message);
        return;
      }
    } else {
      const db = readLocalDB();
      const p = db.projects.find((x) => x.id === projectId);
      if (p) p.is_active = next;
      writeLocalDB(db);
    }
    toast(`Status proyek diubah menjadi ${next ? "Aktif" : "Nonaktif"}.`);
    await loadAllData();
  }

  function initAdminUI() {
    $$(".admin-nav button").forEach((btn) => {
      btn.onclick = () => {
        $$(".admin-nav button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const panel = btn.dataset.panel;
        $$("[data-section]").forEach((s) => {
          s.hidden = s.dataset.section !== panel;
        });
        $("#panelTitle").textContent = btn.textContent.replace(/^[^\w]+/, "").trim();
      };
    });

    $$("[data-close-modal]").forEach((b) => {
      b.onclick = () => {
        document.getElementById(b.dataset.closeModal).hidden = true;
      };
    });

    $("#reviewForm").onsubmit = async (e) => {
      e.preventDefault();
      const id = $("#rvAppId").value;
      const status = $("#rvStatus").value;
      const rating = Number($("#rvRating").value);
      const testimonial = $("#rvTestimonial").value.trim();

      if (sb) {
        const { error } = await sb
          .from("applications")
          .update({ status, client_rating: rating, client_testimonial: testimonial })
          .eq("id", id);
        if (error) {
          toast(error.message);
          return;
        }
      } else {
        const db = readLocalDB();
        const app = db.applications.find((a) => a.id === id);
        if (app) {
          app.status = status;
          app.client_rating = rating;
          app.client_testimonial = testimonial;
          app.updated_at = new Date().toISOString();
          writeLocalDB(db);
        }
      }
      $("#reviewModal").hidden = true;
      toast("Review & testimoni berhasil disimpan.");
      await loadAllData();
    };

    $("#refreshAdminBtn").onclick = loadAllData;
    $("#appSearch").oninput = () => renderApplications(projectMap());
    $("#appStatusFilter").onchange = () => renderApplications(projectMap());
    $("#paySearch").oninput = () => renderPayments(projectMap());
    $("#payStatusFilter").onchange = () => renderPayments(projectMap());

    $("#exportCsvBtn").onclick = () => {
      const headers = ["invoice_code", "payer_name", "payer_email", "payment_type", "payment_channel", "amount", "platform_fee", "total_amount", "status", "created_at"];
      const lines = [
        headers.join(","),
        ...state.payments.map((p) =>
          headers.map((h) => `"${String(p[h] ?? "").replace(/"/g, '""')}"`).join(",")
        )
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `proyekin-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Laporan transaksi CSV diunduh.");
    };

    $("#logoutBtn").onclick = async () => {
      if (sb) await sb.auth.signOut();
      $("#adminApp").hidden = true;
      $("#loginScreen").hidden = false;
    };
  }

  initAdminUI();
  initAuth();
})();
