let cachedTelegramBots = [];

function updateTelegramBridgeDisabledState(enabled) {
  const tab = document.getElementById('tab-telegram');
  if (!tab) return;
  const cards = tab.querySelectorAll('.mod-settings-card, .card');
  cards.forEach((card) => {
    if (enabled) {
      card.classList.remove('disabled-section');
    } else {
      card.classList.add('disabled-section');
    }
    const inputs = card.querySelectorAll('input, select, button, textarea');
    inputs.forEach((el) => {
      el.disabled = !enabled;
    });
  });
}

let _isLoadingTgData = false;
async function loadTelegramBridgeData() {
  if (_isLoadingTgData) return;
  _isLoadingTgData = true;
  try {
    const res = await fetch(basePath + 'api/telegram/config');
    const data = await res.json();
    if (data.success && data.data) {
      const cfg = data.data;
      const toggle = document.getElementById('tg-global-toggle');
      if (toggle) toggle.checked = Boolean(cfg.enabled);
      updateTelegramBridgeDisabledState(Boolean(cfg.enabled));

      cachedTelegramBots = cfg.bots || [];
      renderTelegramBots(cachedTelegramBots);
      renderTelegramMappings(cfg.mappings || [], cachedTelegramBots);
      populateTelegramTestMappingDropdown(cfg.mappings || []);
      if (
        window.initialUrlState &&
        window.initialUrlState.tab === 'telegram' &&
        window.initialUrlState.params
      ) {
        if (window.initialUrlState.params.mapping) {
          const restoreMapId = window.initialUrlState.params.mapping;
          delete window.initialUrlState.params.mapping;
          editTelegramMapping(restoreMapId);
        } else if (window.initialUrlState.params.action === 'add') {
          delete window.initialUrlState.params.action;
          openAddTelegramMappingModal();
        }
      }
    }
  } catch (err) {
    console.error('Failed to load Telegram bridge config', err);
  } finally {
    _isLoadingTgData = false;
  }
}

