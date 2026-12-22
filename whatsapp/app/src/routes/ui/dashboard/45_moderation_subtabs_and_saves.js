// Moderation Sub-Tab Navigation, Rules, Greetings, Captcha & Warnings Saves

async function toggleGroupModeration(enabled) {
  if (!currentModGroup) return;
  updateModerationDisabledState();
  const url =
    basePath +
    `api/moderation/groups/${encodeURIComponent(currentModGroup)}/${enabled ? 'enable' : 'disable'}`;
  try {
    const res = await fetch(url, { method: 'POST' });
    if (res.ok) {
      showToast(
        enabled ? t('moderation.group_enabled') : t('moderation.group_disabled'),
        'success'
      );
      loadModerationConfig();
    }
  } catch (e) {
    showToast(t('moderation.group_update_failed'), 'danger');
  }
}

function _doSwitchModSubTab(subTab) {
  currentModSubTab = subTab;
  // Hide all panels
  const panels = document.querySelectorAll('.mod-subpanel');
  panels.forEach((p) => {
    p.style.display = 'none';
    p.classList.remove('active');
  });
  const activeP = document.getElementById(`mod-subpanel-${subTab}`);
  if (activeP) {
    activeP.style.display = 'block';
    activeP.classList.add('active');
  }

  if (subTab === 'ai') {
    if (typeof populateAutoTestMemberSelect === 'function' && currentModGroup) {
      populateAutoTestMemberSelect(currentModGroup);
    }
    if (typeof refreshModerationDiagnostics === 'function') {
      refreshModerationDiagnostics();
    }
  }

  // Update active button state
  const subTabBar = document.querySelector('#tab-moderation .mod-subtab-bar');
  if (subTabBar) {
    subTabBar.querySelectorAll('button').forEach((btn) => btn.classList.remove('active'));
    const activeBtn = subTabBar.querySelector(`[data-subtab="${subTab}"]`);
    if (activeBtn) activeBtn.classList.add('active');
  }

  if (window.updateUrlState) {
    const params = {};
    if (currentModGroup) params.group = currentModGroup;
    if (currentModSubTab && currentModSubTab !== 'core') params.subtab = currentModSubTab;
    window.updateUrlState('moderation', params);
  }
}

function switchModSubTab(subTab) {
  if (!_guardDirty(() => _doSwitchModSubTab(subTab))) return;
  _doSwitchModSubTab(subTab);
}

/** Register dirty-tracking listeners – now snapshot-based, no event delegation needed. */
function _registerDirtyListeners() {
  // The snapshot is captured at the end of selectModerationGroup.
  // No event listeners needed – _guardDirty() does a snapshot diff on every switch.
}

async function saveGroupRules() {
  if (!currentModGroup) return showToast(t('moderation.select_group_warning'), 'warning');
  const text = document.getElementById('mod-rules-text')?.value || '';
  const showOnJoin = Boolean(document.getElementById('mod-rules-show-on-join')?.checked);
  const lang = document.getElementById('mod-group-language-select')?.value || 'en';

  const groupConfig = modStoreCache?.groups?.[currentModGroup] || {};
  groupConfig.rules = { text, show_on_join: showOnJoin };
  groupConfig.language = lang;

  await saveGroupConfig(groupConfig);
  markClean();
  showToast(t('moderation.group_rules_saved'), 'success');
}

async function saveGroupGreetings() {
  if (!currentModGroup) return showToast(t('moderation.select_group_warning'), 'warning');
  const groupConfig = modStoreCache?.groups?.[currentModGroup] || {};
  groupConfig.greetings = {
    welcome_enabled: Boolean(document.getElementById('mod-welcome-enabled')?.checked),
    welcome_message: document.getElementById('mod-welcome-msg')?.value || '',
    welcome_target: document.getElementById('mod-welcome-target')?.value || 'private',
    goodbye_enabled: Boolean(document.getElementById('mod-goodbye-enabled')?.checked),
    goodbye_message: document.getElementById('mod-goodbye-msg')?.value || '',
    goodbye_target: document.getElementById('mod-goodbye-target')?.value || 'private',
    captcha_enabled: Boolean(document.getElementById('mod-captcha-enabled')?.checked),
    captcha_mode: document.getElementById('mod-captcha-mode')?.value || 'math',
    captcha_target: document.getElementById('mod-captcha-target')?.value || 'private',
    captcha_timeout_join_seconds:
      parseInt(document.getElementById('mod-captcha-timeout-join')?.value, 10) || 120,
    captcha_timeout_added_seconds:
      parseInt(document.getElementById('mod-captcha-timeout-added')?.value, 10) || 600,
    captcha_timeout_seconds:
      parseInt(document.getElementById('mod-captcha-timeout-join')?.value, 10) || 120,
    name_priority: document.getElementById('mod-name-priority')?.value || 'name_push_phone',
    name_fallback: document.getElementById('mod-name-fallback')?.value || 'phone',
  };
  await saveGroupConfig(groupConfig);
  markClean();
  showToast(t('moderation.greetings_saved'), 'success');
  loadCaptchaUsers();
}

