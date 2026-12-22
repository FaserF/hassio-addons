// Telegram Bridge Mapping Modal, Save Logic & Core Exports

let tgMappingInitialState = null;

function getTgMappingCurrentState() {
  return {
    bot_id: document.getElementById('tg-modal-bot-select')?.value || '',
    mapping_name: document.getElementById('tg-modal-mapping-name')?.value || '',
    wa_select: document.getElementById('tg-modal-wa-select')?.value || '',
    wa_jid: document.getElementById('tg-modal-wa-jid')?.value || '',
    tg_select: document.getElementById('tg-modal-tg-select')?.value || '',
    tg_chat_id: document.getElementById('tg-modal-tg-chat-id')?.value || '',
    tg_thread_id: document.getElementById('tg-modal-tg-thread-id')?.value || '',
    sync_mode: document.getElementById('tg-modal-sync-mode')?.value || 'bidirectional',
    ignore_prefixes: document.getElementById('tg-modal-ignore-prefixes')?.value || '',
    inc_group: document.getElementById('tg-modal-inc-group')?.checked || false,
    inc_sender: document.getElementById('tg-modal-inc-sender')?.checked || false,
    sync_self: document.getElementById('tg-modal-sync-self')?.checked || false,
    convert_formatting: document.getElementById('tg-modal-convert-formatting')?.checked || false,
    anonymize_phone: document.getElementById('tg-modal-anonymize-phone')?.checked || false,
    sync_reactions: document.getElementById('tg-modal-sync-reactions')?.checked || false,
    direct_mirror: document.getElementById('tg-modal-direct-mirror')?.checked || false,
    sync_edits: document.getElementById('tg-modal-sync-edits')?.checked || false,
    sync_deletions: document.getElementById('tg-modal-sync-deletions')?.checked || false,
    poll_sync_mode: document.getElementById('tg-modal-poll-sync-mode')?.value || 'native_sync',
    poll_diagram_text: document.getElementById('tg-modal-poll-diagram-text')?.checked || false,
    poll_update_msg: document.getElementById('tg-modal-poll-update-msg')?.checked || false,
    poll_delete_old: document.getElementById('tg-modal-poll-delete-old')?.checked || false,
    sync_system_events: document.getElementById('tg-modal-sync-system-events')?.checked || false,
    sync_pins: document.getElementById('tg-modal-sync-pins')?.checked || false,
    translate_tg_to_wa: document.getElementById('tg-modal-translate-tg-to-wa')?.checked || false,
    translate_tg_to_wa_lang: document.getElementById('tg-modal-trans-tg-wa-lang')?.value || 'en',
    translate_wa_to_tg: document.getElementById('tg-modal-translate-wa-to-tg')?.checked || false,
    translate_wa_to_tg_lang: document.getElementById('tg-modal-trans-wa-tg-lang')?.value || 'en',
  };
}

function hasTgMappingUnsavedChanges() {
  if (!tgMappingInitialState) return false;
  return JSON.stringify(tgMappingInitialState) !== JSON.stringify(getTgMappingCurrentState());
}