function renderTelegramBots(bots) {
  const container = document.getElementById('tg-bots-list-container');
  if (!container) return;

  if (!bots || bots.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; color:var(--text-muted); padding:24px; border:1px dashed var(--border-color); border-radius:8px;">
        <i class="fas fa-robot" style="font-size:28px; opacity:0.4; margin-bottom:8px; display:block;"></i>
        No Telegram Bots configured. Click "Add Telegram Bot" to connect your first bot via Bot Token.
      </div>
    `;
    return;
  }

  container.innerHTML = bots
    .map(
      (b) => `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; padding:12px 16px; background:var(--bg-input); border:1px solid var(--border-color); border-radius:8px;">
      <div style="display:flex; align-items:center; gap:12px; min-width:180px;">
        <div style="font-size: 20px; color: #0088cc; background: rgba(0, 136, 204, 0.15); width: 38px; height: 38px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink:0;">
          <i class="fas fa-robot"></i>
        </div>
        <div>
          <div style="font-weight:600; font-size:14px; word-break:break-word;">${escapeHtml(b.name || '@' + b.username)}</div>
          <div style="font-size:12px; color:var(--text-muted); font-family:monospace; word-break:break-all;">
            Username: @${escapeHtml(b.username || 'unknown')}
          </div>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-shrink:0; margin-left:auto;">
        <button class="btn btn-secondary btn-sm" style="white-space:nowrap;" onclick="editTelegramBot('${b.id}')" title="Edit Bot"><i class="fas fa-edit"></i> Edit</button>
        <button class="btn btn-danger btn-sm" style="white-space:nowrap;" onclick="deleteTelegramBot('${b.id}')" title="Delete Bot"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `
    )
    .join('');
}

function renderTelegramMappings(mappings, bots = []) {
  const tbody = document.getElementById('tg-mappings-tbody');
  if (!tbody) return;

  if (mappings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:32px;"><i class="fas fa-link" style="font-size:32px; opacity:0.3; margin-bottom:8px; display:block;"></i>No active chat mappings configured. Click "Add New Mapping" to start bridging.</td></tr>`;
    return;
  }

  tbody.innerHTML = mappings
    .map((m) => {
      const assignedBot = bots.find((b) => b.id === m.bot_id);
      const botLabel = assignedBot ? `@${assignedBot.username}` : 'Default Bot';

      let waTitle = m.wa_name && m.wa_name !== m.wa_jid ? m.wa_name : '';
      if (waTitle === '__ME_SELF_BOT__' || m.wa_jid === '__ME_SELF_BOT__') {
        waTitle = (window.t ? window.t('chats.me_self') : null) || 'Me / Self (Bot Account)';
      } else if (typeof waTitle === 'string' && waTitle.startsWith('__GROUP_FALLBACK__:')) {
        waTitle = `${(window.t ? window.t('common.group') : null) || 'Group'} (${waTitle.split(':')[1]})`;
      }

      const tgTitle =
        m.tg_chat_title && !m.tg_chat_title.startsWith('Chat ') ? m.tg_chat_title : '';

      const cleanWa = waTitle || m.wa_jid.split('@')[0];
      const cleanTg = tgTitle || `TG ${m.tg_chat_id}`;
      const threadLabel = m.tg_thread_id ? ` (Topic ${m.tg_thread_id})` : '';
      const autoName = `${cleanWa} ↔ ${cleanTg}${threadLabel}`;
      const displayName = m.name === '__ME_SELF_BOT__' ? waTitle : m.name || autoName;

      const waDisplay = waTitle
        ? `<strong>${escapeHtml(waTitle)}</strong><br><small style="color:var(--text-muted);">(${escapeHtml(m.wa_jid)})</small>`
        : `<strong>${escapeHtml(m.wa_jid)}</strong>`;

      const tgDisplay = tgTitle
        ? `<strong>${escapeHtml(tgTitle)}</strong><br><small style="color:var(--text-muted);">(${escapeHtml(m.tg_chat_id)})</small>`
        : `<strong>${escapeHtml(m.tg_chat_id)}</strong><br><small style="color:var(--text-muted);">(${m.tg_chat_type || 'chat'})</small>`;

      return `
    <tr>
      <td style="vertical-align:middle; padding:12px 14px;">
        <label class="mod-toggle-switch mod-toggle-sm">
          <input type="checkbox" ${m.enabled ? 'checked' : ''} onchange="toggleTelegramMapping('${m.id}')">
          <span class="mod-toggle-track"><span class="mod-toggle-thumb"></span></span>
        </label>
      </td>
      <td style="vertical-align:middle; padding:12px 14px;">
        <strong>${escapeHtml(displayName)}</strong><br>
        <span class="badge" style="background:rgba(0,136,204,0.12); color:#0088cc; font-size:10px; padding:2px 6px; border-radius:4px;"><i class="fas fa-robot"></i> ${escapeHtml(botLabel)}</span>
      </td>
      <td style="vertical-align:middle; padding:12px 14px;">${waDisplay}</td>
      <td style="vertical-align:middle; padding:12px 14px;">${tgDisplay}</td>
      <td style="vertical-align:middle; padding:12px 14px;"><span class="badge" style="background:var(--bg-card); border:1px solid var(--border-color);">${m.sync_mode}</span></td>
      <td style="vertical-align:middle; padding:12px 14px;">
        <small style="color:var(--text-muted); line-height:1.4; display:block;">
          ${m.is_direct_chat_mirror ? '<span class="badge" style="background:rgba(40,167,69,0.15); color:#28a745; font-size:10px; padding:2px 6px; border-radius:4px; margin-bottom:4px; display:inline-block;"><i class="fas fa-user"></i> 1:1 Direct Mirror</span><br>' : ''}
          Group: ${m.include_group_name ? 'Yes' : 'No'} | Sender: ${m.include_sender_name ? 'Yes' : 'No'}<br>
          Sync Self: <strong>${m.sync_self_messages ? 'Enabled' : 'Off'}</strong>
        </small>
      </td>
      <td style="text-align:right; vertical-align:middle; padding:12px 14px; white-space:nowrap;">
        <button class="btn btn-secondary btn-sm" style="margin-right:6px;" onclick="editTelegramMapping('${m.id}')" title="Edit mapping settings"><i class="fas fa-edit"></i> Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteTelegramMapping('${m.id}')" title="Delete mapping"><i class="fas fa-trash"></i></button>
      </td>
    </tr>
  `;
    })
    .join('');
}

