// Moderation Group Panels UI (AI, Translation, STT, Anti-Spam, Locks, Blacklist, Filters, Federation)

function _populateModAiAndTranslationUi(config) {
  // AI & Translation
  const aiProvider = document.getElementById('mod-ai-provider');
  if (aiProvider) aiProvider.value = config.ai?.provider || 'gemini';
  const aiEnabled = document.getElementById('mod-ai-enabled');
  if (aiEnabled) aiEnabled.checked = Boolean(config.ai?.enabled);
  const aiFaq = document.getElementById('mod-ai-faq');
  if (aiFaq) aiFaq.checked = Boolean(config.ai?.faq_auto_reply);
  const aiSentiment = document.getElementById('mod-ai-sentiment');
  if (aiSentiment) aiSentiment.checked = Boolean(config.ai?.sentiment_moderation);
  const aiPrompt = document.getElementById('mod-ai-prompt');
  if (aiPrompt)
    aiPrompt.value =
      config.ai?.system_prompt ||
      'You are an intelligent, friendly, and professional WhatsApp Group Moderator AI. Your goals are to assist group members with accurate information, enforce group etiquette, keep responses concise, polite, and well-formatted for WhatsApp, and maintain a constructive community atmosphere.';
  const transEnabled = document.getElementById('mod-trans-enabled');
  if (transEnabled) transEnabled.checked = config.translation?.enabled !== false;
  const transLang =
    document.getElementById('mod-trans-lang') || document.getElementById('mod-trans-target-lang');
  if (transLang) transLang.value = config.translation?.target_lang || 'en';
  const transMode = document.getElementById('mod-trans-mode');
  if (transMode) transMode.value = config.translation?.mode || 'manual';
  const transProv = document.getElementById('mod-trans-provider');
  if (transProv) transProv.value = config.translation?.provider || 'auto';

  const defaultPrio = ['aegisbot', 'google', 'lingva', 'mymemory', 'ai'];
  const configuredPrio = config.translation?.engine_priority || defaultPrio;
  for (let i = 1; i <= 5; i++) {
    const el = document.getElementById(`mod-trans-prio-${i}`);
    if (el) {
      el.value = configuredPrio[i - 1] !== undefined ? configuredPrio[i - 1] : '';
    }
  }
  if (typeof onTranslationProviderChange === 'function') {
    onTranslationProviderChange();
  }

  // Speech-to-Text (STT)
  const sttEnabled = document.getElementById('mod-stt-enabled');
  if (sttEnabled) sttEnabled.checked = Boolean(config.stt_enabled);
  const sttPrivate = document.getElementById('mod-stt-private-enabled');
  if (sttPrivate)
    sttPrivate.checked = Boolean(config.stt_allow_private_chats || config.allow_private_chats);
  const sttEngine = document.getElementById('mod-stt-engine');
  if (sttEngine) sttEngine.value = config.stt_engine || 'aegisbot';
  const sttLang = document.getElementById('mod-stt-lang');
  if (sttLang) sttLang.value = config.stt_language || config.stt?.language || 'auto';
  const sttAegisUrl = document.getElementById('mod-stt-aegisbot-url');
  if (sttAegisUrl) sttAegisUrl.value = config.stt_aegisbot_url || '';
  const sttAegisKey = document.getElementById('mod-stt-aegisbot-key');
  if (sttAegisKey) sttAegisKey.value = config.stt_aegisbot_key || '';
  if (typeof updateSttEngineNotice === 'function') {
    updateSttEngineNotice();
  }
}

