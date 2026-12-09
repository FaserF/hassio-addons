/* Google Auth Hub — Find My v1.9+ Wizard & Integrations Management */

async function refreshFindMyReadiness() {
  try {
    const res = await fetch(rootPath + '/api/v1/findmy/secrets');
    if (!res.ok) return;
    const data = await res.json();
    const checks = data.checks || {};
    latestFindMyBundleJson = data.bundle_json || '';

    const previewEl = document.getElementById('findmy-secrets-json');
    if (previewEl) previewEl.textContent = latestFindMyBundleJson || '{}';

    const updateChk = (id, ok, isOptional = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = 'check-item ' + (ok ? 'ok' : isOptional ? 'warn' : 'missing');
      const icon = el.querySelector('.chk-icon');
      if (icon) icon.textContent = ok ? '✓' : isOptional ? '○' : '✗';
    };
    updateChk('chk-fm-email', checks.email_valid);
    updateChk('chk-fm-aas', checks.aas_token_valid);
    updateChk('chk-fm-adm', checks.adm_token_present, true);
    updateChk('chk-fm-shared', checks.shared_key_valid);

    const compatEl = document.getElementById('findmy-compat-banner');
    const copyBtn = document.getElementById('btn-copy-findmy-json');
    const dlBtn = document.getElementById('btn-download-findmy-json');
    const deployBtn = document.getElementById('btn-deploy-findmy');

    if (data.ready_for_import) {
      if (compatEl) {
        compatEl.className = 'badge badge-success';
        compatEl.textContent =
          currentDict.findmy_compat_ready || '✅ 100% Compatible with GoogleFindMy-HA v1.9+';
      }
      if (copyBtn) copyBtn.disabled = false;
      if (dlBtn) dlBtn.disabled = false;
      if (deployBtn) deployBtn.disabled = false;
    } else {
      if (compatEl) {
        compatEl.className = 'badge badge-danger';
        compatEl.textContent =
          (currentDict.findmy_compat_missing || 'Missing required fields: ') +
          (data.missing || []).join(', ');
      }
      if (copyBtn) copyBtn.disabled = true;
      if (dlBtn) dlBtn.disabled = true;
      if (deployBtn) deployBtn.disabled = true;
    }

    const sharedValEl = document.getElementById('findmy-shared-val');
    if (sharedValEl && data.bundle && data.bundle.shared_key) {
      sharedValEl.textContent = data.bundle.shared_key.substring(0, 16) + '... ✓';
      sharedValEl.style.color = '#4ade80';
    }
    const admValEl = document.getElementById('findmy-adm-val');
    if (admValEl && data.bundle && data.bundle.adm_token) {
      admValEl.textContent = data.bundle.adm_token.substring(0, 16) + '... ✓';
      admValEl.style.color = '#4ade80';
    }
  } catch (err) {
    console.debug('Readiness refresh skipped:', err);
  }
}

async function generateFindMyAdmToken() {
  const btn = document.getElementById('btnGenAdm');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ ...';
  }
  try {
    const res = await fetch(rootPath + '/api/v1/findmy/generate-adm-token', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast('✓ ' + (currentDict.toast_findmy_adm_success || 'ADM Token generated!'));
      await refreshFindMyReadiness();
    } else {
      showErrorModal('ADM Token', data.detail || 'Failed to generate ADM token.');
    }
  } catch (err) {
    showErrorModal('Error', 'Connection error: ' + err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = currentDict.btn_gen_adm || '⚡ Generate ADM Token';
    }
  }
}

async function autoExtractSharedKey() {
  const btn = document.getElementById('btnAutoExtract');
  const progressBox = document.getElementById('extractProgressContainer');
  const stepText = document.getElementById('extractStepText');
  const stepDetail = document.getElementById('extractStepDetail');
  const interBanner = document.getElementById('extractInteractiveBanner');

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ ' + (currentDict.extracting_e2ee || 'Extracting...');
  }
  if (progressBox) progressBox.style.display = 'block';
  if (interBanner) interBanner.classList.add('hidden');

  const poll = setInterval(async () => {
    try {
      const sRes = await fetch(rootPath + '/api/v1/findmy/extract-status');
      if (!sRes.ok) return;
      const s = await sRes.json();
      if (stepText) stepText.textContent = s.step || 'running';
      if (stepDetail) stepDetail.textContent = s.interactive_reason || s.error || s.step || '';
      if (s.interactive_needed && interBanner) interBanner.classList.remove('hidden');
    } catch (err) {
      console.debug('Extract status poll skipped:', err);
    }
  }, 1000);

  try {
    const pwdField =
      document.getElementById('passwordInput') || document.getElementById('passwordInputFm');
    const body = pwdField && pwdField.value ? JSON.stringify({ password: pwdField.value }) : '{}';
    const res = await fetch(rootPath + '/api/v1/findmy/extract-shared-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    clearInterval(poll);
    const data = await res.json();
    if (res.ok && data.success) {
      showToast('✅ ' + (currentDict.toast_e2ee_extracted || 'E2EE Shared Key extracted!'));
      await refreshFindMyReadiness();
    } else if (data.interactive_required) {
      if (interBanner) interBanner.classList.remove('hidden');
      if (stepDetail) stepDetail.textContent = data.message || 'Interactive verification required.';
      openLiveBrowser('findmy_unlock');
    } else {
      showErrorModal(
        currentDict.modal_findmy_e2ee_title || 'E2EE Key Extraction',
        data.message || data.detail || 'Extraction failed.'
      );
    }
  } catch (err) {
    clearInterval(poll);
    showErrorModal('Error', 'Connection error: ' + err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '🤖 ' + (currentDict.btn_auto_extract_e2ee || 'Auto-Extract E2EE Key');
    }
  }
}

