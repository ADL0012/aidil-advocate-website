/**
 * Code.gs — Entry point & router HTTP untuk Google Apps Script Web App.
 * Tahap 1: menyediakan endpoint publik dasar (health, public.bootstrap)
 * dan placeholder aman untuk rute privat/Owner.
 */

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = sanitizeText(params.action || 'health', 64);

  try {
    switch (action) {
      case 'health':
        return jsonOutput(okResponse({
          service: APP_CONFIG.APP_NAME,
          schemaVersion: APP_CONFIG.SCHEMA_VERSION,
          timezone: APP_CONFIG.DEFAULT_TIMEZONE,
          database: getConnectionStatus(),
          aiStatus: 'NOT_CONFIGURED'
        }, 'Backend Google Apps Script aktif'));

      case 'public.bootstrap':
        return jsonOutput(okResponse(getPublicBootstrapDataFromSheets_(), 'Data publik awal dimuat'));

      case 'public.profile':
        return jsonOutput(okResponse(getPublicProfile_(), 'Data profil publik dimuat'));

      case 'public.services':
        return jsonOutput(okResponse(getPublicServices_(params.category), 'Katalog layanan hukum dimuat'));

      case 'public.articles':
        return jsonOutput(okResponse(getPublicArticles_(params.category, params.limit), 'Daftar publikasi dimuat'));

      case 'public.dictionary':
        return jsonOutput(okResponse(getPublicDictionary_(params.q), 'Kamus hukum dimuat'));

      case 'public.faq':
        return jsonOutput(okResponse(getPublicFaq_(params.q), 'FAQ hukum dimuat'));

      case 'public.gallery':
        return jsonOutput(okResponse(getPublicGallery_(), 'Dokumentasi publik dimuat'));

      default:
        return jsonOutput(errorResponse('NOT_FOUND', 'Endpoint tidak dikenali.'));
    }
  } catch (err) {
    console.error('doGet error:', err && err.message ? err.message : err);
    return jsonOutput(errorResponse('SERVER_ERROR', 'Terjadi kendala saat memproses permintaan.'));
  }
}

function doPost(e) {
  let body = {};
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    body = JSON.parse(raw);
  } catch (err) {
    return jsonOutput(errorResponse('INVALID_JSON', 'Format permintaan tidak valid.'));
  }

  const action = sanitizeText(body.action || '', 64);

  try {
    switch (action) {
      case 'health':
        return jsonOutput(okResponse({
          service: APP_CONFIG.APP_NAME,
          schemaVersion: APP_CONFIG.SCHEMA_VERSION,
          timezone: APP_CONFIG.DEFAULT_TIMEZONE,
          database: getConnectionStatus()
        }, 'Koneksi POST berhasil'));

      case 'auth.login':
        return jsonOutput(handleAuthLogin_(body));

      case 'auth.logout':
        return jsonOutput(handleAuthLogout_(body));

      case 'auth.session':
        return jsonOutput(handleAuthSession_(body));

      case 'auth.changePassword':
        return jsonOutput(handleAuthChangePassword_(body));

      case 'owner.dashboard':
        return jsonOutput(handleOwnerDashboard_(body));

      case 'owner.list':
        return jsonOutput(handleOwnerList_(body));

      case 'owner.create':
        return jsonOutput(handleOwnerCreate_(body));

      case 'owner.update':
        return jsonOutput(handleOwnerUpdate_(body));

      case 'owner.archive':
        return jsonOutput(handleOwnerArchive_(body));

      case 'consultation.submit':
        return jsonOutput(handleConsultationSubmit_(body));

      case 'consultation.track':
        return jsonOutput(handleConsultationTrack_(body));

      case 'ai.status':
        return jsonOutput(handleAiStatus_());

      case 'ai.chat':
        return jsonOutput(handleAiChat_(body));

      case 'owner.backupCheck':
        return jsonOutput(handleOwnerBackupCheck_(body));

      case 'owner.notificationRead':
        return jsonOutput(handleOwnerNotificationRead_(body));

      default:
        return jsonOutput(errorResponse('NOT_IMPLEMENTED', 'Operasi belum dikenali atau belum diaktifkan.'));
    }
  } catch (err) {
    console.error('doPost error:', err && err.message ? err.message : err);
    return jsonOutput(errorResponse('SERVER_ERROR', 'Terjadi kendala saat memproses permintaan.'));
  }
}

function getPublicBootstrapData() {
  return {
    identity: {
      websiteName: 'AIDIL, S.H., M.H.',
      advocateName: 'AIDIL, S.H., M.H.',
      roleTitle: '[Placeholder: Advokat / Konsultan Hukum]',
      tagline: '[Placeholder: Deskripsi singkat profesional — diisi oleh Owner]',
      timezone: APP_CONFIG.DEFAULT_TIMEZONE,
      timezoneLabel: APP_CONFIG.TIMEZONE_LABEL,
      advocateStatus: ADVOCATE_STATUS.TERSEDIA
    },
    adagium: [
      {
        id: 'ADG_PLACEHOLDER_1',
        text: '[Placeholder: Adagium hukum akan dimuat dari sheet ADAGIUM_HUKUM]',
        translation: 'Tambahkan adagium terverifikasi beserta sumber melalui Dashboard Owner.',
        source: ''
      }
    ],
    contact: {
      whatsapp: '[Placeholder: Nomor WhatsApp]',
      email: '[Placeholder: Email Resmi]',
      address: '[Placeholder: Alamat Kantor]',
      hours: '[Placeholder: Jam Layanan]'
    }
  };
}
