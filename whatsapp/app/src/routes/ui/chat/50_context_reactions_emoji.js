function showContextMenu(e, msgId) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  closeAllOverlays();
  ctxTargetMsg = document.querySelector(`[data-msg-id="${msgId}"]`);
  reactionTargetMsgId = msgId;
  const menu = document.getElementById('msg-context-menu');

  // Capture click coordinates immediately before any async frames
  const clickX = e.clientX;
  const clickY = e.clientY;

  // Phase 1: make menu visible but invisible so the browser paints & computes its size
  menu.style.visibility = 'hidden';
  menu.style.left = '0px';
  menu.style.top = '0px';
  menu.style.display = 'block';

  // Phase 2: after browser has computed layout, read real dimensions and clamp to viewport
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const rect = menu.getBoundingClientRect();
      const menuWidth = rect.width || 220;
      const menuHeight = rect.height || 280;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 8;

      let left = clickX;
      let top = clickY;

      // Clamp right edge
      if (left + menuWidth > vw - margin) {
        left = Math.max(margin, vw - menuWidth - margin);
      }
      // Clamp left edge
      if (left < margin) left = margin;

      // Clamp bottom edge
      if (top + menuHeight > vh - margin) {
        top = Math.max(margin, vh - menuHeight - margin);
      }
      // Clamp top edge
      if (top < margin) top = margin;

      menu.style.left = left + 'px';
      menu.style.top = top + 'px';
      menu.style.visibility = 'visible';
    });
  });
}

function ctxReply() {
  closeAllOverlays();
  if (!ctxTargetMsg) return;
  const text = ctxTargetMsg.dataset.msgText || '';
  const sender = ctxTargetMsg.dataset.sender || '';
  const id = ctxTargetMsg.dataset.msgId || '';
  startReply(id, sender, text);
}

function ctxCopy() {
  closeAllOverlays();
  if (!ctxTargetMsg) return;
  navigator.clipboard.writeText(ctxTargetMsg.dataset.msgText || '').catch(() => {});
  showToast(t('chats.copied'), 'success');
}

function ctxForward() {
  closeAllOverlays();
  showToast(t('chats.forward_coming_soon'), 'info');
}

function ctxReact(e) {
  if (e) e.stopPropagation();
  closeAllOverlays();
  if (!ctxTargetMsg) return;
  const msgId = ctxTargetMsg.dataset.msgId;
  if (!msgId) return;

  reactionTargetMsgId = msgId;
  const rect = ctxTargetMsg.getBoundingClientRect();
  const picker = document.getElementById('reaction-picker');

  picker.style.visibility = 'hidden';
  picker.style.left = '0px';
  picker.style.top = '0px';
  picker.style.display = 'flex';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const pickerWidth = picker.offsetWidth || 240;
      const pickerHeight = picker.offsetHeight || 50;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 10;

      let left = rect.left + 20;
      if (left + pickerWidth > vw - margin) {
        left = Math.max(margin, vw - pickerWidth - margin);
      }
      if (left < margin) left = margin;

      let top = rect.top - 45;
      if (top < margin) top = Math.min(vh - pickerHeight - margin, rect.bottom + 10);

      picker.style.left = left + 'px';
      picker.style.top = top + 'px';
      picker.style.visibility = 'visible';
    });
  });
}

function ctxDelete() {
  closeAllOverlays();
  showToast(t('chats.deleted_for_you'), 'info');
}

function startReply(msgId, senderName, text) {
  replyToMsg = { id: msgId, senderName, text };
  document.getElementById('reply-sender-name').textContent = senderName || 'Message';
  document.getElementById('reply-preview-text').textContent = text || '';
  const bar = document.getElementById('reply-preview-bar');
  bar.style.display = 'block';
  document.getElementById('chat-message-input').focus();
}

function cancelReply() {
  replyToMsg = null;
  const bar = document.getElementById('reply-preview-bar');
  if (bar) bar.style.display = 'none';
}

function showReactionPicker(e, msgId) {
  if (e) e.stopPropagation();
  closeAllOverlays();
  reactionTargetMsgId = msgId;
  const picker = document.getElementById('reaction-picker');
  picker.style.display = 'flex';

  const pickerWidth = picker.offsetWidth || 240;
  let left = e.clientX ? e.clientX - 100 : window.innerWidth / 2;
  if (left + pickerWidth > window.innerWidth - 10) {
    left = Math.max(10, window.innerWidth - pickerWidth - 15);
  }
  if (left < 10) left = 10;

  let top = e.clientY ? e.clientY - 60 : window.innerHeight / 2;
  if (top < 10) top = (e.clientY || 100) + 20;

  picker.style.left = left + 'px';
  picker.style.top = top + 'px';
}

