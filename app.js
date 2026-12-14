(() => {
  'use strict';

  const products = [
    { id: 'bookita', name: 'BOOKITA', problem: 'MASALAH NO. 37', description: 'Booking salon online dengan slot real-time dan dashboard admin.', url: 'https://belaivanto-coder.github.io/bookita-salon.booking/', icon: '✳', style: 'bookita' },
    { id: 'proyekin', name: 'ProyekIn', problem: 'MASALAH NO. 20', description: 'Platform proyek nyata dari UMKM dan komunitas untuk portofolio mahasiswa.', url: 'https://nisazkasyaulahapsari-tech.github.io/s/', icon: '↗', style: 'proyekin' },
    { id: 'loka', name: 'LOKA', problem: 'MASALAH NO. 46', description: 'Dashboard pesanan dari semua kanal penjualan dalam satu tempat.', url: 'https://shabrinaa21.github.io/Loka/', icon: '◈', style: 'loka' },
    { id: 'kerjakita', name: 'KerjaKita', problem: 'MASALAH NO. 22', description: 'Dashboard untuk mencari pekerjaan part-time.', url: 'https://alyciasandra.github.io/Website-KerjaKita/app.html', icon: '⌁', style: 'kerjakita' },
    { id: 'kala', name: 'KALA', problem: 'MASALAH NO. 16', description: 'Kalender konten terpadu dan pelacakan leads untuk UMKM.', url: 'https://shabrinaa21.github.io/Tugas-Lab-Pemrograman/Product%20Pemrograman/KALA/admin.html', icon: '✦', style: 'kala' }
  ];
  const STORAGE_KEY = 'kelompok3-portal-vote-v1';
  const LOCAL_VOTES_KEY = 'kelompok3-portal-votes-v1';
  const config = window.SUPABASE_CONFIG || {};
  const supabaseReady = Boolean(config.url && config.anonKey && !/YOUR_|GANTI_/i.test(config.anonKey) && !/YOUR_|GANTI_/i.test(config.url));
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function renderProducts() {
    byId('product-grid').innerHTML = products.map((product) => `
      <article class="product-card">
        <div class="card-top"><span class="product-symbol symbol-${product.style}" aria-hidden="true">${product.icon}</span><span class="problem-tag">${product.problem}</span></div>
        <h3>${product.name}</h3><p>${product.description}</p>
        <div class="card-actions"><a class="primary-action" href="${product.url}" target="_blank" rel="noopener noreferrer">Buka Website <span aria-hidden="true">↗</span></a><button class="secondary-action preview-button" type="button" data-product="${product.id}">Preview Cepat <span aria-hidden="true">＋</span></button></div>
      </article>`).join('');
    byId('vote-options').innerHTML = products.map((product, index) => `
      <label><input type="radio" name="product" value="${product.id}" ${index === 0 ? 'required' : ''}><span class="choice-name">${product.name}</span><span class="choice-problem">${product.problem.replace('MASALAH ', '')}</span></label>`).join('');
  }

  function setStatus(message, type = '') {
    const status = byId('vote-status');
    status.textContent = message;
    status.className = `form-status ${type}`.trim();
  }

  function localVotes() {
    try {
      const votes = JSON.parse(localStorage.getItem(LOCAL_VOTES_KEY) || '[]');
      return Array.isArray(votes) ? votes : [];
    } catch (_) { return []; }
  }

  function updateVoteState() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) { /* Ignore malformed local data. */ }
    if (!saved) return;
    const choice = byId('vote-form').querySelector(`input[value="${saved.productId}"]`);
    if (choice) choice.checked = true;
    byId('vote-form').querySelectorAll('input, textarea, button').forEach((element) => { element.disabled = true; });
    setStatus('Terima kasih! Suara dari browser ini sudah tercatat. Satu browser hanya dapat memilih satu kali.', 'success');
  }

  function setConnection(online) {
    const badge = document.querySelector('.live-badge');
    badge.classList.toggle('offline', !online);
    byId('connection-label').textContent = online ? 'LIVE · SUPABASE' : 'MODE LOKAL · BROWSER INI';
  }

  function renderResults(votes, online) {
    setConnection(online);
    const counts = Object.fromEntries(products.map((product) => [product.id, 0]));
    votes.forEach((vote) => { if (Object.hasOwn(counts, vote.product_id)) counts[vote.product_id] += 1; });
    const sorted = products.map((product) => ({ ...product, count: counts[product.id] })).sort((a, b) => b.count - a.count || products.indexOf(a) - products.indexOf(b));
    const total = votes.length;
    byId('total-votes').textContent = total.toLocaleString('id-ID');
    byId('results-list').innerHTML = sorted.map((product, index) => {
      const percent = total ? (product.count / total) * 100 : 0;
      return `<div class="result-row"><div class="result-name"><span class="result-rank">${String(index + 1).padStart(2, '0')}</span>${product.name}</div><div class="bar-track" role="progressbar" aria-label="Persentase suara ${product.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent.toFixed(1)}"><div class="bar-fill" style="width:${percent.toFixed(2)}%"></div></div><div class="result-number"><strong>${percent.toFixed(1)}%</strong> · ${product.count}</div></div>`;
    }).join('');
  }

  function supabaseHeaders(extra = {}) {
    return { apikey: config.anonKey, Authorization: `Bearer ${config.anonKey}`, ...extra };
  }

  async function fetchOnlineVotes() {
    const response = await fetch(`${config.url.replace(/\/$/, '')}/rest/v1/votes?select=product_id`, {
      headers: supabaseHeaders({ Accept: 'application/json' }), cache: 'no-store'
    });
    if (!response.ok) throw new Error(`Supabase membaca suara gagal (${response.status}).`);
    const rows = await response.json();
    return Array.isArray(rows) ? rows : [];
  }

  async function refreshResults() {
    if (supabaseReady) {
      try {
        renderResults(await fetchOnlineVotes(), true);
        return;
      } catch (error) {
        console.warn('Supabase belum tersedia; menampilkan hasil lokal.', error);
      }
    }
    renderResults(localVotes(), false);
  }

  async function sendOnlineVote(vote) {
    const response = await fetch(`${config.url.replace(/\/$/, '')}/rest/v1/votes`, {
      method: 'POST',
      headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
      body: JSON.stringify(vote)
    });
    if (!response.ok) throw new Error(`Supabase menyimpan suara gagal (${response.status}).`);
  }

  function saveLocalVote(vote) {
    const votes = localVotes();
    votes.push({ product_id: vote.product_id });
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(votes));
  }

  async function submitVote(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const selected = form.querySelector('input[name="product"]:checked');
    if (!selected) { setStatus('Pilih satu produk sebelum mengirim suara.', 'error'); return; }
    if (localStorage.getItem(STORAGE_KEY)) { updateVoteState(); return; }
    const vote = {
      product_id: selected.value,
      voter_name: byId('voter-name').value.trim() || null,
      comment: byId('voter-comment').value.trim() || null
    };
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus('Menyimpan suaramu…');
    let online = false;
    if (supabaseReady) {
      try { await sendOnlineVote(vote); online = true; }
      catch (error) { console.warn('Vote online gagal, menyimpan secara lokal.', error); }
    }
    try {
      if (!online) saveLocalVote(vote);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ productId: vote.product_id, savedAt: new Date().toISOString(), online }));
    } catch (error) {
      button.disabled = false;
      setStatus('Browser tidak dapat menyimpan pilihan. Aktifkan penyimpanan lokal lalu coba lagi.', 'error');
      return;
    }
    updateVoteState();
    setStatus(online ? 'Terima kasih! Suaramu sudah tersimpan dan masuk ke hasil online.' : 'Terima kasih! Suaramu tersimpan di browser ini. Hasil ini tidak dibagikan ke pengguna lain.', 'success');
    await refreshResults();
  }

  function setupPreview() {
    const dialog = byId('preview-dialog');
    document.addEventListener('click', (event) => {
      const button = event.target.closest('.preview-button');
      if (!button) return;
      const product = products.find((item) => item.id === button.dataset.product);
      if (!product) return;
      byId('preview-title').textContent = product.name;
      byId('preview-frame').src = product.url;
      byId('preview-fallback-link').href = product.url;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
    const close = () => { if (dialog.open) dialog.close(); byId('preview-frame').src = 'about:blank'; };
    document.querySelector('.close-preview').addEventListener('click', close);
    dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
    dialog.addEventListener('close', () => { byId('preview-frame').src = 'about:blank'; });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && dialog.open) close(); });
  }

  renderProducts();
  setupPreview();
  updateVoteState();
  byId('vote-form').addEventListener('submit', submitVote);
  refreshResults();
  window.setInterval(refreshResults, 15000);
})();
