// Moderation Commands Saves, Search Filters & Member Enforcement Actions

async function saveGroupCommands() {
  if (!currentModGroup) return showToast(t('moderation.select_group_warning'), 'warning');

  const enabled = Boolean(document.getElementById('mod-cmds-enabled')?.checked);
  const multi_command_enabled = Boolean(document.getElementById('mod-cmds-multi-enabled')?.checked);
  const allow_prefixless_private = Boolean(
    document.getElementById('mod-cmds-prefixless-private-enabled')?.checked
  );
  const prefix = document.getElementById('mod-cmds-prefix')?.value || '!';
  const mute_action = document.getElementById('mod-cmds-mute-action')?.value || 'delete';

  const disabledCmds = [];
  document.querySelectorAll('.mod-default-cmd-toggle').forEach((cb) => {
    if (!cb.checked) {
      disabledCmds.push(cb.dataset.cmd);
    }
  });

  const groupConfig = modStoreCache?.groups?.[currentModGroup] || {};
  groupConfig.commands = {
    ...(groupConfig.commands || {}),
    enabled,
    multi_command_enabled,
    allow_prefixless_private,
    prefix,
    mute_action,
    disabled_commands: disabledCmds,
  };

  await saveGroupConfig(groupConfig);
  showToast(t('moderation.commands_saved'), 'success');
}

function toggleAllDefaultCommands(enable) {
  // Only toggle visible commands (respects active search filter)
  document.querySelectorAll('.mod-default-cmd-toggle').forEach((cb) => {
    const label = cb.closest('label');
    if (!label || label.style.display === 'none') return;
    cb.checked = Boolean(enable);
  });
}

window.filterDefaultCommands = function filterDefaultCommands(query) {
  const q = (query || '').trim().toLowerCase();
  const grid = document.getElementById('mod-default-cmds-grid');
  if (!grid) return;
  let visibleCount = 0;
  grid.querySelectorAll('label[data-cmd]').forEach((label) => {
    const cmd = (label.getAttribute('data-cmd') || '').toLowerCase();
    const help = (label.getAttribute('data-help') || '').toLowerCase();
    const matches = !q || cmd.includes(q) || help.includes(q);
    label.style.display = matches ? '' : 'none';
    if (matches) visibleCount++;
  });

  // Show/hide empty state
  let emptyEl = grid.querySelector('.cmd-search-empty');
  if (visibleCount === 0 && q) {
    if (!emptyEl) {
      emptyEl = document.createElement('div');
      emptyEl.className = 'cmd-search-empty empty-state';
      emptyEl.style.cssText =
        'grid-column:1/-1; color:var(--text-muted); font-size:12px; padding:8px 4px;';
      grid.appendChild(emptyEl);
    }
    emptyEl.textContent = window.t
      ? window.t('moderation.no_matching_commands', { query })
      : `No commands matching "${query}"`;
    emptyEl.style.display = '';
  } else if (emptyEl) {
    emptyEl.style.display = 'none';
  }
};
window.toggleAllDefaultCommands = toggleAllDefaultCommands;

window.filterModerationSettings = function filterModerationSettings(query) {
  const q = (query || '').trim().toLowerCase();
  const modPanel = document.getElementById('tab-moderation');
  if (!modPanel) return;

  if (!q) {
    // Show all elements when search query is empty
    modPanel
      .querySelectorAll(
        '.mod-subpanel, .mod-field-group, .mod-option-row, .mod-inline-controls, .mod-feature-header'
      )
      .forEach((el) => {
        el.style.display = '';
      });
    // Restore current active subtab
    _doSwitchModSubTab(currentModSubTab || 'rules');
    return;
  }

  // When searching, reveal all subpanels so matching settings can be highlighted
  modPanel.querySelectorAll('.mod-subpanel').forEach((panel) => {
    panel.style.display = 'block';
  });

  let totalMatches = 0;
  modPanel
    .querySelectorAll('.mod-field-group, .mod-option-row, .mod-inline-controls')
    .forEach((group) => {
      const text = group.textContent.toLowerCase();
      const inputs = Array.from(group.querySelectorAll('input, select, textarea')).map(
        (i) => (i.id || '').toLowerCase() + ' ' + (i.placeholder || '').toLowerCase()
      );
      const matches = text.includes(q) || inputs.some((i) => i.includes(q));

      if (matches) {
        group.style.display = '';
        totalMatches++;
      } else {
        group.style.display = 'none';
      }
    });
};