function _populateModSecurityAndAntispamUi(config) {
  // Security Scanner
  const secEnabled = document.getElementById('mod-sec-scan-enabled');
  if (secEnabled) secEnabled.checked = config.security_scan?.enabled !== false;
  const secFiles = document.getElementById('mod-sec-scan-files');
  if (secFiles) secFiles.checked = config.security_scan?.scan_files !== false;
  const secEngine = document.getElementById('mod-sec-scan-engine');
  if (secEngine) secEngine.value = config.security_scan?.engine || 'local';
  const secTrigger = document.getElementById('mod-sec-scan-trigger');
  if (secTrigger) secTrigger.value = config.security_scan?.trigger || 'auto';

  // Anti-Spam & Anti-Raid
  const floodE = document.getElementById('mod-flood-enabled');
  if (floodE) floodE.checked = Boolean(config.antispam?.flood_protection?.enabled);
  const floodMax = document.getElementById('mod-flood-max');
  if (floodMax) floodMax.value = config.antispam?.flood_protection?.max_messages || 5;
  const floodWin = document.getElementById('mod-flood-win');
  if (floodWin) floodWin.value = config.antispam?.flood_protection?.window_seconds || 5;

  const raidE = document.getElementById('mod-antiraid-enabled');
  if (raidE) raidE.checked = Boolean(config.antispam?.anti_raid?.enabled);
  const raidMax = document.getElementById('mod-antiraid-max');
  if (raidMax) raidMax.value = config.antispam?.anti_raid?.max_joins || 5;
  const raidWin = document.getElementById('mod-antiraid-win');
  if (raidWin) raidWin.value = config.antispam?.anti_raid?.window_seconds || 10;

  const antispamLinksE = document.getElementById('mod-antispam-links-enabled');
  if (antispamLinksE) antispamLinksE.checked = Boolean(config.anti_spam_links_enabled);

  const notifyDeletedE = document.getElementById('mod-notify-deleted-action');
  if (notifyDeletedE) notifyDeletedE.checked = config.antispam?.notify_deleted_action !== false; // Default true

  const notifyBypassedE = document.getElementById('mod-notify-bypassed-actions');
  if (notifyBypassedE) notifyBypassedE.checked = Boolean(config.antispam?.notify_bypassed_actions);

  const botAntispamE = document.getElementById('mod-antispam-bot-enabled');
  if (botAntispamE) botAntispamE.checked = config.antispam?.bot_anti_spam?.enabled !== false; // Default true

  const blockedPlatforms = config.antispam?.blocked_invite_platforms || {};
  const platforms = ['whatsapp', 'telegram', 'signal', 'instagram', 'discord', 'other'];
  for (const plat of platforms) {
    const el = document.getElementById(`mod-invite-platform-${plat}`);
    if (el) el.checked = blockedPlatforms[plat] !== false; // Default true if undefined
  }

  // Muted Users List UI
  const mutedList = document.getElementById('mod-muted-users-list');
  if (mutedList) {
    const mutedUsers = config.muted_users || {};
    const entries = Object.entries(mutedUsers).filter(
      ([, data]) => !data.until || data.until > Date.now()
    );
    if (!entries.length) {
      mutedList.innerHTML = `<div class="empty-state" style="color:var(--text-muted);font-size:12px;padding:6px 0;">${t('moderation.no_muted_users')}</div>`;
    } else {
      mutedList.innerHTML = entries
        .map(([userKey, data]) => {
          const reason = data.reason || 'No reason provided';
          const untilStr = data.until
            ? `Until ${new Date(data.until).toLocaleTimeString()}`
            : 'Indefinitely';
          const dateStr = data.created ? new Date(data.created).toLocaleString() : null;
          return `
        <div class="history-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin-bottom:6px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:6px;">
          <div>
            <strong style="color:var(--text-main);font-size:12px;">@${escapeHtml(userKey)}</strong>
            <span class="badge badge-warning" style="font-size:10px;margin-left:6px;">${escapeHtml(untilStr)}</span>
            <div style="font-size:11px;color:var(--text-main);margin-top:2px;">
              <strong>Reason:</strong> ${escapeHtml(reason)}
            </div>
            ${dateStr ? `<div style="font-size:10px;color:var(--text-muted);margin-top:2px;"><i class="far fa-clock"></i> ${escapeHtml(dateStr)}</div>` : ''}
          </div>
          <button class="btn btn-secondary btn-sm" style="padding:2px 8px;font-size:11px;" onclick="unmuteUserInUi('${escapeHtml(userKey)}')"><i class="fas fa-volume-up"></i> Unmute</button>
        </div>`;
        })
        .join('');
    }
  }
}

