/**
 * public.js — Modul tampilan interaktif Website Publik (Tahap 4 Bagian 2):
 * - Katalog 15 kategori Layanan Hukum
 * - Pencarian Kamus Hukum (read-only dari Google Sheets)
 * - Pencarian & akordeon FAQ Hukum (read-only dari Google Sheets)
 * - Profil CV & Dokumentasi (empty state jujur bila belum diisi Owner)
 */
(function () {
  const SERVICE_CATEGORIES = [
    'Hukum Pidana',
    'Hukum Perdata',
    'Hukum Pertanahan dan Agraria',
    'Hukum Keluarga',
    'Hukum Bisnis dan Perusahaan',
    'Hukum Tata Usaha Negara',
    'Hukum Tata Negara dan Konstitusi',
    'Hukum Ketenagakerjaan',
    'Hukum Lingkungan',
    'Hukum Pertambangan dan Energi',
    'Hukum Administrasi Pemerintahan dan Pengadaan',
    'Hak Kekayaan Intelektual',
    'Hukum Perlindungan Konsumen',
    'Hukum Teknologi dan Informasi',
    'Penyelesaian Sengketa dan Layanan Hukum Umum'
  ];

  const DEFAULT_DICTIONARY = [
    { TERM: 'Advokat', CATEGORY: 'Profesi Hukum', DEFINITION: 'Orang yang berprofesi memberi jasa hukum, baik di dalam maupun di luar pengadilan yang memenuhi persyaratan berdasarkan ketentuan undang-undang.', LEGAL_BASIS: 'UU No. 18 Tahun 2003 tentang Advokat' },
    { TERM: 'Somasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Peringatan atau teguran tertulis yang diberikan kepada debitur atau pihak tertentu agar memenuhi kewajiban prestasinya dalam jangka waktu tertentu sebelum ditempuh jalur hukum.', LEGAL_BASIS: 'KUHPerdata (Buku III tentang Perikatan)' },
    { TERM: 'Wanprestasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Keadaan ketika salah satu pihak dalam perjanjian tidak melaksanakan kewajiban yang telah disepakati, terlambat melaksanakan, atau melaksanakan tetapi tidak sesuai perjanjian.', LEGAL_BASIS: 'KUHPerdata (Buku III tentang Perikatan)' },
    { TERM: 'Perbuatan Melawan Hukum (PMH)', CATEGORY: 'Hukum Perdata', DEFINITION: 'Setiap perbuatan yang melanggar hukum dan membawa kerugian kepada orang lain, sehingga mewajibkan pihak yang karena salahnya menimbulkan kerugian tersebut untuk mengganti kerugian.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Gugatan', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Permohonan yang diajukan oleh penggugat kepada pengadilan agar pengadilan memeriksa dan memutus suatu sengketa perdata terhadap tergugat.', LEGAL_BASIS: 'HIR / RBg' },
    { TERM: 'Eksepsi', CATEGORY: 'Hukum Acara', DEFINITION: 'Tangkisan atau keberatan yang diajukan tergugat atau terdakwa terhadap hal-hal yang bersifat formal/prosedural tanpa langsung menyentuh pokok perkara.', LEGAL_BASIS: 'HIR / RBg / KUHAP' },
    { TERM: 'Praduga Tak Bersalah', CATEGORY: 'Hukum Pidana', DEFINITION: 'Asas bahwa setiap orang yang disangka, ditangkap, ditahan, dituntut, atau dihadapkan di muka sidang pengadilan wajib dianggap tidak bersalah sampai ada putusan pengadilan yang berkekuatan hukum tetap.', LEGAL_BASIS: 'UU No. 48 Tahun 2009 tentang Kekuasaan Kehakiman & KUHAP' },
    { TERM: 'Daluwarsa', CATEGORY: 'Hukum Umum', DEFINITION: 'Lewatnya jangka waktu tertentu menurut undang-undang yang dapat mengakibatkan timbulnya suatu hak atau hapusnya hak untuk menuntut atau melaksanakan penuntutan hukum.', LEGAL_BASIS: 'KUHPerdata & KUHP' },
    { TERM: 'Mediasi', CATEGORY: 'Penyelesaian Sengketa', DEFINITION: 'Cara penyelesaian sengketa melalui proses perundingan untuk memperoleh kesepakatan para pihak dengan dibantu oleh mediator yang netral.', LEGAL_BASIS: 'PERMA tentang Prosedur Mediasi di Pengadilan' },
    { TERM: 'Legal Opinion', CATEGORY: 'Layanan Hukum', DEFINITION: 'Pendapat hukum tertulis yang disusun oleh advokat atau konsultan hukum berdasarkan fakta dan peraturan perundang-undangan yang berlaku untuk menjawab persoalan hukum tertentu.', LEGAL_BASIS: 'Praktik Profesi Advokat' },
    { TERM: 'Surat Kuasa Khusus', CATEGORY: 'Hukum Acara', DEFINITION: 'Pemberian kuasa tertulis dari pemberi kuasa kepada penerima kuasa (seperti advokat) untuk mewakili kepentingan hukum dalam suatu perkara atau tindakan hukum tertentu.', LEGAL_BASIS: 'KUHPerdata & HIR/RBg' },
    { TERM: 'Ne Bis In Idem', CATEGORY: 'Hukum Acara', DEFINITION: 'Asas yang melarang seseorang dituntut atau diadili dua kali atas perbuatan atau perkara yang sama setelah adanya putusan pengadilan yang berkekuatan hukum tetap.', LEGAL_BASIS: 'KUHP & Hukum Acara' },
    { TERM: 'Putusan Inkracht', CATEGORY: 'Hukum Acara', DEFINITION: 'Putusan pengadilan yang telah memperoleh kekuatan hukum tetap sehingga tidak dapat lagi diajukan upaya hukum biasa (banding atau kasasi).', LEGAL_BASIS: 'KUHAP & Hukum Acara Perdata' },
    { TERM: 'Force Majeure', CATEGORY: 'Hukum Perdata', DEFINITION: 'Keadaan memaksa di luar kendali para pihak yang menghalangi pemenuhan kewajiban perjanjian tanpa adanya kesalahan pihak tersebut.', LEGAL_BASIS: 'KUHPerdata (Buku III tentang Perikatan)' },
    { TERM: 'Restorative Justice', CATEGORY: 'Hukum Pidana', DEFINITION: 'Pendekatan penyelesaian perkara tindak pidana yang menekankan pemulihan kembali pada keadaan semula dan keseimbangan perlindungan kepentingan korban serta pelaku.', LEGAL_BASIS: 'Ketentuan Peradilan Pidana yang Berlaku' }
  ];

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function renderServicesCatalogue(items) {
    const container = document.getElementById('services-list');
    if (!container) return;
    container.textContent = '';

    const hasLive = Array.isArray(items) && items.length > 0;
    const list = hasLive
      ? items
      : SERVICE_CATEGORIES.map(function (name) {
          return { NAME: name, CATEGORY: name, STATUS: 'DRAFT', SHORT_DESCRIPTION: 'Katalog informasi. Status ketersediaan diatur oleh Owner melalui Dashboard.' };
        });

    const grid = createEl('div', 'mini-grid');
    list.forEach(function (svc) {
      const card = createEl('div', 'mini-card');
      const title = createEl('strong', 'mini-card-title', svc.NAME || svc.CATEGORY);
      const statusText = String(svc.STATUS || 'DRAFT').toUpperCase();
      const status = createEl('span', 'mini-badge ' + (statusText === 'ACTIVE' ? 'is-active' : 'is-draft'), statusText === 'ACTIVE' ? 'AKTIF' : statusText);
      const desc = createEl('p', 'mini-card-desc', svc.SHORT_DESCRIPTION || 'Informasi ruang lingkup akan dilengkapi oleh Owner.');
      card.appendChild(title);
      card.appendChild(status);
      card.appendChild(desc);
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  function renderDictionary(items, query) {
    const container = document.getElementById('dictionary-results');
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(items) || items.length === 0) {
      const msg = query
        ? 'Istilah "' + query + '" belum ditemukan pada Kamus Hukum publik.'
        : 'Belum ada istilah Kamus Hukum yang diterbitkan oleh Owner.';
      container.appendChild(createEl('p', 'placeholder-note', msg));
      return;
    }

    const list = createEl('div', 'mini-list');
    items.slice(0, 12).forEach(function (item) {
      const row = createEl('div', 'mini-card');
      row.appendChild(createEl('strong', 'mini-card-title', item.TERM));
      if (item.CATEGORY) row.appendChild(createEl('span', 'mini-badge', item.CATEGORY));
      row.appendChild(createEl('p', 'mini-card-desc', item.DEFINITION || item.SIMPLE_EXPLANATION || ''));
      if (item.LEGAL_BASIS) {
        row.appendChild(createEl('small', 'mini-meta', 'Dasar hukum: ' + item.LEGAL_BASIS));
      }
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function renderFaq(items, query) {
    const container = document.getElementById('faq-results');
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(items) || items.length === 0) {
      const msg = query
        ? 'Pertanyaan terkait "' + query + '" belum ditemukan.'
        : 'Belum ada FAQ Hukum yang diterbitkan oleh Owner.';
      container.appendChild(createEl('p', 'placeholder-note', msg));
      return;
    }

    const list = createEl('div', 'faq-list');
    items.slice(0, 12).forEach(function (item) {
      const details = createEl('details', 'faq-item');
      const summary = createEl('summary', 'faq-question', item.QUESTION);
      const body = createEl('div', 'faq-answer');
      body.appendChild(createEl('p', '', item.ANSWER || ''));
      if (item.LEGAL_REFERENCES) {
        body.appendChild(createEl('small', 'mini-meta', 'Referensi: ' + item.LEGAL_REFERENCES));
      }
      details.appendChild(summary);
      details.appendChild(body);
      list.appendChild(details);
    });
    container.appendChild(list);
  }

  async function loadPublicModules() {
    renderServicesCatalogue([]);
    renderDictionary(DEFAULT_DICTIONARY, '');

    if (!window.ApiClient || !window.ApiClient.isConfigured()) return;

    const [svcRes, dictRes, faqRes] = await Promise.all([
      window.ApiClient.getPublicServices(),
      window.ApiClient.getPublicDictionary(''),
      window.ApiClient.getPublicFaq('')
    ]);

    if (svcRes && svcRes.ok) renderServicesCatalogue(svcRes.data);
    if (dictRes && dictRes.ok && Array.isArray(dictRes.data) && dictRes.data.length > 0) {
      renderDictionary(dictRes.data, '');
    }
    if (faqRes && faqRes.ok) renderFaq(faqRes.data, '');
  }

  function filterDefaultDictionary(query) {
    const q = String(query || '').toLowerCase();
    if (!q) return DEFAULT_DICTIONARY;
    return DEFAULT_DICTIONARY.filter(function (item) {
      return String(item.TERM || '').toLowerCase().indexOf(q) !== -1 ||
        String(item.DEFINITION || '').toLowerCase().indexOf(q) !== -1 ||
        String(item.CATEGORY || '').toLowerCase().indexOf(q) !== -1;
    });
  }

  function initSearchForms() {
    const dictForm = document.getElementById('dictionary-search-form');
    const dictInput = document.getElementById('dictionary-search-input');
    if (dictForm && dictInput) {
      dictForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const q = dictInput.value.trim();
        const container = document.getElementById('dictionary-results');
        if (container) container.textContent = 'Mencari istilah...';
        const res = await window.ApiClient.getPublicDictionary(q);
        if (res && res.ok && Array.isArray(res.data) && res.data.length > 0) renderDictionary(res.data, q);
        else renderDictionary(filterDefaultDictionary(q), q);
      });
    }

    const faqForm = document.getElementById('faq-search-form');
    const faqInput = document.getElementById('faq-search-input');
    if (faqForm && faqInput) {
      faqForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const q = faqInput.value.trim();
        const container = document.getElementById('faq-results');
        if (container) container.textContent = 'Mencari FAQ...';
        const res = await window.ApiClient.getPublicFaq(q);
        if (res && res.ok) renderFaq(res.data, q);
        else renderFaq([], q);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSearchForms();
    loadPublicModules();
  });
})();
