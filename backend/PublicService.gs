/**
 * PublicService.gs — Layanan baca-saja (read-only) untuk data publik website.
 * Keamanan: hanya mengembalikan entri dengan visibilitas publik dan status terbit/aktif.
 * Tidak pernah membaca atau mengekspos sheet privat (CONSULTATIONS, CONFLICT_CHECKS,
 * COURT_SCHEDULE, ADMIN_USERS, ADMIN_LOGS, BACKUP_LOGS).
 */

function isPublicFlag_(val) {
  if (val === true) return true;
  const s = String(val || '').trim().toUpperCase();
  return s === 'TRUE' || s === '1' || s === 'YES' || s === 'YA';
}

function getPublicSiteSettingsMap_() {
  const rows = readAllRecords(SHEETS.SITE_SETTINGS);
  const map = {};
  rows.forEach(function (r) {
    if (isPublicFlag_(r.IS_PUBLIC) && r.SETTING_KEY) {
      map[String(r.SETTING_KEY).trim()] = r.SETTING_VALUE;
    }
  });
  return map;
}

function getPublicBootstrapDataFromSheets_() {
  const settings = getPublicSiteSettingsMap_();

  const adagiumRows = readAllRecords(SHEETS.ADAGIUM_HUKUM)
    .filter(function (r) {
      return isPublicFlag_(r.IS_ACTIVE) || String(r.STATUS || '').toUpperCase() === CONTENT_STATUS.PUBLISHED;
    })
    .sort(function (a, b) { return (Number(a.SORT_ORDER) || 999) - (Number(b.SORT_ORDER) || 999); })
    .map(function (r) {
      return {
        id: r.ID,
        text: r.TEXT || r.ADAGIUM || '',
        translation: r.TRANSLATION || '',
        source: r.SOURCE || ''
      };
    });

  return {
    identity: {
      websiteName: settings.WEBSITE_NAME || 'AIDIL, S.H., M.H.',
      advocateName: settings.ADVOCATE_NAME || 'AIDIL, S.H., M.H.',
      roleTitle: settings.ROLE_TITLE || '[Placeholder: Advokat / Konsultan Hukum]',
      tagline: settings.TAGLINE || '[Placeholder: Deskripsi singkat profesional — diisi oleh Owner]',
      timezone: settings.TIMEZONE || APP_CONFIG.DEFAULT_TIMEZONE,
      timezoneLabel: settings.TIMEZONE_LABEL || APP_CONFIG.TIMEZONE_LABEL,
      advocateStatus: settings.ADVOCATE_STATUS || ADVOCATE_STATUS.TERSEDIA
    },
    adagium: adagiumRows.length > 0 ? adagiumRows : [
      {
        id: 'ADG_PLACEHOLDER_1',
        text: '[Placeholder: Adagium hukum akan dimuat dari sheet ADAGIUM_HUKUM]',
        translation: 'Tambahkan adagium terverifikasi beserta sumber melalui Dashboard Owner.',
        source: ''
      }
    ],
    contact: {
      whatsapp: settings.CONTACT_WHATSAPP || '[Placeholder: Nomor WhatsApp]',
      email: settings.CONTACT_EMAIL || '[Placeholder: Email Resmi]',
      address: settings.CONTACT_ADDRESS || '[Placeholder: Alamat Kantor]',
      hours: settings.SERVICE_HOURS || '[Placeholder: Jam Layanan]'
    }
  };
}

function getPublicProfile_() {
  const pubFilter = function (r) {
    return isPublicFlag_(r.IS_PUBLIC) && String(r.STATUS || '').toUpperCase() !== CONTENT_STATUS.ARCHIVED;
  };
  const sortFn = function (a, b) { return (Number(a.SORT_ORDER) || 999) - (Number(b.SORT_ORDER) || 999); };

  return {
    profile: readAllRecords(SHEETS.PROFILE).filter(pubFilter).sort(sortFn),
    education: readAllRecords(SHEETS.EDUCATION).filter(pubFilter).sort(sortFn),
    experience: readAllRecords(SHEETS.EXPERIENCE).filter(pubFilter).sort(sortFn),
    organizations: readAllRecords(SHEETS.ORGANIZATIONS).filter(pubFilter).sort(sortFn),
    training: readAllRecords(SHEETS.TRAINING).filter(pubFilter).sort(sortFn),
    awards: readAllRecords(SHEETS.AWARDS).filter(pubFilter).sort(sortFn),
    skills: readAllRecords(SHEETS.SKILLS).filter(pubFilter).sort(sortFn)
  };
}

function getPublicServices_(category) {
  const catFilter = sanitizeText(category || '', 120).toLowerCase();
  return readAllRecords(SHEETS.SERVICES)
    .filter(function (r) {
      if (!isPublicFlag_(r.IS_PUBLIC)) return false;
      const st = String(r.STATUS || '').toUpperCase();
      if (st === SERVICE_STATUS.DRAFT || st === CONTENT_STATUS.ARCHIVED) return false;
      if (catFilter && String(r.CATEGORY || '').toLowerCase() !== catFilter) return false;
      return true;
    })
    .sort(function (a, b) { return (Number(a.SORT_ORDER) || 999) - (Number(b.SORT_ORDER) || 999); });
}

function getPublicArticles_(category, limit) {
  const catFilter = sanitizeText(category || '', 120).toLowerCase();
  const max = Math.min(Number(limit) || 20, APP_CONFIG.MAX_PAGE_SIZE);
  return readAllRecords(SHEETS.ARTICLES)
    .filter(function (r) {
      if (!isPublicFlag_(r.IS_PUBLIC)) return false;
      if (String(r.STATUS || '').toUpperCase() !== CONTENT_STATUS.PUBLISHED) return false;
      if (catFilter && String(r.CATEGORY_ID || '').toLowerCase() !== catFilter && String(r.CONTENT_TYPE || '').toLowerCase() !== catFilter) return false;
      return true;
    })
    .slice(0, max);
}

function getPublicDictionary_(query) {
  const q = sanitizeText(query || '', 120).toLowerCase();
  return readAllRecords(SHEETS.LEGAL_DICTIONARY)
    .filter(function (r) {
      if (!isPublicFlag_(r.IS_PUBLIC)) return false;
      if (String(r.STATUS || '').toUpperCase() !== CONTENT_STATUS.PUBLISHED) return false;
      if (!q) return true;
      return String(r.TERM || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.DEFINITION || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.CATEGORY || '').toLowerCase().indexOf(q) !== -1;
    })
    .sort(function (a, b) { return String(a.TERM || '').localeCompare(String(b.TERM || ''), 'id'); });
}

function getPublicFaq_(query) {
  const q = sanitizeText(query || '', 120).toLowerCase();
  return readAllRecords(SHEETS.FAQ)
    .filter(function (r) {
      if (!isPublicFlag_(r.IS_PUBLIC)) return false;
      if (String(r.STATUS || '').toUpperCase() !== CONTENT_STATUS.PUBLISHED) return false;
      if (!q) return true;
      return String(r.QUESTION || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.ANSWER || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.CATEGORY || '').toLowerCase().indexOf(q) !== -1;
    })
    .sort(function (a, b) { return (Number(a.SORT_ORDER) || 999) - (Number(b.SORT_ORDER) || 999); });
}

function getPublicGallery_() {
  return readAllRecords(SHEETS.GALLERY)
    .filter(function (r) {
      return isPublicFlag_(r.IS_PUBLIC) && String(r.STATUS || '').toUpperCase() === CONTENT_STATUS.PUBLISHED;
    });
}
