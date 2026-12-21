// Moderation Global Config, Rules Modal & Disabled State

function updateModerationDisabledState() {
  const globalToggle = document.getElementById('mod-global-toggle');
  const isGlobalEnabled = globalToggle ? globalToggle.checked : true;

  const tab = document.getElementById('tab-moderation');
  if (!tab) return;

  // 1) Global moderation toggle: disable all settings cards if global is off
  const settingsCards = tab.querySelectorAll('.mod-settings-card, .mod-grid, .card');
  settingsCards.forEach((card) => {
    if (card.closest('.mod-hero')) return;

    if (!isGlobalEnabled) {
      card.classList.add('disabled-section');
      card.querySelectorAll('input, select, button, textarea').forEach((el) => {
        if (el.id !== 'mod-global-toggle') el.disabled = true;
      });
    } else {
      card.classList.remove('disabled-section');
      card.querySelectorAll('input, select, button, textarea').forEach((el) => {
        el.disabled = false;
      });
    }
  });

  // 2) Group-level toggle: disable group sub-panels if group moderation is disabled
  const groupToggle = document.getElementById('mod-group-toggle');
  const isGroupEnabled = groupToggle ? groupToggle.checked : true;
  if (isGlobalEnabled && typeof currentModGroup !== 'undefined' && currentModGroup) {
    const groupContent = document.getElementById('mod-group-content');
    if (groupContent) {
      const subCards = groupContent.querySelectorAll('.mod-settings-card, .mod-sub-panel, .card');
      subCards.forEach((card) => {
        if (!isGroupEnabled) {
          card.classList.add('disabled-section');
          card.querySelectorAll('input, select, button, textarea').forEach((el) => {
            if (el.id !== 'mod-group-toggle') el.disabled = true;
          });
        } else {
          card.classList.remove('disabled-section');
          card.querySelectorAll('input, select, button, textarea').forEach((el) => {
            el.disabled = false;
          });
        }
      });
    }
  }
}

let _isLoadingModConfig = false;
async function loadModerationConfig() {
  if (_isLoadingModConfig) return;
  _isLoadingModConfig = true;
  try {
    const [modRes, chatsRes, cmdsRes] = await Promise.all([
      fetch(basePath + 'api/moderation/config'),
      fetch(basePath + 'api/chats?session_id=' + currentSession),
      fetch(basePath + 'api/moderation/commands'),
    ]);

    // Cache built-in commands once at load time
    try {
      if (cmdsRes.ok) {
        const cmdsJson = await cmdsRes.json();
        if (cmdsJson.success && Array.isArray(cmdsJson.data) && cmdsJson.data.length > 0) {
          builtinCommandsCache = cmdsJson.data;
        }
      }
    } catch (cmdsErr) {
      console.warn('Failed to load built-in commands list:', cmdsErr);
    }

    if (modRes.ok) {
      const json = await modRes.json();
      if (json.success && json.data) {
        modStoreCache = json.data;
        const globalToggle = document.getElementById('mod-global-toggle');
        if (globalToggle) globalToggle.checked = Boolean(modStoreCache.global_enabled);
        const aiKeyEl =
          document.getElementById('mod-ai-api-key') || document.getElementById('mod-ai-key');
        const aiKeyHint = document.getElementById('mod-ai-key-hint');
        if (aiKeyEl) {
          if (modStoreCache.gemini_api_key) {
            aiKeyEl.value = modStoreCache.gemini_api_key;
          } else {
            aiKeyEl.value = '';
            if (modStoreCache.ha_gemini_detected) {
              aiKeyEl.placeholder = '✨ (Optional) Auto-detected from Home Assistant';
              if (aiKeyHint) {
                aiKeyHint.textContent = `✨ Key is automatically used from ${modStoreCache.ha_gemini_source || 'Home Assistant'}. Enter a custom key only if you want to override it.`;
              }
            }
          }
        }
        const globalRulesInp = document.getElementById('mod-global-rules-input');
        if (globalRulesInp && modStoreCache.global_rules !== undefined) {
          globalRulesInp.value = modStoreCache.global_rules;
        }

        // Missed messages settings
        const missedEnabledEl = document.getElementById('mod-missed-enabled');
        const missedLookbackEl = document.getElementById('mod-missed-lookback');
        const missedNotifyEl = document.getElementById('mod-missed-notify');
        const missedCfg = modStoreCache.missed_messages || {};

        if (missedEnabledEl) {
          missedEnabledEl.checked = missedCfg.enabled !== false;
        }
        if (missedLookbackEl) {
          missedLookbackEl.value = missedCfg.lookback_hours ?? 3;
        }
        if (missedNotifyEl) {
          missedNotifyEl.checked = Boolean(missedCfg.notify_skipped);
        }

        updateModerationDisabledState();
      }
    }

    // Populate group select dropdown from live chat list and moderation store
    const select = document.getElementById('mod-group-select');
    if (select) {
      const groupMap = new Map();
      if (chatsRes.ok) {
        const chats = await chatsRes.json();
        if (Array.isArray(chats)) {
          chats.forEach((c) => {
            const jid = c.jid || c.id;
            if (jid && jid.endsWith('@g.us')) {
              groupMap.set(jid, { id: jid, name: c.name || jid });
            }
          });
        }
      }
      // Also include any groups already saved in the moderation store
      if (modStoreCache && modStoreCache.groups) {
        Object.keys(modStoreCache.groups).forEach((gId) => {
          if (gId.endsWith('@g.us') && !groupMap.has(gId)) {
            const fallbackName = `Group (${gId.split('@')[0]})`;
            groupMap.set(gId, { id: gId, name: fallbackName });
          }
        });
      }

      const groups = Array.from(groupMap.values());
      let preserved = select.value;
      if (
        window.initialUrlState &&
        window.initialUrlState.tab === 'moderation' &&
        window.initialUrlState.params
      ) {
        if (window.initialUrlState.params.group) {
          const restoreGroup = window.initialUrlState.params.group;
          delete window.initialUrlState.params.group;
          if (groupMap.has(restoreGroup)) {
            preserved = restoreGroup;
          }
        }
        if (window.initialUrlState.params.subtab) {
          const restoreSubTab = window.initialUrlState.params.subtab;
          delete window.initialUrlState.params.subtab;
          _doSwitchModSubTab(restoreSubTab);
        }
      }
      const selectLabel =
        window.t && window.t('moderation.select_group') !== 'moderation.select_group'
          ? window.t('moderation.select_group')
          : 'Select a Group to Configure';
      let opts = `<option value="" data-i18n="moderation.select_group">${selectLabel}</option>`;
      groups.forEach((g) => {
        opts += `<option value="${g.id}"${g.id === preserved ? ' selected' : ''}>${g.name}</option>`;
      });
      select.innerHTML = opts;
      if (preserved && groupMap.has(preserved)) {
        select.value = preserved;
      }
      selectModerationGroup(select.value);
    }
    updateFedBlacklistTagsInUi();
  } catch (e) {
    console.error('Failed to load moderation config:', e);
  } finally {
    _isLoadingModConfig = false;
  }
}

