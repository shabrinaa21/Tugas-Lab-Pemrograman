/**
 * LOKA Admin Dashboard
 * Logic dashboard, pesanan, produk, analitik, dan notifikasi.
 * Data prototype disimpan di localStorage browser.
 */

const STORAGE_KEYS = {
  products: 'loka_products',
  orders: 'loka_orders',
  notices: 'loka_notices'
};

const CHANNELS = ['WhatsApp', 'Shopee', 'Instagram', 'TikTok Shop', 'Offline'];
const CHANNEL_COLORS = {
  WhatsApp: '#25d366',
  Shopee: '#ff6a3d',
  Instagram: '#e1306c',
  'TikTok Shop': '#14b8c4',
  Offline: '#8b6bff'
};
const CHANNEL_ICONS = {
  WhatsApp: '💬',
  Shopee: '🛒',
  Instagram: '📸',
  'TikTok Shop': '🎵',
  Offline: '🏪'
};

const ORDER_STATUSES = ['Menunggu', 'Diproses', 'Siap Dikirim', 'Selesai', 'Dibatalkan'];
const DEDUCT_STATUSES = ['Diproses', 'Siap Dikirim', 'Selesai'];
const EMOJI_OPTIONS = ['🧕', '👜', '🧣', '🌸', '👝', '🧢', '🎁', '🎀', '📦', '👕', '💄', '🍪'];

let idSeq = Date.now();
const nextId = () => ++idSeq;