function showReactionBtn() {}

async function sendReaction(emoji) {
  closeAllOverlays();
  if (!reactionTargetMsgId) return;
  try {
    const targetMsg = document.querySelector(`[data-msg-id="${reactionTargetMsgId}"]`);
    const existingReaction = targetMsg?.dataset?.myReaction || '';

    // Toggle off if clicking the same emoji again
    const finalEmoji = existingReaction && existingReaction === emoji ? '' : emoji;

    const resp = await fetch(basePath + 'send_reaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
      body: JSON.stringify({
        number: activeChatJid,
        messageId: reactionTargetMsgId,
        reaction: finalEmoji,
        session_id: currentSession,
      }),
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      showToast(t('chats.reaction_failed', { error: err.detail || resp.status }), 'danger');
      return;
    }
    showToast(finalEmoji ? t('chats.reaction_sent') : t('chats.reaction_removed'), 'success');
    delete lastLoadedMessagesCache[activeChatJid];
    setTimeout(() => loadChatMessages(activeChatJid), 300);
  } catch {
    showToast(t('chats.reaction_update_failed'), 'danger');
  }
}

const EMOJI_LIST = [
  '😀',
  '😂',
  '😍',
  '🥰',
  '😎',
  '😭',
  '😅',
  '🤔',
  '😊',
  '😇',
  '🙃',
  '😉',
  '😋',
  '🤗',
  '😏',
  '😢',
  '😤',
  '😡',
  '🤯',
  '🥳',
  '😴',
  '🤑',
  '😈',
  '👻',
  '🎉',
  '🔥',
  '❤️',
  '💯',
  '👍',
  '👎',
  '🙏',
  '💪',
  '✌️',
  '👏',
  '🤝',
  '🫶',
  '💀',
  '💩',
  '🎊',
  '⭐',
  '💫',
  '🚀',
  '🎯',
  '🏆',
  '💎',
  '🌈',
  '🌙',
  '☀️',
  '🍕',
  '🍔',
  '☕',
  '🎵',
  '🎶',
  '📱',
  '💻',
  '🔑',
  '🏠',
  '🌍',
  '🐶',
  '🐱',
  '🦁',
  '🐻',
];
let emojiPickerBuilt = false;

function toggleEmojiPicker(e) {
  e.stopPropagation();
  const picker = document.getElementById('emoji-picker');
  if (picker.style.display === 'grid') {
    picker.style.display = 'none';
    return;
  }
  if (!emojiPickerBuilt) {
    picker.innerHTML = EMOJI_LIST.map(
      (em) => `<span onclick="insertEmoji('${em}')" title="${em}">${em}</span>`
    ).join('');
    emojiPickerBuilt = true;
  }
  picker.style.display = 'grid';
}

function insertEmoji(em) {
  const inp = document.getElementById('chat-message-input');
  const pos = inp.selectionStart;
  inp.value = inp.value.slice(0, pos) + em + inp.value.slice(pos);
  inp.focus();
  inp.setSelectionRange(pos + em.length, pos + em.length);
}

async function sendFileMessage(input) {
  if (!input.files || !input.files[0] || !activeChatJid) return;
  const file = input.files[0];
  input.value = '';
  const mime = file.type;
  showToast(t('chats.uploading'), 'info');

  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = reader.result;
    let endpoint = 'send_document';
    if (mime.startsWith('image/')) endpoint = 'send_image';
    else if (mime.startsWith('video/')) endpoint = 'send_video';
    else if (mime.startsWith('audio/')) endpoint = 'send_audio';
    try {
      const resp = await fetch(basePath + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
        body: JSON.stringify({
          number: activeChatJid,
          url: dataUrl,
          caption: file.name,
          fileName: file.name,
          mimetype: mime,
          session_id: currentSession,
        }),
      });
      if (resp.ok) {
        showToast(t('chats.file_sent'), 'success');
        setTimeout(() => loadChatMessages(activeChatJid), 800);
      } else {
        showToast(t('chats.file_send_failed'), 'danger');
      }
    } catch {
      showToast(t('chats.file_send_failed'), 'danger');
    }
  };
  reader.readAsDataURL(file);
}
