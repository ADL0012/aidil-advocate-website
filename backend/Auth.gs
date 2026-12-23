/**
 * Auth.gs — Autentikasi Owner-only untuk Google Apps Script.
 * - Hanya 1 peran: OWNER. Tidak ada registrasi publik.
 * - Password di-hash menggunakan iterated HMAC-SHA256 dengan salt acak unik per pengguna.
 * - Sesi disimpan di server (CacheService) dengan masa berlaku 60 menit.
 * - Dilengkapi throttling & penguncian sementara (lockout) setelah 5 kegagalan.
 * - Semua peristiwa keamanan dicatat di sheet ADMIN_LOGS.
 */

const AUTH_CONFIG = Object.freeze({
  ROLE_OWNER: 'OWNER',
  SESSION_TTL_SECONDS: 3600,        // 60 menit
  MAX_FAILED_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 15,
  HASH_ITERATIONS: 1500,            // Stretching aman untuk kuota waktu Apps Script
  CACHE_SESSION_PREFIX: 'AIDIL_SESS_'
});

function bytesToHex_(bytes) {
  return bytes.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function constantTimeEquals_(a, b) {
  const s1 = String(a || '');
  const s2 = String(b || '');
  if (s1.length !== s2.length) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i++) {
    diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  }
  return diff === 0;
}

function generateSalt_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}

function hashPassword_(password, salt) {
  const pepper = PropertiesService.getScriptProperties().getProperty(PROP_KEYS.SESSION_SECRET) || '';
  const key = salt + ':' + pepper;
  let digest = Utilities.computeHmacSha256Signature(String(password), key, Utilities.Charset.UTF_8);
  for (let i = 1; i < AUTH_CONFIG.HASH_ITERATIONS; i++) {
    digest = Utilities.computeHmacSha256Signature(bytesToHex_(digest), key, Utilities.Charset.UTF_8);
  }
  return bytesToHex_(digest);
}

function writeAuthLog_(eventType, actor, targetId, summary, status) {
  try {
    insertRecord(SHEETS.ADMIN_LOGS, {
      EVENT_TYPE: eventType,
      ACTOR: actor || 'ANONYMOUS',
      TARGET_MODULE: 'AUTH',
      TARGET_ID: targetId || '',
      SUMMARY: sanitizeText(summary, 300),
      STATUS: status || 'OK'
    }, 'LOG');
  } catch (err) {
    console.error('Gagal menulis audit log auth:', err && err.message ? err.message : err);
  }
}

/**
 * Inisialisasi satu kali akun OWNER.
 * HANYA dijalankan secara manual dari editor Apps Script (TIDAK diekspos via HTTP).
 * Sebelum menjalankan, isi sementara Script Properties:
 *   INIT_OWNER_USERNAME, INIT_OWNER_EMAIL, INIT_OWNER_PASSWORD
 * Setelah selesai, properti INIT_OWNER_PASSWORD akan dihapus otomatis.
 */
function setupOwnerAccount() {
  const props = PropertiesService.getScriptProperties();

  // Pastikan SESSION_SECRET tersedia
  if (!props.getProperty(PROP_KEYS.SESSION_SECRET)) {
    props.setProperty(PROP_KEYS.SESSION_SECRET, generateSalt_());
  }

  const users = readAllRecords(SHEETS.ADMIN_USERS);
  const existingOwner = users.filter(function (u) { return u.ROLE === AUTH_CONFIG.ROLE_OWNER; });
  if (existingOwner.length > 0) {
    throw new Error('Akun OWNER sudah ada. Setup satu kali tidak dapat dijalankan ulang.');
  }

  const username = sanitizeText(props.getProperty('INIT_OWNER_USERNAME') || '', 64).toLowerCase();
  const email = sanitizeText(props.getProperty('INIT_OWNER_EMAIL') || '', 120).toLowerCase();
  const password = String(props.getProperty('INIT_OWNER_PASSWORD') || '');

  if (!username || !email || password.length < 10) {
    throw new Error('Isi Script Properties INIT_OWNER_USERNAME, INIT_OWNER_EMAIL, dan INIT_OWNER_PASSWORD (minimal 10 karakter) sebelum menjalankan setupOwnerAccount().');
  }

  const salt = generateSalt_();
  const passwordHash = hashPassword_(password, salt);

  const created = insertRecord(SHEETS.ADMIN_USERS, {
    USERNAME: username,
    EMAIL: email,
    ROLE: AUTH_CONFIG.ROLE_OWNER,
    PASSWORD_HASH: passwordHash,
    PASSWORD_SALT: salt,
    STATUS: 'ACTIVE',
    FAILED_ATTEMPTS: 0,
    LOCKED_UNTIL: '',
    LAST_LOGIN_AT: '',
    MUST_CHANGE_PASSWORD: 'TRUE'
  }, 'USR');

  // Hapus password awal dari Script Properties segera setelah akun dibuat
  props.deleteProperty('INIT_OWNER_PASSWORD');

  writeAuthLog_('OWNER_SETUP', username, created.ID, 'Akun OWNER berhasil diinisialisasi satu kali.', 'OK');
  return {
    ok: true,
    id: created.ID,
    username: username,
    role: AUTH_CONFIG.ROLE_OWNER,
    note: 'INIT_OWNER_PASSWORD telah dihapus dari Script Properties. Segera ganti password setelah login pertama.'
  };
}