const money = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr) {
  const [y, m, d] = String(dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

function ago(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return formatLocalDate(d);
}

function buildStarterProducts() {
  return [
    ['Pashmina Voal Premium', 'LOK-001', 'Fashion', 65000, 42, '🧕'],
    ['Tote Bag Canvas', 'LOK-002', 'Aksesoris', 45000, 8, '👜'],
    ['Basic Inner Hijab', 'LOK-003', 'Fashion', 25000, 0, '🧣'],
    ['Scarf Motif Bloom', 'LOK-004', 'Fashion', 55000, 27, '🌸'],
    ['Daily Pouch', 'LOK-005', 'Aksesoris', 35000, 5, '👝'],
    ['Hijab Sport', 'LOK-006', 'Fashion', 75000, 31, '🧢'],
    ['Gift Box Set', 'LOK-007', 'Gift', 99000, 16, '🎁'],
    ['Scrunchie Set', 'LOK-008', 'Aksesoris', 20000, 54, '🎀']
  ].map((x, i) => ({
    id: i + 1,
    name: x[0],
    sku: x[1],
    category: x[2],
    price: x[3],
    stock: x[4],
    emoji: x[5]
  }));
}

function buildStarterOrders(productList) {
  const raw = [
    ['Nadia Putri', 'Pashmina Voal Premium', 2, 'WhatsApp', 'Selesai', 130000, 0, 'Jl. Melati No. 12, Bandung'],
    ['Alya Rahma', 'Tote Bag Canvas', 1, 'Shopee', 'Diproses', 45000, 0, 'Jl. Kemang Selatan No. 8, Jakarta'],
    ['Dinda Safitri', 'Scarf Motif Bloom', 2, 'Instagram', 'Menunggu', 110000, 0, 'Jl. Kaliurang KM 6, Sleman'],
    ['Rani Amelia', 'Hijab Sport', 1, 'TikTok Shop', 'Siap Dikirim', 75000, 1, 'Jl. Ahmad Yani No. 45, Surabaya'],
    ['Putri Ananda', 'Daily Pouch', 2, 'Offline', 'Selesai', 70000, 1, 'Ambil di toko'],
    ['Salsa Nabila', 'Gift Box Set', 1, 'WhatsApp', 'Menunggu', 99000, 2, 'Jl. Diponegoro No. 21, Semarang'],
    ['Nisa Aulia', 'Scrunchie Set', 3, 'Shopee', 'Selesai', 60000, 2, 'Jl. Sudirman No. 90, Bekasi'],
    ['Maya Lestari', 'Pashmina Voal Premium', 1, 'Instagram', 'Diproses', 65000, 3, 'Jl. Margonda Raya No. 14, Depok'],
    ['Tasya Putri', 'Tote Bag Canvas', 2, 'TikTok Shop', 'Selesai', 90000, 4, 'Jl. Merdeka No. 3, Bogor'],
    ['Aurel Zahra', 'Scarf Motif Bloom', 1, 'WhatsApp', 'Menunggu', 55000, 5, 'Jl. Gatot Subroto No. 18, Tangerang'],
    ['Citra Dewi', 'Hijab Sport', 2, 'Shopee', 'Selesai', 150000, 6, 'Jl. Soekarno Hatta No. 77, Malang'],
    ['Intan Permata', 'Gift Box Set', 1, 'Offline', 'Dibatalkan', 99000, 7, 'Ambil di toko'],
    ['Fira Zahra', 'Pashmina Voal Premium', 2, 'TikTok Shop', 'Diproses', 130000, 8, 'Jl. Pajajaran No. 19, Bandung'],
    ['Nanda Putri', 'Daily Pouch', 1, 'Instagram', 'Selesai', 35000, 9, 'Jl. Asia Afrika No. 5, Bandung'],
    ['Keisya Anjani', 'Scrunchie Set', 2, 'WhatsApp', 'Menunggu', 40000, 10, 'Jl. Tebet Barat No. 22, Jakarta'],
    ['Lala Safira', 'Tote Bag Canvas', 1, 'Shopee', 'Selesai', 45000, 12, 'Jl. Pahlawan No. 30, Sidoarjo'],
    ['Aisyah Putri', 'Scarf Motif Bloom', 1, 'Offline', 'Selesai', 55000, 14, 'Ambil di toko'],
    ['Vina Maharani', 'Pashmina Voal Premium', 1, 'Instagram', 'Siap Dikirim', 65000, 16, 'Jl. Veteran No. 11, Solo'],
    ['Zahra Nabila', 'Gift Box Set', 1, 'TikTok Shop', 'Selesai', 99000, 18, 'Jl. Pemuda No. 6, Cirebon'],
    ['Nayla Azzahra', 'Hijab Sport', 1, 'WhatsApp', 'Menunggu', 75000, 20, 'Jl. Ahmad Dahlan No. 9, Yogyakarta']
  ];

  return raw.map((x, i) => {
    const matched = productList.find((p) => p.name === x[1]);
    return {
      id: 'LOK-' + (1001 + i),
      customer: x[0],
      productId: matched ? matched.id : null,
      product: x[1],
      qty: x[2],
      channel: x[3],
      status: x[4],
      stockDeducted: DEDUCT_STATUSES.includes(x[4]),
      total: x[5],
      date: ago(x[6]),
      phone: '08' + (12000000 + i),
      address: x[7]
    };
  });
}

function buildStarterNotices() {
  return [
    {
      id: 1,
      title: 'Pesanan baru diterima',
      msg: 'Pesanan LOK-1001 dari Nadia Putri telah masuk.',
      icon: '🛍️',
      read: false,
      time: 'Baru saja'
    },
    {
      id: 2,
      title: 'Stok produk menipis',
      msg: 'Tote Bag Canvas tersisa 8 unit.',
      icon: '⚠️',
      read: false,
      time: 'Hari ini'
    },
    {
      id: 3,
      title: 'Pesanan selesai',
      msg: 'Pesanan LOK-1007 berhasil diselesaikan.',
      icon: '✓',
      read: true,
      time: 'Kemarin'
    }
  ];
}

function loadJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

let products = loadJSON(STORAGE_KEYS.products) || buildStarterProducts();
let orders = loadJSON(STORAGE_KEYS.orders) || buildStarterOrders(products);
let notices = loadJSON(STORAGE_KEYS.notices) || buildStarterNotices();

// Migrasi ringan agar data localStorage lama tetap kompatibel
orders = orders.map((o) => {
  const matched = products.find((p) => p.id === o.productId || p.name === o.product);
  return {
    ...o,
    productId: o.productId ?? (matched ? matched.id : null),
    stockDeducted: typeof o.stockDeducted === 'boolean' ? o.stockDeducted : DEDUCT_STATUSES.includes(o.status),
    address: o.address || ''
  };
});

let noticeFilter = 'all';
let toastTimer = null;
let confirmState = null;

function save() {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  localStorage.setItem(STORAGE_KEYS.notices, JSON.stringify(notices));
}

function toast(text, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.toggle('error', type === 'error');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function page(target) {
  document.querySelectorAll('.page').forEach((el) => el.classList.remove('active'));
  const targetPage = document.getElementById(target);
  if (targetPage) targetPage.classList.add('active');

  document.querySelectorAll('.nav button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.page === target);
  });

  const titles = {
    dashboard: 'Dashboard',
    orders: 'Pesanan',
    products: 'Produk & Stok',
    analytics: 'Analitik',
    notifications: 'Notifikasi'
  };
  document.getElementById('crumb').textContent = titles[target] || 'Dashboard';

  if (target === 'analytics') renderAnalytics();
}

document.querySelectorAll('.nav button').forEach((btn) => {
  btn.addEventListener('click', () => page(btn.dataset.page));
});

function pill(status) {
  if (status === 'Menunggu') return 'pending';
  if (status === 'Diproses') return 'processing';
  if (status === 'Siap Dikirim') return 'ship';
  if (status === 'Selesai') return 'completed';
  return 'cancelled';
}

function findOrderProduct(order) {
  if (order.productId != null) {
    const byId = products.find((p) => p.id === order.productId);
    if (byId) return byId;
  }
  return products.find((p) => p.name === order.product) || null;
}

function openModal(id) {
  document.getElementById(id).classList.add('show');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('show');
  if (id === 'confirmModal' && confirmState?.onCancel) {
    const cb = confirmState.onCancel;
    confirmState = null;
    cb();
  } else if (id === 'confirmModal') {
    confirmState = null;
  }
}

function openConfirm({ title, message, okText = 'Ya, lanjutkan', onConfirm, onCancel }) {
  confirmState = { onConfirm, onCancel };
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmOkBtn').textContent = okText;
  openModal('confirmModal');
}

document.getElementById('confirmOkBtn').addEventListener('click', () => {
  const cb = confirmState?.onConfirm;
  confirmState = null;
  document.getElementById('confirmModal').classList.remove('show');
  if (cb) cb();
});

document.getElementById('confirmCancelBtn').addEventListener('click', () => {
  closeModal('confirmModal');
});

document.querySelectorAll('.modalbg').forEach((bg) => {
  bg.addEventListener('click', (e) => {
    if (e.target === bg) closeModal(bg.id);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modalbg.show').forEach((bg) => closeModal(bg.id));
  }
});

/* ---------------- Dashboard ---------------- */

function renderDashboard() {
  const doneOrders = orders.filter((o) => o.status === 'Selesai');
  const cancelledCount = orders.filter((o) => o.status === 'Dibatalkan').length;
  const waitingCount = orders.filter((o) => o.status === 'Menunggu').length;
  const activeCount = orders.filter((o) => ['Diproses', 'Siap Dikirim'].includes(o.status)).length;
  const rev = doneOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  document.getElementById('total').textContent = orders.length;
  document.getElementById('totalNote').innerHTML = `<strong>${doneOrders.length} selesai</strong> · ${cancelledCount} dibatalkan`;
  document.getElementById('hw').textContent = waitingCount;
  document.getElementById('waiting').textContent = waitingCount;
  document.getElementById('processingCount').textContent = activeCount;
  document.getElementById('revenue').textContent =
    rev >= 1000000 ? 'Rp' + (rev / 1000000).toFixed(1).replace('.', ',') + ' jt' : money(rev);

  const activeOrders = orders.filter((o) => o.status !== 'Dibatalkan');
  const denom = activeOrders.length || 1;
  document.getElementById('sources').innerHTML = CHANNELS.map((c) => {
    const count = activeOrders.filter((o) => o.channel === c).length;
    const pct = Math.round((count / denom) * 100);
    return `
      <div class="source">
        <b>${CHANNEL_ICONS[c]} ${esc(c)}</b>
        <span class="muted">${count} pesanan · ${pct}%</span>
        <div class="track">
          <div class="fill" style="width:${pct}%;background:${CHANNEL_COLORS[c]}"></div>
        </div>
      </div>`;
  }).join('');

  const activityEl = document.getElementById('activity');
  activityEl.innerHTML =
    notices
      .slice(0, 4)
      .map(
        (n) => `
      <div class="activity clickable" onclick="page('notifications')">
        <div class="acticon">${esc(n.icon)}</div>
        <div>
          <b>${esc(n.title)}</b>
          <small>${esc(n.msg)}</small>
          <small class="act-time">${esc(n.time)}</small>
        </div>
      </div>`
      )
      .join('') || '<div class="muted">Belum ada aktivitas terbaru.</div>';

  document.getElementById('recent').innerHTML =
    orders
      .slice(0, 5)
      .map(
        (o) => `
      <tr>
        <td><button type="button" class="order-id-btn" onclick="openOrderDetail('${esc(o.id)}')">${esc(o.id)}</button></td>
        <td>${esc(o.customer)}</td>
        <td><span class="ch" style="--c:${CHANNEL_COLORS[o.channel] || '#7b5cff'}">${CHANNEL_ICONS[o.channel] || '🛒'} ${esc(o.channel)}</span></td>
        <td>${money(o.total)}</td>
        <td><span class="pill ${pill(o.status)}">${esc(o.status)}</span></td>
      </tr>`
      )
      .join('') || '<tr><td colspan="5" class="muted">Belum ada pesanan.</td></tr>';
}

/* ---------------- Orders ---------------- */

function renderOrders() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const c = document.getElementById('channel').value;
  const s = document.getElementById('statusFilter').value;

  const list = orders.filter((o) => {
    const hay = [o.id, o.customer, o.product, o.address].join(' ').toLowerCase();
    return (!q || hay.includes(q)) && (!c || o.channel === c) && (!s || o.status === s);
  });

  document.getElementById('orderCount').textContent = `${list.length} pesanan`;
  document.getElementById('orderRows').innerHTML =
    list
      .map(
        (o) => `
      <tr>
        <td>
          <button type="button" class="order-id-btn" onclick="openOrderDetail('${esc(o.id)}')">${esc(o.id)}</button>
          <br><small class="muted">${esc(o.date)}</small>
        </td>
        <td>
          ${esc(o.customer)}
          <br><small class="muted">${esc(o.phone || '-')}</small>
        </td>
        <td>${esc(o.product)} · ${o.qty} item</td>
        <td><span class="ch" style="--c:${CHANNEL_COLORS[o.channel] || '#7b5cff'}">${CHANNEL_ICONS[o.channel] || '🛒'} ${esc(o.channel)}</span></td>
        <td><b>${money(o.total)}</b></td>
        <td>
          <select class="status-select ${pill(o.status)}" aria-label="Status pesanan ${esc(o.id)}" onchange="changeStatus('${esc(o.id)}', this.value)">
            ${ORDER_STATUSES.map((st) => `<option ${st === o.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
          </select>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn-xs" onclick="openOrderDetail('${esc(o.id)}')">Detail</button>
          </div>
        </td>
      </tr>`
      )
      .join('') || '<tr><td colspan="7" class="muted">Tidak ada pesanan yang cocok dengan filter.</td></tr>';
}

['search', 'channel', 'statusFilter'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderOrders);
});

function resetFilter() {
  ['search', 'channel', 'statusFilter'].forEach((id) => {
    document.getElementById(id).value = '';
  });
  renderOrders();
}

function applyStatusUpdate(order, nextStatus) {
  const prod = findOrderProduct(order);
  const needsDeduct = DEDUCT_STATUSES.includes(nextStatus);

  if (needsDeduct && !order.stockDeducted) {
    if (prod) {
      if (prod.stock < order.qty) {
        toast(`Stok ${prod.name} tidak mencukupi (tersisa ${prod.stock})`, 'error');
        renderOrders();
        return false;
      }
      prod.stock -= order.qty;
    }
    order.stockDeducted = true;
  } else if (!needsDeduct && order.stockDeducted) {
    if (prod) {
      prod.stock += order.qty;
    }
    order.stockDeducted = false;
  }

  order.status = nextStatus;

  if (nextStatus === 'Selesai') {
    addNotice('Pesanan selesai', `Pesanan ${order.id} telah diselesaikan.`, '✓');
  } else if (nextStatus === 'Dibatalkan') {
    addNotice('Pesanan dibatalkan', `Pesanan ${order.id} telah dibatalkan.`, '✕');
  }

  if (prod && prod.stock <= 10 && needsDeduct) {
    addNotice(
      prod.stock ? 'Stok menipis' : 'Stok habis',
      `${prod.name} tersisa ${prod.stock} unit.`,
      '⚠️'
    );
  }

  save();
  renderAll();
  toast('Status pesanan diperbarui');
  return true;
}

function changeStatus(id, nextStatus) {
  const order = orders.find((x) => x.id === id);
  if (!order || order.status === nextStatus) return;

  if (nextStatus === 'Dibatalkan') {
    openConfirm({
      title: 'Batalkan pesanan?',
      message: `Pesanan ${order.id} (${order.customer}) akan dibatalkan${order.stockDeducted ? ' dan stok produk dikembalikan' : ''}.`,
      okText: 'Batalkan pesanan',
      onConfirm: () => applyStatusUpdate(order, nextStatus),
      onCancel: () => renderOrders()
    });
    return;
  }

  applyStatusUpdate(order, nextStatus);
}

function formatWaNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return digits;
}

function openOrderDetail(id) {
  const o = orders.find((x) => x.id === id);
  if (!o) return;

  const wa = formatWaNumber(o.phone);
  const phoneHtml = wa
    ? `<a class="wa-link" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">${esc(o.phone)} (Chat WA)</a>`
    : '<span>-</span>';

  document.getElementById('detailModalTitle').textContent = `Pesanan ${o.id}`;
  document.getElementById('orderDetailBody').innerHTML = `
    <div class="detail-grid">
      <div class="detail-item">
        <small>Pelanggan</small>
        <b>${esc(o.customer)}</b>
      </div>
      <div class="detail-item">
        <small>Nomor telepon</small>
        ${phoneHtml}
      </div>
      <div class="detail-item">
        <small>Kanal &amp; Tanggal</small>
        <b>${CHANNEL_ICONS[o.channel] || '🛒'} ${esc(o.channel)} · ${esc(o.date)}</b>
      </div>
      <div class="detail-item">
        <small>Status pesanan</small>
        <span class="pill ${pill(o.status)}">${esc(o.status)}</span>
      </div>
      <div class="detail-item">
        <small>Produk &amp; Jumlah</small>
        <b>${esc(o.product)} (${o.qty} item)</b>
      </div>
      <div class="detail-item">
        <small>Total pembayaran</small>
        <b>${money(o.total)}</b>
      </div>
      <div class="detail-item full">
        <small>Alamat pengiriman</small>
        <b>${esc(o.address || 'Belum dicatat')}</b>
      </div>
    </div>
    <div class="actions">
      <button type="button" class="secondary danger-outline" onclick="confirmDeleteOrder('${esc(o.id)}')">Hapus pesanan</button>
      <button type="button" class="primary" onclick="closeModal('orderDetailModal')">Tutup</button>
    </div>
  `;
  openModal('orderDetailModal');
}

function confirmDeleteOrder(id) {
  const order = orders.find((x) => x.id === id);
  if (!order) return;
  closeModal('orderDetailModal');
  openConfirm({
    title: 'Hapus pesanan?',
    message: `Pesanan ${order.id} akan dihapus permanen dari daftar${order.stockDeducted ? ' dan stok produk dikembalikan' : ''}.`,
    okText: 'Hapus pesanan',
    onConfirm: () => {
      if (order.stockDeducted) {
        const prod = findOrderProduct(order);
        if (prod) prod.stock += order.qty;
      }
      orders = orders.filter((x) => x.id !== id);
      save();
      renderAll();
      toast(`Pesanan ${id} dihapus`);
    }
  });
}

/* ---------------- Products ---------------- */

function renderCategoryOptions() {
  const sel = document.getElementById('categoryFilter');
  const current = sel.value;
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  sel.innerHTML =
    '<option value="">Semua kategori</option>' +
    categories.map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`).join('');
  if (categories.includes(current)) {
    sel.value = current;
  }
}

function renderProducts() {
  renderCategoryOptions();

  const q = document.getElementById('productSearch').value.trim().toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const f = document.getElementById('stockFilter').value;

  const list = products.filter((p) => {
    const state = p.stock === 0 ? 'out' : p.stock <= 10 ? 'low' : 'safe';
    const matchQ = !q || `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q);
    const matchCat = !cat || p.category === cat;
    const matchStock = !f || state === f;
    return matchQ && matchCat && matchStock;
  });

  document.getElementById('prodTotal').textContent = products.length;
  document.getElementById('lowTotal').textContent = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  document.getElementById('outTotal').textContent = products.filter((p) => p.stock === 0).length;
  document.getElementById('stockTotal').textContent = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  const maxRef = Math.max(50, ...products.map((p) => p.stock));

  document.getElementById('productGrid').innerHTML =
    list
      .map((p) => {
        const state = p.stock === 0 ? 'out' : p.stock <= 10 ? 'low' : 'safe';
        const badgeLabel = state === 'out' ? 'Habis' : state === 'low' ? 'Menipis' : 'Aman';
        const pct = Math.min(100, Math.round((p.stock / maxRef) * 100));
        return `
        <div class="product">
          <div class="product-top">
            <div class="emoji">${esc(p.emoji || '📦')}</div>
            <span class="stock-badge ${state}">${badgeLabel}</span>
          </div>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.sku)} · ${esc(p.category || 'Umum')}</p>
          <div class="meter ${state}"><i style="width:${pct}%"></i></div>
          <div class="productfoot">
            <b>${money(p.price)}</b>
            <span class="${state === 'safe' ? '' : state}">${p.stock === 0 ? 'Stok habis' : `Stok: ${p.stock}`}</span>
          </div>
          <div class="product-actions">
            <button type="button" class="secondary" onclick="openStockModal(${p.id})">Ubah stok</button>
            <button type="button" class="icon-action" onclick="openProduct(${p.id})" title="Edit produk" aria-label="Edit ${esc(p.name)}">✏️</button>
            <button type="button" class="icon-action delete" onclick="confirmDeleteProduct(${p.id})" title="Hapus produk" aria-label="Hapus ${esc(p.name)}">🗑️</button>
          </div>
        </div>`;
      })
      .join('') ||
    '<div class="empty-state"><b>Produk tidak ditemukan</b>Coba ubah kata kunci atau reset filter pencarian.</div>';
}

['productSearch', 'categoryFilter', 'stockFilter'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderProducts);
});

