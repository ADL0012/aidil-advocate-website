/**
 * app.js — Logika dasar Tahap 1:
 * - Jam digital real-time (Asia/Makassar / WITA)
 * - Running text Adagium Hukum (pause on hover/focus)
 * - Menu mobile responsif
 * - Status advokat (TERSEDIA / SIDANG / ADVOKASI LAPANGAN)
 * - Uji koneksi frontend -> backend Google Apps Script
 * - Panel mengambang AIDIL AI (status jujur belum dikonfigurasi)
 */
(function () {
  const cfg = window.APP_FRONTEND_CONFIG || {
    DEFAULT_TIMEZONE: 'Asia/Makassar',
    TIMEZONE_LABEL: 'WITA (UTC+8)',
    LOCALE: 'id-ID'
  };

  let activeTimezone = cfg.DEFAULT_TIMEZONE;
  let activeTimezoneLabel = cfg.TIMEZONE_LABEL;

  function escapeText(str) {
    return String(str || '');
  }

  // --- Jam Digital Real-Time ---
  function updateClock() {
    const timeEl = document.getElementById('live-time');
    const dateEl = document.getElementById('live-date');
    const tzEl = document.getElementById('live-timezone');
    if (!timeEl || !dateEl) return;

    const now = new Date();
    try {
      const timeFormatter = new Intl.DateTimeFormat(cfg.LOCALE, {
        timeZone: activeTimezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const dateFormatter = new Intl.DateTimeFormat(cfg.LOCALE, {
        timeZone: activeTimezone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      timeEl.textContent = timeFormatter.format(now).replace(/\./g, ':');
      dateEl.textContent = dateFormatter.format(now);
      if (tzEl) tzEl.textContent = activeTimezoneLabel;
    } catch (err) {
      timeEl.textContent = now.toTimeString().slice(0, 8);
      dateEl.textContent = now.toLocaleDateString('id-ID');
    }
  }

  // --- Status Advokat ---
  const VALID_STATUS_LABELS = {
    TERSEDIA: { label: 'TERSEDIA', cls: 'status-available' },
    SIDANG: { label: 'SIDANG', cls: 'status-court' },
    ADVOKASI_LAPANGAN: { label: 'ADVOKASI LAPANGAN', cls: 'status-field' }
  };

  function renderAdvocateStatus(statusKey) {
    const badge = document.getElementById('advocate-status-badge');
    const text = document.getElementById('advocate-status-text');
    if (!badge || !text) return;
    const info = VALID_STATUS_LABELS[statusKey] || VALID_STATUS_LABELS.TERSEDIA;
    badge.className = 'status-badge ' + info.cls;
    text.textContent = info.label;
  }

  // --- Adagium Ticker ---
  function renderAdagium(items) {
    const track = document.getElementById('adagium-track');
    if (!track || !Array.isArray(items) || items.length === 0) return;

    track.textContent = '';
    const fragment = document.createDocumentFragment();
    // Gandakan item agar pergerakan ticker mulus tanpa jeda kosong
    const loopItems = items.concat(items);
    loopItems.forEach(function (item) {
      const span = document.createElement('span');
      span.className = 'ticker-item';

      const quote = document.createElement('strong');
      quote.className = 'ticker-quote';
      quote.textContent = escapeText(item.text);
      span.appendChild(quote);

      if (item.translation) {
        const sep = document.createElement('span');
        sep.className = 'ticker-sep';
        sep.textContent = ' — ';
        span.appendChild(sep);

        const tr = document.createElement('span');
        tr.className = 'ticker-translation';
        tr.textContent = escapeText(item.translation);
        span.appendChild(tr);
      }

      if (item.source) {
        const src = document.createElement('em');
        src.className = 'ticker-source';
        src.textContent = ' (' + escapeText(item.source) + ')';
        span.appendChild(src);
      }

      fragment.appendChild(span);
    });
    track.appendChild(fragment);
  }

  // --- Navigasi Mobile ---
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('main-nav');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      const isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Panel AIDIL AI Mengambang ---
  function initAiDrawer() {
    const fab = document.getElementById('aidil-ai-fab');
    const panel = document.getElementById('aidil-ai-panel');
    const closeBtn = document.getElementById('aidil-ai-close');
    if (!fab || !panel || !closeBtn) return;

    function openPanel() {
      panel.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      closeBtn.focus();
    }

    function closePanel() {
      panel.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      fab.focus();
    }

    fab.addEventListener('click', function () {
      if (panel.hidden) openPanel();
      else closePanel();
    });
    closeBtn.addEventListener('click', closePanel);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) closePanel();
    });
  }

  // --- Koleksi Default Adagium Hukum Klasik (otomatis diganti bila sheet ADAGIUM_HUKUM diisi Owner) ---
  const DEFAULT_ADAGIUM = [
    { text: 'Fiat justitia ruat caelum', translation: 'Hendaklah keadilan ditegakkan sekalipun langit akan runtuh', source: 'Adagium Klasik' },
    { text: 'Ubi societas ibi ius', translation: 'Di mana ada masyarakat, di situ ada hukum', source: 'Cicero' },
    { text: 'Audi et alteram partem', translation: 'Dengarkanlah juga pihak yang lain', source: 'Asas Hukum Acara' },
    { text: 'Presumption of innocence', translation: 'Setiap orang dianggap tidak bersalah sampai terbukti bersalah berdasarkan putusan berkekuatan hukum tetap', source: 'Asas Praduga Tak Bersalah' },
    { text: 'Nullum delictum nulla poena sine praevia lege poenali', translation: 'Tiada suatu perbuatan dapat dipidana kecuali berdasarkan ketentuan pidana yang telah ada sebelumnya', source: 'Asas Legalitas' },
    { text: 'Lex specialis derogat legi generali', translation: 'Hukum yang bersifat khusus mengesampingkan hukum yang bersifat umum', source: 'Asas Penafsiran Hukum' },
    { text: 'Lex superior derogat legi inferiori', translation: 'Hukum yang lebih tinggi mengesampingkan hukum yang lebih rendah', source: 'Asas Hierarki Peraturan' },
    { text: 'Lex posterior derogat legi priori', translation: 'Hukum yang baru mengesampingkan hukum yang lama', source: 'Asas Penafsiran Hukum' },
    { text: 'Pacta sunt servanda', translation: 'Setiap perjanjian yang dibuat secara sah berlaku sebagai undang-undang bagi para pembuatnya', source: 'Asas Hukum Perjanjian' },
    { text: 'Actori incumbit probatio', translation: 'Siapa yang mendalilkan, dialah yang wajib membuktikan', source: 'Asas Pembuktian' },
    { text: 'Ignorantia juris non excusat', translation: 'Ketidaktahuan akan hukum tidak dapat memaafkan seseorang', source: 'Asas Fiksi Hukum' },
    { text: 'Ne bis in idem', translation: 'Perkara yang sama tidak boleh dituntut atau diadili dua kali', source: 'Asas Hukum Acara' },
    { text: 'Equality before the law', translation: 'Setiap orang memiliki kedudukan yang sama di hadapan hukum', source: 'Asas Negara Hukum' },
    { text: 'In dubio pro reo', translation: 'Apabila terjadi keraguan, maka putusan harus menguntungkan terdakwa', source: 'Asas Hukum Pidana' },
    { text: 'Unus testis nullus testis', translation: 'Satu orang saksi bukanlah saksi', source: 'Asas Pembuktian' },
    { text: 'Salus populi suprema lex esto', translation: 'Keselamatan rakyat adalah hukum yang tertinggi', source: 'Cicero' },
    { text: 'Ius curia novit', translation: 'Hakim dianggap mengetahui hukumnya', source: 'Asas Hukum Acara' },
    { text: 'Summum ius summa iniuria', translation: 'Penerapan hukum yang terlalu kaku dapat menimbulkan ketidakadilan yang besar', source: 'Cicero' }
  ];

  // --- Uji Koneksi Backend ---
  async function checkBackendConnection() {
    const statusEl = document.getElementById('backend-status-text');
    const dotEl = document.getElementById('backend-status-dot');
    const btn = document.getElementById('btn-test-backend');
    if (!statusEl || !dotEl) return;

    if (btn) btn.disabled = true;
    dotEl.className = 'conn-dot is-checking';
    statusEl.textContent = 'Memeriksa koneksi backend...';

    const res = await window.ApiClient.health();
    if (res && res.ok) {
      dotEl.className = 'conn-dot is-ok';
      const dbConnected = res.data && res.data.database && res.data.database.connected;
      statusEl.textContent = dbConnected
        ? 'Backend & Google Sheets terhubung'
        : 'Backend aktif (Google Sheets belum dikonfigurasi)';

      const boot = await window.ApiClient.getPublicBootstrap();
      if (boot && boot.ok && boot.data) {
        if (boot.data.identity && boot.data.identity.advocateStatus) {
          renderAdvocateStatus(boot.data.identity.advocateStatus);
        }
        if (boot.data.identity && boot.data.identity.timezone) {
          activeTimezone = boot.data.identity.timezone;
          activeTimezoneLabel = boot.data.identity.timezoneLabel || activeTimezone;
          updateClock();
        }
        if (Array.isArray(boot.data.adagium) && boot.data.adagium.length > 0) {
          const isPlaceholderOnly = boot.data.adagium.length === 1 &&
            String(boot.data.adagium[0].id || '').indexOf('PLACEHOLDER') !== -1;
          renderAdagium(isPlaceholderOnly ? DEFAULT_ADAGIUM : boot.data.adagium);
        }
      }
    } else {
      dotEl.className = 'conn-dot is-warn';
      statusEl.textContent = (res && res.error && res.error.message)
        ? res.error.message
        : 'Backend belum terhubung.';
    }

    if (btn) btn.disabled = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateClock();
    setInterval(updateClock, 1000);
    initMobileNav();
    initAiDrawer();
    renderAdvocateStatus('TERSEDIA');
    renderAdagium(DEFAULT_ADAGIUM);

    const btnTest = document.getElementById('btn-test-backend');
    if (btnTest) btnTest.addEventListener('click', checkBackendConnection);
    checkBackendConnection();
  });
})();
