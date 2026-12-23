/**
 * api.js — Satu klien API terkontrol untuk berkomunikasi dengan backend
 * Google Apps Script. Browser tidak pernah mengakses Google Sheets langsung.
 */
window.ApiClient = (function () {
  function getConfig() {
    return window.APP_FRONTEND_CONFIG || {};
  }

  function isConfigured() {
    const url = getConfig().API_URL;
    return typeof url === 'string' && url.trim().startsWith('https://');
  }

  async function requestGet(action, params) {
    if (!isConfigured()) {
      return {
        ok: false,
        error: {
          code: 'API_NOT_CONFIGURED',
          message: 'URL Web App Google Apps Script belum diisi di frontend/js/config.js.'
        }
      };
    }

    const cfg = getConfig();
    const url = new URL(cfg.API_URL);
    url.searchParams.set('action', action);
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null) {
          url.searchParams.set(k, String(params[k]));
        }
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, cfg.REQUEST_TIMEOUT_MS || 10000);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        signal: controller.signal
      });
      if (!response.ok) {
        return {
          ok: false,
          error: {
            code: 'HTTP_' + response.status,
            message: 'Backend mengembalikan status HTTP ' + response.status + '.'
          }
        };
      }
      return await response.json();
    } catch (err) {
      return {
        ok: false,
        error: {
          code: err && err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
          message: err && err.name === 'AbortError'
            ? 'Waktu tunggu koneksi ke backend habis.'
            : 'Tidak dapat terhubung ke backend Google Apps Script.'
        }
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async function requestPost(action, payload) {
    if (!isConfigured()) {
      return {
        ok: false,
        error: {
          code: 'API_NOT_CONFIGURED',
          message: 'URL Web App Google Apps Script belum diisi di frontend/js/config.js.'
        }
      };
    }

    const cfg = getConfig();
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, cfg.REQUEST_TIMEOUT_MS || 10000);

    try {
      const response = await fetch(cfg.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({}, payload || {}, { action: action })),
        signal: controller.signal
      });
      if (!response.ok) {
        return {
          ok: false,
          error: {
            code: 'HTTP_' + response.status,
            message: 'Backend mengembalikan status HTTP ' + response.status + '.'
          }
        };
      }
      return await response.json();
    } catch (err) {
      return {
        ok: false,
        error: {
          code: err && err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
          message: err && err.name === 'AbortError'
            ? 'Waktu tunggu koneksi ke backend habis.'
            : 'Tidak dapat terhubung ke backend Google Apps Script.'
        }
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    isConfigured: isConfigured,
    health: function () { return requestGet('health'); },
    getPublicBootstrap: function () { return requestGet('public.bootstrap'); },
    getPublicProfile: function () { return requestGet('public.profile'); },
    getPublicServices: function (category) { return requestGet('public.services', category ? { category: category } : null); },
    getPublicArticles: function (category, limit) {
      const p = {};
      if (category) p.category = category;
      if (limit) p.limit = limit;
      return requestGet('public.articles', p);
    },
    getPublicDictionary: function (q) { return requestGet('public.dictionary', q ? { q: q } : null); },
    getPublicFaq: function (q) { return requestGet('public.faq', q ? { q: q } : null); },
    getPublicGallery: function () { return requestGet('public.gallery'); },
    login: function (username, password) {
      return requestPost('auth.login', { username: username, password: password });
    },
    logout: function (token) {
      return requestPost('auth.logout', { token: token });
    },
    checkSession: function (token) {
      return requestPost('auth.session', { token: token });
    },
    changePassword: function (token, currentPassword, newPassword) {
      return requestPost('auth.changePassword', {
        token: token,
        currentPassword: currentPassword,
        newPassword: newPassword
      });
    },
    ownerDashboard: function (token) {
      return requestPost('owner.dashboard', { token: token });
    },
    ownerList: function (token, sheet, limit) {
      return requestPost('owner.list', { token: token, sheet: sheet, limit: limit || 50 });
    },
    ownerCreate: function (token, sheet, record) {
      return requestPost('owner.create', { token: token, sheet: sheet, record: record });
    },
    ownerUpdate: function (token, sheet, id, patch) {
      return requestPost('owner.update', { token: token, sheet: sheet, id: id, patch: patch });
    },
    ownerArchive: function (token, sheet, id) {
      return requestPost('owner.archive', { token: token, sheet: sheet, id: id });
    },
    submitConsultation: function (payload) {
      return requestPost('consultation.submit', payload);
    },
    trackConsultation: function (referenceCode, trackingToken) {
      return requestPost('consultation.track', {
        referenceCode: referenceCode,
        trackingToken: trackingToken
      });
    },
    aiStatus: function () {
      return requestPost('ai.status', {});
    },
    aiChat: function (message, sessionId) {
      return requestPost('ai.chat', { message: message, sessionId: sessionId || '' });
    },
    ownerBackupCheck: function (token) {
      return requestPost('owner.backupCheck', { token: token });
    },
    ownerNotificationRead: function (token, id) {
      return requestPost('owner.notificationRead', { token: token, id: id });
    }
  };
})();