async function addCustomCommandRule() {
  const nameInp = document.getElementById('mod-cmd-name');
  const typeInp = document.getElementById('mod-cmd-type');
  const respInp = document.getElementById('mod-cmd-response');
  const aliasInp = document.getElementById('mod-cmd-alias-target');
  const descInp = document.getElementById('mod-cmd-description');
  const adminOnlyInp = document.getElementById('mod-cmd-admin-only');

  const name = nameInp?.value.trim().replace(/^[!/#]+/, '');
  const cmdType = typeInp?.value || 'auto_reply';
  const resp = respInp?.value.trim();
  const aliasTarget = aliasInp?.value.trim();
  const desc = descInp?.value.trim();
  const adminOnly = Boolean(adminOnlyInp?.checked);

  if (!name || !currentModGroup) return;
  if (cmdType === 'auto_reply' && !resp) return;
  if (cmdType === 'alias' && !aliasTarget) {
    showToast(t('moderation.select_alias_target'), 'error');
    return;
  }

  const groupConfig = modStoreCache?.groups?.[currentModGroup] || {};
  groupConfig.commands = groupConfig.commands || {
    enabled: true,
    prefix: '!',
    mute_action: 'delete',
  };
  groupConfig.commands.custom_commands = groupConfig.commands.custom_commands || [];

  const entry = { command: name, type: cmdType, admin_only: adminOnly };
  if (cmdType === 'auto_reply') entry.response = resp;
  if (cmdType === 'alias') entry.alias_of = aliasTarget;
  if (desc) entry.description = desc;

  groupConfig.commands.custom_commands.push(entry);

  if (nameInp) nameInp.value = '';
  if (respInp) respInp.value = '';
  if (aliasInp) aliasInp.value = '';
  if (descInp) descInp.value = '';
  if (adminOnlyInp) adminOnlyInp.checked = false;

  await saveGroupConfig(groupConfig);
  showToast(t('moderation.custom_command_added', { name }), 'success');
  selectModerationGroup(currentModGroup);
  setTimeout(() => {
    if (nameInp) nameInp.focus();
  }, 50);
}

function onCustomCmdTypeChange() {
  const type = document.getElementById('mod-cmd-type')?.value;
  const respWrap = document.getElementById('mod-cmd-response-wrap');
  const aliasWrap = document.getElementById('mod-cmd-alias-wrap');
  if (!respWrap || !aliasWrap) return;
  if (type === 'alias') {
    respWrap.style.display = 'none';
    aliasWrap.style.display = 'flex';
  } else if (type === 'webhook') {
    respWrap.style.display = 'none';
    aliasWrap.style.display = 'none';
  } else {
    respWrap.style.display = 'flex';
    aliasWrap.style.display = 'none';
  }
}

async function getBuiltinCommands() {
  if (builtinCommandsCache && builtinCommandsCache.length > 0) {
    return builtinCommandsCache;
  }
  try {
    const res = await fetch(
      (typeof basePath !== 'undefined' ? basePath : '') + 'api/moderation/commands'
    );
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      builtinCommandsCache = json.data;
      return builtinCommandsCache;
    }
  } catch (err) {
    console.warn('Failed to load dynamic commands list:', err);
  }
  return [];
}

async function _refreshAliasDropdown(config) {
  const aliasSelect = document.getElementById('mod-cmd-alias-target');
  if (!aliasSelect) return;
  const cmds = await getBuiltinCommands();
  const builtins = cmds.map((c) => (typeof c === 'string' ? c : c.cmd));
  const prefix = config?.commands?.prefix || '!';
  const customCmds = (config?.commands?.custom_commands || []).map((c) => c.command);
  const allTargets = [...new Set([...builtins, ...customCmds])].sort();
  aliasSelect.innerHTML =
    `<option value="">— ${window.t ? window.t('moderation.select_target') : 'select target'} —</option>` +
    allTargets
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(prefix)}${escapeHtml(c)}</option>`)
      .join('');
}

async function removeCustomCommandRule(idx) {
  if (!currentModGroup || !modStoreCache?.groups?.[currentModGroup]) return;
  const groupConfig = modStoreCache.groups[currentModGroup];
  if (groupConfig.commands?.custom_commands) {
    groupConfig.commands.custom_commands.splice(idx, 1);
    await saveGroupConfig(groupConfig);
    selectModerationGroup(currentModGroup);
  }
}

async function clearUserWarnInUi(userId) {
  if (!currentModGroup || !userId) return;
  try {
    const res = await fetch(
      basePath +
        `api/moderation/groups/${encodeURIComponent(currentModGroup)}/warn/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
      }
    );
    if (res.ok) {
      showToast(t('moderation.warnings_cleared', { user: userId }), 'success');
      loadModerationConfig();
      setTimeout(() => selectModerationGroup(currentModGroup), 200);
    }
  } catch (e) {
    showToast(t('moderation.warnings_clear_failed'), 'danger');
  }
}