function createSession_(user) {
  const token = generateSalt_();
  const expiresAtMs = Date.now() + (AUTH_CONFIG.SESSION_TTL_SECONDS * 1000);
  const sessionData = {
    userId: user.ID,
    username: user.USERNAME,
    email: user.EMAIL,
    role: AUTH_CONFIG.ROLE_OWNER,
    expiresAt: new Date(expiresAtMs).toISOString()
  };
  CacheService.getScriptCache().put(
    AUTH_CONFIG.CACHE_SESSION_PREFIX + token,
    JSON.stringify(sessionData),
    AUTH_CONFIG.SESSION_TTL_SECONDS
  );
  return {
    token: token,
    user: {
      id: user.ID,
      username: user.USERNAME,
      email: user.EMAIL,
      role: AUTH_CONFIG.ROLE_OWNER,
      mustChangePassword: String(user.MUST_CHANGE_PASSWORD).toUpperCase() === 'TRUE'
    },
    expiresAt: sessionData.expiresAt
  };
}

function getSessionFromToken_(token) {
  if (!isNonEmptyString(token)) return null;
  const raw = CacheService.getScriptCache().get(AUTH_CONFIG.CACHE_SESSION_PREFIX + String(token).trim());
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.role !== AUTH_CONFIG.ROLE_OWNER) return null;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      CacheService.getScriptCache().remove(AUTH_CONFIG.CACHE_SESSION_PREFIX + String(token).trim());
      return null;
    }
    return parsed;
  } catch (err) {
    return null;
  }
}

function requireOwnerSession(token) {
  const session = getSessionFromToken_(token);
  if (!session) {
    return { ok: false, error: errorResponse('UNAUTHORIZED', 'Sesi tidak valid atau telah berakhir. Silakan login kembali.') };
  }
  return { ok: true, session: session };
}

