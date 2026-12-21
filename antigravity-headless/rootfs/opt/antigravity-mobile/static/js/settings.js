/* ==========================================================================
   Antigravity Headless — Settings View & Default-Off Permission Presets
   ========================================================================== */

(() => {
  'use strict';

  const SETTINGS_PAGES = {
    index: 'Settings',
    session: 'This chat',
    permissions: 'Permissions',
    integrations: 'Integrations',
    account: 'Account & system',
  };

  const MODE_DESCRIPTIONS = {
    default: 'Asks before every file edit and command.',
    'accept-edits': 'Approves workspace file edits; still asks before commands and MCP calls.',
    auto: 'Approves edits and safe commands; asks before irreversible actions.',
    plan: 'Reads only and proposes a plan before changing anything.',
    turbo: 'Skips every permission prompt (--dangerously-skip-permissions).',
  };

  const RULE_TYPES = ['command', 'read_file', 'write_file', 'read_url', 'mcp'];
  const PERMISSION_PRESETS = [
    {
      id: 'read_ha',
      label: 'Read files in workspace',
      desc: 'Read YAML, logs, and config in /homeassistant without asking.',
      rules: ['read_file(/homeassistant)'],
    },
    {
      id: 'write_ha',
      label: 'Edit files in workspace',
      desc: 'Create and edit files in /homeassistant (YAML backups still run).',
      rules: ['write_file(/homeassistant)'],
    },
    {
      id: 'ha_read',
      label: 'Read-only Home Assistant queries',
      desc: 'Check states, logs, templates, dashboards, and config (ha-api / ha).',
      rules: [
        'command(ha-api states)',
        'command(ha-api state)',
        'command(ha-api services)',
        'command(ha-api logs)',
        'command(ha-api check)',
        'command(ha-api template)',
        'command(ha-api cache)',
        'command(ha-api dashboards)',
        'command(ha core check)',
        'read_file(/tmp/ha_entity_cache.tsv)',
      ],
    },
    {
      id: 'ha_control',
      label: 'Device control & reloads',
      desc: 'Toggle entities, call HA services, and hot-reload YAML (ha-api).',
      rules: [
        'command(ha-api toggle)',
        'command(ha-api quick-call)',
        'command(ha-api call)',
        'command(ha-api reload)',
      ],
    },
    {
      id: 'shell_read',
      label: 'Read-only shell inspection',
      desc: 'List files, search YAML, and lint syntax (ls, cat, head, tail, grep, rg, yamllint).',
      rules: [
        'command(ls)',
        'command(cat)',
        'command(head)',
        'command(tail)',
        'command(grep)',
        'command(rg)',
        'command(yamllint)',
      ],
    },
    {
      id: 'ha_mcp',
      label: 'Home Assistant MCP tools',
      desc: 'Run built-in Home Assistant MCP server tools without asking.',
      rules: ['mcp(home-assistant/*)'],
    },
  ];
  const CHEVRON =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const CROSS =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  function createSettingsController({
    els,
    state,
    sendWS,
    showToast,
    closeDrawer,
    openTerminalView,
    renderHelpModal,
    runLocalSlashCommand,
    startGoogleLogin,
    formatResetTime,
    contextPercent,
    getSessionControls,
    setSessionModel,
    setSessionEffort,
    setSessionMode,
    themes,
    onSelectUiTheme,
    voice,
    voiceApi,
  }) {
    const { UI_THEMES, activeUiTheme, getThemePreference, getUiThemeId, setThemePreference } =
      themes;
    const setUiTheme = onSelectUiTheme;
    const {
      VOICE_LANG_OPTIONS,
      isVoiceInputSupported,
      getVoiceInputEnabled,
      getVoiceLangPreference,
      getEffectiveVoiceLang,
    } = voiceApi;
    const setVoiceInputEnabled = (on) => voice.setEnabled(on);
    const setVoiceLangPreference = (lang) => voice.setLang(lang);

    const settingsDrafts = {};

    function h(tag, props, ...kids) {
      const el = document.createElement(tag);
      if (props) {
        Object.entries(props).forEach(([k, v]) => {
          if (v === null || v === undefined || v === false) return;
          if (k === 'class') el.className = v;
          else if (k === 'text') el.textContent = v;
          else if (k === 'html') el.innerHTML = v;
          else if (k === 'value') el.value = v;
          else if (k.startsWith('on') && typeof v === 'function')
            el.addEventListener(k.slice(2).toLowerCase(), v);
          else if (v === true) el.setAttribute(k, '');
          else el.setAttribute(k, String(v));
        });
      }
      kids.flat(Infinity).forEach((c) => {
        if (c === null || c === undefined || c === false) return;
        el.append(c instanceof Node ? c : document.createTextNode(String(c)));
      });
      return el;
    }

    function sData() {
      return state.settings.data || {};
    }

    function openSettings(page = 'index') {
      closeDrawer();
      els.terminalView.classList.add('hidden');
      els.chatView.classList.add('hidden');
      els.settingsView.classList.remove('hidden');
      const changedPage = state.settings.page !== page;
      state.settings.page = page;
      sendWS({ type: 'settings_get' });
      if (
        (page === 'account' || page === 'index') &&
        !state.settings.usage &&
        !state.settings.usageLoading
      ) {
        requestSettingsUsage();
      }
      renderSettings();
      if (changedPage) els.settingsScroll.scrollTop = 0;
    }

    function closeSettingsView({ silent = false } = {}) {
      if (!state.settings.page) return;
      state.settings.page = null;
      els.settingsView.classList.add('hidden');
      if (!silent) els.chatView.classList.remove('hidden');
    }

    function settingsGoBack() {
      if (state.settings.page && state.settings.page !== 'index') openSettings('index');
      else closeSettingsView();
    }

    function requestSettingsUsage() {
      state.settings.usageLoading = true;
      sendWS({ type: 'run_local_command', command: 'usage' });
    }

    function agyUpdate(patch) {
      const d = sData();
      if (d.agy) Object.assign(d.agy, patch);
      const keys = Object.keys(patch || {});
      if (keys.some((k) => k !== 'model')) {
        state.settings.agyChanged = true;
      }
      sendWS({ type: 'settings_update', scope: 'agy', patch });
      renderSettings();
    }

    function addonUpdate(patch) {
      const d = sData();
      if (d.addon) Object.assign(d.addon, patch);
      sendWS({ type: 'settings_update', scope: 'addon', patch });
      renderSettings();
    }

    function settingsAction(action, args = {}) {
      state.settings.busy[action + ':' + (args.name || '')] = true;
      state.settings.confirmKey = null;
      sendWS({ type: 'settings_action', action, args });
      renderSettings();
    }

    function isBusy(action, name) {
      if (name !== undefined) return Boolean(state.settings.busy[action + ':' + name]);
      return Object.keys(state.settings.busy).some((k) => k.startsWith(action + ':'));
    }

    // --- building blocks ---------------------------------------------------

    function setHeader(title, key) {
      return h(
        'div',
        { class: 'set-h' },
        h('h2', { text: title }),
        key ? h('span', { class: 'set-key', text: key }) : null
      );
    }

    function setGroup(...rows) {
      return h('div', { class: 'set-group' }, rows);
    }

    function setNote(text, cls = '') {
      return h('p', { class: 'set-note ' + cls, text });
    }

    function labelBlock(label, key, desc) {
      return h(
        'span',
        { class: 'set-label' },
        label,
        key ? h('span', { class: 'set-key', text: key }) : null,
        desc ? h('span', { class: 'set-desc', text: desc }) : null
      );
    }

    function linkRow(label, value, page, key) {
      return h(
        'button',
        { class: 'set-row set-link', type: 'button', onclick: () => openSettings(page) },
        labelBlock(label, key),
        value !== undefined && value !== null && value !== ''
          ? h('span', { class: 'set-value', text: value })
          : null,
        h('span', { class: 'set-chevron', html: CHEVRON })
      );
    }

    function valueRow(label, value, key, desc) {
      return h(
        'div',
        { class: 'set-row' },
        labelBlock(label, key, desc),
        h('span', { class: 'set-value', text: value })
      );
    }

    function switchEl(on, label, onToggle, disabled) {
      return h(
        'button',
        {
          class: 'set-switch' + (on ? ' on' : ''),
          type: 'button',
          role: 'switch',
          'aria-checked': on ? 'true' : 'false',
          'aria-label': label,
          disabled: Boolean(disabled),
          onclick: () => onToggle(!on),
        },
        h('i')
      );
    }

    function toggleRow(label, key, on, onToggle, { disabled = false, desc = '' } = {}) {
      return h(
        'div',
        { class: 'set-row' },
        labelBlock(label, key, desc),
        switchEl(on, label, onToggle, disabled)
      );
    }

    function segmented(label, options, current, onPick, { disabled = false } = {}) {
      return h(
        'div',
        { class: 'set-seg', role: 'group', 'aria-label': label },
        options.map((o) =>
          h('button', {
            type: 'button',
            class: o.value === current ? 'on' : '',
            'aria-pressed': o.value === current ? 'true' : 'false',
            disabled: disabled || Boolean(o.disabled),
            text: o.name,
            onclick: () => onPick(o.value),
          })
        )
      );
    }

    function radioRow(title, desc, tag, selected, onPick, { disabled = false } = {}) {
      return h(
        'button',
        {
          class: 'set-row set-radio' + (selected ? ' on' : ''),
          type: 'button',
          role: 'radio',
          'aria-checked': selected ? 'true' : 'false',
          disabled,
          onclick: onPick,
        },
        h('span', { class: 'set-radio-dot', 'aria-hidden': 'true' }, h('i')),
        labelBlock(title, null, desc),
        tag ? h('span', { class: 'set-key set-tag', text: tag }) : null
      );
    }

    function btn(label, onClick, { cls = '', disabled = false, busy = false } = {}) {
      return h('button', {
        type: 'button',
        class: 'set-btn ' + cls,
        disabled: disabled || busy,
        text: busy ? 'Working…' : label,
        onclick: onClick,
      });
    }

    // Two-tap confirm for anything that deletes or signs out.
    function confirmBtn(
      key,
      label,
      onConfirm,
      { cls = 'danger', disabled = false, busy = false } = {}
    ) {
      const armed = state.settings.confirmKey === key;
      return btn(
        armed ? 'Tap again to confirm' : label,
        () => {
          if (armed) {
            clearTimeout(state.settings.confirmTimer);
            state.settings.confirmKey = null;
            onConfirm();
            return;
          }
          state.settings.confirmKey = key;
          clearTimeout(state.settings.confirmTimer);
          state.settings.confirmTimer = setTimeout(() => {
            if (state.settings.confirmKey === key) {
              state.settings.confirmKey = null;
              renderSettings();
            }
          }, 4000);
          renderSettings();
        },
        { cls: cls + (armed ? ' armed' : ''), disabled, busy }
      );
    }

    function iconBtn(label, onClick, { disabled = false } = {}) {
      return h('button', {
        type: 'button',
        class: 'set-icon-btn',
        'aria-label': label,
        title: label,
        html: CROSS,
        disabled,
        onclick: onClick,
      });
    }

    function draftInput(key, attrs = {}) {
      const input = h(attrs.multiline ? 'textarea' : 'input', {
        class: 'set-input' + (attrs.mono === false ? '' : ' mono'),
        'data-draft': key,
        id: 'set-' + key,
        type: attrs.multiline ? null : attrs.type || 'text',
        placeholder: attrs.placeholder || '',
        autocomplete: 'off',
        autocapitalize: 'off',
        spellcheck: 'false',
        rows: attrs.multiline ? 3 : null,
        disabled: Boolean(attrs.disabled),
      });
      input.value = settingsDrafts[key] !== undefined ? settingsDrafts[key] : attrs.initial || '';
      input.addEventListener('input', () => {
        settingsDrafts[key] = input.value;
      });
      if (attrs.onEnter && !attrs.multiline) {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            attrs.onEnter();
          }
        });
      }
      return input;
    }

    function takeDraft(key) {
      const v = (settingsDrafts[key] || '').trim();
      delete settingsDrafts[key];
      return v;
    }

    function fieldLabel(forKey, text, key) {
      return h(
        'label',
        { class: 'set-field-label', for: 'set-' + forKey },
        text,
        key ? h('span', { class: 'set-key', text: key }) : null
      );
    }

    function pathListEditor(field, list, addPlaceholder, removeLabel) {
      const rows = list.map((path) =>
        h(
          'div',
          { class: 'set-row set-list-row' },
          h('span', { class: 'set-mono-text', text: path }),
          iconBtn(`${removeLabel} ${path}`, () =>
            agyUpdate({ [field]: list.filter((x) => x !== path) })
          )
        )
      );
      const add = () => {
        const v = takeDraft(field);
        if (!v) return;
        if (!v.startsWith('/')) {
          state.settings.notice = { ok: false, text: 'Use an absolute path, starting with /' };
          renderSettings();
          return;
        }
        agyUpdate({ [field]: [...list, v] });
      };
      rows.push(
        h(
          'div',
          { class: 'set-row set-add-row' },
          draftInput(field, { placeholder: addPlaceholder, onEnter: add }),
          btn('Add', add)
        )
      );
      if (!list.length) rows.unshift(h('div', { class: 'set-row set-empty', text: 'None yet.' }));
      return setGroup(rows);
    }

    function noticeBlock() {
      const out = [];
      const n = state.settings.notice;
      if (n && !n.ok) {
        out.push(
          h(
            'div',
            { class: 'set-notice error', role: 'alert' },
            h('span', { text: n.text }),
            h('button', {
              type: 'button',
              class: 'text-btn',
              text: 'Dismiss',
              onclick: () => {
                state.settings.notice = null;
                renderSettings();
              },
            })
          )
        );
      }
      if (state.settings.addonChanged) {
        out.push(
          h(
            'div',
            { class: 'set-notice' },
            h('span', { text: 'Add-on options saved. They apply after the add-on restarts.' }),
            btn('Restart add-on', () => settingsAction('addon_restart'), {
              busy: isBusy('addon_restart'),
            })
          )
        );
      } else if (state.settings.agyChanged) {
        out.push(
          h(
            'div',
            { class: 'set-notice' },
            h('span', {
              text: 'Saved to settings.json. Restart agy to apply it to running chats.',
            }),
            btn('Restart agy', () => {
              state.settings.agyChanged = false;
              showToast('Restarting agy…');
              sendWS({ type: 'restart_acp' });
              renderSettings();
            })
          )
        );
      }
      return out;
    }

    // --- pages -------------------------------------------------------------

    function renderSettings() {
      const page = state.settings.page;
      if (!page) return;
      els.settingsTitle.textContent = SETTINGS_PAGES[page] || 'Settings';
      els.settingsBackLabel.textContent = page === 'index' ? 'Chat' : 'Settings';
      els.btnSettingsDone.classList.toggle('hidden', page !== 'index');

      const active = document.activeElement;
      const focusKey = active && active.dataset ? active.dataset.draft : null;
      const selStart = focusKey && active.selectionStart;
      const scrollTop = els.settingsScroll.scrollTop;

      const builders = {
        index: renderSettingsIndex,
        session: renderSettingsSession,
        permissions: renderSettingsPermissions,
        integrations: renderSettingsIntegrations,
        account: renderSettingsAccount,
      };
      const body = h(
        'div',
        { class: 'set-page' },
        noticeBlock(),
        (builders[page] || renderSettingsIndex)()
      );
      els.settingsBody.replaceChildren(body);
      els.settingsScroll.scrollTop = scrollTop;

      if (focusKey) {
        const again = els.settingsBody.querySelector(`[data-draft="${CSS.escape(focusKey)}"]`);
        if (again) {
          again.focus();
          try {
            if (typeof selStart === 'number') again.setSelectionRange(selStart, selStart);
          } catch (_) {}
        }
      }
    }

    function loadingNote() {
      return state.settings.data ? null : setNote('Loading settings from agy…');
    }

    function usageSummary() {
      const u = state.settings.usage;
      if (!u || !Array.isArray(u.groups)) return state.settings.usageLoading ? 'Loading…' : '';
      let lowest = null;
      u.groups.forEach((g) =>
        (g.buckets || []).forEach((b) => {
          const f = Number(b.remaining_fraction);
          if (!Number.isNaN(f) && (lowest === null || f < lowest)) lowest = f;
        })
      );
      return lowest === null ? '' : `${Math.round(lowest * 100)}% left`;
    }

    function renderSettingsIndex() {
      const d = sData();
      const agy = d.agy || {};
      const addon = d.addon || {};
      const c = getSessionControls();
      const pct = contextPercent();
      const addonLocked = !addon.available;
      const mcp = d.mcp || [];
      const mcpOn = mcp.filter((m) => m.enabled).length;
      const harness = d.harness || {};
      const conv = d.conversations || {};

      const status = h(
        'div',
        { class: 'set-status' },
        h('span', {
          class: 'conn-dot ' + (state.acpConnected ? 'online' : 'offline'),
          'aria-hidden': 'true',
        }),
        h('span', {
          class: 'set-status-text',
          text: `agy ${d.version || state.agentVersion || ''} · ${state.acpConnected ? 'connected' : 'not connected'}`,
        }),
        btn('Restart agy', () => {
          state.settings.agyChanged = false;
          showToast('Restarting agy…');
          sendWS({ type: 'restart_acp' });
        })
      );

      const modeOptions = ['default', 'accept-edits', 'auto', 'plan'].concat(
        addon.allow_turbo_mode ? ['turbo'] : []
      );

      return [
        status,
        loadingNote(),
        setHeader('This chat', 'session/set_config_option'),
        setGroup(
          linkRow('Model', c.activeModel ? c.activeModel.name : '—', 'session'),
          linkRow('Effort', c.activeThink ? c.activeThink.name : '—', 'session'),
          linkRow(
            'Mode',
            c.isTurboActive ? 'Turbo' : c.activeMode ? c.activeMode.name : '—',
            'session'
          ),
          contextRow(pct)
        ),

        setHeader('Agent defaults', 'settings.json'),
        setGroup(
          linkRow('Default model', agy.model || 'agy default', 'session', 'model'),
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Default reasoning effort', 'effort'),
            h(
              'select',
              {
                class: 'set-select',
                onchange: (e) => agyUpdate({ effort: e.target.value }),
              },
              ...['']
                .concat(
                  (state.capabilities || {}).efforts || [
                    'none',
                    'low',
                    'medium',
                    'high',
                    'xhigh',
                    'max',
                  ]
                )
                .map((val) =>
                  h('option', {
                    value: val,
                    text: val || 'agy default',
                    selected: (agy.effort || '') === val,
                  })
                )
            )
          ),
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Default CLI mode', 'mode'),
            h(
              'select',
              {
                class: 'set-select',
                onchange: (e) => agyUpdate({ mode: e.target.value }),
              },
              ...['']
                .concat((state.capabilities || {}).modes || ['auto', 'accept-edits', 'plan'])
                .map((val) =>
                  h('option', {
                    value: val,
                    text: val || 'agy default',
                    selected: (agy.mode || '') === val,
                  })
                )
            )
          ),
          toggleRow('Fast responses', 'runningLightSpeed', agy.runningLightSpeed === 'fast', (on) =>
            agyUpdate({ runningLightSpeed: on ? 'fast' : '' })
          ),
          toggleRow(
            'Access outside workspace',
            'allowNonWorkspaceAccess',
            Boolean(agy.allowNonWorkspaceAccess),
            (on) => agyUpdate({ allowNonWorkspaceAccess: on })
          ),
          toggleRow('Disable telemetry', 'disableTelemetry', Boolean(agy.disableTelemetry), (on) =>
            agyUpdate({ disableTelemetry: on })
          ),
          toggleRow('Auto-compact conversations', 'autoCompact', agy.autoCompact !== false, (on) =>
            agyUpdate({ autoCompact: on })
          ),
          linkRow(
            'Working directory',
            addon.working_directory || state.workingDir || '/homeassistant',
            'permissions',
            'working_directory'
          ),
          linkRow(
            'Extra directories',
            String((agy.additionalDirectories || []).length),
            'permissions',
            'additionalDirectories'
          ),
          linkRow(
            'Trusted workspaces',
            String((agy.trustedWorkspaces || []).length),
            'permissions',
            'trustedWorkspaces'
          )
        ),

        setHeader('Permissions', 'permissions.allow'),
        setGroup(
          linkRow('Allow rules', `${(agy.permissionsAllow || []).length} rules`, 'permissions'),
          valueRow(
            'Offer Turbo in the Mode menu',
            addon.allow_turbo_mode ? 'On · HA config' : 'Off · HA config',
            'allow_turbo_mode'
          ),
          valueRow('Terminal sandbox', 'Off · locked', 'enableTerminalSandbox')
        ),
        setNote(
          'Home Assistant OS blocks the nested namespaces the sandbox needs, so the add-on keeps it off. Turbo mode is managed in Home Assistant: Settings → Apps → Antigravity Headless → Configuration.'
        ),

        setHeader('Integrations'),
        setGroup(
          linkRow(
            'MCP servers',
            mcp.length ? `${mcpOn} on · ${mcp.length - mcpOn} off` : 'None',
            'integrations'
          ),
          linkRow('Plugins', `${(d.plugins || []).length} installed`, 'integrations'),
          linkRow('Skills', String((harness.skills || []).length), 'integrations'),
          linkRow('Hooks', String((harness.hooks || []).length), 'integrations')
        ),

        setHeader('Home Assistant add-on', 'options.json'),
        setGroup(
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Mode for new chats', 'execution_mode'),
            h(
              'select',
              {
                class: 'set-select',
                'aria-label': 'Mode for new chats',
                disabled: addonLocked,
                onchange: (e) => addonUpdate({ execution_mode: e.target.value }),
              },
              modeOptions.map((m) =>
                h('option', {
                  value: m,
                  selected: (addon.execution_mode || 'default') === m,
                  text: m,
                })
              )
            )
          ),
          toggleRow(
            'Safety and validation hooks',
            'enable_safety_hooks',
            addon.enable_safety_hooks !== false,
            (on) => addonUpdate({ enable_safety_hooks: on }),
            { disabled: addonLocked }
          ),
          toggleRow(
            'Back up YAML before edits',
            'auto_backup_before_edit',
            addon.auto_backup_before_edit !== false,
            (on) => addonUpdate({ auto_backup_before_edit: on }),
            { disabled: addonLocked }
          ),
          toggleRow(
            'Connect Home Assistant MCP',
            'enable_ha_mcp',
            addon.enable_ha_mcp !== false,
            (on) => addonUpdate({ enable_ha_mcp: on }),
            { disabled: addonLocked }
          ),
          valueRow(
            'Terminal tab',
            addon.enable_terminal_tab === false ? 'Off · HA config' : 'On · HA config',
            'enable_terminal_tab'
          )
        ),
        setNote(
          addonLocked
            ? 'Add-on options can only be changed when this runs as a Home Assistant add-on.'
            : 'Add-on options take effect after the add-on restarts. Turbo mode and Terminal tab are managed in Home Assistant: Settings → Apps → Antigravity Headless → Configuration.'
        ),

        setHeader('Account & system'),
        setGroup(
          linkRow(
            'Google account',
            state.authRequired
              ? 'Not signed in'
              : d.active_account
                ? `${d.active_account} · Signed in`
                : 'Signed in',
            'account'
          ),
          linkRow(
            'Gemini API key',
            addon.gemini_api_key_set ? 'Set' : 'Not set',
            'account',
            'gemini_api_key'
          ),
          linkRow('Usage', usageSummary(), 'account'),
          linkRow(
            'CLI updates',
            `${d.version ? 'v' + d.version + ' · ' : ''}${addon.agy_auto_update === false ? 'Manual' : 'Automatic'}`,
            'account',
            'agy_auto_update'
          ),
          linkRow(
            'Remote control',
            (d.remote || {}).active ? 'On' : (d.remote || {}).configured ? 'Configured' : 'Off',
            'account'
          ),
          linkRow(
            'Saved conversations',
            conv.count ? `${conv.count} · ${conv.size}` : '',
            'account'
          ),
          linkRow(
            'Voice dictation',
            getVoiceInputEnabled()
              ? isVoiceInputSupported()
                ? `On · ${getEffectiveVoiceLang()}`
                : 'Unavailable'
              : 'Off',
            'account'
          ),
          linkRow(
            'Appearance',
            `${{ system: 'System', light: 'Light', dark: 'Dark' }[getThemePreference()]} · ${activeUiTheme().label}`,
            'account'
          )
        ),
        h(
          'div',
          { class: 'set-actions' },
          btn('Force Update agy', () => settingsAction('cli_force_update'), {
            busy: isBusy('cli_force_update'),
          }),
          btn('Open terminal', openTerminalView),
          btn('Slash commands', () => renderHelpModal())
        ),
      ];
    }

    function contextRow(pct) {
      return h(
        'div',
        { class: 'set-row set-meter' },
        h(
          'div',
          { class: 'set-meter-top' },
          h('span', { text: 'Context window' }),
          h('span', { class: 'set-mono-text muted', text: pct === null ? '—' : pct + '%' })
        ),
        h(
          'div',
          { class: 'set-bar' },
          h('div', { class: 'set-bar-fill', style: `width:${pct || 0}%` })
        )
      );
    }

    function renderSettingsSession() {
      const c = getSessionControls();
      const agy = sData().agy || {};
      const models = (c.modelOpt && c.modelOpt.options) || [];
      const efforts = (c.thinkOpt && c.thinkOpt.options) || [];
      const modeRows = c.modeOptions.map((m) =>
        radioRow(
          m.name,
          m.description || MODE_DESCRIPTIONS[m.value] || '',
          m.value,
          m.value === c.effectiveMode,
          () => setSessionMode(m.value)
        )
      );
      if (!state.allowTurbo) {
        modeRows.push(
          radioRow(
            'Turbo',
            'Skips every permission prompt. Enable allow_turbo_mode in Home Assistant: Settings → Apps → Antigravity Headless → Configuration.',
            'turbo',
            false,
            null,
            { disabled: true }
          )
        );
      }
      const pct = contextPercent();
      const activeName = c.activeModel ? c.activeModel.name : '';
      const activeEffort = c.activeThink ? c.activeThink.name : '';
      const defaultLabel = activeName
        ? activeEffort
          ? `${activeName} (${activeEffort})`
          : activeName
        : '';
      const isDefault = Boolean(
        agy.model && defaultLabel && agy.model.toLowerCase() === defaultLabel.toLowerCase()
      );

      return [
        !state.acpConnected && !models.length ? setNote('These load once agy is connected.') : null,
        setHeader('Model', 'model'),
        models.length
          ? setGroup(
              models.map((m) =>
                radioRow(m.name, '', m.value, m.value === c.modelOpt.currentValue, () =>
                  setSessionModel(m.value)
                )
              )
            )
          : setGroup(
              h('div', { class: 'set-row set-empty', text: 'No models reported by agy yet.' })
            ),

        setHeader('Effort', 'thought_level'),
        efforts.length
          ? segmented(
              'Effort',
              efforts.map((o) => ({ value: o.value, name: o.name })),
              c.thinkOpt.currentValue,
              setSessionEffort
            )
          : setGroup(
              h('div', { class: 'set-row set-empty', text: 'This model has no effort levels.' })
            ),
        setNote('Higher effort thinks longer and uses more quota.'),

        setHeader('Mode', 'session/set_mode'),
        setGroup(modeRows),

        setHeader('Context'),
        setGroup(contextRow(pct)),

        h(
          'div',
          { class: 'set-actions' },
          btn('Force Update agy', () => settingsAction('cli_force_update'), {
            busy: isBusy('cli_force_update'),
          }),
          btn(
            isDefault ? 'Default for new chats' : 'Use this model for new chats',
            () => agyUpdate({ model: defaultLabel }),
            {
              disabled: !defaultLabel || isDefault,
            }
          ),
          agy.model ? btn('Reset default', () => agyUpdate({ model: '' })) : null
        ),
        setNote(
          `Applies to new chats automatically (saved to settings.json). Current default: ${agy.model || 'agy default'}.`
        ),
      ];
    }

    function renderSettingsPermissions() {
      const d = sData();
      const agy = d.agy || {};
      const addon = d.addon || {};
      const rules = agy.permissionsAllow || [];
      const showAll = state.settings.showAllRules;
      const shown = showAll ? rules : rules.slice(0, 12);

      const ruleRows = shown.map((rule) => {
        const type = (rule.match(/^([a-z_]+)\(/) || [])[1] || '';
        return h(
          'div',
          { class: 'set-row set-list-row' },
          h('span', {
            class: 'set-rule-type',
            text: type.replace('_file', '').replace('command', 'cmd').replace('read_url', 'url'),
          }),
          h('span', { class: 'set-mono-text', text: rule }),
          iconBtn(`Remove rule ${rule}`, () =>
            agyUpdate({ permissionsAllow: rules.filter((r) => r !== rule) })
          )
        );
      });
      if (!rules.length)
        ruleRows.push(
          h('div', {
            class: 'set-row set-empty',
            text: 'No allow rules. agy asks before every tool call.',
          })
        );
      if (rules.length > 12) {
        ruleRows.push(
          h('button', {
            type: 'button',
            class: 'set-row set-more',
            text: showAll ? 'Show fewer' : `Show ${rules.length - 12} more`,
            onclick: () => {
              state.settings.showAllRules = !showAll;
              renderSettings();
            },
          })
        );
      }

      const addRule = () => {
        const pattern = takeDraft('rule-pattern');
        const type = settingsDrafts['rule-type'] || 'command';
        if (!pattern) return;
        agyUpdate({ permissionsAllow: [...rules, `${type}(${pattern})`] });
      };
      const typeSelect = h(
        'select',
        {
          class: 'set-select mono',
          'aria-label': 'Rule type',
          onchange: (e) => {
            settingsDrafts['rule-type'] = e.target.value;
          },
        },
        RULE_TYPES.map((t) =>
          h('option', {
            value: t,
            selected: (settingsDrafts['rule-type'] || 'command') === t,
            text: t,
          })
        )
      );

      const saveWorkdir = () => {
        const v = takeDraft('workdir');
        if (v) addonUpdate({ working_directory: v });
      };

      const togglePreset = (preset, enable) => {
        if (enable) {
          const next = Array.from(new Set([...rules, ...preset.rules]));
          agyUpdate({ permissionsAllow: next });
          return;
        }
        const removeSet = new Set(preset.rules);
        agyUpdate({ permissionsAllow: rules.filter((r) => !removeSet.has(r)) });
      };

      const presetRows = PERMISSION_PRESETS.map((preset) => {
        const isOn = preset.rules.every((r) => rules.includes(r));
        return toggleRow(preset.label, null, isOn, (on) => togglePreset(preset, on), {
          desc: preset.desc,
        });
      });

      return [
        loadingNote(),
        setHeader('Quick presets', 'default off'),
        setGroup(presetRows),
        setNote('Toggle any preset to add or remove its rules in permissions.allow below.'),

        setHeader('Allow rules', 'permissions.allow'),
        setGroup(ruleRows),
        h(
          'div',
          { class: 'set-form' },
          fieldLabel('rule-pattern', 'Add a rule'),
          h(
            'div',
            { class: 'set-inline' },
            typeSelect,
            draftInput('rule-pattern', { placeholder: 'ha core check', onEnter: addRule })
          ),
          btn('Add rule', addRule)
        ),
        setNote('Rules let agy run matching tools without asking. Use * as a wildcard.'),

        setHeader('Workspace'),
        setGroup(
          h(
            'div',
            { class: 'set-row set-field' },
            fieldLabel('workdir', 'Working directory', 'working_directory'),
            h(
              'div',
              { class: 'set-inline' },
              draftInput('workdir', {
                initial: addon.working_directory || state.workingDir || '/homeassistant',
                disabled: !addon.available,
                onEnter: saveWorkdir,
              }),
              btn('Save', saveWorkdir, { disabled: !addon.available })
            )
          ),
          toggleRow(
            'Access outside workspace',
            'allowNonWorkspaceAccess',
            Boolean(agy.allowNonWorkspaceAccess),
            (on) => agyUpdate({ allowNonWorkspaceAccess: on })
          )
        ),

        setHeader('Extra directories', 'additionalDirectories'),
        pathListEditor(
          'additionalDirectories',
          agy.additionalDirectories || [],
          '/share',
          'Remove'
        ),

        setHeader('Trusted workspaces', 'trustedWorkspaces'),
        pathListEditor(
          'trustedWorkspaces',
          agy.trustedWorkspaces || [],
          '/homeassistant',
          'Untrust'
        ),

        setHeader('Safety'),
        setGroup(
          valueRow(
            'Offer Turbo in the Mode menu',
            addon.allow_turbo_mode ? 'On · HA config' : 'Off · HA config',
            'allow_turbo_mode'
          ),
          valueRow('Terminal sandbox', 'Off · locked', 'enableTerminalSandbox')
        ),
        setNote(
          'Turbo runs agy with --dangerously-skip-permissions: edits, commands and MCP calls all run without a prompt. Change allow_turbo_mode in Home Assistant: Settings → Apps → Antigravity Headless → Configuration.'
        ),
      ];
    }

    function renderSettingsIntegrations() {
      const d = sData();
      const errors = d.errors || {};
      const harness = d.harness || {};
      const mcp = d.mcp || [];
      const plugins = d.plugins || [];

      const mcpRows = mcp.map((s) =>
        h(
          'div',
          { class: 'set-row' },
          labelBlock(s.name, null, [s.type, s.target].filter(Boolean).join(' · ')),
          switchEl(
            s.enabled,
            `Enable ${s.name}`,
            (on) => settingsAction(on ? 'mcp_enable' : 'mcp_disable', { name: s.name }),
            isBusy('mcp_enable', s.name) || isBusy('mcp_disable', s.name)
          ),
          confirmBtn(
            'mcp-rm:' + s.name,
            'Remove',
            () => settingsAction('mcp_remove', { name: s.name }),
            { cls: 'danger compact', busy: isBusy('mcp_remove', s.name) }
          )
        )
      );
      if (!mcp.length)
        mcpRows.push(
          h('div', {
            class: 'set-row set-empty',
            text: errors.mcp ? 'Could not list MCP servers.' : 'No MCP servers configured.',
          })
        );

      const addServer = () => {
        const name = takeDraft('mcp-name');
        const target = takeDraft('mcp-target');
        const headers = takeDraft('mcp-headers')
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        const env = takeDraft('mcp-env')
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        if (!name || !target) {
          state.settings.notice = { ok: false, text: 'Enter a name and a command or URL.' };
          renderSettings();
          return;
        }
        settingsAction('mcp_add', { name, target, headers, env });
      };

      const pluginRows = plugins.map((p) =>
        h(
          'div',
          { class: 'set-row' },
          labelBlock(
            p.name,
            null,
            [p.version && 'v' + p.version, p.source, p.description].filter(Boolean).join(' · ')
          ),
          switchEl(p.enabled, `Enable ${p.name}`, (on) =>
            settingsAction(on ? 'plugin_enable' : 'plugin_disable', { name: p.name })
          ),
          confirmBtn(
            'plugin-rm:' + p.name,
            'Uninstall',
            () => settingsAction('plugin_uninstall', { name: p.name }),
            { cls: 'danger compact', busy: isBusy('plugin_uninstall', p.name) }
          )
        )
      );
      if (!plugins.length)
        pluginRows.push(
          h('div', {
            class: 'set-row set-empty',
            text: errors.plugins ? 'Could not list plugins.' : 'No plugins installed.',
          })
        );
      const installPlugin = () => {
        const path = takeDraft('plugin-path');
        if (path) settingsAction('plugin_install', { path });
      };

      const addon = d.addon || {};
      const skills = harness.skills || [];
      const hooks = harness.hooks || [];

      return [
        loadingNote(),
        setHeader('MCP servers', 'agy mcp'),
        setGroup(mcpRows),
        errors.mcp ? setNote(errors.mcp, 'error') : null,
        h(
          'div',
          { class: 'set-form' },
          fieldLabel('mcp-name', 'Add a server'),
          draftInput('mcp-name', { placeholder: 'Name, e.g. github' }),
          draftInput('mcp-target', {
            placeholder:
              addon.enable_terminal_tab === false
                ? 'https:// or http:// URL'
                : 'Command, or https:// URL',
          }),
          fieldLabel('mcp-headers', 'Headers, one per line (optional)'),
          draftInput('mcp-headers', { multiline: true, placeholder: 'Authorization: Bearer …' }),
          fieldLabel('mcp-env', 'Environment, one KEY=value per line (optional)'),
          draftInput('mcp-env', { multiline: true, placeholder: 'GITHUB_TOKEN=…' }),
          btn('Add server', addServer, { busy: isBusy('mcp_add') })
        ),
        setNote(
          'The home-assistant server is added at start-up while “Connect Home Assistant MCP” is on.'
        ),

        setHeader('Plugins', 'agy plugin'),
        setGroup(pluginRows),
        errors.plugins ? setNote(errors.plugins, 'error') : null,
        h(
          'div',
          { class: 'set-form' },
          fieldLabel('plugin-path', 'Install from a folder'),
          h(
            'div',
            { class: 'set-inline' },
            draftInput('plugin-path', {
              placeholder: '/share/agy-plugins/my-plugin',
              onEnter: installPlugin,
            }),
            btn('Install', installPlugin, { busy: isBusy('plugin_install') })
          )
        ),

        setHeader('Skills', '~/.gemini/config/skills'),
        setGroup(
          skills.length
            ? skills.map((s) =>
                h('div', { class: 'set-row' }, labelBlock(s.name, null, s.description))
              )
            : h('div', { class: 'set-row set-empty', text: 'No skills installed.' })
        ),
        (harness.rules || []).length ? setNote('Rules: ' + harness.rules.join(', ')) : null,

        setHeader('Hooks', 'hooks.json'),
        setGroup(
          hooks.length
            ? hooks.map((hk) =>
                h(
                  'div',
                  { class: 'set-row' },
                  labelBlock(
                    hk.name,
                    (hk.events || [])
                      .map((e) => e.event + (e.matcher ? ' · ' + e.matcher.split('|')[0] : ''))
                      .join(', ')
                  )
                )
              )
            : h('div', {
                class: 'set-row set-empty',
                text: 'No hooks. Turn on “Safety and validation hooks” to add the Home Assistant ones.',
              })
        ),
        setNote('Hooks follow the “Safety and validation hooks” add-on option.'),
      ];
    }

    function renderSettingsAccount() {
      const d = sData();
      const addon = d.addon || {};
      const agy = d.agy || {};
      const remote = d.remote || {};
      const conv = d.conversations || {};
      const errors = d.errors || {};
      const usage = state.settings.usage;

      const usageRows = [];
      if (usage && Array.isArray(usage.groups) && usage.groups.length) {
        usage.groups.forEach((g) =>
          (g.buckets || []).forEach((b) => {
            const left = Math.max(
              0,
              Math.min(100, Math.round(Number(b.remaining_fraction ?? 0) * 100))
            );
            const label = `${g.name || 'Models'} · ${(b.name || b.window || 'Limit').replace(/ Limit Remaining$/, '')}`;
            usageRows.push(
              h(
                'div',
                { class: 'set-row set-meter' },
                h(
                  'div',
                  { class: 'set-meter-top' },
                  h('span', { text: label }),
                  h('span', { class: 'set-mono-text muted', text: `${left}% left` })
                ),
                h(
                  'div',
                  { class: 'set-bar' },
                  h('div', {
                    class: 'set-bar-fill' + (left <= 20 ? ' low' : ''),
                    style: `width:${left}%`,
                  })
                ),
                b.reset_time
                  ? h('span', {
                      class: 'set-desc',
                      text: `Resets ${formatResetTime(b.reset_time)}`,
                    })
                  : null
              )
            );
          })
        );
      } else {
        usageRows.push(
          h('div', {
            class: 'set-row set-empty',
            text: state.settings.usageLoading
              ? 'Loading usage…'
              : usage && usage.text
                ? usage.text
                : 'Usage not loaded.',
          })
        );
      }

      const saveKey = () => {
        const v = takeDraft('api-key');
        if (v) addonUpdate({ gemini_api_key: v });
      };
      const ageDraft = settingsDrafts['conv-age'] || '30d';
      const scheme = agy.colorScheme || 'dark';
      const schemes = Array.from(new Set(['dark', 'light', scheme]));

      return [
        loadingNote(),
        setHeader('Account'),
        setGroup(
          h(
            'div',
            { class: 'set-row' },
            labelBlock(
              'Google account',
              d.active_account || null,
              state.authRequired ? 'Not signed in' : d.active_account ? 'Signed in' : 'Signed in'
            ),
            state.authRequired
              ? btn('Sign in with Google', startGoogleLogin, { cls: 'primary' })
              : confirmBtn('logout', 'Sign out', () => settingsAction('logout'), {
                  cls: 'compact',
                  busy: isBusy('logout'),
                })
          ),
          h(
            'div',
            { class: 'set-row set-field' },
            fieldLabel('api-key', 'Gemini API key', 'gemini_api_key'),
            h(
              'div',
              { class: 'set-inline' },
              draftInput('api-key', {
                type: 'password',
                placeholder: addon.gemini_api_key_set
                  ? 'Set · enter a new key to replace'
                  : 'Not set',
                disabled: !addon.available,
                onEnter: saveKey,
              }),
              btn('Save', saveKey, { disabled: !addon.available }),
              addon.gemini_api_key_set
                ? confirmBtn('clear-key', 'Clear', () => addonUpdate({ gemini_api_key: '' }), {
                    cls: 'compact',
                    disabled: !addon.available,
                  })
                : null
            )
          )
        ),
        setNote('Leave the key empty to use your Google sign-in.'),

        h(
          'div',
          { class: 'set-h' },
          h('h2', { text: 'Usage' }),
          h('button', {
            type: 'button',
            class: 'text-btn',
            text: 'Refresh',
            onclick: () => {
              requestSettingsUsage();
              renderSettings();
            },
          })
        ),
        setGroup(usageRows),

        setHeader('Antigravity CLI', 'agy update'),
        setGroup(
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Version', null, d.version ? d.version : errors.version || 'Unknown'),
            h(
              'div',
              { class: 'set-inline' },
              btn('Update', () => settingsAction('cli_update'), { busy: isBusy('cli_update') }),
              btn('Force Update', () => settingsAction('cli_force_update'), {
                busy: isBusy('cli_force_update'),
              })
            )
          ),
          toggleRow(
            'Update on add-on start',
            'agy_auto_update',
            addon.agy_auto_update !== false,
            (on) => addonUpdate({ agy_auto_update: on }),
            { disabled: !addon.available }
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'set-row set-link',
              onclick: () => runLocalSlashCommand('changelog'),
            },
            labelBlock('Release notes'),
            h('span', { class: 'set-chevron', html: CHEVRON })
          )
        ),

        setHeader('Remote control', 'agy remote-control'),
        setGroup(
          h(
            'div',
            { class: 'set-row' },
            labelBlock(
              'Status',
              null,
              remote.active
                ? `On${remote.instance ? ' · ' + remote.instance : ''}. Reach this agy from Antigravity on the web or your phone.`
                : errors.remote ||
                    'Off. Start it to reach this agy from Antigravity on the web or your phone.'
            ),
            remote.active
              ? btn('Stop', () => settingsAction('remote_stop'), { busy: isBusy('remote_stop') })
              : btn('Start', () => settingsAction('remote_start'), { busy: isBusy('remote_start') })
          )
        ),

        setHeader('Saved conversations', 'agy conversations'),
        setGroup(
          valueRow('Stored', conv.count ? `${conv.count} · ${conv.size}` : 'None'),
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Compact idle', null, 'Shrinks old ones; originals kept as backups.'),
            btn('Compact', () => settingsAction('conversations_compact'), {
              busy: isBusy('conversations_compact'),
            })
          ),
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Delete older than'),
            h(
              'select',
              {
                class: 'set-select',
                'aria-label': 'Delete conversations older than',
                onchange: (e) => {
                  settingsDrafts['conv-age'] = e.target.value;
                },
              },
              [
                ['7d', '7 days'],
                ['30d', '30 days'],
                ['90d', '90 days'],
                ['180d', '180 days'],
              ].map(([v, t]) => h('option', { value: v, selected: v === ageDraft, text: t }))
            ),
            confirmBtn(
              'conv-clean',
              'Delete',
              () =>
                settingsAction('conversations_clean', {
                  olderThan: settingsDrafts['conv-age'] || '30d',
                }),
              { cls: 'danger compact', busy: isBusy('conversations_clean') }
            )
          )
        ),

        setHeader('Voice dictation'),
        setGroup(
          toggleRow(
            'Voice dictation button',
            'agy_voice_input',
            getVoiceInputEnabled(),
            (on) => {
              setVoiceInputEnabled(on);
              renderSettings();
            },
            {
              disabled: !isVoiceInputSupported(),
              desc: 'Show a mic button in the composer (manual pause + 4s silence auto-stop; never auto-sends).',
            }
          ),
          h(
            'div',
            { class: 'set-row' },
            labelBlock(
              'Dictation language',
              'agy_voice_lang',
              `Currently expecting: ${getEffectiveVoiceLang()}`
            ),
            h(
              'select',
              {
                class: 'set-select',
                'aria-label': 'Dictation language',
                disabled: !isVoiceInputSupported(),
                onchange: (e) => {
                  setVoiceLangPreference(e.target.value);
                  renderSettings();
                },
              },
              VOICE_LANG_OPTIONS.map(([val, label]) =>
                h('option', {
                  value: val,
                  selected: val === getVoiceLangPreference(),
                  text:
                    val === ''
                      ? `${label} (${(typeof navigator !== 'undefined' && navigator.language) || 'en-US'})`
                      : `${label} (${val})`,
                })
              )
            )
          )
        ),
        setNote(
          isVoiceInputSupported()
            ? 'Uses browser SpeechRecognition (on-device on Apple devices; Google Speech on Chrome/Android). Audio is never sent to this add-on or Home Assistant. Dictated text stays in the prompt box until you press Send.'
            : "Unavailable in this browser or context — SpeechRecognition requires HTTPS (or localhost) and a supported browser. Your device keyboard's built-in mic still works."
        ),

        setHeader('Appearance'),
        segmented(
          'Appearance',
          [
            { value: 'system', name: 'System' },
            { value: 'light', name: 'Light' },
            { value: 'dark', name: 'Dark' },
          ],
          getThemePreference(),
          (v) => {
            setThemePreference(v);
            renderSettings();
          }
        ),
        setHeader('Theme'),
        setGroup(
          UI_THEMES.map((t) =>
            radioRow(t.label, t.desc, t.id, t.id === getUiThemeId(), () => {
              setUiTheme(t.id);
              renderSettings();
            })
          )
        ),
        setGroup(
          h(
            'div',
            { class: 'set-row' },
            labelBlock('Terminal colour scheme', 'colorScheme'),
            h(
              'select',
              {
                class: 'set-select',
                'aria-label': 'Terminal colour scheme',
                onchange: (e) => agyUpdate({ colorScheme: e.target.value }),
              },
              schemes.map((s) => h('option', { value: s, selected: s === scheme, text: s }))
            )
          )
        ),

        h(
          'div',
          { class: 'set-actions' },
          btn('Force Update agy', () => settingsAction('cli_force_update'), {
            busy: isBusy('cli_force_update'),
          }),
          btn(
            'Restart agy',
            () => {
              showToast('Restarting agy…');
              sendWS({ type: 'restart_acp' });
            },
            { cls: 'danger' }
          ),
          addon.available
            ? confirmBtn('addon-restart', 'Restart add-on', () => settingsAction('addon_restart'), {
                busy: isBusy('addon_restart'),
              })
            : null
        ),
        setNote('Restarting agy stops the running turn and reloads settings.json.'),
      ];
    }

    els.btnOpenSettings.addEventListener('click', () => openSettings('index'));
    els.btnSettingsBack.addEventListener('click', settingsGoBack);
    els.btnSettingsDone.addEventListener('click', () => closeSettingsView());

    return {
      openSettings,
      closeSettingsView,
      settingsGoBack,
      requestSettingsUsage,
      renderSettings,
    };
  }

  window.AgSettings = {
    PERMISSION_PRESETS,
    createSettingsController,
  };
})();
