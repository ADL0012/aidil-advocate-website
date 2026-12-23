/**
 * AiService.gs — Konfigurasi & endpoint AIDIL AI (Asisten Informasi Hukum).
 * Guardrails:
 * - API key dan provider WAJIB disimpan di Script Properties (bukan frontend/sheet publik).
 * - Tidak pernah membuat jawaban statis palsu yang mengaku berasal dari AI.
 * - Tidak pernah mengakses data konsultasi rahasia atau jadwal sidang internal.
 */

function getAiRuntimeConfig_() {
  const props = PropertiesService.getScriptProperties();
  const provider = sanitizeText(props.getProperty(PROP_KEYS.AI_PROVIDER) || '', 40).toUpperCase();
  const apiKey = props.getProperty(PROP_KEYS.AI_API_KEY) || '';
  const configured = Boolean(provider && apiKey);
  return {
    provider: configured ? provider : 'NONE',
    configured: configured
  };
}

function handleAiStatus_() {
  const cfg = getAiRuntimeConfig_();
  return okResponse({
    assistantName: 'AIDIL AI',
    configured: cfg.configured,
    provider: cfg.provider,
    disclaimer: 'AIDIL AI adalah asisten digital informasi hukum, bukan advokat manusia dan tidak menggantikan nasihat hukum profesional.'
  }, cfg.configured ? 'AIDIL AI siap digunakan.' : 'AIDIL AI belum dikonfigurasi oleh Owner.');
}

function handleAiChat_(body) {
  const message = sanitizeText((body && body.message) || '', 1500);
  if (!message) {
    return errorResponse('VALIDATION_ERROR', 'Pesan pertanyaan wajib diisi.');
  }

  const cfg = getAiRuntimeConfig_();
  if (!cfg.configured) {
    return errorResponse(
      'AI_NOT_CONFIGURED',
      'AIDIL AI belum dihubungkan ke penyedia model AI oleh Owner. Tidak ada jawaban AI palsu yang dihasilkan. Silakan gunakan formulir Konsultasi atau Pusat Hukum (Kamus & FAQ Hukum).'
    );
  }

  // Titik ekstensi aman untuk provider AI gratis yang dipilih Owner nanti
  return errorResponse(
    'AI_PROVIDER_PENDING',
    'Provider AI (' + cfg.provider + ') terdeteksi namun adaptor pemanggilan belum diaktifkan. Hubungi Owner melalui halaman Konsultasi.'
  );
}
