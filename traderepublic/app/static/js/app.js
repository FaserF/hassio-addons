let qrAutoRefreshTimer = null;

function setStatusMessage(el, message, tone) {
  if (!el) return;
  el.textContent = '';
  const span = document.createElement('span');
  span.className =
    tone === 'ok'
      ? 'text-ok'
      : tone === 'err'
        ? 'text-err'
        : tone === 'warn'
          ? 'text-warn'
          : 'text-info';
  span.textContent = message;
  el.appendChild(span);
}

(function initThemeSwitcher() {
  const root = document.documentElement;
  const buttons = Array.from(document.querySelectorAll('[data-faserf-theme-opt]'));
  if (!buttons.length) return;
  function applyTheme(theme) {
    if (theme === 'auto') root.removeAttribute('data-faserf-theme');
    else root.setAttribute('data-faserf-theme', theme);
    buttons.forEach((btn) => {
      const active = btn.getAttribute('data-faserf-theme-opt') === theme;
      btn.setAttribute('aria-checked', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });
    try {
      localStorage.setItem('faserf-theme', theme);
    } catch {}
  }
  let saved = 'auto';
  try {
    const val = localStorage.getItem('faserf-theme');
    if (val && ['auto', 'light', 'dark', 'oled'].includes(val)) saved = val;
  } catch {}
  applyTheme(saved);
  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-faserf-theme-opt')));
    btn.addEventListener('keydown', (ev) => {
      let next = idx;
      if (ev.key === 'ArrowRight') next = (idx + 1) % buttons.length;
      else if (ev.key === 'ArrowLeft') next = (idx - 1 + buttons.length) % buttons.length;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = buttons.length - 1;
      else return;
      ev.preventDefault();
      buttons[next].focus();
      applyTheme(buttons[next].getAttribute('data-faserf-theme-opt'));
    });
  });
})();

async function loadQRCode(forceRefresh = false) {
  const imgEl = document.getElementById('qr-code-img');
  const loadingEl = document.getElementById('qr-loading');
  const alertEl = document.getElementById('qr-unavailable-alert');
  if (!imgEl) return;
  try {
    if (loadingEl && !imgEl.src) loadingEl.classList.remove('hidden');
    if (alertEl) alertEl.classList.add('hidden');
    const url = './api/v1/login/qr' + (forceRefresh ? '?refresh=true' : '');
    const res = await fetch(url, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.qr_code) {
        imgEl.src = data.qr_code;
        imgEl.style.display = 'block';
        if (loadingEl) loadingEl.classList.add('hidden');
        if (alertEl) alertEl.classList.add('hidden');
      } else {
        imgEl.style.display = 'none';
        if (loadingEl) loadingEl.classList.add('hidden');
        if (alertEl) alertEl.classList.remove('hidden');
        if (qrAutoRefreshTimer) {
          clearInterval(qrAutoRefreshTimer);
          qrAutoRefreshTimer = null;
        }
      }
      if (data.is_logged_in) {
        location.reload();
      }
    } else {
      imgEl.style.display = 'none';
      if (loadingEl) loadingEl.classList.add('hidden');
      if (alertEl) alertEl.classList.remove('hidden');
    }
  } catch (err) {
    console.debug('Failed to fetch QR code:', err);
    imgEl.style.display = 'none';
    if (loadingEl) loadingEl.classList.add('hidden');
    if (alertEl) alertEl.classList.remove('hidden');
  }
}

(async () => {
  currentLang = detectLang();
  translations = await loadTranslations(currentLang);
  applyTranslations();

  const inProgress = Boolean(INITIAL_STATE.loginInProgress);
  const remainingSec = INITIAL_STATE.loginRemainingSec || 0;
  if (inProgress && remainingSec > 0) {
    startTwoFaCountdown(remainingSec);
  } else {
    const isLoggedIn = Boolean(INITIAL_STATE.isLoggedIn);
    const lastError = INITIAL_STATE.lastError;
    if (!isLoggedIn || lastError) {
      loadQRCode();
    }
  }
})();

let pollTimer = null;