function resetProductFilter() {
  ['productSearch', 'categoryFilter', 'stockFilter'].forEach((id) => {
    document.getElementById(id).value = '';
  });
  renderProducts();
}

function openStockModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  document.getElementById('stockProdId').value = p.id;
  document.getElementById('stockProdLabel').textContent = `${p.name} (${p.sku}) — stok saat ini: ${p.stock} unit`;
  document.getElementById('stockInput').value = p.stock;
  openModal('stockModal');
  setTimeout(() => document.getElementById('stockInput').focus(), 40);
}

document.getElementById('stockForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = Number(document.getElementById('stockProdId').value);
  const val = Number(document.getElementById('stockInput').value);
  if (!Number.isInteger(val) || val < 0) {
    toast('Jumlah stok harus berupa angka bulat minimal 0', 'error');
    return;
  }
  const p = products.find((x) => x.id === id);
  if (!p) return;

  p.stock = val;
  save();
  closeModal('stockModal');
  renderAll();
  if (p.stock <= 10) {
    addNotice(
      p.stock ? 'Stok menipis' : 'Stok habis',
      `${p.name} tersisa ${p.stock} unit.`,
      '⚠️'
    );
  }
  toast('Stok diperbarui');
});

function renderEmojiPicker(selected) {
  document.getElementById('prodEmoji').value = selected;
  document.getElementById('emojiPicker').innerHTML = EMOJI_OPTIONS.map(
    (em) => `
    <button type="button" class="emoji-opt ${em === selected ? 'active' : ''}" data-emoji="${em}" aria-label="Pilih ikon ${em}">
      ${em}
    </button>`
  ).join('');

  document.querySelectorAll('#emojiPicker .emoji-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderEmojiPicker(btn.dataset.emoji);
    });
  });
}

