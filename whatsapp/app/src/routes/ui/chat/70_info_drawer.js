async function openChatInfoDrawer() {
  if (!activeChatJid) return;
  const drawer = document.getElementById('chat-info-drawer');
  const body = document.getElementById('drawer-body-content');
  if (!drawer || !body) return;

  drawer.style.display = 'flex';
  body.innerHTML = `<div class="empty-state"><i class="fas fa-spinner fa-spin"></i> ${t('chats.loading_info')}</div>`;

  try {
    const res = await fetch(
      basePath +
        'api/chat_info?session_id=' +
        currentSession +
        '&jid=' +
        encodeURIComponent(activeChatJid)
    );
    if (!res.ok) throw new Error('Failed');
    const info = await res.json();

    const avatarSrc = info.avatarUrl || avatarCache[activeChatJid];
    const avatarHtml = avatarSrc
      ? `<img src="${escapeAttr(avatarSrc)}" class="drawer-avatar-img">`
      : `<div class="drawer-avatar-fallback"><i class="fas ${info.isGroup ? 'fa-users' : 'fa-user'}"></i></div>`;

    // Check active states for Telegram & Moderation buttons
    let hasModActive = false;
    if (activeChatJid.endsWith('@g.us') && chatModConfigCache) {
      const modData = chatModConfigCache.data || chatModConfigCache;
      const globalEnabled = modData.global_enabled !== false;
      if (globalEnabled) {
        const groups = modData.groups || {};
        const groupEntry = Object.entries(groups).find(([gKey, gVal]) => {
          if (matchJid(gKey, activeChatJid, activeChatName)) return true;
          if (gVal?.jid && matchJid(gVal.jid, activeChatJid, activeChatName)) return true;
          if (gVal?.name && matchJid(gVal.name, activeChatJid, activeChatName)) return true;
          return false;
        });
        if (groupEntry && groupEntry[1]?.enabled !== false) {
          hasModActive = true;
        }
      }
    }

    let activeMapping = null;
    if (chatTgConfigCache) {
      const tgData = chatTgConfigCache.data || chatTgConfigCache;
      const tgEnabled = tgData.enabled !== false;
      const mappings = tgData.mappings || [];
      if (tgEnabled && Array.isArray(mappings)) {
        activeMapping = mappings.find((m) => {
          if (m.enabled === false) return false;
          if (matchJid(m.wa_jid, activeChatJid, activeChatName)) return true;
          if (m.wa_name && matchJid(m.wa_name, activeChatJid, activeChatName)) return true;
          return false;
        });
      }
    }

    const tgActionBtn = activeMapping
      ? `<button class="btn btn-secondary btn-sm" style="width:100%;margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;color:#0088cc;border-color:rgba(0,136,204,0.3);" onclick="navigateToTelegramMapping(event, '${escapeJs(activeChatJid)}', '${escapeJs(activeMapping.id)}')"><i class="fab fa-telegram-plane"></i> Manage Telegram Bridge</button>`
      : `<button class="btn btn-primary btn-sm" style="width:100%;margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;" onclick="navigateToTelegramMapping(event, '${escapeJs(activeChatJid)}', null)"><i class="fab fa-telegram-plane"></i> Setup Telegram Bridge</button>`;

    const modActionBtn = info.isGroup
      ? hasModActive
        ? `<button class="btn btn-secondary btn-sm" style="width:100%;margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--primary);border-color:rgba(37,211,102,0.3);" onclick="navigateToModerationGroup(event, '${escapeJs(activeChatJid)}')"><i class="fas fa-shield-alt"></i> Manage Moderation Features</button>`
        : `<button class="btn btn-primary btn-sm" style="width:100%;margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;" onclick="navigateToModerationGroup(event, '${escapeJs(activeChatJid)}')"><i class="fas fa-shield-alt"></i> Setup Moderation Features</button>`
      : '';

    const actionButtonsHtml = `
      <div class="drawer-section" style="border-top:1px solid var(--border-color);padding-top:14px;margin-top:14px;">
        <label class="drawer-label" style="margin-bottom:8px;display:block;">Integration Actions</label>
        ${tgActionBtn}
        ${modActionBtn}
      </div>
    `;

    if (info.isGroup) {
      const createdDate = info.creation
        ? new Date(info.creation * 1000).toLocaleDateString()
        : 'Unknown';
      const participantsHtml = (info.participants || [])
        .map(
          (p) => `
            <div class="participant-item">
              <div class="participant-avatar"><i class="fas fa-user"></i></div>
              <div class="participant-info">
                <div class="participant-name">${escapeHtml(p.name)}</div>
                <div class="participant-id">${escapeHtml(p.id)}</div>
              </div>
              ${p.admin ? '<span class="admin-badge">Group Admin</span>' : ''}
            </div>`
        )
        .join('');

      const canEdit = info.canEditGroupInfo;
      const avatarWrapperHtml = canEdit
        ? `<div class="drawer-avatar-wrapper editable" onclick="triggerGroupAvatarChange()" title="${escapeAttr(t('chats.change_group_picture'))}">
             ${avatarHtml}
             <div class="drawer-avatar-overlay"><i class="fas fa-camera"></i> <span>${escapeHtml(t('chats.change_group_picture'))}</span></div>
             <input type="file" id="group-avatar-upload-input" accept="image/*" style="display:none;" onchange="handleGroupAvatarUpload(this)">
           </div>`
        : `<div class="drawer-avatar-wrapper">${avatarHtml}</div>`;

      const titleHtml = canEdit
        ? `<div class="drawer-title-container" id="drawer-group-title-container">
             <h3 class="drawer-title" id="drawer-group-title-text">${escapeHtml(info.name || 'Group')}</h3>
             <button class="drawer-title-edit-btn" onclick="enableGroupNameEdit()" title="${escapeAttr(t('chats.edit_group_name'))}"><i class="fas fa-pen"></i></button>
           </div>`
        : `<h3 class="drawer-title">${escapeHtml(info.name || 'Group')}</h3>`;

      body.innerHTML = `
        <div class="drawer-profile">
          ${avatarWrapperHtml}
          ${titleHtml}
          <p class="drawer-subtitle">Group · ${info.participantsCount || 0} participants</p>
        </div>

        ${
          info.description
            ? `
        <div class="drawer-section">
          <label class="drawer-label">Group Description</label>
          <div class="drawer-desc">${escapeHtml(info.description)}</div>
        </div>`
            : ''
        }

        <div class="drawer-section">
          <label class="drawer-label">WhatsApp JID</label>
          <div class="drawer-value" style="font-family:monospace;font-size:12px;user-select:all;">${escapeHtml(info.jid)}</div>
        </div>

        <div class="drawer-section">
          <label class="drawer-label">Created</label>
          <div class="drawer-value">${escapeHtml(createdDate)}</div>
        </div>

        ${actionButtonsHtml}

        <div class="drawer-section">
          <label class="drawer-label">Participants (${info.participantsCount || 0})</label>
          <div class="participants-list">${participantsHtml || '<div class="empty-state">No participants details</div>'}</div>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="drawer-profile">
          <div class="drawer-avatar-wrapper">${avatarHtml}</div>
          <h3 class="drawer-title">${escapeHtml(info.name || '')}</h3>
          <p class="drawer-subtitle" style="font-family:monospace;font-size:12px;user-select:all;">${escapeHtml(info.jid)}</p>
        </div>

        ${
          info.username
            ? `
        <div class="drawer-section">
          <label class="drawer-label">WhatsApp Username</label>
          <div class="drawer-value">${escapeHtml(info.username)}</div>
        </div>`
            : ''
        }

        ${
          info.phone
            ? `
        <div class="drawer-section">
          <label class="drawer-label">WhatsApp Phone Number</label>
          <div class="drawer-value" style="font-family:monospace;user-select:all;">${escapeHtml(info.phone)}</div>
        </div>`
            : ''
        }

        <div class="drawer-section">
          <label class="drawer-label">WhatsApp JID</label>
          <div class="drawer-value" style="font-family:monospace;font-size:12px;user-select:all;">${escapeHtml(info.jid)}</div>
        </div>

        ${
          info.status
            ? `
        <div class="drawer-section">
          <label class="drawer-label">About / Status</label>
          <div class="drawer-desc">${escapeHtml(info.status)}</div>
        </div>`
            : ''
        }

        ${actionButtonsHtml}
      `;
    }
  } catch (e) {
    body.innerHTML = `<div class="empty-state">${t('chats.could_not_load_info')}</div>`;
  }
}