async function saveGlobalRulesInline() {
  const rules = document.getElementById('mod-global-rules-input')?.value || '';
  const missedEnabled = document.getElementById('mod-missed-enabled')?.checked ?? true;
  const missedLookback = parseInt(document.getElementById('mod-missed-lookback')?.value, 10) || 3;
  const missedNotify = document.getElementById('mod-missed-notify')?.checked ?? false;

  try {
    const res = await fetch(basePath + 'api/moderation/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        global_rules: rules,
        missed_messages: {
          enabled: missedEnabled,
          lookback_hours: missedLookback,
          notify_skipped: missedNotify,
        },
      }),
    });
    if (res.ok) {
      showToast(t('moderation.global_rules_saved'), 'success');
      loadModerationConfig();
    }
  } catch (e) {
    showToast(t('moderation.global_rules_save_failed'), 'danger');
  }
}

function openGlobalRulesModal() {
  const modal = document.getElementById('global-rules-modal');
  if (modal) {
    const globalRulesInp = document.getElementById('mod-global-rules-input');
    if (globalRulesInp && modStoreCache) {
      globalRulesInp.value = modStoreCache.global_rules || '';
    }
    modal.style.display = 'flex';
  }
}

function closeGlobalRulesModal() {
  const modal = document.getElementById('global-rules-modal');
  if (modal) modal.style.display = 'none';
}

async function saveGlobalRulesFromModal() {
  const rules = document.getElementById('mod-global-rules-input')?.value || '';
  try {
    const res = await fetch(basePath + 'api/moderation/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ global_rules: rules }),
    });
    if (res.ok) {
      showToast(t('moderation.global_rules_saved'), 'success');
      closeGlobalRulesModal();
      loadModerationConfig();
    }
  } catch (e) {
    showToast(t('moderation.global_rules_save_failed'), 'danger');
  }
}

async function toggleGlobalModeration(enabled) {
  try {
    updateModerationDisabledState();
    const res = await fetch(basePath + 'api/moderation/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ global_enabled: enabled }),
    });
    if (res.ok) {
      showToast(enabled ? t('moderation.global_enabled') : t('moderation.global_disabled'), 'info');
      loadModerationConfig();
    }
  } catch (e) {
    showToast(t('moderation.global_toggle_failed'), 'danger');
  }
}
