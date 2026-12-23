/**
 * OwnerService.gs — Layanan CRUD terproteksi untuk Dashboard Owner (1 peran: OWNER).
 * Setiap fungsi WAJIB memvalidasi token sesi melalui requireOwnerSession().
 * Sheet ADMIN_USERS tidak diizinkan diakses melalui CRUD generik.
 */

const OWNER_ALLOWED_SHEETS = Object.freeze({
  SITE_SETTINGS: SHEETS.SITE_SETTINGS,
  ADMIN_LOGS: SHEETS.ADMIN_LOGS,
  PROFILE: SHEETS.PROFILE,
  EDUCATION: SHEETS.EDUCATION,
  EXPERIENCE: SHEETS.EXPERIENCE,
  ORGANIZATIONS: SHEETS.ORGANIZATIONS,
  TRAINING: SHEETS.TRAINING,
  AWARDS: SHEETS.AWARDS,
  SKILLS: SHEETS.SKILLS,
  SERVICES: SHEETS.SERVICES,
  ARTICLES: SHEETS.ARTICLES,
  CATEGORIES: SHEETS.CATEGORIES,
  TAGS: SHEETS.TAGS,
  LEGAL_REFERENCES: SHEETS.LEGAL_REFERENCES,
  LEGAL_DOCUMENTS: SHEETS.LEGAL_DOCUMENTS,
  LEGAL_DICTIONARY: SHEETS.LEGAL_DICTIONARY,
  FAQ: SHEETS.FAQ,
  DOCUMENT_TEMPLATES: SHEETS.DOCUMENT_TEMPLATES,
  CONSULTATIONS: SHEETS.CONSULTATIONS,
  CONFLICT_CHECKS: SHEETS.CONFLICT_CHECKS,
  APPOINTMENTS: SHEETS.APPOINTMENTS,
  CONSULTATION_TRACKING: SHEETS.CONSULTATION_TRACKING,
  GALLERY: SHEETS.GALLERY,
  ADAGIUM_HUKUM: SHEETS.ADAGIUM_HUKUM,
  COURT_SCHEDULE: SHEETS.COURT_SCHEDULE,
  AI_SETTINGS: SHEETS.AI_SETTINGS,
  AI_KNOWLEDGE: SHEETS.AI_KNOWLEDGE,
  AI_REFERENCES: SHEETS.AI_REFERENCES,
  AI_SESSIONS: SHEETS.AI_SESSIONS,
  AI_MESSAGES: SHEETS.AI_MESSAGES,
  ANALYTICS: SHEETS.ANALYTICS,
  NOTIFICATIONS: SHEETS.NOTIFICATIONS,
  BACKUP_LOGS: SHEETS.BACKUP_LOGS
});

function resolveOwnerSheet_(name) {
  const key = String(name || '').trim().toUpperCase();
  return OWNER_ALLOWED_SHEETS[key] || null;
}

function handleOwnerDashboard_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const counts = {
    services: readAllRecords(SHEETS.SERVICES).length,
    articles: readAllRecords(SHEETS.ARTICLES).length,
    dictionary: readAllRecords(SHEETS.LEGAL_DICTIONARY).length,
    faq: readAllRecords(SHEETS.FAQ).length,
    consultations: readAllRecords(SHEETS.CONSULTATIONS).length,
    conflictChecks: readAllRecords(SHEETS.CONFLICT_CHECKS).length,
    courtSchedule: readAllRecords(SHEETS.COURT_SCHEDULE).length,
    adagium: readAllRecords(SHEETS.ADAGIUM_HUKUM).length,
    notificationsUnread: readAllRecords(SHEETS.NOTIFICATIONS).filter(function (n) {
      return String(n.IS_READ || '').toUpperCase() !== 'TRUE';
    }).length
  };

  return okResponse({
    owner: auth.session.username,
    counts: counts,
    schemaVersion: APP_CONFIG.SCHEMA_VERSION
  }, 'Ringkasan dashboard dimuat.');
}

function handleOwnerList_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const sheetName = resolveOwnerSheet_(body && body.sheet);
  if (!sheetName) return errorResponse('INVALID_SHEET', 'Modul data tidak valid atau tidak diizinkan.');

  const limit = Math.min(Number(body && body.limit) || 50, 200);
  const records = readAllRecords(sheetName).slice(0, limit);
  const headers = DB_SCHEMA[sheetName] || [];

  return okResponse({
    sheet: sheetName,
    headers: headers,
    records: records,
    total: records.length
  }, 'Data modul dimuat.');
}

function handleOwnerCreate_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const sheetName = resolveOwnerSheet_(body && body.sheet);
  if (!sheetName || sheetName === SHEETS.ADMIN_LOGS) {
    return errorResponse('INVALID_SHEET', 'Modul data tidak mengizinkan penambahan langsung.');
  }

  const data = (body && body.record && typeof body.record === 'object') ? body.record : null;
  if (!data) return errorResponse('VALIDATION_ERROR', 'Data record wajib diisi.');

  const payload = Object.assign({}, data);
  payload.CREATED_BY = auth.session.username;
  payload.UPDATED_BY = auth.session.username;

  const created = insertRecord(sheetName, payload, sheetName.slice(0, 4));
  writeAuthLog_('OWNER_CREATE', auth.session.username, created.ID, 'Tambah data pada ' + sheetName, 'OK');
  return okResponse(created, 'Data berhasil ditambahkan.');
}

function handleOwnerUpdate_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const sheetName = resolveOwnerSheet_(body && body.sheet);
  if (!sheetName || sheetName === SHEETS.ADMIN_LOGS) {
    return errorResponse('INVALID_SHEET', 'Modul data tidak mengizinkan perubahan langsung.');
  }

  const id = sanitizeText((body && body.id) || '', 80);
  const patch = (body && body.patch && typeof body.patch === 'object') ? body.patch : null;
  if (!id || !patch) return errorResponse('VALIDATION_ERROR', 'ID dan data perubahan wajib diisi.');

  const safePatch = Object.assign({}, patch);
  safePatch.UPDATED_BY = auth.session.username;

  const updated = updateRecordById(sheetName, id, safePatch);
  if (!updated) return errorResponse('NOT_FOUND', 'Data tidak ditemukan.');

  writeAuthLog_('OWNER_UPDATE', auth.session.username, id, 'Perbarui data pada ' + sheetName, 'OK');
  return okResponse(updated, 'Data berhasil diperbarui.');
}

function handleOwnerArchive_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const sheetName = resolveOwnerSheet_(body && body.sheet);
  if (!sheetName || sheetName === SHEETS.ADMIN_LOGS) {
    return errorResponse('INVALID_SHEET', 'Modul data tidak mengizinkan pengarsipan langsung.');
  }

  const id = sanitizeText((body && body.id) || '', 80);
  if (!id) return errorResponse('VALIDATION_ERROR', 'ID wajib diisi.');

  const archived = softArchiveRecordById(sheetName, id, auth.session.username);
  if (!archived) return errorResponse('NOT_FOUND', 'Data tidak ditemukan.');

  writeAuthLog_('OWNER_ARCHIVE', auth.session.username, id, 'Arsipkan data pada ' + sheetName, 'OK');
  return okResponse(archived, 'Data berhasil diarsipkan.');
}