function openProduct(editId = null) {
  const form = document.getElementById('productForm');
  form.reset();

  if (editId != null) {
    const p = products.find((x) => x.id === editId);
    if (!p) return;
    document.getElementById('productModalTitle').textContent = 'Edit produk';
    document.getElementById('productSubmitBtn').textContent = 'Simpan Perubahan';
    document.getElementById('prodId').value = p.id;
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodSku').value = p.sku;
    document.getElementById('prodCategory').value = p.category || '';
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodStock').value = p.stock;
    renderEmojiPicker(p.emoji || '📦');
  } else {
    document.getElementById('productModalTitle').textContent = 'Tambah produk';
    document.getElementById('productSubmitBtn').textContent = 'Simpan Produk';
    document.getElementById('prodId').value = '';
    renderEmojiPicker('📦');
  }

  openModal('productModal');
}

function confirmDeleteProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  openConfirm({
    title: 'Hapus produk?',
    message: `Produk "${p.name}" akan dihapus dari daftar inventaris.`,
    okText: 'Hapus produk',
    onConfirm: () => {
      products = products.filter((x) => x.id !== id);
      save();
      renderAll();
      toast(`Produk "${p.name}" dihapus`);
    }
  });
}

document.getElementById('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const editId = f.get('id') ? Number(f.get('id')) : null;
  const name = String(f.get('name') || '').trim();
  const sku = String(f.get('sku') || '').trim() || 'SKU-' + String(nextId()).slice(-5);
  const category = String(f.get('category') || '').trim() || 'Umum';
  const price = Number(f.get('price'));
  const stock = Number(f.get('stock'));
  const emoji = String(f.get('emoji') || '📦');

  if (!name || price < 0 || !Number.isInteger(stock) || stock < 0) {
    toast('Periksa kembali data produk', 'error');
    return;
  }

  if (editId != null) {
    const p = products.find((x) => x.id === editId);
    if (!p) return;
    p.name = name;
    p.sku = sku;
    p.category = category;
    p.price = price;
    p.stock = stock;
    p.emoji = emoji;
    toast('Produk berhasil diperbarui');
  } else {
    products.push({
      id: nextId(),
      name,
      sku,
      category,
      price,
      stock,
      emoji
    });
    toast('Produk berhasil ditambahkan');
  }

  save();
  e.target.reset();
  closeModal('productModal');
  renderAll();
});