async function toggleTelegramBridge(enabled) {
  try {
    updateTelegramBridgeDisabledState(enabled);
    await fetch(basePath + 'api/telegram/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    });
    showToast(enabled ? t('telegram.bridge_active') : t('telegram.mapping_deleted'), 'info');
    loadTelegramBridgeData();
  } catch (e) {
    showToast(t('telegram.bot_add_failed'), 'danger');
  }
}

function openAddTelegramBotModal() {
  const title = document.getElementById('tg-bot-modal-title');
  if (title)
    title.innerHTML =
      '<i class="fas fa-robot"></i> ' +
      (window.t ? window.t('telegram.add_bot_modal_title') : 'Add Telegram Bot');

  const idEl = document.getElementById('tg-bot-modal-id');
  if (idEl) idEl.value = '';
  const nameEl = document.getElementById('tg-bot-modal-name');
  if (nameEl) nameEl.value = '';
  const tokenEl = document.getElementById('tg-bot-modal-token');
  if (tokenEl) tokenEl.value = '';

  const modal = document.getElementById('tg-bot-modal');
  if (modal) modal.style.display = 'flex';
}

function editTelegramBot(botId) {
  const bot = cachedTelegramBots.find((b) => b.id === botId);
  if (!bot) return;

  const title = document.getElementById('tg-bot-modal-title');
  if (title)
    title.innerHTML =
      '<i class="fas fa-edit"></i> ' +
      (window.t ? window.t('telegram.edit_bot_modal_title') : 'Edit Telegram Bot');

  const idEl = document.getElementById('tg-bot-modal-id');
  if (idEl) idEl.value = bot.id;
  const nameEl = document.getElementById('tg-bot-modal-name');
  if (nameEl) nameEl.value = bot.name || '';
  const tokenEl = document.getElementById('tg-bot-modal-token');
  if (tokenEl) tokenEl.value = bot.token || '';

  const modal = document.getElementById('tg-bot-modal');
  if (modal) modal.style.display = 'flex';
}

function closeTelegramBotModal() {
  const modal = document.getElementById('tg-bot-modal');
  if (modal) modal.style.display = 'none';
}

async function saveTelegramBotModal() {
  const id = document.getElementById('tg-bot-modal-id')?.value || '';
  const name = document.getElementById('tg-bot-modal-name')?.value || '';
  const token = document.getElementById('tg-bot-modal-token')?.value || '';

  if (!token.trim()) {
    showToast(t('telegram.bot_add_failed'), 'warning');
    return;
  }

  try {
    const res = await fetch(basePath + 'api/telegram/bots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: id || undefined, name, token }),
    });
    const data = await res.json();
    if (!data.success) {
      showToast(data.error || t('telegram.bot_add_failed'), 'danger');
    } else {
      showToast(t('telegram.bot_added'), 'success');
      closeTelegramBotModal();
      loadTelegramBridgeData();
    }
  } catch (e) {
    showToast(t('telegram.bot_add_error', { error: e.message }), 'danger');
  }
}