function toggleRelogin() {
  const loginStep = document.getElementById('step-login');
  const btn = document.getElementById('relogin-toggle-btn');
  const isCurrentlyVisible = loginStep && !loginStep.classList.contains('hidden');

  if (!isCurrentlyVisible) {
    loginStep.classList.remove('hidden');
    btn.textContent = t('btn_cancel_reauth');
    loadQRCode();
  } else {
    loginStep.classList.add('hidden');
    btn.textContent = t('btn_reauth');
    if (qrAutoRefreshTimer) {
      clearInterval(qrAutoRefreshTimer);
      qrAutoRefreshTimer = null;
    }
  }
}

function startTwoFaCountdown(seconds) {
  let totalSeconds = seconds || 120;
  const countdownEl = document.getElementById('twofa-countdown');
  const resEl = document.getElementById('result');
  if (countdownEl) {
    const m = String(Math.floor(Math.max(0, totalSeconds) / 60)).padStart(2, '0');
    const s = String(Math.max(0, totalSeconds) % 60).padStart(2, '0');
    countdownEl.textContent = m + ':' + s;
  }

  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    try {
      totalSeconds -= 1;
      if (countdownEl) {
        const m = String(Math.floor(Math.max(0, totalSeconds) / 60)).padStart(2, '0');
        const s = String(Math.max(0, totalSeconds) % 60).padStart(2, '0');
        countdownEl.textContent = m + ':' + s;
      }

      if (totalSeconds <= 0) {
        clearInterval(pollTimer);
        setStatusMessage(resEl, t('js_timeout_expired'), 'err');
        document.getElementById('step-2fa').classList.add('hidden');
        document.getElementById('step-login').classList.remove('hidden');
        return;
      }

      if (totalSeconds % 2 === 0) {
        const st = await (await fetch('./api/v1/status')).json();
        if (st.is_logged_in) {
          clearInterval(pollTimer);
          setStatusMessage(resEl, t('js_inapp_detected'), 'ok');
          setTimeout(() => window.location.reload(), 1200);
        }
      }
    } catch {
      // Ignore transient poll failures
    }
  }, 1000);
}

async function submitLogin() {
  let phone = (document.getElementById('phone').value || '').trim().replace(/[\s\-/]/g, '');
  const pin = (document.getElementById('pin').value || '').trim();
  const resEl = document.getElementById('result');

  if (phone.startsWith('00')) phone = '+' + phone.substring(2);
  else if (!phone.startsWith('+')) {
    if (phone.startsWith('0') && phone.length >= 9) phone = '+49' + phone.substring(1);
    else phone = '+' + phone;
  }

  if (!/^\+[0-9]{7,15}$/.test(phone)) {
    setStatusMessage(resEl, t('js_phone_invalid'), 'err');
    return;
  }
  if (!/^[0-9]{4,6}$/.test(pin)) {
    setStatusMessage(resEl, t('js_pin_invalid'), 'err');
    return;
  }

  setStatusMessage(resEl, t('js_connecting'), 'info');
  try {
    const res = await fetch('./api/v1/login/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone_number: phone, pin: pin }),
    });
    const data = await res.json();
    if (data.success) {
      if (qrAutoRefreshTimer) {
        clearInterval(qrAutoRefreshTimer);
        qrAutoRefreshTimer = null;
      }
      document.getElementById('step-login').classList.add('hidden');
      document.getElementById('step-2fa').classList.remove('hidden');
      setStatusMessage(resEl, data.message, 'info');
      startTwoFaCountdown(120);
    } else {
      setStatusMessage(resEl, data.error || t('js_login_failed'), 'err');
    }
  } catch (e) {
    setStatusMessage(resEl, t('js_req_error') + e, 'err');
  }
}

async function submit2FA() {
  const codeEl = document.getElementById('code');
  const code = codeEl ? (codeEl.value || '').trim() : '';
  const resEl = document.getElementById('result');
  setStatusMessage(resEl, t('js_checking_app'), 'info');
  try {
    const res = await fetch('./api/v1/login/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code }),
    });
    const data = await res.json();
    if (data.success) {
      if (pollTimer) clearInterval(pollTimer);
      setStatusMessage(resEl, data.message + ' ' + t('js_page_reload'), 'ok');
      setTimeout(() => window.location.reload(), 1200);
    } else {
      const err = data.error || '';
      if (
        err.toLowerCase().includes('expired') ||
        err.toLowerCase().includes('timeout') ||
        err.toLowerCase().includes('2 minutes')
      ) {
        if (pollTimer) clearInterval(pollTimer);
        setStatusMessage(resEl, t('js_timeout_expired'), 'err');
        document.getElementById('step-2fa').classList.add('hidden');
        document.getElementById('step-login').classList.remove('hidden');
      } else {
        setStatusMessage(resEl, err || t('js_verify_failed'), 'err');
      }
    }
  } catch (e) {
    setStatusMessage(resEl, t('js_req_error') + e, 'err');
  }
}

