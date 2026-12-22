// Chat client UI logic

let lastLoadedMessagesCache = {};
let lastChatsCache = '';
let reactionTargetMsgId = null;
let chatModConfigCache = null;
let chatTgConfigCache = null;

function switchNewChatTab(mode) {
  const directForm = document.getElementById('new-direct-chat-form');
  const groupForm = document.getElementById('new-group-chat-form');
  const directBtn = document.getElementById('tab-btn-direct-chat');
  const groupBtn = document.getElementById('tab-btn-group-chat');

  if (mode === 'group') {
    if (directForm) directForm.style.display = 'none';
    if (groupForm) groupForm.style.display = 'block';
    if (directBtn) {
      directBtn.classList.remove('btn-primary');
      directBtn.classList.add('btn-secondary');
    }
    if (groupBtn) {
      groupBtn.classList.remove('btn-secondary');
      groupBtn.classList.add('btn-primary');
    }
    const subjInp = document.getElementById('new-group-subject');
    if (subjInp) setTimeout(() => subjInp.focus(), 50);
  } else {
    if (directForm) directForm.style.display = 'block';
    if (groupForm) groupForm.style.display = 'none';
    if (directBtn) {
      directBtn.classList.remove('btn-secondary');
      directBtn.classList.add('btn-primary');
    }
    if (groupBtn) {
      groupBtn.classList.remove('btn-primary');
      groupBtn.classList.add('btn-secondary');
    }
    const inp = document.getElementById('new-chat-number');
    if (inp) setTimeout(() => inp.focus(), 50);
  }
}

async function createNewGroupSubmit(event) {
  if (event) event.preventDefault();
  const subjectEl = document.getElementById('new-group-subject');
  const partEl = document.getElementById('new-group-participants');
  const subject = subjectEl ? subjectEl.value.trim() : '';
  const rawParts = partEl ? partEl.value.trim() : '';

  if (!subject) {
    showToast(t('chats.group_subject_warning'), 'warning');
    return;
  }
  if (!rawParts) {
    showToast(t('chats.group_participant_warning'), 'warning');
    return;
  }

  const participants = rawParts
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (participants.length === 0) {
    showToast(t('chats.group_participant_valid_warning'), 'warning');
    return;
  }

  try {
    const res = await fetch(basePath + 'api/groups/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
      body: JSON.stringify({ subject, participants, session_id: currentSession }),
    });
    const data = await res.json();
    if (res.ok && (data.success || data.status === 'created')) {
      showToast(t('chats.group_created', { name: subject }), 'success');
      closeNewChatModal();
      await loadChats();
      const newJid = data.group?.id || data.group?.gid;
      if (newJid) {
        selectChat(newJid, subject);
      }
    } else {
      showToast(data.detail || t('chats.group_create_failed'), 'danger');
    }
  } catch (err) {
    showToast(t('chats.group_create_error', { error: err.message }), 'danger');
  }
}

function openNewChatModal() {
  if (!isConnected) {
    showToast(t('chats.not_connected'), 'warning');
    return;
  }
  const modal = document.getElementById('new-chat-modal');
  if (modal) {
    modal.classList.add('show');
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    modal.style.zIndex = '999999';
    switchNewChatTab('direct');
  }
}

function closeNewChatModal() {
  const modal = document.getElementById('new-chat-modal');
  if (modal) {
    modal.classList.remove('show');
    modal.style.display = 'none';
  }
}

function startNewChatSubmit(e) {
  e.preventDefault();
  const inp = document.getElementById('new-chat-number');
  if (!inp || !inp.value.trim()) return;

  let raw = inp.value.trim();
  let jid = raw;
  if (!jid.includes('@')) {
    const cleanNum = jid.replace(/[^0-9]/g, '');
    if (!cleanNum) {
      showToast(t('chats.invalid_phone'), 'danger');
      return;
    }
    jid = `${cleanNum}@s.whatsapp.net`;
  }

  closeNewChatModal();
  const displayName = jid.split('@')[0];
  selectChat(jid, displayName);
  showToast(t('chats.initialized', { name: displayName }), 'success');
}

function matchJid(a, b, extraName = '') {
  if (!a || !b) return false;
  const sA = String(a).trim().toLowerCase();
  const sB = String(b).trim().toLowerCase();
  if (sA === sB) return true;
  const rawA = sA
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');
  const rawB = sB
    .split('@')[0]
    .split(':')[0]
    .replace(/[^0-9]/g, '');
  if (rawA && rawB && rawA === rawB) return true;
  if (sA.split('@')[0] === sB.split('@')[0]) return true;
  if (extraName) {
    const cName = String(extraName).trim().toLowerCase();
    if (sA === cName || sA.split('@')[0] === cName) return true;
  }
  return false;
}