async function copyFindMySecrets() {
  await refreshFindMyReadiness();
  if (!latestFindMyBundleJson) {
    showErrorModal('Find My', 'No valid secrets.json ready yet.');
    return;
  }
  const ok = await copyTextWithFallback(latestFindMyBundleJson);
  if (ok) {
    showToast('✓ ' + (currentDict.toast_findmy_secrets_copied || 'Complete secrets.json copied!'));
    const btn = document.getElementById('btn-copy-findmy-json');
    if (btn) {
      const old = btn.innerHTML;
      btn.innerHTML = '✓ ' + (currentDict.btn_copied || 'Copied!');
      setTimeout(() => {
        btn.innerHTML = old;
      }, 2000);
    }
  } else {
    showErrorModal(
      'Copy secrets.json',
      `<textarea rows="8" readonly>${latestFindMyBundleJson}</textarea>`
    );
  }
}

function downloadFindMySecrets() {
  window.location.href = rootPath + '/api/v1/findmy/download';
}

async function deployFindMySecrets() {
  const btn = document.getElementById('btn-deploy-findmy');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '⏳ ...';
  }
  try {
    const res = await fetch(rootPath + '/api/v1/findmy/deploy', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast(
        '🚀 ' +
          (currentDict.toast_findmy_deployed || 'Deployed! Check Settings → Devices & Services.')
      );
    } else {
      showErrorModal(
        'Deployment Failed',
        data.detail || data.message || 'Could not deploy secrets.json.'
      );
    }
  } catch (err) {
    showErrorModal('Error', 'Deployment failed: ' + err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = currentDict.btn_deploy_ha || '🚀 Deploy to Home Assistant';
    }
  }
}

async function saveManualSharedKey() {
  const input = document.getElementById('manualSharedKeyInput');
  if (!input || !input.value.trim()) {
    showErrorModal(
      'Invalid Input',
      'Please paste a 64-character hex shared_key or full secrets.json.'
    );
    return;
  }
  try {
    const res = await fetch(rootPath + '/api/v1/findmy/set-shared-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shared_key: input.value.trim() }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast('✓ ' + (currentDict.toast_findmy_key_saved || 'E2EE Shared Key saved!'));
      await refreshFindMyReadiness();
    } else {
      showErrorModal('Save Failed', data.detail || 'Invalid shared_key.');
    }
  } catch (err) {
    showErrorModal('Error', 'Failed to save key: ' + err);
  }
}

async function checkIntegrationsStatus(showToastOnDone = false) {
  try {
    const res = await fetch(rootPath + '/api/v1/integrations/status');
    if (!res.ok) return;
    const data = await res.json();
    const restartAlert = document.getElementById('ha-restart-alert');
    if (restartAlert) restartAlert.classList.toggle('hidden', !data.restart_required);

    const listEl = document.getElementById('integrations-list');
    if (!listEl) return;
    let html = '';
    (data.integrations || []).forEach((item) => {
      const instVer = item.installed_version ? 'v' + item.installed_version.replace(/^v/, '') : '—';
      const latVer = item.latest_version ? 'v' + item.latest_version.replace(/^v/, '') : '—';
      const badge = item.is_installed
        ? item.update_available
          ? `<span class="badge badge-warning">${currentDict.badge_update_available || 'Update'}</span>`
          : `<span class="badge badge-success">✓ ${currentDict.badge_installed_up_to_date || 'Up to Date'}</span>`
        : `<span class="badge">${currentDict.badge_not_installed || 'Not Installed'}</span>`;
      const btnLabel = item.is_installed
        ? item.update_available
          ? currentDict.btn_one_click_update || '1-Click Update'
          : currentDict.btn_reinstall || 'Reinstall'
        : currentDict.btn_one_click_install || '1-Click Install';
      html += `
        <div style="background:var(--card-inner);border:1px solid var(--border);border-radius:10px;padding:0.85rem;display:flex;flex-direction:column;gap:0.65rem;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
            <div>
              <a href="${item.github_url}" target="_blank" rel="noopener noreferrer" style="font-weight:700;font-size:0.9rem;color:#e2e8f0;text-decoration:none;">${item.title} ↗</a>
              <div style="font-size:0.74rem;color:var(--muted);">${item.category} • <code>${item.name}</code></div>
            </div>
            ${badge}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--muted);">
            <span>${currentDict.lbl_installed_ver || 'Installed'}: <strong style="color:#93c5fd;">${instVer}</strong></span>
            <span>${currentDict.lbl_latest_ver || 'Latest'}: <strong style="color:#4ade80;">${latVer}</strong></span>
          </div>
          <div class="action-row" style="margin-top:0;">
            <a href="${item.hacs_url}" target="_blank" rel="noopener noreferrer" class="btn-action btn-primary">${currentDict.btn_open_hacs || 'Marketplace'}</a>
            <button onclick="installIntegration('${item.slug}', '${item.name}', this)" class="btn-action">⬇️ ${btnLabel}</button>
          </div>
        </div>`;
    });
    listEl.innerHTML = html;
    if (showToastOnDone) showToast('✓ ' + (currentDict.toast_status_refreshed || 'Refreshed!'));
  } catch (err) {
    console.debug('Failed to fetch integrations status:', err);
  }
}

async function installIntegration(slug, name, btnEl) {
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = '⏳ ...';
  }
  try {
    const res = await fetch(rootPath + '/api/v1/integrations/install', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ integration: slug }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast('🎉 ' + data.message);
      checkIntegrationsStatus();
    } else {
      showErrorModal('Install Error', data.detail || 'Failed to install ' + name);
    }
  } catch (err) {
    showErrorModal('Error', 'Install failed: ' + err);
  }
}