function _populateModLocksBlacklistFiltersFedUi(config) {
  // Locks
  const lockKeys = [
    'image',
    'video',
    'audio',
    'document',
    'sticker',
    'url',
    'invite',
    'poll',
    'contact',
    'location',
    'forwarded',
    'rtl',
  ];
  lockKeys.forEach((key) => {
    const el = document.getElementById(`mod-lock-${key}`);
    if (el) el.checked = Boolean(config.locks?.[key]?.enabled);
  });

  // Blacklist Tag Cloud & Mode
  const blMode = document.getElementById('mod-blacklist-mode');
  if (blMode) blMode.value = config.blacklist?.matching_mode || 'exact';

  const blTags = document.getElementById('mod-blacklist-tags');
  if (blTags) {
    const words = config.blacklist?.words || [];
    if (!words.length) {
      blTags.innerHTML = `<span style="color:var(--text-muted);font-size:12px;">${t('moderation.no_blacklist_words')}</span>`;
    } else {
      blTags.innerHTML = words
        .map(
          (w, idx) => `
        <span class="mod-tag" style="display:inline-flex;align-items:center;gap:6px;background:rgba(231,76,60,0.15);color:#e74c3c;border:1px solid rgba(231,76,60,0.3);padding:4px 10px;border-radius:16px;font-size:12px;margin:3px;">
          <span>${escapeHtml(w)}</span>
          <button style="background:none;border:none;color:#e74c3c;cursor:pointer;padding:0;font-size:14px;line-height:1;" onclick="removeBlacklistWord(${idx})">&times;</button>
        </span>`
        )
        .join('');
    }
  }

  // Filters List
  const filtersList = document.getElementById('mod-filters-list');
  if (filtersList) {
    const filters = config.filters || [];
    if (!filters.length) {
      filtersList.innerHTML = `<div class="empty-state" style="color:var(--text-muted);font-size:12px;padding:8px 0;">${t('moderation.no_filters')}</div>`;
    } else {
      filtersList.innerHTML = filters
        .map((f, idx) => {
          const reactionBadge = f.reaction_emoji
            ? `<span style="font-size:11px;background:rgba(255,193,7,0.15);color:#ffc107;padding:2px 6px;border-radius:4px;margin-left:6px;font-weight:600;">⚡ ${escapeHtml(f.reaction_emoji)}</span>`
            : '';
          const mediaBadge =
            f.media_type === 'sticker'
              ? `<span style="font-size:10px;background:rgba(156,39,176,0.15);color:#ce93d8;padding:2px 6px;border-radius:4px;margin-left:6px;font-weight:600;">🎨 Sticker</span>`
              : f.media_type === 'gif'
                ? `<span style="font-size:10px;background:rgba(233,30,99,0.15);color:#f48fb1;padding:2px 6px;border-radius:4px;margin-left:6px;font-weight:600;">🎬 GIF</span>`
                : '';
          const fileBadge = f.file_url
            ? `<span style="font-size:10px;background:rgba(33,150,243,0.15);color:#64b5f6;padding:2px 6px;border-radius:4px;margin-left:6px;"><i class="fas fa-paperclip"></i> ${escapeHtml(f.file_name || 'File')}</span>`
            : '';
          const pollBadge =
            f.poll_options && f.poll_options.length >= 2
              ? `<span style="font-size:10px;background:rgba(76,175,80,0.15);color:#81c784;padding:2px 6px;border-radius:4px;margin-left:6px;"><i class="fas fa-poll"></i> Poll (${f.poll_options.length})</span>`
              : '';

          const responseText = f.response
            ? ` &rarr; <span style="color:var(--text-main);">${escapeHtml(f.response)}</span>`
            : '';

          return `
        <div class="history-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin-bottom:6px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:6px;">
          <div>
            <strong style="color:var(--primary);">${escapeHtml(f.trigger)}</strong>
            ${f.type === 'faq' ? '<span style="font-size:10px;background:rgba(52,152,219,0.15);color:#3498db;padding:2px 6px;border-radius:4px;margin-left:6px;font-weight:600;">💡 FAQ</span>' : '<span style="font-size:10px;background:rgba(46,204,113,0.15);color:#2ecc71;padding:2px 6px;border-radius:4px;margin-left:6px;">Reply</span>'}
            ${reactionBadge}
            ${mediaBadge}
            ${fileBadge}
            ${pollBadge}
            ${responseText}
          </div>
          <button class="btn btn-secondary btn-sm" style="color:#e74c3c;padding:2px 8px;" onclick="removeFilterRule(${idx})"><i class="fas fa-trash"></i></button>
        </div>`;
        })
        .join('');
    }
  }

  // Federation Select & Shared Blacklist Tags
  const fedSelect = document.getElementById('mod-fed-select');
  if (fedSelect && modStoreCache?.federations) {
    const activeFedId = config.federation_id || 'fed_global_default';
    let opts = `<option value="">${window.t('moderation.no_federation_joined')}</option>`;
    modStoreCache.federations.forEach((f) => {
      opts += `<option value="${f.id}"${f.id === activeFedId ? ' selected' : ''}>${escapeHtml(f.name || f.id)}</option>`;
    });
    fedSelect.innerHTML = opts;
    fedSelect.value = activeFedId;
  }
  updateFedBlacklistTagsInUi();
}