/* ---------------- Analytics ---------------- */

function renderAnalytics() {
  const done = orders.filter((o) => o.status === 'Selesai');
  const rev = done.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const units = done.reduce((sum, o) => sum + Number(o.qty || 0), 0);

  document.getElementById('aRevenue').textContent = money(rev);
  document.getElementById('aOrders').textContent = done.length;
  document.getElementById('aUnits').textContent = units;
  document.getElementById('aAvg').textContent = money(done.length ? Math.round(rev / done.length) : 0);

  const activeOrders = orders.filter((o) => o.status !== 'Dibatalkan');
  const denom = activeOrders.length || 1;

  document.getElementById('channelAnalytics').innerHTML = CHANNELS.map((c) => {
    const chOrders = activeOrders.filter((o) => o.channel === c);
    const n = chOrders.length;
    const p = Math.round((n / denom) * 100);
    return `
      <div class="source">
        <b>${CHANNEL_ICONS[c]} ${esc(c)}</b>
        <span class="muted">${n} pesanan · ${p}%</span>
        <div class="track">
          <div class="fill" style="width:${p}%;background:${CHANNEL_COLORS[c]}"></div>
        </div>
      </div>`;
  }).join('');

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const days = Array.from({ length: 7 }, (_, i) => {
    const dateStr = ago(6 - i);
    const val = done
      .filter((o) => o.date === dateStr)
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const dt = parseLocalDate(dateStr);
    return {
      dateStr,
      val,
      dayLabel: dayNames[dt.getDay()],
      shortDate: `${dt.getDate()}/${dt.getMonth() + 1}`,
      isToday: i === 6
    };
  });

  const max = Math.max(...days.map((d) => d.val), 1);

  document.getElementById('bars').innerHTML = days
    .map((d) => {
      const pct = d.val > 0 ? Math.max(8, Math.round((d.val / max) * 100)) : 0;
      const valLabel =
        d.val >= 1000000
          ? (d.val / 1000000).toFixed(1).replace('.', ',') + 'jt'
          : d.val > 0
            ? Math.round(d.val / 1000) + 'rb'
            : '0';

      return `
      <div class="barcol ${d.isToday ? 'today' : ''}">
        <em>${valLabel}</em>
        <div class="bar-wrap">
          <div class="bar ${d.val === 0 ? 'empty' : ''}" style="height:${pct}%" title="${esc(d.dateStr)}: ${money(d.val)}"></div>
        </div>
        <small>${d.dayLabel}<span>${d.shortDate}</span></small>
      </div>`;
    })
    .join('');
}

