// Moderation Group Selector & Core Member Lists (Warns, Bans, Kicks, Reports)

async function selectModerationGroup(groupId) {
  currentModGroup = groupId;
  if (window.updateUrlState) {
    const params = {};
    if (groupId) params.group = groupId;
    if (currentModSubTab && currentModSubTab !== 'core') params.subtab = currentModSubTab;
    window.updateUrlState('moderation', params);
  }
  const contentCard = document.getElementById('mod-group-content');
  const placeholderCard = document.getElementById('mod-no-group-placeholder');

  if (!groupId) {
    if (contentCard) contentCard.style.display = 'none';
    if (placeholderCard) placeholderCard.style.display = 'block';
    return;
  }

  if (contentCard) contentCard.style.display = 'block';
  if (placeholderCard) placeholderCard.style.display = 'none';

  // Clear any pending dirty state when switching groups
  markClean();

  if (!modStoreCache) return;
  const config = modStoreCache.groups?.[groupId] || {};

  const titleEl = document.getElementById('mod-active-group-title');
  if (titleEl) {
    const groupSelect = document.getElementById('mod-group-select');
    const selectedOpt = groupSelect ? groupSelect.options[groupSelect.selectedIndex] : null;
    const name = selectedOpt ? selectedOpt.text : groupId;
    titleEl.innerHTML = `<i class="fas fa-users-cog"></i> ${escapeHtml(name)}`;
  }

  const toggle = document.getElementById('mod-group-toggle');
  if (toggle) toggle.checked = Boolean(config.enabled);

  _populateModRulesAndGreetings(config);
  _renderModWarnsList(config);
  _renderModBansAndKicksLists(config);
  _renderModReportsList(config);

  // Dynamically load commands from centralized getter (single source of truth)
  const builtinCommands = await getBuiltinCommands();

  _populateModCommandsUi(config, builtinCommands);
  _populateModAiAndTranslationUi(config);
  _populateModSecurityAndAntispamUi(config);
  _populateModLocksBlacklistFiltersFedUi(config);

  // Capture a snapshot of all field values AFTER populating them.
  // _guardDirty() will diff against this snapshot on every subtab switch.
  _captureSnapshot();
  updateModerationDisabledState();
  if (typeof populateAutoTestMemberSelect === 'function') {
    populateAutoTestMemberSelect(groupId);
  }
  if (typeof refreshModerationDiagnostics === 'function') {
    refreshModerationDiagnostics();
  }
}

function _populateModRulesAndGreetings(config) {
  // Rules
  const rulesText = document.getElementById('mod-rules-text');
  if (rulesText) rulesText.value = config.rules?.text || '';
  const rulesShow = document.getElementById('mod-rules-show-on-join');
  if (rulesShow) rulesShow.checked = Boolean(config.rules?.show_on_join);
  const groupLang = document.getElementById('mod-group-language-select');
  if (groupLang) groupLang.value = config.language || 'en';

  // Greetings
  const welcE = document.getElementById('mod-welcome-enabled');
  if (welcE) welcE.checked = Boolean(config.greetings?.welcome_enabled);
  const welcM = document.getElementById('mod-welcome-msg');
  if (welcM) welcM.value = config.greetings?.welcome_message || '';
  const welcT = document.getElementById('mod-welcome-target');
  if (welcT) welcT.value = config.greetings?.welcome_target || 'private';
  const goodE = document.getElementById('mod-goodbye-enabled');
  if (goodE) goodE.checked = Boolean(config.greetings?.goodbye_enabled);
  const goodM =
    document.getElementById('mod-goodbye-msg') || document.getElementById('mod-goodbye-message');
  if (goodM)
    goodM.value = config.greetings?.goodbye_message || config.greetings?.goodbye_text || '';
  const goodT = document.getElementById('mod-goodbye-target');
  if (goodT) goodT.value = config.greetings?.goodbye_target || 'private';

  // Captcha
  const capE = document.getElementById('mod-captcha-enabled');
  if (capE) {
    capE.checked = Boolean(config.greetings?.captcha_enabled);
    capE.onchange = () => {
      if (capE.checked) {
        loadCaptchaUsers();
      } else {
        const container = document.getElementById('mod-captcha-users-container');
        if (container) container.style.display = 'none';
      }
    };
  }
  const capMode = document.getElementById('mod-captcha-mode');
  if (capMode) capMode.value = config.greetings?.captcha_mode || 'math';
  const capTarget = document.getElementById('mod-captcha-target');
  if (capTarget) capTarget.value = config.greetings?.captcha_target || 'private';
  const capTimeJoin = document.getElementById('mod-captcha-timeout-join');
  if (capTimeJoin)
    capTimeJoin.value =
      config.greetings?.captcha_timeout_join_seconds ||
      config.greetings?.captcha_timeout_seconds ||
      120;
  const capTimeAdded = document.getElementById('mod-captcha-timeout-added');
  if (capTimeAdded) capTimeAdded.value = config.greetings?.captcha_timeout_added_seconds || 600;
  const namePrio = document.getElementById('mod-name-priority');
  if (namePrio) namePrio.value = config.greetings?.name_priority || 'name_push_phone';
  const nameFall = document.getElementById('mod-name-fallback');
  if (nameFall) nameFall.value = config.greetings?.name_fallback || 'phone';

  if (capE && capE.checked) {
    loadCaptchaUsers();
  } else {
    const container = document.getElementById('mod-captcha-users-container');
    if (container) container.style.display = 'none';
  }

  // Warnings
  const maxW = document.getElementById('mod-max-warns');
  if (maxW) maxW.value = config.warnings?.max_warnings || 3;
  const wAct = document.getElementById('mod-warn-action');
  if (wAct) wAct.value = config.warnings?.action || 'mute';
}