async function deleteTelegramBot(botId) {
  const store = telegramStore || { bots: [], mappings: [] };
  const allBots = store.bots || [];
  const allMappings = store.mappings || [];
  const defaultBot = allBots[0];
  const isDefault = defaultBot && defaultBot.id === botId;

  // Count active mappings using this bot
  const boundMappings = allMappings.filter((m) => m.bot_id === botId || (!m.bot_id && isDefault));
  const count = boundMappings.length;
  const otherBots = allBots.filter((b) => b.id !== botId);

  let confirmMsg = t('telegram.delete_bot_confirm_msg');
  if (count > 0) {
    let choicesHtml;
    if (otherBots.length > 0) {
      const botOptionsHtml = otherBots
        .map(
          (b) =>
            `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name || b.username || b.id)}</option>`
        )
        .join('');

      choicesHtml = `
        <div style="margin-top: 12px; margin-bottom: 10px;">
          <label style="display: flex; align-items: flex-start; gap: 8px; cursor: pointer; font-weight: 500;">
            <input type="radio" name="del_bot_act" value="transfer" checked id="del_bot_act_transfer" style="margin-top: 3px;">
            <div>
              <span>${t('telegram.delete_bot_transfer_label')}</span>
              <select id="del_bot_target_bot" class="mod-input" style="margin-top: 6px; width: 100%;">
                ${botOptionsHtml}
              </select>
            </div>
          </label>
        </div>
        <div style="margin-bottom: 12px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: var(--danger-color, #ef4444);">
            <input type="radio" name="del_bot_act" value="delete_all" id="del_bot_act_delete">
            <span>${t('telegram.delete_bot_delete_all_label', { count })}</span>
          </label>
        </div>
      `;
    } else {
      choicesHtml = `
        <div style="margin-top: 12px; margin-bottom: 12px; color: var(--danger-color, #ef4444); font-size: 0.9em;">
          <b>${t('telegram.delete_bot_no_other_bots_warn', { count })}</b>
        </div>
      `;
    }

    confirmMsg = `
      <div style="margin-bottom: 10px; color: var(--danger-color, #ef4444); font-weight: 600;">
        ⚠️ ${t('telegram.delete_bot_bridges_warning', { count })}
      </div>
      <p style="margin-bottom: 6px;">${t('telegram.delete_bot_choice_prompt')}</p>
      ${choicesHtml}
    `;
  }

  const confirmed = await showConfirm(
    t('telegram.delete_bot_confirm_title'),
    confirmMsg,
    t('common.delete'),
    t('common.cancel'),
    'danger'
  );
  if (!confirmed) return;

  let transferToBotId = '';
  if (count > 0 && otherBots.length > 0) {
    const transferRadio = document.getElementById('del_bot_act_transfer');
    if (transferRadio && transferRadio.checked) {
      const selectEl = document.getElementById('del_bot_target_bot');
      if (selectEl) {
        transferToBotId = selectEl.value;
      }
    }
  }

  try {
    const query = transferToBotId
      ? `?transfer_to_bot_id=${encodeURIComponent(transferToBotId)}`
      : '';
    await fetch(`api/telegram/bots/${botId}${query}`, { method: 'DELETE' });
    showToast(t('telegram.bot_deleted'), 'warning');
    loadTelegramBridgeData();
  } catch (e) {
    showToast(t('telegram.bot_delete_failed'), 'danger');
  }
}

async function toggleTelegramMapping(id) {
  await fetch(`api/telegram/mappings/${id}/toggle`, { method: 'POST' });
  showToast(t('telegram.mapping_added'), 'info');
  loadTelegramBridgeData();
}

async function deleteTelegramMapping(id) {
  const confirmed = await showConfirm(
    t('telegram.delete_mapping_confirm_title'),
    t('telegram.delete_mapping_confirm_msg'),
    t('common.delete'),
    t('common.cancel'),
    'danger'
  );
  if (!confirmed) return;
  await fetch(`api/telegram/mappings/${id}`, { method: 'DELETE' });
  showToast(t('telegram.mapping_deleted'), 'warning');
  loadTelegramBridgeData();
}
