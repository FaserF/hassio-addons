// Telegram Bridge Modal Dropdowns & Selection Handlers

async function populateTelegramModalDropdowns(selectedBotId = '') {
  const botSelect = document.getElementById('tg-modal-bot-select');
  const waSelect = document.getElementById('tg-modal-wa-select');
  const tgSelect = document.getElementById('tg-modal-tg-select');
  const waJidInp = document.getElementById('tg-modal-wa-jid');
  const tgChatIdInp = document.getElementById('tg-modal-tg-chat-id');

  // Preserve existing selections before updating innerHTML
  const prevWaSelectVal = waSelect?.value || '';
  const prevWaJidVal = waJidInp?.value || '';
  const prevTgSelectVal = tgSelect?.value || '';
  const prevTgChatIdVal = tgChatIdInp?.value || '';

  // 0. Populate Bot Select
  if (botSelect) {
    let botOpts = '';
    if (cachedTelegramBots.length === 0) {
      botOpts = `<option value="">${window.t('telegram.no_bots_configured')}</option>`;
    } else {
      cachedTelegramBots.forEach((b) => {
        botOpts += `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name || '@' + b.username)} (@${escapeHtml(b.username)})</option>`;
      });
    }
    botSelect.innerHTML = botOpts;
    if (selectedBotId && Array.from(botSelect.options).some((o) => o.value === selectedBotId)) {
      botSelect.value = selectedBotId;
    }
  }

  const activeBotId = botSelect?.value || selectedBotId || '';

  // 1. Populate WhatsApp Chats Dropdown
  if (waSelect) {
    const rawWaT = window.t ? window.t('telegram.modal.select_wa_chat') : null;
    const selectPlaceholder =
      rawWaT && rawWaT !== 'telegram.modal.select_wa_chat' && rawWaT !== 'telegram.select_wa_chat'
        ? rawWaT
        : window.t
          ? window.t('telegram.select_wa_chat')
          : 'Select WhatsApp Chat / Group';
    let waOpts = `<option value="">-- ${selectPlaceholder} --</option>`;
    try {
      const res = await fetch(basePath + 'api/chats?session_id=' + (window.currentSession || ''));
      if (res.ok) {
        const chats = await res.json();
        if (Array.isArray(chats)) {
          chats.forEach((c) => {
            const jid = c.jid || c.id;
            if (jid) {
              let name = c.name || c.formattedTitle || jid;
              if (name === '__ME_SELF_BOT__') {
                name = window.t('chats.me_self') || 'Me / Self (Bot Account)';
              } else if (typeof name === 'string' && name.startsWith('__GROUP_FALLBACK__:')) {
                name = `${window.t('common.group') || 'Group'} (${name.split(':')[1]})`;
              }
              const typeLabel = jid.endsWith('@g.us') ? 'Group' : 'Direct';
              waOpts += `<option value="${escapeHtml(jid)}">${escapeHtml(name)} (${typeLabel})</option>`;
            }
          });
        }
      }
    } catch (e) {
      console.warn('Failed to fetch WhatsApp chats for modal', e);
    }
    waOpts += '<option value="__custom__">✏️ Custom JID (Manual Entry)</option>';
    waSelect.innerHTML = waOpts;

    // Restore preserved WhatsApp selection
    const targetWaJid =
      prevWaSelectVal && prevWaSelectVal !== '__custom__' ? prevWaSelectVal : prevWaJidVal;
    if (targetWaJid && Array.from(waSelect.options).some((o) => o.value === targetWaJid)) {
      waSelect.value = targetWaJid;
      if (waJidInp) {
        waJidInp.style.display = 'none';
        waJidInp.value = targetWaJid;
      }
    } else if (prevWaSelectVal === '__custom__' || targetWaJid) {
      waSelect.value = '__custom__';
      if (waJidInp) {
        waJidInp.style.display = 'block';
        waJidInp.value = targetWaJid;
      }
    }
  }

  // 2. Populate Telegram Cached Chats Dropdown (filtered by activeBotId if set)
  if (tgSelect) {
    const rawTgT = window.t ? window.t('telegram.modal.select_tg_chat') : null;
    const selectTgPlaceholder =
      rawTgT && rawTgT !== 'telegram.modal.select_tg_chat' && rawTgT !== 'telegram.select_tg_chat'
        ? rawTgT
        : window.t
          ? window.t('telegram.select_tg_chat')
          : 'Select Telegram Chat / Group';
    let tgOpts = `<option value="">-- ${selectTgPlaceholder} --</option>`;
    try {
      const url = activeBotId
        ? `api/telegram/chats?bot_id=${encodeURIComponent(activeBotId)}`
        : 'api/telegram/chats';
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const tgChats = json.data || [];
        if (Array.isArray(tgChats)) {
          tgChats.forEach((tc) => {
            const title = tc.title || tc.username || tc.id;
            tgOpts += `<option value="${escapeHtml(tc.id)}">${escapeHtml(title)} (${tc.type || 'chat'})</option>`;
          });
        }
      }
    } catch (e) {
      console.warn('Failed to fetch Telegram chats for modal', e);
    }
    tgOpts += '<option value="__custom__">✏️ Custom Chat ID (Manual Entry)</option>';
    tgSelect.innerHTML = tgOpts;

    // Restore preserved Telegram selection
    const targetTgId = String(
      prevTgSelectVal && prevTgSelectVal !== '__custom__' ? prevTgSelectVal : prevTgChatIdVal
    );
    if (targetTgId && Array.from(tgSelect.options).some((o) => String(o.value) === targetTgId)) {
      tgSelect.value = targetTgId;
      if (tgChatIdInp) {
        tgChatIdInp.style.display = 'none';
        tgChatIdInp.value = targetTgId;
      }
    } else if (prevTgSelectVal === '__custom__' || targetTgId) {
      tgSelect.value = '__custom__';
      if (tgChatIdInp) {
        tgChatIdInp.style.display = 'block';
        tgChatIdInp.value = targetTgId;
      }
    }
  }
}

function onTgBotSelectChange(botId) {
  populateTelegramModalDropdowns(botId);
}

function onTgWaSelectChange(val) {
  const customInp = document.getElementById('tg-modal-wa-jid');
  if (!customInp) return;
  if (val === '__custom__') {
    customInp.style.display = 'block';
    customInp.value = '';
    customInp.focus();
  } else {
    customInp.style.display = 'none';
    customInp.value = val;
  }
}

function onTgTgSelectChange(val) {
  const customInp = document.getElementById('tg-modal-tg-chat-id');
  if (!customInp) return;
  if (val === '__custom__') {
    customInp.style.display = 'block';
    customInp.value = '';
    customInp.focus();
  } else {
    customInp.style.display = 'none';
    customInp.value = val;
  }
}