/* ---------------- Notifications ---------------- */

function renderNotices() {
  const unreadCount = notices.filter((n) => !n.read).length;
  document.getElementById('unread').textContent = `${unreadCount} belum dibaca`;
  document.getElementById('dot').style.display = unreadCount ? 'block' : 'none';

  const navBadge = document.getElementById('navUnread');
  navBadge.textContent = unreadCount;
  navBadge.hidden = unreadCount === 0;

  const list = noticeFilter === 'unread' ? notices.filter((n) => !n.read) : notices;

  document.getElementById('notices').innerHTML =
    list
      .map(
        (n) => `
      <div class="notice ${n.read ? '' : 'unread'}">
        <div class="acticon">${esc(n.icon)}</div>
        <div>
          <b>${esc(n.title)}</b>
          <p>${esc(n.msg)}</p>
          <small class="muted">${esc(n.time)}</small>
        </div>
        <div class="notice-actions">
          ${
            n.read
              ? '<small class="muted">Dibaca</small>'
              : `<button type="button" onclick="readNotice(${n.id})">Tandai dibaca</button>`
          }
        </div>
      </div>`
      )
      .join('') ||
    `<div class="empty-state"><b>${noticeFilter === 'unread' ? 'Tidak ada notifikasi belum dibaca' : 'Belum ada notifikasi'}</b>Semua pemberitahuan toko akan muncul di sini.</div>`;
}

