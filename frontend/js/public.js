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

    if (!window.ApiClient || !window.ApiClient.isConfigured()) return;

    const [svcRes, dictRes, faqRes] = await Promise.all([
      window.ApiClient.getPublicServices(),
      window.ApiClient.getPublicDictionary(''),
      window.ApiClient.getPublicFaq('')
    ]);

    if (svcRes && svcRes.ok) renderServicesCatalogue(svcRes.data);
    if (dictRes && dictRes.ok) renderDictionary(dictRes.data, '');
    if (faqRes && faqRes.ok) renderFaq(faqRes.data, '');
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
        if (res && res.ok) renderDictionary(res.data, q);
        else renderDictionary([], q);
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
