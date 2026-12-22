// ── Input restrictions ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const phoneEl = document.getElementById('phone');
  if (phoneEl) {
    phoneEl.addEventListener('input', () => {
      const cur = phoneEl.value;
      phoneEl.value = cur.replace(/[^+0-9]/g, '');
    });
  }
  const pinEl = document.getElementById('pin');
  if (pinEl) {
    pinEl.addEventListener('input', () => {
      const cur = pinEl.value;
      pinEl.value = cur.replace(/[^0-9]/g, '');
    });
  }
});

// ── i18n ──────────────────────────────────────────────────────────────
const INITIAL_STATE = window.TR_INITIAL_STATE || {};
const FALLBACK_LANG = 'en';
const BUNDLED_I18N = INITIAL_STATE.allI18n || {};

let translations = {};
let currentLang = FALLBACK_LANG;

function detectLang() {
  const saved = localStorage.getItem('tr_ui_lang');
  if (saved) return saved;
  return 'en';
}

async function loadTranslations(lang) {
  if (BUNDLED_I18N[lang]) {
    return BUNDLED_I18N[lang];
  }
  try {
    const res = await fetch('./static/i18n/' + lang + '.json');
    if (!res.ok) throw new Error('not found');
    return await res.json();
  } catch {
    return BUNDLED_I18N[FALLBACK_LANG] || {};
  }
}

function t(key) {
  if (translations[key] !== undefined) return translations[key];
  const fallback = BUNDLED_I18N[FALLBACK_LANG] || {};
  if (fallback[key] !== undefined) return fallback[key];
  return key;
}

function formatLastSync(sec) {
  if (sec === null || sec === undefined) return t('never');
  if (sec < 60) return sec + t('ago_sec');
  if (sec < 3600) return Math.floor(sec / 60) + t('ago_min');
  return Math.floor(sec / 3600) + t('ago_hour');
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.placeholder = t(el.getAttribute('data-i18n-ph'));
  });

  const syncEl = document.getElementById('ha-sync-time');
  if (syncEl) {
    syncEl.textContent = formatLastSync(INITIAL_STATE.lastSyncSec);
  }

  const checkEl = document.getElementById('last-checked-time');
  if (checkEl) {
    checkEl.textContent = formatLastSync(INITIAL_STATE.lastCheckedSec);
  }

  const dataEl = document.getElementById('last-data-time');
  if (dataEl) {
    dataEl.textContent = formatLastSync(INITIAL_STATE.lastDataSec);
  }

  const tokenEl = document.getElementById('last-token-time');
  if (tokenEl) {
    tokenEl.textContent = formatLastSync(INITIAL_STATE.lastTokenSec);
  }

  const loginEl = document.getElementById('last-login-time');
  if (loginEl) {
    loginEl.textContent = formatLastSync(INITIAL_STATE.lastLoginSec);
  }

  const logoutSinceEl = document.getElementById('logout-since-val');
  if (logoutSinceEl) {
    const rawLogoutSec = INITIAL_STATE.lastLogoutSec;
    if (rawLogoutSec !== null && rawLogoutSec !== undefined) {
      logoutSinceEl.textContent = formatLastSync(rawLogoutSec);
    } else {
      logoutSinceEl.textContent = t('just_now');
    }
  }

  const langEnBtn = document.getElementById('lang-en');
  const langDeBtn = document.getElementById('lang-de');
  if (langEnBtn) langEnBtn.classList.toggle('active', currentLang === 'en');
  if (langDeBtn) langDeBtn.classList.toggle('active', currentLang === 'de');
  document.documentElement.lang = currentLang;
}

async function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('tr_ui_lang', lang);
  translations = await loadTranslations(lang);
  applyTranslations();
}

function switchLoginTab(tab) {
  // Backward compatibility helper
}