function openAddTelegramMappingModal() {
  if (window.updateUrlState) window.updateUrlState('telegram', { action: 'add' });
  const title = document.getElementById('tg-modal-title');
  if (title)
    title.innerHTML =
      '<i class="fas fa-link"></i> ' +
      (window.t ? window.t('telegram.add_mapping_modal_title') : 'Add Telegram Chat Mapping');
  const idEl = document.getElementById('tg-modal-id');
  if (idEl) idEl.value = '';

  const nameEl = document.getElementById('tg-modal-mapping-name');
  if (nameEl) nameEl.value = '';

  const threadEl = document.getElementById('tg-modal-tg-thread-id');
  if (threadEl) threadEl.value = '';

  const prefixesEl = document.getElementById('tg-modal-ignore-prefixes');
  if (prefixesEl) prefixesEl.value = '';

  const directMirrorEl = document.getElementById('tg-modal-direct-mirror');
  if (directMirrorEl) directMirrorEl.checked = false;
  const syncEditsEl = document.getElementById('tg-modal-sync-edits');
  if (syncEditsEl) syncEditsEl.checked = true;
  const syncDeletionsEl = document.getElementById('tg-modal-sync-deletions');
  if (syncDeletionsEl) syncDeletionsEl.checked = true;

  const pollModeEl = document.getElementById('tg-modal-poll-sync-mode');
  if (pollModeEl) pollModeEl.value = 'native_sync';
  const pollDiagramEl = document.getElementById('tg-modal-poll-diagram-text');
  if (pollDiagramEl) pollDiagramEl.checked = true;
  const pollUpdateEl = document.getElementById('tg-modal-poll-update-msg');
  if (pollUpdateEl) pollUpdateEl.checked = true;
  const pollDeleteEl = document.getElementById('tg-modal-poll-delete-old');
  if (pollDeleteEl) pollDeleteEl.checked = true;

  const sysEvEl = document.getElementById('tg-modal-sync-system-events');
  if (sysEvEl) sysEvEl.checked = true;
  const pinsEl = document.getElementById('tg-modal-sync-pins');
  if (pinsEl) pinsEl.checked = true;
  const transTgWaEl = document.getElementById('tg-modal-translate-tg-to-wa');
  if (transTgWaEl) transTgWaEl.checked = false;
  const transWaTgEl = document.getElementById('tg-modal-translate-wa-to-tg');
  if (transWaTgEl) transWaTgEl.checked = false;

  const modal = document.getElementById('tg-mapping-modal');
  if (modal) modal.style.display = 'flex';
  populateTelegramModalDropdowns();
  setTimeout(() => {
    tgMappingInitialState = getTgMappingCurrentState();
  }, 100);
}

