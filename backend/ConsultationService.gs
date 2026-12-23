/**
 * ConsultationService.gs — Sistem Konsultasi & Pemeriksaan Konflik Kepentingan internal.
 * - Mengumpulkan identitas minimum & mewajibkan persetujuan privasi.
 * - Membuat entri CONFLICT_CHECKS internal (tidak pernah diekspos ke publik).
 * - Pelacakan publik wajib menggunakan kombinasi REFERENCE_CODE + TRACKING_TOKEN (disimpan ter-hash).
 * - Membuat notifikasi minimal untuk Owner tanpa detail perkara sensitif.
 */

function hashTrackingToken_(token) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(digest);
}

function generateReferenceCode_() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const suffix = Utilities.getUuid().slice(0, 4).toUpperCase();
  return 'KNS-' + year + '-' + rand + suffix;
}

function handleConsultationSubmit_(body) {
  const fullName = sanitizeText((body && body.fullName) || '', 120);
  const whatsapp = sanitizeText((body && body.whatsapp) || '', 30);
  const email = sanitizeText((body && body.email) || '', 120).toLowerCase();
  const legalCategory = sanitizeText((body && body.legalCategory) || '', 120);
  const partiesMinimal = sanitizeText((body && body.partiesMinimal) || '', 300);
  const initialSummary = sanitizeText((body && body.initialSummary) || '', 1000);
  const consultationType = String((body && body.consultationType) || 'ONLINE').toUpperCase() === 'TATAP_MUKA'
    ? 'TATAP_MUKA'
    : 'ONLINE';
  const preferredDate = sanitizeText((body && body.preferredDate) || '', 30);
  const preferredTime = sanitizeText((body && body.preferredTime) || '', 30);
  const privacyConsent = Boolean(body && body.privacyConsent);
  const whatsappConsent = Boolean(body && body.whatsappConsent);
  const sourceChannel = sanitizeText((body && body.sourceChannel) || 'FORM_LANGSUNG', 40);

  if (!fullName || !legalCategory || !partiesMinimal || !privacyConsent) {
    return errorResponse(
      'VALIDATION_ERROR',
      'Nama, kategori hukum, identitas minimum para pihak, dan persetujuan privasi wajib diisi.'
    );
  }
  if (!whatsapp && !email) {
    return errorResponse('VALIDATION_ERROR', 'Isi minimal satu kontak (nomor WhatsApp atau email).');
  }

  const refCode = generateReferenceCode_();
  const rawTrackingToken = Utilities.getUuid().replace(/-/g, '').slice(0, 20).toUpperCase();
  const tokenHash = hashTrackingToken_(rawTrackingToken);

  const created = insertRecord(SHEETS.CONSULTATIONS, {
    REFERENCE_CODE: refCode,
    FULL_NAME: fullName,
    WHATSAPP: whatsapp,
    EMAIL: email,
    LEGAL_CATEGORY: legalCategory,
    PARTIES_MINIMAL: partiesMinimal,
    INITIAL_SUMMARY: initialSummary,
    CONSULTATION_TYPE: consultationType,
    PREFERRED_DATE: preferredDate,
    PREFERRED_TIME: preferredTime,
    PRIVACY_CONSENT: 'TRUE',
    WHATSAPP_CONSENT: whatsappConsent ? 'TRUE' : 'FALSE',
    SOURCE_CHANNEL: sourceChannel,
    STATUS: CONSULTATION_STATUS.DITERIMA
  }, 'KNS');

  // Buat catatan pelacakan aman (token disimpan dalam bentuk hash)
  insertRecord(SHEETS.CONSULTATION_TRACKING, {
    CONSULTATION_ID: created.ID,
    REFERENCE_CODE: refCode,
    TOKEN_HASH: tokenHash,
    LAST_STATUS: CONSULTATION_STATUS.DITERIMA,
    PUBLIC_NOTE: 'Permohonan telah diterima dan menunggu peninjauan awal.'
  }, 'TRK');

  // Buat pemeriksaan konflik kepentingan internal (privat)
  insertRecord(SHEETS.CONFLICT_CHECKS, {
    CONSULTATION_ID: created.ID,
    CHECK_STATUS: 'PENDING',
    REVIEWER: '',
    REVIEWED_AT: '',
    RATIONALE_INTERNAL: ''
  }, 'CFC');

  // Notifikasi minimal untuk Owner (tanpa detail perkara sensitif)
  insertRecord(SHEETS.NOTIFICATIONS, {
    EVENT_TYPE: 'CONSULTATION_NEW',
    TITLE: 'Permohonan Konsultasi Baru',
    MESSAGE: 'Ref ' + refCode + ' (' + legalCategory + ') menunggu pemeriksaan konflik kepentingan.',
    IS_READ: 'FALSE',
    SEVERITY: 'INFO',
    TARGET_MODULE: 'CONSULTATIONS',
    TARGET_ID: created.ID
  }, 'NTF');

  return okResponse({
    referenceCode: refCode,
    trackingToken: rawTrackingToken,
    status: CONSULTATION_STATUS.DITERIMA,
    note: 'Simpan Nomor Referensi dan Kode Pelacakan ini secara aman. Konsultasi awal belum membentuk hubungan advokat-klien.'
  }, 'Permohonan konsultasi berhasil dikirim.');
}

function handleConsultationTrack_(body) {
  const refCode = sanitizeText((body && body.referenceCode) || '', 40).toUpperCase();
  const trackingToken = sanitizeText((body && body.trackingToken) || '', 64).toUpperCase();

  if (!refCode || !trackingToken) {
    return errorResponse('VALIDATION_ERROR', 'Nomor referensi dan kode pelacakan wajib diisi.');
  }

  const rows = readAllRecords(SHEETS.CONSULTATION_TRACKING);
  const inputHash = hashTrackingToken_(trackingToken);
  let matched = null;

  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].REFERENCE_CODE || '').toUpperCase() === refCode) {
      if (constantTimeEquals_(inputHash, String(rows[i].TOKEN_HASH || ''))) {
        matched = rows[i];
        break;
      }
    }
  }

  if (!matched) {
    return errorResponse('NOT_FOUND', 'Nomor referensi atau kode pelacakan tidak sesuai.');
  }

  // Hanya mengembalikan status publik & catatan umum — TIDAK pernah membuka hasil konflik kepentingan internal
  return okResponse({
    referenceCode: matched.REFERENCE_CODE,
    status: matched.LAST_STATUS,
    publicNote: matched.PUBLIC_NOTE || '',
    updatedAt: matched.UPDATED_AT || matched.CREATED_AT || ''
  }, 'Status konsultasi ditemukan.');
}
