/**
 * InitDb.gs — Inisialisasi database Google Sheets yang idempoten & non-destruktif.
 * Hanya dijalankan dari editor Google Apps Script atau oleh Owner yang terautentikasi.
 * TIDAK BOLEH diekspos ke endpoint publik.
 */

function initDatabase() {
  return withScriptLock(function () {
    const ss = getSpreadsheet();
    const sheetNames = getAllSchemaSheetNames();
    const created = [];
    const headerInitialized = [];
    const existing = [];
    const headerMismatches = [];

    sheetNames.forEach(function (name) {
      const expected = DB_SCHEMA[name];
      let sheet = ss.getSheetByName(name);

      if (!sheet) {
        sheet = ss.insertSheet(name);
        sheet.getRange(1, 1, 1, expected.length).setValues([expected]);
        sheet.setFrozenRows(1);
        created.push(name);
        return;
      }

      const lastRow = sheet.getLastRow();
      const lastCol = sheet.getLastColumn();

      if (lastRow === 0 || lastCol === 0) {
        sheet.getRange(1, 1, 1, expected.length).setValues([expected]);
        sheet.setFrozenRows(1);
        headerInitialized.push(name);
        return;
      }

      const currentHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0]
        .map(function (h) { return String(h).trim(); });

      const matches = expected.every(function (col, idx) {
        return currentHeaders[idx] === col;
      });

      if (matches) {
        existing.push(name);
      } else {
        headerMismatches.push({
          sheet: name,
          expectedCount: expected.length,
          currentCount: currentHeaders.length
        });
      }
    });

    // Catat log inisialisasi bila sheet ADMIN_LOGS tersedia
    const logsSheet = ss.getSheetByName(SHEETS.ADMIN_LOGS);
    if (logsSheet) {
      logsSheet.appendRow([
        generateId('LOG'),
        'DB_INIT',
        'OWNER_SCRIPT',
        'SYSTEM',
        APP_CONFIG.SCHEMA_VERSION,
        'Inisialisasi database: ' + created.length + ' dibuat, ' + existing.length + ' valid, ' + headerMismatches.length + ' berbeda.',
        headerMismatches.length === 0 ? 'OK' : 'WARN',
        nowIso()
      ]);
    }

    return {
      schemaVersion: APP_CONFIG.SCHEMA_VERSION,
      totalSheets: sheetNames.length,
      created: created,
      headerInitialized: headerInitialized,
      existing: existing,
      headerMismatches: headerMismatches
    };
  });
}

function getSchemaSummary() {
  const names = getAllSchemaSheetNames();
  return {
    schemaVersion: APP_CONFIG.SCHEMA_VERSION,
    totalSheets: names.length,
    sheetNames: names
  };
}