function _renderModWarnsList(config) {
  // Warns List UI
  const warnList = document.getElementById('mod-warns-list');
  if (warnList) {
    const userWarns = config.warnings?.user_warns || {};
    // Merge entries that share the same cleaned digits (resolves LID vs PN split)
    const mergedWarns = {};
    for (const key of Object.keys(userWarns)) {
      const cleanKey = key.replace(/\D/g, '') || key;
      if (!userWarns[key]?.length) continue;
      if (!mergedWarns[cleanKey]) mergedWarns[cleanKey] = [];
      mergedWarns[cleanKey].push(...userWarns[key]);
    }

    const entries = Object.keys(mergedWarns).filter((u) => mergedWarns[u]?.length);
    if (!entries.length) {
      warnList.innerHTML = `<div class="empty-state" data-i18n="moderation.no_warns">${t('moderation.no_warns')}</div>`;
    } else {
      warnList.innerHTML = entries
        .map((u) => {
          const warns = mergedWarns[u];
          const items = warns
            .map(
              (w, i) =>
                `<div style="font-size:12px;color:var(--text-muted);margin-top:2px;">` +
                `${i + 1}. ${escapeHtml(w.reason)} <span style="font-size:10px;opacity:0.8;">(${new Date(w.timestamp).toLocaleString()})</span>` +
                `</div>`
            )
            .join('');
          return `
        <div class="history-item" style="padding:12px 14px;margin-bottom:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <strong style="color:var(--primary);font-size:14px;">@${escapeHtml(u)}</strong>
              <span class="badge badge-warning" style="font-size:11px;padding:3px 8px;border-radius:12px;margin-left:8px;">${t('moderation.warn_badge', { count: warns.length })}</span>
            </div>
            <button class="btn btn-secondary btn-sm" style="color:#e74c3c;border-color:rgba(231,76,60,0.3);padding:3px 10px;font-size:12px;" onclick="clearUserWarnInUi('${escapeHtml(u)}')">${t('moderation.clear_all_warns')}</button>
          </div>
          <div style="border-top:1px solid var(--border-color);padding-top:6px;margin-top:6px;">
            ${items}
          </div>
        </div>`;
        })
        .join('');
    }
  }
}

