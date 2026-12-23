/**
 * SystemService.gs — Modul tambahan Owner-only:
 * - Pemeriksaan integritas & pencatatan backup database terstruktur (BACKUP_LOGS)
 * - Penandaan notifikasi sudah dibaca (NOTIFICATIONS)
 * - Tidak mengasumsikan Google Drive sebagai pusat penyimpanan file website.
 */

function handleOwnerBackupCheck_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const sheetNames = getAllSchemaSheetNames();
  const ss = getSpreadsheet();
  let presentCount = 0;
  let totalRows = 0;
  const missing = [];

  sheetNames.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) {
      missing.push(name);
    } else {
      presentCount++;
      const r = sh.getLastRow();
      if (r > 1) totalRows += (r - 1);
    }
  });

  const status = missing.length === 0 ? 'OK' : 'WARN';
  const summary = 'Integritas database: ' + presentCount + '/' + sheetNames.length + ' sheet ada, ' + totalRows + ' baris data.';

  const log = insertRecord(SHEETS.BACKUP_LOGS, {
    BACKUP_TYPE: 'INTEGRITY_CHECK',
    STATUS: status,
    TOTAL_SHEETS: presentCount,
    TOTAL_RECORDS: totalRows,
    NOTES: missing.length > 0 ? ('Sheet hilang: ' + missing.join(', ')) : summary,
    CREATED_BY: auth.session.username
  }, 'BKP');

  writeAuthLog_('BACKUP_CHECK', auth.session.username, log.ID, summary, status);
  return okResponse({
    status: status,
    totalSchemaSheets: sheetNames.length,
    presentSheets: presentCount,
    totalRecords: totalRows,
    missingSheets: missing,
    logId: log.ID
  }, 'Pemeriksaan integritas & pencatatan backup selesai.');
}

function handleOwnerNotificationRead_(body) {
  const auth = requireOwnerSession(body && body.token);
  if (!auth.ok) return auth.error;

  const id = sanitizeText((body && body.id) || '', 80);
  if (!id) return errorResponse('VALIDATION_ERROR', 'ID notifikasi wajib diisi.');

  const updated = updateRecordById(SHEETS.NOTIFICATIONS, id, {
    IS_READ: 'TRUE',
    UPDATED_BY: auth.session.username
  });
  if (!updated) return errorResponse('NOT_FOUND', 'Notifikasi tidak ditemukan.');
  return okResponse(updated, 'Notifikasi ditandai sudah dibaca.');
}