function handleAuthLogin_(body) {
  const username = sanitizeText((body && body.username) || '', 64).toLowerCase();
  const password = String((body && body.password) || '');

  if (!username || !password) {
    return errorResponse('VALIDATION_ERROR', 'Username dan password wajib diisi.');
  }

  const users = readAllRecords(SHEETS.ADMIN_USERS);
  let user = null;
  for (let i = 0; i < users.length; i++) {
    if (String(users[i].USERNAME).toLowerCase() === username && users[i].ROLE === AUTH_CONFIG.ROLE_OWNER) {
      user = users[i];
      break;
    }
  }

  if (!user) {
    writeAuthLog_('LOGIN_FAILED', username, '', 'Percobaan login dengan username tidak ditemukan.', 'WARN');
    return errorResponse('INVALID_CREDENTIALS', 'Username atau password tidak valid.');
  }

  if (String(user.STATUS).toUpperCase() !== 'ACTIVE') {
    writeAuthLog_('LOGIN_BLOCKED', username, user.ID, 'Percobaan login pada akun tidak aktif.', 'WARN');
    return errorResponse('ACCOUNT_INACTIVE', 'Akun tidak aktif.');
  }

  // Periksa status lockout sementara
  if (user.LOCKED_UNTIL) {
    const lockedUntilMs = new Date(user.LOCKED_UNTIL).getTime();
    if (!isNaN(lockedUntilMs) && lockedUntilMs > Date.now()) {
      writeAuthLog_('LOGIN_LOCKED', username, user.ID, 'Percobaan login saat akun sedang terkunci sementara.', 'WARN');
      return errorResponse('ACCOUNT_LOCKED', 'Terlalu banyak percobaan gagal. Akun dikunci sementara selama ' + AUTH_CONFIG.LOCKOUT_MINUTES + ' menit.');
    }
  }

  const computedHash = hashPassword_(password, String(user.PASSWORD_SALT || ''));
  const isValid = constantTimeEquals_(computedHash, String(user.PASSWORD_HASH || ''));

  if (!isValid) {
    const attempts = (Number(user.FAILED_ATTEMPTS) || 0) + 1;
    const patch = { FAILED_ATTEMPTS: attempts };
    if (attempts >= AUTH_CONFIG.MAX_FAILED_ATTEMPTS) {
      patch.LOCKED_UNTIL = new Date(Date.now() + AUTH_CONFIG.LOCKOUT_MINUTES * 60 * 1000).toISOString();
      writeAuthLog_('LOGIN_LOCKOUT', username, user.ID, 'Akun dikunci sementara setelah ' + attempts + ' kali gagal login.', 'WARN');
    } else {
      writeAuthLog_('LOGIN_FAILED', username, user.ID, 'Password salah (percobaan ke-' + attempts + ').', 'WARN');
    }
    updateRecordById(SHEETS.ADMIN_USERS, user.ID, patch);
    return errorResponse('INVALID_CREDENTIALS', 'Username atau password tidak valid.');
  }

  // Login berhasil — reset percobaan gagal
  updateRecordById(SHEETS.ADMIN_USERS, user.ID, {
    FAILED_ATTEMPTS: 0,
    LOCKED_UNTIL: '',
    LAST_LOGIN_AT: nowIso()
  });

  const session = createSession_(user);
  writeAuthLog_('LOGIN_SUCCESS', username, user.ID, 'Owner berhasil login.', 'OK');
  return okResponse(session, 'Login berhasil.');
}

function handleAuthLogout_(body) {
  const token = String((body && body.token) || '').trim();
  const session = getSessionFromToken_(token);
  if (token) {
    CacheService.getScriptCache().remove(AUTH_CONFIG.CACHE_SESSION_PREFIX + token);
  }
  if (session) {
    writeAuthLog_('LOGOUT', session.username, session.userId, 'Owner berhasil logout.', 'OK');
  }
  return okResponse({ loggedOut: true }, 'Logout berhasil.');
}

function handleAuthSession_(body) {
  const check = requireOwnerSession(body && body.token);
  if (!check.ok) return check.error;
  return okResponse({
    authenticated: true,
    user: {
      id: check.session.userId,
      username: check.session.username,
      email: check.session.email,
      role: check.session.role
    },
    expiresAt: check.session.expiresAt
  }, 'Sesi aktif.');
}

function handleAuthChangePassword_(body) {
  const check = requireOwnerSession(body && body.token);
  if (!check.ok) return check.error;

  const currentPassword = String((body && body.currentPassword) || '');
  const newPassword = String((body && body.newPassword) || '');

  if (newPassword.length < 10) {
    return errorResponse('VALIDATION_ERROR', 'Password baru minimal 10 karakter.');
  }

  const user = findRecordById(SHEETS.ADMIN_USERS, check.session.userId);
  if (!user) return errorResponse('NOT_FOUND', 'Akun tidak ditemukan.');

  const currentHash = hashPassword_(currentPassword, String(user.PASSWORD_SALT || ''));
  if (!constantTimeEquals_(currentHash, String(user.PASSWORD_HASH || ''))) {
    writeAuthLog_('PASSWORD_CHANGE_FAILED', user.USERNAME, user.ID, 'Password lama tidak sesuai.', 'WARN');
    return errorResponse('INVALID_CREDENTIALS', 'Password lama tidak sesuai.');
  }

  const newSalt = generateSalt_();
  const newHash = hashPassword_(newPassword, newSalt);
  updateRecordById(SHEETS.ADMIN_USERS, user.ID, {
    PASSWORD_HASH: newHash,
    PASSWORD_SALT: newSalt,
    MUST_CHANGE_PASSWORD: 'FALSE'
  });

  writeAuthLog_('PASSWORD_CHANGED', user.USERNAME, user.ID, 'Password Owner berhasil diperbarui.', 'OK');
  return okResponse({ changed: true }, 'Password berhasil diperbarui.');
}