function triggerGroupAvatarChange() {
  const inp = document.getElementById('group-avatar-upload-input');
  if (inp) inp.click();
}

async function handleGroupAvatarUpload(input) {
  if (!input.files || !input.files[0] || !activeChatJid) return;
  const file = input.files[0];
  input.value = '';
  showToast(t('chats.uploading'), 'info');

  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = reader.result;
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (typeof apiToken !== 'undefined' && apiToken) {
        headers['X-Auth-Token'] = apiToken;
      }
      const resp = await fetch(basePath + 'api/groups/picture', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          number: activeChatJid,
          picture: dataUrl,
          session_id: currentSession,
        }),
      });
      const data = await resp.json();
      if (resp.ok && (data.status === 'picture_updated' || data.success)) {
        showToast(t('chats.group_picture_updated'), 'success');
        avatarCache[activeChatJid] = dataUrl;
        updateAvatarElements(activeChatJid, dataUrl);
      } else {
        showToast(data.detail || t('chats.group_picture_failed'), 'danger');
      }
    } catch {
      showToast(t('chats.group_picture_failed'), 'danger');
    }
  };
  reader.readAsDataURL(file);
}

function enableGroupNameEdit() {
  const container = document.getElementById('drawer-group-title-container');
  if (!container) return;
  const currentName = activeChatName || '';
  container.innerHTML = `
    <form class="drawer-title-edit-form" onsubmit="saveGroupNameSubmit(event)">
      <input type="text" id="drawer-title-edit-input" class="drawer-title-input" value="${escapeAttr(currentName)}" autocomplete="off">
      <button type="submit" class="btn btn-primary btn-sm" style="padding:4px 8px;" title="Save"><i class="fas fa-check"></i></button>
      <button type="button" class="btn btn-ghost btn-sm" style="padding:4px 8px;" onclick="cancelGroupNameEdit()" title="Cancel"><i class="fas fa-times"></i></button>
    </form>
  `;
  const inp = document.getElementById('drawer-title-edit-input');
  if (inp) {
    inp.focus();
    inp.select();
  }
}