async function checkSession() {
  const resEl = document.getElementById('result');
  setStatusMessage(resEl, t('js_verifying'), 'info');
  try {
    const res = await fetch('./api/v1/session/check', { method: 'POST' });
    const data = await res.json();
    if (data.valid) {
      setStatusMessage(resEl, t('js_session_valid'), 'ok');
    } else {
      setStatusMessage(resEl, t('js_session_expired'), 'err');
      setTimeout(() => window.location.reload(), 1500);
    }
  } catch (e) {
    setStatusMessage(resEl, t('js_req_error') + e, 'err');
  }
}

setInterval(async () => {
  try {
    const res = await fetch('./api/v1/status');
    if (!res.ok) return;
    const st = await res.json();

    const currentlyLoggedIn = Boolean(INITIAL_STATE.currentlyLoggedIn);
    const remoteReady = Boolean(st.is_logged_in && !st.last_error);
    if (remoteReady !== currentlyLoggedIn) {
      window.location.reload();
      return;
    }

    const reqCountEl = document.getElementById('ha-req-count');
    if (reqCountEl && st.requests_count !== undefined) reqCountEl.textContent = st.requests_count;

    const dataCountEl = document.getElementById('ha-data-count');
    if (dataCountEl && st.request_counts_by_type)
      dataCountEl.textContent = st.request_counts_by_type.data || 0;

    const sessCountEl = document.getElementById('ha-session-count');
    if (sessCountEl && st.request_counts_by_type)
      sessCountEl.textContent = st.request_counts_by_type.session || 0;

    const detailEl = document.getElementById('ha-interaction-detail');
    if (detailEl) {
      const itype = st.last_interaction_type || 'None';
      const idetail = st.last_interaction_details || '';
      if (itype === 'None') {
        detailEl.textContent = t('interaction_no_details');
      } else if (itype === 'Live Data Fetch') {
        detailEl.textContent = t('interaction_data_fetch') + (idetail ? ': ' + idetail : '');
      } else if (itype === 'Session Token Sync') {
        detailEl.textContent = t('interaction_session_sync');
      } else {
        detailEl.textContent = itype + (idetail ? ': ' + idetail : '');
      }
    }

    const now = Date.now() / 1000;
    const syncEl = document.getElementById('ha-sync-time');
    if (syncEl && st.last_sync_time) {
      syncEl.textContent = formatLastSync(Math.max(0, Math.floor(now - st.last_sync_time)));
    }
    const checkEl = document.getElementById('last-checked-time');
    if (checkEl && st.last_checked_time) {
      checkEl.textContent = formatLastSync(Math.max(0, Math.floor(now - st.last_checked_time)));
    }
    const dataEl = document.getElementById('last-data-time');
    if (dataEl && st.last_data_update_time) {
      dataEl.textContent = formatLastSync(Math.max(0, Math.floor(now - st.last_data_update_time)));
    }
    const tokEl = document.getElementById('last-token-time');
    if (tokEl && st.last_token_update_time) {
      tokEl.textContent = formatLastSync(Math.max(0, Math.floor(now - st.last_token_update_time)));
    }
    const loginEl = document.getElementById('last-login-time');
    if (loginEl && st.last_login_time) {
      loginEl.textContent = formatLastSync(Math.max(0, Math.floor(now - st.last_login_time)));
    }

    if (st.addon_version) {
      const aVal =
        st.addon_version !== '-'
          ? st.addon_version.startsWith('v')
            ? st.addon_version
            : 'v' + st.addon_version
          : '-';
      const hdrAddonEl = document.getElementById('hdr-addon-ver');
      if (hdrAddonEl) hdrAddonEl.textContent = aVal;
    }
    if (st.integration_version) {
      const iVal =
        st.integration_version !== '-'
          ? st.integration_version.startsWith('v')
            ? st.integration_version
            : 'v' + st.integration_version
          : '-';
      const hdrIntEl = document.getElementById('hdr-int-ver');
      if (hdrIntEl) hdrIntEl.textContent = iVal;
    }
  } catch {
    // Ignore transient status polling failures
  }
}, 3000);