document.querySelectorAll('[data-notice-filter]').forEach((chip) => {
  chip.addEventListener('click', () => {
    noticeFilter = chip.dataset.noticeFilter;
    document.querySelectorAll('[data-notice-filter]').forEach((c) => {
      c.classList.toggle('active', c.dataset.noticeFilter === noticeFilter);
    });
    renderNotices();
  });
});

function addNotice(title, msg, icon = '🔔') {
  notices.unshift({
    id: nextId(),
    title,
    msg,
    icon,
    read: false,
    time: 'Baru saja'
  });
  save();
  renderNotices();
}

function readNotice(id) {
  const n = notices.find((x) => x.id === id);
  if (!n) return;
  n.read = true;
  save();
  renderNotices();
}

function markAll() {
  if (!notices.some((n) => !n.read)) {
    toast('Semua notifikasi sudah dibaca');
    return;
  }
  notices.forEach((n) => {
    n.read = true;
  });
  save();
  renderNotices();
  toast('Semua notifikasi dibaca');
}

function clearReadNotices() {
  const readCount = notices.filter((n) => n.read).length;
  if (!readCount) {
    toast('Tidak ada notifikasi yang sudah dibaca');
    return;
  }
  notices = notices.filter((n) => !n.read);
  save();
  renderNotices();
  toast(`${readCount} notifikasi dibersihkan`);
}