async function editTelegramMapping(id) {
  if (window.updateUrlState) window.updateUrlState('telegram', { mapping: id });
  try {
    const res = await fetch(basePath + 'api/telegram/config');
    const json = await res.json();
    if (!json.success || !json.data) return;

    const mapping = (json.data.mappings || []).find((m) => m.id === id);
    if (!mapping) return;

    const title = document.getElementById('tg-modal-title');
    if (title)
      title.innerHTML =
        '<i class="fas fa-edit"></i> ' +
        (window.t ? window.t('telegram.edit_mapping_modal_title') : 'Edit Telegram Chat Mapping');

    const idEl = document.getElementById('tg-modal-id');
    if (idEl) idEl.value = mapping.id;

    const nameEl = document.getElementById('tg-modal-mapping-name');
    if (nameEl) nameEl.value = mapping.name || '';

    const waJidEl = document.getElementById('tg-modal-wa-jid');
    if (waJidEl) waJidEl.value = mapping.wa_jid || '';

    const tgChatIdEl = document.getElementById('tg-modal-tg-chat-id');
    if (tgChatIdEl) tgChatIdEl.value = mapping.tg_chat_id || '';

    const threadEl = document.getElementById('tg-modal-tg-thread-id');
    if (threadEl) threadEl.value = mapping.tg_thread_id || '';

    const syncModeEl = document.getElementById('tg-modal-sync-mode');
    if (syncModeEl) syncModeEl.value = mapping.sync_mode || 'bidirectional';

    const prefixesEl = document.getElementById('tg-modal-ignore-prefixes');
    if (prefixesEl) prefixesEl.value = mapping.ignore_command_prefixes || '';

    const incGroupEl = document.getElementById('tg-modal-inc-group');
    if (incGroupEl) incGroupEl.checked = Boolean(mapping.include_group_name);

    const incSenderEl = document.getElementById('tg-modal-inc-sender');
    if (incSenderEl) incSenderEl.checked = mapping.include_sender_name !== false;

    const syncSelfEl = document.getElementById('tg-modal-sync-self');
    if (syncSelfEl) syncSelfEl.checked = Boolean(mapping.sync_self_messages);

    const convertFormatEl = document.getElementById('tg-modal-convert-formatting');
    if (convertFormatEl) convertFormatEl.checked = mapping.convert_formatting !== false;

    const anonymizePhoneEl = document.getElementById('tg-modal-anonymize-phone');
    if (anonymizePhoneEl) anonymizePhoneEl.checked = Boolean(mapping.anonymize_phone_numbers);

    const syncReactionsEl = document.getElementById('tg-modal-sync-reactions');
    if (syncReactionsEl) syncReactionsEl.checked = mapping.sync_reactions !== false;

    const directMirrorEl = document.getElementById('tg-modal-direct-mirror');
    if (directMirrorEl) directMirrorEl.checked = Boolean(mapping.is_direct_chat_mirror);

    const syncEditsEl = document.getElementById('tg-modal-sync-edits');
    if (syncEditsEl) syncEditsEl.checked = mapping.sync_edits !== false;

    const syncDeletionsEl = document.getElementById('tg-modal-sync-deletions');
    if (syncDeletionsEl) syncDeletionsEl.checked = mapping.sync_deletions !== false;

    const pollModeEl = document.getElementById('tg-modal-poll-sync-mode');
    if (pollModeEl) pollModeEl.value = mapping.poll_sync_mode || 'native_sync';

    const pollDiagramEl = document.getElementById('tg-modal-poll-diagram-text');
    if (pollDiagramEl) pollDiagramEl.checked = mapping.poll_send_text_diagram !== false;

    const pollUpdateEl = document.getElementById('tg-modal-poll-update-msg');
    if (pollUpdateEl) pollUpdateEl.checked = mapping.poll_send_update_message !== false;

    const pollDeleteEl = document.getElementById('tg-modal-poll-delete-old');
    if (pollDeleteEl) pollDeleteEl.checked = mapping.poll_delete_old_message !== false;

    const sysEvEl = document.getElementById('tg-modal-sync-system-events');
    if (sysEvEl) sysEvEl.checked = mapping.sync_system_events !== false;

    const pinsEl = document.getElementById('tg-modal-sync-pins');
    if (pinsEl) pinsEl.checked = mapping.sync_pins !== false;

    const transTgWaEl = document.getElementById('tg-modal-translate-tg-to-wa');
    if (transTgWaEl) transTgWaEl.checked = Boolean(mapping.translate_tg_to_wa);

    const transTgWaLangEl = document.getElementById('tg-modal-trans-tg-wa-lang');
    if (transTgWaLangEl) transTgWaLangEl.value = mapping.translate_tg_to_wa_lang || 'en';

    const transWaTgEl = document.getElementById('tg-modal-translate-wa-to-tg');
    if (transWaTgEl) transWaTgEl.checked = Boolean(mapping.translate_wa_to_tg);

    const transWaTgLangEl = document.getElementById('tg-modal-trans-wa-tg-lang');
    if (transWaTgLangEl) transWaTgLangEl.value = mapping.translate_wa_to_tg_lang || 'en';

    const modal = document.getElementById('tg-mapping-modal');
    if (modal) modal.style.display = 'flex';

    await populateTelegramModalDropdowns(mapping.bot_id);

    const waSelect = document.getElementById('tg-modal-wa-select');
    if (waSelect) {
      if (Array.from(waSelect.options).some((o) => o.value === mapping.wa_jid)) {
        waSelect.value = mapping.wa_jid;
        onTgWaSelectChange(mapping.wa_jid);
      } else {
        waSelect.value = '__custom__';
        onTgWaSelectChange('__custom__');
        if (waJidEl) waJidEl.value = mapping.wa_jid;
      }
    }

    const tgSelect = document.getElementById('tg-modal-tg-select');
    if (tgSelect) {
      if (Array.from(tgSelect.options).some((o) => o.value === mapping.tg_chat_id)) {
        tgSelect.value = mapping.tg_chat_id;
        onTgTgSelectChange(mapping.tg_chat_id);
      } else {
        tgSelect.value = '__custom__';
        onTgTgSelectChange('__custom__');
        if (tgChatIdEl) tgChatIdEl.value = mapping.tg_chat_id;
      }
    }

    tgMappingInitialState = getTgMappingCurrentState();
  } catch (e) {
    showToast(t('telegram.mapping_add_error', { error: e.message }), 'danger');
  }
}

