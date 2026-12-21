// Moderation Group Commands Grid & Custom Commands UI

function _populateModCommandsUi(config, builtinCommands) {
  // Commands Config UI
  const cmdsEnabled = document.getElementById('mod-cmds-enabled');
  if (cmdsEnabled) cmdsEnabled.checked = Boolean(config.commands?.enabled !== false);
  const cmdsMultiEnabled = document.getElementById('mod-cmds-multi-enabled');
  if (cmdsMultiEnabled) cmdsMultiEnabled.checked = Boolean(config.commands?.multi_command_enabled);
  const cmdsPrefixlessPrivate = document.getElementById('mod-cmds-prefixless-private-enabled');
  if (cmdsPrefixlessPrivate)
    cmdsPrefixlessPrivate.checked = Boolean(
      config.commands?.allow_prefixless_private || config.allow_prefixless_private_commands
    );
  const cmdsPrefix = document.getElementById('mod-cmds-prefix');
  if (cmdsPrefix) cmdsPrefix.value = config.commands?.prefix || '!';
  const cmdsMuteAct = document.getElementById('mod-cmds-mute-action');
  if (cmdsMuteAct) cmdsMuteAct.value = config.commands?.mute_action || 'delete';

  // Default Commands Grid UI
  const defaultCmdsGrid = document.getElementById('mod-default-cmds-grid');
  if (defaultCmdsGrid) {
    const disabledCmds = config.commands?.disabled_commands || [];
    const prefix = config.commands?.prefix || '!';

    // Base docs URL – moderation page on GitHub Pages
    const DOCS_BASE = 'https://FaserF.github.io/ha-whatsapp/moderation';

    // Map command name → docs anchor (generated from heading text in moderation.md)
    // Format: "#### N. `!cmd`" → anchor "#n-cmd" (GitHub Pages / just-the-docs convention)
    const CMD_DOC_ANCHORS = {
      help: '#1-help',
      ping: '#2-ping',
      id: '#3-id',
      rules: '#4-rules',
      info: '#5-info',
      adminlist: '#6-adminlist-alias-admins',
      admins: '#6-adminlist-alias-admins',
      admin: '#6-adminlist-alias-admins',
      approved: '#7-approved',
      locktypes: '#7-locktypes',
      report: '#8-report',
      get: '#9-get',
      notes: '#10-notes',
      filters: '#11-filters',
      translate: '#12-translate',
      tr: '#12-translate',
      warn: '#13-warn',
      unwarn: '#14-unwarn',
      warns: '#15-warns',
      kick: '#16-kick-alias-ban',
      ban: '#16-kick-alias-ban',
      tban: '#17-tban',
      mute: '#18-mute',
      tmute: '#19-tmute',
      unmute: '#20-unmute',
      del: '#21-del-alias-delete',
      delete: '#21-del-alias-delete',
      approve: '#22-approve',
      unapprove: '#23-unapprove',
      setrules: '#24-setrules',
      promote: '#25-promote',
      demote: '#26-demote',
      setwelcome: '#27-setwelcome',
      welcome: '#28-welcome',
      setgoodbye: '#29-setgoodbye',
      goodbye: '#30-goodbye',
      lock: '#31-lock',
      unlock: '#32-unlock',
      locks: '#33-locks',
      save: '#34-save',
      filter: '#35-filter',
      stop: '#36-stop',
      setlang: '#37-setlang',
      resetwarn: '#38-resetwarn-alias-rmwarn',
      rmwarn: '#38-resetwarn-alias-rmwarn',
      setwarnlimit: '#39-setwarnlimit',
      setwarnaction: '#40-setwarnaction',
      whitelist: '#41-whitelist--approve',
      unwhitelist: '#42-unwhitelist--unapprove',
      whitelisted: '#43-whitelisted',
      scan: '#44-scan',
      autotranslate: '#45-autotranslate',
      flood: '#46-flood',
      newfed: '#47-newfed',
      joinfed: '#48-joinfed',
      leavefed: '#49-leavefed',
      fban: '#50-fban',
      unfban: '#51-unfban',
      fedinfo: '#52-fedinfo',
      fbanlist: '#53-fbanlist',
      fedadmins: '#54-fedadmins',
      removespamlinks: '#55-removespamlinks',
      pin: '#56-pin',
      unpin: '#57-unpin',
      unpinall: '#58-unpinall',
      pinned: '#59-pinned',
      blacklist: '#60-blacklist',
      rmblacklist: '#61-rmblacklist--unblacklist',
      unblacklist: '#61-rmblacklist--unblacklist',
      setblacklistaction: '#62-setblacklistaction',
      setlog: '#63-setlog',
      unsetlog: '#64-unsetlog',
      slowmode: '#65-slowmode',
      settitle: '#66-settitle',
      setdescription: '#67-setdescription',
      setphoto: '#68-setphoto',
      mode: '#69-mode',
      unapproveall: '#70-unapproveall',
      reports: '#71-reports',
    };

    if (builtinCommands.length > 0) {
      defaultCmdsGrid.innerHTML = builtinCommands
        .map((c) => {
          const docAnchor = CMD_DOC_ANCHORS[c.cmd] || `#${encodeURIComponent(c.cmd)}`;
          const docHref = DOCS_BASE + docAnchor;
          const infoBtn = `<a href="${docHref}" target="_blank" rel="noopener" title="View docs for !${escapeHtml(c.cmd)}" style="margin-left:auto; flex-shrink:0; display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; border-radius:50%; background:rgba(var(--primary-rgb,37,211,102),0.15); color:var(--primary,#25d366); font-size:10px; text-decoration:none; transition:background 0.2s;" onmouseover="this.style.background='rgba(var(--primary-rgb,37,211,102),0.35)'" onmouseout="this.style.background='rgba(var(--primary-rgb,37,211,102),0.15)'"><i class="fas fa-info"></i></a>`;
          return `<label data-cmd="${escapeHtml(c.cmd)}" data-help="${escapeHtml(c.help || '')}" title="${escapeHtml(c.help || '')}" style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;padding:4px 8px;border-radius:4px;background:var(--card-bg);border:1px solid var(--border-color);">
            <input type="checkbox" class="mod-default-cmd-toggle" data-cmd="${escapeHtml(c.cmd)}"${!disabledCmds.includes(c.cmd) ? ' checked' : ''}>
            <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><code>${escapeHtml(prefix)}${escapeHtml(c.cmd)}</code>${c.adminOnly ? ' <span style="font-size:9px;color:#e74c3c;">(admin)</span>' : ''}</span>
            ${infoBtn}
          </label>`;
        })
        .join('');
    } else {
      defaultCmdsGrid.innerHTML = `<div class="empty-state">${t('moderation.no_cmds')}</div>`;
    }

    // Clear search box when group changes
    const searchBox = document.getElementById('mod-default-cmds-search');
    if (searchBox) searchBox.value = '';
  }

  // Custom Commands List UI
  const customCmdsList = document.getElementById('mod-custom-cmds-list');
  if (customCmdsList) {
    const customCmds = config.commands?.custom_commands || [];
    if (!customCmds.length) {
      customCmdsList.innerHTML = `<div class="empty-state" style="color:var(--text-muted);font-size:12px;padding:8px 0;">${t('moderation.no_custom_cmds')}</div>`;
    } else {
      const typeLabel = (t) => {
        if (t === 'webhook')
          return '<span style="font-size:10px;background:rgba(41,182,246,0.15);color:#29b6f6;padding:2px 6px;border-radius:4px;">🏠 HA/Webhook</span>';
        if (t === 'alias')
          return '<span style="font-size:10px;background:rgba(156,39,176,0.15);color:#ce93d8;padding:2px 6px;border-radius:4px;">🔗 Alias</span>';
        return '<span style="font-size:10px;background:rgba(76,175,80,0.15);color:#81c784;padding:2px 6px;border-radius:4px;">🤖 Auto Reply</span>';
      };
      customCmdsList.innerHTML = customCmds
        .map(
          (c, idx) => `
        <div class="history-item" style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin-bottom:6px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:6px;">
          <div>
            <strong style="color:var(--primary);">${escapeHtml(config.commands?.prefix || '!')}${escapeHtml(c.command)}</strong>
            ${typeLabel(c.type)}
            ${c.admin_only ? '<span style="font-size:10px;background:rgba(231,76,60,0.15);color:#e74c3c;padding:2px 6px;border-radius:4px;margin-left:6px;">Admin Only</span>' : ''}
            ${c.type === 'alias' && c.alias_of ? ` &rarr; <span style="color:var(--text-main);">runs <code>${escapeHtml(config.commands?.prefix || '!')}${escapeHtml(c.alias_of)}</code></span>` : ''}
            ${c.type === 'auto_reply' && c.response ? ` &rarr; <span style="color:var(--text-main);">${escapeHtml(c.response)}</span>` : ''}
            ${c.type === 'webhook' ? ` <span style="color:var(--text-muted);font-size:11px;">— forwarded to HA/Webhook</span>` : ''}
            ${c.description ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;"><em>Help: ${escapeHtml(c.description)}</em></div>` : ''}
          </div>
          <button class="btn btn-secondary btn-sm" style="color:#e74c3c;padding:2px 8px;" onclick="removeCustomCommandRule(${idx})"><i class="fas fa-trash"></i></button>
        </div>`
        )
        .join('');
    }
    // Populate alias target dropdown with built-in + existing custom commands
    _refreshAliasDropdown(config);
  }
}
