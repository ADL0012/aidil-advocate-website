/**
 * Utils.gs — Utilitas bersama: ID stabil, timestamp, sanitasi, validasi, & format respons.
 */

function generateId(prefix) {
  const safePrefix = String(prefix || 'REC').toUpperCase().replace(/[^A-Z0-9_]/g, '');
  const randomPart = Utilities.getUuid().split('-')[0].toUpperCase();
  const timePart = new Date().getTime().toString(36).toUpperCase();
  return safePrefix + '_' + timePart + '_' + randomPart;
}

function nowIso() {
  return new Date().toISOString();
}

function sanitizeText(value, maxLength) {
  if (value === null || value === undefined) return '';
  const limit = maxLength || 2000;
  return String(value).trim().slice(0, limit);
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function okResponse(data, message) {
  return {
    ok: true,
    message: message || 'Berhasil',
    data: data === undefined ? null : data,
    timestamp: nowIso()
  };
}

function errorResponse(code, message) {
  return {
    ok: false,
    error: {
      code: code || 'INTERNAL_ERROR',
      message: message || 'Terjadi kesalahan pada server.'
    },
    timestamp: nowIso()
  };
}

function jsonOutput(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