async function loadCaptchaUsers() {
  const container = document.getElementById('mod-captcha-users-container');
  const listEl = document.getElementById('mod-captcha-users-list');
  const capE = document.getElementById('mod-captcha-enabled');

  if (!container || !listEl) return;

  const isCaptchaOn = Boolean(capE?.checked);
  if (!isCaptchaOn || !currentModGroup) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';
  listEl.innerHTML =
    '<div class="empty-state"><i class="fas fa-spinner fa-spin"></i> Loading captcha user status...</div>';

  try {
    const res = await fetch(
      basePath + `api/moderation/groups/${encodeURIComponent(currentModGroup)}/captcha/users`
    );
    const json = await res.json();
    const users = json.data || [];

    if (!Array.isArray(users) || users.length === 0) {
      listEl.innerHTML = `<div class="empty-state">${window.t ? window.t('moderation.no_group_users') : 'No group users found'}</div>`;
      return;
    }

    listEl.innerHTML = users
      .map((u) => {
        let badgeHtml;
        if (u.verified) {
          badgeHtml =
            '<span class="badge badge-success" style="background:#00a884; color:#fff; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:600;"><i class="fas fa-check-circle"></i> Verified</span>';
        } else if (u.pending) {
          badgeHtml =
            '<span class="badge badge-warning" style="background:#ffbc00; color:#000; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:600;"><i class="fas fa-hourglass-half"></i> Pending</span>';
        } else {
          badgeHtml =
            '<span class="badge badge-danger" style="background:#ea0038; color:#fff; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:600;"><i class="fas fa-times-circle"></i> Unverified</span>';
        }

        const modeLabel = u.mode
          ? `<span style="font-size:11px; color:var(--text-muted); margin-left:6px;">(${u.mode})</span>`
          : '';
        const adminLabel = u.isAdmin
          ? '<span style="font-size:11px; color:var(--primary); font-weight:600; margin-left:6px;">[Admin]</span>'
          : '';

        const actionBtn = u.verified
          ? `<button class="btn btn-outline-warning btn-sm" onclick="toggleUserCaptchaVerification('${escapeHtml(u.userId)}', false)"><i class="fas fa-user-slash"></i> Set Unverified</button>`
          : `<button class="btn btn-success btn-sm" onclick="toggleUserCaptchaVerification('${escapeHtml(u.userId)}', true)"><i class="fas fa-user-check"></i> Verify User</button>`;

        return `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border-bottom:1px solid var(--border-color); gap:12px;">
            <div style="flex:1; min-width:0;">
              <div style="font-size:13px; font-weight:600; color:var(--text-main); text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">
                ${escapeHtml(u.name || u.userId)} ${adminLabel}
              </div>
              <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
                ID: <code>${escapeHtml(u.userId)}</code> ${modeLabel}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
              ${badgeHtml}
              ${actionBtn}
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    listEl.innerHTML = `<div class="empty-state" style="color:var(--danger);">${window.t ? window.t('moderation.failed_load_captcha_users', { error: escapeHtml(err.message) }) : 'Failed to load captcha users: ' + escapeHtml(err.message)}</div>`;
  }
}

async function toggleUserCaptchaVerification(userId, verified) {
  if (!currentModGroup || !userId) return;
  try {
    const res = await fetch(
      basePath + `api/moderation/groups/${encodeURIComponent(currentModGroup)}/captcha/verify`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, verified: Boolean(verified) }),
      }
    );
    const json = await res.json();
    if (json.success) {
      showToast(
        t('moderation.user_verification_updated', {
          user: userId,
          status: verified ? t('moderation.verified') : t('moderation.unverified'),
        }),
        'success'
      );
      loadCaptchaUsers();
    } else {
      showToast(json.error || t('moderation.user_verification_failed'), 'error');
    }
  } catch (err) {
    showToast(t('moderation.user_verification_error', { error: err.message }), 'error');
  }
}

async function saveGroupWarnings() {
  if (!currentModGroup) return showToast(t('moderation.select_group_warning'), 'warning');
  const groupConfig = modStoreCache?.groups?.[currentModGroup] || {};
  groupConfig.warnings = {
    ...(groupConfig.warnings || {}),
    max_warnings: parseInt(document.getElementById('mod-max-warns')?.value, 10) || 3,
    action: document.getElementById('mod-warn-action')?.value || 'mute',
  };
  await saveGroupConfig(groupConfig);
  markClean();
  showToast(t('moderation.warnings_saved'), 'success');
}
