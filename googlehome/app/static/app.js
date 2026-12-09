const CFG = window.__GH_AUTH_HUB__ || { rootPath: '', masterToken: '', bundleJson: '' };
const rootPath = CFG.rootPath || '';
const fullToken = CFG.masterToken || '';
let latestFindMyBundleJson = CFG.bundleJson || '';
let showAdvanced = false;
let showAdvancedFm = false;
let currentDict = {};
let authPollingInterval = null;
let liveBrowserTimer = null;
let liveBrowserTarget = 'google_login';
let liveBrowserWidth = 420;
let liveBrowserHeight = 760;

function getSelectedLang() {
  const stored = localStorage.getItem('gh_token_hub_lang');
  if (stored) return stored;
  const userLang = (navigator.language || navigator.userLanguage || 'en')
    .substring(0, 2)
    .toLowerCase();
  return userLang === 'de' ? 'de' : 'en';
}

async function setLang(lang) {
  localStorage.setItem('gh_token_hub_lang', lang);
  const enBtn = document.getElementById('lang-en');
  const deBtn = document.getElementById('lang-de');
  if (enBtn) enBtn.classList.toggle('active', lang === 'en');
  if (deBtn) deBtn.classList.toggle('active', lang === 'de');
  await loadI18n(lang);
}

async function loadI18n(lang) {
  try {
    const res = await fetch(rootPath + '/static/i18n/' + lang + '.json');
    if (res.ok) {
      currentDict = await res.json();
    } else {
      const fallback = await fetch(rootPath + '/static/i18n/en.json');
      currentDict = await fallback.json();
    }
  } catch (err) {
    console.warn('Could not load i18n:', err);
  }
  applyI18n();
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.id === 'toggleAdvBtn' || el.id === 'toggleAdvBtnFm') return;
    const key = el.getAttribute('data-i18n');
    if (currentDict[key]) el.innerHTML = currentDict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (currentDict[key]) el.setAttribute('placeholder', currentDict[key]);
  });
  updateAdvButtonText();
  checkIntegrationsStatus();
  refreshFindMyReadiness();
}

function toggleAdvanced() {
  showAdvanced = !showAdvanced;
  const el = document.getElementById('tokenGroup');
  if (el) {
    el.classList.toggle('hidden', !showAdvanced);
    el.style.display = showAdvanced ? 'block' : 'none';
  }
  updateAdvButtonText();
}

function toggleAdvancedFm() {
  showAdvancedFm = !showAdvancedFm;
  const el = document.getElementById('tokenGroupFm');
  if (el) {
    el.classList.toggle('hidden', !showAdvancedFm);
    el.style.display = showAdvancedFm ? 'block' : 'none';
  }
  updateAdvButtonText();
}