async function resolveReportInUi(reportId) {
  if (!currentModGroup || !reportId) return;
  try {
    const res = await fetch(
      basePath +
        `api/moderation/groups/${encodeURIComponent(currentModGroup)}/reports/${encodeURIComponent(reportId)}/resolve`,
      {
        method: 'POST',
      }
    );
    if (res.ok) {
      showToast(t('moderation.report_resolved'), 'success');
      loadModerationConfig();
      setTimeout(() => selectModerationGroup(currentModGroup), 200);
    }
  } catch (e) {
    showToast(t('moderation.report_resolve_failed'), 'danger');
  }
}

async function unbanUserInUi(userId) {
  if (!currentModGroup || !userId) return;
  try {
    const res = await fetch(
      basePath +
        `api/moderation/groups/${encodeURIComponent(currentModGroup)}/ban/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
      }
    );
    if (res.ok) {
      showToast(t('moderation.unbanned_user', { user: userId }), 'success');
      loadModerationConfig();
      setTimeout(() => selectModerationGroup(currentModGroup), 200);
    }
  } catch (e) {
    showToast(t('moderation.unban_failed'), 'danger');
  }
}

async function clearKickLogInUi(userId) {
  if (!currentModGroup || !userId) return;
  try {
    const res = await fetch(
      basePath +
        `api/moderation/groups/${encodeURIComponent(currentModGroup)}/kick/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
      }
    );
    if (res.ok) {
      showToast(t('moderation.kick_log_removed', { user: userId }), 'success');
      loadModerationConfig();
      setTimeout(() => selectModerationGroup(currentModGroup), 200);
    }
  } catch (e) {
    showToast(t('moderation.kick_log_remove_failed'), 'danger');
  }
}

async function unmuteUserInUi(userId) {
  if (!currentModGroup || !userId) return;
  try {
    const res = await fetch(
      basePath +
        `api/moderation/groups/${encodeURIComponent(currentModGroup)}/mute/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
      }
    );
    if (res.ok) {
      showToast(t('moderation.unmuted_user', { user: userId }), 'success');
      loadModerationConfig();
      setTimeout(() => selectModerationGroup(currentModGroup), 200);
    }
  } catch (e) {
    showToast(t('moderation.unmute_failed'), 'danger');
  }
}