async function closeTelegramMappingModal(force = false) {
  if (!force && hasTgMappingUnsavedChanges()) {
    const confirmClose = await showConfirm(
      t('telegram.unsaved_changes_title'),
      t('telegram.unsaved_changes_msg'),
      t('common.delete'),
      t('common.cancel'),
      'danger'
    );
    if (!confirmClose) {
      return;
    }
  }
  const modal = document.getElementById('tg-mapping-modal');
  if (modal) modal.style.display = 'none';
  tgMappingInitialState = null;
  if (window.updateUrlState) window.updateUrlState('telegram', {});
}

async function saveTelegramMappingModal() {
  const id = document.getElementById('tg-modal-id')?.value || '';
  const bot_id = document.getElementById('tg-modal-bot-select')?.value || '';
  const mapping_name = document.getElementById('tg-modal-mapping-name')?.value || '';

  const waSelect = document.getElementById('tg-modal-wa-select');
  let wa_jid = waSelect?.value || '';
  let wa_name = '';
  if (waSelect && waSelect.selectedIndex >= 0 && wa_jid !== '__custom__') {
    const optText = waSelect.options[waSelect.selectedIndex].text;
    wa_name = optText.replace(/\s*\((Group|Direct)\)$/, '').trim();
  }
  if (wa_jid === '__custom__' || !wa_jid) {
    wa_jid = document.getElementById('tg-modal-wa-jid')?.value || '';
  }

  const tgSelect = document.getElementById('tg-modal-tg-select');
  let tg_chat_id = tgSelect?.value || '';
  let tg_chat_title = '';
  if (tgSelect && tgSelect.selectedIndex >= 0 && tg_chat_id !== '__custom__') {
    const optText = tgSelect.options[tgSelect.selectedIndex].text;
    tg_chat_title = optText.replace(/\s*\([^)]+\)$/, '').trim();
  }
  if (tg_chat_id === '__custom__' || !tg_chat_id) {
    tg_chat_id = document.getElementById('tg-modal-tg-chat-id')?.value || '';
  }

  const tg_thread_id = document.getElementById('tg-modal-tg-thread-id')?.value || '';
  const sync_mode = document.getElementById('tg-modal-sync-mode')?.value || 'bidirectional';
  const ignore_command_prefixes = document.getElementById('tg-modal-ignore-prefixes')?.value || '';

  const include_group_name = document.getElementById('tg-modal-inc-group')?.checked || false;
  const include_sender_name = document.getElementById('tg-modal-inc-sender')?.checked || false;
  const sync_self_messages = document.getElementById('tg-modal-sync-self')?.checked || false;
  const convert_formatting =
    document.getElementById('tg-modal-convert-formatting')?.checked || false;
  const anonymize_phone_numbers =
    document.getElementById('tg-modal-anonymize-phone')?.checked || false;
  const sync_reactions = document.getElementById('tg-modal-sync-reactions')?.checked || false;
  const is_direct_chat_mirror = document.getElementById('tg-modal-direct-mirror')?.checked || false;
  const sync_edits = document.getElementById('tg-modal-sync-edits')?.checked || false;
  const sync_deletions = document.getElementById('tg-modal-sync-deletions')?.checked || false;
  const poll_sync_mode = document.getElementById('tg-modal-poll-sync-mode')?.value || 'native_sync';
  const poll_send_text_diagram =
    document.getElementById('tg-modal-poll-diagram-text')?.checked || false;
  const poll_send_update_message =
    document.getElementById('tg-modal-poll-update-msg')?.checked || false;
  const poll_delete_old_message =
    document.getElementById('tg-modal-poll-delete-old')?.checked || false;
  const sync_system_events =
    document.getElementById('tg-modal-sync-system-events')?.checked || false;
  const sync_pins = document.getElementById('tg-modal-sync-pins')?.checked || false;
  const translate_tg_to_wa =
    document.getElementById('tg-modal-translate-tg-to-wa')?.checked || false;
  const translate_tg_to_wa_lang =
    document.getElementById('tg-modal-trans-tg-wa-lang')?.value || 'en';
  const translate_wa_to_tg =
    document.getElementById('tg-modal-translate-wa-to-tg')?.checked || false;
  const translate_wa_to_tg_lang =
    document.getElementById('tg-modal-trans-wa-tg-lang')?.value || 'en';

  if (!wa_jid || !tg_chat_id) {
    if (!wa_jid && !tg_chat_id) {
      showToast(
        window.t
          ? window.t('telegram.select_both_chats_required')
          : 'Please select both a WhatsApp chat and a Telegram chat.',
        'warning'
      );
    } else if (!wa_jid) {
      showToast(
        window.t
          ? window.t('telegram.select_wa_chat_required')
          : 'Please select a WhatsApp chat / group.',
        'warning'
      );
    } else {
      showToast(
        window.t
          ? window.t('telegram.select_tg_chat_required')
          : 'Please select a Telegram chat / group.',
        'warning'
      );
    }
    return;
  }

  try {
    const res = await fetch(basePath + 'api/telegram/mappings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: id || undefined,
        bot_id,
        mapping_name,
        wa_jid,
        wa_name: wa_name || undefined,
        tg_chat_id,
        tg_chat_title: tg_chat_title || undefined,
        tg_thread_id,
        sync_mode,
        ignore_command_prefixes,
        include_group_name,
        include_sender_name,
        sync_self_messages,
        convert_formatting,
        anonymize_phone_numbers,
        sync_reactions,
        is_direct_chat_mirror,
        sync_edits,
        sync_deletions,
        poll_sync_mode,
        poll_send_text_diagram,
        poll_send_update_message,
        poll_delete_old_message,
        sync_system_events,
        sync_pins,
        translate_tg_to_wa,
        translate_tg_to_wa_lang,
        translate_wa_to_tg,
        translate_wa_to_tg_lang,
      }),
    });
    const data = await res.json();
    if (!data.success) {
      showToast(data.error || t('telegram.mapping_add_failed'), 'danger');
    } else {
      showToast(t('telegram.mapping_added'), 'success');
      closeTelegramMappingModal(true);
      loadTelegramBridgeData();
    }
  } catch (e) {
    showToast(t('telegram.mapping_add_error', { error: e.message }), 'danger');
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

window.loadTelegramBridgeData = loadTelegramBridgeData;
window.toggleTelegramBridge = toggleTelegramBridge;
window.openAddTelegramBotModal = openAddTelegramBotModal;
window.editTelegramBot = editTelegramBot;
window.closeTelegramBotModal = closeTelegramBotModal;
window.saveTelegramBotModal = saveTelegramBotModal;
window.deleteTelegramBot = deleteTelegramBot;
window.toggleTelegramMapping = toggleTelegramMapping;
window.deleteTelegramMapping = deleteTelegramMapping;
window.openAddTelegramMappingModal = openAddTelegramMappingModal;
window.editTelegramMapping = editTelegramMapping;
window.closeTelegramMappingModal = closeTelegramMappingModal;
window.saveTelegramMappingModal = saveTelegramMappingModal;
window.onTgBotSelectChange = onTgBotSelectChange;
window.onTgWaSelectChange = onTgWaSelectChange;
window.onTgTgSelectChange = onTgTgSelectChange;