/* ---------------- Order Modal ---------------- */

function updateOrderTotalPreview() {
  const qty = Number(document.getElementById('ordQty').value || 0);
  const price = Number(document.getElementById('ordPrice').value || 0);
  document.getElementById('orderTotalPreview').textContent = money(Math.max(0, qty * price));
}

function openOrder() {
  if (!products.length) {
    toast('Tambahkan produk terlebih dahulu', 'error');
    page('products');
    return;
  }

  const sel = document.getElementById('orderProduct');
  sel.innerHTML = products
    .map(
      (p) =>
        `<option value="${p.id}" ${p.stock === 0 ? 'disabled' : ''}>${esc(p.name)} — ${money(p.price)} (${p.stock === 0 ? 'stok habis' : `stok ${p.stock}`})</option>`
    )
    .join('');

  const available = products.find((p) => p.stock > 0);
  if (!available) {
    toast('Semua produk sedang kehabisan stok', 'error');
    return;
  }

  sel.value = String(available.id);
  document.getElementById('ordQty').value = 1;
  document.getElementById('ordQty').max = available.stock;
  document.getElementById('ordPrice').value = available.price;
  updateOrderTotalPreview();
  openModal('orderModal');
}

document.getElementById('orderProduct').addEventListener('change', (e) => {
  const p = products.find((x) => x.id === Number(e.target.value));
  if (!p) return;
  document.getElementById('ordPrice').value = p.price;
  document.getElementById('ordQty').max = Math.max(1, p.stock);
  updateOrderTotalPreview();
});

['ordQty', 'ordPrice'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updateOrderTotalPreview);
});

document.getElementById('orderForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const productId = Number(f.get('productId'));
  const p = products.find((x) => x.id === productId);
  const qty = Number(f.get('qty'));
  const price = Number(f.get('price'));

  if (!p) {
    toast('Pilih produk yang valid', 'error');
    return;
  }
  if (!Number.isInteger(qty) || qty < 1 || p.stock < qty) {
    toast(`Stok ${p.name} tidak mencukupi (tersisa ${p.stock})`, 'error');
    return;
  }
  if (price < 0) {
    toast('Harga satuan tidak valid', 'error');
    return;
  }

  const maxNum = Math.max(1000, ...orders.map((o) => Number(String(o.id).split('-')[1]) || 0)) + 1;
  const newOrder = {
    id: 'LOK-' + maxNum,
    customer: String(f.get('customer') || '').trim(),
    phone: String(f.get('phone') || '').trim(),
    channel: String(f.get('channel') || 'WhatsApp'),
    productId: p.id,
    product: p.name,
    qty,
    total: qty * price,
    date: ago(0),
    address: String(f.get('address') || '').trim(),
    status: 'Menunggu',
    stockDeducted: false
  };

  orders.unshift(newOrder);
  addNotice(
    'Pesanan baru diterima',
    `Pesanan ${newOrder.id} dari ${newOrder.customer} melalui ${newOrder.channel}.`,
    '🛍️'
  );
  save();
  e.target.reset();
  closeModal('orderModal');
  renderAll();
  toast('Pesanan berhasil ditambahkan');
});

/* ---------------- Demo Reset ---------------- */

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  openConfirm({
    title: 'Reset data demo?',
    message: 'Semua perubahan pesanan, produk, dan notifikasi lokal di browser akan dikembalikan ke data awal.',
    okText: 'Ya, reset data',
    onConfirm: () => {
      products = buildStarterProducts();
      orders = buildStarterOrders(products);
      notices = buildStarterNotices();
      save();
      renderAll();
      toast('Data demo dikembalikan ke awal');
    }
  });
});

function renderAll() {
  renderDashboard();
  renderOrders();
  renderProducts();
  renderNotices();
  if (document.getElementById('analytics').classList.contains('active')) {
    renderAnalytics();
  }
}

renderAll();