function cancelGroupNameEdit() {
  const container = document.getElementById('drawer-group-title-container');
  if (!container) return;
  container.innerHTML = `
    <h3 class="drawer-title" id="drawer-group-title-text">${escapeHtml(activeChatName || 'Group')}</h3>
    <button class="drawer-title-edit-btn" onclick="enableGroupNameEdit()" title="${escapeAttr(t('chats.edit_group_name'))}"><i class="fas fa-pen"></i></button>
  `;
}

async function saveGroupNameSubmit(e) {
  if (e) e.preventDefault();
  const inp = document.getElementById('drawer-title-edit-input');
  if (!inp) return;
  const newName = inp.value.trim();
  if (!newName) {
    showToast(t('chats.group_name_empty'), 'warning');
    return;
  }
  if (!activeChatJid) return;

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (typeof apiToken !== 'undefined' && apiToken) {
      headers['X-Auth-Token'] = apiToken;
    }
    const resp = await fetch(basePath + 'groups/subject', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        number: activeChatJid,
        subject: newName,
        session_id: currentSession,
      }),
    });
    const data = await resp.json();
    if (resp.ok && (data.status === 'subject_updated' || data.success)) {
      showToast(t('chats.group_name_updated'), 'success');
      activeChatName = newName;
      const headerName = document.getElementById('active-chat-name');
      if (headerName) headerName.textContent = newName;
      cancelGroupNameEdit();
      loadChats();
    } else {
      showToast(data.detail || t('chats.group_name_failed'), 'danger');
    }
  } catch (err) {
    showToast(t('chats.group_name_failed'), 'danger');
  }
}

function closeChatInfoDrawer() {
  const drawer = document.getElementById('chat-info-drawer');
  if (drawer) drawer.style.display = 'none';
}
