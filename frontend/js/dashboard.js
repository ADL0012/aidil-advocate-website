/**
 * dashboard.js — Logika Dashboard Owner (20 menu wajib, 1 peran: OWNER).
 * Token sesi disimpan sementara di sessionStorage agar otomatis berakhir saat tab ditutup.
 */
(function () {
  const SESSION_KEY = 'aidil_owner_session_token';

  const MENUS = [
    { id: 'dashboard', label: '1. Dashboard', sheet: null },
    { id: 'profile', label: '2. Profil dan CV', sheet: 'PROFILE' },
    { id: 'services', label: '3. Layanan Hukum', sheet: 'SERVICES' },
    { id: 'publications', label: '4. Publikasi', sheet: 'ARTICLES' },
    { id: 'library', label: '5. Perpustakaan Hukum', sheet: 'LEGAL_REFERENCES' },
    { id: 'dictionary', label: '6. Kamus Hukum', sheet: 'LEGAL_DICTIONARY' },
    { id: 'faq', label: '7. FAQ Hukum', sheet: 'FAQ' },
    { id: 'templates', label: '8. Template Dokumen', sheet: 'DOCUMENT_TEMPLATES' },
    { id: 'consultations', label: '9. Konsultasi', sheet: 'CONSULTATIONS' },
    { id: 'conflicts', label: '10. Konflik Kepentingan', sheet: 'CONFLICT_CHECKS' },
    { id: 'documentation', label: '11. Dokumentasi', sheet: 'GALLERY' },
    { id: 'adagium', label: '12. Adagium Hukum', sheet: 'ADAGIUM_HUKUM' },
    { id: 'court', label: '13. Jadwal Sidang', sheet: 'COURT_SCHEDULE' },
    { id: 'ai', label: '14. AIDIL AI', sheet: 'AI_SETTINGS' },
    { id: 'analytics', label: '15. Statistik', sheet: 'ANALYTICS' },
    { id: 'notifications', label: '16. Notifikasi', sheet: 'NOTIFICATIONS' },
    { id: 'settings', label: '17. Identitas & Tampilan', sheet: 'SITE_SETTINGS' },
    { id: 'backup', label: '18. Backup & Pemulihan', sheet: 'BACKUP_LOGS' },
    { id: 'system', label: '19. Pengaturan Sistem', sheet: 'SITE_SETTINGS' },
    { id: 'logs', label: '20. Log Aktivitas', sheet: 'ADMIN_LOGS' }
  ];

  let activeMenu = MENUS[0];

  function getToken() { return sessionStorage.getItem(SESSION_KEY) || ''; }
  function setToken(t) { if (t) sessionStorage.setItem(SESSION_KEY, t); else sessionStorage.removeItem(SESSION_KEY); }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function setStatus(msg, isError) {
    const s = document.getElementById('dash-status');
    if (!s) return;
    s.className = isError ? 'msg-error' : 'placeholder-note';
    s.textContent = msg || '';
  }

  function showLogin(msg) {
    document.getElementById('login-view').hidden = false;
    document.getElementById('dashboard-view').hidden = true;
    const lm = document.getElementById('login-message');
    if (lm) lm.textContent = msg || '';
  }

  function showDashboard(username) {
    document.getElementById('login-view').hidden = true;
    document.getElementById('dashboard-view').hidden = false;
    const idEl = document.getElementById('owner-identity');
    if (idEl && username) idEl.textContent = username.toUpperCase() + ' (OWNER)';
  }

  function renderMenu() {
    const nav = document.getElementById('dash-menu');
    nav.textContent = '';
    MENUS.forEach(function (m) {
      const btn = el('button', m.id === activeMenu.id ? 'is-active' : '', m.label);
      btn.type = 'button';
      btn.addEventListener('click', function () {
        activeMenu = m;
        renderMenu();
        loadActiveModule();
      });
      nav.appendChild(btn);
    });
  }

  async function loadActiveModule() {
    document.getElementById('active-module-title').textContent = activeMenu.label.replace(/^\d+\.\s*/, '');
    document.getElementById('active-module-eyebrow').textContent = activeMenu.sheet ? ('Sheet: ' + activeMenu.sheet) : 'Ringkasan Sistem';
    const content = document.getElementById('dash-content');
    content.textContent = '';
    setStatus('Memuat data...');

    const token = getToken();
    if (!activeMenu.sheet) {
      const res = await window.ApiClient.ownerDashboard(token);
      if (!res || !res.ok) {
        if (res && res.error && res.error.code === 'UNAUTHORIZED') {
          setToken('');
          showLogin('Sesi berakhir. Silakan login kembali.');
          return;
        }
        setStatus((res && res.error && res.error.message) || 'Gagal memuat ringkasan.', true);
        return;
      }
      setStatus('Terhubung ke backend Google Apps Script (skema v' + res.data.schemaVersion + ').');
      const grid = el('div', 'stat-grid');
      const c = res.data.counts || {};
      const cards = [
        ['Layanan Hukum', c.services],
        ['Publikasi', c.articles],
        ['Kamus Hukum', c.dictionary],
        ['FAQ Hukum', c.faq],
        ['Konsultasi', c.consultations],
        ['Konflik Kepentingan', c.conflictChecks],
        ['Jadwal Sidang', c.courtSchedule],
        ['Adagium Hukum', c.adagium],
        ['Notifikasi Belum Dibaca', c.notificationsUnread]
      ];
      cards.forEach(function (pair) {
        const card = el('div', 'stat-card');
        card.appendChild(el('div', 'stat-val', pair[1] !== undefined ? pair[1] : 0));
        card.appendChild(el('div', 'placeholder-note', pair[0]));
        grid.appendChild(card);
      });
      content.appendChild(grid);
      return;
    }

    const res = await window.ApiClient.ownerList(token, activeMenu.sheet, 50);
    if (!res || !res.ok) {
      if (res && res.error && res.error.code === 'UNAUTHORIZED') {
        setToken('');
        showLogin('Sesi berakhir. Silakan login kembali.');
        return;
      }
      setStatus((res && res.error && res.error.message) || 'Gagal memuat data.', true);
      return;
    }

    const records = res.data.records || [];
    const headers = (res.data.headers || []).slice(0, 7);
    setStatus('Total data ditampilkan: ' + records.length);

    if (records.length === 0) {
      content.appendChild(el('p', 'placeholder-note', 'Belum ada data pada modul ' + activeMenu.sheet + '.'));
      return;
    }

    const wrap = el('div', 'dash-table-wrap');
    const table = el('table', 'dash-table');
    const thead = el('thead');
    const hr = el('tr');
    headers.forEach(function (h) { hr.appendChild(el('th', '', h)); });
    if (activeMenu.sheet !== 'ADMIN_LOGS') hr.appendChild(el('th', '', 'AKSI'));
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = el('tbody');
    records.forEach(function (rec) {
      const tr = el('tr');
      headers.forEach(function (h) {
        const val = rec[h] !== undefined && rec[h] !== null ? String(rec[h]) : '';
        tr.appendChild(el('td', '', val.length > 80 ? val.slice(0, 80) + '…' : val));
      });
      if (activeMenu.sheet !== 'ADMIN_LOGS') {
        const td = el('td');
        const btn = el('button', 'btn btn-outline', 'Arsipkan');
        btn.type = 'button';
        btn.style.padding = '0.25rem 0.55rem';
        btn.style.fontSize = '0.75rem';
        btn.addEventListener('click', async function () {
          if (!confirm('Arsipkan data ID ' + rec.ID + '?')) return;
          const ar = await window.ApiClient.ownerArchive(getToken(), activeMenu.sheet, rec.ID);
          if (ar && ar.ok) loadActiveModule();
          else setStatus((ar && ar.error && ar.error.message) || 'Gagal mengarsipkan.', true);
        });
        td.appendChild(btn);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    content.appendChild(wrap);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const loginForm = document.getElementById('owner-login-form');
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const lm = document.getElementById('login-message');
      lm.textContent = 'Memverifikasi...';
      const res = await window.ApiClient.login(username, password);
      if (res && res.ok && res.data && res.data.token) {
        setToken(res.data.token);
        showDashboard(res.data.user.username);
        renderMenu();
        loadActiveModule();
      } else {
        lm.textContent = (res && res.error && res.error.message) || 'Login gagal.';
      }
    });

    document.getElementById('btn-logout').addEventListener('click', async function () {
      await window.ApiClient.logout(getToken());
      setToken('');
      showLogin('');
    });

    document.getElementById('btn-refresh-module').addEventListener('click', loadActiveModule);

    const existing = getToken();
    if (existing) {
      const check = await window.ApiClient.checkSession(existing);
      if (check && check.ok && check.data && check.data.authenticated) {
        showDashboard(check.data.user.username);
        renderMenu();
        loadActiveModule();
        return;
      }
      setToken('');
    }
    showLogin('');
  });
})();
