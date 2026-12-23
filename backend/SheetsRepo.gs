/**
 * SheetsRepo.gs — Layer akses data Google Sheets (batch read/write + LockService).
 * Browser tidak pernah mengakses spreadsheet secara langsung.
 */

function getSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(PROP_KEYS.SPREADSHEET_ID);
  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID belum dikonfigurasi pada Script Properties.');
  }
  return SpreadsheetApp.openById(spreadsheetId);
}

function getSheetOrNull(sheetName) {
  const ss = getSpreadsheet();
  return ss.getSheetByName(sheetName);
}

function readAllRecords(sheetName) {
  const sheet = getSheetOrNull(sheetName);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];

  const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = values[0].map(function (h) { return String(h).trim(); });
  const records = [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const obj = {};
    let hasValue = false;
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j];
      if (!key) continue;
      obj[key] = row[j];
      if (row[j] !== '' && row[j] !== null) hasValue = true;
    }
    if (hasValue) records.push(obj);
  }
  return records;
}

function withScriptLock(fn) {
  const lock = LockService.getScriptLock();
  const acquired = lock.tryLock(APP_CONFIG.LOCK_TIMEOUT_MS);
  if (!acquired) {
    throw new Error('Sistem sedang sibuk memproses perubahan lain. Silakan coba lagi.');
  }
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function getConnectionStatus() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(PROP_KEYS.SPREADSHEET_ID);
  if (!spreadsheetId) {
    return {
      configured: false,
      connected: false,
      sheetCount: 0,
      note: 'SPREADSHEET_ID belum diisi di Script Properties.'
    };
  }
  try {
    const ss = SpreadsheetApp.openById(spreadsheetId);
    return {
      configured: true,
      connected: true,
      sheetCount: ss.getSheets().length,
      schemaVersion: APP_CONFIG.SCHEMA_VERSION
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      sheetCount: 0,
      note: 'Tidak dapat membuka spreadsheet. Periksa SPREADSHEET_ID dan izin akses.'
    };
  }
}

function getHeaders(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol < 1) return [];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(function (h) { return String(h).trim(); });
}

function findRecordById(sheetName, id) {
  if (!isNonEmptyString(id)) return null;
  const records = readAllRecords(sheetName);
  for (let i = 0; i < records.length; i++) {
    if (String(records[i].ID) === String(id)) return records[i];
  }
  return null;
}

function queryRecords(sheetName, predicateFn, limit) {
  const records = readAllRecords(sheetName);
  const max = Math.min(Number(limit) || APP_CONFIG.MAX_PAGE_SIZE, APP_CONFIG.MAX_PAGE_SIZE);
  const out = [];
  for (let i = 0; i < records.length; i++) {
    if (!predicateFn || predicateFn(records[i])) {
      out.push(records[i]);
      if (out.length >= max) break;
    }
  }
  return out;
}

function insertRecord(sheetName, data, idPrefix) {
  return withScriptLock(function () {
    const sheet = getSheetOrNull(sheetName);
    if (!sheet) throw new Error('Sheet tidak ditemukan: ' + sheetName);
    const headers = getHeaders(sheet);
    if (headers.length === 0) throw new Error('Header sheet belum tersedia: ' + sheetName);

    const record = Object.assign({}, data);
    if (!record.ID) record.ID = generateId(idPrefix || sheetName.slice(0, 4));
    const ts = nowIso();
    if (headers.indexOf('CREATED_AT') !== -1 && !record.CREATED_AT) record.CREATED_AT = ts;
    if (headers.indexOf('UPDATED_AT') !== -1) record.UPDATED_AT = ts;

    const row = headers.map(function (h) {
      return record[h] !== undefined && record[h] !== null ? record[h] : '';
    });
    sheet.appendRow(row);
    return record;
  });
}

function updateRecordById(sheetName, id, patch) {
  if (!isNonEmptyString(id)) throw new Error('ID wajib diisi untuk pembaruan.');
  return withScriptLock(function () {
    const sheet = getSheetOrNull(sheetName);
    if (!sheet) throw new Error('Sheet tidak ditemukan: ' + sheetName);
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow < 2 || lastCol < 1) return null;

    const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    const headers = values[0].map(function (h) { return String(h).trim(); });
    const idCol = headers.indexOf('ID');
    if (idCol === -1) throw new Error('Kolom ID tidak ditemukan pada sheet: ' + sheetName);

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][idCol]) === String(id)) {
        const updated = {};
        for (let j = 0; j < headers.length; j++) {
          const key = headers[j];
          if (key === 'ID') {
            updated[key] = values[i][j];
          } else if (patch && Object.prototype.hasOwnProperty.call(patch, key)) {
            values[i][j] = patch[key];
            updated[key] = patch[key];
          } else {
            updated[key] = values[i][j];
          }
        }
        const updCol = headers.indexOf('UPDATED_AT');
        if (updCol !== -1) {
          const ts = nowIso();
          values[i][updCol] = ts;
          updated.UPDATED_AT = ts;
        }
        sheet.getRange(i + 1, 1, 1, lastCol).setValues([values[i]]);
        return updated;
      }
    }
    return null;
  });
}

function softArchiveRecordById(sheetName, id, actor) {
  return updateRecordById(sheetName, id, {
    STATUS: CONTENT_STATUS.ARCHIVED,
    UPDATED_BY: actor || 'OWNER'
  });
}