function _renderModBansAndKicksLists(config) {
  // Bans List UI
  const bansList = document.getElementById('mod-bans-list');
  if (bansList) {
    const bannedMap = config.banned_users || {};
    const bannedUserIds = Object.keys(bannedMap);
    if (!bannedUserIds.length) {
      bansList.innerHTML = `<div class="empty-state" data-i18n="moderation.no_bans">${t('moderation.no_bans')}</div>`;
    } else {
      bansList.innerHTML = bannedUserIds
        .map((u) => {
          const info = bannedMap[u];
          const timeStr = info.timestamp ? new Date(info.timestamp).toLocaleString() : 'N/A';
          const reasonText = escapeHtml(info.reason || t('moderation.reason_banned_default'));
          return `
        <div class="history-item" style="padding:12px 14px;margin-bottom:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;flex-direction:column;gap:3px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <i class="fas fa-user-slash" style="color:#ef4444;font-size:13px;"></i>
              <strong style="color:var(--text-main);font-size:14px;font-weight:600;">@${escapeHtml(u)}</strong>
            </div>
            <div style="font-size:12px;color:var(--text-muted);display:flex;align-items:center;gap:6px;">
              <span>${t('moderation.reason_label_fmt', { reason: reasonText })}</span>
              <span>&middot;</span>
              <span style="opacity:0.8;font-size:11px;">${timeStr}</span>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" style="padding:5px 12px;font-size:12px;display:inline-flex;align-items:center;gap:6px;" onclick="unbanUserInUi('${escapeHtml(u)}')"><i class="fas fa-unlock"></i> ${t('moderation.unban_btn')}</button>
        </div>`;
        })
        .join('');
    }
  }

  // Kicks List UI
  const kicksList = document.getElementById('mod-kicks-list');
  if (kicksList) {
    const kickLogs = config.kick_log || [];
    if (!kickLogs.length) {
      kicksList.innerHTML = `<div class="empty-state" data-i18n="moderation.no_kicks">${t('moderation.no_kicks')}</div>`;
    } else {
      kicksList.innerHTML = kickLogs
        .map((k) => {
          const timeStr = k.timestamp ? new Date(k.timestamp).toLocaleString() : 'N/A';
          const reasonText = escapeHtml(k.reason || t('moderation.reason_kick_default'));
          return `
        <div class="history-item" style="padding:12px 14px;margin-bottom:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:8px;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;flex-direction:column;gap:3px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <i class="fas fa-user-minus" style="color:#f59e0b;font-size:13px;"></i>
              <strong style="color:var(--text-main);font-size:14px;font-weight:600;">@${escapeHtml(k.userId)}</strong>
            </div>
            <div style="font-size:12px;color:var(--text-muted);display:flex;align-items:center;gap:6px;">
              <span>${t('moderation.reason_label_fmt', { reason: reasonText })}</span>
              <span>&middot;</span>
              <span style="opacity:0.8;font-size:11px;">${timeStr}</span>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" style="color:#ef4444;border-color:rgba(239,68,68,0.3);padding:5px 12px;font-size:12px;display:inline-flex;align-items:center;gap:6px;" onclick="clearKickLogInUi('${escapeHtml(k.userId)}')"><i class="fas fa-trash-alt"></i> ${t('moderation.remove_btn')}</button>
        </div>`;
        })
        .join('');
    }
  }
}

function _renderModReportsList(config) {
  // Reports List UI
  const reportsList = document.getElementById('mod-reports-list');
  if (reportsList) {
    const reports = config.reports || [];
    if (!reports.length) {
      reportsList.innerHTML = `<div class="empty-state" data-i18n="moderation.no_reports">${t('moderation.no_reports')}</div>`;
    } else {
      reportsList.innerHTML = reports
        .slice()
        .reverse()
        .map(
          (r) => `
        <div class="history-item" style="padding:12px 14px;margin-bottom:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge ${r.status === 'resolved' ? 'badge-success' : 'badge-danger'}" style="font-size:10px;padding:3px 8px;border-radius:12px;text-transform:uppercase;">${r.status || 'open'}</span>
              <strong style="color:var(--text-main);font-size:13px;">Reporter: @${escapeHtml(r.reporter_id)}</strong>
              ${r.target_id ? `<span style="color:#ef4444;font-size:13px;">&rarr; Target: @${escapeHtml(r.target_id)}</span>` : ''}
            </div>
            ${
              r.status !== 'resolved'
                ? `<button class="btn btn-secondary btn-sm" style="padding:4px 10px;font-size:12px;display:inline-flex;align-items:center;gap:4px;" onclick="resolveReportInUi('${escapeHtml(r.id)}')"><i class="fas fa-check"></i> Resolve</button>`
                : `<span style="font-size:11px;color:var(--text-muted);display:inline-flex;align-items:center;gap:4px;"><i class="fas fa-check-circle" style="color:#10b981;"></i> Resolved</span>`
            }
          </div>
          <div style="font-size:12px;color:var(--text-main);margin-top:4px;">
            <strong>Reason:</strong> ${escapeHtml(r.reason)}
          </div>
          <div style="font-size:10px;color:var(--text-muted);margin-top:4px;">
            <i class="far fa-clock"></i> ${new Date(r.timestamp).toLocaleString()}
          </div>
        </div>`
        )
        .join('');
    }
  }
}