function updateAdvButtonText() {
  const btn = document.getElementById('toggleAdvBtn');
  if (btn) {
    btn.innerHTML = showAdvanced
      ? currentDict.opt_hide_adv || '⚙️ Hide Advanced Token Entry'
      : currentDict.opt_show_adv || '⚙️ Advanced: Manual Token Entry (Optional)';
  }
  const btnFm = document.getElementById('toggleAdvBtnFm');
  if (btnFm) {
    btnFm.innerHTML = showAdvancedFm
      ? currentDict.opt_hide_adv || '⚙️ Hide Advanced Token Entry'
      : currentDict.opt_show_adv || '⚙️ Advanced: Manual Token Entry (Optional)';
  }
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function openModal(title, bodyHtml, footerHtml = '') {
  document.getElementById('modalTitleText').innerHTML = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalFooter').innerHTML =
    footerHtml ||
    `<button class="btn-action" onclick="closeModal()">${currentDict.btn_close || 'Got it'}</button>`;
  document.getElementById('customModal').classList.add('active');
}

function closeModal() {
  document.getElementById('customModal').classList.remove('active');
}

function showErrorModal(title, message) {
  openModal(
    title || currentDict.modal_error_title || 'Notice',
    `<p style="margin-top:0;color:#fca5a5;">${message}</p>`
  );
}

async function copyTextWithFallback(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fall through to execCommand textarea fallback (common under HTTP Ingress)
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

async function copyToken() {
  if (!fullToken) return;
  const ok = await copyTextWithFallback(fullToken);
  if (ok) {
    showToast(currentDict.toast_copied || '✓ Master Token copied to clipboard!');
    const btn = document.getElementById('btnCopy');
    if (btn) {
      btn.innerHTML = currentDict.btn_copied || '✓ Copied!';
      setTimeout(() => {
        btn.innerHTML = currentDict.btn_copy || '📋 Copy Token';
      }, 2000);
    }
  } else {
    showErrorModal('Copy Token', `<textarea rows="3" readonly>${fullToken}</textarea>`);
  }
}

async function verifyCurrentToken() {
  const btn = document.getElementById('btnVerifyToken');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ ...';
  }
  try {
    const res = await fetch(rootPath + '/api/v1/token/verify', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.valid) {
      showToast('✅ ' + (currentDict.toast_token_valid || data.message || 'Token is valid!'));
    } else {
      showErrorModal(
        currentDict.modal_error_title || 'Token Check',
        data.message || data.detail || 'Token invalid.'
      );
    }
  } catch (err) {
    showErrorModal('Error', (currentDict.conn_error || 'Connection error: ') + err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = currentDict.btn_verify_token || '🔍 Test Token';
    }
  }
}

function resetToken() {
  const title = currentDict.modal_logout_title || 'Confirm Session Reset';
  const body = `<p style="margin-top:0;">${currentDict.modal_logout_body || 'Remove stored Google Master Token?'}</p>`;
  const footer = `
    <button class="btn-action" onclick="closeModal()">${currentDict.btn_cancel || 'Cancel'}</button>
    <button class="btn-action btn-danger" onclick="executeResetToken()">${currentDict.btn_confirm_logout || 'Yes, Reset Token'}</button>
  `;
  openModal(title, body, footer);
}

async function executeResetToken() {
  closeModal();
  const res = await fetch(rootPath + '/api/v1/logout', { method: 'POST' });
  if (res.ok) window.location.reload();
}

async function startAuthRequest(email, password, token, btnEl, defaultBtnHtml, tabAfter) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    showErrorModal(currentDict.modal_error_title, currentDict.val_email_invalid || 'Invalid email');
    return;
  }
  if (token) {
    let cleanToken = token;
    if (cleanToken.startsWith('oauth_token='))
      cleanToken = cleanToken.split('oauth_token=')[1].split(';')[0].trim();
    if (
      !cleanToken.startsWith('aas_et/') &&
      !cleanToken.startsWith('oauth2_4/') &&
      !cleanToken.startsWith('1//')
    ) {
      showErrorModal(
        currentDict.modal_error_title,
        currentDict.val_token_invalid || 'Invalid token format'
      );
      return;
    }
  } else if (!password) {
    showErrorModal(
      currentDict.modal_error_title,
      currentDict.val_password_missing || 'Password missing'
    );
    return;
  }

  btnEl.disabled = true;
  btnEl.innerHTML = currentDict.processing || '⏳ Authenticating...';
  try {
    const res = await fetch(rootPath + '/api/v1/auth/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, token }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      localStorage.setItem('gh_active_tab', tabAfter);
      showToast(currentDict.auth_success || '✓ Master Token saved!');
      setTimeout(() => window.location.reload(), 900);
    } else if (res.ok && data.requires_2fa) {
      localStorage.setItem('gh_active_tab', tabAfter);
      start2FAPolling();
    } else {
      showErrorModal(currentDict.modal_error_title, data.detail || 'Authentication failed');
      btnEl.disabled = false;
      btnEl.innerHTML = defaultBtnHtml;
    }
  } catch (err) {
    showErrorModal('Connection Error', (currentDict.conn_error || 'Connection error: ') + err);
    btnEl.disabled = false;
    btnEl.innerHTML = defaultBtnHtml;
  }
}

async function submitAuth(e) {
  e.preventDefault();
  const email = (document.getElementById('emailInput').value || '').trim();
  const password = (document.getElementById('passwordInput').value || '').trim();
  const token = showAdvanced ? (document.getElementById('tokenInput').value || '').trim() : '';
  const btn = document.getElementById('submitBtn');
  await startAuthRequest(
    email,
    password,
    token,
    btn,
    currentDict.btn_submit || '🚀 Connect Google Account',
    'gh'
  );
}

async function submitAuthFindMy(e) {
  e.preventDefault();
  const email = (document.getElementById('emailInputFm').value || '').trim();
  const password = (document.getElementById('passwordInputFm').value || '').trim();
  const token = showAdvancedFm ? (document.getElementById('tokenInputFm').value || '').trim() : '';
  const btn = document.getElementById('submitBtnFm');
  await startAuthRequest(
    email,
    password,
    token,
    btn,
    currentDict.btn_submit_findmy || '🚀 Connect Google Account',
    'findmy'
  );
}

function start2FAPolling() {
  openModal(
    currentDict.processing_title || '⏳ Authenticating...',
    `<div id="interactive2FAStepContent" style="text-align:center;padding:0.75rem 0;">${currentDict.processing || 'Connecting to Google...'}</div>`,
    `<button class="btn-action btn-primary" onclick="closeModal(); openLiveBrowser('google_login')">🖥️ ${currentDict.btn_open_live_browser || 'Open Live Browser'}</button>
     <button class="btn-action" onclick="cancel2FA()">${currentDict.btn_cancel_2fa || 'Cancel'}</button>`
  );
  if (authPollingInterval) clearInterval(authPollingInterval);
  authPollingInterval = setInterval(async () => {
    try {
      const res = await fetch(rootPath + '/api/v1/auth/status');
      if (!res.ok) return;
      const data = await res.json();
      if (data.is_logged_in && data.master_token) {
        clearInterval(authPollingInterval);
        closeModal();
        showToast(currentDict.auth_success || '✓ Master Token generated!');
        setTimeout(() => window.location.reload(), 900);
        return;
      }
      if (!data.in_progress && data.error) {
        clearInterval(authPollingInterval);
        showErrorModal('Authentication Failed', data.error);
        return;
      }
      const el = document.getElementById('interactive2FAStepContent');
      if (!el) return;
      if (data.step === '2fa_prompt' && data.two_factor && data.two_factor.number) {
        el.innerHTML = `<p>${currentDict.prompt_number_desc || 'Tap this number on your phone:'}</p>
          <div style="font-size:2.6rem;font-weight:800;color:#60a5fa;margin:0.5rem 0;">${data.two_factor.number}</div>`;
      } else if (data.step === '2fa_code') {
        el.innerHTML = `<p>${currentDict.prompt_code_desc || 'Enter 6-digit code:'}</p>
          <form onsubmit="submit2FACode(event)" style="display:flex;gap:0.5rem;justify-content:center;">
            <input type="text" id="twoFactorCodeInput" maxlength="8" style="width:160px;text-align:center;" required>
            <button type="submit" class="btn-action btn-primary" style="flex:none;">${currentDict.btn_submit_code || 'Verify'}</button>
          </form>`;
      } else if (data.step === 'interactive_required' || data.interactive_needed) {
        el.innerHTML = `<p style="color:#fde047;">⚠️ ${data.interactive_reason || 'Interactive prompt detected.'}</p>
          <button class="btn-action btn-primary" onclick="closeModal(); openLiveBrowser('google_login')">🖥️ ${currentDict.btn_open_live_browser || 'Open Interactive Live Browser'}</button>`;
      } else {
        el.innerHTML = `<p>⏳ ${data.step || 'Authenticating...'}</p>`;
      }
    } catch (_) {
      // Retry next tick
    }
  }, 1500);
}

async function submit2FACode(e) {
  e.preventDefault();
  const code = document.getElementById('twoFactorCodeInput')?.value || '';
  if (!code) return;
  await fetch(rootPath + '/api/v1/auth/2fa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
}

async function cancel2FA() {
  if (authPollingInterval) clearInterval(authPollingInterval);
  await fetch(rootPath + '/api/v1/auth/cancel', { method: 'POST' });
  closeModal();
}

/* ── Google Find My v1.9+ Tab Switching ───────────────────────────────────── */
function switchMainTab(tab) {
  const btnGh = document.getElementById('tab-btn-gh');
  const btnFm = document.getElementById('tab-btn-findmy');
  const wrapGh = document.getElementById('gh-view-wrapper');
  const wrapFm = document.getElementById('findmy-view-wrapper');
  const isGh = tab === 'gh';
  if (btnGh) btnGh.classList.toggle('active', isGh);
  if (btnFm) btnFm.classList.toggle('active', !isGh);
  if (wrapGh) wrapGh.style.display = isGh ? 'block' : 'none';
  if (wrapFm) wrapFm.style.display = isGh ? 'none' : 'block';
  try {
    localStorage.setItem('gh_active_tab', isGh ? 'gh' : 'findmy');
  } catch (err) {
    console.debug('Could not persist tab preference:', err);
  }
  if (!isGh && typeof refreshFindMyReadiness === 'function') {
    refreshFindMyReadiness();
  }
}

setInterval(async () => {
  try {
    const res = await fetch(rootPath + '/api/v1/status');
    if (!res.ok) return;
    const data = await res.json();
    const reqEl = document.getElementById('ha-req-count');
    if (reqEl && data.requests_count !== undefined) reqEl.innerText = data.requests_count;
  } catch (err) {
    console.debug('Status poll skipped:', err);
  }
}, 5000);

document.addEventListener('DOMContentLoaded', () => {
  const initialLang = getSelectedLang();
  const btnLang = document.getElementById('lang-' + initialLang);
  if (btnLang) btnLang.classList.add('active');
  loadI18n(initialLang);
  const savedTab = localStorage.getItem('gh_active_tab');
  if (savedTab === 'findmy') switchMainTab('findmy');
});
